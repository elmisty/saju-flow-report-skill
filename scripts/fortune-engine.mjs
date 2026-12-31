import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Solar, Lunar, LunarUtil } = require('./lunar.js');

const stems = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const branches = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const stemElements = {甲:'목',乙:'목',丙:'화',丁:'화',戊:'토',己:'토',庚:'금',辛:'금',壬:'수',癸:'수'};
const branchElements = {子:'수',丑:'토',寅:'목',卯:'목',辰:'토',巳:'화',午:'화',未:'토',申:'금',酉:'금',戌:'토',亥:'수'};
const elementLabels = {목:'목(木)',화:'화(火)',토:'토(土)',금:'금(金)',수:'수(水)'};
const branchKorean = {子:'자',丑:'축',寅:'인',卯:'묘',辰:'진',巳:'사',午:'오',未:'미',申:'신',酉:'유',戌:'술',亥:'해'};
const order = ['목','화','토','금','수'];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const elementAdvice = {
  목: {strength:'새로운 것을 배우고 조금씩 넓혀가는 힘', caution:'하고 싶은 일을 너무 많이 벌이지 않는 것', cautionTrigger:'여러 일을 한꺼번에 벌이고 싶은 마음', environment:'배울 여지가 있고 방향이 분명한 환경', action:'작은 목표 하나를 정해 끝까지 해보세요'},
  화: {strength:'아이디어를 말과 행동으로 옮기는 힘', caution:'속도와 감정의 열기를 잠시 조절하는 것', cautionTrigger:'속도를 더 내고 싶은 마음', environment:'반응이 빠르고 피드백이 있는 환경', action:'오늘 바로 시작할 수 있는 한 단계부터 움직여보세요'},
  토: {strength:'주변을 안정시키고 끝까지 책임지는 힘', caution:'모든 책임을 혼자 떠안지 않는 것', cautionTrigger:'모든 책임을 혼자 떠안으려는 마음', environment:'역할과 루틴이 안정적인 환경', action:'해야 할 일과 나눌 일을 먼저 구분해보세요'},
  금: {strength:'기준을 세우고 결과를 깔끔하게 완성하는 힘', caution:'완벽한 때를 기다리느라 멈추지 않는 것', cautionTrigger:'완벽한 때를 기다리고 싶은 마음', environment:'기준과 결과가 명확한 환경', action:'완료 기준을 작게 정하고 먼저 공개해보세요'},
  수: {strength:'정보를 모으고 흐름을 읽는 힘', caution:'생각만 길어지지 않게 작은 실행을 시작하는 것', cautionTrigger:'생각을 조금 더 해보고 싶은 마음', environment:'질문과 이동이 허용되는 환경', action:'모은 정보 중 하나를 골라 직접 시험해보세요'},
};

const POURI_LIFE_CHAPTERS = [
  {code:'self_portrait', label:'PART I', name:'나라는 사람', description:'타고난 기질과 강점, 반복 패턴을 읽습니다.', sections:[
    ['MANSE','타고난 사주 구성 (원국)'],
    ['SELF_STRENGTH','나도 몰랐던 내 진짜 강점'],
    ['SELF_PATTERN','내가 반복하는 실수, 그 고리를 끊는 법'],
    ['SELF_ENVIRONMENT','내가 술술 풀리는 환경과 자꾸 막히는 환경'],
    ['SELF_INNER_OUTER','나를 이루는 네 축'],
  ]},
  {code:'life_flow', label:'PART II', name:'내 인생의 흐름', description:'인생의 큰 흐름과 앞으로의 시기를 봅니다.', sections:[
    ['FLOW_LIFE_GRAPH','나이별 10년 흐름 (대운)'],
    ['FLOW_3YEAR','해마다의 흐름 (세운)'],
    ['FLOW_GOLDEN_OPEN','내 인생이 열리는 때, 기회를 거머쥐는 법'],
    ['FLOW_CRISIS','위기의 순간을 새로운 기회로 바꾸는 법'],
  ]},
  {code:'life_relationship', label:'PART III', name:'내 인생의 인연', description:'사랑과 인연이 들어오는 결을 읽습니다.', sections:[
    ['BOND_DESTINY','평생 함께할 내 운명의 상대'],
    ['BOND_TIMING','그 인연을 만나는 결정적 시기와 장소'],
    ['BOND_CHARM','이성을 끌어당기는, 타고난 내 매력을 깨우는 법'],
    ['BOND_MARRIAGE','내 명(命)에 새겨진 결혼 시기'],
  ]},
  {code:'life_map', label:'PART IV', name:'내 인생의 지도', description:'일, 돈, 가정, 건강의 큰 지도를 펼칩니다.', sections:[
    ['MAP_CAREER','내 천직과 타고난 성공의 길'],
    ['MAP_WEALTH','큰돈이 들어오는 내 인생의 황금기'],
    ['MAP_FAMILY','내 가정에 깃든 복과, 자녀와의 인연'],
    ['MAP_HEALTH','건강을 가장 조심해야 할 결정적 시기'],
  ]},
  {code:'special', label:'VIP', name:'VIP들이 물었던 8가지 질문', description:'VIP 상담에서 반복된 여덟 가지 핵심 질문입니다.', sections:[
    ['study','저는 공부와 집중에 강한 편인가요?'],
    ['relationship_people','제 곁에 둘 사람과 귀인은 누구인가요?'],
    ['career_turning_point','제 커리어는 언제 크게 바뀌나요?'],
    ['money_method','저에게 맞는 돈 버는 방식은 무엇인가요?'],
    ['decision_timing','지금 선택해도 되는 때인가요?'],
    ['moving_environment','이사나 이직을 해도 되는 때인가요?'],
    ['people_to_avoid','제가 멀리해야 할 사람은 누구인가요?'],
    ['lifetime_warning','제가 평생 조심해야 할 한 가지는 무엇인가요?'],
  ]},
  {code:'last_letter', label:'Chapter 6', name:'마지막 편지', description:'지나온 힘을 믿고 앞으로의 삶에 응원을 건넵니다.', sections:[
    ['LETTER','마지막 편지'],
  ]},
];

const POURI_NEWYEAR_CHAPTERS = [
  {code:'overall', title:'2027년의 첫 장면', label:'총운', items:['한 줄로 말하면','한 해를 움직이는 두 개의 키워드','놓치면 아까운 기회','조심해서 넘길 고비','삶의 흐름이 바뀌는 지점']},
  {code:'wealth', title:'돈의 흐름이 말해주는 것', label:'재물운', items:['점수로 보는 올해 재물운','돈이 들어오는 달, 새는 달','손해를 부르는 선택, 돈을 지키는 기준']},
  {code:'love', title:'사랑의 온도', label:'애정운', items:['점수로 보는 올해 애정운','관계의 온도가 바뀌는 때 · 상황별','사랑에서 조심할 감정 패턴 · 상황별']},
  {code:'work', title:'일의 무게가 놓이는 곳', label:'직장·명예운', items:['점수로 보는 올해 직장운','일에서 무리하면 깨지는 지점','이직·새 업무, 움직이기 좋은 때']},
  {code:'health', title:'몸이 보내는 신호', label:'건강운', items:['점수로 보는 올해 건강운','약해지기 쉬운 곳, 회복을 돕는 습관']},
  {code:'relationships', title:'곁에 있는 사람들', label:'인간관계·가족운', items:['점수로 보는 올해 인간관계','가족 안에서 내 자리','부딪힐 사람, 곁에 둘 사람']},
  {code:'monthly', title:'2027년 열두 달', label:'월별 운세', items:['열두 달 한눈에 · 좋은 달 셋, 조심할 달 셋','상반기 흐름 체크 · 1월 ~ 6월','하반기 흐름 체크 · 7월 ~ 12월']},
  {code:'closing', title:'2027년의 마지막 장면', label:'편지·행운', items:['마지막 편지','2027년 행운 포인트']},
];

function normalizeGender(value) {
  const gender = String(value || '').trim().toUpperCase();
  if (['M','MALE','남성','남자'].includes(gender)) return {code:'M', yunGender:1};
  if (['F','FEMALE','여성','여자'].includes(gender)) return {code:'F', yunGender:0};
  throw new Error('gender는 M 또는 F로 입력해야 정밀 대운 방향을 계산할 수 있습니다.');
}

function numeric(value, label) {
  const n = Number(value);
  if (!Number.isInteger(n)) throw new Error(`${label}은 정수여야 합니다.`);
  return n;
}

function validatePillars(pillars) {
  if (!pillars) throw new Error('pillars가 필요합니다.');
  for (const key of ['year','month','day','hour']) {
    if (!pillars[key]?.stem || !pillars[key]?.branch) throw new Error(`${key} pillar에 stem과 branch가 필요합니다.`);
    if (!stemElements[pillars[key].stem] || !branchElements[pillars[key].branch]) throw new Error(`${key} pillar의 천간 또는 지지가 지원 범위가 아닙니다.`);
  }
}

