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
  // 当前拖拽悬停的位置（-1 = 没有悬停）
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
    // 放的位置
    const toIndex = dragOverIndex
    if (toIndex === -1) return

    // insert 新组件 or move 旧组件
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
          // 实例 → 注册表条目 → 组件本体
          const Widget = getWidget(b).component
          return (
            <Fragment key={b._vid}>
              {/* 拖拽线 */}
              {dragOverIndex === index && <div className="line"></div>}
              <div
                className={b.focus ? 'block focus' : 'block'}
                draggable
                onDragStart={(e) => onBlockDragStart(e, index)}
                onClick={() => onFocus(b)}
              >
                {/* 组件实体的渲染 */}
                <Widget {...b.props} />
              </div>
            </Fragment>
          )
        })}
        {/* 末端的线 */}
        {dragOverIndex === blocksLen && <div className="line"></div>}
      </div>
      <div>
        dragOverIndex: {dragOverIndex} blockslen: {blocksLen} blocks.length:{blocks.length}
      </div>
    </>
  )
}
