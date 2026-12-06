import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_SERVICE_ROLE_KEY, SUPABASE_URL } from '$app/env/private';

export function getSupabaseServerClient(): SupabaseClient | null {
	const url = SUPABASE_URL;
	const serviceKey = SUPABASE_SERVICE_ROLE_KEY;

	if (!url || !serviceKey) {
		return null;
	}

	return createClient(url, serviceKey, {
		auth: {
			persistSession: false,
			autoRefreshToken: false
		}
	});
}
