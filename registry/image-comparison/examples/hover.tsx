import { ImageComparison } from '../image-comparison'

export default function Hover() {
  return (
    <ImageComparison
      mode="hover"
      className="aspect-[16/10] w-full max-w-md"
      labels={['Sketch', 'Render']}
      before={
        <img
          src="/examples/image-comparison/scene-sketch.svg"
          alt="A line drawing of a prism, a sun and three hills"
          className="size-full object-cover"
          draggable={false}
        />
      }
      after={
        <img
          src="/examples/image-comparison/scene-night.svg"
          alt="The same scene, filled in with colour"
          className="size-full object-cover"
          draggable={false}
        />
      }
    />
  )
}
