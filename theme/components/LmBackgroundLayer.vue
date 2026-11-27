<script lang="ts" setup>
import type { BackgroundLayers } from '../features/background'

defineProps<{
  /** 由 `useAppBackgroundLayers()` 提供的图层数据。 */
  layers: BackgroundLayers
  /** 是否模糊图片层；用于阅读表层后方的壁纸。 */
  blurred?: boolean
}>()
</script>

<template>
  <div class="pointer-events-none inset-0 fixed z-[var(--lm-z-base)] overflow-hidden" aria-hidden="true">
    <div class="lm-bg-layer" :style="layers.placeholderStyle" />
    <div
      v-if="layers.baseImageStyle"
      class="lm-bg-layer lm-bg-image"
      :class="{ 'lm-bg-image--blurred': blurred }"
      :style="layers.baseImageStyle"
    />
    <div
      v-if="layers.incomingImageStyle"
      class="lm-bg-layer lm-bg-image lm-bg-fade-layer"
      :class="[layers.incomingImageVisible ? 'opacity-100' : 'opacity-0', { 'lm-bg-image--blurred': blurred }]"
      :style="layers.incomingImageStyle"
    />
    <div
      class="lm-bg-layer"
      :style="layers.overlayStyle"
    />
  </div>
</template>

<style scoped>
.lm-bg-layer {
  @apply inset-0 absolute;
}

/*
 * 图片层向外扩出两倍模糊半径，多出的部分由容器裁掉：
 * filter 在边缘才有真实像素可采样，不会向透明衰减。
 * 清晰层与模糊层使用同一几何，首页 Hero 与阅读表层交界处的图像才能对齐。
 */
.lm-bg-image {
  inset: -12px;
}

/*
 * 阅读表层后方的壁纸是静止的，由图片层自己的 filter 模糊，
 * 替代表层用 backdrop-filter 在每一帧重新模糊。
 */
.lm-bg-image--blurred {
  filter: blur(6px) saturate(1.04);
}

.lm-bg-fade-layer {
  @apply transition-opacity duration-500 ease-out;
  will-change: opacity;
}

@media (prefers-reduced-motion: reduce) {
  .lm-bg-fade-layer {
    transition: none;
  }
}
</style>
