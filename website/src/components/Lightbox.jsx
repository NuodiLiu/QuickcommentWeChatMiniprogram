import { useRef, useState } from 'react';

// 全屏看图：点击缩略图打开，左右滑动切换，点背景关闭。
export default function Lightbox({ images, index, onClose, onIndex }) {
  const startX = useRef(0);
  const [dx, setDx] = useState(0);
  if (index == null || !images || images.length === 0) return null;

  const go = (next) => {
    const n = Math.max(0, Math.min(images.length - 1, next));
    onIndex(n);
  };

  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
  };
  const onTouchMove = (e) => {
    setDx(e.touches[0].clientX - startX.current);
  };
  const onTouchEnd = () => {
    if (dx < -40) go(index + 1);
    else if (dx > 40) go(index - 1);
    setDx(0);
  };

  return (
    <div className="lb" onClick={onClose}>
      <div
        className="lb-stage"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <img className="lb-img" src={images[index]} alt="" style={{ transform: `translateX(${dx}px)` }} />
      </div>
      <div className="lb-dots">
        {images.map((_, i) => (
          <span key={i} className={'lb-dot' + (i === index ? ' on' : '')} />
        ))}
      </div>
      <div className="lb-close" onClick={onClose}>✕</div>
    </div>
  );
}
