// progressive enhancement
document.documentElement.classList.remove('no-js');

// Sticky header gölgesi
const header = document.querySelector('[data-elevate]');
const onScroll = () => {
  if (!header) return;
  header.classList.toggle('scrolled', window.scrollY > 10);
};
document.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobil menü
const navToggle = document.querySelector('.nav-toggle');
const navList = document.querySelector('.nav-list');
if (navToggle && navList) {
  navToggle.addEventListener('click', () => {
    const open = navList.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
  });
  navList.addEventListener('click', (e) => { if (e.target.matches('a')) navList.classList.remove('open'); });
}

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1) {
      const el = document.querySelector(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

// Tema toggle + localStorage
const themeBtn = document.getElementById('themeToggle');
const root = document.documentElement;
const THEME_KEY = 'site-theme';
function setTheme(theme){
  if (theme === 'light') root.classList.add('theme-light');
  else root.classList.remove('theme-light');
  localStorage.setItem(THEME_KEY, theme);
  if (themeBtn) themeBtn.setAttribute('aria-pressed', theme === 'light');
}
const saved = localStorage.getItem(THEME_KEY);
if (saved) setTheme(saved);
if (themeBtn){
  themeBtn.addEventListener('click', () => {
    const next = root.classList.contains('theme-light') ? 'dark' : 'light';
    setTheme(next);
  });
}

// Basit toast
function toast(msg){
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.position = 'fixed';
  t.style.left = '50%';
  t.style.bottom = '24px';
  t.style.transform = 'translateX(-50%)';
  t.style.background = 'linear-gradient(180deg,#22d3ee,#6ee7b7)';
  t.style.color = '#0b1020';
  t.style.padding = '.7rem 1rem';
  t.style.borderRadius = '12px';
  t.style.fontWeight = '700';
  t.style.zIndex = '9999';
  t.style.boxShadow = '0 10px 30px rgba(0,0,0,.35)';
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1600);
}
document.querySelectorAll('.add').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    toast(`Sepete eklendi: ${btn.dataset.item}`);
  });
});

// Scroll reveal
const observer = ('IntersectionObserver' in window) && new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if (entry.isIntersecting){
      entry.target.style.transform = 'none';
      entry.target.style.opacity = '1';
      observer.unobserve(entry.target);
    }
  });
},{ threshold:.12 });
document.querySelectorAll('.card, .about .rounded').forEach(el=>{
  el.style.transform = 'translateY(12px)';
  el.style.opacity = '.001';
  el.style.transition = 'transform .4s ease, opacity .5s ease';
  if (observer) observer.observe(el);
});

// Modal kontrol
function openModal(sel){
  const modal = document.querySelector(sel);
  if (!modal) return;
  modal.classList.add('is-open');
  modal.setAttribute('open','');
  (modal.querySelector('.icon-btn') || modal.querySelector('[data-close-modal]'))?.focus?.();
}
function closeModal(modal){
  modal.classList.remove('is-open');
  modal.removeAttribute('open');
}
document.querySelectorAll('[data-open-modal]').forEach(btn=>{
  btn.addEventListener('click', ()=> openModal(btn.dataset.openModal));
});
document.querySelectorAll('.modal').forEach(modal=>{
  modal.addEventListener('click', (e)=>{
    if (e.target.matches('[data-close-modal], .icon-btn')) closeModal(modal);
    if (e.target.classList.contains('modal-backdrop')) closeModal(modal);
  });
  document.addEventListener('keydown', e=>{
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(modal);
  });
});

// Form doğrulama
function validateForm(form){
  let ok = true;
  form.querySelectorAll('.error').forEach(s => s.textContent = '');
  const req = form.querySelectorAll('[required]');
  req.forEach(inp=>{
    if (!inp.value.trim()){
      ok = false;
      const err = inp.closest('.field').querySelector('.error');
      if (err) err.textContent = 'Bu alan zorunludur.';
    }
  });
  const tel = form.querySelector('input[type="tel"]');
  if (tel && tel.value && !/^[0-9+()\s-]{10,}$/.test(tel.value)){
    ok = false;
    const e = tel.closest('.field').querySelector('.error');
    if (e) e.textContent = 'Telefon formatı geçersiz.';
  }
  return ok;
}
function handleDemoSubmit(form){
  form.addEventListener('submit', e=>{
    e.preventDefault();
    if (!validateForm(form)) return;
    toast('Teşekkürler! Talebiniz alındı.');
    form.reset();
  });
}
document.querySelectorAll('form').forEach(f => handleDemoSubmit(f));

// Menü filtreleri (sadece menu.html’de aktif)
(function(){
  const grid = document.getElementById('menuGrid');
  const chips = document.querySelectorAll('.filters .chip');
  if (!grid || !chips.length) return;

  const applyFilter = (filter) => {
    chips.forEach(c => c.classList.toggle('is-active', c.dataset.filter === filter || (filter === '*' && c.dataset.filter === '*')));
    grid.querySelectorAll('.menu-card').forEach(item => {
      const show = filter === '*' || item.dataset.category === filter;
      item.style.display = show ? '' : 'none';
    });
  };

  // URL hash ile başlangıç filtresi (#ana gibi)
  const initial = location.hash?.replace('#','') || '*';
  const valid = ['*', 'kahvalti', 'baslangic', 'ana', 'icecek', 'tatli'];
  applyFilter(valid.includes(initial) ? initial : '*');

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      applyFilter(filter);
      // hash güncelle
      if (filter === '*') history.replaceState(null, '', location.pathname);
      else location.hash = filter;
    });
  });
})();

// Yıl
const yil = document.getElementById('yil');
if (yil) yil.textContent = new Date().getFullYear();
