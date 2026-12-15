const $ = (s) => document.querySelector(s);
const form = $('#form');
let recipes = [];
let editingId = null;

const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

async function load() {
  recipes = await (await fetch('/api/recipes')).json();
  render();
}

function render() {
  const q = $('#search').value.toLowerCase();
  const list = $('#list');
  list.replaceChildren();
  recipes
    .filter((r) => [r.title, r.author, r.story, ...r.ingredients].join(' ').toLowerCase().includes(q))
    .forEach((r) => {
      const card = el('div', undefined, 'recipe');
      card.append(el('h3', r.title));
      if (r.author) card.append(el('div', `by ${r.author}`, 'author'));
      if (r.story) card.append(el('p', r.story));
      if (r.ingredients.length) {
        card.append(el('h4', 'Ingredients'));
        const ul = el('ul');
        r.ingredients.forEach((i) => ul.append(el('li', i)));
        card.append(ul);
      }
      if (r.steps.length) {
        card.append(el('h4', 'Steps'));
        const ol = el('ol');
        r.steps.forEach((s) => ol.append(el('li', s)));
        card.append(ol);
      }
      const edit = el('button', 'Edit');
      edit.onclick = () => startEdit(r);
      const del = el('button', 'Delete');
      del.onclick = async () => {
        if (!confirm(`Delete "${r.title}"?`)) return;
        await fetch(`/api/recipes/${r.id}`, { method: 'DELETE' });
        load();
      };
      card.append(edit, del);
      list.append(card);
    });
}

function startEdit(r) {
  editingId = r.id;
  form.title.value = r.title;
  form.author.value = r.author;
  form.story.value = r.story;
  form.ingredients.value = r.ingredients.join('\n');
  form.steps.value = r.steps.join('\n');
  $('#form-title').textContent = 'Edit recipe';
  $('#cancel').hidden = false;
}

function reset() {
  editingId = null;
  form.reset();
  $('#form-title').textContent = 'Add a recipe';
  $('#cancel').hidden = true;
}

form.onsubmit = async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(form));
  await fetch(editingId ? `/api/recipes/${editingId}` : '/api/recipes', {
    method: editingId ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  reset();
  load();
};
$('#cancel').onclick = reset;
$('#search').oninput = render;
load();
