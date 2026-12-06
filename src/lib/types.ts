export type ReelKey = 'tema' | 'jenis_web' | 'font';

export type OptionStatus = 'tersedia' | 'terpakai';

export interface SlotOption {
	id: string;
	reel: ReelKey;
	label: string;
	status: OptionStatus;
	created_at: string;
	used_at: string | null;
}

export interface SpinResult {
	tema: SlotOption | null;
	jenis_web: SlotOption | null;
	font: SlotOption | null;
}

export interface HoldState {
	tema: boolean;
	jenis_web: boolean;
	font: boolean;
}

export interface ReelMeta {
	key: ReelKey;
	title: string;
	resultTitle: string;
}

export const REEL_LIST: ReelMeta[] = [
	{ key: 'tema', title: 'Tema', resultTitle: 'Tema desain' },
	{ key: 'jenis_web', title: 'Jenis Web', resultTitle: 'Jenis halaman' },
	{ key: 'font', title: 'Font', resultTitle: 'Tipografi' }
];
