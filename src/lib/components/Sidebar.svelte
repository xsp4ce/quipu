<script lang="ts">
	import { page } from '$app/state';

	const LINKS = [
		{ href: '/', label: 'Inicio', prefixes: [] },
		{ href: '/accounts', label: 'Cuentas', prefixes: ['/accounts', '/loans'] },
		{ href: '/reports', label: 'Reportes', prefixes: ['/reports'] },
		{ href: '/settings', label: 'Ajustes', prefixes: ['/settings'] }
	];

	const path = $derived(page.url.pathname);

	const newMovementHref = $derived.by(() => {
		if (page.route.id === '/accounts/[id]') return `/movements/new?accountId=${page.params.id}`;
		const day = path === '/' ? page.url.searchParams.get('day') : null;
		return day ? `/movements/new?day=${encodeURIComponent(day)}` : '/movements/new';
	});

	function isActive(link: (typeof LINKS)[number]): boolean {
		if (link.href === '/') return path === '/';
		return link.prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
	}
</script>

<aside class="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-stone-200 bg-white px-4 py-8 lg:flex dark:border-stone-800 dark:bg-stone-900">
	<a href="/" class="px-3 text-xl font-semibold tracking-tight">Quipu</a>
	<a
		href={newMovementHref}
		class="mt-6 rounded-2xl bg-teal-700 py-3 text-center font-semibold text-white shadow-sm hover:bg-teal-800 active:scale-[0.98] dark:bg-teal-600 dark:hover:bg-teal-700"
	>
		+ Registrar
	</a>
	<nav class="mt-6 flex flex-col gap-1" aria-label="Principal">
		{#each LINKS as link (link.href)}
			{@const active = isActive(link)}
			<a
				href={link.href}
				aria-current={active ? 'page' : undefined}
				class="rounded-xl px-3 py-2.5 text-sm font-medium {active
					? 'bg-stone-100 dark:bg-stone-800'
					: 'text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800'}"
			>
				{link.label}
			</a>
		{/each}
	</nav>
</aside>
