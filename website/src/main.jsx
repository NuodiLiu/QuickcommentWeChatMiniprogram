import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { StoreProvider } from './store/storeContext.jsx';
import './styles/app.css';

// rem 适配：root = 屏宽/7.5（375 屏 → 1rem=50px），最大锁到 480 宽。
// 全屏宽 = 7.5rem。写 CSS 时 rem 值 = rpx/100（沿用小程序 rpx 数值，如 28rpx → 0.28rem）。
function setRem() {
  const w = Math.min(document.documentElement.clientWidth || 375, 480);
  document.documentElement.style.fontSize = w / 7.5 + 'px';
}
setRem();
window.addEventListener('resize', setRem);
window.addEventListener('orientationchange', setRem);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);
