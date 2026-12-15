const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function createStore(file) {
  let recipes = [];
  if (file && fs.existsSync(file)) recipes = JSON.parse(fs.readFileSync(file, 'utf8'));
  const save = () => {
    if (!file) return;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(recipes, null, 2));
  };
  const list = (v) => (Array.isArray(v) ? v : String(v || '').split('\n'))
    .map((s) => String(s).trim()).filter(Boolean);

  function clean(input) {
    const title = String(input.title || '').trim();
    if (!title) throw new Error('Title is required');
    return {
      title,
      author: String(input.author || '').trim(),
      story: String(input.story || '').trim(),
      ingredients: list(input.ingredients),
      steps: list(input.steps),
    };
  }

  return {
    all: () => recipes,
    get: (id) => recipes.find((r) => r.id === id),
    create(input) {
      const r = { id: crypto.randomUUID(), ...clean(input), createdAt: new Date().toISOString() };
      recipes.push(r);
      save();
      return r;
    },
    update(id, input) {
      const r = recipes.find((x) => x.id === id);
      if (!r) return null;
      Object.assign(r, clean(input));
      save();
      return r;
    },
    remove(id) {
      const i = recipes.findIndex((x) => x.id === id);
      if (i < 0) return false;
      recipes.splice(i, 1);
      save();
      return true;
    },
  };
}

module.exports = { createStore };
