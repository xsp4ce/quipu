import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { isUniqueViolation } from './accounts';
import { db } from './db';
import { categories, financialAccounts, personalLoans, transactions } from './db/schema';
import { centsToInput, isCurrency, parseOptionalAmountToCents, type Currency } from '#lib/money.ts';
import { isLoanDirection, type LoanDirection, type LoanFormErrors, type LoanFormValues, type LoanSummary } from '#lib/loan-form.ts';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const MAX_PERSON_LENGTH = 60;
const DUPLICATE_LOAN_ERROR = 'Ya tienes un préstamo con esa persona en esa moneda';

type DbExecutor = Pick<typeof db, 'insert' | 'delete' | 'select'>;

type LoanInput = {
	direction: LoanDirection;
	person: string;
	currency: Currency;
	initialCents: number;
};

type ParsedLoanForm = { ok: true; values: LoanFormValues; input: LoanInput } | { ok: false; values: LoanFormValues; errors: LoanFormErrors };

export class LoanBalanceError extends Error {
	constructor() {
		super('Los pagos superarían el monto del préstamo');
		this.name = 'LoanBalanceError';
	}
}

export async function listLoans(userId: string, loanId?: string, executor: Pick<typeof db, 'select'> = db): Promise<LoanSummary[]> {
	const filters = [eq(personalLoans.userId, userId)];
	if (loanId) filters.push(eq(personalLoans.id, loanId));

	const rows = await executor
		.select({
			id: personalLoans.id,
			direction: personalLoans.direction,
			person: personalLoans.person,
			currency: personalLoans.currency,
			initialCents: personalLoans.initialCents,
			inflow: sql<string>`coalesce(sum(${transactions.amountCents}) filter (where ${transactions.amountCents} > 0), 0)`,
			outflow: sql<string>`coalesce(-sum(${transactions.amountCents}) filter (where ${transactions.amountCents} < 0), 0)`
		})
		.from(personalLoans)
		.leftJoin(transactions, eq(transactions.personalLoanId, personalLoans.id))
		.where(and(...filters))
		.groupBy(personalLoans.id)
		.orderBy(asc(personalLoans.person));

	return rows.map(({ inflow, outflow, ...loan }) => {
		const principalCents = Number(loan.direction === 'lent' ? outflow : inflow);
		const paidCents = Number(loan.direction === 'lent' ? inflow : outflow);
		const totalCents = loan.initialCents + principalCents;
		return { ...loan, totalCents, pendingCents: totalCents - paidCents };
	});
}

export async function getLoan(userId: string, loanId: string): Promise<LoanSummary | null> {
	if (!UUID_PATTERN.test(loanId)) return null;
	const [loan] = await listLoans(userId, loanId);
	return loan ?? null;
}

export function listLoanMovements(userId: string, loanId: string) {
	return db
		.select({
			id: transactions.id,
			amountCents: transactions.amountCents,
			currency: transactions.currency,
			description: transactions.description,
			occurredAt: transactions.occurredAt,
			categoryName: categories.name,
			accountName: financialAccounts.name
		})
		.from(transactions)
		.innerJoin(categories, eq(transactions.categoryId, categories.id))
		.innerJoin(financialAccounts, eq(transactions.financialAccountId, financialAccounts.id))
		.where(and(eq(transactions.userId, userId), eq(transactions.personalLoanId, loanId)))
		.orderBy(desc(transactions.occurredAt), desc(transactions.createdAt));
}

export async function findOrCreateLoan(
	tx: DbExecutor,
	userId: string,
	direction: LoanDirection,
	person: string,
	currency: Currency
): Promise<string> {
	await tx.insert(personalLoans).values({ userId, direction, person, currency }).onConflictDoNothing();
	const [loan] = await tx
		.select({ id: personalLoans.id })
		.from(personalLoans)
		.where(
			and(
				eq(personalLoans.userId, userId),
				eq(personalLoans.direction, direction),
				eq(personalLoans.currency, currency),
				sql`lower(${personalLoans.person}) = lower(${person})`
			)
		);
	return loan.id;
}

