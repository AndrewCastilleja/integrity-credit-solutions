import { initChecklist } from './checklist.js';

initChecklist(document.querySelector('#checklist'));

function revealAnswer() {
  const answer = document.querySelector('details:target');
  if (answer) answer.open = true;
}

// A repeated click can target the same answer after it was collapsed.
document.querySelector('a[href="#dispute"]').addEventListener('click', () => {
  document.querySelector('#dispute').open = true;
});
window.addEventListener('hashchange', revealAnswer);
revealAnswer();
