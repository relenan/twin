// 이탈리아(HARD) 서류·절차 — 가장 자세한 나라. 블로그 요약(SUMMARIES)도 여기에만 있어요.
//
// 고치는 법
// - 날짜는 "권장일"이에요. 출국일(anchor: 'departure') 또는 도착일(anchor: 'arrival')에서 offset 일만큼 떨어진 날.
//   bdays 가 있으면 도착일에서 그만큼의 근무일(토·일 제외, 공휴일 미반영) 뒤가 마감이에요.
// - desc: 처음 보는 사람도 알 수 있게 "이게 뭐예요?"를 한 줄로.
// - alert: 'booking'(출국 전 예약 알림) / 'arrival'(도착 후 마감 카운트다운), short: 홈 바로가기 이름.
// - 내용은 발표자의 2025년 경험과 제안서 조사를 바탕으로 한 초안이에요. 공식 출처로 확인한 뒤
//   SUMMARIES 의 verified 에 확인한 날짜(YYYY-MM-DD)를 적으세요.

export const HOST_SCHOOLS_IT = [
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

export const ITALY_ITEMS = [
  { id: 'vi-passport', folder: 'visa', title: '여권 (유효기간 확인)', desc: '해외에서 신분증이 되는 서류예요. 귀국일 이후까지 넉넉히 남아 있어야 비자를 받을 수 있어요.', to: '본인', anchor: 'departure', offset: -90, hint: '귀국일 이후까지 넉넉히', tip: '보관함에 여권 사본을 올리고 만료일을 적으면 남은 날을 알려줘요.', vault: true },
  { id: 'vi-universitaly', folder: 'visa', title: 'Universitaly 사전 등록 · 등록확인증', desc: '이탈리아 대학에 가는 외국인 학생이 먼저 등록하는 사이트예요. 여기서 승인돼야 비자를 신청할 수 있어요.', to: '대사관', anchor: 'departure', offset: -80, hint: '파견교 승인 후 대사관으로 전송', official: { name: 'Universitaly', url: 'https://www.universitaly.it' }, summary: 'universitaly', tip: '파견교가 승인하면 대사관으로 전송돼요. 전송 여부를 꼭 확인하세요.' },
  { id: 'vi-acceptance', folder: 'visa', title: '파견교 입학허가서', desc: '파견교가 나를 학생으로 받아준다는 증명이에요. 비자 신청에 꼭 필요해요.', to: '대사관', anchor: 'departure', offset: -75, hint: '파견교 발급', vault: true },
  { id: 'vi-prenotami', folder: 'visa', title: '대사관 비자 예약 (Prenot@mi)', desc: '대사관에 서류를 내러 갈 날짜를 잡는 예약 사이트예요.', to: '대사관', anchor: 'departure', offset: -60, hint: '두 달치 일정이 한 번에 열림', official: { name: 'Prenot@mi', url: 'https://prenotami.esteri.it' }, summary: 'prenotami', tip: '예약이 열리자마자 마감되는 경우가 많아요. 계정은 미리 만들어 두세요.', alert: 'booking', short: '비자 예약' },
  { id: 'vi-insurance', folder: 'visa', title: '이탈리아 체류용 보험 증서', desc: '이탈리아에 머무는 동안 아프거나 다쳤을 때를 대비한 보험 증서예요.', to: '대사관', anchor: 'departure', offset: -45, hint: '보장 시작일 = 입국일 이전', summary: 'insurance', vault: true },
  { id: 'vi-bank', folder: 'visa', title: '본인 명의 영문 잔액증명서', desc: '머무는 동안 생활비를 낼 수 있다는 걸 보여주는 은행 서류예요.', to: '대사관', anchor: 'departure', offset: -40, hint: '기준 금액은 공식 안내로 확인', summary: 'bank', vault: true },
  { id: 'vi-resident', folder: 'visa', title: '영문 주민등록등본', desc: '주소와 가족 관계를 영어로 증명하는 서류예요. 정부24에서 발급해요.', to: '대사관', anchor: 'departure', offset: -40, hint: '정부24 · 최근 발급분' },
  { id: 'vi-enrollment', folder: 'visa', title: '영문 재학증명서', desc: '지금 우리 학교 학생이라는 증명이에요. 학교 포털에서 떼요.', to: '대사관', anchor: 'departure', offset: -40, hint: '학교 포털 발급' },
  { id: 'vi-tuition', folder: 'visa', title: '등록금 납입영수증', desc: '이번 학기 등록금을 냈다는 영수증이에요.', to: '대사관', anchor: 'departure', offset: -40, hint: '소속 대학 납부 확인' },
  { id: 'vi-housing', folder: 'visa', title: '체류 숙소 서류', desc: '이탈리아에서 어디 사는지 보여주는 서류예요 (기숙사 배정서·계약서).', to: '대사관', anchor: 'departure', offset: -35, hint: '기숙사 배정서 · 계약서 등' },
  { id: 'vi-flight', folder: 'visa', title: '왕복 항공권 (예약 확인서)', desc: '언제 가고 언제 돌아오는지 보여주는 항공권 예약 확인서예요.', to: '대사관', anchor: 'departure', offset: -35, hint: '편도면 귀국 계획 증빙 확인' },
  { id: 'vi-photo', folder: 'visa', title: '여권용 증명사진', desc: '비자 신청서에 붙이는 사진이에요. 규격을 확인해요.', to: '대사관', anchor: 'departure', offset: -30 },
  { id: 'vi-form', folder: 'visa', title: '비자 신청서', desc: '대사관에 내는 신청서예요. 여권과 같은 철자로 영어로 써요.', to: '대사관', anchor: 'departure', offset: -30, hint: '영문으로 작성', official: VISA_SITE, summary: 'visa' },
  { id: 'vi-visit', folder: 'visa', title: '대사관 방문 · 서류 제출', desc: '예약한 날 서류 원본과 사본을 들고 대사관에 내러 가는 단계예요.', to: '대사관', anchor: 'departure', offset: -28, hint: '예약한 날짜에 원본·사본 지참', official: EMBASSY, summary: 'visa' },
  { id: 'vi-receive', folder: 'visa', title: '비자 수령 (여권 반환)', desc: '비자가 붙은 여권을 돌려받아요. 이름 철자와 기간을 꼭 확인해요.', to: '대사관', anchor: 'departure', offset: -14, hint: '비자 기간·이름 철자 확인' },

  { id: 'ar-incoming', folder: 'arrival', title: '파견교 Incoming Students 등록', desc: '도착해서 파견교 국제처에 학생 등록을 하는 단계예요.', to: '파견교 국제처', anchor: 'arrival', offset: 3, hint: '학교마다 제출 서류 다름' },
  { id: 'ar-codice', folder: 'arrival', title: '세금번호 (Codice Fiscale)', desc: '이탈리아 세금번호예요. 휴대폰 개통·계좌·집 계약에 필요해요.', to: '현지 세무서', anchor: 'arrival', offset: 6, hint: '계좌·통신·계약에 필요', official: { name: 'Agenzia delle Entrate', url: 'https://www.agenziaentrate.gov.it' }, summary: 'codice' },
  { id: 'ar-permesso', folder: 'arrival', title: '체류허가 신청 (Permesso di soggiorno)', desc: '이탈리아에 합법적으로 머물기 위한 체류허가 신청이에요. 우체국에서 접수해요.', to: '우체국 접수 창구', anchor: 'arrival', bdays: 8, hint: '도착 후 8근무일 안에', official: { name: 'Portale Immigrazione', url: 'https://www.portaleimmigrazione.it' }, summary: 'permesso', tip: '넘기면 벌금·추방 절차가 시작될 수 있어요. 접수 영수증은 꼭 보관하세요.', vault: true, alert: 'arrival', short: '체류허가' },
  { id: 'ar-questura', folder: 'arrival', title: '경찰서(Questura) 지문 등록', desc: '체류허가 신청 뒤, 받은 예약일에 경찰서에서 지문을 찍는 단계예요.', to: '현지 이민 경찰서', anchor: 'arrival', offset: 40, hint: '접수 때 받은 예약일에 방문' },
];

// 블로그·후기 요약. 원문을 옮기지 않고 요약과 출처만 보여줘요. sources.type: official(공식) / review(후기·수기)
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
