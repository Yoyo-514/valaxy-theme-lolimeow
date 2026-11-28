<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useHomePostFeed } from '../../features/home'

const props = withDefaults(defineProps<{
  curPage?: number
}>(), {
  curPage: 1,
})

const infiniteScrollTrigger = useTemplateRef<HTMLElement>('infiniteScrollTrigger')

const {
  currentPage,
  hasMorePosts,
  isInfiniteScroll,
  pagedPosts,
  paginationAnimation,
  showHomeNotice,
  showPagination,
  totalPages,
} = useHomePostFeed(() => props.curPage, infiniteScrollTrigger)
</script>

<template>
  <div id="lm-home-content" class="flex flex-col">
    <LmNotice v-if="showHomeNotice" />

    <LmPinned />

    <LmPostList :posts="pagedPosts" :cur-page="currentPage" :animate-items="paginationAnimation" />

    <LmPagination
      v-if="showPagination"
      :current-page="currentPage"
      :total-pages="totalPages"
      base-path="/"
    />

    <!--
      每加载一页换一个新的触发点元素：观察器只在相交状态变化时回调，
      新加的一页不够高时触发点一直处于相交状态，沿用旧元素就不会再有回调。
      新元素被观察时会立即报告当前状态，仍在预加载范围内就接着加载下一页。
    -->
    <div
      v-if="isInfiniteScroll && hasMorePosts"
      :key="pagedPosts.length"
      ref="infiniteScrollTrigger"
      class="h-1 w-full"
      aria-hidden="true"
    />
  </div>
</template>
