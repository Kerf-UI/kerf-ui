// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.

const CSS = `
[data-terminal-item] { min-height: 1lh; transition: opacity 0.25s ease, transform 0.35s cubic-bezier(0.3, 1.5, 0.4, 1); }
[data-terminal-item][data-state='idle'] { opacity: 0; transform: translateY(-6px); }
[data-terminal-item='typing'] { display: grid; }
[data-terminal-item='typing'] > * { grid-area: 1 / 1; white-space: pre-wrap; overflow-wrap: anywhere; }
.kerf-term-source { color: transparent; user-select: none; }
[data-terminal-typed]::after {
  content: '';
  display: none;
  width: 0.55ch;
  height: 1.05em;
  margin-left: 1px;
  vertical-align: text-bottom;
  background: var(--primary);
  animation: kerf-term-caret 1s steps(1) infinite;
}
[data-state='typing'] [data-terminal-typed]::after { display: inline-block; }
@keyframes kerf-term-caret { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  [data-terminal-item] { transition: none; }
  [data-terminal-typed]::after { animation: none; }
}
@media (scripting: none) {
  [data-terminal-item][data-state='idle'] { opacity: 1; transform: none; }
  .kerf-term-source { color: inherit; user-select: auto; }
  [data-terminal-typed] { display: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so lines are hidden before the script runs.
 */
export const stylesheet = { id: 'kerf-terminal', css: CSS }

export const terminalStyles = tv({
  slots: {
    root: 'w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card text-card-foreground',
    header: 'flex gap-2 border-b border-border px-4 py-3',
    dot: 'size-2.5 rounded-full bg-muted-foreground/30',
    body: 'max-h-96 overflow-auto p-4 font-mono text-sm leading-relaxed',
    code: 'grid gap-y-1 font-[inherit]',
    span: 'grid',
    typing: '',
    source: 'kerf-term-source',
    typed: '',
  },
})
