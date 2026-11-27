import { useSiteConfig } from 'valaxy'
import { computed } from 'vue'
import { useSitePosts } from '../../shared/site'
import { buildArchiveGroups } from './archive'

/**
 * 提供归档页所需的文章分组状态。
 *
 * @returns 响应式归档分组与公开文章总数。
 */
export function useArchiveGroups() {
  const posts = useSitePosts()
  const config = useSiteConfig()

  const groups = computed(() => buildArchiveGroups(posts.value, config.value.timezone))
  const totalPosts = computed(() => groups.value.reduce((total, group) => total + group.count, 0))

  return {
    groups,
    totalPosts,
  }
}
