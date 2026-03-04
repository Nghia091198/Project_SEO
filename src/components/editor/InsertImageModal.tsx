import React, { useState, useRef } from 'react';

export interface InsertImageModalProps {
  open: boolean;
  onClose: () => void;
  onInsert: (url: string, alt?: string) => void;
  /** When provided, "Từ thiết bị" uploads file to Haravan and uses returned URL */
  onUploadImage?: (file: File) => Promise<string>;
}

type Tab = 'device' | 'link';

export const InsertImageModal: React.FC<InsertImageModalProps> = ({
  open,
  onClose,
  onInsert,
  onUploadImage,
}) => {
  const [tab, setTab] = useState<Tab>('link');
  const [urlInput, setUrlInput] = useState('');
  const [altInput, setAltInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setUrlInput('');
    setAltInput('');
    setError('');
    setTab('link');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleInsertLink = () => {
    const u = urlInput.trim();
    if (!u) {
      setError('Vui lòng nhập URL ảnh.');
      return;
    }
    const withProtocol = /^https?:\/\//i.test(u) ? u : `https://${u}`;
    onInsert(withProtocol, altInput.trim() || undefined);
    handleClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Chọn file ảnh (jpg, png, gif).');
      return;
    }
    if (!onUploadImage) {
      setError('Chức năng upload chưa khả dụng. Dùng "Nhập link" hoặc cấu hình Haravan.');
      return;
    }
    setUploading(true);
    try {
      const imageUrl = await onUploadImage(file);
      onInsert(imageUrl, altInput.trim() || undefined);
      handleClose();
    } catch (err: any) {
      setError(err?.message || 'Upload thất bại.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60" onClick={handleClose}>
      <div
        className="bg-[#161b22] border border-border-dark rounded-xl shadow-xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-dark">
          <h3 className="text-white font-bold">Chèn ảnh</h3>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-white rounded transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex border-b border-border-dark">
          <button
            type="button"
            onClick={() => { setTab('device'); setError(''); }}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              tab === 'device'
                ? 'text-primary border-b-2 border-primary bg-primary/5'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Từ thiết bị
          </button>
          <button
            type="button"
            onClick={() => { setTab('link'); setError(''); }}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              tab === 'link'
                ? 'text-primary border-b-2 border-primary bg-primary/5'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Nhập link
          </button>
        </div>

        <div className="p-4 space-y-4">
          {error && (
            <div className="text-red-400 text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">error</span>
              {error}
            </div>
          )}

          {/* Alt chung cho cả 2 tab */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Alt (mô tả ảnh, tốt cho SEO)</label>
            <input
              type="text"
              value={altInput}
              onChange={(e) => setAltInput(e.target.value)}
              placeholder="Mô tả ngắn cho ảnh"
              className="w-full px-3 py-2.5 bg-surface-dark border border-border-dark rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary text-sm"
            />
          </div>

          {tab === 'device' && (
            <div className="space-y-3">
              <p className="text-slate-400 text-sm">
                Ảnh sẽ được tải lên Haravan (Cấu hình → File) và chèn vào nội dung.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading || !onUploadImage}
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-surface-dark hover:bg-[#283039] border border-border-dark rounded-lg text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {uploading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin">progress_activity</span>
                    Đang tải lên...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">upload_file</span>
                    Chọn ảnh từ máy
                  </>
                )}
              </button>
              {!onUploadImage && (
                <p className="text-amber-400/90 text-xs">
                  Để chọn ảnh từ máy: vào <strong>Dashboard</strong> (sidebar trái) → chọn nguồn <strong>Haravan API</strong> → nhập <strong>Access Token</strong> (và Store domain nếu cần). Sau đó quay lại Bài viết/Trang và mở lại modal này.
                </p>
              )}
            </div>
          )}

          {tab === 'link' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">URL ảnh</label>
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleInsertLink()}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full px-3 py-2.5 bg-surface-dark border border-border-dark rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary text-sm"
                />
              </div>
              <button
                type="button"
                onClick={handleInsertLink}
                className="w-full py-2.5 px-4 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-colors"
              >
                Chèn ảnh
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
