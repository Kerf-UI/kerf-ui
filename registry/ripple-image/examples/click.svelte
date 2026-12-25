<script lang="ts">
  import RippleImage from '../ripple-image.svelte'
</script>

<RippleImage
  class="h-72 w-full rounded-lg border md:h-[500px]"
  src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1600&auto=format&fit=crop"
  alt="A glacier lake in the mountains"
  trail={false}
  amplitude={1.6}
/>
