import { tv } from 'tailwind-variants'

const EASE_OUT = 'cubic-bezier(0.23,1,0.32,1)'
const EASE_DRAWER = 'cubic-bezier(0.32,0.72,0,1)'

// Thermal paper is the same in every theme: white stock, grey ink. The root
// carries data-open and data-settled (fully unrolled, now swaying).
const CSS = `
.kerf-rcp-button{border-radius:6px;transition:scale 160ms ${EASE_OUT};perspective:900px}
.kerf-rcp-button:active{scale:.985}
.kerf-rcp-button:focus-visible{outline:2px solid var(--kerf-rcp-accent);outline-offset:2px}
.kerf-rcp-sway{transform-origin:top center;filter:drop-shadow(0 10px 14px rgba(0,0,0,0.16))}
.kerf-rcp[data-settled] .kerf-rcp-sway{animation:kerf-rcp-sway 5s ease-in-out infinite}
@keyframes kerf-rcp-sway{
0%{transform:rotateX(0) rotateZ(0)}
30%{transform:rotateX(6deg) rotateZ(2.6deg)}
70%{transform:rotateX(3deg) rotateZ(-2.6deg)}
100%{transform:rotateX(0) rotateZ(0)}
}
.kerf-rcp-slip{transition:height 550ms ${EASE_DRAWER}}
.kerf-rcp[data-open] .kerf-rcp-slip{transition-duration:900ms}
.kerf-rcp-paper{background:linear-gradient(180deg,#ffffff 0%,#f7f7f5 100%);transform:translateZ(0);color:oklch(26.9% 0 0)}
.kerf-rcp-dim{color:oklch(55.6% 0 0)}
.kerf-rcp-thanks{color:oklch(43.9% 0 0)}
.kerf-rcp-rule{border-top:1px dashed oklch(70.8% 0 0 / 0.7)}
@media (prefers-reduced-motion:reduce){
.kerf-rcp-button:active{scale:1}
.kerf-rcp-slip{transition:none}
.kerf-rcp[data-settled] .kerf-rcp-sway{animation:none}
.kerf-rcp-sway{transition:transform 600ms ${EASE_DRAWER}}
.kerf-rcp[data-open] .kerf-rcp-sway{transform:rotateX(4deg)}
}
`

export const stylesheet = { id: 'kerf-rcp', css: CSS }

export const paperReceiptStyles = tv({
  slots: {
    root: 'kerf-rcp flex w-[300px] max-w-full flex-col items-center',
    button: 'kerf-rcp-button relative flex cursor-pointer justify-center outline-none',
    sway: 'kerf-rcp-sway relative block',
    slip: 'kerf-rcp-slip block overflow-hidden',
    paper:
      'kerf-rcp-paper relative block w-[240px] px-4 pt-6 pb-7 text-left font-mono text-[11px] leading-relaxed',
    crumple: 'pointer-events-none absolute inset-0 h-full w-full opacity-70 mix-blend-multiply',
    creases: 'pointer-events-none absolute inset-0',
    store: 'block text-center text-[13px] font-bold tracking-[0.14em]',
    address: 'block kerf-rcp-dim mt-0.5 text-center text-[9px] tracking-[0.06em]',
    rule: 'kerf-rcp-rule my-2 block',
    meta: 'kerf-rcp-dim flex justify-between text-[10px]',
    line: 'flex justify-between gap-2',
    name: 'truncate',
    price: 'tabular-nums',
    sub: 'kerf-rcp-dim flex justify-between',
    total: 'mt-1 flex justify-between text-[13px] font-bold',
    barcode: 'mt-1 h-7 w-full',
    digits: 'block kerf-rcp-dim mt-1 text-center text-[9px] tracking-[0.3em]',
    scan: 'mt-3 flex items-center justify-center gap-3',
    qr: 'size-[60px] shrink-0',
    scanText: 'block kerf-rcp-dim max-w-[80px] text-[9px] leading-snug tracking-[0.06em]',
    thanks: 'block kerf-rcp-thanks mt-3 text-center text-[10px] tracking-[0.2em]',
  },
})
