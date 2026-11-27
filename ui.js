const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#nav-links');
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  navigation.classList.toggle('is-open', open);
});
navigation.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Abrir menú');
});
const video = document.querySelector('#hero-video');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (reducedMotion.matches) video.pause();
reducedMotion.addEventListener('change', (event) => { if (event.matches) video.pause(); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menú');
    menuButton.focus();
  }
});

const offers = document.querySelector('.offers-ribbon');
if (offers) {
  offers.querySelectorAll('.offer-card').forEach((card) => {
    card.addEventListener('click', () => {
      const open = card.getAttribute('aria-pressed') !== 'true';
      offers.querySelectorAll('.offer-card').forEach(item => item.setAttribute('aria-pressed', 'false'));
      card.setAttribute('aria-pressed', String(open));
      offers.classList.toggle('has-open-card', open);
    });
  });
  const fabric = offers.querySelector('.offers-fabric-svg');
  const syncFabricMotion = () => {
    if (reducedMotion.matches) fabric.pauseAnimations();
    else fabric.unpauseAnimations();
  };
  syncFabricMotion();
  reducedMotion.addEventListener('change', syncFabricMotion);
}

// Rotate the featured product word while respecting reduced-motion preferences.
(() => {
  const word = document.querySelector('#featured-word');
  if (!word) return;
  const words = ['SUPLEMENTO.', 'SNACK.', 'PRE ENTRENO.', 'PROTEÍNA.', 'CREATINA.'];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let timer;
  function updateRotation() {
    clearInterval(timer);
    if (!reducedMotion.matches) {
      timer = setInterval(() => {
        index = (index + 1) % words.length;
        word.textContent = words[index];
      }, 1000);
    }
  }
  reducedMotion.addEventListener('change', updateRotation);
  updateRotation();
})();

