/**
 * Shared helpers for inserting link/image into contentEditable.
 * Uses setTimeout so focus/selection are applied before we read them.
 */

function ensureProtocol(url: string): string {
  const t = url.trim();
  if (!t) return t;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) return t;
  return 'https://' + t;
}

function rangeInsideContainer(range: Range, container: Node): boolean {
  try {
    return container.contains(range.startContainer) && container.contains(range.endContainer);
  } catch {
    return false;
  }
}

function placeCursorAtEnd(container: HTMLDivElement) {
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  range.selectNodeContents(container);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
}

function getInsertionRange(container: HTMLDivElement, savedRange: Range | null): Range | null {
  const sel = window.getSelection();
  if (!sel) return null;
  container.focus();
  if (savedRange && rangeInsideContainer(savedRange, container)) {
    try {
      sel.removeAllRanges();
      sel.addRange(savedRange);
      return sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
    } catch {
      // fall through
    }
  }
  if (sel.rangeCount > 0) {
    const r = sel.getRangeAt(0);
    if (rangeInsideContainer(r, container)) return r;
  }
  placeCursorAtEnd(container);
  return sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
}

function fallbackAppendLink(container: HTMLDivElement, href: string, target?: string) {
  const wrap = document.createElement('p');
  const t = target === '_self' ? '_self' : '_blank';
  const rel = t === '_blank' ? ' rel="noopener noreferrer"' : '';
  wrap.innerHTML = `<a href="${href}" target="${t}"${rel}>${href}</a>`;
  container.appendChild(wrap);
}

function fallbackAppendImage(container: HTMLDivElement, src: string, alt?: string) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt ?? '';
  container.appendChild(img);
}

export function insertLinkIntoEditor(
  container: HTMLDivElement,
  url: string,
  savedRange: Range | null,
  onInput: () => void,
  target?: '_self' | '_blank'
) {
  const href = ensureProtocol(url);
  if (!href) return;
  const t = target === '_self' ? '_self' : '_blank';

  const doInsert = () => {
    try {
      if (!container.isConnected) return;
      const sel = window.getSelection();
      if (!sel) {
        fallbackAppendLink(container, href, t);
        onInput();
        return;
      }
      const range = getInsertionRange(container, savedRange);
      const a = document.createElement('a');
      a.href = href;
      a.target = t;
      if (t === '_blank') a.rel = 'noopener noreferrer';

      if (range && !range.collapsed && range.toString().trim()) {
        try {
          range.surroundContents(a);
        } catch {
          a.textContent = range.toString();
          range.deleteContents();
          range.insertNode(a);
        }
      } else if (range) {
        a.textContent = href;
        range.deleteContents();
        range.insertNode(a);
        range.collapse(false);
      } else {
        container.appendChild(a);
      }

      sel.removeAllRanges();
      const r = document.createRange();
      r.selectNodeContents(a);
      r.collapse(false);
      sel.addRange(r);
    } catch {
      fallbackAppendLink(container, href, t);
    }
    onInput();
  };

  try {
    container.focus();
  } catch {
    // ignore
  }
  setTimeout(doInsert, 0);
}

export function insertImageIntoEditor(
  container: HTMLDivElement,
  url: string,
  savedRange: Range | null,
  onInput: () => void,
  alt?: string
) {
  const src = ensureProtocol(url);
  if (!src) return;

  const doInsert = () => {
    try {
      if (!container.isConnected) return;
      const sel = window.getSelection();
      if (!sel) {
        fallbackAppendImage(container, src, alt);
        onInput();
        return;
      }
      const range = getInsertionRange(container, savedRange);
      const img = document.createElement('img');
      img.src = src;
      img.alt = alt ?? '';
      img.loading = 'lazy';

      if (range) {
        range.deleteContents();
        range.insertNode(img);
        range.collapse(false);
      } else {
        container.appendChild(img);
      }

      sel.removeAllRanges();
      const r = document.createRange();
      r.setStartAfter(img);
      r.collapse(true);
      sel.addRange(r);
    } catch {
      fallbackAppendImage(container, src, alt);
    }
    onInput();
  };

  try {
    container.focus();
  } catch {
    // ignore
  }
  setTimeout(doInsert, 0);
}

/** Tạo HTML bảng đơn giản (rows x cols) để chèn vào editor */
export function buildTableHtml(rows: number, cols: number): string {
  const r = Math.min(10, Math.max(1, rows));
  const c = Math.min(10, Math.max(1, cols));
  let html = '<table border="1" cellpadding="6" cellspacing="0" style="border-collapse: collapse; width: 100%;"><tbody>';
  for (let i = 0; i < r; i++) {
    html += '<tr>';
    for (let j = 0; j < c; j++) html += '<td><br></td>';
    html += '</tr>';
  }
  html += '</tbody></table>';
  return html;
}
