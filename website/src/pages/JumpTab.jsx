import { useState } from 'react';
import { useStore } from '../store/storeContext.jsx';
import { actionsByTab } from '../data/actions.js';
import { launch } from '../lib/deeplink.js';
import { handoffToMiniProgram } from '../lib/handoff.js';
import PlatformCard from '../components/PlatformCard.jsx';
import FallbackModal from '../components/FallbackModal.jsx';

export default function JumpTab() {
  const { store, token } = useStore();
  const [fallback, setFallback] = useState(null);
  const sections = actionsByTab('jump', store.enabledActions);

  const onJump = async (action) => {
    if (action.kind === 'wechat-action') {
      handoffToMiniProgram(action, token);
      return;
    }
    const r = await launch(action, store);
    if (r === 'fallback') setFallback(action);
  };

  return (
    <div className="tab">
      {sections.map(({ section, items }) => (
        <section className="group" key={section}>
          <div className="group-title">{section}</div>
          <div className="grid">
            {items.map((a) => (
              <PlatformCard key={a.id} action={a} onJump={onJump} />
            ))}
          </div>
        </section>
      ))}
      <FallbackModal open={!!fallback} action={fallback} store={store} onClose={() => setFallback(null)} />
    </div>
  );
}
