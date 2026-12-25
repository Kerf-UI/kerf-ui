import { Handoff, type HandoffStatus } from '../handoff'

const handoffs: { to: string; task: string; status: HandoffStatus; result?: string }[] = [
  { to: 'Writer', task: 'Draft the delivery note.', status: 'queued' },
  { to: 'Researcher', task: 'Compare three oak suppliers.', status: 'active' },
  {
    to: 'Estimator',
    task: 'Price the run of twelve benches.',
    status: 'returned',
    result: '7,860 € before tax, with 6 % of waste.',
  },
  {
    to: 'Scheduler',
    task: 'Book the panel saw for 12 May.',
    status: 'failed',
    result: 'The workshop calendar did not answer.',
  },
]

export default function States() {
  return (
    <div className="grid w-full max-w-3xl items-start gap-4 md:grid-cols-2">
      {handoffs.map((handoff) => (
        <Handoff key={handoff.to} from="Planner" {...handoff} />
      ))}
    </div>
  )
}
