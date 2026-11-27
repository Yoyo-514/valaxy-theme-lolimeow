# Lolimeow：Valaxy theme skill 本地补充

本文件补充 `.agents/skills/valaxy-theme/` 的通用约定。当前安装版本为 Valaxy `1.6.0`、`valaxy-addon-waline` `0.2.2` 和主题直接依赖的 `@waline/client` `3.16.2`，主题 peer 为 `valaxy ^1.6.0`。升级后按实际安装包的实现、依赖声明与导出核对相关约束。

## 源码分发与入口

- `theme/` 是源码发布包，`demo/` 是 workspace 消费者。新模块必须落在 `theme/package.json` 的 `files` 包含范围内；`features/`、`shared/` 也属于运行时源码。
- 本仓库的 Markdown 入口是 `theme/components/core/ValaxyMain.vue`，不是通用 skill 示例中的顶层路径。
- 保留 `ValaxyMd` 的渲染链路。大纲继续在独立子组件中使用 `useOutline()`，不要在 Markdown 父组件里重复订阅内容更新。
- `styles/index.ts` 是样式入口，避免从多个 setup 文件重复引入同一份样式。
- 公开契约是 `package.json` 的 `exports`：根入口（Node 配置与类型）、`./client`、`./components/*`、`./layouts/*`、`./styles/*`。`client/index.ts` 只导出 `useThemeConfig` 和内置页面的数据组合式函数；`features/`、`shared/` 不对外，改动它们不算破坏性变更。Valaxy 通过 `valaxy-theme-<name>/package.json` 定位主题根目录，`./package.json` 这条导出不能删。
- Valaxy 在 Vite 里把 `valaxy-theme-lolimeow/` 整体别名到主题根目录，所以站点运行时仍能导入任意内部路径；`exports` 只约束 Node 解析和类型检查。
- `theme/App.vue` 是常驻壳层：Valaxy 只挂载它一次，位于路由视图之外，与各布局是兄弟节点。背景、阅读表层、导航、抽屉、搜索弹层、回顶按钮放在这里；每个布局文件各自包一层 `<Layout>`，跨布局切页会整体重建，所以需要跨页保持的状态不能放进 `components/core/layout.vue`。
- `App.vue` 与布局之间不能用 `provide` / `inject` 传值。两者靠 `styles/main.scss` 里的 `#app { relative isolate }` 共用一个层叠上下文，`--lm-z-*` 在其中直接比较；阅读表层相对 `#app` 绝对定位。
- 首页历史恢复由 `setup/main.ts` 安装（每个应用一次，早于首次导航），实现在 `features/home/home-history.ts`。已展开页数存在 `history.state.lmHomePageCount`，首页首轮渲染就按它展开，`scrollBehavior` 直接交还 Router 保存的位置：Router 在 `nextTick` 之后的同一任务内完成滚动，中间没有渲染帧，不需要等待动画帧或暂停无限滚动的观察器。整页加载时把当前条目的页数重置为 1，与 SSG 首屏一致。
- Valaxy 对 `layout: empty` 的页面不渲染主题 `App.vue`；站点自定义的其它布局即使不使用 `<Layout>` 也会带上背景和导航。

## 组件封面

- 框架扫描 `components/covers/*.vue` 及其子目录，通过 `coverComponent` 和 `coverProps` 选择组件并传递参数。组件名称来自文件名，同一组件目录下不能重名。
- 主题通过 `ValaxyCover` 传递 `component`、`componentProps`、`src` 和 `context`，不自行维护另一份组件注册表。
- `LmPostCard` 的组件封面为 `context="card"`，使用 `inert` 和 `aria-hidden` 作为视觉预览。导航链接与封面是独立区域，不能把可能包含按钮的组件嵌入 `RouterLink`。
- 文章页使用 `context="page"`，标题和元信息置于组件封面之后，避免遮罩挡住交互。
- 普通图片仍由 `LmImage` 与 `usePostCardMediaState` 管理懒加载、超时和候选重试。组件封面走框架的静态图片回退，不要让图片超时逻辑误判组件状态。
- 浏览器 API 必须在挂载后使用；同时检查组件在 SSG 和水合时是否输出一致内容。
- `components/covers` 及其父目录必须在 dev 启动前就存在。实测：若 dev 启动后才创建该目录，封面虚拟模块仍保持启动时的空映射（组件名报 unknown），需要重启 dev。新增封面组件后请优先重启一次再排查代码。
- `ValaxyCover` 的语义（Valaxy 1.6）：组件存在且未失败时只渲染组件，`src` 作为 prop 传给组件；组件未注册或渲染失败时才渲染 `src` 图片。两者不再叠层，需要底图的组件自己使用收到的 `src`。
- 主题传入的 `src` 必须是**文章自己设置的** `cover`。列表卡片曾误用 `currentCover`（含主题自动补的随机/回退封面），结果组件拿到的是随机图片；文章页与列表卡片现在都只使用作者封面。

