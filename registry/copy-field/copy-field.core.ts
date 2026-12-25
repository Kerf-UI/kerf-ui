// The engine behind both the React and the Svelte component: no framework code.

export type CopyFieldOptions = {
  /** The text that gets copied. */
  command: string
  /** The character before it (shown, not copied). */
  prompt: string
  /** The accent colour. Any CSS colour; the wrapper sets it as `--cpf-tone`. */
  tone: string
  /** What the button says to screen readers. */
  label: string
  /** Called after a successful copy. */
  onCopy?: () => void
  /** A soft two-step click when it copies. */
  sound: boolean
  /** Plays the copy by itself while idle, without touching the clipboard. */
  autoplay: boolean
}

type State = 'idle' | 'copied' | 'manual'

/** Splits the runner ("npx", "npm i") from what it runs, so the runner can be tinted quieter. */
export function splitCommand(text: string): { runner: string; rest: string } | null {
  const m =
    /^((?:npx|bunx|pnpm dlx|yarn dlx)\s+|\S+\s+(?:(?:install|add|i|-D|--save-dev)\s+)+)(.*)$/.exec(
      text,
    )
  return m ? { runner: m[1]!, rest: m[2]! } : null
}

type Blip = {
  /** Start frequency, Hz (for noise: the band's centre). */
  f: number
  /** Glide to this frequency over the sound. */
  to?: number
  /** Length in seconds, at most 0.06. */
  d?: number
  /** Peak gain, capped at 0.06. */
  g?: number
  type?: OscillatorType
  /** A filtered noise burst instead of a tone (clicks, taps). */
  noise?: boolean
  /** Start this many seconds from now. */
  at?: number
}

/**
 * A tiny synthesized click: no audio files, nothing to load. Silent while the
 * page sets `<html data-kerf-mute="1">` and until the visitor has interacted
 * with the page. The AudioContext is created on the first sound.
 */
function createSound() {
  let ctx: AudioContext | null = null
  return {
    play(b: Blip) {
      if (document.documentElement.dataset.kerfMute === '1') return
      const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
        .userActivation
      if (activation && !activation.hasBeenActive) return
      try {
        const AC =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!AC) return
        const a = (ctx ??= new AC())
        if (a.state === 'suspended') void a.resume()
        const t = a.currentTime + (b.at ?? 0)
        const d = Math.min(b.d ?? 0.035, 0.06)
        const amp = a.createGain()
        amp.gain.setValueAtTime(0.0001, t)
        amp.gain.exponentialRampToValueAtTime(Math.min(b.g ?? 0.035, 0.06), t + 0.003)
        amp.gain.exponentialRampToValueAtTime(0.0001, t + d)
        amp.connect(a.destination)
        let src: AudioScheduledSourceNode
        if (b.noise) {
          const buf = a.createBuffer(1, Math.ceil(a.sampleRate * d), a.sampleRate)
          const ch = buf.getChannelData(0)
          for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1
          const n = a.createBufferSource()
          n.buffer = buf
          const bp = a.createBiquadFilter()
          bp.type = 'bandpass'
          bp.frequency.value = b.f
          bp.Q.value = 1.4
          n.connect(bp).connect(amp)
          src = n
        } else {
          const o = a.createOscillator()
          o.type = b.type ?? 'sine'
          o.frequency.setValueAtTime(b.f, t)
          if (b.to) o.frequency.exponentialRampToValueAtTime(b.to, t + d)
          o.connect(amp)
          src = o
        }
        src.start(t)
        src.stop(t + d + 0.01)
      } catch {
        /* sound is a nicety; never let it break the field */
      }
    },
    close() {
      void ctx?.close().catch(() => {})
      ctx = null
    },
  }
}

/**
 * Calls `set(true)` while the block should demo itself: it is on screen, motion
 * is allowed and nobody is using it. A pointer coming in, a touch or keyboard
 * focus stops it at once; it returns `rest` ms after they leave.
 */
function watchPlay(el: HTMLElement, reduced: MediaQueryList, set: (play: boolean) => void) {
  const rest = 2500
  let seen = false
  let busy = false
  let t = 0
  const sync = () => set(seen && !busy && !reduced.matches)
  const stop = () => {
    clearTimeout(t)
    busy = true
    sync()
  }
  const leave = () => {
    clearTimeout(t)
    t = window.setTimeout(() => {
      if (el.matches(':hover') || el.contains(document.activeElement)) return
      busy = false
      sync()
    }, rest)
  }
  const io = new IntersectionObserver(
    ([e]) => {
      seen = e?.isIntersecting ?? false
      sync()
    },
    { threshold: 0.4 },
  )
  io.observe(el)
  el.addEventListener('pointerenter', stop)
  el.addEventListener('pointerdown', stop)
  el.addEventListener('focusin', stop)
  el.addEventListener('pointerleave', leave)
  el.addEventListener('focusout', leave)
  reduced.addEventListener('change', sync)
  return () => {
    clearTimeout(t)
    io.disconnect()
    el.removeEventListener('pointerenter', stop)
    el.removeEventListener('pointerdown', stop)
    el.removeEventListener('focusin', stop)
    el.removeEventListener('pointerleave', leave)
    el.removeEventListener('focusout', leave)
    reduced.removeEventListener('change', sync)
    set(false)
  }
}

