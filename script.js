// Menu sur téléphone
const boutonMenu = document.querySelector('.menu-bouton');
const menu = document.querySelector('#menu');
function basculer(ouvert) {
  menu.classList.toggle('ouvert', ouvert);
  boutonMenu.setAttribute('aria-expanded', ouvert);
}
boutonMenu.addEventListener('click', () => basculer(!menu.classList.contains('ouvert')));
menu.addEventListener('click', e => { if (e.target.matches('a')) basculer(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') basculer(false); });

// Apparition au défilement
const observateur = new IntersectionObserver(entrees => {
  entrees.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); observateur.unobserve(e.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.apparait').forEach(el => observateur.observe(el));

// Agrandissement des photos
const visionneuse = document.querySelector('#visionneuse');
const grande = visionneuse.querySelector('img');
document.querySelectorAll('.photo').forEach(bouton => bouton.addEventListener('click', () => {
  const img = bouton.querySelector('img');
  grande.src = img.src;
  grande.alt = img.alt;
  visionneuse.showModal();
}));
visionneuse.querySelector('button').addEventListener('click', () => visionneuse.close());
visionneuse.addEventListener('click', e => { if (e.target === visionneuse) visionneuse.close(); });

// Avant / après
const comparateur = document.querySelector('.comparateur');
comparateur.querySelector('input').addEventListener('input', e => {
  comparateur.style.setProperty('--v', e.target.value);
});

// Envoi du formulaire sans quitter la page
const formulaire = document.querySelector('#formulaire');
const etat = document.querySelector('#etat');
formulaire.addEventListener('submit', async e => {
  e.preventDefault();
  const bouton = formulaire.querySelector('button');
  bouton.disabled = true;
  etat.textContent = 'Envoi en cours…';
  try {
    const reponse = await fetch(formulaire.action, { method: 'POST', body: new FormData(formulaire) });
    const resultat = await reponse.json();
    if (!resultat.success) throw new Error();
    formulaire.reset();
    etat.textContent = 'Votre demande est envoyée.';
  } catch {
    etat.textContent = 'L’envoi a échoué. Réessayez ou appelez-nous.';
  }
  bouton.disabled = false;
});

// En-tête plus compact après défilement
const entete = document.querySelector('.entete');
addEventListener('scroll', () => entete.classList.toggle('defile', scrollY > 30), { passive: true });

// Les titres apparaissent et leur soulignement se dessine
document.querySelectorAll('h2').forEach(h => { h.classList.add('apparait'); observateur.observe(h); });

// Le curseur avant/après bouge une fois pour montrer qu'il se manipule
const curseur = comparateur.querySelector('input');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let touche = false;
  ['pointerdown', 'keydown'].forEach(type => curseur.addEventListener(type, () => touche = true));
  new IntersectionObserver((entrees, obs) => {
    if (!entrees[0].isIntersecting) return;
    obs.disconnect();
    const debut = performance.now();
    requestAnimationFrame(function glisser(maintenant) {
      const t = Math.min(Math.max((maintenant - debut) / 1800, 0), 1);
      if (touche) return;
      curseur.value = 50 + 25 * Math.sin(t * 2 * Math.PI);
      comparateur.style.setProperty('--v', curseur.value);
      if (t < 1) requestAnimationFrame(glisser);
    });
  }, { threshold: 0.6 }).observe(comparateur);
}
