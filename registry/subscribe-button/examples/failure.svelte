<script lang="ts">
  import SubscribeButton from '../subscribe-button.svelte'

  let tries = 0

  // The first try fails, the next one goes through.
  const subscribe = (email: string) =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => {
        tries += 1
        if (tries % 2 === 1) reject(new Error('The server is busy. Try again.'))
        else resolve(void email)
      }, 1100),
    )
</script>

<SubscribeButton action={subscribe} resetAfter={4200} />
