import test from 'node:test';
import assert from 'node:assert/strict';
import { StudyItem, ValidationError } from '../js/models/StudyItem.js';
import { StudyCatalog } from '../js/models/StudyCatalog.js';
import { StudyQuery } from '../js/models/StudyQuery.js';
import { STUDY_DATA } from '../js/data/studyData.js';

const make = (o = {}) => new StudyItem({
  id: 'x', title: 'X', tags: ['JS'], status: 'studying', start: '2026-01', ...o,
});
const setup = () => {
  const c = new StudyCatalog();
  c.add(make({ id: '1', title: 'Alpha', start: '2026-01', tags: ['JS', 'OOP'] }));
  c.add(make({ id: '2', title: 'Beta',  start: '2026-03', tags: ['CSS'] }));
  c.add(make({ id: '3', title: 'Gamma', start: '2026-02', tags: ['JS'] }));
  return c;
};
const titles = (a) => a.map((i) => i.title);

test('정상: 태그 필터', () => {
  const q = new StudyQuery(); q.toggleTag('JS');
  assert.deepEqual(titles(q.apply(setup().all())), ['Alpha', 'Gamma']);
});
test('정상: 검색어 + 최신순 (대소문자 무시)', () => {
  const q = new StudyQuery(); q.setKeyword('JS'); q.setSort('latest');
  assert.deepEqual(titles(q.apply(setup().all())), ['Gamma', 'Alpha']);
});
test('예외: 빈 제목 거부', () => assert.throws(() => make({ title: '  ' }), ValidationError));
test('예외: 태그 없음 거부', () => assert.throws(() => make({ tags: [] }), ValidationError));
test('예외: 종료일 < 시작일 거부', () =>
  assert.throws(() => make({ status: 'done', start: '2026-05', end: '2026-01' }), ValidationError));
test('예외: 완료 상태인데 종료일 없음 거부', () =>
  assert.throws(() => make({ status: 'done' }), ValidationError));
test('예외: 진행 중인데 종료일 있음 거부', () =>
  assert.throws(() => make({ status: 'studying', end: '2026-02' }), ValidationError));
test('예외: 알 수 없는 상태 거부 (상속 속성 이름 포함)', () =>
  assert.throws(() => make({ status: 'toString' }), ValidationError));
test('예외: 지원하지 않는 정렬 기준 거부 (상속 속성 이름 포함)', () =>
  assert.throws(() => new StudyQuery().setSort('constructor'), ValidationError));
test('예외: 중복 id 거부 후 크기 유지', () => {
  const c = setup();
  assert.throws(() => c.add(make({ id: '1' })), ValidationError);
  assert.equal(c.size, 3);
});
test('예외: loadFrom은 잘못된 항목만 건너뛰고 나머지는 등록', () => {
  const c = new StudyCatalog();
  const errors = c.loadFrom([
    { id: 'ok', title: 'OK', tags: ['A'], status: 'studying', start: '2026-01' },
    { id: 'bad', title: '', tags: ['A'], status: 'studying', start: '2026-01' },
  ]);
  assert.equal(c.size, 1);
  assert.equal(errors.length, 1);
});
test('예외: loadFrom은 null·잘못된 타입 항목도 건너뜀', () => {
  const c = new StudyCatalog();
  const errors = c.loadFrom([null, { id: 'a', title: 'A', tags: 'JS', status: 'studying', start: '2026-01' }]);
  assert.equal(c.size, 0);
  assert.equal(errors.length, 2);
});
test('경계: 검색 결과 없음', () => {
  const q = new StudyQuery(); q.setKeyword('zzz');
  assert.deepEqual(q.apply(setup().all()), []);
});
test('경계: 빈 카탈로그', () => {
  assert.deepEqual(new StudyQuery().apply(new StudyCatalog().all()), []);
});
test('경계: 조건 해제 시 전체 복원', () => {
  const q = new StudyQuery(); const c = setup();
  q.setKeyword('alpha'); q.toggleTag('JS'); q.setSort('title'); q.reset();
  assert.deepEqual(titles(q.apply(c.all())), ['Alpha', 'Beta', 'Gamma']);
});
test('상태 유지: 잘못된 정렬 거부 시 기존 기준 유지', () => {
  const q = new StudyQuery(); q.setSort('title');
  assert.throws(() => q.setSort('random'), ValidationError);
  assert.equal(q.sortKey, 'title');
});
test('상태 유지: apply가 입력 배열의 순서를 바꾸지 않음', () => {
  const items = setup().all();
  const before = titles(items);
  const q = new StudyQuery(); q.setSort('latest');
  q.apply(items);
  assert.deepEqual(titles(items), before);
});
test('상태 유지: all() 결과를 변경해도 원본 불변', () => {
  const c = setup(); c.all().pop();
  assert.equal(c.size, 3);
});
test('불변: 생성된 StudyItem은 변경할 수 없음', () => {
  const item = make();
  assert.throws(() => { item.title = 'changed'; }, TypeError);
});
test('확장: 새 항목 추가가 기존 필터에 즉시 반영', () => {
  const c = setup(); const q = new StudyQuery(); q.toggleTag('CSS');
  assert.equal(q.apply(c.all()).length, 1);
  c.add(make({ id: '4', title: 'Delta', tags: ['CSS'] }));
  assert.equal(q.apply(c.all()).length, 2);
});
test('리팩터링 유지: 실제 데이터를 조건 없이 표시하면 이전 카드 2개가 같은 순서로 존재', () => {
  const c = new StudyCatalog(); c.loadFrom(STUDY_DATA);
  const result = new StudyQuery().apply(c.all());
  assert.deepEqual(titles(result).slice(0, 2), ['OOP', 'Algorithm']);
  assert.deepEqual([...result[0].tags], ['Java', 'Python']);
});
