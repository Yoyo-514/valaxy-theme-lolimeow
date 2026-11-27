import { useMediaQuery } from '@vueuse/core'
import { getWindow } from './runtime'

/** 系统“减少动态效果”偏好使用的唯一媒体查询。 */
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/**
 * 读取调用瞬间的系统“减少动态效果”偏好，供事件处理与非组件代码使用。
 *
 * @returns 用户请求减少动态效果时返回 `true`；非浏览器环境返回 `false`。
 */
export function prefersReducedMotion(): boolean {
  return getWindow()?.matchMedia(REDUCED_MOTION_QUERY).matches ?? false
}

/**
 * 在组件 setup 内响应式跟踪系统“减少动态效果”偏好。
 *
 * @returns 只读布尔引用；挂载前固定为 `false`，与 SSR 产物一致，挂载后同步真实偏好并跟随变化。
 */
export function useReducedMotion() {
  return useMediaQuery(REDUCED_MOTION_QUERY)
}
