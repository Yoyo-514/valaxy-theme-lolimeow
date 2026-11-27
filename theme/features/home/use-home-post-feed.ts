import type { Post } from 'valaxy'
import type { MaybeRefOrGetter, ShallowRef } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'
import { useSiteConfig, useSiteStore } from 'valaxy'
import { computed, onScopeDispose, ref, toValue, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useThemeConfig } from '../../shared/config'
import { isHomePaginationPath } from '../navigation'
import { readHomePageCount, writeHomePageCount } from './home-history'
import { resolvePageSize, resolvePaginationScope } from './pagination/pagination-scope'

/**
 * 构建首页文章流的分页、无限滚动、公告与动画响应式状态。
 *
 * @param curPage - 当前页码，可传普通值、响应式引用或 Getter，默认为第一页。
 * @param infiniteScrollTrigger - 可选的无限滚动观察元素引用；未传入时使用内部默认引用。
 * @returns 首页文章切片、分页状态、无限滚动状态及公告显示状态。
 */
export function useHomePostFeed(
  curPage: MaybeRefOrGetter<number | undefined> = 1,
  infiniteScrollTrigger?: Readonly<ShallowRef<HTMLElement | null>>,
) {
  const themeConfig = useThemeConfig()
  const siteConfig = useSiteConfig()
  const site = useSiteStore()
  const router = useRouter()
  const innerInfiniteScrollTrigger = ref<HTMLElement | null>(null)
  // 允许组件传入自有触发点；未传入时由 composable 暴露内部默认触发点。
  const resolvedInfiniteScrollTrigger = infiniteScrollTrigger ?? innerInfiniteScrollTrigger

  const allPosts = computed<Post[]>(() => site.postList ?? [])

  const paginationScope = computed(() => {
    return resolvePaginationScope({
      currentPage: toValue(curPage),
      itemCount: allPosts.value.length,
      itemsPerPage: resolvePageSize(
        themeConfig.value.pagination?.itemsPerPage,
        siteConfig.value.pageSize,
      ),
    })
  })

  const currentPage = computed(() => paginationScope.value.currentPage)
  const itemsPerPage = computed(() => paginationScope.value.itemsPerPage)
  const isPageOutOfRange = computed(() => paginationScope.value.isPageOutOfRange)
  const totalPages = computed(() => paginationScope.value.totalPages)

  const paginationType = computed(() => themeConfig.value.pagination?.type ?? 'standard')
  const isStandardPagination = computed(() => paginationType.value === 'standard')
  const isInfiniteScroll = computed(() => paginationType.value === 'infinite-scroll')

  const paginationAnimation = computed(() => {
    return isInfiniteScroll.value && Boolean(themeConfig.value.pagination?.animation)
  })

  const showHomeNotice = computed(() => {
    const notice = themeConfig.value.notice
    return notice.enable && Boolean(notice.message?.trim()) && ['home', 'global'].includes(notice.scope ?? 'home')
  })

  const infiniteScrollOptions = computed(() => {
    return themeConfig.value.pagination?.infiniteScrollOptions ?? {}
  })

  const infiniteScrollThreshold = computed(() => {
    const threshold = Number(infiniteScrollOptions.value.threshold)

    if (!Number.isFinite(threshold) || threshold < 0)
      return 200

    return Math.floor(threshold)
  })

  const infiniteScrollPreload = computed(() => {
    return infiniteScrollOptions.value.preload ?? true
  })

  const infiniteScrollRootMargin = computed(() => {
    return infiniteScrollPreload.value
      ? `0px 0px ${infiniteScrollThreshold.value}px 0px`
      : '0px'
  })

  /** 当前历史条目应展开的页数：无限滚动取条目里的记录，并以现有总页数为上限。 */
  const resolveEntryPageCount = () => {
    return isInfiniteScroll.value
      ? Math.min(readHomePageCount(), Math.max(totalPages.value, 1))
      : 1
  }

  // 返回首页时首轮渲染就展开到离开时的页数，Router 随后恢复的滚动位置才有对应的页面高度。
  const visiblePageCount = ref(resolveEntryPageCount())

  const visiblePostLimit = computed(() => {
    return visiblePageCount.value * itemsPerPage.value
  })

  // 无限滚动只增加可见页数，真实文章切片仍统一由 pagedPosts 负责。
  const hasMorePosts = computed(() => {
    if (!isInfiniteScroll.value)
      return false

    return visiblePostLimit.value < allPosts.value.length
  })

  const pagedPosts = computed<Post[]>(() => {
    if (isInfiniteScroll.value)
      return allPosts.value.slice(0, visiblePostLimit.value)

    if (isPageOutOfRange.value)
      return []

    const start = (currentPage.value - 1) * itemsPerPage.value
    const end = start + itemsPerPage.value
    return allPosts.value.slice(start, end)
  })

  const showPagination = computed(() => {
    return isStandardPagination.value && totalPages.value > 1
  })

  // 页数一变就写进当前历史条目，离开首页后再返回时据此恢复。
  watch(visiblePageCount, writeHomePageCount, { flush: 'sync' })

  // 在首页的历史条目之间切换时本组件可能不重建（如只有 hash 变化），页数改为跟随新条目。
  onScopeDispose(router.afterEach((to, _from, failure) => {
    if (!failure && isHomePaginationPath(to.path))
      visiblePageCount.value = resolveEntryPageCount()
  }))

  useIntersectionObserver(
    () => resolvedInfiniteScrollTrigger.value,
    ([entry]) => {
      if (entry?.isIntersecting && hasMorePosts.value)
        visiblePageCount.value += 1
    },
    {
      // VueUse 接受响应式 rootMargin，配置变化时会自动重建观察器。
      rootMargin: infiniteScrollRootMargin,
    },
  )

  return {
    currentPage,
    hasMorePosts,
    isInfiniteScroll,
    pagedPosts,
    paginationAnimation,
    showHomeNotice,
    showPagination,
    totalPages,
  }
}
