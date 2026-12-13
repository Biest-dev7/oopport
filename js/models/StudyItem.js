export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

const STATUS_LABEL = Object.freeze({ planned: '예정', studying: '학습 중', done: '완료' });
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isMonth = (v) => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

export class StudyItem {
  constructor({ id, title, description = '', tags, status, start, end = null }) {
    if (!isText(id)) throw new ValidationError('id는 필수입니다.');
    if (!isText(title)) throw new ValidationError('제목은 비어 있을 수 없습니다.');
    if (!Object.hasOwn(STATUS_LABEL, status)) throw new ValidationError(`알 수 없는 상태입니다: ${status}`);
    if (!isMonth(start)) throw new ValidationError('시작일은 YYYY-MM 형식이어야 합니다.');
    if (end !== null && !isMonth(end)) throw new ValidationError('종료일은 YYYY-MM 형식이어야 합니다.');
    if (end !== null && end < start) throw new ValidationError('종료일은 시작일보다 빠를 수 없습니다.');
    if (status === 'done' && end === null) throw new ValidationError('완료 상태에는 종료일이 필요합니다.');
    if (status !== 'done' && end !== null) throw new ValidationError('종료일은 완료 상태에서만 가질 수 있습니다.');

    if (tags !== undefined && !Array.isArray(tags)) throw new ValidationError('태그는 배열이어야 합니다.');
    const cleanTags = [...new Set((tags ?? []).map((t) => String(t).trim()).filter(Boolean))];
    if (cleanTags.length === 0) throw new ValidationError('태그는 1개 이상 필요합니다.');

    this.id = id.trim();
    this.title = title.trim();
    this.description = description;
    this.tags = Object.freeze(cleanTags);
    this.status = status;
    this.start = start;
    this.end = end;
    Object.freeze(this); // 검증된 상태가 이후에 깨지지 않도록 불변 처리
  }

  statusLabel() { return STATUS_LABEL[this.status]; }

  periodLabel() { return `${this.start} ~ ${this.end ?? '진행 중'}`; }

  matchesKeyword(keyword) {
    const k = keyword.trim().toLowerCase();
    if (k === '') return true;
    return [this.title, this.description, ...this.tags].join(' ').toLowerCase().includes(k);
  }

  hasAllTags(selectedTags) {
    return [...selectedTags].every((t) => this.tags.includes(t));
  }
}
