<script lang="ts">
	import type { CurrencyAmounts } from '#lib/account-form.ts';
	import { CURRENCIES, formatCents } from '#lib/money.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const report = $derived(data.report);
	const sections = $derived([
		{ title: 'Gastos por categoría', empty: 'No hay gastos este mes.', categories: report.expenseCategories, totals: report.expense },
		{ title: 'Ingresos por categoría', empty: 'No hay ingresos este mes.', categories: report.incomeCategories, totals: report.income }
	]);

	const share = (amount: number, total: number) => (total > 0 ? Math.round((amount / total) * 100) : 0);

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
	<a href="/" class="rounded-full px-3 py-1.5 text-sm text-stone-600 active:bg-stone-200 dark:text-stone-400 dark:active:bg-stone-800">
		‹ Inicio
	</a>
	<h1 class="text-lg font-semibold">Reportes</h1>
</header>

<nav class="mt-4 flex items-center justify-between" aria-label="Cambiar de mes">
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

<dl class="mt-5 divide-y divide-stone-200 rounded-2xl bg-white shadow-sm dark:divide-stone-800 dark:bg-stone-900">
	{@render amounts('Ingresos', report.income)}
	{@render amounts('Gastos', report.expense)}
</dl>
{#each sections as section (section.title)}
	<section class="mt-6 last:pb-8">
		<h2 class="mb-2 text-sm font-medium text-stone-600 dark:text-stone-400">{section.title}</h2>
		{#if section.categories.length === 0}
			<p class="rounded-2xl bg-white p-4 text-sm text-stone-500 shadow-sm dark:bg-stone-900">{section.empty}</p>
		{:else}
			<ul class="divide-y divide-stone-200 overflow-hidden rounded-2xl bg-white shadow-sm dark:divide-stone-800 dark:bg-stone-900">
				{#each section.categories as category (category.id)}
					<li>
						<a href="/reports/{category.id}?month={data.month}" class="block px-4 py-3 active:bg-stone-50 dark:active:bg-stone-800">
							<p class="font-medium">{category.name}</p>
							{#each CURRENCIES.filter((currency) => category.amounts[currency] > 0) as currency (currency)}
								{@const percentage = share(category.amounts[currency], section.totals[currency])}
								<div class="mt-2">
									<div class="flex items-baseline justify-between gap-3 tabular-nums">
										<span class="font-semibold">{formatCents(category.amounts[currency], currency)}</span>
										<span class="text-sm text-stone-500">{percentage}%</span>
									</div>
									<div class="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
										<div class="h-full rounded-full bg-teal-700 dark:bg-teal-600" style:width="{percentage}%"></div>
									</div>
								</div>
							{/each}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
{/each}
