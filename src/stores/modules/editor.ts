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
    // 如果读到了空字符串，直接当成 null 返回
    return id && id !== '' ? id : null
  } catch {
    return null
  }
}

interface EditorState {
  // 组件实体集
  blocks: BlockItem[]
  // 被选中实例的 id（选中对象由 blocks 派生）
  selectedId: string | null
  // 强制/切换选中
  onFocus: (focusBlock: BlockItem, certain?: boolean) => void
  // 添加组件实体
  addBlock: (w: WidgetItem) => void
  // 删除组件
  delBlock: (_vid: string) => void
  // 清空组件
  clearBlocks: () => void
  // 拖拽插入新组件
  onDragInsert: (widgetKey: string, to: number) => void
  // 拖拽移动组件实体
  onDragMove: (from: number, to: number) => void
  // 属性面板修改属性
  updateProp: (_vid: string, key: string, value: string | number) => void
  // 导入 JSON
  importJson: (blocksJson: string) => void
}

export const useEditorStore = create<EditorState>()((set, get) => ({
  blocks: loadBlocks(),
  selectedId: loadSelected(),

  // 组件实体被选中
  onFocus: (focusBlock, certain = false) => {
    // 传入 certain 为 true，强迫聚焦；否则（包括不传值）实现聚焦切换
    const focusState = certain || !focusBlock.focus

    set((state) => ({
      blocks: state.blocks.map((b) => ({
        ...b,
        focus: b._vid === focusBlock._vid ? focusState : false,
      })),
      selectedId: focusState ? focusBlock._vid : null,
    }))
  },

  // 添加组件实体
  addBlock: (w) => {
    const b = createBlock(w)
    set((state) => ({ blocks: [...state.blocks, b] }))
    get().onFocus(b)
  },

  // 删除组件
  delBlock: (_vid) => {
    set((state) => ({
      blocks: state.blocks.filter((b) => b._vid !== _vid),
      selectedId: null,
    }))
  },

  // 清空组件
  clearBlocks: () => {
    set({ blocks: [], selectedId: null })
  },

  // 拖拽功能：插入新组件
  onDragInsert: (widgetKey, to) => {
    const newWidget = widgetList.find((w) => w.key === widgetKey)
    if (!newWidget) return
    const b = createBlock(newWidget)
    const next = [...get().blocks]
    next.splice(to, 0, b)
    set({ blocks: next })
    get().onFocus(b)
  },

  // 移动组件实体
  onDragMove: (from, to) => {
    // 删
    const next = [...get().blocks]
    const [moveItem] = next.splice(from, 1)
    if (!moveItem) return

    // 增
    const toIndex = to > from ? to - 1 : to
    next.splice(toIndex, 0, moveItem)
    set({ blocks: next })
    get().onFocus(moveItem, true)
  },

  // 属性面板写回
  updateProp: (_vid, key, value) => {
    set((state) => ({
      blocks: state.blocks.map((b) =>
        b._vid === _vid ? { ...b, props: { ...b.props, [key]: value } } : b,
      ),
    }))
  },

  // 导入 JSON 文件
  importJson: (blocksJson) => {
    const newBlocks: unknown = JSON.parse(blocksJson)
    if (!judgeBlocks(newBlocks)) throw new Error('格式错误')

    set({ blocks: newBlocks as BlockItem[], selectedId: null })
  },
}))

// 判断是否为组件实体群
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
