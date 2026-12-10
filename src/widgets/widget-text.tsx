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
