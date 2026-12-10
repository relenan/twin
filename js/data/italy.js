// 이탈리아(HARD) 서류·절차 카탈로그.
//
// 고치는 법
// - 날짜는 "권장일"입니다. 출국일(anchor: 'departure') 또는 도착일(anchor: 'arrival')에서 offset 일만큼 떨어진 날로 계산해요.
//   bdays 가 있으면 도착일에서 그만큼의 근무일(토·일 제외, 공휴일은 반영 안 함) 뒤가 마감이에요.
// - 공식 마감은 학교·대사관마다 달라요. 사용자는 서류 패널에서 "내 날짜"로 바꿀 수 있어요.
// - official: 공식 안내 링크. summary: 아래 SUMMARIES 의 키(블로그 요약).
// - 내용은 발표자의 2025년 경험과 제안서 조사를 바탕으로 한 초안입니다. 공식 출처로 다시 확인한 뒤
//   SUMMARIES 의 verified 에 확인한 날짜(YYYY-MM-DD)를 적으세요. 비워 두면 화면에 "확인 필요"가 떠요.

export const COUNTRIES = [
  { code: 'IT', name: '이탈리아', level: 'HARD', enabled: true, focus: '서류 집중형 · 출국 90~14일 전 집중 관리' },
  { code: 'SG', name: '싱가포르', level: 'MIDDLE', enabled: false, focus: '학교 주도형 · 다음 학기 공개' },
  { code: 'GB', name: '영국', level: 'EASY', enabled: false, focus: '생활 집중형 · 다음 학기 공개' },
];

export const FOLDERS = [
  { key: 'school', name: '학교 서류', lane: '학교 서류', color: '#4C8DF6' },
  { key: 'visa', name: '대사관·비자', lane: '비자 준비', color: '#FF6A4D' },
  { key: 'arrival', name: '도착 후 서류', lane: '현지 정착', color: '#1FB5A3' },
];

// 이탈리아 남부 위주 파견 학교 예시(입력 자동완성용). 목록에 없으면 직접 입력하면 돼요.
export const HOST_SCHOOLS = [
  '나폴리 페데리코 2세 대학교 (Università degli Studi di Napoli Federico II)',
  '바리 알도 모로 대학교 (Università degli Studi di Bari Aldo Moro)',
  '살렌토 대학교 (Università del Salento)',
  '살레르노 대학교 (Università degli Studi di Salerno)',
  '칼라브리아 대학교 (Università della Calabria)',
  '팔레르모 대학교 (Università degli Studi di Palermo)',
  '카타니아 대학교 (Università degli Studi di Catania)',
  '메시나 대학교 (Università degli Studi di Messina)',
  '로마 사피엔차 대학교 (Sapienza Università di Roma)',
  '볼로냐 대학교 (Università di Bologna)',
  '밀라노 공과대학교 (Politecnico di Milano)',
  '피렌체 대학교 (Università degli Studi di Firenze)',
];

const VISA_SITE = { name: '이탈리아 외교부 비자 안내 (Il visto per l’Italia)', url: 'https://vistoperitalia.esteri.it' };
const EMBASSY = { name: '주한 이탈리아 대사관', url: 'https://ambseoul.esteri.it' };

