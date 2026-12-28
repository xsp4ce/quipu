import type { Currency } from './money';
import type { CategoryKind } from './movement-form';

export const LOAN_DIRECTIONS = ['lent', 'borrowed'] as const;

export type LoanDirection = (typeof LOAN_DIRECTIONS)[number];

export const LOAN_DIRECTION_LABELS: Record<LoanDirection, string> = {
	lent: 'Me deben',
	borrowed: 'Debo'
};

export const NO_LOAN = 'none';

export type LoanRole = {
	direction: LoanDirection;
	action: 'open' | 'payment';
	kind: CategoryKind;
};

const LOAN_ROLES: Record<string, LoanRole> = {
	'Préstamo a personas': { direction: 'lent', action: 'open', kind: 'expense' },
	Devoluciones: { direction: 'lent', action: 'payment', kind: 'income' },
	'Préstamo recibido': { direction: 'borrowed', action: 'open', kind: 'income' },
	'Devolución de dinero': { direction: 'borrowed', action: 'payment', kind: 'expense' }
};

export const LOAN_PAYMENT_CATEGORIES: Record<LoanDirection, string> = {
	lent: 'Devoluciones',
	borrowed: 'Devolución de dinero'
};

export function loanRoleFor(category: { name: string; kind: CategoryKind } | null | undefined): LoanRole | null {
	if (!category) return null;
	const role = LOAN_ROLES[category.name];
	return role && role.kind === category.kind ? role : null;
}

export type LoanSummary = {
	id: string;
	direction: LoanDirection;
	person: string;
	currency: Currency;
	initialCents: number;
	totalCents: number;
	pendingCents: number;
};

export type LoanFormValues = {
	direction: string;
	person: string;
	currency: string;
	amount: string;
};

export type LoanFormErrors = Partial<Record<keyof LoanFormValues, string>>;

export function isLoanDirection(value: unknown): value is LoanDirection {
	return typeof value === 'string' && (LOAN_DIRECTIONS as readonly string[]).includes(value);
}
