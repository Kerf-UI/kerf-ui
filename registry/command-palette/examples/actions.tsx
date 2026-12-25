import { useState } from 'react'
import { CommandPalette, type CommandItem } from '../command-palette'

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

/** Open it with the button; the last choice is written under it. */
export default function Actions() {
  const [open, setOpen] = useState(false)
  const [last, setLast] = useState('')
  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border-border bg-card text-muted-foreground hover:text-foreground flex w-64 cursor-pointer items-center justify-between rounded-md border px-4 py-2.5 transition-colors"
      >
        Find or do anything
        <span aria-hidden="true">…</span>
      </button>
      <p className="text-muted-foreground min-h-5 text-sm" role="status">
        {last && `Chosen: ${last}`}
      </p>
      <CommandPalette
        items={items}
        open={open}
        onOpenChange={setOpen}
        onSelect={(item) => setLast(item.label)}
        shortcut=""
        placeholder="Find or do anything"
      />
    </div>
  )
}
