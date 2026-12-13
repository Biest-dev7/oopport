import { ValidationError } from './StudyItem.js';

const COMPARATORS = {
  original: () => 0, // 등록순 유지 (이전 페이지와 같은 순서)
  latest: (a, b) => b.start.localeCompare(a.start) || a.title.localeCompare(b.title),
  oldest: (a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title),
  title:  (a, b) => a.title.localeCompare(b.title),
};

export class StudyQuery {
  #keyword = '';
  #tags = new Set();
  #sortKey = 'original';

  get keyword() { return this.#keyword; }
  get selectedTags() { return new Set(this.#tags); }
  get sortKey() { return this.#sortKey; }

  setKeyword(text) { this.#keyword = String(text ?? ''); }

  toggleTag(tag) {
    this.#tags.has(tag) ? this.#tags.delete(tag) : this.#tags.add(tag);
  }

  setSort(key) {
    if (!Object.hasOwn(COMPARATORS, key)) throw new ValidationError(`지원하지 않는 정렬 기준입니다: ${key}`);
    this.#sortKey = key; // 검증 통과 후에만 상태 변경
  }

  reset() {
    this.#keyword = '';
    this.#tags.clear();
    this.#sortKey = 'original';
  }

  /** 원본을 변경하지 않고, 조건에 맞는 새 배열을 반환 (태그는 AND) */
  apply(items) {
    return items
      .filter((i) => i.matchesKeyword(this.#keyword) && i.hasAllTags(this.#tags))
      .sort(COMPARATORS[this.#sortKey]); // filter가 새 배열을 만들므로 원본 순서는 보존
  }
}
