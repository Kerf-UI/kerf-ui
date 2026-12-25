import { Iphone } from '../iphone'

const rows = [
  ['Review the dark palette', '9:30'],
  ['Ship the registry build', '11:00'],
  ['Pair on the docs site', '14:15'],
  ['Write the release notes', '16:40'],
]

export default function IphoneScreen() {
  return (
    <div className="flex justify-center py-8">
      <Iphone className="w-[260px]">
        <div className="relative flex h-full flex-col gap-[4cqw] px-[6cqw] pt-[22cqw] pb-[8cqw]">
          <div className="absolute inset-x-[9cqw] top-[4.5cqw] flex justify-between text-[3.6cqw] font-semibold">
            <span>9:41</span>
            <span className="text-muted-foreground">100%</span>
          </div>
          <div>
            <p className="text-muted-foreground text-[3.6cqw]">Friday 19 December</p>
            <h3 className="text-[9cqw] leading-tight font-semibold tracking-tight">Today</h3>
          </div>
          {rows.map(([title, time]) => (
            <div
              key={title}
              className="bg-card flex items-center gap-[3.5cqw] rounded-[4cqw] border p-[3.5cqw]"
            >
              <span className="bg-primary/15 size-[9cqw] shrink-0 rounded-[2.5cqw]" />
              <span className="text-[3.8cqw] leading-snug font-medium">{title}</span>
              <span className="text-muted-foreground ml-auto text-[3.4cqw]">{time}</span>
            </div>
          ))}
          <button
            type="button"
            tabIndex={-1}
            className="bg-primary text-primary-foreground mt-auto rounded-[4cqw] py-[4cqw] text-[4cqw] font-semibold"
          >
            New task
          </button>
        </div>
      </Iphone>
    </div>
  )
}
