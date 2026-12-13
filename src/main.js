import './style.css';

const KEY = 'my-money-room-v1';
const ASSET_BASE = import.meta.env.BASE_URL;
const CATEGORIES = ['식비', '카페', '쇼핑', '교통', '주거', '생활', '건강', '문화', '교육', '여행', '기타'];
const PAGE = {
  dashboard: ['한눈에 보기', '내 돈의 흐름을 한곳에서 살펴봐요.'],
  ledger: ['가계부', '매일의 수입과 지출을 차곡차곡 기록해요.'],
  cards: ['내 카드', '연회비, 확정 카드값, 일시불과 할부를 함께 관리해요.'],
  accounts: ['현금 · 통장', '어디에 얼마가 있는지 한눈에 확인해요.'],
  fixed: ['고정지출', '매달 나가는 돈을 미리 정리해요.'],
  subscriptions: ['정기구독', '구독 서비스와 결제일을 놓치지 않아요.'],
  upcoming: ['나갈 돈', '앞으로 결제할 금액을 챙겨봐요.'],
  planner: ['월별 계획', '달마다 나갈 돈을 달력으로 미리 확인해요.'],
  roadmap: ['미래 자금 로드맵', '이루고 싶은 목표까지의 계획을 세워요.'],
  capture: ['캡처 가져오기', '결제 내역 사진에서 거래를 읽어와요.'],
  settings: ['설정 · 백업', '내 데이터를 직접 보관하고 관리해요.'],
};
const NAV = [
  ['dashboard','◫'], ['ledger','▤'], ['cards','▣'], ['accounts','◉'],
  ['fixed','⌁'], ['subscriptions','♧'], ['upcoming','↗'], ['planner','▦'], ['roadmap','◇'], ['capture','▧'], ['settings','⚙']
];
const SCHEMAS = {
  ledger: {
    title: '거래', fields: [
      ['type','구분','select',['지출','수입']], ['date','날짜','date'],
      ['title','내용','text','예: 점심 식사'], ['amount','금액','number'],
      ['category','항목','select',CATEGORIES], ['payment','결제 수단','text','예: 신한카드 또는 현금'],
      ['memo','메모','text','선택 사항']
    ]
  },
  cards: {
    title: '카드', fields: [
      ['issuer','카드사','select',['현대','삼성','신한','KB국민','롯데','하나','우리','NH농협','BC','기타']],
      ['name','카드 이름','text','예: 현대카드 ZERO'], ['last4','카드 끝 4자리','text','선택 사항'],
      ['annualFee','연회비','number'], ['annualFeeDate','다음 연회비 결제일','date'],
      ['billingDay','매월 카드 결제일','day'], ['performanceTarget','월 실적 목표','number'],
      ['performanceCurrent','이번 달 실적','number'],
      ['existingDueAmount','이미 나갈 카드값','number'], ['existingDueDate','해당 카드값 결제일','date'],
      ['memo','혜택 · 메모','text','선택 사항']
    ]
  },
  accounts: {
    title: '현금 · 통장', fields: [
      ['kind','종류','select',['통장','현금','저축','기타']], ['name','이름','text','예: 생활비 통장'],
      ['bank','은행 · 보관처','text','예: 신한은행'], ['balance','현재 잔액','number'],
      ['memo','메모','text','선택 사항']
    ]
  },
  fixed: {
    title: '고정지출', fields: [
      ['name','지출 이름','text','예: 월세'], ['amount','매월 금액','number'],
      ['dueDay','매월 결제일','day'], ['category','항목','select',CATEGORIES],
      ['payment','결제 수단','text','예: 생활비 통장'], ['memo','메모','text','선택 사항']
    ]
  },
  subscriptions: {
    title: '정기구독', fields: [
      ['name','서비스 이름','text','예: 넷플릭스'], ['amount','결제 금액','number'],
      ['cycle','결제 주기','select',['매월','매년']], ['dueDay','결제일 (일)','day'],
      ['nextDate','다음 결제일','date'], ['payment','결제 수단','text','선택 사항'],
      ['memo','메모','text','선택 사항']
    ]
  },
  upcoming: {
    title: '예정 지출', fields: [
      ['name','나갈 돈','text','예: 여행 숙소 잔금'], ['amount','금액','number'],
      ['dueDate','예정일','date'], ['category','항목','select',CATEGORIES],
      ['payment','결제 수단','text','선택 사항'], ['memo','메모','text','선택 사항']
    ]
  },
  plans: {
    title: '지출 계획', fields: [
      ['name','계획 이름','text','예: 3월 여행 경비'], ['amount','예상 금액','number'],
      ['dueDate','예정일','date'], ['category','항목','select',CATEGORIES],
      ['memo','메모','text','선택 사항']
    ]
  },
  goals: {
    title: '자금 목표', fields: [
      ['name','목표 이름','text','예: 비상금 1,000만원'],
      ['category','목표 종류','select',['비상금','저축','여행','주거','교육','차량','기타']],
      ['targetAmount','목표 금액','number'], ['savedAmount','현재 모은 금액','number'],
      ['targetDate','목표 날짜','date'], ['memo','메모','text','선택 사항']
    ]
  },
  charges: {
    title: '카드 사용', fields: [
      ['cardId','사용 카드','card'], ['name','사용 내용','text','예: 노트북 구입'],
      ['totalAmount','총 결제금액','number'], ['purchaseDate','사용일','date'],
      ['paymentType','결제 방식','select',['일시불','할부']],
      ['installments','할부 개월 수','number'], ['firstDueDate','첫 결제일','date'],
      ['paidInstallments','이미 납부한 회차','number'], ['category','항목','select',CATEGORIES],
      ['memo','메모','text','선택 사항']
    ]
  }
};

const blank = () => ({ ledger: [], cards: [], accounts: [], fixed: [], subscriptions: [], upcoming: [], plans: [], goals: [], charges: [] });
function loadData() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY));
    if (!parsed || typeof parsed !== 'object') return blank();
    const data = blank();
    for (const key of Object.keys(data)) data[key] = Array.isArray(parsed[key]) ? parsed[key] : [];
    return data;
  } catch { return blank(); }
}
let data = loadData();
let page = location.hash.slice(1) in PAGE ? location.hash.slice(1) : 'dashboard';
let month = today().slice(0,7);
let ledgerFilter = '전체';
let selectedPlanDay = '';
let captureFile = null;
let recognizedText = '';
let deferredInstallPrompt = null;

