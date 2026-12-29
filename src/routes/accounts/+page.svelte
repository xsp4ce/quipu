<script lang="ts">
	import AccountCard from '#lib/components/AccountCard.svelte';
	import { LOAN_DIRECTION_LABELS, LOAN_DIRECTIONS, type LoanSummary } from '#lib/loan-form.ts';
	import { formatCents } from '#lib/money.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const sections = $derived([
		{ title: 'Efectivo y bancos', accounts: data.active.filter((account) => account.kind !== 'credit_card') },
		{ title: 'Tarjetas de crédito', accounts: data.active.filter((account) => account.kind === 'credit_card') }
	]);
	const loanGroups = $derived(
		LOAN_DIRECTIONS.map((direction) => ({
			direction,
			loans: data.loans.filter((loan) => loan.direction === direction)
		})).filter((group) => group.loans.length > 0)
	);
</script>

{#snippet loanCard(loan: LoanSummary)}
	<a href="/loans/{loan.id}" class="block rounded-2xl bg-white p-4 shadow-sm active:bg-stone-50 dark:bg-stone-900 dark:active:bg-stone-800">
		<p class="truncate font-medium">{loan.person}</p>
		<p class="mt-2 text-lg font-semibold tabular-nums">{formatCents(loan.pendingCents, loan.currency)}</p>
		<p class="mt-1 text-sm text-stone-500 tabular-nums">de {formatCents(loan.totalCents, loan.currency)}</p>
	</a>
{/snippet}

<svelte:head>
	<title>Cuentas · Quipu</title>
</svelte:head>

<header class="flex items-center justify-between py-2">
	<div class="flex items-center gap-3">
		<a href="/" class="lg:hidden rounded-full px-3 py-1.5 text-sm text-stone-600 active:bg-stone-200 dark:text-stone-400 dark:active:bg-stone-800">
			‹ Inicio
		</a>
		<h1 class="text-lg font-semibold">Cuentas</h1>
	</div>
	<a href="/accounts/new" class="rounded-full bg-teal-700 px-4 py-1.5 text-sm font-semibold text-white active:scale-95 dark:bg-teal-600">
		+ Nueva
	</a>
</header>

{#each sections as section (section.title)}
	{#if section.accounts.length > 0}
		<section class="mt-6">
			<h2 class="mb-2 text-sm font-medium text-stone-600 dark:text-stone-400">{section.title}</h2>
			<div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
				{#each section.accounts as account (account.id)}
					<AccountCard {account} />
				{/each}
			</div>
		</section>
	{/if}
{/each}

{#if data.archived.length > 0}
	<details class="mt-8">
		<summary class="cursor-pointer text-sm text-stone-500">Archivadas ({data.archived.length})</summary>
		<div class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 opacity-70">
			{#each data.archived as account (account.id)}
				<AccountCard {account} />
			{/each}
		</div>
	</details>
{/if}

<section class="mt-8 pb-8">
	<div class="mb-2 flex items-center justify-between">
		<h2 class="text-lg font-semibold">Préstamos</h2>
		<a href="/loans/new" class="rounded-full px-3 py-1.5 text-sm font-semibold text-teal-700 active:bg-stone-200 dark:text-teal-400 dark:active:bg-stone-800">
			+ Agregar
		</a>
	</div>
	{#if loanGroups.length === 0}
		<p class="rounded-2xl bg-white p-4 text-sm text-stone-500 shadow-sm dark:bg-stone-900">No tienes préstamos pendientes.</p>
	{/if}
	{#each loanGroups as group (group.direction)}
		<h3 class="mt-4 mb-2 text-sm font-medium text-stone-600 dark:text-stone-400">{LOAN_DIRECTION_LABELS[group.direction]}</h3>
		<div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
			{#each group.loans as loan (loan.id)}
				{@render loanCard(loan)}
			{/each}
		</div>
	{/each}
	{#if data.settledLoans.length > 0}
		<details class="mt-4">
			<summary class="cursor-pointer text-sm text-stone-500">Préstamos archivados ({data.settledLoans.length})</summary>
			<div class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 opacity-70">
				{#each data.settledLoans as loan (loan.id)}
					{@render loanCard(loan)}
				{/each}
			</div>
		</details>
	{/if}
</section>
