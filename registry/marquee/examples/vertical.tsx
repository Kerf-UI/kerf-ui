import { Marquee } from '../marquee'

const reviews = [
  { name: 'Maya Laurent', handle: '@mayal', body: 'Dropped it into our dashboard in ten minutes.' },
  { name: 'Tom Becker', handle: '@tbecker', body: 'Change two tokens and everything follows.' },
  {
    name: 'Ines Duarte',
    handle: '@ines',
    body: 'No runtime animation library. Our bundle shrank.',
  },
  { name: 'Noah Kim', handle: '@noahk', body: 'Keyboard support works out of the box.' },
  { name: 'Léa Moreau', handle: '@leamo', body: 'The source was short and easy to follow.' },
  { name: 'Sam Okafor', handle: '@samo', body: 'We changed the radius and shipped on Friday.' },
]

function ReviewCard({ name, handle, body }: (typeof reviews)[number]) {
  return (
    <figure className="border-border bg-card hover:bg-muted w-44 rounded-xl border p-4 transition-colors">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="bg-primary/15 text-primary grid size-8 place-items-center rounded-full text-xs font-semibold"
        >
          {name[0]}
        </span>
        <div className="flex flex-col">
          <div className="text-foreground text-sm font-medium">{name}</div>
          <p className="text-muted-foreground text-xs">{handle}</p>
        </div>
      </div>
      <blockquote className="text-foreground/80 mt-2 text-sm">{body}</blockquote>
    </figure>
  )
}

export default function MarqueeVertical() {
  return (
    <div className="flex h-96 w-full justify-center gap-2">
      <Marquee vertical pauseOnHover fade duration={25}>
        {reviews.slice(0, 3).map((review) => (
          <ReviewCard key={review.handle} {...review} />
        ))}
      </Marquee>
      <Marquee vertical reverse pauseOnHover fade duration={25}>
        {reviews.slice(3).map((review) => (
          <ReviewCard key={review.handle} {...review} />
        ))}
      </Marquee>
    </div>
  )
}
