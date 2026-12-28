/* Rummi, le site commercial, passe 2 (14/12/2026).
   Sans ce script, la page est complète et immobile : la scène des métiers montre son état final, le fil ne défile pas.
   GSAP (cdnjs) ne sert qu'au mouvement : la scène épinglée et les entrées à chaque arrêt du défilement. */
(() => {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------------------------------------------------------- le menu */
  const nav = $('[data-nav]');
  const hero = $('.hero');
  const solid = () => nav.classList.toggle('is-solid', scrollY > hero.offsetHeight - nav.offsetHeight - 2);
  addEventListener('scroll', solid, { passive: true }); solid();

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

  // le menu du téléphone
  const burger = $('.nav__burger'), mob = $('#menu-mobile');
  const setMenu = (open) => { burger.setAttribute('aria-expanded', String(open)); mob.hidden = !open; nav.classList.toggle('is-menu', open); document.body.style.overflow = open ? 'hidden' : ''; };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  mob.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrop(); setMenu(false); } });

  /* ---------------------------------------------------------- le film */
  const video = $('.hero__video'), pause = $('.hero__pause');
  if (reduce || !video) pause.classList.add('is-off');
  pause.addEventListener('click', () => {
    const paused = pause.getAttribute('aria-pressed') === 'true';
    if (paused) { video.play(); } else { video.pause(); }
    pause.setAttribute('aria-pressed', String(!paused));
    pause.setAttribute('aria-label', paused ? 'Mettre le film en pause' : 'Relancer le film');
  });

  // à la fin du film, il reste sur son dernier plan ; le bouton de lecture le relance (« Tout revoir » retiré, Matthieu, 21/12)
  video.addEventListener('ended', () => {
    pause.setAttribute('aria-pressed', 'true');
    pause.setAttribute('aria-label', 'Revoir le film');
  });

  /* ---------------------------------------------------------- le parcours du secrétaire (Matthieu, 15/12)
     Un seul téléphone : on touche le SMS, la page du secrétaire s'ouvre, le client demande un rendez-vous ; la notification WhatsApp du
     patron flotte à côté, il répond d'un geste, le rendez-vous se confirme. Chaque élément paraît à l'étape data-de et s'en va après data-a.
     Joué une fois quand il arrive à l'écran, puis « Rejouer » ; sans mouvement, l'état final, sans bouton. */
  const pc = $('.pc');
  if (pc) {
    const els = $$('[data-de]', pc);
    const montre = (n) => {
      pc.dataset.etape = n;
      els.forEach((el) => { el.classList.toggle('on', n >= +el.dataset.de && n <= (el.dataset.a ? +el.dataset.a : 99)); });
    };
    const tape = (sel) => { const el = $(sel, pc); if (!el) return; el.classList.add('tape'); setTimeout(() => el.classList.remove('tape'), 600); };
    const feuille = $('.sp__feuille', pc);
    const bas = () => feuille.scrollTo({ top: feuille.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
    // chaque message arrive livré, sans animation d'écriture (Matthieu, 15/12 : « juste le message livré »)
    const etapes = [[0, 2], [1300, 3], [2600, 5], [3700, 6], [4900, 8], [6100, 9], [7300, 11], [8500, 12],
      [10000, '.flot__choix .pc__tape'], [10500, 13], [11300, 14], [12300, 'fin']];
    let minuteurs = [];
    const joue = () => {
      minuteurs.forEach(clearTimeout); minuteurs = []; pc.classList.remove('fini');
      etapes.forEach(([t, quoi]) => minuteurs.push(setTimeout(() => {
        if (typeof quoi === 'number') { montre(quoi); bas(); }
        else if (quoi === 'fin') pc.classList.add('fini');
        else tape(quoi);
      }, t)));
    };
    if (reduce) { montre(14); pc.classList.add('fini', 'calme'); requestAnimationFrame(bas); }
    else {
      montre(2);
      new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); joue(); } }, { threshold: 0.45 }).observe(pc);
    }
    $('.pc__rejouer', pc).addEventListener('click', joue);
  }

  /* ---------------------------------------------------------- le fil : une boucle, une copie muette pour la reprise */
  // la copie se fait à l'approche de la section : faite à l'ouverture, elle chargeait ses quinze images d'un coup, avant le film (22/12)
  const fil = $('.fil');
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    $$('[data-track]').forEach((t) => {
      [...t.children].forEach((c) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.inert = true; $$('img', k).forEach(i => { i.alt = ''; }); t.appendChild(k); });
    });
  }, { rootMargin: '1200px 0px' }).observe(fil);
  new IntersectionObserver((es) => fil.classList.toggle('is-on', es[0].isIntersecting), { threshold: 0 }).observe(fil);   // il part dès que la section entre
  document.addEventListener('click', (e) => {
    const like = e.target.closest('.post__like'); if (!like) return;
    like.setAttribute('aria-pressed', String(like.getAttribute('aria-pressed') !== 'true'));
  });

  /* ---------------------------------------------------------- le bureau : un clic sur un open space ouvre sa fiche */
  const boite = $('.boite'), corps = $('.boite__corps', boite);
  let depuis = null;
  const pieces = $$('.salle');
  const ouvrir = (salle, sens = 0) => {
    const fiche = $(`.fiche[data-fiche="${salle.dataset.fiche}"]`);
    const texte = document.createElement('div');
    texte.className = 'boite__texte';
    texte.append(...[...fiche.childNodes].map((n) => n.cloneNode(true)));
    $('.fiche__t', texte).id = 'boite-t';
    const dessin = $('.salle__plan', salle).cloneNode(true);
    dessin.setAttribute('class', 'boite__dessin');
    // à droite, sous le dessin de la pièce : l'éventail de visuels, quand la fiche en a un (le DA, Matthieu 15/12)
    const cote = document.createElement('div');
    cote.className = 'boite__cote';
    cote.append(dessin);
    const eventail = $('.eventail', texte);
    if (eventail) cote.append(eventail);
    corps.replaceChildren(texte, cote);
    boite.setAttribute('style', fiche.getAttribute('style'));
    depuis = salle;
    if (!boite.open) boite.showModal();
    else if (sens && !reduce && corps.animate) corps.animate([{ opacity: 0, transform: `translateX(${sens * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
  pieces.forEach((salle) => salle.addEventListener('click', () => ouvrir(salle)));
  /* les flèches : la fiche d'avant, la fiche d'après (Matthieu, 14/12) ; on boucle sur les huit */
  const voisine = (sens) => ouvrir(pieces[(pieces.indexOf(depuis) + sens + pieces.length) % pieces.length], sens);
  $('.boite__fl--prec', boite).addEventListener('click', () => voisine(-1));
  $('.boite__fl--suiv', boite).addEventListener('click', () => voisine(1));
  boite.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') voisine(-1); if (e.key === 'ArrowRight') voisine(1); });
  $('.boite__fermer', boite).addEventListener('click', () => boite.close());
  boite.addEventListener('click', (e) => { if (e.target === boite) boite.close(); });
  boite.addEventListener('close', () => { if (depuis) depuis.focus(); });

  /* ---------------------------------------------------------- les tarifs : la bascule d'engagement */
  const bascule = $('.bascule'), mini = $('.tarifs__mini');
  $$('.bascule__b').forEach((b) => b.addEventListener('click', () => {
    const mode = b.dataset.mode; if (b.getAttribute('aria-pressed') === 'true') return;
    $$('.bascule__b').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    bascule.classList.toggle('is-libre', mode === 'libre');
    mini.innerHTML = mode === 'libre' ? mini.dataset.miniLibre : mini.dataset.miniEng;
    $$('.offre__n').forEach((n) => {
      const to = n.dataset[mode];
      if (reduce || !n.animate) { n.textContent = to; return; }
      n.animate([{ opacity: 1, filter: 'blur(0)', transform: 'translateY(0)' }, { opacity: 0, filter: 'blur(4px)', transform: 'translateY(-.12em)' }],
        { duration: 170, easing: 'ease-in', fill: 'forwards' }).finished.then(() => {
        n.textContent = to;
        n.animate([{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(.12em)' }, { opacity: 1, filter: 'blur(0)', transform: 'translateY(0)' }],
          { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
      });
    });
  }));

  /* ---------------------------------------------------------- pour qui : une photo de métier après l'autre (Matthieu, 21/12)
     Le titre reste ; la photo et ses notifications changent. L'horloge du défilé, c'est la jauge sous le nom du métier : à sa
     fin, le suivant ; elle s'arrête hors de l'écran, court même la souris dessus. Rien ne défile sous « réduire les animations ». */
  const pdt = $('.pdt');
  if (pdt && !reduce) {
    const cas = $$('.pdt__cas', pdt);
    cas.forEach((c, k) => $('.pdt__jauge', c).addEventListener('animationend', () => {
      cas.forEach((x, j) => x.classList.toggle('is-on', j === (k + 1) % cas.length));
    }));
    pdt.classList.add('pdt-anime');
    new IntersectionObserver(([e]) => { pdt.classList.toggle('is-ecran', e.isIntersecting); if (e.isIntersecting) pdt.classList.add('is-vu'); }, { threshold: 0.35 }).observe(pdt);
  }

  /* ---------------------------------------------------------- le mouvement (GSAP) */
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  html.classList.add('gsap-ok');
  const EASE = 'power3.out';

  // ① l'ouverture : la section s'arrête (en CSS, `.ouverture`) le temps d'ouvrir les bandes noires et de faire monter le sous-titre
  // (si GSAP arrive après le filet de sécurité, la page est déjà tout ouverte : pas d'intro)
  if (!html.classList.contains('no-gsap')) gsap.timeline({ scrollTrigger: { id: 'ouverture', trigger: '.ouverture', start: 'top top', end: () => '+=' + ($('.ouverture').offsetHeight - hero.offsetHeight), scrub: 0.6 } })
    .to('.bar--t', { yPercent: -100, ease: 'none', duration: 1 }, 0)
    .to('.bar--b', { yPercent: 100, ease: 'none', duration: 1 }, 0)
    .fromTo('.hero__lead', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.7 }, 0.25);

  // ② la To Do du soir : rien ne bouge à l'arrivée de la section, ni quand elle s'arrête ; c'est le défilement suivant
  // qui fait tout partir d'un coup : « le temps » se barre, « l'envie » apparaît, les huit tâches se cochent et se barrent (Matthieu, 15/12)
  const sec = $('.metiers');
  sec.classList.add('is-pin');
  const jobs = $$('.job', sec);
  const scene = gsap.timeline({ paused: true })
    .to('.rature__trait path', { strokeDashoffset: 0, duration: 0.4, ease: 'none' }, 0)
    .fromTo('.rature__envie', { autoAlpha: 0, scale: 0.6, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: -6, duration: 0.35, ease: 'back.out(2)' }, 0);
  jobs.forEach((job) => {
    const tick = $('.tick path', job), strike = $('.strike path', job);
    scene.set([tick, strike], { opacity: 1 }, 0)
      .to(tick, { strokeDashoffset: 0, duration: 0.3, ease: 'power1.in' }, 0)
      .to(strike, { strokeDashoffset: 0, duration: 0.4, ease: 'none' }, 0);
  });
  // le défilement qui amène la section s'éteint d'abord (200 ms sans bouger) ; le suivant, vers le bas, lance la scène.
  // L'arrêt dure 0,55 écran pour passer vite au module suivant ; si la section est quittée sans second défilement, la scène part quand même.
  let pret = false, calme;
  const lance = () => { if (!scene.progress()) scene.play(); };
  ScrollTrigger.create({
    id: 'metiers', trigger: sec, start: 'top top', end: () => '+=' + Math.round(innerHeight * 0.55),
    pin: true, invalidateOnRefresh: true, anticipatePin: 1,
    onUpdate: (self) => {
      if (pret && self.direction > 0) { lance(); return; }
      clearTimeout(calme);
      calme = setTimeout(() => { if (self.isActive) pret = true; }, 200);
    },
    onLeave: lance, onEnterBack: lance,
  });

  // les titres : les mots montent, une fois, quand la section s'arrête à l'écran
  const words = (h) => {
    const out = [];
    [...h.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/([ \n\t]+)/).forEach((p) => { if (!p) return; if (/^[ \n\t]+$/.test(p)) { frag.append(p); return; } const s = document.createElement('span'); s.className = 'w'; s.style.display = 'inline-block'; s.textContent = p; frag.append(s); out.push(s); });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.matches('.surligne')) out.push(...words(n));   // il reste en ligne : son trait suit chaque ligne
      else if (n.nodeType === 1) { if (getComputedStyle(n).display === 'inline') n.style.display = 'inline-block'; out.push(n); }
    });
    return out;
  };
  const on = (trigger, start = 'top 72%') => ({ trigger, start, once: true });
  $$('main > section:not(.metiers) .h2, .fin__t').forEach((h) => {
    gsap.from(words(h), { yPercent: 55, autoAlpha: 0, duration: 0.75, ease: EASE, stagger: 0.045, scrollTrigger: on(h, 'top 85%') });
  });
  $$('.equipe__p, .fil__p, .wa__sub, .fin__p').forEach((p) => gsap.from(p, { y: 18, autoAlpha: 0, duration: 0.7, ease: EASE, delay: 0.2, scrollTrigger: on(p, 'top 88%') }));

  // ③ le bureau : les lumières s'allument, un open space après l'autre (un petit raté de néon, une fois)
  const salles = $$('.salle'), NUIT = 'brightness(0.32) saturate(0.45)', JOUR = 'brightness(1) saturate(1)';
  const lumieres = gsap.timeline({ scrollTrigger: on('.bureau', 'top 72%'), onComplete: () => gsap.set(salles, { clearProps: 'filter' }) });
  gsap.set(salles, { filter: NUIT });
  salles.forEach((salle, i) => {
    lumieres.to(salle, { filter: JOUR, duration: 0.06, ease: 'none' }, i * 0.17)
      .to(salle, { filter: 'brightness(0.55) saturate(0.7)', duration: 0.07, ease: 'none' })
      .to(salle, { filter: JOUR, duration: 0.3, ease: 'power2.out' });
  });

  // ④ les trois prestations en action : quand les cartes arrivent, le message reçoit sa réponse (Matthieu, 15/12)
  const srv = $('.srv');
  ScrollTrigger.create({ trigger: '.srv__grille', start: 'top 70%', once: true,
    onEnter: () => { srv.classList.add('is-vu'); setTimeout(() => srv.classList.add('is-repondu'), 1500); } });
  // le mot surligné de chaque titre : le feutre passe une fois, quand le titre arrive
  $$('.surligne').forEach((s) => ScrollTrigger.create({ trigger: s.closest('h2'), start: 'top 85%', once: true, onEnter: () => s.classList.add('is-trace') }));
  // l'annotation « et adorent » s'écrit à la main sous le titre, une fois que ses mots sont montés
  ScrollTrigger.create({ trigger: '#srv-t', start: 'top 72%', once: true, onEnter: () => setTimeout(() => srv.classList.add('is-annote'), 800) });
  // le téléphone de l'appel manqué sonne une fois, puis le « 1 » et « Raté ! » paraissent
  const appel = $('.srv__appel');
  if (appel) ScrollTrigger.create({ trigger: appel, start: 'top 78%', once: true, onEnter: () => appel.classList.add('sonne') });

  // tarifs : « Soit le prix d'un (mauvais) café par jour… » s'écrit à la main sous le titre
  ScrollTrigger.create({ trigger: '.tarifs__annot', start: 'top 88%', once: true, onEnter: () => setTimeout(() => $('.tarifs__annot').classList.add('is-ecrit'), 500) });

  // ⑤ les colonnes du fil montent l'une après l'autre
  gsap.from($$('.fil__col'), { y: 60, autoAlpha: 0, duration: 0.8, ease: EASE, stagger: 0.1, scrollTrigger: on('.fil__cols', 'top 95%') });

  // ⑥ WhatsApp : les étapes, puis la conversation message par message
  // la promesse tombe comme un tampon, une fois, quand elle arrive à l'écran
  gsap.fromTo('.wa__promesse', { autoAlpha: 0, scale: 1.7, rotation: -9 }, { autoAlpha: 1, scale: 1, rotation: -2.5, duration: 0.55, ease: 'power4.in', scrollTrigger: on('.wa__promesse', 'top 78%') });
  // le fil WhatsApp se déroule comme un vrai : « en train d'écrire », puis le message arrive en bas et pousse les autres (Matthieu, 14/12)
  const typing = $('.msg--typing'), msgs = $$('.chat > *:not(.msg--typing)');
  let tlChat;
  const jouerChat = () => {
    if (tlChat) tlChat.kill();
    tlChat = gsap.timeline();
    gsap.set(msgs, { display: 'none' }); gsap.set(typing, { display: 'none' });
    let t = 0.3;
    msgs.forEach((el) => {
      const rummi = el.classList.contains('msg--in');
      if (rummi) {
        tlChat.set(typing, { display: 'flex' }, t).fromTo(typing, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.25 }, t);
        t += 0.9;
        tlChat.set(typing, { display: 'none' }, t);
      }
      tlChat.set(el, { display: '' }, t)
        .from(el, { autoAlpha: 0, y: 14, height: 0, paddingTop: 0, paddingBottom: 0, duration: 0.45, ease: EASE, clearProps: 'height,paddingTop,paddingBottom' }, t);
      t += rummi ? 0.85 : 0.7;
    });
  };
  ScrollTrigger.create({ trigger: '.phone', start: 'top 60%', end: 'bottom top', onEnter: jouerChat, onEnterBack: jouerChat });

  // ⑦ le tableau : les lignes, chaque « Fait pour toi » s'écrit, les tampons tombent
  $$('.vs__t').forEach((t) => {
    gsap.from($$('tbody tr', t), { y: 14, autoAlpha: 0, duration: 0.5, ease: EASE, stagger: 0.07, scrollTrigger: on(t, 'top 80%') });
    gsap.fromTo($$('.fpt', t), { clipPath: 'inset(-30% 100% -30% 0)' }, { clipPath: 'inset(-30% -5% -30% 0)', duration: 0.5, ease: 'power2.out', stagger: 0.12, delay: 0.35, scrollTrigger: on(t, 'top 80%') });
  });

  // ⑧ d'ici : les cartes se posent, les communes s'allument une à une
  gsap.from($$('.dici__cards li'), { y: 34, autoAlpha: 0, duration: 0.6, ease: EASE, stagger: 0.14, scrollTrigger: on('.dici__cards', 'top 85%') });
  gsap.fromTo($$('.dici__mur span'), { opacity: 0.18 }, { opacity: 1, duration: 0.35, ease: 'none', stagger: 0.05, scrollTrigger: on('.dici__mur', 'top 75%') });

  // ⑨ ⑩ ⑪ les offres, les questions, le dernier mot
  gsap.from($$('.offre'), { y: 46, autoAlpha: 0, duration: 0.75, ease: EASE, stagger: 0.12, scrollTrigger: on('.offres', 'top 82%') });
  gsap.from($$('.faq details'), { y: 18, autoAlpha: 0, duration: 0.5, ease: EASE, stagger: 0.07, scrollTrigger: on('.faq__list', 'top 85%') });
  gsap.from($$('.fin__in .btn'), { y: 16, autoAlpha: 0, duration: 0.6, ease: EASE, delay: 0.4, scrollTrigger: on('.fin__in', 'top 75%') });

  // les positions se recalculent une fois les polices et les images posées
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
