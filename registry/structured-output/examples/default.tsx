import { useEffect, useState } from 'react'
import { StructuredOutput, type StructuredOutputField } from '../structured-output'

const order = {
  reference: 'KRF-2041',
  customer: { name: 'Ines Moreau', email: 'ines.moreau@' },
  boards: 26,
  thickness: 40,
  finish: 'matte',
  delivery: ['2027-05-30', '2027-06-13'],
}
const fixed = { ...order, customer: { ...order.customer, email: 'ines@example.com' } }

const checks = [
  { path: 'reference' },
  { path: 'customer.name' },
  { path: 'customer.email', issue: 'This is not a whole email address.' },
  { path: 'boards' },
  { path: 'thickness' },
  { path: 'finish' },
  { path: 'delivery' },
]

export default function Default() {
  const [run, setRun] = useState(0)
  const [checked, setChecked] = useState(0)

  // Stands in for your own validation: one field every so often.
  useEffect(() => {
    const timer = setInterval(() => setChecked((count) => count + 1), 420)
    return () => clearInterval(timer)
  }, [run])

  const fields: StructuredOutputField[] = checks.map((check, i) => ({
    ...check,
    status: i >= checked ? 'pending' : check.issue && run % 2 === 0 ? 'invalid' : 'valid',
  }))

  return (
    <StructuredOutput
      title="Order"
      value={run % 2 === 0 ? order : fixed}
      fields={fields}
      onRetry={() => {
        setChecked(0)
        setRun(run + 1)
      }}
    />
  )
}
