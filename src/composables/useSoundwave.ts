import { onUnmounted, ref, watch, type ComputedRef, type Ref } from 'vue'

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function createStaticBars(count: number, active: boolean): number[] {
  return Array.from({ length: count }, (_, idx) => {
    const wave = Math.sin((idx / Math.max(1, count - 1)) * Math.PI)
    return active ? Math.round(28 + wave * 54) : 20
  })
}

export function useSoundwave(
  trackCount: Ref<number> | ComputedRef<number>,
  barCount = 18,
) {
  const currentIndex = ref(0)
  const intendedPlaying = ref(true)
  const isPlaying = ref(trackCount.value > 0)
  const isShuffled = ref(false)
  const isDrawerOpen = ref(false)
  const bars = ref<number[]>(createStaticBars(barCount, trackCount.value > 0))

  let timer: ReturnType<typeof setInterval> | null = null

  function stopVisualizer(): void {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function startVisualizer(): void {
    stopVisualizer()
    if (!isPlaying.value || trackCount.value <= 0) {
      bars.value = createStaticBars(barCount, false)
      return
    }
    if (isReducedMotion()) {
      bars.value = createStaticBars(barCount, true)
      return
    }

    timer = setInterval(() => {
      bars.value = Array.from({ length: barCount }, (_, idx) => {
        const envelope = 0.55 + 0.45 * Math.sin((idx / Math.max(1, barCount - 1)) * Math.PI)
        const randomVal = 22 + Math.random() * 72 * envelope
        return Math.round(Math.min(100, Math.max(16, randomVal)))
      })
    }, 150)
  }

  watch(
    trackCount,
    (count, prevCount) => {
      if (count <= 0) {
        currentIndex.value = 0
        isPlaying.value = false
        stopVisualizer()
        bars.value = createStaticBars(barCount, false)
        return
      }
      if (currentIndex.value >= count || currentIndex.value < 0) {
        currentIndex.value = 0
      }
      if ((prevCount === undefined || prevCount <= 0) && intendedPlaying.value) {
        isPlaying.value = true
      }
      startVisualizer()
    },
    { immediate: true },
  )

  watch(isPlaying, () => {
    if (trackCount.value <= 0) {
      if (isPlaying.value) {
        isPlaying.value = false
      }
      stopVisualizer()
      bars.value = createStaticBars(barCount, false)
      return
    }
    startVisualizer()
  })

  onUnmounted(() => {
    stopVisualizer()
  })

  function nextTrack(): void {
    const count = trackCount.value
    if (count <= 0) return
    if (isShuffled.value && count > 1) {
      shuffleTrack()
      return
    }
    currentIndex.value = (currentIndex.value + 1) % count
  }

  function prevTrack(): void {
    const count = trackCount.value
    if (count <= 0) return
    currentIndex.value = (currentIndex.value - 1 + count) % count
  }

  function shuffleTrack(): void {
    const count = trackCount.value
    if (count <= 0) return
    isShuffled.value = true
    if (count === 1) {
      currentIndex.value = 0
      return
    }
    let nextIdx = currentIndex.value
    while (nextIdx === currentIndex.value) {
      nextIdx = Math.floor(Math.random() * count)
    }
    currentIndex.value = nextIdx
  }

  function selectTrack(index: number): void {
    const count = trackCount.value
    if (count <= 0 || index < 0 || index >= count) return
    currentIndex.value = index
    intendedPlaying.value = true
    isPlaying.value = true
  }

  function togglePlay(): void {
    if (trackCount.value <= 0) {
      intendedPlaying.value = !intendedPlaying.value
      isPlaying.value = false
      return
    }
    isPlaying.value = !isPlaying.value
    intendedPlaying.value = isPlaying.value
  }

  function toggleDrawer(): void {
    isDrawerOpen.value = !isDrawerOpen.value
  }

  return {
    currentIndex,
    isPlaying,
    isShuffled,
    isDrawerOpen,
    bars,
    nextTrack,
    prevTrack,
    shuffleTrack,
    selectTrack,
    togglePlay,
    toggleDrawer,
  }
}
