<script lang="ts">
  import ShaderAvatar from '../shader-avatar.svelte'

  const people = ['Inês Carvalho', 'Marcus Webb', 'Aiko Tanaka', 'Noor Haddad']
</script>

<div class="flex flex-wrap justify-center gap-4 py-8">
  {#each people as name (name)}
    <ShaderAvatar {name} palette="kerf" size={72} caption={false} />
  {/each}
</div>
