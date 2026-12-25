import { AddToCartButton } from '../add-to-cart-button'

export default function Stock() {
  return (
    <AddToCartButton
      price={180}
      max={3}
      defaultQuantity={2}
      note="Only 3 left"
      itemName="Kerf hoodie"
    />
  )
}
