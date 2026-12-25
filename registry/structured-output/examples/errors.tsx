import { StructuredOutput, type StructuredOutputField } from '../structured-output'

const value = {
  title: 'Senior cabinet maker',
  salary: { min: 52000, max: 48000 },
  remote: false,
  skills: ['joinery', 'finishing'],
}

const fields: StructuredOutputField[] = [
  { path: 'title', status: 'valid' },
  { path: 'salary.min', status: 'valid' },
  { path: 'salary.max', status: 'invalid', issue: 'Must be higher than salary.min.' },
  { path: 'remote', status: 'valid' },
  { path: 'skills', status: 'valid' },
  { path: 'city', status: 'invalid', issue: 'Required when the job is not remote.' },
]

export default function Errors() {
  return <StructuredOutput title="Job offer" value={value} fields={fields} />
}
