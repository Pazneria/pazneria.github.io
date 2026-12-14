const sequence = document.querySelector('[data-sequence]');
const bar = sequence.querySelector('.hs-controls');
const entries = sequence.querySelectorAll('li');
bar.hidden = false;
for (const [index, button] of [...bar.children].entries()) {
  button.addEventListener('click', () => {
    for (const b of bar.children) b.setAttribute('aria-pressed', String(b === button));
    for (const row of entries) row.hidden = index > 0 && !button.textContent.startsWith(row.dataset.status);
  });
}
