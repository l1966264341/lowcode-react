import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/stores'
import { getWidget } from '@/widgets'
import './PagePreview.scss'

export default function PagePreview() {
  const navigate = useNavigate()
  const blocks = useEditorStore((s) => s.blocks)

  return (
    <div id="preview-container">
      <div id="canvas">
        {blocks.map((b) => {
          // 实例 → 注册表条目 → 组件本体
          const Widget = getWidget(b).component
          return (
            <div key={b._vid} className="block">
              {/* 组件实体的渲染 */}
              <Widget {...b.props} />
            </div>
          )
        })}
      </div>

      <div className="btn-container">
        <button onClick={() => navigate('/')}>返回主页</button>
        <button>测试按钮</button>
      </div>
    </div>
  )
}
