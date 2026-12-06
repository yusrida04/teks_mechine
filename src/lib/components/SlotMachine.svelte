<script lang="ts">
	import { REEL_LIST, type HoldState, type ReelKey, type SlotOption, type SpinResult } from '#lib/types.js';
	import Reel from './Reel.svelte';
	import Lever from './Lever.svelte';

	interface Props {
		optionsByReel: Record<ReelKey, SlotOption[]>;
		result: SpinResult;
		holds: HoldState;
		spinId: number;
		spinning: boolean;
		leverPulled: boolean;
		onPullLever: () => void;
		onToggleHold: (reel: ReelKey) => void;
		onReelStop: (reel: ReelKey) => void;
	}

	let {
		optionsByReel,
		result,
		holds,
		spinId,
		spinning,
		leverPulled,
		onPullLever,
		onToggleHold,
		onReelStop
	}: Props = $props();

	const topBulbs = Array.from({ length: 11 }, (_, i) => i);
	const sideBulbs = Array.from({ length: 4 }, (_, i) => i);
</script>

<section class="machine-stage" aria-label="Mesin slot teks">
	<div class="machine-assembly machine-assembly-centered">
		<div class="machine-cabinet">
			<div class="cabinet-bulbs-top" aria-hidden="true">
				{#each topBulbs as idx (idx)}
					<span class="cabinet-bulb" class:odd={idx % 2 === 1}></span>
				{/each}
			</div>

			<div class="cabinet-bulbs-side left" aria-hidden="true">
				{#each sideBulbs as idx (idx)}
					<span class="cabinet-bulb" class:odd={idx % 2 === 1}></span>
				{/each}
			</div>

			<div class="cabinet-bulbs-side right" aria-hidden="true">
				{#each sideBulbs as idx (idx)}
					<span class="cabinet-bulb" class:odd={idx % 2 === 1}></span>
				{/each}
			</div>

			<div class="machine-frame">
				<div class="reels-grid">
					{#each REEL_LIST as meta, index (meta.key)}
						<Reel
							reel={meta.key}
							title={meta.title}
							pool={optionsByReel[meta.key]}
							selected={result[meta.key]}
							{spinId}
							reelIndex={index}
							spinDelayMs={index * 260}
							held={holds[meta.key]}
							{spinning}
							{onToggleHold}
							{onReelStop}
						/>
					{/each}
				</div>
			</div>
		</div>

		<Lever disabled={spinning} pulled={leverPulled} onPull={onPullLever} />
	</div>
</section>
