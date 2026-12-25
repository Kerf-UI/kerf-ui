import { Android } from '../android'

const deploys = [
  ['kerfui.com', 'Live', 'bg-primary'],
  ['docs preview', 'Building', 'bg-highlight'],
  ['registry', 'Live', 'bg-primary'],
  ['staging', 'Failed', 'bg-destructive'],
]

export default function AndroidScreen() {
  return (
    <div className="flex justify-center py-8">
      <Android className="w-[260px]">
        <div className="relative flex h-full flex-col gap-[3.5cqw] px-[5cqw] pt-[17cqw] pb-[6cqw]">
          <div className="absolute inset-x-[7cqw] top-[2.4cqw] flex justify-between text-[3.4cqw] font-medium">
            <span>9:41</span>
            <span className="text-muted-foreground">5G</span>
          </div>
          <h3 className="px-[1cqw] text-[8cqw] leading-tight font-medium tracking-tight">
            Deploys
          </h3>
          {deploys.map(([name, state, dot]) => (
            <div
              key={name}
              className="bg-card flex items-center gap-[3.5cqw] rounded-[5cqw] border px-[4cqw] py-[3.6cqw]"
            >
              <span className={`${dot} size-[3cqw] shrink-0 rounded-full`} />
              <span className="text-[4cqw] font-medium">{name}</span>
              <span className="text-muted-foreground ml-auto text-[3.4cqw]">{state}</span>
            </div>
          ))}
          <span className="bg-primary text-primary-foreground mt-auto ml-auto grid size-[15cqw] place-items-center rounded-[4.5cqw] text-[8cqw] leading-none">
            +
          </span>
        </div>
      </Android>
    </div>
  )
}
