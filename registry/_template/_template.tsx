import type { ComponentProps } from 'react'
import { templateStyles } from './_template.styles'

export function Template({ className, ...props }: ComponentProps<'div'>) {
  return <div className={templateStyles({ className })} {...props} />
}
