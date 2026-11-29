import React, { createContext, useCallback, useContext, useState } from 'react';
import { Icon } from './Icons';
type Toast = { id: number; message: string; type: 'success' | 'error' | 'info' };
const Ctx = createContext<(message: string, type?: Toast['type']) => void>(() => {});
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const show = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = Date.now() + Math.random(); setItems((x) => [...x, { id, message, type }]);
    window.setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 3600);
  }, []);
  return <Ctx.Provider value={show}>{children}<div className="fixed bottom-5 right-5 z-[100] flex w-[min(90vw,360px)] flex-col gap-2">{items.map((t) => <div key={t.id} role="status" className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-lg ${t.type === 'error' ? 'bg-rose-600' : t.type === 'info' ? 'bg-apex-blue' : 'bg-emerald-600'}`}><Icon name={t.type === 'error' ? 'close' : 'check'} size={17}/>{t.message}</div>)}</div></Ctx.Provider>;
}
export const useToast = () => useContext(Ctx);
