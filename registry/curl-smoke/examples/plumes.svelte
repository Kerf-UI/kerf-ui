<script lang="ts">
  import CurlSmoke from '../curl-smoke.svelte'
</script>

<CurlSmoke class="h-72 w-full rounded-lg border md:h-[500px]" plumes={4} swirl={1.6}>
  <div class="flex size-full items-end p-8">
    <p
      class="text-foreground bg-background max-w-sm rounded-md px-3 py-2 text-3xl leading-tight font-semibold tracking-tight"
    >
      Smoke, rising.
    </p>
  </div>
</CurlSmoke>
