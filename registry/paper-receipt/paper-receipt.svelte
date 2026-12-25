<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    CREASES,
    DEFAULT_ITEMS,
    TORN_EDGE,
    barcode,
    easeToRest,
    peekHeight,
    qrPath,
    totals,
    type ReceiptItem,
  } from './paper-receipt.core'
  import { paperReceiptStyles, stylesheet } from './paper-receipt.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    store?: string
    address?: string
    date?: string
    orderId?: string
    items?: ReceiptItem[]
    /** 0.08 is 8 %. */
    taxRate?: number
    currency?: string
    /** Colour of the focus ring. */
    accent?: string
    /** Seeds the QR code and the barcode. */
    seed?: number
    defaultOpen?: boolean
    class?: string
  }

  let {
    store = 'LITEN MART',
    address = '124 DEPTH AVE, DAYLIGHT CITY',
    date = '2026-07-04 12:42',
    orderId = '#A-0042',
    items = DEFAULT_ITEMS,
    taxRate = 0.08,
    currency = '$',
    accent = 'var(--ring)',
    seed = 7,
    defaultOpen = false,
    class: className,
    style,
    ...rest
  }: Props = $props()

  const styles = paperReceiptStyles()
  const uid = $props.id()
  const filterId = `kerf-rcp-crumple-${uid}`

  // svelte-ignore state_referenced_locally
  let open = $state(defaultOpen)
  // svelte-ignore state_referenced_locally
  let settled = $state(defaultOpen)
  let hovered = $state(false)
  let reduced = $state(false)
  let fullHeight = $state(0)
  let paper: HTMLSpanElement
  let sway: HTMLSpanElement

  onMount(() => {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const measure = () => (fullHeight = paper.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(paper)
    return () => observer.disconnect()
  })

  const qr = $derived(qrPath(seed))
  const code = $derived(barcode(seed))
  const sum = $derived(totals(items, taxRate, currency))
  const height = $derived(
    open ? (fullHeight ? `${fullHeight}px` : 'auto') : `${peekHeight(hovered, reduced)}px`,
  )

  function toggle() {
    if (open && settled) easeToRest(sway)
    open = !open
    settled = open && reduced
  }
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  data-open={open ? '' : undefined}
  data-settled={open && settled ? '' : undefined}
  class={styles.root({ className })}
  style="--kerf-rcp-accent:{accent};{style ?? ''}"
  {...rest}
>
  <button
    type="button"
    aria-expanded={open}
    aria-label={open ? 'Hide receipt' : 'View receipt'}
    onclick={toggle}
    onpointerenter={() => (hovered = true)}
    onpointerleave={() => (hovered = false)}
    onfocus={() => (hovered = true)}
    onblur={() => (hovered = false)}
    class={styles.button()}
  >
    <span bind:this={sway} class={styles.sway()}>
      <span
        class={styles.slip()}
        style="clip-path:{TORN_EDGE};height:{height}"
        ontransitionend={(event) => {
          if (event.propertyName === 'height' && open) settled = true
        }}
      >
        <span bind:this={paper} class={styles.paper()}>
          <svg aria-hidden="true" class={styles.crumple()}>
            <filter id={filterId} x="0" y="0" width="100%" height="100%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.019 0.026"
                numOctaves="4"
                seed="6"
                result="noise"
              />
              <feDiffuseLighting in="noise" lighting-color="#ffffff" surfaceScale="2.3">
                <feDistantLight azimuth="225" elevation="58" />
              </feDiffuseLighting>
            </filter>
            <rect width="100%" height="100%" filter="url(#{filterId})" />
          </svg>
          <span aria-hidden="true" class={styles.creases()} style="background:{CREASES}"></span>
          <span class={styles.store()}>{store}</span>
          <span class={styles.address()}>{address}</span>
          <span class={styles.rule()}></span>
          <span class={styles.meta()}>
            <span>{date}</span>
            <span>{orderId}</span>
          </span>
          <span class={styles.rule()}></span>
          {#each items as item (item.name)}
            <span class={styles.line()}>
              <span class={styles.name()}>{item.name}</span>
              <span class={styles.price()}>{sum.format(item.price)}</span>
            </span>
          {/each}
          <span class={styles.rule()}></span>
          <span class={styles.sub()}>
            <span>SUBTOTAL</span>
            <span class={styles.price()}>{sum.format(sum.subtotal)}</span>
          </span>
          <span class={styles.sub()}>
            <span>{sum.taxLabel}</span>
            <span class={styles.price()}>{sum.format(sum.tax)}</span>
          </span>
          <span class={styles.total()}>
            <span>TOTAL</span>
            <span class={styles.price()}>{sum.format(sum.total)}</span>
          </span>
          <span class={styles.rule()}></span>
          <svg
            viewBox="0 0 {code.width} 24"
            preserveAspectRatio="none"
            class={styles.barcode()}
            aria-hidden="true"
          >
            {#each code.bars as bar (bar.x)}
              <rect x={bar.x} y="0" width={bar.w} height="24" fill="#1f1f1f" />
            {/each}
          </svg>
          <span class={styles.digits()}>0042 8817 3305</span>
          <span class={styles.scan()}>
            <svg
              viewBox="0 0 21 21"
              class={styles.qr()}
              shape-rendering="crispEdges"
              aria-hidden="true"
            >
              <path d={qr} fill="#1f1f1f" />
            </svg>
            <span class={styles.scanText()}>SCAN FOR E-RECEIPT</span>
          </span>
          <span class={styles.thanks()}>*** THANK YOU ***</span>
        </span>
      </span>
    </span>
  </button>
</div>
