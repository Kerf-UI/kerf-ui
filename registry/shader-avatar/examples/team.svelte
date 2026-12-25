<script lang="ts">
  import ShaderAvatar from '../shader-avatar.svelte'

  const people = ['Inês Carvalho', 'Marcus Webb', 'Aiko Tanaka', 'Noor Haddad', 'Sven Larsen']
</script>

<div class="flex flex-wrap justify-center gap-4 py-8">
  {#each people as name (name)}
    <ShaderAvatar {name} size={64} caption={false} />
  {/each}
</div>
