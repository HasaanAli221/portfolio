// Panels and the plain view. No Three.js here, so they work even if 3D fails.
import { sections } from '../data/portfolio.js';

const dialog = document.getElementById('panel');
const content = document.getElementById('panel-content');

function show(html, plain) {
  content.innerHTML = html;
  dialog.classList.toggle('plain', plain);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
const block = s => `<section><h2>${s.title}</h2>${s.html}</section>`;

export const openSection = key => show(block(sections[key]), false);
export const openPlain = () => show('<h1>Hasaan Ali</h1>' + Object.values(sections).map(block).join(''), true);

document.addEventListener('click', e => {
  const b = e.target.closest('[data-open]');
  if (!b) return;
  b.blur();
  b.dataset.open === 'plain' ? openPlain() : openSection(b.dataset.open);
});
document.getElementById('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
