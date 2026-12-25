<script lang="ts">
  import Artifact from '../artifact.svelte'
  import type { ArtifactVersion } from '../artifact.core'

  const versions: ArtifactVersion[] = [
    {
      id: 'final',
      label: 'Final',
      by: 'Mira',
      time: 'Today, 10:42',
      description: 'Dates agreed with the workshop',
      content: `# Oak bench, small run

Twelve benches for the **reading room**, delivered in two batches.

## What we need

- 26 boards of oak, 40 mm, dried to 9 %
- One day on the panel saw
- Oil finish, \`matte\`, two coats

> The seats must come from the same tree, so the grain matches.

## When

Cutting starts on **12 May**. First batch on 30 May, second on 13 June.
`,
    },
    {
      id: 'review',
      label: 'Review',
      by: 'Jonas',
      time: 'Yesterday',
      description: 'Finish and grain made clear',
      content: `# Oak bench, small run

Twelve benches for the **reading room**.

## What we need

- 26 boards of oak, 40 mm, dried to 9 %
- One day on the panel saw
- Oil finish, \`matte\`, two coats

> The seats must come from the same tree, so the grain matches.

## When

Cutting starts in May.
`,
    },
    {
      id: 'draft',
      label: 'Draft',
      by: 'Agent',
      time: 'Monday',
      description: 'From the notes of the call',
      content: `# Oak bench

Twelve benches for the **reading room**.

## What we need

- 24 boards of oak
- One day on the panel saw
- Varnish

## When

Cutting starts in May.
`,
    },
  ]
</script>

<Artifact name="bench-brief.md" type="Markdown" {versions} />
