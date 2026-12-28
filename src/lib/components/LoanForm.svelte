<script lang="ts">
	import { enhance } from '$app/forms';
	import { LOAN_DIRECTION_LABELS, LOAN_DIRECTIONS, type LoanFormErrors, type LoanFormValues } from '#lib/loan-form.ts';
	import { CURRENCIES } from '#lib/money.ts';

	type Props = {
		values: LoanFormValues;
		errors?: LoanFormErrors;
		locked?: boolean;
		submitLabel: string;
		action?: string;
	};

	let { values, errors = {}, locked = false, submitLabel, action }: Props = $props();

	let submitting = $state(false);

	const inputClass =
		'w-full rounded-2xl border-0 bg-white px-4 py-3 shadow-sm outline-none focus:ring-2 focus:ring-teal-600 dark:bg-stone-900';
	const labelClass = 'mb-2 block text-sm font-medium text-stone-600 dark:text-stone-400';
	const segmentClass =
		'cursor-pointer rounded-xl py-2.5 text-center text-sm font-semibold text-stone-600 has-checked:bg-white has-checked:text-stone-900 has-checked:shadow-sm dark:text-stone-400 dark:has-checked:bg-stone-950 dark:has-checked:text-stone-100';
</script>

<form
	method="POST"
	{action}
	class="flex flex-col gap-6"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update({ reset: false });
			submitting = false;
		};
	}}
>
	{#if !locked}
		<fieldset>
			<legend class={labelClass}>Tipo</legend>
			<div class="grid grid-cols-2 gap-1 rounded-2xl bg-stone-200 p-1 dark:bg-stone-800">
				{#each LOAN_DIRECTIONS as option (option)}
					<label class={segmentClass}>
						<input type="radio" name="direction" value={option} checked={values.direction === option} class="sr-only" />
						{LOAN_DIRECTION_LABELS[option]}
					</label>
				{/each}
			</div>
			{#if errors.direction}<p class="mt-1 text-sm text-red-600">{errors.direction}</p>{/if}
		</fieldset>
		<fieldset>
			<legend class={labelClass}>Moneda</legend>
			<div class="grid grid-cols-2 gap-1 rounded-2xl bg-stone-200 p-1 dark:bg-stone-800">
				{#each CURRENCIES as option (option)}
					<label class={segmentClass}>
						<input type="radio" name="currency" value={option} checked={values.currency === option} class="sr-only" />
						{option === 'PEN' ? 'S/ Soles' : 'US$ Dólares'}
					</label>
				{/each}
			</div>
			{#if errors.currency}<p class="mt-1 text-sm text-red-600">{errors.currency}</p>{/if}
		</fieldset>
	{/if}

	<div>
		<label for="person" class={labelClass}>Persona</label>
		<input id="person" name="person" maxlength="60" autocomplete="off" value={values.person} class={inputClass} />
		{#if errors.person}<p class="mt-1 text-sm text-red-600">{errors.person}</p>{/if}
	</div>

	<div>
		<label for="amount" class={labelClass}>Monto anterior a la app</label>
		<input id="amount" name="amount" inputmode="decimal" autocomplete="off" placeholder="0.00" value={values.amount} class={inputClass} />
		<p class="mt-1 text-xs text-stone-500">No cambia el saldo de tus cuentas.</p>
		{#if errors.amount}<p class="mt-1 text-sm text-red-600">{errors.amount}</p>{/if}
	</div>

	<button
		type="submit"
		disabled={submitting}
		class="rounded-2xl bg-teal-700 py-4 font-semibold text-white shadow-sm active:scale-[0.98] disabled:opacity-60 dark:bg-teal-600"
	>
		{submitting ? 'Guardando…' : submitLabel}
	</button>
</form>
