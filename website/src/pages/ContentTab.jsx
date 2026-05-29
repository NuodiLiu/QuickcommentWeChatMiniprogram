import { useState } from 'react';
import { useStore } from '../store/storeContext.jsx';
import { actionsByTab } from '../data/actions.js';
import { genWork } from '../api/client.js';
import { launch } from '../lib/deeplink.js';
import { handoffToMiniProgram } from '../lib/handoff.js';
import { copyText } from '../lib/clipboard.js';
import { showToast } from '../lib/toast.js';
import Chips from '../components/Chips.jsx';
import PlatformCard from '../components/PlatformCard.jsx';
import FallbackModal from '../components/FallbackModal.jsx';
import Lightbox from '../components/Lightbox.jsx';

const LENGTHS = ['随机', '短', '中', '长'];

export default function ContentTab() {
  const { store, token } = useStore();
  const [services, setServices] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [length, setLength] = useState('随机');
  const [results, setResults] = useState({});
  const [fallback, setFallback] = useState(null);
  const [preview, setPreview] = useState(null); // { images, index }

  const sections = actionsByTab('content', store.enabledActions);

  const toggle = (list, setList, v) =>
    setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const setResult = (id, patch) =>
    setResults((r) => ({ ...r, [id]: { ...r[id], ...patch } }));

  const onGenerate = async (action) => {
    setResult(action.id, { status: 'generating' });
    try {
      const res = await genWork({
        t: token,
        contentType: action.contentType,
        services,
        highlights,
        length,
      });
      if (!res.ok) throw new Error(res.error || '生成失败');
      setResult(action.id, {
        status: 'ready',
        text: res.text,
        images: res.images || [],
        workId: res.workId,
      });
      const ok = await copyText(res.text);
      showToast(ok ? '已生成并复制' : '已生成');
    } catch (e) {
      setResult(action.id, { status: 'idle' });
      showToast(e.message || '生成失败，请重试');
    }
  };

  const onCopy = async (action) => {
    const r = results[action.id];
    if (!r || !r.text) return;
    const ok = await copyText(r.text);
    showToast(ok ? '文案已复制' : '复制失败');
  };

  const onPublish = async (action, result) => {
    if (action.kind === 'copy-guide') {
      const ok = await copyText(result.text);
      showToast(ok ? action.guide || '文案已复制' : '复制失败');
      return;
    }
    // text-scheme：系统浏览器直跳商家页 / 唤起 App
    const r = await launch(action, store);
    if (r === 'fallback') setFallback(action);
  };

  // 无需生成的卡（视频号）：跳自家小程序
  const onJump = (action) => handoffToMiniProgram(action, token);

  return (
    <div className="tab">
      <section className="panel">
        <div className="panel-title">选择服务/产品</div>
        <Chips options={store.services || []} selected={services} onToggle={(v) => toggle(services, setServices, v)} />
        <div className="panel-title">选择宣传点</div>
        <Chips options={store.highlights || []} selected={highlights} onToggle={(v) => toggle(highlights, setHighlights, v)} />
        <div className="panel-title">字数</div>
        <div className="seg">
          {LENGTHS.map((l) => (
            <span key={l} className={'seg-item' + (length === l ? ' on' : '')} onClick={() => setLength(l)}>
              {l}
            </span>
          ))}
        </div>
      </section>

      {sections.map(({ section, items }) => (
        <section className="group" key={section}>
          <div className="group-title">{section}</div>
          <div className="cards">
            {items.map((a) => (
              <PlatformCard
                key={a.id}
                action={a}
                result={results[a.id]}
                onGenerate={onGenerate}
                onCopy={onCopy}
                onPublish={onPublish}
                onJump={onJump}
                onPreview={(images, index) => setPreview({ images, index })}
              />
            ))}
          </div>
        </section>
      ))}

      <FallbackModal open={!!fallback} action={fallback} store={store} onClose={() => setFallback(null)} />
      <Lightbox
        images={preview && preview.images}
        index={preview && preview.index}
        onIndex={(i) => setPreview((p) => ({ ...p, index: i }))}
        onClose={() => setPreview(null)}
      />
    </div>
  );
}
