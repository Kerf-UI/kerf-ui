<script lang="ts">
  import StructuredOutput from '../structured-output.svelte'
  import type { StructuredOutputField } from '../structured-output.core'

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

  let run = $state(0)
  let checked = $state(0)

  // Stands in for your own validation: one field every so often.
  $effect(() => {
    void run
    const timer = setInterval(() => (checked += 1), 420)
    return () => clearInterval(timer)
  })

  const fields = $derived<StructuredOutputField[]>(
    checks.map((check, i) => ({
      ...check,
      status: i >= checked ? 'pending' : check.issue && run % 2 === 0 ? 'invalid' : 'valid',
    })),
  )
</script>

<StructuredOutput
  title="Order"
  value={run % 2 === 0 ? order : fixed}
  {fields}
  onRetry={() => {
    checked = 0
    run += 1
  }}
/>
