<script lang="ts">
  import ToolbarDynamic from '../toolbar-dynamic.svelte'
  import { toolbarClasses } from '../toolbar-dynamic.styles'
</script>

<ToolbarDynamic label="Notes">
  {#snippet panel()}
    <input
      type="search"
      aria-label="Search notes"
      placeholder="Search notes"
      class={toolbarClasses.input}
    />
  {/snippet}
  <button type="button" class={toolbarClasses.button} aria-label="Profile">
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  </button>
  <button
    type="button"
    class={toolbarClasses.button}
    aria-label="Search notes"
    data-toolbar-open=""
  >
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  </button>
</ToolbarDynamic>
