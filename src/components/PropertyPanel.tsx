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
      {/* 组件名 */}
      <div className="prop-item">当前：{currentWidget.label}</div>

      {/* 遍历"属性说明书"，自动生成表单 */}
      {Object.entries(currentWidget.props).map(([key, config]) => (
        <div className="prop-item" key={key}>
          {/* 属性名 */}
          <label>{config.label}</label>

          {/* 属性配置表单：受控输入 + 写回 store */}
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

      {/* 删除组件实体 */}
      <Button danger onClick={() => onDel(selectedBlock._vid)}>
        删除
      </Button>
    </div>
  )
}
