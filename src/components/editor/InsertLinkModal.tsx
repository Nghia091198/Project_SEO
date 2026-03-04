import React, { useState } from 'react';

export interface InsertLinkModalProps {
  open: boolean;
  onClose: () => void;
  onInsert: (url: string, target: '_self' | '_blank') => void;
}

export const InsertLinkModal: React.FC<InsertLinkModalProps> = ({ open, onClose, onInsert }) => {
  const [url, setUrl] = useState('');
  const [target, setTarget] = useState<'_self' | '_blank'>('_blank');
  const [error, setError] = useState('');

  const reset = () => {
    setUrl('');
    setTarget('_blank');
    setError('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleInsert = () => {
    const u = url.trim();
    if (!u) {
      setError('Vui lòng nhập URL.');
      return;
    }
    const withProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(u) ? u : `https://${u}`;
    onInsert(withProtocol, target);
    handleClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60" onClick={handleClose}>
      <div
        className="bg-[#161b22] border border-border-dark rounded-xl shadow-xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-dark">
          <h3 className="text-white font-bold">Chèn liên kết</h3>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-white rounded transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-4 space-y-4">
          {error && (
            <div className="text-red-400 text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">error</span>
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && handleInsert()}
              placeholder="https://example.com"
              className="w-full px-3 py-2.5 bg-surface-dark border border-border-dark rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Mở link</label>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value as '_self' | '_blank')}
              className="w-full px-3 py-2.5 bg-surface-dark border border-border-dark rounded-lg text-white focus:outline-none focus:border-primary text-sm"
            >
              <option value="_blank" className="bg-[#161b22]">Tab/cửa sổ mới (_blank)</option>
              <option value="_self" className="bg-[#161b22]">Cùng trang (_self)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleInsert}
            className="w-full py-2.5 px-4 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-colors"
          >
            Chèn link
          </button>
        </div>
      </div>
    </div>
  );
};
