import { and, desc, eq, gte, isNull, lt, ne, or, sql } from 'drizzle-orm';
import { db } from './db';
import { categories, financialAccounts, personalLoans, transactions } from './db/schema';
import { limaMonthRange } from '#lib/dates.ts';
import type { CurrencyAmounts } from '#lib/account-form.ts';
import type { CategoryKind, CategoryOption } from '#lib/movement-form.ts';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type DateRange = { start: Date; end: Date };

export type CategoryReport = {
	id: string;
	name: string;
	kind: CategoryKind;
	amounts: CurrencyAmounts;
};

export type MonthlyReport = {
	income: CurrencyAmounts;
	expense: CurrencyAmounts;
	incomeCategories: CategoryReport[];
	expenseCategories: CategoryReport[];
};

const emptyAmounts = (): CurrencyAmounts => ({ PEN: 0, USD: 0 });

const reportableFilters = (userId: string, { start, end }: DateRange) => [
	eq(transactions.userId, userId),
	gte(transactions.occurredAt, start),
	lt(transactions.occurredAt, end),
	or(isNull(personalLoans.id), ne(personalLoans.direction, 'lent'))
];

export async function getMonthlyReport(userId: string, month: string): Promise<MonthlyReport> {
	const rows = await sumByCategory(userId, limaMonthRange(month));

	const reports = new Map<string, CategoryReport>();
	for (const row of rows) {
		const report = reports.get(row.id) ?? {
			id: row.id,
			name: row.name,
			kind: row.kind,
			amounts: emptyAmounts()
		};
		report.amounts[row.currency] = Math.abs(Number(row.total));
		reports.set(row.id, report);
	}

	const sorted = [...reports.values()].sort((a, b) => b.amounts.PEN - a.amounts.PEN || b.amounts.USD - a.amounts.USD);
	const incomeCategories = sorted.filter((report) => report.kind === 'income');
	const expenseCategories = sorted.filter((report) => report.kind === 'expense');

	return {
		income: totalOf(incomeCategories),
		expense: totalOf(expenseCategories),
		incomeCategories,
		expenseCategories
	};
}

export async function findCategory(userId: string, categoryId: string): Promise<CategoryOption | null> {
	if (!UUID_PATTERN.test(categoryId)) return null;
	const [category] = await db
		.select({ id: categories.id, name: categories.name, kind: categories.kind })
		.from(categories)
		.where(and(eq(categories.id, categoryId), eq(categories.userId, userId)));
	return category ?? null;
}

export function listCategoryMovements(userId: string, categoryId: string, month: string) {
	return db
		.select({
			id: transactions.id,
			amountCents: transactions.amountCents,
			currency: transactions.currency,
			description: transactions.description,
			occurredAt: transactions.occurredAt,
			accountName: financialAccounts.name,
			loanPerson: personalLoans.person
		})
		.from(transactions)
		.innerJoin(financialAccounts, eq(transactions.financialAccountId, financialAccounts.id))
		.leftJoin(personalLoans, eq(transactions.personalLoanId, personalLoans.id))
		.where(and(eq(transactions.categoryId, categoryId), ...reportableFilters(userId, limaMonthRange(month))))
		.orderBy(desc(transactions.occurredAt), desc(transactions.createdAt));
}

function sumByCategory(userId: string, range: DateRange) {
	return db
		.select({
			id: categories.id,
			name: categories.name,
			kind: categories.kind,
			currency: transactions.currency,
			total: sql<string>`sum(${transactions.amountCents})`
		})
		.from(transactions)
		.innerJoin(categories, eq(transactions.categoryId, categories.id))
		.leftJoin(personalLoans, eq(transactions.personalLoanId, personalLoans.id))
		.where(and(...reportableFilters(userId, range)))
		.groupBy(categories.id, categories.name, categories.kind, transactions.currency);
}

function totalOf(reports: CategoryReport[]): CurrencyAmounts {
	const totals = emptyAmounts();
	for (const report of reports) {
		totals.PEN += report.amounts.PEN;
		totals.USD += report.amounts.USD;
	}
	return totals;
}
