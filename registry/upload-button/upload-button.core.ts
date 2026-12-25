// The engine behind both the React and the Svelte component: no framework code.

export type UploadSample = { name: string; size?: number; type?: string }

export type UploadButtonOptions = {
  /** Resolve = uploaded, reject = failed. Call `report(0…1)` as bytes leave. Without it the button runs a demo. */
  action?: (file: File, report: (progress: number) => void, signal: AbortSignal) => Promise<unknown>
  /** The idle label. */
  label: string
  /** The line under the button while idle. */
  meta: string
  /** What the file picker and a dropped file may be, as on `<input accept>`. Empty = anything. */
  accept: string
  /** The largest file in bytes. 0 = no limit. */
  maxSize: number
  /** A fake file the "Try with a sample" button (and `autoplay`) feeds in, for demos and screenshots. */
  sample?: UploadSample
  /** Called after the file is cleared. */
  onClear?: () => void
  /** Demo only: which tries fail. */
  fail: 'alternate' | 'never' | 'always'
  /** Demo only: how long the fake upload takes, in ms. */
  duration: number
  /** Feeds the sample in while nobody is on it. Meant for the demo. */
  autoplay: boolean
  /** Clears itself this many ms after success. 0 keeps the file. */
  resetAfter: number
}

export type UploadButtonPhase = 'idle' | 'loading' | 'done' | 'error'

/** The text the pill shows while a file hovers over it. */
export const UPLOAD_BUTTON_DROP_LABEL = 'Drop to upload'

const FALLBACK_SAMPLE: UploadSample = {
  name: 'brand-guidelines.pdf',
  size: 2_400_000,
  type: 'application/pdf',
}

/** A real `File` with a made-up size, so a demo needs no bytes. */
function makeSample(sample: UploadSample): File {
  const file = new File([], sample.name, { type: sample.type ?? '' })
  Object.defineProperty(file, 'size', { value: sample.size ?? 1_200_000 })
  return file
}

const sizeText = (bytes: number) =>
  bytes < 1000
    ? `${bytes} B`
    : bytes < 1e6
      ? `${Math.round(bytes / 1000)} KB`
      : `${(bytes / 1e6).toFixed(1)} MB`

/** "annual-report-final-2026.pdf" → "annual-report-fi…2026.pdf". Keeps the extension. */
function shortName(name: string, max = 22) {
  if (name.length <= max) return name
  const dot = name.lastIndexOf('.')
  const ext = dot > 0 && name.length - dot <= 6 ? name.slice(dot) : ''
  const base = ext ? name.slice(0, dot) : name
  const tail = Math.min(4, Math.floor(base.length / 4))
  const head = max - ext.length - tail - 1
  return `${base.slice(0, head)}…${tail ? base.slice(-tail) : ''}${ext}`
}

const kindOf = (file: File) =>
  file.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(file.name)
    ? 'image'
    : file.type.startsWith('video/') || /\.(mp4|mov|webm|mkv)$/i.test(file.name)
      ? 'video'
      : 'file'

/** Does `file` match an `<input accept>` list: extensions, mime types, `image/*`. */
function accepted(file: File, accept: string) {
  const list = accept
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  if (!list.length) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return list.some((t) =>
    t.startsWith('.')
      ? name.endsWith(t)
      : t.endsWith('/*')
        ? type.startsWith(t.slice(0, -1))
        : type === t,
  )
}

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files')

/**
 * Runs `tick()` every `every` ms while the block is on screen and nobody is
 * touching it. A pointer or the keyboard stops it at once; it starts again
 * `rest` ms after they leave. Never runs under reduced motion.
 */
function watchIdle(
  el: HTMLElement,
  reduced: MediaQueryList,
  tick: () => void,
  every: number,
  rest: number,
) {
  let timer = 0
  let wait = 0
  let seen = false
  let held = false
  const stop = () => {
    clearInterval(timer)
    timer = 0
  }
  const start = () => {
    stop()
    if (seen && !held && !reduced.matches) timer = window.setInterval(tick, every)
  }
  const take = () => {
    held = true
    clearTimeout(wait)
    stop()
  }
  const leave = () => {
    clearTimeout(wait)
    wait = window.setTimeout(() => {
      held = false
      start()
    }, rest)
  }
  const io = new IntersectionObserver(([e]) => {
    seen = e?.isIntersecting ?? false
    if (seen) start()
    else stop()
  })
  io.observe(el)
  el.addEventListener('pointerenter', take)
  el.addEventListener('pointerdown', take)
  el.addEventListener('focusin', take)
  el.addEventListener('pointerleave', leave)
  el.addEventListener('focusout', leave)
  reduced.addEventListener('change', start)
  return () => {
    io.disconnect()
    stop()
    clearTimeout(wait)
    el.removeEventListener('pointerenter', take)
    el.removeEventListener('pointerdown', take)
    el.removeEventListener('focusin', take)
    el.removeEventListener('pointerleave', leave)
    el.removeEventListener('focusout', leave)
    reduced.removeEventListener('change', start)
  }
}

