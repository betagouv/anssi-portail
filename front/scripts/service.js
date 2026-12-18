import { elementLePlusVisible } from './scroll.js';

const ecranAvecIllustrationHeros = window.matchMedia('(min-width: 992px)');

const metsAJourIllustrationHeros = () => {
  document.querySelector('lab-anssi-bandeau-page')?.toggleAttribute('sans-image', !ecranAvecIllustrationHeros.matches);
};

metsAJourIllustrationHeros();
ecranAvecIllustrationHeros.addEventListener('change', metsAJourIllustrationHeros);

const sectionsSommaireReplie = () => Array.from(document.querySelectorAll('.sommaire.sommaire-replie ul li'));

const trouveLesLiDuSommaireReplie = (hash) =>
  sectionsSommaireReplie().filter((li) => new URL(li.querySelector('a').href).hash === hash);

const trouveLesLiDesSommaires = (hash) =>
  Array.from(document.querySelectorAll('.sommaire ul li')).filter(
    (li) => new URL(li.querySelector('a').href).hash === hash
  );

const trouveLeTexte = (hash) => trouveLesLiDuSommaireReplie(hash)[0]?.textContent;

const desactiveTousLesItems = () => {
  const sections = Array.from(document.querySelectorAll('.sommaire ul li'));
  sections.forEach((s) => s.classList.remove('actif'));
};

const activeItems = (idPourSurlignage) =>
  trouveLesLiDesSommaires(idPourSurlignage).forEach((li) => li.classList.add('actif'));

const metsAJourLeTexteDeLaSectionActive = (hash) => {
  const sectionActive = document.querySelector('#section-active');
  if (sectionActive) {
    sectionActive.textContent = trouveLeTexte(hash) ?? '';
  }
};

const metsAJourSectionActive = (hashSectionActive) => {
  desactiveTousLesItems();
  metsAJourLeTexteDeLaSectionActive(hashSectionActive);
  activeItems(hashSectionActive);
};

const changeSectionActive = () => {
  const details = document.querySelector('.sommaire-replie > details');
  if (details) {
    details.removeAttribute('open');
  }
  if (location.hash) metsAJourSectionActive(location.hash);
};

let scrollEnAttenteDeMiseAJour = false;

const scrolle = () => {
  if (!scrollEnAttenteDeMiseAJour) {
    scrollEnAttenteDeMiseAJour = true;
    setTimeout(() => {
      const sections = document.querySelectorAll('.article .contenu section');
      const laPlusVisible = elementLePlusVisible([...sections], window.innerHeight);

      if (!laPlusVisible) return;
      metsAJourSectionActive(`#${laPlusVisible.id}`);
      scrollEnAttenteDeMiseAJour = false;
    }, 400);
  }
};

window.addEventListener('hashchange', changeSectionActive);
window.addEventListener('DOMContentLoaded', changeSectionActive);
window.addEventListener('scroll', scrolle);
