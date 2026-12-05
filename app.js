const language = document.documentElement.lang;
const isEnglish = language === 'en';
const translate = (ru, en) => isEnglish ? en : ru;
const languageSwitch = document.querySelector('.language-switch');
function updateLanguageLink() {
  const url = new URL(languageSwitch.getAttribute('href'), location.href);
  url.hash = location.hash;
  languageSwitch.href = url.pathname + url.hash;
}
updateLanguageLink();
window.addEventListener('hashchange', updateLanguageLink);

const contactUrl = 'https://t.me/FORI_FLL';

function telegramDraft(message) {
  return contactUrl + '?text=' + encodeURIComponent(message);
}

document.querySelectorAll('[data-draft]').forEach((link) => {
  link.href = telegramDraft(link.dataset.draft);
});

document.querySelectorAll('.service-item').forEach((item) => {
  const service = item.querySelector('.service-trigger strong').textContent;
  item.querySelector('.service-body a').href = telegramDraft(translate(
    'Артём, здравствуйте! Хочу обсудить услугу «' + service + '».',
    "Hi Artem! I'd like to discuss this service: " + service + '.',
  ));
});

const cases = {
  vtz: {
    preview: 'work/vtz/index.html',
    description: translate('Сайт «ВостокТехЗапчасть» для поставщика запчастей к спецтехнике. Реализовал готовый каталог товаров и админ-панель для его управления.', 'A website for VostokTechZapchast, a machinery parts supplier. Built the product catalog and an administration panel to manage it.'),
    features: [translate('Готовый каталог запчастей и карточки товаров', 'Complete parts catalog and product pages'), translate('Админ-панель для управления каталогом', 'Administration panel for managing the catalog'), translate('Адаптация меню, текста и карточек для телефона', 'Mobile navigation, typography, and cards')],
    benefit: translate('Для клиента — каталог и понятный путь к подбору запчасти. Для владельца — управление товарами через админ-панель.', 'Customers can browse parts and find how to request a match. The owner can manage products through the admin panel.'),
  },
  refformat: {
    benefit: translate("Пациент может познакомиться с услугами и врачами, посмотреть модель зуба и пройти демонстрационный выбор времени.", "Visitors can explore services and doctors, interact with the tooth model, and try the booking flow."),
    preview: 'work/refformat/index.html?v=original',
    description: translate('Демо сайта стоматологии с записью на приём. Расписание в проекте демонстрационное.', "A dental clinic website demo with online booking and a sample schedule."),
    features: [translate('Интерактивный 3D-элемент на первом экране', "Interactive 3D model on the home screen"), translate('Выбор врача и свободного времени', "Doctor and time-slot selection"), translate('Админ-панель для заявок, записей и расписания врачей', "Admin dashboard for inquiries, appointments, and doctors’ schedules")],
  },
  apartment: {
    benefit: translate("Квартиры собраны в одном каталоге: можно изучить варианты, открыть карточку и попробовать сценарий бронирования.", "Visitors can compare apartments in one catalog, inspect a listing, and try the booking flow."),
    preview: 'work/apartment/index.html',
    description: translate('Концепт сайта посуточной аренды квартир с интерактивной сценой. Бронирование работает в режиме демо.', "A short-stay apartment rental concept with an interactive 3D scene and a booking demo."),
    features: [translate('Интерактивные 3D-здания', "Interactive 3D buildings"), translate('Каталог и карточки квартир', "Apartment catalog and listing pages"), translate('Форма бронирования без отправки данных', "Booking form that keeps entries local")],
  },
  baikal: {
    benefit: translate("Программа, фотографии и отзывы помогают составить представление о поездке до обращения за подробностями.", "The itinerary, photos, and reviews help visitors understand the trip before they inquire."),
    preview: 'work/baikal/index.html',
    description: translate('Сайт тура по Байкалу, где можно изучить программу, посмотреть отзывы и полистать открытки.', "A Lake Baikal tour website with an itinerary, reviews, and a postcard gallery."),
    features: [translate('Страница с программой тура', "Tour itinerary page"), translate('Отзывы из Telegram', "Reviews from Telegram"), translate('Горизонтальная галерея открыток с поддержкой свайпа', "Swipeable postcard gallery")],
  },
  semka: {
    benefit: translate("Фотографии остаются в центре внимания: можно познакомиться со стилем автора и рассмотреть серии работ.", "The photographs take center stage so visitors can explore the photographer\u2019s style and series."),
    preview: 'work/semka/index.html',
    description: translate('Сайт-портфолио фотографа Семёна. В центре сайта — серии снимков и способы их просмотра.', "A photography portfolio for Semyon, built around photo series and different ways to explore them."),
    features: [translate('Галерея работ', "Photo gallery"), translate('Анимированная фотолента', "Animated photo ribbon"), translate('Адаптивная версия для телефона', "Responsive mobile layout")],
  },
};

