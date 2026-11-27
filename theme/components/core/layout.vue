<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAppBackgroundLayers } from '../../features/background'
import { useHomePaginationScrollBehavior } from '../../features/home'
import { useLayoutShell } from '../../features/navigation'

defineProps<{
  hideFooter?: boolean
}>()

const router = useRouter()
const { t } = useI18n()
const {
  closeDrawer,
  closeSearch,
  headerVisible,
  isDrawerOpen,
  isHomeLayout,
  isSearchOpen,
  navItems,
  openSearch,
  pageSurfaceStyle,
  showGlobalNotice,
  toggleDrawer,
} = useLayoutShell()
const backgroundLayers = useAppBackgroundLayers()

useHomePaginationScrollBehavior(router)
</script>

<template>
  <div class="min-h-screen antialiased relative isolate">
    <!-- 非首页的阅读表层盖满整页，壁纸没有需要保持清晰的区域，直接模糊背景层。 -->
    <LmBackgroundLayer :layers="backgroundLayers" :blurred="!isHomeLayout" />

    <button
      v-if="isDrawerOpen"
      type="button"
      class="lm-mobile-drawer-backdrop"
      :aria-label="t('button.closeMobileNav')"
      @click="closeDrawer"
    />

    <div
      class="transition-transform duration-250 ease-in-out inset-x-0 top-0 fixed z-[var(--lm-z-navbar)]"
      :class="headerVisible ? 'translate-y-0' : '-translate-y-full'"
    >
      <div class="w-full">
        <LmNav
          :drawer-open="isDrawerOpen"
          :items="navItems"
          @toggle-mobile-drawer="toggleDrawer"
          @open-search="openSearch"
        />
        <LmMobileDrawer
          :open="isDrawerOpen"
          :items="navItems"
          @close="closeDrawer"
        />
      </div>
    </div>

    <LmSearchModal
      :open="isSearchOpen"
      @close="closeSearch"
    />

    <div class="lm-page-surface-layer" :style="pageSurfaceStyle" aria-hidden="true">
      <!-- 首页 Hero 区要露出清晰壁纸，阅读表层内另放一份模糊副本。 -->
      <LmBackgroundLayer
        v-if="isHomeLayout && (backgroundLayers.baseImageStyle || backgroundLayers.incomingImageStyle)"
        :layers="backgroundLayers"
        blurred
      />
    </div>

    <div v-if="showGlobalNotice" class="lm-global-notice">
      <LmNotice />
    </div>

    <main class="w-full relative z-[var(--lm-z-content)]">
      <slot />
    </main>

    <!-- 浮层与正文、页脚同级，避免被正文的层叠上下文限制。 -->
    <slot name="overlay" />

    <LmHelper />

    <LmFooter v-if="!hideFooter" />
  </div>
</template>

<style lang="scss" scoped>
.lm-mobile-drawer-backdrop {
  @apply fixed inset-0 z-[var(--lm-z-drawer-backdrop)] border-0 bg-transparent p-0 md:hidden;
}

.lm-global-notice {
  @apply relative z-[var(--lm-z-content)] mx-auto w-full max-w-6xl pt-12 px-4 sm:px-6 xl:px-0;
}

.lm-page-surface-layer {
  // 外层只定义阅读区域边界；首页从 Hero 底部开始，其余页面覆盖整个壳层。
  // top 由内联样式提供（首页为 Hero 高度，其余页面为 0），SSR 阶段即已确定。
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: var(--lm-z-page-surface);
  pointer-events: none;
  // clip-path 会连固定定位的后代一起裁剪：首页的模糊壁纸副本铺满视口，只在阅读区域内可见。
  clip-path: inset(0);

  // 着色层盖在模糊壁纸之上。壁纸由背景图层自己模糊，这里不使用 backdrop-filter。
  // 着色层只占一个视口，避免长文章产生与文档等高的合成层；
  // sticky 直接跟随文档滚动，无需 JS 测量；短页面限制在外层高度内。
  &::after {
    content: '';
    display: block;
    position: sticky;
    top: 0;
    height: 100vh;
    height: 100dvh;
    max-height: 100%;
    background: color-mix(in srgb, var(--lm-c-bg-glass) 62%, transparent);
  }
}
</style>
