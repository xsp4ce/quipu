<script lang="ts">
	import type { CurrencyAmounts } from '#lib/account-form.ts';
	import CategoryDonut from '#lib/components/CategoryDonut.svelte';
	import { CURRENCIES, formatCents } from '#lib/money.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const report = $derived(data.report);
	const arrowClass = 'flex size-11 items-center justify-center rounded-full bg-white text-xl shadow-sm active:scale-95 dark:bg-stone-900';
</script>

<svelte:head>
	<title>Reportes · Quipu</title>
</svelte:head>

{#snippet amounts(label: string, values: CurrencyAmounts)}
	<div class="flex items-start justify-between gap-3 px-4 py-3">
		<dt class="text-stone-500">{label}</dt>
		<dd class="text-right font-semibold tabular-nums">
			{#each CURRENCIES as currency (currency)}
				<p>{formatCents(values[currency], currency)}</p>
			{/each}
		</dd>
	</div>
{/snippet}

<header class="flex items-center gap-3 py-2">
	<a href="/" class="lg:hidden rounded-full px-3 py-1.5 text-sm text-stone-600 active:bg-stone-200 dark:text-stone-400 dark:active:bg-stone-800">
		‹ Inicio
	</a>
	<h1 class="text-lg font-semibold">Reportes</h1>
</header>

<nav class="mt-4 flex items-center justify-between lg:justify-start lg:gap-6" aria-label="Cambiar de mes">
	<a href="/reports?month={data.previousMonth}" class={arrowClass} aria-label="Mes anterior">‹</a>
	<div class="text-center">
		<p class="text-lg font-medium first-letter:uppercase">{data.monthLabel}</p>
		{#if !data.isCurrentMonth}
			<a href="/reports" class="text-sm text-teal-700 dark:text-teal-400">Ir al mes actual</a>
		{/if}
	</div>
	{#if data.nextMonth}
		<a href="/reports?month={data.nextMonth}" class={arrowClass} aria-label="Mes siguiente">›</a>
	{:else}
		<span class="flex size-11 items-center justify-center rounded-full text-xl text-stone-300 dark:text-stone-700" aria-hidden="true">›</span>
	{/if}
</nav>

<dl class="mt-5 divide-y divide-stone-200 rounded-2xl md:grid md:grid-cols-2 md:divide-x md:divide-y-0 bg-white shadow-sm dark:divide-stone-800 dark:bg-stone-900">
	{@render amounts('Ingresos', report.income)}
	{@render amounts('Gastos', report.expense)}
</dl>

{#key data.month}
	<div class="pb-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
		<CategoryDonut
			title="Gastos por categoría"
			empty="No hay gastos este mes."
			categories={report.expenseCategories}
			totals={report.expense}
			month={data.month}
		/>
		<CategoryDonut
			title="Ingresos por categoría"
			empty="No hay ingresos este mes."
			categories={report.incomeCategories}
			totals={report.income}
			month={data.month}
		/>
	</div>
{/key}
