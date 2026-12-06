import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { APP_PASSWORD } from '$app/env/private';
import { dev } from '$app/env';

export const AUTH_COOKIE_NAME = 'teks_machine_auth';

function signToken(password: string): string {
	return createHmac('sha256', password).update('teks-machine-session').digest('hex');
}

export function verifyPassword(input: string): boolean {
	const expected = APP_PASSWORD;
	if (!expected || !input) return false;

	const inputBuffer = Buffer.from(input);
	const expectedBuffer = Buffer.from(expected);
	if (inputBuffer.length !== expectedBuffer.length) return false;

	return timingSafeEqual(inputBuffer, expectedBuffer);
}

export function setAuthCookie(cookies: Cookies): void {
	const password = APP_PASSWORD;
	if (!password) return;

	cookies.set(AUTH_COOKIE_NAME, signToken(password), {
		path: '/',
		httpOnly: true,
		secure: !dev,
		sameSite: 'lax',
		maxAge: 60 * 60 * 24 * 30
	});
}

export function clearAuthCookie(cookies: Cookies): void {
	cookies.delete(AUTH_COOKIE_NAME, { path: '/' });
}

export function isAuthenticated(cookies: Cookies): boolean {
	const password = APP_PASSWORD;
	if (!password) return false;

	const cookieValue = cookies.get(AUTH_COOKIE_NAME);
	if (!cookieValue) return false;

	const expectedToken = signToken(password);
	const cookieBuffer = Buffer.from(cookieValue);
	const expectedBuffer = Buffer.from(expectedToken);
	if (cookieBuffer.length !== expectedBuffer.length) return false;

	return timingSafeEqual(cookieBuffer, expectedBuffer);
}
