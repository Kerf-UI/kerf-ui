import { ShaderAvatar } from '../shader-avatar'

const people = ['Inês Carvalho', 'Marcus Webb', 'Aiko Tanaka', 'Noor Haddad', 'Sven Larsen']

export default function ShaderAvatarTeam() {
  return (
    <div className="flex flex-wrap justify-center gap-4 py-8">
      {people.map((name) => (
        <ShaderAvatar key={name} name={name} size={64} caption={false} />
      ))}
    </div>
  )
}