/**
 * Drives the markup the wrappers render. The phase goes on the pill's
 * `data-phase` (the CSS does the shape, the colours and the icons), the width
 * springs to the exact width of the next state, and the ring eases towards what
 * `report()` says. Nothing re-renders in the framework.
 */
export function createUploadButton(root: HTMLElement, initial: UploadButtonOptions) {
  let options = initial
  const pill = root.querySelector<HTMLElement>('.kerf-upl-pill')!
  const main = root.querySelector<HTMLButtonElement>('.kerf-upl-main')!
  const clear = root.querySelector<HTMLButtonElement>('.kerf-upl-x')!
  const input = root.querySelector<HTMLInputElement>('.kerf-upl-input')!
  const chip = root.querySelector<HTMLElement>('.kerf-upl-chip')!
  const nameEl = chip.querySelector<HTMLElement>('.kerf-upl-name')!
  const hint = root.querySelector<HTMLElement>('.kerf-upl-hint')!
  const status = root.querySelector<HTMLElement>('.kerf-upl-sr')!
  const twins = {
    idle: root.querySelector<HTMLElement>('[data-twin="idle"]'),
    drop: root.querySelector<HTMLElement>('[data-twin="drop"]'),
    file: root.querySelector<HTMLElement>('[data-twin="file"]'),
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  let textEl = pill.querySelector<HTMLElement>('.kerf-upl-text')!
  let shown = options.label
  let phase: UploadButtonPhase = 'idle'
  let dragging = false
  let depth = 0
  let file: File | null = null
  let invalid = false // the file never reached the action: a press opens the picker again
  let reason = ''
  let widths = { idle: 168, drop: 200, file: 280 }
  let tries = 0
  let run = 0 // a new upload invalidates the callbacks of the previous one
  let target = 0
  let eased = 0
  let settled = false
  let raf = 0
  let last = 0
  let shakeFrame = 0
  let abort: AbortController | null = null
  let timers: number[] = []
  let alive = true
  let stopIdle: (() => void) | undefined
  let hintText: Text | null = null

  const clearTimers = () => {
    timers.forEach(clearTimeout)
    timers = []
  }

  const applyWidth = () => {
    pill.style.width = `${dragging && phase !== 'loading' ? widths.drop : phase === 'idle' ? widths.idle : widths.file}px`
  }

  // Every state's width, measured from hidden twins (and again once fonts load).
  const measure = () => {
    const w = (el: HTMLElement | null, fallback: number) =>
      el ? Math.ceil(el.offsetWidth) : fallback
    widths = {
      idle: w(twins.idle, 168),
      drop: w(twins.drop, 200),
      file: w(twins.file, 280),
    }
    applyWidth()
  }

  const labelFor = () =>
    dragging && phase !== 'loading' ? UPLOAD_BUTTON_DROP_LABEL : options.label

  // A new label enters with a small rise.
  const syncText = () => {
    const next = labelFor()
    if (next === shown) return
    shown = next
    const el = document.createElement('span')
    el.className = 'kerf-upl-text'
    el.textContent = next
    textEl.replaceWith(el)
    textEl = el
  }

  const setHint = (line: string, isError = false) => {
    const span = document.createElement('span')
    if (isError) span.className = 'kerf-upl-why'
    const dot = document.createElement('i')
    dot.className = 'kerf-upl-dot'
    hintText = document.createTextNode(line)
    span.append(dot, hintText)
    hint.replaceChildren(span)
  }

  // The chip, and the twin that measures it, carry the file's icon and short name.
  const showFile = (f: File | null) => {
    const name = f ? shortName(f.name) : ''
    const kind = f ? kindOf(f) : 'file'
    for (const el of [chip, twins.file?.querySelector<HTMLElement>('.kerf-upl-chip')]) {
      if (!el) continue
      el.dataset.kind = kind
      el.querySelector<HTMLElement>('.kerf-upl-name')!.textContent = name
    }
    nameEl.title = f?.name ?? ''
    measure()
  }

  const setPhase = (next: UploadButtonPhase) => {
    phase = next
    root.dataset.phase = next
    pill.dataset.phase = next
    const name = file?.name ?? ''
    if (next === 'loading') {
      main.setAttribute('aria-busy', 'true')
      main.setAttribute('aria-disabled', 'true')
      main.setAttribute('aria-label', `Uploading ${name}`)
    } else {
      main.removeAttribute('aria-busy')
      main.removeAttribute('aria-disabled')
      if (next === 'done') {
        main.setAttribute('aria-disabled', 'true')
        main.setAttribute('aria-label', `${name} uploaded`)
      } else if (next === 'error') {
        main.setAttribute('aria-label', invalid ? `Choose another file` : `Retry uploading ${name}`)
      } else main.removeAttribute('aria-label')
    }
    clear.setAttribute('aria-label', next === 'loading' ? 'Cancel upload' : 'Remove file')
    if (next === 'loading' || next === 'error') pill.style.setProperty('--p', '0')
    if (next === 'done') pill.style.setProperty('--p', '1')
    applyWidth()
    syncText()

    setHint(
      next === 'loading'
        ? 'Uploading… 0%'
        : next === 'done'
          ? `Uploaded · ${sizeText(file?.size ?? 0)}`
          : next === 'error'
            ? reason
            : options.meta,
      next === 'error',
    )
    status.textContent =
      next === 'loading'
        ? `Uploading ${name}`
        : next === 'done'
          ? `${name} uploaded`
          : next === 'error'
            ? `Upload failed. ${reason}`
            : ''
  }

  // A head-shake: x = A·e^(−t/τ)·sin(ωt). Hard at first, dying out.
  const shake = () => {
    if (reduced.matches) return
    cancelAnimationFrame(shakeFrame)
    const t0 = performance.now()
    const step = (now: number) => {
      const t = (now - t0) / 1000
      const x = 10 * Math.exp(-t * 7.5) * Math.sin(t * Math.PI * 2 * 7)
      pill.style.translate = `${x.toFixed(2)}px 0`
      if (t < 0.6) shakeFrame = requestAnimationFrame(step)
      else pill.style.translate = ''
    }
    shakeFrame = requestAnimationFrame(step)
  }

  const stopWork = () => {
    run += 1
    cancelAnimationFrame(raf)
    cancelAnimationFrame(shakeFrame)
    abort?.abort()
    abort = null
    clearTimers()
    pill.style.translate = ''
    target = eased = 0
    settled = false
  }

  // Back to the empty button, ready for another file.
  const reset = (focus = false) => {
    stopWork()
    file = null
    invalid = false
    reason = ''
    input.value = ''
    showFile(null)
    setPhase('idle')
    if (focus) main.focus()
  }

  const fail = (why: string) => {
    if (!alive) return
    cancelAnimationFrame(raf)
    reason = why
    setPhase('error')
    shake()
  }

  // The ring eases towards what the action reported.
  const frame = (now: number) => {
    const dt = Math.min(64, now - last)
    last = now
    eased = reduced.matches ? target : eased + (target - eased) * (1 - Math.exp(-dt / 120))
    if (target - eased < 0.002) eased = target
    pill.style.setProperty('--p', eased.toFixed(4))
    if (hintText) hintText.data = `Uploading… ${Math.floor(eased * 100)}%`
    if (settled && eased >= 1) {
      setPhase('done')
      if (options.resetAfter > 0) {
        const mine = run
        timers.push(window.setTimeout(() => run === mine && reset(), options.resetAfter))
      }
      return
    }
    raf = requestAnimationFrame(frame)
  }

  // Without an `action`: a believable fake upload.
  const demo = (report: (p: number) => void) =>
    new Promise<void>((resolve, reject) => {
      const breaks =
        options.fail === 'never' ? false : options.fail === 'always' ? true : tries % 2 === 1
      let p = 0
      const t0 = performance.now()
      const step = () => {
        const t = (performance.now() - t0) / options.duration
        p = Math.min(1, Math.max(p, t + 0.05 * Math.sin(t * 12 + tries)))
        if (breaks && p > 0.62) {
          reject(new Error('The connection dropped at 62%. Try again.'))
          return
        }
        report(p)
        if (p >= 1) resolve()
        else timers.push(window.setTimeout(step, 90))
      }
      timers.push(window.setTimeout(step, 260))
    })

  const upload = () => {
    if (!file) return
    clearTimers()
    cancelAnimationFrame(shakeFrame)
    pill.style.translate = ''
    reason = ''
    invalid = false
    tries += 1
    const mine = ++run
    abort?.abort()
    abort = new AbortController()
    target = eased = 0
    settled = false
    setPhase('loading')
    last = performance.now()
    raf = requestAnimationFrame(frame)

    const report = (p: number) => {
      if (run !== mine || !Number.isFinite(p)) return
      target = Math.max(target, Math.min(1, p))
    }
    const action = options.action ?? ((_f: File, r: typeof report) => demo(r))
    action(file, report, abort.signal).then(
      () => {
        if (run !== mine || !alive) return
        target = 1
        settled = true
      },
      (err: unknown) => {
        if (run !== mine) return
        fail(
          err instanceof Error && err.message
            ? err.message
            : "Couldn't upload the file. Try again.",
        )
      },
    )
  }

  // A file arrived, from the picker, a drop or the sample.
  const take = (f: File) => {
    stopWork()
    file = f
    showFile(f)
    const bad = !accepted(f, options.accept)
      ? `That file type isn't accepted. Allowed: ${options.accept}.`
      : options.maxSize && f.size > options.maxSize
        ? `That file is ${sizeText(f.size)}. The limit is ${sizeText(options.maxSize)}.`
        : ''
    if (bad) {
      invalid = true
      fail(bad)
      return
    }
    upload()
  }

  const onMain = () => {
    if (phase === 'loading' || phase === 'done') return
    if (phase === 'error' && !invalid) {
      upload()
      return
    }
    input.click()
  }
  const onInput = () => {
    const f = input.files?.[0]
    if (f) take(f)
    input.value = ''
  }
  const onClear = () => {
    reset(true)
    options.onClear?.()
  }

  const setDrag = (on: boolean) => {
    if (dragging === on) return
    dragging = on
    if (on) pill.dataset.drag = '1'
    else delete pill.dataset.drag
    syncText()
    applyWidth()
    if (phase === 'idle') setHint(on ? 'Release to upload' : options.meta)
  }
  const onDragEnter = (e: DragEvent) => {
    if (!hasFiles(e)) return
    e.preventDefault()
    if (phase === 'loading') return
    depth += 1
    setDrag(true)
  }
  const onDragOver = (e: DragEvent) => {
    if (!hasFiles(e)) return
    e.preventDefault()
    if (e.dataTransfer) e.dataTransfer.dropEffect = phase === 'loading' ? 'none' : 'copy'
  }
  const onDragLeave = (e: DragEvent) => {
    if (!hasFiles(e) || depth === 0) return
    depth -= 1
    if (depth === 0) setDrag(false)
  }
  const onDrop = (e: DragEvent) => {
    if (!hasFiles(e)) return
    e.preventDefault()
    depth = 0
    const wasActive = dragging
    setDrag(false)
    const f = e.dataTransfer?.files?.[0]
    if (wasActive && f && phase !== 'loading') take(f)
  }

  const sampleFile = () => makeSample(options.sample ?? FALLBACK_SAMPLE)
  const onRootClick = (e: Event) => {
    if (!(e.target as Element).closest('.kerf-upl-sample')) return
    if (phase === 'idle') take(sampleFile())
  }

  const syncIdle = () => {
    if (options.autoplay && !stopIdle) {
      stopIdle = watchIdle(
        root,
        reduced,
        () => {
          if (phase === 'idle') take(sampleFile())
          else if (phase === 'error') upload()
        },
        2800,
        2600,
      )
    } else if (!options.autoplay && stopIdle) {
      stopIdle()
      stopIdle = undefined
    }
  }

  main.addEventListener('click', onMain)
  clear.addEventListener('click', onClear)
  input.addEventListener('change', onInput)
  root.addEventListener('click', onRootClick)
  pill.addEventListener('dragenter', onDragEnter)
  pill.addEventListener('dragover', onDragOver)
  pill.addEventListener('dragleave', onDragLeave)
  pill.addEventListener('drop', onDrop)
  measure()
  void document.fonts?.ready.then(() => alive && measure()).catch(() => {})
  syncIdle()

  return {
    update(next: UploadButtonOptions) {
      const previous = options
      options = next
      measure()
      syncText()
      if (phase === 'idle' && !dragging && previous.meta !== next.meta) setHint(next.meta)
      syncIdle()
    },
    destroy() {
      alive = false
      stopWork()
      stopIdle?.()
      stopIdle = undefined
      main.removeEventListener('click', onMain)
      clear.removeEventListener('click', onClear)
      input.removeEventListener('change', onInput)
      root.removeEventListener('click', onRootClick)
      pill.removeEventListener('dragenter', onDragEnter)
      pill.removeEventListener('dragover', onDragOver)
      pill.removeEventListener('dragleave', onDragLeave)
      pill.removeEventListener('drop', onDrop)
    },
  }
}
