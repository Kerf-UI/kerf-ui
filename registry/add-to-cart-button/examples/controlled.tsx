import { useState } from 'react'
import { AddToCartButton } from '../add-to-cart-button'

export default function Controlled() {
  const [quantity, setQuantity] = useState(1)

  return (
    <div className="flex flex-col items-center gap-4">
      <AddToCartButton
        price={29}
        quantity={quantity}
        onQuantityChange={setQuantity}
        itemName="Kerf cap"
      />
      <button
        type="button"
        className="text-muted-foreground hover:text-foreground text-sm underline underline-offset-4"
        onClick={() => setQuantity(0)}
      >
        Empty the cart
      </button>
    </div>
  )
}
