import { CodeComparison } from '../code-comparison'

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

export default function CodeComparisonDiff() {
  return (
    <CodeComparison
      beforeCode={beforeCode}
      afterCode={afterCode}
      language="tsx"
      filename="pulse.tsx"
    />
  )
}
