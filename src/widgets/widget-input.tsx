import type { WidgetItem } from '@/widgets/index'

const DEFAULT_PROPS = {
  content: '请输入内容',
  size: 16,
} as const

interface InputWidgetProps {
  content: string
  size: number
}

function InputWidget({ content, size }: InputWidgetProps) {
  return <input type="text" placeholder={content} size={size} />
}

export default {
  key: 'input',
  label: '输入框',
  component: InputWidget,
  props: {
    content: {
      label: '默认文字提示',
      type: 'text',
      defaultValue: DEFAULT_PROPS.content,
    },
    size: {
      label: '输入框长度',
      type: 'number',
      defaultValue: DEFAULT_PROPS.size,
    },
  },
} satisfies WidgetItem