## 脚注预览

- Valaxy 1.6 只保留 Reka 弹层，`floating-vue` 与 `footnote.preview` 选项已移除。
- 标签以 `author-` 开头的脚注是作者旁注：引用与弹层带 `data-footnote-kind="author"`，弹层顶部多一个 `.va-footnote-label`。
- 弹层传送到 `#valaxy-teleports`，不在文章的 DOM 子树内。样式入口是 `theme/styles/markdown/_footnotes.scss`，浮层覆盖使用独立的 `.va-footnote-popover.markdown-body` 等选择器。
- 复用主题的阅读背景、文字、阴影与焦点令牌；保留框架的可用宽高限制、碰撞检测、悬停预览、键盘和触屏交互，不重新实现弹层状态。

## 文章统计

- `wordCount` 与 `readingTime` 由 Valaxy 的统计钩子写入 frontmatter，钩子只在 `siteConfig.statistics.enable` 为真时执行，默认是 `false`（`1.0.0-rc.16` 与 `1.1.0` 一致）。
- 主题的「本文字数」「阅读时长」直接读取这两个字段，因此站点未开启 `statistics` 时头部不会展示它们。这是站点级选项，主题无法代为开启。
- 排查这类“以前有、现在没有”的问题时，先核对站点配置与构建产物中的 frontmatter，不要先改主题渲染逻辑。

## Waline 客户端与配置兼容

- `valaxy-addon-waline@0.2.2` 依赖 `@waline/client ^3.16.2`，发布包带根导出与 `index.d.ts`，demo 直接 `import { addonWaline } from 'valaxy-addon-waline'`。
- `LmWaline.vue` 从插件配置读取选项，进入文章时调用主题直接依赖的计数模块；靠近评论区才异步加载 `LmWalineClient.vue`。
- `LmWalineClient.vue` 直接使用主题的 `@waline/client/component` 和配套样式，不调用插件内的 `WalineClient`。计数由外层负责，不在客户端包装层重复执行。
- `theme/features/comment/waline-options.ts` 保留插件的 `cdn`、`types`、`emoji` 语义：内置表情组与自定义目录合并，显式空 `types` 可关闭内置组。
- 评论外层按路由重新挂载，切页后重新计算计数路径与激活状态。**页面浏览计数只有 `LmWaline.vue` 一个所有者**，`LmWalineClient.vue` 不得再计数，否则会出现重复上报。
- 验证计数时，dev 一旦加载启用评论的文章就会向真实服务 POST 一次 `/api/article`；这是对外部服务的写入，需先获得授权，并只做最小次数的观察。
- demo 当前配置了线上评论服务。既有 `tests/browser/comment.spec.ts` 会触发浏览量 POST；未经授权不要运行它或浏览启用评论的文章。评论回归使用明确授权的测试服务，不伪造接口、不通过替换函数掩盖失败。
- Waline 组件的 props 类型比 `WalineInitOptions` 窄：`highlighter`、`imageUploader`、`texRenderer` 不收 `boolean` 形式（运行时支持），只能在绑定处按组件类型收口；`cdn`、`types` 要在绑定前剥掉，否则会变成 DOM 属性。

## Mermaid 插件适配

- `valaxy-addon-mermaid@0.1.1` 的根元素是 `figure.diagram-card`，旧内核的 `.mermaid` 已不存在。图表配色交给 `appearance` / `config`，主题只把 `--lm-*` 接到外壳变量 `--va-mermaid-*`；变量写在 `.markdown-body figure.diagram-card` 下才压得过插件的 scoped 样式。
- 外壳 accent 用 `--lm-c-primary-text`。插件按钮底色是 accent 混合 8%，直接拿 `-primary-base` 当强调色，浅色模式下对比只有 1.76:1（卡片底）/ 1.68:1（按钮底），过不了 WCAG。
- 图表调色做过又撤了：套主题色板反而更难认，固定 `theme` 还会让 `appearance` 失效。若重做：`color-mix()` 值在浏览器里是 `color(srgb … / a)`，Mermaid 解析不了，要先探针读 `color` 归一成 `rgb()`；setup 里访问 `document` 前加 SSR 守卫；不要从插件导入 helper 或类型，插件可选，会让未启用的站点构建失败。