function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function money(n) { return `${Math.round(Number(n)||0).toLocaleString('ko-KR')}원`; }
function shortMoney(n) { return new Intl.NumberFormat('ko-KR', {notation:'compact',maximumFractionDigits:1}).format(Number(n)||0) + '원'; }
function esc(v) { return String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function sum(items, key='amount') { return items.reduce((acc,item)=>acc+(Number(item[key])||0),0); }
function save() { localStorage.setItem(KEY, JSON.stringify(data)); render(); }
function dateLabel(s) { if (!s) return '날짜 미정'; const d = new Date(`${s}T12:00:00`); return Number.isNaN(+d) ? s : new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'short'}).format(d); }
function initial(s) { return String(s||'?').trim().slice(0,1); }
function icon(name) {
  const paths = {
    plus:'<path d="M12 5v14M5 12h14"/>',
    arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    edit:'<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L9 17l-4 1 1-4Z"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    close:'<path d="M18 6 6 18M6 6l12 12"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    wallet:'<rect x="2" y="5" width="20" height="16" rx="3"/><path d="M2 9h20m-5 6h2"/>',
    shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    spark:'<path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Zm7 14 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
function button(text, action, kind='primary', extra='') { return `<button type="button" class="btn btn-${kind}" data-action="${action}" ${extra}>${text}</button>`; }
function addButton(type, label='추가하기') { return button(`${icon('plus')} ${label}`,`add:${type}`); }
function empty(type, title, subtitle) { return `<div class="empty"><div class="empty-art">${icon(type==='capture'?'upload':'spark')}</div><h3>${title}</h3><p>${subtitle}</p>${type in SCHEMAS && !(type==='charges' && !data.cards.length) ? addButton(type,'첫 항목 추가하기') : ''}</div>`; }
function sectionTitle(title, subtitle='', action='') { return `<div class="section-head"><div><h2>${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div>${action}</div>`; }
function actionIcons(type,item) { return `<div class="row-actions"><button class="icon-btn" title="수정" aria-label="수정" data-action="edit:${type}:${item.id}">${icon('edit')}</button><button class="icon-btn" title="삭제" aria-label="삭제" data-action="delete:${type}:${item.id}">${icon('trash')}</button></div>`; }
function totalMonthlyRecurring() { return sum(data.fixed) + data.subscriptions.reduce((n,x)=>n+(Number(x.amount)||0)/(x.cycle==='매년'?12:1),0); }
function monthEntries() { return data.ledger.filter(x=>x.date?.startsWith(month)); }
function upcomingOpen() { return data.upcoming.filter(x=>!x.paid); }
function daysUntil(date) { if (!date) return null; const a = new Date(`${today()}T12:00:00`), b = new Date(`${date}T12:00:00`); return Math.ceil((b-a)/86400000); }
function urgency(date) { const n=daysUntil(date); return n===null?'날짜 미정':n<0?`${Math.abs(n)}일 지남`:n===0?'오늘':`D-${n}`; }
function monthDateForDay(selectedMonth, day) {
  if (!Number(day)) return '';
  const [year, number] = selectedMonth.split('-').map(Number);
  const lastDay = new Date(year, number, 0).getDate();
  return `${selectedMonth}-${String(Math.min(Math.max(Number(day),1),lastDay)).padStart(2,'0')}`;
}
function installmentAmount(total, count, index) {
  const amount=Math.max(0,Math.round(Number(total)||0)), months=Math.max(1,Number(count)||1);
  return Math.floor(amount/months)+(index<amount%months?1:0);
}
function chargeMonths(x) { return x.paymentType==='할부'?Math.max(2,Math.min(60,Number(x.installments)||2)):1; }
function remainingCharge(x) {
  const count=chargeMonths(x), paid=Math.min(count,Math.max(0,Number(x.paidInstallments)||0));
  return Array.from({length:count-paid},(_,i)=>installmentAmount(x.totalAmount,count,i+paid)).reduce((a,b)=>a+b,0);
}
function plannedForMonth(selectedMonth) {
  const result = [];
  for (const x of data.plans) if (x.dueDate?.startsWith(selectedMonth)) result.push({ ...x, source:'직접 계획', sourceType:'plans', date:x.dueDate });
  for (const x of data.upcoming) if (x.dueDate?.startsWith(selectedMonth)) result.push({ ...x, source:'예정 지출', sourceType:'upcoming', date:x.dueDate });
  for (const x of data.fixed) result.push({ ...x, source:'고정지출', sourceType:'fixed', date:monthDateForDay(selectedMonth,x.dueDay) });
  for (const x of data.subscriptions) {
    const anchor=x.nextDate||'';
    if (x.cycle==='매년') {
      if (anchor && selectedMonth>=anchor.slice(0,7) && selectedMonth.slice(5)===anchor.slice(5,7)) result.push({ ...x, source:'정기구독', sourceType:'subscriptions', date:monthDateForDay(selectedMonth,Number(anchor.slice(8,10))) });
    } else if (!anchor || selectedMonth>=anchor.slice(0,7)) {
      const day=x.dueDay||Number(anchor.slice(8,10));
      result.push({ ...x, source:'정기구독', sourceType:'subscriptions', date:monthDateForDay(selectedMonth,day) });
    }
  }
  for (const x of data.cards) {
    const anchor=x.annualFeeDate||'';
    if (anchor && selectedMonth>=anchor.slice(0,7) && selectedMonth.slice(5)===anchor.slice(5,7) && Number(x.annualFee)>0) {
      result.push({ id:x.id, name:`${x.name} 연회비`, amount:x.annualFee, source:'카드 연회비', sourceType:'cards', date:monthDateForDay(selectedMonth,Number(anchor.slice(8,10))) });
    }
    if (x.existingDueDate?.startsWith(selectedMonth) && Number(x.existingDueAmount)>0) {
      result.push({ id:x.id, name:`${x.name} 확정 카드값`, amount:x.existingDueAmount, source:'확정 카드값', sourceType:'cardDue', date:x.existingDueDate });
    }
  }
  for (const x of data.charges) {
    const first=x.firstDueDate||'', firstMonth=first.slice(0,7);
    if (!firstMonth) continue;
    const [startYear,startNumber]=firstMonth.split('-').map(Number),[year,number]=selectedMonth.split('-').map(Number);
    const index=(year-startYear)*12+number-startNumber, count=chargeMonths(x), paid=Number(x.paidInstallments)||0;
    if (index<0||index>=count||index<paid) continue;
    const card=data.cards.find(card=>card.id===x.cardId);
    if (card?.existingDueDate?.startsWith(selectedMonth) && Number(card.existingDueAmount)>0) continue;
    result.push({ id:x.id, name:x.name, amount:installmentAmount(x.totalAmount,count,index), source:x.paymentType==='할부'?`카드 할부 ${index+1}/${count}`:'카드 일시불', sourceType:'charges', date:monthDateForDay(selectedMonth,Number(first.slice(8,10))) });
  }
  return result.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
}

function shell(content) {
  const totalAccounts = sum(data.accounts,'balance');
  return `<div class="app-shell">
    <aside class="sidebar"><a class="brand" href="#dashboard"><span class="brand-mark">m<span>.</span></span><span><strong>moneyroom</strong><small>나의 작은 금융 공간</small></span></a>
      <div class="nav-label">MY SPACE</div><nav aria-label="메인 메뉴">${NAV.map(([id,symbol])=>`<a href="#${id}" class="nav-item ${page===id?'active':''}"><span class="nav-symbol">${symbol}</span><span>${PAGE[id][0]}</span>${id==='upcoming'&&upcomingOpen().length?`<em>${upcomingOpen().length}</em>`:''}</a>`).join('')}</nav>
      <div class="sidebar-bottom"><div class="side-balance"><span>내 자산 합계</span><strong>${money(totalAccounts)}</strong><small>등록한 현금과 통장 기준</small></div><button class="side-install" data-action="install-app">${icon('plus')} 앱처럼 설치하기</button><p>내 돈을, 내 방식대로.</p></div>
    </aside>
    <div class="main-wrap"><header class="topbar"><button id="menu-toggle" class="mobile-menu" aria-label="메뉴 열기">☰</button><span class="breadcrumb">MY MONEY <span>/</span> ${PAGE[page][0]}</span><div class="top-actions"><span class="today-pill">${icon('calendar')} ${dateLabel(today())}</span><span class="avatar">M</span></div></header>
      <main class="content"><div class="page-heading"><div><span class="eyebrow">PERSONAL FINANCE</span><h1>${PAGE[page][0]}<span class="heading-dot">.</span></h1><p>${PAGE[page][1]}</p></div>${page in SCHEMAS ? addButton(page,`${SCHEMAS[page].title} 추가`) : ''}</div>${content}</main>
    </div><nav class="bottom-nav" aria-label="빠른 메뉴">${[['dashboard','◫','홈'],['ledger','▤','가계부'],['planner','▦','월별 계획'],['cards','▣','카드']].map(([id,symbol,label])=>`<a href="#${id}" class="${page===id?'active':''}"><span>${symbol}</span><small>${label}</small></a>`).join('')}<button data-action="open-menu" class="${['dashboard','ledger','planner','cards'].includes(page)?'':'active'}"><span>☷</span><small>더보기</small></button></nav><div class="mobile-overlay" id="mobile-overlay"></div>
    <dialog id="edit-dialog" class="edit-dialog"></dialog><dialog id="confirm-dialog" class="confirm-dialog"></dialog><div id="toast" role="status" aria-live="polite"></div>
  </div>`;
}

function dashboard() {
  const entries=monthEntries(), expense=sum(entries.filter(x=>x.type!=='수입')), income=sum(entries.filter(x=>x.type==='수입'));
  const cash=sum(data.accounts,'balance'), recurring=totalMonthlyRecurring(), upcoming=sum(upcomingOpen())+sum(data.cards,'existingDueAmount');
  const categories={}; entries.filter(x=>x.type!=='수입').forEach(x=>categories[x.category||'기타']=(categories[x.category||'기타']||0)+(Number(x.amount)||0));
  const sorted=Object.entries(categories).sort((a,b)=>b[1]-a[1]);
  const palette=['#7449c5','#a88ce5','#d2bcfa','#e8dcff','#c8b9db','#9182a9'];
  let angle=0; const segments=sorted.map(([_,value],i)=>{ const start=angle; angle+=expense?value/expense*360:0; return `${palette[i%palette.length]} ${start}deg ${angle}deg`; });
  const next=[...upcomingOpen(),...data.cards.filter(x=>Number(x.existingDueAmount)>0).map(x=>({name:`${x.name} 카드값`,amount:x.existingDueAmount,dueDate:x.existingDueDate}))].sort((a,b)=>(a.dueDate||'9999').localeCompare(b.dueDate||'9999')).slice(0,4);
  const recent=data.ledger.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,5);
  return `<div class="dashboard-grid">
    <section class="hero-card"><div class="hero-orb orb-one"></div><div class="hero-orb orb-two"></div><div class="hero-content"><div class="hero-label">CURRENT BALANCE <span>✦</span></div><p>지금 내가 가진 돈</p><strong>${money(cash)}</strong><div class="hero-footer"><span>${data.accounts.length}개의 현금 · 통장</span><a href="#accounts">자세히 보기 ${icon('arrow')}</a></div></div></section>
    <section class="metric-card"><span class="metric-icon lavender">↘</span><p>이번 달 지출</p><strong>${money(expense)}</strong><small>${month.replace('-','년 ')}월 기록 기준</small></section>
    <section class="metric-card"><span class="metric-icon mint">↗</span><p>이번 달 수입</p><strong>${money(income)}</strong><small>${month.replace('-','년 ')}월 기록 기준</small></section>
    <section class="metric-card"><span class="metric-icon peach">⌁</span><p>매월 고정 지출</p><strong>${money(recurring)}</strong><small>고정지출 + 구독 월 환산</small></section>
    <section class="metric-card"><span class="metric-icon yellow">◷</span><p>앞으로 나갈 돈</p><strong>${money(upcoming)}</strong><small>예정 지출 + 확정 카드값</small></section>
  </div>
  <div class="two-columns dashboard-lower"><section class="panel spending-panel">${sectionTitle('어디에 썼을까?',`${month.slice(5)}월 항목별 지출`,`<a class="text-link" href="#ledger">가계부 보기 ${icon('arrow')}</a>`)}
    ${expense?`<div class="spending-content"><div class="donut" style="background:conic-gradient(${segments.join(',')})"><div><small>총 지출</small><strong>${shortMoney(expense)}</strong></div></div><div class="legend">${sorted.slice(0,6).map(([name,value],i)=>`<div><span class="legend-dot" style="background:${palette[i]}"></span><span>${esc(name)}</span><strong>${money(value)}</strong></div>`).join('')}</div></div>`:empty('ledger','아직 지출 기록이 없어요','가계부에 첫 거래를 추가하면 항목별로 보여드릴게요.')}</section>
    <section class="panel upcoming-panel">${sectionTitle('다가오는 지출','잊지 말고 챙겨요',`<a class="text-link" href="#planner">월별 계획 ${icon('arrow')}</a>`)}${next.length?`<div class="compact-list">${next.map(x=>`<div class="compact-item"><span class="item-icon peach">${initial(x.name)}</span><div><strong>${esc(x.name)}</strong><small>${dateLabel(x.dueDate)}</small></div><div class="compact-right"><strong>${money(x.amount)}</strong><small>${urgency(x.dueDate)}</small></div></div>`).join('')}</div>`:empty('upcoming','예정된 지출이 없어요','앞으로 나갈 돈을 미리 등록해 두세요.')}</section></div>
  <section class="panel recent-panel">${sectionTitle('최근 거래','나의 최신 기록',`<a class="text-link" href="#ledger">전체 내역 ${icon('arrow')}</a>`)}${recent.length?`<div class="table-wrap"><table><thead><tr><th>내용</th><th>항목</th><th>날짜</th><th class="align-right">금액</th></tr></thead><tbody>${recent.map(x=>`<tr><td><span class="table-name"><span class="item-icon lavender">${initial(x.title)}</span>${esc(x.title)}</span></td><td><span class="tag">${esc(x.category)}</span></td><td>${dateLabel(x.date)}</td><td class="align-right amount ${x.type==='수입'?'positive':''}">${x.type==='수입'?'+':'−'}${money(x.amount)}</td></tr>`).join('')}</tbody></table></div>`:empty('ledger','아직 거래가 없어요','수입이나 지출을 기록해 보세요.')}</section>`;
}

function ledger() {
  const entries=data.ledger.filter(x=>x.date?.startsWith(month) && (ledgerFilter==='전체'||x.type===ledgerFilter)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const monthly=monthEntries();
  return `<div class="filter-bar"><div class="month-picker"><button data-action="month:-1" aria-label="이전 달">‹</button><strong>${month.slice(0,4)}년 ${Number(month.slice(5))}월</strong><button data-action="month:1" aria-label="다음 달">›</button></div><div class="segmented">${['전체','지출','수입'].map(x=>`<button data-action="filter:${x}" class="${ledgerFilter===x?'selected':''}">${x}</button>`).join('')}</div></div>
    <div class="summary-strip"><div><span>수입</span><strong class="positive">+ ${money(sum(monthly.filter(x=>x.type==='수입')))}</strong></div><div><span>지출</span><strong>− ${money(sum(monthly.filter(x=>x.type!=='수입')))}</strong></div><div><span>남은 금액</span><strong>${money(sum(monthly.filter(x=>x.type==='수입'))-sum(monthly.filter(x=>x.type!=='수입')))}</strong></div></div>
    <section class="panel">${sectionTitle('거래 내역',`${entries.length}건의 기록`)}${entries.length?`<div class="table-wrap"><table><thead><tr><th>내용</th><th>항목 · 결제 수단</th><th>날짜</th><th class="align-right">금액</th><th></th></tr></thead><tbody>${entries.map(x=>`<tr><td><span class="table-name"><span class="item-icon ${x.type==='수입'?'mint':'lavender'}">${initial(x.title)}</span><span>${esc(x.title)}${x.memo?`<small>${esc(x.memo)}</small>`:''}</span></span></td><td><span class="tag">${esc(x.category)}</span> <span class="muted-text">${esc(x.payment)}</span></td><td>${dateLabel(x.date)}</td><td class="align-right amount ${x.type==='수입'?'positive':''}">${x.type==='수입'?'+':'−'}${money(x.amount)}</td><td>${actionIcons('ledger',x)}</td></tr>`).join('')}</tbody></table></div>`:empty('ledger','이 달의 거래가 없어요','기록을 추가하거나 다른 달을 확인해 보세요.')}</section>`;
}

function cards() {
  const totalFee=sum(data.cards,'annualFee'), existingDue=sum(data.cards,'existingDueAmount');
  const cardName=id=>{const card=data.cards.find(x=>x.id===id);return card?`${card.issuer} · ${card.name}`:'삭제된 카드';};
  return `<div class="intro-strip card-summary"><div><span>등록된 카드</span><strong>${data.cards.length}<small>장</small></strong></div><div><span>연회비 합계</span><strong>${money(totalFee)}</strong></div><div><span>이미 나갈 카드값</span><strong>${money(existingDue)}</strong></div><div><span>할부 · 일시불 잔액</span><strong>${money(data.charges.reduce((n,x)=>n+remainingCharge(x),0))}</strong></div></div>
  ${data.cards.length?`<div class="card-grid">${data.cards.map((x,i)=>{const target=Number(x.performanceTarget)||0,current=Number(x.performanceCurrent)||0,percent=target?Math.min(100,Math.round(current/target*100)):0;return `<article class="card-tile"><div class="payment-card color-${i%4}"><div class="payment-card-top"><span>${esc(x.issuer)}</span><span class="card-chip">▦</span></div><strong>${esc(x.name)}</strong><div class="payment-card-bottom"><span>•••• ${esc(x.last4||'----')}</span><span>✦</span></div></div><div class="card-tile-body"><div class="card-detail"><span>이번 달 실적</span><strong>${money(current)} <small>/ ${money(target)}</small></strong></div><div class="progress"><span style="width:${percent}%"></span></div><small class="progress-label">${target?`${percent}% 달성`:'목표 금액을 입력해 주세요'}</small><div class="detail-pair"><span>연회비 <strong>${money(x.annualFee)}</strong></span><span>다음 납부 <strong>${dateLabel(x.annualFeeDate)}</strong></span></div><div class="detail-pair"><span>이미 나갈 카드값 <strong>${money(x.existingDueAmount)}</strong></span><span>결제일 <strong>${dateLabel(x.existingDueDate)}</strong></span></div><div class="detail-pair"><span>매월 카드 결제일 <strong>${x.billingDay?`${x.billingDay}일`:'미입력'}</strong></span></div><div class="tile-actions">${actionIcons('cards',x)}</div></div></article>`}).join('')}</div>`:empty('cards','첫 카드를 등록해 볼까요?','현대, 삼성, 신한, KB 등 보유한 카드의 연회비와 실적을 관리할 수 있어요.')}
  <section class="panel charges-panel">${sectionTitle('카드 사용 · 할부 내역','일시불과 할부를 구분해 결제 예정액을 계산해요',data.cards.length?addButton('charges','사용 내역 추가'):'')}${data.charges.length?`<div class="simple-list">${data.charges.map(x=>{const count=chargeMonths(x),paid=Math.min(count,Math.max(0,Number(x.paidInstallments)||0));return `<div class="simple-row charge-row"><span class="item-icon lavender">${initial(x.name)}</span><div class="row-main"><strong>${esc(x.name)}</strong><small>${esc(cardName(x.cardId))} · ${esc(x.paymentType||'일시불')} ${count>1?`${count}개월 · ${paid}/${count}회 납부`:paid?'납부 완료':''}</small></div><div class="charge-meta"><span>총 ${money(x.totalAmount)}</span><small>첫 결제 ${dateLabel(x.firstDueDate)}</small></div><strong class="row-amount">남은 ${money(remainingCharge(x))}</strong>${paid<count?button('1회 납부','advance-charge:'+x.id,'secondary'):''}${actionIcons('charges',x)}</div>`}).join('')}</div>`:empty('charges','카드 사용 내역이 없어요','카드를 등록한 뒤 일시불 또는 할부 사용 내역을 추가해 보세요.')}</section>
  <p class="card-note">이미 확정된 카드값이 있는 달에는 해당 카드의 일시불·할부 예상액을 제외하고 확정 금액을 월별 계획에 표시합니다. 같은 카드값을 ‘나갈 돈’에도 등록하면 중복 계산됩니다.</p>`;
}

function accounts() {
  const total=sum(data.accounts,'balance');
  return `<div class="balance-banner"><div><span>MY TOTAL ASSETS</span><p>현금 · 통장 합계</p><strong>${money(total)}</strong></div><div class="balance-decoration">₩</div></div>
  ${data.accounts.length?`<div class="account-grid">${data.accounts.map((x,i)=>`<article class="account-tile"><div class="account-tile-top"><span class="account-icon color-${i%4}">${x.kind==='현금'?'₩':x.kind==='저축'?'✦':'◉'}</span><span class="tag">${esc(x.kind)}</span></div><h3>${esc(x.name)}</h3><p>${esc(x.bank||'보관처 미입력')}</p><strong>${money(x.balance)}</strong>${x.memo?`<small>${esc(x.memo)}</small>`:''}${actionIcons('accounts',x)}</article>`).join('')}</div>`:empty('accounts','현금과 통장을 등록해 주세요','각 통장의 잔액과 현금을 입력하면 합계를 바로 볼 수 있어요.')}`;
}

function fixed() {
  return `<div class="section-summary"><span class="metric-icon peach">⌁</span><div><span>매월 고정으로 나가는 돈</span><strong>${money(sum(data.fixed))}</strong></div><small>${data.fixed.length}개 항목</small></div>
  <section class="panel">${sectionTitle('고정지출 목록','매월 반복되는 지출')}${data.fixed.length?`<div class="simple-list">${data.fixed.map(x=>`<div class="simple-row"><span class="item-icon lavender">${initial(x.name)}</span><div class="row-main"><strong>${esc(x.name)}</strong><small>${esc(x.category||'기타')} · ${esc(x.payment||'결제 수단 미입력')}</small></div><span class="due-badge">매월 ${esc(x.dueDay||'?')}일</span><strong class="row-amount">${money(x.amount)}</strong>${actionIcons('fixed',x)}</div>`).join('')}</div>`:empty('fixed','고정지출을 추가해 주세요','월세, 보험료, 통신비처럼 매달 나가는 돈을 기록해요.')}</section>`;
}

function subscriptions() {
  const monthly=data.subscriptions.reduce((n,x)=>n+(Number(x.amount)||0)/(x.cycle==='매년'?12:1),0);
  return `<div class="section-summary"><span class="metric-icon mint">♧</span><div><span>구독료 월 환산</span><strong>${money(monthly)}</strong></div><small>${data.subscriptions.length}개 구독</small></div>
  ${data.subscriptions.length?`<div class="subscription-grid">${data.subscriptions.map((x,i)=>`<article class="subscription-tile"><div class="subscription-top"><span class="subscription-logo color-${i%4}">${initial(x.name)}</span><span class="tag">${esc(x.cycle||'매월')}</span></div><h3>${esc(x.name)}</h3><strong>${money(x.amount)} <small>/ ${x.cycle==='매년'?'년':'월'}</small></strong><div class="subscription-meta"><span>다음 결제</span><b>${x.nextDate?dateLabel(x.nextDate):x.dueDay?`매월 ${x.dueDay}일`:'미입력'}</b></div><div class="subscription-meta"><span>결제 수단</span><b>${esc(x.payment||'미입력')}</b></div>${actionIcons('subscriptions',x)}</article>`).join('')}</div>`:empty('subscriptions','구독을 등록해 주세요','스트리밍, 음악, 앱 등 매달 또는 매년 결제하는 서비스를 모아 보세요.')}`;
}

function upcoming() {
  const sorted=data.upcoming.slice().sort((a,b)=>(a.paid===b.paid?0:a.paid?1:-1)||String(a.dueDate||'9999').localeCompare(String(b.dueDate||'9999')));
  return `<div class="intro-strip"><div><span>아직 나갈 돈</span><strong>${money(sum(upcomingOpen()))}</strong></div><div><span>미완료</span><strong>${upcomingOpen().length}<small>건</small></strong></div><div><span>완료</span><strong>${data.upcoming.length-upcomingOpen().length}<small>건</small></strong></div></div>
  <section class="panel">${sectionTitle('예정 지출','결제 전후를 함께 관리해요')}${sorted.length?`<div class="simple-list">${sorted.map(x=>`<div class="simple-row ${x.paid?'is-paid':''}"><button class="check-btn ${x.paid?'checked':''}" data-action="paid:${x.id}" aria-label="${x.paid?'미완료로 변경':'완료로 변경'}">${x.paid?icon('check'):''}</button><div class="row-main"><strong>${esc(x.name)}</strong><small>${esc(x.category||'기타')} · ${esc(x.payment||'결제 수단 미입력')}</small></div><span class="due-badge ${!x.paid&&daysUntil(x.dueDate)!==null&&daysUntil(x.dueDate)<=3?'soon':''}">${x.paid?'완료':urgency(x.dueDate)}</span><span class="muted-text due-date">${dateLabel(x.dueDate)}</span><strong class="row-amount">${money(x.amount)}</strong>${actionIcons('upcoming',x)}</div>`).join('')}</div>`:empty('upcoming','예정된 지출이 없어요','나갈 돈과 날짜를 입력해 두면 미리 확인할 수 있어요.')}</section>`;
}

function planner() {
  const items=plannedForMonth(month), planned=sum(items), direct=sum(items.filter(x=>x.sourceType==='plans'));
  const recurring=sum(items.filter(x=>['fixed','subscriptions','cards'].includes(x.sourceType)));
  const oneOff=sum(items.filter(x=>['upcoming','cardDue','charges'].includes(x.sourceType)));
  const [year,number]=month.split('-').map(Number), days=new Date(year,number,0).getDate(), start=new Date(year,number-1,1).getDay();
  const dayItems=selectedPlanDay?items.filter(x=>x.date===selectedPlanDay):items;
  const sourceClass={plans:'lavender',upcoming:'peach',fixed:'mint',subscriptions:'yellow',cards:'lavender',cardDue:'peach',charges:'peach'};
  return `<div class="planner-top"><div class="month-picker"><button data-action="month:-1" aria-label="이전 달">‹</button><strong>${year}년 ${number}월</strong><button data-action="month:1" aria-label="다음 달">›</button></div><div class="planner-top-actions">${button('이번 달','current-month','secondary')}${addButton('plans','지출 계획 추가')}</div></div>
    <div class="intro-strip planner-summary"><div><span>이번 달 예상 지출</span><strong>${money(planned)}</strong></div><div><span>반복 지출 · 연회비</span><strong>${money(recurring)}</strong></div><div><span>예정 지출 · 카드값</span><strong>${money(oneOff)}</strong></div><div><span>직접 계획</span><strong>${money(direct)}</strong></div></div>
    <div class="planner-layout"><section class="panel calendar-panel">${sectionTitle('월별 지출 달력','날짜를 누르면 해당 날짜의 계획을 볼 수 있어요')}<div class="calendar-grid">${['일','월','화','수','목','금','토'].map((d,i)=>`<span class="weekday ${i===0?'sunday':''}">${d}</span>`).join('')}${Array.from({length:start},()=>'<span class="calendar-blank"></span>').join('')}${Array.from({length:days},(_,index)=>{const day=index+1,date=`${month}-${String(day).padStart(2,'0')}`,events=items.filter(x=>x.date===date),total=sum(events);return `<button class="calendar-day ${date===today()?'today':''} ${selectedPlanDay===date?'selected':''}" data-action="plan-day:${date}" aria-label="${day}일, 예정 ${events.length}건"><span class="day-number">${day}</span>${events.length?`<strong>${shortMoney(total)}</strong><span class="day-dots">${events.slice(0,3).map(x=>`<i class="${sourceClass[x.sourceType]}"></i>`).join('')}</span>`:''}</button>`}).join('')}</div><div class="calendar-legend"><span><i class="lavender"></i>직접 계획 · 연회비</span><span><i class="peach"></i>예정 지출 · 카드값</span><span><i class="mint"></i>고정지출</span><span><i class="yellow"></i>구독</span></div></section>
    <section class="panel plan-list-panel">${sectionTitle(selectedPlanDay?`${Number(selectedPlanDay.slice(8))}일의 계획`:'이 달에 나갈 돈',`${dayItems.length}개 항목`,selectedPlanDay?button('전체 보기','plan-day:','secondary'):'')}${dayItems.length?`<div class="plan-items">${dayItems.map(x=>`<div class="plan-item"><span class="item-icon ${sourceClass[x.sourceType]}">${initial(x.name)}</span><div class="plan-item-main"><strong>${esc(x.name)}</strong><small>${x.date?dateLabel(x.date):'날짜 미정'} · ${esc(x.source)}${x.paid?' · 완료':''}</small></div><b>${money(x.amount)}</b>${['plans','upcoming'].includes(x.sourceType)?actionIcons(x.sourceType,x):''}</div>`).join('')}</div>`:empty('plans',selectedPlanDay?'이 날짜의 지출 계획이 없어요':'이 달의 지출 계획이 없어요','필요한 지출을 직접 추가해 보세요.')}</section></div>
    <div class="planner-note">확정 카드값이 있는 달에는 해당 카드의 일시불·할부 예상액 대신 확정 금액을 표시합니다. 같은 지출을 예정 지출과 직접 계획에 모두 등록하면 예상 지출에 두 번 포함됩니다. 결제일이 없는 반복 지출은 합계와 목록에만 표시됩니다.</div>`;
}

function roadmap() {
  const goals=data.goals.slice().sort((a,b)=>(a.targetDate||'9999').localeCompare(b.targetDate||'9999'));
  const currentMonth=today().slice(0,7), [year,number]=currentMonth.split('-').map(Number);
  const forecast=Array.from({length:6},(_,i)=>{const d=new Date(year,number-1+i,1),key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;return {month:key,total:sum(plannedForMonth(key))};});
  const maxForecast=Math.max(1,...forecast.map(x=>x.total));
  return `<div class="roadmap-intro"><div><span>MY FUTURE PLAN</span><h2>앞으로의 돈 계획,<br>조금씩 현실로 만들어봐요.</h2><p>목표 금액과 날짜를 정하고, 매달 필요한 저축액을 살펴보세요.</p></div><span class="roadmap-orbit">✦</span></div>
    <div class="roadmap-layout"><section class="panel roadmap-goals">${sectionTitle('자금 목표',`${goals.length}개의 목표`,addButton('goals','목표 추가'))}${goals.length?`<div class="goal-list">${goals.map(x=>{const target=Number(x.targetAmount)||0,saved=Number(x.savedAmount)||0,remaining=Math.max(0,target-saved),percent=target?Math.min(100,Math.round(saved/target*100)):0;const targetMonth=(x.targetDate||'').slice(0,7),months=targetMonth?((Number(targetMonth.slice(0,4))-year)*12+Number(targetMonth.slice(5))-number+1):0;return `<article class="goal-card"><div class="goal-top"><span class="goal-type">${esc(x.category||'목표')}</span><span class="goal-date">${esc(x.targetDate||'날짜 미정')} 목표</span></div><h3>${esc(x.name)}</h3>${x.memo?`<p>${esc(x.memo)}</p>`:''}<div class="goal-money"><strong>${money(saved)}</strong><span>/ ${money(target)}</span></div><div class="progress"><span style="width:${percent}%"></span></div><div class="goal-bottom"><span>${percent}% 달성 · ${remaining?`${money(remaining)} 남음`:'목표 달성'}</span><strong>${remaining?(months>0&&daysUntil(x.targetDate)>=0?`매월 ${money(Math.ceil(remaining/months))} 필요`:'목표일 지남'):'완료'}</strong></div>${actionIcons('goals',x)}</article>`}).join('')}</div>`:empty('goals','첫 자금 목표를 세워 보세요','비상금, 여행, 주거 등 목표 금액과 날짜를 입력할 수 있어요.')}</section>
    <section class="panel forecast-panel">${sectionTitle('앞으로 6개월','등록된 지출을 바탕으로 한 월별 예상액',`<a class="text-link" href="#planner">월별 계획 ${icon('arrow')}</a>`)}<div class="forecast-bars">${forecast.map(x=>`<div class="forecast-row"><span>${Number(x.month.slice(5))}월</span><div class="forecast-track"><span style="width:${Math.max(x.total?4:0,x.total/maxForecast*100)}%"></span></div><strong>${shortMoney(x.total)}</strong></div>`).join('')}</div><p class="forecast-note">고정지출, 구독, 연회비, 카드값, 예정 지출과 직접 계획을 합산한 금액입니다. 실제 지출과는 다를 수 있어요.</p></section></div>`;
}

function capture() {
  return `<div class="capture-layout"><section class="panel capture-main"><div class="capture-kicker">SMART INPUT</div><h2>캡처 한 장으로<br>가계부를 더 쉽게</h2><p>결제 알림이나 거래 내역 이미지를 넣으면 글자를 읽고 거래 후보를 만들어요. 저장 전 내용을 확인할 수 있습니다.</p><label class="dropzone" id="dropzone"><input id="capture-input" type="file" accept="image/*" hidden /><span class="dropzone-icon">${icon('upload')}</span><strong>이미지를 선택하거나 여기에 놓아주세요</strong><small>PNG, JPG 등 이미지 파일 · 붙여넣기 ⌘V / Ctrl+V</small></label><div id="capture-preview"></div><div class="privacy-note">${icon('shield')} 이미지는 브라우저에서 처리하며 서버에 업로드하지 않습니다. 첫 인식 시 언어 파일 다운로드가 필요합니다.</div></section><aside class="capture-side"><div class="tip-card"><span>01</span><h3>캡처 올리기</h3><p>카드 결제 알림, 은행 거래 내역, 영수증 사진을 선택해 주세요.</p></div><div class="tip-card"><span>02</span><h3>읽은 내용 확인</h3><p>금액, 날짜, 가맹점 이름이 맞는지 살펴보고 수정해 주세요.</p></div><div class="tip-card"><span>03</span><h3>가계부에 저장</h3><p>확인한 거래를 버튼 한 번으로 가계부에 추가할 수 있어요.</p></div></aside></div>`;
}

function settings() {
  return `<section class="panel install-panel"><img src="${ASSET_BASE}icon-192.png" alt="머니룸 앱 아이콘" /><div><span class="eyebrow">YOUR MONEY, YOUR SPACE</span><h2>머니룸을 앱처럼 열어보세요</h2><p>홈 화면이나 컴퓨터에 추가하면 브라우저 주소창 없이 바로 열 수 있어요.</p></div>${button('설치 방법 보기','install-app')}</section><div class="settings-grid"><section class="panel setting-panel"><span class="setting-icon">↓</span><h2>데이터 백업</h2><p>현재 브라우저에 저장된 가계부 전체를 JSON 파일로 내려받아요. 기기를 바꾸기 전 백업해 두세요.</p>${button('백업 파일 내려받기','export','secondary')}</section><section class="panel setting-panel"><span class="setting-icon">↑</span><h2>백업 불러오기</h2><p>이전에 내려받은 JSON 파일을 가져옵니다. 현재 데이터는 백업 파일의 내용으로 바뀝니다.</p><label class="btn btn-secondary import-label">파일 선택<input id="import-input" type="file" accept="application/json,.json" hidden /></label></section></div><section class="panel data-note"><h2>내 데이터는 어디에 저장되나요?</h2><p>입력 내용은 이 브라우저에만 저장됩니다. 브라우저 데이터를 지우면 기록도 사라질 수 있으니 백업 파일을 보관해 주세요. 다른 기기와 자동 동기화되지는 않습니다.</p><div class="data-counts">${Object.keys(SCHEMAS).map(k=>`<span>${SCHEMAS[k].title} <strong>${data[k].length}</strong></span>`).join('')}</div></section>`;
}

function render() {
  const views={dashboard,ledger,cards,accounts,fixed,subscriptions,upcoming,planner,roadmap,capture,settings};
  document.querySelector('#app').innerHTML=shell(views[page]());
  document.title=`${PAGE[page][0]} · 나의 머니룸`;
  if(page==='capture') bindCapture();
  if(page==='settings') bindImport();
}

function fieldMarkup(field,value) {
  const [key,label,kind,options]=field; const v=value?.[key]??'';
  const required=!['last4','memo','bank','payment','annualFeeDate','billingDay','performanceTarget','performanceCurrent','dueDay','nextDate','existingDueAmount','existingDueDate','installments','paidInstallments','purchaseDate'].includes(key);
  let input;
  if(kind==='card') input=`<select name="${key}" required>${data.cards.map(card=>`<option value="${esc(card.id)}" ${v===card.id?'selected':''}>${esc(card.issuer)} · ${esc(card.name)}</option>`).join('')}</select>`;
  else if(kind==='select') input=`<select name="${key}" ${required?'required':''}>${options.map(o=>`<option value="${esc(o)}" ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
  else input=`<input name="${key}" type="${kind==='day'||kind==='number'?'number':kind}" ${kind==='number'?`min="0" step="1"`:''} ${kind==='day'?`min="1" max="31"`:''} ${key==='last4'?`maxlength="4" inputmode="numeric" pattern="[0-9]{4}"`:''} value="${esc(v === '' && kind==='date' && ['date','purchaseDate'].includes(key) ? today() : v)}" placeholder="${esc(kind==='day'?'1–31':options||'')}" ${required?'required':''} />`;
  return `<label class="form-field"><span>${label}${required?'<b> *</b>':''}</span>${input}</label>`;
}
function showForm(type,id=null,prefill=null) {
  const item=id?data[type].find(x=>x.id===id):prefill;
  const dialog=document.querySelector('#edit-dialog');
  dialog.innerHTML=`<form id="entry-form" class="modal-form"><div class="modal-head"><div><span class="eyebrow">MY MONEYROOM</span><h2>${id?'수정하기':'추가하기'} <span>· ${SCHEMAS[type].title}</span></h2></div><button type="button" class="icon-btn" data-action="close-modal" aria-label="닫기">${icon('close')}</button></div><div class="form-grid">${SCHEMAS[type].fields.map(f=>fieldMarkup(f,item)).join('')}</div><div class="modal-foot"><button type="button" class="btn btn-ghost" data-action="close-modal">취소</button><button type="submit" class="btn btn-primary">${id?'변경 저장':'저장하기'}</button></div></form>`;
  dialog.showModal();
  dialog.querySelector('input,select')?.focus();
  dialog.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault(); const fd=new FormData(event.currentTarget); const values={};
    for(const [key,val] of fd) values[key]=String(val).trim();
    for(const field of SCHEMAS[type].fields) if(field[2]==='number'||field[2]==='day') values[field[0]]=Number(values[field[0]]||0);
    if(type==='subscriptions'&&values.cycle==='매년'&&!values.nextDate){toast('연간 구독은 다음 결제일을 입력해 주세요.');return;}
    if(type==='cards'&&values.existingDueAmount>0&&!values.existingDueDate){toast('이미 나갈 카드값의 결제일을 입력해 주세요.');return;}
    if(type==='charges'){
      if(!data.cards.some(card=>card.id===values.cardId)){toast('사용 카드를 선택해 주세요.');return;}
      if(values.totalAmount<=0){toast('총 결제금액을 입력해 주세요.');return;}
      if(values.paymentType==='할부'&&(values.installments<2||values.installments>60)){toast('할부 개월 수는 2~60개월로 입력해 주세요.');return;}
      if(values.paymentType==='일시불') values.installments=1;
      if(values.paidInstallments>values.installments){toast('이미 납부한 회차를 확인해 주세요.');return;}
    }
    if(type==='upcoming'&&!id) values.paid=false;
    if(id) Object.assign(data[type].find(x=>x.id===id),values);
    else data[type].push({id:crypto.randomUUID(),...values});
    dialog.close(); save(); toast(id?'변경 내용을 저장했어요.':'새 항목을 저장했어요.');
  });
}
function showConfirm(type,id) {
  const item=data[type].find(x=>x.id===id); if(!item)return;
  const dialog=document.querySelector('#confirm-dialog');
  dialog.innerHTML=`<div class="confirm-content"><div class="confirm-icon">${icon('trash')}</div><h2>삭제할까요?</h2><p><strong>${esc(item.name||item.title)}</strong> 항목을 삭제합니다.</p><div class="modal-foot"><button class="btn btn-ghost" data-action="close-modal">취소</button><button class="btn btn-danger" id="confirm-delete">삭제하기</button></div></div>`;
  dialog.showModal(); dialog.querySelector('#confirm-delete').onclick=()=>{data[type]=data[type].filter(x=>x.id!==id);dialog.close();save();toast('항목을 삭제했어요.');};
}
function toast(message) { const el=document.querySelector('#toast'); if(!el)return; el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3000); }

