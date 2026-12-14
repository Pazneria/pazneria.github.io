const test = document.querySelector('[data-wall-test]');
const choices = test.querySelectorAll('[data-pick]');
for (const button of choices) {
  button.hidden = false;
  button.addEventListener('click', () => {
    for (const other of choices) other.setAttribute('aria-pressed', String(other === button));
    test.querySelector('.hw-response').textContent = button.dataset.pick === 'a'
      ? 'That was our first choice too. At Kenilworth the tall openings go through the wall. Compare them with the stone inside the arches in B.'
      : 'Wall B matches. At Wolvesey, the upper opening sits over two shallow recesses. Count across to the left and the broken middle arches line up too.';
  });
  button.closest('figure').querySelector('img').addEventListener('click', () => button.click());
}
