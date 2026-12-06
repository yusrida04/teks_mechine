<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
	let submitting = $state(false);
</script>

<main class="mx-auto flex min-h-[75vh] max-w-md flex-col items-center justify-center">
	<div class="w-full rounded-2xl border-[3px] border-[var(--outline)] bg-[var(--reel-bg)] p-6 shadow-[0_6px_0_var(--outline)]">
		<h1 class="font-display text-2xl font-bold">Masuk</h1>
		<p class="mt-1 text-sm opacity-80">
			Masukkan kata sandi untuk menambah, memakai, atau mengembalikan opsi.
		</p>

		<form
			method="POST"
			use:enhance={() => {
				submitting = true;
				return async ({ update }) => {
					await update();
					submitting = false;
				};
			}}
			class="mt-5 flex flex-col gap-4"
		>
			<label class="flex flex-col gap-1.5 text-sm font-semibold">
				Kata sandi
				<input
					type="password"
					name="password"
					required
					autocomplete="current-password"
					class="rounded-xl border-2 border-[var(--outline)] bg-white px-3.5 py-2.5 text-base outline-none focus:ring-2 focus:ring-[var(--frame)]"
				/>
			</label>

			{#if form?.message}
				<p class="rounded-lg border-2 border-[var(--outline)] bg-[var(--cabinet)]/20 px-3 py-2 text-sm font-medium">
					{form.message}
				</p>
			{/if}

			<div class="flex items-center justify-between gap-3">
				<a
					href="/"
					class="rounded-xl border-2 border-[var(--outline)] bg-white px-4 py-2 text-sm font-semibold hover:bg-[var(--gold-light)]"
				>
					Kembali
				</a>
				<button
					type="submit"
					disabled={submitting}
					class="rounded-xl border-2 border-[var(--outline)] bg-[var(--accent)] px-5 py-2 text-sm font-bold shadow-[0_3px_0_var(--outline)] active:translate-y-0.5 disabled:opacity-60"
				>
					{submitting ? 'Memeriksa...' : 'Masuk'}
				</button>
			</div>
		</form>
	</div>
</main>
