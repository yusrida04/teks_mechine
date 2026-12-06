<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { untrack } from 'svelte';
	import type { PageData } from './$types';
	import SlotMachine from '#lib/components/SlotMachine.svelte';
	import ResultBoxes from '#lib/components/ResultBoxes.svelte';
	import AddOptions from '#lib/components/AddOptions.svelte';
	import UsedOptions from '#lib/components/UsedOptions.svelte';
	import { getAvailableByReel, refillOptions, spinReels } from '#lib/pick.js';
	import type { HoldState, ReelKey, SlotOption, SpinResult } from '#lib/types.js';

	let { data }: { data: PageData } = $props();

	let localOptions = $state<SlotOption[]>([]);
	let spinId = $state(0);
	let spinning = $state(false);
	let leverPulled = $state(false);
	let hasSpun = $state(false);
	let visibleResultCount = $state(0);
	let stoppedReels = $state<Set<ReelKey>>(new Set());
	let pendingRefilledReels = $state<ReelKey[]>([]);
	let submittingUse = $state(false);
	let useNotice = $state<string | null>(null);

	let showAddModal = $state(false);
	let showUsedModal = $state(false);

	let holds = $state<HoldState>({
		tema: false,
		jenis_web: false,
		font: false
	});

	let currentResult = $state<SpinResult>({
		tema: null,
		jenis_web: null,
		font: null
	});

	let useFormEl: HTMLFormElement | undefined = $state();

	$effect(() => {
		const options = data.options;
		localOptions = options;

		untrack(() => {
			if (!currentResult.tema || !currentResult.jenis_web || !currentResult.font) {
				currentResult = {
					tema: getAvailableByReel(options, 'tema')[0] ?? options.find((o) => o.reel === 'tema') ?? null,
					jenis_web:
						getAvailableByReel(options, 'jenis_web')[0] ??
						options.find((o) => o.reel === 'jenis_web') ??
						null,
					font: getAvailableByReel(options, 'font')[0] ?? options.find((o) => o.reel === 'font') ?? null
				};
			}
		});
	});

	$effect(() => {
		function handleVisibilityChange() {
			if (document.visibilityState === 'visible') {
				invalidateAll();
			}
		}

		document.addEventListener('visibilitychange', handleVisibilityChange);
		return () => {
			document.removeEventListener('visibilitychange', handleVisibilityChange);
		};
	});

	let optionsByReel = $derived<Record<ReelKey, SlotOption[]>>({
		tema: getAvailableByReel(localOptions, 'tema'),
		jenis_web: getAvailableByReel(localOptions, 'jenis_web'),
		font: getAvailableByReel(localOptions, 'font')
	});

	let usedCount = $derived(localOptions.filter((item) => item.status === 'terpakai').length);

	let canUse = $derived(
		!spinning &&
			hasSpun &&
			Boolean(currentResult.tema && currentResult.jenis_web && currentResult.font)
	);

	function handleToggleHold(reel: ReelKey) {
		if (spinning) return;
		holds = {
			...holds,
			[reel]: !holds[reel]
		};
	}

	function handlePullLever() {
		if (spinning || leverPulled) return;

		useNotice = null;
		const reducedMotion =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		leverPulled = true;
		const pullDelay = reducedMotion ? 0 : 340;

		setTimeout(() => {
			leverPulled = false;

			let workingOptions = localOptions;
			const outcome = spinReels(workingOptions, currentResult, holds);

			if (outcome.refilledReels.length > 0) {
				for (const reel of outcome.refilledReels) {
					workingOptions = refillOptions(workingOptions, reel);
				}
				localOptions = workingOptions;
				pendingRefilledReels = Array.from(
					new Set([...pendingRefilledReels, ...outcome.refilledReels])
				);
			}

			currentResult = outcome.result;
			spinning = true;
			hasSpun = true;
			visibleResultCount = 0;
			stoppedReels = new Set();
			spinId += 1;
		}, pullDelay);
	}

	function handleReelStop(reel: ReelKey) {
		const nextStopped = new Set(stoppedReels);
		nextStopped.add(reel);
		stoppedReels = nextStopped;

		if (reel === 'tema') {
			visibleResultCount = Math.max(visibleResultCount, 1);
		} else if (reel === 'jenis_web') {
			visibleResultCount = Math.max(visibleResultCount, 2);
		} else if (reel === 'font') {
			visibleResultCount = 3;
		}

		if (nextStopped.size >= 3) {
			spinning = false;
			visibleResultCount = 3;
		}
	}

	function handleUseCombination() {
		if (!canUse || !useFormEl) return;
		useFormEl.requestSubmit();
	}
