import { AddToCartButton } from '../add-to-cart-button'

export default function Compact() {
  return (
    <div className="flex flex-col items-center gap-3">
      <AddToCartButton size="sm" hint={false} label="Add" price={12} itemName="Kerf sticker pack" />
      <AddToCartButton
        size="sm"
        hint={false}
        label="Add"
        price={12}
        defaultQuantity={2}
        itemName="Kerf sticker pack"
      />
    </div>
  )
}
