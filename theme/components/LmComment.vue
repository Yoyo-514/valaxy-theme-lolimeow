<script setup lang="ts">
import { useIntersectionObserver, useMounted } from '@vueuse/core'
import { useAddonConfig, useFrontmatter, useSiteConfig } from 'valaxy'
import { computed, defineAsyncComponent, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

const WalineComment = defineAsyncComponent(() => import('./plugins/LmWaline.vue'))

const { t } = useI18n()
const siteConfig = useSiteConfig()
const frontmatter = useFrontmatter()
const waline = useAddonConfig('valaxy-addon-waline')
const route = useRoute()
const mounted = useMounted()
const section = useTemplateRef<HTMLElement>('section')
const activated = ref(false)
const lazy = computed(() => frontmatter.value.lazyComment ?? siteConfig.value.comment.lazy)
const observationTarget = computed(() => lazy.value && !activated.value
  ? section.value
  : null)
const active = computed(() => mounted.value && (!lazy.value || activated.value))

watch(() => route.path, () => {
  activated.value = false
})
useIntersectionObserver(observationTarget, ([entry]) => {
  if (entry?.isIntersecting)
    activated.value = true
}, { rootMargin: '400px 0px' })

const enabled = computed(() => {
  return siteConfig.value.comment?.enable !== false
    && frontmatter.value.comment !== false
    && !!waline.value
})
</script>

<template>
  <section
    v-if="enabled"
    :key="route.path"
    ref="section"
    class="lm-comment comment"
    :aria-label="t('comment.label')"
  >
    <div class="lm-comment__content">
      <div class="lm-comment__body">
        <WalineComment :active="active" />
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.lm-comment {
  @apply w-full px-4 pt-6 sm:px-6 xl:px-0;
}

.lm-comment__content {
  @apply w-full border-t pt-4;
  border-color: var(--lm-c-primary-border);
}

.lm-comment__body {
  @apply min-h-80 w-full;
}
</style>
