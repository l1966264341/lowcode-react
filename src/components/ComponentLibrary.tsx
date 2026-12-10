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
