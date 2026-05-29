export default function TabBar({ tab, onChange }) {
  return (
    <div className="tabbar">
      <button
        className={'tabbar-item' + (tab === 'content' ? ' active' : '')}
        onClick={() => onChange('content')}
      >
        ✍️ 写评价·发种草
      </button>
      <button
        className={'tabbar-item' + (tab === 'jump' ? ' active' : '')}
        onClick={() => onChange('jump')}
      >
        🔗 关注·团购·加微信
      </button>
    </div>
  );
}
