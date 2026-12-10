# React 低代码平台教程（Vue 开发者版）

> 面向：已经会 Vue3 + Element Plus + Pinia + TypeScript 的你。
> 项目：`lowcode-react`，它和同级目录的 `lowcode`（Vue3 版）功能完全一致。
> 用法：一边读，一边对照 `src/` 里的真实文件。每章结尾都有"Vue 对照"和"验收标准"。
> 阅读顺序：第 1 章跑起来 → 第 2 章换脑子 → 第 3 章看全景 → 第 4 章补概念 → 第 5 章逐阶段精读。

## 目录

1. [快速开始](#1-快速开始)
2. [Vue → React 心智模型](#2-vue--react-心智模型)
3. [项目全景](#3-项目全景)
4. [React 核心概念（结合本项目）](#4-react-核心概念结合本项目)
5. [分阶段精读](#5-分阶段精读)
6. [为什么状态管理选 zustand](#6-为什么状态管理选-zustand)
7. [Vue 版 / React 版逐文件对照](#7-vue-版--react-版逐文件对照)
8. [常见坑与报错对照](#8-常见坑与报错对照)
9. [面试准备与简历描述](#9-面试准备与简历描述)
10. [术语表](#10-术语表)
11. [扩展练习：新增一个链接组件](#11-扩展练习新增一个链接组件)

---

# 1. 快速开始

## 1.1 环境

- Node.js 22.18+ 或 24.12+（和 Vue 版要求一致）
- npm（也可以把 `npm install` 换成 `pnpm install`）

## 1.2 启动

```sh
cd lowcode-react
npm install
npm run dev
```

打开：

```
http://localhost:5173/lowcode/editor
```

注意 URL 里的 `/lowcode`：`vite.config.ts` 里配置了 `base: '/lowcode'`，和 Vue 版保持一致。React Router 的 `basename` 会自动处理这个前缀，业务代码里写 `/editor`、`/preview` 就行。

构建：

```sh
npm run build      # tsc -b && vite build
npm run preview
```

## 1.3 目录结构

```text
lowcode-react/
├─ index.html
├─ package.json
├─ vite.config.ts
├─ tsconfig.json / tsconfig.app.json / tsconfig.node.json
└─ src/
   ├─ main.tsx                 # 入口：createRoot
   ├─ App.tsx                  # ConfigProvider + RouterProvider
   ├─ router/index.tsx         # 路由表
   ├─ assets/main.scss         # 全局样式
   ├─ widgets/                 # 组件注册表（项目核心）
   │  ├─ index.ts
   │  ├─ widget-text.tsx
   │  ├─ widget-input.tsx
   │  └─ widget-button.tsx
   ├─ stores/
   │  ├─ index.ts
   │  └─ modules/editor.ts     # zustand 数据仓库
   ├─ components/
   │  ├─ ComponentLibrary.tsx
   │  ├─ CanvasDesign.tsx
   │  ├─ PropertyPanel.tsx
   │  └─ DialogImport.tsx
   └─ views/
      ├─ PageEditor.tsx
      └─ PagePreview.tsx
```

## 1.4 技术版本

| 依赖 | 版本 | 作用 | Vue 版对应物 |
| --- | --- | --- | --- |
| react / react-dom | 19.x | UI 运行时 | vue |
| antd | 6.x | UI 组件库 | element-plus |
| zustand | 5.x | 全局状态 | pinia |
| react-router-dom | 7.x | 路由 | vue-router |
| vite | 8.x | 构建工具 | vite |
| typescript | 6.x | 类型 | typescript |

---

# 2. Vue → React 心智模型

这一章是整份文档最重要的一章。语法可以查，脑子里的模型不对会一直别扭。

## 2.1 一张总表

| 你在 Vue 里习惯的 | React 里的写法 | 说明 |
| --- | --- | --- |
| `.vue` 单文件组件 | `.tsx` 文件 + 函数组件 | 一个函数就是一个组件 |
| `<template>` | JSX | 长得像 HTML，本质是 JS 表达式 |
| `ref(0)` / `reactive({})` | `useState` / zustand | 状态变化必须通过 setter |
| `computed(() => ...)` | 直接算 / `useMemo` | 大多数情况直接算就够了 |
| `watch(source, cb)` | `useEffect` / `store.subscribe` | 想清楚"为什么监听"再写 |
| `emit('add', w)` | 父组件传 `onAdd` 回调 | 没有 emit，只有函数 |
| `v-model="x"` | `value={x} onChange={...}` | 受控组件 |
| `v-if` | `cond && <X />` | 条件表达式 |
| `v-for` | `list.map(...)` | 记得写 `key` |
| `<component :is="C">` | `const C = ...; <C />` | 变量首字母大写即可 |
| Pinia store | zustand store | 都是"仓库 + action" |
| `<style scoped>` | 独立 `.scss` 文件 | 靠类名隔离 |
| `onMounted` / `onUnmounted` | `useEffect` | 副作用统一入口 |
| `provide/inject` | Context / 状态库 | 本项目用 zustand |

## 2.2 组件：从对象配置到普通函数

Vue 的 `defineComponent` 是"配置对象"：

```ts
// Vue 写法
const TextWidget = defineComponent({
  props: { content: String, size: Number },
  setup(props) {
    return () => <span style={{ fontSize: props.size + 'px' }}>{props.content}</span>
  },
})
```

React 就是一个函数，props 是第一个参数：

```tsx
// React 写法（src/widgets/widget-text.tsx）
interface TextWidgetProps {
  content: string
  size: number
}

function TextWidget({ content, size }: TextWidgetProps) {
  return <span style={{ fontSize: `${size}px` }}>{content}</span>
}
```

三个直接变化：

1. 不需要 `defineComponent`，普通函数就是组件。
2. 不需要 `props: { content: String }` 声明，类型由 TS 接口约束。
3. 不需要 `setup` 返回渲染函数，函数体直接 `return JSX`。

## 2.3 响应式更新 vs 状态快照（最容易翻车的地方）

Vue 的 `ref/reactive` 是**代理**：你改对象的属性，Vue 能感知到。

```ts
// Vue：直接改，界面会更新
blocks.value.forEach((b) => (b.focus = false))
block.focus = true
```

React 的 state 是**不可变快照**：你必须产生一个新数组、新对象，再交给 `setState`。直接改不会触发渲染。

```ts
// React：必须产生新数组、新对象
set((state) => ({
  blocks: state.blocks.map((b) => ({
    ...b,
    focus: b._vid === focusBlock._vid ? focusState : false,
  })),
  selectedId: focusState ? focusBlock._vid : null,
}))
```

记住这句话：

> **Vue 改的是对象的属性；React 换的是整个引用。**

这就是为什么本项目的 store 里到处是 `{ ...b }`、`[...state.blocks]`、`map`、`filter`，而 Vue 版是 `push`、`splice`、直接赋值。

### 由此引出的一个设计变化：selected 只存 id

Vue 版把选中的对象直接存进 `selected`：

```ts
const selected = ref<BlockItem | null>(null)
```

React 版存的是 `selectedId: string | null`，选中对象每次从 `blocks` 里 `find` 出来：

```ts
const selected = blocks.find((b) => b._vid === selectedId) ?? null
```

原因：属性面板一改属性，React 会生成一个**新的 block 对象**。如果 `selected` 还拿着旧对象，面板读到的就是旧值，界面会"卡住"。存 id 就永远能找到最新对象。

这是 React 里非常典型的坑，务必理解。

## 2.4 computed：大多数时候不用 hook

Vue：

```ts
const blocksLen = computed(() => props.blocks.length)
const currentWidget = computed(() => (props.selected ? getWidget(props.selected) : null))
```

React 里普通变量就够了，因为**组件每次渲染都会重新执行整个函数**：

```tsx
const blocksLen = blocks.length
const currentWidget = selectedBlock ? getWidget(selectedBlock) : null
```

只有计算特别贵、或者要作为依赖传给别的 hook 时，才用 `useMemo`。本项目数据量很小，直接用。

## 2.5 watch / 生命周期：useEffect 和 subscribe

Vue 里你写：

```ts
watch(blocks, save, { deep: true })
```

React 函数组件没有"长期存在的实例"，所以有两种做法：

1. **组件内的副作用**：`useEffect(() => { ... }, [deps])`。
2. **仓库级别的持久化**：直接在 store 模块外 `subscribe`。

本项目持久化用的是第 2 种（`src/stores/modules/editor.ts` 末尾）：

```ts
useEditorStore.subscribe((state) => {
  localStorage.setItem(BLOCKS_KEY, JSON.stringify(state.blocks))
  localStorage.setItem(SELECTED_ID_KEY, state.selectedId ?? '')
})
```

`subscribe` 会在每次 `set` 之后被调用，等价于 Vue 的 `watch(..., { deep: true })`，而且不依赖任何组件活着。

组件内用 `useEffect` 的例子是导入弹窗（关闭时清空粘贴内容）：

```tsx
useEffect(() => {
  if (!show) setImportText('')
}, [show])
```

生命周期对照：

| Vue | React |
| --- | --- |
| `onMounted` | `useEffect(() => {...}, [])` |
| `onUpdated` | 没有直接对应；渲染时自然会重新算 |
| `onUnmounted` | `useEffect` 的清理函数 `return () => {...}` |
| `watch` | `useEffect(() => {...}, [dep])` |

## 2.6 props / emit：React 只有 props

Vue 子组件"喊事件"，父组件监听：

```vue
<!-- 子 -->
emit('add', w)
<!-- 父 -->
<ComponentLibrary @add="addBlock" />
```

React 没有 emit，父组件直接把**函数**当 prop 传下去：

```tsx
// 父：PageEditor.tsx
<ComponentLibrary onAdd={addBlock} />

// 子：ComponentLibrary.tsx
interface ComponentLibraryProps {
  onAdd: (w: WidgetItem) => void
}
onClick={() => onAdd(w)}
```

所以 React 的 props 既有数据，也有"回调"。数据向下、事件向上这条规则没变，只是"事件"变成了普通函数参数。

## 2.7 v-model：受控组件

Vue：

```vue
<el-input v-model="store.selected!.props[key]" />
```

React 必须拆成"值 + 变更回调"：

```tsx
<Input
  value={selectedBlock.props[key] as string}
  onChange={(e) => updateProp(selectedBlock._vid, key, e.target.value)}
/>
```

这里的 `Input` 是**受控组件**：显示什么完全由 `value` 决定。你在里面打字，React 并不会自动改 `value`，而是触发 `onChange`，你调 `updateProp` 更新 store，store 产生新数据，组件重渲染，输入框才显示新值。

多出来的这个 `updateProp` action 也是 React 不可变更新带来的（Vue 的 `v-model` 是直接改对象）：

```ts
updateProp: (_vid, key, value) => {
  set((state) => ({
    blocks: state.blocks.map((b) =>
      b._vid === _vid ? { ...b, props: { ...b.props, [key]: value } } : b,
    ),
  }))
},
```

## 2.8 条件渲染与列表

| Vue | React |
| --- | --- |
| `<div v-if="ok">` | `{ok && <div />}` |
| `<div v-else>` | `{ok ? <A /> : <B />}` |
| `<div v-for="b in blocks" :key="b._vid">` | `{blocks.map((b) => <div key={b._vid} />)}` |
| `<template v-for>` | `<Fragment key={...}>` |

本项目的画布就是典型例子：

```tsx
{blocks.map((b, index) => {
  const Widget = getWidget(b).component
  return (
    <Fragment key={b._vid}>
      {dragOverIndex === index && <div className="line" />}
      <div className="block" onClick={() => onFocus(b)}>
        <Widget {...b.props} />
      </div>
    </Fragment>
  )
})}
```

## 2.9 动态组件：`<component :is>` 的替代品

Vue：

```vue
<component :is="getWidget(b).component" v-bind="b.props" />
```

React 只要把组件放到一个**首字母大写**的变量里：

```tsx
const Widget = getWidget(b).component
return <Widget {...b.props} />
```

`{...b.props}` 等价于 Vue 的 `v-bind="b.props"`。

注意：React 靠首字母大小写区分"组件"和"HTML 标签"。`<widget />` 会被当成普通 HTML 标签，必须写 `<Widget />`。

## 2.10 样式：scoped 变成独立文件

Vue 的 `<style scoped lang="scss">` 写在组件里；React 没有 SFC，本项目把样式抽成同名的 `.scss` 文件：

```tsx
import './CanvasDesign.scss'
```

类名保持和 Vue 版一致，靠命名避免冲突。生产项目也可以用 CSS Modules（`.module.scss`），但本项目为了和 Vue 版一一对应，用了普通 SCSS。

---

# 3. 项目全景

## 3.1 一句话

> **页面 = 数据 + 注册表。做页面 = 改数据。**

- 数据：`blocks` 数组，记录画布上现在有哪些组件实例。
- 注册表：`widgetList`，记录平台支持哪些组件。

## 3.2 两张图纸

`src/widgets/index.ts` 里只有两个核心接口。

**图纸 1：注册表项（模板）**

```ts
export interface WidgetItem {
  key: string // 唯一标识，如 'text'
  label: string // 组件库显示的名字，如 '文本'
  component: ComponentType<any> // 真正渲染的 React 组件
  props: Record<string, PropConfig> // 可配置属性（属性面板靠它生成表单）
}
```

**图纸 2：画布实例（成品）**

```ts
export interface BlockItem {
  _vid: string // 实例唯一 id
  widgetKey: string // 指向注册表里的哪个组件
  label: string
  focus: boolean // 是否被选中
  props: Record<string, string | number> // 当前配置值
}
```

关系没变：

- 注册表项只有一份，实例可以有很多份。
- 实例不存组件本体，只存 `widgetKey`，渲染时反查。

唯一和 Vue 版的实现差异：Vue 用 `markRaw` 防止组件对象被响应式代理；React 没有响应式代理，**不需要 markRaw**，直接把组件函数放进注册表即可。

## 3.3 数据流总图

```text
添加：  组件库 onClick ──onAdd(w)──> addBlock ──createBlock──> set(blocks 新数组)
渲染：  blocks.map ──getWidget(b).component──> <Widget {...b.props} />
选中：  画布 onClick ──onFocus(b)──> 更新 selectedId ──> 属性面板重渲染
改属性：Input onChange ──updateProp──> 产生新 blocks ──> 画布重渲染
删除：  属性面板 onClick ──delBlock(_vid)──> filter + selectedId = null
保存：  useEditorStore.subscribe ──> localStorage
拖拽：  dragstart 写 dataTransfer ──dragover 算位置──> drop 调 insert / move
```

## 3.4 文件职责

| 文件 | 职责 | Vue 版对应 |
| --- | --- | --- |
| `widgets/index.ts` | 类型、注册表、createBlock/getWidget | 同名 |
| `widgets/widget-*.tsx` | 组件本体 + 属性说明书 | 同名 |
| `stores/modules/editor.ts` | blocks / selectedId / 所有操作 / 持久化 | `stores/modules/editor.ts` |
| `components/ComponentLibrary.tsx` | 左侧组件库（点击、拖拽起点） | 同名 `.vue` |
| `components/CanvasDesign.tsx` | 中间画布（渲染、选中、排序） | 同名 `.vue` |
| `components/PropertyPanel.tsx` | 右侧属性面板（自动表单） | 同名 `.vue` |
| `components/DialogImport.tsx` | 导入弹窗（文件 / 粘贴） | 同名 `.vue` |
| `views/PageEditor.tsx` | 编辑器页面（工具栏 + 三栏布局） | 同名 `.vue` |
| `views/PagePreview.tsx` | 预览页 | 同名 `.vue` |

---

# 4. React 核心概念（结合本项目）

## 4.1 组件就是函数

```tsx
function TextWidget({ content, size }: TextWidgetProps) {
  return <span style={{ fontSize: `${size}px` }}>{content}</span>
}
```

- 函数被调用时，参数是 props。
- 返回值是"界面长什么样"的描述（JSX）。
- 状态变了，React 会**重新调用这个函数**，得到新的描述，再更新 DOM。

所以不要在组件函数里做"只应该做一次"的事（比如直接发请求）；渲染函数应该保持纯粹。需要副作用就放进 `useEffect`。

## 4.2 JSX 六条规则

**规则 1：表达式用 `{}`**

```tsx
<span>{content}</span>
<span style={{ fontSize: `${size}px` }}>{content}</span>
```

**规则 2：class 写 `className`**

```tsx
<div className="block focus" />
```

**规则 3：style 是对象**

```tsx
<button style={{ width: `${width}px`, height: `${height}px` }}>{content}</button>
```

和 Vue 的 `:style="{ width: width + 'px' }"` 对应。

**规则 4：条件用 `&&` / 三元**

```tsx
{dragOverIndex === index && <div className="line" />}
```

**规则 5：列表用 `map`，元素必须有 `key`**

```tsx
{widgetList.map((w) => (
  <div key={w.key}>{w.label}</div>
))}
```

**规则 6：必须有一个根节点，多个节点用 Fragment**

```tsx
return (
  <>
    <h3>组件库</h3>
    {widgetList.map(...)}
  </>
)
```

## 4.3 useState：组件自己的状态

本项目用到 `useState` 的地方都是"纯 UI 状态"：

```tsx
// PageEditor：导入弹窗开关
const [showDialog, setShowDialog] = useState(false)

// CanvasDesign：拖拽悬停位置
const [dragOverIndex, setDragOverIndex] = useState(-1)

// DialogImport：粘贴框内容
const [importText, setImportText] = useState('')
```

约定：

- 业务数据（blocks、selectedId）进 zustand，多个组件都要用。
- 只影响当前组件的临时 UI 状态，用 `useState`。

## 4.4 useRef：拿 DOM 或存"不触发渲染"的值

```tsx
const canvasRef = useRef<HTMLDivElement | null>(null)
```

对应 Vue 的模板 ref：

```vue
<div ref="canvasRef" />
```

用法：

```tsx
<div ref={canvasRef} />
```

然后 `canvasRef.current` 就是 DOM 元素。

本项目用它来：

```ts
const els = canvasRef.current?.querySelectorAll('.block') ?? []
```

`fileInputRef` 也是同一个用法：点击"选择 .json 文件"按钮时，程序化触发隐藏的 `<input type="file">`。

## 4.5 useEffect：同步外部系统

`useEffect` 的定位是"让组件和外部系统保持同步"（DOM、localStorage、订阅、定时器），不是"监听数据变化后干业务"。

本项目的用法：

```tsx
useEffect(() => {
  if (!show) setImportText('')
}, [show])
```

含义：每次 `show` 变化后，如果弹窗关了，就清空粘贴内容。

Vue 的 `watch` 更强调"数据变了做某事"；React 里如果只是数据派生，请不要用 effect，直接算：

```tsx
// 不需要 useEffect + useState
const fullName = firstName + lastName
```

## 4.6 不可变更新：React 的核心纪律

**错误写法（控件不会更新）：**

```ts
blocks.push(b) // 原数组引用没变
block.focus = true // 原对象引用没变
blocks[index].props.content = 'x' // 同理
```

**正确写法：**

```ts
// 加
set((state) => ({ blocks: [...state.blocks, b] }))

// 删
set((state) => ({ blocks: state.blocks.filter((x) => x._vid !== id) }))

// 改
set((state) => ({
  blocks: state.blocks.map((x) =>
    x._vid === id ? { ...x, focus: true } : x,
  ),
}))
```

数组用展开/`map`/`filter`，对象用展开运算符。只复制"变化路径"上的对象，没变的对象保持引用，这样 React 才能用 `Object.is` 快速判断哪里变了。

## 4.7 key：用 `_vid`，不要用 index

```tsx
<Fragment key={b._vid}>
```

列表会插入、删除、排序。用 index 当 key，React 会误以为"第 0 个还是第 0 个"，导致输入框内容、选中状态错位。`_vid` 是每个实例稳定的身份，所以拖拽排序也不会乱。

组件库列表 `key={w.key}` 同理。

## 4.8 事件处理

React 事件名用小驼峰：

| Vue | React |
| --- | --- |
| `@click` | `onClick` |
| `@dragstart` | `onDragStart` |
| `@dragover` | `onDragOver` |
| `@drop` | `onDrop` |
| `@change` | `onChange` |

传参用箭头函数包一层：

```tsx
onClick={() => onFocus(b)}
onDragStart={(e) => onBlockDragStart(e, index)}
```

不要写 `onClick={onFocus(b)}`，那会在渲染时立刻执行。

类型直接用 React 提供的：

```ts
import type { DragEvent as ReactDragEvent } from 'react'

const onDrop = (e: ReactDragEvent<HTMLDivElement>) => { ... }
```

## 4.9 useMemo / useCallback：本项目为什么几乎不用

- `useMemo`：缓存计算结果。
- `useCallback`：缓存函数引用。

它们解决的是"依赖引用变化导致重复计算 / 子组件重复渲染"。本项目数据量小、组件层级浅，直接在渲染里算完全没问题。**不要为了显得专业而到处包 hook**，这会让代码更难读。

真正需要时再上，例如：

```tsx
const heavyList = useMemo(() => expensiveFilter(blocks), [blocks])
```

## 4.10 StrictMode：开发环境会调用两次

`src/main.tsx` 用了 `<StrictMode>`：

```tsx
<StrictMode>
  <App />
</StrictMode>
```

开发环境下，React 会故意把组件函数和 `useEffect` 执行两次，用来暴露副作用写得不纯的问题。你的 `useEffect` 如果没有正确清理，可能会看到重复请求、重复订阅。

生产构建不会双调用。初学阶段看到"怎么执行了两次"，先想到 StrictMode。

---

# 5. 分阶段精读

下面按 Vue 教程的五个阶段，把 React 版的关键代码逐个讲清楚。

## 阶段 0：入口与路由

### 5.0.1 `src/main.tsx`

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@/assets/main.scss'

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

对照 Vue：

```ts
createApp(App).use(pinia).use(router).mount('#app')
```

React 没有 `app.use(plugin)` 这一套。Provider 是以组件形式嵌套的，所以 Pinia / Router 的"挂载"发生在 `App.tsx` 里。

`document.getElementById('app')!` 的 `!` 是断言"这个元素一定存在"（`index.html` 里有 `<div id="app">`）。

### 5.0.2 `src/App.tsx`

```tsx
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { RouterProvider } from 'react-router-dom'
import { router } from '@/router'

export default function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <RouterProvider router={router} />
    </ConfigProvider>
  )
}
```

对照 Vue 的 `App.vue`：

```vue
<el-config-provider :locale="zh">
  <router-view />
</el-config-provider>
```

- `ConfigProvider` ≈ `el-config-provider`，`zhCN` 让 antd 的分页、空状态等文案变中文。
- `RouterProvider` ≈ `<router-view />`。

### 5.0.3 `src/router/index.tsx`

```tsx
import { createBrowserRouter, Navigate } from 'react-router-dom'

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Navigate to="/editor" replace />,
    },
    {
      path: '/editor',
      lazy: () => import('@/views/PageEditor').then((m) => ({ Component: m.default })),
    },
    {
      path: '/preview',
      lazy: () => import('@/views/PagePreview').then((m) => ({ Component: m.default })),
    },
  ],
  {
    basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
  },
)
```

对照 Vue：

```ts
createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/editor' },
    { path: '/editor', component: () => import('@/views/PageEditor.vue') },
  ],
})
```

要点：

1. React Router 7 的 `lazy` 和 Vue 的 `() => import(...)` 都是路由级代码分割。
2. `Navigate` 承担 `redirect` 的职责。
3. `basename` 对应 `createWebHistory(base)`。`import.meta.env.BASE_URL` 是 `/lowcode/`，React Router 不需要末尾斜杠，所以去掉。

**验收：** 打开 `/lowcode/editor` 能看到编辑器，打开 `/lowcode` 会跳到 `/editor`。

---

## 阶段 1：注册表 + 最小闭环

目标：点组件库的"文本"，画布出现"你好，低代码"。

### 5.1.1 `src/widgets/index.ts`（完整）

```ts
import type { ComponentType } from 'react'

// 属性配置项
export interface PropConfig {
  label: string
  type: 'text' | 'number'
  defaultValue: string | number
}

// 模版组件项
export interface WidgetItem {
  key: string
  label: string
  component: ComponentType<any>
  props: Record<string, PropConfig>
}

// 渲染实体项
export interface BlockItem {
  _vid: string
  widgetKey: string
  label: string
  focus: boolean
  props: Record<string, string | number>
}

import widgetText from './widget-text'
import widgetInput from './widget-input'
import widgetButton from './widget-button'

// 模版组件库列表
export const widgetList: WidgetItem[] = [widgetText, widgetInput, widgetButton]

let seed = 0
// 创建组件实例
export const createBlock = (w: WidgetItem): BlockItem => ({
  _vid: `vid_${seed++}_${Date.now()}`,
  widgetKey: w.key,
  label: w.label,
  focus: false,
  props: Object.fromEntries(Object.entries(w.props).map(([key, val]) => [key, val.defaultValue])),
})

// 组件实例反查组件库
export const getWidget = (block: BlockItem) =>
  widgetList.find((w) => w.key === block.widgetKey)!
```

逐点解释：

- `ComponentType<any>` 是 React 的组件类型（函数组件或类组件）。这里用宽泛类型，因为三个组件的 props 各不相同，注册表需要统一存放。
- `createBlock` 里 `Object.fromEntries(Object.entries(...).map(...))` 把"属性说明书"变成"默认值对象"，和 Vue 版完全一样。
- `seed++` + `Date.now()` 保证同一毫秒连续添加也不重复。
- `getWidget` 的 `!` 表示"我保证找得到"（`widgetKey` 来自注册表）。如果用户篡改了导入的 JSON，这里可能拿到 `undefined`，所以画布渲染时仍要注意数据合法性。

### 5.1.2 `src/widgets/widget-text.tsx`（完整）

```tsx
import type { WidgetItem } from '@/widgets/index'

const DEFAULT_PROPS = {
  content: '你好，低代码',
  size: 18,
} as const

interface TextWidgetProps {
  content: string
  size: number
}

// React 组件本体：一个函数，接收 props，返回 JSX
function TextWidget({ content, size }: TextWidgetProps) {
  return <span style={{ fontSize: `${size}px` }}>{content}</span>
}

export default {
  key: 'text',
  label: '文本',
  component: TextWidget,
  props: {
    content: {
      label: '文本内容',
      type: 'text',
      defaultValue: DEFAULT_PROPS.content,
    },
    size: {
      label: '字号',
      type: 'number',
      defaultValue: DEFAULT_PROPS.size,
    },
  },
} satisfies WidgetItem
```

对照 Vue 版：

```ts
const textComponent = defineComponent({
  props: { content: { type: String, default: '你好，低代码' }, size: { type: Number, default: 18 } },
  setup(props) {
    return () => <span style={{ fontSize: props.size + 'px' }}>{props.content}</span>
  },
})

export default {
  key: 'text',
  label: '文本',
  component: markRaw(textComponent),
  props: { ... },
} satisfies WidgetItem
```

差异：

| Vue | React |
| --- | --- |
| `defineComponent` | 普通函数 |
| props 运行时声明 | TS 接口（编译期） |
| `setup` 返回渲染函数 | 直接 return JSX |
| `markRaw` | 不需要 |

`satisfies WidgetItem` 仍然有用：它检查默认导出符合注册表图纸，同时保留 `'text' | 'number'` 的精确字面量类型。去掉会报"`type` 是 `string`，不能赋给 `'text' | 'number'`"。

### 5.1.3 `src/components/ComponentLibrary.tsx`（完整）

```tsx
import type { DragEvent as ReactDragEvent } from 'react'
import { widgetList } from '@/widgets'
import type { WidgetItem } from '@/widgets'
import './ComponentLibrary.scss'

interface ComponentLibraryProps {
  onAdd: (w: WidgetItem) => void
}

export default function ComponentLibrary({ onAdd }: ComponentLibraryProps) {
  // 拖拽起点：把组件的 key 写进拖拽数据
  const onDragStart = (e: ReactDragEvent<HTMLDivElement>, widgetKey: string) => {
    e.dataTransfer.setData('widget-key', widgetKey)
    e.dataTransfer.effectAllowed = 'copy'
  }

  return (
    <>
      <h3>组件库</h3>
      {widgetList.map((w) => (
        <div
          key={w.key}
          className="widgetBtn"
          draggable
          onDragStart={(e) => onDragStart(e, w.key)}
          onClick={() => onAdd(w)}
        >
          {w.label}
        </div>
      ))}
    </>
  )
}
```

对照 Vue：

```vue
const emit = defineEmits<{ add: [w: WidgetItem] }>()
<div v-for="w in widgetList" :key="w.key" @click="emit('add', w)">
```

- `emit('add', w)` 变成 `onAdd(w)`。
- `v-for` 变成 `map`。
- `draggable="true"` 在 React 里直接写 `draggable`（布尔属性）。
- 根节点有多个，用 `<>...</>` 包起来。

### 5.1.4 `src/components/CanvasDesign.tsx`（最小版）

先建立闭环，拖拽后面再加：

```tsx
import { getWidget } from '@/widgets'
import type { BlockItem } from '@/widgets'
import './CanvasDesign.scss'

interface CanvasDesignProps {
  blocks: BlockItem[]
  onFocus: (block: BlockItem) => void
}

export default function CanvasDesign({ blocks, onFocus }: CanvasDesignProps) {
  return (
    <div className="canvas">
      {blocks.map((b) => {
        const Widget = getWidget(b).component
        return (
          <div
            key={b._vid}
            className={b.focus ? 'block focus' : 'block'}
            onClick={() => onFocus(b)}
          >
            <Widget {...b.props} />
          </div>
        )
      })}
    </div>
  )
}
```

最关键的两行：

```tsx
const Widget = getWidget(b).component // 实例 → 注册表 → 组件本体
<Widget {...b.props} />                // 渲染它，并展开属性
```

### 5.1.5 页面接线

`PageEditor.tsx` 里：

```tsx
const blocks = useEditorStore((s) => s.blocks)
const addBlock = useEditorStore((s) => s.addBlock)

<ComponentLibrary onAdd={addBlock} />
<CanvasDesign blocks={blocks} onFocus={onFocus} />
```

到这里，数据已经能从组件库流到画布。

**Vue 对照：**

```vue
<ComponentLibrary @add="store.addBlock" />
<CanvasDesign :blocks="store.blocks" @focus="store.onFocus" />
```

**验收：**

1. 点击"文本"，画布出现"你好，低代码"；
2. 页面刷新后组件还在（阶段 3 完成后）；
3. 控制台没有报错。

---

## 阶段 2：选中 + 属性面板

目标：点画布组件高亮；右侧面板自动生成表单；改属性画布实时变。

### 5.2.1 选中逻辑：onFocus

Vue 版：

```ts
const onFocus = (focusBlock: BlockItem, certain = false) => {
  const focusState = certain || !focusBlock.focus
  blocks.value.forEach((b) => (b.focus = false))
  focusBlock.focus = focusState
  selected.value = focusState ? focusBlock : null
}
```

React 版（在 store 里）：

```ts
onFocus: (focusBlock, certain = false) => {
  const focusState = certain || !focusBlock.focus

  set((state) => ({
    blocks: state.blocks.map((b) => ({
      ...b,
      focus: b._vid === focusBlock._vid ? focusState : false,
    })),
    selectedId: focusState ? focusBlock._vid : null,
  }))
},
```

行为完全一致：

- 点未选中的块 → 它高亮，`selectedId` 指向它。
- 再点已选中的块 → `focusState` 变 `false`，取消选中。
- 拖拽移动时传 `certain = true`，强制保持选中。

### 5.2.2 属性面板

Vue 版靠 `v-for` 遍历属性说明书 + `v-model` 写回。React 版：

```tsx
import { Button, Input, InputNumber } from 'antd'
import { useEditorStore } from '@/stores'
import { getWidget } from '@/widgets'
import type { BlockItem } from '@/widgets'
import './PropertyPanel.scss'

interface PropertyPanelProps {
  selectedBlock: BlockItem | null
  onDel: (_vid: string) => void
}

export default function PropertyPanel({ selectedBlock, onDel }: PropertyPanelProps) {
  const updateProp = useEditorStore((s) => s.updateProp)

  // 根据实例反查组件注册表
  const currentWidget = selectedBlock ? getWidget(selectedBlock) : null

  if (selectedBlock === null || currentWidget === null) {
    return <div>点击画布中的组件进行配置</div>
  }

  return (
    <div>
      <h3>属性面板</h3>
      <div className="prop-item">当前：{currentWidget.label}</div>

      {Object.entries(currentWidget.props).map(([key, config]) => (
        <div className="prop-item" key={key}>
          <label>{config.label}</label>

          {config.type === 'text' ? (
            <Input
              value={selectedBlock.props[key] as string}
              onChange={(e) => updateProp(selectedBlock._vid, key, e.target.value)}
            />
          ) : (
            <InputNumber
              style={{ width: '100%' }}
              value={selectedBlock.props[key] as number}
              onChange={(value) => updateProp(selectedBlock._vid, key, value ?? 0)}
            />
          )}
        </div>
      ))}

      <Button danger onClick={() => onDel(selectedBlock._vid)}>
        删除
      </Button>
    </div>
  )
}
```

要点：

1. `Object.entries(...).map(...)` ≈ `v-for="(config, key) in currentWidget.props"`。
2. `value + onChange` ≈ `v-model`。
3. `selectedBlock.props[key] as string`：因为实例 props 的类型是 `string | number`，根据 `config.type` 收窄。
4. `InputNumber` 的 `onChange` 可能给 `null`（清空输入框），所以用 `value ?? 0` 兜底。
5. `Button danger` ≈ `el-button type="danger"`。

### 5.2.3 为什么必须新增 updateProp

Vue 里 `v-model="store.selected!.props[key]"` 直接改对象，`watch` 能捕获。React 里不能改对象，只能换对象：

```ts
updateProp: (_vid, key, value) => {
  set((state) => ({
    blocks: state.blocks.map((b) =>
      b._vid === _vid ? { ...b, props: { ...b.props, [key]: value } } : b,
    ),
  }))
},
```

注意这里只替换目标 block 和它的 props，其他 block 保持原引用。

**验收：**

1. 点文本块出现蓝色边框；
2. 右侧出现"文本内容 / 字号"；
3. 修改文本内容，画布实时更新；
4. 点"删除"，组件消失；
5. 同一组件点两次，选中可以取消。

---

## 阶段 3：zustand 状态仓库 + 自动保存

目标：把数据集中到 store，刷新不丢。

### 5.3.1 为什么不是直接 `useState` 提升到 PageEditor

因为数据要被三个组件同时使用：组件库（添加）、画布（渲染/选中/排序）、属性面板（读/改/删）。用 `useState` 就要一层层传 props，或者用 Context，代码会变啰嗦。zustand 让任何组件都能直接读写。

### 5.3.2 `src/stores/modules/editor.ts`（完整）

```ts
import { create } from 'zustand'
import { createBlock, widgetList } from '@/widgets'
import type { BlockItem, WidgetItem } from '@/widgets'

const BLOCKS_KEY = 'lowcode-blocks'
const SELECTED_ID_KEY = 'lowcode-selected-id'

const loadBlocks = (): BlockItem[] => {
  try {
    const blocksData = localStorage.getItem(BLOCKS_KEY)
    return blocksData ? (JSON.parse(blocksData) as BlockItem[]) : []
  } catch {
    return []
  }
}

const loadSelected = (): string | null => {
  try {
    const id = localStorage.getItem(SELECTED_ID_KEY)
    return id && id !== '' ? id : null
  } catch {
    return null
  }
}

interface EditorState {
  blocks: BlockItem[]
  selectedId: string | null
  onFocus: (focusBlock: BlockItem, certain?: boolean) => void
  addBlock: (w: WidgetItem) => void
  delBlock: (_vid: string) => void
  clearBlocks: () => void
  onDragInsert: (widgetKey: string, to: number) => void
  onDragMove: (from: number, to: number) => void
  updateProp: (_vid: string, key: string, value: string | number) => void
  importJson: (blocksJson: string) => void
}

export const useEditorStore = create<EditorState>()((set, get) => ({
  blocks: loadBlocks(),
  selectedId: loadSelected(),

  onFocus: (focusBlock, certain = false) => {
    const focusState = certain || !focusBlock.focus
    set((state) => ({
      blocks: state.blocks.map((b) => ({
        ...b,
        focus: b._vid === focusBlock._vid ? focusState : false,
      })),
      selectedId: focusState ? focusBlock._vid : null,
    }))
  },

  addBlock: (w) => {
    const b = createBlock(w)
    set((state) => ({ blocks: [...state.blocks, b] }))
    get().onFocus(b)
  },

  delBlock: (_vid) => {
    set((state) => ({
      blocks: state.blocks.filter((b) => b._vid !== _vid),
      selectedId: null,
    }))
  },

  clearBlocks: () => {
    set({ blocks: [], selectedId: null })
  },

  onDragInsert: (widgetKey, to) => {
    const newWidget = widgetList.find((w) => w.key === widgetKey)
    if (!newWidget) return
    const b = createBlock(newWidget)
    const next = [...get().blocks]
    next.splice(to, 0, b)
    set({ blocks: next })
    get().onFocus(b)
  },

  onDragMove: (from, to) => {
    const next = [...get().blocks]
    const [moveItem] = next.splice(from, 1)
    if (!moveItem) return

    const toIndex = to > from ? to - 1 : to
    next.splice(toIndex, 0, moveItem)
    set({ blocks: next })
    get().onFocus(moveItem, true)
  },

  updateProp: (_vid, key, value) => {
    set((state) => ({
      blocks: state.blocks.map((b) =>
        b._vid === _vid ? { ...b, props: { ...b.props, [key]: value } } : b,
      ),
    }))
  },

  importJson: (blocksJson) => {
    const newBlocks: unknown = JSON.parse(blocksJson)
    if (!judgeBlocks(newBlocks)) throw new Error('格式错误')

    set({ blocks: newBlocks as BlockItem[], selectedId: null })
  },
}))

const judgeBlocks = (data: unknown): boolean => {
  if (
    Array.isArray(data) &&
    data.every(
      (i) => i !== null && typeof i === 'object' && '_vid' in i && 'widgetKey' in i,
    )
  ) {
    return true
  }
  return false
}

// 持久化：相当于 Vue 版里的 watch(blocks, ...) + watch(selected, ...)
useEditorStore.subscribe((state) => {
  localStorage.setItem(BLOCKS_KEY, JSON.stringify(state.blocks))
  localStorage.setItem(SELECTED_ID_KEY, state.selectedId ?? '')
})
```

### 5.3.3 逐点解释

**`create<EditorState>()((set, get) => ({ ... }))`**

- `set`：更新状态。可以传对象，也可以传函数 `(state) => next`。
- `get`：读取当前最新状态。`addBlock` 里先 set 再 `get().onFocus(b)`，保证拿到刚加进去的数组。

**action 内部用函数式 set**

```ts
set((state) => ({ blocks: [...state.blocks, b] }))
```

比 `set({ blocks: [...get().blocks, b] })` 更安全，避免并发更新时读到旧值。

**selectedId 而不是 selected 对象**

前面解释过：属性一变，block 是新对象；存 id 才能永远指向最新对象。

**持久化放在模块外**

`subscribe` 不依赖 React 组件生命周期，刷新页面时先执行 `loadBlocks()`，从 localStorage 恢复。

注意：`localStorage` 里存的是 JSON 字符串；`focus` 也会被存进去。刷新后如果上次选中了某个块，`selectedId` 能恢复它，但可能已经不存在（比如导入新数据），此时页面派生出的 `selected` 就是 `null`，不会崩。

**和 vueuse / pinia 持久化插件的区别**

Vue 版用 `pinia-plugin-persistedstate`，React 版这里是手写 `subscribe`。好处是逻辑透明、可控；缺点是每个字段都要自己写。项目变大后可以换成 zustand 的 `persist` 中间件。

### 5.3.4 在页面里消费 store

```tsx
const blocks = useEditorStore((s) => s.blocks)
const addBlock = useEditorStore((s) => s.addBlock)
```

每次传入 selector，只订阅自己需要的字段。字段变了才重渲染，这比 `const store = useEditorStore()` 拿整个对象更细粒度。

**验收：** 添加组件 → 改属性 → 刷新浏览器，数据都还在。

---

## 阶段 4：拖拽

目标：组件库拖到画布、画布内排序。

### 5.4.1 HTML5 拖拽三件套

和 Vue 完全一样，还是三个事件：

1. `dragstart`：被拖元素上，`dataTransfer.setData('key', value)`。
2. `dragover`：目标区域上，必须 `preventDefault()`，否则不会触发 `drop`。
3. `drop`：松手时，`dataTransfer.getData('key')` 读数据。

React 只是事件名换成小驼峰。

### 5.4.2 画布完整实现

```tsx
import { Fragment, useRef, useState } from 'react'
import type { DragEvent as ReactDragEvent } from 'react'
import { getWidget } from '@/widgets'
import type { BlockItem } from '@/widgets'
import './CanvasDesign.scss'

interface CanvasDesignProps {
  blocks: BlockItem[]
  onFocus: (block: BlockItem) => void
  onDragInsert: (widgetKey: string, to: number) => void
  onDragMove: (from: number, to: number) => void
}

export default function CanvasDesign({
  blocks,
  onFocus,
  onDragInsert,
  onDragMove,
}: CanvasDesignProps) {
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState(-1)
  const blocksLen = blocks.length

  // 实例移动开始：记下它是第几个
  const onBlockDragStart = (e: ReactDragEvent<HTMLDivElement>, index: number) => {
    e.dataTransfer.setData('block-key', String(index))
    e.dataTransfer.effectAllowed = 'move'
  }

  // 移动过程：按鼠标 y 和每个块的中线比较，算出插到第几个位置
  const onDragOver = (e: ReactDragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const els = canvasRef.current?.querySelectorAll('.block') ?? []
    let index = blocksLen
    for (let i = 0; i < blocksLen; i++) {
      const el = els[i] as HTMLElement | undefined
      if (!el) continue
      const rect = el.getBoundingClientRect()
      if (e.clientY < rect.top + rect.height / 2) {
        index = i
        break
      }
    }
    setDragOverIndex(index)
  }

  // 拖拽放下
  const onDrop = (e: ReactDragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const toIndex = dragOverIndex
    if (toIndex === -1) return

    const widgetKey = e.dataTransfer.getData('widget-key')
    if (widgetKey) {
      onDragInsert(widgetKey, toIndex)
    } else {
      const fromIndex = Number(e.dataTransfer.getData('block-key'))
      onDragMove(fromIndex, toIndex)
    }
    setDragOverIndex(-1)
  }

  const onDragLeave = (e: ReactDragEvent<HTMLDivElement>) => {
    const related = e.relatedTarget as Node | null
    if (!related || !canvasRef.current?.contains(related)) {
      setDragOverIndex(-1)
    }
  }

  return (
    <>
      <div
        ref={canvasRef}
        className="canvas"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        {blocks.map((b, index) => {
          const Widget = getWidget(b).component
          return (
            <Fragment key={b._vid}>
              {dragOverIndex === index && <div className="line"></div>}
              <div
                className={b.focus ? 'block focus' : 'block'}
                draggable
                onDragStart={(e) => onBlockDragStart(e, index)}
                onClick={() => onFocus(b)}
              >
                <Widget {...b.props} />
              </div>
            </Fragment>
          )
        })}
        {dragOverIndex === blocksLen && <div className="line"></div>}
      </div>
      <div>
        dragOverIndex: {dragOverIndex} blockslen: {blocksLen} blocks.length:{blocks.length}
      </div>
    </>
  )
}
```

### 5.4.3 关键点解释

**为什么用 `querySelectorAll('.block')` 而不是 ref 数组**

和 Vue 版一致：拖拽过程中要读取每个块的位置（`getBoundingClientRect`）。用 DOM 查询最简单，块的数量也很少。

**插入位置计算**

鼠标 y 小于某个块的中线，就插在它前面；都不满足就插到最后（`index = blocksLen`）。

**`useState` 驱动拖拽线**

`dragOverIndex` 变化 → 组件重渲染 → 对应位置显示 `.line`。等价于 Vue 里的 `v-show="dragOverIndex === index"`。

**移动时的索引修正**

```ts
const toIndex = to > from ? to - 1 : to
```

从数组里先删掉自己，再插入。如果目标位置在原来的后面，删除后索引会前移一位，所以要减 1。这个逻辑放在 store 的 `onDragMove` 里。

**`dragover` 必须 `preventDefault`**

否则浏览器认为"这里不允许放下"，`drop` 永远不触发。这是拖拽最常见的坑。

**`onDragLeave` 判断 `relatedTarget`**

拖过子元素时也会触发 `dragleave`，直接清零会导致拖拽线闪烁。判断"新目标是否还在画布内"，不在才清零。

**关于调试信息**

画布下方那行 `dragOverIndex: ... blockslen: ...` 是 Vue 版里留下的调试显示，这里为了保持完全一致保留了。实际项目里可以删掉。

**验收：**

1. 从左侧拖"文本"到画布，出现在松手的位置；
2. 拖动画布里的块，可以换顺序；
3. 点击仍然能选中；
4. 拖拽线位置正确。

---

## 阶段 5：导入导出 + 预览

### 5.5.1 编辑器工具栏

`PageEditor.tsx` 的关键代码：

```tsx
const navigate = useNavigate()
const [showDialog, setShowDialog] = useState(false)

// 导出
const exportJson = () => {
  const blocksJson = JSON.stringify(blocks)
  const blockBlob = new Blob([blocksJson], { type: 'application/json' })
  const url = URL.createObjectURL(blockBlob)

  const a = document.createElement('a')
  a.href = url
  a.download = '组件实例群.json'
  a.click()
  URL.revokeObjectURL(url)

  message.success('导出成功')
}
```

对应 Vue：

```ts
const router = useRouter()
ElMessage.success('导出成功')
```

- `useNavigate()` ≈ `useRouter()` 的 `push` 能力。
- `message.success` ≈ `ElMessage.success`。
- `.editor-tools` 里四个按钮：预览 / 导入 / 导出 / 清空。

布局用 antd 的 `Layout`：

```tsx
<Layout className="editor">
  <Layout.Header className="editor-header">
    <h1 className="editor-title">低代码平台</h1>
    <div className="editor-tools">
      <Button size="small" type="primary" onClick={() => navigate('/preview')}>预览</Button>
      <Button size="small" onClick={() => setShowDialog(!showDialog)}>导入</Button>
      <Button size="small" onClick={exportJson}>导出</Button>
      <Button size="small" danger onClick={clearBlocks}>清空</Button>
    </div>
  </Layout.Header>

  <Layout className="editor-body">
    <Layout.Sider width={220} theme="light" className="editor-aside">
      <ComponentLibrary onAdd={addBlock} />
    </Layout.Sider>

    <Layout.Content className="editor-main">
      <CanvasDesign ... />
    </Layout.Content>

    <Layout.Sider width={280} theme="light" className="editor-aside">
      <PropertyPanel selectedBlock={selected} onDel={delBlock} />
    </Layout.Sider>
  </Layout>
</Layout>
```

对照 Vue：

```vue
<el-container class="editor">
  <el-header>...</el-header>
  <el-container class="editor-body">
    <el-aside width="220px">...</el-aside>
    <el-main>...</el-main>
    <el-aside width="280px">...</el-aside>
  </el-container>
</el-container>
```

| Vue | React |
| --- | --- |
| `el-container` | `Layout` |
| `el-header` | `Layout.Header` |
| `el-aside` | `Layout.Sider` |
| `el-main` | `Layout.Content` |

### 5.5.2 导入弹窗

```tsx
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Button, Input, Modal, message } from 'antd'
import { useEditorStore } from '@/stores'
import './DialogImport.scss'

interface DialogImportProps {
  show: boolean
  onClose: () => void
}

export default function DialogImport({ show, onClose }: DialogImportProps) {
  const importJson = useEditorStore((s) => s.importJson)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [importText, setImportText] = useState('')

  // 关闭时清空粘贴内容
  useEffect(() => {
    if (!show) setImportText('')
  }, [show])

  const triggerFileSelect = () => {
    fileInputRef.current?.click()
  }

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const target = e.target
    const file = target.files?.[0]
    if (!file) return

    if (!file.name.endsWith('.json')) {
      message.error('请选择 .json 文件')
      target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const text = reader.result as string
      try {
        importJson(text)
        message.success('导入成功')
        onClose()
      } catch (err) {
        message.error(err instanceof Error ? err.message : '导入失败')
      }
    }
    reader.readAsText(file)
    target.value = ''
  }

  const doImport = () => {
    if (!importText.trim()) {
      message.warning('请先粘贴 JSON 内容')
      return
    }
    try {
      importJson(importText)
      message.success('导入成功')
      onClose()
    } catch (err) {
      message.error(err instanceof Error ? err.message : '导入失败，请检查 JSON 格式')
    }
  }

  return (
    <Modal
      title="导入页面"
      width={500}
      open={show}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>取消</Button>,
        <Button key="ok" type="primary" onClick={doImport}>确定导入</Button>,
      ]}
    >
      <div className="import-tip">
        <Button onClick={triggerFileSelect}>📁 选择 .json 文件</Button>
        <span className="import-tip__text">或直接粘贴 JSON</span>
      </div>

      <Input.TextArea
        rows={10}
        value={importText}
        onChange={(e) => setImportText(e.target.value)}
        placeholder="粘贴 page.json 的内容"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden-file"
        onChange={onFileChange}
      />
    </Modal>
  )
}
```

对应关系：

| Vue | React |
| --- | --- |
| `defineProps<{ show: boolean }>()` | 函数参数解构 `{ show }` |
| `defineEmits<{ close: [] }>()` | `onClose` 回调 prop |
| `watch(() => props.show, ...)` | `useEffect(..., [show])` |
| `ref<HTMLInputElement>` | `useRef<HTMLInputElement \| null>(null)` |
| `v-model="importText"` | `value + onChange` |
| `el-dialog` | `Modal` |
| `el-input type="textarea"` | `Input.TextArea` |

注意一个细节：Vue 版的 store 里弹了一次"导入成功"，弹窗组件里又弹了一次；React 版把提示统一放在弹窗组件里，只弹一次。这是有意的小修正。

### 5.5.3 预览页

```tsx
import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/stores'
import { getWidget } from '@/widgets'
import './PagePreview.scss'

export default function PagePreview() {
  const navigate = useNavigate()
  const blocks = useEditorStore((s) => s.blocks)

  return (
    <div id="preview-container">
      <div id="canvas">
        {blocks.map((b) => {
          const Widget = getWidget(b).component
          return (
            <div key={b._vid} className="block">
              <Widget {...b.props} />
            </div>
          )
        })}
      </div>

      <div className="btn-container">
        <button onClick={() => navigate('/')}>返回主页</button>
        <button>测试按钮</button>
      </div>
    </div>
  )
}
```

预览页和 Vue 版的渲染逻辑一样：遍历 blocks，反查组件，展开 props。唯一的区别是 `v-for` 和 `:is` 换成了 `map` 和 `<Widget />`。

**验收：**

1. 导出 JSON → 清空 → 导入，页面还原；
2. 导入非法 JSON 有错误提示，页面不崩；
3. `/preview` 能看到纯渲染结果；
4. 返回主页后数据还在。

---

# 6. 为什么状态管理选 zustand

React 里管理全局状态常见四种方案：

| 方案 | 优点 | 缺点 | 本项目是否适合 |
| --- | --- | --- | --- |
| `useState` 提升 | 零依赖、简单 | 层级一深就到处传 props | 不适合，三个组件都要用 |
| Context + useReducer | React 内置、无依赖 | Provider 值一变，所有消费者重渲染；性能优化麻烦 | 可以做，但初学容易踩坑 |
| Redux Toolkit | 生态成熟、DevTools 强 | 模板代码多，概念多 | 对这个项目太重 |
| zustand | API 极简、按 selector 订阅、可在 React 外使用 | 生态比 Redux 小 | 最贴合 Pinia 的使用习惯 |

zustand 和 Pinia 的心智模型几乎一一对应：

| Pinia | zustand |
| --- | --- |
| `defineStore('editor', setupFn)` | `create<State>()((set, get) => ({...}))` |
| `ref` state | state 字段 |
| action 函数 | action 函数 |
| `store.blocks` | `useEditorStore((s) => s.blocks)` |
| `store.$subscribe` | `useEditorStore.subscribe` |
| 持久化插件 | 手写 subscribe 或 `persist` 中间件 |

一个反直觉的点：zustand 的 store 不需要 Provider。组件直接 import `useEditorStore` 就能用。这是因为 store 本身是一个模块级的闭包，不依赖 React 树。这也是它比 Context 更简单的原因。

---

# 7. Vue 版 / React 版逐文件对照

| 关注点 | Vue 版 | React 版 |
| --- | --- | --- |
| 组件定义 | `.vue` + `defineComponent` | `.tsx` 函数 |
| 组件渲染 | `<component :is>` | `<Widget {...props} />` |
| 状态 | `ref` / `reactive` | `useState` / zustand |
| 派生值 | `computed` | 直接计算 |
| 选中对象 | `selected` 存对象 | `selectedId` + `find` |
| 添加 | `blocks.value.push` | `set({ blocks: [...blocks, b] })` |
| 删除 | `filter` 赋值 | `filter` 后 set |
| 修改属性 | `v-model` 直接改 | `updateProp` 生成新对象 |
| 选中高亮 | `b.focus = true` | `map` 生成新 block |
| 持久化 | `watch(..., { deep: true })` | `subscribe` |
| 回调 | `emit('add', w)` | `onAdd(w)` |
| 对话框显隐 | `ref(false)` + `v-model` | `useState` + `open` / `onCancel` |
| 样式 | `<style scoped>` | `.scss` import |
| 路由 | `createRouter` + `router-view` | `createBrowserRouter` + `RouterProvider` |
| 提示 | `ElMessage` | `message` |
| 拖拽 | HTML5 三件套 | 同名事件，小驼峰 |

---

# 8. 常见坑与报错对照

| 现象 | 原因 | 解决 |
| --- | --- | --- |
| 改了数组/对象，界面不动 | 直接改原对象，React 不知道引用变了 | 用展开运算符 / `map` / `filter` 生成新引用 |
| 属性面板显示旧值 | 存了 block 对象而不是 id | 存 `selectedId`，每次 `find` 最新对象 |
| 输入框打不了字 | 只写了 `value`，没写 `onChange` | 补 `onChange` 并更新状态，或改用 `defaultValue`（非受控） |
| `onClick={fn(x)}` 导致无限渲染 | 渲染时立刻执行了函数 | 写成 `onClick={() => fn(x)}` |
| 列表状态错位 | 用 index 当 key | 用稳定 id（本项目是 `_vid`） |
| drop 不触发 | `dragover` 没 `preventDefault()` | 补上 |
| `getData` 读不到 | 在 `drop` 以外读取 | 只在 `drop` 里读 |
| 拖拽线闪烁 | `dragleave` 被子元素触发 | 判断 `relatedTarget` 是否还在容器内 |
| useEffect 请求发了两次 | 开发环境 StrictMode | 正常现象；必要时做取消/去重 |
| TS 报 `Type 'string' is not assignable to type '"text" \| "number"'` | 字面量类型被拓宽 | 注册表项结尾加 `satisfies WidgetItem` |
| TS 报 `Cannot find module '@/widgets'` | 别名没配 | 检查 `vite.config.ts` 的 alias 和 `tsconfig.app.json` 的 `paths` |
| 路由 404 | `basename` 和 `base` 不一致 | 保持 `base: '/lowcode'`，`basename` 去掉末尾斜杠 |
| 刷新后数据丢 | 没订阅或 localStorage 读失败 | 检查 `subscribe` 是否执行、`try/catch` 是否返回了空数组 |
| `message` 样式不生效 | antd 6 的 CSS-in-JS 已自动注入 | 确认没有手动引入旧版 CSS；必要时用 `App.useApp()` |

### 三个最值得记住的坑

**坑 1：在 React 里写 Vue 的思维**

```ts
// ❌ 不会触发渲染
blocks.push(createBlock(w))

// ✅
set({ blocks: [...blocks, createBlock(w)] })
```

**坑 2：把对象存进状态后继续就地修改**

```ts
// ❌
selected.props.content = '新内容'

// ✅
updateProp(selected._vid, 'content', '新内容')
```

**坑 3：把 useEffect 当成 watch 用**

```tsx
// ❌ 坏味道：为了派生数据而用 effect
const [len, setLen] = useState(0)
useEffect(() => setLen(blocks.length), [blocks])

// ✅ 直接算
const len = blocks.length
```

---

# 9. 面试准备与简历描述

## 9.1 一句话介绍

> 我用 React 19 + TypeScript + zustand + antd 重写了一个低代码页面搭建器：组件库的组件可以拖到画布，生成 JSON 数据；页面根据 JSON 动态渲染；属性面板根据组件配置自动生成表单。

## 9.2 高频问题（直接给答案）

**1. 低代码的核心思想是什么？**

页面 = 数据 + 注册表。注册表定义"支持哪些组件"，数据记录"页面上有哪些实例、每个实例配置了什么"。做页面就是改数据。

**2. 为什么实例不存组件本体，只存 widgetKey？**

组件本体只需要一份，实例可以有很多份。实例存 key，渲染时反查注册表，既能复用，也方便 JSON 序列化。

**3. React 和 Vue 的响应式有什么区别？**

Vue 用 Proxy 追踪对象属性的读写，可以直接修改对象；React 的 state 是不可变快照，必须产生新对象/新数组再 setState，React 通过引用比较决定是否更新。

**4. 为什么 selected 存 id 不存对象？**

属性更新会产生新的 block 对象。存旧对象会读到旧 props；存 id 每次从 blocks 里 find，永远是最新对象。

**5. 属性面板为什么能自动生成？**

组件注册表里带了 `props: Record<string, PropConfig>` 的"属性说明书"，面板遍历它，按 `type` 渲染 Input 或 InputNumber。

**6. zustand 和 Redux / Context 的区别？**

zustand 不需要 Provider，按 selector 订阅，API 极少；Redux 模板代码多、生态强；Context 适合低频率的依赖注入，值变化会导致所有消费者重渲染。

**7. 怎么做持久化？**

在 store 模块外 `useEditorStore.subscribe`，每次状态变化把 blocks 和 selectedId 写进 localStorage；初始化时读回来，JSON.parse 用 try/catch 兜底。

**8. React Router 7 的懒加载怎么写？**

路由项里用 `lazy: () => import('@/views/PageEditor').then((m) => ({ Component: m.default }))`，等价于 Vue 的 `component: () => import(...)`。

**9. 拖拽怎么实现？**

`dragstart` 写 `dataTransfer`，`dragover` 必须 `preventDefault` 并计算插入位置，`drop` 读数据后调用 insert / move。移动时要修正"先删后插"导致的索引偏移。

**10. 导入非法 JSON 怎么防止页面崩？**

`JSON.parse` 放在 try/catch 里；校验必须是数组，且每项含 `_vid` 和 `widgetKey`；不合法就抛错，由弹窗提示。

**11. StrictMode 为什么会让 effect 执行两次？**

开发环境下 React 故意双调用，用来暴露没有正确清理的副作用。生产环境不会。

**12. 这个项目还能怎么扩展？**

撤销/重做（命令栈）、嵌套容器组件、组件的组合与模板、接入后端保存、多人协作、组件版本管理、属性面板支持下拉/颜色等更多控件。

## 9.3 简历描述（React 版，可直接改）

```text
低代码页面搭建平台（React 19 + TypeScript + antd + zustand）
- 设计组件注册表，组件即数据，新增组件只需新增一个文件并注册
- 基于 React 19 函数组件 + Hooks 实现画布渲染、选中、属性实时联动
- 用 zustand 管理编辑器状态，通过 selector 精细订阅并持久化到 localStorage
- 实现 HTML5 拖拽：组件库拖入画布、画布内排序、拖拽指示线
- 属性面板根据组件配置自动生成表单，支持页面 JSON 导入导出与独立预览
```

---

# 10. 术语表

| 词 | 意思 |
| --- | --- |
| 函数组件 | 返回 JSX 的普通函数，React 的组件形态 |
| JSX | JavaScript 里写"类 HTML"的语法，编译后是函数调用 |
| props | 父组件传给子组件的数据/回调 |
| state | 组件内部可变的数据快照 |
| 受控组件 | 值由 state 决定、变更通过 onChange 回写的表单元素 |
| 不可变更新 | 不修改原对象，而是创建新对象/新数组 |
| Hook | 以 `use` 开头的函数，如 useState、useEffect |
| StrictMode | 开发环境双调用组件与 effect 的检查工具 |
| zustand | 轻量状态库，create + selector + subscribe |
| selector | `useStore((s) => s.xxx)`，只订阅需要的字段 |
| 注册表 | `widgetList`，平台支持的组件清单 |
| WidgetItem | 可添加组件本身（模板） |
| BlockItem | 组件在画布上的实例（成品） |
| PropConfig | 一个属性的说明书，属性面板靠它生成表单 |
| createBlock | 模板 → 实例（生成 id、抄默认值） |
| getWidget | 实例 → 模板（反查组件本体） |
| 路由懒加载 | 访问某个路由时才下载对应代码 |

---

# 11. 扩展练习：新增一个链接组件

这是最值得练的一步，因为它能验证你是否真的理解了"注册表"。

## 第 1 步：新建 `src/widgets/widget-link.tsx`

```tsx
import type { WidgetItem } from '@/widgets/index'

const DEFAULT_PROPS = {
  text: '点我打开',
  href: 'https://example.com',
} as const

interface LinkWidgetProps {
  text: string
  href: string
}

function LinkWidget({ text, href }: LinkWidgetProps) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {text}
    </a>
  )
}

export default {
  key: 'link',
  label: '链接',
  component: LinkWidget,
  props: {
    text: {
      label: '链接文字',
      type: 'text',
      defaultValue: DEFAULT_PROPS.text,
    },
    href: {
      label: '链接地址',
      type: 'text',
      defaultValue: DEFAULT_PROPS.href,
    },
  },
} satisfies WidgetItem
```

## 第 2 步：注册到 `src/widgets/index.ts`

```ts
import widgetText from './widget-text'
import widgetInput from './widget-input'
import widgetButton from './widget-button'
import widgetLink from './widget-link'

export const widgetList: WidgetItem[] = [widgetText, widgetInput, widgetButton, widgetLink]
```

## 第 3 步：什么都不用改

组件库是遍历 `widgetList` 渲染的，属性面板是遍历 `props` 渲染的，画布是通过 `getWidget` 反查的。所以新组件会自动出现在组件库、自动拥有属性表单、自动可以拖拽、自动能被导入导出。

## 第 4 步：验收

1. 左侧出现"链接"；
2. 点击后画布出现"点我打开"；
3. 属性面板有"链接文字 / 链接地址"；
4. 修改文字，画布实时变；
5. 预览页点击链接能打开新窗口。

如果这四步你都能独立完成，说明你已经掌握了这个项目的核心思想：**组件即数据，注册表驱动一切。**

---

完。建议的阅读方式是：先跑起来，然后按第 5 章的顺序把 `src/` 里的文件读一遍，最后做第 11 章的扩展练习。遇到不懂的 API，优先查 React 官方文档的 "Learn React" 部分和 antd 对应组件文档。
