'use client'
import { useEffect, useState } from 'react'
import { AnimatedCircularProgressBar } from '../animated-circular-progress-bar'

const steps = [12, 38, 64, 87, 100, 24]

export default function Default() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % steps.length), 2200)
    return () => clearInterval(id)
  }, [])

  return <AnimatedCircularProgressBar value={steps[index]} aria-label="Upload progress" />
}