export const ITEMS = [
  // ── 학교 서류 (소속 대학 · 7종, 학교마다 조금씩 달라요) ──
  { id: 'sc-application', folder: 'school', title: '참가신청서', to: '소속 대학', anchor: 'departure', offset: -120, hint: '국제처 공지 양식' },
  { id: 'sc-language', folder: 'school', title: '어학 성적 증명서', to: '소속 대학', anchor: 'departure', offset: -118, hint: '파견교 요구 점수 확인' },
  { id: 'sc-pledge', folder: 'school', title: '교환학생 서약서', to: '소속 대학', anchor: 'departure', offset: -105 },
  { id: 'sc-la', folder: 'school', title: '수학계획서 (Learning Agreement)', to: '소속 대학 · 파견교', anchor: 'departure', offset: -95, hint: '양쪽 학교 서명 필요', summary: 'learning' },
  { id: 'sc-transcript', folder: 'school', title: '영문 성적증명서', to: '소속 대학 · 파견교', anchor: 'departure', offset: -90 },
  { id: 'sc-credit', folder: 'school', title: '학점취득 현황표 · 학점인정 사전 신청', to: '소속 대학', anchor: 'departure', offset: -45 },
  { id: 'sc-report', folder: 'school', title: '출국신고서', to: '소속 대학', anchor: 'departure', offset: -20, hint: '항공권 확정 후 제출' },

  // ── 대사관·비자 (15종) ──
  { id: 'vi-passport', folder: 'visa', title: '여권 (유효기간 확인)', to: '본인', anchor: 'departure', offset: -90, hint: '귀국일 이후까지 넉넉히 남았는지', tip: '보관함에 여권 사본을 올리고 만료일을 적으면 남은 날을 알려줘요.', vault: true },
  { id: 'vi-universitaly', folder: 'visa', title: 'Universitaly 사전 등록 · 등록확인증', to: '대사관', anchor: 'departure', offset: -80, hint: '파견교 승인 후 대사관으로 전송', official: { name: 'Universitaly', url: 'https://www.universitaly.it' }, summary: 'universitaly', tip: '파견교가 승인하면 대사관으로 전송돼요. 전송 여부를 꼭 확인하세요.' },
  { id: 'vi-acceptance', folder: 'visa', title: '파견교 입학허가서', to: '대사관', anchor: 'departure', offset: -75, hint: '파견교 발급', vault: true },
  { id: 'vi-prenotami', folder: 'visa', title: '대사관 비자 예약 (Prenot@mi)', to: '대사관', anchor: 'departure', offset: -60, hint: '두 달치 일정이 한 번에 열림', official: { name: 'Prenot@mi', url: 'https://prenotami.esteri.it' }, summary: 'prenotami', tip: '예약이 열리자마자 마감되는 경우가 많아요. 계정은 미리 만들어 두세요.' },
  { id: 'vi-insurance', folder: 'visa', title: '이탈리아 체류용 보험 증서', to: '대사관', anchor: 'departure', offset: -45, hint: '보장 시작일 = 입국일 이전', summary: 'insurance', vault: true },
  { id: 'vi-bank', folder: 'visa', title: '본인 명의 영문 잔액증명서', to: '대사관', anchor: 'departure', offset: -40, hint: '기준 금액은 공식 안내로 확인', summary: 'bank', vault: true },
  { id: 'vi-resident', folder: 'visa', title: '영문 주민등록등본', to: '대사관', anchor: 'departure', offset: -40, hint: '정부24 · 최근 발급분' },
  { id: 'vi-enrollment', folder: 'visa', title: '영문 재학증명서', to: '대사관', anchor: 'departure', offset: -40, hint: '학교 포털 발급' },
  { id: 'vi-tuition', folder: 'visa', title: '등록금 납입영수증', to: '대사관', anchor: 'departure', offset: -40, hint: '소속 대학 납부 확인' },
  { id: 'vi-housing', folder: 'visa', title: '체류 숙소 서류', to: '대사관', anchor: 'departure', offset: -35, hint: '기숙사 배정서 · 계약서 등' },
  { id: 'vi-flight', folder: 'visa', title: '왕복 항공권 (예약 확인서)', to: '대사관', anchor: 'departure', offset: -35, hint: '편도면 귀국 계획 증빙 확인' },
  { id: 'vi-photo', folder: 'visa', title: '여권용 증명사진', to: '대사관', anchor: 'departure', offset: -30 },
  { id: 'vi-form', folder: 'visa', title: '비자 신청서', to: '대사관', anchor: 'departure', offset: -30, hint: '영문으로 작성', official: VISA_SITE, summary: 'visa' },
  { id: 'vi-visit', folder: 'visa', title: '대사관 방문 · 서류 제출', to: '대사관', anchor: 'departure', offset: -28, hint: '예약한 날짜에 원본·사본 지참', official: EMBASSY, summary: 'visa' },
  { id: 'vi-receive', folder: 'visa', title: '비자 수령 (여권 반환)', to: '대사관', anchor: 'departure', offset: -14, hint: '비자 기간·이름 철자 확인' },

  // ── 도착 후 (4종) ──
  { id: 'ar-incoming', folder: 'arrival', title: '파견교 Incoming Students 등록', to: '파견교 국제처', anchor: 'arrival', offset: 3, hint: '학교마다 제출 서류 다름' },
  { id: 'ar-codice', folder: 'arrival', title: '세금번호 (Codice Fiscale)', to: '현지 세무서', anchor: 'arrival', offset: 6, hint: '계좌·통신·계약에 필요', official: { name: 'Agenzia delle Entrate', url: 'https://www.agenziaentrate.gov.it' }, summary: 'codice' },
  { id: 'ar-permesso', folder: 'arrival', title: '체류허가 신청 (Permesso di soggiorno)', to: '우체국 접수 창구', anchor: 'arrival', bdays: 8, hint: '도착 후 8근무일 안에', official: { name: 'Portale Immigrazione', url: 'https://www.portaleimmigrazione.it' }, summary: 'permesso', tip: '넘기면 벌금·추방 절차가 시작될 수 있어요. 접수 영수증은 꼭 보관하세요.', vault: true },
  { id: 'ar-questura', folder: 'arrival', title: '경찰서(Questura) 지문 등록', to: '현지 이민 경찰서', anchor: 'arrival', offset: 40, hint: '접수 때 받은 예약일에 방문' },
];

