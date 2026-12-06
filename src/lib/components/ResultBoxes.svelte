<script lang="ts">
	import { REEL_LIST, type SpinResult } from '#lib/types.js';

	interface Props {
		result: SpinResult;
		visibleCount: number;
		hasSpun: boolean;
		canUse: boolean;
		animateUseButton: boolean;
		useNotice: string | null;
		isAuthenticated: boolean;
		submittingUse: boolean;
		onUseCombination: () => void;
	}

	let {
		result,
		visibleCount,
		hasSpun,
		canUse,
		animateUseButton,
		useNotice,
		isAuthenticated,
		submittingUse,
		onUseCombination
	}: Props = $props();

	function getFontStyle(reelKey: string, label: string | undefined): string | undefined {
		if (reelKey !== 'font' || !label) return undefined;
		return `'${label}', 'Space Grotesk', sans-serif`;
	}
</script>

<section class="results-section results-aligned-with-machine mt-6" aria-label="Hasil putaran">
	<div class="results-grid">
		{#each REEL_LIST as meta, index (meta.key)}
			{@const item = result[meta.key]}
			{@const isVisible = index < visibleCount}
			<div class="result-card">
				<span class="text-[0.7rem] font-semibold tracking-wider uppercase opacity-75 sm:text-xs">
					{meta.resultTitle}
				</span>
				<p
					class="mt-1.5 line-clamp-2 text-sm font-bold leading-snug sm:text-lg"
					style:font-family={isVisible ? getFontStyle(meta.key, item?.label) : undefined}
				>
					{#if isVisible && item}
						{item.label}
					{:else}
						—
					{/if}
				</p>
			</div>
		{/each}
	</div>

	<div class="results-actions-slot">
		{#if (hasSpun && canUse) || useNotice}
			<div class="results-actions">
				{#if hasSpun && canUse}
					<div
						class="flex flex-col items-center gap-2"
						class:use-combination-enter={animateUseButton}
					>
						<button
							type="button"
							disabled={submittingUse || !isAuthenticated}
							onclick={onUseCombination}
							class="inline-flex max-w-full items-center justify-center rounded-xl border-[3px] border-[var(--outline)] bg-[var(--accent)] px-5 py-2.5 text-center text-sm font-bold text-[var(--text)] shadow-[0_4px_0_var(--outline)] transition-transform active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
						>
							{submittingUse ? 'Menyimpan...' : 'Pakai kombinasi ini'}
						</button>
						{#if !isAuthenticated}
							<p class="max-w-full text-center text-xs opacity-75">
								<a href="/login" class="font-semibold underline">Masuk</a> untuk menandai kombinasi sebagai terpakai.
							</p>
						{/if}
					</div>
				{/if}
				{#if useNotice}
					<p class="mt-3 rounded-xl border-2 border-(--outline)] bg-(--reel-bg)] px-4 py-2 text-xs font-semibold sm:text-sm">
						{useNotice}
					</p>
				{/if}
			</div>
		{/if}
	</div>
</section>
