// 소속 대학별 파견교(협정교) 목록.
// 소속 대학을 고르면 그 학교가 보낼 수 있는 나라 · 학교만 보여주고, 학교마다 지원 기준(GPA·어학)을 같이 보여줘요.
// 목록이 없는 학교는 지금처럼 모든 나라와 일반 추천 학교를 보여줘요.
//
// 새 학교를 넣는 법: HOME_SCHOOLS 에 { key, name, aliases, updated, source, partners } 를 하나 더 추가하면 돼요.
// partners 한 줄: [나라 코드, 학교 이름, 구분(교환/방문/교환·방문), GPA 기준, 어학 기준 배열, 참고]
// 파견교는 학기마다 바뀌어요. 국제교류처 공고가 바뀌면 updated 날짜와 함께 고쳐 주세요.

const P = (country, name, type, gpa, lang = [], note = '') => ({ country, name, type, gpa, lang, note });

const GACHON = [
  // ── 미국 ──
  P('US', 'California State University, Fullerton (CSUF)', '교환', '2.5', ['TOEFL iBT 61', 'IELTS 5.5', 'TOEIC·ITP 불가']),
  P('US', 'Northwest University', '교환·방문', '3.5', ['TOEIC 715', 'TOEFL iBT 80', 'IELTS 6.5', 'TOEFL ITP 550'], '방문학생은 어학 요건 없음'),
  P('US', 'University of Southern California (USC)', '방문', '2.5', ['어학 성적 필요 없음']),
  P('US', 'University of California, Irvine', '방문', '3.0', ['TOEIC 785'], '세부 기준은 모집요강 pdf 참고'),
  P('US', 'University of California, Los Angeles (UCLA)', '방문', '3.0', ['TOEFL iBT 80', 'TOEIC 685', 'IELTS 6.5', 'Duolingo 115']),
  P('US', 'California State University, Long Beach (영어과정)', '방문', '2.5', []),
  P('US', 'California State University, Long Beach (전공과정)', '방문', '2.6', ['TOEFL iBT 61', 'IELTS 6.0 (모든 영역 5.5)', 'Duolingo 105']),
  P('US', 'University of California, Santa Barbara', '방문', '3.2', ['IELTS 6.5', 'Duolingo 105', 'TOEIC 760', 'TOEFL iBT 80']),
  P('US', 'University of California, Berkeley (전공과정)', '방문', '3.4', ['TOEIC 750', 'Duolingo 125', 'IELTS 7.0', 'TOEFL iBT 90']),
  P('US', 'University of Central Oklahoma (UCO)', '방문', '3.0', ['TOEFL iBT 61', 'TOEFL PBT 500', 'IELTS 5.5', 'PTE 44', 'TOEIC 불가']),
  P('US', 'University of Florida', '방문', '2.5', ['어학 성적 필요 없음']),
  P('US', 'University of Nevada, Las Vegas', '방문', '3.5', ['TOEFL iBT 61', 'IELTS 6.0', 'TOEIC 650']),
  P('US', 'San Diego State University (전공과정)', '방문', '2.5', ['TOEFL iBT 64', 'Duolingo 95']),
  P('US', 'San Diego State University (어학과정)', '방문', '2.5', []),
  // ── 캐나다 ──
  P('CA', 'Algoma University', '교환', '', ['TOEFL iBT 79', 'IELTS 6.0 (모든 영역 6.0)']),
  P('CA', 'Thompson Rivers University', '방문', '2.5', [], '어학 성적에 따라 들을 수 있는 과목이 달라요'),
  P('CA', 'University of Guelph', '방문', '2.5', ['TOEFL iBT 56', 'IELTS 5.5', 'TOEIC 600']),
  // ── 영국 ──
  P('GB', 'SOAS University of London', '교환', '3.8', ['ITP 불가'], '어학 기준은 모집요강 참고'),
  P('GB', 'York St John University', '교환', '3.0', ['TOEFL iBT 75', 'IELTS 6.0 (모든 영역 5.5)', 'Duolingo 105']),
  P('GB', 'University of Wolverhampton', '방문', '2.5', ['TOEFL iBT 65', 'IELTS 5.5', 'TOEIC 620']),
  P('GB', 'Burton and South Derbyshire College', '방문', '2.5', ['TOEFL iBT 57', 'IELTS 4.5', 'TOEIC 550', 'TOEFL ITP 543']),
  P('GB', 'University of Leeds', '방문', '2.5', ['TOEFL iBT 50', 'IELTS 4.0', 'TOEIC 500'], '어학 성적이 없으면 온라인 영어 테스트'),
  // ── 유럽 ──
  P('IE', 'University College Cork', '방문', '2.5', ['어학 성적 필요 없음']),
  P('FR', 'Université Jean Moulin Lyon 3', '교환', '2.5', ['TOEIC 800']),
  P('FR', 'EPITA (School of Engineering and Computer Science)', '교환', '', ['TOEFL iBT 80', 'TOEIC 750', 'IELTS 6.0']),
  P('DE', 'OTH Amberg-Weiden', '교환', '2.5', ['TOEFL iBT 71', 'IELTS 6.0', 'TOEIC 780']),
  P('IT', 'University of Salerno (UNISA)', '교환', '2.5', ['TOEFL iBT 71', 'TOEIC 750', 'IELTS 6.0']),
  P('IT', 'Sapienza University of Rome', '교환', '2.5', ['TOEIC 750', 'TOEFL iBT 71', 'TOEFL ITP 543', 'IELTS 6.0']),
  P('IT', "University of Naples L'Orientale", '교환', '2.5', ['TOEFL iBT 42', 'IELTS 4.0', 'TOEIC 550']),
  P('PL', 'Adam Mickiewicz University, Poznań', '교환', '2.5', ['TOEIC 750']),
  P('PL', 'University of Wrocław', '교환', '3.0', ['TOEIC 750']),
  P('PL', 'Warsaw University of Life Sciences (SGGW)', '교환', '3.6', ['TOEIC 785']),
  P('LT', 'Kaunas University of Technology', '교환', '2.5', ['TOEIC 750', 'TOEFL ITP 543', 'TOEFL iBT 70', 'IELTS 5.5']),
  P('HU', 'Eötvös Loránd University (ELTE)', '교환', '2.5', ['TOEFL iBT 71', 'TOEIC 750', 'TOEFL ITP 543']),
  P('RO', 'University of Bucharest', '교환', '', [], '지원 기준은 모집 공고에서 확인'),
  P('MT', 'University of Malta', '방문', '2.5', ['TOEFL iBT 80', 'IELTS 6.0', 'TOEIC 790'], '2027-1학기 미파견'),
  // ── 아시아 · 오세아니아 ──
  P('MY', 'Universiti Malaya', '교환', '3.5', ['TOEIC 690', 'IELTS 6.0', 'TOEFL iBT 80'], '어학 성적이 없으면 추천서로 대신할 수 있어요 (최종 합격자)'),
  P('SG', 'Nanyang Polytechnic (Business)', '교환', '2.7', ['IELTS 6.0', 'TOEFL iBT 60', 'TOEIC 750'], '어학 성적이 없으면 추천서로 대신할 수 있어요 (최종 합격자)'),
  P('SG', 'Nanyang Polytechnic (IT)', '교환', '3.0', ['TOEIC 500']),
  P('TH', 'Chiang Mai University', '교환', '3.4', ['TOEFL PBT 500', 'IELTS 5.0', 'TOEIC 600']),
  P('AU', 'Deakin University (전공과정)', '방문', '3.0', ['IELTS 6.0']),
  P('AU', 'Deakin University (영어과정)', '방문', '3.0', [], '현지 도착 후 레벨테스트'),
  P('AU', 'Griffith University (전공과정)', '방문', '3.0', ['IELTS 6.0 (모든 영역 5.5)', 'TOEFL iBT 71']),
  P('AU', 'Griffith University (영어과정)', '방문', '3.0', [], '2027-1학기 미파견 · 출국 전 온라인 테스트'),
  P('JP', 'Teikyo University', '교환', '2.5', ['JLPT N2']),
  P('JP', 'Okinawa International University', '교환', '2.5', ['JLPT N2']),
  P('JP', 'Mejiro University', '교환', '2.5', ['JLPT N3', 'JPT 500']),
  P('JP', 'Otemae University', '교환', '3.0', ['JLPT N2'], '여학생만 지원 가능 (남자 기숙사 부족)'),
  P('JP', 'Tokyo Seitoku University', '교환', '2.5', ['JLPT N2']),
  P('JP', 'Osaka International University', '교환', '2.5', ['JLPT N4'], '32학점 이상 이수 · N1 이면 일부 학부 수업 가능'),
  P('JP', 'Japan University of Economics', '교환', '', [], '지원 기준은 모집 공고에서 확인'),
  P('JP', 'Oita University', '교환', '2.5', ['JLPT N2', 'IELTS 6.0', 'TOEFL PBT 500', 'JPT 불가']),
  P('JP', 'Osaka Gakuin University', '교환', '2.5', ['JLPT N2']),
  P('JP', 'Hannan University', '교환', '', ['JLPT N2']),
  P('CN', 'Ludong University', '교환', '2.5', ['HSK 제한 없음']),
  P('CN', 'Shandong University, Jinan', '교환', '2.8', ['HSK 4급']),
  P('CN', 'Shandong University, Weihai', '교환', '3.2', ['HSK 4급 수준', 'IELTS 6.0', 'TOEFL iBT 80']),
  P('CN', 'Beijing Institute of Technology', '교환', '3.0', ['HSK 5급 (중국어 수업일 때)']),
  P('CN', 'Hangzhou Normal University', '교환', '2.7', ['TOEFL iBT 78', 'IELTS 5.5', 'Duolingo 90', 'HSK 4급 수준']),
  P('TW', 'National Chung Cheng University (CCU)', '교환', '2.5', ['HSK 제한 없음']),
  P('TW', 'Ming Chuan University', '교환', '2.5', ['TOEFL iBT 61', 'IELTS 5.0', 'TOEIC 550', 'HSK 4급', 'TOCFL B2']),
  P('TW', 'Chang Gung University', '교환', '2.8', ['TOEIC 600', 'TOCFL A2', 'HSK 4급 수준']),
];