const filters = [...document.querySelectorAll('[data-filter]')];
const projects = [...document.querySelectorAll('[data-category]')];
const filterStatus = document.querySelector('#filter-status');
const dialog = document.querySelector('#case-dialog');
const caseTitle = document.querySelector('#case-title');
const caseType = document.querySelector('#case-type');
const caseImage = document.querySelector('#case-image');
const caseDescription = document.querySelector('#case-description');
const caseFeatures = document.querySelector('#case-features');
const caseContact = document.querySelector('#case-contact');

const search = document.querySelector('#project-search');
const sort = document.querySelector('#project-sort');
const listing = document.querySelector('.projects');
const listHeader = document.querySelector('.list-header');
const views = [...document.querySelectorAll('[name="view"]')];
const previous = document.querySelector('#previous-case');
const next = document.querySelector('#next-case');
const titleOf = (project) => project.querySelector('strong').textContent;
const featuredProject = projects.find((project) => project.querySelector('[data-case="vtz"]'));
let visibleProjects = projects;
let currentCase = 0;
let caseSequence = [];
const caseBody = dialog.querySelector('.dialog-body');
const previewFrame = document.querySelector('#case-frame');
const previewButton = document.querySelector('#case-demo');
const overviewButton = document.querySelector('#case-overview');
let previewUrl;

function setCaseView(preview) {
  overviewButton.setAttribute('aria-pressed', String(!preview));
  previewButton.setAttribute('aria-pressed', String(preview));
  dialog.classList.toggle('showing-preview', preview);
  previewFrame.hidden = !preview;
  caseImage.hidden = preview;
  caseBody.hidden = preview;
  if (preview && previewFrame.getAttribute('src') !== previewUrl) previewFrame.src = previewUrl;
  if (!preview) previewFrame.removeAttribute('src');
}

overviewButton.addEventListener('click', () => setCaseView(false));
previewButton.addEventListener('click', () => setCaseView(true));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function reportOverlay() {
  document.dispatchEvent(new CustomEvent('fori:overlay', { detail:Boolean(document.querySelector('dialog[open]')) }));
}


const galleryDetails = document.querySelector('.gallery-details');
const galleryType = document.querySelector('#gallery-type');
const galleryTitle = document.querySelector('#gallery-title');
const galleryDescription = document.querySelector('#gallery-description');
const galleryFeatures = document.querySelector('#gallery-features');
const galleryOpen = document.querySelector('#gallery-open');
const galleryPrevious = document.querySelector('#gallery-prev');
const galleryNext = document.querySelector('#gallery-next');
const gallery = document.querySelector('.work-gallery');
const gallerySelector = document.querySelector('.gallery-selector');
const galleryProjects = document.querySelector('#gallery-projects');
const galleryNav = document.querySelector('.gallery-nav');
const galleryScreen = document.querySelector('.gallery-screen');
const galleryFrame = document.querySelector('#gallery-frame');
const screenName = document.querySelector('#screen-name');
let screenUrl;
let screenCover;
function loadGalleryCover(){if(galleryVisible&&screenCover)screenViewport.style.setProperty('--cover','url("'+screenCover+'")');}
let livePreviewRequested=false;
let galleryUnloadTimer;
const screenViewport = galleryFrame.parentElement;
const deviceButtons = [...document.querySelectorAll('[data-device]')];

function fitScreen() {
  const phone = galleryScreen.classList.contains('phone-preview');
  const width = screenViewport.clientWidth;
  const height = screenViewport.clientHeight;
  const scale = phone ? Math.min(width / 390, height / 760) : width / 1120;
  galleryFrame.style.setProperty('--frame-scale', scale);
  galleryFrame.style.setProperty('--frame-offset', phone ? (width - 390 * scale) / 2 + 'px' : '0px');
}
new ResizeObserver(fitScreen).observe(screenViewport);
deviceButtons.forEach((button) => button.addEventListener('click', () => {
  deviceButtons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
  livePreviewRequested=true;
  galleryScreen.classList.toggle('phone-preview', button.dataset.device === 'phone');
  fitScreen();
  loadGalleryFrame();
}));

