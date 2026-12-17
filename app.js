const header = document.querySelector('.site-header');
const menuLayer = document.querySelector('.menu-layer');
const burger = document.querySelector('.burger');
const panel = document.querySelector('.menu-panel');
const closeButton = panel.querySelector('.menu-close');
function setMenu(open) {
  menuLayer.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open));
  menuLayer.setAttribute('aria-hidden', String(!open));
  menuLayer.inert = !open;
  header.inert = open;
  document.querySelector('main').inert = open;
  if (open) closeButton.focus();
  else burger.focus();
}
burger.addEventListener('click', () => setMenu(true));
closeButton.addEventListener('click', () => setMenu(false));
menuLayer.querySelector('.menu-backdrop').addEventListener('click', () => setMenu(false));
panel.querySelectorAll('.menu-nav a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (!menuLayer.classList.contains('is-open')) return;
  if (event.key === 'Escape') { event.preventDefault(); setMenu(false); }
  if (event.key === 'Tab') {
    const items = [...panel.querySelectorAll('a[href],button:not([disabled])')].filter(el => el.getClientRects().length);
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

function initSlider(slider) {
  const track = slider.querySelector(".cards-slider__track");
  const section = slider.closest(".section");

  const previousButton = section?.querySelector(".slider-button--prev");
  const nextButton = section?.querySelector(".slider-button--next");
  const currentElement = section?.querySelector(".slider-progress__current");
  const totalElement = section?.querySelector(".slider-progress__total");
  const progressElement = section?.querySelector(".slider-progress__line span");

  if (!track) return;

  const slides = Array.from(track.children);

  if (!slides.length) return;

  const formatNumber = (number) => {
    return String(number).padStart(2, "0");
  };

  const getGap = () => {
    const styles = window.getComputedStyle(track);

    return parseFloat(styles.columnGap || styles.gap) || 0;
  };

  const getStep = () => {
    return slides[0].getBoundingClientRect().width + getGap();
  };

  const getCurrentIndex = () => {
    return Math.min(
      slides.length - 1,
      Math.max(0, Math.round(track.scrollLeft / getStep())),
    );
  };

  const getVisibleSlides = () => {
    const sliderWidth = track.getBoundingClientRect().width;
    return Math.max(1, Math.round(sliderWidth / getStep()));
  };

  const updateSlider = () => {
    const currentIndex = getCurrentIndex();
    const visibleSlides = getVisibleSlides();
    const lastStartIndex = Math.max(0, slides.length - visibleSlides);
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 3;
    const total = 13;
    const current = Math.min(total, Math.floor(currentIndex / 2) + 1);
    const progress = atEnd ? 1 : current / total;

    if (currentElement) {
      currentElement.textContent = formatNumber(atEnd ? total : current);
    }

    if (totalElement) {
      totalElement.textContent = formatNumber(total);
    }

    if (progressElement) {
      progressElement.style.transform = `scaleX(${progress})`;
    }

    if (previousButton) {
      previousButton.disabled = currentIndex <= 0;
    }

    if (nextButton) {
      nextButton.disabled = atEnd;
    }
  };

  const moveSlider = (direction) => {
    track.scrollBy({
      left: getStep() * direction,
      behavior: "smooth",
    });
  };

  previousButton?.addEventListener("click", () => {
    moveSlider(-1);
  });

  nextButton?.addEventListener("click", () => {
    moveSlider(1);
  });

  track.addEventListener("scroll", updateSlider, {
    passive: true,
  });

  window.addEventListener("resize", updateSlider);

  updateSlider();
}

document.querySelectorAll("[data-slider]").forEach(initSlider);

function handleHeaderScroll() {
  if (!header) return;

  if (document.body.classList.contains("standalone-page") || window.scrollY > 20) {
    header.classList.add("is-scrolled");
  } else {
    header.classList.remove("is-scrolled");
  }
}

window.addEventListener("scroll", handleHeaderScroll, { passive: true });
handleHeaderScroll();

const dialog=document.querySelector('#booking'), content=document.querySelector('#flow-content'); let opener;
function show(){if(!dialog.open)dialog.showModal(); content.querySelector('h2')?.focus();}
const tr=(uk,ru)=>language==='ru'?ru:uk;
function renderFlow(kicker,title,body,actions){
  content.innerHTML=`<header class="flow-heading"><p class="section-kicker">${kicker}</p><h2 tabindex="-1" id="flow-title">${title}</h2></header><div class="flow-body">${body}</div><footer class="flow-actions">${actions}</footer>`;
  show();
}
const BOOKING_URL = 'https://script.google.com/macros/s/AKfycbzvn_mqeGVeEXL6AtVviW1A5R0JSzVXz4x5WLmiFSz9_e2Dwnow8PWzSxPeWKuL-PwM/exec';
function bookingForm(service) {
  return `<form class="telegram-booking-form" data-telegram-booking data-service="${service === 'checkup' ? 'checkup' : 'consultation'}">
    <label>${tr('Ваше ім’я','Ваше имя')}<input name="name" autocomplete="given-name" maxlength="100" required></label>
    <label>${tr('Телефон або username','Телефон или username')}<input name="phone" autocomplete="tel" maxlength="100" required></label>
    <label>${tr('Зручний месенджер','Удобный мессенджер')}<select name="messenger"><option>Telegram</option><option>WhatsApp</option></select></label>
    <label class="booking-consent"><input type="checkbox" required><span>${tr('Погоджуюся з','Соглашаюсь с')} <a href="privacy.html">${tr('політикою конфіденційності','политикой конфиденциальности')}</a> ${tr('та передаванням контактів менеджеру через Telegram.','и передачей контактов менеджеру через Telegram.')}</span></label>
    <button class="button button-primary" type="submit">${tr('Надіслати заявку','Отправить заявку')}<span class="button-arrow"></span></button>
    <p role="status" aria-live="polite" class="booking-status"></p>
  </form>`;
}
document.addEventListener('submit', async event => {
  const form = event.target.closest('[data-telegram-booking]');
  if (!form) return;
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  const status = form.querySelector('.booking-status');
  const data = Object.fromEntries(new FormData(form));
  data.service = form.dataset.service === 'checkup' ? 'Психологічний CHECK-UP — 7000 грн' : 'Індивідуальна консультація — 2700 грн';
  button.disabled = true;
  status.textContent = tr('Надсилаємо заявку…','Отправляем заявку…');
  try {
    const response = await fetch(BOOKING_URL, {method:'POST', headers:{'Content-Type':'text/plain;charset=UTF-8'}, body:JSON.stringify(data), redirect:'follow', credentials:'omit'});
    if (!response.ok) throw new Error('HTTP');
    const result = await response.json();
    if (result.success !== true) { status.textContent = tr('Не вдалося надіслати заявку. Напишіть менеджеру напряму.','Не удалось отправить заявку. Напишите менеджеру напрямую.'); return; }
    form.reset();
    const thanks = `<div class="booking-thanks" role="status" tabindex="-1"><span class="booking-thanks-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M12 24l8 8 16-17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span><p class="section-kicker">${tr('Заявку отримано','Заявка получена')}</p><h3>${tr('Дякую за вашу довіру!','Спасибо за ваше доверие!')}</h3><p>${tr('Менеджер Оксана зв’яжеться з вами у вибраному месенджері, щоб узгодити деталі зустрічі.','Менеджер Оксана свяжется с вами в выбранном мессенджере, чтобы согласовать детали встречи.')}</p>${form.closest('#booking') ? `<button type="button" class="button button-primary" data-close>${tr('Закрити','Закрыть')}</button>` : ''}</div>`;
    if (!form.isConnected) return;
    if (form.closest('#booking')) {
      renderFlow(tr('Заявку надіслано','Заявка отправлена'),tr('Дякую за вашу довіру!','Спасибо за ваше доверие!'),thanks,'');
      content.querySelector('.booking-thanks h3').hidden = true;
    } else {
      form.outerHTML = thanks;
      document.querySelector('.booking-thanks')?.focus({preventScroll:true});
    }
  } catch (_) {
    status.textContent = tr('Не вдалося підтвердити доставку. Уточніть у менеджера, чи отримано заявку.','Не удалось подтвердить доставку. Уточните у менеджера, получена ли заявка.');
  } finally { button.disabled = false; }
});
function booking(service){
 const checkup=service==='checkup';
 const title=checkup?tr('Психологічний CHECK-UP','Психологический CHECK-UP'):tr('Запис на консультацію','Запись на консультацию');
 const message=checkup?'Вітаю! Хочу записатися на психологічний CHECK-UP.':'Вітаю! Хочу записатися на індивідуальну консультацію.';
 renderFlow(tr('Запис через менеджера','Запись через менеджера'),title,`<div class="manager-booking"><p>${checkup?tr('7000 грн · 3 × 50 хв','7000 грн · 3 × 50 мин'):tr('2700 грн · 50 хв','2700 грн · 50 мин')}</p><p>${tr('З вами на зв’язку мій менеджер Оксана. Вона допоможе узгодити час та оплату.','С вами на связи мой менеджер Оксана. Она поможет согласовать время и оплату.')}</p>${bookingForm(service)}<a class="button button-primary" href="https://t.me/balieva_manager?text=${encodeURIComponent(message)}">Telegram<span class="button-arrow"></span></a><a class="button button-secondary" href="https://wa.me/qr/WI44AUPOUASJA1?s=p">WhatsApp<span class="button-arrow"></span></a><p class="manager-legal"><a href="offer.html">${tr('Публічна оферта','Публичная оферта')}</a> · <a href="privacy.html">${tr('Політика конфіденційності','Политика конфиденциальности')}</a></p></div>`, '');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-book], [data-close]');
  if (!b) return;
  e.preventDefault();
  if (b.hasAttribute('data-close')) { dialog.close(); return; }
  opener = b;
  if (menuLayer.classList.contains('is-open')) { opener = burger; setMenu(false); }
  booking(b.dataset.book || "consultation");
});
dialog.addEventListener('close',()=>opener?.focus());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});

