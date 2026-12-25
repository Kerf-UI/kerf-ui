import { ShaderAvatar } from '../shader-avatar'

const people = ['Inês Carvalho', 'Marcus Webb', 'Aiko Tanaka', 'Noor Haddad']

export default function ShaderAvatarKerf() {
  return (
    <div className="flex flex-wrap justify-center gap-4 py-8">
      {people.map((name) => (
        <ShaderAvatar key={name} name={name} palette="kerf" size={72} caption={false} />
      ))}
    </div>
  )
}
