const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* Tema claro e escuro */
const toggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  root.dataset.theme = theme;
  toggle.setAttribute('aria-label', theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro');
  themeColor.content = theme === 'dark' ? '#141518' : '#ffc20e';
}
applyTheme(root.dataset.theme);

toggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('tema', next); } catch { /* armazenamento bloqueado: vale só nesta visita */ }
  if (!document.startViewTransition || reducedMotion.matches) return applyTheme(next);

  // O novo tema se abre a partir do botão.
  const box = toggle.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  root.style.setProperty('--x', `${x}px`);
  root.style.setProperty('--y', `${y}px`);
  root.style.setProperty('--r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  document.startViewTransition(() => applyTheme(next));
});

/* Sem escolha salva, acompanha o sistema */
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
  let saved = null;
  try { saved = localStorage.getItem('tema'); } catch { /* idem */ }
  if (!saved) applyTheme(event.matches ? 'dark' : 'light');
});

/* Diagrama: fica no quadro inicial até aparecer na tela.
   Sem JavaScript ou com movimento reduzido, mostra direto o estado final. */
if (!reducedMotion.matches) {
  const player = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-playing');
      player.unobserve(target);
    }
  }, { rootMargin: '0px 0px -30% 0px' });

  document.querySelectorAll('[data-animate]').forEach((element) => {
    element.classList.add('is-armed');
    player.observe(element);
  });

  const flow = document.querySelector('.flow');
  const replay = flow.querySelector('.replay');
  replay.hidden = false;
  replay.addEventListener('click', () => {
    flow.classList.remove('is-armed');
    void flow.offsetWidth; // reinicia as animações CSS
    flow.classList.add('is-armed', 'is-playing');
  });
}

/* Marca no menu a seção que está na tela */
const links = new Map([...document.querySelectorAll('.site-header nav a')].map((link) => [link.hash.slice(1), link]));
const sections = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    const link = links.get(target.id);
    if (isIntersecting) link?.setAttribute('aria-current', 'true');
    else link?.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -54% 0px' });
document.querySelectorAll('main > section').forEach((section) => sections.observe(section));

/* E-mail montado só no clique: o endereço não fica escrito no HTML nem inteiro aqui */
const emailStatus = document.querySelector('.email-status');
const emailAddress = () => [['christiangca', 'dev'].join('.'), ['gmail', 'com'].join('.')].join('\u0040');

document.querySelector('[data-email="enviar"]').addEventListener('click', () => {
  const address = emailAddress();
  emailStatus.textContent = `Se o programa de e-mail não abrir, escreva para ${address}`;
  location.href = `mailto:${address}`;
});

document.querySelector('[data-email="copiar"]').addEventListener('click', async () => {
  const address = emailAddress();
  try {
    await navigator.clipboard.writeText(address);
    emailStatus.textContent = `E-mail copiado: ${address}`;
  } catch {
    emailStatus.textContent = `Copie o endereço: ${address}`;
  }
});