document.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]');
  if(target){const [action,type,id]=target.dataset.action.split(':');
    if(action==='add')showForm(type,null,type==='plans'?{dueDate:selectedPlanDay||`${month}-01`}:type==='charges'?{cardId:data.cards[0]?.id,purchaseDate:today(),paymentType:'일시불',installments:1,paidInstallments:0}:null);
    if(action==='edit')showForm(type,id);
    if(action==='delete')showConfirm(type,id);
    if(action==='close-modal')target.closest('dialog')?.close();
    if(action==='paid'){const x=data.upcoming.find(x=>x.id===type);if(x){x.paid=!x.paid;save();}}
    if(action==='advance-charge'){const x=data.charges.find(x=>x.id===type);if(x&&Number(x.paidInstallments||0)<chargeMonths(x)){x.paidInstallments=Number(x.paidInstallments||0)+1;save();toast('납부 회차를 반영했어요.');}}
    if(action==='filter'){ledgerFilter=type;render();}
    if(action==='month'){const [y,m]=month.split('-').map(Number);const d=new Date(y,m-1+Number(type),1);month=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;selectedPlanDay='';render();}
    if(action==='current-month'){month=today().slice(0,7);selectedPlanDay='';render();}
    if(action==='plan-day'){selectedPlanDay=type||'';render();}
    if(action==='export')exportData();
    if(action==='install-app')installApp();
    if(action==='open-menu')document.body.classList.add('menu-open');
  }
  if(event.target.closest('#menu-toggle'))document.body.classList.add('menu-open');
  if(event.target.closest('#mobile-overlay')||event.target.closest('.nav-item'))document.body.classList.remove('menu-open');
});
window.addEventListener('hashchange',()=>{page=location.hash.slice(1) in PAGE?location.hash.slice(1):'dashboard';render();window.scrollTo(0,0);});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstallPrompt=event;});
window.addEventListener('appinstalled',()=>{deferredInstallPrompt=null;toast('머니룸이 설치되었어요.');});
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register(`${ASSET_BASE}sw.js`).catch(()=>{}));

