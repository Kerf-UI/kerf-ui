<script lang="ts">
  import DeployButton from '../deploy-button.svelte'
</script>

<DeployButton
  label="Publish"
  icon="arrow"
  steps={['Compiling…', 'Optimizing…', 'Uploading…', 'Purging cache…']}
  stepDuration={900}
  hint="docs · 48 pages"
  href="https://kerfui.com"
/>
