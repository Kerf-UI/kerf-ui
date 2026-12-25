import { useRef, useState } from 'react'
import { AddToCartButton } from '../add-to-cart-button'

export default function Cart() {
  const cart = useRef<HTMLSpanElement>(null)
  const [count, setCount] = useState(0)

  return (
    <div className="flex items-center gap-4">
      <AddToCartButton
        price={49}
        itemName="Kerf tee"
        note="Free delivery over €50"
        target={() => cart.current}
        onLand={setCount}
        onQuantityChange={(q) => q < count && setCount(q)}
      />
      <span
        ref={cart}
        className="border-border bg-background text-foreground relative mb-8 grid size-12 place-items-center rounded-full border"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 4h2.2l2 11h10.4l1.9-8H6.1" />
          <circle cx="9" cy="19.5" r="1.1" />
          <circle cx="16.5" cy="19.5" r="1.1" />
        </svg>
        <span
          className={`bg-primary text-primary-foreground absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full px-[5px] text-[11px] font-semibold tabular-nums transition-transform duration-300 ease-[cubic-bezier(.3,1.7,.5,1)] ${count > 0 ? 'scale-100' : 'scale-0'}`}
          role="status"
          aria-label={`${count} items in cart`}
        >
          {count}
        </span>
      </span>
    </div>
  )
}
