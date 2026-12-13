export class StudySection {
  constructor({ catalog, query, view, controls }) {
    this.catalog = catalog;
    this.query = query;
    this.view = view;
    this.controls = controls; // { searchInput, sortSelect, resetBtn }
  }

  start() {
    const { searchInput, sortSelect, resetBtn } = this.controls;
    searchInput.addEventListener('input', () => this.onSearch(searchInput.value));
    sortSelect.addEventListener('change', () => this.onSort(sortSelect.value));
    resetBtn.addEventListener('click', () => this.onReset());
    this.refresh();
  }

  onSearch(text) { this.query.setKeyword(text); this.refresh(); }
  onTagToggle(tag) { this.query.toggleTag(tag); this.refresh(); }

  onSort(key) {
    try {
      this.query.setSort(key);
    } catch (e) {
      console.warn(e.message);
      this.controls.sortSelect.value = this.query.sortKey; // 화면도 유효한 상태로 복원
    }
    this.refresh();
  }

  onReset() {
    this.query.reset();
    this.controls.searchInput.value = '';
    this.controls.sortSelect.value = this.query.sortKey;
    this.refresh();
  }

  refresh() {
    const result = this.query.apply(this.catalog.all());
    this.view.renderTags(this.catalog.tags(), this.query.selectedTags, (t) => this.onTagToggle(t));
    this.view.renderItems(result);
  }
}
