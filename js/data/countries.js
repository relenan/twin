// 나라별 서류·절차. 이탈리아는 italy.js 에 가장 자세히, 나머지는 여기 "기본 안내"로 들어 있어요.
//
// 규칙 (italy.js 와 같아요)
// - 날짜는 출국일/도착일 기준 "권장일". 공식 마감은 학교·대사관마다 달라서 사용자가 "내 날짜"로 바꿀 수 있어요.
// - desc 는 처음 보는 사람도 알 수 있게 한 줄로. official 은 공식 안내 링크.
// - 비자 규정은 체류 기간·국적·해마다 달라져요. 모든 나라 정보는 초안이니 공식 출처로 확인한 뒤 고쳐 주세요.
import { ITALY_ITEMS, SUMMARIES, HOST_SCHOOLS_IT } from './italy.js';

export { SUMMARIES };

export const FOLDERS = [
  { key: 'school', name: '학교 서류', lane: '학교 서류', color: '#4C8DF6' },
  { key: 'visa', name: '비자·입국', lane: '비자 준비', color: '#FF6A4D' },
  { key: 'arrival', name: '도착 후', lane: '현지 정착', color: '#1FB5A3' },
];

export const LEVELS = {
  HARD: { name: 'HARD', label: '서류 집중형', desc: '출국 전에 대사관 비자 서류가 많아요' },
  MIDDLE: { name: 'MIDDLE', label: '학교 주도형', desc: '학교가 비자를 같이 챙기거나 도착 후 신청해요' },
  EASY: { name: 'EASY', label: '생활 집중형', desc: '한 학기라면 비자 부담이 적어요' },
};

// 모든 나라 공통: 소속 대학에 내는 서류 (학교마다 조금씩 달라요)
export const SCHOOL_ITEMS = [
  { id: 'sc-application', folder: 'school', title: '참가신청서', desc: '교환학생 프로그램에 지원하는 첫 서류예요. 소속 대학 국제처 공지 양식으로 내요.', to: '소속 대학', anchor: 'departure', offset: -120, hint: '국제처 공지 양식' },
  { id: 'sc-language', folder: 'school', title: '어학 성적 증명서', desc: '파견교가 요구하는 어학 점수를 증명해요. 점수 기준은 파견교 안내를 보세요.', to: '소속 대학', anchor: 'departure', offset: -118, hint: '파견교 요구 점수 확인' },
  { id: 'sc-pledge', folder: 'school', title: '교환학생 서약서', desc: '파견 기간에 학교 규정을 지키겠다는 약속 서류예요.', to: '소속 대학', anchor: 'departure', offset: -105 },
  { id: 'sc-la', folder: 'school', title: '수학계획서 (Learning Agreement)', desc: '파견교에서 들을 과목을 두 학교가 미리 승인하는 서류예요.', to: '소속 대학 · 파견교', anchor: 'departure', offset: -95, hint: '양쪽 학교 서명 필요', summary: 'learning' },
  { id: 'sc-transcript', folder: 'school', title: '영문 성적증명서', desc: '지금까지의 성적을 영어로 발급한 서류예요. 학교 포털에서 뗄 수 있어요.', to: '소속 대학 · 파견교', anchor: 'departure', offset: -90 },
  { id: 'sc-credit', folder: 'school', title: '학점취득 현황표 · 학점인정 사전 신청', desc: '돌아와서 학점을 인정받으려면 출국 전에 미리 신청해 둬요.', to: '소속 대학', anchor: 'departure', offset: -45 },
  { id: 'sc-report', folder: 'school', title: '출국신고서', desc: '출국 일정과 현지 연락처를 학교에 알리는 서류예요.', to: '소속 대학', anchor: 'departure', offset: -20, hint: '항공권 확정 후 제출' },
];

