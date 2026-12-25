// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.
//
// A video can only be cut into letters with a mask, and a mask image cannot use the
// page's web fonts unless it is drawn here: the text is painted on a canvas in the
// element's own font, scaled to fill the box, and handed to CSS as the mask.

/**
 * Cuts the media inside `root` ([data-video-text-mask]) to the text of
 * [data-video-text-label], set in the font, weight and spacing of `root`.
 * Plays a video only while it is on screen and the visitor accepts motion.
 */
export function createVideoText(root: HTMLElement) {
  const mask = root.querySelector<HTMLElement>('[data-video-text-mask]')!
  const label = root.querySelector<HTMLElement>('[data-video-text-label]')!
  const video = mask.querySelector('video')
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let visible = false
  // What the last mask was drawn from: a redraw with the same inputs is skipped.
  let drawn = ''

  const draw = () => {
    frame = 0
    const width = root.clientWidth
    const height = root.clientHeight
    const content = label.textContent?.trim()
    if (!ctx || !width || !height || !content) return
    const style = getComputedStyle(root)
    const text =
      style.textTransform === 'uppercase'
        ? content.toUpperCase()
        : style.textTransform === 'lowercase'
          ? content.toLowerCase()
          : content
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    const key = `${width}|${height}|${scale}|${text}|${style.fontStyle}|${style.fontWeight}|${style.fontFamily}|${style.letterSpacing}|${style.fontSize}`
    if (key === drawn) return
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)

    // Measure at a fixed size, then scale so the glyphs fill the box edge to edge.
    const probe = 100
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${probe}px ${style.fontFamily}`
    const spacing = parseFloat(style.letterSpacing) / parseFloat(style.fontSize) || 0
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing * probe}px`
    ctx.textBaseline = 'alphabetic'
    const m = ctx.measureText(text)
    const inkWidth = m.actualBoundingBoxLeft + m.actualBoundingBoxRight - spacing * probe
    const inkHeight = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
    if (inkWidth <= 0 || inkHeight <= 0) return
    const k = Math.min(canvas.width / inkWidth, canvas.height / inkHeight)
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${probe * k}px ${style.fontFamily}`
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing * probe * k}px`
    ctx.fillStyle = '#000'
    ctx.fillText(
      text,
      (canvas.width - inkWidth * k) / 2 + m.actualBoundingBoxLeft * k,
      (canvas.height - inkHeight * k) / 2 + m.actualBoundingBoxAscent * k,
    )

    const url = `url("${canvas.toDataURL()}")`
    mask.style.maskImage = url
    mask.style.setProperty('-webkit-mask-image', url)
    mask.dataset.ready = ''
    drawn = key
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  // A font that arrives, or a change the key cannot see, forces the next draw.
  const redraw = () => {
    drawn = ''
    schedule()
  }

  // Everything that moves (the video, the gradient drift) runs only while the box is on
  // screen and the tab is in front.
  const sync = () => {
    const running = visible && !document.hidden
    root.toggleAttribute('data-video-text-paused', !running)
    if (!video) return
    if (running && !reduced.matches) video.play().catch(() => {})
    else video.pause()
  }

  const resize = new ResizeObserver(schedule)
  resize.observe(root)
  const text = new MutationObserver(schedule)
  text.observe(label, { childList: true, characterData: true, subtree: true })
  const view = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    sync()
  })
  view.observe(root)
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  document.fonts?.addEventListener('loadingdone', redraw)
  void document.fonts?.ready.then(redraw)
  draw()

  return {
    /** Redraws the mask, for a change the observers cannot see (a class that changes the font). */
    update: redraw,
    destroy() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      text.disconnect()
      view.disconnect()
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      document.fonts?.removeEventListener('loadingdone', redraw)
      video?.pause()
    },
  }
}
