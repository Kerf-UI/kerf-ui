import { ImageComparison } from '../image-comparison'

export default function Drag() {
  return (
    <ImageComparison
      className="aspect-[16/10] w-full max-w-md"
      labels={['Night', 'Day']}
      before={
        <img
          src="/examples/image-comparison/scene-night.svg"
          alt="A prism splitting a beam of light over dark hills, at night"
          className="size-full object-cover"
          draggable={false}
        />
      }
      after={
        <img
          src="/examples/image-comparison/scene-day.svg"
          alt="The same scene by day"
          className="size-full object-cover"
          draggable={false}
        />
      }
    />
  )
}
