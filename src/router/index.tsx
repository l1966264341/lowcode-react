import { createBrowserRouter, Navigate } from 'react-router-dom'

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Navigate to="/editor" replace />,
    },
    {
      path: '/editor',
      // 路由级代码分割：和 Vue 的 () => import(...) 一个意思
      lazy: () => import('@/views/PageEditor').then((m) => ({ Component: m.default })),
    },
    {
      path: '/preview',
      lazy: () => import('@/views/PagePreview').then((m) => ({ Component: m.default })),
    },
  ],
  {
    // import.meta.env.BASE_URL 末尾带 /，React Router 的 basename 不需要
    basename: import.meta.env.BASE_URL.replace(/\/$/, ''),
  },
)