// 블로그·후기 요약. 원문을 옮기지 않고 요약과 출처만 보여줘요.
// sources.type: official(공식) / review(후기·수기)
export const SUMMARIES = {
  visa: {
    title: '비자 서류 실수 줄이기',
    warning: '비자 신청은 출국 90~14일 전 사이에 끝내도록 계획하세요.',
    steps: [
      '필요한 서류 목록은 해마다 바뀔 수 있어요. 예약 전에 공식 비자 안내에서 다시 확인해요.',
      '신청서는 영문으로, 여권과 같은 철자로 적어요.',
      '잔액증명서·보험 증서처럼 기준이 있는 서류는 기준 문구와 금액을 먼저 확인해요.',
      'Universitaly 등록이 대사관으로 전송됐는지 확인해요.',
      '원본과 사본을 함께 챙기고, 사본은 보관함에도 올려 둬요.',
    ],
    sources: [
      { type: 'official', name: VISA_SITE.name, url: VISA_SITE.url },
      { type: 'official', name: EMBASSY.name, url: EMBASSY.url },
      { type: 'review', name: '고려대 경영대학 교환학생 체험수기' },
    ],
    verified: null,
  },
  prenotami: {
    title: '대사관 예약(Prenot@mi) 잡기',
    warning: '예약은 두 달치가 한 번에 열리고 금방 마감돼요. 열리는 날을 미리 확인하세요.',
    steps: [
      'Prenot@mi 계정을 미리 만들어 로그인까지 확인해 둬요.',
      '대사관 공지에서 학생 비자 예약이 열리는 날짜를 확인해요.',
      '예약할 날에는 원하는 날짜 후보를 2~3개 정해 두고 접속해요.',
      '예약 확인 메일은 캡처해서 보관함에 올려요.',
    ],
    sources: [
      { type: 'official', name: 'Prenot@mi', url: 'https://prenotami.esteri.it' },
      { type: 'review', name: '발표자 2025년 이탈리아 남부 파견 경험' },
    ],
    verified: null,
  },
  bank: {
    title: '잔액증명서가 인정되지 않는 경우',
    warning: '영문 잔액증명서에 "즉시 출금 가능" 같은 문구가 없어 인정되지 않은 사례가 있어요.',
    steps: [
      '기준 금액은 해마다 바뀔 수 있으니 대사관 공식 안내로 확인해요.',
      '반드시 본인 명의 계좌로 발급해요.',
      '은행 창구에서 비자용이라고 말하고 필요한 문구가 들어가는지 확인해요.',
      '발급일이 너무 오래되지 않았는지 예약일 기준으로 확인해요.',
    ],
    sources: [
      { type: 'official', name: VISA_SITE.name, url: VISA_SITE.url },
      { type: 'review', name: '고려대 경영대학 교환학생 체험수기' },
    ],
    verified: null,
  },
  insurance: {
    title: '보험이 비자 기준에 안 맞는 경우',
    warning: '가입한 보험이 비자 기준에 맞지 않아 발급 도중 보험을 바꾼 사례가 있어요.',
    steps: [
      '대사관이 요구하는 보장 항목과 기간을 먼저 확인해요.',
      '보장 시작일이 입국일보다 늦지 않게, 종료일은 체류 기간을 덮게 맞춰요.',
      '영문 증서를 받아 보관함에 올리고 만료일을 적어 둬요.',
    ],
    sources: [
      { type: 'official', name: VISA_SITE.name, url: VISA_SITE.url },
      { type: 'review', name: '고려대 경영대학 교환학생 체험수기' },
    ],
    verified: null,
  },
  universitaly: {
    title: 'Universitaly 등록',
    warning: '파견교가 승인해야 대사관으로 넘어가요. 승인과 전송 여부를 꼭 확인하세요.',
    steps: [
      'Universitaly에 가입하고 파견교·과정을 골라 사전 등록을 신청해요.',
      '파견교 국제처에 승인 요청 메일을 보내요.',
      '승인되면 등록확인증(요약본)을 내려받아 보관함에 올려요.',
    ],
    sources: [{ type: 'official', name: 'Universitaly', url: 'https://www.universitaly.it' }],
    verified: null,
  },
  permesso: {
    title: '체류허가(소조르노) 신청',
    warning: '입국 후 8근무일 안에 신청해야 해요. 넘기면 벌금·추방 절차가 시작될 수 있어요.',
    steps: [
      '우체국에서 체류허가 신청 키트(Kit)를 받아요.',
      '서류를 작성하고 여권·비자·보험 사본을 함께 넣어 우체국에 접수해요.',
      '접수 영수증(ricevuta)은 체류허가증을 받을 때까지 신분증처럼 보관해요.',
      '영수증에 적힌 날짜에 경찰서(Questura)에서 지문을 등록해요.',
    ],
    sources: [
      { type: 'official', name: 'Portale Immigrazione', url: 'https://www.portaleimmigrazione.it' },
      { type: 'review', name: 'Study Abroad 이탈리아 학생 비자 가이드 (2026)' },
    ],
    verified: null,
  },
  codice: {
    title: '세금번호(Codice Fiscale) 받기',
    warning: '계좌 개설, 휴대폰 개통, 집 계약에 쓰여요. 도착 첫 주에 받아 두면 편해요.',
    steps: [
      '파견교 국제처가 대신 신청해 주는지 먼저 물어봐요.',
      '아니면 여권을 들고 현지 세무서(Agenzia delle Entrate)를 방문해요.',
      '받은 번호를 캡처해 보관함에 올려요.',
    ],
    sources: [{ type: 'official', name: 'Agenzia delle Entrate', url: 'https://www.agenziaentrate.gov.it' }],
    verified: null,
  },
  learning: {
    title: '수학계획서(Learning Agreement)',
    warning: '소속 대학과 파견교 양쪽 서명이 필요해요. 과목이 바뀌면 다시 승인받아요.',
    steps: [
      '파견교 개설 과목과 학점(ECTS)을 확인해요.',
      '소속 대학 학과에서 학점 인정이 되는 과목인지 먼저 물어봐요.',
      '양쪽 서명을 받은 최종본을 보관함에 올려요.',
    ],
    sources: [{ type: 'review', name: '서울시립대 국제처 교환학생 귀국 설문' }],
    verified: null,
  },
};
