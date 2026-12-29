import { redirect } from '@sveltejs/kit';
import { currentMonthInLima, formatMonthLabel, isValidMonth, shiftMonth } from '#lib/dates.ts';
import { getMonthlyReport } from '#lib/server/reports.ts';
import { requireUser } from '#lib/server/session.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const user = requireUser(locals);
	const currentMonth = currentMonthInLima();
	const requestedMonth = url.searchParams.get('month');

	if (requestedMonth !== null && (!isValidMonth(requestedMonth) || requestedMonth > currentMonth)) {
		redirect(303, '/reports');
	}

	const month = requestedMonth ?? currentMonth;
	const isCurrentMonth = month === currentMonth;

	return {
		month,
		isCurrentMonth,
		monthLabel: formatMonthLabel(month),
		previousMonth: shiftMonth(month, -1),
		nextMonth: isCurrentMonth ? null : shiftMonth(month, 1),
		report: await getMonthlyReport(user.id, month)
	};
};
