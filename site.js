document.documentElement.classList.add('js');

const sidebar = document.querySelector('.sidebar');
const menuButton = document.querySelector('.menu-toggle');
const closeMenu = () => {
  if (!sidebar || !menuButton) return;
  sidebar.dataset.open = 'false';
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = 'Menu';
};
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  sidebar.dataset.open = String(open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && sidebar?.dataset.open === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', closeMenu));

const filters = [...document.querySelectorAll('[data-filter]')];
const publications = [...document.querySelectorAll('.publication[data-category]')];
const count = document.querySelector('#publication-count');
function filterPublications(category) {
  let shown = 0;
  publications.forEach(publication => {
    publication.hidden = category !== 'all' && publication.dataset.category !== category;
    if (!publication.hidden) shown++;
  });
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  if (count) count.textContent = `${shown} ${shown === 1 ? 'publication' : 'publications'} shown`;
}
filters.forEach(button => button.addEventListener('click', () => filterPublications(button.dataset.filter)));
function revealHashTarget() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  if (target.matches('.publication') && target.hidden) filterPublications('all');
  let parent = target.parentElement;
  while (parent) {
    if (parent.tagName === 'DETAILS') parent.open = true;
    parent = parent.parentElement;
  }
  if (target.matches('.publication,.patent-item')) requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
}
document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
  const target = document.getElementById(link.getAttribute('href').slice(1));
  if (target?.matches('.publication')) filterPublications('all');
}));
window.addEventListener('hashchange', revealHashTarget);
revealHashTarget();

const nav = [...document.querySelectorAll('.nav-links a[href^="#"]')];
if ('IntersectionObserver' in window && nav.length) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      nav.forEach(link => {
        if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, {rootMargin:'-10% 0px -65% 0px'});
  document.querySelectorAll('main > section[id]').forEach(section => observer.observe(section));
}
document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
