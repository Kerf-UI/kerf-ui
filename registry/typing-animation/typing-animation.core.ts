// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type TypingAnimationOptions = {
  /** The texts to type, one after the other. */
  words: string[]
  /** Time to type one character, in milliseconds. */
  typeSpeed: number
  /** Time to delete one character, in milliseconds. */
  deleteSpeed: number
  /** Wait before typing starts, in milliseconds. */
  delay: number
  /** Time a finished word stays on screen before it is deleted, in milliseconds. */
  pauseDelay: number
  /** Start over after the last word instead of stopping on it. */
  loop: boolean
  /** Wait for the element to scroll into view. */
  startOnView: boolean
}

type Phase = 'waiting' | 'typing' | 'pausing' | 'deleting' | 'done'

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null

/** Where each grapheme of `text` ends, as a string index: `ends[n]` is the length of the first n letters. */
const graphemeEnds = (text: string) => {
  const ends = [0]
  if (segmenter)
    for (const { segment, index } of segmenter.segment(text)) ends.push(index + segment.length)
  else {
    let at = 0
    for (const char of text) ends.push((at += char.length))
  }
  return ends
}

/** The segmenter is slow to build a word for, and words repeat in a loop: each is cut once, for every instance. */
const cuts = new Map<string, number[]>()
const cut = (word: string) => {
  let ends = cuts.get(word)
  if (!ends) {
    ends = graphemeEnds(word)
    // why: a bounded cache, so a long-lived page that types ever-new text cannot grow it for ever.
    if (cuts.size > 200) cuts.clear()
    cuts.set(word, ends)
  }
  return ends
}

/**
 * Types the words into `text` (a span holding one text node) and tells `root`
 * what it is doing through `data-state`: waiting, typing, deleting, idle (between
 * two moves) or done. The cursor, drawn in CSS, follows that attribute. Pauses
 * off screen; under reduced motion it shows the first word and stops.
 */
export function createTypingAnimation(
  root: HTMLElement,
  text: HTMLElement,
  initial: TypingAnimationOptions,
) {
  let options = initial
  let key = ''
  let timer: ReturnType<typeof setTimeout> | undefined
  let observer: IntersectionObserver | undefined
  let started = false
  let pending = false
  let visible = true
  let phase: Phase = 'waiting'
  let wordIndex = 0
  let word = ''
  let ends: number[] = [0]
  let count = 0
  let onScreen = true
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // One text node for good: each letter rewrites its data, nothing is created per step.
  const node = text.firstChild instanceof Text ? text.firstChild : text.appendChild(new Text(''))

  const write = () => {
    node.data = word.slice(0, ends[count])
  }
  const state = (value: string) => root.setAttribute('data-state', value)
  const stop = () => {
    clearTimeout(timer)
    pending = false
  }
  const wait = (ms: number) => {
    stop()
    if (!started || !visible) return
    pending = true
    timer = setTimeout(() => {
      pending = false
      step()
    }, ms)
  }

  function loadWord() {
    word = options.words[wordIndex] ?? ''
    ends = cut(word)
  }

  function step() {
    const last = wordIndex === options.words.length - 1
    switch (phase) {
      case 'waiting':
        phase = 'typing'
        state('typing')
        return wait(options.typeSpeed)
      case 'typing':
        if (count < ends.length - 1) {
          count++
          write()
          return wait(options.typeSpeed)
        }
        if (last && !options.loop) {
          phase = 'done'
          return state('done')
        }
        phase = 'pausing'
        state('idle')
        return wait(options.pauseDelay)
      case 'pausing':
        phase = 'deleting'
        state('deleting')
        return wait(options.deleteSpeed)
      case 'deleting':
        if (count > 0) {
          count--
          write()
          return wait(options.deleteSpeed)
        }
        wordIndex = (wordIndex + 1) % options.words.length
        loadWord()
        phase = 'typing'
        state('typing')
        return wait(options.typeSpeed * 2)
    }
  }

  function begin() {
    stop()
    wordIndex = 0
    count = 0
    loadWord()
    write()
    if (!options.words.length || reduced.matches) {
      // why: a still frame that reads well, with the first word in full.
      count = ends.length - 1
      write()
      phase = 'done'
      return state('done')
    }
    phase = 'waiting'
    state('waiting')
    if (started) wait(options.delay)
  }

  function start() {
    if (started) return
    started = true
    wait(options.delay)
  }

  function watch() {
    observer?.disconnect()
    observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting
        sync()
      },
      { threshold: 0.3 },
    )
    observer.observe(root)
  }

  // On screen and in a visible tab: otherwise the timer is cancelled, and it picks up again from here.
  function sync() {
    visible = onScreen && !document.hidden
    if (!visible) return stop()
    if (!started) return start()
    // why: resume where the animation stopped when it left the screen.
    if (!pending && phase !== 'done') wait(options.typeSpeed)
  }

  function setup() {
    started = !options.startOnView
    visible = onScreen && !document.hidden
    begin()
    watch()
  }

  key = JSON.stringify(options)
  document.addEventListener('visibilitychange', sync)
  setup()

  return {
    update(next: TypingAnimationOptions) {
      const nextKey = JSON.stringify(next)
      if (nextKey === key) return
      key = nextKey
      options = next
      setup()
    },
    destroy() {
      stop()
      observer?.disconnect()
      document.removeEventListener('visibilitychange', sync)
    },
  }
}
