# Portfolio OOP 개선 — "What I study" 섹션

## 1. 무엇을 왜 개선했는가
- 개선 대상: 포트폴리오의 `#projects` 섹션
- 이전 방식: index.html에 `<article class="card">` 2개가 직접 작성되어 있음.
  항목 추가 = HTML 블록 복사·수정, 입력 규칙 없음, 검색/필터 불가.
  → 이전 코드: [legacy/ 폴더 링크] / 보관 커밋: [커밋 해시 링크]
- 변경 방식: 데이터(studyData.js)를 StudyItem 객체로 만들고, 카탈로그 · 조회조건 · 화면 · 컨트롤러가
  역할을 나눠 협력하여 카드 생성, 검색, 태그 필터, 정렬을 처리.
  카드 DOM 구조와 CSS 클래스는 유지 → 화면은 같고 내부만 변경.

## 2. 객체와 협력
(표 + 협력 흐름 그림)

## 3. 적용한 OOP 개념
- 캡슐화: StudyCatalog#items, StudyQuery#tags/#keyword 는 private. 외부에는 복사본만 제공
- 불변 객체: StudyItem은 생성자에서 규칙 검증 후 freeze → 잘못된/변형된 객체가 존재할 수 없음
- 책임 위임: "이 항목이 조건에 맞나?"는 StudyItem이, "조건 조합"은 StudyQuery가 담당
- 상속/인터페이스 미사용: 표시 형태가 카드 1종, 항목 종류도 1종이라 다형성의 이득이 없음.
  카드/목록 전환 등 표시 방식이 늘어나면 View를 교체 가능한 형태로 확장 가능.

## 4. 중요한 설계 결정
1. 규칙을 StudyItem 생성자에 배치 (완료↔종료일 일관성 등)
   - 이점: 데이터 파일이든 테스트든 어떤 경로로 만들어도 잘못된 객체 불가
   - 비용: 생성 실패가 예외로 전달되어 호출부(StudyCatalog.loadFrom)에서 처리 필요
2. StudyQuery.apply()가 원본을 수정하지 않고 새 배열 반환 + 기본 정렬은 "등록순"
   - 이점: 조건 해제 시 원본 복원 보장, 이전 페이지와 같은 순서 유지
   - 비용: 조작마다 전체 재계산 (항목 수가 적어 영향 없음)
   - 한계: 태그는 AND 조건만, 새로고침 시 조건 초기화

## 5. 확인 사례
(테스트 표 + `node --test` 결과 캡처 + 수동 확인 M1~M8 스크린샷)

## 6. 새 항목 추가 방법
studyData.js에 객체 한 개 추가. 다른 파일 수정 불필요.

## 7. 참고 자료
MDN(Private class fields, ES Modules), Node.js test runner 문서 등
