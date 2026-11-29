import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NotFoundPage } from './NotFoundPage'

describe('NotFoundPage', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      addEventListener: vi.fn(),
      matches: false,
      removeEventListener: vi.fn(),
    })))
  })

  it('offers a catalog recovery path', () => {
    render(<NotFoundPage />)

    expect(screen.getByRole('heading', { name: '찾는 페이지가 없어요' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveAttribute('id', 'astryx-app-shell-main')
    expect(screen.getByTestId('skip-to-content')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '곡 목록으로 돌아가기' })).toHaveAttribute('href', '/')
  })
})
