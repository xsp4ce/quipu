<script lang="ts">
	import { enhance } from '$app/forms';
	import LoanForm from '#lib/components/LoanForm.svelte';
	import { formatDateTime } from '#lib/dates.ts';
	import { LOAN_DIRECTION_LABELS } from '#lib/loan-form.ts';
	import { formatAbsCents, formatCents } from '#lib/money.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const loan = $derived(data.loan);
</script>

<svelte:head>
	<title>{loan.person} · Quipu</title>
</svelte:head>

<header class="flex items-center gap-3 py-2">
	<a href="/accounts" class="rounded-full px-3 py-1.5 text-sm text-stone-600 active:bg-stone-200 dark:text-stone-400 dark:active:bg-stone-800">
		‹ Cuentas
	</a>
	<h1 class="truncate text-lg font-semibold">{loan.person}</h1>
</header>

<div class="lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:items-start lg:gap-x-8">
<section class="mt-4 rounded-2xl bg-white p-4 shadow-sm dark:bg-stone-900">
	<p class="text-xs font-medium tracking-wide text-stone-500 uppercase">{LOAN_DIRECTION_LABELS[loan.direction]}</p>
	<p class="mt-1 text-2xl font-semibold tabular-nums">{formatCents(loan.pendingCents, loan.currency)}</p>
	<p class="mt-1 text-sm text-stone-500 tabular-nums">de {formatCents(loan.totalCents, loan.currency)}</p>
</section>

{#if loan.pendingCents > 0}
	<a
		href="/movements/new?loanId={loan.id}"
		class="mt-3 block rounded-2xl bg-teal-700 py-4 text-center font-semibold text-white shadow-sm active:scale-[0.98] dark:bg-teal-600"
	>
		{loan.direction === 'lent' ? 'Registrar cobro' : 'Registrar pago'}
	</a>
{/if}

<section class="mt-6 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-4">
	<h2 class="mb-2 text-sm font-medium text-stone-600 dark:text-stone-400">Movimientos</h2>
	{#if data.movements.length === 0}
		<p class="py-4 text-center text-stone-500">Sin movimientos.</p>
	{:else}
		<ul class="divide-y divide-stone-200 overflow-hidden rounded-2xl bg-white shadow-sm dark:divide-stone-800 dark:bg-stone-900">
			{#each data.movements as movement (movement.id)}
				<li>
					<a href="/movements/{movement.id}" class="flex items-center justify-between gap-3 px-4 py-3 active:bg-stone-50 dark:active:bg-stone-800">
						<div class="min-w-0">
							<p class="truncate font-medium">{movement.categoryName}</p>
							<p class="truncate text-sm text-stone-500">
								{formatDateTime(movement.occurredAt)} · {movement.accountName}{#if movement.description}&nbsp;· {movement.description}{/if}
							</p>
						</div>
						<p class="shrink-0 font-semibold tabular-nums">
							{movement.amountCents > 0 ? '+' : '−'}{formatAbsCents(movement.amountCents, movement.currency)}
						</p>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<details class="mt-6 pb-8" open={Boolean(form)}>
	<summary class="cursor-pointer text-sm text-stone-500">Editar préstamo</summary>
	<div class="mt-4">
		{#key form}
			<LoanForm action="?/update" values={form?.values ?? data.values} errors={form?.errors} locked submitLabel="Guardar cambios" />
		{/key}
	</div>
	<form
		method="POST"
		action="?/delete"
		class="mt-4"
		use:enhance={({ cancel }) => {
			if (!confirm('¿Eliminar este préstamo? Esta acción no se puede deshacer.')) cancel();
		}}
	>
		<button type="submit" class="w-full rounded-2xl py-4 font-semibold text-red-600 active:bg-red-50 dark:active:bg-red-950">
			Eliminar préstamo
		</button>
		{#if form?.deleteError}<p class="mt-1 text-center text-sm text-red-600" role="alert">{form.deleteError}</p>{/if}
	</form>
</details>
</div>
