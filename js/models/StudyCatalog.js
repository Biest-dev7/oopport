import { StudyItem, ValidationError } from './StudyItem.js';

export class StudyCatalog {
  #items = [];

  add(item) {
    if (!(item instanceof StudyItem)) throw new ValidationError('StudyItem만 등록할 수 있습니다.');
    if (this.#items.some((i) => i.id === item.id)) {
      throw new ValidationError(`이미 존재하는 id입니다: ${item.id}`);
    }
    this.#items.push(item);
  }

  /** 데이터 배열을 읽어 등록. 잘못된 항목은 건너뛰고 오류 메시지 목록을 반환 */
  loadFrom(dataList) {
    const errors = [];
    for (const data of dataList) {
      if (data === null || typeof data !== 'object') {
  errors.push('[알 수 없음] 항목이 객체가 아닙니다.');
  continue;
}

      try {
        this.add(new StudyItem(data));
      } catch (e) {
        if (!(e instanceof ValidationError)) throw e;
        errors.push(`[${data?.id ?? 'id 없음'}] ${e.message}`);
      }
    }
    return errors;
  }

  all() { return [...this.#items]; }               // 복사본 반환 (원본 보호)
  tags() { return [...new Set(this.#items.flatMap((i) => i.tags))].sort(); }
  get size() { return this.#items.length; }
}