export async function settleLoans(tx: DbExecutor, userId: string, loanIds: (string | null)[]) {
	const uniqueIds = [...new Set(loanIds.filter((id) => id !== null))].sort();
	for (const id of uniqueIds) {
		await tx.select({ id: personalLoans.id }).from(personalLoans).where(eq(personalLoans.id, id)).for('no key update');
		const [loan] = await listLoans(userId, id, tx);
		if (!loan) continue;
		if (loan.pendingCents < 0) throw new LoanBalanceError();
		if (loan.totalCents === 0) await tx.delete(personalLoans).where(eq(personalLoans.id, id));
	}
}

export function loanFormValues(loan: LoanSummary): LoanFormValues {
	return {
		direction: loan.direction,
		person: loan.person,
		currency: loan.currency,
		amount: loan.initialCents ? centsToInput(loan.initialCents) : ''
	};
}

export function parseLoanForm(formData: FormData, editing?: LoanSummary): ParsedLoanForm {
	const field = (name: keyof LoanFormValues) => String(formData.get(name) ?? '').trim();
	const values: LoanFormValues = {
		direction: editing?.direction ?? field('direction'),
		person: field('person'),
		currency: editing?.currency ?? field('currency'),
		amount: field('amount')
	};
	const errors: LoanFormErrors = {};

	const direction = isLoanDirection(values.direction) ? values.direction : null;
	if (!direction) errors.direction = 'Elige quién debe';

	const currency = isCurrency(values.currency) ? values.currency : null;
	if (!currency) errors.currency = 'Elige una moneda';

	const personError = validatePerson(values.person);
	if (personError) errors.person = personError;

	const initialCents = parseOptionalAmountToCents(values.amount);
	const movementPrincipalCents = editing ? editing.totalCents - editing.initialCents : 0;
	if (initialCents === null || initialCents + movementPrincipalCents === 0) {
		errors.amount = 'Ingresa un monto válido, por ejemplo 150.00';
	}

	if (!direction || !currency || initialCents === null || Object.keys(errors).length > 0) return { ok: false, values, errors };
	return { ok: true, values, input: { direction, currency, person: values.person, initialCents } };
}

export function validatePerson(person: string): string | null {
	if (person === '') return 'Ingresa el nombre de la persona';
	if (person.length > MAX_PERSON_LENGTH) return `Máximo ${MAX_PERSON_LENGTH} caracteres`;
	return null;
}

export async function createLoan(userId: string, input: LoanInput): Promise<{ id: string } | { errors: LoanFormErrors }> {
	try {
		const [loan] = await db
			.insert(personalLoans)
			.values({ userId, ...input })
			.returning({ id: personalLoans.id });
		return loan;
	} catch (error) {
		if (isUniqueViolation(error)) return { errors: { person: DUPLICATE_LOAN_ERROR } };
		throw error;
	}
}

export async function updateLoan(userId: string, loanId: string, input: LoanInput): Promise<LoanFormErrors | null> {
	try {
		await db.transaction(async (tx) => {
			await tx
				.update(personalLoans)
				.set({ person: input.person, initialCents: input.initialCents, updatedAt: new Date() })
				.where(and(eq(personalLoans.id, loanId), eq(personalLoans.userId, userId)));
			await settleLoans(tx, userId, [loanId]);
		});
		return null;
	} catch (error) {
		if (error instanceof LoanBalanceError) return { amount: 'El monto no cubre los pagos ya registrados' };
		if (isUniqueViolation(error)) return { person: DUPLICATE_LOAN_ERROR };
		throw error;
	}
}

export async function deleteLoan(userId: string, loanId: string): Promise<boolean> {
	const [movement] = await db
		.select({ id: transactions.id })
		.from(transactions)
		.where(eq(transactions.personalLoanId, loanId))
		.limit(1);
	if (movement) return false;
	await db.delete(personalLoans).where(and(eq(personalLoans.id, loanId), eq(personalLoans.userId, userId)));
	return true;
}
