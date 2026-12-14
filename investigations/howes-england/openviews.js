const pair = document.querySelector('.ho-unsolved');
const clues = pair.querySelector('button');
clues.hidden = false;
clues.addEventListener('click', () => {
  const plain = pair.classList.toggle('is-plain');
  clues.setAttribute('aria-pressed', String(!plain));
});
