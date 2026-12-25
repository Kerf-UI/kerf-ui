<script lang="ts">
  import Dock from '../dock.svelte'
  import DockIcon from '../dock-icon.svelte'

  const apps = [
    {
      label: 'Home',
      paths: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />',
    },
    { label: 'Write', paths: '<path d="M4 20h4L19 9l-4-4L4 16z" />' },
    {
      label: 'Messages',
      paths: '<rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />',
    },
    {
      label: 'Calendar',
      paths: '<rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" />',
    },
  ]
  const tools = [
    { label: 'Notifications', paths: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" />' },
    { label: 'Theme', paths: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />' },
  ]
</script>

{#snippet icon(item: { label: string; paths: string })}
  <DockIcon label={item.label}>
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <!-- why: the icons are constants of this example, not user content. -->
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html item.paths}
    </svg>
  </DockIcon>
{/snippet}

<div class="flex h-40 w-full items-end justify-center">
  <Dock direction="bottom" iconMagnification={64} aria-label="Workspace">
    {#each apps as item (item.label)}
      {@render icon(item)}
    {/each}
    <div
      role="separator"
      aria-orientation="vertical"
      class="bg-border mx-1 h-full w-px self-stretch"
    ></div>
    {#each tools as item (item.label)}
      {@render icon(item)}
    {/each}
  </Dock>
</div>
