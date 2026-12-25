<script lang="ts">
  import CodeComparison from '../code-comparison.svelte'

  const beforeCode = `import { motion } from 'motion/react' // [!code --]

export function Pulse() {
  return (
    <motion.div // [!code --]
      animate={{ scale: [1, 0.9, 1] }} // [!code --]
      transition={{ repeat: Infinity, duration: 2 }} // [!code --]
    /> // [!code --]
  )
}`

  const afterCode = `export function Pulse() {
  return <div className="animate-pulse-soft" /> // [!code ++]
}`
</script>

<CodeComparison {beforeCode} {afterCode} language="tsx" filename="pulse.tsx" />
