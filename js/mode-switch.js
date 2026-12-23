// Automatic, light or dark, for any app whose colours are written as light-dark(). See references/dark-mode.md.
// Load it in <head> before the styles and without defer, so that the page never flashes in the wrong one:
//   <script src="mode-switch.js" data-key="app-mode"></script>
// Put the switch where the app keeps its settings, in the app's own language:
//   <mode-switch label="Appearance" auto="Auto" light="Light" dark="Dark"></mode-switch>
// Automatic follows data-theme on <html> if the host sets it (claude.ai does), otherwise the device.
// A choice stands as data-mode on <html> and is remembered in this browser under data-key.
// Code that paints colours itself (canvas, charts) paints again on window 'modechange'; event.detail.dark says which.
{
  const root = document.documentElement, key = document.currentScript?.dataset.key || 'app-mode', device = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { const m = localStorage.getItem(key); return m === 'light' || m === 'dark' ? m : ''; } catch { return ''; } };
  const put = m => { if (m) root.dataset.mode = m; else delete root.dataset.mode; };
  const isDark = () => { const m = root.dataset.mode || root.dataset.theme; return m === 'dark' || (m !== 'light' && device.matches); };
  const mark = el => { for (const b of el.querySelectorAll('button')) b.setAttribute('aria-pressed', b.value === (root.dataset.mode || '')); };
  let was;
  const tell = () => { document.querySelectorAll('mode-switch').forEach(mark); if (isDark() !== was) { was = isDark(); dispatchEvent(new CustomEvent('modechange', { detail: { dark: was } })); } };

  put(saved()); was = isDark();
  device.addEventListener('change', tell);
  new MutationObserver(tell).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-mode'] });
  addEventListener('storage', e => { if (e.key === key || e.key === null) put(saved()); });     // the app is open in a second tab

  // An element of its own, so it still works after the app has drawn its page again.
  customElements.define('mode-switch', class extends HTMLElement {
    connectedCallback() {
      if (this.firstChild) return mark(this);
      this.setAttribute('role', 'group'); this.setAttribute('aria-label', this.getAttribute('label') || 'Appearance');
      for (const [value, word] of [['', 'auto'], ['light', 'light'], ['dark', 'dark']]) {
        const b = document.createElement('button'); b.type = 'button'; b.value = value; b.textContent = this.getAttribute(word) || word[0].toUpperCase() + word.slice(1);
        b.onclick = e => { e.stopPropagation(); put(value); try { if (value) localStorage.setItem(key, value); else localStorage.removeItem(key); } catch { /* private window: it holds until the page closes */ } };
        this.append(b);
      }
      mark(this);
    }
  });
}
