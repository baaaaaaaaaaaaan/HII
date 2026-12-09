const fs = require('fs');
const [src, dst] = process.argv.slice(2);
let s = fs.readFileSync(src, 'utf8');
const cnt = o => s.split(o).length - 1;
function rep(o, n, c = 1) {
  const k = cnt(o);
  if (k !== c) { console.error(`expected ${c}, found ${k}: ${o.slice(0, 70)}`); process.exit(1); }
  s = s.split(o).join(n);
}
rep('<a href="manual.html" target="_blank" style="background:#475569; color:white; border:none; border-radius:8px; padding:7px 14px; font-size:0.82rem; font-weight:700; cursor:pointer; text-decoration:none;">📖 사용설명서</a>', '');
rep('<div class="cart-badge" style="position:relative; z-index:2000;">', '<div class="cart-badge" style="display:none;">');
rep('<div class="main-tabs" style="position:relative; z-index:1500;">', '<div class="main-tabs" style="display:none;">');
const nl = String.fromCharCode(10);
const whMenu = `            <div class="dropdown-group-label">🏭 창고운임</div>${nl}            <div class="dropdown-item c-pt" onclick="selectOrigin('wh', '창고운임 (평택사무소)')">창고운임 (평택사무소)</div>${nl}`;
rep(whMenu, '', cnt(whMenu)); // 시기별 드롭다운마다 1개씩 (26년 8월·11월, 27년 1월 …)
rep('<span>📊 화주 제출용 견적 설정</span>', '<span>📊 최종 운임 계산</span>');
rep('<button class="copy-btn copy-btn-full" onclick="addToCart()" style="margin-top:8px; background:#166534; font-size:0.95rem;">🛒 견적 담기</button>', '');
rep('<td class="row-title">견적가<br>', '<td class="row-title">청구운임<br>');
rep('📝 적용 할증 상세내역 (견적가 기준)', '📝 적용 할증 상세내역 (청구운임 기준)', 2);
rep('견적 내용 복사', '운임 내용 복사', cnt('견적 내용 복사'));
rep('[ 운임 견적 안내 ]', '[ 운임 안내 ]');
rep("const qLabel = discount > 0 ? `견적가 (쉐어 ${discount}%)` : '견적가 (쉐어 0%)';", "const qLabel = '최종청구액';");
rep('${labelA} 견적가</div>', '${labelA} 최종청구액</div>');
rep('${labelB} 견적가</div>', '${labelB} 최종청구액</div>');
rep(`</style>${nl}    <link rel="apple-touch-icon"`, `        #m20, #m40 { display:none !important; }${nl}    </style>${nl}    <link rel="apple-touch-icon"`);
rep('<title>경평물류 안전운임 조회</title>', '<title>안전운임 계산기</title>');
rep('<h3 style="margin:0;">📊 경평물류 안전운임 조회</h3>', '<h3 style="margin:0;">📊 안전운임 계산기</h3>');
rep('견적가 사사오입', '최종운임 사사오입', cnt('견적가 사사오입'));
fs.writeFileSync(dst, s, 'utf8');
console.log('ok', s.length);
