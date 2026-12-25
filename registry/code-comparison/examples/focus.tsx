import { CodeComparison } from '../code-comparison'

const beforeCode = `export async function load(id: string) {
  const res = await fetch(\`/api/items/\${id}\`)
  const data = await res.json() // [!code focus]
  return data
}`

const afterCode = `export async function load(id: string) {
  const res = await fetch(\`/api/items/\${id}\`)
  if (!res.ok) throw new Error(\`Item \${id}: \${res.status}\`) // [!code highlight] // [!code focus]
  const data = await res.json() // [!code focus]
  return data
}`

export default function CodeComparisonFocus() {
  return (
    <CodeComparison
      beforeCode={beforeCode}
      afterCode={afterCode}
      language="ts"
      filename="load.ts"
      beforeLabel="Fragile"
      afterLabel="Checked"
    />
  )
}
