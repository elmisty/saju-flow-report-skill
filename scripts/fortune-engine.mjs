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
  const vipQuestions = POURI_LIFE_CHAPTERS.at(-1).sections.map(([code, question]) => ({code, question, answer:vipAnswer(code,{d:{...d,element:evidence.dominantElement},l,periods,name})}));
  const sectionMap = {...chapterData};
  const chapters = POURI_LIFE_CHAPTERS.map(group => ({code:group.code,label:group.label,name:group.name,description:group.description,sections:group.sections.map(([code, name]) => code === 'study' || code === 'relationship_people' || code === 'career_turning_point' || code === 'money_method' || code === 'decision_timing' || code === 'moving_environment' || code === 'people_to_avoid' || code === 'lifetime_warning'
    ? {code,name,content:vipQuestions.find(item => item.code === code)?.answer}
    : sectionMap[code])}));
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
  const chapters = POURI_NEWYEAR_CHAPTERS.map(item => ({...item, content:chapterContent[item.code]}));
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
