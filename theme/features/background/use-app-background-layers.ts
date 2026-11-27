import type { CSSProperties } from 'vue'
import { computed } from 'vue'
import { createBackgroundImageStyle } from './background-image'
import { useBackgroundPreload } from './runtime/use-background-preload'
import { useBackgroundRuntime } from './runtime/use-background-runtime'
import { useResolvedBackground } from './use-resolved-background'

/** 全局背景一组图层的渲染数据；清晰层与阅读表层内的模糊副本共用同一份。 */
export interface BackgroundLayers {
  /** 纯色或渐变占位层样式。 */
  placeholderStyle: CSSProperties
  /** 当前图片层样式；没有图片时为 `undefined`。 */
  baseImageStyle: CSSProperties | undefined
  /** 正在淡入的图片层样式；没有进场图片时为 `undefined`。 */
  incomingImageStyle: CSSProperties | undefined
  /** 进场图片层是否已切到可见状态。 */
  incomingImageVisible: boolean
  /** 图片上方遮罩层样式。 */
  overlayStyle: CSSProperties
}

/**
 * 创建全局背景的图层渲染数据，并持有它唯一的一份运行时状态。
 *
 * 同一页面内可能渲染两份背景视图（清晰层与模糊副本）。两者必须显示同一张图片并同步
 * 淡入，所以预加载、轮换与过渡只在这里运行一次，视图组件只接收结果。
 *
 * @returns 可直接交给 `LmBackgroundLayer` 的只读响应式图层数据。
 */
export function useAppBackgroundLayers() {
  // 全局背景只消费 app scope 的结果，不读取 hero.cover。
  // 这样首页 Hero 是否存在独立封面，不会反向影响整页壳层背景。
  const background = useResolvedBackground('app')
  const runtime = useBackgroundRuntime('app', background)

  // 全局背景在每个页面都会加载，预加载让下载早于脚本水合开始。
  useBackgroundPreload('app')

  /** 图片地址为空时不产生图层。 */
  function createImageStyle(imageUrl: string) {
    if (!imageUrl)
      return undefined

    // 背景容器已是 fixed 定位，图层不使用 background-attachment: fixed：
    // 视觉相同，但后者会让浏览器在每次滚动时重绘整层。
    return createBackgroundImageStyle(imageUrl, {
      position: background.value.position,
      size: background.value.size,
    })
  }

  return computed<BackgroundLayers>(() => ({
    placeholderStyle: runtime.placeholderStyle.value,
    baseImageStyle: createImageStyle(runtime.currentImageUrl.value),
    incomingImageStyle: createImageStyle(runtime.incomingImageUrl.value),
    incomingImageVisible: runtime.incomingImageVisible.value,
    overlayStyle: {
      opacity: String(background.value.overlayOpacity),
      background: 'linear-gradient(180deg, var(--lm-c-overlay-base), var(--lm-c-overlay-tint))',
    },
  }))
}
