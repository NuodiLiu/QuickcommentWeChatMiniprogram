import { createContext, useContext, useEffect, useState } from 'react';
import { getStore } from '../api/client.js';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState({ loading: true, store: null, error: '' });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('t') || 'demo';
    getStore(token)
      .then((res) => setState({ loading: false, store: res.store, token, error: '' }))
      .catch((e) => setState({ loading: false, store: null, error: e.message || '加载失败' }));
  }, []);

  return <StoreContext.Provider value={state}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
