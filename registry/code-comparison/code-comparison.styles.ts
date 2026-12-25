// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
// Token colours are mixed with the foreground so they stay readable on both
// the dark and the light theme.

const CSS = `
.kerf-cc {
  --kerf-cc-foreground: var(--foreground);
  --kerf-cc-background: transparent;
  --kerf-cc-token-comment: var(--muted-foreground);
  --kerf-cc-token-punctuation: var(--muted-foreground);
  --kerf-cc-token-keyword: var(--primary);
  --kerf-cc-token-function: color-mix(in oklab, var(--primary) 55%, var(--foreground));
  --kerf-cc-token-string: color-mix(in oklab, var(--highlight) 65%, var(--foreground));
  --kerf-cc-token-string-expression: color-mix(in oklab, var(--highlight) 65%, var(--foreground));
  --kerf-cc-token-constant: color-mix(in oklab, var(--destructive) 75%, var(--foreground));
  --kerf-cc-token-parameter: color-mix(in oklab, var(--foreground) 78%, var(--muted-foreground));
  --kerf-cc-token-link: var(--highlight);
}
.kerf-cc-code { overflow-x: auto; }
.kerf-cc-code pre { margin: 0; padding: 0.5rem 0; background: none !important; font: inherit; }
.kerf-cc-code code { display: grid; min-width: max-content; font: inherit; }
.kerf-cc-code code:not(:has(.line)) { display: block; padding-inline: 1rem; white-space: pre; }
.kerf-cc-code .line { position: relative; min-height: 1lh; padding-inline: 1.5rem 1rem; }
.kerf-cc-code .line.highlighted {
  background: color-mix(in oklab, var(--kerf-cc-highlight, var(--highlight)) 18%, transparent);
}
.kerf-cc-code .line.add { background: color-mix(in oklab, var(--primary) 14%, transparent); }
.kerf-cc-code .line.remove { background: color-mix(in oklab, var(--destructive) 14%, transparent); }
.kerf-cc-code .line.add::before,
.kerf-cc-code .line.remove::before { position: absolute; left: 0.6rem; }
.kerf-cc-code .line.add::before { content: '+'; color: var(--primary); }
.kerf-cc-code .line.remove::before { content: '\\2212'; color: var(--destructive); }
.kerf-cc-pane[data-focus] .line:not(.focused) { opacity: 0.35; transition: opacity 0.35s cubic-bezier(0.3, 1.5, 0.4, 1); }
.kerf-cc-pane[data-focus]:hover .line:not(.focused) { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .kerf-cc-pane[data-focus] .line:not(.focused) { transition: none; } }
`

/** The stylesheet the markup relies on, rendered by the component itself. */
export const stylesheet = { id: 'kerf-code-comparison', css: CSS }

export const codeComparisonStyles = tv({
  slots: {
    root: 'kerf-cc relative mx-auto [contain:paint] w-full max-w-5xl overflow-hidden rounded-lg border border-border bg-card text-card-foreground',
    grid: 'grid md:grid-cols-2',
    pane: 'kerf-cc-pane min-w-0 first:border-b first:border-border md:first:border-r md:first:border-b-0 md:[&:first-child>div:first-child]:pr-8',
    header:
      'flex items-center gap-2 border-b border-border bg-muted px-3 py-2 text-sm text-foreground',
    icon: 'size-4 shrink-0 text-muted-foreground',
    label: 'ml-auto text-muted-foreground',
    code: 'kerf-cc-code font-mono text-xs leading-relaxed',
    badge:
      'absolute top-1.5 left-1/2 hidden size-6 -translate-x-1/2 items-center justify-center rounded-md border border-border bg-card text-[10px] text-foreground md:flex',
  },
})

/** Path data of the small file icon in each header. */
export const FILE_ICON = ['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z', 'M14 3v5h5']
