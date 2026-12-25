<script lang="ts">
  import SpinningText from '../spinning-text.svelte'
</script>

<SpinningText
  reverse
  duration={14}
  class="text-base font-semibold tracking-widest"
  text="components • themes • motion •"
>
  <img src="/kerf-mark-black.svg" alt="" class="size-12 rounded-md dark:hidden" /><img
    src="/kerf-mark-white.svg"
    alt=""
    class="hidden size-12 rounded-md dark:block"
  />
</SpinningText>