const language = document.documentElement.lang;
document.querySelectorAll('[data-contact-booking] .manager-booking').forEach(block => {
  block.querySelector('a.button')?.insertAdjacentHTML('beforebegin', bookingForm('consultation'));
});
const certificateDialog = document.querySelector('.certificate-dialog');
if (certificateDialog) {
  const image = certificateDialog.querySelector('img');
  document.querySelectorAll('[data-certificate]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); image.src = link.href; image.alt = link.querySelector('img').alt; certificateDialog.showModal();
  }));
  certificateDialog.querySelector('button').addEventListener('click', () => certificateDialog.close());
  certificateDialog.addEventListener('click', event => { if (event.target === certificateDialog) certificateDialog.close(); });
}

if (document.querySelector(".certificate-slider")) {
const slides = document.querySelectorAll(".certificate-slide");
const prevBtn = document.querySelector(".cert-prev");
const nextBtn = document.querySelector(".cert-next");

let currentCert = 0;

function updateCertificateSlider() {
  slides.forEach((slide) => {
    slide.classList.remove("active", "prev", "next", "prev-2", "next-2");
  });

  const total = slides.length;

  const prev = (currentCert - 1 + total) % total;
  const next = (currentCert + 1) % total;
  const prev2 = (currentCert - 2 + total) % total;
  const next2 = (currentCert + 2) % total;

  slides[currentCert].classList.add("active");
  slides[prev].classList.add("prev");
  slides[next].classList.add("next");
  slides[prev2].classList.add("prev-2");
  slides[next2].classList.add("next-2");
}

prevBtn?.addEventListener("click", () => {
  currentCert = (currentCert - 1 + slides.length) % slides.length;
  updateCertificateSlider();
});

nextBtn?.addEventListener("click", () => {
  currentCert = (currentCert + 1) % slides.length;
  updateCertificateSlider();
});

updateCertificateSlider();


}

