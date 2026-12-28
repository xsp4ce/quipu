import { fail, redirect } from '@sveltejs/kit';
import { createLoan, parseLoanForm } from '#lib/server/loans.ts';
import { requireUser } from '#lib/server/session.ts';
import type { LoanFormValues } from '#lib/loan-form.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	requireUser(locals);
	const values: LoanFormValues = { direction: 'lent', person: '', currency: 'PEN', amount: '' };
	return { values };
};

export const actions: Actions = {
	default: async ({ locals, request }) => {
		const user = requireUser(locals);
		const parsed = parseLoanForm(await request.formData());

		if (!parsed.ok) return fail(400, { values: parsed.values, errors: parsed.errors });

		const result = await createLoan(user.id, parsed.input);
		if ('errors' in result) return fail(400, { values: parsed.values, errors: result.errors });

		redirect(303, `/loans/${result.id}`);
	}
};
