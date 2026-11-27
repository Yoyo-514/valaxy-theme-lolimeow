// 主题的公开浏览器入口：主题配置，以及各内置页面背后的数据，供站点自己实现页面或覆盖组件时使用。
// 其余 features/、shared/ 路径都是内部实现，随版本调整，不在此导出。
/* eslint-disable perfectionist/sort-exports */

export { useThemeConfig } from '../shared/config'

export type { AboutSocialLink } from '../features/about'
export { useAboutProfile } from '../features/about'

export type { ArchiveEntry, ArchiveGroup } from '../features/archive'
export { useArchiveGroups } from '../features/archive'

export type { CategoryEntry, CategoryNode } from '../features/category'
export { useCategoryGroups } from '../features/category'

export { usePinnedEntries } from '../features/home'

export type { ResolvedLinkGroup, ResolvedLinkItem } from '../features/link'
export { useLinkGroups } from '../features/link'

export type { ProjectAction, ResolvedProjectGroup, ResolvedProjectItem } from '../features/project'
export { useProjectGroups } from '../features/project'

export type { TagEntry, TagGroup } from '../features/tag'
export { useTagGroups } from '../features/tag'
