<script lang="ts">
	import './layout.css';
	import { page } from '$app/state';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const WIDE_ROUTES = ['/', '/accounts', '/accounts/[id]', '/loans/[id]', '/reports', '/reports/[categoryId]'];

	const showSidebar = $derived(page.url.pathname !== '/login');
	const widthClass = $derived(WIDE_ROUTES.includes(page.route.id ?? '') ? 'max-w-md md:max-w-2xl lg:max-w-6xl' : 'max-w-md lg:max-w-lg');
</script>

<svelte:head>
	<title>Quipu</title>
</svelte:head>

<div class="lg:flex">
	{#if showSidebar}
		<Sidebar />
	{/if}
	<div class="min-w-0 lg:flex-1 lg:px-4 lg:pt-4">
		<div
			class="mx-auto min-h-dvh px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:min-h-0 {widthClass}"
		>
			{@render children()}
		</div>
	</div>
</div>
