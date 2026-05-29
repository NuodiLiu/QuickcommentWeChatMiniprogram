const DEFAULT_SLOGAN = '感谢光临 🐾 花 10 秒帮我们点个好评吧～';

export default function ShopHeader({ store }) {
  if (!store) return null;
  return (
    <div className="shop">
      <div className="shop-name">{store.name}</div>
      <div className="shop-slogan">{store.slogan || DEFAULT_SLOGAN}</div>
    </div>
  );
}
