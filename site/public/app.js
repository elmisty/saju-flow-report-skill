const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
const normalize = value => escapeHtml(value).replaceAll('\n','<br>');
const reportDownloadName = value => {
  const cleaned = String(value ?? '').normalize('NFKC').replace(/[\u0000-\u001f\u007f\\/:*?"<>|]/g, '').trim().replace(/\s+/g, ' ').slice(0, 25);
  return cleaned || '사용자';
};
let currentPayload = null;
let lifeReaderChapters = [];
let lifeReaderIndex = 0;
let reportSections = [];
let reportSectionIndex = 0;

function formPayload(form) {
  const data = new FormData(form);
  const [year, month, day] = String(data.get('date')).split('-').map(Number);
  const [hour, minute] = String(data.get('time')).split(':').map(Number);
  return { name:data.get('name'), gender:data.get('gender'), calendarType:data.get('calendarType'), year, month, day, hour, minute, timeZone:data.get('timeZone') };
}

const birthTimeInput = document.querySelector('input[name="time"]');
if (birthTimeInput) {
  birthTimeInput.addEventListener('input', () => {
    const digits = birthTimeInput.value.replace(/\D/g, '').slice(0, 4);
    birthTimeInput.value = digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
    birthTimeInput.setCustomValidity('');
  });
  birthTimeInput.addEventListener('blur', () => {
    const value = birthTimeInput.value.trim();
    const valid = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
    birthTimeInput.setCustomValidity(valid ? '' : '출생 시각을 24시간 HH:mm 형식으로 입력해 주세요.');
  });
}
const birthDateInput = document.querySelector('input[name="date"]');
if (birthDateInput) {
  const syncBirthDatePlaceholder = () => birthDateInput.closest('.date-input-wrap')?.classList.toggle('has-value', Boolean(birthDateInput.value));
  const formatBirthDate = () => {
    const digits = birthDateInput.value.replace(/\D/g, '').slice(0, 8);
    const parts = [];
    if (digits.length > 0) parts.push(digits.slice(0, 4));
    if (digits.length > 4) parts.push(digits.slice(4, 6));
    if (digits.length > 6) parts.push(digits.slice(6, 8));
    birthDateInput.value = parts.join('-');
    syncBirthDatePlaceholder();
    birthDateInput.setCustomValidity('');
  };
  birthDateInput.addEventListener('input', formatBirthDate);
  birthDateInput.addEventListener('change', formatBirthDate);
  birthDateInput.addEventListener('blur', () => {
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(birthDateInput.value);
    birthDateInput.setCustomValidity(valid ? '' : '생년월일을 YYYY-MM-DD 형식으로 입력해 주세요.');
  });
  syncBirthDatePlaceholder();
}
function renderPillars(report) {
  const labels = {year:'년주', month:'월주', day:'일주', hour:'시주'};
  $('#pillars').innerHTML = Object.entries(report.evidence.pillars).map(([key, value]) => `<div class="pillar"><span>${labels[key]}</span><strong>${escapeHtml(value.ganzhi)}</strong><small>${escapeHtml(value.stem)} · ${escapeHtml(value.branch)}</small></div>`).join('');
  const counts = report.evidence.counts.visible;
  $('#elements').innerHTML = Object.entries(counts).map(([element,count]) => `<div class="bar-row"><span>${element}</span><div class="bar"><i style="width:${Math.max(8, count / 3 * 100)}%"></i></div><b>${count}</b></div>`).join('');
  $('#element-note').textContent = `우세한 기운 ${report.evidence.dominant} · 보완할 기운 ${report.evidence.lacking}`;
}

function renderRadar(radar) {
  const center = {x:145,y:135,r:92};
  const point = (value,index,scale=1) => { const a=-Math.PI/2+index*Math.PI*2/5; const r=center.r*(Number(value||0)/100)*scale; return `${(center.x+Math.cos(a)*r).toFixed(1)},${(center.y+Math.sin(a)*r).toFixed(1)}`; };
  const polygon = level => radar.items.map((_,i)=>point(level,i)).join(' ');
  const grid=[20,40,60,80,100].map(level=>`<polygon points="${polygon(level)}" fill="none" stroke="#dfd2c5"/>`).join('');
  const axes=radar.items.map((_,i)=>{const [x,y]=point(100,i).split(',');return `<line x1="${center.x}" y1="${center.y}" x2="${x}" y2="${y}" stroke="#e7ddd4"/>`;}).join('');
  const shape=radar.items.map((item,i)=>point(item.value,i)).join(' ');
  const labels=radar.items.map((item,i)=>{const [x,y]=point(118,i).split(',');return `<text x="${x}" y="${y}" text-anchor="middle" fill="#806b61" font-size="12">${escapeHtml(item.label)}</text>`;}).join('');
  $('#radar').innerHTML=`<svg class="radar-svg" viewBox="0 0 290 280" role="img" aria-label="운세 레이더 차트">${grid}${axes}<polygon points="${shape}" fill="#b98254" fill-opacity=".23" stroke="#a86d62" stroke-width="2"/>${radar.items.map((item,i)=>{const [x,y]=point(item.value,i).split(',');return `<circle cx="${x}" cy="${y}" r="4" fill="#a86d62"/>`;}).join('')}${labels}</svg>`;
  $('#radar-summary').textContent = radar.summary;
  $('#radar-top').textContent = `가장 힘이 되는 흐름은 ${radar.top.label}이에요. ${radar.top.why}`;
  $('#radar-low').textContent = `조율하면 좋은 흐름은 ${radar.low.label}이에요. ${radar.low.why}`;
}

function renderTables(report) {
  $('#daeun-badge').textContent = `${report.periods.direction} · 대운 시작 ${report.periods.start.solar}`;
  $('#daeun-table').innerHTML = `<thead><tr><th>나이</th><th>대운</th><th>기간</th><th>기운</th></tr></thead><tbody>${report.periods.daeun.map(item=>`<tr class="${item.ganzhi===report.periods.currentDaeun.ganzhi?'active':''}"><td>${item.startAge}~${item.endAge}세</td><td>${escapeHtml(item.ganzhi)}</td><td>${item.startYear}~${item.endYear}</td><td>${escapeHtml(item.element||'')}</td></tr>`).join('')}</tbody>`;
  $('#seun-table').innerHTML = `<thead><tr><th>연도</th><th>나이</th><th>세운</th><th>대운</th></tr></thead><tbody>${report.periods.seun.map(item=>`<tr class="${item.focus?'active':''}"><td>${item.year}</td><td>${item.age}세</td><td>${escapeHtml(item.ganzhi)}</td><td>${escapeHtml(item.daeun||'')}</td></tr>`).join('')}</tbody>`;
  $('#months').innerHTML = report.periods.monthLuck.map(item=>`<div class="month-card"><span class="number">${item.month}</span><div><strong>${escapeHtml(item.label)} · ${escapeHtml(item.ganzhi)}</strong><small>${escapeHtml(item.sajuMonth)}</small></div><span class="mode ${item.mode}">${escapeHtml(item.mode)}</span></div>`).join('');
}

function sentenceParts(value) {
  return String(value ?? '').trim().match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g)?.map(part=>part.trim()).filter(Boolean) || [];
}

function sectionCard(section,index,chapterLabel) {
  const leadSource=String(section.lead||section.content||'').trim();
  const leadParts=sentenceParts(leadSource);
  const leadPreview=leadParts.slice(0,2).join(' ') || leadSource;
  const remainingLead=leadParts.slice(2).join(' ');
  const subs=(section.subsections||[]).slice(0,3).map(item=>`<div class="mini-subsection"><strong>${escapeHtml(item.title)}</strong><p>${normalize(item.body)}</p></div>`).join('');
  const cardContent=`${remainingLead?`<div class="detail-lead"><strong>이어지는 해석</strong><p>${normalize(remainingLead)}</p></div>`:''}${section.resultTitle?`<div class="result-title">${escapeHtml(section.resultTitle)}</div>`:''}${section.summary?`<div class="summary-note"><strong>요약하자면</strong><p>${normalize(section.summary)}</p></div>`:''}${subs}${section.evidence?`<div class="detail-note"><strong>사주에서는</strong><p>${normalize(section.evidence)}</p></div>`:''}`;
  return `<article class="section-card card-news"><div class="card-news-meta"><span>${escapeHtml(chapterLabel||'LIFE REPORT')}</span><span>${String(index+1).padStart(2,'0')}</span></div><h4>${escapeHtml(section.name)}</h4><p class="section-lead">${normalize(leadPreview)}</p>${cardContent?`<div class="card-details">${cardContent}</div>`:''}</article>`;
}

function renderChapters(report) {
  const chapters=report.lifeReport.chapters.filter(chapter=>chapter.code!=='last_letter');
  $('#chapters').innerHTML=chapters.map((chapter,chapterIndex)=>`<article class="chapter${chapterIndex===0?' is-current':''}" id="chapter-${escapeHtml(chapter.code||chapterIndex)}" aria-label="${escapeHtml(chapter.label)} ${escapeHtml(chapter.name)}"${chapterIndex?' hidden':''}><div class="chapter-kicker"><div class="eyebrow">${escapeHtml(chapter.label)}</div><span class="chapter-count">${chapter.sections.length} cards</span></div><h3>${escapeHtml(chapter.name)}</h3><p>${normalize(chapter.description)}</p>${chapter.hero?`<div class="chapter-hero"><p>${normalize(chapter.hero.intro)}</p><div class="hero-highlights">${chapter.hero.highlights.map(item=>`<div><strong>${escapeHtml(item.title)}</strong><span>${normalize(item.body)}</span></div>`).join('')}</div></div>`:''}<div class="section-cards">${chapter.sections.map((section,index)=>sectionCard(section,index,chapter.label)).join('')}</div></article>`).join('');
  initLifeReader();
}

function updateLifeReaderUi() {
  const total=lifeReaderChapters.length;
  if (!total) return;
  const index=Math.max(0,Math.min(lifeReaderIndex,total-1));
  const chapter=lifeReaderChapters[index];
  const label=chapter.querySelector('.eyebrow')?.textContent?.trim()||`PART ${String(index+1).padStart(2,'0')}`;
  const title=chapter.querySelector('h3')?.textContent?.trim()||'';
  const ordinal=String(index+1).padStart(2,'0');
  const totalLabel=String(total).padStart(2,'0');
  $('#reader-part-label').textContent=label;
  $('#reader-part-title').textContent=title;
  $('#reader-progress-label').textContent=`${ordinal} / ${totalLabel}`;
  $('#reader-progress-name').textContent=title;
  $('#reader-footer-progress').textContent=`${ordinal} / ${totalLabel}`;
  $('#reader-progress-fill').style.width=`${((index+1)/total)*100}%`;
  $('#reader-prev').disabled=index===0;
  $('#reader-next').disabled=index===total-1;
  $('#reader-toc-toggle').textContent='목차';
  lifeReaderChapters.forEach((item,itemIndex)=>{
    const active=itemIndex===index;
    item.hidden=!active;
    item.classList.toggle('is-current',active);
    item.setAttribute('aria-hidden',String(!active));
  });
  document.querySelectorAll('.reader-toc-item').forEach((item,itemIndex)=>{
    const active=itemIndex===index;
    item.classList.toggle('is-active',active);
    if(active) item.setAttribute('aria-current','step'); else item.removeAttribute('aria-current');
  });
}

function showLifeChapter(index,scroll=true) {
  if (!lifeReaderChapters.length) return;
  lifeReaderIndex=Math.max(0,Math.min(Number(index)||0,lifeReaderChapters.length-1));
  updateLifeReaderUi();
  if (scroll) $('#life-reader').scrollIntoView({behavior:'smooth',block:'start'});
}

function initLifeReader() {
  const reader=$('#life-reader');
  if (!reader) return;
  lifeReaderChapters=[...document.querySelectorAll('#chapters .chapter')];
  const toc=$('#reader-toc');
  toc.innerHTML=lifeReaderChapters.map((chapter,index)=>{
    const label=chapter.querySelector('.eyebrow')?.textContent?.trim()||`PART ${String(index+1).padStart(2,'0')}`;
    const title=chapter.querySelector('h3')?.textContent?.trim()||'';
    return `<button class="reader-toc-item" type="button" role="menuitem" data-reader-index="${index}"><span>${String(index+1).padStart(2,'0')}</span><strong>${escapeHtml(label)}</strong><small>${escapeHtml(title)}</small></button>`;
  }).join('');
  toc.querySelectorAll('.reader-toc-item').forEach(button=>button.addEventListener('click',()=>{
    showLifeChapter(button.dataset.readerIndex);
    toc.hidden=true;
    $('#reader-toc-toggle').setAttribute('aria-expanded','false');
  }));
  if (!reader.dataset.ready) {
    $('#reader-toc-toggle').addEventListener('click',()=>{
      const willOpen=toc.hidden;
      toc.hidden=!willOpen;
      $('#reader-toc-toggle').setAttribute('aria-expanded',String(willOpen));
    });
    $('#reader-prev').addEventListener('click',()=>showLifeChapter(lifeReaderIndex-1));
    $('#reader-next').addEventListener('click',()=>showLifeChapter(lifeReaderIndex+1));
    const sectionToggle=$('#reader-section-toggle');
    const sectionMenu=$('#reader-section-menu');
    sectionToggle?.addEventListener('click',()=>{
      const willOpen=sectionMenu.hidden;
      sectionMenu.hidden=!willOpen;
      sectionToggle.setAttribute('aria-expanded',String(willOpen));
    });
    sectionMenu?.querySelectorAll('.reader-section-menu-item').forEach(item=>item.addEventListener('click',()=>{
      showReportSection(Number(item.dataset.sectionIndex));
      sectionMenu.hidden=true;
      sectionToggle?.setAttribute('aria-expanded','false');
    }));
    document.addEventListener('keydown',event=>{
      if ($('#report')?.hidden || (event.target instanceof Element && event.target.matches('input,select,textarea,button,a,[contenteditable="true"]'))) return;
      if (event.key==='ArrowLeft') { event.preventDefault(); showLifeChapter(lifeReaderIndex-1); }
      if (event.key==='ArrowRight') { event.preventDefault(); showLifeChapter(lifeReaderIndex+1); }
    });
    reader.dataset.ready='true';
  }
  lifeReaderIndex=0;
  toc.hidden=true;
  $('#reader-toc-toggle').setAttribute('aria-expanded','false');
  if ($('#reader-section-menu')) $('#reader-section-menu').hidden=true;
  if ($('#reader-section-toggle')) $('#reader-section-toggle').setAttribute('aria-expanded','false');
  updateLifeReaderUi();
}

function renderNewYear(report) {
  const fortune=report.newYearFortune;
  const scoreItems=[['재물운',fortune.scores.wealth],['애정운',fortune.scores.love],['직장·명예운',fortune.scores.work],['건강운',fortune.scores.health],['인간관계·가족운',fortune.scores.relationships]];
  const scores=scoreItems.map(([label,score])=>`<div class="score"><span>${label}</span><strong>${score}점</strong><div class="score-track"><i style="width:${score}%"></i></div></div>`).join('');
  const chapters=fortune.chapters.filter(chapter=>!['monthly','closing'].includes(chapter.code));
  const cards=chapters.map(chapter=>{const content=chapter.content||{};const summary=content.oneLine||content.rule||content.timing||content.move||content.habit||content.family||'';const parts=sentenceParts(summary);const preview=parts.slice(0,2).join(' ')||summary;const remaining=parts.slice(2).join(' ');const cardContent=`${remaining?`<div class="detail-lead"><strong>이어지는 해석</strong><p>${normalize(remaining)}</p></div>`:''}${(chapter.detailItems||[]).slice(0,3).map(item=>`<div class="fortune-detail"><strong>${escapeHtml(item.title)}</strong><p>${normalize(item.body)}</p></div>`).join('')}`;return `<article class="fortune-card"><div class="eyebrow">${escapeHtml(chapter.label)}</div><h3>${escapeHtml(chapter.title)}</h3><p>${normalize(preview)}</p>${cardContent?`<div class="card-details">${cardContent}</div>`:''}</article>`;}).join('');
  $('#newyear').innerHTML=`<div class="newyear-hero"><div class="eyebrow">THE FIRST SCENE OF 2027</div><h3>총운</h3><p>${normalize(fortune.overall)}</p><p class="muted">${normalize(fortune.chapters[0]?.content?.opportunity||'')}</p></div><div class="scores">${scores}</div><div class="fortune-grid">${cards}</div>`;
}

function updateReportSectionUi() {
  const total=reportSections.length;
  if (!total) return;
  const links=[...document.querySelectorAll('.report-nav-link')];
  const index=Math.max(0,Math.min(reportSectionIndex,total-1));
  reportSections.forEach((section,sectionIndex)=>{
    const active=sectionIndex===index;
    section.hidden=!active;
    section.classList.toggle('is-section-active',active);
    section.setAttribute('aria-hidden',String(!active));
  });
  links.forEach((link,linkIndex)=>{
    const active=linkIndex===index;
    link.classList.toggle('is-active',active);
    if(active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
  });
  document.querySelectorAll('.reader-section-menu-item').forEach((item,itemIndex)=>{
    const active=itemIndex===index;
    item.classList.toggle('is-active',active);
    if(active) item.setAttribute('aria-current','location'); else item.removeAttribute('aria-current');
  });
  const names=['명식과 흐름','인생 리포트','2027 신년운세'];
  const ordinal=String(index+1).padStart(2,'0');
  const totalLabel=String(total).padStart(2,'0');
  $('#report-section-name').textContent=names[index]||'';
  $('#report-section-progress-label').textContent=`${ordinal} / ${totalLabel}`;
  $('#report-section-progress-fill').style.width=`${((index+1)/total)*100}%`;
  $('#report-section-prev').disabled=index===0;
  $('#report-section-next').disabled=index===total-1;
  document.body.classList.toggle('reader-section-life',index===1);
  updatePdfPlacement(index);
}

function updatePdfPlacement(index) {
  const button=$('#download-pdf');
  const readerActions=$('#reader-toolbar-actions');
  const globalActions=document.querySelector('.report-section-actions');
  const target=index===1?readerActions:globalActions;
  if(button && target && button.parentElement!==target) target.prepend(button);
}

function showReportSection(index,scroll=true) {
  if (!reportSections.length) return;
  reportSectionIndex=Math.max(0,Math.min(Number(index)||0,reportSections.length-1));
  if (reportSectionIndex===1 && lifeReaderChapters.length) showLifeChapter(0,false);
  updateReportSectionUi();
  if (scroll) reportSections[reportSectionIndex].scrollIntoView({behavior:'smooth',block:'start'});
}

function initReportSections() {
  const nav=document.querySelector('.report-nav');
  reportSections=['#dashboard-section','#life-chapters','#newyear-section'].map(selector=>document.querySelector(selector)).filter(Boolean);
  if (reportSections.length!==3) return;
  $('#report').classList.add('report-section-reader-active');
  if (!$('#report').dataset.sectionReady) {
    nav?.querySelectorAll('.report-nav-link').forEach((link,index)=>link.addEventListener('click',event=>{
      event.preventDefault();
      showReportSection(index);
    }));
    $('#report-section-prev').addEventListener('click',()=>showReportSection(reportSectionIndex-1));
    $('#report-section-next').addEventListener('click',()=>showReportSection(reportSectionIndex+1));
    $('#report').dataset.sectionReady='true';
  }
  reportSectionIndex=0;
  showReportSection(0,false);
}

function renderReport(report) {
  renderPillars(report); renderRadar(report.lifeReport.radar); renderTables(report); renderChapters(report); renderNewYear(report); initReportSections();
  $('#intro').hidden=true; $('#report').hidden=false; window.scrollTo({top:0,behavior:'smooth'});
}

$('#report-form').addEventListener('submit', async event => {
  event.preventDefault();
  const error=$('#form-error'); error.hidden=true; $('#loading').hidden=false; $('#report').hidden=true;
  currentPayload=formPayload(event.currentTarget);
  try { const response=await fetch('/api/report',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(currentPayload)}); const body=await response.json(); if(!response.ok) throw new Error(body.error); renderReport(body.report); }
  catch (err) { error.textContent=err.message; error.hidden=false; }
  finally { $('#loading').hidden=true; }
});

$('#download-pdf').addEventListener('click', async () => {
  if (!currentPayload) return;
  const button=$('#download-pdf'); const label=button.querySelector('.button-label'); button.disabled=true; if(label) label.textContent='생성 중…'; else button.textContent='PDF 만드는 중…';
  try { const response=await fetch('/api/pdf',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(currentPayload)}); if(!response.ok){const body=await response.json();throw new Error(body.error);} const blob=await response.blob(); const url=URL.createObjectURL(blob); const anchor=document.createElement('a');anchor.href=url;anchor.download=`${reportDownloadName(currentPayload.name)}님의_사주리포트.pdf`;anchor.click();URL.revokeObjectURL(url); }
  catch(err){ alert(err.message); }
  finally { button.disabled=false; if(label) label.textContent='PDF'; else button.textContent='PDF 다운로드'; }
});





