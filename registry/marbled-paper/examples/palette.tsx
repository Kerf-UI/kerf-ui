import { MarbledPaper } from '../marbled-paper'

export default function MarbledPaperPalette() {
  return (
    <MarbledPaper
      className="h-72 w-full rounded-lg border md:h-[500px]"
      colors={['#14213d', '#fca311', '#e5e5e5', '#9d0208']}
      bands={5}
      swirl={3.5}
    />
  )
}
