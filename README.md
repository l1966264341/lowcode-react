# mini-react-lowcode

低代码平台（React 版），是 https://github.com/l1966264341/lowcode （Vue3 版）的等价重写。

技术栈：**React 19 + TypeScript + Vite 8 + antd 6 + zustand 5 + React Router 7**。

## 启动

```sh
npm install
npm run dev
```

打开 http://localhost:5173/lowcode/editor

## 构建

```sh
npm run build
npm run preview
```

## 和 Vue 版的对照

| Vue3 版 | React 版 |
| --- | --- |
| 页面组件 | 函数组件 |
| `<template>` | JSX |
| `ref` / `reactive` | `useState` / zustand |
| `computed` | 直接计算 / `useMemo` |
| `watch` | `useEffect` / `store.subscribe` |
| `emit` | 父组件传下来的回调函数 |
| `v-model` | 受控组件 `value + onChange` |
| Pinia | zustand |
| vue-router | React Router 7 |
| Element Plus | antd 6 |

## 学习文档

面向 Vue 开发者的完整教程见 [TUTORIAL.md](./TUTORIAL.md)。
