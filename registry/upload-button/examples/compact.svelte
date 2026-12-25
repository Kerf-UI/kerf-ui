<script lang="ts">
  import UploadButton from '../upload-button.svelte'
</script>

<UploadButton
  variant="secondary"
  size="sm"
  label="Attach file"
  meta="Any file · up to 25 MB"
  sample={{ name: 'q3-invoice.xlsx', size: 480_000 }}
/>
