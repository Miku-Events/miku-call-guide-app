import { useCallback, useLayoutEffect, useRef, useSyncExternalStore, type RefObject } from 'react'
import type { PlaybackTimeStore } from '../player/playbackTimeStore'
import {
  countdownDigitFromSnapshot,
  countdownSnapshot,
  type CountdownCue,
} from './countdownSchedule'

interface CountdownOverlayProps {
  schedule: readonly CountdownCue[]
  store: PlaybackTimeStore
  /** Returns the lyric line the cue counts into, so the digit can sit beside it. */
  resolveTargetLine?: (cue: CountdownCue) => HTMLElement | null
  /** The scrolling lyric list; the anchor follows the target line while it scrolls. */
  scrollContainerRef?: RefObject<HTMLElement | null>
}

/** Keeps the badge's centre this far inside the shell so it is never clipped. */
const anchorEdgeInsetPx = 32

function cueForSnapshot(schedule: readonly CountdownCue[], snapshot: string | null): CountdownCue | null {
  if (snapshot === null) {
    return null
  }
  return schedule.find((cue) => snapshot.startsWith(`${cue.source}:${cue.id}:`)) ?? null
}

export function CountdownOverlay({ schedule, store, resolveTargetLine, scrollContainerRef }: CountdownOverlayProps) {
  const getSnapshot = useCallback(
    () => countdownSnapshot(schedule, store.getSnapshot()),
    [schedule, store],
  )
  const snapshot = useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot)
  const overlayRef = useRef<HTMLDivElement>(null)

  const digit = snapshot === null ? null : countdownDigitFromSnapshot(snapshot)
  const cue = cueForSnapshot(schedule, snapshot)

  useLayoutEffect(() => {
    const overlay = overlayRef.current
    const shell = overlay?.parentElement
    if (!overlay || !shell || !cue || !resolveTargetLine) {
      return
    }

    const place = () => {
      const target = resolveTargetLine(cue)
      if (!target) {
        delete overlay.dataset.anchored
        return
      }
      const shellRect = shell.getBoundingClientRect()
      const targetTop = target.getBoundingClientRect().top - shellRect.top
      const maxTop = Math.max(anchorEdgeInsetPx, shellRect.height - anchorEdgeInsetPx)
      const top = Math.min(Math.max(targetTop, anchorEdgeInsetPx), maxTop)
      overlay.style.setProperty('--countdown-anchor-top', `${top}px`)
      overlay.dataset.anchored = 'true'
    }

    place()
    const scroller = scrollContainerRef?.current
    scroller?.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place)
    return () => {
      scroller?.removeEventListener('scroll', place)
      window.removeEventListener('resize', place)
    }
  }, [cue, digit, resolveTargetLine, scrollContainerRef])

  return (
    <>
      {/* Persistent so assistive tech hears the lead-in; a region mounted with its text is often skipped. */}
      <p aria-live="assertive" className="sr-only" data-testid="countdown-announcement">
        {digit === null ? '' : String(digit)}
      </p>
      {digit === null ? null : (
        <div
          aria-label={`카운트다운 ${digit}`}
          aria-live="off"
          className="lyric-countdown"
          ref={overlayRef}
          role="timer"
        >
          <span aria-hidden="true" className="lyric-countdown-number" key={snapshot}>
            {digit}
          </span>
        </div>
      )}
    </>
  )
}
