import { fail, redirect } from '@sveltejs/kit';
import { homeHrefForDay, isValidDay, todayInLima } from '#lib/dates.ts';
import { LOAN_PAYMENT_CATEGORIES } from '#lib/loan-form.ts';
import { isMovementType } from '#lib/movement-form.ts';
import { listAccountOptions } from '#lib/server/accounts.ts';
import { LoanBalanceError, listLoans } from '#lib/server/loans.ts';
import { createMovement, emptyMovementValues, findLastUsedAccountId, listCategories, parseMovementForm } from '#lib/server/movements.ts';
import { hrefForTarget } from '#lib/server/navigation.ts';
import { requireUser } from '#lib/server/session.ts';
import type { Actions, PageServerLoad } from './$types';

const PAST_DAY_DEFAULT_TIME = '12:00';

export const load: PageServerLoad = async ({ locals, url }) => {
	const user = requireUser(locals);
	const today = todayInLima();
	const day = url.searchParams.get('day');
	const isPastDay = day !== null && isValidDay(day) && day < today;
	const requestedType = url.searchParams.get('type');
	const requestedAccountId = url.searchParams.get('accountId');

	const [accounts, categories, loans, lastUsedAccountId] = await Promise.all([
		listAccountOptions(user.id),
		listCategories(user.id),
		listLoans(user.id),
		findLastUsedAccountId(user.id)
	]);

	const loan = loans.find((item) => item.id === url.searchParams.get('loanId') && item.pendingCents > 0);
	const usableAccounts = loan ? accounts.filter((account) => account.currencies.includes(loan.currency)) : accounts;
	const preferredAccountId = [requestedAccountId, lastUsedAccountId, usableAccounts[0]?.id].find(
		(id) => id && usableAccounts.some((account) => account.id === id)
	);
	const loanValues = loan && {
		type: loan.direction === 'lent' ? 'income' : 'expense',
		currency: loan.currency,
		categoryId: categories.find((category) => category.name === LOAN_PAYMENT_CATEGORIES[loan.direction])?.id ?? '',
		loanId: loan.id
	};

	return {
		values: emptyMovementValues({
			type: isMovementType(requestedType) ? requestedType : 'expense',
			accountId: preferredAccountId ?? '',
			...loanValues,
			...(isPastDay ? { occurredAt: `${day}T${PAST_DAY_DEFAULT_TIME}` } : {})
		}),
		accounts,
		categories,
		loans,
		backHref: loan ? `/loans/${loan.id}` : requestedAccountId ? `/accounts/${requestedAccountId}` : isPastDay ? homeHrefForDay(day) : '/'
	};
};

export const actions: Actions = {
	default: async ({ locals, request }) => {
		const user = requireUser(locals);
		const parsed = await parseMovementForm(user.id, await request.formData());

		if (!parsed.ok) return fail(400, { values: parsed.values, errors: parsed.errors });

		let target;
		try {
			target = await createMovement(user.id, parsed.input);
		} catch (cause) {
			if (!(cause instanceof LoanBalanceError)) throw cause;
			return fail(400, { values: parsed.values, errors: { amount: cause.message } });
		}
		redirect(303, hrefForTarget(target));
	}
};
