const trigger = document.querySelector('.header-actions .menu-trigger');
if (trigger) {
  const menu = document.createElement('dialog');
  menu.className = 'vtz-preview-menu';
  const base = new URL(document.querySelector('script[src*="preview.js"]').src).href.split('preview.js')[0];
  menu.innerHTML = '<button type="button" class="vtz-close">Закрыть меню</button><nav aria-label="Разделы сайта"></nav>';
  for (const [path, title] of [['', 'Главная'], ['parts/', 'Запчасти'], ['repair/', 'Консультация'], ['about/', 'О компании'], ['contacts/', 'Контакты']]) {
    const link = document.createElement('a');
    link.href = base + path;
    link.textContent = title;
    menu.querySelector('nav').append(link);
  }
  document.body.append(menu);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.addEventListener('click', () => { menu.showModal(); trigger.setAttribute('aria-expanded', 'true'); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) menu.animate([{opacity:0,transform:'translateY(-28px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.16,.7,.2,1)'}); });
  menu.querySelector('button').addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'));
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => {
    if (!isIntersecting) return;
    target.classList.remove('vtz-pending');
    target.animate([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}], {duration:750,easing:'cubic-bezier(.16,.7,.2,1)'});
    reveal.unobserve(target);
  }), {threshold:.05});
  document.querySelectorAll('.reveal, .service-tile, .hero h1').forEach(element => {element.classList.add('vtz-pending');reveal.observe(element);});
}
