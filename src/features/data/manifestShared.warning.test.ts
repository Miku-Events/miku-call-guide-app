import { describe, expect, it } from 'vitest'
import { describeSavedAt, fallbackWarning } from './manifestShared'

const now = Date.parse('2026-11-28T12:00:00Z')

describe('describeSavedAt', () => {
  it.each([
    ['2026-11-28T11:59:40Z', '방금'],
    ['2026-11-28T11:35:00Z', '25분 전에'],
    ['2026-11-28T09:00:00Z', '3시간 전에'],
    ['2026-11-27T08:00:00Z', '어제'],
    ['2026-11-24T12:00:00Z', '4일 전에'],
    ['not-a-date', '이전에'],
  ])('describes %s as %s', (savedAt, expected) => {
    expect(describeSavedAt(savedAt, now)).toBe(expected)
  })

  it('falls back to a calendar date after a week', () => {
    const savedAt = new Date(2026, 9, 2, 12).toISOString()
    expect(describeSavedAt(savedAt, now)).toBe('10월 2일에')
  })
})

describe('fallbackWarning', () => {
  it('names the resource in fan terms and never exposes cache jargon', () => {
    const warning = fallbackWarning('call-guide manifest', { freshness: 'fresh', savedAt: '2026-11-27T08:00:00Z' }, now)
    expect(warning).toBe('곡 목록의 최신 내용을 불러오지 못해 어제 저장해 둔 내용을 보여 드리고 있어요.')
    expect(warning).not.toMatch(/manifest|snapshot|캐시|Z/)
  })

  it('adds that stale copies may be out of date', () => {
    expect(fallbackWarning('event calendar index family', { freshness: 'stale', savedAt: '2026-11-28T09:00:00Z' }, now))
      .toBe('일정의 최신 내용을 불러오지 못해 3시간 전에 저장해 둔 내용을 보여 드리고 있어요. 그 사이 바뀐 내용이 있을 수 있어요.')
  })
})
