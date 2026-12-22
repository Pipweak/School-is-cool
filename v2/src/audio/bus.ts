import sample from './bus-soft.mp3'

/** CC0 field recordings, credits in public/bus-credits.txt. Select short
 * crossfaded portions of the approved mix to preserve the pitch of the diesel. */
export function busAudio() {
  let loading = false
  let recording: AudioBuffer | undefined
  let playing: GainNode | undefined
  function load(ctx: AudioContext) {
    if (recording || loading) return
    loading = true
    void fetch(sample)
      .then((response) => response.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => {
        recording = buffer
      })
      .catch(() => {
        /* Keep the existing route tones if the recording is unavailable. */
      })
      .finally(() => {
        loading = false
      })
  }
  function stop(ctx: AudioContext) {
    playing?.gain.setTargetAtTime(0, ctx.currentTime, 0.012)
    playing = undefined
  }
  function play(ctx: AudioContext, fx: GainNode) {
    if (!recording) return false
    stop(ctx)
    const destination = ctx.createGain()
    destination.gain.value = 0.36
    destination.connect(fx)
    playing = destination
    const now = ctx.currentTime + 0.005
    // Start, offset in the prototype recording, duration, attack, release.
    for (const [at, offset, duration, attack, release] of [
      [0, 1.64, 1.33, 0.06, 0.24],
      [1.09, 3.76, 0.98, 0.24, 0.13],
      [1.94, 4.92, 0.62, 0.13, 0.09],
      [2.45, 5.88, 0.4, 0.09, 0.14],
    ]) {
      const sound = ctx.createBufferSource()
      sound.buffer = recording
      const volume = ctx.createGain()
      sound.connect(volume).connect(destination)
      const t = now + at
      volume.gain.setValueAtTime(0, t)
      volume.gain.linearRampToValueAtTime(1, t + attack)
      volume.gain.setValueAtTime(1, t + duration - release)
      volume.gain.linearRampToValueAtTime(0, t + duration)
      sound.start(t, offset, duration)
    }
    return true
  }
  return { load, play, stop }
}
