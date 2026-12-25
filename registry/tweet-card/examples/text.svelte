<script lang="ts">
  import TweetCard from '../tweet-card.svelte'

  const text =
    'One component library, two frameworks. Every Kerf component ships for React 19 and Svelte 5, with the same behaviour on both sides.\n\nThemes are plain tokens, so light and dark are one #theme away.'
</script>

<TweetCard
  name="Kerf"
  handle="kerf_ui"
  avatar="/kerf-mark-black.svg"
  avatarDark="/kerf-mark-white.svg"
  verified
  href="https://kerfui.com"
  {text}
  date="9:41 AM · Dec 12, 2026"
/>