// Reveal content only when motion is supported.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.animate([{opacity: .35, transform: 'translateY(16px)'}, {opacity: 1, transform: 'translateY(0)'}], {duration: 650, delay: entry.target.matches('.practice-methods li') ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * 75 : 0, easing: 'cubic-bezier(.2,.65,.3,1)', fill: 'backwards'}); observer.unobserve(entry.target); } });
  }, {threshold: .12});
  document.querySelectorAll('main .section-container, .practice-methods li, #checkup-page .start-card').forEach(el => observer.observe(el));
}

(() => {
  const root = document.querySelector('[data-research-slider]');
  if (!root) return;
  const track = root.querySelector('.cards-slider__track');
  const cards = [...track.children];
  const toggle = root.querySelector('[data-autoplay]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches, hovered = false, focused = false, visible = false, touching = false;
  const max = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const move = direction => {
    const x = track.scrollLeft;
    const target = direction > 0 && x >= max()-3 ? 0 : direction < 0 && x <= 3 ? max() : Math.max(0, Math.min(max(), x + direction * step()));
    track.scrollTo({left: target, behavior: motion.matches ? 'instant' : 'smooth'});
  };
  const dots = root.querySelector('.research-dots');
  let buttons = [];
  const positions = () => [...new Set(cards.map(c => Math.min(max(), c.offsetLeft - cards[0].offsetLeft)))];
  const update = () => {
    const points = positions();
    if (buttons.length !== points.length) {
      dots.querySelectorAll("button").forEach(button => button.remove());
      buttons = points.map((_, i) => {
        const button = document.createElement('button');
        button.type = 'button'; button.setAttribute('aria-label', `Слайд ${i+1}`);
        button.addEventListener('click', () => track.scrollTo({left:positions()[i], behavior:motion.matches?'instant':'smooth'}));
        dots.append(button); return button;
      });
    }
    const active = points.reduce((best, x, i) => Math.abs(x-track.scrollLeft)<Math.abs(points[best]-track.scrollLeft)?i:best,0);
    dots.querySelector("span").style.transform = `scaleX(${(active+1)/points.length})`;
    buttons.forEach((button,i) => button.setAttribute('aria-current', String(i===active)));
  };
  const state = () => { toggle.textContent = playing ? 'Ⅱ' : '▶'; toggle.setAttribute('aria-pressed', String(playing)); };
  toggle.addEventListener('click', () => { playing = !playing; state(); });
  track.addEventListener('scroll', update, {passive:true});
  root.addEventListener('pointerenter', e => { if(e.pointerType==='mouse') hovered=true; });
  root.addEventListener('pointerleave', () => hovered=false);
  root.addEventListener('focusin', () => focused=true);
  root.addEventListener('focusout', e => focused=root.contains(e.relatedTarget));
  track.addEventListener('touchstart', () => touching=true, {passive:true});
  track.addEventListener('touchend', () => touching=false, {passive:true});
  track.addEventListener('touchcancel', () => touching=false, {passive:true});
  track.addEventListener('keydown', e => { if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1);} });
  new IntersectionObserver(([entry]) => visible=entry.isIntersecting, {threshold:.3}).observe(root);
  window.addEventListener('resize', update);
  setInterval(() => { if(playing && visible && !hovered && !focused && !touching && !document.hidden) move(1); }, 4500);
  state(); update();
})();


