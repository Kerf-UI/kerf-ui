import { CoolMode } from '../cool-mode'

export default function CoolModeCustomParticle() {
  return (
    <CoolMode options={{ particle: '✨' }}>
      <button type="button" className="kerf-cm-pill">
        Throw sparks
      </button>
    </CoolMode>
  )
}
