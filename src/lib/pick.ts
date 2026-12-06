import type { HoldState, ReelKey, SlotOption, SpinResult } from './types';

export function getAvailableByReel(options: SlotOption[], reel: ReelKey): SlotOption[] {
	return options.filter((item) => item.reel === reel && item.status === 'tersedia');
}

export function getUsedByReel(options: SlotOption[], reel: ReelKey): SlotOption[] {
	return options.filter((item) => item.reel === reel && item.status === 'terpakai');
}

export function pickRandomOption(
	pool: SlotOption[],
	excludeId?: string | null
): SlotOption | null {
	if (pool.length === 0) return null;
	if (pool.length === 1) return pool[0];

	const filtered = excludeId ? pool.filter((item) => item.id !== excludeId) : pool;
	const candidates = filtered.length > 0 ? filtered : pool;
	const index = Math.floor(Math.random() * candidates.length);
	return candidates[index] ?? null;
}

export interface SpinOutcome {
	result: SpinResult;
	refilledReels: ReelKey[];
}

export function spinReels(
	options: SlotOption[],
	currentResult: SpinResult,
	holds: HoldState
): SpinOutcome {
	const reels: ReelKey[] = ['tema', 'jenis_web', 'font'];
	const nextResult: SpinResult = {
		tema: currentResult.tema,
		jenis_web: currentResult.jenis_web,
		font: currentResult.font
	};
	const refilledReels: ReelKey[] = [];

	for (const reel of reels) {
		if (holds[reel] && currentResult[reel]) {
			continue;
		}

		let available = getAvailableByReel(options, reel);
		if (available.length === 0) {
			const used = getUsedByReel(options, reel);
			if (used.length > 0) {
				available = used;
				refilledReels.push(reel);
			}
		}

		const previousId = currentResult[reel]?.id ?? null;
		nextResult[reel] = pickRandomOption(available, previousId);
	}

	return {
		result: nextResult,
		refilledReels
	};
}

export function refillOptions(options: SlotOption[], reel: ReelKey): SlotOption[] {
	return options.map((item) =>
		item.reel === reel
			? {
					...item,
					status: 'tersedia',
					used_at: null
				}
			: item
	);
}

export function parseOptionLines(
	rawText: string,
	existingOptions: SlotOption[],
	targetReel: ReelKey
): string[] {
	const existingNormalized = new Set(
		existingOptions
			.filter((item) => item.reel === targetReel)
			.map((item) => item.label.trim().toLowerCase())
	);

	const added: string[] = [];
	const lines = rawText.split(/\r?\n/);

	for (const line of lines) {
		const trimmed = line.trim();
		if (!trimmed) continue;
		const normalized = trimmed.toLowerCase();
		if (existingNormalized.has(normalized)) continue;
		existingNormalized.add(normalized);
		added.push(trimmed);
	}

	return added;
}
