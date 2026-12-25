<script lang="ts">
  import SubscribeButton from '../subscribe-button.svelte'

  const join = (email: string) =>
    new Promise<void>((resolve) => setTimeout(() => resolve(void email), 1100))
</script>

<div class="grid justify-items-center gap-1">
  <img src="/kerf-mark-black.svg" alt="" width="32" height="32" class="dark:hidden" />
  <img src="/kerf-mark-white.svg" alt="" width="32" height="32" class="hidden dark:block" />
  <SubscribeButton
    action={join}
    label="Join the waitlist"
    placeholder="you@company.com"
    successLabel="You're on the waitlist"
    hint="Early access opens in January."
    successHint="We'll email you when your spot opens."
    resetAfter={4200}
  />
</div>