galleryFrame.addEventListener('load', () => {
  if (galleryFrame.getAttribute('src') === screenUrl) galleryScreen.classList.add('frame-ready');
});
function loadGalleryFrame() {
  if (!livePreviewRequested || !galleryVisible || !screenUrl || dialog.open || galleryFrame.getAttribute('src') === screenUrl) return;
  if(window.foriMotion?.scrolling){window.foriMotion.whenIdle(loadGalleryFrame);return;}
  galleryScreen.classList.remove('frame-ready');
  galleryFrame.src = screenUrl;
}
let galleryVisible = false;
new IntersectionObserver(([entry]) => {
  galleryVisible = entry.isIntersecting;
  clearTimeout(galleryUnloadTimer);
  if(galleryVisible){loadGalleryCover();loadGalleryFrame();}
  else galleryUnloadTimer=setTimeout(()=>{if(galleryVisible)return;galleryFrame.removeAttribute('src');galleryScreen.classList.remove('frame-ready');livePreviewRequested=false;galleryScreen.classList.remove('phone-preview');deviceButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.device==='desktop')));},800);
}, { rootMargin: '100px' }).observe(gallery);
let galleryIndex = 0;

function updateGallery() {
  const active = visibleProjects[galleryIndex];
  visibleProjects.forEach((project, index) => {
    const position = (index - galleryIndex + visibleProjects.length) % visibleProjects.length;
    project.style.setProperty('--position', position);
    project.toggleAttribute('data-current', project === active);
    project.inert = !listing.classList.contains('list-view') && position !== 0;
  });
  const showScreen = Boolean(active) && !listing.classList.contains('list-view');
  galleryScreen.hidden = !showScreen;
  if (!showScreen) {
    screenUrl = undefined;
    galleryFrame.removeAttribute('src');
  }
  [...galleryProjects.children].forEach((button, index) => {
    button.setAttribute('aria-pressed', String(index === galleryIndex));
  });
  if (!active) return;
  const button = active.querySelector('[data-case]');
  const project = cases[button.dataset.case];
  const selectedTitle = titleOf(active);
  const changed = galleryTitle.textContent !== selectedTitle;
  galleryTitle.textContent = selectedTitle;
  if (showScreen) {
    screenName.textContent = selectedTitle;
    screenCover=button.querySelector('img').dataset.src;
    if(galleryVisible)loadGalleryCover();
    screenUrl = button.dataset.case === 'semka' ? project.preview + '?cover=1' : project.preview;
    if (galleryVisible) loadGalleryFrame();
  }
  galleryType.textContent = button.querySelector('.type').textContent;
  galleryDescription.textContent = project.description;
  document.querySelector('#gallery-benefit').textContent = project.benefit;
  galleryFeatures.replaceChildren(...project.features.map((feature) => {
    const item = document.createElement('li');
    item.textContent = feature;
    return item;
  }));
  if (changed && showScreen && !reduceMotion.matches) {
    const copy = galleryDetails.querySelector('.gallery-copy');
    [galleryScreen, copy].forEach((element) => {
      element.getAnimations().forEach((animation) => animation.cancel());
      element.animate([{ opacity: .35, translate: '0 12px' }, { opacity: 1, translate: '0 0' }],
        { duration: 520, easing: 'cubic-bezier(.18,.7,.25,1)' });
    });
  }
  galleryPrevious.disabled = galleryNext.disabled = visibleProjects.length < 2;
}

const galleryWipe = document.createElement('div');
galleryWipe.className = 'gallery-wipe';
galleryWipe.setAttribute('aria-hidden', 'true');
gallery.append(galleryWipe);
let galleryTransition;
async function selectGallery(index) {
  if (galleryTransition || index === galleryIndex || !visibleProjects[index]) return;
  if (reduceMotion.matches) { galleryIndex = index; updateGallery(); return; }
  galleryTransition = galleryWipe.animate([{ transform:'translateX(-104%)' }, { transform:'translateX(0)' }],
    { duration:260, easing:'cubic-bezier(.5,0,.6,1)', fill:'forwards' });
  try {
    await galleryTransition.finished;
    galleryIndex = Math.min(index, visibleProjects.length - 1);
    updateGallery();
    const cover = galleryTransition;
    galleryTransition = galleryWipe.animate([{ transform:'translateX(0)' }, { transform:'translateX(104%)' }],
      { duration:650, easing:'cubic-bezier(.16,.7,.2,1)', fill:'forwards' });
    cover.cancel();
    await galleryTransition.finished;
  } catch {
    // Changing the filter cancels the current wipe.
  } finally { galleryTransition?.cancel(); galleryTransition = undefined; }
}
function moveGallery(step) {
  if (visibleProjects.length > 1) selectGallery((galleryIndex + step + visibleProjects.length) % visibleProjects.length);
}

