import { UndoButton } from '../undo-button'

export default function UndoButtonShort() {
  return (
    <UndoButton label="Delete draft" duration={3000} fail="alternate" hint="Edited 2 minutes ago" />
  )
}
