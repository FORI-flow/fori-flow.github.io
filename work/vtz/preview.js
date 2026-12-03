const banner = document.createElement('p');
banner.className = 'portfolio-preview-note';
banner.textContent = 'Просмотр сайта из портфолио FORI · Заявки здесь не отправляются';
document.body.prepend(banner);
const trigger = document.querySelector('.header-actions .menu-trigger');
if (trigger) {
  const menu = document.createElement('dialog');
  menu.className = 'vtz-preview-menu';
  const base = new URL(document.querySelector('script[src$="preview.js"]').src).href.replace(/preview\.js$/, '');
  menu.innerHTML = '<button type="button" class="vtz-close">Закрыть меню</button><nav aria-label="Разделы сайта"></nav>';
  for (const [path, title] of [['', 'Главная'], ['parts/', 'Запчасти'], ['repair/', 'Консультация'], ['about/', 'О компании'], ['contacts/', 'Контакты']]) {
    const link = document.createElement('a');
    link.href = base + path;
    link.textContent = title;
    menu.querySelector('nav').append(link);
  }
  document.body.append(menu);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.addEventListener('click', () => { menu.showModal(); trigger.setAttribute('aria-expanded', 'true'); });
  menu.querySelector('button').addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'));
}
document.querySelectorAll('[data-reveal], [data-scroll]').forEach(element => element.classList.add('visible', 'is-visible'));