galleryPrevious.addEventListener('click', () => moveGallery(-1));
galleryNext.addEventListener('click', () => moveGallery(1));
gallery.addEventListener('keydown', (event) => {
  if (!gallery.classList.contains('has-stack') || visibleProjects.length < 2) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    moveGallery(event.key === 'ArrowLeft' ? -1 : 1);
    if (event.target.closest('.projects')) galleryOpen.focus({ preventScroll: true });
  }
});
let swipeStart;
listing.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch') swipeStart = [event.clientX, event.clientY];
});
listing.addEventListener('pointercancel', () => { swipeStart = undefined; });
listing.addEventListener('pointerup', (event) => {
  if (!swipeStart || event.pointerType !== 'touch') return;
  const dx = event.clientX - swipeStart[0];
  const dy = event.clientY - swipeStart[1];
  swipeStart = undefined;
  if (!gallery.classList.contains('has-stack') || Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
  const suppressClick = (click) => click.stopPropagation();
  listing.addEventListener('click', suppressClick, { capture: true, once: true });
  setTimeout(() => listing.removeEventListener('click', suppressClick, true), 0);
  moveGallery(dx < 0 ? 1 : -1);
});
galleryOpen.addEventListener('click', () => {
  caseSequence = visibleProjects;
  showCase(galleryIndex);
});

function updateCatalog() {
  galleryTransition?.cancel();
  const category = filters.find((filter) => filter.getAttribute('aria-pressed') === 'true').dataset.filter;
  const query = search.value.trim().toLocaleLowerCase(language);
  const ordered = [...projects];
  if (sort.value === 'title') ordered.sort((a, b) => titleOf(a).localeCompare(titleOf(b), language));
  visibleProjects = ordered.filter((project) => {
    const button = project.querySelector('[data-case]');
    const description = cases[button.dataset.case].description;
    return (category === 'all' || project.dataset.category === category) &&
      (titleOf(project) + ' ' + button.querySelector('.type').textContent + ' ' + description)
        .toLocaleLowerCase(language).includes(query);
  });
  const isList = views.find((view) => view.checked).value === 'list';
  if(isList)visibleProjects.forEach(project=>{const img=project.querySelector('img');if(!img.getAttribute('src'))img.src=img.dataset.src;});
  listing.classList.toggle('list-view', isList);
  gallery.classList.toggle('has-stack', !isList && Boolean(visibleProjects.length));
  galleryDetails.hidden = isList || !visibleProjects.length;
  gallerySelector.hidden = galleryDetails.hidden;
  galleryNav.hidden = galleryDetails.hidden || visibleProjects.length < 2;
  galleryProjects.replaceChildren(...visibleProjects.map((project, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button outline';
    button.textContent = titleOf(project);
    button.addEventListener('click', () => {
      selectGallery(index);
    });
    return button;
  }));
  listHeader.hidden = !isList || !visibleProjects.length;
  ordered.forEach((project) => {
    project.hidden = !visibleProjects.includes(project);
    listing.append(project);
  });
  galleryIndex = Math.max(0, visibleProjects.indexOf(featuredProject));
  updateGallery();
  filterStatus.classList.toggle('sr-only', Boolean(visibleProjects.length));
  filterStatus.textContent = visibleProjects.length ? translate('Найдено проектов: ' + visibleProjects.length, visibleProjects.length + (visibleProjects.length === 1 ? ' project found' : ' projects found')) :
    translate('Проекты не найдены. Попробуйте другой запрос или категорию.', "No projects found. Try a different search or category.");
}

filters.forEach((button) => {
  button.addEventListener('click', () => {
    filters.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
    updateCatalog();
  });
});
search.addEventListener('input', updateCatalog);
sort.addEventListener('change', updateCatalog);
views.forEach((view) => view.addEventListener('change', updateCatalog));

const burn = dialog.querySelector('.case-burn');
const caseContent = dialog.querySelector('.case-content');
const closeCase = dialog.querySelector('form button');
let burnAnimation;

function renderCase(index) {
  currentCase = index;
  const button = caseSequence[index].querySelector('[data-case]');
  const project = cases[button.dataset.case];
  previewUrl = project.preview;
  previewButton.hidden = !previewUrl;
  if (previewFrame.getAttribute('src') !== previewUrl) previewFrame.removeAttribute('src');
  setCaseView(Boolean(previewUrl));
  caseTitle.textContent = titleOf(caseSequence[index]);
  caseContact.href = telegramDraft(translate(
    'Артём, здравствуйте! Посмотрел кейс «' + caseTitle.textContent + '» и хочу обсудить похожий проект.',
    "Hi Artem! I saw " + caseTitle.textContent + " and would like to discuss a similar project.",
  ));
  document.querySelector('#case-name').textContent = caseTitle.textContent;
  dialog.setAttribute('aria-label', caseTitle.textContent);
  caseType.textContent = button.querySelector('.type').textContent;
  caseImage.src=button.querySelector('img').dataset.src;
  caseDescription.textContent = project.description;
  document.querySelector('#case-benefit').textContent = project.benefit;
  caseFeatures.replaceChildren(...project.features.map((feature) => {
    const item = document.createElement('li');
    item.textContent = feature;
    return item;
  }));
  if ((index === 0 && document.activeElement === previous) ||
      (index === caseSequence.length - 1 && document.activeElement === next)) closeCase.focus();
  previous.disabled = index === 0;
  next.disabled = index === caseSequence.length - 1;
  previous.title = previous.disabled ? '' : titleOf(caseSequence[index - 1]);
  next.title = next.disabled ? '' : titleOf(caseSequence[index + 1]);
  previewFrame.title = previewButton.textContent + ' ' + caseTitle.textContent;
  caseContent.scrollTop = 0;
}

async function showCase(index, direction = 1) {
  if (burnAnimation || !caseSequence[index]) return;
  const opening = !dialog.open;
  if (opening) {
    galleryScreen.classList.remove('frame-ready');
    galleryFrame.removeAttribute('src');
    renderCase(index);
    dialog.showModal();
    reportOverlay();
    closeCase.focus({ preventScroll: true });
  }
  if (reduceMotion.matches || !burn.animate) {
    if (!opening) renderCase(index);
    return;
  }

  // The opaque layer hides the content swap. Its torn edge then uncovers the case.
  burn.hidden = false;
  burn.classList.toggle('reverse', direction < 0);
  const travel = direction < 0 ? '-116%' : '116%';
  const approach = direction < 0 ? '116%' : '-116%';
  caseContent.inert = true;
  try {
    if (!opening) {
      burnAnimation = burn.animate([{ translate: approach + ' 0' }, { translate: '0 0' }],
        { duration: 240, easing: 'ease-in', fill: 'forwards' });
      await burnAnimation.finished;
      renderCase(index);
    }
    const cover = burnAnimation;
    burnAnimation = burn.animate([{ translate: '0 0' }, { translate: travel + ' 0' }],
      { duration: 780, easing: 'cubic-bezier(.38,.05,.23,1)', fill: 'both' });
    cover?.cancel();
    await burnAnimation.finished;
  } catch {
    // Closing the dialog cancels the transition.
  } finally {
    burn.hidden = true;
    burnAnimation?.cancel();
    burnAnimation = undefined;
    caseContent.inert = false;
  }
}

dialog.addEventListener('close', () => {
  reportOverlay();
  burnAnimation?.cancel();
  previewFrame.removeAttribute('src');
  setCaseView(false);
  if (galleryVisible) loadGalleryFrame();
});

projects.forEach((project) => {
  project.querySelector('button').addEventListener('click', () => {
    caseSequence = visibleProjects;
    showCase(caseSequence.indexOf(project));
  });
});
previous.addEventListener('click', () => showCase(currentCase - 1, -1));
next.addEventListener('click', () => showCase(currentCase + 1, 1));
updateCatalog();

const hero = document.querySelector('.hero');
const sky = hero.querySelector('.hero-sky');
const skyContext = sky.getContext('2d');
if (skyContext) {
  const stars = Array.from({ length: 250 }, (_, index) => {
    const x = Math.random();
    const y = index < 95
      ? .84 - x * .65 + (Math.random() + Math.random() - 1) * .28
      : Math.random();
    return { x, y, depth: Math.random(), alpha: .14 + Math.random() * .65 };
  });
  const target = { x: 0, y: 0 };
  const offset = { x: 0, y: 0 };
  let pointer;
  let meteor;
  let frame = 0;
  let width = 0;
  let height = 0;

  function draw(time) {
    frame = 0;
    offset.x += (target.x - offset.x) * .12;
    offset.y += (target.y - offset.y) * .12;
    skyContext.clearRect(0, 0, width, height);
    for (const star of stars) {
      const x = star.x * width + offset.x * star.depth;
      const y = star.y * height + offset.y * star.depth;
      const proximity = pointer ? Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 125) : 0;
      const radius = .45 + star.depth ** 3 * .95 + proximity * 1.65;
      skyContext.globalAlpha = Math.min(1, star.alpha + proximity * .65);
      skyContext.fillStyle = star.depth > .7 ? '#5a8963' : '#729a78';
      skyContext.beginPath();
      skyContext.arc(x, y, radius, 0, Math.PI * 2);
      skyContext.fill();
      if (star.depth > .97) {
        skyContext.globalAlpha *= .46;
        skyContext.fillRect(x - radius * 2.6, y - .3, radius * 5.2, .6);
        skyContext.fillRect(x - .3, y - radius * 2.6, .6, radius * 5.2);
      }
    }
    skyContext.globalAlpha = 1;
    if (meteor) {
      const progress = Math.max(0, Math.min(1, (time - meteor.start) / 1050));
      const x = meteor.x + meteor.direction * width * .37 * progress;
      const y = meteor.y + height * .22 * progress;
      const tailX = x - meteor.direction * Math.min(175, width * .33);
      const tailY = y - 66;
      const trail = skyContext.createLinearGradient(tailX, tailY, x, y);
      trail.addColorStop(0, '#6fdb9500');
      trail.addColorStop(.72, '#71d69abf');
      trail.addColorStop(1, '#effff3');
      skyContext.globalAlpha = Math.sin(progress * Math.PI) ** .65;
      skyContext.strokeStyle = trail;
      skyContext.lineWidth = 2.5;
      skyContext.beginPath();
      skyContext.moveTo(tailX, tailY);
      skyContext.lineTo(x, y);
      skyContext.stroke();
      skyContext.fillStyle = '#eaffef';
      skyContext.beginPath();
      skyContext.arc(x, y, 2.6, 0, Math.PI * 2);
      skyContext.fill();
      skyContext.globalAlpha = 1;
      if (progress === 1) meteor = undefined;
    }
    if (meteor || Math.hypot(target.x - offset.x, target.y - offset.y) > .15) scheduleSky();
  }

  function scheduleSky() {
    if (!frame&&!window.foriMotion?.scrolling&&!document.hidden) frame = requestAnimationFrame(draw);
  }

  function skyPoint(event) {
    const bounds = sky.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  function releaseSky() {
    pointer = undefined;
    target.x = target.y = 0;
    scheduleSky();
  }

  function shoot(point) {
    if (reduceMotion.matches || !width || !height) return;
    meteor = { ...point, direction: point.x > width * .57 ? -1 : 1, start: performance.now() };
    scheduleSky();
  }

  document.addEventListener('fori:scroll',event=>{if(event.detail){cancelAnimationFrame(frame);frame=0;}else if(meteor||pointer)scheduleSky();});
  hero.addEventListener('pointermove', (event) => {
    if (reduceMotion.matches || event.pointerType === 'touch' || !width || !height) return;
    pointer = skyPoint(event);
    target.x = (pointer.x / width - .5) * 64;
    target.y = (pointer.y / height - .5) * 48;
    scheduleSky();
  }, { passive: true });
  hero.addEventListener('pointerleave', releaseSky);
  hero.addEventListener('click', (event) => {
    if (!event.target.closest('a, button') && window.getSelection()?.isCollapsed) shoot(skyPoint(event));
  });
  function updateSkyMotion() {
    if (!reduceMotion.matches) return;
    meteor = undefined;
    offset.x = offset.y = 0;
    releaseSky();
  }
  reduceMotion.addEventListener('change', updateSkyMotion);
  updateSkyMotion();

  new ResizeObserver(([entry]) => {
    if(width===entry.contentRect.width&&height===entry.contentRect.height)return;
    ({ width, height } = entry.contentRect);
    const density = Math.min(devicePixelRatio, 2);
    sky.width = Math.ceil(width * density);
    sky.height = Math.ceil(height * density);
    skyContext.setTransform(density, 0, 0, density, 0, 0);
    scheduleSky();
  }).observe(sky);
}

if (!reduceMotion.matches) hero.classList.add('hero-enter');

const masthead = document.querySelector('.masthead');
const menuToggle = document.querySelector('.portfolio-menu-toggle');
const siteMenu = document.querySelector('#portfolio-menu');
const menuPanel = siteMenu.querySelector('.portfolio-menu-panel');
const sectionLinks = [...siteMenu.querySelectorAll('nav a')];
let menuOpening = [];
let menuClosing = false;

menuToggle.addEventListener('click', () => {
  const button = menuToggle.getBoundingClientRect();
  siteMenu.showModal();
  reportOverlay();
  menuToggle.setAttribute('aria-expanded', 'true');
  if (reduceMotion.matches || !siteMenu.animate) return;

  const bounds = siteMenu.getBoundingClientRect();
  const x = button.left + button.width / 2 - bounds.left;
  const y = button.top + button.height / 2 - bounds.top;
  const reach = Math.hypot(Math.max(x, bounds.width - x), Math.max(y, bounds.height - y));
  const aperture = (radius) => 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)';
  const ease = 'cubic-bezier(.2,.72,.24,1)';
  menuOpening = [
    siteMenu.animate([{ clipPath: aperture(0) }, { clipPath: aperture(reach + 4) }],
      { duration: 780, easing: ease, fill: 'backwards' }),
    ...sectionLinks.map((link, index) => link.animate([{ opacity:0, transform:'translateY(50px) rotate(2deg)' }, { opacity:1, transform:'none' }], { duration:650, delay:180 + index * 75, easing:ease, fill:'backwards' })),
    siteMenu.querySelector('.menu-sky').animate([{ opacity:0, transform:'scale(.65) rotate(-18deg)' }, { opacity:1, transform:'scale(1) rotate(0deg)' }], { duration:1100, delay:140, easing:ease, fill:'backwards' }),
    menuPanel.animate([{ translate: '0 14px', opacity: .15 }, { translate: '0 0', opacity: 1 }],
      { duration: 510, delay: 95, easing: ease, fill: 'backwards' }),
  ];
});

