'use client'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { createAddToCartButton, type AddToCartOptions } from './add-to-cart-button.core'
import { addToCartButtonStyles, stylesheet } from './add-to-cart-button.styles'

export type AddToCartButtonProps = Omit<ComponentProps<'div'>, 'children' | 'onChange'> &
  Partial<AddToCartOptions> & { size?: 'md' | 'sm'; hint?: boolean }

/**
 * An "Add to cart" pill that carries the item to your cart, then turns into a quantity
 * stepper inside the same pill. Back to 0 and it is the button again.
 */
export function AddToCartButton({
  quantity,
  defaultQuantity = 0,
  max = 99,
  label = 'Add to cart',
  price,
  currency = '€',
  itemName = 'item',
  image,
  target,
  note = '',
  onQuantityChange,
  onLand,
  size = 'md',
  hint = true,
  className,
  ...props
}: AddToCartButtonProps) {
  const root = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof createAddToCartButton>>(null)
  const options = {
    quantity,
    defaultQuantity,
    max,
    label,
    price,
    currency,
    itemName,
    image,
    target,
    note,
    onQuantityChange,
    onLand,
  }
  // why: only the first paint is rendered here; the engine owns data-state and inert afterwards.
  const [start] = useState(() =>
    Math.min(Math.max(0, Math.floor(quantity ?? defaultQuantity) || 0), max),
  )
  const money =
    price != null ? ` · ${currency}${price.toLocaleString('en', { maximumFractionDigits: 2 })}` : ''

  useEffect(() => {
    const instance = createAddToCartButton(root.current!, options)
    engine.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => engine.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={addToCartButtonStyles({ className })}
        data-state={start > 0 ? 'stepper' : 'idle'}
        data-size={size}
        {...props}
      >
        <div className="kerf-atc-pill">
          <button type="button" className="kerf-atc-add" inert={start > 0}>
            <svg className="kerf-atc-cart" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 4h2.2l2 11h10.4l1.9-8H6.1" />
              <circle cx="9" cy="19.5" r="1.1" />
              <circle cx="16.5" cy="19.5" r="1.1" />
            </svg>
            <span className="kerf-atc-add-text">
              {label}
              {money}
            </span>
          </button>
          <div
            className="kerf-atc-step"
            role="group"
            aria-label={`${itemName} quantity`}
            inert={start === 0}
          >
            <button
              type="button"
              className="kerf-atc-btn kerf-atc-minus"
              aria-label={`Remove one ${itemName}`}
            >
              <svg className="kerf-atc-dash" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4.5 10h11" />
              </svg>
              <svg className="kerf-atc-trash" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5.4 6l.7 9.6c0 .5.4.9.9.9h6c.5 0 .9-.4.9-.9l.7-9.6M8.4 9v4.4M11.6 9v4.4" />
                <path className="kerf-atc-lid" d="M4 6h12M8 6V4.2h4V6" />
              </svg>
            </button>
            <span className="kerf-atc-count" aria-hidden="true">
              <span className="kerf-atc-num">{start || ''}</span>
            </span>
            <span className="kerf-atc-sr-count" />
            <button
              type="button"
              className="kerf-atc-btn kerf-atc-plus"
              aria-label={`Add one more ${itemName}`}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4.5 10h11M10 4.5v11" />
              </svg>
            </button>
          </div>
        </div>
        {hint && <p className="kerf-atc-hint" aria-hidden="true" />}
        <span className="kerf-atc-sr" aria-live="polite" />
      </div>
    </>
  )
}
