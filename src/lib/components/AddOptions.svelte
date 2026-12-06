<script lang="ts">
	import { enhance } from '$app/forms';
	import { REEL_LIST, type ReelKey } from '#lib/types.js';

	interface Props {
		open: boolean;
		isAuthenticated: boolean;
		onClose: () => void;
	}

	let { open, isAuthenticated, onClose }: Props = $props();

	let selectedReel = $state<ReelKey>('tema');
	let linesText = $state('');
	let submitting = $state(false);
	let feedbackMessage = $state<string | null>(null);
	let feedbackError = $state(false);

	function handleClose() {
		feedbackMessage = null;
		feedbackError = false;
		onClose();
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
		role="dialog"
		aria-modal="true"
		aria-labelledby="add-options-title"
	>
		<div class="w-full max-w-lg rounded-2xl border-[3px] border-[var(--outline)] bg-[var(--reel-bg)] p-5 shadow-[0_6px_0_var(--outline)] sm:p-6">
			<div class="flex items-center justify-between gap-3">
				<h2 id="add-options-title" class="font-display text-xl font-bold">Tambah opsi</h2>
				<button
					type="button"
					onclick={handleClose}
					class="rounded-lg border-2 border-[var(--outline)] bg-white px-2.5 py-1 text-xs font-bold hover:bg-[var(--gold-light)]"
				>
					Tutup
				</button>
			</div>

			{#if !isAuthenticated}
				<p class="mt-4 text-sm">
					Silakan <a href="/login" class="font-bold underline">masuk</a> terlebih dahulu untuk menambah opsi.
				</p>
			{:else}
				<form
					method="POST"
					action="?/add"
					use:enhance={() => {
						submitting = true;
						feedbackMessage = null;
						feedbackError = false;
						return async ({ result, update }) => {
							await update({ reset: false });
							submitting = false;
							if (result.type === 'success') {
								const data = result.data as { addedCount?: number } | undefined;
								const count = data?.addedCount ?? 0;
								feedbackMessage =
									count > 0
										? `${count} opsi baru berhasil ditambahkan.`
										: 'Tidak ada opsi baru ditambahkan (baris kosong atau duplikat).';
								if (count > 0) linesText = '';
							} else if (result.type === 'failure') {
								const data = result.data as { message?: string } | undefined;
								feedbackError = true;
								feedbackMessage = data?.message ?? 'Gagal menambah opsi.';
							}
						};
					}}
					class="mt-4 flex flex-col gap-4"
				>
					<label class="flex flex-col gap-1.5 text-sm font-semibold">
						Reel tujuan
						<select
							name="reel"
							bind:value={selectedReel}
							class="rounded-xl border-2 border-[var(--outline)] bg-white px-3 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-[var(--frame)]"
						>
							{#each REEL_LIST as meta (meta.key)}
								<option value={meta.key}>{meta.title}</option>
							{/each}
						</select>
					</label>

					<label class="flex flex-col gap-1.5 text-sm font-semibold">
						Daftar opsi (satu opsi per baris)
						<textarea
							name="lines"
							rows="6"
							bind:value={linesText}
							placeholder="Contoh:&#10;Solarpunk&#10;Frutiger Aero"
							class="rounded-xl border-2 border-[var(--outline)] bg-white p-3 text-sm outline-none focus:ring-2 focus:ring-[var(--frame)]"
						></textarea>
					</label>

					{#if feedbackMessage}
						<p
							class="rounded-lg border-2 border-[var(--outline)] px-3 py-2 text-sm font-medium {feedbackError
								? 'bg-[var(--cabinet)]/25'
								: 'bg-[var(--accent)]/40'}"
						>
							{feedbackMessage}
						</p>
					{/if}

					<div class="flex justify-end gap-2">
						<button
							type="button"
							onclick={handleClose}
							class="rounded-xl border-2 border-[var(--outline)] bg-white px-4 py-2 text-sm font-semibold hover:bg-[var(--gold-light)]"
						>
							Batal
						</button>
						<button
							type="submit"
							disabled={submitting || !linesText.trim()}
							class="rounded-xl border-2 border-[var(--outline)] bg-[var(--accent)] px-5 py-2 text-sm font-bold shadow-[0_3px_0_var(--outline)] active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{submitting ? 'Menyimpan...' : 'Tambahkan'}
						</button>
					</div>
				</form>
			{/if}
		</div>
	</div>
{/if}
