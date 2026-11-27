import type { BackgroundScope, ResolvedBackground } from './types'
import { useWindowSize } from '@vueuse/core'
import { useAppStore } from 'valaxy'
import { computed, onMounted, ref } from 'vue'
import { useThemeConfig } from '../../shared/config'
import { resolveBackground } from './resolve-background'

/**
 * 创建随主题配置、色彩模式与窗口宽度更新的背景解析结果。
 *
 * 该组合式函数只读取响应式环境并委托纯解析器，不承担图片预加载、过渡、
 * 缓存或轮换职责。
 *
 * @param scope - 背景生效范围，默认为全局应用背景。
 * @returns 当前环境对应的只读响应式背景解析结果。
 */
export function useResolvedBackground(scope: BackgroundScope = 'app') {
  const themeConfig = useThemeConfig()
  const appStore = useAppStore()
  const { width } = useWindowSize()
  const isMounted = ref(false)

  onMounted(() => {
    isMounted.value = true
  })

  return computed<ResolvedBackground>(() => resolveBackground({
    scope,
    background: themeConfig.value.background,
    heroCover: themeConfig.value.hero?.cover,
    isDark: appStore.isDark,
    // 水合前固定为桌面判定，与 SSR 产物保持一致；挂载后再响应真实视口宽度。
    // 移动端访问者会在水合完成后切换变体，避免水合瞬间的判定漂移。
    isMobile: isMounted.value && width.value < 768,
  }))
}
