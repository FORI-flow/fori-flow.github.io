(() => {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  const menu = document.createElement('dialog');
  menu.className = 'full-menu php-menu';
  const links = [['/', 'Главная'], ['/catalog/', 'Каталог запчастей'], ['/parts/', 'Запчасти'], ['/repair/', 'Консультация SHANTUI'], ['/about/', 'О компании'], ['/contacts/', 'Контакты'], ['/request/', 'Отправить запрос на запчасть']];
  menu.innerHTML = '<div class="menu-top"><h2>ВОСТОКТЕХЗАПЧАСТЬ</h2><button class="menu-trigger" aria-label="Закрыть меню">×</button></div><nav aria-label="Разделы сайта">' + links.map(([url, name], i) => `<a href="${url}"><small>0${i + 1}</small>${name}<span aria-hidden="true">↗︎</span></a>`).join('') + '</nav><a href="tel:+73952621226">+7 (3952) 62-12-26</a>';
  document.body.append(menu);
  const trigger = document.querySelector('.header-actions .menu-trigger');
  trigger?.setAttribute('aria-expanded', 'false');
  trigger?.addEventListener('click', () => { menu.showModal(); document.body.style.overflow = 'hidden'; trigger.setAttribute('aria-expanded', 'true'); });
  const close = () => { menu.close(); document.body.style.overflow = ''; trigger?.setAttribute('aria-expanded', 'false'); };
  menu.querySelector('button').addEventListener('click', close);
  menu.addEventListener('cancel', e => { e.preventDefault(); close(); });
  const form = document.querySelector('.request-panel form');
  if (!form) return;
  const fields = { name: 'name', phone: 'phone', machine: 'machineModel', article: 'article', quantity: 'quantity', city: 'city', description: 'description', contact: 'contact' };
  const limits = {name:120, phone:60, machine:200, article:200, city:200, description:2000, contact:200};
  Object.entries(fields).forEach(([id, name]) => { const field = form.querySelector('#' + id); field.name = name; if (limits[id]) field.maxLength = limits[id]; });
  const radios = [...form.querySelectorAll('[name="kind"]')];
  radios.forEach((radio, i) => {
    radio.value = i === 0 ? 'parts' : 'repair';
    radio.addEventListener('change', () => {
      radios.forEach(r => { r.parentElement.style.borderColor = r.checked ? '#e0ad35' : '#ffffff26'; r.parentElement.style.background = r.checked ? '#e0ad351a' : 'transparent'; });
      form.querySelector('label[for="description"]').textContent = radio.value === 'repair' ? 'Симптомы неисправности бульдозера SHANTUI' : 'Какая деталь нужна';
    });
  });
  form.querySelector('#files').name = 'files[]';
  form.insertAdjacentHTML('beforeend', '<input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true"><p class="text-sm" role="status" aria-live="polite"></p>');
  const status = form.querySelector('[role="status"]');
  const button = form.querySelector('[type="submit"]');
  const productId = new URLSearchParams(location.search).get('product');
  if (productId && /^[a-f0-9]{32}$/.test(productId)) {
    button.disabled = true;
    fetch('/api.php?action=product&id='+encodeURIComponent(productId), {cache:'no-store'}).then(async r=>{
      const p=await r.json();if(!r.ok)throw Error(p.error||'Товар недоступен');
      const hidden=document.createElement('input');hidden.type='hidden';hidden.name='product_id';hidden.value=p.id;form.append(hidden);
      form.querySelector('#machine').value=p.model||p.brand||'Уточнить применимость';
      form.querySelector('#article').value=p.article;
      form.querySelector('#description').value='Заказ из каталога: '+p.title;
      status.textContent='Купить в один клик: '+p.title+'. Оставьте имя и телефон.';
      button.disabled=false;
    }).catch(e=>{status.textContent=e.message;button.disabled=true;});
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); button.disabled = true; button.textContent = 'Отправляем…'; status.textContent = '';
    try {
      const files = [...form.querySelector('#files').files];
      if (files.length > 5 || files.some(f => f.size > 10 * 1024 * 1024)) throw Error('До 5 файлов, не больше 10 МБ каждый.');
      const session = await fetch('/api.php?action=session', { cache: 'no-store' });
      const token = await session.json();
      if (!session.ok) throw Error(token.error || 'Приём заявок временно недоступен.');
      const data = new FormData(form); data.append('csrf', token.csrf);
      const response = await fetch('/api.php?action=request', { method: 'POST', body: data });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || 'Не удалось отправить заявку.');
      status.style.color = '#f0c24e'; status.textContent = 'Спасибо! Заявка №' + result.id.slice(0, 8) + ' получена. Специалист свяжется с вами.';
      form.reset(); radios[0].dispatchEvent(new Event('change'));
    } catch (error) { status.style.color = '#fca5a5'; status.textContent = error.message || 'Ошибка соединения. Повторите попытку.'; }
    finally { button.disabled = false; button.textContent = 'Отправить запрос на запчасть'; }
  });
})();

// Analytics is loaded exclusively by privacy.js after an affirmative choice.
