'use client'

import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from 'react'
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

export type { ReceiptItem } from './paper-receipt.core'

export type PaperReceiptProps = ComponentProps<'div'> & {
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
}

const styles = paperReceiptStyles()

function Crumple({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" className={styles.crumple()}>
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.019 0.026"
          numOctaves={4}
          seed={6}
          result="noise"
        />
        <feDiffuseLighting in="noise" lightingColor="#ffffff" surfaceScale={2.3}>
          <feDistantLight azimuth={225} elevation={58} />
        </feDiffuseLighting>
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  )
}

export function PaperReceipt({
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
  className,
  style,
  ...props
}: PaperReceiptProps) {
  const id = useId().replace(/:/g, '')
  const [open, setOpen] = useState(defaultOpen)
  const [settled, setSettled] = useState(defaultOpen)
  const [hovered, setHovered] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [fullHeight, setFullHeight] = useState(0)
  const paperRef = useRef<HTMLSpanElement>(null)
  const swayRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    setReduced(matchMedia('(prefers-reduced-motion: reduce)').matches)
    const paper = paperRef.current!
    const measure = () => setFullHeight(paper.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(paper)
    return () => observer.disconnect()
  }, [])

  const qr = useMemo(() => qrPath(seed), [seed])
  const code = useMemo(() => barcode(seed), [seed])
  const sum = totals(items, taxRate, currency)

  const height = open
    ? fullHeight
      ? `${fullHeight}px`
      : 'auto'
    : `${peekHeight(hovered, reduced)}px`

  return (
    <div
      data-open={open ? '' : undefined}
      data-settled={open && settled ? '' : undefined}
      className={styles.root({ className })}
      style={{ ...({ '--kerf-rcp-accent': accent } as CSSProperties), ...style }}
      {...props}
    >
      <style href={stylesheet.id} precedence="medium">
        {stylesheet.css}
      </style>
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? 'Hide receipt' : 'View receipt'}
        onClick={() => {
          if (open && settled && swayRef.current) easeToRest(swayRef.current)
          setOpen(!open)
          setSettled(false)
          if (!open && reduced) setSettled(true)
        }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className={styles.button()}
      >
        <span ref={swayRef} className={styles.sway()}>
          <span
            className={styles.slip()}
            style={{ clipPath: TORN_EDGE, height }}
            onTransitionEnd={(event) => {
              if (event.propertyName === 'height' && open) setSettled(true)
            }}
          >
            <span ref={paperRef} className={styles.paper()}>
              <Crumple id={`kerf-rcp-crumple-${id}`} />
              <span
                aria-hidden="true"
                className={styles.creases()}
                style={{ background: CREASES }}
              />
              <span className={styles.store()}>{store}</span>
              <span className={styles.address()}>{address}</span>
              <span className={styles.rule()} />
              <span className={styles.meta()}>
                <span>{date}</span>
                <span>{orderId}</span>
              </span>
              <span className={styles.rule()} />
              {items.map((item) => (
                <span key={item.name} className={styles.line()}>
                  <span className={styles.name()}>{item.name}</span>
                  <span className={styles.price()}>{sum.format(item.price)}</span>
                </span>
              ))}
              <span className={styles.rule()} />
              <span className={styles.sub()}>
                <span>SUBTOTAL</span>
                <span className={styles.price()}>{sum.format(sum.subtotal)}</span>
              </span>
              <span className={styles.sub()}>
                <span>{sum.taxLabel}</span>
                <span className={styles.price()}>{sum.format(sum.tax)}</span>
              </span>
              <span className={styles.total()}>
                <span>TOTAL</span>
                <span className={styles.price()}>{sum.format(sum.total)}</span>
              </span>
              <span className={styles.rule()} />
              <svg
                viewBox={`0 0 ${code.width} 24`}
                preserveAspectRatio="none"
                className={styles.barcode()}
                aria-hidden="true"
              >
                {code.bars.map((bar) => (
                  <rect key={bar.x} x={bar.x} y="0" width={bar.w} height="24" fill="#1f1f1f" />
                ))}
              </svg>
              <span className={styles.digits()}>0042 8817 3305</span>
              <span className={styles.scan()}>
                <svg
                  viewBox="0 0 21 21"
                  className={styles.qr()}
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                >
                  <path d={qr} fill="#1f1f1f" />
                </svg>
                <span className={styles.scanText()}>SCAN FOR E-RECEIPT</span>
              </span>
              <span className={styles.thanks()}>*** THANK YOU ***</span>
            </span>
          </span>
        </span>
      </button>
    </div>
  )
}
