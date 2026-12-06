<script lang="ts">
	import { enhance } from '$app/forms';
	import { REEL_LIST, type ReelKey, type SlotOption } from '#lib/types.js';

	interface Props {
		open: boolean;
		isAuthenticated: boolean;
		options: SlotOption[];
		onClose: () => void;
	}

	let { open, isAuthenticated, options, onClose }: Props = $props();
	let activeTab = $state<ReelKey>('tema');
	let busyId = $state<string | null>(null);
	let refillingReel = $state<ReelKey | null>(null);

	let usedInTab = $derived(
		options.filter((item) => item.reel === activeTab && item.status === 'terpakai')
	);

	function countUsed(reel: ReelKey): number {
		return options.filter((item) => item.reel === reel && item.status === 'terpakai').length;
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
		role="dialog"
		aria-modal="true"
		aria-labelledby="used-options-title"
	>
		<div class="flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border-[3px] border-[var(--outline)] bg-[var(--reel-bg)] p-5 shadow-[0_6px_0_var(--outline)] sm:p-6">
			<div class="flex items-center justify-between gap-3">
				<h2 id="used-options-title" class="font-display text-xl font-bold">Opsi terpakai</h2>
				<button
					type="button"
					onclick={onClose}
					class="rounded-lg border-2 border-[var(--outline)] bg-white px-2.5 py-1 text-xs font-bold hover:bg-[var(--gold-light)]"
				>
					Tutup
				</button>
			</div>

			<div class="mt-4 grid grid-cols-3 gap-2">
				{#each REEL_LIST as meta (meta.key)}
					<button
						type="button"
						onclick={() => (activeTab = meta.key)}
						class="rounded-xl border-2 border-[var(--outline)] px-2 py-1.5 text-xs font-bold transition-colors sm:text-sm {activeTab ===
						meta.key
							? 'bg-[var(--gold)]'
							: 'bg-white hover:bg-[var(--gold-light)]'}"
					>
						{meta.title} ({countUsed(meta.key)})
					</button>
				{/each}
			</div>

			{#if !isAuthenticated}
				<p class="mt-3 text-xs opacity-75">
					<a href="/login" class="font-bold underline">Masuk</a> untuk mengembalikan opsi yang sudah terpakai.
				</p>
			{/if}

			<div class="mt-4 flex-1 overflow-y-auto pr-1">
				{#if usedInTab.length === 0}
					<p class="py-8 text-center text-sm opacity-70">Belum ada opsi terpakai di reel ini.</p>
				{:else}
					<ul class="flex flex-col gap-2">
						{#each usedInTab as item (item.id)}
							<li class="flex items-center justify-between gap-3 rounded-xl border-2 border-[var(--outline)] bg-white px-3 py-2">
								<span class="text-sm font-semibold">{item.label}</span>
								{#if isAuthenticated}
									<form
										method="POST"
										action="?/restore"
										use:enhance={() => {
											busyId = item.id;
											return async ({ update }) => {
												await update();
												busyId = null;
											};
										}}
									>
										<input type="hidden" name="id" value={item.id} />
										<button
											type="submit"
											disabled={busyId === item.id}
											class="rounded-lg border-2 border-[var(--outline)] bg-[var(--accent)] px-3 py-1 text-xs font-bold hover:brightness-95 disabled:opacity-60"
										>
											{busyId === item.id ? '...' : 'Kembalikan'}
										</button>
									</form>
								{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			{#if isAuthenticated && usedInTab.length > 0}
				<form
					method="POST"
					action="?/refill"
					use:enhance={() => {
						refillingReel = activeTab;
						return async ({ update }) => {
							await update();
							refillingReel = null;
						};
					}}
					class="mt-4 flex justify-end border-t-2 border-[var(--outline)]/15 pt-3"
				>
					<input type="hidden" name="reel" value={activeTab} />
					<button
						type="submit"
						disabled={refillingReel === activeTab}
						class="rounded-xl border-2 border-[var(--outline)] bg-[var(--gold-light)] px-4 py-2 text-xs font-bold hover:bg-[var(--gold)] disabled:opacity-60 sm:text-sm"
					>
						{refillingReel === activeTab ? 'Mengembalikan...' : 'Kembalikan semua di reel ini'}
					</button>
				</form>
			{/if}
		</div>
	</div>
{/if}
