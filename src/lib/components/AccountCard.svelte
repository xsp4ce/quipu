<script lang="ts">
	import { ACCOUNT_KIND_LABELS, type AccountSummary } from '#lib/account-form.ts';
	import { formatShortDay } from '#lib/dates.ts';
	import { formatAbsCents, formatCents } from '#lib/money.ts';

	let { account }: { account: AccountSummary } = $props();
</script>

<a href="/accounts/{account.id}" class="block rounded-2xl bg-white p-4 shadow-sm active:bg-stone-50 dark:bg-stone-900 dark:active:bg-stone-800">
	<div class="flex items-baseline justify-between gap-3">
		<p class="truncate font-medium">{account.name}</p>
		<p class="shrink-0 text-xs text-stone-500">{account.institution ?? ACCOUNT_KIND_LABELS[account.kind]}</p>
	</div>

	{#if account.card}
		<p class="mt-2 text-lg font-semibold tabular-nums">
			{#if account.card.availableCents === null}
				<span class="text-sm font-normal text-stone-500">Define el tipo de cambio en Ajustes</span>
			{:else if account.card.availableCents < 0}
				<span class="text-red-600">Sobrelínea {formatAbsCents(account.card.availableCents, 'PEN')}</span>
			{:else}
				{formatCents(account.card.availableCents, 'PEN')}
			{/if}
		</p>
		<p class="mt-1 text-sm text-stone-500 tabular-nums">
			Deuda{#each account.currencies as currency (currency)}{' - '}{formatCents(account.card.debt[currency], currency)}{/each}
		</p>
		{#if account.card.cycle}
			<p class="text-sm text-stone-500">Pago {formatShortDay(account.card.cycle.nextPaymentDue)}</p>
		{/if}
	{:else}
		<div class="mt-2 flex flex-wrap gap-x-4 text-lg font-semibold tabular-nums">
			{#each account.currencies as currency (currency)}
				<span class:text-red-600={account.balances[currency] < 0}>{formatCents(account.balances[currency], currency)}</span>
			{/each}
		</div>
	{/if}
</a>
