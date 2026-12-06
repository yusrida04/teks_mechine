import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getSupabaseServerClient } from '#lib/server/supabase.js';
import { clearAuthCookie, isAuthenticated } from '#lib/server/auth.js';
import { createSampleOptions } from '#lib/seed.js';
import { parseOptionLines } from '#lib/pick.js';
import type { ReelKey, SlotOption } from '#lib/types.js';

function isValidReel(value: string): value is ReelKey {
	return value === 'tema' || value === 'jenis_web' || value === 'font';
}

export const load: PageServerLoad = async ({ cookies }) => {
	const supabase = getSupabaseServerClient();
	const authenticated = isAuthenticated(cookies);

	if (!supabase) {
		return {
			options: createSampleOptions(),
			authenticated,
			supabaseConfigured: false
		};
	}

	const { data, error } = await supabase
		.from('options')
		.select('id, reel, label, status, created_at, used_at')
		.order('created_at', { ascending: true });

	if (error || !data) {
		return {
			options: createSampleOptions(),
			authenticated,
			supabaseConfigured: true,
			loadError: 'Gagal memuat opsi dari database.'
		};
	}

	return {
		options: data as SlotOption[],
		authenticated,
		supabaseConfigured: true
	};
};

export const actions: Actions = {
	use: async ({ request, cookies }) => {
		if (!isAuthenticated(cookies)) {
			return fail(401, { action: 'use', message: 'Silakan masuk terlebih dahulu.' });
		}

		const supabase = getSupabaseServerClient();
		if (!supabase) {
			return fail(500, { action: 'use', message: 'Supabase belum dikonfigurasi.' });
		}

		const formData = await request.formData();
		const temaId = String(formData.get('temaId') ?? '').trim();
		const jenisWebId = String(formData.get('jenisWebId') ?? '').trim();
		const fontId = String(formData.get('fontId') ?? '').trim();
		const refilledRaw = String(formData.get('refilledReels') ?? '').trim();

		const ids = [temaId, jenisWebId, fontId].filter(Boolean);
		if (ids.length !== 3) {
			return fail(400, { action: 'use', message: 'Kombinasi belum lengkap.' });
		}

		const refilledReels = refilledRaw
			.split(',')
			.map((item) => item.trim())
			.filter(isValidReel);

		if (refilledReels.length > 0) {
			const { error: refillError } = await supabase
				.from('options')
				.update({ status: 'tersedia', used_at: null })
				.in('reel', refilledReels);

			if (refillError) {
				return fail(500, { action: 'use', message: 'Gagal mengisi ulang reel.' });
			}
		}

		const { error } = await supabase
			.from('options')
			.update({
				status: 'terpakai',
				used_at: new Date().toISOString()
			})
			.in('id', ids);

		if (error) {
			return fail(500, { action: 'use', message: 'Gagal menyimpan kombinasi.' });
		}

		return { action: 'use', success: true };
	},

	refill: async ({ request, cookies }) => {
		if (!isAuthenticated(cookies)) {
			return fail(401, { action: 'refill', message: 'Silakan masuk terlebih dahulu.' });
		}

		const supabase = getSupabaseServerClient();
		if (!supabase) {
			return fail(500, { action: 'refill', message: 'Supabase belum dikonfigurasi.' });
		}

		const formData = await request.formData();
		const reel = String(formData.get('reel') ?? '').trim();
		if (!isValidReel(reel)) {
			return fail(400, { action: 'refill', message: 'Reel tidak valid.' });
		}

		const { error } = await supabase
			.from('options')
			.update({ status: 'tersedia', used_at: null })
			.eq('reel', reel)
			.eq('status', 'terpakai');

		if (error) {
			return fail(500, { action: 'refill', message: 'Gagal mengisi ulang opsi.' });
		}

		return { action: 'refill', success: true };
	},

	restore: async ({ request, cookies }) => {
		if (!isAuthenticated(cookies)) {
			return fail(401, { action: 'restore', message: 'Silakan masuk terlebih dahulu.' });
		}

		const supabase = getSupabaseServerClient();
		if (!supabase) {
			return fail(500, { action: 'restore', message: 'Supabase belum dikonfigurasi.' });
		}

		const formData = await request.formData();
		const id = String(formData.get('id') ?? '').trim();
		if (!id) {
			return fail(400, { action: 'restore', message: 'ID opsi tidak valid.' });
		}

		const { error } = await supabase
			.from('options')
			.update({ status: 'tersedia', used_at: null })
			.eq('id', id);

		if (error) {
			return fail(500, { action: 'restore', message: 'Gagal mengembalikan opsi.' });
		}

		return { action: 'restore', success: true };
	},

	add: async ({ request, cookies }) => {
		if (!isAuthenticated(cookies)) {
			return fail(401, { action: 'add', message: 'Silakan masuk terlebih dahulu.' });
		}

		const supabase = getSupabaseServerClient();
		if (!supabase) {
			return fail(500, { action: 'add', message: 'Supabase belum dikonfigurasi.' });
		}

		const formData = await request.formData();
		const reel = String(formData.get('reel') ?? '').trim();
		const rawLines = String(formData.get('lines') ?? '');

		if (!isValidReel(reel)) {
			return fail(400, { action: 'add', message: 'Pilih reel tujuan yang valid.' });
		}

		const { data: existingData, error: fetchError } = await supabase
			.from('options')
			.select('id, reel, label, status, created_at, used_at')
			.eq('reel', reel);

		if (fetchError || !existingData) {
			return fail(500, { action: 'add', message: 'Gagal membaca opsi yang ada.' });
		}

		const newLabels = parseOptionLines(rawLines, existingData as SlotOption[], reel);
		if (newLabels.length === 0) {
			return { action: 'add', success: true, addedCount: 0 };
		}

		const rowsToInsert = newLabels.map((label) => ({
			reel,
			label,
			status: 'tersedia'
		}));

		const { error: insertError } = await supabase.from('options').insert(rowsToInsert);
		if (insertError) {
			return fail(500, { action: 'add', message: 'Gagal menyimpan opsi baru.' });
		}

		return { action: 'add', success: true, addedCount: newLabels.length };
	},

	logout: async ({ cookies }) => {
		clearAuthCookie(cookies);
		return { action: 'logout', success: true };
	}
};
