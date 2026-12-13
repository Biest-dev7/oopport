import { StudyCatalog } from './models/StudyCatalog.js';
import { StudyQuery } from './models/StudyQuery.js';
import { StudyListView } from './views/StudyListView.js';
import { StudySection } from './StudySection.js';
import { STUDY_DATA } from './data/studyData.js';

const $ = (id) => document.getElementById(id);

const catalog = new StudyCatalog();
catalog.loadFrom(STUDY_DATA).forEach((msg) => console.error('[데이터 오류]', msg));

new StudySection({
  catalog,
  query: new StudyQuery(),
  view: new StudyListView({
    listEl: $('study-list'), tagBarEl: $('study-tags'),
    countEl: $('study-count'), emptyEl: $('study-empty'),
  }),
  controls: { searchInput: $('study-search'), sortSelect: $('study-sort'), resetBtn: $('study-reset') },
}).start();
