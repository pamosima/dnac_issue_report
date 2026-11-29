(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var pref = 'dark';
  try {
    var stored = localStorage.getItem('bits-theme');
    if (stored === 'light' || stored === 'dark' || stored === 'system') pref = stored;
  } catch {
    // Storage can be blocked; fall back to the default theme.
  }
  var theme =
    pref === 'system'
      ? matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
      : pref;
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-theme-pref', pref);
})();
