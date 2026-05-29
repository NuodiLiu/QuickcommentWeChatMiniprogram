import { copyText } from '../lib/clipboard.js';
import { showToast } from '../lib/toast.js';

// 唤起失败 / 缺 ID 时的兜底：复制店名，引导用户手动打开对应 App。
export default function FallbackModal({ open, action, store, onClose }) {
  if (!open || !action) return null;
  const onCopy = async () => {
    const ok = await copyText(store?.shortName || store?.name || '');
    showToast(ok ? '店名已复制' : '复制失败');
  };
  return (
    <div className="mask" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">{action.name}</div>
        <div className="modal-body">
          没能直接打开。请手动打开对应 App，搜索店名「{store?.shortName || store?.name}」完成操作。
        </div>
        <div className="modal-actions">
          <button className="btn ghost" onClick={onClose}>关闭</button>
          <button className="btn" onClick={onCopy}>复制店名</button>
        </div>
      </div>
    </div>
  );
}