// ───────── 여러 나라가 같이 쓰는 서류 조각 ─────────
const passport = (p) => ({ id: `${p}-passport`, folder: 'visa', title: '여권 (유효기간 확인)', desc: '해외에서 신분증이 되는 서류예요. 귀국일 이후까지 넉넉히 남아 있어야 해요.', to: '본인', anchor: 'departure', offset: -90, hint: '귀국일 이후까지 넉넉히', tip: '보관함에 여권 사본을 올리고 만료일을 적으면 남은 날을 알려줘요.', vault: true });
const acceptance = (p, title = '파견교 입학허가서', offset = -80) => ({ id: `${p}-acceptance`, folder: 'visa', title, desc: '파견교가 나를 학생으로 받아준다는 증명이에요. 비자·입국 심사에 필요해요.', to: '파견교', anchor: 'departure', offset, vault: true });
const insurance = (p, hint = '보장 기간이 체류 기간을 덮는지', offset = -45) => ({ id: `${p}-insurance`, folder: 'visa', title: '해외 체류 보험 가입', desc: '현지에서 아프거나 다쳤을 때를 대비한 보험이에요. 영문 증서를 받아 두세요.', to: '보험사', anchor: 'departure', offset, hint, vault: true });
const bank = (p, title = '영문 잔액증명서 (재정 증명)', hint = '기준 금액은 공식 안내로 확인', offset = -40) => ({ id: `${p}-bank`, folder: 'visa', title, desc: '머무는 동안 생활비를 낼 수 있다는 걸 보여주는 은행 서류예요.', to: '대사관 · 파견교', anchor: 'departure', offset, hint, vault: true });
const housing = (p, hint = '기숙사 배정서 · 계약서', offset = -40) => ({ id: `${p}-housing`, folder: 'visa', title: '숙소 구하기 · 숙소 서류', desc: '현지에서 어디 사는지 정하고, 그걸 증명하는 서류(배정서·계약서)를 받아요.', to: '본인', anchor: 'departure', offset, hint });
const flight = (p, offset = -35) => ({ id: `${p}-flight`, folder: 'visa', title: '항공권 예약', desc: '언제 가고 돌아오는지 정하는 항공권이에요. 예약 확인서를 보관해요.', to: '본인', anchor: 'departure', offset });
const photo = (p, offset = -45) => ({ id: `${p}-photo`, folder: 'visa', title: '증명사진', desc: '비자 신청서에 붙이는 사진이에요. 나라마다 규격이 달라요.', to: '대사관', anchor: 'departure', offset });
const visit = (p, offset, title = '대사관·비자센터 방문 · 서류 제출', official) => ({ id: `${p}-visit`, folder: 'visa', title, desc: '예약한 날 서류 원본과 사본을 들고 가서 내는 단계예요.', to: '대사관 · 비자센터', anchor: 'departure', offset, official });
const receive = (p, offset = -21) => ({ id: `${p}-receive`, folder: 'visa', title: '비자 수령', desc: '비자가 붙은 여권(또는 전자비자)을 받아요. 이름 철자와 기간을 꼭 확인해요.', to: '대사관', anchor: 'departure', offset, hint: '이름 철자·기간 확인' });
const incoming = (p, alert) => ({ id: `${p}-incoming`, folder: 'arrival', title: '파견교 국제처 등록 · 오리엔테이션', desc: '도착해서 파견교 국제처에 학생 등록을 하는 단계예요.', to: '파견교 국제처', anchor: 'arrival', offset: 3, ...(alert ? { alert: 'arrival', short: '학교 등록' } : {}) });
const carry = (p) => ({ id: `${p}-carry`, folder: 'visa', title: '입국 심사용 서류 챙기기', desc: '입학허가서·숙소·보험·재정 서류를 출력해 기내에 들고 타요. 입국 심사에서 물어볼 수 있어요.', to: '본인', anchor: 'departure', offset: -7 });