async function closeMenu(afterClose) {
  if (!siteMenu.open || menuClosing) return;
  menuClosing = true;
  if (!reduceMotion.matches && siteMenu.animate) {
    const clipPath = getComputedStyle(siteMenu).clipPath;
    const panelStyle = getComputedStyle(menuPanel);
    const { opacity, translate } = panelStyle;
    menuOpening.forEach((animation) => animation.cancel());
    const timing = { duration: 280, easing: 'cubic-bezier(.4,0,.45,1)', fill: 'both' };
    const fade = siteMenu.animate([{ opacity: 1, clipPath }, { opacity: 0, clipPath }], timing);
    const move = menuPanel.animate([{ translate, opacity }, { translate: '0 10px', opacity: 0 }], timing);
    await Promise.allSettled([fade.finished, move.finished]);
    siteMenu.close();
    fade.cancel();
    move.cancel();
  } else {
    siteMenu.close();
  }
  menuToggle.setAttribute('aria-expanded', 'false');
  menuClosing = false;
  afterClose?.();
}

siteMenu.addEventListener('close', reportOverlay);
siteMenu.querySelector('[data-menu-close]').addEventListener('click', () => closeMenu());
siteMenu.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeMenu();
});
sectionLinks.forEach((link) => link.addEventListener('click', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  closeMenu(() => {
    const section = document.querySelector(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    if (location.hash === link.hash) section.scrollIntoView();
    else location.hash = link.hash;
  });
}));

