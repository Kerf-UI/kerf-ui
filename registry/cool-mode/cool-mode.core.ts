// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The particle engine behind both the React and the Svelte component: no framework code.

export type CoolModeOptions = {
  /** "circle" for dots in the theme's colours, an image URL (starts with http or /), or any text such as an emoji. */
  particle?: string
  /** Particle size in pixels. Random between 15 and 45 when left out. */
  size?: number
  /** Sideways speed. Random when left out. */
  speedHorz?: number
  /** Upward speed at launch. Random when left out. */
  speedUp?: number
}

type Particle = {
  el: HTMLDivElement
  /** The round dot of the default particle, kept so a pooled dot can be recoloured. */
  dot: SVGCircleElement | null
  svg: SVGSVGElement | null
  left: number
  top: number
  size: number
  direction: number
  speedHorz: number
  speedUp: number
  spin: number
  spinSpeed: number
}

type Emitter = {
  options: CoolModeOptions
  particles: Particle[]
  emitting: boolean
  x: number
  y: number
  lastSpawn: number
}

const SVG_NS = 'http://www.w3.org/2000/svg'
const SIZES = [15, 20, 25, 35, 45]
// The dots are drawn from theme tokens, so they follow the light and dark theme.
const COLORS = [
  'var(--primary)',
  'color-mix(in srgb, var(--primary) 70%, var(--background))',
  'color-mix(in srgb, var(--primary) 55%, var(--foreground))',
  'color-mix(in srgb, var(--primary) 35%, var(--background))',
  'color-mix(in srgb, var(--foreground) 80%, var(--background))',
]
const LIMIT = 45 // particles alive at once, per element
const SPAWN_DELAY = 30 // ms between two particles while held
const POOL_MAX = 90 // spare round dots kept for the next press

// One loop and one fixed layer serve every element. The loop stops once nothing is emitting
// and no particle is left, and the layer goes with it.
const emitters = new Set<Emitter>()
// Finished round dots wait here: a press reuses them instead of building new SVG nodes.
const pool: Particle[] = []
let layer: HTMLDivElement | undefined
let frame = 0
let floor = 0 // where particles are dropped; measured on resize, never inside the loop

const measure = () => {
  floor = Math.max(innerHeight, document.documentElement.clientHeight)
}

function getLayer() {
  if (!layer) {
    layer = document.createElement('div')
    layer.setAttribute('aria-hidden', 'true')
    layer.style.cssText =
      'overflow:hidden;position:fixed;inset:0;pointer-events:none;contain:strict;z-index:2147483647'
    document.body.append(layer)
  }
  return layer
}

function createContent(type: string, size: number) {
  if (type.startsWith('http') || type.startsWith('/')) {
    const image = document.createElement('img')
    image.src = type
    image.width = image.height = size
    image.alt = ''
    image.style.borderRadius = '50%'
    return image
  }
  const text = document.createElement('div')
  text.textContent = type
  text.style.cssText = `font-size:${size * 3}px;line-height:1;text-align:center;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;transform:scale(3);transform-origin:center`
  return text
}

/** A round dot: reused from the pool when one is spare, built once otherwise. */
function takeDot(size: number): Particle {
  const reused = pool.pop()
  const p =
    reused ??
    ({
      el: document.createElement('div'),
      dot: document.createElementNS(SVG_NS, 'circle'),
      svg: document.createElementNS(SVG_NS, 'svg'),
    } as Particle)
  if (!reused) {
    p.el.style.cssText = 'position:absolute;top:0;left:0;will-change:transform'
    p.svg!.append(p.dot!)
    p.el.append(p.svg!)
  }
  const half = String(size / 2)
  p.dot!.setAttribute('cx', half)
  p.dot!.setAttribute('cy', half)
  p.dot!.setAttribute('r', half)
  p.dot!.style.fill = COLORS[Math.floor(Math.random() * COLORS.length)]!
  p.svg!.setAttribute('width', String(size))
  p.svg!.setAttribute('height', String(size))
  return p
}

