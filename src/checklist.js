const key = 'integrity.review.v1';

export function initChecklist(section) {
  const boxes = [...section.querySelectorAll('input[type="checkbox"]')];
  const progress = section.querySelector('progress');
  const summary = section.querySelector('output');
  const reset = section.querySelector('button');
  const note = section.querySelector('#storage');
  const browser = section.ownerDocument.defaultView;

  function render() {
    const checked = boxes.filter(box => box.checked).map(box => box.value);
    progress.max = boxes.length;
    progress.value = checked.length;
    summary.textContent = checked.length === boxes.length
      ? 'Review complete'
      : `${checked.length} of ${boxes.length} reviewed`;
    reset.hidden = !checked.length;
    return checked;
  }

  const defaultNote = note.textContent;

  function save() {
    const checked = render();
    try {
      if (checked.length) browser.localStorage.setItem(key, JSON.stringify(checked));
      else browser.localStorage.removeItem(key);
      note.textContent = defaultNote;
    } catch {
      note.textContent = 'Browser storage unavailable. Changes won’t be saved.';
    }
  }

  note.hidden = false;
  try {
    const saved = JSON.parse(browser.localStorage.getItem(key) ?? '[]');
    for (const box of boxes) box.checked = Array.isArray(saved) && saved.includes(box.value);
  } catch (error) {
    note.textContent = error instanceof SyntaxError
      ? 'Previous progress couldn’t be read. Check an item to start again.'
      : 'Browser storage unavailable. Changes won’t be saved.';
  }
  render();
  section.addEventListener('change', save);
  reset.addEventListener('click', () => {
    for (const box of boxes) box.checked = false;
    save();
    boxes[0].focus();
  });
}
