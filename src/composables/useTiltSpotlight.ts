import { onMounted, onUnmounted, type Ref } from 'vue'

function shouldDisableMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true
  }
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return coarsePointer || reducedMotion
}

function resetElementEffects(el: HTMLElement): void {
  el.style.setProperty('--rx', '0deg')
  el.style.setProperty('--ry', '0deg')
  el.style.setProperty('--spot-opacity', '0')
}

export function useTiltSpotlight(targetRef?: Ref<HTMLElement | null>, maxTiltDeg = 4) {
  function onPointerMove(event: PointerEvent): void {
    const el = (event.currentTarget as HTMLElement | null) ?? targetRef?.value
    if (!el || shouldDisableMotion()) return

    const rect = el.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return

    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const px = x / rect.width - 0.5
    const py = y / rect.height - 0.5

    const rx = Math.max(-maxTiltDeg, Math.min(maxTiltDeg, -py * maxTiltDeg * 2))
    const ry = Math.max(-maxTiltDeg, Math.min(maxTiltDeg, px * maxTiltDeg * 2))

    el.style.setProperty('--spot-x', `${x.toFixed(1)}px`)
    el.style.setProperty('--spot-y', `${y.toFixed(1)}px`)
    el.style.setProperty('--spot-opacity', '1')
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
  }

  function onPointerLeave(event: PointerEvent): void {
    const el = (event.currentTarget as HTMLElement | null) ?? targetRef?.value
    if (!el) return
    resetElementEffects(el)
  }

  if (targetRef) {
    onMounted(() => {
      const el = targetRef.value
      if (!el) return
      el.addEventListener('pointermove', onPointerMove)
      el.addEventListener('pointerleave', onPointerLeave)
    })

    onUnmounted(() => {
      const el = targetRef.value
      if (!el) return
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerleave', onPointerLeave)
      resetElementEffects(el)
    })
  }

  return {
    onPointerMove,
    onPointerLeave,
  }
}
