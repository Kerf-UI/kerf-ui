<script lang="ts">
  import Backlight from '../backlight.svelte'
</script>

<!-- A looping video works the same way: the glow follows every frame. -->
<Backlight class="w-full max-w-md" blur={40}>
  <video
    class="border-border block aspect-video w-full rounded-xl border object-cover"
    src="/examples/hero-video-dialog/demo.mp4"
    autoplay
    loop
    muted
    playsinline
    aria-label="A slow gradient loop"
  ></video>
</Backlight>