function parseAmPmHour(hourValue, ampm) {
  let hour = numeric(hourValue, '출생 시');
  if (ampm) {
    const marker = String(ampm).toUpperCase();
    if (marker === 'PM' || marker === '오후') hour = hour === 12 ? 12 : hour + 12;
    if (marker === 'AM' || marker === '오전') hour = hour === 12 ? 0 : hour;
  }
  if (hour < 0 || hour > 23) throw new Error('출생 시는 0부터 23 사이여야 합니다.');
  return hour;
}

function localParts(dateTime, timeZone) {
  let formatter;
  try {
    formatter = new Intl.DateTimeFormat('en-CA', {timeZone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'});
  } catch {
    throw new Error(`지원하지 않는 timeZone입니다: ${timeZone}`);
  }
  const parts = Object.fromEntries(formatter.formatToParts(dateTime).filter(({type}) => type !== 'literal').map(({type, value}) => [type, Number(value)]));
  if (!parts.year || parts.month < 1 || parts.month > 12 || parts.day < 1 || parts.day > 31) throw new Error('birthDateTime을 해석할 수 없습니다.');
  return parts;
}

function normalizeBirthInput(input) {
  if (!input || typeof input !== 'object') throw new Error('입력 JSON 객체가 필요합니다.');
  if (typeof input.name !== 'string' || !input.name.trim()) throw new Error('name이 필요합니다.');
  const gender = normalizeGender(input.gender);
  const calendarType = String(input.calendarType || input.calendar || 'SOLAR').toUpperCase();
  if (!['SOLAR','LUNAR'].includes(calendarType)) throw new Error('calendarType은 SOLAR 또는 LUNAR여야 합니다.');
  const timeZone = input.timeZone || 'Asia/Seoul';
  const sect = Number(input.sect || 2) === 1 ? 1 : 2;
  const targetYear = Number(input.targetYear || 2027);
  if (!Number.isInteger(targetYear) || targetYear < 1900 || targetYear > 2200) throw new Error('targetYear가 유효하지 않습니다.');
  let date;
  let timeKnown = true;
  if (input.birthDateTime) {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(input.birthDateTime)) throw new Error('birthDateTime은 시간대 오프셋을 포함한 ISO-8601 형식이어야 합니다.');
    const parsed = new Date(input.birthDateTime);
    if (Number.isNaN(parsed.getTime())) throw new Error('birthDateTime이 유효하지 않습니다.');
    const local = localParts(parsed, timeZone);
    date = {year:local.year, month:local.month, day:local.day, hour:local.hour, minute:local.minute, source:'birthDateTime'};
  } else {
    const dob = input.dateOfBirth;
    if (!dob) throw new Error('dateOfBirth 또는 birthDateTime이 필요합니다.');
    const year = numeric(dob.year, '출생 연도');
    const month = numeric(dob.month, '출생 월');
    const day = numeric(dob.day, '출생 일');
    if (month < 1 || month > 12 || day < 1 || day > 31) throw new Error('출생 날짜가 유효하지 않습니다.');
    if (input.noBirthTime) {
      throw new Error('정밀 대운·세운·월운 계산에는 출생 시각이 필요합니다.');
    }
    if (!input.timeOfBirth) throw new Error('timeOfBirth이 필요합니다.');
    const hour = parseAmPmHour(input.timeOfBirth.hour, input.timeOfBirth.ampm);
    const minute = numeric(input.timeOfBirth.minute, '출생 분');
    if (minute < 0 || minute > 59) throw new Error('출생 분이 유효하지 않습니다.');
    date = {year, month, day, hour, minute, source:'pouri-fields'};
  }
  if (date.hour === 24) date.hour = 0;
  return {gender, calendarType, timeZone, sect, targetYear, date, timeKnown, birthIsLeapMonth:Boolean(input.birthIsLeapMonth)};
}

function buildCalendar(meta) {
  const {year, month, day, hour, minute} = meta.date;
  let lunar;
  let solar;
  if (meta.calendarType === 'LUNAR') {
    const lunarMonth = meta.birthIsLeapMonth ? -month : month;
    lunar = Lunar.fromYmdHms(year, lunarMonth, day, hour, minute, 0);
    solar = lunar.getSolar();
  } else {
    solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
    lunar = solar.getLunar();
  }
  const eightChar = lunar.getEightChar();
  eightChar.setSect(meta.sect);
  return {solar, lunar, eightChar};
}

function pillar(stem, branch) { return {stem, branch, ganzhi:`${stem}${branch}`}; }
function readPillars(eightChar) {
  return {
    year:pillar(eightChar.getYearGan(), eightChar.getYearZhi()),
    month:pillar(eightChar.getMonthGan(), eightChar.getMonthZhi()),
    day:pillar(eightChar.getDayGan(), eightChar.getDayZhi()),
    hour:pillar(eightChar.getTimeGan(), eightChar.getTimeZhi()),
  };
}
function countElements(pillars) {
  const visible = {목:0,화:0,토:0,금:0,수:0};
  const hidden = {목:0,화:0,토:0,금:0,수:0};
  for (const key of ['year','month','day','hour']) {
    visible[stemElements[pillars[key].stem]] += 1;
    visible[branchElements[pillars[key].branch]] += 1;
    for (const hiddenStem of (LunarUtil.ZHI_HIDE_GAN[pillars[key].branch] || [])) hidden[stemElements[hiddenStem]] += 1;
  }
  return {visible, hidden};
}
function ranked(counts) { return [...order].sort((a,b) => counts[b] - counts[a] || order.indexOf(a) - order.indexOf(b)); }
function elementOfGanzhi(ganzhi) { return stemElements[ganzhi?.[0]] || null; }
function splitGanzhi(ganzhi) { return {stem:ganzhi?.[0] || null, branch:ganzhi?.[1] || null, element:elementOfGanzhi(ganzhi)}; }
function formatSolar(solar) { return solar ? solar.toYmdHms() : null; }
function relationMode(element, dominant, lacking) { return element === dominant ? '집중' : element === lacking ? '보완' : '조율'; }
function directionLabel(forward) { return forward ? '순행' : '역행'; }
const tenGodLabels = {'比肩':'비견','劫财':'겁재','食神':'식신','伤官':'상관','偏财':'편재','正财':'정재','七杀':'편관','正官':'정관','偏印':'편인','正印':'정인'};
function translateTenGod(value) { return Array.isArray(value) ? value.map(item => tenGodLabels[item] || item) : tenGodLabels[value] || value; }

function buildPeriods(meta, calendar, pillars) {
  const yun = calendar.eightChar.getYun(meta.gender.yunGender, meta.sect);
  const startSolar = yun.getStartSolar();
  const rawDaYun = yun.getDaYun(11);
  const toPeriod = period => ({
    index:period.getIndex(),
    ganzhi:period.getGanZhi() || null,
    ...splitGanzhi(period.getGanZhi()),
    startYear:period.getStartYear(), endYear:period.getEndYear(),
    startAge:period.getStartAge(), endAge:period.getEndAge(),
    startDate:period.getIndex() === 1 ? formatSolar(startSolar) : null,
    direction:directionLabel(yun.isForward()),
  });
  const preDaeun = toPeriod(rawDaYun[0]);
  const daYun = rawDaYun.filter(period => period.getIndex() > 0).map(toPeriod);
  const currentDaeun = daYun.find(period => meta.targetYear >= period.startYear && meta.targetYear <= period.endYear) || preDaeun;
  const birthYear = meta.date.year;
  const yearPillar = year => {
    const date = Solar.fromYmdHms(year, 7, 1, 12, 0, 0);
    const ec = date.getLunar().getEightChar();
    ec.setSect(meta.sect);
    return ec.getYear();
  };
  const seun = [meta.targetYear - 1, meta.targetYear, meta.targetYear + 1].map(year => ({
    year,
    age:year - birthYear + 1,
    ganzhi:yearPillar(year),
    ...splitGanzhi(yearPillar(year)),
    focus:year === meta.targetYear,
    daeun:daYun.find(period => year >= period.startYear && year <= period.endYear)?.ganzhi || null,
  }));
  const currentYearDaeun = daYun.find(period => meta.targetYear >= period.startYear && meta.targetYear <= period.endYear && period.index > 0) || currentDaeun;
  const rawCurrentYearDaeun = rawDaYun.find(period => period.getIndex() === currentYearDaeun?.index);
  const liuNian = rawCurrentYearDaeun?.getIndex() > 0 ? rawCurrentYearDaeun.getLiuNian(10).find(item => item.getYear() === meta.targetYear) : null;
  const rawMonths = liuNian ? liuNian.getLiuYue() : [];
  const counts = countElements(pillars).visible;
  const rank = ranked(counts);
  const dominant = rank[0];
  const lacking = rank.at(-1);
  const monthLuck = Array.from({length:12}, (_, index) => {
    const raw = rawMonths[index];
    const ganzhi = raw?.getGanZhi() || calendarMonthPillar(meta.targetYear, index + 1, meta.sect);
    const element = elementOfGanzhi(ganzhi);
    return {
      month:index + 1,
      label:`${meta.targetYear}년 ${index + 1}월`,
      ganzhi,
      ...splitGanzhi(ganzhi),
      sajuMonth:raw ? `${branchKorean[splitGanzhi(ganzhi).branch] || raw.getMonthInChinese()}월` : `${branchKorean[splitGanzhi(ganzhi).branch] || ''}월`,
      mode:relationMode(element, dominant, lacking),
      focus:index < 6 ? '상반기' : '하반기',
    };
  });
  return {direction:directionLabel(yun.isForward()), start:{years:yun.getStartYear(), months:yun.getStartMonth(), days:yun.getStartDay(), hours:yun.getStartHour(), solar:formatSolar(startSolar)}, preDaeun, daeun:daYun, seun, monthLuck, currentDaeun};
}

function calendarMonthPillar(year, month, sect) {
  const date = Solar.fromYmdHms(year, month, 15, 12, 0, 0);
  const ec = date.getLunar().getEightChar();
  ec.setSect(sect);
  return ec.getMonth();
}

function chapter(code, name, content, data) { return {code, name, content, ...(data === undefined ? {} : {data})}; }
function scoreFor(periodElement, counts, seed = 0) {
  const average = 8 / order.length;
  const balance = (counts[periodElement] - average) * 4;
  return clamp(Math.round(62 + balance + seed), 45, 91);
}
function formatPeriod(period) {
  if (!period) return '현재 대운 정보를 확인할 수 없습니다.';
  return `${period.startYear}~${period.endYear}년 ${period.ganzhi || '원국'} 대운`;
}
function formatElementCounts(counts) {
  return order.map(element => `${element} ${counts[element] || 0}`).join(' · ');
}
function formatDayMaster(dayStem, dayElement) {
  return `${dayStem}일간 · ${elementLabels[dayElement]}`;
}
const tenGodMeaning = {
  비견:'나와 비슷한 힘, 자기주도성',
  겁재:'경쟁과 협력, 공동 자원',
  식신:'표현과 생산성, 결과물',
  상관:'표현과 변화, 자유로운 시도',
  편재:'기회와 유동성, 넓은 활동',
  정재:'꾸준한 수입과 관리',
  편관:'도전과 긴장, 책임',
  정관:'자리와 규칙, 책임감',
  편인:'직관과 탐구',
  정인:'배움과 보호',
};
function explainTenGod(value) {
  const labels = Array.isArray(value) ? value : [value || '확인되지 않은 십성'];
  return labels.map(label => `${label}(${tenGodMeaning[label] || '나의 역할과 선택을 읽는 단서'})`).join(' · ');
}
function buildSinsal(pillars) {
  const dayStem = pillars.day.stem;
  const dayBranch = pillars.day.branch;
  const branches = Object.values(pillars).map(item => item.branch);
  const dayGroup = branches.includes(dayBranch)
    ? (['申','子','辰'].includes(dayBranch) ? '申子辰' : ['寅','午','戌'].includes(dayBranch) ? '寅午戌' : ['巳','酉','丑'].includes(dayBranch) ? '巳酉丑' : '亥卯未')
    : '申子辰';
  const targets = {
    천을귀인:{甲:['丑','未'],戊:['丑','未'],庚:['丑','未'],乙:['子','申'],己:['子','申'],丙:['亥','酉'],丁:['亥','酉'],壬:['卯','巳'],癸:['卯','巳'],辛:['寅','午']},
    도화살:{'申子辰':'酉','寅午戌':'卯','巳酉丑':'午','亥卯未':'子'},
    역마살:{'申子辰':'寅','寅午戌':'申','巳酉丑':'亥','亥卯未':'巳'},
    화개살:{'申子辰':'辰','寅午戌':'戌','巳酉丑':'丑','亥卯未':'未'},
  };
  const active = [];
  const nobleTarget = targets.천을귀인[dayStem] || [];
  if (nobleTarget.some(branch => branches.includes(branch))) active.push({name:'천을귀인',meaning:'막막한 순간에 도움을 받을 수 있는 인연의 신호',branch:nobleTarget.find(branch => branches.includes(branch))});
  for (const name of ['도화살','역마살','화개살']) {
    const target = targets[name][dayGroup];
    if (target && branches.includes(target)) {
      const meanings = {도화살:'첫인상과 자연스러운 호감이 드러나는 신호',역마살:'이동과 새로운 환경에서 기회가 생기는 신호',화개살:'혼자 몰입하고 자기 세계를 깊게 만드는 신호'};
      active.push({name,meaning:meanings[name],branch:target});
    }
  }
  return {dayGroup, active, all:['천을귀인','도화살','역마살','화개살']};
}
function buildLifeRadar(evidence) {
  const counts = evidence.counts.visible;
  const statusFor = value => value >= 70 ? '강함' : value >= 60 ? '보통' : '돌봐야 함';
  const values = {
    wealth:scoreFor('금', counts, 4),
    work:scoreFor('토', counts, 8),
    relationship:scoreFor('목', counts, 0),
    health:scoreFor('수', counts, -2),
    study:scoreFor('화', counts, 2),
  };
  const items = [
    {key:'wealth',label:'재물운',value:values.wealth,why:'기준을 세우고 반복 가능한 수입으로 연결하는 흐름',positives:['정리','축적'],negatives:['충동']},
    {key:'work',label:'직업운',value:values.work,why:'맡은 일을 끝까지 책임지고 결과로 보여주는 흐름',positives:['완성도','책임'],negatives:['과부하']},
    {key:'relationship',label:'연애운',value:values.relationship,why:'대화를 통해 속도를 맞출수록 안정되는 흐름',positives:['신뢰','대화'],negatives:['단정']},
    {key:'health',label:'건강운',value:values.health,why:'생활 리듬을 일정하게 유지할수록 편안한 흐름',positives:['휴식','수면'],negatives:['무리']},
    {key:'study',label:'학업운',value:values.study,why:'짧게 나누고 정리할 때 집중력이 살아나는 흐름',positives:['정리','집중'],negatives:['지연']},
  ];
  items.forEach(item => { item.status = statusFor(item.value); item.evidence = `${item.label} ${item.status}. ${item.why}에 ${item.positives.join('·')}을 더하면 흐름이 좋아져요.`; });
  return {title:'나의 운세 레이더',bodyStrength:'중화',summary:'전체적으로 안정적이지만 관계와 일의 균형을 조절할 때 흐름이 더 편안해집니다.',items,top:items.reduce((a,b) => a.value > b.value ? a : b),low:items.reduce((a,b) => a.value < b.value ? a : b)};
}
function vipAnswer(code, context) {
  const {d, l, periods, name} = context;
  const answers = {
    study:`새로운 내용을 많이 넣기보다, 이미 배운 내용을 구조화할 때 이해가 깊어집니다.\n\n${d.strength}을 살려 ${d.action}. 끝낸 뒤 한 줄로 정리하면 집중이 오래갑니다.`,
    relationship_people:`혼자 다 해내지 않아도 되는 흐름이 있습니다.\n\n${d.environment}에서 만나는 사람 중, 속도를 재촉하기보다 함께 기준을 세워주는 사람에게 먼저 마음을 열어보세요. ${name}님의 성장을 돕는 귀인은 거창한 조언보다 꾸준한 신뢰로 드러납니다.`,
    career_turning_point:`커리어는 한 번에 크게 바뀌기보다, 맡는 역할과 일하는 환경이 조금씩 달라지며 방향을 만듭니다.\n\n${formatPeriod(periods.currentDaeun)} 전후에는 지금의 일을 계속할지보다, 어떤 조건에서 더 오래 성장할 수 있을지를 비교해보세요.`,
    money_method:`돈을 버는 방식은 큰 모험보다 반복 가능한 구조를 만드는 쪽이 잘 맞습니다.\n\n수입과 지출의 기준을 문서로 남겨두면, 좋은 기회가 왔을 때도 흔들리지 않고 선택할 수 있습니다.`,
    decision_timing:`지금은 무조건 서두르거나 미루기보다, 선택의 조건을 확인하기 좋은 때입니다.\n\n${periods.currentDaeun?.ganzhi || '현재 흐름'}의 성격을 살핀 뒤 비용·역할·회복 시간을 세 단계로 나누어 점검해보세요.`,
    moving_environment:`이사나 이직은 장소 자체보다 그곳에서 어떤 리듬으로 살아갈 수 있는지가 중요합니다.\n\n${d.environment}에 가까워지는 선택인지 먼저 살펴보고, 준비한 결과물이 있다면 작은 시험 이동부터 시작해보세요.`,
    people_to_avoid:`멀리해야 할 사람을 특정하기보다, 반복해서 나를 지치게 하는 행동 패턴을 살펴보는 편이 정확합니다.\n\n${l.cautionTrigger}을 계속 요구하는 관계라면 역할과 기대를 다시 확인하고, 필요한 거리를 천천히 만들어보세요.`,
    lifetime_warning:`평생 조심해야 할 한 가지를 무거운 경고로 받아들이지 않아도 됩니다.\n\n${l.cautionTrigger}이 느껴질 때 잠시 멈추고, 일정한 루틴과 도움을 요청할 기준을 마련하면 충분히 관리할 수 있습니다.`,
  };
  return answers[code] || '명식의 흐름과 실제 생활을 함께 살피면서 천천히 판단해보세요.';
}

const sectionSubheadings = {
  MANSE:['내 명식의 중심 기운','오행이 보여주는 생활 리듬','처음 읽을 때 붙잡을 기준'],
  SELF_STRENGTH:['오래 이어지는 나의 힘','일상에서 강점이 드러나는 장면','강점을 결과로 바꾸는 방법'],
  SELF_PATTERN:['반복되는 선택의 신호','속도를 늦춰야 하는 순간','고리를 끊는 작은 기준'],
  SELF_ENVIRONMENT:['잘 맞는 환경의 조건','막히기 쉬운 환경의 모습','오늘 조정해 볼 생활 조건'],
  SELF_INNER_OUTER:['바깥 역할을 보여주는 년주','가까운 환경을 보여주는 월주','나의 중심과 앞으로의 계획'],
  FLOW_LIFE_GRAPH:['지금 서 있는 10년','다음 흐름을 준비하는 방법','대운을 생활에 쓰는 기준'],
  FLOW_3YEAR:['올해 세운의 분위기','앞뒤 해와 함께 보는 방향','작게 시험해 볼 선택'],
  FLOW_GOLDEN_OPEN:['기회가 보이는 장면','강점을 확장하는 방식','결과를 남기는 한 걸음'],
  FLOW_CRISIS:['막힘으로 느껴지는 신호','생활 리듬이 흔들리는 이유','새 기회로 바꾸는 대응'],
  BOND_DESTINY:['오래 함께하기 좋은 사람','관계에서 편안함이 생기는 장면','인연을 판단하는 기준'],
  BOND_TIMING:['인연의 흐름이 가까워지는 때','만남이 이어지는 환경','대화를 넓히는 방법'],
  BOND_CHARM:['자연스럽게 드러나는 매력','관심사를 나눌 때 생기는 깊이','상대의 마음까지 살피는 표현'],
  BOND_MARRIAGE:['관계가 무르익는 시기','함께 살아갈 조건','미래를 확인하는 대화'],
  MAP_CAREER:['타고난 성공의 방향','결과물이 전문성이 되는 과정','배움이 있는 일터의 조건'],
  MAP_WEALTH:['재물이 무르익는 시기','잘하는 일을 수입으로 잇는 법','돈을 지키는 관리 기준'],
  MAP_FAMILY:['가정에 깃드는 즐거움','자녀와 가까운 사람에게 보이는 역할','서로의 성장을 지켜보는 복'],
  MAP_HEALTH:['몸의 리듬을 살필 시기','약해지기 쉬운 생활 패턴','예방을 위한 작은 습관'],
  study:['스스로 목표를 세우는 공부','시험과 발표에서 드러나는 힘','실제 사례로 익히는 방법'],
  relationship_people:['곁에 둘 사람의 태도','귀한 인연이 주는 도움','관계의 몫을 나누는 기준'],
  career_turning_point:['커리어 전환이 보이는 시기','쌓아 온 기술을 옮기는 방법','새 역할을 준비하는 과정'],
  money_method:['재주가 수입으로 이어지는 방식','감당 가능한 역할을 고르는 법','수입을 지키는 순서'],
  decision_timing:['지금 해도 되는 작은 선택','큰 방향을 정할 시기','선택의 크기에 맞춰 힘 쓰기'],
  moving_environment:['환경을 바꾸기 좋은 흐름','배움과 안내자가 있는 자리','옮기기 전에 확인할 조건'],
  people_to_avoid:['에너지를 소모시키는 관계','한 번에 끊기보다 선을 긋는 법','내 몫을 지키는 대화'],
  lifetime_warning:['평생 살필 반복 패턴','강점의 그림자가 되는 순간','회복과 정돈으로 바꾸는 방법'],
  LETTER:['한 걸음씩 쌓은 성과','함께 나누는 마음','지나온 힘을 믿기'],
};

function paragraphParts(value) {
  return String(value || '').split(/\n\s*\n/).map(item => item.trim()).filter(Boolean);
}

function buildSubsections(code, content, summary, evidence, d, l, name) {
  const parts = paragraphParts(content);
  const heads = sectionSubheadings[code] || ['먼저 살펴볼 흐름','생활 속에서 드러나는 모습','지금 해볼 수 있는 선택'];
  const fallback = [
    parts[0] || `${name}님에게 반복해서 나타나는 흐름을 생활 속 장면과 함께 살펴봅니다.`,
    parts[1] || `${d?.strength || '나의 중심 기운'}을 살리면서 ${l?.caution || '무리하지 않는 기준'}을 함께 챙겨보면 좋아요.`,
    summary || `${name}님에게 맞는 선택을 작은 행동으로 옮겨보세요.`,
  ];
  return heads.map((title, index) => ({title, body:fallback[index]}));
}

function buildChapterHero(groupCode, name, targetYear, current, seunFocus, d, l, evidence) {
  const map = {
    self_portrait:{intro:`${name}님은 ${d.strength}이 일상에서 드러날 때 자신만의 흐름이 가장 편안해져요. 자세한 해석에 앞서 이 장에서 볼 ${name}님의 핵심을 세 가지로 짚어 드릴게요.`, highlights:[['주변을 안정시키는 힘',`${d.strength}을 오래 이어가며 결과를 쌓아요.`],['기준이 생길 때 편안함',`${d.environment}에서 강점이 자연스럽게 살아나요.`],['작은 완성이 다음 기회',`${d.action}.`]]},
    life_flow:{intro:`${name}님의 인생 흐름은 한 번에 크게 바꾸기보다 10년 단위의 방향과 매년의 선택을 이어서 볼 때 더 선명해져요. 이 장에서 지금과 다음 흐름을 함께 살펴볼게요.`, highlights:[['지금의 대운',`${current.startYear}~${current.endYear}년 ${current.ganzhi}의 흐름을 지나고 있어요.`],['다가오는 세운',`${targetYear}년 ${seunFocus?.ganzhi || '세운'}의 선택이 생활 리듬에 영향을 줘요.`],['준비의 기준','작은 실험으로 경험을 쌓고 오래 이어갈 조건을 만들어요.']]},
    life_relationship:{intro:`${name}님은 ${d.environment}에서 마음이 편안해지고, 따뜻한 대화가 관계를 오래 이어가는 힘이 돼요. 이 장에서 인연의 모습과 시기를 차근히 살펴볼게요.`, highlights:[['편안한 대화와 신뢰','서로의 말을 듣고 일상을 나누는 시간이 관계를 지켜줘요.'],['마음을 먼저 확인하기','상대의 반응을 단정하기보다 마음을 직접 확인해 보세요.'],['솔직한 매력 나누기',`${d.strength}을 자연스럽게 보여주고 애정을 말로 전해요.`]]},
    life_map:{intro:`${name}님은 ${d.strength}을 자기 이름의 결과와 생활의 실속으로 이어갈 때 길이 열려요. 일·돈·가정·건강의 큰 지도를 한 장면에서 함께 살펴볼게요.`, highlights:[['결과물이 보이는 일','잘하는 일을 다듬어 전문성을 키워요.'],['오래 쌓는 수입 기반','경험과 성과를 꾸준한 수입으로 연결해요.'],['대화와 휴식의 균형','가족과 즐거운 일상을 나누며 생활 리듬을 돌봐요.']]},
    special:{intro:`${name}님은 스스로 익혀 결과로 보여주는 힘이 강점이고, 관계의 몫과 앞으로의 전환을 미리 조율할 때 흐름이 더 편안해져요. 자주 묻는 여덟 가지 질문으로 정리해 드릴게요.`, highlights:[['목표를 세워 익히기','배운 내용을 실제 사례에 적용하고 결과물로 보여줘요.'],['서로의 몫을 존중하기','조용히 조언을 나누고 역할을 나눌 수 있는 사람을 곁에 둬요.'],['전환과 선택을 조율하기','작은 선택은 경험으로, 큰 변화는 감당할 여력까지 살펴 결정해요.']]},
    last_letter:{intro:`${name}님, ${d.strength}을 하나씩 삶의 실속으로 잇고 이제는 혼자 감당하기보다 사랑하는 사람과 기쁨을 나누어도 좋아요.`, highlights:[['한 걸음씩 쌓은 성과','익힌 재주를 차근차근 결과로 만들어요.'],['함께 나누는 마음','혼자 해내는 힘만큼 곁의 사람과 생각을 나눠요.'],['지나온 힘을 믿기','흔들리는 날에는 잘 건너온 경험을 다시 떠올려요.']]},
  };
  const value = map[groupCode] || map.self_portrait;
  return {intro:value.intro, highlights:value.highlights.map(([title,body]) => ({title,body}))};
}

function buildSectionResultTitle(code, name, targetYear, current, seunFocus, d, l, periods, evidence) {
  const next = periods.daeun.find(item => item.startYear > current.startYear);
  const titles = {
    MANSE:`${evidence.dayMaster}의 중심 기운을 이해하면 나를 읽기 쉬워요`,
    SELF_STRENGTH:`${d.strength}이 ${name}님의 오래가는 무기예요`,
    SELF_PATTERN:`${l.cautionTrigger}을 알아차리면 반복의 고리가 느슨해져요`,
    SELF_ENVIRONMENT:`${d.environment}에서 강점이 자연스럽게 살아나요`,
    SELF_INNER_OUTER:'네 기둥이 바깥 역할과 나의 중심을 함께 보여줘요',
    FLOW_LIFE_GRAPH:`${formatPeriod(current)}에는 오래 이어갈 조건을 만들어요`,
    FLOW_3YEAR:`${targetYear}년 ${seunFocus?.ganzhi || '세운'}의 선택을 작게 시험해 보세요`,
    FLOW_GOLDEN_OPEN:'작은 결과를 보여줄 때 기회의 문이 열려요',
    FLOW_CRISIS:'무리하지 않는 한 단계가 막힘을 바꾸는 시작이에요',
    BOND_DESTINY:'편안함과 재치가 함께 있는 사람이 오래 곁에 맞아요',
    BOND_TIMING:`${targetYear}년의 배움과 협업이 인연의 대화를 넓혀줘요`,
    BOND_CHARM:'자기 생각을 솔직하게 나누는 모습이 매력이에요',
    BOND_MARRIAGE:`${formatPeriod(current)} 전후에 함께할 생활을 이야기하기 좋아요`,
    MAP_CAREER:'자기 이름의 결과물을 만드는 길이 잘 맞아요',
    MAP_WEALTH:`${formatPeriod(current)}에 쌓은 경험이 다음 재물 기반이 돼요`,
    MAP_FAMILY:'함께 나누고 웃는 시간이 가정의 복이 돼요',
    MAP_HEALTH:`${formatPeriod(current)}에는 생활 리듬과 휴식을 특히 살펴요`,
    study:'직접 익히고 설명하며 실력을 보여주는 학습자예요',
    relationship_people:`서로의 몫을 존중하는 사람이 ${name}님에게 힘이 돼요`,
    career_turning_point:next ? `${next.startAge}~${next.endAge}세에 커리어의 큰 전환을 맞아요` : '다음 대운에 커리어의 큰 전환을 맞아요',
    money_method:'재주와 결과물이 그대로 수익이 되는 쪽이에요',
    decision_timing:'작은 결정은 지금, 큰 결정은 조건을 확인한 뒤 해요',
    moving_environment:`${targetYear + 2}년에 배움과 안내자가 있는 환경으로 옮기는 흐름이 강해요`,
    people_to_avoid:'대등하게 힘을 겨루는 관계는 거리를 조절해요',
    lifetime_warning:'혼자 책임을 키우는 습관을 평생 경계해요',
    LETTER:'지나온 힘을 믿고 잘하는 일을 다시 붙들어도 괜찮아요',
  };
  return titles[code] || `${name}님에게 맞는 선택의 기준을 함께 살펴봐요`;
}

function buildLifeReport(name, targetYear, pillars, evidence, periods) {
  const d = elementAdvice[evidence.dominantElement];
  const l = elementAdvice[evidence.lackingElement];
  const current = periods.currentDaeun;
  const seunFocus = periods.seun.find(item => item.focus);
  const chapterData = {};
  chapterData.MANSE = chapter('MANSE','타고난 사주 구성 (원국)',`${name}님의 사주 원국은 ${pillars.year.ganzhi}·${pillars.month.ganzhi}·${pillars.day.ganzhi}·${pillars.hour.ganzhi}입니다. 여기서 일간은 ${evidence.dayMaster}이며, 태어난 순간의 중심 기운을 뜻해요.\n\n눈에 보이는 오행 분포는 ${formatElementCounts(evidence.counts.visible)}입니다. 처음 보시는 분도 편하게 따라오실 수 있도록 핵심만 짚어드릴게요.`,{pillars,counts:evidence.counts,tenGods:evidence.tenGods});
  chapterData.SELF_STRENGTH = chapter('SELF_STRENGTH','나도 몰랐던 내 진짜 강점',`겉으로 드러나는 모습보다, 반복해서 나를 지켜온 태도 안에 진짜 강점이 있습니다.\n\n${d.strength}이 ${name}님의 오래가는 무기예요. ${d.environment}에서 이 힘을 사용할 때 성과가 자연스럽게 따라옵니다.`);
  chapterData.SELF_PATTERN = chapter('SELF_PATTERN','내가 반복하는 실수, 그 고리를 끊는 법',`비슷한 상황에서 비슷한 선택을 반복하는 흐름이 보입니다.\n\n${l.cautionTrigger}이 올라오는 순간을 미리 알아차리는 것이 이 흐름을 바꾸는 열쇠예요. 시작하기 전에 기존 일 하나를 마무리하고, 도움이 필요할 때의 기준도 함께 정해보세요.`);
  chapterData.SELF_ENVIRONMENT = chapter('SELF_ENVIRONMENT','내가 술술 풀리는 환경과 자꾸 막히는 환경',`나에게 잘 맞는 환경은 ${d.environment}입니다. 반대로 ${l.environment}에서는 생각보다 힘이 쉽게 빠질 수 있어요.\n\n처음부터 모두 바꾸려 하지 말고, 오늘은 ${d.action}.`);
  chapterData.SELF_INNER_OUTER = chapter('SELF_INNER_OUTER','나를 이루는 네 축',`년주 ${pillars.year.ganzhi}, 월주 ${pillars.month.ganzhi}, 일주 ${pillars.day.ganzhi}, 시주 ${pillars.hour.ganzhi}는 각각 바깥 역할, 가까운 환경, 나의 중심, 앞으로의 계획을 보여줍니다.\n\n네 가지를 한꺼번에 해석하기보다, 지금 가장 궁금한 축 하나를 골라 생활 속 장면과 함께 살펴보세요.`);
  chapterData.FLOW_LIFE_GRAPH = chapter('FLOW_LIFE_GRAPH','나이별 10년 흐름 (대운)',`인생 전체를 길게 보면, 힘이 오르내리는 흐름이 반복됩니다.\n\n${periods.direction}으로 ${periods.start.solar}부터 대운이 시작했고, 지금은 ${formatPeriod(current)}의 영향을 받고 있어요. 이 시기에는 잘하는 일을 더 크게 벌이기보다 오래 이어갈 조건을 만드는 것이 중요합니다.`,periods.daeun);
  chapterData.FLOW_3YEAR = chapter('FLOW_3YEAR','해마다의 흐름 (세운)',`${targetYear}년에는 ${seunFocus?.ganzhi || '올해의 세운'}의 분위기가 들어옵니다.\n\n앞뒤 해와 함께 보면 변화의 방향이 더 선명해져요. ${targetYear}년에는 한 번에 결론을 내리기보다, 작은 선택을 해보고 그 결과를 확인해보세요.`,periods.seun);
  chapterData.FLOW_GOLDEN_OPEN = chapter('FLOW_GOLDEN_OPEN','내 인생이 열리는 때, 기회를 거머쥐는 법',`기회는 특별한 날에만 오는 것이 아닙니다. 내 강점을 꾸준히 보여줄 수 있는 환경을 만났을 때, 흐름이 열리기 시작해요.\n\n${elementLabels[evidence.dominantElement]}의 힘을 살려 ${d.action}. 좋은 시기를 기다리기보다 작은 결과를 먼저 남겨보세요.`);
  chapterData.FLOW_CRISIS = chapter('FLOW_CRISIS','위기의 순간을 새로운 기회로 바꾸는 법',`막히는 시기는 부족해서 생기는 것만은 아닙니다. 지금의 방식이 나에게 맞지 않는다는 신호일 수 있어요.\n\n${elementLabels[evidence.lackingElement]}의 균형이 필요할 때는 ${l.action}. 큰 결정을 한 번에 확정하기보다 비용·역할·회복 시간을 나누어 확인해보세요.`);
  chapterData.BOND_DESTINY = chapter('BOND_DESTINY','평생 함께할 내 운명의 상대',`나에게 편안한 인연은 ${d.environment}과 닮아 있습니다. 말이 화려한 사람보다, 함께 기준을 만들고 역할을 나눌 수 있는 사람이 오래 곁에 남기 쉬워요.\n\n운명이라고 서둘러 단정하기보다, 함께 있을 때 내 생활이 안정되는지를 먼저 느껴보세요.`);
  chapterData.BOND_TIMING = chapter('BOND_TIMING','그 인연을 만나는 결정적 시기와 장소',`인연은 큰 사건보다 반복되는 일상에서 시작되기 쉽습니다.\n\n${formatPeriod(current)}과 ${seunFocus?.ganzhi || '올해의 흐름'}의 기운이 만나는 시기에는 배움과 협업이 있는 자리에서 대화를 넓혀보세요. 처음부터 정답을 찾기보다 편안한 대화를 한 번 더 이어가는 것이 좋습니다.`);
  chapterData.BOND_CHARM = chapter('BOND_CHARM','이성을 끌어당기는, 타고난 내 매력을 깨우는 법',`매력은 과장해서 만들기보다 이미 가진 태도에서 자연스럽게 드러납니다.\n\n${d.strength}을 감추지 말고 작은 결과로 보여주세요. 상대의 반응을 미리 추측하기보다, 필요한 감정을 짧고 따뜻하게 말해보는 것도 큰 힘이 됩니다.`);
  chapterData.BOND_MARRIAGE = chapter('BOND_MARRIAGE','내 명(命)에 새겨진 결혼 시기',`결혼 시기는 특정 연도로 단정하기보다, 대운·세운의 관계 변화와 생활 기반을 함께 보아야 합니다.\n\n${formatPeriod(current)} 전후에는 관계의 역할과 생활 계획을 구체적으로 이야기해보세요. 시기를 맞히는 것보다 함께 살아갈 조건을 확인하는 일이 먼저예요.`);
  chapterData.MAP_CAREER = chapter('MAP_CAREER','내 천직과 타고난 성공의 길',`나에게 자연스러운 역할을 맡을 때 성과가 오래갑니다. ${d.environment}에서 기준을 세우고 전문성을 쌓는 일이 잘 맞아요.\n\n오늘은 ${d.action}. 작게 끝낸 결과가 다음 기회를 부르는 발판이 됩니다.`);
  chapterData.MAP_WEALTH = chapter('MAP_WEALTH','큰돈이 들어오는 내 인생의 황금기',`돈은 큰 모험보다 기준을 좁히는 쪽에서 모입니다. ${elementLabels[evidence.dominantElement]}의 힘이 살아나는 대운을 기회로 삼되, 먼저 반복 가능한 수입 구조와 지출 기준을 만들어보세요.\n\n큰 금액의 시기를 단정하기보다, 돈이 새는 지점을 보이게 만드는 일이 가장 현실적인 준비입니다.`);
  chapterData.MAP_FAMILY = chapter('MAP_FAMILY','내 가정에 깃든 복과, 자녀와의 인연',`가족의 복은 혼자 많이 해내는 데서만 커지지 않습니다. 서로의 역할과 기대를 말로 확인할 때 관계가 더 편안해져요.\n\n자녀와 가까운 사람에게는 지시보다 선택 기준을 함께 세워주세요. 내가 먼저 솔직하게 말할수록 가족도 마음을 나누기 쉬워집니다.`);
  chapterData.MAP_HEALTH = chapter('MAP_HEALTH','건강을 가장 조심해야 할 결정적 시기',`몸의 신호를 예측이나 경고로 받아들이기보다, 생활 리듬을 조정하는 단서로 보세요.\n\n수면·식사·움직임을 한 번에 바꾸기보다 작은 회복 루틴부터 반복해보세요. 증상이나 진단은 반드시 의료진의 판단과 함께 확인해야 합니다.`);
  chapterData.LETTER = chapter('LETTER','마지막 편지',`${name}님, ${targetYear}년은 큰 답을 기다리기보다 작은 결과를 쌓으며 흐름을 바꾸는 해입니다. 이미 잘하고 있는 것을 더 편안하게 이어갈 방법부터 찾아보세요.\n\n${d.strength}을 하나씩 결과로 만들고, 그 기쁨을 지금 곁에 있는 사람과 나누어도 좋아요. 흔들리는 날에는 잘 건너온 경험을 떠올리고 잘하는 일을 다시 붙들면 됩니다.`);
  const activeSinsal = evidence.sinsal.active.length
    ? evidence.sinsal.active.map(item => `${item.name}(${item.meaning})`).join(', ')
    : '이번 원국에서 뚜렷하게 확인되는 신살보다 오행 균형과 생활 리듬을 중심으로 살펴봅니다.';
  const sectionDetails = {
    MANSE:{summary:`${evidence.dayMaster}의 중심 기운과 오행 분포를 한눈에 이해하는 것이 첫 단계예요.`,evidence:`사주에서는 ${formatElementCounts(evidence.counts.visible)}의 분포와 ${explainTenGod(evidence.tenGods.day.branch)} 흐름을 함께 읽습니다.`},
    SELF_STRENGTH:{summary:`${d.strength}을 꾸준히 사용할 수 있는 환경이 ${name}님의 강점을 키워줍니다.`,evidence:`사주에서는 ${elementLabels[evidence.dominantElement]} 기운이 ${d.strength}과 연결되고, ${explainTenGod(evidence.tenGods.day.branch)}이 결과물을 만드는 힘을 보탭니다.`},
    SELF_PATTERN:{summary:`반복되는 패턴을 없애기보다, 시작 전에 멈출 기준을 만들어두면 흐름이 달라져요.`,evidence:`사주에서는 ${elementLabels[evidence.lackingElement]} 균형과 ${explainTenGod(evidence.tenGods.month.stem)}의 흐름을 함께 살펴 반복되는 선택의 이유를 읽습니다.`},
    SELF_ENVIRONMENT:{summary:`잘 맞는 환경을 찾는 일은 운을 기다리는 것보다 생활의 조건을 조정하는 일이에요.`,evidence:`사주에서는 월주의 환경 기운과 ${explainTenGod(evidence.tenGods.month.branch)}의 역할이 일하는 방식과 주변 관계에 영향을 줍니다.`},
    SELF_INNER_OUTER:{summary:`네 기둥을 따로 외우기보다 바깥 역할·환경·중심·계획으로 나누어 보면 이해가 쉬워집니다.`,evidence:`사주에서는 년주 ${pillars.year.ganzhi}, 월주 ${pillars.month.ganzhi}, 일주 ${pillars.day.ganzhi}, 시주 ${pillars.hour.ganzhi}를 네 축으로 읽습니다.`},
    FLOW_LIFE_GRAPH:{summary:`대운은 약 10년 단위로 달라지는 인생의 큰 흐름이에요.`,evidence:`사주에서는 ${periods.direction}으로 시작한 대운과 현재 ${formatPeriod(current)}을 기준으로 생활의 우선순위를 살펴봅니다.`},
    FLOW_3YEAR:{summary:`세운은 매년 달라지는 분위기라서 앞뒤 해와 함께 볼 때 방향이 선명해져요.`,evidence:`사주에서는 ${targetYear - 1}년·${targetYear}년·${targetYear + 1}년의 세운을 나란히 놓고 선택의 변화를 읽습니다.`},
    FLOW_GOLDEN_OPEN:{summary:`기회는 기다리는 동안보다 작은 결과를 세상에 보여줄 때 더 분명해집니다.`,evidence:`사주에서는 현재 대운과 ${seunFocus?.ganzhi || '올해 세운'}의 오행이 ${elementLabels[evidence.dominantElement]} 강점을 얼마나 살리는지 확인합니다.`},
    FLOW_CRISIS:{summary:`막힘은 부족함의 증거가 아니라 지금의 방식과 리듬을 조정하라는 신호일 수 있어요.`,evidence:`사주에서는 ${elementLabels[evidence.lackingElement]}이 약하게 보이는 부분을 생활 습관과 선택 기준으로 보완합니다.`},
    BOND_DESTINY:{summary:`오래 가는 인연은 나의 생활 리듬을 존중하고 함께 기준을 만들 수 있는 사람에게서 시작돼요.`,evidence:`사주에서는 일지 ${pillars.day.branch}와 ${explainTenGod(evidence.tenGods.day.branch)}을 관계의 기본 태도로 읽습니다.`},
    BOND_TIMING:{summary:`인연의 시기는 특정 날짜보다 반복해서 만나는 환경과 대화의 리듬으로 드러납니다.`,evidence:`사주에서는 ${formatPeriod(current)}과 ${seunFocus?.ganzhi || '올해 세운'}의 관계 흐름, 그리고 ${activeSinsal}을 함께 살펴봅니다.`},
    BOND_CHARM:{summary:`매력은 새로 만드는 것보다 이미 가진 태도를 편안하게 보여줄 때 자연스럽게 드러나요.`,evidence:`사주에서는 ${activeSinsal}이 첫인상과 도움의 관계를 읽는 단서가 됩니다.`},
    BOND_MARRIAGE:{summary:`결혼은 시기를 맞히는 일보다 함께 살아갈 역할과 생활 조건을 확인하는 일이 먼저예요.`,evidence:`사주에서는 일지와 대운·세운의 관계 변화를 함께 보며 특정 연도를 단정하지 않습니다.`},
    MAP_CAREER:{summary:`자기 이름으로 결과를 만들고 완성도를 보여줄 때 전문성이 오래 쌓입니다.`,evidence:`사주에서는 ${explainTenGod(evidence.tenGods.month.stem)}과 ${explainTenGod(evidence.tenGods.month.branch)}의 조합을 일하는 방식과 책임감의 근거로 읽습니다.`},
    MAP_WEALTH:{summary:`재물은 큰 모험보다 반복 가능한 수입과 지출 기준을 만들 때 안정적으로 쌓여요.`,evidence:`사주에서는 ${explainTenGod(evidence.tenGods.year.stem)}과 ${explainTenGod(evidence.tenGods.hour.stem)}을 돈을 관리하고 기회를 잡는 태도의 단서로 살펴봅니다.`},
    MAP_FAMILY:{summary:`가족의 복은 한 사람이 모두 감당하는 데서보다 각자의 성장을 존중할 때 깊어져요.`,evidence:`사주에서는 일지 ${pillars.day.branch}와 ${explainTenGod(evidence.tenGods.day.branch)}을 가까운 관계와 가정의 분위기로 읽습니다.`},
    MAP_HEALTH:{summary:`건강은 특정 결과를 단정하기보다 매일의 수면·식사·움직임을 조정하는 방향으로 살펴봅니다.`,evidence:`사주에서는 ${formatElementCounts(evidence.counts.visible)}의 균형과 ${elementLabels[evidence.lackingElement]} 생활 리듬을 예방적 관리의 단서로 봅니다.`},
    LETTER:{summary:`지나온 경험과 잘하는 일을 믿고, 작은 결과를 곁의 사람과 나누며 이어가면 돼요.`,evidence:`사주에서는 ${evidence.dayMaster}의 중심 기운과 ${explainTenGod(evidence.tenGods.day.branch)}의 표현 방식을 바탕으로 앞으로의 힘을 읽습니다.`},
  };
  const vipQuestions = POURI_LIFE_CHAPTERS.find(group => group.code === 'special').sections.map(([code, question]) => ({code, question, answer:vipAnswer(code,{d:{...d,element:evidence.dominantElement},l,periods,name})}));
  const vipEvidence = {
    study:`사주에서는 ${explainTenGod(evidence.tenGods.month.stem)}의 표현 방식과 ${elementLabels[evidence.dominantElement]}의 집중 흐름을 학습 근거로 읽습니다.`,
    relationship_people:`사주에서는 ${activeSinsal}을 도움을 주는 인연과 관계의 거리감을 살피는 단서로 봅니다.`,
    career_turning_point:`사주에서는 현재 ${formatPeriod(current)}과 다음 대운의 교체 시점을 커리어 전환의 기준으로 살펴봅니다.`,
    money_method:`사주에서는 ${explainTenGod(evidence.tenGods.hour.stem)}의 관리 방식과 ${elementLabels[evidence.dominantElement]} 결과물을 수입으로 잇는 흐름을 함께 읽습니다.`,
    decision_timing:`사주에서는 ${targetYear}년 세운과 현재 대운의 속도를 비교해 작은 선택과 큰 전환의 시기를 나눕니다.`,
    moving_environment:`사주에서는 ${elementLabels[evidence.lackingElement]}을 보완할 수 있는 배움과 역할의 환경을 이동 기준으로 살펴봅니다.`,
    people_to_avoid:`사주에서는 ${explainTenGod(evidence.tenGods.day.branch)}의 관계 방식을 살펴 나의 몫을 과하게 요구하는 상황을 구분합니다.`,
    lifetime_warning:`사주에서는 ${evidence.dayMaster}의 강약과 ${formatElementCounts(evidence.counts.visible)}의 균형을 반복해서 조정할 생활 기준으로 읽습니다.`,
  };
  const sectionMap = {...chapterData};
  const vipCodes = new Set(POURI_LIFE_CHAPTERS.find(group => group.code === 'special').sections.map(([code]) => code));
  const chapters = POURI_LIFE_CHAPTERS.map(group => {
    const hero = buildChapterHero(group.code, name, targetYear, current, seunFocus, d, l, evidence);
    const sections = group.sections.map(([code, sectionName]) => {
      const base = vipCodes.has(code)
        ? {code, name:sectionName, content:vipQuestions.find(item => item.code === code)?.answer || '', summary:'질문의 답을 생활 속 선택 기준으로 바꾸어보세요.', evidence:vipEvidence[code]}
        : {...sectionMap[code], ...(sectionDetails[code] || {})};
      const paragraphs = paragraphParts(base.content);
      return {...base, resultTitle:base.resultTitle || buildSectionResultTitle(code, name, targetYear, current, seunFocus, d, l, periods, evidence), lead:base.lead || paragraphs[0] || base.content, subsections:base.subsections || buildSubsections(code, base.content, base.summary, base.evidence, d, l, name)};
    });
    return {code:group.code,label:group.label,name:group.name,description:group.description,hero,sections};
  });
  return {
    title:'인생 리포트',
    summary:`${name}님은 ${evidence.dayMaster} 기운을 중심으로, ${d.strength}이 살아날 때 가장 편안하게 결과를 쌓을 수 있어요.`,
    chapters,
    identity:chapterData.SELF_INNER_OUTER.content,
    strengths:[chapterData.SELF_STRENGTH.content,`현재는 ${formatPeriod(current)}의 흐름을 지나고 있어요.`,'결과를 작게 나누어 기록하면 자신의 속도와 강점을 더 잘 확인할 수 있습니다.'],
    cautions:[chapterData.SELF_PATTERN.content,chapterData.FLOW_CRISIS.content,'도움을 요청할 사람과 기준을 미리 정해두면 마음이 한결 가벼워집니다.'],
    environment:[`잘 맞는 환경은 ${d.environment}입니다.`,`보완이 필요한 환경은 ${l.environment}입니다.`,`오늘의 실천은 ${d.action}.`],
    flow:[chapterData.FLOW_LIFE_GRAPH.content,chapterData.FLOW_3YEAR.content,chapterData.FLOW_GOLDEN_OPEN.content],
    relationships:[chapterData.BOND_DESTINY.content,chapterData.BOND_TIMING.content,chapterData.BOND_CHARM.content],
    careerWealthHealth:[chapterData.MAP_CAREER.content,chapterData.MAP_WEALTH.content,chapterData.MAP_HEALTH.content],
    vipQuestions,
    radar:buildLifeRadar(evidence),
    closing:`이번 리포트에서 가장 중요한 문장은 ${d.action}입니다. 오늘의 선택을 짧게 기록해두고 다음 달에 다시 확인해보세요.`,
    pouriStructure:{reportTypeCode:'LIFE_REPORT_V3',headline:'나만을 위한 맞춤 인생 리포트',chapterCount:6,chapters:POURI_LIFE_CHAPTERS.map(({code,label,name}) => ({code,label,name}))},
  };
}

function buildNewYearFortune(name, targetYear, evidence, periods) {
  const d = elementAdvice[evidence.dominantElement];
  const l = elementAdvice[evidence.lackingElement];
  const focusSeun = periods.seun.find(item => item.focus);
  const current = periods.currentDaeun;
  const monthly = periods.monthLuck.map(month => ({...month, advice:month.mode === '보완' ? `${elementLabels[evidence.lackingElement]}의 균형을 살피는 달입니다. ${l.action}.` : month.mode === '집중' ? `${elementLabels[evidence.dominantElement]}의 장점을 결과로 남기기 좋은 달입니다. ${d.action}.` : `${month.ganzhi}의 흐름을 천천히 정리하는 달입니다. ${d.cautionTrigger}이 느껴지면 잠시 속도를 늦춰보세요.`}));
  const scores = {
    wealth:scoreFor(periods.monthLuck[1]?.element || evidence.dominantElement,evidence.counts.visible,2),
    love:scoreFor(periods.monthLuck[3]?.element || evidence.dominantElement,evidence.counts.visible,1),
    work:scoreFor(focusSeun?.element || evidence.dominantElement,evidence.counts.visible,4),
    health:scoreFor(evidence.lackingElement,evidence.counts.visible,-2),
    relationships:scoreFor(periods.monthLuck[5]?.element || evidence.dominantElement,evidence.counts.visible,0),
  };
  const chapterContent = {
    overall:{oneLine:`${targetYear}년은 ${d.strength}을 살리면서 내 속도와 생활 리듬을 천천히 조율해가는 해입니다.`, keywords:[d.strength, l.caution], opportunity:`${d.action}. 기회는 결과가 보이기 시작할 때 더 커집니다.`, caution:`${l.cautionTrigger}을 혼자 해결하려 하지 마세요. 주변에 상황을 설명하는 것만으로도 흐름이 달라질 수 있습니다.`, turningPoint:`${formatPeriod(current)} 안에서 ${focusSeun?.ganzhi || '올해의 세운'}의 선택이 생활의 방향을 바꿀 수 있습니다. 작은 선택부터 확인해보세요.`},
    wealth:{score:scores.wealth, incomeMonths:monthly.filter(item => item.mode === '집중').map(item => item.month), leakMonths:monthly.filter(item => item.mode === '보완').map(item => item.month), rule:'돈을 크게 움직이기 전에 자동 결제와 반복 지출부터 정리해보세요. 수입과 지출의 기준이 보이면 다음 선택도 편해집니다.'},
    love:{score:scores.love, timing:'관계의 온도가 바뀌는 때에는 마음속 기대를 짧고 따뜻하게 말해보세요. 상대의 반응을 확인하며 역할을 맞춰가는 과정이 중요합니다.', pattern:`${l.cautionTrigger}을 상대의 마음이나 관계의 결론으로 단정하지 마세요. 확인되지 않은 상상과 실제 대화를 나누어 보는 것이 좋습니다.`},
    work:{score:scores.work, strain:`${d.cautionTrigger}을 계속 밀어붙이면 일의 무게가 실제보다 크게 느껴질 수 있습니다. 오늘 할 일과 나중에 검토할 일을 나누어보세요.`, move:`${formatPeriod(current)} 동안 이직이나 새 업무를 생각한다면, 조건을 문서로 비교하고 작은 시험부터 시작해보세요.`},
    health:{score:scores.health, weakPoint:`${l.cautionTrigger}이 생활 리듬이 흐트러질 때 먼저 느껴질 수 있습니다. 이것을 불안한 예언보다 조정이 필요한 신호로 받아들여보세요.`, habit:'수면·식사·움직임을 한 번에 바꾸기보다 작은 회복 루틴을 반복해보세요. 증상은 의료진과 확인하는 것이 가장 안전합니다.'},
    relationships:{score:scores.relationships, family:'가족 안의 역할을 미리 나누고 기대를 말로 확인하면 오해가 줄어듭니다. 혼자 알아서 해내기보다 필요한 도움을 구체적으로 요청해보세요.', people:`${d.environment}에 가까운 사람을 곁에 두면 마음이 안정됩니다. 반복해서 부담을 만드는 행동 패턴은 사람 자체보다 상황과 거리를 두고 살펴보세요.`},
    monthly:{overview:`좋은 달과 조심할 달을 나누어 단정하기보다, ${monthly.filter(item => item.mode === '집중').map(item => item.month).join(', ')}월에는 결과를 남기고 ${monthly.filter(item => item.mode === '보완').map(item => item.month).join(', ')}월에는 생활 리듬을 보완해보세요.`, firstHalf:monthly.slice(0,6), secondHalf:monthly.slice(6)},
    closing:{letter:`${name}님, ${targetYear}년은 큰 답을 기다리기보다 작은 결과를 쌓으며 흐름을 바꾸는 해입니다. 이미 잘하고 있는 것을 더 편안하게 이어갈 방법부터 찾아보세요.`, luckPoint:d.action},
  };
  const detailItems = {
    overall:[['한 줄로 말하면',chapterContent.overall.oneLine],['한 해를 움직이는 두 개의 키워드',`${d.strength} · ${l.caution}`],['놓치면 아까운 기회',chapterContent.overall.opportunity],['조심해서 넘길 고비',chapterContent.overall.caution],['삶의 흐름이 바뀌는 지점',chapterContent.overall.turningPoint]],
    wealth:[['점수로 보는 올해 재물운',`재물운은 ${scores.wealth}점이에요.`],['돈이 들어오는 달, 새는 달',`${chapterContent.wealth.incomeMonths.join('·') || '정리'}월에는 결과를 남기고 ${chapterContent.wealth.leakMonths.join('·') || '점검'}월에는 지출을 살펴보세요.`],['손해를 부르는 선택, 돈을 지키는 기준',chapterContent.wealth.rule]],
    love:[['점수로 보는 올해 애정운',`애정운은 ${scores.love}점이에요.`],['관계의 온도가 바뀌는 때 · 상황별',chapterContent.love.timing],['사랑에서 조심할 감정 패턴 · 상황별',chapterContent.love.pattern]],
    work:[['점수로 보는 올해 직장운',`직장·명예운은 ${scores.work}점이에요.`],['일에서 무리하면 깨지는 지점',chapterContent.work.strain],['이직·새 업무, 움직이기 좋은 때',chapterContent.work.move]],
    health:[['점수로 보는 올해 건강운',`건강운은 ${scores.health}점이에요.`],['약해지기 쉬운 곳, 회복을 돕는 습관',`${chapterContent.health.weakPoint} ${chapterContent.health.habit}`]],
    relationships:[['점수로 보는 올해 인간관계',`인간관계·가족운은 ${scores.relationships}점이에요.`],['가족 안에서 내 자리',chapterContent.relationships.family],['부딪힐 사람, 곁에 둘 사람',chapterContent.relationships.people]],
    monthly:[['열두 달 한눈에 · 좋은 달 셋, 조심할 달 셋',chapterContent.monthly.overview],['상반기 흐름 체크 · 1월 ~ 6월',monthly.slice(0,6).map(item => `${item.month}월 ${item.mode}`).join(' · ')],['하반기 흐름 체크 · 7월 ~ 12월',monthly.slice(6).map(item => `${item.month}월 ${item.mode}`).join(' · ')],],
    closing:[['마지막 편지',chapterContent.closing.letter],['2027년 행운 포인트',chapterContent.closing.luckPoint]],
  };
  const chapters = POURI_NEWYEAR_CHAPTERS.map(item => ({...item, content:chapterContent[item.code], detailItems:(detailItems[item.code] || []).map(([title,body]) => ({title,body}))}));
  return {
    title:`${targetYear} 신년운세`,
    headline:`${targetYear}년을 위한 맞춤 신년운세 리포트`,
    hero:`${targetYear}, 당신이 풀리는 때를 알려드릴게요.\n막힌 일은 언제 풀리고, 나에게 맞는 선택은 무엇인지 명식과 대운·세운·월운의 흐름으로 함께 살펴봅니다.`,
    chapters,
    overall:chapterContent.overall.oneLine,
    wealth:`올해 재물운은 ${scores.wealth}점입니다. ${chapterContent.wealth.rule}`,
    love:`올해 애정운은 ${scores.love}점입니다. ${chapterContent.love.timing}`,
    work:`올해 직장·명예운은 ${scores.work}점입니다. ${chapterContent.work.move}`,
    health:`올해 건강운은 ${scores.health}점입니다. ${chapterContent.health.habit}`,
    relationships:`올해 인간관계·가족운은 ${scores.relationships}점입니다. ${chapterContent.relationships.family}`,
    monthly,
    closing:chapterContent.closing.letter,
    luckPoint:chapterContent.closing.luckPoint,
    scores,
    pouriStructure:{reportTypeCode:'NEWYEAR_2027',headline:`${targetYear}년을 위한 맞춤 신년운세 리포트`,chapterCount:8,items:`${targetYear} 신년운세 · 여덟 장 19항목`,chapters:POURI_NEWYEAR_CHAPTERS.map(({code,title,label,items}) => ({code,title,label,items}))},
  };
}

function generateReports(input) {
  const meta = normalizeBirthInput(input);
  const calendar = buildCalendar(meta);
  const calculatedPillars = readPillars(calendar.eightChar);
  const pillars = input.pillars ? (validatePillars(input.pillars), {...input.pillars, year:{...input.pillars.year,ganzhi:`${input.pillars.year.stem}${input.pillars.year.branch}`},month:{...input.pillars.month,ganzhi:`${input.pillars.month.stem}${input.pillars.month.branch}`},day:{...input.pillars.day,ganzhi:`${input.pillars.day.stem}${input.pillars.day.branch}`},hour:{...input.pillars.hour,ganzhi:`${input.pillars.hour.stem}${input.pillars.hour.branch}`}}) : calculatedPillars;
  const counts = countElements(pillars);
  const rank = ranked(counts.visible);
  const dayStem = pillars.day.stem;
  const dayElement = stemElements[dayStem];
  const evidence = {
    calculation:input.pillars ? 'verified-override+precise-periods' : 'lunar-javascript-1.8.3',
    calendarType:meta.calendarType,
    sect:meta.sect,
    pillars,
    counts,
    dominantElement:rank[0],
    lackingElement:rank.at(-1),
    dominant:elementLabels[rank[0]],
    lacking:elementLabels[rank.at(-1)],
    dayMaster:formatDayMaster(dayStem, dayElement),
    sinsal:buildSinsal(pillars),
    tenGods:{year:{stem:translateTenGod(calendar.eightChar.getYearShiShenGan()),branch:translateTenGod(calendar.eightChar.getYearShiShenZhi())},month:{stem:translateTenGod(calendar.eightChar.getMonthShiShenGan()),branch:translateTenGod(calendar.eightChar.getMonthShiShenZhi())},day:{stem:'일주',branch:translateTenGod(calendar.eightChar.getDayShiShenZhi())},hour:{stem:translateTenGod(calendar.eightChar.getTimeShiShenGan()),branch:translateTenGod(calendar.eightChar.getTimeShiShenZhi())}},
  };
  const periods = buildPeriods(meta, calendar, pillars);
  const name = input.name.trim();
  const lifeReport = buildLifeReport(name, meta.targetYear, pillars, evidence, periods);
  const newYearFortune = buildNewYearFortune(name, meta.targetYear, evidence, periods);
  return {
    generatedAt:new Date().toISOString(),
    input:{...input, name, gender:meta.gender.code, calendarType:meta.calendarType, timeZone:meta.timeZone, sect:meta.sect, targetYear:meta.targetYear, normalizedBirth:{...meta.date, calendarType:meta.calendarType, birthIsLeapMonth:meta.birthIsLeapMonth}},
    evidence,
    periods,
    lifeReport,
    newYearFortune,
    limitations:[
      '명식과 운의 흐름을 바탕으로 한 참고용 해석입니다.',
      '대운 방향은 양년생 남자·음년생 여자 순행, 음년생 남자·양년생 여자 역행 규칙을 적용했습니다.',
      '정밀 계산은 절기 시각과 출생 시각을 반영하는 lunar-javascript 1.8.3을 사용했습니다. 학파의 세부 규칙이나 Pouri의 비공개 해석 모델에 따라 문장과 점수는 달라질 수 있습니다.',
      '결과는 건강·법률·고용·주거·신용·재정 결정을 대신하지 않습니다.',
    ],
  };
}

export { generateReports, normalizeBirthInput, buildPeriods, stemElements, branchElements, elementLabels, POURI_LIFE_CHAPTERS, POURI_NEWYEAR_CHAPTERS };

