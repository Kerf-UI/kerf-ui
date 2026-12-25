// The paper receipt's logic, shared by React and Svelte: the seeded QR code and
// barcode, the torn edge, the totals, and the sway the paper ends on. No framework code.

export type ReceiptItem = { name: string; price: number }

export const DEFAULT_ITEMS: ReceiptItem[] = [
  { name: 'RAMEN KIT', price: 12.0 },
  { name: 'MISO PASTE', price: 4.5 },
  { name: 'BUTTER, SALTED', price: 3.25 },
  { name: 'EGGS (6)', price: 2.8 },
  { name: 'CHILI OIL', price: 5.4 },
]

/** Folds in the paper: light on one side of each crease, shade on the other. */
export const CREASES = [
  'linear-gradient(104deg, transparent 34%, rgba(0,0,0,0.045) 40%, rgba(255,255,255,0.65) 41%, transparent 46%)',
  'linear-gradient(66deg, transparent 58%, rgba(0,0,0,0.04) 64%, rgba(255,255,255,0.6) 65%, transparent 70%)',
  'linear-gradient(148deg, transparent 22%, rgba(0,0,0,0.038) 27%, rgba(255,255,255,0.55) 28%, transparent 33%)',
  'linear-gradient(95deg, transparent 72%, rgba(0,0,0,0.042) 78%, rgba(255,255,255,0.6) 79%, transparent 84%)',
  'linear-gradient(23deg, transparent 40%, rgba(0,0,0,0.03) 46%, rgba(255,255,255,0.5) 47%, transparent 52%)',
  'linear-gradient(170deg, transparent 55%, rgba(0,0,0,0.035) 60%, rgba(255,255,255,0.55) 61%, transparent 66%)',
  'conic-gradient(from 205deg at 28% 30%, rgba(0,0,0,0.035) 0deg 60deg, transparent 72deg 170deg, rgba(0,0,0,0.02) 185deg 240deg, transparent 255deg 360deg)',
  'conic-gradient(from 20deg at 74% 68%, rgba(0,0,0,0.03) 0deg 50deg, transparent 65deg 180deg, rgba(0,0,0,0.022) 200deg 260deg, transparent 275deg 360deg)',
].join(', ')

function rand(seed: number, x: number, y: number) {
  let h = (seed * 374761393 + x * 668265263 + y * 2246822519) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** A 21×21 QR-looking code: real finder patterns and timing, seeded noise for the rest. */
export function qrPath(seed: number) {
  const N = 21
  const grid = Array.from({ length: N }, () => Array<boolean>(N).fill(false))
  const finder = (ox: number, oy: number) => {
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < 7; x++) {
        const ring = x === 0 || x === 6 || y === 0 || y === 6
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4
        if (ring || core) grid[oy + y]![ox + x] = true
      }
  }
  finder(0, 0)
  finder(N - 7, 0)
  finder(0, N - 7)
  for (let i = 8; i < N - 8; i++) {
    grid[6]![i] = i % 2 === 0
    grid[i]![6] = i % 2 === 0
  }
  const reserved = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8) || x === 6 || y === 6
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) if (!reserved(x, y)) grid[y]![x] = rand(seed, x, y) > 0.52
  let d = ''
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (grid[y]![x]) d += `M${x} ${y}h1v1h-1z`
  return d
}

/** Thirty bars of seeded widths and gaps. */
export function barcode(seed: number) {
  const bars: { x: number; w: number }[] = []
  let x = 0
  for (let i = 0; i < 30; i++) {
    const r = rand(seed + 1, i, 0)
    const w = r > 0.8 ? 3 : r > 0.45 ? 2 : 1
    bars.push({ x, w })
    x += w + (rand(seed + 2, i, 1) > 0.5 ? 2 : 1)
  }
  return { bars, width: x - 1 }
}

/** A clip-path with a torn, zigzag bottom edge. */
export function zigzag(teeth: number) {
  const points = ['0% 0%', '100% 0%']
  for (let i = teeth; i >= 0; i--)
    points.push(`${((i / teeth) * 100).toFixed(2)}% ${i % 2 === 0 ? '100%' : 'calc(100% - 7px)'}`)
  return `polygon(${points.join(', ')})`
}

export const TORN_EDGE = zigzag(20)

export function totals(items: ReceiptItem[], taxRate: number, currency: string) {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0)
  const tax = subtotal * taxRate
  return {
    format: (n: number) => `${currency}${n.toFixed(2)}`,
    subtotal,
    tax,
    total: subtotal + tax,
    taxLabel: `TAX (${Math.round(taxRate * 100)}%)`,
  }
}

/** Height of the slip while closed: a peek, a little more under the pointer. */
export const peekHeight = (hovered: boolean, reduced: boolean) => (!reduced && hovered ? 76 : 64)

/**
 * Brings the swaying paper back to rest from wherever the loop left it, since
 * removing a CSS animation would snap it straight.
 */
export function easeToRest(el: HTMLElement) {
  const from = getComputedStyle(el).transform
  if (from === 'none') return
  el.animate([{ transform: from }, { transform: 'none' }], {
    duration: 600,
    easing: 'cubic-bezier(0.32,0.72,0,1)',
  })
}
