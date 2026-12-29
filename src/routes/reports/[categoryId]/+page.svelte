<script lang="ts">
	import { formatDateTime } from '#lib/dates.ts';
	import { CURRENCIES, formatAbsCents, formatCents } from '#lib/money.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.category.name} · Quipu</title>
</svelte:head>

<header class="flex items-center gap-3 py-2">
	<a href={data.backHref} class="rounded-full px-3 py-1.5 text-sm text-stone-600 active:bg-stone-200 dark:text-stone-400 dark:active:bg-stone-800">
		‹ Reportes
	</a>
	<h1 class="truncate text-lg font-semibold">{data.category.name}</h1>
</header>

<div class="lg:grid lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-8">
<section class="mt-4 rounded-2xl bg-white p-4 shadow-sm dark:bg-stone-900">
	<p class="text-sm text-stone-500 first-letter:uppercase">{data.monthLabel}</p>
	<div class="mt-1 flex flex-wrap gap-x-4 text-xl font-semibold tabular-nums">
		{#each CURRENCIES as currency (currency)}
			<span>{formatCents(data.totals[currency], currency)}</span>
		{/each}
	</div>
</section>

<section class="mt-6 pb-8 lg:mt-4">
	{#if data.movements.length === 0}
		<p class="py-8 text-center text-stone-500">Sin movimientos este mes.</p>
	{:else}
		<ul class="divide-y divide-stone-200 overflow-hidden rounded-2xl bg-white shadow-sm dark:divide-stone-800 dark:bg-stone-900">
			{#each data.movements as movement (movement.id)}
				<li>
					<a href="/movements/{movement.id}" class="flex items-center justify-between gap-3 px-4 py-3 active:bg-stone-50 dark:active:bg-stone-800">
						<div class="min-w-0">
							<p class="truncate font-medium">{movement.description || movement.loanPerson || data.category.name}</p>
							<p class="truncate text-sm text-stone-500">{formatDateTime(movement.occurredAt)} · {movement.accountName}</p>
						</div>
						<p class="shrink-0 font-semibold tabular-nums">{formatAbsCents(movement.amountCents, movement.currency)}</p>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>
</div>
