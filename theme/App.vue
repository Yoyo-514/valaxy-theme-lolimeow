<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAppBackgroundLayers } from './features/background'
import { useHomePaginationScrollBehavior } from './features/home'
import { useLayoutShell } from './features/navigation'

// Valaxy 只挂载一次本组件，且位于路由视图之外：这里的背景、阅读表层、导航、搜索与回顶按钮
// 不随布局切换重建。背景运行时因此在整个会话内只有一份，切页不会打断随机轮换。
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
  toggleDrawer,
} = useLayoutShell()
// 清晰层与首页的模糊副本共用这一份图层数据，两者显示同一张图并同步淡入。
const backgroundLayers = useAppBackgroundLayers()

useHomePaginationScrollBehavior(router)
</script>

<template>
  <!-- 非首页的阅读表层盖满整页，壁纸没有需要保持清晰的区域，直接模糊背景层。 -->
  <LmBackgroundLayer :layers="backgroundLayers" :blurred="!isHomeLayout" />

  <div class="lm-page-surface-layer" :style="pageSurfaceStyle" aria-hidden="true">
    <!-- 首页 Hero 区要露出清晰壁纸，阅读表层内另放一份模糊副本。 -->
    <LmBackgroundLayer
      v-if="isHomeLayout && (backgroundLayers.baseImageStyle || backgroundLayers.incomingImageStyle)"
      :layers="backgroundLayers"
      blurred
    />
  </div>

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

  <LmHelper />
</template>

<style lang="scss" scoped>
.lm-mobile-drawer-backdrop {
  @apply fixed inset-0 z-[var(--lm-z-drawer-backdrop)] border-0 bg-transparent p-0 md:hidden;
}

.lm-page-surface-layer {
  // 外层只定义阅读区域边界，相对 #app 定位；首页从 Hero 底部开始，其余页面覆盖整页。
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
