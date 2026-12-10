import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Layout, message } from 'antd'
import CanvasDesign from '@/components/CanvasDesign'
import ComponentLibrary from '@/components/ComponentLibrary'
import PropertyPanel from '@/components/PropertyPanel'
import DialogImport from '@/components/DialogImport'
import { useEditorStore } from '@/stores'
import './PageEditor.scss'

export default function PageEditor() {
  const navigate = useNavigate()

  const blocks = useEditorStore((s) => s.blocks)
  const selectedId = useEditorStore((s) => s.selectedId)
  const addBlock = useEditorStore((s) => s.addBlock)
  const onFocus = useEditorStore((s) => s.onFocus)
  const onDragInsert = useEditorStore((s) => s.onDragInsert)
  const onDragMove = useEditorStore((s) => s.onDragMove)
  const delBlock = useEditorStore((s) => s.delBlock)
  const clearBlocks = useEditorStore((s) => s.clearBlocks)

  // 从 blocks 里派生当前选中实例（等价于 Vue 版 store 里的 selected）
  const selected = blocks.find((b) => b._vid === selectedId) ?? null

  // JSON 文件导入弹窗
  const [showDialog, setShowDialog] = useState(false)

  // 导出为 JSON 文件
  const exportJson = () => {
    // blocks -> json -> blob -> url
    const blocksJson = JSON.stringify(blocks)
    const blockBlob = new Blob([blocksJson], { type: 'application/json' })
    const url = URL.createObjectURL(blockBlob)

    // 创建 a 标签 -> a 指向 url 并给文件取名 -> 点击链接
    const a = document.createElement('a')
    a.href = url
    a.download = '组件实例群.json'
    a.click()
    // 释放内存
    URL.revokeObjectURL(url)

    message.success('导出成功')
  }

  return (
    <>
      <Layout className="editor">
        {/* 顶部工具栏 */}
        <Layout.Header className="editor-header">
          <h1 className="editor-title">低代码平台</h1>
          <div className="editor-tools">
            <Button size="small" type="primary" onClick={() => navigate('/preview')}>
              预览
            </Button>
            <Button size="small" onClick={() => setShowDialog(!showDialog)}>
              导入
            </Button>
            <Button size="small" onClick={exportJson}>
              导出
            </Button>
            <Button size="small" danger onClick={clearBlocks}>
              清空
            </Button>
          </div>
        </Layout.Header>

        {/* 主体三栏 */}
        <Layout className="editor-body">
          <Layout.Sider width={220} theme="light" className="editor-aside">
            <ComponentLibrary onAdd={addBlock} />
          </Layout.Sider>

          <Layout.Content className="editor-main">
            <CanvasDesign
              blocks={blocks}
              onFocus={onFocus}
              onDragInsert={onDragInsert}
              onDragMove={onDragMove}
            />
          </Layout.Content>

          <Layout.Sider width={280} theme="light" className="editor-aside">
            <PropertyPanel selectedBlock={selected} onDel={delBlock} />
          </Layout.Sider>
        </Layout>
      </Layout>

      {/* 弹窗组件 */}
      <DialogImport show={showDialog} onClose={() => setShowDialog(false)} />
    </>
  )
}