const services = [...document.querySelectorAll('.service-trigger')];
services.forEach((button) => button.addEventListener('click', () => {
  const activate = button.getAttribute('aria-expanded') !== 'true';
  services.forEach((service) => {
    const expanded = service === button && activate;
    service.setAttribute('aria-expanded', String(expanded));
    document.getElementById(service.getAttribute('aria-controls')).inert = !expanded;
  });
}));

// Preserve native details semantics while animating both opening and closing.
document.querySelectorAll('.service-list details').forEach((item, index) => {
  const question = item.querySelector('summary');
  const answer = document.createElement('div');
  answer.className = 'faq-answer';
  answer.id = 'faq-answer-' + index;
  [...item.childNodes].filter(node => node !== question).forEach(node => answer.append(node));
  item.append(answer);
  question.setAttribute('aria-controls', answer.id);
  let expanded = item.open;
  let heightAnimation, textAnimation, revision = 0;
  function sync() {
    question.setAttribute('aria-expanded', String(expanded));
    answer.inert = !expanded;
  }
  function settle() {
    revision++;
    heightAnimation?.cancel(); textAnimation?.cancel();
    heightAnimation = textAnimation = undefined;
    item.open = expanded;
    item.style.removeProperty('overflow');
    sync();
  }
  sync();
  question.addEventListener('click', event => {
    event.preventDefault();
    const startHeight = item.getBoundingClientRect().height;
    const startOpacity = item.open ? getComputedStyle(answer).opacity : '0';
    expanded = !expanded;
    const currentRevision = ++revision;
    heightAnimation?.cancel(); textAnimation?.cancel();
    sync();
    if (reduceMotion.matches || !item.animate) { settle(); return; }
    item.style.overflow = 'clip';
    item.open = true;
    const border = parseFloat(getComputedStyle(item).borderTopWidth) + parseFloat(getComputedStyle(item).borderBottomWidth);
    const endHeight = expanded ? item.getBoundingClientRect().height : question.getBoundingClientRect().height + border;
    heightAnimation = item.animate([{height:startHeight + 'px'}, {height:endHeight + 'px'}],
      {duration:520, easing:'cubic-bezier(.2,.72,.2,1)', fill:'both'});
    textAnimation = answer.animate([{opacity:startOpacity, transform:expanded?'translateY(8px)':'translateY(0)'},
      {opacity:expanded?'1':'0', transform:expanded?'translateY(0)':'translateY(-5px)'}],
      {duration:expanded?420:250, easing:'ease-out', fill:'both'});
    heightAnimation.finished.then(() => { if(currentRevision === revision) settle(); }).catch(() => {});
  });
  item.addEventListener('toggle', () => { if (!heightAnimation) {expanded=item.open;sync();} });
  let faqWidth=window.innerWidth;
  window.addEventListener('resize',()=>{if(innerWidth!==faqWidth){faqWidth=innerWidth;settle();}});
  reduceMotion.addEventListener('change', settle);
});