// ───────── 나라 목록 ─────────
export const COUNTRIES = [
  {
    code: 'IT', name: '이탈리아', level: 'HARD', detail: 'full',
    summary: '출국 전 학생 비자 + 도착 후 8근무일 안에 체류허가',
    schools: HOST_SCHOOLS_IT,
    items: ITALY_ITEMS,
  },
  {
    code: 'ES', name: '스페인', level: 'HARD',
    summary: '90일 넘게 공부하면 출국 전 학생 비자',
    items: [
      passport('es'), acceptance('es'), insurance('es', '공백·자기부담 조건 확인'), bank('es'),
      { id: 'es-medical', folder: 'visa', title: '건강진단서', desc: '심각한 전염병이 없다는 의사 소견서예요. 체류가 길면 요구돼요.', to: '대사관', anchor: 'departure', offset: -60, hint: '180일 넘게 머물 때 · 번역 필요' },
      { id: 'es-criminal', folder: 'visa', title: '범죄경력회보서 (아포스티유)', desc: '범죄 기록이 없다는 증명이에요. 경찰서에서 떼고 아포스티유를 받아요.', to: '대사관', anchor: 'departure', offset: -60, hint: '180일 넘게 머물 때' },
      { id: 'es-form', folder: 'visa', title: '학생 비자 신청 · 방문 예약', desc: '대사관에 낼 신청서를 쓰고 방문 날짜를 잡아요.', to: '주한 스페인 대사관', anchor: 'departure', offset: -55, official: { name: '스페인 외교부', url: 'https://www.exteriores.gob.es' }, alert: 'booking', short: '비자 예약' },
      photo('es', -55), visit('es', -45), receive('es'), housing('es'), flight('es'),
      incoming('es'),
      { id: 'es-padron', folder: 'arrival', title: '거주지 등록 (Empadronamiento)', desc: '시청에 사는 곳을 등록하는 절차예요. 외국인 등록증 신청에 필요해요.', to: '시청', anchor: 'arrival', offset: 10 },
      { id: 'es-tie', folder: 'arrival', title: '외국인 등록증 (TIE) 신청', desc: '체류가 180일을 넘으면 도착 후 한 달 안에 경찰서 예약을 잡아 신청해요.', to: '경찰서 (Extranjería)', anchor: 'arrival', offset: 30, hint: '180일 넘을 때 · 도착 후 30일 안', alert: 'arrival', short: '외국인등록' },
    ],
  },
  {
    code: 'FR', name: '프랑스', level: 'HARD',
    summary: 'Campus France 절차 → 학생 비자, 도착 후 온라인 등록',
    items: [
      passport('fr'), acceptance('fr', '파견교 입학허가서', -100),
      { id: 'fr-campus', folder: 'visa', title: 'Campus France 온라인 절차', desc: '한국 학생은 프랑스 학생 비자 전에 Campus France 온라인 신청을 먼저 해요.', to: 'Campus France', anchor: 'departure', offset: -90, official: { name: 'Campus France', url: 'https://www.campusfrance.org' } },
      { id: 'fr-interview', folder: 'visa', title: 'Campus France 면담', desc: '온라인 신청 뒤 진행하는 짧은 면담이에요. 공부 계획을 이야기해요.', to: 'Campus France', anchor: 'departure', offset: -70 },
      { id: 'fr-visa', folder: 'visa', title: '학생 비자 신청 (France-Visas) · 예약', desc: 'France-Visas 사이트에서 신청서를 쓰고 비자센터 방문 날짜를 잡아요.', to: '비자센터', anchor: 'departure', offset: -55, official: { name: 'France-Visas', url: 'https://france-visas.gouv.fr' }, alert: 'booking', short: '비자 예약' },
      insurance('fr'), bank('fr'), housing('fr'), photo('fr', -55), visit('fr', -45), receive('fr'), flight('fr'),
      incoming('fr'),
      { id: 'fr-validation', folder: 'arrival', title: '장기 학생 비자 온라인 등록 (VLS-TS일 때)', desc: '장기 학생 비자(VLS-TS)를 받았다면 도착 후 3개월 안에 온라인으로 등록해요.', to: '프랑스 내무부 (ANEF)', anchor: 'arrival', offset: 60, hint: '비자 종류에 따라 · 3개월 안', official: { name: 'ANEF', url: 'https://administration-etrangers-en-france.interieur.gouv.fr' }, alert: 'arrival', short: '비자 등록' },
      { id: 'fr-caf', folder: 'arrival', title: '주거보조금 (CAF) 신청 (선택)', desc: '조건이 맞으면 월세 일부를 지원받을 수 있어요.', to: 'CAF', anchor: 'arrival', offset: 20, official: { name: 'CAF', url: 'https://www.caf.fr' } },
    ],
  },
  {
    code: 'US', name: '미국', level: 'HARD',
    summary: 'DS-2019(I-20) → SEVIS 납부 → DS-160 → 대사관 인터뷰',
    items: [
      passport('us'),
      { id: 'us-ds2019', folder: 'visa', title: 'DS-2019 (또는 I-20) 받기', desc: '파견교가 보내주는 학생 신분 서류예요. 이게 있어야 비자를 신청할 수 있어요.', to: '파견교', anchor: 'departure', offset: -100, vault: true },
      { id: 'us-sevis', folder: 'visa', title: 'SEVIS 비용 (I-901) 납부', desc: '미국 유학생 관리 시스템 비용이에요. 인터뷰 전에 내고 영수증을 챙겨요.', to: '미국 국토안보부', anchor: 'departure', offset: -80, official: { name: 'FMJfee (I-901)', url: 'https://www.fmjfee.com' } },
      { id: 'us-ds160', folder: 'visa', title: 'DS-160 온라인 신청서', desc: '미국 비자 온라인 신청서예요. 확인 페이지를 출력해 인터뷰에 가져가요.', to: '미국 국무부', anchor: 'departure', offset: -75, official: { name: 'DS-160 (CEAC)', url: 'https://ceac.state.gov' } },
      { id: 'us-interview', folder: 'visa', title: '대사관 인터뷰 예약', desc: '주한 미국 대사관 비자 인터뷰 날짜를 잡아요. 성수기엔 빨리 차요.', to: '주한 미국 대사관', anchor: 'departure', offset: -70, official: { name: '주한 미국 대사관', url: 'https://kr.usembassy.gov' }, alert: 'booking', short: '인터뷰 예약' },
      bank('us', '재정 증명 (잔액증명서·장학 증명)'), insurance('us', '파견교 보험 기준 확인'), photo('us', -70),
      visit('us', -60, '대사관 인터뷰 · 서류 제출'), receive('us', -45), housing('us'), flight('us'),
      { id: 'us-checkin', folder: 'arrival', title: '국제처 체크인 (SEVIS 활성화)', desc: '도착하면 파견교 국제처에 꼭 체크인해야 학생 신분이 유지돼요.', to: '파견교 국제처', anchor: 'arrival', offset: 3, alert: 'arrival', short: '체크인' },
      { id: 'us-phone', folder: 'arrival', title: '현지 유심·계좌 만들기', desc: '현지 번호와 계좌가 있으면 학교·집 연락이 편해요.', to: '본인', anchor: 'arrival', offset: 7 },
    ],
  },
  {
    code: 'CN', name: '중국', level: 'HARD',
    summary: 'JW202 → 비자센터 신청, 도착 후 24시간 안에 거주 등록',
    items: [
      passport('cn'), acceptance('cn', '입학허가서 (录取通知书)'),
      { id: 'cn-jw', folder: 'visa', title: 'JW202 / JW201 표 받기', desc: '유학생 비자에 필요한 정부 승인 서류예요. 파견교가 보내줘요.', to: '파견교', anchor: 'departure', offset: -75, vault: true },
      { id: 'cn-health', folder: 'visa', title: '외국인 건강검진표 (장기 체류 시)', desc: '180일 넘게 머물면 정해진 양식의 건강검진이 필요할 수 있어요.', to: '병원', anchor: 'departure', offset: -60, hint: '180일 넘게 머물 때' },
      { id: 'cn-form', folder: 'visa', title: '비자 신청서 · 비자센터 예약', desc: '온라인 신청서를 쓰고 중국 비자센터 방문 날짜를 잡아요.', to: '중국 비자신청서비스센터', anchor: 'departure', offset: -50, official: { name: '중국 비자신청서비스센터', url: 'https://www.visaforchina.cn' }, alert: 'booking', short: '비자 예약' },
      photo('cn', -50), visit('cn', -40), receive('cn', -28), insurance('cn'), housing('cn'), flight('cn'),
      { id: 'cn-register', folder: 'arrival', title: '거주 등록 (도착 24시간 안)', desc: '도착 후 24시간 안에 사는 곳을 등록해요. 호텔은 자동, 기숙사·자취는 학교나 파출소에서 해요.', to: '파출소 · 학교', anchor: 'arrival', offset: 1, alert: 'arrival', short: '거주 등록' },
      incoming('cn'),
      { id: 'cn-permit', folder: 'arrival', title: '거류허가 신청 (X1 비자일 때)', desc: 'X1 비자(180일 초과)로 들어갔다면 도착 후 30일 안에 거류허가로 바꿔요.', to: '출입국관리국', anchor: 'arrival', offset: 30, hint: 'X1 비자일 때' },
    ],
  },
  {
    code: 'SG', name: '싱가포르', level: 'MIDDLE',
    summary: '학교가 등록 → Student’s Pass 온라인 신청 → 도착 후 발급',
    items: [
      passport('sg'), acceptance('sg'),
      { id: 'sg-solar', folder: 'visa', title: 'Student’s Pass 온라인 신청 (SOLAR)', desc: '파견교가 등록해 주면 내가 온라인으로 학생패스 신청서를 내요.', to: 'ICA', anchor: 'departure', offset: -75, official: { name: 'ICA Student’s Pass', url: 'https://www.ica.gov.sg' } },
      { id: 'sg-ipa', folder: 'visa', title: 'IPA (원칙 승인) 레터 받기', desc: '학생패스가 승인되면 오는 레터예요. 입국할 때 보여줘요.', to: 'ICA', anchor: 'departure', offset: -45, alert: 'booking', short: '학생패스', vault: true },
      insurance('sg'), housing('sg'), flight('sg'), carry('sg'),
      incoming('sg'),
      { id: 'sg-ica', folder: 'arrival', title: 'ICA 방문 · Student’s Pass 카드 받기', desc: 'IPA 레터 안내대로 ICA에 예약하고 방문해 카드를 받아요.', to: 'ICA', anchor: 'arrival', offset: 14, alert: 'arrival', short: '학생패스 발급' },
    ],
  },
  {
    code: 'DE', name: '독일', level: 'MIDDLE',
    summary: '한국인은 입국 후 체류허가 신청 가능, 2주 안에 주소 등록',
    items: [
      passport('de'), acceptance('de', '입학허가서 (Zulassung)'), insurance('de', '공보험 또는 인정되는 사보험'),
      bank('de', '재정 증명 (Sperrkonto 등)', '방식·금액은 공식 안내로 확인', -60), housing('de', '집 구하기가 어려워요 · 일찍'), flight('de'), carry('de'),
      incoming('de'),
      { id: 'de-anmeldung', folder: 'arrival', title: '거주지 등록 (Anmeldung)', desc: '이사 후 2주 안에 시청(Bürgeramt)에 주소를 등록해요. 계좌·체류허가에 필요해요.', to: '시청 (Bürgeramt)', anchor: 'arrival', offset: 14, alert: 'arrival', short: '주소 등록', official: { name: 'Make it in Germany', url: 'https://www.make-it-in-germany.com' } },
      { id: 'de-permit', folder: 'arrival', title: '체류허가 신청 (Ausländerbehörde)', desc: '한국인은 입국 후 외국인청에서 체류허가를 신청할 수 있어요. 예약을 빨리 잡아요.', to: '외국인청', anchor: 'arrival', offset: 30, hint: '입국 후 90일 안 · 예약 필수' },
    ],
  },
  {
    code: 'NL', name: '네덜란드', level: 'MIDDLE',
    summary: '파견교가 체류허가 대신 신청, 도착 후 시청 등록',
    items: [
      passport('nl'), acceptance('nl'),
      { id: 'nl-ind', folder: 'visa', title: '체류허가 서류 내기 (파견교가 IND에 신청)', desc: '한국인은 입국 비자가 필요 없고, 파견교가 체류허가를 대신 신청해요. 학교가 달라는 서류를 내요.', to: '파견교 · IND', anchor: 'departure', offset: -70, official: { name: 'IND', url: 'https://ind.nl/en' }, alert: 'booking', short: '체류허가' },
      insurance('nl'), bank('nl'), housing('nl', '집 구하기가 어려워요 · 일찍', -90), flight('nl'), carry('nl'),
      incoming('nl'),
      { id: 'nl-brp', folder: 'arrival', title: '시청 주민 등록 (BSN 받기)', desc: '4개월 넘게 머물면 도착 후 5일 안에 시청에 등록하고 BSN 번호를 받아요.', to: '시청', anchor: 'arrival', offset: 5, alert: 'arrival', short: '주민 등록' },
      { id: 'nl-card', folder: 'arrival', title: '체류허가 카드 받기 (IND)', desc: '학교 안내에 따라 IND 사무소에서 체류허가 카드를 받아요.', to: 'IND', anchor: 'arrival', offset: 14 },
    ],
  },
  {
    code: 'JP', name: '일본', level: 'MIDDLE',
    summary: '학교가 CoE 신청 → 유학 비자, 도착 후 14일 안에 전입신고',
    items: [
      passport('jp'),
      { id: 'jp-coe', folder: 'visa', title: '재류자격인정증명서 (CoE) 받기', desc: '파견교가 일본 출입국관리청에 대신 신청해서 받아줘요.', to: '파견교', anchor: 'departure', offset: -60, vault: true },
      { id: 'jp-visa', folder: 'visa', title: '유학 비자 신청', desc: 'CoE를 받으면 일본 대사관·영사관에 유학 비자를 신청해요.', to: '주한 일본 대사관', anchor: 'departure', offset: -40, official: { name: '주대한민국 일본국대사관', url: 'https://www.kr.emb-japan.go.jp' }, alert: 'booking', short: '비자 신청' },
      photo('jp', -40), receive('jp', -28), insurance('jp'), housing('jp'), flight('jp'),
      { id: 'jp-card', folder: 'arrival', title: '공항에서 재류카드 받기', desc: '나리타·하네다·간사이 등 주요 공항에서 입국할 때 바로 받아요.', to: '공항 입국심사', anchor: 'arrival', offset: 0 },
      incoming('jp'),
      { id: 'jp-address', folder: 'arrival', title: '전입신고 (시·구청)', desc: '사는 곳이 정해지면 14일 안에 구청에 주소를 등록해요.', to: '시·구청', anchor: 'arrival', offset: 14, alert: 'arrival', short: '전입신고' },
      { id: 'jp-nhi', folder: 'arrival', title: '국민건강보험 가입', desc: '전입신고 할 때 같이 가입해요.', to: '시·구청', anchor: 'arrival', offset: 14 },
    ],
  },
  {
    code: 'AU', name: '호주', level: 'MIDDLE',
    summary: 'CoE + 유학생 보험(OSHC) → 학생비자 온라인 신청',
    items: [
      passport('au'),
      { id: 'au-coe', folder: 'visa', title: 'CoE (입학 확인서) 받기', desc: '파견교가 발급하는 등록 확인서예요. 비자 신청에 필요해요.', to: '파견교', anchor: 'departure', offset: -80, vault: true },
      { id: 'au-oshc', folder: 'visa', title: '유학생 보험 (OSHC) 가입', desc: '호주 학생비자는 이 보험이 꼭 있어야 해요.', to: '보험사', anchor: 'departure', offset: -70, vault: true },
      { id: 'au-visa', folder: 'visa', title: '학생비자 (Subclass 500) 온라인 신청', desc: 'ImmiAccount에서 온라인으로 신청해요. 건강검진을 요청받을 수 있어요.', to: '호주 내무부', anchor: 'departure', offset: -60, official: { name: 'ImmiAccount (Home Affairs)', url: 'https://immi.homeaffairs.gov.au' }, alert: 'booking', short: '비자 신청' },
      bank('au'), housing('au'), flight('au'), carry('au'),
      incoming('au'),
      { id: 'au-address', folder: 'arrival', title: '학교에 호주 주소 알리기', desc: '학생비자 조건이라 도착 후 7일 안에 학교에 주소를 알려요.', to: '파견교', anchor: 'arrival', offset: 7, alert: 'arrival', short: '주소 알리기' },
      { id: 'au-tfn', folder: 'arrival', title: '세금번호 (TFN) 신청 (일할 경우)', desc: '아르바이트를 하려면 필요해요.', to: '호주 국세청', anchor: 'arrival', offset: 14 },
    ],
  },
  {
    code: 'TW', name: '대만', level: 'MIDDLE',
    summary: '90일 넘게 공부하면 비자, 거류 비자면 도착 후 거류증',
    items: [
      passport('tw'), acceptance('tw'),
      { id: 'tw-visa', folder: 'visa', title: '비자 신청 (주한국 타이베이대표부)', desc: '한국인은 90일까지 비자 없이 갈 수 있지만, 더 오래 공부하면 비자를 받아요.', to: '주한국 타이베이대표부', anchor: 'departure', offset: -45, hint: '90일 넘게 머물 때', official: { name: '주한국 타이베이대표부', url: 'https://www.roc-taiwan.org/kr' }, alert: 'booking', short: '비자 신청' },
      { id: 'tw-health', folder: 'visa', title: '건강검진서 (요청 시)', desc: '비자 종류에 따라 정해진 양식의 건강검진서가 필요할 수 있어요.', to: '병원', anchor: 'departure', offset: -50 },
      photo('tw', -45), insurance('tw'), housing('tw'), flight('tw'),
      incoming('tw'),
      { id: 'tw-arc', folder: 'arrival', title: '거류증 (ARC) 신청', desc: '거류 비자로 들어갔다면 도착 후 15일 안에 이민서에서 신청해요.', to: '이민서', anchor: 'arrival', offset: 15, hint: '거류 비자일 때', alert: 'arrival', short: '거류증' },
    ],
  },
  {
    code: 'HK', name: '홍콩', level: 'MIDDLE',
    summary: '파견교 보증으로 학생 비자 신청 (몇 주 걸림)',
    items: [
      passport('hk'), acceptance('hk'),
      { id: 'hk-visa', folder: 'visa', title: '학생 비자 신청 (파견교 보증)', desc: '파견교가 보증인이 되어 홍콩 이민국에 함께 신청해요. 처리에 몇 주 걸려요.', to: '파견교 · 홍콩 이민국', anchor: 'departure', offset: -80, official: { name: '홍콩 이민국 (ImmD)', url: 'https://www.immd.gov.hk' }, alert: 'booking', short: '비자 신청' },
      { id: 'hk-evisa', folder: 'visa', title: '전자비자 (e-Visa) 받기', desc: '승인되면 전자비자를 내려받아 출력해 둬요.', to: '홍콩 이민국', anchor: 'departure', offset: -30, vault: true },
      insurance('hk'), housing('hk'), flight('hk'),
      incoming('hk'),
      { id: 'hk-hkid', folder: 'arrival', title: '홍콩 신분증 (HKID) 신청', desc: '180일 넘게 머물면 도착 후 30일 안에 신청해요.', to: '홍콩 이민국', anchor: 'arrival', offset: 30, hint: '180일 넘게 머물 때', alert: 'arrival', short: 'HKID' },
    ],
  },
  {
    code: 'GB', name: '영국', level: 'EASY',
    summary: '6개월 이하면 비자 대신 전자여행허가(ETA)',
    items: [
      passport('gb'), acceptance('gb', '파견교 입학허가서', -60),
      { id: 'gb-eta', folder: 'visa', title: '전자여행허가 (ETA) 신청', desc: '6개월 이하로 공부하면 비자 대신 ETA로 들어가요. 온라인으로 신청해요.', to: '영국 정부', anchor: 'departure', offset: -30, hint: '6개월 넘으면 Student visa 필요', official: { name: 'GOV.UK', url: 'https://www.gov.uk/eta' }, alert: 'booking', short: 'ETA 신청' },
      insurance('gb', '여행자 보험 · 의료 이용 범위 확인'), housing('gb'), flight('gb'), carry('gb'),
      incoming('gb', true),
      { id: 'gb-bank', folder: 'arrival', title: '현지 유심·계좌 만들기', desc: '현지 번호와 계좌가 있으면 생활이 편해요.', to: '본인', anchor: 'arrival', offset: 5 },
      { id: 'gb-gp', folder: 'arrival', title: 'GP (동네 병원) 등록 (선택)', desc: '아플 때 갈 병원을 미리 등록해 둬요.', to: '동네 병원', anchor: 'arrival', offset: 14 },
    ],
  },
  {
    code: 'CA', name: '캐나다', level: 'EASY',
    summary: '6개월 이하 과정이면 학업허가 없이 eTA',
    items: [
      passport('ca'), acceptance('ca', '파견교 입학허가서', -60),
      { id: 'ca-eta', folder: 'visa', title: '전자여행허가 (eTA) 신청', desc: '6개월 이하 과정이면 학업허가 없이 eTA로 들어갈 수 있어요. 온라인으로 신청해요.', to: '캐나다 정부', anchor: 'departure', offset: -30, hint: '6개월 넘으면 Study permit 필요', official: { name: 'Canada.ca eTA', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta.html' }, alert: 'booking', short: 'eTA 신청' },
      insurance('ca', '파견교 보험 가입 여부 확인'), housing('ca'), flight('ca'), carry('ca'),
      incoming('ca', true),
      { id: 'ca-bank', folder: 'arrival', title: '현지 유심·계좌 만들기', desc: '현지 번호와 계좌가 있으면 생활이 편해요.', to: '본인', anchor: 'arrival', offset: 5 },
    ],
  },
];

// 나라별로 한국 학생이 교환학생으로 많이 가는 학교 (예시). 실제로 갈 수 있는 학교는 소속 대학 국제처의 협정교 목록으로 정해져요.
const SCHOOLS = {
  ES: ['마드리드 콤플루텐세 대학교 (Universidad Complutense de Madrid)', '마드리드 자치대학교 (Universidad Autónoma de Madrid)', '바르셀로나 대학교 (Universitat de Barcelona)', '폼페우 파브라 대학교 (Universitat Pompeu Fabra)', '그라나다 대학교 (Universidad de Granada)', '살라망카 대학교 (Universidad de Salamanca)', '발렌시아 대학교 (Universitat de València)', '세비야 대학교 (Universidad de Sevilla)'],
  FR: ['소르본 대학교 (Sorbonne Université)', '파리 시테 대학교 (Université Paris Cité)', '파리 정치대학 시앙스포 (Sciences Po)', '리옹 3 장물랭 대학교 (Université Jean Moulin Lyon 3)', '그르노블 알프 대학교 (Université Grenoble Alpes)', '스트라스부르 대학교 (Université de Strasbourg)', '엑스마르세유 대학교 (Aix-Marseille Université)', '보르도 대학교 (Université de Bordeaux)'],
  US: ['캘리포니아 대학교 버클리 (University of California, Berkeley)', '일리노이 대학교 어배너-섐페인 (University of Illinois Urbana-Champaign)', '위스콘신 대학교 매디슨 (University of Wisconsin–Madison)', '텍사스 대학교 오스틴 (The University of Texas at Austin)', '워싱턴 대학교 (University of Washington)', '퍼듀 대학교 (Purdue University)', '미네소타 대학교 (University of Minnesota)', '조지아 공과대학교 (Georgia Institute of Technology)'],
  CN: ['베이징 대학교 (北京大学)', '칭화 대학교 (清华大学)', '푸단 대학교 (复旦大学)', '상하이 교통대학교 (上海交通大学)', '저장 대학교 (浙江大学)', '중국 인민대학교 (中国人民大学)', '난징 대학교 (南京大学)', '베이징 사범대학교 (北京师范大学)'],
  SG: ['싱가포르 국립대학교 (National University of Singapore)', '난양 공과대학교 (Nanyang Technological University)', '싱가포르 경영대학교 (Singapore Management University)', '싱가포르 공과디자인대학교 (Singapore University of Technology and Design)'],
  DE: ['뮌헨 대학교 (LMU München)', '뮌헨 공과대학교 (Technische Universität München)', '하이델베르크 대학교 (Universität Heidelberg)', '베를린 자유대학교 (Freie Universität Berlin)', '베를린 훔볼트 대학교 (Humboldt-Universität zu Berlin)', '만하임 대학교 (Universität Mannheim)', '쾰른 대학교 (Universität zu Köln)', '함부르크 대학교 (Universität Hamburg)'],
  NL: ['암스테르담 대학교 (Universiteit van Amsterdam)', '레이던 대학교 (Universiteit Leiden)', '위트레흐트 대학교 (Universiteit Utrecht)', '에라스뮈스 로테르담 대학교 (Erasmus Universiteit Rotterdam)', '흐로닝언 대학교 (Rijksuniversiteit Groningen)', '델프트 공과대학교 (TU Delft)', '마스트리흐트 대학교 (Maastricht University)', '틸뷔르흐 대학교 (Tilburg University)'],
  JP: ['도쿄 대학교 (東京大学)', '교토 대학교 (京都大学)', '와세다 대학교 (早稲田大学)', '게이오기주쿠 대학교 (慶應義塾大学)', '오사카 대학교 (大阪大学)', '조치 대학교 (上智大学)', '리쓰메이칸 대학교 (立命館大学)', '홋카이도 대학교 (北海道大学)'],
  AU: ['시드니 대학교 (The University of Sydney)', '멜버른 대학교 (The University of Melbourne)', '퀸즐랜드 대학교 (The University of Queensland)', '뉴사우스웨일스 대학교 (UNSW Sydney)', '모내시 대학교 (Monash University)', '호주 국립대학교 (Australian National University)', '웨스턴오스트레일리아 대학교 (The University of Western Australia)'],
  TW: ['국립 대만 대학교 (National Taiwan University)', '국립 정치대학교 (National Chengchi University)', '국립 대만 사범대학교 (National Taiwan Normal University)', '국립 칭화대학교 (National Tsing Hua University)', '국립 성공대학교 (National Cheng Kung University)', '국립 양명교통대학교 (National Yang Ming Chiao Tung University)'],
  HK: ['홍콩 대학교 (The University of Hong Kong)', '홍콩 중문대학교 (The Chinese University of Hong Kong)', '홍콩 과기대학교 (HKUST)', '홍콩 시티대학교 (City University of Hong Kong)', '홍콩 이공대학교 (The Hong Kong Polytechnic University)'],
  GB: ['유니버시티 칼리지 런던 (UCL)', '킹스 칼리지 런던 (King’s College London)', '맨체스터 대학교 (The University of Manchester)', '에든버러 대학교 (The University of Edinburgh)', '워릭 대학교 (University of Warwick)', '리즈 대학교 (University of Leeds)', '셰필드 대학교 (The University of Sheffield)', '노팅엄 대학교 (University of Nottingham)'],
  CA: ['토론토 대학교 (University of Toronto)', '브리티시컬럼비아 대학교 (University of British Columbia)', '맥길 대학교 (McGill University)', '워털루 대학교 (University of Waterloo)', '퀸스 대학교 (Queen’s University)', '웨스턴 대학교 (Western University)', '오타와 대학교 (University of Ottawa)', '앨버타 대학교 (University of Alberta)'],
};
for (const c of COUNTRIES) c.schools ||= SCHOOLS[c.code] || [];

const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));
export const countryOf = (code) => BY_CODE.get(code) || COUNTRIES[0];
export const itemsFor = (code) => [...SCHOOL_ITEMS, ...countryOf(code).items];
export const ALL_ITEMS = new Map([...SCHOOL_ITEMS, ...COUNTRIES.flatMap((c) => c.items)].map((i) => [i.id, i]));
