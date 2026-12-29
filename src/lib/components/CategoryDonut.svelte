<script lang="ts">
	import { fade, slide } from 'svelte/transition';
	import type { CurrencyAmounts } from '#lib/account-form.ts';
	import { categoryStyle, type CategoryReport } from '#lib/category-report.ts';
	import { CURRENCIES, formatCents, type Currency } from '#lib/money.ts';

	type Props = {
		title: string;
		empty: string;
		categories: CategoryReport[];
		totals: CurrencyAmounts;
		month: string;
	};

	let { title, empty, categories, totals, month }: Props = $props();

	const RADIUS = 92;
	const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
	const GAP = 2;
	const WIDTH = { idle: 34, selected: 48, dimmed: 20 };
	const BASE_ICON_SIZE = 18;
	const MIN_SHARE = { idle: 0.055, selected: 0.2 };
	const MAX_ICON_SIZE = 24;
	const ICON_FILL = 0.55;

	let selectedId = $state<string | null>(null);
	let preferredCurrency = $state<Currency>('PEN');

	const availableCurrencies = $derived(CURRENCIES.filter((currency) => totals[currency] > 0));
	const currency = $derived(availableCurrencies.includes(preferredCurrency) ? preferredCurrency : (availableCurrencies[0] ?? 'PEN'));
	const selected = $derived(categories.find((category) => category.id === selectedId) ?? null);

	const slices = $derived.by(() => {
		const visible = categories.filter((category) => category.amounts[currency] > 0);
		const shares = displayShares(
			visible.map((category) => category.amounts[currency] / totals[currency]),
			visible.findIndex((category) => category.id === selectedId)
		);
		let start = 0;
		return visible.map((category, index) => {
			const share = shares[index];
			const angle = (start + share / 2) * 2 * Math.PI - Math.PI / 2;
			const slice = {
				category,
				style: categoryStyle(category.name),
				length: visible.length === 1 ? CIRCUMFERENCE : Math.max(share * CIRCUMFERENCE - GAP, 1),
				offset: -start * CIRCUMFERENCE,
				x: 120 + RADIUS * Math.cos(angle),
				y: 120 + RADIUS * Math.sin(angle)
			};
			start += share;
			return slice;
		});
	});

	function formatShare(amount: number, total: number): string {
		if (total <= 0 || amount <= 0) return '0%';
		const percentage = (amount / total) * 100;
		return percentage < 1 ? '<1%' : `${Math.round(percentage)}%`;
	}

	function toggle(category: CategoryReport) {
		if (selectedId === category.id) {
			selectedId = null;
			return;
		}
		selectedId = category.id;
		if (category.amounts[currency] === 0) preferredCurrency = currency === 'PEN' ? 'USD' : 'PEN';
	}

	function displayShares(shares: number[], selectedIndex: number): number[] {
		const raised = shares.map((share) => Math.max(share, MIN_SHARE.idle));
		const sum = raised.reduce((total, share) => total + share, 0);
		const base = raised.map((share) => share / sum);
		if (selectedIndex < 0 || base.length === 1) return base;
		const grown = Math.max(base[selectedIndex], MIN_SHARE.selected);
		const shrink = (1 - grown) / (1 - base[selectedIndex]);
		return base.map((share, index) => (index === selectedIndex ? grown : share * shrink));
	}

	function iconSize(length: number, width: number): number {
		return Math.min(Math.min(length, width) * ICON_FILL, MAX_ICON_SIZE);
	}

	function stateOf(id: string): keyof typeof WIDTH {
		if (!selected) return 'idle';
		return selected.id === id ? 'selected' : 'dimmed';
	}
</script>

