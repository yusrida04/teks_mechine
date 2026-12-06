import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { isAuthenticated, setAuthCookie, verifyPassword } from '#lib/server/auth.js';

export const load: PageServerLoad = async ({ cookies }) => {
	if (isAuthenticated(cookies)) {
		redirect(303, '/');
	}
	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const formData = await request.formData();
		const password = String(formData.get('password') ?? '');

		if (!verifyPassword(password)) {
			return fail(401, { message: 'Kata sandi salah.' });
		}

		setAuthCookie(cookies);
		redirect(303, '/');
	}
};
