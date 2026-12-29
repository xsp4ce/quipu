import { error, redirect } from '@sveltejs/kit';
import { currentMonthInLima, formatMonthLabel, isValidMonth } from '#lib/dates.ts';
import { findCategory, listCategoryMovements } from '#lib/server/reports.ts';
import { requireUser } from '#lib/server/session.ts';
import type { CurrencyAmounts } from '#lib/account-form.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, url }) => {
	const user = requireUser(locals);
	const month = url.searchParams.get('month') ?? currentMonthInLima();
	if (!isValidMonth(month)) redirect(303, '/reports');

	const category = await findCategory(user.id, params.categoryId);
	if (!category) error(404, 'Categoría no encontrada');

	const movements = await listCategoryMovements(user.id, category.id, month);
	const totals: CurrencyAmounts = { PEN: 0, USD: 0 };
	for (const movement of movements) totals[movement.currency] += Math.abs(movement.amountCents);

	return { category, movements, totals, monthLabel: formatMonthLabel(month), backHref: `/reports?month=${month}` };
};
