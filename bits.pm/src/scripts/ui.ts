type ThemePref = 'dark' | 'light' | 'system';

const STORAGE_KEY = 'bits-theme';
const THEME_ORDER: readonly ThemePref[] = ['dark', 'light', 'system'];
const mq = matchMedia('(prefers-color-scheme: light)');

function currentPref(): ThemePref {
  const value = document.documentElement.getAttribute('data-theme-pref');
  return value === 'light' || value === 'system' ? value : 'dark';
}

function applyTheme(pref: ThemePref): void {
  const root = document.documentElement;
  const theme = pref === 'system' ? (mq.matches ? 'light' : 'dark') : pref;
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-theme-pref', pref);
}

function describeTheme(button: HTMLElement): void {
  const pref = currentPref();
  const next = THEME_ORDER[(THEME_ORDER.indexOf(pref) + 1) % THEME_ORDER.length] ?? 'dark';
  button.setAttribute('aria-label', `Theme: ${pref}. Switch to ${next}.`);
  button.setAttribute('title', `Theme: ${pref}`);
}

function initTheme(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (!button) return;
  describeTheme(button);
  button.addEventListener('click', () => {
    const next =
      THEME_ORDER[(THEME_ORDER.indexOf(currentPref()) + 1) % THEME_ORDER.length] ?? 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable; the choice then applies to this page view only.
    }
    applyTheme(next);
    describeTheme(button);
  });
  mq.addEventListener('change', () => {
    if (currentPref() === 'system') applyTheme('system');
  });
}

function initNav(): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  const nav = document.getElementById('primary-nav');
  if (!toggle || !nav) return;
  const desktop = matchMedia('(min-width: 64rem)');

  const setOpen = (open: boolean): void => {
    nav.dataset['open'] = String(open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  setOpen(false);

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  nav.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
  });
  desktop.addEventListener('change', () => setOpen(false));
}

function initCopyButtons(): void {
  document.querySelectorAll<HTMLPreElement>('.prose-bits pre').forEach((pre) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-code';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code to clipboard');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(
          pre.querySelector('code')?.textContent ?? pre.textContent ?? '',
        );
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy failed';
      }
      setTimeout(() => (button.textContent = 'Copy'), 2000);
    });
    pre.append(button);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-copy-url]').forEach((button) => {
    const label = button.textContent;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset['copyUrl'] ?? location.href);
        button.textContent = 'Link copied';
      } catch {
        button.textContent = 'Copy failed';
      }
      setTimeout(() => (button.textContent = label), 2000);
    });
  });
}

initTheme();
initNav();
initCopyButtons();
