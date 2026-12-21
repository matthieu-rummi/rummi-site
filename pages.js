/* Les pages « À propos », « Fonctionnalités » et « Métiers » : la barre de l'accueil (son panneau « L'équipe », son menu du téléphone)
   et une entrée douce des blocs marqués data-monte. Sans ce script, tout est visible et à sa place. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const nav = $('[data-nav]');
  if (!nav.hasAttribute('data-nav-fixe')) {
    const solid = () => nav.classList.toggle('is-solid', scrollY > 40);
    addEventListener('scroll', solid, { passive: true }); solid();
  }

  // « Fonctionnalités ▾ » : le panneau des fonctionnalités, au survol (comme le menu « Features » de SWIPEBY)
  const team = $('.nav__team'), teamLink = $('.nav__link--team'), drop = $('#menu-fonctions');
  const wide = () => matchMedia('(min-width: 1200px)').matches;
  let tClose;
  const openDrop = () => { clearTimeout(tClose); drop.hidden = false; requestAnimationFrame(() => drop.classList.add('is-open')); teamLink.setAttribute('aria-expanded', 'true'); };
  const closeDrop = () => { drop.classList.remove('is-open'); teamLink.setAttribute('aria-expanded', 'false'); clearTimeout(tClose); tClose = setTimeout(() => { drop.hidden = true; }, 220); };
  team.addEventListener('mouseenter', () => { if (wide() && matchMedia('(hover: hover)').matches) openDrop(); });
  team.addEventListener('mouseleave', () => { if (teamLink.getAttribute('aria-expanded') === 'true') { clearTimeout(tClose); tClose = setTimeout(closeDrop, 140); } });
  teamLink.addEventListener('click', (e) => { if (!wide() || !matchMedia('(hover: none)').matches) return; e.preventDefault(); teamLink.getAttribute('aria-expanded') === 'true' ? closeDrop() : openDrop(); });
  team.addEventListener('focusin', () => { if (wide()) openDrop(); });
  team.addEventListener('focusout', (e) => { if (!team.contains(e.relatedTarget)) closeDrop(); });
  drop.addEventListener('click', (e) => { if (e.target.closest('a')) closeDrop(); });

  const burger = $('.nav__burger'), mob = $('#menu-mobile');
  const setMenu = (open) => { burger.setAttribute('aria-expanded', String(open)); mob.hidden = !open; nav.classList.toggle('is-menu', open); document.body.style.overflow = open ? 'hidden' : ''; };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  mob.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrop(); setMenu(false); } });

  // les blocs montent une fois quand ils arrivent ; sans mouvement, ils sont là d'office
  const blocs = $$('[data-monte]');
  if (reduce || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('monte-ok');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-vu'); io.unobserve(e.target); } }), { threshold: 0.15 });
  blocs.forEach((b) => io.observe(b));
})();
