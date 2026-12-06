<script lang="ts">
	import './layout.css';
	import '../lib/styles/machine.css';
	import favicon from '../lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="min-h-screen px-3 py-5 sm:px-6 sm:py-8">
	{@render children()}
</div>