async function installApp() {
  if(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone){toast('이미 앱처럼 실행 중이에요.');return;}
  if(deferredInstallPrompt){deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;return;}
  const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent), isAndroid=/Android/.test(navigator.userAgent);
  const message=isIOS?'Safari에서 공유 버튼을 누른 뒤 ‘홈 화면에 추가’를 선택해 주세요.':isAndroid?'Chrome 메뉴에서 ‘홈 화면에 추가’ 또는 ‘앱 설치’를 선택해 주세요.':'Chrome 또는 Edge 주소창의 설치 아이콘이나 브라우저 메뉴의 ‘앱 설치’를 선택해 주세요.';
  const dialog=document.querySelector('#confirm-dialog');
  dialog.innerHTML=`<div class="confirm-content"><div class="install-help-icon">${icon('plus')}</div><h2>머니룸 설치하기</h2><p>${message}</p><div class="modal-foot"><button class="btn btn-primary" data-action="close-modal">확인</button></div></div>`;
  dialog.showModal();
}

function exportData() {
  const blob=new Blob([JSON.stringify({version:3,exportedAt:new Date().toISOString(),data},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`moneyroom-backup-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('백업 파일을 내려받았어요.');
}
function bindImport() {
  document.querySelector('#import-input').addEventListener('change',async event=>{
    const file=event.target.files?.[0];if(!file)return;
    try {const parsed=JSON.parse(await file.text());const imported=parsed.data||parsed;if(!['ledger','cards','accounts','fixed','subscriptions','upcoming'].every(k=>Array.isArray(imported[k])))throw new Error('형식이 올바르지 않습니다.');
      const dialog=document.querySelector('#confirm-dialog');dialog.innerHTML=`<div class="confirm-content"><div class="confirm-icon">${icon('upload')}</div><h2>백업을 불러올까요?</h2><p>현재 기록이 백업 파일 내용으로 바뀝니다. 먼저 현재 데이터를 백업해 두는 것을 권장해요.</p><div class="modal-foot"><button class="btn btn-ghost" data-action="close-modal">취소</button><button class="btn btn-primary" id="confirm-import">불러오기</button></div></div>`;dialog.showModal();dialog.querySelector('#confirm-import').onclick=()=>{data=Object.fromEntries(Object.keys(blank()).map(k=>[k,Array.isArray(imported[k])?imported[k]:[]]));dialog.close();save();toast('백업을 불러왔어요.');};
    } catch(err){toast(`파일을 읽지 못했어요: ${err.message}`);}
  });
}

function bindCapture() {
  const input=document.querySelector('#capture-input'),drop=document.querySelector('#dropzone');
  input.addEventListener('change',()=>{if(input.files?.[0])selectCapture(input.files[0]);});
  drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('dragging');});
  drop.addEventListener('dragleave',()=>drop.classList.remove('dragging'));
  drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('dragging');const file=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(file)selectCapture(file);});
}
document.addEventListener('paste',event=>{if(page!=='capture')return;const item=[...(event.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'));if(item){event.preventDefault();selectCapture(item.getAsFile());}});
function selectCapture(file) {
  if(!file?.type.startsWith('image/')){toast('이미지 파일을 선택해 주세요.');return;}
  captureFile=file;recognizedText='';const url=URL.createObjectURL(file);
  const host=document.querySelector('#capture-preview');
  host.innerHTML=`<div class="capture-file"><img src="${url}" alt="선택한 캡처 미리보기" /><div><strong>${esc(file.name||'붙여넣은 이미지')}</strong><small>${(file.size/1024/1024).toFixed(1)} MB</small></div>${button(`${icon('spark')} 글자 읽기`,'recognize')}</div><div id="ocr-result"></div>`;
  host.querySelector('img').onload=()=>URL.revokeObjectURL(url);
  host.querySelector('[data-action="recognize"]').onclick=recognizeCapture;
}
async function recognizeCapture() {
  if(!captureFile)return;
  const host=document.querySelector('#ocr-result');host.innerHTML='<div class="ocr-loading"><span class="spinner"></span> 이미지에서 글자를 읽는 중이에요…</div>';
  try {
    const {createWorker}=await import('tesseract.js');
    const worker=await createWorker('kor+eng');
    try {const result=await worker.recognize(captureFile);recognizedText=result.data.text||'';} finally {await worker.terminate();}
    const draft=parseReceipt(recognizedText);
    host.innerHTML=`<div class="ocr-result"><div class="ocr-result-head"><h3>읽은 내용 확인</h3><span class="tag">저장 전 수정 가능</span></div><div class="ocr-fields"><label>날짜<input id="ocr-date" type="date" value="${esc(draft.date)}" /></label><label>내용<input id="ocr-title" value="${esc(draft.title)}" placeholder="거래 내용" /></label><label>금액<input id="ocr-amount" type="number" min="0" value="${draft.amount||''}" placeholder="금액" /></label><label>구분<select id="ocr-type"><option>지출</option><option ${draft.type==='수입'?'selected':''}>수입</option></select></label><label>항목<select id="ocr-category">${CATEGORIES.map(x=>`<option>${x}</option>`).join('')}</select></label><label>결제 수단<input id="ocr-payment" placeholder="예: 신한카드" /></label></div><details><summary>인식한 원문 보기</summary><pre>${esc(recognizedText||'읽힌 글자가 없습니다.')}</pre></details><div class="ocr-actions">${button('가계부에 저장','save-capture')}${button('가계부 입력창에서 더 수정','edit-capture','ghost')}</div></div>`;
    host.querySelector('[data-action="save-capture"]').onclick=()=>saveCapture(false);
    host.querySelector('[data-action="edit-capture"]').onclick=()=>saveCapture(true);
  } catch(err){host.innerHTML=`<div class="ocr-error"><strong>글자를 읽지 못했어요.</strong><p>${esc(err.message||'이미지를 다시 시도해 주세요.')}</p><p>인터넷 연결을 확인하거나 가계부에서 직접 입력해 주세요.</p></div>`;}
}
function parseReceipt(text) {
  const lines=text.split(/\n/).map(x=>x.trim()).filter(Boolean);
  const amounts=lines.flatMap(line=>{
    const matches=[...line.matchAll(/(?:₩\s*)?([\d,]{2,})\s*(원)?/g)];
    return matches.map(m=>({value:Number(m[1].replaceAll(',','')),score:(/결제금액|승인금액|이용금액|거래금액|총액|합계|출금액|입금액/.test(line)?4:0)+(m[2]?2:0)+(m[1].includes(',')?1:0)-(/잔액|누적|카드번호|계좌번호|전화|문의/.test(line)?5:0)-(m[1].replaceAll(',','').length>=9?4:0)}));
  }).filter(x=>x.value>=100&&x.value<100000000);
  amounts.sort((a,b)=>b.score-a.score||b.value-a.value);
  const amount=amounts[0]?.value||0;
  const dateMatch=text.match(/(20\d{2})[.\-/년\s]+(0?[1-9]|1[0-2])[.\-/월\s]+(0?[1-9]|[12]\d|3[01])/);
  const date=dateMatch?`${dateMatch[1]}-${dateMatch[2].padStart(2,'0')}-${dateMatch[3].padStart(2,'0')}`:today();
  const skip=/승인|결제|거래|금액|일시|잔액|카드|원|\d{4}|고객|문의|합계|이용|일자|출금|입금|계좌|은행|누적/;
  const title=lines.find(line=>/[가-힣A-Za-z]/.test(line)&&!skip.test(line)&&line.length<40)||'캡처에서 가져온 거래';
  return {date,title,amount,type:/입금|급여|환급|수입/.test(text)?'수입':'지출'};
}
function saveCapture(edit) {
  const date=document.querySelector('#ocr-date').value,title=document.querySelector('#ocr-title').value.trim(),amount=Number(document.querySelector('#ocr-amount').value),type=document.querySelector('#ocr-type').value;
  if(!date||!title||!amount){toast('날짜, 내용, 금액을 확인해 주세요.');return;}
  const category=document.querySelector('#ocr-category').value,payment=document.querySelector('#ocr-payment').value.trim();
  const draft={date,title,amount,type,category,payment,memo:'캡처에서 가져옴'};
  if(edit){showForm('ledger',null,draft);return;}
  data.ledger.push({id:crypto.randomUUID(),...draft});save();toast('가계부에 거래를 저장했어요.');location.hash='ledger';
}

render();
