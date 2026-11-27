# 分页

分页配置由 `themeConfig.pagination` 控制，只负责文章列表加载方式。文章卡片展示请阅读 [文章列表](/config/post-list)。

## 标准分页

```ts
export default defineValaxyConfig({
  theme: 'lolimeow',
  themeConfig: {
    pagination: {
      type: 'standard',
      animation: true,
      itemsPerPage: 10,
    },
  },
})
```

## 无限滚动

```ts
export default defineValaxyConfig({
  theme: 'lolimeow',
  themeConfig: {
    pagination: {
      type: 'infinite-scroll',
      animation: true,
      itemsPerPage: 10,
      infiniteScrollOptions: {
        preload: true,
        threshold: 200,
      },
    },
  },
})
```

## 字段说明

| 字段                              | 说明                                          | 默认值       |
| --------------------------------- | --------------------------------------------- | ------------ |
| `type`                            | 分页类型，可选 `standard` / `infinite-scroll` | `'standard'` |
| `animation`                       | 是否启用加载动画                              | `true`       |
| `itemsPerPage`                    | 每页文章数量                                  | `10`         |
| `infiniteScrollOptions.preload`   | 是否预加载下一页                              | `true`       |
| `infiniteScrollOptions.threshold` | 距离底部多少 px 时触发加载                    | `200`        |

## 使用建议

- 文章数量较少时，标准分页更稳定
- 内容流较强的站点可以使用无限滚动
- 无限滚动更依赖客户端交互，部署前建议完整测试首页翻页行为

## 行为说明

### 滚动行为接管

主题在应用启动时接管 `router.options.scrollBehavior`：

- 浏览器前进、后退时回到离开时的滚动位置；
- 首页分页之间切换时回到顶部；
- 整页加载和其余导航沿用 Valaxy 原有的滚动行为；
- 站点配置或插件在主题之后再覆盖 `scrollBehavior`，会整体替换以上逻辑，首页的位置恢复随之失效。

### 历史恢复状态

无限滚动已展开的页数记录在浏览器历史条目里（`history.state` 的主题私有字段 `lmHomePageCount`，其他字段原样保留）。返回首页时先按这个页数展开，再恢复滚动位置。整页刷新后首页从第一页开始；第三方库重写 `history.state` 丢掉该字段时，返回首页同样从第一页开始。
