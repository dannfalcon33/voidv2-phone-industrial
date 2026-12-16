/**
 * Client-side defense-in-depth hardening for production builds:
 * - Optional hostname lock via VITE_ALLOWED_HOSTS (blocks cloned static mirrors)
 * - Runtime frame-busting (defense against proxy-stripped X-Frame-Options/CSP)
 * - Protected WebGL canvas readback blocking (toDataURL / toBlob on marked 3D canvas)
 * - Context menu, drag-save, and common inspect/save shortcut deterrence
 *
 * Note: Only enforced in production (import.meta.env.PROD) so local development stays ergonomic.
 */

const LOCAL_DEV_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Verifies the current hostname against VITE_ALLOWED_HOSTS (comma-separated) when configured.
 * Example in .env.production: VITE_ALLOWED_HOSTS=voidv2.com,www.voidv2.com
 */
export function isAuthorizedHost(): boolean {
  if (!import.meta.env.PROD) return true;

  const raw = (import.meta.env.VITE_ALLOWED_HOSTS as string | undefined)?.trim();
  if (!raw) return true;

  const currentHost = window.location.hostname.toLowerCase();
  if (LOCAL_DEV_HOSTS.has(currentHost)) return true;

  const allowed = raw
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  return allowed.some((pattern) => {
    if (pattern.startsWith('*.')) {
      const suffix = pattern.slice(1); // ".example.com"
      return currentHost.endsWith(suffix) || currentHost === pattern.slice(2);
    }
    return currentHost === pattern;
  });
}

let canvasPatched = false;

/**
 * Blocks toDataURL / toBlob strictly on protected WebGL canvases (data-protected="true"),
 * leaving internal procedural 2D texture canvases completely functional.
 */
function patchProtectedCanvasReadback(): void {
  if (canvasPatched) return;
  canvasPatched = true;

  const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
  const origToBlob = HTMLCanvasElement.prototype.toBlob;

  HTMLCanvasElement.prototype.toDataURL = function (
    this: HTMLCanvasElement,
    type?: string,
    quality?: number
  ): string {
    if (this.dataset?.protected === 'true') {
      return '';
    }
    return origToDataURL.call(this, type, quality);
  };

  HTMLCanvasElement.prototype.toBlob = function (
    this: HTMLCanvasElement,
    callback: BlobCallback,
    type?: string,
    quality?: number
  ): void {
    if (this.dataset?.protected === 'true') {
      callback(null);
      return;
    }
    origToBlob.call(this, callback, type, quality);
  };
}

/**
 * Installs production-only client-side anti-cloning & IP deterrence guards.
 */
export function installClientSecurityGuard(): () => void {
  if (!import.meta.env.PROD) {
    return () => {};
  }

  // 1. Frame-busting fallback if an unauthorized proxy strips frame-ancestors headers
  if (window.self !== window.top) {
    try {
      window.top?.location.replace(window.self.location.href);
    } catch {
      document.documentElement.innerHTML = '';
    }
  }

  // 2. Lock WebGL canvas against programmatic frame dumping
  patchProtectedCanvasReadback();

  // 3. Deter context menu, drag-saving assets, and View-Source / Save-Page / DevTools shortcuts
  const onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  const onDragStart = (e: DragEvent) => {
    e.preventDefault();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    const ctrlOrMeta = e.ctrlKey || e.metaKey;

    // F12
    if (e.key === 'F12') {
      e.preventDefault();
      return;
    }

    // Ctrl/Cmd + U (View Source) or Ctrl/Cmd + S (Save Page)
    if (ctrlOrMeta && (key === 'u' || key === 's')) {
      e.preventDefault();
      return;
    }

    // Ctrl/Cmd + Shift + I / J / C (DevTools & Inspector)
    if (ctrlOrMeta && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) {
      e.preventDefault();
      return;
    }

    // macOS Cmd + Option + I / J / C / U
    if (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || key === 'u')) {
      e.preventDefault();
    }
  };

  document.addEventListener('contextmenu', onContextMenu);
  document.addEventListener('dragstart', onDragStart);
  window.addEventListener('keydown', onKeyDown, true);

  return () => {
    document.removeEventListener('contextmenu', onContextMenu);
    document.removeEventListener('dragstart', onDragStart);
    window.removeEventListener('keydown', onKeyDown, true);
  };
}
