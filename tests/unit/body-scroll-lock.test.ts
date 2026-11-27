import { expect, it } from 'vitest'
import { lockBodyScroll } from '../../theme/shared/browser/body-scroll-lock'

it('makes server-side scroll locks safe and idempotent', () => {
  const release = lockBodyScroll()
  expect(() => {
    release({ restoreScroll: false })
    release()
  }).not.toThrow()
})
