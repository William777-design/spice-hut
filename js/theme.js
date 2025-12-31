// Theme toggle: toggles between 'light' and 'dark', persists in localStorage, respects system preference
(function(){
  const KEY = 'theme';
  const btns = document.querySelectorAll('.theme-toggle');
  if(!btns || !btns.length) return;

  function getPreferred(){
    const stored = localStorage.getItem(KEY);
    if(stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function applyTheme(t){
    document.documentElement.setAttribute('data-theme', t);
    btns.forEach(b => {
      b.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
      b.textContent = t === 'light' ? '☀️' : '🌙';
      b.setAttribute('aria-label', t === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    });
  }

  function toggle(){
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    localStorage.setItem(KEY, next);
    applyTheme(next);
  }

  // Init
  applyTheme(getPreferred());

  // Wire buttons
  btns.forEach(b => b.addEventListener('click', toggle));

  // Respond to system preference changes if user hasn't set a preference
  if(window.matchMedia){
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    mq.addEventListener && mq.addEventListener('change', (e)=>{
      const stored = localStorage.getItem(KEY);
      if(stored) return; // user preference takes precedence
      applyTheme(e.matches ? 'light' : 'dark');
    });
  }
})();