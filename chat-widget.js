/*
 * chat-widget.js — 강진청자 국보 AI 안내 도우미 '국보 안내' 위젯
 * 사용: <script src="/chat-widget.js" defer></script>   (영문 페이지: data-lang="en")
 * - 우하단 런처: 대표 심볼 원형 프로필(/img/gk_profile.png). 패널은 사이트 다크 뮤지엄 팔레트.
 * - 클릭 → 채팅 패널. /api/chat 에 POST { message, history(최근 8개) }.
 * - 외부 CSS 없음. 모든 스타일은 이 파일 안에 있음.
 */
(function () {
  'use strict';
  if (window.__cheongiWidget) return; // 중복 삽입 방지
  window.__cheongiWidget = true;

  var script = document.currentScript;
  var LANG = (script && script.getAttribute('data-lang')) === 'en' ? 'en' : 'ko';
  var API = (script && script.getAttribute('data-api')) || '/api/chat';
  var EMBLEM = '/img/gk_profile.png?v=22';
  var HISTORY_MAX = 8;

  // ── 문구 (언어별) ──
  var T = {
    ko: {
      name: '국보 안내', sub: '강진청자 국보 · AI 안내 도우미',
      bubble: '무엇을 도와드릴까요? 청자 제작 과정·문양의 뜻·가격·감사패 주문을 안내해 드립니다',
      greet: '안녕하세요, 강진청자 국보의 AI 안내 도우미입니다. 청자는 어떻게 만들어지는지(청자토 3년 숙성부터 1300℃ 재벌까지 10단계), 운학문·모란문·상감 같은 어려운 문양과 기법의 뜻, 그리고 가격·감사패 주문·배송·AS·오시는 길까지 쉽게 설명해 드려요. 무엇이든 물어보세요.',
      chips: ['청자는 어떻게 만들어요?', '상감기법·운학문이 뭐예요?', '청자 가격대는?', '감사패 주문은 어떻게?', '배송·AS 안내', '공방 위치·방문'],
      placeholder: '메시지를 입력하세요',
      send: '보내기', open: '국보 안내에게 물어보기', close: '닫기',
      typing: '답을 준비하고 있습니다…',
      errNet: '연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요. 급하시면 고객센터 061-432-7583(일요일 휴무)으로 연락 주세요.',
      errRate: '질문이 너무 빨라요. 잠시 후 다시 보내주세요.',
      note: 'AI 답변은 참고용이며, 정확한 가격·재고는 스마트스토어와 고객센터에서 확인해 주세요.',
    },
    en: {
      name: 'GUKBO Guide', sub: 'Gangjin Celadon GUKBO · AI Guide',
      bubble: 'How can I help? Ask about celadon, patterns, prices or gifts',
      greet: 'Hello! I’m the AI guide for Gangjin Celadon GUKBO. Want to know how celadon is made (10 steps, from 3-year aged clay to the 1300℃ second firing) or what the crane-and-cloud and inlay techniques mean? I can also help with prices, corporate gifts, shipping, and directions.',
      chips: ['How is celadon made?', 'What is sanggam inlay?', 'Price range?', 'Corporate gifts', 'Shipping & care', 'Where is the studio?'],
      placeholder: 'Type a message',
      send: 'Send', open: 'Ask the GUKBO guide', close: 'Close',
      typing: 'Preparing an answer…',
      errNet: 'Connection problem. Please try again shortly, or call +82 61-432-7583 (closed Sundays).',
      errRate: 'Too many messages. Please wait a moment.',
      note: 'AI answers are for reference. Confirm prices and stock via the official store or by phone.',
    },
  }[LANG];

  // ── 스타일 (사이트 다크 팔레트: bg #111315 / jade #82A89F / gold #C4A97D / ink #F0EFEA) ──
  var CSS = ''
    + '#cw-root{--cw-bg:#15191C;--cw-bg2:#0F1214;--cw-line:#262C30;--cw-ink:#F1EFE8;--cw-muted:#9BA19E;--cw-jade:#8DB3A8;--cw-jade-deep:#4F7F73;--cw-gold:#C9AE7F;--cw-gold2:#E3CFA3;--cw-user:#243D38;'
    + 'position:fixed;right:20px;bottom:20px;z-index:2147483000;font-family:"Noto Sans KR",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px;line-height:1.55;color:var(--cw-ink)}'
    + '#cw-root *{box-sizing:border-box}'
    + '#cw-launch{position:relative;width:76px;height:76px;border:0;background:transparent;padding:0;cursor:pointer;display:block;border-radius:50%;filter:drop-shadow(0 10px 22px rgba(0,0,0,.55))}'+'#cw-launch img{display:block;width:76px;height:76px;border-radius:50%;transition:transform .6s cubic-bezier(.2,.6,.2,1)}'+'#cw-launch:hover img{transform:scale(1.05) rotate(-3deg)}'+'#cw-launch::before{content:"";position:absolute;inset:-6px;border-radius:50%;border:1px solid rgba(201,174,127,.45);animation:cw-ring 3.2s ease-out infinite}'+'@keyframes cw-ring{0%{transform:scale(.92);opacity:.9}70%{transform:scale(1.18);opacity:0}100%{opacity:0}}'
    + '#cw-launch:focus-visible{outline:2px solid var(--cw-gold);outline-offset:4px;border-radius:50%}'
    +     + '#cw-fallback{width:76px;height:76px;border-radius:50%;background:radial-gradient(circle at 50% 45%,#1f3a35,#0f1214 70%);border:1px solid var(--cw-gold);display:flex;align-items:center;justify-content:center;font-family:"Cormorant Garamond",serif;font-size:15px;letter-spacing:.2em;color:var(--cw-gold2)}'
    + '@keyframes cw-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}'
    + '#cw-bubble{position:absolute;right:88px;bottom:22px;max-width:250px;background:#15191C;color:var(--cw-ink);border:1px solid rgba(201,174,127,.45);padding:10px 14px;border-radius:2px;font-size:12.5px;font-family:"Noto Serif KR",serif;letter-spacing:.02em;box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:0;transform:translateY(6px);transition:opacity .35s,transform .35s;pointer-events:none;white-space:normal;line-height:1.5}'
    + '#cw-bubble.show{opacity:1;transform:translateY(0);pointer-events:auto}'
    + '#cw-bubble:after{content:"";position:absolute;right:-6px;bottom:10px;border:6px solid transparent;border-left-color:rgba(201,174,127,.45);border-bottom:0}'
    + '#cw-panel{position:absolute;right:0;bottom:92px;width:380px;max-width:calc(100vw - 40px);height:560px;max-height:calc(100vh - 130px);background:var(--cw-bg);border:1px solid rgba(201,174,127,.4);border-radius:4px;box-shadow:0 24px 60px rgba(0,0,0,.6);display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(12px) scale(.98);pointer-events:none;transition:opacity .22s,transform .22s}'
    + '#cw-panel.open{opacity:1;transform:none;pointer-events:auto}'
    + '#cw-head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--cw-bg2);border-bottom:1px solid var(--cw-line)}'
    + '#cw-head .cw-av{width:36px;height:36px;border-radius:50%;background:url("'+EMBLEM+'") center/cover;border:1px solid rgba(201,174,127,.35);flex:none}'
    + '#cw-head .cw-t{flex:1;min-width:0}'
    + '#cw-head .cw-n{font-family:"Noto Serif KR",serif;font-weight:500;font-size:15px;letter-spacing:.06em;color:var(--cw-gold2)}'
    + '#cw-head .cw-s{font-size:11px;color:var(--cw-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#cw-close{border:0;background:transparent;color:var(--cw-muted);font-size:22px;line-height:1;cursor:pointer;padding:4px 6px;border-radius:8px}'
    + '#cw-close:hover,#cw-close:focus-visible{color:var(--cw-ink);background:var(--cw-line);outline:none}'
    + '#cw-msgs{flex:1;overflow-y:auto;padding:14px 12px 6px;display:flex;flex-direction:column;gap:8px;scroll-behavior:smooth}'
    + '.cw-m{max-width:86%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-break:break-word;font-size:13.5px}'
    + '.cw-m.bot{align-self:flex-start;background:var(--cw-bg2);border:1px solid var(--cw-line);border-radius:2px}'
    + '.cw-m.user{align-self:flex-end;background:var(--cw-user);color:var(--cw-ink);border-radius:2px}'
    + '.cw-m.err{align-self:flex-start;background:rgba(158,51,36,.18);border:1px solid rgba(158,51,36,.5);border-bottom-left-radius:4px}'
    + '.cw-m a{color:var(--cw-gold);text-decoration:underline}'
    + '.cw-typing{align-self:flex-start;color:var(--cw-muted);font-size:12px;padding:2px 6px;display:flex;align-items:center;gap:6px}'
    + '.cw-typing i{width:5px;height:5px;border-radius:50%;background:var(--cw-jade);display:inline-block;animation:cw-dot 1.2s infinite}'
    + '.cw-typing i:nth-child(2){animation-delay:.2s}.cw-typing i:nth-child(3){animation-delay:.4s}'
    + '@keyframes cw-dot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}'
    + '#cw-chips{display:flex;flex-wrap:wrap;gap:6px;padding:6px 12px 8px}'
    + '#cw-chips button{border:1px solid rgba(201,174,127,.4);background:transparent;color:var(--cw-gold2);border-radius:2px;padding:5px 11px;font-size:12px;letter-spacing:.04em;cursor:pointer;font-family:inherit}'
    + '#cw-chips button:hover,#cw-chips button:focus-visible{background:var(--cw-gold);color:#111315;outline:none}'
    + '#cw-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--cw-line);background:var(--cw-bg2)}'
    + '#cw-in{flex:1;min-width:0;background:var(--cw-bg);border:1px solid var(--cw-line);color:var(--cw-ink);border-radius:2px;padding:10px 12px;font-size:14px;font-family:inherit;resize:none;max-height:96px}'
    + '#cw-in:focus{outline:none;border-color:var(--cw-gold)}'
    + '#cw-send{border:1px solid var(--cw-gold);background:transparent;color:var(--cw-gold2);border-radius:2px;padding:0 16px;font-size:13px;letter-spacing:.08em;cursor:pointer;font-family:inherit;flex:none}'
    + '#cw-send:hover,#cw-send:focus-visible{background:var(--cw-gold);outline:none;color:#111315}'
    + '#cw-send:disabled{opacity:.5;cursor:default}'
    + '#cw-note{font-size:10.5px;color:var(--cw-muted);padding:0 12px 8px;background:var(--cw-bg2)}'
    + '@media (max-width:480px){#cw-root{right:12px;bottom:12px}#cw-panel{position:fixed;left:0;right:0;bottom:0;width:100vw;max-width:100vw;height:100%;max-height:100dvh;border-radius:0;border:0}#cw-bubble{max-width:200px;white-space:normal}}'
    + '@media (prefers-reduced-motion:reduce){#cw-launch::before,#cw-launch img,#cw-panel,#cw-bubble{animation:none;transition:none}}';

  // ── DOM 생성 ──
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (children) children.forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  var style = el('style', { text: CSS });
  var root = el('div', { id: 'cw-root' });
  var bubble = el('div', { id: 'cw-bubble', text: T.bubble, role: 'status' });
  var launch = el('button', { id: 'cw-launch', type: 'button', 'aria-label': T.open, 'aria-expanded': 'false', 'aria-controls': 'cw-panel', title: T.open });

  var msgs = el('div', { id: 'cw-msgs', role: 'log', 'aria-live': 'polite', 'aria-label': T.name });
  var chips = el('div', { id: 'cw-chips' });
  var input = el('textarea', { id: 'cw-in', rows: '1', placeholder: T.placeholder, 'aria-label': T.placeholder, maxlength: '1000' });
  var sendBtn = el('button', { id: 'cw-send', type: 'submit', text: T.send, 'aria-label': T.send });
  var form = el('form', { id: 'cw-form' }, [input, sendBtn]);
  var closeBtn = el('button', { id: 'cw-close', type: 'button', 'aria-label': T.close, html: '&times;' });
  var head = el('div', { id: 'cw-head' }, [
    el('div', { 'class': 'cw-av', 'aria-hidden': 'true' }),
    el('div', { 'class': 'cw-t' }, [el('div', { 'class': 'cw-n', text: T.name }), el('div', { 'class': 'cw-s', text: T.sub })]),
    closeBtn,
  ]);
  var panel = el('div', { id: 'cw-panel', role: 'dialog', 'aria-modal': 'false', 'aria-label': T.name + ' chat', 'aria-hidden': 'true' },
    [head, msgs, chips, form, el('div', { id: 'cw-note', text: T.note })]);

  root.appendChild(panel); root.appendChild(bubble); root.appendChild(launch);

  function mount() {
    document.head.appendChild(style);
    document.body.appendChild(root);
    initCharacter();
    setTimeout(function () { if (!isOpen) bubble.classList.add('show'); }, 4000);
    setTimeout(function () { bubble.classList.remove('show'); }, 14000);
  }

  // ── 대화 상태 ──
  var history = [];   // [{role:'user'|'model', text}]
  var isOpen = false, busy = false, greeted = false;

  function linkify(text) {
    // 텍스트 → 안전한 HTML (escape 후 URL/경로/전화번호만 링크)
    var esc = text.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
    esc = esc.replace(/\*\*(.+?)\*\*/g, '$1'); // 모델이 굵게 표시를 써도 기호 제거
    esc = esc.replace(/(https?:\/\/[^\s<)]+|(?:smartstore\.naver\.com|art1987\.kr)\/[^\s<)]*)/g, function (u) {
      var href = /^https?:/.test(u) ? u : 'https://' + u;
      return '<a href="' + href + '" target="_blank" rel="noopener">' + u + '</a>';
    });
    esc = esc.replace(/(^|[\s(（])(\/(?:index|works|tableware|products|craft|plaque|gift|buy|guide|en)\.html)/g, '$1<a href="$2">$2</a>');
    esc = esc.replace(/(0\d{1,2}-\d{3,4}-\d{4})/g, '<a href="tel:$1">$1</a>');
    return esc;
  }

  function addMsg(text, who) {
    var m = el('div', { 'class': 'cw-m ' + who });
    if (who === 'user') m.textContent = text; else m.innerHTML = linkify(text);
    msgs.appendChild(m);
    msgs.scrollTop = msgs.scrollHeight;
    return m;
  }

  var typingEl = null;
  function showTyping(on) {
    if (on && !typingEl) {
      typingEl = el('div', { 'class': 'cw-typing', 'aria-label': T.typing }, [el('i'), el('i'), el('i'), el('span', { text: T.typing })]);
      msgs.appendChild(typingEl); msgs.scrollTop = msgs.scrollHeight;
    } else if (!on && typingEl) { typingEl.remove(); typingEl = null; }
  }

  function send(text) {
    text = (text || '').trim();
    if (!text || busy) return;
    busy = true; sendBtn.disabled = true;
    addMsg(text, 'user');
    input.value = ''; autosize();
    showTyping(true);
    var payload = { message: text, history: history.slice(-HISTORY_MAX) };
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (o) {
        showTyping(false);
        if (o.j && o.j.ok && o.j.text) {
          addMsg(o.j.text, 'bot');
          history.push({ role: 'user', text: text }, { role: 'model', text: o.j.text });
          if (history.length > HISTORY_MAX * 2) history = history.slice(-HISTORY_MAX * 2);
        } else {
          addMsg(o.status === 429 ? T.errRate : ((o.j && o.j.error) || T.errNet), 'err');
        }
      })
      .catch(function () { showTyping(false); addMsg(T.errNet, 'err'); })
      .then(function () { busy = false; sendBtn.disabled = false; input.focus(); });
  }

  function open() {
    isOpen = true; panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false');
    launch.setAttribute('aria-expanded', 'true'); bubble.classList.remove('show');
    if (!greeted) { greeted = true; addMsg(T.greet, 'bot'); }
    setTimeout(function () { input.focus(); }, 200);
  }
  function close() {
    isOpen = false; panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true');
    launch.setAttribute('aria-expanded', 'false'); launch.focus();
  }

  launch.addEventListener('click', function () { isOpen ? close() : open(); });
  bubble.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); send(input.value); }
  });
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(96, input.scrollHeight) + 'px'; }
  input.addEventListener('input', autosize);
  T.chips.forEach(function (q) {
    var b = el('button', { type: 'button', text: q });
    b.addEventListener('click', function () { send(q); });
    chips.appendChild(b);
  });

  // ── 런처 엠블럼 ──
  function initCharacter() {
    launch.innerHTML = '';
    var img = new Image();
    img.alt = ''; img.setAttribute('aria-hidden', 'true'); img.decoding = 'async';
    img.onerror = function () { launch.innerHTML = ''; launch.appendChild(el('div', { id: 'cw-fallback', 'aria-hidden': 'true', text: '國寶' })); };
    img.src = EMBLEM;
    launch.appendChild(img);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
