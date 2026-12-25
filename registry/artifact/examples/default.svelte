<script lang="ts">
  import Artifact from '../artifact.svelte'
  import type { ArtifactVersion } from '../artifact.core'

  const versions: ArtifactVersion[] = [
    {
      id: 'v4',
      label: 'v4',
      by: 'Mira',
      time: '2 min ago',
      description: 'Say which part does not fit',
      content: `import type { Board, Part } from './types'

const KERF = 3

/** Lays the parts on boards, the longest first. */
export function cutList(parts: Part[], board: Board) {
  const left = [...parts].sort((a, b) => b.length - a.length)
  const boards: Part[][] = []

  for (const part of left) {
    if (part.length > board.length) {
      throw new Error(\`\${part.name} is longer than the board\`)
    }
    const fits = boards.find((row) => used(row) + part.length <= board.length)
    if (fits) fits.push(part)
    else boards.push([part])
  }
  return boards
}

const used = (row: Part[]) =>
  row.reduce((sum, part) => sum + part.length + KERF, 0)
`,
    },
    {
      id: 'v3',
      label: 'v3',
      by: 'Agent',
      time: '9 min ago',
      description: 'Count the width of the blade',
      content: `import type { Board, Part } from './types'

const KERF = 3

/** Lays the parts on boards, the longest first. */
export function cutList(parts: Part[], board: Board) {
  const left = [...parts].sort((a, b) => b.length - a.length)
  const boards: Part[][] = []

  for (const part of left) {
    const fits = boards.find((row) => used(row) + part.length <= board.length)
    if (fits) fits.push(part)
    else boards.push([part])
  }
  return boards
}

const used = (row: Part[]) =>
  row.reduce((sum, part) => sum + part.length + KERF, 0)
`,
    },
    {
      id: 'v2',
      label: 'v2',
      by: 'Agent',
      time: '14 min ago',
      description: 'Start with the longest parts to waste less',
      content: `import type { Board, Part } from './types'

/** Lays the parts on boards, the longest first. */
export function cutList(parts: Part[], board: Board) {
  const left = [...parts].sort((a, b) => b.length - a.length)
  const boards: Part[][] = []

  for (const part of left) {
    const fits = boards.find((row) => used(row) + part.length <= board.length)
    if (fits) fits.push(part)
    else boards.push([part])
  }
  return boards
}

const used = (row: Part[]) =>
  row.reduce((sum, part) => sum + part.length, 0)
`,
    },
    {
      id: 'v1',
      label: 'v1',
      by: 'Agent',
      time: '21 min ago',
      description: 'First draft, in the order given',
      content: `import type { Board, Part } from './types'

/** Lays the parts on boards, in the order given. */
export function cutList(parts: Part[], board: Board) {
  const boards: Part[][] = [[]]
  let used = 0

  for (const part of parts) {
    if (used + part.length > board.length) {
      boards.push([])
      used = 0
    }
    boards.at(-1)!.push(part)
    used += part.length
  }
  return boards
}
`,
    },
  ]
</script>

<Artifact name="cut-list.ts" type="TypeScript" {versions} defaultShowChanges />