<section class="category-colors mt-6 min-w-0">
	<div class="mb-2 flex items-center justify-between gap-3">
		<h2 class="text-sm font-medium text-stone-600 dark:text-stone-400">{title}</h2>
		{#if availableCurrencies.length > 1}
			<div class="flex gap-1 rounded-full bg-stone-200 p-1 dark:bg-stone-800">
				{#each CURRENCIES as option (option)}
					<button
						type="button"
						aria-pressed={currency === option}
						onclick={() => (preferredCurrency = option)}
						class="rounded-full px-3 py-1 text-xs font-semibold {currency === option
							? 'bg-white shadow-sm dark:bg-stone-950'
							: 'text-stone-600 dark:text-stone-400'}"
					>
						{option === 'PEN' ? 'S/' : 'US$'}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	{#if categories.length === 0}
		<p class="rounded-2xl bg-white p-4 text-sm text-stone-500 shadow-sm dark:bg-stone-900">{empty}</p>
	{:else}
		<div class="overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-stone-900">
			<div class="relative mx-auto aspect-square w-full max-w-72 p-3">
				<svg viewBox="0 0 240 240" class="size-full" role="group" aria-label={title}>
					<g transform="rotate(-90 120 120)">
						{#each slices as slice (slice.category.id)}
							{@const state = stateOf(slice.category.id)}
							<circle
								class="slice"
								cx="120"
								cy="120"
								r={RADIUS}
								fill="none"
								role="button"
								tabindex="0"
								aria-pressed={state === 'selected'}
								aria-label="{slice.category.name}, {formatShare(slice.category.amounts[currency], totals[currency])}"
								style:stroke={slice.style.color}
								style:stroke-width="{WIDTH[state]}px"
								style:stroke-dasharray="{slice.length}px {CIRCUMFERENCE}px"
								style:stroke-dashoffset="{slice.offset}px"
								style:opacity={state === 'dimmed' ? 0.45 : 1}
								onclick={() => toggle(slice.category)}
								onkeydown={(event) => {
									if (event.key !== 'Enter' && event.key !== ' ') return;
									event.preventDefault();
									toggle(slice.category);
								}}
							/>
						{/each}
					</g>
					{#each slices as slice (slice.category.id)}
						{@const state = stateOf(slice.category.id)}
						{@const size = iconSize(slice.length, WIDTH[state])}
						<text
							class="slice-icon"
							text-anchor="middle"
							dy="0.35em"
							font-size={BASE_ICON_SIZE}
							aria-hidden="true"
							style:transform="translate({slice.x}px, {slice.y}px) scale({size / BASE_ICON_SIZE})">{slice.style.icon}</text>
					{/each}
				</svg>

				<div class="pointer-events-none absolute inset-0 flex items-center justify-center">
					{#key selected?.id}
						<div class="w-32 text-center" aria-live="polite" in:fade={{ duration: 200 }}>
							{#if selected}
								<p class="text-sm leading-tight font-medium">{selected.name}</p>
								<p class="text-2xl font-semibold">{formatShare(selected.amounts[currency], totals[currency])}</p>
							{:else}
								<p class="text-sm text-stone-500">Total</p>
							{/if}
							{#each CURRENCIES as option (option)}
								<p class="text-sm font-semibold tabular-nums">{formatCents((selected?.amounts ?? totals)[option], option)}</p>
							{/each}
						</div>
					{/key}
				</div>
			</div>

			<ul class="divide-y divide-stone-200 border-t border-stone-200 dark:divide-stone-800 dark:border-stone-800">
				{#each categories as category (category.id)}
					{@const style = categoryStyle(category.name)}
					{@const isSelected = selected?.id === category.id}
					<li class={isSelected ? 'bg-stone-50 dark:bg-stone-800/50' : ''}>
						<button type="button" aria-expanded={isSelected} onclick={() => toggle(category)} class="flex w-full items-start gap-3 px-4 py-3 text-left">
							<span class="flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-lg" style:border-color={style.color} aria-hidden="true">
								{style.icon}
							</span>
							<span class="min-w-0 flex-1">
								<span class="block font-medium">{category.name}</span>
								{#each CURRENCIES.filter((option) => category.amounts[option] > 0) as option (option)}
									<span class="mt-1 flex items-baseline justify-between gap-3 text-sm tabular-nums">
										<span class="font-semibold">{formatCents(category.amounts[option], option)}</span>
										<span class="text-stone-500">{formatShare(category.amounts[option], totals[option])}</span>
									</span>
									<span class="mt-1 block h-1.5 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
										<span
											class="block h-full rounded-full"
											style:background-color={style.color}
											style:width="{(category.amounts[option] / totals[option]) * 100}%"
										></span>
									</span>
								{/each}
							</span>
						</button>
						{#if isSelected}
							<a
								href="/reports/{category.id}?month={month}"
								transition:slide={{ duration: 200 }}
								class="block px-4 pb-3 pl-17 text-sm font-semibold text-teal-700 dark:text-teal-400"
							>
								Ver movimientos ›
							</a>
						{/if}
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</section>

<style>
	.category-colors {
		--category-0: #78716c;
		--category-1: #257de0;
		--category-2: #f47230;
		--category-3: #00b894;
		--category-4: #f2a600;
		--category-5: #ee7fac;
		--category-6: #008a17;
		--category-7: #6a4ce2;
		--category-8: #ec4647;
	}

	@media (prefers-color-scheme: dark) {
		.category-colors {
			--category-0: #a8a29e;
			--category-1: #338ced;
			--category-2: #e76624;
			--category-3: #00a888;
			--category-4: #d28e05;
			--category-5: #e24d8b;
			--category-6: #0aac23;
			--category-7: #9887ef;
			--category-8: #eb6263;
		}
	}

	.slice {
		cursor: pointer;
		outline: none;
		pointer-events: stroke;
		transition:
			stroke-width 350ms cubic-bezier(0.34, 1.4, 0.64, 1),
			stroke-dasharray 350ms ease,
			stroke-dashoffset 350ms ease,
			opacity 250ms ease;
	}

	.slice:focus-visible {
		filter: brightness(1.2);
	}

	.slice-icon {
		pointer-events: none;
		transition: transform 350ms cubic-bezier(0.34, 1.4, 0.64, 1);
	}

	@media (prefers-reduced-motion: reduce) {
		.slice,
		.slice-icon {
			transition: none;
		}
	}
</style>
