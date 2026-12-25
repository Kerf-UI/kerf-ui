<!-- Open it with the button; the last choice is written under it. -->
<script lang="ts">
  import CommandPalette from '../command-palette.svelte'
  import type { CommandItem } from '../command-palette.core'

  const items: CommandItem[] = [
    { label: 'New invoice', group: 'Create', keywords: 'bill' },
    { label: 'New client', group: 'Create', keywords: 'customer contact' },
    { label: 'Record a payment', group: 'Create', keywords: 'money received' },
    { label: 'Overdue invoices', group: 'Go to', keywords: 'late unpaid' },
    { label: 'Clients', group: 'Go to' },
    { label: 'Tax summary', group: 'Go to', keywords: 'vat quarter' },
    { label: 'Export this month', group: 'This page', keywords: 'csv download' },
    { label: 'Duplicate invoice 0412', group: 'This page', keywords: 'copy' },
  ]

  let open = $state(false)
  let last = $state('')
</script>

<div class="flex flex-col items-center gap-3">
  <button
    type="button"
    onclick={() => (open = true)}
    class="border-border bg-card text-muted-foreground hover:text-foreground flex w-64 cursor-pointer items-center justify-between rounded-md border px-4 py-2.5 transition-colors"
  >
    Find or do anything
    <span aria-hidden="true">…</span>
  </button>
  <p class="text-muted-foreground min-h-5 text-sm" role="status">{last && `Chosen: ${last}`}</p>
  <CommandPalette
    {items}
    bind:open
    onSelect={(item) => (last = item.label)}
    shortcut=""
    placeholder="Find or do anything"
  />
</div>
