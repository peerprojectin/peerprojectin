import { placeFloatingLink } from './floating-link.js';

const home = document.querySelector(".home-container");
const updatesLink = document.querySelector('#home-updates');

function fit() {
  home.style.transform = "";
  const clearance = parseFloat(document.body.style.getPropertyValue('--floating-clearance')) || 0;
  const room = window.innerHeight - Math.max(48, clearance);
  const scale = Math.min(1, room / home.offsetHeight);
  if (scale < 1) home.style.transform = `scale(${scale})`;
}

const placeUpdates = () => placeFloatingLink(updatesLink, '.development-tag, .main-banner, .info-text, .links-container, footer', { fit });
window.addEventListener('resize', placeUpdates);
document.fonts?.ready.then(fit);
placeUpdates();