export const HOME_SCHOOLS = [
  {
    key: 'gachon',
    name: '가천대학교',
    aliases: ['가천대학교', '가천대', '가천', 'gachon', 'gachon university'],
    updated: '2026-12-04',
    source: { name: '가천대 국제교류처 교환·방문학생 파견교 리스트', url: 'https://copper-pine-91e.notion.site/gachon-outbound-list' },
    contact: 'exchange@gachon.ac.kr',
    partners: GACHON,
  },
];

const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
// 적은 학교 이름으로 목록 찾기 ('가천대', 'Gachon University' 처럼 적어도 찾아요)
export function homeSchoolOf(name) {
  const n = norm(name);
  if (!n) return null;
  return HOME_SCHOOLS.find((h) => h.aliases.some((a) => n === norm(a) || n.startsWith(norm(a)))) || null;
}
export const partnersIn = (home, countryCode) => (home ? home.partners.filter((p) => p.country === countryCode) : []);
export const partnerOf = (home, schoolName) => (home ? home.partners.find((p) => p.name === schoolName) || null : null);
// 어학 기준 한 줄 ('TOEIC 750 · IELTS 6.0 이상')
export const langLine = (p) => {
  const list = p.lang.filter((l) => !/불가|필요 없음|제한 없음/.test(l));
  const extra = p.lang.filter((l) => /필요 없음|제한 없음/.test(l));
  if (list.length) return `${list.slice(0, 3).join(' · ')} 이상${list.length > 3 ? ' 등' : ''}`;
  return extra[0] || '';
};
