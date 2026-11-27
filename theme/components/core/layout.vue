<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useThemeConfig } from '../../shared/config'

defineProps<{
  hideFooter?: boolean
}>()

const themeConfig = useThemeConfig()
const route = useRoute()

// 首页的公告由文章流渲染在 Hero 之后；这里只负责其余页面顶部的全局公告。
const showGlobalNotice = computed(() => {
  const notice = themeConfig.value.notice
  return route.meta.layout !== 'home' && notice.enable && notice.scope === 'global' && Boolean(notice.message?.trim())
})
</script>

<template>
  <!-- 背景、阅读表层、导航、搜索与回顶按钮由主题的 App.vue 常驻渲染，这里只放随页面变化的文档流内容。 -->
  <div class="min-h-screen">
    <div v-if="showGlobalNotice" class="lm-global-notice">
      <LmNotice />
    </div>

    <main class="w-full relative z-[var(--lm-z-content)]">
      <slot />
    </main>

    <!-- 浮层与正文、页脚同级，避免被正文的层叠上下文限制。 -->
    <slot name="overlay" />

    <LmFooter v-if="!hideFooter" />
  </div>
</template>

<style lang="scss" scoped>
.lm-global-notice {
  @apply relative z-[var(--lm-z-content)] mx-auto w-full max-w-6xl pt-12 px-4 sm:px-6 xl:px-0;
}
</style>