</script>

<div class="mx-auto -my-5 flex min-h-dvh w-full max-w-5xl flex-col py-5 sm:-my-8 sm:py-8">
	<header class="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
		<h1 class="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
			Mesin Brief Web
		</h1>

		<div class="flex flex-wrap items-center gap-2">
			<button
				type="button"
				onclick={() => (showAddModal = true)}
				class="rounded-xl border-2 border-[var(--outline)] bg-[var(--reel-bg)] px-3.5 py-2 text-xs font-bold shadow-[0_3px_0_var(--outline)] transition-colors hover:bg-[var(--gold-light)] sm:text-sm"
			>
				Tambah opsi
			</button>

			<button
				type="button"
				onclick={() => (showUsedModal = true)}
				class="rounded-xl border-2 border-(--outline)] bg-(--reel-bg)] px-3.5 py-2 text-xs font-bold shadow-[0_3px_0_var(--outline)] transition-colors hover:bg-(--gold-light)] sm:text-sm"
			>
				Terpakai ({usedCount})
			</button>

			{#if data.authenticated}
				<form method="POST" action="?/logout" use:enhance>
					<button
						type="submit"
						class="rounded-xl border-2 border-(--outline)] bg-white px-3.5 py-2 text-xs font-semibold hover:bg-(--cabinet)]/20 sm:text-sm"
					>
						Keluar
					</button>
				</form>
			{:else}
				<a
					href="/login"
					class="rounded-xl border-2 border-(--outline)] bg-white px-3.5 py-2 text-xs font-semibold hover:bg-(--gold-light)] sm:text-sm"
				>
					Masuk
				</a>
			{/if}
		</div>
	</header>

	<main class="flex flex-1 flex-col items-center justify-center">
		<SlotMachine
			{optionsByReel}
			result={currentResult}
			{holds}
			{spinId}
			{spinning}
			{leverPulled}
			onPullLever={handlePullLever}
			onToggleHold={handleToggleHold}
			onReelStop={handleReelStop}
		/>

		<ResultBoxes
			result={currentResult}
			visibleCount={visibleResultCount}
			{hasSpun}
			{canUse}
			isAuthenticated={data.authenticated}
			{submittingUse}
			onUseCombination={handleUseCombination}
		/>

		{#if useNotice}
			<p class="mt-3 rounded-xl border-2 border-(--outline)] bg-(--reel-bg)] px-4 py-2 text-xs font-semibold sm:text-sm">
				{useNotice}
			</p>
		{/if}
	</main>
</div>

<form
	bind:this={useFormEl}
	method="POST"
	action="?/use"
	class="hidden"
	use:enhance={() => {
		submittingUse = true;
		useNotice = null;
		return async ({ result, update }) => {
			await update();
			submittingUse = false;
			if (result.type === 'success') {
				pendingRefilledReels = [];
				holds = { tema: false, jenis_web: false, font: false };
				hasSpun = false;
				useNotice = 'Kombinasi ditandai sebagai terpakai.';
			} else if (result.type === 'failure') {
				const errData = result.data as { message?: string } | undefined;
				useNotice = errData?.message ?? 'Gagal menyimpan kombinasi.';
			}
		};
	}}
>
	<input type="hidden" name="temaId" value={currentResult.tema?.id ?? ''} />
	<input type="hidden" name="jenisWebId" value={currentResult.jenis_web?.id ?? ''} />
	<input type="hidden" name="fontId" value={currentResult.font?.id ?? ''} />
	<input type="hidden" name="refilledReels" value={pendingRefilledReels.join(',')} />
</form>

<AddOptions
	open={showAddModal}
	isAuthenticated={data.authenticated}
	onClose={() => (showAddModal = false)}
/>

<UsedOptions
	open={showUsedModal}
	isAuthenticated={data.authenticated}
	options={localOptions}
	onClose={() => (showUsedModal = false)}
/>
