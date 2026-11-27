import type { RouteLocationNormalized, Router, RouterScrollBehavior } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { START_LOCATION } from 'vue-router'
import { installHomeHistory, readHomePageCount, writeHomePageCount } from '../../theme/features/home/home-history'

function stubHistory(state: Record<string, unknown> | null = null) {
  const history = {
    state,
    replaceState(next: Record<string, unknown>) {
      history.state = next
    },
  }
  vi.stubGlobal('window', { history })
  return history
}

function install() {
  const previous = vi.fn<RouterScrollBehavior>(() => ({ top: 0, left: 12 }))
  const router = {
    options: { scrollBehavior: previous },
  } as unknown as Router
  installHomeHistory(router)
  return { previous, scrollBehavior: router.options.scrollBehavior! }
}

function route(path: string, hash = '') {
  return { path, hash } as RouteLocationNormalized
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('home scroll behavior', () => {
  it('returns the saved position on back and forward navigation', () => {
    const { previous, scrollBehavior } = install()
    const saved = { left: 0, top: 860 }
    expect(scrollBehavior(route('/'), route('/posts/a'), saved)).toBe(saved)
    expect(scrollBehavior(route('/posts/a'), route('/'), saved)).toBe(saved)
    expect(scrollBehavior(route('/page/2'), route('/'), saved)).toBe(saved)
    expect(previous).not.toHaveBeenCalled()
  })

  it('scrolls to the top when moving between home pagination pages', () => {
    const { previous, scrollBehavior } = install()
    expect(scrollBehavior(route('/page/2'), route('/'), null)).toEqual({ top: 0 })
    expect(scrollBehavior(route('/'), route('/page/3/'), null)).toEqual({ top: 0 })
    expect(scrollBehavior(route('/page/2', '#posts'), route('/'), null)).toEqual({ el: '#posts', top: 0 })
    expect(previous).not.toHaveBeenCalled()
  })

  it('leaves every other navigation to the previous scroll behavior', () => {
    const { previous, scrollBehavior } = install()
    const to = route('/posts/a')
    const from = route('/')
    expect(scrollBehavior(to, from, null)).toEqual({ top: 0, left: 12 })
    expect(scrollBehavior(route('/'), to, null)).toEqual({ top: 0, left: 12 })
    expect(previous).toHaveBeenNthCalledWith(1, to, from, null)
    expect(previous).toHaveBeenCalledTimes(2)
  })

  it('leaves the first navigation of a full page load to the previous scroll behavior', () => {
    const { previous, scrollBehavior } = install()
    const saved = { left: 0, top: 860 }
    expect(scrollBehavior(route('/'), START_LOCATION, saved)).toEqual({ top: 0, left: 12 })
    expect(scrollBehavior(route('/page/2'), START_LOCATION, null)).toEqual({ top: 0, left: 12 })
    expect(previous).toHaveBeenCalledTimes(2)
  })
})

describe('home page count', () => {
  it('is one page during SSG and for entries without a record', () => {
    expect(readHomePageCount()).toBe(1)
    stubHistory()
    expect(readHomePageCount()).toBe(1)
    stubHistory({ position: 2 })
    expect(readHomePageCount()).toBe(1)
  })

  it('is recorded on the active entry next to the router fields', () => {
    const history = stubHistory({
      position: 2,
      scroll: { left: 0, top: 640 },
    })
    writeHomePageCount(3)
    expect(readHomePageCount()).toBe(3)
    expect(history.state).toMatchObject({
      position: 2,
      scroll: { left: 0, top: 640 },
    })
  })

  it('belongs to the entry it was recorded on', () => {
    const history = stubHistory({ position: 2 })
    writeHomePageCount(3)
    const homeEntry = history.state
    history.state = { position: 3 }
    expect(readHomePageCount()).toBe(1)
    history.state = homeEntry
    expect(readHomePageCount()).toBe(3)
  })

  it('starts from the first page again after a full page load', () => {
    const history = stubHistory({ position: 2 })
    writeHomePageCount(3)
    install()
    expect(readHomePageCount()).toBe(1)
    expect(history.state).toMatchObject({ position: 2 })
  })
})
