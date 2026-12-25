<script lang="ts">
  import VideoText from '../video-text.svelte'
</script>

<div
  class="bg-background flex h-[300px] w-full items-center justify-center overflow-hidden rounded-lg border px-6 py-8"
>
  <VideoText
    src={['/examples/video-text/flow.webm', '/examples/video-text/flow.mp4']}
    poster="/examples/video-text/flow-poster.jpg"
    class="h-full max-w-3xl"
  >
    Kerf
  </VideoText>
</div>
