import type { WidgetItem } from '@/widgets/index'

const DEFAULT_PROPS = {
  content: '按钮',
  width: 50,
  height: 30,
} as const

interface ButtonWidgetProps {
  content: string
  width: number
  height: number
}

function ButtonWidget({ content, width, height }: ButtonWidgetProps) {
  return <button style={{ width: `${width}px`, height: `${height}px` }}>{content}</button>
}

export default {
  key: 'button',
  label: '按钮',
  component: ButtonWidget,
  props: {
    content: {
      label: '按钮内容',
      type: 'text',
      defaultValue: DEFAULT_PROPS.content,
    },
    width: {
      label: '按钮宽度',
      type: 'number',
      defaultValue: DEFAULT_PROPS.width,
    },
    height: {
      label: '按钮高度',
      type: 'number',
      defaultValue: DEFAULT_PROPS.height,
    },
  },
} satisfies WidgetItem
