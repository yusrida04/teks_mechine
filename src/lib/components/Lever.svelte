<script lang="ts">
	interface Props {
		disabled: boolean;
		pulled: boolean;
		onPull: () => void;
	}

	let { disabled, pulled, onPull }: Props = $props();
</script>

<button
	type="button"
	class="lever-button"
	class:is-pulled={pulled}
	{disabled}
	onclick={onPull}
	aria-label="Tarik tuas untuk memutar mesin"
	title="Tarik tuas"
>
	<svg
		class="lever-svg"
		viewBox="0 0 72 180"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		aria-hidden="true"
	>
		<!-- Dudukan emas di sisi kabinet -->
		<rect
			x="2"
			y="102"
			width="22"
			height="38"
			rx="7"
			fill="var(--gold)"
			stroke="var(--outline)"
			stroke-width="4"
		/>
		<circle
			cx="13"
			cy="121"
			r="4"
			fill="var(--gold-light)"
			stroke="var(--outline)"
			stroke-width="2.5"
		/>

		<!-- Batang & bola tuas yang berputar dari titik dudukan -->
		<g class="lever-arm" class:is-pulled={pulled}>
			<path
				d="M15 119 L38 42"
				stroke="var(--outline)"
				stroke-width="11"
				stroke-linecap="round"
			/>
			<path
				d="M15 119 L38 42"
				stroke="var(--gold-light)"
				stroke-width="5"
				stroke-linecap="round"
			/>
			<circle
				cx="41"
				cy="32"
				r="18"
				fill="var(--lever)"
				stroke="var(--outline)"
				stroke-width="4"
			/>
			<circle cx="35" cy="25" r="5" fill="rgba(255, 255, 255, 0.45)" />
		</g>
	</svg>
</button>
