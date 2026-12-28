import { listAccountSummaries } from '#lib/server/accounts.ts';
import { listLoans } from '#lib/server/loans.ts';
import { requireUser } from '#lib/server/session.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = requireUser(locals);
	const [accounts, loans] = await Promise.all([listAccountSummaries(user.id), listLoans(user.id)]);

	return {
		active: accounts.filter((account) => !account.archived),
		archived: accounts.filter((account) => account.archived),
		loans: loans.filter((loan) => loan.pendingCents > 0),
		settledLoans: loans.filter((loan) => loan.pendingCents === 0)
	};
};
