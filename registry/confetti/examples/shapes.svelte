<script lang="ts">
  import ConfettiButton from '../confetti.svelte'
</script>

<div class="flex flex-wrap items-center justify-center gap-3">
  <ConfettiButton preset="kerf">Kerf</ConfettiButton>
  <ConfettiButton preset="stars">Stars</ConfettiButton>
  <ConfettiButton preset="hearts">Hearts</ConfettiButton>
  <ConfettiButton preset="emoji" emoji={['🚀', '✨', '🎨']}>Emoji</ConfettiButton>
</div>
