import { error, fail, redirect } from '@sveltejs/kit';
import { deleteLoan, getLoan, listLoanMovements, loanFormValues, parseLoanForm, updateLoan } from '#lib/server/loans.ts';
import { requireUser } from '#lib/server/session.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const user = requireUser(locals);
	const loan = await getLoan(user.id, params.id);

	if (!loan) error(404, 'Préstamo no encontrado');

	return { loan, values: loanFormValues(loan), movements: await listLoanMovements(user.id, loan.id) };
};

export const actions: Actions = {
	update: async ({ locals, params, request }) => {
		const user = requireUser(locals);
		const loan = await getLoan(user.id, params.id);
		if (!loan) error(404, 'Préstamo no encontrado');

		const parsed = parseLoanForm(await request.formData(), loan);
		if (!parsed.ok) return fail(400, { values: parsed.values, errors: parsed.errors });

		const errors = await updateLoan(user.id, loan.id, parsed.input);
		if (errors) return fail(400, { values: parsed.values, errors });

		redirect(303, `/loans/${loan.id}`);
	},
	delete: async ({ locals, params }) => {
		const user = requireUser(locals);
		const loan = await getLoan(user.id, params.id);
		if (!loan) error(404, 'Préstamo no encontrado');

		if (!(await deleteLoan(user.id, loan.id))) {
			return fail(400, { deleteError: 'Elimina primero los movimientos de este préstamo.' });
		}

		redirect(303, '/accounts');
	}
};
