import type { ReelKey, SlotOption } from './types';

export const SEED_OPTIONS: Record<ReelKey, string[]> = {
	tema: [
		'Anime',
		'BTS',
		'Ghibli',
		'Y2K',
		'Coquette',
		'Cyberpunk',
		'Brutalism',
		'Minimalist',
		'Retro 90s',
		'Vaporwave',
		'Cottagecore',
		'Dark Academia',
		'Bauhaus',
		'Memphis',
		'Lo-fi',
		'Glassmorphism',
		'Neo-Pop',
		'Pastel Goth',
		'Pixel Art',
		'Art Deco'
	],
	jenis_web: [
		'Landing Page',
		'Portofolio',
		'Link-in-Bio',
		'Undangan Digital',
		'Halaman 404',
		'Toko Online',
		'Blog Pribadi',
		'Profil Komunitas',
		'Menu Kafe',
		'Katalog Produk',
		'Galeri Foto',
		'Kartu Nama Digital',
		'Dashboard Pribadi',
		'Halaman Event',
		'Papan Pengumuman'
	],
	font: [
		'Playfair Display',
		'Caveat',
		'Press Start 2P',
		'Syne',
		'Space Grotesk',
		'Instrument Serif',
		'Silkscreen',
		'Bricolage Grotesque',
		'DM Serif Display',
		'Pacifico',
		'JetBrains Mono',
		'Fraunces',
		'Rubik Bubbles',
		'Cormorant Garamond',
		'Bebas Neue'
	]
};

export function createSampleOptions(): SlotOption[] {
	const now = new Date().toISOString();
	const items: SlotOption[] = [];

	(Object.keys(SEED_OPTIONS) as ReelKey[]).forEach((reel) => {
		SEED_OPTIONS[reel].forEach((label, index) => {
			items.push({
				id: `${reel}-${index + 1}`,
				reel,
				label,
				status: 'tersedia',
				created_at: now,
				used_at: null
			});
		});
	});

	return items;
}