## 滚动性能

- 全局背景层 `LmBackgroundLayer` 靠容器的 `position: fixed` 固定，图层不使用 `background-attachment: fixed`：后者让浏览器每次滚动都重绘整层（1x 屏实测同一段滚动的光栅任务 1233 → 272）。`fixed` 只是 Hero 封面的配置项。
- 整页阅读表层（`App.vue` 的 `.lm-page-surface-layer`）后面只有静止的壁纸，不使用 `backdrop-filter`：非首页直接给 `LmBackgroundLayer` 的图片层加 `filter`；首页 Hero 区要露出清晰壁纸，表层内另放一份 `blurred` 副本，由表层的 `clip-path: inset(0)` 裁到阅读区域。两份视图共用 `useAppBackgroundLayers()` 的同一份状态，该组合式函数只在 `App.vue` 调用一次，否则随机图会出现两张不同的图。
- 阅读表层已经带着模糊过的壁纸。叠在它上面的容器用 `lm-surface-panel` 的默认值（不输出 `backdrop-filter`）；只有直接压在未模糊内容上的容器（导航、Hero 部件、移动端抽屉、弹层）才传 `$blur`。
- 模糊成本主要按可见元素个数算，每个 `backdrop-filter` 元素都是一次离屏合成：Hero 的 11 个社交图标各占视口 0.4%，合计比整屏表层还贵，所以图标只用半透明底。成组的小部件不要逐个加模糊。

## 依赖与工程检查

- Valaxy `1.6.0` 声明 `unocss: ^66.11.0` 和 `magic-string: ^1.4.3`，当前安装的 UnoCSS 与 workspace catalog 均为 `66.13.0`，使用常规依赖解析。
- `d3-cloud` 为 `2.x`，自带类型声明，不安装 `@types/d3-cloud`。默认导出是同步的 `CloudLayout` 类，词云排布在 `theme/features/tag/use-packed-tag-cloud.ts`。
- `pnpm-workspace.yaml` 的 `overrides` 把 devframe 系列固定在 `1.2.5`：`@valaxyjs/devtools@1.6.0` 精确依赖该版本，`@vitejs/devtools@0.8.0` 的 `^1.2.4` 会解析到 `1.4.0`，混用时 `pnpm dev` 启动报 `DTK0014`（构建不受影响）。升级 Valaxy 后核对两者的依赖声明，一致时删除这组 override。
- 供 Node 单元测试直接导入的纯模块不能从 `'valaxy'` 导入运行时值：Node 下该入口解析到 `dist/node`，没有 `toTimestamp`、`formatDate` 等客户端导出。这类调用放在组合式函数里，例如 `theme/shared/site/use-site-posts.ts`。
- SSR 与浏览器都会执行的排序不能依赖运行环境：字符串比较用带站点 `lang` 的 `Intl.Collator`，日期用站点 `timezone`。不传 locale 的 `localeCompare` 在构建机与访客语言不同时会造成水合不一致。
- 仓库类型检查使用 `scripts/typecheck.mjs`。先生成 Valaxy 声明，再检查仓库自身诊断；不要把依赖源码的独立类型检查扩成当前任务阻断。
- CI 的 pnpm 版本与本机可能不同；Valaxy 使用 Git 日期时也依赖 checkout 历史深度。涉及工具链时单独核查，不在无关 UI 修改中顺带重写工作流。

## 按改动范围选择验证

以下是可选检查清单，不代表每次都要运行；先遵循用户对验证范围的要求。

- 开发预览：`pnpm dev`。组件封面与新版脚注示例位于 `/posts/component-cover`，该文章关闭了评论。
- 行为测试：`pnpm test`；静态检查：`pnpm lint`。
- SSG：`pnpm run build:demo`；生成声明后运行 `pnpm run typecheck`。SPA 构建不能替代 SSG 验证。
- 界面：同时检查桌面与窄屏、深浅色、Tab / Enter / Escape、返回首页的位置和控制台水合错误。不要只凭构建成功判定界面正常。
- 依赖或导出变更：打包后检查源码目录与依赖声明，再在独立消费者中安装归档构建，不能用 workspace 软链接代替发布包验证。
- 不默认运行整套浏览器测试：先处理上文的线上评论请求风险。汇报中区分代码已修改、检查已执行与用户待验事项。
