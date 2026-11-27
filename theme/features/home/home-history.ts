import type { Router } from 'vue-router'
import { START_LOCATION } from 'vue-router'
import { getWindow } from '../../shared/browser'
import { isHomePaginationPath, lockNavbarScrollReaction } from '../navigation'

/** `history.state` 中记录首页无限滚动已展开页数的主题私有字段。 */
const HOME_PAGE_COUNT_KEY = 'lmHomePageCount'

/**
 * 读取当前历史条目记录的首页已展开页数。
 *
 * @returns 条目里记录的页数；没有记录或处于 SSG 阶段时为 1。
 */
export function readHomePageCount(): number {
  return Number(getWindow()?.history.state?.[HOME_PAGE_COUNT_KEY]) || 1
}

/**
 * 把首页已展开页数写进当前历史条目，Router 等写入的其他字段原样保留。
 *
 * @param count - 当前已展开的页数。
 */
export function writeHomePageCount(count: number) {
  const { history } = window
  history.replaceState({ ...history.state, [HOME_PAGE_COUNT_KEY]: count }, '')
}

/**
 * 接管 Router 的滚动行为：前进后退时回到离开时的位置，首页分页之间切换时回到顶部。
 *
 * @remarks
 * 整页加载和其余导航交回 Valaxy 原有的滚动行为。站点或 addon 在此之后再覆盖
 * `router.options.scrollBehavior` 会整体替换这里的逻辑。每个应用只安装一次。
 *
 * @param router - 当前应用的 Vue Router 实例。
 */
export function installHomeHistory(router: Router) {
  // 整页加载时首屏按 SSG 的第一页水合，上个文档留在当前条目里的页数已不对应页面内容。
  if (readHomePageCount() > 1)
    writeHomePageCount(1)

  const valaxyScrollBehavior = router.options.scrollBehavior!

  router.options.scrollBehavior = (to, from, savedPosition) => {
    // 整页加载的首次导航不属于站内跳转，位置由 Valaxy 决定。
    if (from === START_LOCATION)
      return valaxyScrollBehavior(to, from, savedPosition)

    // Router 在页面渲染完成后才调用本函数，首页此时已按历史条目记录的页数展开，位置可以直接交还。
    if (savedPosition)
      return savedPosition

    if (isHomePaginationPath(to.path) && isHomePaginationPath(from.path)) {
      // 翻页回顶是程序触发的滚动，期间导航栏不按用户滚动方向显隐。
      lockNavbarScrollReaction({ deferFrames: 2 })
      return to.hash
        ? { el: to.hash, top: 0 }
        : { top: 0 }
    }

    return valaxyScrollBehavior(to, from, savedPosition)
  }
}
