import { useState } from 'react';
import { useStore } from './store/storeContext.jsx';
import ShopHeader from './components/ShopHeader.jsx';
import TabBar from './components/TabBar.jsx';
import ContentTab from './pages/ContentTab.jsx';
import JumpTab from './pages/JumpTab.jsx';

export default function App() {
  const { loading, store, error } = useStore();
  const initial = window.location.hash === '#jump' ? 'jump' : 'content';
  const [tab, setTab] = useState(initial);

  const onChange = (t) => {
    setTab(t);
    window.location.hash = t;
  };

  if (loading) return <div className="center">加载中…</div>;
  if (error || !store) return <div className="center">加载失败：{error || '无门店配置'}</div>;

  return (
    <div className="app">
      <ShopHeader store={store} />
      <TabBar tab={tab} onChange={onChange} />
      {tab === 'content' ? <ContentTab /> : <JumpTab />}
      <div className="footer">内容由 AI 生成，发布前请核对真实体验</div>
    </div>
  );
}