const pageSections = sectionLinks.map((link) => document.querySelector(link.hash));
if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('revealed');
      reveal.unobserve(target);
    });
  }, { threshold: .08 });
  document.querySelectorAll('.key-heart-copy > *, .bridge-copy > *, .wall-heading, .section-top, .services-heading, .service-item, .service-list details, .process h2, .steps li, .faq-title, .about > div, .project-contact > div')
    .forEach((element) => {
      element.classList.add('reveal');
      if (element.matches('.steps li')) element.style.setProperty('--reveal-delay', (Array.from(element.parentElement.children).indexOf(element) % 2) * 100 + 'ms');
      if (element.matches('.service-list details')) element.style.setProperty('--reveal-delay', Array.from(element.parentElement.children).indexOf(element) * 110 + 'ms');
      reveal.observe(element);
    });
}
let sectionFrame=0,sectionPositions=[],pageEnd=0,positionsDirty=true,currentSection;
function updateCurrentSection(){
  sectionFrame=0;
  if(positionsDirty){sectionPositions=pageSections.map(section=>({section,top:section.getBoundingClientRect().top+scrollY}));pageEnd=document.documentElement.scrollHeight;positionsDirty=false;}
  const current=scrollY+innerHeight>=pageEnd-4 ? pageSections.at(-1) : sectionPositions.filter(item=>item.top<=scrollY+125).at(-1)?.section;
  if(current===currentSection)return;
  currentSection=current;
  sectionLinks.forEach(link=>{if(current&&link.hash==='#'+current.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
}
function scheduleSectionUpdate(){if(!sectionFrame)sectionFrame=requestAnimationFrame(updateCurrentSection);}
function updateSectionGeometry(){positionsDirty=true;scheduleSectionUpdate();}
window.addEventListener('scroll',scheduleSectionUpdate,{passive:true});
window.addEventListener('resize',updateSectionGeometry);
new ResizeObserver(updateSectionGeometry).observe(document.querySelector('main'));
updateCurrentSection();

// Read-only diagnostics are opt-in and never transmitted.
if (new URLSearchParams(location.search).has('profile')) {
  const output = document.createElement('output'); output.id = 'motion-profile'; output.hidden = true; document.body.append(output);
  let previousFrame = 0, windowStart = 0, intervals = [], longTasks = [], scrollEvents = 0, shifts = [];
  const history = [];
  window.addEventListener('scroll', () => scrollEvents++, {passive:true});
  if (typeof PerformanceObserver !== 'undefined') {
    if (PerformanceObserver.supportedEntryTypes.includes('longtask')) new PerformanceObserver(list => longTasks.push(...list.getEntries().map(entry => Math.round(entry.duration)))).observe({type:'longtask',buffered:false});
    if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) new PerformanceObserver(list => shifts.push(...list.getEntries().filter(entry => !entry.hadRecentInput).map(entry => ({value:entry.value,source:entry.sources?.[0]?.node?.className || ''})))).observe({type:'layout-shift',buffered:false});
  }
  function sampleFrame(now) {
    if (!document.hidden) {
      if (previousFrame && now-previousFrame < 1000) intervals.push(now-previousFrame);
      if (!windowStart) windowStart=now;
      if(now-windowStart>=3000 && intervals.length) {
        const sorted=[...intervals].sort((a,b)=>a-b);
        const report={width:innerWidth,scrollEvents,samples:intervals.length,medianMs:+sorted[Math.floor(sorted.length*.5)].toFixed(1),p95Ms:+sorted[Math.floor(sorted.length*.95)].toFixed(1),maxFrameMs:+sorted.at(-1).toFixed(1),framesOver33ms:intervals.filter(value=>value>33).length,framesOver50ms:intervals.filter(value=>value>50).length,longTasks:longTasks.length,maxLongTaskMs:Math.max(0,...longTasks),layoutShift:+shifts.reduce((sum,entry)=>sum+entry.value,0).toFixed(5),shiftSources:[...new Set(shifts.map(entry=>entry.source))]};
        output.dataset.resources=JSON.stringify(performance.getEntriesByType('resource').map(entry=>({url:new URL(entry.name).pathname,bytes:entry.encodedBodySize,transfer:entry.transferSize,type:entry.initiatorType,status:entry.responseStatus||0})));
        output.textContent=JSON.stringify(report);history.push(report);if(history.length>20)history.shift();output.dataset.history=JSON.stringify(history);
        intervals=[];longTasks=[];scrollEvents=0;shifts=[];windowStart=now;
      }
      previousFrame=now;
    }else{previousFrame=0;windowStart=0;intervals=[];longTasks=[];scrollEvents=0;shifts=[];}
    requestAnimationFrame(sampleFrame);
  }
  requestAnimationFrame(sampleFrame);
}