/**
 * Drives the markup the wrappers render: the state goes on `data-state` and the
 * CSS draws the check. Owns the clipboard, the sweep over the command, the tag
 * above the button and the self-play. Nothing re-renders in the framework.
 */
export function createCopyField(root: HTMLElement, initial: CopyFieldOptions) {
  let options = initial
  const cmd = root.querySelector<HTMLElement>('.kerf-cpf-cmd')!
  const code = root.querySelector<HTMLElement>('.kerf-cpf-code')!
  const wrap = root.querySelector<HTMLElement>('.kerf-cpf-btnwrap')!
  const btn = root.querySelector<HTMLButtonElement>('.kerf-cpf-btn')!
  const status = root.querySelector<HTMLElement>('.kerf-cpf-sr')!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const sound = createSound()
  const blip = (b: Blip) => {
    if (options.sound) sound.play(b)
  }

  let shortcut = '⌘C'
  let flash = 0
  let sweep: HTMLElement | undefined
  let tag: HTMLElement | undefined
  let timer = 0
  let demo = 0
  let alive = true
  let stopWatching: (() => void) | undefined

  const setPressed = (on: boolean) => {
    btn.dataset.pressed = String(on)
  }

  const setState = (next: State) => {
    root.dataset.state = next
    if (tag) {
      tag.dataset.show = String(next !== 'idle')
      tag.textContent = next === 'manual' ? `Press ${shortcut}` : 'Copied'
    }
    status.textContent =
      next === 'copied'
        ? 'Copied to clipboard'
        : next === 'manual'
          ? `Command selected. Press ${shortcut} to copy.`
          : ''
  }

  // Every copy: the field takes a hit, the sweep replays (even when you click
  // twice fast) and the tag rises. The tag only exists after the first copy, so
  // the page never plays its exit on load.
  const show = (next: Exclude<State, 'idle'>) => {
    flash += 1
    root.style.animationName = flash % 2 ? 'kerf-cpf-thunk-a' : 'kerf-cpf-thunk-b'
    sweep?.remove()
    sweep = document.createElement('span')
    sweep.className = 'kerf-cpf-sweep'
    sweep.setAttribute('aria-hidden', 'true')
    cmd.prepend(sweep)
    if (!tag) {
      tag = document.createElement('span')
      tag.className = 'kerf-cpf-tag'
      tag.setAttribute('aria-hidden', 'true')
      wrap.prepend(tag)
    }
    setState(next)
  }

  const copy = async () => {
    // press: a short click, before the clipboard answers
    blip({ f: 2600, noise: true, d: 0.018, g: 0.04 })
    let ok = false
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(options.command)
        ok = true
      }
    } catch {
      ok = false
    }
    if (!alive) return
    if (!ok) {
      // No clipboard: select the command so one keystroke finishes the job.
      const sel = window.getSelection()
      if (sel) {
        const range = document.createRange()
        range.selectNodeContents(code)
        sel.removeAllRanges()
        sel.addRange(range)
      }
      shortcut = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘C' : 'Ctrl+C'
    }
    if (ok) blip({ f: 1250, to: 1650, d: 0.045, g: 0.028, type: 'triangle', at: 0.03 })
    show(ok ? 'copied' : 'manual')
    if (ok) options.onCopy?.()
    // Settle back so it can be used again.
    clearTimeout(timer)
    timer = window.setTimeout(() => setState('idle'), ok ? 1800 : 2600)
  }

  // Self-play: while idle, the button presses itself and the copied state
  // plays, silently and without touching the clipboard.
  let dirty = false
  const startDemo = () => {
    const wait = (ms: number, fn: () => void) => {
      demo = window.setTimeout(fn, ms)
    }
    const round = () => {
      dirty = true
      setPressed(true)
      wait(150, () => {
        setPressed(false)
        show('copied')
        wait(1800, () => {
          setState('idle')
          wait(2600, round)
        })
      })
    }
    wait(1500, round)
  }
  const stopDemo = () => {
    clearTimeout(demo)
    if (dirty) {
      dirty = false
      setPressed(false)
      setState('idle')
    }
  }
  let playing = false
  const setPlaying = (next: boolean) => {
    if (playing === next) return
    playing = next
    if (next) startDemo()
    else stopDemo()
  }

  const onClick = () => void copy()
  btn.addEventListener('click', onClick)

  const syncWatcher = () => {
    if (options.autoplay && !stopWatching) stopWatching = watchPlay(root, reduced, setPlaying)
    else if (!options.autoplay && stopWatching) {
      stopWatching()
      stopWatching = undefined
    }
  }
  syncWatcher()

  return {
    update(next: CopyFieldOptions) {
      options = next
      syncWatcher()
    },
    destroy() {
      alive = false
      stopWatching?.()
      stopWatching = undefined
      clearTimeout(timer)
      clearTimeout(demo)
      btn.removeEventListener('click', onClick)
      sound.close()
    },
  }
}