function spawn(emitter: Emitter) {
  const { options } = emitter
  const size = options.size || SIZES[Math.floor(Math.random() * SIZES.length)]!
  const type = options.particle || 'circle'
  let p: Particle
  if (type === 'circle') {
    p = takeDot(size)
  } else {
    const el = document.createElement('div')
    el.style.cssText = 'position:absolute;top:0;left:0;will-change:transform'
    el.append(createContent(type, size))
    p = { el, dot: null, svg: null } as Particle
  }
  p.size = size
  p.left = emitter.x - size / 2
  p.top = emitter.y - size / 2
  p.direction = Math.random() <= 0.5 ? -1 : 1
  p.speedHorz = options.speedHorz || Math.random() * 10
  p.speedUp = options.speedUp || Math.random() * 25
  p.spin = Math.random() * 360
  p.spinSpeed = Math.random() * 35 * (Math.random() <= 0.5 ? -1 : 1)
  p.el.style.transform = `translate3d(${p.left}px,${p.top}px,0) rotate(${p.spin}deg)`
  getLayer().append(p.el)
  emitter.particles.push(p)
}

function retire(p: Particle) {
  p.el.remove()
  if (p.dot && pool.length < POOL_MAX) pool.push(p)
}

function tick(now: number) {
  let busy = false

  for (const emitter of emitters) {
    if (
      emitter.emitting &&
      emitter.particles.length < LIMIT &&
      now - emitter.lastSpawn > SPAWN_DELAY
    ) {
      spawn(emitter)
      emitter.lastSpawn = now
    }
    // Walk backwards and swap the last particle into a freed slot: no filter, no new array.
    const list = emitter.particles
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const p = list[i]!
      p.left -= p.speedHorz * p.direction
      p.top -= p.speedUp
      p.speedUp = Math.min(p.size, p.speedUp - 1)
      p.spin += p.spinSpeed
      if (p.top >= floor + p.size) {
        retire(p)
        list[i] = list[list.length - 1]!
        list.pop()
        continue
      }
      p.el.style.transform = `translate3d(${p.left}px,${p.top}px,0) rotate(${p.spin}deg)`
    }
    if (emitter.emitting || list.length) busy = true
    else emitters.delete(emitter)
  }

  if (busy) {
    frame = requestAnimationFrame(tick)
  } else {
    frame = 0
    removeEventListener('resize', measure)
    layer?.remove()
    layer = undefined
  }
}

function start() {
  if (frame) return
  measure()
  addEventListener('resize', measure, { passive: true })
  frame = requestAnimationFrame(tick)
}

/**
 * Throws particles from `element` while the pointer is held on it. Returns `update` for new
 * options and `destroy`, which detaches the listeners and lets the particles in flight finish.
 */
export function createCoolMode(element: HTMLElement, options: CoolModeOptions = {}) {
  const emitter: Emitter = { options, particles: [], emitting: false, x: 0, y: 0, lastSpawn: 0 }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const track = (event: PointerEvent) => {
    emitter.x = event.clientX
    emitter.y = event.clientY
  }
  const press = (event: PointerEvent) => {
    if (reduced.matches) return
    track(event)
    emitter.emitting = true
    emitters.add(emitter)
    start()
  }
  const release = () => {
    emitter.emitting = false
  }

  element.addEventListener('pointermove', track, { passive: true })
  element.addEventListener('pointerdown', press, { passive: true })
  element.addEventListener('pointerup', release, { passive: true })
  element.addEventListener('pointerleave', release, { passive: true })
  element.addEventListener('pointercancel', release, { passive: true })

  return {
    update(next: CoolModeOptions = {}) {
      emitter.options = next
    },
    destroy() {
      release()
      element.removeEventListener('pointermove', track)
      element.removeEventListener('pointerdown', press)
      element.removeEventListener('pointerup', release)
      element.removeEventListener('pointerleave', release)
      element.removeEventListener('pointercancel', release)
    },
  }
}
