// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

/**
 * Spreads the direct children of `root` evenly around the circle by giving each
 * an `--angle`, and keeps doing so when children come and go. The motion itself
 * is a CSS animation (see the styles file), so nothing runs per frame; it is
 * paused while the orbit is off screen.
 */
export function createOrbit(root: HTMLElement) {
  const layout = () => {
    const items = Array.from(root.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && !el.hasAttribute('data-orbit-ring'),
    )
    items.forEach((el, i) => el.style.setProperty('--angle', `${(360 / items.length) * i}deg`))
    root.setAttribute('data-ready', '')
  }

  const observer = new MutationObserver(layout)
  observer.observe(root, { childList: true })
  layout()

  // Off screen the turning is paused: no compositor work for what nobody sees.
  const visibility = new IntersectionObserver(([entry]) => {
    root.toggleAttribute('data-paused', !entry.isIntersecting)
  })
  visibility.observe(root)

  return {
    update: layout,
    destroy() {
      observer.disconnect()
      visibility.disconnect()
      root.removeAttribute('data-paused')
      root.removeAttribute('data-ready')
    },
  }
}
