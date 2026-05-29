// 两种形态：
//  - 内容型 (needsGen)：生成文案 → 展示 + 复制 + 去发布
//  - 跳转型：整卡点击直接跳
export default function PlatformCard({ action, result, onGenerate, onCopy, onPublish, onJump, onPreview }) {
  if (!action.needsGen) {
    return (
      <button className="card jump" onClick={() => onJump(action)}>
        <span className="card-icon">{action.icon}</span>
        <span className="card-name">{action.name}</span>
      </button>
    );
  }

  const status = (result && result.status) || 'idle';

  return (
    <div className={'card content status-' + status}>
      <div className="card-head">
        <span className="card-icon">{action.icon}</span>
        <span className="card-name">{action.name}</span>
      </div>

      {status === 'idle' && (
        <button className="btn sm" onClick={() => onGenerate(action)}>
          生成{action.contentType}
        </button>
      )}

      {status === 'generating' && <div className="card-loading">生成中…</div>}

      {status === 'ready' && (
        <>
          <div className="card-text" onClick={() => onCopy(action)}>
            {result.text}
          </div>
          {result.images && result.images.length > 0 && (
            <>
              <div className="card-imgs">
                {result.images.map((src, i) => (
                  <img key={i} src={src} alt="" onClick={() => onPreview && onPreview(result.images, i)} />
                ))}
              </div>
              <div className="imgs-hint">点击看大图，长按可保存到相册</div>
            </>
          )}
          <div className="card-btns">
            <button className="btn ghost sm" onClick={() => onCopy(action)}>复制</button>
            <button className="btn ghost sm" onClick={() => onGenerate(action)}>换一条</button>
            <button className="btn sm" onClick={() => onPublish(action, result)}>
              {action.kind === 'copy-guide' ? '复制并去发' : /publish$/.test(action.id) ? '去发布' : '去' + action.name}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
