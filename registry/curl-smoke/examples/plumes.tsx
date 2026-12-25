import { CurlSmoke } from '../curl-smoke'

export default function CurlSmokePlumes() {
  return (
    <CurlSmoke className="h-72 w-full rounded-lg border md:h-[500px]" plumes={4} swirl={1.6}>
      <div className="flex size-full items-end p-8">
        <p className="text-foreground bg-background max-w-sm rounded-md px-3 py-2 text-3xl leading-tight font-semibold tracking-tight">
          Smoke, rising.
        </p>
      </div>
    </CurlSmoke>
  )
}
