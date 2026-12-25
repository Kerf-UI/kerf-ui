// The engine behind both the React and the Svelte component: no framework code.

export type TileId = 'request' | 'withdraw'

export type ActionTilesOptions = {
  /** Called with "request" or "withdraw" on a real press. */
  onAction?: (which: TileId) => void
  /** A soft tap and a short rising or falling note. */
  sound: boolean
  /** An arrow plays by itself, silently, while nobody is on it. */
  autoplay: boolean
}

/** The path of each tile's arrow. */
export const ARROW: Record<TileId, string> = {
  request: 'M7 7l10 10M17 9v8H9',
  withdraw: 'M7 17 17 7M9 7h8v8',
}

/** Splits a note: the part before the first space is the one set in colour. */
export function splitNote(note: string) {
  const cut = note.indexOf(' ')
  return cut < 0 ? { lead: note, rest: '' } : { lead: note.slice(0, cut), rest: note.slice(cut) }
}

/* ------------------------------------------------------------------ sound
   Tiny synthesized sounds, made in the browser. Silent when the page sets
   <html data-kerf-mute="1">, and until the visitor has touched the page.
   The AudioContext is created on the first sound. */
type Blip = { f: number; to?: number; d?: number; g?: number; type?: OscillatorType; at?: number }

function createSound() {
  let ctx: AudioContext | null = null
  return {
    play(list: Blip[]) {
      if (document.documentElement.dataset.kerfMute === '1') return
      const activation = (navigator as { userActivation?: { hasBeenActive: boolean } })
        .userActivation
      if (activation && !activation.hasBeenActive) return
      try {
        const AC =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!AC) return
        const a = (ctx ??= new AC())
        if (a.state === 'suspended') void a.resume()
        for (const b of list) {
          const t = a.currentTime + (b.at ?? 0)
          const d = Math.min(b.d ?? 0.035, 0.06)
          const amp = a.createGain()
          amp.gain.setValueAtTime(0.0001, t)
          amp.gain.exponentialRampToValueAtTime(Math.min(b.g ?? 0.035, 0.06), t + 0.003)
          amp.gain.exponentialRampToValueAtTime(0.0001, t + d)
          amp.connect(a.destination)
          const osc = a.createOscillator()
          osc.type = b.type ?? 'sine'
          osc.frequency.setValueAtTime(b.f, t)
          if (b.to) osc.frequency.exponentialRampToValueAtTime(b.to, t + d)
          osc.connect(amp)
          osc.start(t)
          osc.stop(t + d + 0.01)
        }
      } catch {
        /* sound is a nicety; it never breaks the tiles */
      }
    },
    destroy() {
      void ctx?.close().catch(() => {})
      ctx = null
    },
  }
}

/**
 * Drives the two tiles already in the page: their markup comes from the
 * wrapper, the press, the arrow, the note and the self-play live here.
 */
export function createActionTiles(root: HTMLElement, initial: ActionTilesOptions) {
  let options = initial
  const sound = createSound()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const tiles: Record<TileId, HTMLElement> = {
    request: root.querySelector<HTMLElement>('[data-tile="request"]')!,
    withdraw: root.querySelector<HTMLElement>('[data-tile="withdraw"]')!,
  }
  let live = true
  let touched = -1e9
  let doneTimer: ReturnType<typeof setTimeout> | undefined
  let dipTimer: ReturnType<typeof setTimeout> | undefined
  let stopAuto: (() => void) | undefined

  const press = (which: TileId, quiet = false) => {
    // The arrow flies again: restart its animation from the first frame.
    const arrow = tiles[which].querySelector<SVGElement>('svg')!
    arrow.classList.remove('kerf-at-fly')
    void arrow.getBoundingClientRect()
    arrow.classList.add('kerf-at-fly')
    for (const id of ['request', 'withdraw'] as const) tiles[id].dataset.done = String(id === which)
    if (quiet) {
      for (const id of ['request', 'withdraw'] as const)
        tiles[id].dataset.dip = String(id === which)
      clearTimeout(dipTimer)
      dipTimer = setTimeout(() => (tiles[which].dataset.dip = 'false'), 170)
    } else {
      options.onAction?.(which)
      if (options.sound)
        sound.play([
          { f: 180, to: 120, d: 0.03, g: 0.05, type: 'triangle' },
          {
            f: which === 'withdraw' ? 520 : 940,
            to: which === 'withdraw' ? 1180 : 460,
            d: 0.06,
            g: 0.03,
            at: 0.03,
          },
        ])
    }
    clearTimeout(doneTimer)
    // DEMO: the note goes back by itself.
    doneTimer = setTimeout(() => {
      tiles.request.dataset.done = 'false'
      tiles.withdraw.dataset.done = 'false'
    }, 2100)
  }

  // Left alone: the tiles take turns. Silent, and it waits six seconds after any touch.
  const syncAutoplay = () => {
    stopAuto?.()
    stopAuto = undefined
    if (!options.autoplay || !live || reduced.matches) return
    let n = 0
    const play = () => {
      if (performance.now() - touched < 6000) return
      press(n++ % 2 ? 'request' : 'withdraw', true)
    }
    const first = setTimeout(play, 1400)
    const id = setInterval(play, 3600)
    stopAuto = () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }

  const io = new IntersectionObserver(([entry]) => {
    live = entry!.isIntersecting
    root.dataset.live = String(live)
    syncAutoplay()
  })
  io.observe(root)
  const touch = () => (touched = performance.now())
  const onRequest = () => press('request')
  const onWithdraw = () => press('withdraw')
  root.addEventListener('pointerdown', touch, true)
  root.addEventListener('keydown', touch, true)
  tiles.request.addEventListener('click', onRequest)
  tiles.withdraw.addEventListener('click', onWithdraw)
  reduced.addEventListener('change', syncAutoplay)
  syncAutoplay()

  return {
    update(next: ActionTilesOptions) {
      const previous = options
      options = next
      if (next.autoplay !== previous.autoplay) syncAutoplay()
    },
    destroy() {
      stopAuto?.()
      io.disconnect()
      clearTimeout(doneTimer)
      clearTimeout(dipTimer)
      root.removeEventListener('pointerdown', touch, true)
      root.removeEventListener('keydown', touch, true)
      tiles.request.removeEventListener('click', onRequest)
      tiles.withdraw.removeEventListener('click', onWithdraw)
      reduced.removeEventListener('change', syncAutoplay)
      sound.destroy()
    },
  }
}
