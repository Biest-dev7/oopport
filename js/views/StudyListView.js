export class StudyListView {
  constructor({ listEl, tagBarEl, countEl, emptyEl }) {
    Object.assign(this, { listEl, tagBarEl, countEl, emptyEl });
  }

  renderTags(allTags, selectedTags, onToggle) {
    this.tagBarEl.replaceChildren(
      ...allTags.map((tag) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tag-btn';
        btn.textContent = tag;
        btn.setAttribute('aria-pressed', String(selectedTags.has(tag)));
        btn.addEventListener('click', () => onToggle(tag));
        return btn;
      })
    );
  }

  renderItems(items) {
    this.countEl.textContent = `${items.length}개 항목`;
    this.emptyEl.hidden = items.length !== 0;
    this.listEl.replaceChildren(...items.map((item) => this.#card(item)));
  }

  // 이전 HTML과 같은 구조: article.card > h3 + p + p.tags
  #card(item) {
    const card = document.createElement('article');
    card.className = 'card';

    const h3 = document.createElement('h3');
    h3.textContent = item.title;

    const desc = document.createElement('p');
    desc.textContent = item.description;

    const tags = document.createElement('p');
    tags.className = 'tags';
    tags.textContent = item.tags.join('/');

    const meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = `${item.statusLabel()} · ${item.periodLabel()}`;

    card.append(h3, desc, tags, meta);
    return card;
  }
}
