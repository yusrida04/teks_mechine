import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	APP_PASSWORD: {
		schema: (value: string | undefined) => value
	},
	SUPABASE_URL: {
		schema: (value: string | undefined) => value
	},
	SUPABASE_SERVICE_ROLE_KEY: {
		schema: (value: string | undefined) => value
	}
});
