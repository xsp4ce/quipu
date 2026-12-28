<script lang="ts">
	import LoanForm from '#lib/components/LoanForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Agregar préstamo · Quipu</title>
</svelte:head>

<header class="flex items-center gap-3 py-2">
	<a href="/accounts" class="rounded-full px-3 py-1.5 text-sm text-stone-600 active:bg-stone-200 dark:text-stone-400 dark:active:bg-stone-800">
		‹ Cuentas
	</a>
	<h1 class="truncate text-lg font-semibold">Agregar préstamo</h1>
</header>

<div class="mt-4">
	<p class="mb-6 text-sm text-stone-500">Para préstamos que ya tenías. Los nuevos se crean al registrar el movimiento.</p>
	{#key form}
		<LoanForm values={form?.values ?? data.values} errors={form?.errors} submitLabel="Agregar préstamo" />
	{/key}
</div>
