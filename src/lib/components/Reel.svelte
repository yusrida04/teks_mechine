<script lang="ts">
	import { untrack } from 'svelte';
	import type { ReelKey, SlotOption } from '#lib/types.js';

	interface Props {
		reel: ReelKey;
		title: string;
		pool: SlotOption[];
		selected: SlotOption | null;
		spinId: number;
		reelIndex: number;
		spinDelayMs: number;
		held: boolean;
		spinning: boolean;
		onToggleHold: (reel: ReelKey) => void;
		onReelStop: (reel: ReelKey) => void;
	}

	let {
		reel,
		title,
		pool,
		selected,
		spinId,
		reelIndex,
		spinDelayMs,
		held,
		spinning,
		onToggleHold,
		onReelStop
	}: Props = $props();

	let strip = $state<SlotOption[]>([]);
	let offsetIndex = $state(0);
	let durationMs = $state(0);
	let isSpinning = $state(false);
	let isBouncing = $state(false);
	let lastHandledSpinId = 0;
	let startTimer: ReturnType<typeof setTimeout> | null = null;
	let stopTimer: ReturnType<typeof setTimeout> | null = null;
	let rafOne: number | null = null;
	let rafTwo: number | null = null;

	function clearTimers() {
		if (startTimer !== null) {
			clearTimeout(startTimer);
			startTimer = null;
		}
		if (stopTimer !== null) {
			clearTimeout(stopTimer);
			stopTimer = null;
		}
		if (rafOne !== null) {
			cancelAnimationFrame(rafOne);
			rafOne = null;
		}
		if (rafTwo !== null) {
			cancelAnimationFrame(rafTwo);
			rafTwo = null;
		}
	}

	function finishSpin(target: SlotOption) {
		if (!isSpinning) return;

		if (stopTimer !== null) {
			clearTimeout(stopTimer);
			stopTimer = null;
		}

		strip = [target];
		offsetIndex = 0;
		durationMs = 0;
		isSpinning = false;
		isBouncing = true;
		onReelStop(reel);
	}

	function handleSpinTransitionEnd(event: TransitionEvent) {
		if (
			event.target !== event.currentTarget ||
			event.propertyName !== 'transform' ||
			!isSpinning ||
			!selected
		) {
			return;
		}

		finishSpin(selected);
	}

	function buildSpinStrip(
		startOption: SlotOption | null,
		targetOption: SlotOption,
		availablePool: SlotOption[],
		fillerCount: number
	): SlotOption[] {
		const items: SlotOption[] = [];
		if (startOption) {
			items.push(startOption);
		}
		const source = availablePool.length > 0 ? availablePool : [targetOption];
		for (let i = 0; i < fillerCount; i++) {
			const randomItem = source[Math.floor(Math.random() * source.length)] ?? targetOption;
			items.push(randomItem);
		}
		items.push(targetOption);
		return items;
	}

	$effect(() => {
		if (strip.length === 0 && selected) {
			strip = [selected];
			offsetIndex = 0;
			durationMs = 0;
		}
	});

	$effect(() => {
		const currentSpinId = spinId;
		const target = selected;

		if (currentSpinId === 0 || currentSpinId === lastHandledSpinId) {
			return;
		}

		lastHandledSpinId = currentSpinId;

		if (held || !target) {
			isSpinning = false;
			isBouncing = false;
			onReelStop(reel);
			return;
		}

		clearTimers();

		const reducedMotion =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (reducedMotion) {
			strip = [target];
			offsetIndex = 0;
			durationMs = 0;
			isSpinning = false;
			isBouncing = false;
			onReelStop(reel);
			return;
		}

		const { currentVisible, availablePool } = untrack(() => ({
			currentVisible: strip[offsetIndex] ?? target,
			availablePool: pool
		}));
		const fillerCount = 16 + reelIndex * 5;
		const spinDuration = 1550;

		strip = buildSpinStrip(currentVisible, target, availablePool, fillerCount);
		offsetIndex = 0;
		durationMs = 0;
		isSpinning = false;
		isBouncing = false;

		const startSpin = () => {
			startTimer = null;
			isSpinning = true;
			rafOne = requestAnimationFrame(() => {
				rafTwo = requestAnimationFrame(() => {
					durationMs = spinDuration;
					offsetIndex = strip.length - 1;
					stopTimer = setTimeout(() => finishSpin(target), spinDuration + 500);
				});
			});
		};

		startTimer = setTimeout(startSpin, spinDelayMs);

		return () => {
			clearTimers();
		};
	});

	function getItemFont(label: string): string | undefined {
		if (reel !== 'font') return undefined;
		return `'${label}', 'Space Grotesk', sans-serif`;
	}
</script>

<div class="reel-column">
	<div class="reel-title text-center text-xs font-semibold tracking-wide text-[var(--reel-bg)] uppercase sm:text-sm">
		{title}
	</div>

	<div
		class="reel-window"
		class:is-held={held}
		class:is-bouncing={isBouncing}
		aria-label={`Reel ${title}`}
	>
		<div
			class="reel-strip"
			class:is-spinning={isSpinning}
			style:--spin-duration={`${durationMs}ms`}
			style:transform={`translateY(calc(-${offsetIndex} * var(--reel-row-height)))`}
			ontransitionend={handleSpinTransitionEnd}
		>
			{#each strip as item, idx (`${item.id}-${idx}`)}
				<div
					class="reel-item"
					class:is-font-option={reel === 'font'}
					style:font-family={getItemFont(item.label)}
				>
					<span class="reel-item-text">{item.label}</span>
				</div>
			{/each}
		</div>
	</div>

	<button
		type="button"
		disabled={spinning || !selected}
		onclick={() => onToggleHold(reel)}
		aria-pressed={held}
		class="mx-auto inline-flex min-h-8 w-full items-center justify-center whitespace-nowrap rounded-lg border-2 border-[var(--outline)] px-2 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm {held
			? 'bg-[var(--accent)] text-[var(--text)]'
			: 'bg-[var(--reel-bg)] text-[var(--text)] hover:bg-[var(--gold-light)]'}"
	>
		{held ? 'Ditahan' : 'Tahan'}
	</button>
</div>
