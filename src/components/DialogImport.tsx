import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Button, Input, Modal, message } from 'antd'
import { useEditorStore } from '@/stores'
import './DialogImport.scss'

interface DialogImportProps {
  show: boolean
  onClose: () => void
}

export default function DialogImport({ show, onClose }: DialogImportProps) {
  const importJson = useEditorStore((s) => s.importJson)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [importText, setImportText] = useState('')

  // 关闭时清空粘贴内容，避免下次打开残留
  useEffect(() => {
    if (!show) setImportText('')
  }, [show])

  // 触发隐藏的 file input
  const triggerFileSelect = () => {
    fileInputRef.current?.click()
  }

  // 用户选完文件后触发
  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const target = e.target
    const file = target.files?.[0]
    if (!file) return

    // 校验后缀
    if (!file.name.endsWith('.json')) {
      message.error('请选择 .json 文件')
      target.value = '' // 清空，允许重选同一个文件
      return
    }

    // FileReader 读文本
    const reader = new FileReader()
    reader.onload = () => {
      const text = reader.result as string
      try {
        importJson(text)
        message.success('导入成功')
        onClose()
      } catch (err) {
        message.error(err instanceof Error ? err.message : '导入失败')
      }
    }
    reader.readAsText(file)

    // 清空 input，允许重选同一个文件
    target.value = ''
  }

  // 粘贴 JSON 导入
  const doImport = () => {
    if (!importText.trim()) {
      message.warning('请先粘贴 JSON 内容')
      return
    }
    try {
      importJson(importText)
      message.success('导入成功')
      onClose()
    } catch (err) {
      message.error(err instanceof Error ? err.message : '导入失败，请检查 JSON 格式')
    }
  }

  return (
    <Modal
      title="导入页面"
      width={500}
      open={show}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button key="ok" type="primary" onClick={doImport}>
          确定导入
        </Button>,
      ]}
    >
      <div className="import-tip">
        <Button onClick={triggerFileSelect}>📁 选择 .json 文件</Button>
        <span className="import-tip__text">或直接粘贴 JSON</span>
      </div>

      <Input.TextArea
        rows={10}
        value={importText}
        onChange={(e) => setImportText(e.target.value)}
        placeholder="粘贴 page.json 的内容"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden-file"
        onChange={onFileChange}
      />
    </Modal>
  )
}
