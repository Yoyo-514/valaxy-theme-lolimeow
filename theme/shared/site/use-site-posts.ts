import type { Post } from 'valaxy'
import { toTimestamp, useSiteConfig, useSiteStore } from 'valaxy'
import { computed } from 'vue'

/**
 * 提供聚合页使用的站点文章列表。
 *
 * 不带时区的日期字符串按站点时区换算为时间戳，与框架的排序规则一致；
 * 分组和排序不随访客或构建机的本地时区变化。
 *
 * @returns 日期已换算为时间戳的响应式文章列表。
 */
export function useSitePosts() {
  const site = useSiteStore()
  const config = useSiteConfig()

  /** 缺失的日期保持缺失，交给下游按发布时间、更新时间依次回退。 */
  function resolveDate(date: Post['date']) {
    return date == null
      ? undefined
      : toTimestamp(date, config.value.timezone)
  }

  return computed<Post[]>(() => site.postList.map(post => ({
    ...post,
    date: resolveDate(post.date),
    updated: resolveDate(post.updated),
  })))
}
