import { LiquidMetal } from '../liquid-metal'

export default function LiquidMetalTinted() {
  return (
    <LiquidMetal
      className="h-72 w-full rounded-lg border md:h-[500px]"
      light="#ffd9a8"
      shadow="#1a0b00"
      scale={1.6}
    />
  )
}
