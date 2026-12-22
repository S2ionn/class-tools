/* 판서 보드 (board.js) — 슬라이드 HTML 끝에 <script src=".../board.js"></script> 한 줄로 붙임
   필요한 페이지 전역: stage(슬라이드 담는 1280×720 div), slides(배열), cur(현재 번호), go(i), tg(cls),
   SS 또는 S(슬라이드 데이터 배열, slides와 같은 순서), #ui(버튼 자리: 왼쪽 아래 세로 줄이 됨, 판서 버튼은 오른쪽 아래 #penDock)
   기능: 펜·색연필·형광펜·지우개·레이저·도형, 굵기·색(직접 고르기), 되돌리기·다시 실행, 선 보정,
         꾹 누르면 직선·원·세모·네모로 정리, 빈 칠판, 같이 쓰기(PeerJS: 판서·슬라이드·해석/문법·퀴즈·커서·레이저 동기화) */
(()=>{
"use strict";
const VERSION = "2026-12-22-3";

/* ---------- 스타일 ---------- */
const CSS = `
@font-face{font-family:BdHyemin;src:local("IM_Hyemin-Regular"),url(https://s2ionn.github.io/class-tools/fonts/IM_Hyemin-Regular.woff2) format("woff2");font-weight:400}
@font-face{font-family:BdHyemin;src:local("IM_Hyemin-Bold"),url(https://s2ionn.github.io/class-tools/fonts/IM_Hyemin-Bold.woff2) format("woff2");font-weight:700}
@font-face{font-family:BdMiso;src:local("Dunggeunmiso-R"),url(https://s2ionn.github.io/class-tools/fonts/Dunggeunmiso-R.woff2) format("woff2");font-weight:400}
@font-face{font-family:BdMiso;src:local("Dunggeunmiso-B"),url(https://s2ionn.github.io/class-tools/fonts/Dunggeunmiso-B.woff2) format("woff2");font-weight:700}
@font-face{font-family:BdSsurround;src:local("Cafe24Ssurround"),url(https://s2ionn.github.io/class-tools/fonts/Cafe24Ssurround.woff2) format("woff2");font-weight:400 700}
#bd{position:absolute;top:0;left:0;width:1280px;height:720px;transform-origin:0 0;pointer-events:none;z-index:5}
#bd canvas{position:absolute;inset:0;width:1280px;height:720px}
#hlc{position:absolute;top:0;left:0;width:1280px;height:720px;transform-origin:0 0;pointer-events:none;z-index:5;mix-blend-mode:multiply}
#ink{touch-action:none}
html,body,#stage{touch-action:none}
.drawing #ink{pointer-events:auto;cursor:url(\"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27%3E%3Ccircle cx=%276%27 cy=%276%27 r=%273.2%27 fill=%27%231d2433%27 stroke=%27white%27 stroke-width=%271.4%27/%3E%3C/svg%3E\") 6 6, crosshair}
.drawing.er #ink{cursor:none}
.drawing.laser #ink{cursor:none}
#fx,#tip{pointer-events:none}
.rcur{position:absolute;left:0;top:0;display:none;pointer-events:none;transform:translate(-3px,-2px)}
.rcur svg{width:22px;height:22px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}
.rcur b{position:absolute;left:16px;top:16px;font:700 11px Body,"Malgun Gothic",sans-serif;color:#fff;background:#7c3aed;border-radius:6px;padding:1px 6px;white-space:nowrap}
.bar{position:fixed;bottom:10px;transform:scale(var(--bk,1));display:flex;align-items:center;gap:1px;z-index:9;background:rgba(29,36,51,.94);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:4px;box-shadow:0 8px 24px rgba(0,0,0,.28)}
#ui{left:12px;right:auto;flex-direction:column;align-items:stretch;transform-origin:left bottom;gap:1px;opacity:.55;transition:opacity .2s}
#ui.bar > button{width:auto!important;justify-content:center}
#ui .sep{width:auto;height:1px;margin:3px 4px}
#ui #coBtn span{display:none}
#ui .navrow{display:flex;gap:1px;align-items:center}
#ui > span:not(.sep){text-align:center;padding:2px 0!important}
#ui .navrow button.nav{flex:1;min-width:0}
#penDock{right:14px;left:auto;transform-origin:right bottom;gap:1px}
#penDock #penShow{display:none;width:12px;padding:0}
#penDock.hid{opacity:.45;padding:2px}
body:not(.drawing) #penDock.hid #penBtn,body:not(.drawing) #penDock.hid #penHide{display:none}
body:not(.drawing) #penDock.hid #penShow{display:inline-flex}
.drawing #penDock #penShow{display:none}
#penDock #penHide{width:20px;padding:0;justify-content:center;color:#7d8699}
#penDock #penHide svg,#penDock #penShow svg{width:13px;height:13px}
#ui:hover,.drawing #ui,#ui:has(.live){opacity:1}
#penDock.hid:hover{opacity:1}
#pen{right:14px;left:auto;display:none;z-index:10;transform-origin:right bottom}
#pen.lift{bottom:calc(16px + 44px*var(--bk,1))}
.drawing #pen{display:flex}
.bar button,#ui.bar button{display:inline-flex;align-items:center;gap:5px;height:32px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:#d5d9e2;font:600 13.5px Body,"Malgun Gothic",sans-serif;cursor:pointer;white-space:nowrap;transition:background .15s,color .15s}
.bar button:hover,#ui.bar button:hover{background:rgba(255,255,255,.1);color:#fff}
.bar button.ic,#ui.bar button.ic{width:32px;padding:0;justify-content:center}
.bar button.on,#ui.bar button.on{background:#fff;color:#1d2433}
.bar button.locked,#ui.bar button.locked{opacity:.35;cursor:not-allowed}
.bar svg{width:17px;height:17px;flex:none}
.bar .sep{width:1px;height:20px;background:rgba(255,255,255,.14);margin:0 3px}
/* 왼쪽 버튼 줄과 이전·다음 버튼은 작게 (2026-12-21) */
#ui.bar{padding:3px;border-radius:10px}
#ui.bar button,#penDock button.nav{height:26px;padding:0 7px;gap:4px;font-size:12px;border-radius:7px}
#ui.bar button.ic,#penDock button.nav{width:26px;padding:0;justify-content:center}
#ui.bar svg,#penDock button.nav svg{width:14px;height:14px}
#penDock .sep{height:16px}
#ui.bar #coBtn.live{background:#16a34a;color:#fff}
#ui .off{display:none}
.hideKo #koBtn .on-i,.hideNt #ntBtn .on-i{display:none}
.hideKo #koBtn .off,.hideNt #ntBtn .off{display:block}
.hideKo #ui #koBtn,.hideNt #ui #ntBtn{color:#7d8699}
#pen #colors,#pen #sizes{display:flex;gap:1px;align-items:center;padding:0 2px}
#sizeMenu{position:fixed;display:none;align-items:center;gap:8px;padding:6px 10px;z-index:12;transform:scale(var(--bk,1));transform-origin:left bottom}
#sizeMenu.open{display:flex}
#sizeMenu input{width:190px;height:22px;margin:0;accent-color:#fff;cursor:pointer}
#sizeMenu b{min-width:30px;text-align:right;color:#fff;font:600 13px Body,"Malgun Gothic",sans-serif}
#pen #sizes button.fn{width:64px;overflow:hidden;white-space:nowrap;padding:0 6px;color:#fff;font-size:15px}
/* 굵기 칸·색 칸은 막대 맨 끝에 두고 빈 자리를 두지 않음: 도구를 바꿔도 앞쪽 버튼들은 제자리 (2026-12-21) */
#pen button.c{width:20px;height:20px;padding:0;margin:0 2px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3);transition:transform .15s}
#pen button.c:hover{transform:scale(1.12)}
#pen button.c.on{box-shadow:0 0 0 2px #1d2433,0 0 0 3.5px #fff}
#pen .pick{position:relative;display:block;width:20px;height:20px;margin:0 2px;border-radius:50%;cursor:pointer;background:conic-gradient(#ff4d4d,#ffd84d,#5ee35e,#4dd8ff,#5b6bff,#e44dff,#ff4d4d);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35);transition:transform .15s}
#pen .pick:hover{transform:scale(1.12)}
#pen .pick input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0}
#pen button.s{width:28px;padding:0;justify-content:center}
#pen button.s.on{background:rgba(255,255,255,.16)}
#pen button.s i{display:block;border-radius:50%}
#shapeMenu,#eraseMenu,#moreMenu{position:fixed;display:none;gap:2px;padding:4px;z-index:12;transform:scale(var(--bk,1));transform-origin:left bottom}
#shapeMenu.open,#eraseMenu.open,#moreMenu.open{display:flex}
#selBar{position:fixed;left:0;top:0;bottom:auto;right:auto;display:none;gap:2px;padding:4px;z-index:12;transform:scale(var(--bk,1));transform-origin:left top;max-width:96vw}
#selBar.open{display:flex}
#selBar button.cand{max-width:170px;overflow:hidden;text-overflow:ellipsis}
#selBar button.on{background:#fff;color:#1d2433}
#selBar button.del{color:#ff9d9d}
#pen #sizes button.on2,#moreMenu button.on2,#moreBtn.on2{color:#7ee08a}
#moreBtn.rec,#recBtn.rec{color:#ff7b7b}
#tmr{position:fixed;display:none;flex-direction:column;gap:8px;z-index:12;width:236px;transform:scale(var(--bk,1));transform-origin:left bottom;background:#1d2433;color:#fff;border-radius:12px;padding:12px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:600 14px Body,"Malgun Gothic",sans-serif}
#tmr.open{display:flex}
#tmr .row{display:flex;gap:6px;align-items:center}
#tmr input{width:58px;font:700 22px Body,"Malgun Gothic",sans-serif;text-align:center;border:0;border-radius:8px;padding:4px 2px;background:#fff;color:#1d2433}
#tmr button{flex:1;font:600 13px Body,"Malgun Gothic",sans-serif;border:0;border-radius:8px;padding:8px 4px;cursor:pointer;background:#2e3546;color:#fff}
#tmr button.main{background:#e8633a}
#tmrShow{position:fixed;left:10px;top:8px;z-index:9;display:none;background:rgba(29,36,51,.88);color:#fff;font:700 28px/1 Consolas,"Malgun Gothic",monospace;padding:8px 14px;border-radius:10px;cursor:pointer;transform:scale(var(--bk,1));transform-origin:left top;font-variant-numeric:tabular-nums}
#tmrShow.pause{color:#c7ccd6}
#tmrShow.done{background:#dc2626}
#timerBtn.live{color:#7ee08a}
#tmr .tabs button{padding:6px 2px;background:none;color:#aab1c0}
#tmr .tabs button.on{background:#fff;color:#1d2433}
#tmr .pn{display:none;flex-direction:column;gap:8px}
#tmr .pn.on{display:flex}
#tmr .big,#recBox .big{font:700 30px/1.2 Consolas,"Malgun Gothic",monospace;text-align:center;font-variant-numeric:tabular-nums}
#tmr .st{font-size:13px;color:#c7ccd6}
#tmr .pm label{flex:1;display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:13px}
#tmr .pm input{width:46px;font-size:17px}
#swLaps{max-height:120px;overflow:auto;font:500 13px/1.6 Consolas,"Malgun Gothic",monospace;color:#c7ccd6}
#swLaps div{display:flex;justify-content:space-between}
#tmrShow.rest{background:rgba(22,120,84,.92)}
#recBox{position:fixed;display:none;flex-direction:column;gap:8px;z-index:12;width:300px;transform:scale(var(--bk,1));transform-origin:left bottom;background:#1d2433;color:#fff;border-radius:12px;padding:12px;font:600 14px Body,"Malgun Gothic",sans-serif}
#recBox.open{display:flex}
#recBox .row{display:flex;gap:6px}
#recBox button{flex:1;font:600 13px Body,"Malgun Gothic",sans-serif;border:0;border-radius:8px;padding:8px 6px;cursor:pointer;background:#2e3546;color:#fff}
#recBox button.main{background:#e5322d}
#recBox button.x{position:absolute;right:8px;top:8px;flex:none;background:none;padding:2px 6px;color:#9aa1b0}
#recBox button.arm{background:#e5322d}
#recBox audio{display:none;width:100%;height:36px}
#recBox audio.on{display:block}
#recList{max-height:190px;overflow:auto;display:flex;flex-direction:column;gap:6px}
#recList .it{display:flex;gap:4px;align-items:center;font-size:12.5px;border-top:1px solid #333b4e;padding-top:6px}
#recList .it span{flex:1;min-width:0;line-height:1.35}
#recList .it button{flex:none;padding:6px 8px;font-size:12px}
#recShow{position:fixed;left:50%;top:44px;margin-left:-60px;z-index:9;display:none;background:rgba(229,50,45,.92);color:#fff;font:700 16px/1 Consolas,"Malgun Gothic",monospace;padding:7px 12px;border-radius:9px;cursor:pointer;font-variant-numeric:tabular-nums}
#recShow.pause{background:rgba(29,36,51,.88)}
#bd button.bd-txx{position:absolute;pointer-events:auto;z-index:4;width:26px;height:26px;margin:0;padding:0;border:0;border-radius:50%;background:#e5322d;color:#fff;font:700 16px/26px "Malgun Gothic",sans-serif;text-align:center;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.3)}
#bd textarea.bd-tx{position:absolute;pointer-events:auto;margin:0;padding:0 2px;border:1px dashed #2563eb;background:rgba(255,255,255,.75);outline:none;resize:none;overflow:hidden;white-space:pre;line-height:1.25;min-width:60px;z-index:3}
#cover{position:absolute;left:0;width:1280px;bottom:0;display:none;pointer-events:auto;touch-action:none;cursor:ns-resize;background:#eef0f3;border-top:3px solid #8b93a3}
#cover.on{display:block}
.inkOff #ink,.inkOff #hlc,.inkOff #tip{opacity:0}
#pen button.on2{color:#7ee08a}
#co{position:fixed;left:var(--col,14px);bottom:10px;transform:scale(var(--bk,1));transform-origin:left bottom;width:300px;display:none;flex-direction:column;gap:10px;z-index:11;background:#1d2433;color:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:500 14px Body,"Malgun Gothic",sans-serif}
#co.open{display:flex}
#co .row{display:flex;gap:6px}
#co button{font:600 13px Body,"Malgun Gothic",sans-serif;border:0;border-radius:10px;padding:9px 10px;cursor:pointer;background:#2e3546;color:#fff;flex:1}
#co button.main{background:#e8633a}
#co button.on{background:#fff;color:#1d2433}
#co button:disabled{opacity:.45;cursor:not-allowed}
#co input{flex:1;min-width:0;font:700 17px Body,"Malgun Gothic",sans-serif;letter-spacing:.03em;border:0;border-radius:10px;padding:7px 12px;background:#fff;color:#1d2433}
#co .code{font:800 28px Title,Body,sans-serif;letter-spacing:.04em;text-align:center;background:#2e3546;border-radius:10px;padding:6px 0}
#co .st{font-size:13px;color:#c7ccd6;line-height:1.45}
#co .st b{color:#7ee08a}
#co .x{position:absolute;right:10px;top:6px;background:none;flex:none;padding:4px 6px;font-size:16px;color:#9aa1b0}
#bdToast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:20;background:#1d2433;color:#fff;font:600 14px Body,"Malgun Gothic",sans-serif;padding:9px 16px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.3);opacity:0;transition:opacity .25s;pointer-events:none}
#bdToast.show{opacity:1}
.slide.blank{background-color:#fff;background-image:linear-gradient(#eef1f6 1px,transparent 1px),linear-gradient(90deg,#eef1f6 1px,transparent 1px);background-size:40px 40px}
.slide.blank .bk{position:absolute;left:28px;top:20px;font:700 15px Body,"Malgun Gothic",sans-serif;color:#9aa1b0;display:flex;gap:10px;align-items:center}
#ui.bar #unblankBtn.arm{background:#e5322d;color:#fff}
#helpBtn{position:fixed;right:8px;top:8px;width:18px;height:18px;padding:0;border:0;border-radius:50%;background:rgba(29,36,51,.6);color:#fff;font:700 11px/18px Body,"Malgun Gothic",sans-serif;text-align:center;cursor:pointer;z-index:9;opacity:.35;transition:opacity .2s}
#helpBtn:hover{opacity:1}
#zoomBtn{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:9;border:0;border-radius:6px;background:rgba(29,36,51,.82);color:#fff;font:500 13px Body,"Malgun Gothic",sans-serif;padding:5px 11px;cursor:pointer}
#zoomBtn b{font-weight:700;margin-right:7px}
#help{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(10,14,22,.5);z-index:30}
#help.open{display:flex}
#help .box{position:relative;width:min(580px,92vw);max-height:86vh;overflow:auto;background:#fff;color:#1d2433;border-radius:16px;padding:22px 26px 18px;font:500 14px/1.6 Body,"Malgun Gothic",sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.35)}
#help h3{font:400 20px Title,Body,"Malgun Gothic",sans-serif;margin-bottom:4px}
#help h4{font-weight:800;font-size:14px;margin:12px 0 3px;color:#e8633a}
#help ul{padding-left:18px}
#help li{margin:2px 0}
#help kbd{font:700 11.5px Consolas,monospace;background:#eef0f4;border:1px solid #d9dde5;border-bottom-width:2px;border-radius:4px;padding:0 5px}
#help .x{position:absolute;right:12px;top:10px;border:0;background:none;font-size:18px;color:#9aa1b0;cursor:pointer}
#saveAsk{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(10,14,22,.5);z-index:31}
#saveAsk.open{display:flex}
#saveAsk .box{position:relative;width:min(440px,92vw);background:#fff;color:#1d2433;border-radius:16px;padding:22px 24px 18px;font:500 14px/1.6 Body,"Malgun Gothic",sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.35)}
#saveAsk h3{font:400 20px Title,Body,"Malgun Gothic",sans-serif;margin-bottom:6px}
#saveAsk .st2{color:#5b6475;font-size:13.5px}
#saveAsk .fmt{display:flex;gap:4px;margin:8px 0 10px;padding:4px;background:#eef0f4;border-radius:10px}
#saveAsk .fmt button{flex:1;font:700 14px Body,"Malgun Gothic",sans-serif;border:0;border-radius:7px;padding:8px;cursor:pointer;background:none;color:#5b6475}
#saveAsk .fmt button.on{background:#1d2433;color:#fff}
#saveAsk .row2{display:flex;flex-direction:column;gap:8px;margin-top:14px}
#saveAsk .row2 button{font:700 14px Body,"Malgun Gothic",sans-serif;border:0;border-radius:10px;padding:11px;cursor:pointer;background:#eef0f4;color:#1d2433}
#saveAsk .row2 button.main{background:#e8633a;color:#fff}
#saveAsk .x{position:absolute;right:12px;top:10px;border:0;background:none;font-size:18px;color:#9aa1b0;cursor:pointer}
img.bd-print{display:none}
@media print{img.bd-print{display:block;position:absolute;left:0;top:0;width:1280px;height:720px;z-index:50;pointer-events:none}img.bd-print.hl{z-index:49;mix-blend-mode:multiply}.slide.bd-noprint{display:none!important}#saveAsk{display:none!important}}

@media print{#bd,#hlc,#cover,#pen,#co,#tmr,#tmrShow,#shapeMenu,#eraseMenu,#moreMenu,#selBar,#recBox,#recShow,#sizeMenu,#bdToast,#ui,#penDock,#helpBtn,#zoomBtn,#help,#saveAsk{display:none!important}}
`;
document.head.insertAdjacentHTML("beforeend", `<style>${CSS}</style>`);

/* ---------- 아이콘 ---------- */
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  prev: ic('<path d="M15 18l-6-6 6-6"/>'), next: ic('<path d="M9 18l6-6-6-6"/>'),
  pen: ic('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
  pc: ic('<path d="M21.2 6.8a2.8 2.8 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8l-1.3 4.4a.5.5 0 0 0 .6.6l4.4-1.3a2 2 0 0 0 .8-.5Z"/><path d="M15 5l4 4"/>'),
  hl: ic('<path d="M9 11l-6 6v3h9l3-3"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>'),
  mm: ic('<rect x="3" y="8" width="18" height="8" rx="1.5" fill="currentColor" stroke="none" opacity=".85"/><path d="M3 20h18"/>'),
  er: ic('<path d="M7 21l-4.3-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L11 21"/><path d="M22 21H7"/><path d="M5 11l9 9"/>'),
  se: ic('<path d="M7 21l-4.3-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L11 21"/><path d="M5 11l9 9"/><path d="M13.5 21c1.4-1.6 2.8-1.6 4.2 0s2.8 1.6 4.3 0"/>'),   /* 획 지우개: 지우개 + 아래 구불구불한 선 */
  laser: ic('<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
  line: ic('<path d="M5 19L19 5"/>'), circle: ic('<circle cx="12" cy="12" r="8"/>'), tri: ic('<path d="M12 4l9 16H3Z"/>'),
  heart: ic('<path d="M12 20.5C9 18.4 2.5 14 2.5 8.6 2.5 5.5 4.8 3.5 7.4 3.5c2 0 3.6 1.2 4.6 3 1-1.8 2.6-3 4.6-3 2.6 0 4.9 2 4.9 5.1 0 5.4-6.5 9.8-9.5 11.9Z"/>'),
  star: ic('<path d="M12 2.5 17.8 20.5 2.6 9.4h18.8L6.2 20.5Z"/>'),
  undo: ic('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: ic('<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  text: ic('<path d="M5 7V5h14v2"/><path d="M12 5v14"/><path d="M9 19h6"/>'),
  lasso: ic('<ellipse cx="12" cy="10" rx="8" ry="6" stroke-dasharray="3 2.5"/><path d="M8.5 15.2c-1.2 1.8-.4 4 1.8 4.8"/>'),
  note: ic('<path d="M4 4h16v10l-6 6H4Z"/><path d="M20 14h-6v6"/>'),
  more: ic('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'),
  mic: ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>'),
  cover: ic('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16"/><path d="M8 7h8"/>'),
  timer: ic('<circle cx="12" cy="14" r="8"/><path d="M12 10v4l2.5 2"/><path d="M9 2h6"/><path d="M12 2v4"/>'),
  trash: ic('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  users: ic('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  eye: ic('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  eyeoff: ic('<path d="M10.7 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M2 2l20 20"/>'),
  full: ic('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>'),
  pdf: ic('<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>'),
  board: ic('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M12 8v6M9 11h6"/>'),
};
const eyes = () => I.eye.replace("<svg ", '<svg class="on-i" ') + I.eyeoff.replace("<svg ", '<svg class="off" ');

/* ---------- 화면 요소 만들기 ---------- */
const $ = id => document.getElementById(id);
document.body.insertAdjacentHTML("beforeend", `
<div id="bd"><canvas id="ink" width="2560" height="1440"></canvas><canvas id="tip" width="2560" height="1440"></canvas><canvas id="fx" width="2560" height="1440"></canvas>
  <div class="rcur" id="rcur"><svg viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7Z" fill="#7c3aed" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><b>상대</b></div></div>
<div id="pen" class="bar">
  <button class="ic" id="clearBtn" title="이 장 모두 지우기 (Delete)">${I.trash}</button>
  <button class="ic" id="hideBtn" title="필기 잠깐 숨기기 (H)">${I.eye}</button>
  <button class="ic" id="moreBtn" title="타이머, 녹음, 가리개">${I.more}</button>
  <span class="sep" id="szSep"></span><span id="sizes"></span><span class="sep"></span><span id="colors"></span>
  <span class="sep"></span>
  <button class="ic" data-t="laser" title="레이저 포인터 (L)">${I.laser}</button>
  <button class="ic" data-t="nt" title="포스트잇 (B)">${I.note}</button>
  <button class="ic" data-t="tx" title="글자 넣기 (X)">${I.text}</button>
  <button class="ic" data-t="shape" id="shapeBtn" title="도형">${I.circle}</button>
  <button class="ic" data-t="ls" title="올가미 (O): 둘러 골라 옮기기, 크기, 글자로 바꾸기, 수식 계산">${I.lasso}</button>
  <span class="sep"></span>
  <button class="ic" data-t="mm" title="암기펜: 칠한 곳을 가리고, 콕 누르면 보였다 가렸다 (M)">${I.mm}</button>
  <button class="ic" data-t="pc" title="색연필">${I.pc}</button>
  <button class="ic" data-t="hl" title="형광펜 (곧은 선)">${I.hl}</button>
  <button class="ic on" data-t="pen" title="펜">${I.pen}</button>
  <button class="ic" id="eraseBtn" title="지우개 — 눌러서 종류 고르기 (E)">${I.er}</button>
  <button class="ic" id="undoBtn" title="되돌리기 (Ctrl+Z)">${I.undo}</button>
  <button class="ic" id="redoBtn" title="다시 실행 (Ctrl+Y)">${I.redo}</button>
</div>
<div id="tmr">
  <div class="row tabs"><button data-mode="timer">타이머</button><button data-mode="sw">스톱워치</button><button data-mode="pm">뽀모도로</button></div>
  <div class="pn" data-pn="timer">
    <div class="row"><input id="tmM" type="number" min="0" max="99" inputmode="numeric"><span>분</span><input id="tmS" type="number" min="0" max="59" inputmode="numeric"><span>초</span></div>
    <div class="row"><button data-tm="60">1분</button><button data-tm="180">3분</button><button data-tm="300">5분</button><button data-tm="600">10분</button></div>
  </div>
  <div class="pn" data-pn="sw"><div class="big" id="swBig">0:00.0</div><div id="swLaps"></div></div>
  <div class="pn" data-pn="pm">
    <div class="row pm"><label>집중 <input id="pmF" type="number" min="1" max="99"></label><label>쉬기 <input id="pmR" type="number" min="1" max="60"></label></div>
    <div class="row pm"><label>횟수 <input id="pmN" type="number" min="1" max="12"></label><label>긴 쉬기 <input id="pmL" type="number" min="1" max="60"></label></div>
    <div class="st" id="pmSt"></div>
  </div>
  <div class="row"><button class="main" id="tmGo">시작</button><button id="tmLap">구간</button><button id="tmSkip">다음으로</button><button id="tmReset">처음으로</button></div>
</div>
<div id="recBox">
  <button class="x" id="recX" title="닫기">✕</button>
  <div class="big" id="recTime">0:00</div>
  <div class="row"><button class="main" id="recGo">녹음 시작</button><button id="recPause">잠깐 멈춤</button></div>
  <audio id="recAu" controls preload="metadata"></audio>
  <div id="recList"></div>
</div>
<div id="recShow" title="녹음"></div>
<div id="tmrShow" title="타이머"></div>
<div id="sizeMenu" class="bar"><input id="szR" type="range" title="굵기"><b id="szV"></b></div>
<div id="moreMenu" class="bar">
  <button id="timerBtn" title="타이머, 스톱워치, 뽀모도로 (T)">${I.timer}<span>타이머</span></button>
  <button id="recBtn" title="녹음 (R)">${I.mic}<span>녹음</span></button>
  <button id="coverBtn" title="가리개 (C): 끌어서 조금씩 보여 주기">${I.cover}<span>가리개</span></button>
</div>
<div id="selBar" class="bar"></div>
<div id="eraseMenu" class="bar">
  <button data-em="er" title="문지른 곳만 지워요 (E)">${I.er}<span>지우개</span></button>
  <button data-em="se" title="닿은 선을 통째로 지워요 (S)">${I.se}<span>획 지우개</span></button>
</div>
<div id="shapeMenu" class="bar">
  <button class="ic" data-shape="line" title="직선 (가로·세로로 맞춤, 꾹 누른 뒤 움직이면 자유 각도)">${I.line}</button>
  <button class="ic" data-shape="circle" title="원">${I.circle}</button>
  <button class="ic" data-shape="tri" title="세모">${I.tri}</button>
  <button class="ic" data-shape="heart" title="하트">${I.heart}</button>
  <button class="ic" data-shape="star" title="별">${I.star}</button>
</div>
<div id="co">
  <button class="x" id="coX" title="닫기">✕</button>
  <b style="font-size:16px">같이 쓰기</b>
  <div class="st">같은 링크를 연 두 사람의 판서, 슬라이드, 해석·문법 가리기, 퀴즈 정답이 실시간으로 맞춰져요.</div>
  <div id="coIdle">
    <div class="st" style="margin-bottom:6px">방 이름 (영어·숫자)</div>
    <div class="row"><input id="coIn" maxlength="16" placeholder="예: dahyun" autocomplete="off"><button class="main" id="coGo" style="flex:none;padding:9px 16px">시작</button></div>
  </div>
  <div id="coOn" style="display:none">
    <div class="code" id="coCode"></div>
    <div class="st" id="coSt" style="margin-top:8px"></div>
    <div id="coLock" style="margin-top:10px">
      <div class="st" style="margin-bottom:6px">슬라이드 넘기기</div>
      <div class="row"><button data-lock="both">둘 다</button><button data-lock="me">나만</button></div>
      <div class="st" id="coLockSt" style="margin-top:6px"></div>
    </div>
    <div class="row" style="margin-top:10px"><button class="main" id="coCopy">수업방에 올릴 링크 복사</button></div>
    <div class="st" style="margin-top:8px">이 링크를 수업방에 한 번 올려 두면, 선생님과 학생이 언제 들어오든 자동으로 연결돼요.</div>
    <div class="row" style="margin-top:8px"><button id="coLeave">나가기</button></div>
  </div>
</div>
<div id="bdToast"></div>
<button id="helpBtn" title="판서 사용설명서 (?)">?</button>
<button id="zoomBtn" title="원래 크기로 (0)" style="display:none"></button>
<div id="help"><div class="box">
  <button class="x" id="helpX" title="닫기">✕</button>
  <h3>판서 사용설명서</h3>
  <h4>시작</h4>
  <ul><li>오른쪽 아래 <b>판서</b> 버튼 또는 <kbd>P</kbd>로 켜고 끄기, <kbd>Esc</kbd>로 끄기. 판서 버튼 옆 작은 화살표로 판서 버튼을 숨기고, 남은 가는 손잡이를 누르면 다시 보여요 (숨겨도 <kbd>P</kbd>로 켜져요)</li>
  <li>펜과 마우스로만 써져요. 손가락·손바닥이 닿아도 그려지지 않아요</li></ul>
  <h4>도구 (오른쪽 아래 막대)</h4>
  <ul><li><b>펜</b> 매끈한 선 · <b>색연필</b> 크레용 느낌, 펜을 세게 누르면 진하게</li>
  <li><b>형광펜</b> 곧은 선, 거의 수평이면 딱 수평 · <b>지우개</b> <kbd>E</kbd> — 지우개 버튼을 누르면 <b>지우개</b>(문지른 곳만) / <b>획 지우개</b>(<kbd>S</kbd>, 닿은 선을 통째로) 고르기. 크기는 점 크기 버튼</li>
  <li><b>판서 중 버튼</b> 판서를 켠 채로도 슬라이드 안의 버튼(정답 등)을 콕 찍으면 눌려요. 끌면 그대로 그려져요</li>
  <li><b>펜 지우개</b> 펜 뒤쪽 지우개나 옆 버튼을 누르면 바로 지우개(쓰는 도중에도), 펜을 떼면 원래 쓰던 도구로 (지우개 종류는 지우개 버튼에서 고른 것)</li>
  <li><b>암기펜</b> <kbd>M</kbd> 외울 곳을 칠하면 가려져요. 칠한 곳을 콕 누르면 보였다 가렸다 (판서를 끈 채로도). 색은 동그라미에서 고르기</li>
  <li><b>글자</b> <kbd>X</kbd> 누른 자리에 글자를 쳐요. <kbd>Enter</kbd>로 넣기(줄 바꿈은 <kbd>Shift</kbd>+<kbd>Enter</kbd>), <kbd>Esc</kbd>로 취소. 색은 펜 색, 크기는 점 크기 버튼, 굵기는 <b>가</b> 버튼(누를 때마다 보통 → 굵게 → 아주 굵게, 마지막 굵기 기억). 글꼴은 굵기 옆 글꼴 이름 버튼으로(누를 때마다 혜민 → 미소 → 써라운드 → 고딕 → 슬라이드 글꼴), 처음엔 혜민체. 이미 넣은 글자를 글자 도구로 누르면 다시 고칠 수 있어요(칸 오른쪽 위 빨간 <b>×</b>를 누르거나 내용을 다 지우고 <kbd>Enter</kbd>면 그 글자가 지워짐). 칸이 열려 있는 동안 색·크기·굵기·글꼴 버튼을 누르면 그 글자에 바로 바뀌어요</li>
  <li><b>올가미</b> <kbd>O</kbd> 필기를 둘러 고르면 파란 점선 상자와 메뉴가 나와요. 상자를 끌면 옮기고, 오른쪽 아래 네모를 끌면 크기, <kbd>Delete</kbd>로 지우기</li>
  <li><b>글자로</b> 고른 필기를 글자로 바꿔요. 잘못 읽었으면 옆에 나온 다른 후보를 누르거나 글자 도구로 고쳐요. <b>글꼴</b>에서 글꼴을 바꾸고, 되돌리기 한 번이면 원래 필기로 돌아와요</li>
  <li><b>수식으로, 계산</b> 고른 필기를 분수·지수·근호가 있는 수식으로 바꾸거나 답까지 구해요. 사칙연산, 거듭제곱, 제곱근, 식 간단히 하기, 일차·이차방정식. 잘못 읽은 수식은 글자 도구로 눌러 <kbd>1/2+√(9)×2^3</kbd>처럼 고쳐요</li>
  <li>글자·수식으로 바꿀 때는 고른 필기의 선 모양을 구글 필기 인식으로 보내요. 인터넷이 있어야 돼요</li>
  <li><b>포스트잇</b> <kbd>B</kbd> 빈 곳을 누르면 붙고 바로 글을 칠 수 있어요. 비워 두고 펜으로 써도 돼요. 끌면 위에 쓴 필기와 같이 옮겨지고, 콕 누르면 글을 고쳐요. × 로 떼기</li>
  <li><b>필기 숨기기</b> <kbd>H</kbd> 눈 버튼으로 필기를 잠깐 감췄다 다시 보이기 (지워지지 않아요)</li>
  <li><b>가리개</b> <kbd>C</kbd> 슬라이드 아래쪽을 판으로 덮어요. 판을 끌어 내리면 조금씩 보여요 (판서를 끈 채로도)</li>
  <li><b>타이머</b> <kbd>T</kbd> 점 세 개 버튼 안에 있어요. <b>타이머</b>(분·초 또는 1·3·5·10분), <b>스톱워치</b>(구간 기록), <b>뽀모도로</b>(집중과 쉬기가 저절로 이어지고 시간과 횟수를 바꿀 수 있어요). 왼쪽 위 시간을 누르면 멈춤·처음으로 (같이 쓰기 상대 화면에도 보여요)</li>
  <li><b>녹음</b> <kbd>R</kbd> 점 세 개 버튼 안에 있어요. 녹음하는 동안 화면을 넘기고 필기해도 돼요. 끝낸 녹음은 이 기기에만 남고, 목록에서 듣기·파일로 저장·삭제(두 번 누르기)</li>
  <li><b>레이저</b> <kbd>L</kbd> 평소엔 빨간 점이 커서 대신 따라다니고, 누르고 움직이면 꼬리가 생겨요 (상대 화면에도 보여요)</li>
  <li><b>도형</b> 직선·원·세모·하트·별 — 끌어서 그려요. 색연필로 쓰면 손으로 그린 느낌</li>
  <li>색: 동그라미 / 무지개 동그라미로 아무 색이나 · 굵기: 점 크기 버튼. 고른 점을 한 번 더 누르면 막대가 나와 굵기를 마음대로 바꿔요(다음에 열어도 그대로)</li>
  <li><b>파선, 점선</b> 굵기 옆 선 버튼을 누를 때마다 실선, 파선, 점선. 펜·색연필·도형에 모두 돼요</li>
  <li>무지개로 고른 색은 펜·색연필·형광펜·암기펜마다 동그라미로 남고, 마지막에 쓴 색과 함께 이 기기에 저장돼요</li></ul>
  <h4>꾹 누르기</h4>
  <ul><li>크게 그리다가 멈추고 꾹 누르고 있으면 반듯하게(글씨 크기의 획은 그대로 둬요): 선 → 직선, 대충 그린 동그라미·세모·네모 → 반듯한 모양</li>
  <li>직선은 웬만하면 가로·세로로 맞춰져요. 다른 각도는 <b>꾹 누른 뒤 움직이기</b></li>
  <li>글자 밑에 가로선을 그으면 글자 바로 밑에 붙어요 (밑줄)</li></ul>
  <h4>저장</h4>
  <ul><li>왼쪽 아래 버튼 줄의 저장(↓) 버튼 → <b>PDF</b> 또는 <b>사진</b>을 고르고 <b>지금 장 / 필기한 장만 / 전체 슬라이드</b>. PDF는 인쇄 창에서 대상을 "PDF로 저장"으로, 사진은 한 장이면 PNG, 여러 장이면 압축 파일 하나로 받아져요</li>
  <li>필기는 이 기기(브라우저)에 슬라이드마다 저장돼요. 창을 닫거나 새로고침해도, 다음에 같은 링크로 열면 그대로 있어요. 같이 쓰기 방 링크(?room=방이름)로 열면 필기가 인터넷에도 저장돼서, 다른 기기에서 같은 방 링크로 열어도 그대로 있어요</li>
</ul>
  <h4>고치기</h4>
  <ul><li>되돌리기 <kbd>Ctrl</kbd>+<kbd>Z</kbd> · 다시 실행 <kbd>Ctrl</kbd>+<kbd>Y</kbd> · 이 장 모두 지우기 휴지통 / <kbd>Delete</kbd></li>
  <li>되돌리기는 내가 한 일만 하나씩 돌려요 — 내가 그은 선, 획 지우개로 지운 선, 모두 지우기</li></ul>
  <h4>슬라이드</h4>
  <ul><li>넘기기 <kbd>←</kbd> <kbd>→</kbd>, 손가락으로 옆으로 쓸기, 아래 양쪽 구석의 화살표 · 해석 숨기기 <kbd>K</kbd> · 문법 숨기기 <kbd>N</kbd> · 전체화면 <kbd>F</kbd></li>
  <li><b>확대</b> 두 손가락으로 벌리기, <kbd>Ctrl</kbd>+휠, <kbd>+</kbd> <kbd>-</kbd>. 확대한 채로 두 손가락이나 휠로 옮기기(판서를 끄면 한 손가락·마우스로 끌어도 돼요). 위쪽 "원래 크기" 또는 <kbd>0</kbd>으로 돌아오기, 장을 넘겨도 돌아와요</li>
  <li><b>빈 칠판</b> 칠판 버튼 → 지금 장 다음에 빈 장 추가. 지울 때는 "칠판 지우기"를 두 번</li></ul>
  <h4>같이 쓰기 (온라인 과외)</h4>
  <ul><li>같이 쓰기 → 방 이름 → 시작 → <b>수업방에 올릴 링크 복사</b> → 수업방에 붙여 넣기. 둘 다 그 링크로 들어오면 자동 연결</li>
  <li>판서·슬라이드·해석/문법 가리기·퀴즈 정답·레이저·상대 커서가 맞춰져요</li>
  <li>연결되면 <b>슬라이드 넘기기 [둘 다] [나만]</b> — 선생님이 먼저 "나만"을 누르면 학생은 못 넘겨요</li></ul>
</div></div>
<div id="saveAsk"><div class="box">
  <button class="x" id="saveX" title="닫기">✕</button>
  <h3>저장</h3>
  <div class="fmt"><button data-fmt="pdf">PDF</button><button data-fmt="png">사진</button></div>
  <p class="st2" id="saveHow">인쇄 창이 열리면 <b>대상</b>을 <b>PDF로 저장</b>으로 고르고 저장을 누르세요.</p>
  <div class="row2">
    <button data-save="cur">지금 장</button>
    <button data-save="ink">필기한 장만</button>
    <button data-save="all">전체 슬라이드</button>
  </div>
</div></div>`);
const ui = $("ui");
ui.className = "bar";
ui.innerHTML = `
  <button id="unblankBtn" title="이 빈 칠판 지우기" style="display:none">${I.trash}<span>칠판 지우기</span></button>
  <button class="ic" id="pdfBtn" title="저장 (PDF, 사진)">${I.pdf}</button>
  <button id="coBtn" title="같이 쓰기">${I.users}<span>같이 쓰기</span></button>
  <button class="ic" id="blankBtn" title="다음에 빈 칠판 추가">${I.board}</button>
  <button class="ic" id="fsBtn" title="전체화면 (F)">${I.full}</button>
  <span class="sep"></span>
  <button id="ntBtn" title="문법 보이기/숨기기 (N)">${eyes()}<span>문법</span></button>
  <button id="koBtn" title="해석 보이기/숨기기 (K)">${eyes()}<span>해석</span></button>
  <span class="sep"></span>
  <div class="navrow"><button class="ic nav" id="prevBtn" title="이전 (←)">${I.prev}</button><button class="ic nav" id="nextBtn" title="다음 (→)">${I.next}</button></div>`;
/* 판서 버튼은 오른쪽 아래 구석에 따로 (다른 버튼이 생기거나 없어져도 자리 그대로). 옆 작은 버튼으로 숨기고, 숨기면 가는 손잡이만 남음 */
const CHEV = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
document.body.insertAdjacentHTML("beforeend", `<div id="penDock" class="bar"><button class="ic nav" id="prevBtn2" title="이전 (←)">${I.prev}</button><button class="ic nav" id="nextBtn2" title="다음 (→)">${I.next}</button><span class="sep"></span><button id="penShow" title="판서 버튼 보이기">${CHEV("M15 6l-6 6 6 6")}</button><button id="penHide" title="판서 버튼 숨기기">${CHEV("M9 6l6 6-6 6")}</button><button id="penBtn" title="판서 (P)">${I.pen}<span>판서</span></button></div>`);
const penHid = on => { $("penDock").classList.toggle("hid", on); try{ localStorage.setItem("boardPenHid", on ? "1" : ""); }catch(e){} setTimeout(uiScale, 0); };
$("penHide").onclick = ()=>penHid(true); $("penShow").onclick = ()=>penHid(false);
try{ if(localStorage.getItem("boardPenHid")) $("penDock").classList.add("hid"); }catch(e){}
/* 페이지가 나중에 이전·다음 옆에 붙인 것은 밖으로: 버튼(목록 등)은 세로 줄 안, 글자(쪽 번호 등)는 이전·다음 바로 위 */
new MutationObserver(()=>{ const nr = ui.querySelector(".navrow"); if(!nr) return;
  [...nr.children].filter(e=>!e.classList.contains("nav")).forEach(e=>ui.insertBefore(e, e.tagName==="BUTTON" ? ($("ntBtn") || nr) : nr)); }).observe(ui, {childList:true, subtree:true});

let toastT = 0;
function toast(msg){ const t = $("bdToast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove("show"), 2200); }

/* ---------- 페이지와 연결 ---------- */
const bd = $("bd"), ink = $("ink"), ctx = ink.getContext("2d"), fx = $("fx"), fctx = fx.getContext("2d");
const tip = $("tip"), tctx = tip.getContext("2d");   /* 긋는 중인 내 획의 끝부분만 매번 새로 그리는 얇은 판 (아래 '긋는 중 빠르게 그리기') */
/* 판서 판 해상도: 슬라이드 1px당 화면 점 수(RES). 예전엔 늘 2배(2560×1440)였는데, 그램 16인치(2880×1800)처럼 화면이 더 촘촘하면
   2배 판을 늘려 보여 줘서 선이 살짝 흐렸음 → 화면에 맞춰 2~2.5배(그램은 2.25배 = 2880×1620, 화면 점과 1:1) */
let RES = 2;
/* 형광펜은 글자 뒤에 칠한 것처럼: 판서 판(#bd) 밖에 따로 둔 캔버스에 그리고 곱하기(multiply)로 섞음.
   #bd 안에 두면 #bd가 따로 겹을 이뤄 슬라이드 글자와 섞이지 않음. 크기·위치(transform)는 #bd를 그대로 따라감 */
const hlc = document.createElement("canvas"); hlc.id = "hlc"; hlc.width = ink.width; hlc.height = ink.height; bd.before(hlc);
const hctx = hlc.getContext("2d");
/* 형광펜이 없는 장에서는 형광펜 판을 숨김(hlUse): 화면 전체 크기의 겹, 그것도 곱하기로 섞는 겹이 하나 줄어
   그래픽 가속이 꺼진 브라우저에서 글씨 쓸 때 화면이 훨씬 덜 밀림(그램 크롬, 가속 끔: 초당 7장 → 20장) */
let hlUse = false;
const hlSync = () => { hlc.style.transform = bd.style.transform; hlc.style.willChange = bd.style.willChange; hlc.style.display = hlUse ? bd.style.display : "none"; };
new MutationObserver(hlSync).observe(bd, {attributes:true, attributeFilter:["style"]}); hlSync();
const data = () => typeof SS !== "undefined" ? SS : S;           /* 슬라이드 데이터 (slides와 같은 순서) */
/* 확대: 페이지가 화면에 맞춘 크기(BASE) 위에 배율·이동(ZM)을 얹음. 판서 좌표는 슬라이드 기준(1280×720)이라 확대해도 그대로 맞음.
   두 손가락 벌리기·끌기, Ctrl+휠(노트북 터치패드 벌리기), + - 0 키. 확대 중 휠은 이동, 판서를 끄면 한 손가락·마우스로 끌어도 이동. 장을 넘기면 원래 크기.
   부드럽게: 손가락 움직임은 한 화면(프레임)에 한 번만 반영, 움직이는 동안만 will-change로 그림을 통째로 옮기고 멈추면 다시 선명하게, 휠·키·버튼은 짧게 미끄러지듯 */
const ZMAX = 8;                                   /* 최대 8배 */
let BASE = new DOMMatrix(), baseStr = "", zSet = "", ZM = {s:1, x:0, y:0}, pinch = null, lastPen = 0;
function readBase(){ const t = stage.style.transform; if(t && t!==zSet){ baseStr = t; try{ BASE = new DOMMatrix(t); }catch(e){ BASE = new DOMMatrix(); } } }
let zPct = -1;
function applyZoom(){
  const b = BASE, s = ZM.s;
  if(s===1){ ZM.x = ZM.y = 0; stage.style.transform = baseStr; }
  else {
    const L = b.e, T = b.f, R = L + 1280*b.a, B = T + 720*b.d;     /* 확대한 슬라이드가 원래 자리를 늘 덮도록 이동을 제한 */
    ZM.x = Math.min(L*(1-s), Math.max(R*(1-s), ZM.x));
    ZM.y = Math.min(T*(1-s), Math.max(B*(1-s), ZM.y));
    stage.style.transform = `matrix(${b.a*s},0,0,${b.d*s},${b.e*s+ZM.x},${b.f*s+ZM.y})`;
  }
  zSet = stage.style.transform; bd.style.transform = zSet; penCursor();
  const p = s < 1.005 ? 0 : Math.round(s*100);
  if(p!==zPct){ zPct = p; const zb = $("zoomBtn"); zb.style.display = p ? "" : "none"; if(p) zb.innerHTML = `<b>${p}%</b>원래 크기`; }
}
function zoomTo(ns, cx = innerWidth/2, cy = innerHeight/2){
  ns = Math.min(ZMAX, Math.max(1, ns));             /* 1에 가까워도 여기서 1로 붙이지 않음: 천천히 벌리면 한 번에 조금씩만 커지므로 (붙이기는 손을 뗀 뒤 settle) */
  const qx = (cx-ZM.x)/ZM.s, qy = (cy-ZM.y)/ZM.s;
  ZM = {s:ns, x:cx-ns*qx, y:cy-ns*qy}; applyZoom();
}
const panBy = (dx, dy) => { if(ZM.s===1) return; ZM.x += dx; ZM.y += dy; applyZoom(); };
/* 움직이는 동안만 한 장의 그림으로 옮김(빠름), 멈추고 0.15초 뒤 선명하게 다시 그림 */
let wcT = 0;
function moving(){ clearTimeout(wcT); if(!stage.style.willChange){ stage.style.willChange = bd.style.willChange = "transform"; } if(!pinch) wcT = setTimeout(()=>{ stage.style.willChange = bd.style.willChange = ""; }, 150); }   /* 손가락을 대고 있는 동안은 잠깐 멈춰도 다시 그리지 않음(다시 움직일 때 끊김 방지) */
/* 관성: 끌다가 놓으면 그 빠르기로 조금 더 미끄러지다 멈춤 */
let flingRaf = 0, vel = null;
const track = (x, y) => { const t = performance.now(); if(vel && t-vel.t < 100){ const k = Math.min(1, (t-vel.t)/40); vel.vx = vel.vx*(1-k) + (x-vel.x)/Math.max(1, t-vel.t)*k; vel.vy = vel.vy*(1-k) + (y-vel.y)/Math.max(1, t-vel.t)*k; } else vel = {vx:0, vy:0}; vel.x = x; vel.y = y; vel.t = t; };
const flingStop = () => { if(flingRaf){ cancelAnimationFrame(flingRaf); flingRaf = 0; } };
function fling(){
  flingStop(); const v = vel; vel = null;
  if(!v || ZM.s===1 || performance.now()-v.t > 80 || Math.hypot(v.vx, v.vy) < .25) return;
  let vx = Math.max(-4, Math.min(4, v.vx)), vy = Math.max(-4, Math.min(4, v.vy)), last = performance.now();
  const step = now=>{
    const dt = Math.min(40, now-last); last = now;
    const x0 = ZM.x, y0 = ZM.y; moving(); panBy(vx*dt, vy*dt);
    if(ZM.x===x0) vx = 0; if(ZM.y===y0) vy = 0;               /* 가장자리에 닿으면 그 방향은 멈춤 */
    const f = Math.pow(.994, dt); vx *= f; vy *= f;
    flingRaf = Math.hypot(vx, vy) > .03 ? requestAnimationFrame(step) : 0;
  };
  flingRaf = requestAnimationFrame(step);
}
/* 휠·키·버튼: 목표 배율까지 짧게 미끄러지듯 */
let zT = null, zRaf = 0;
function zoomSmooth(ts, cx = innerWidth/2, cy = innerHeight/2){
  zT = {s:Math.min(ZMAX, Math.max(1, ts)), cx, cy};
  if(!zRaf) zRaf = requestAnimationFrame(zStep);
}
function zStep(){
  zRaf = 0; if(!zT) return;
  moving();
  const s = ZM.s + (zT.s-ZM.s)*.3;
  if(Math.abs(zT.s-s) < .003){ zoomTo(zT.s, zT.cx, zT.cy); zT = null; return; }
  zoomTo(s, zT.cx, zT.cy); zRaf = requestAnimationFrame(zStep);
}
/* 손을 뗐을 때 거의 원래 크기(105% 아래)면 원래 크기로 */
let settleT = 0;
const settle = () => { if(ZM.s!==1 && ZM.s < 1.05){ zoomSmooth(1); return true; } return false; };
const zStop = () => { zT = null; if(zRaf){ cancelAnimationFrame(zRaf); zRaf = 0; } };
const syncBox = () => { readBase(); if(ZM.s!==1 && stage.style.transform!==zSet) applyZoom(); else bd.style.transform = stage.style.transform; };
addEventListener("resize", ()=>setTimeout(()=>{ readBase(); zStop(); flingStop(); if(ZM.s!==1){ ZM = {s:1, x:0, y:0}; applyZoom(); } else syncBox(); }));
new MutationObserver(syncBox).observe(stage, {attributes:true, attributeFilter:["style"]});
syncBox();
$("zoomBtn").onclick = ()=>zoomSmooth(1);
/* 두 손가락: 벌리면 확대, 같이 끌면 이동(손가락 아래 글자가 손가락을 따라옴). 펜을 대고 있거나 펜이 방금까지 떠 있었으면(손바닥) 무시 */
const pts2 = t => [[t[0].clientX, t[0].clientY], [t[1].clientX, t[1].clientY]];
const tmid = p => [(p[0][0]+p[1][0])/2, (p[0][1]+p[1][1])/2];
const tdist = p => Math.hypot(p[0][0]-p[1][0], p[0][1]-p[1][1]) || 1;
const inPanel = el => el && el.closest && el.closest("#help, #co, #saveAsk, #shapeMenu, #eraseMenu, #moreMenu, #selBar, #recBox, #tmr, #sizeMenu");
let pinchNow = null, pinchRaf = 0;
document.addEventListener("touchstart", e=>{
  if(e.touches.length===2 && !stroke && !inPanel(e.target) && performance.now()-lastPen > 500){
    const p = pts2(e.touches), m = tmid(p); pinch = {d0:tdist(p), s0:ZM.s, qx:(m[0]-ZM.x)/ZM.s, qy:(m[1]-ZM.y)/ZM.s, m}; panAt = null; zStop(); flingStop(); vel = null; track(...pinch.m);
  } else pinch = null;
}, {passive:true});
function pinchApply(){
  pinchRaf = 0; if(!pinch || !pinchNow) return;
  const d = tdist(pinchNow), m = tmid(pinchNow);  /* 처음 댄 순간 기준으로 계산: 손가락 사이가 벌어진 만큼 배율, 처음 손가락 사이에 있던 글자는 손가락 가운데를 따라옴 */
  moving();
  const ns = Math.min(ZMAX, Math.max(1, pinch.s0*d/pinch.d0));
  ZM = {s:ns, x:m[0]-ns*pinch.qx, y:m[1]-ns*pinch.qy}; applyZoom();
  pinch.m = m; track(m[0], m[1]);
}
document.addEventListener("touchmove", e=>{
  if(e.touches.length > 1 && !inPanel(e.target)) e.preventDefault();      /* 브라우저 자체 확대 대신 슬라이드만 확대 */
  if(!pinch || e.touches.length!==2) return;
  pinchNow = pts2(e.touches);
  if(!pinchRaf) pinchRaf = requestAnimationFrame(pinchApply);
}, {passive:false});
document.addEventListener("touchend", e=>{ if(e.touches.length!==2 && pinch){ if(pinchNow) pinchApply(); pinch = null; pinchNow = null; moving(); if(!settle()) fling(); } });
document.addEventListener("touchcancel", ()=>{ if(pinch){ pinch = null; pinchNow = null; vel = null; moving(); } });
document.addEventListener("gesturestart", e=>e.preventDefault());       /* 아이패드 사파리 */
/* 한 손가락으로 옆으로 쓸면 이전·다음 장(왼쪽으로 쓸면 다음). 확대 중이 아닐 때, 판서를 켠 채로도.
   펜을 쓰는 중이거나 펜이 방금까지 떠 있었으면(손바닥), 넓게 닿았으면(손바닥) 무시.
   페이지가 같은 손짓을 스스로 처리했으면(장이 바뀌었거나 장 안이 바뀜) 한 번 더 넘기지 않음 */
let swipe = null, swGo = 0, swMut = 0;
const swMO = new MutationObserver(()=>{ swMut = performance.now(); });
const swipeOff = () => { if(swipe){ swipe = null; swMO.disconnect(); } };
const fat = t => Math.max(t.radiusX || 0, t.radiusY || 0) > 32;
document.addEventListener("touchstart", e=>{
  swipeOff();
  const t = e.touches[0], el = e.target;
  if(e.touches.length!==1 || ZM.s!==1 || stroke || fat(t) || performance.now()-lastPen < 800) return;
  if(!el || !el.closest || !(stage.contains(el) || bd.contains(el)) || el.closest("#cover, input, textarea, select, audio, video, [contenteditable]")) return;
  swipe = {x:t.clientX, y:t.clientY, t:performance.now(), c:cur};
  if(slides[cur]) swMO.observe(slides[cur], {attributes:true, childList:true, characterData:true, subtree:true});
}, {passive:true});
document.addEventListener("touchend", e=>{
  const s = swipe; if(!s) return;
  const t = e.changedTouches[0];
  if(e.touches.length || !t || ZM.s!==1 || stroke || fat(t) || performance.now()-lastPen < 800){ swipeOff(); return; }
  const dx = t.clientX - s.x, dy = t.clientY - s.y, need = Math.max(60, stage.getBoundingClientRect().width * .08);
  if(performance.now()-s.t > 600 || Math.abs(dx) < need || Math.abs(dy) > Math.abs(dx)*.6){ swipeOff(); return; }
  const at = e.timeStamp;
  setTimeout(()=>{                                 /* 페이지 쪽 처리가 끝난 뒤에 */
    if(swipe!==s) return;
    if(swMO.takeRecords().length) swMut = performance.now();
    swipeOff();
    if(cur!==s.c || swGo >= at || swMut >= at) return;
    $(dx < 0 ? "nextBtn" : "prevBtn").click();
  }, 0);
});
document.addEventListener("touchcancel", swipeOff);
addEventListener("wheel", e=>{
  if(e.ctrlKey || e.metaKey){
    e.preventDefault();
    const dy = Math.max(-120, Math.min(120, e.deltaMode ? e.deltaY*33 : e.deltaY));
    if(Math.abs(dy) < 50){ zStop(); moving(); zoomTo(ZM.s*Math.exp(-dy*.01), e.clientX, e.clientY); clearTimeout(settleT); settleT = setTimeout(settle, 250); }   /* 터치패드 벌리기: 잘게 여러 번 → 바로 따라감 */
    else zoomSmooth((zT ? zT.s : ZM.s)*Math.exp(-dy*.0022), e.clientX, e.clientY);                   /* 마우스 휠 한 칸 → 미끄러지듯 */
    return;
  }
  if(ZM.s===1 || inPanel(e.target)) return;
  e.preventDefault(); moving();
  const k = e.deltaMode ? 33 : 1;
  panBy(-(e.shiftKey ? e.deltaY : e.deltaX)*k, -(e.shiftKey ? 0 : e.deltaY)*k);
}, {passive:false});
/* 판서를 끈 채 확대했을 때 한 손가락·마우스·펜으로 끌면 이동(콕 누르기는 그대로 눌림) */
let panAt = null, panEat = false;
stage.addEventListener("pointerdown", e=>{ if(ZM.s===1 || pinch || (e.pointerType!=="touch" && e.button!==0) || document.body.classList.contains("drawing")) return; zStop(); flingStop(); vel = null; panAt = {x:e.clientX, y:e.clientY, id:e.pointerId, go:false}; });
addEventListener("pointermove", e=>{
  const p = panAt; if(!p || e.pointerId!==p.id) return;
  if(pinch){ panAt = null; return; }
  if(!p.go && Math.hypot(e.clientX-p.x, e.clientY-p.y) > 6){ p.go = true; try{ stage.setPointerCapture(e.pointerId); }catch(err){} }
  if(p.go){ moving(); panBy(e.clientX-p.x, e.clientY-p.y); p.x = e.clientX; p.y = e.clientY; track(p.x, p.y); }
});
const panEnd = e=>{ if(panAt && e.pointerId===panAt.id){ panEat = panAt.go; if(panAt.go && e.type==="pointerup") fling(); panAt = null; setTimeout(()=>panEat = false, 0); } };
addEventListener("pointerup", panEnd); addEventListener("pointercancel", panEnd);
stage.addEventListener("click", e=>{ if(panEat){ e.stopPropagation(); e.preventDefault(); panEat = false; } }, true);

const pageGo = window.go, pageTg = window.tg;
let remoteGo = false;
window.go = function(i){
  swGo = performance.now();
  if(!remoteGo && !canNav()){ toast("지금은 상대만 슬라이드를 넘길 수 있어요."); return; }
  zStop(); flingStop(); if(ZM.s!==1) zoomTo(1);
  if(TXE) txCommit();                              /* 글자 칸은 그 칸이 열린 슬라이드에 넣고 닫음(새 슬라이드 위에 남지 않게) */
  pageGo(i); blankUI();
  if(!remoteGo){ if(coLoaded) touched = true; send({type:"go", k:skey()}); }
  drawInk();
};
window.tg = function(c){
  pageTg(c);
  if(c==="hideKo" || c==="hideNt") send({type:"view", ...viewState()});
};
const viewState = () => ({ko:document.body.classList.contains("hideKo"), nt:document.body.classList.contains("hideNt")});
function applyView(v){ if(!v) return; document.body.classList.toggle("hideKo", !!v.ko); document.body.classList.toggle("hideNt", !!v.nt); }

/* 전체화면: 막혀 있으면(다른 사이트 화면 안 등) 새 창으로, 그래도 안 되면 안내 */
window.fs = function(){
  const d = document, el = d.documentElement;
  if(d.fullscreenElement || d.webkitFullscreenElement){ (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  const fallback = ()=>{ if(window.top !== window) window.open(location.href, "_blank"); else alert("이 브라우저에서는 전체화면 버튼이 막혀 있어요. PC라면 키보드의 F11을 눌러 보세요."); };
  if(!req || d.fullscreenEnabled === false || d.webkitFullscreenEnabled === false) return fallback();
  let ok = false;
  const p = (()=>{ try{ return req.call(el); }catch(e){ return Promise.reject(e); } })();
  if(p && p.then) p.then(()=>ok = true, ()=>{ ok = true; fallback(); });
  setTimeout(()=>{ if(!ok && !(d.fullscreenElement || d.webkitFullscreenElement)) fallback(); }, 1500);
};

/* 슬라이드 이름: 번호 대신 내용으로 붙여, 기기마다 장 나눔이 달라도 같은 장을 찾게 함 */
const baseKey = x => x.blank ? "blank:" + x.blank : x.ns ? `${x.m.ls}#${x.ns.join(",")}` : x.raw ? "raw" : `${x.m.ls}|${x.sec}`;
function skey(i = cur){
  const src = data(), x = src[i];
  if(!x) return "i" + i;
  const b = baseKey(x); let n = 0;
  for(let j=0;j<i;j++) if(baseKey(src[j])===b) n++;
  return b + "~" + n;
}
function indexOfKey(k){
  let i = slides.findIndex((_,j)=>skey(j)===k);
  if(i<0){
    const m = k.match(/^(.+)#(\d+)/);
    if(m) i = data().findIndex(x=>x.ns && x.m.ls===m[1] && x.ns.includes(+m[2]));
  }
  return i;
}
function goKey(k){ const i = indexOfKey(k); if(i>=0 && i!==cur){ remoteGo = true; window.go(i); remoteGo = false; } }

/* ---------- 판서 상태 ---------- */
const INK = {}, REDO = {};                         /* 슬라이드 이름 → 획 목록 / 내가 되돌린 획 */
const PAL = {pen:["#e5322d","#2563eb","#16a34a","#111827"], pc:["#d93a2b","#ee7f1f","#2f66cf","#2f8f52","#4d515a"], hl:["#ffe14d","#7ee08a","#ff8fc7","#7cc8ff"], mm:["#fce59a","#fbc7d7","#ffcdb4","#c6eec0","#bdebe8","#d9c6f5"], nt:["#fff3ad","#ffdbe4","#d6f0d0","#d3eafb","#ffe3c8"]};
const SIZES = {pen:[2,4,7,11], pc:[3,6,10], hl:[14,24,36], mm:[16,26,40], tx:[22,30,42,60], nt:[18,24,32], er:[10,20,36,60,100], se:[3,10,22]};   /* se = 선에 닿았다고 보는 거리 */
const sel = {pen:{c:0,s:0}, pc:{c:0,s:1}, hl:{c:0,s:1}, mm:{c:0,s:1}, tx:{s:1}, nt:{c:0,s:1}, er:{s:2}, se:{s:1}};
/* 굵기: 칸마다 값을 마음대로 바꿀 수 있음(고른 칸을 한 번 더 누르면 조절 막대). 바꾼 값과 고른 칸은 이 기기에 저장돼 다음에 열어도 그대로 */
const SIZE0 = JSON.parse(JSON.stringify(SIZES));
const SZLIM = {pen:[1,24,.5], pc:[2,30,.5], hl:[6,70,1], mm:[8,80,1], tx:[14,120,1], nt:[12,80,1], er:[6,200,2], se:[2,50,1]};   /* 가장 가늘게, 가장 굵게, 한 칸 */
const SZKEY = "boardSizes";
function saveSizes(){ try{ const s = {}; for(const k in SIZES) s[k] = sel[k].s; localStorage.setItem(SZKEY, JSON.stringify({v:SIZES, s})); }catch(e){} }
(function loadSizes(){
  try{
    const d = JSON.parse(localStorage.getItem(SZKEY) || "null"); if(!d) return;
    for(const k in SIZES){
      const v = d.v && d.v[k], L = SZLIM[k];
      if(Array.isArray(v) && v.length===SIZES[k].length && v.every(x=>typeof x==="number" && x>=L[0] && x<=L[1])) SIZES[k] = v;
      const i = d.s && d.s[k]; if(Number.isInteger(i) && i>=0 && i<SIZES[k].length) sel[k].s = i;
    }
  }catch(e){}
})();
let eraseMode = "se";                              /* 처음 지우개는 획 지우개 */
/* 직접 고른 색: 도구마다 기본 색 옆에 최근 것부터 쌓임(기본 색과 합쳐 7개까지). 고른 색과 함께 이 기기에 저장돼 다음에도 그대로 */
const CUSTOM = {pen:[], pc:[], hl:[], mm:[], nt:[]};
const NCUST = k => Math.max(1, 7 - PAL[k].length);
const colorList = k => PAL[k].concat(CUSTOM[k]);
const COLKEY = "boardColors";
function saveColors(){
  try{
    const c = {}; for(const k in CUSTOM) c[k] = colorList(k)[sel[k].c] || PAL[k][0];
    localStorage.setItem(COLKEY, JSON.stringify({sel:c, custom:CUSTOM}));
  }catch(e){}
}
(function loadColors(){
  try{
    const d = JSON.parse(localStorage.getItem(COLKEY) || "null"); if(!d) return;
    for(const k in CUSTOM){
      const cu = (d.custom && d.custom[k] || []).filter(x=>/^#[0-9a-f]{6}$/i.test(x)).slice(0, NCUST(k));
      CUSTOM[k] = cu;
      const i = colorList(k).findIndex(x=>x.toLowerCase()===String(d.sel && d.sel[k] || "").toLowerCase());
      if(i>=0) sel[k].c = i;
    }
  }catch(e){}
})();
let tool = "pen", drawBase = "pen", shapeKind = "circle", stroke = null;
let SEL = null, LSD = null, inkRev = 0, TXE = null, INKOFF = false;
let TXW = 0;                                       /* 글자 굵기 0 보통 · 1 굵게 · 2 아주 굵게 (이 기기에 저장) */
try{ const v = +localStorage.getItem("boardTextWeight"); if(v===1 || v===2) TXW = v; }catch(e){}   /* 고른 필기 / 올가미 끄는 중 / 옮긴 횟수(저장용) / 열린 글자 칸 / 필기 숨김 */
const ME = Math.random().toString(36).slice(2,8);
const CID = (()=>{ try{ let c = localStorage.getItem("boardCid"); if(!c){ c = Math.random().toString(36).slice(2,10); localStorage.setItem("boardCid", c); } return c; }catch(e){ return "t" + ME; } })();
const palOf = t => t==="hl" || t==="pc" || t==="mm" || t==="nt" ? t : "pen";
const sizeOf = t => t==="shape" || t==="laser" || t==="ls" ? drawBase : t;   /* 도형은 마지막에 쓴 펜/색연필 모양을 따름 */
const colorOf = k => colorList(k)[sel[k].c] || PAL[k][0];

/* 버튼 막대도 슬라이드처럼 창 크기에 맞춰 줄어듦 (1280×720보다 작을 때) */
let BK = 1;
function uiScale(){
  BK = Math.min(1, innerWidth/1280, innerHeight/720);
  document.documentElement.style.setProperty("--bk", BK);
  const p = $("pen"), u = $("ui"), d = $("penDock"); if(!p || !u || !d) return;
  const ur = u.getBoundingClientRect(), x = ur.width && getComputedStyle(u).display!=="none" ? ur.right + 8 : 12;
  document.documentElement.style.setProperty("--col", x + "px");
  /* 판서 막대는 오른손으로 쓰기 좋게 오른쪽 아래, 판서 버튼(#penDock) 바로 왼쪽에 붙임. 오른쪽 끝이 고정이라 도구를 바꿔도 펜·지우개 등은 제자리.
     inline !important: 막대를 왼쪽에 두는 규칙(#pen{left:..!important})이 남아 있는 페이지(천일문)에서도 오른쪽에 붙게 */
  const imp = (el, k, v) => el.style.setProperty(k, v, "important");
  const b = d.getBoundingClientRect(), gap = b.width ? innerWidth - b.left + 6 : 14;
  imp(p, "left", "auto"); imp($("sizes"), "min-width", "0"); imp($("colors"), "min-width", "0");
  const a = p.getBoundingClientRect();
  /* 굵기 칸·색 칸 폭은 도구마다 달라서, 가장 넓을 때(둘 합쳐 420px, 레이저·골라서 옮기기 때 숨는 칸막이 9px 포함) 기준으로 정함: 도구를 바꿀 때 막대가 위아래로 오르내리지 않게 */
  const widest = a.width + (Math.max(0, 420 - $("sizes").offsetWidth - $("colors").offsetWidth) + ($("szSep").offsetWidth ? 0 : 9)) * BK;
  const pl = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--penl")) || 0;   /* 천일문: 슬라이드 안 이전·다음 버튼의 오른쪽 끝 */
  const up = !!(a.width && b.width && innerWidth - gap - widest < Math.max(x, pl - 4*BK));
  p.classList.toggle("lift", up); imp(p, "right", (up ? 14 : gap) + "px");
  if(up) imp(p, "bottom", `calc(16px + 44px*${BK})`); else p.style.removeProperty("bottom");
}
addEventListener("resize", ()=>{ uiScale(); setTimeout(penCursor, 50); }); setTimeout(uiScale, 0); addEventListener("load", uiScale);
function togglePen(on = !document.body.classList.contains("drawing")){
  document.body.classList.toggle("drawing", on); uiScale();
  $("penBtn").classList.toggle("on", on);
  if(!on){ menusOff(); szMenu(false); hideLaser(); ERING = null; }
}
/* 펜 커서: 지금 굵기·색 그대로의 점 (화면 배율 반영) */
function penCursor(){
  const el = $("ink"); if(!el) return;
  const base = tool==="shape" ? drawBase : tool;
  if(base==="tx" || base==="ls" || base==="nt"){ el.style.cursor = base==="tx" ? "text" : base==="nt" ? "copy" : "crosshair"; return; }
  if(!["pen","pc","hl","mm"].includes(base)){ el.style.cursor = ""; return; }
  const r = stage.getBoundingClientRect(), sc = r.width/1280 || 1;
  const d = Math.min(120, Math.max(3, SIZES[base][sel[base].s]*sc)), h = Math.ceil(d/2) + 2, n = h*2;
  const c = colorOf(palOf(base)), op = base==="hl" ? .5 : 1;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><circle cx="${h}" cy="${h}" r="${d/2}" fill="${c}" fill-opacity="${op}" stroke="rgba(255,255,255,.8)" stroke-width="1"/></svg>`;
  el.style.cursor = `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${h} ${h}, crosshair`;
}
let shownK = "";
function buildBar(){
  const st = sizeOf(tool), k = palOf(st), box = $("colors");
  if(k!==shownK){                                 /* 색 목록이 바뀔 때만 다시 그림 (색 고르는 창이 닫히지 않게) */
    shownK = k;
    box.innerHTML = PAL[k].map((c,i)=>`<button class="c" data-c="${i}" style="background:${c}"></button>`).join("")
      + `<span id="cust" style="display:contents"></span>`
      + `<label class="pick" title="색 직접 고르기 (이 기기에 저장)"><input type="color" value="${colorOf(k)}"></label>`;
  }
  /* 직접 고른 색은 고르기 창을 닫지 않도록 이 칸만 다시 그림 */
  const cuHTML = CUSTOM[k].map((c,i)=>`<button class="c" data-c="${PAL[k].length+i}" title="직접 고른 색" style="background:${c}"></button>`).join("");
  const cust = $("cust"); if(cust.innerHTML !== cuHTML) cust.innerHTML = cuHTML;
  const pk = box.querySelector(".pick input"); if(pk && document.activeElement!==pk) pk.value = colorOf(k);
  box.querySelectorAll(".c").forEach(b=>b.classList.toggle("on", !["er","laser","se","ls"].includes(tool) && sel[k].c===+b.dataset.c));
  const ws = SIZES[st], cc = colorOf(k), D0 = SIZE0[st];
  $("sizes").innerHTML = ws.map((w,i)=>{
    const d = Math.round(Math.min(19, Math.max(3, 4 + 12*(w-D0[0])/(D0[D0.length-1]-D0[0]))));   /* 점 크기는 지금 굵기 값대로 */
    const look = st==="hl" || st==="mm" ? `width:18px;height:${Math.max(4,d-3)}px;border-radius:2px;background:${cc}`
               : st==="er" || st==="se" ? `width:${d}px;height:${d}px;background:none;border:2px ${st==="se" ? "dashed" : "solid"} #fff`
               : `width:${d}px;height:${d}px;background:${cc};box-shadow:0 0 0 1px rgba(255,255,255,.35)`;
    return `<button class="s${sel[st].s===i?" on":""}" data-s="${i}" title="${st==="tx" || st==="nt" ? "글자 크기" : "굵기"} ${i+1}"><i style="${look}"></i></button>`;
  }).join("") + (st==="tx" || st==="nt" ? `<button class="s wt" data-wt="1" title="글자 굵기: ${TXWN[TXW]} (누를 때마다 보통 → 굵게 → 아주 굵게)"><b style="font:${TXW ? 700 : 400} 17px Body,'Malgun Gothic',sans-serif;color:#fff;${TXW===2 ? "-webkit-text-stroke:1.2px #fff;" : ""}">가</b></button><button class="s fn" data-fn="1" title="글꼴: ${TXF[TXFN][0]} (누를 때마다 바뀜)" style="font-family:${TXF[TXFN][1].replace(/"/g, "'")},Body,sans-serif">${TXF[TXFN][0]}</button>` : st==="pen" || st==="pc" ? `<button class="s${LSTY ? " on2" : ""}" data-ls="1" title="선 모양: ${LSN[LSTY]} (누를 때마다 실선, 파선, 점선)"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="${LSTY===2 ? 3.4 : 2.6}" stroke-linecap="round"><path d="M3 12h18" ${LSTY ? `stroke-dasharray="${LSTY===2 ? "0 6" : "4 7"}"` : ""}/></svg></button>` : "");
  { const off = tool==="laser" || tool==="ls" ? "none" : ""; $("sizes").style.display = off; $("szSep").style.display = off; }
  document.querySelectorAll("#pen [data-t]").forEach(b=>b.classList.toggle("on", b.dataset.t===tool));
  $("shapeBtn").innerHTML = I[shapeKind];
  document.body.classList.toggle("er", tool==="er" || tool==="se");
  document.body.classList.toggle("laser", tool==="laser");
  $("eraseBtn").classList.toggle("on", tool==="er" || tool==="se"); $("eraseBtn").innerHTML = I[eraseMode];
  document.querySelectorAll("#eraseMenu [data-em]").forEach(b=>b.classList.toggle("on", b.dataset.em===eraseMode));
  buildUndoState(); penCursor();
}
function setTool(t){
  szMenu(false);
  if(t!==tool || (t!=="tx" && t!=="nt")) txCommit();
  if(t!=="ls" && SEL){ SEL = null; kickFx(); }
  if(t==="er" || t==="se") eraseMode = t;
  tool = t;
  if(t==="pen" || t==="pc") drawBase = t;
  if(t!=="laser") hideLaser();
  buildBar(); uiScale();
}
/* 굵기 조절 막대: 고른 굵기 칸을 한 번 더 누르면 그 칸 위에 열림. 끌면 그 칸의 굵기가 바로 바뀌고 저장됨 */
let szOpen = false;
function menusOff(){ for(const id of ["shapeMenu","eraseMenu","moreMenu"]) $(id).classList.remove("open"); }
/* 막대 버튼 위에 뜨는 작은 창의 가로 자리: 화면 밖으로 나가지 않게 */
function menuX(m, x){ m.style.left = "0px"; const w = m.getBoundingClientRect().width; m.style.left = Math.max(6, Math.min(x, innerWidth - w - 6)) + "px"; }
function szMenu(on){
  const m = $("sizeMenu"); if(!m) return;
  if(!on){ if(szOpen){ szOpen = false; m.classList.remove("open"); } return; }
  const st = sizeOf(tool), b = document.querySelector("#sizes button.s.on"), L = SZLIM[st]; if(!b || !L) return;
  const r = $("szR"), v = SIZES[st][sel[st].s];
  r.min = L[0]; r.max = L[1]; r.step = L[2]; r.value = v; $("szV").textContent = v;
  const br = b.getBoundingClientRect();
  szOpen = true; m.classList.add("open");
  menuX(m, br.left + br.width/2 - 125*BK); m.style.bottom = (innerHeight - br.top + 8*BK) + "px";
}
$("szR").addEventListener("input", ()=>{
  const st = sizeOf(tool), v = +$("szR").value; if(!SZLIM[st] || !(v > 0)) return;
  SIZES[st][sel[st].s] = v; $("szV").textContent = v; buildBar();
  if(TXE && (tool==="tx" || tool==="nt")) txStyle("fs");
});
$("szR").addEventListener("change", saveSizes);
$("pen").addEventListener("click", e=>{
  const b = e.target.closest("button"); if(!b) return;
  const szWas = szOpen; szMenu(false);
  if(b.id==="eraseBtn"){
    const m = $("eraseMenu"), r = b.getBoundingClientRect();
    $("shapeMenu").classList.remove("open"); setTool(eraseMode);
    m.classList.toggle("open"); menuX(m, r.left - 60*BK); m.style.bottom = (innerHeight - r.top + 8*BK) + "px";
    return;
  }
  if(b.id==="moreBtn"){
    const m = $("moreMenu"), r = b.getBoundingClientRect(), was = m.classList.contains("open");
    menusOff(); if(was) return;
    m.classList.add("open"); menuX(m, r.left - 60*BK); m.style.bottom = (innerHeight - r.top + 8*BK) + "px";
    return;
  }
  if(b.id==="shapeBtn"){ $("eraseMenu").classList.remove("open");
    const m = $("shapeMenu"), r = b.getBoundingClientRect();
    setTool("shape");
    m.classList.toggle("open"); menuX(m, r.left - 40*BK); m.style.bottom = (innerHeight - r.top + 8*BK) + "px";
    return;
  }
  menusOff();
  if(b.dataset.t) setTool(b.dataset.t);
  else if(b.dataset.c){ if(["er","laser","se","ls"].includes(tool)) setTool(drawBase); sel[palOf(sizeOf(tool))].c = +b.dataset.c; buildBar(); saveColors(); }
  else if(b.dataset.ls){ LSTY = (LSTY + 1) % 3; buildBar(); }
  else if(b.dataset.wt){ TXW = (TXW + 1) % 3; try{ localStorage.setItem("boardTextWeight", TXW); }catch(e){} buildBar(); }
  else if(b.dataset.fn){ TXFN = TXFK[(TXFK.indexOf(TXFN) + 1) % TXFK.length]; try{ localStorage.setItem("boardTextFont", TXFN); }catch(e){} TXFONT(30, 0, TXFN); buildBar(); }
  else if(b.dataset.s){ const st = sizeOf(tool), i = +b.dataset.s, again = sel[st].s===i; sel[st].s = i; saveSizes(); buildBar(); if(again && !szWas) szMenu(true); }
  if(TXE && (tool==="tx" || tool==="nt")) txStyle(b.dataset.c ? "c" : b.dataset.wt ? "fw" : b.dataset.fn ? "ff" : b.dataset.s ? "fs" : "");
});
$("pen").addEventListener("pointerdown", e=>{      /* 글자 칸이 열려 있으면 색·크기·굵기·글꼴 버튼을 눌러도 칸이 닫히지 않게 */
  const b = e.target.closest("button"); if(TXE && b && (b.dataset.c || b.dataset.wt || b.dataset.fn || b.dataset.s)) e.preventDefault();
  if(TXE && e.target.closest(".pick")) e.preventDefault();   /* 무지개 색 고르기(label 안 input)는 버튼이 아니라 위에서 안 걸렸음 */
});
/* 색 고르기 창: 끌면서 고르는 동안(input)은 맨 앞 칸 하나만 바꾸고, 다 고르면(change) 같은 색은 합치고 저장 */
let picking = null;
$("pen").addEventListener("input", e=>{
  if(e.target.type!=="color") return;
  if(["er","laser","se","ls"].includes(tool)) setTool(drawBase);
  const k = palOf(sizeOf(tool)), v = e.target.value.toLowerCase();
  if(picking!==k){ picking = k; CUSTOM[k].unshift(v); }
  else CUSTOM[k][0] = v;
  sel[k].c = PAL[k].length; buildBar();
  if(TXE && (tool==="tx" || tool==="nt")) txStyle("c", true);        /* 글자 칸이 열려 있으면 고르는 색을 그 글자에 바로(색 고르기 창이 닫히지 않게 칸에 다시 초점은 안 줌) */
});
$("pen").addEventListener("change", e=>{
  if(e.target.type!=="color") return;
  const k = picking || palOf(sizeOf(tool)); picking = null;
  const v = e.target.value.toLowerCase(), pi = PAL[k].findIndex(x=>x.toLowerCase()===v);
  const rest = CUSTOM[k].filter((x,i)=>i>0 && x!==v);
  if(pi>=0){ CUSTOM[k] = rest.slice(0, NCUST(k)); sel[k].c = pi; }   /* 기본 색과 같으면 그 칸을 고름 */
  else{ CUSTOM[k] = [v].concat(rest).slice(0, NCUST(k)); sel[k].c = PAL[k].length; }
  buildBar(); saveColors();
  if(TXE && (tool==="tx" || tool==="nt")) txStyle("c");
});
$("eraseMenu").addEventListener("click", e=>{
  const b = e.target.closest("button"); if(!b) return;
  setTool(b.dataset.em); $("eraseMenu").classList.remove("open");
});
$("shapeMenu").addEventListener("click", e=>{
  const b = e.target.closest("button"); if(!b) return;
  shapeKind = b.dataset.shape; setTool("shape"); $("shapeMenu").classList.remove("open");
});
$("undoBtn").onclick = ()=>undoInk();
$("redoBtn").onclick = ()=>redoInk();
$("clearBtn").onclick = ()=>clearInk();

/* ---------- 색연필 질감 ---------- */
const GRAIN = {};
const PAPER = (()=>{                              /* 0~1 종이 결 값 (128×128, 이어 붙여도 이음새 없음) */
  const N = 128, out = new Float32Array(N*N);
  let s = 20261023; const rnd = ()=> (s = (s*1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const grid = g => { const a = Array.from({length:g*g}, rnd);
    return (x, y)=>{ const fx = x/N*g, fy = y/N*g, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx-x0, ty = fy-y0;
      const v = (i, j)=>a[((j+g)%g)*g + (i+g)%g];
      return (v(x0,y0)*(1-tx) + v(x0+1,y0)*tx)*(1-ty) + (v(x0,y0+1)*(1-tx) + v(x0+1,y0+1)*tx)*ty; }; };
  const n8 = grid(8), n32 = grid(32), n64 = grid(64);
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const streak = .5 + .5*Math.sin((x*.9 + y*.35) + n8(x,y)*6);
    out[y*N+x] = .34*rnd() + .26*n64(x,y) + .2*n32(x,y) + .1*n8(x,y) + .1*streak;
  }
  return out;
})();
function grain(c){
  if(GRAIN[c]) return GRAIN[c];
  const N = 128, cv = document.createElement("canvas"); cv.width = cv.height = N;
  const g = cv.getContext("2d"), img = g.createImageData(N, N);
  const [r, gg, b] = [1,3,5].map(i=>parseInt(c.slice(i, i+2), 16));
  for(let i=0;i<N*N;i++){ const a = Math.max(0, Math.min(1, (PAPER[i] - .2) * 2.6)); img.data.set([r, gg, b, a*255], i*4); }
  g.putImageData(img, 0, 0);
  const p = ctx.createPattern(cv, "repeat");
  p.setTransform?.(new DOMMatrix([.5,0,0,.5,0,0]));
  return GRAIN[c] = p;
}

/* ---------- 그리기 ---------- */
function paintPencil(st, g, s0 = 0, s1 = Infinity){   /* s0~s1: 이 범위에서 시작하는 4점 묶음만 그림(긋는 중 이어 그리기용) */
  const p = st.pts, w = st.w;
  let seed = 7; for(const ch of String(st.id||"")) seed = (seed*31 + ch.charCodeAt(0)) % 9973;
  const h = (k, i)=>{ const v = Math.sin(k*12.9898 + i*78.233 + seed*.618) * 43758.5453; return v - Math.floor(v); };
  const nrm = p.map((q,i)=>{ const a = p[Math.max(0,i-1)], b = p[Math.min(p.length-1,i+1)];
    const dx = b[0]-a[0], dy = b[1]-a[1], L = Math.hypot(dx,dy) || 1; return [-dy/L, dx/L]; });
  const K = Math.max(4, Math.round(w*1.1));
  const cum = [0]; for(let i=1;i<p.length;i++) cum.push(cum[i-1] + Math.hypot(p[i][0]-p[i-1][0], p[i][1]-p[i-1][1]));
  const total = cum[cum.length-1], T = Math.max(1, Math.min(w*2.5 + 8, total*.3));
  const tp = st.closed ? ()=>1 : i=>{ const u = Math.min(1, Math.min(cum[i], total-cum[i]) / T); return .55 + .45*u*u*(3-2*u); };
  g.save();
  g.strokeStyle = g.fillStyle = grain(st.c); g.lineCap = "round"; g.lineJoin = "round";
  const lw = Math.max(1.3, w/K*2.5); g.lineWidth = lw;
  for(let k=0;k<K;k++){
    const off = (k/(K-1) - .5) * w * .85, shade = .75 + .35*h(k, -1);
    const at = i=>{ const j = (h(k, i) - .5) * w * .1, o = (off+j) * tp(i); return [p[i][0] + nrm[i][0]*o, p[i][1] + nrm[i][1]*o]; };
    if(p.length===1){ if(s0) continue; const [x,y] = at(0); g.globalAlpha = .7*shade; g.beginPath(); g.arc(x, y, lw/2, 0, 7); g.fill(); continue; }
    for(let s=s0; s<p.length-1 && s<s1; s+=4){
      const e = Math.min(p.length-1, s+4);
      let pr = 0, ta = 0; for(let i=s;i<=e;i++){ pr += (p[i][2] ?? .5); ta += tp(i); } pr /= (e-s+1); ta /= (e-s+1);
      g.globalAlpha = Math.min(1, (.6 + .8*pr) * shade * (.8 + .2*ta));
      g.lineWidth = lw * (.85 + .15*ta);
      g.beginPath(); const a = at(s); g.moveTo(a[0], a[1]);
      for(let i=s+1;i<=e;i++){ const b = at(i); g.lineTo(b[0], b[1]); }
      g.stroke();
    }
  }
  g.restore();
}
/* 선 모양: ls 1 파선, 2 점선 (없으면 실선). 펜·색연필·도형. 길이는 굵기에 맞춤(둥근 끝이 굵기만큼 더 나오는 것까지 셈) */
const LSN = ["실선", "파선", "점선"]; let LSTY = 0;
const dashOf = st => st.ls===2 ? [.01, st.w*2 + 3] : [st.w*2.5 + 7, st.w*2.2 + 6];
function dashCut(st){                               /* 색연필은 질감 때문에 획을 조각으로 나눠 조각마다 칠함 */
  const D = st.ls===2 ? [st.w*.35 + .5, st.w*1.7 + 3] : dashOf(st), out = [], p = st.pts; let on = true, left = D[0], cur = [p[0]];
  const put = () => { if(on && cur.length) out.push({t:"pc", c:st.c, w:st.w, id:st.id + out.length, pts:cur}); };
  for(let i=1;i<p.length;i++){ let a = p[i-1]; const b = p[i]; let d = Math.hypot(b[0]-a[0], b[1]-a[1]);
    while(d > left){ const u = left/d, m = [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u, (a[2] ?? .5)+((b[2] ?? .5)-(a[2] ?? .5))*u]; if(on) cur.push(m); put(); on = !on; cur = [m]; d -= left; left = D[on ? 0 : 1]; a = m; }
    left -= d; if(on) cur.push(b); }
  put(); return out;
}
function paint(st, g = ctx){
  if(!st.pts || !st.pts.length) return;           /* 도형을 막 끌기 시작해 아직 점이 없을 때 */
  if(st.t==="pc") return st.ls && st.pts.length>1 ? dashCut(st).forEach(q=>paintPencil(q, g)) : paintPencil(st, g);
  if(st.t==="tx") return paintText(st, g);
  const p = st.pts;
  g.save();
  g.globalCompositeOperation = st.t==="er" ? "destination-out" : "source-over";
  g.globalAlpha = st.t==="hl" ? .45 : st.t==="mm" && st.op ? .22 : 1;   /* 암기펜: 가리면 꽉 차게, 열면 옅게 */
  g.strokeStyle = st.c; g.lineWidth = st.t==="pen" && p.length===1 ? st.w*1.35 + .6 : st.w;   /* 온점·쌍점·i의 점은 선보다 조금 굵게 */
  g.lineCap = st.t==="hl" || st.t==="mm" ? "butt" : "round"; g.lineJoin = "round";
  if(st.ls && p.length>1) g.setLineDash(dashOf(st));
  g.beginPath(); g.moveTo(p[0][0], p[0][1]);
  if(p.length===1) g.lineTo(p[0][0]+.1, p[0][1]);
  if(st.t==="er") for(let i=1;i<p.length;i++) g.lineTo(p[i][0], p[i][1]);   /* 지우개는 커서가 지나간 자리 그대로(긋는 중 덧그린 것과 같게) */
  else {
    for(let i=1;i<p.length-1;i++){ const mx=(p[i][0]+p[i+1][0])/2, my=(p[i][1]+p[i+1][1])/2; g.quadraticCurveTo(p[i][0],p[i][1],mx,my); }
    if(p.length>1) g.lineTo(p[p.length-1][0], p[p.length-1][1]);
  }
  g.stroke(); g.restore();
}
/* 다 그은 획은 한 장에 모아 두고, 긋는 중에는 그 장 + 지금 획만 다시 그림 */
const done = document.createElement("canvas"); done.width = ink.width; done.height = ink.height;
const dctx = done.getContext("2d"); let doneSig = "", doneAt = null;
const doneH = document.createElement("canvas"); doneH.width = ink.width; doneH.height = ink.height;
const dhctx = doneH.getContext("2d"); let hlShown = false;
/* ---------- 긋는 중 빠르게 그리기 ----------
   예전: 펜이 움직일 때마다 판 전체를 지우고, 다 그은 필기 + 지금 획 전체를 처음부터 다시 그림 → 획이 길수록(특히 색연필) 느려짐.
   지금: 내 펜·색연필 획은 모양이 더는 안 바뀌는 앞부분을 판서 판에 이어서 덧그리기만 하고(INC.f까지 그림),
         아직 바뀌는 끝부분만 위의 얇은 판(tip)에 매번 새로 그림. 결과 모양은 예전과 똑같음.
   끝부분은 선 보정 때문에 덜 따라온 자리(raw)까지 그려서 펜 끝에 붙어 보이게 함.
   윈도우 크롬·엣지에서는 Ink API로 '화면에 그려진 끝 → 지금 펜 자리'를 운영체제가 바로 이어 그려 줌(한두 화면 늦는 것을 메움).
   Ink API가 없는 브라우저는 펜이 곧 갈 자리(예측 점)까지 tip에 미리 그림 */
let INC = null, tipOn = false, PRES = null;
try{ navigator.ink?.requestPresenter?.({presentationArea: ink}).then(p=>{ PRES = p; }, ()=>{}); }catch(err){}
const incOk = st => !!st && (st.t==="pen" || st.t==="pc") && !st.shape && !st.snap && !st.ls;   /* 파선·점선은 이어 그리면 간격이 어긋나므로 획 전체를 다시 그림 */
function penDraw(st, g, a, b, tail){                 /* paint()의 펜 곡선과 같은 모양에서 조각 a+1..b(+끝까지 직선) */
  const p = st.pts, N = p.length; if(!N || (!tail && b <= a)) return;
  g.save(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  g.strokeStyle = st.c; g.lineWidth = st.w; g.lineCap = "round"; g.lineJoin = "round";
  const s0 = a+1===1 ? p[0] : [(p[a][0]+p[a+1][0])/2, (p[a][1]+p[a+1][1])/2];
  g.beginPath(); g.moveTo(s0[0], s0[1]);
  for(let i=a+1;i<=b;i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0]+p[i+1][0])/2, (p[i][1]+p[i+1][1])/2);
  if(tail){ if(N===1) g.lineTo(p[0][0]+.1, p[0][1]); else g.lineTo(p[N-1][0], p[N-1][1]); }
  g.stroke(); g.restore();
}
function pencilStable(st){                          /* 색연필: 끝이 가늘어지는 구간(T) 밖으로 나간 4점 묶음은 모양이 그대로 → 그 앞까지 */
  const p = st.pts, n = p.length, Tc = st.w*2.5 + 8;
  const cum = [0]; for(let i=1;i<n;i++) cum.push(cum[i-1] + Math.hypot(p[i][0]-p[i-1][0], p[i][1]-p[i-1][1]));
  const total = cum[n-1]; if(total*.3 < Tc) return 0;
  let f = 0; while(f+4 <= n-2 && total - cum[f+4] >= Tc) f += 4;
  return f;
}
const incFixed = st => st.t==="pc" ? pencilStable(st) : Math.max(0, st.pts.length-2);
function incDraw(st, g, a, b){ if(b <= a) return; if(st.t==="pc") paintPencil(st, g, a, b); else penDraw(st, g, a, b, false); }
/* tip 판은 화면 크기지만 획 끝부분이 있는 자리만 보이게 잘라 둠(clip-path). 통째로 보이게 두면 그을 때마다 브라우저가 화면 전체를 다시 합쳐서
   그래픽 가속이 꺼진 브라우저에서 글씨가 밀림(그램, 가속 끔: 초당 37장 → 118장). 자른 자리는 끝부분이 그 밖으로 나가거나 너무 클 때만 옮김 */
let tipBox = null;
function tipClip(q, f, w){
  const m = w + 6, P = 40; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for(let i = Math.max(0, f); i < q.length; i++){ const a = q[i]; if(a[0] < x0) x0 = a[0]; if(a[0] > x1) x1 = a[0]; if(a[1] < y0) y0 = a[1]; if(a[1] > y1) y1 = a[1]; }
  x0 -= m; y0 -= m; x1 += m; y1 += m;
  const b = tipBox;
  if(b && x0 >= b[0] && y0 >= b[1] && x1 <= b[2] && y1 <= b[3] && (b[2]-b[0])*(b[3]-b[1]) <= 4*(x1-x0+2*P)*(y1-y0+2*P)) return;
  tipBox = [Math.floor(x0-P), Math.floor(y0-P), Math.ceil(x1+P), Math.ceil(y1+P)];
  tip.style.clipPath = "inset(" + Math.max(0, tipBox[1]) + "px " + Math.max(0, 1280-tipBox[2]) + "px " + Math.max(0, 720-tipBox[3]) + "px " + Math.max(0, tipBox[0]) + "px)";
}
function clearTip(){ if(!tipOn) return; tctx.setTransform(1,0,0,1,0,0); tctx.clearRect(0,0,tip.width,tip.height); tipOn = false; }
function drawTip(st, f, pred){
  tctx.setTransform(1,0,0,1,0,0); tctx.clearRect(0,0,tip.width,tip.height); tctx.setTransform(RES,0,0,RES,0,0); tipOn = true;
  const p = st.pts, L = p[p.length-1], ext = [];
  if(st.raw && Math.hypot(st.raw[0]-L[0], st.raw[1]-L[1]) > .05) ext.push(st.raw);
  if(pred) pred.forEach(q=>ext.push(q));
  const t = ext.length ? {...st, pts:p.concat(ext)} : st;
  tipClip(t.pts, f, st.w);
  if(st.t==="pc") paintPencil(t, tctx, f); else penDraw(t, tctx, f, t.pts.length-2, true);
}
function inkTrail(e, st, r){                        /* Ink API: 지금 그린 끝(이 이벤트 자리)부터 펜까지 운영체제가 이어 그림 */
  if(!PRES || e.pointerType!=="pen" || !e.isTrusted) return;
  /* 색연필은 결이 있어 꽉 찬 색보다 옅게 보이므로 운영체제가 잇는 선도 옅게(진한 선이 앞서가다 옅어지는 깜빡임 방지) */
  const c = st.t==="pc" && /^#[0-9a-f]{6}$/i.test(st.c) ? `rgba(${[1,3,5].map(i=>parseInt(st.c.slice(i, i+2), 16)).join(",")},.55)` : st.c;
  try{ PRES.updateInkTrailStartPoint(e, {color:c, diameter:Math.max(1, st.w * (st.t==="pc" ? .9 : 1) * r.width/1280)}); }catch(err){}
}
/* 펜이 움직일 때(pointermove 안에서 바로): 새로 정해진 앞부분만 덧그리고 끝부분만 새로. 안 되는 경우(상대가 긋는 중 등)는 false → 평소대로 전부 다시 그림 */
function incStep(e, r){
  const st = stroke, I = INC;
  if(!I || I.st!==st || !incOk(st) || st.k!==I.k || I.k!==skey() || I.sig!==doneSig || drawQ) return false;
  for(const id in LIVE) if(LIVE[id].k===I.k) return false;
  const f = incFixed(st);
  /* 색연필은 4점 묶음마다 따로 칠하는 획이라 바로 덧그려도 다 그은 모양과 같음.
     펜은 조각마다 잘라 그리면 이음매 가장자리가 두 번 칠해져 살짝 굵고 거칠어 보였다가 펜을 떼면 바뀜 → 64조각씩 모아서만 판서 판에 옮김 */
  if(f > I.f && (st.t==="pc" || f - I.f >= 64)){ ctx.setTransform(RES,0,0,RES,0,0); incDraw(st, ctx, I.f, f); I.f = f; }
  drawTip(st, I.f, PRES ? null : (e.getPredictedEvents?.() || []).map(x=>pos(x, r)));
  inkTrail(e, st, r);
  return true;
}
/* 화면 촘촘함에 맞춰 판서 판 해상도 바꾸기(긋는 중엔 미룸) */
function fitRes(){
  if(stroke) return;
  const sc = Math.abs(BASE.a) || 1, want = Math.min(2.5, Math.max(2, Math.round((window.devicePixelRatio || 1) * sc * 8) / 8));
  if(want===RES) return;
  RES = want; const W = Math.round(1280*RES), H = Math.round(720*RES);
  for(const c of [ink, fx, hlc, done, doneH, tip]){ c.width = W; c.height = H; }
  tipOn = false; INC = null; doneSig = ""; doneAt = null; drawInk(); kickFx();
}
addEventListener("resize", ()=>setTimeout(fitRes, 60));
setTimeout(fitRes, 0);
/* 형광펜은 형광펜 판에, 문지르는 지우개는 두 판 모두에, 나머지는 판서 판에 */
const onHl = st => st.t==="hl", onBoth = st => st.t==="er";
function paintTo(st, g, gh){ if(onHl(st)) paint(st, gh); else { paint(st, g); if(onBoth(st)) paint(st, gh); } }
/* 획이 빠지거나 끼어들었을 때(획 지우개, 되돌리기) 다시 그릴 자리만 구함. 차례가 바뀌었으면 null(전부 다시) */
const inkPad = st => Math.max(st.w || 2, st.t==="tx" ? (st.fs || 30)*.4 : 0) + 6;
function changedArea(old, arr){
  const O = new Set(old), N = new Set(arr), ch = old.filter(s=>!N.has(s)).concat(arr.filter(s=>!O.has(s))); if(!ch.length) return null;
  const x = old.filter(s=>N.has(s)), y = arr.filter(s=>O.has(s)); for(let i=0;i<x.length;i++) if(x[i]!==y[i]) return null;
  let l = 1e9, t = 1e9, r = -1e9, b = -1e9; for(const s of ch){ const q = boxOf(s), m = inkPad(s); l = Math.min(l, q.l-m); t = Math.min(t, q.t-m); r = Math.max(r, q.r+m); b = Math.max(b, q.b+m); }
  const D = v => Math.floor(v*RES)/RES, U = v => Math.ceil(v*RES)/RES; return {l:D(l), t:D(t), r:U(r), b:U(b)};
}
const sigOf = (k, arr) => k + ":" + arr.length + ":" + (arr.length ? arr[arr.length-1].id : "") + ":" + (arr.length ? arr[0].id : "");
function drawInk(){
  const k = skey(), arr = INK[k] || [], sig = sigOf(k, arr);
  if(sig !== doneSig){
    const d = doneAt, n = arr.length; let area;           /* 획 하나만 늘었으면 그 획만 더 그림(전부 다시 그리지 않음) */
    if(doneSig && d && d.k===k && n===d.n+1 && n>1 && arr[0].id===d.first && arr[n-2].id===d.last){ dctx.setTransform(RES,0,0,RES,0,0); dhctx.setTransform(RES,0,0,RES,0,0); paintTo(arr[n-1], dctx, dhctx); }
    else if(doneSig && d && d.k===k && n && (area = changedArea(d.arr, arr))){   /* 지운 획이 있던 자리만 다시: 필기가 많은 장에서도 지우개가 버벅이지 않게 */
      for(const g of [dctx, dhctx]){ g.save(); g.setTransform(RES,0,0,RES,0,0); g.beginPath(); g.rect(area.l, area.t, area.r-area.l, area.b-area.t); g.clip(); g.clearRect(area.l, area.t, area.r-area.l, area.b-area.t); }
      for(const st of arr){ const q = boxOf(st), m = inkPad(st); if(q.r+m > area.l && q.l-m < area.r && q.b+m > area.t && q.t-m < area.b) paintTo(st, dctx, dhctx); }
      dctx.restore(); dhctx.restore();
    }
    else { for(const g of [dctx, dhctx]){ g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,done.width,done.height); g.setTransform(RES,0,0,RES,0,0); }
      arr.forEach(st=>paintTo(st, dctx, dhctx)); }
    doneSig = sig; hlShown = true; doneAt = {k, n, first: n ? arr[0].id : "", last: n ? arr[n-1].id : "", arr:arr.slice()};
  }
  ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,ink.width,ink.height); ctx.drawImage(done, 0, 0);
  ctx.setTransform(RES,0,0,RES,0,0);
  const mine = incOk(stroke) && stroke.k===k ? stroke : null;   /* 내 펜·색연필 획: 앞부분은 판서 판, 끝부분은 tip (위 '긋는 중 빠르게 그리기') */
  const live = Object.values(LIVE).filter(st=>st.k===k); if(stroke && !mine) live.push(stroke);
  /* 형광펜 판은 바뀔 때만 다시 그림(긋는 중인 형광펜·지우개가 있거나, 방금 끝났거나, 장이 바뀜) */
  const hlNow = live.some(st=>onHl(st) || onBoth(st));
  const hlHas = arr.some(onHl) || live.some(onHl); if(hlHas!==hlUse){ hlUse = hlHas; hlSync(); }
  if(hlShown || hlNow){
    hctx.setTransform(1,0,0,1,0,0); hctx.clearRect(0,0,hlc.width,hlc.height); hctx.drawImage(doneH, 0, 0);
    hctx.setTransform(RES,0,0,RES,0,0);
  }
  live.forEach(st=>paintTo(st, ctx, hctx));
  if(mine){ const f = incFixed(mine); incDraw(mine, ctx, 0, f); INC = {st:mine, sig:doneSig, k, f}; drawTip(mine, f, null); }
  else { INC = null; clearTip(); }
  hlShown = hlNow;
  ERINC = stroke && stroke.t==="er" ? {st:stroke, n:stroke.pts.length, sig:doneSig} : null;
  if(document.body.classList.contains("drawing")) buildUndoState();
}
function buildUndoState(){
  $("undoBtn").style.opacity = (UNDO[skey()]||[]).length ? "" : ".4";
  $("redoBtn").style.opacity = (REDO[skey()]||[]).length ? "" : ".4";
}

/* ---------- 도형 ---------- */
function sampleLine(a, b, step = 4){
  const n = Math.max(1, Math.round(Math.hypot(b[0]-a[0], b[1]-a[1]) / step)), out = [];
  for(let i=0;i<=n;i++) out.push([a[0]+(b[0]-a[0])*i/n, a[1]+(b[1]-a[1])*i/n, .5]);
  return out;
}
function polyPts(vs){ let out = []; vs.forEach((v,i)=>{ const seg = sampleLine(v, vs[(i+1)%vs.length]); out = out.concat(i ? seg.slice(1) : seg); }); return out; }
function ellipsePts(cx, cy, rx, ry){ const n = Math.max(32, Math.round((rx+ry)*.6)), out = []; for(let i=0;i<=n;i++){ const a = -Math.PI/2 + i/n*Math.PI*2; out.push([cx+rx*Math.cos(a), cy+ry*Math.sin(a), .5]); } return out; }
function bez(a, b, c, d, n = 24){ const out = []; for(let i=1;i<=n;i++){ const s = i/n, u = 1-s;
  out.push([u*u*u*a[0] + 3*u*u*s*b[0] + 3*u*s*s*c[0] + s*s*s*d[0], u*u*u*a[1] + 3*u*u*s*b[1] + 3*u*s*s*c[1] + s*s*s*d[1], .5]); } return out; }
/* 하트: 둥근 두 봉우리 + 얕게 들어간 가운데 + 아래 뾰족 (0~1 상자 기준 베지어) */
const HEART = [[.5,.97], [[.36,.86],[.03,.63],[.03,.36]], [[.03,.14],[.17,.04],[.29,.04]], [[.41,.04],[.47,.11],[.5,.21]],
               [[.53,.11],[.59,.04],[.71,.04]], [[.83,.04],[.97,.14],[.97,.36]], [[.97,.63],[.64,.86],[.5,.97]]];
function heartPts(l, t, w, h){
  const m = q=>[l + q[0]*w, t + q[1]*h]; let cur0 = m(HEART[0]), out = [[...cur0, .5]];
  for(let i=1;i<HEART.length;i++){ const [c1, c2, e] = HEART[i].map(m); out = out.concat(bez(cur0, c1, c2, e)); cur0 = e; }
  return out;
}
/* 별: 반듯한 한 붓 그리기 별(꼭짓점 0→2→4→1→3→0) — 펜·색연필 모두 같은 모양 */
function starPts(l, t, w, h){
  const cx = l + w/2, rx = w/1.902, ry = h/1.809, cy = t + ry;
  if(Math.max(w, h) < 6) return [];
  const v = [0,1,2,3,4].map(k=>{ const a = (-90 + 72*k) * Math.PI/180; return [cx + rx*Math.cos(a), cy + ry*Math.sin(a)]; });
  const order = [0,2,4,1,3,0].map(k=>v[k]);
  let out = [[...order[0], .5]]; for(let i=1;i<6;i++) out = out.concat(sampleLine(order[i-1], order[i]).slice(1));
  return out;
}
/* 손으로 그린 원: 살짝 기울고, 한 바퀴보다 조금 더 돌아 끝이 바깥으로 빠짐 */
function handCircle(cx, cy, rx, ry){
  const n = Math.max(40, Math.round((rx+ry)*.7)), out = [], rot = -.12, a0 = .62*Math.PI;
  for(let i=0;i<=n;i++){
    const s = i/n * 1.1, a = a0 - s*Math.PI*2, k = .955 + .09*s;
    const x = rx*k*Math.cos(a), y = ry*k*Math.sin(a);
    out.push([cx + x*Math.cos(rot) - y*Math.sin(rot), cy + x*Math.sin(rot) + y*Math.cos(rot), .5]);
  }
  return out;
}
const circleFor = (base, cx, cy, rx, ry) => base==="pc" ? handCircle(cx, cy, rx, ry) : ellipsePts(cx, cy, rx, ry);
function shapePts(kind, x0, y0, x1, y1, base){
  const l = Math.min(x0,x1), r = Math.max(x0,x1), t = Math.min(y0,y1), b = Math.max(y0,y1), w = r-l, h = b-t;
  if(kind==="circle") return circleFor(base, (l+r)/2, (t+b)/2, w/2, h/2);
  if(kind==="star") return starPts(l, t, w, h);
  if(kind==="tri") return polyPts([[(l+r)/2, t], [r, b], [l, b]]);
  if(kind==="rect") return polyPts([[l,t],[r,t],[r,b],[l,b]]);
  if(kind==="heart") return heartPts(l, t, w, h);
  return [];
}
/* 꾹 누르면 정리: 열린 선 → 직선, 닫힌 모양 → 원(타원)·세모·네모 */
function rdp(pts, eps){
  if(pts.length < 3) return pts.slice();
  const [a, b] = [pts[0], pts[pts.length-1]]; let mi = 0, md = 0;
  const L = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1;
  for(let i=1;i<pts.length-1;i++){ const d = Math.abs((b[0]-a[0])*(a[1]-pts[i][1]) - (a[0]-pts[i][0])*(b[1]-a[1])) / L; if(d > md){ md = d; mi = i; } }
  if(md <= eps) return [a, b];
  return rdp(pts.slice(0, mi+1), eps).slice(0, -1).concat(rdp(pts.slice(mi), eps));
}
function recognize(st){
  const p = st.pts, xs = p.map(q=>q[0]), ys = p.map(q=>q[1]);
  const l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys), size = Math.max(r-l, b-t);
  if(size < 40) return null;                        /* 글자 크기의 획은 정리하지 않음: 쓰다가 잠깐 멈춰도 글씨가 직선·원으로 바뀌지 않게 */
  const gap = Math.hypot(p[0][0]-p[p.length-1][0], p[0][1]-p[p.length-1][1]);
  if(gap > size*.3){                               /* 거의 곧은 선만 직선으로(ㄱ, ㄴ, ㄹ처럼 꺾인 획은 그대로) */
    const a = p[0], b2 = p[p.length-1]; let md = 0;
    for(const q of p) md = Math.max(md, Math.abs((b2[0]-a[0])*(a[1]-q[1]) - (a[0]-q[0])*(b2[1]-a[1])) / gap);
    return md <= Math.max(6, gap*.2) ? {kind:"line"} : null;
  }
  const cx = (l+r)/2, cy = (t+b)/2, rx = Math.max(1,(r-l)/2), ry = Math.max(1,(b-t)/2);
  const err = p.reduce((s,q)=>s + Math.abs(Math.hypot((q[0]-cx)/rx, (q[1]-cy)/ry) - 1), 0) / p.length;
  if(err < .13) return {kind:"ellipse", pts:circleFor(st.t, cx, cy, rx, ry), open:st.t==="pc"};
  const ring = p.concat([p[0]]); let m = 0, md = 0;   /* 시작점에서 가장 먼 점에서 둘로 나눠 꼭짓점 찾기 */
  ring.forEach((q,i)=>{ const d = Math.hypot(q[0]-p[0][0], q[1]-p[0][1]); if(d > md){ md = d; m = i; } });
  let v = rdp(ring.slice(0, m+1), size*.12).slice(0, -1).concat(rdp(ring.slice(m), size*.12)); v = v.slice(0, -1);
  if(v.length > 1 && Math.hypot(v[0][0]-v[v.length-1][0], v[0][1]-v[v.length-1][1]) < size*.15) v = v.slice(0, -1);
  if(v.length===3 || v.length===4) return {kind:"poly", pts:polyPts(v)};
  if(err < .22) return {kind:"ellipse", pts:circleFor(st.t, cx, cy, rx, ry), open:st.t==="pc"};
  return null;
}

/* ---------- 입력 ---------- */
const SMOOTH = .42;                               /* 선 보정: 1이면 보정 없음, 작을수록 더 매끈 */
/* 펜(태블릿 펜)은 빠르게 그을수록 보정을 줄임(최대 .85): 천천히 쓸 땐 떨림을 잡고, 빠르게 그을 땐 선이 펜에 바로 붙어 오고
   글자 모서리가 뭉개지지 않게. 늘 .42면 빠른 획에서 선 끝이 펜보다 처져 따라오다 뒤늦게 휘어 들어와 출렁여 보였음. 마우스는 예전 그대로 */
const smoothK = (st, L, q)=>{
  if(st.t==="er") return 1;                        /* 지우개는 보정 없이 커서(동그라미) 자리를 그대로 지움 */
  if(!st.pen) return SMOOTH;
  const u = Math.min(1, Math.max(0, (Math.hypot(q[0]-L[0], q[1]-L[1]) - 1.5) / 6));
  return SMOOTH + (.85 - SMOOTH) * u;
};
/* 펜 획의 보정은 시간 기준(One Euro 거르개): 천천히 그으면 떨림을 잡고 빨라질수록 덜 거름.
   예전엔 '신호 한 번마다 42%'라 신호가 잦은 펜과 드문 펜의 필기감이 달랐고, 작은 글씨의 모서리와 받침이 둥글게 뭉개졌음 */
const EU = {min:5, beta:.25, d:12};                /* min: 멈춰 있을 때 거르는 정도(Hz), beta: 빨라질 때 풀리는 정도, d: 빠르기를 재는 거르개(Hz) */
function euro(F, q, t){
  const dt = Math.max(3.5, Math.min(60, t - F.t)) / 1000, al = fc => 1 / (1 + 1/(2*Math.PI*fc*dt));
  const vx = (q[0]-F.rx)/dt, vy = (q[1]-F.ry)/dt, kd = al(EU.d);
  F.vx += (vx-F.vx)*kd; F.vy += (vy-F.vy)*kd; F.rx = q[0]; F.ry = q[1]; F.t = t;
  const k = al((EU.min + EU.beta*Math.hypot(F.vx, F.vy)) * Math.max(1, ZM.s));   /* 확대해서 쓰면 그만큼 덜 거름(화면에서 보이는 느낌이 같게) */
  F.x += (q[0]-F.x)*k; F.y += (q[1]-F.y)*k; F.p += ((q[2] ?? .5)-F.p)*k;
  return [F.x, F.y, F.p];
}
let holdT = 0, holdAt = null;
function addPt(q, t){
  const L = stroke.pts[stroke.pts.length-1], lp = L[2] ?? .5, qp = q[2] ?? .5;
  let s;
  if(stroke.t==="er"){                             /* 지우개: 빠르게 문질러 점이 성길 때 사이를 곡선으로 채움(지워진 가장자리가 각지지 않게) */
    const a = stroke.ep || L, dx = q[0]-L[0], dy = q[1]-L[1], len = Math.hypot(dx, dy); if(len < .8) return;
    const n = Math.min(40, Math.ceil(len/5)), mx = (q[0]-a[0])/2, my = (q[1]-a[1])/2;
    for(let i=1;i<n;i++){ const u = i/n, u2 = u*u, u3 = u2*u, h1 = u3-2*u2+u, h2 = 3*u2-2*u3, h3 = u3-u2; stroke.pts.push([L[0]+h1*mx+h2*dx+h3*dx, L[1]+h1*my+h2*dy+h3*dy, .5]); }
    stroke.pts.push([q[0], q[1], .5]); if(stroke.ep) stroke.ep = L; else Object.defineProperty(stroke, "ep", {value:L, writable:true, enumerable:false}); stroke.raw = q; return;
  }
  if(stroke.pen && stroke.t==="pen"){
    if(!stroke.eu) Object.defineProperty(stroke, "eu", {value:{x:L[0], y:L[1], p:lp, rx:L[0], ry:L[1], vx:0, vy:0, t:stroke.ts}, enumerable:false});
    s = euro(stroke.eu, q, t);
  } else { const k = smoothK(stroke, L, q); s = [L[0] + (q[0]-L[0])*k, L[1] + (q[1]-L[1])*k, lp + (qp-lp)*k]; }
  stroke.raw = q;
  if(Math.hypot(s[0]-L[0], s[1]-L[1]) >= (stroke.t==="pen" ? .5 : .8) / Math.max(1, ZM.s)) stroke.pts.push(s);   /* 확대해서 작게 쓸 때도 점이 성기지 않게 */
  if(!holdAt || Math.hypot(q[0]-holdAt[0], q[1]-holdAt[1]) > 4){   /* 움직이는 동안은 꾹 누르기 시간 다시 셈 */
    holdAt = q; clearTimeout(holdT);
    if(stroke.t==="pen" || stroke.t==="pc") holdT = setTimeout(snapStroke, 550);
  }
}
/* 직선은 웬만하면 가로(180°)·세로(90°)로: tol도 안쪽이면 맞춤 (90이면 늘 맞춤) */
function hv(a, q, tol){
  const dx = q[0]-a[0], dy = q[1]-a[1], ang = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI);   /* 0~180 */
  const toH = Math.min(ang, 180-ang), toV = Math.abs(90-ang);
  if(toH <= toV && toH <= tol) return [q[0], a[1], q[2]];
  if(toV < toH && toV <= tol) return [a[0], q[1], q[2]];
  return q;
}
/* 밑줄: 가로선이 글자 줄의 아랫부분~바로 밑에 걸치면 그 글자 바로 밑으로 붙임 */
let TEXTR = null;                                 /* 직선으로 정리될 때 처음 한 번만 잼. 예전엔 획을 시작할 때마다 쟀는데, 글이 많은 장에서는 그만큼 첫 점이 늦게 찍혔음 */
function textRects(){
  const sl = slides[cur]; if(!sl) return [];
  const sr = stage.getBoundingClientRect(), sc = sr.width/1280, out = [];
  const tw = document.createTreeWalker(sl, NodeFilter.SHOW_TEXT, {acceptNode:n=>n.nodeValue.trim() ? 1 : 2});
  const rg = document.createRange();
  for(let n; (n = tw.nextNode());){
    const pe = n.parentElement; if(!pe || getComputedStyle(pe).visibility==="hidden") continue;
    rg.selectNodeContents(n);
    for(const rc of rg.getClientRects()) if(rc.width > 2) out.push({l:(rc.left-sr.left)/sc, r:(rc.right-sr.left)/sc, t:(rc.top-sr.top)/sc, b:(rc.bottom-sr.top)/sc});
  }
  return out;
}
function underline(a, e){
  if(Math.abs(e[1]-a[1]) > .01 || Math.abs(e[0]-a[0]) < 12 || !stroke || stroke.free) return sampleLine(a, e);
  const x0 = Math.min(a[0], e[0]), x1 = Math.max(a[0], e[0]), y = a[1];
  let best = null, bd = 1e9;
  for(const r of (TEXTR ||= textRects())){
    const h = r.b - r.t, ov = Math.min(x1, r.r) - Math.max(x0, r.l);
    if(ov < 8 || y < r.t + h*.45 || y > r.b + 16) continue;   /* 글자 줄 아래쪽 절반 ~ 바로 밑 16px */
    const d = Math.abs(y - r.b); if(d < bd){ bd = d; best = r; }
  }
  if(!best) return sampleLine(a, e);
  const yy = best.b - (best.b - best.t)*.1 + stroke.w/2;
  return sampleLine([a[0], yy, .5], [e[0], yy, .5]);
}
function freeAngle(){                             /* 직선 도구: 꾹 누르고 있으면 자유 각도 */
  if(!stroke || stroke.shape!=="line" || stroke.free) return;
  stroke.free = true; toast("자유 각도로 그려요");
}
function snapStroke(){
  if(!stroke || stroke.snap || stroke.shape) return;
  const res = recognize(stroke); if(!res) return;
  if(res.kind==="line"){ stroke.snap = "line"; stroke.pts = underline(stroke.pts[0], hv(stroke.pts[0], stroke.raw || stroke.pts[stroke.pts.length-1], 15)); }
  else { stroke.snap = "shape"; stroke.closed = !res.open; stroke.pts = res.pts; }
  delete stroke.raw; drawInk(); sendLive(true);
}
function pos(e, r = ink.getBoundingClientRect()){ return [(e.clientX-r.left)/r.width*1280, (e.clientY-r.top)/r.height*720, e.pointerType==="pen" && e.pressure ? e.pressure : .5]; }
let lastLive = 0, liveSent = null;               /* liveSent: 지난번에 보낸 획(id, 점 배열, 보낸 점 수) */
/* 긋는 중 보내기: 상대가 받을 수 있으면 새로 늘어난 점만 보냄(예전엔 40ms마다 획 전체를 보내 긴 획일수록 밀렸음).
   점 배열이 통째로 바뀌는 경우(도형, 꾹 눌러 정리, 형광펜)는 전체를 보냄 */
function sendLive(force){
  if(!conns.length || !(force || Date.now()-lastLive > 40)) return;
  lastLive = Date.now();
  const st = stroke, open = conns.filter(c=>c.open);
  if(st && st.pts && open.length && open.every(c=>c.caps && c.caps.includes("dl"))){
    const s = liveSent;
    if(s && s.id===st.id && s.pts===st.pts && st.pts.length >= s.n){
      const meta = {}; for(const key in st) if(key!=="pts" && key!=="raw") meta[key] = st[key];
      send({type:"live", who:ME, st:meta, p0:s.n, add:st.pts.slice(s.n)});
      s.n = st.pts.length; return;
    }
    liveSent = {id:st.id, pts:st.pts, n:st.pts.length};
  } else liveSent = null;
  send({type:"live", who:ME, st});
}
let activeId = null;                              /* 지금 긋고 있는 펜(마우스)의 번호. 다른 포인터(손바닥)의 움직임·떼기는 무시 */
function startStroke(e){
  if(e.pointerType==="touch") return;              /* 손가락·손바닥은 무시, 펜(과 마우스)으로만 판서 */
  if(stroke && activeId!==null && e.pointerId!==activeId) return;
  activeId = e.pointerId;
  try{ ink.setPointerCapture(e.pointerId); }catch(err){}
  const q = pos(e);
  if(tool==="laser"){ laserDown = true; laserAt(q, "down", e.timeStamp); return; }
  if(tool==="se"){ seDown = true; seLast = null; seGone = []; eraseAt(q); return; }
  if(tool==="tx"){ if(TXE) txCommit(); else if(!(tapAt && tapAt.el)){ const old = txAt(q); txOpen(q, old); } return; }
  if(tool==="nt"){ ntDown(q); return; }
  if(tool==="ls"){ lsDown(q); return; }
  if(INKOFF) inkOff(false);                          /* 숨긴 채로 쓰기 시작하면 다시 보이게 */
  const base = tool==="shape" ? drawBase : tool, k = palOf(base);
  const c = base==="er" ? "#000" : colorOf(k);
  stroke = {t:base, c, w:SIZES[base][sel[base].s], pts:[q], k:skey(), id:ME + Date.now().toString(36), o:ME}; if(LSTY && (base==="pen" || base==="pc")) stroke.ls = LSTY;
  Object.defineProperty(stroke, "t0", {value:performance.now(), enumerable:false});   /* 시작 시각(저장·전송엔 안 들어감) */
  Object.defineProperty(stroke, "pen", {value:e.pointerType==="pen", enumerable:false});   /* 태블릿 펜으로 긋는지(선 보정용, 저장·전송엔 안 들어감) */
  Object.defineProperty(stroke, "ts", {value:e.timeStamp, enumerable:false});
  rawFed = false; TEXTR = null;
  if(tool==="shape"){ stroke.shape = shapeKind; stroke.x0 = q[0]; stroke.y0 = q[1]; stroke.closed = shapeKind==="tri" || shapeKind==="heart" || shapeKind==="star" || (shapeKind==="circle" && base!=="pc"); }
  holdAt = q; clearTimeout(holdT);
  if(stroke.shape==="line") holdT = setTimeout(freeAngle, 450);
  else if(tool!=="shape" && (base==="pen" || base==="pc")) holdT = setTimeout(snapStroke, 700);
  drawInk();
}
ink.addEventListener("pointerdown", startStroke);
ink.addEventListener("pointerdown", ()=>{ if(szOpen) szMenu(false); $("moreMenu").classList.remove("open"); });   /* 쓰기 시작하면 굵기 조절 막대는 닫힘 */
ink.addEventListener("pointermove", e=>{
  if(e.pointerType==="touch") return;
  if(activeId!==null && e.pointerId!==activeId) return;
  if(tool==="laser"){ const r = ink.getBoundingClientRect(), ev = e.getCoalescedEvents?.() || []; (ev.length ? ev : [e]).forEach(x=>laserAt(pos(x, r), laserDown ? "move" : "hover", x.timeStamp)); return; }
  if(tool==="se"){ if(seDown){ const r = ink.getBoundingClientRect(), ev = e.getCoalescedEvents?.() || []; (ev.length ? ev : [e]).forEach(x=>eraseAt(pos(x, r))); } return; }
  if(tool==="ls" || tool==="nt"){ if(LSD) lsMove(pos(e)); return; }
  if(!stroke) return;
  const r = ink.getBoundingClientRect(), q = pos(e, r);      /* 위치 계산용 판 크기는 한 번만 읽음 */
  if(stroke.shape==="line"){
    if(!holdAt || Math.hypot(q[0]-holdAt[0], q[1]-holdAt[1]) > 4){ holdAt = q; clearTimeout(holdT); if(!stroke.free) holdT = setTimeout(freeAngle, 450); }
    const a = [stroke.x0, stroke.y0];
    stroke.pts = underline(a, stroke.free ? q : hv(a, q, 90));
  }
  else if(stroke.shape){ const sp = shapePts(stroke.shape, stroke.x0, stroke.y0, q[0], q[1], stroke.t); stroke.pts = sp.length > 1 ? sp : [[stroke.x0, stroke.y0, .5]]; }
  else if(stroke.t==="hl" || stroke.t==="mm"){
    const [x0,y0] = stroke.pts[0]; let [x,y] = q;
    if(Math.abs(y-y0) < Math.abs(x-x0)*0.27) y = y0;
    stroke.pts = [[x0,y0],[x,y]];
  }
  else if(stroke.snap==="line") stroke.pts = underline(stroke.pts[0], hv(stroke.pts[0], q, 15));
  else if(stroke.snap) return;
  else {
    if(rawFed) return;                             /* 이미 pointerrawupdate에서 받아 그림(아래) */
    const ev = e.getCoalescedEvents?.() || []; (ev.length ? ev : [e]).forEach(x=>addPt(pos(x, r), x.timeStamp));
    if(stroke.t==="er" && eraseStep()){ sendLive(); return; }   /* 지우개: 다음 화면을 기다리지 않고 바로 */
    if(incStep(e, r)){ sendLive(); return; }      /* 펜·색연필: 다음 화면을 기다리지 않고 바로, 바뀐 곳만 그림 */
  }
  drawSoon(); sendLive();
});
/* 펜·색연필을 자유롭게 긋는 동안은 pointerrawupdate로 받음(크롬·엣지, https).
   pointermove는 브라우저가 다음 화면 직전에 모아서 한 번에 주므로 최대 한 화면(약 16ms) 늦음. rawupdate는 펜 신호가 오는 즉시 옴 */
let rawFed = false;
if("onpointerrawupdate" in window) ink.addEventListener("pointerrawupdate", e=>{
  if(e.pointerType==="touch" || !stroke || activeId===null || e.pointerId!==activeId) return;
  if(!incOk(stroke) || (tool!=="pen" && tool!=="pc")) return;   /* 도형·직선·꾹 눌러 정리된 획·형광펜·지우개는 pointermove에서 */
  rawFed = true;
  const r = ink.getBoundingClientRect(), ev = e.getCoalescedEvents?.() || [];
  (ev.length ? ev : [e]).forEach(x=>addPt(pos(x, r), x.timeStamp));
  if(incStep(e, r)) sendLive(); else { drawSoon(); sendLive(); }
});
let drawQ = 0;                                    /* 긋는 중 다시 그리기는 한 화면(프레임)에 한 번만 */
function drawSoon(){ if(!drawQ) drawQ = requestAnimationFrame(()=>{ drawQ = 0; if(!eraseStep()) drawInk(); }); }
/* 문지르는 지우개: 긋는 동안은 판 전체를 다시 그리지 않고 새로 움직인 구간만 두 판에서 지움(길게 문질러도, 필기가 많아도 가볍게).
   다른 사람이 긋는 중이거나 필기가 바뀌었으면 평소대로 전부 다시 그림 */
let ERINC = null;
function eraseStep(){
  const st = stroke, I = ERINC;
  if(!I || !st || I.st!==st || st.k!==skey() || I.sig!==sigOf(st.k, INK[st.k] || [])) return false;
  for(const id in LIVE) if(LIVE[id].k===st.k) return false;
  const p = st.pts; if(p.length <= I.n) return true;
  for(const g of [ctx, hctx]){
    g.save(); g.setTransform(RES,0,0,RES,0,0); g.globalCompositeOperation = "destination-out";
    g.lineWidth = st.w; g.lineCap = g.lineJoin = "round";
    g.beginPath(); g.moveTo(p[I.n-1][0], p[I.n-1][1]); for(let i=I.n;i<p.length;i++) g.lineTo(p[i][0], p[i][1]);
    g.stroke(); g.restore();
  }
  I.n = p.length; return true;
}
const endStroke = e=>{
  if(e && e.pointerId!==undefined && activeId!==null && e.pointerId!==activeId) return;   /* 손바닥 등 다른 손가락이 떨어진 것은 무시 */
  activeId = null;
  if(drawQ){ cancelAnimationFrame(drawQ); drawQ = 0; }
  if(laserDown){ laserDown = false; laserAt(null, "up"); }
  if(seDown){ seDown = false; seSkip = null; if(seGone.length) pushAct(skey(), {a:"rm", list:seGone}); seGone = []; buildUndoState(); }
  if(LSD){ if(tool==="nt") ntUp(); else lsUp(); }
  clearTimeout(holdT); holdAt = null;
  if(!stroke) return;
  if(stroke.raw){                                 /* 보정 때문에 덜 따라온 끝부분을 실제 끝점까지 이어 줌 */
    const L = stroke.pts[stroke.pts.length-1], q = stroke.raw;
    for(let i=1;i<=3;i++) stroke.pts.push([L[0]+(q[0]-L[0])*i/3, L[1]+(q[1]-L[1])*i/3, L[2] ?? .5]);
    delete stroke.raw;
  }
  if(stroke.t==="pen" && !stroke.shape && !stroke.snap && stroke.pts.every(p=>Math.hypot(p[0]-stroke.pts[0][0], p[1]-stroke.pts[0][1]) < 1.2)) stroke.pts.length = 1;   /* 콕 찍은 점은 점 하나로 */
  const keep = stroke.t==="hl" || stroke.t==="mm" || stroke.shape ? stroke.pts.length>1 : true;   /* 형광펜·도형은 클릭만 하면 버림 */
  if(keep){ touched = true; (INK[stroke.k] ||= []).push(stroke); pushAct(stroke.k, {a:"add", st:stroke}); send({type:"add", who:ME, st:stroke}); }
  stroke = null; drawInk();
};
ink.addEventListener("pointerup", endStroke);
ink.addEventListener("pointercancel", endStroke);
ink.addEventListener("pointerleave", ()=>{ if(tool==="laser" && !laserDown) laserAt(null, "out"); ERING = null; kickFx(); });
/* 펜 지우개: 펜 뒤쪽 지우개(buttons 32)나 옆 버튼(buttons 2)을 누르는 순간 지우개로(펜을 대기 전 떠 있을 때, 긋는 도중에도),
   펜을 떼면 원래 도구로. 대지 않고 버튼만 놓아도 원래 도구로 */
let penSwap = null, penDown = false, penSig = 0, penOff = 0, penOffT = 0;   /* penSig: 버튼 신호가 이어지기 시작한 때, penOff: 신호가 끊기기 시작한 때 */
/* 갤럭시탭 크롬은 S펜 옆 버튼을 누른 채 떠 있으면 buttons 1, 압력 0으로 보냄(대지 않은 상태에서만 판단) */
const penErase = e => e.pointerType==="pen" && ((e.buttons & 32) || (e.buttons & 2) || e.button===5 || e.button===2 ||
  (e.type==="pointermove" && !penDown && (e.buttons & 1) && !e.pressure));
/* 펜 버튼은 늘 획 지우개. 지우개 메뉴에서 고른 종류(eraseMode)는 바꾸지 않음 */
const swapIn = () => { if(penSwap || tool==="er" || tool==="se") return false; const em = eraseMode; penSwap = tool; setTool("se"); eraseMode = em; buildBar(); return true; };
/* 펜을 띄운 채 버튼을 누르고 움직여도 지나간 자리의 선을 지움(S펜은 화면에 대면 버튼 신호가 끊기는 기기가 있음) */
const hoverEnd = () => { if(seDown && !penDown){ seDown = false; if(seGone.length) pushAct(skey(), {a:"rm", list:seGone}); seGone = []; buildUndoState(); } };
const penBack = e=>{ if(e && e.pointerType!=="pen") return; clearTimeout(penOffT); penOff = 0; penSig = 0;
  if(penSwap){ const t = penSwap; penSwap = null; const em = eraseMode; setTool(t); eraseMode = em; buildBar(); ERING = null; kickFx(); } };
/* 떠 있을 때 버튼 신호는 가끔 한두 번 빠지거나 섞여 옴: 120ms 넘게 끊겨야 놓은 것으로 봄(도구가 깜빡이며 바뀌지 않게) */
const PEN_OFF = 120, PEN_ON = 60;
ink.addEventListener("pointerdown", e=>{
  if(e.pointerType!=="pen") return;
  hoverEnd(); penDown = true; lastPen = performance.now(); pinch = null;
  if(penOff && !penErase(e)) penBack(e);           /* 버튼을 놓자마자(120ms 안) 대면 바로 원래 도구로 씀 */
  clearTimeout(penOffT); penOff = 0;
  if(penErase(e)) swapIn();
}, true);                                          /* 그리기 처리보다 먼저 */
ink.addEventListener("pointermove", e=>{
  if(e.pointerType!=="pen") return;
  const now = lastPen = performance.now();
  if(penErase(e)){
    clearTimeout(penOffT); penOff = 0;
    if(!penSig) penSig = now;
    if(!(penSwap || tool==="er" || tool==="se")){
      const mid = penDown && e.pointerId===activeId && (stroke || laserDown);   /* 긋는 도중: 지금 선은 끝내고 이 자리부터 지우개로 */
      if(mid){
        /* 대자마자 버튼 신호가 늦게 온 경우: 막 시작한 짧은 선은 남기지 않음(지우려던 자리에 점이 찍히지 않게) */
        if(stroke && !laserDown && stroke.pts.length < 12 && now - (stroke.t0 || 0) < 250){ stroke = null; clearTimeout(holdT); holdAt = null; activeId = null; send({type:"live", who:ME, st:{k:null}}); drawInk(); }
        else { const sid = stroke && stroke.id, q = pos(e); endStroke(e); seSkip = {id:sid, x:q[0], y:q[1]}; }
      }
      swapIn();
      if(mid) startStroke(e);
    }
    /* 떠 있는 채로 지우기는 신호가 잠깐(60ms) 이어진 뒤에만: 펜을 뗄 때 섞여 오는 신호 하나로 선이 지워지지 않게 */
    if(!penDown && penSwap && tool==="se" && !seDown && now - penSig >= PEN_ON){ seDown = true; seLast = null; seGone = []; eraseAt(pos(e)); }
  }
  else if(penSwap && !penDown){                    /* 떠 있는 채로 버튼만 놓음 */
    penSig = 0;
    if(!penOff){ penOff = now; clearTimeout(penOffT); penOffT = setTimeout(()=>{ if(penOff && !penDown){ hoverEnd(); penBack(); } }, PEN_OFF); }
  }
  else penSig = 0;
}, true);
const penUp = e=>{ if(e.pointerType!=="pen") return; penDown = false; penBack(e); };
ink.addEventListener("pointerup", penUp);
ink.addEventListener("pointercancel", penUp);
ink.addEventListener("contextmenu", e=>e.preventDefault());   /* 펜 옆 버튼이 오른쪽 클릭 메뉴를 띄우지 않게 */
/* 판서 중에도 슬라이드 안 버튼(정답 등)이 눌리게: 그림판 아래 누를 수 있는 것을 콕 찍으면(짧게, 거의 안 움직이고) 점은 버리고 그것을 누름 */
const TAPPABLE = ".q, button, a[href], [onclick], input, select, label, summary, [role=button]";
let tapAt = null;
/* 손가락 커서로 누르게 꾸민 것(목차 줄, 주소 없는 링크 등)도 버튼으로 봄. 장의 1/4보다 큰 것과 문단(p) 속 글은 필기 자리라 뺌 */
const pointerTap = el => {
  if(!el || el===stage || !stage.contains(el) || el.closest("p") || getComputedStyle(el).cursor!=="pointer") return null;
  let r = el; while(r.parentElement && r.parentElement!==stage && getComputedStyle(r.parentElement).cursor==="pointer") r = r.parentElement;
  const b = r.getBoundingClientRect(), s = stage.getBoundingClientRect();
  return b.width * b.height <= s.width * s.height * .25 ? el : null;
};
const tapTarget = (x, y) => {
  let top = null;
  for(const el of document.elementsFromPoint(x, y)){ if(bd.contains(el)) continue; top = top || el; const t = el.closest(TAPPABLE); if(t && stage.contains(t)) return t; }
  return pointerTap(top);
};
const TYPEIN = "textarea, select, input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=range]):not([type=color]):not([type=file])";
ink.addEventListener("pointerdown", e=>{ if(e.pointerType==="touch") return; tapAt = {x:e.clientX, y:e.clientY, t:performance.now(), el:tapTarget(e.clientX, e.clientY)}; }, true);
ink.addEventListener("pointermove", e=>{ const p = tapAt; if(p && e.pointerType!=="touch") p.m = Math.max(p.m||0, Math.hypot(e.clientX-p.x, e.clientY-p.y)); }, true);
ink.addEventListener("pointerup", e=>{
  if(e.pointerType==="touch") return;
  const p = tapAt; tapAt = null;
  if(p && performance.now()-p.t <= 300 && (p.m||0) <= 6 && mmToggleAt(e.clientX, e.clientY)){
    if(stroke){ stroke = null; clearTimeout(holdT); holdAt = null; send({type:"live", who:ME, st:{k:null}}); drawInk(); }
    return;
  }
  if(!p || !p.el || performance.now()-p.t > 300 || (p.m||0) > 6 || Math.hypot(e.clientX-p.x, e.clientY-p.y) > 6) return;   /* 움직인 거리 전체로 판단: 빈칸에 o를 쓰고 제자리로 와도 그림으로 남음 */
  if(stroke){ stroke = null; clearTimeout(holdT); holdAt = null; send({type:"live", who:ME, st:{k:null}}); drawInk(); }
  p.el.click();
  if(p.el.matches(TYPEIN)){ try{ p.el.focus(); }catch(err){} }   /* 글자 넣는 칸(쪽 이동 등)은 바로 칠 수 있게 */
}, true);                                          /* 그리기 끝내기(endStroke)보다 먼저 */
/* 암기펜: 칠한 곳을 콕 누르면 보였다 가렸다 (판서를 켰을 때도, 껐을 때도). 같이 쓰기 상대에게도 맞춰짐 */
function mmHit(x, y){
  const r = ink.getBoundingClientRect(); if(!r.width) return null;
  const q = [(x - r.left) / r.width * 1280, (y - r.top) / r.height * 720], arr = INK[skey()] || [];
  for(let j=arr.length-1;j>=0;j--){ const st = arr[j]; if(st.t!=="mm") continue;
    const p = st.pts; for(let i=1;i<p.length;i++) if(segDist(q[0], q[1], p[i-1], p[i]) <= st.w/2) return st; }
  return null;
}
function mmSet(st, op){ st.op = op; doneSig = ""; touched = true; drawInk(); }
function mmToggleAt(x, y){ const st = mmHit(x, y); if(!st) return false; mmSet(st, !st.op); send({type:"mm", k:skey(), id:st.id, op:st.op}); return true; }
document.addEventListener("click", e=>{
  if(document.body.classList.contains("drawing") || !stage.contains(e.target)) return;
  if(mmToggleAt(e.clientX, e.clientY)){ e.preventDefault(); e.stopPropagation(); }
}, true);
/* 지우개 크기 고리: 지우개를 쓸 때 커서 자리에 지워질 크기만큼 동그라미(획 지우개는 점선) */
let ERING = null;
ink.addEventListener("pointermove", e=>{
  if(tool!=="er" && tool!=="se"){ if(ERING){ ERING = null; kickFx(); } return; }
  const q = pos(e); ERING = {x:q[0], y:q[1], r: tool==="er" ? SIZES.er[sel.er.s]/2 : Math.max(4, SIZES.se[sel.se.s]), se: tool==="se"}; kickFx();
});
/* 획 지우개: 지나간 자리에 닿은 선을 통째로 지움(내 선·상대 선 모두). 문지르는 지우개 자국은 건드리지 않음 */
let seDown = false, seLast = null, seGone = [];
/* 긋다가 펜 버튼을 누르면 지우개가 그 선 끝에서 시작함: 방금 그은 선은 지우개가 24px 넘게 움직이기 전까지 지우지 않음 */
let seSkip = null;
function segDist(px, py, a, b){
  const dx = b[0]-a[0], dy = b[1]-a[1], L = dx*dx + dy*dy;
  const u = L ? Math.max(0, Math.min(1, ((px-a[0])*dx + (py-a[1])*dy) / L)) : 0;
  return Math.hypot(px - (a[0]+dx*u), py - (a[1]+dy*u));
}
function eraseAt(q){                             /* 빠르게 문질러도 건너뛰지 않게 지난 위치와의 사이를 4px 간격으로 채워 검사 */
  const from = seLast || q; seLast = q;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0]-from[0], q[1]-from[1]) / 4));
  for(let i=1;i<=n;i++) eraseOne([from[0] + (q[0]-from[0])*i/n, from[1] + (q[1]-from[1])*i/n]);
}
/* 획마다 둘레 상자를 한 번만 계산해 두고, 상자에서 먼 선은 점 하나하나 재지 않음(획이 많아도 지우개가 버벅이지 않게) */
const BOX = new WeakMap();
function boxOf(st){
  let b = BOX.get(st);
  if(!b || b.n!==st.pts.length){
    let l = 1e9, t = 1e9, r = -1e9, bt = -1e9;
    for(const q of st.pts){ if(q[0]<l) l = q[0]; if(q[0]>r) r = q[0]; if(q[1]<t) t = q[1]; if(q[1]>bt) bt = q[1]; }
    b = {l, t, r, b:bt, n:st.pts.length}; BOX.set(st, b);
  }
  return b;
}
function eraseOne(q){
  const k = skey(), arr = INK[k]; if(!arr || !arr.length) return;
  if(seSkip && Math.hypot(q[0]-seSkip.x, q[1]-seSkip.y) > 24) seSkip = null;
  let hit = false;
  for(let j=arr.length-1;j>=0;j--){
    const st = arr[j]; if(st.t==="er" || !st.pts || !st.pts.length || (seSkip && st.id===seSkip.id)) continue;
    const R = SIZES.se[sel.se.s] + st.w/2, p = st.pts, bx = boxOf(st);
    if(q[0] < bx.l-R || q[0] > bx.r+R || q[1] < bx.t-R || q[1] > bx.b+R) continue;
    let on = p.length===1 ? Math.hypot(q[0]-p[0][0], q[1]-p[0][1]) <= R : st.t==="tx" && q[0] >= bx.l-R && q[0] <= bx.r+R && q[1] >= bx.t-R && q[1] <= bx.b+R;   /* 글자는 상자 안에 닿으면 */
    for(let i=1;i<p.length && !on;i++) if(segDist(q[0], q[1], p[i-1], p[i]) <= R) on = true;
    if(on){ seGone.push({st, i:j}); arr.splice(j,1); send({type:"del", k, id:st.id}); hit = true; }
  }
  if(hit){ touched = true; drawSoon(); }
}


/* 되돌리기·다시 실행: 내가 한 일(긋기, 획 지우기, 모두 지우기)을 장마다 순서대로 기억 */
const UNDO = {};                                   /* 슬라이드 이름 → [{a:"add", st} | {a:"rm", list:[{st, i}]}] (지운 순서대로) */
function pushAct(k, act){ (UNDO[k] ||= []).push(act); REDO[k] = []; }
function removeIds(k, ids){ const a = INK[k] || []; for(let j=a.length-1;j>=0;j--) if(ids.has(a[j].id)){ send({type:"del", k, id:a[j].id}); a.splice(j,1); } }
function putBack(k, list){ const a = INK[k] ||= []; for(let n=list.length-1;n>=0;n--){ const {st, i} = list[n]; if(a.some(s=>s.id===st.id)) continue; a.splice(Math.min(i, a.length), 0, st); send({type:"add", who:ME, st}); } }
/* 고른 필기를 새 획으로 바꿈(글자로·수식으로): 되돌리기 한 번에 원래 필기로 */
function replaceInkSt(k, ids, add){
  const a = INK[k] ||= [], list = [];
  for(let j=a.length-1;j>=0;j--) if(ids.has(a[j].id)){ list.push({st:a[j], i:j}); send({type:"del", k, id:a[j].id}); a.splice(j,1); }
  add.forEach(st=>{ a.push(st); send({type:"add", who:ME, st}); });
  pushAct(k, {a:"rep", list, add}); touched = true; doneSig = ""; drawInk();
}
function undoInk(){
  txCommit(); if(SEL){ SEL = null; kickFx(); }
  const k = skey(), u = UNDO[k] || [], a = INK[k] ||= [];
  while(u.length){
    const act = u.pop();
    if(act.a==="mv"){ if(!mvApply(k, act.list, "b")) continue; }
    else if(act.a==="rep"){ removeIds(k, new Set(act.add.map(s=>s.id))); putBack(k, act.list); }
    else if(act.a==="add"){
      const j = a.findIndex(s=>s.id===act.st.id); if(j<0) continue;   /* 상대가 이미 지운 선이면 건너뜀 */
      a.splice(j,1); send({type:"del", k, id:act.st.id});
    } else {                                       /* 지운 선 되살리기: 지운 순서의 반대로 제자리에 */
      for(let n=act.list.length-1;n>=0;n--){ const {st, i} = act.list[n];
        if(a.some(s=>s.id===st.id)) continue; a.splice(Math.min(i, a.length), 0, st); send({type:"add", who:ME, st}); }
    }
    (REDO[k] ||= []).push(act); break;
  }
  drawInk();
}
function redoInk(){
  if(SEL){ SEL = null; kickFx(); }
  const k = skey(), r = REDO[k] || []; if(!r.length) return;
  const act = r.pop(), a = INK[k] ||= [];
  if(act.a==="mv") mvApply(k, act.list, "a");
  else if(act.a==="rep"){ removeIds(k, new Set(act.list.map(x=>x.st.id))); act.add.forEach(st=>{ if(!a.some(s=>s.id===st.id)){ a.push(st); send({type:"add", who:ME, st}); } }); }
  else if(act.a==="add"){ if(!a.some(s=>s.id===act.st.id)){ a.push(act.st); send({type:"add", who:ME, st:act.st}); } }
  else removeIds(k, new Set(act.list.map(x=>x.st.id)));
  (UNDO[k] ||= []).push(act); drawInk();
}
function clearInk(){
  if(SEL){ SEL = null; kickFx(); }                 /* 올가미로 골라 둔 것도 바로 풀기(되돌리기·다시 실행과 같게) */
  const k = skey(), a = INK[k] || []; if(!a.length) return;
  pushAct(k, {a:"rm", list:a.map((st,i)=>({st, i})).reverse()});
  INK[k] = []; send({type:"clear", k}); drawInk();
}


/* ---------- 글자 넣기 (도구 tx) ---------- */
/* 누른 자리에 글자 칸이 열리고, Enter로 넣으면 글자 획 {t:"tx", text, fs, pts:둘레 상자}이 됨(지우개·되돌리기·같이 쓰기 모두 보통 획처럼) */
const TXWN = ["보통", "굵게", "아주 굵게"];
/* 글자 글꼴: 기본 혜민체. 고른 글꼴은 획에 ff로 남아 상대 화면·다시 열 때도 같은 글꼴 (ff 없는 예전 글자는 페이지 글꼴 Body) */
const TXF = {hm:["혜민", "BdHyemin"], dg:["미소", "BdMiso"], cf:["써라운드", "BdSsurround"], mg:["고딕", '"Malgun Gothic"'], pg:["슬라이드", "Body"]};
const TXFK = Object.keys(TXF);
let TXFN = "hm"; try{ const v = localStorage.getItem("boardTextFont"); if(TXF[v]) TXFN = v; }catch(e){}
const fontLoaded = new Set();
const TXFONT = (fs, fw = 0, ff) => { const f = `${fw ? 700 : 400} ${fs}px ${ff && TXF[ff] ? TXF[ff][1] + "," : ""}Body,"Malgun Gothic",sans-serif`;
  if(ff && document.fonts && !fontLoaded.has(ff + fw)){ fontLoaded.add(ff + fw); document.fonts.load(f).then(()=>{ doneSig = ""; drawInk(); }).catch(()=>{}); }
  return f; };
const txLine = (fs, fw) => fw===2 ? fs*.07 : 0;    /* 아주 굵게: 굵은 글꼴 위에 같은 색 테두리를 덧그림(글꼴에 굵은 모양이 없어도 굵어 보이게) */
function paintText(st, g){
  if(TXE && TXE.st===st) return;                   /* 고치는 중인 글자는 글자 칸만 보임 */
  const [x, y] = st.pts[0], fs = st.fs || 30, fw = st.fw || 0, lw = txLine(fs, fw);
  if(st.bg) return paintNote(st, g);
  if(st.mx && mathPaint(st, g)) return;
  g.save(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  g.fillStyle = g.strokeStyle = st.c; g.font = TXFONT(fs, fw, st.ff); g.textBaseline = "top"; g.lineJoin = "round"; g.lineWidth = lw;
  String(st.text || "").split("\n").forEach((ln, i)=>{ const yy = y + i*fs*1.25 + fs*.12; if(lw) g.strokeText(ln, x + 2, yy); g.fillText(ln, x + 2, yy); });
  g.restore();
}
function txAt(q){                                 /* 이 자리에 있는 글자 획(맨 위 것) */
  const a = INK[skey()] || [];
  for(let j=a.length-1;j>=0;j--){ const st = a[j]; if(st.t!=="tx") continue; const b = boxOf(st); if(q[0]>=b.l-4 && q[0]<=b.r+4 && q[1]>=b.t-4 && q[1]<=b.b+4) return st; }
  return null;
}
function txOpen(q, old, note){                           /* old: 이미 넣은 글자를 다시 고칠 때 그 획 */
  const el = document.createElement("textarea"), fs = old ? old.fs || 30 : SIZES.tx[sel.tx.s];
  const fw = old ? old.fw || 0 : TXW, ff = old ? old.ff : TXFN, c = old ? old.c : colorOf("pen");
  if(old && old.bg || !old && note) return ntOpen(q, old);
  const x0 = old ? old.pts[0][0] : q[0], y0 = old ? old.pts[0][1] : q[1] - fs*.6;
  el.className = "bd-tx"; el.rows = 1; el.spellcheck = false;
  el.style.left = x0 + "px"; el.style.top = y0 + "px"; txLook(el, fs, fw, ff, c);
  if(old) el.value = old.text || "";
  const xb = document.createElement("button");    /* 글자 지우기 X: 칸 오른쪽 위 */
  xb.className = "bd-txx"; xb.type = "button"; xb.title = "이 글자 지우기"; xb.textContent = "\u00d7";
  xb.addEventListener("pointerdown", e=>{ e.preventDefault(); e.stopPropagation(); });
  xb.addEventListener("click", e=>{ e.preventDefault(); e.stopPropagation(); if(TXE && TXE.el===el){ el.value = ""; txCommit(); } });
  const grow = el.grow = () => { el.style.width = "0px"; el.style.width = (el.scrollWidth + 8) + "px"; el.style.height = "0px"; el.style.height = el.scrollHeight + "px";
    xb.style.left = (x0 + el.offsetWidth + 4) + "px"; xb.style.top = (y0 - 13) + "px"; };
  el.addEventListener("input", grow);
  el.addEventListener("keydown", e=>{
    e.stopPropagation();
    if(e.key==="Enter" && !e.shiftKey && !e.isComposing){ e.preventDefault(); txCommit(); }
    else if(e.key==="Escape"){ e.preventDefault(); txCommit(true); }
  });
  /* 칸 밖을 누르면 넣기. 단, 색 고르기 창(운영체제 창)이 떠서 브라우저 창 자체가 초점을 잃은 때는 닫지 않음(돌아오면 이어서 씀) */
  el.addEventListener("blur", ()=>setTimeout(()=>{ if(TXE && TXE.el===el && document.hasFocus() && !document.activeElement?.closest?.(".pick")) txCommit(); }, 0));
  bd.appendChild(el); bd.appendChild(xb); TXE = {el, xb, x:x0, y:y0, k:skey(), fs, fw, ff, c, st:old || null}; grow();
  if(old){ doneSig = ""; drawInk(); }
  setTimeout(()=>{ el.focus(); if(old){ const n = el.value.length; el.setSelectionRange(n, n); } }, 0);
}
function txLook(el, fs, fw, ff, c){
  el.style.font = TXFONT(fs, fw, ff); el.style.color = c; el.style.webkitTextStroke = fw===2 ? (fs*.07) + "px " + c : "";
}
function txStyle(kind, keepFocus){                            /* 글자 칸이 열린 채 색·크기·굵기·글꼴 버튼을 누르면 그것만 그 글자에 바로 */
  const E = TXE; if(!E || !kind) return;
  if(E.note){                                      /* 포스트잇: 색 버튼은 종이 색, 크기는 포스트잇 글자 크기 */
    if(kind==="c"){ if(tool==="nt") E.bg = colorOf("nt"); else E.c = colorOf("pen"); } else if(kind==="fs") E.fs = SIZES[tool][sel[tool].s];
    else if(kind==="fw") E.fw = TXW; else if(kind==="ff") E.ff = TXFN;
    txLook(E.el, E.fs, E.fw, E.ff, E.c); E.el.style.background = E.bg; E.el.grow(); if(!keepFocus) E.el.focus(); return;
  }
  if(kind==="c") E.c = colorOf("pen"); else if(kind==="fs") E.fs = SIZES.tx[sel.tx.s]; else if(kind==="fw") E.fw = TXW; else if(kind==="ff") E.ff = TXFN;
  txLook(E.el, E.fs, E.fw, E.ff, E.c); E.el.grow && E.el.grow(); if(!keepFocus) E.el.focus();
}
function txCommit(cancel){
  const E = TXE; if(!E) return; if(E.note) return ntCommit(cancel); TXE = null;
  const text = E.el.value.replace(/\s+$/, ""); E.el.remove(); E.xb && E.xb.remove();
  const old = E.st;
  if(old){                                         /* 이미 있던 글자 고치기 */
    const a = INK[E.k] || [], i = a.indexOf(old);
    const same = text===old.text && E.c===old.c && E.fs===(old.fs || 30) && E.fw===(old.fw || 0) && E.ff===old.ff;
    if(cancel || i<0 || same){ doneSig = ""; drawInk(); return; }
    if(!text.trim()){ a.splice(i,1); pushAct(E.k, {a:"rm", list:[{st:old, i}]}); send({type:"del", k:E.k, id:old.id}); touched = true; doneSig = ""; drawInk(); return; }
    const b = snap(old); old.text = text; old.c = E.c; old.fs = E.fs; if(E.fw) old.fw = E.fw; else delete old.fw; old.ff = E.ff;
    old.pts = txBox(text, old.pts[0][0], old.pts[0][1], E.fs, E.fw, E.ff, old.mx); BOX.delete(old);
    const af = snap(old); pushAct(E.k, {a:"mv", list:[{id:old.id, b, a:af}]}); inkRev++; touched = true;
    send({type:"mv", k:E.k, list:[{id:old.id, ...af}]}); doneSig = ""; drawInk(); return;
  }
  if(cancel || !text.trim()) return;
  const x = E.x, y = E.y;
  const box = txBox(text, x, y, E.fs, E.fw, E.ff), w = box[1][0]-x, h = box[2][1]-y;
  const st = {t:"tx", c:E.c, w:1, fs:E.fs, text, pts:[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]], k:E.k, id:ME + Date.now().toString(36), o:ME};
  if(E.fw) st.fw = E.fw;
  st.ff = E.ff;
  touched = true; (INK[E.k] ||= []).push(st); pushAct(E.k, {a:"add", st}); send({type:"add", who:ME, st}); drawInk();
}
function txBox(text, x, y, fs, fw, ff, mx){       /* 글자 둘레 상자 5점 */
  if(mx){ const m = mathSize(text, fs, fw, ff); if(m) return [[x,y],[x+m.w,y],[x+m.w,y+m.h],[x,y+m.h],[x,y]]; }
  const lines = text.split("\n"); ctx.save(); ctx.font = TXFONT(fs, fw, ff);
  const w = Math.max(...lines.map(l=>ctx.measureText(l).width)) + 4 + txLine(fs, fw), h = lines.length*fs*1.25; ctx.restore();
  return [[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]];
}
document.fonts && document.fonts.addEventListener && document.fonts.addEventListener("loadingdone", ()=>{ doneSig = ""; drawInk(); });   /* 글꼴이 늦게 오면 글자를 다시 그림 */

/* ---------- 골라서 옮기기 (도구 ls, 올가미) ---------- */
/* 둘러 그리면 안에 든 필기(점이 반 넘게 들어간 획, 글자는 가운데)를 고름. 상자 안을 끌면 옮기고, 오른쪽 아래 네모를 끌면 크기 */
let lsSentAt = 0;
const HANDLE = 14;
function selStrokes(){ if(!SEL) return []; const a = INK[SEL.k] || []; return a.filter(s=>SEL.ids.has(s.id)); }
function selBox(){
  const ss = selStrokes(); if(!ss.length) return null;
  let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
  ss.forEach(st=>{ const x = boxOf(st), m = st.t==="tx" ? 0 : (st.w || 2)/2; l = Math.min(l, x.l-m); t = Math.min(t, x.t-m); r = Math.max(r, x.r+m); b = Math.max(b, x.b+m); });
  return {l:l-6, t:t-6, r:r+6, b:b+6};
}
function inPoly(x, y, P){ let c = false; for(let i=0, j=P.length-1; i<P.length; j=i++){ const a = P[i], b = P[j]; if((a[1]>y) !== (b[1]>y) && x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1]) + a[0]) c = !c; } return c; }
const TXK = ["text", "c", "fw", "ff", "mx", "bg"];             /* 글자 고치기 때 같이 오가는 값 */
const snap = st => { const o = {pts:st.pts.map(p=>p.slice()), w:st.w, fs:st.fs}; if(st.t==="tx") TXK.forEach(x=>o[x] = st[x]===undefined ? null : st[x]); return o; };
function lsDown(q){
  const B = SEL && SEL.k===skey() ? selBox() : null;
  if(B && Math.abs(q[0]-B.r) <= HANDLE && Math.abs(q[1]-B.b) <= HANDLE){
    LSD = {mode:"scale", q0:q, B, orig:new Map(selStrokes().map(s=>[s.id, snap(s)]))};
  } else if(B && q[0] >= B.l && q[0] <= B.r && q[1] >= B.t && q[1] <= B.b){
    LSD = {mode:"move", q0:q, B, orig:new Map(selStrokes().map(s=>[s.id, snap(s)]))};
  } else { SEL = null; LSD = {mode:"lasso", path:[q]}; }
  kickFx();
}
function lsMove(q){
  const D = LSD;
  if(D.mode==="lasso"){ const L = D.path[D.path.length-1]; if(Math.hypot(q[0]-L[0], q[1]-L[1]) > 3) D.path.push(q); kickFx(); return; }
  let f;
  if(D.mode==="move"){ const dx = q[0]-D.q0[0], dy = q[1]-D.q0[1]; f = p => [p[0]+dx, p[1]+dy, p[2]]; D.s = 1; }
  else{                                            /* 왼쪽 위를 기준으로 같은 비율로 키우고 줄임 */
    const ox = D.B.l, oy = D.B.t, w0 = D.B.r-ox, h0 = D.B.b-oy;
    const s = Math.max(.2, Math.min(6, ((q[0]-ox)*w0 + (q[1]-oy)*h0) / (w0*w0 + h0*h0)));
    f = p => [ox + (p[0]-ox)*s, oy + (p[1]-oy)*s, p[2]]; D.s = s;
  }
  selStrokes().forEach(st=>{ const o = D.orig.get(st.id); if(!o) return;
    st.pts = o.pts.map(f); if(o.w!=null) st.w = Math.max(.5, o.w*D.s); if(o.fs!=null) st.fs = o.fs*D.s; BOX.delete(st); });
  D.moved = true; doneSig = ""; drawSoon(); kickFx();
  if(Date.now() - lsSentAt > 50){ lsSentAt = Date.now(); send({type:"mv", k:SEL.k, list:selStrokes().map(s=>({id:s.id, pts:s.pts, w:s.w, fs:s.fs}))}); }
}
function lsUp(){
  const D = LSD; LSD = null;
  if(D.mode==="lasso"){
    const P = D.path, k = skey();
    if(P.length > 2){
      const ids = new Set();
      (INK[k] || []).forEach(st=>{
        if(!st.pts || !st.pts.length) return;
        if(st.t==="tx"){ const b = boxOf(st); if(inPoly((b.l+b.r)/2, (b.t+b.b)/2, P)) ids.add(st.id); return; }
        const n = st.pts.filter(p=>inPoly(p[0], p[1], P)).length; if(n*2 >= st.pts.length) ids.add(st.id);
      });
      SEL = ids.size ? {k, ids} : null;
    }
    kickFx(); return;
  }
  if(!D.moved) return;
  const list = selStrokes().map(st=>({id:st.id, b:D.orig.get(st.id), a:snap(st)}));
  pushAct(SEL.k, {a:"mv", list}); inkRev++; touched = true;
  send({type:"mv", k:SEL.k, list:selStrokes().map(s=>({id:s.id, pts:s.pts, w:s.w, fs:s.fs}))});
  drawInk(); kickFx();
}
function mvSet(k, list){                           /* 받은 옮기기·크기 바꾸기를 그대로 */
  const a = INK[k] || []; let n = 0;
  list.forEach(m=>{ const st = a.find(s=>s.id===m.id); if(!st) return; st.pts = m.pts; if(m.w!=null) st.w = m.w; if(m.fs!=null) st.fs = m.fs; if(st.t==="tx") TXK.forEach(x=>{ if(!(x in m)) return; if(m[x]===null) delete st[x]; else st[x] = m[x]; }); BOX.delete(st); n++; });
  if(n){ inkRev++; doneSig = ""; kickFx(); }
  return n;
}
function mvApply(k, list, side){                   /* 되돌리기(b: 옮기기 전) / 다시 실행(a: 옮긴 뒤) */
  const out = list.map(x=>{ const o = {id:x.id, pts:x[side].pts.map(p=>p.slice()), w:x[side].w, fs:x[side].fs}; TXK.forEach(y=>{ if(y in x[side]) o[y] = x[side][y]; }); return o; });
  const n = mvSet(k, out); if(n) send({type:"mv", k, list:out}); return n;
}
function lsDelete(){
  const k = SEL.k, a = INK[k] || [], list = [];
  for(let j=a.length-1;j>=0;j--) if(SEL.ids.has(a[j].id)){ list.push({st:a[j], i:j}); send({type:"del", k, id:a[j].id}); a.splice(j,1); }
  if(list.length){ pushAct(k, {a:"rm", list}); touched = true; }
  SEL = null; drawInk(); kickFx();
}
function lsDraw(){                                 /* drawFx 안에서: 올가미 선과 고른 상자 */
  if(SEL && SEL.k!==skey()) SEL = null;
  const blue = "rgba(37,99,235,.95)";
  if(LSD && LSD.mode==="lasso" && LSD.path.length > 1){
    fctx.save(); fctx.setLineDash([6,5]); fctx.lineWidth = 1.6; fctx.strokeStyle = blue;
    fctx.beginPath(); LSD.path.forEach((p,i)=>i ? fctx.lineTo(p[0], p[1]) : fctx.moveTo(p[0], p[1])); fctx.stroke(); fctx.restore();
  }
  const B = selBox(); selBarSync(B); if(!B || (tool==="nt" && LSD && !LSD.moved)) return;
  fctx.save(); fctx.setLineDash([6,5]); fctx.lineWidth = 1.6; fctx.strokeStyle = blue;
  fctx.strokeRect(B.l, B.t, B.r-B.l, B.b-B.t); fctx.setLineDash([]);
  fctx.fillStyle = "#fff"; fctx.fillRect(B.r-6, B.b-6, 12, 12); fctx.strokeRect(B.r-6, B.b-6, 12, 12); fctx.restore();
}

/* ---------- 필기 잠깐 숨기기 (H) · 가리개 (C) ---------- */
function inkOff(on, tell = true){
  INKOFF = on; document.body.classList.toggle("inkOff", on);
  $("hideBtn").innerHTML = on ? I.eyeoff : I.eye; $("hideBtn").classList.toggle("on2", on);
  if(tell) send({type:"inkoff", on});
}
$("hideBtn").addEventListener("click", ()=>inkOff(!INKOFF));
/* 가리개: 슬라이드 아래쪽을 덮는 판. 위 끝(y)을 끌어 내리면 조금씩 보임. 판서 판 안(필기 위, 레이저 아래)에 있어 확대해도 맞음 */
const COVER = {on:false, y:360};
try{ const v = +localStorage.getItem("boardCoverY"); if(v > 0 && v < 720) COVER.y = v; }catch(e){}
const coverEl = document.createElement("div"); coverEl.id = "cover"; fx.before(coverEl);
let coverSent = 0;
function coverSet(on = COVER.on, y = COVER.y, tell = true){
  COVER.on = !!on; COVER.y = Math.max(0, Math.min(712, y));
  coverEl.classList.toggle("on", COVER.on); coverEl.style.top = COVER.y + "px";
  $("coverBtn").classList.toggle("on2", COVER.on); moreLive();
  if(tell && (Date.now() - coverSent > 40 || !on)){ coverSent = Date.now(); send({type:"cover", on:COVER.on, y:Math.round(COVER.y)}); }
}
$("coverBtn").addEventListener("click", ()=>coverSet(!COVER.on));
let coverDrag = null;
coverEl.addEventListener("pointerdown", e=>{
  e.preventDefault(); e.stopPropagation(); try{ coverEl.setPointerCapture(e.pointerId); }catch(err){}
  coverDrag = {id:e.pointerId, cy:e.clientY, y0:COVER.y, s:720 / (ink.getBoundingClientRect().height || 720)};
});
coverEl.addEventListener("pointermove", e=>{ if(coverDrag && e.pointerId===coverDrag.id) coverSet(true, coverDrag.y0 + (e.clientY - coverDrag.cy)*coverDrag.s); });
const coverEnd = e=>{ if(!coverDrag || e.pointerId!==coverDrag.id) return; coverDrag = null; coverSent = 0; coverSet(true, COVER.y); try{ localStorage.setItem("boardCoverY", Math.round(COVER.y)); }catch(err){} };
coverEl.addEventListener("pointerup", coverEnd); coverEl.addEventListener("pointercancel", coverEnd);


/* ---------- 포스트잇 (도구 nt, B) ---------- */
/* 글자 획에 종이 색(bg)을 더한 것 {t:"tx", bg, text, fs, pts:종이 네 귀퉁이}. 저장·되돌리기·올가미·같이 쓰기 모두 글자와 같음.
   빈 곳을 누르면 새로 붙이고, 있는 것을 콕 누르면 글을 고치고, 끌면 그 위에 쓴 필기까지 같이 옮김 */
const NTW = 230, NTH = 160, ntPad = fs => fs*.5;
function ntLines(text, fs, fw, ff, w, g = ctx){     /* 종이 폭에 맞춰 줄 나누기: 띄어쓰기에서, 한 낱말이 더 길면 글자에서 */
  g.save(); g.font = TXFONT(fs, fw, ff); const out = [], W = s => g.measureText(s).width;
  for(const para of String(text || "").split("\n")){
    let line = "";
    for(const word of para.split(/(?<= )/)){
      if(W((line + word).trimEnd()) <= w){ line += word; continue; }
      if(line){ out.push(line.trimEnd()); line = ""; }
      for(const ch of word){ if(line && W(line + ch) > w){ out.push(line); line = ""; } line += ch; }
    }
    out.push(line.trimEnd());
  }
  g.restore(); return out;
}
function paintNote(st, g){
  const p = st.pts, x = p[0][0], y = p[0][1], w = p[1][0]-x, h = p[2][1]-y, fs = st.fs || 24, fw = st.fw || 0, pad = ntPad(fs), lw = txLine(fs, fw);
  g.save(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  g.fillStyle = st.bg; g.fillRect(x, y, w, h); g.strokeStyle = "rgba(0,0,0,.13)"; g.lineWidth = 1; g.strokeRect(x+.5, y+.5, w-1, h-1);
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = g.strokeStyle = st.c; g.font = TXFONT(fs, fw, st.ff); g.textBaseline = "top"; g.lineJoin = "round"; g.lineWidth = lw;
  ntLines(st.text, fs, fw, st.ff, w - pad*2, g).forEach((ln, i)=>{ const yy = y + pad + i*fs*1.25 + fs*.12; if(lw) g.strokeText(ln, x + pad, yy); g.fillText(ln, x + pad, yy); });
  g.restore();
}
function ntOpen(q, old){
  const el = document.createElement("textarea"), fs = old ? old.fs || 24 : SIZES.nt[sel.nt.s], fw = old ? old.fw || 0 : TXW, ff = old ? old.ff : TXFN;
  const c = old ? old.c : "#1d2433", bg = old ? old.bg : colorOf("nt");
  const w = old ? old.pts[1][0]-old.pts[0][0] : NTW, h0 = old ? old.pts[2][1]-old.pts[0][1] : NTH;
  const x = old ? old.pts[0][0] : Math.max(4, Math.min(1276-w, q[0]-24)), y = old ? old.pts[0][1] : Math.max(4, Math.min(716-h0, q[1]-20));
  el.className = "bd-tx"; el.spellcheck = false; el.value = old ? old.text || "" : "";
  el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;box-sizing:border-box;white-space:pre-wrap;word-break:keep-all;overflow-wrap:break-word;background:${bg}`;
  txLook(el, fs, fw, ff, c);
  const xb = document.createElement("button"); xb.className = "bd-txx"; xb.type = "button"; xb.title = "이 포스트잇 떼기"; xb.textContent = "\u00d7";
  xb.style.left = (x + w - 13) + "px"; xb.style.top = (y - 13) + "px";
  xb.addEventListener("pointerdown", e=>{ e.preventDefault(); e.stopPropagation(); });
  xb.addEventListener("click", e=>{ e.preventDefault(); e.stopPropagation(); if(TXE && TXE.el===el){ TXE.kill = true; txCommit(); } });
  el.grow = () => { const E = TXE, f = E ? E.fs : fs; el.style.padding = ntPad(f) + "px"; el.style.height = "0px"; el.style.height = Math.max(h0, el.scrollHeight + 2) + "px"; };
  el.addEventListener("input", el.grow);
  el.addEventListener("keydown", e=>{ e.stopPropagation(); if(e.key==="Escape"){ e.preventDefault(); txCommit(true); } else if(e.key==="Enter" && (e.ctrlKey || e.metaKey) && !e.isComposing){ e.preventDefault(); txCommit(); } });
  el.addEventListener("blur", ()=>setTimeout(()=>{ if(TXE && TXE.el===el && document.hasFocus() && !document.activeElement?.closest?.(".pick")) txCommit(); }, 0));
  bd.appendChild(el); bd.appendChild(xb); TXE = {note:true, el, xb, x, y, w, h:h0, k:skey(), fs, fw, ff, c, bg, st:old || null}; el.grow();
  if(old){ doneSig = ""; drawInk(); }
  setTimeout(()=>{ el.focus(); const n = el.value.length; el.setSelectionRange(n, n); }, 0);
}
function ntCommit(cancel){
  const E = TXE; TXE = null; const text = E.el.value.replace(/\s+$/, ""), old = E.st; E.el.remove(); E.xb.remove();
  const a = INK[E.k] ||= [];
  const h = Math.max(E.h, ntLines(text, E.fs, E.fw, E.ff, E.w - ntPad(E.fs)*2).length*E.fs*1.25 + ntPad(E.fs)*2);
  const pts = [[E.x,E.y],[E.x+E.w,E.y],[E.x+E.w,E.y+h],[E.x,E.y+h],[E.x,E.y]];
  if(old){
    const i = a.indexOf(old); doneSig = "";
    if(i>=0 && E.kill){ a.splice(i,1); pushAct(E.k, {a:"rm", list:[{st:old, i}]}); send({type:"del", k:E.k, id:old.id}); touched = true; }
    else if(i>=0 && !cancel && !(text===(old.text||"") && E.c===old.c && E.bg===old.bg && E.fs===old.fs && E.fw===(old.fw||0) && E.ff===old.ff)){
      const b = snap(old); Object.assign(old, {text, c:E.c, bg:E.bg, fs:E.fs, ff:E.ff, pts}); if(E.fw) old.fw = E.fw; else delete old.fw; BOX.delete(old);
      const af = snap(old); pushAct(E.k, {a:"mv", list:[{id:old.id, b, a:af}]}); inkRev++; touched = true; send({type:"mv", k:E.k, list:[{id:old.id, ...af}]});
    }
    drawInk(); return;
  }
  if(cancel || E.kill) return;                     /* 빈 포스트잇도 남김(위에 펜으로 쓰려고 붙이는 경우) */
  const st = {t:"tx", c:E.c, w:1, fs:E.fs, bg:E.bg, text, ff:E.ff, pts, k:E.k, id:ME + Date.now().toString(36), o:ME}; if(E.fw) st.fw = E.fw;
  touched = true; a.push(st); pushAct(E.k, {a:"add", st}); send({type:"add", who:ME, st}); drawInk();
}
function ntDown(q){
  if(TXE){ txCommit(); return; }
  if(tapAt && tapAt.el) return;
  const st = txAt(q), k = skey(), a = INK[k] || [];
  if(!st || !st.bg){ ntOpen(q, null); return; }
  const B = boxOf(st), ids = new Set([st.id]);      /* 이 포스트잇 뒤에 그 위에 쓴 필기도 같이 */
  a.slice(a.indexOf(st)+1).forEach(s=>{ if(!s.pts || !s.pts.length) return; const b = boxOf(s), cx = (b.l+b.r)/2, cy = (b.t+b.b)/2; if(cx>B.l && cx<B.r && cy>B.t && cy<B.b) ids.add(s.id); });
  SEL = {k, ids}; LSD = {mode:"move", q0:q, B:selBox(), note:st, orig:new Map(selStrokes().map(s=>[s.id, snap(s)]))}; kickFx();
}
function ntUp(){
  const D = LSD, d = D.moved ? Math.max(...[0,1].map(i=>Math.abs(D.note.pts[0][i] - D.orig.get(D.note.id).pts[0][i]))) : 0;
  if(d < 5){                                        /* 거의 안 움직였으면 글 고치기 */
    if(D.moved){ selStrokes().forEach(s=>{ const o = D.orig.get(s.id); if(o){ s.pts = o.pts; BOX.delete(s); } }); send({type:"mv", k:SEL.k, list:selStrokes().map(s=>({id:s.id, pts:s.pts, w:s.w, fs:s.fs}))}); doneSig = ""; }
    LSD = null; SEL = null; kickFx(); ntOpen(null, D.note); return;
  }
  lsUp(); SEL = null; kickFx();
}

/* ---------- 고른 필기 메뉴: 글자로 바꾸기, 수식, 계산, 글꼴 (올가미로 고르면 상자 위에 뜸) ---------- */
/* 필기 인식은 구글 필기 인식 주소로 고른 획의 좌표만 보내서 받음(버튼을 누를 때만). 인터넷이 없거나 바깥 주소가 막힌 화면(claude.ai 아티팩트)에서는 안 됨 */
const HWURL = "https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8";
let CAND = null, selFonts = false, selBusy = false, selKey = "";
const isHand = s => (s.t==="pen" || s.t==="pc") && s.pts && s.pts.length;
async function hwAsk(groups, langs){ if(document.fonts) document.fonts.load(TXFONT(30, 0, TXFN)).catch(()=>{});                /* groups: 획 묶음 목록 → 묶음마다 langs 순서대로 후보 목록 */
  const reqs = [];
  for(const ss of groups){
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9; ss.forEach(s=>{ const x = boxOf(s); l = Math.min(l, x.l); t = Math.min(t, x.t); r = Math.max(r, x.r); b = Math.max(b, x.b); });
    const f = Math.min(8, Math.max(1, 90/Math.max(8, b-t))); let T = 0;   /* 작은 글씨는 키워서 보냄 */
    const ink = ss.map(s=>{ const X = [], Y = [], Z = []; let L = null;
      s.pts.forEach((p, i)=>{ const x = Math.round((p[0]-l)*f), y = Math.round((p[1]-t)*f); if(L && i<s.pts.length-1 && Math.hypot(x-L[0], y-L[1]) < 2) return; L = [x, y]; X.push(x); Y.push(y); Z.push(T += 9); });
      T += 160; return [X, Y, Z]; });
    for(const language of langs) reqs.push({writing_guide:{writing_area_width:Math.round((r-l)*f)+20, writing_area_height:Math.round((b-t)*f)+10}, ink, language});
  }
  const ac = new AbortController(), to = setTimeout(()=>ac.abort(), 12000);
  try{
    const j = await (await fetch(HWURL, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({options:"enable_pre_space", requests:reqs}), signal:ac.signal, credentials:"omit", referrerPolicy:"no-referrer"})).json();
    if(j[0]!=="SUCCESS") throw new Error(j[0]);
    return groups.map((_, i)=>langs.map((_, n)=>(j[1][i*langs.length+n] || [])[1] || []));
  } finally { clearTimeout(to); }
}
function handRows(ss){                              /* 위아래로 떨어진 줄 나누기 */
  const it = ss.map(s=>{ const b = boxOf(s), m = (b.b-b.t)*.12; return {s, t:b.t+m, b:b.b-m}; }).sort((a, b)=>a.t-b.t), rows = [];
  for(const x of it){ const R = rows[rows.length-1]; if(R && x.t <= R.b){ R.b = Math.max(R.b, x.b); R.it.push(x.s); } else rows.push({t:x.t, b:x.b, it:[x.s]}); }
  const H = Math.max(...rows.map(r=>r.b-r.t));
  for(let i=0;i<rows.length && rows.length>1;){     /* 점·받침처럼 낮은 줄은 가까운 줄에 붙임 */
    const r = rows[i]; if(r.b-r.t >= H*.45){ i++; continue; }
    const up = i ? r.t-rows[i-1].b : 1e9, dn = i<rows.length-1 ? rows[i+1].t-r.b : 1e9, j = up <= dn ? i-1 : i+1;
    if(Math.min(up, dn) > H*.6){ i++; continue; }   /* 멀리 떨어진 작은 줄은 따로 */
    rows[j].t = Math.min(rows[j].t, r.t); rows[j].b = Math.max(rows[j].b, r.b); rows[j].it.push(...r.it); rows.splice(i, 1); i = 0;
  }
  const at = new Map(ss.map((s, i)=>[s, i])); rows.forEach(r=>r.it.sort((a, b)=>at.get(a)-at.get(b)));   /* 쓴 순서 */
  return rows;
}
const netMsg = () => toast(location.hostname.includes("claude") || location.protocol==="about:" ? "여기서는 막혀 있어요. 인터넷 주소(github.io)로 연 자료에서 써 주세요." : "글자를 알아보지 못했어요. 인터넷 연결을 확인해 주세요.");
/* 오른쪽·아래 밖으로 나가면 안쪽으로 당기고, 슬라이드보다 넓으면 글자 크기를 줄임 */
function fitTx(st){
  const B = () => { st.pts = txBox(st.text, st.pts[0][0], st.pts[0][1], st.fs, st.fw || 0, st.ff, st.mx); return [st.pts[1][0]-st.pts[0][0], st.pts[2][1]-st.pts[0][1]]; };
  let [w, h] = B(); const f = Math.min(1, 1240/w, 690/h); if(f < 1){ st.fs = Math.max(12, Math.floor(st.fs*f)); [w, h] = B(); }
  st.pts[0] = [Math.max(6, Math.min(st.pts[0][0], 1272-w)), Math.max(6, Math.min(st.pts[0][1], 712-h))]; B(); BOX.delete(st);
}
function putText(k, hand, text, fs, mx, cand){
  let l = 1e9, t = 1e9; hand.forEach(s=>{ const b = boxOf(s); l = Math.min(l, b.l); t = Math.min(t, b.t); });
  const st = {t:"tx", c:hand[0].c, w:1, fs, text, ff:TXFN, pts:txBox(text, l, t, fs, 0, TXFN, mx), k, id:ME + Date.now().toString(36), o:ME}; if(mx) st.mx = 1; fitTx(st);
  replaceInkSt(k, new Set(hand.map(s=>s.id)), [st]);
  SEL = {k, ids:new Set([st.id])}; CAND = cand && cand.length>1 ? {id:st.id, list:cand} : null; selFonts = false; selKey = ""; kickFx(); return st;
}
async function busy(fn){ if(selBusy) return; selBusy = true; selKey = ""; kickFx(); try{ await fn(); }catch(e){ netMsg(); } selBusy = false; selKey = ""; kickFx(); }
const stillThere = (k, hand) => { const a = INK[k] || []; return k===skey() && hand.every(s=>a.includes(s)); };   /* 기다리는 동안 장을 넘기거나 지웠으면 그만둠 */
function handToText(){
  const k = SEL.k, hand = selStrokes().filter(isHand); if(!hand.length) return;
  return busy(async ()=>{
    const rows = handRows(hand), res = await hwAsk(rows.map(r=>r.it), ["ko", "en"]);
    if(document.fonts) await document.fonts.load(TXFONT(30, 0, TXFN)).catch(()=>{});   /* 글꼴을 받은 뒤 폭을 재야 상자가 맞음 */
    if(!stillThere(k, hand)) return;
    const lines = res.map(([ko, en])=>{ const han = /[가-힣]/.test(ko[0] || ""); return [...new Set((han ? ko : en.concat(ko)).map(x=>x.trim()).filter(Boolean))]; });
    if(lines.some(l=>!l.length)){ toast("글자를 알아보지 못했어요. 조금 크게 써서 다시 골라 주세요."); return; }
    const hs = rows.map(r=>r.b-r.t).sort((a, b)=>a-b), fs = Math.round(Math.max(16, Math.min(110, hs[hs.length>>1]*1.05)));
    putText(k, hand, lines.map(l=>l[0]).join("\n"), fs, 0, lines.length===1 ? lines[0].slice(0, 5) : null);
  });
}
/* 글자 획의 값을 바꾸고 되돌리기에 남김 */
function editTx(list, fn){
  if(!list.length) return; const k = SEL.k, out = [];
  list.forEach(st=>{ const b = snap(st); fn(st); if(!st.bg) fitTx(st); BOX.delete(st); out.push({id:st.id, b, a:snap(st)}); });
  pushAct(k, {a:"mv", list:out}); inkRev++; touched = true; send({type:"mv", k, list:out.map(x=>({id:x.id, ...x.a}))}); doneSig = ""; selKey = ""; drawInk(); kickFx();
}
/* 메뉴 그리기와 자리 잡기: 상자 위(자리가 없으면 아래). 끄는 동안은 숨김 */
function selBarSync(B){
  const m = $("selBar"); if(!B || LSD || tool!=="ls"){ m.classList.remove("open"); if(!B){ CAND = null; selFonts = false; selKey = ""; } return; }
  const ss = selStrokes(), hand = ss.some(isHand), tx = ss.filter(s=>s.t==="tx"), plain = tx.filter(s=>!s.bg);
  if(CAND && !(tx.length===1 && ss.length===1 && tx[0].id===CAND.id)) CAND = null;
  const key = [selBusy, selFonts, hand, tx.map(s=>s.id+s.ff+s.text+s.mx).join(), CAND && CAND.list.join()].join("|");
  if(key!==selKey){
    selKey = key; const E = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    let h = "";
    if(selBusy) h = `<button disabled>알아보는 중</button>`;
    else if(selFonts) h = TXFK.map(f=>`<button data-ff="${f}" class="${tx.every(s=>s.ff===f) ? "on" : ""}" style="font-family:${TXF[f][1].replace(/"/g, "'")},sans-serif;font-size:17px">${TXF[f][0]}</button>`).join("");
    else{
      if(CAND) h += CAND.list.map((c, i)=>`<button class="cand ${c===tx[0].text ? "on" : ""}" data-cand="${i}">${E(c)}</button>`).join("") + `<span class="sep"></span>`;
      if(hand) h += `<button data-do="text">글자로</button><button data-do="math">수식으로</button>`;
      if(plain.length===1 && !plain[0].mx && !hand && /[0-9]/.test(plain[0].text)) h += `<button data-do="tomath">수식으로</button>`;
      if((hand && !tx.length) || (plain.length===1 && !hand && (plain[0].mx || /[0-9]/.test(plain[0].text)))) h += `<button data-do="calc">계산</button>`;
      if(tx.length) h += `<button data-do="font">글꼴</button>`;
      h += `<button class="del" data-do="del">지우기</button>`;
    }
    m.innerHTML = h;
  }
  m.classList.add("open");
  const r = ink.getBoundingClientRect(), sc = r.width/1280, mr = m.getBoundingClientRect();
  const top = r.top + B.t*sc - mr.height - 8, y = top >= 4 ? top : Math.min(innerHeight - mr.height - 4, r.top + B.b*sc + 12);
  m.style.left = Math.max(6, Math.min(innerWidth - mr.width - 6, r.left + B.l*sc)) + "px"; m.style.top = Math.max(4, y) + "px";
}
addEventListener("resize", ()=>{ if(SEL) setTimeout(kickFx, 80); });
$("selBar").addEventListener("click", e=>{
  const b = e.target.closest("button"); if(!b || !SEL || selBusy) return;
  const tx = selStrokes().filter(s=>s.t==="tx"), d = b.dataset;
  if(d.ff){ TXFN = d.ff; try{ localStorage.setItem("boardTextFont", TXFN); }catch(err){} selFonts = false; TXFONT(30, 0, d.ff);
    const go = () => { if(SEL) editTx(selStrokes().filter(s=>s.t==="tx"), s=>{ s.ff = d.ff; }); };
    document.fonts ? document.fonts.load(TXFONT(30, 0, d.ff)).then(go, go) : go(); return; }   /* 글꼴을 받은 뒤 폭을 재야 상자가 맞음 */
  if(d.cand!=null && CAND){ const v = CAND.list[+d.cand]; editTx(tx, s=>{ s.text = v; }); return; }
  if(d.do==="text") handToText();
  else if(d.do==="math") handToMath(false);
  else if(d.do==="calc") selStrokes().some(isHand) ? handToMath(true) : calcTx(tx.find(s=>!s.bg));
  else if(d.do==="tomath"){ const src = mathTidy(tx[0].text); if(!mathParse(src)) toast("수식으로 읽을 수 없어요."); else editTx([tx[0]], s=>{ s.text = src; s.mx = 1; }); }
  else if(d.do==="font"){ selFonts = true; selKey = ""; kickFx(); }
  else if(d.do==="del") lsDelete();
});

/* ---------- 수식: 필기 → 수식, 그리기, 계산 ---------- */
/* 수식도 글자 획이고 mx:1이 붙음. text는 사람이 읽고 고칠 수 있는 한 줄 식: 1/2+√(9)×2^3
   읽기(mathParse) 하나로 그리기(분수·지수·근호 모양)와 계산을 같이 함 */
const mathTidy = s => String(s).replace(/\s*\n\s*/g, "\n").replace(/[ \t]/g, "").replace(/[−–—]/g, "-").replace(/\*/g, "×").replace(/·/g, "×").replace(/:/g, "÷").replace(/²/g, "^2").replace(/³/g, "^3")
  .replace(/([0-9)])[xX](?=[0-9(√])/g, "$1×").replace(/X/g, "x").replace(/Y/g, "y").replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
function mathParse(src){                            /* 한 줄 → {s:[식, 식...], op:["=", "≈"]} 또는 null */
  const T = String(src).match(/\d+(?:\.\d+)?|\.\d+|[a-zπ]|[-+×÷/^()√=≈,]|\S/g) || []; let i = 0; if(!T.length) return null;
  const pk = () => T[i], eat = t => T[i]===t ? (i++, true) : false, bad = () => { throw 0; };
  const sum = () => { let a = term(); while(pk()==="+" || pk()==="-") a = {k:T[i++], a, b:term()}; return a; };
  const term = () => { let a = un(); for(;;){ if(pk()==="×" || pk()==="÷") a = {k:T[i++], a, b:un()}; else if(pk()!==undefined && /^[a-zπ(√]$|^[\d.]/.test(pk())) a = {k:"*", a, b:frac()}; else return a; } };
  const un = () => eat("-") ? {k:"neg", a:un()} : eat("+") ? un() : frac();
  const frac = () => { let a = pow(); while(eat("/")) a = {k:"/", a, b:pow()}; return a; };
  const pow = () => { const a = atom(); return eat("^") ? {k:"^", a, b:eat("-") ? {k:"neg", a:atom()} : atom()} : a; };
  const atom = () => { const t = T[i++]; if(t===undefined) bad();
    if(/^[\d.]/.test(t)) return {k:"n", v:t}; if(/^[a-zπ]$/.test(t)) return {k:"v", v:t};
    if(t==="("){ const e = sum(); if(!eat(")")) bad(); return {k:"p", a:e}; }
    if(t==="√") return {k:"r", a:atom()}; bad(); };
  try{ const s = [sum()], op = []; while(pk()==="=" || pk()==="≈"){ op.push(T[i++]); if(i<T.length) s.push(sum()); else break; } if(i<T.length) return null; return {s, op}; }catch(e){ return null; }
}
/* 그리기: 조각마다 폭(w), 기준선 위(a)·아래(d) 높이와 그리는 함수 */
function mathBox(n, fs, fw, ff, g){
  const txt = (s, f = fs, pad = 0) => { g.font = TXFONT(f, fw, ff); const w = g.measureText(s).width + pad*2, lw = txLine(f, fw);
    return {w, a:f*.82, d:f*.24, draw(x, y){ g.font = TXFONT(f, fw, ff); g.textBaseline = "alphabetic"; if(lw){ g.lineWidth = lw; g.strokeText(s, x+pad, y); } g.fillText(s, x+pad, y); }}; };
  const row = bs => ({w:bs.reduce((s, b)=>s+b.w, 0), a:Math.max(...bs.map(b=>b.a)), d:Math.max(...bs.map(b=>b.d)), draw(x, y){ for(const b of bs){ b.draw(x, y); x += b.w; } }});
  const bare = m => m.k==="p" ? m.a : m, B = (m, f = fs) => mathBox(m, f, fw, ff, g), thin = Math.max(1.4, fs*.055)*(fw ? 1.5 : 1);
  const mark = (kind) => { const e = fs*.2, w = fs*.46, r = fs*.21; return {w:w+e*2, a:fs*.5, d:0, draw(x, y){   /* + - × ÷ = ≈ 는 글꼴에 없거나 작아서 직접 그림 */
    const cx = x+e+w/2, cy = y-fs*.29, L = (a, b, c, d) => { g.moveTo(cx+a*r, cy+b*r); g.lineTo(cx+c*r, cy+d*r); }; g.lineWidth = thin*1.15; g.lineCap = "round"; g.beginPath();
    if(kind==="+"){ L(-1,0,1,0); L(0,-1,0,1); } else if(kind==="-") L(-1,0,1,0); else if(kind==="×"){ L(-.75,-.75,.75,.75); L(-.75,.75,.75,-.75); } else if(kind==="÷") L(-1,0,1,0);
    else if(kind==="="){ L(-1,-.38,1,-.38); L(-1,.38,1,.38); } else for(const o of [-.38, .38]){ g.moveTo(cx-r, cy+o*r+r*.12); g.quadraticCurveTo(cx-r*.5, cy+o*r-r*.42, cx, cy+o*r); g.quadraticCurveTo(cx+r*.5, cy+o*r+r*.42, cx+r, cy+o*r-r*.12); }
    g.stroke(); if(kind==="÷") for(const s of [-1, 1]){ g.beginPath(); g.arc(cx, cy+s*r*.78, thin*.85, 0, 7); g.fill(); } }}; };
  switch(n.k){
    case "n": case "v": return txt(n.v);
    case "+": case "-": case "×": case "÷": case "=": case "≈": return n.a ? row([B(n.a), mark(n.k), B(n.b)]) : mark(n.k);
    case "*": return row([B(n.a), B(n.b)]);
    case "neg": { const m = mark("-"), e = fs*.12; return row([{w:m.w-e*2, a:m.a, d:m.d, draw(x, y){ m.draw(x-e, y); }}, B(n.a)]); }
    case "p": { const b = B(n.a), h = b.a+b.d, f = Math.max(fs, h*.92), w = f*.3; const par = s => ({w, a:b.a, d:b.d, draw(x, y){ const t = y-b.a, u = y+b.d; g.lineWidth = thin; g.lineCap = "round"; g.beginPath(); if(s<0){ g.moveTo(x+w*.8, t); g.quadraticCurveTo(x-w*.1, (t+u)/2, x+w*.8, u); } else { g.moveTo(x+w*.2, t); g.quadraticCurveTo(x+w*1.1, (t+u)/2, x+w*.2, u); } g.stroke(); }}); return row([par(-1), b, par(1)]); }
    case "/": { const u = B(bare(n.a), fs*.86), v = B(bare(n.b), fs*.86), w = Math.max(u.w, v.w)+fs*.3, ax = fs*.29, gp = fs*.12, m = fs*.08;
      return {w:w+m*2, a:ax+gp+u.a+u.d, d:gp+v.a+v.d-ax, draw(x, y){ u.draw(x+m+(w-u.w)/2, y-ax-gp-u.d); v.draw(x+m+(w-v.w)/2, y-ax+gp+v.a); g.lineWidth = thin; g.lineCap = "butt"; g.beginPath(); g.moveTo(x+m, y-ax); g.lineTo(x+m+w, y-ax); g.stroke(); }}; }
    case "^": { const b = B(n.a), e = B(bare(n.b), fs*.62), up = b.a-e.a*.42; return {w:b.w+e.w+fs*.04, a:Math.max(b.a, up+e.a), d:Math.max(b.d, e.d-up), draw(x, y){ b.draw(x, y); e.draw(x+b.w+fs*.04, y-up); }}; }
    case "r": { const b = B(bare(n.a)), h = b.a+fs*.1, s = fs*.5; return {w:b.w+s+fs*.12, a:h+thin, d:b.d, draw(x, y){ g.lineWidth = thin; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(x+s*.08, y-h*.38); g.lineTo(x+s*.3, y-h*.46); g.lineTo(x+s*.58, y+b.d*.6); g.lineTo(x+s*.95, y-h); g.lineTo(x+s+b.w+fs*.08, y-h); g.stroke(); b.draw(x+s, y); }}; }
  }
}
function mathLines(text, fs, fw, ff, g){            /* 줄마다 쉼표로 나눠 배치. 하나라도 못 읽으면 null(보통 글자로 그림) */
  const out = [];
  for(const ln of String(text).split("\n")){
    const bs = []; for(const [j, part] of ln.split(",").entries()){
      const P = mathParse(part); if(!P) return null;
      if(j) bs.push({w:fs*.5, a:0, d:0, draw(x, y){ g.font = TXFONT(fs, fw, ff); g.textBaseline = "alphabetic"; g.fillText(",", x, y); }});
      P.s.forEach((e, i)=>{ if(i) bs.push(mathBox({k:P.op[i-1]}, fs, fw, ff, g)); bs.push(mathBox(e, fs, fw, ff, g)); });
      if(P.op.length >= P.s.length) bs.push(mathBox({k:P.op[P.op.length-1]}, fs, fw, ff, g));
    }
    out.push({bs, w:bs.reduce((s, b)=>s+b.w, 0), a:Math.max(...bs.map(b=>b.a)), d:Math.max(...bs.map(b=>b.d))});
  }
  return out;
}
function mathSize(text, fs, fw, ff){ ctx.save(); const L = mathLines(text, fs, fw, ff, ctx); ctx.restore(); return L && {w:Math.max(...L.map(l=>l.w))+4, h:L.reduce((s, l)=>s+l.a+l.d+fs*.16, 0)}; }
function mathPaint(st, g){
  g.save(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.fillStyle = g.strokeStyle = st.c; g.lineJoin = "round";
  const fs = st.fs || 30, L = mathLines(st.text, fs, st.fw || 0, st.ff, g); if(!L){ g.restore(); return false; }
  let y = st.pts[0][1]; for(const l of L){ let x = st.pts[0][0]+2; y += fs*.08+l.a; for(const b of l.bs){ b.draw(x, y); x += b.w; } y += l.d+fs*.08; }
  g.restore(); return true;
}
/* 수: 정확한 분수 {n, d}(BigInt) 또는 어림값 {f}. 식은 미지수 하나인 다항식 {v, c:[상수, 일차, 이차...]}으로 셈 */
const gcdB = (a, b) => { a = a<0n ? -a : a; while(b){ [a, b] = [b, a%b]; } return a; };
const Q = (n, d = 1n) => { if(d===0n) throw "0으로 나눌 수 없어요."; if(d<0n){ n = -n; d = -d; } const g = gcdB(n, d) || 1n; return {n:n/g, d:d/g}; };
const qf = a => a.f!==undefined ? a.f : Number(a.n)/Number(a.d), isQ = a => a.f===undefined, q0 = a => isQ(a) ? a.n===0n : a.f===0;
const qop = (a, b, ex, fl) => isQ(a) && isQ(b) ? ex(a, b) : {f:fl(qf(a), qf(b))};
const qadd = (a, b) => qop(a, b, (x, y)=>Q(x.n*y.d+y.n*x.d, x.d*y.d), (x, y)=>x+y), qmul = (a, b) => qop(a, b, (x, y)=>Q(x.n*y.n, x.d*y.d), (x, y)=>x*y);
const qneg = a => isQ(a) ? {n:-a.n, d:a.d} : {f:-a.f}, qdiv = (a, b) => { if(q0(b)) throw "0으로 나눌 수 없어요."; return qop(a, b, (x, y)=>Q(x.n*y.d, x.d*y.n), (x, y)=>x/y); };
const isqrt = n => { if(n<2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while(x*x>n) x--; while((x+1n)*(x+1n)<=n) x++; return x; };
const qsqrt = a => { if(qf(a)<0) throw "음수의 제곱근은 계산할 수 없어요."; if(isQ(a) && a.n<10n**30n && a.d<10n**30n){ const n = isqrt(a.n), d = isqrt(a.d); if(n*n===a.n && d*d===a.d) return Q(n, d); } return {f:Math.sqrt(qf(a))}; };
function mathEval(n){
  const C = c => ({v:null, c:[c]}), deg = p => p.c.length-1, trim = p => { while(p.c.length>1 && q0(p.c[p.c.length-1])) p.c.pop(); if(p.c.length===1) p.v = null; return p; };
  const vv = (a, b) => { if(a.v && b.v && a.v!==b.v) throw "문자가 두 가지인 식은 계산할 수 없어요."; return a.v || b.v; };
  const add = (a, b, s) => trim({v:vv(a, b), c:Array.from({length:Math.max(a.c.length, b.c.length)}, (_, i)=>qadd(a.c[i] || Q(0n), s<0 ? qneg(b.c[i] || Q(0n)) : b.c[i] || Q(0n)))});
  const mul = (a, b) => { const c = Array.from({length:a.c.length+b.c.length-1}, ()=>Q(0n)); a.c.forEach((x, i)=>b.c.forEach((y, j)=>{ c[i+j] = qadd(c[i+j], qmul(x, y)); })); return trim({v:vv(a, b), c}); };
  const E = mathEval;
  switch(n.k){
    case "n": { const [i, f = ""] = n.v.split("."); return C(Q(BigInt((i || "0")+f), 10n**BigInt(f.length))); }
    case "v": return n.v==="π" ? C({f:Math.PI}) : {v:n.v, c:[Q(0n), Q(1n)]};
    case "p": return E(n.a); case "neg": return mul(C(Q(-1n)), E(n.a));
    case "+": return add(E(n.a), E(n.b), 1); case "-": return add(E(n.a), E(n.b), -1);
    case "×": case "*": return mul(E(n.a), E(n.b));
    case "÷": case "/": { const b = E(n.b); if(deg(b)) throw "문자로 나누는 식은 계산할 수 없어요."; return mul(E(n.a), C(qdiv(Q(1n), b.c[0]))); }
    case "r": { const a = E(n.a); if(deg(a)) throw "근호 안에 문자가 있는 식은 계산할 수 없어요."; return C(qsqrt(a.c[0])); }
    case "^": { const a = E(n.a), b = E(n.b); if(deg(b)) throw "지수에 문자가 있는 식은 계산할 수 없어요."; const e = b.c[0];
      if(isQ(e) && e.d===1n && e.n>=0n && e.n<=(deg(a) ? 8n : 400n)){ let r = C(Q(1n)); for(let i=0n;i<e.n;i++) r = mul(r, a); return r; }
      if(deg(a)) throw "이 지수는 계산할 수 없어요.";
      if(isQ(e) && e.d===1n && e.n<0n && e.n>=-400n){ let r = Q(1n); for(let i=0n;i<-e.n;i++) r = qmul(r, a.c[0]); return C(qdiv(Q(1n), r)); }
      const f = Math.pow(qf(a.c[0]), qf(e)); if(!isFinite(f)) throw "계산할 수 없는 값이에요."; return C({f}); }
  }
}
function numStr(a, frac){                           /* → {s, ap}: 분수가 나온 식은 분수로, 아니면 끝나는 소수로 */
  if(!isQ(a)){ if(!isFinite(a.f)) throw "계산할 수 없는 값이에요."; if(Math.abs(a.f)>=1e12) throw "값이 너무 커서 적을 수 없어요."; const r = Math.round(a.f); if(Math.abs(a.f-r) < 1e-10) return {s:String(r), ap:false};
    const s = Math.abs(a.f)>=1e12 || Math.abs(a.f)<1e-4 ? null : String(+a.f.toFixed(4)); if(!s) throw "너무 크거나 작은 값이라 적을 수 없어요."; return {s, ap:true}; }
  const neg = a.n<0n, n = neg ? -a.n : a.n, sg = neg ? "-" : ""; if(a.d===1n){ if(String(n).length>24) throw "값이 너무 커서 적을 수 없어요."; return {s:sg+n, ap:false}; }
  let d = a.d, p = 0; while(d%10n===0n){ d /= 10n; p++; } let k2 = 0, k5 = 0; while(d%2n===0n){ d /= 2n; k2++; } while(d%5n===0n){ d /= 5n; k5++; } p += Math.max(k2, k5);
  if(!frac && d===1n && p<=8){ const s = String(n*10n**BigInt(p)/a.d).padStart(p+1, "0"); return {s:sg+s.slice(0, -p)+"."+s.slice(-p), ap:false}; }
  if(String(n).length>12 || String(a.d).length>12) return {s:String(+qf(a).toFixed(4)), ap:true};
  return {s:sg+n+"/"+a.d, ap:false};
}
function mathCalc(src){                             /* → 답을 붙인 식. 못 하면 이유(글)를 throw */
  const line = src.split("\n")[0], P = mathParse(line); if(!P) throw "식을 읽지 못했어요. 글자 도구로 눌러 고쳐 주세요.";
  const frac = /[/]/.test(line), vals = P.s.map(mathEval), v = vals.map(x=>x.v).filter(Boolean);
  if(new Set(v).size > 1) throw "문자가 두 가지인 식은 계산할 수 없어요.";
  if(P.s.length===1){                               /* 값 또는 간단히 하기 */
    const L = line.replace(/[=≈]$/, ""), p = vals[0];
    if(!p.v){ const r = numStr(p.c[0], frac); return L + (r.ap ? "≈" : "=") + r.s; }
    let o = "", ap = false; for(let i=p.c.length-1;i>=0;i--){ const c = p.c[i]; if(q0(c)) continue; const r = numStr(c, frac); ap ||= r.ap; let s = r.s; const neg = s[0]==="-"; if(neg) s = s.slice(1);
      if(i && s==="1") s = ""; else if(i && s.includes("/")) s = "("+s+")"; o += (neg ? "-" : o ? "+" : "") + s + (i ? p.v + (i>1 ? "^"+i : "") : ""); }
    return L + (ap ? "≈" : "=") + (o || "0");
  }
  if(!v.length){ const a = qf(vals[0].c[0]), ok = vals.every(x=>Math.abs(qf(x.c[0])-a) <= 1e-4*Math.max(1, Math.abs(a))); throw ok ? "양쪽 값이 같아요." : "양쪽 값이 달라요: " + vals.map(x=>numStr(x.c[0], frac).s).join(", "); }
  if(P.s.length>2) throw "등호가 하나인 식만 풀 수 있어요.";
  const n = Math.max(vals[0].c.length, vals[1].c.length), c = Array.from({length:n}, (_, i)=>qadd(vals[0].c[i] || Q(0n), qneg(vals[1].c[i] || Q(0n)))); while(c.length>1 && q0(c[c.length-1])) c.pop();
  const x = v[0], eq = r => x + (r.ap ? "≈" : "=") + r.s;
  if(c.length===1) throw q0(c[0]) ? "어떤 수를 넣어도 맞는 식이에요." : "맞는 값이 없는 식이에요.";
  if(c.length===2) return line + "\n" + eq(numStr(qdiv(qneg(c[0]), c[1]), true));
  if(c.length>3) throw "이차방정식까지만 풀 수 있어요.";
  const D = qadd(qmul(c[1], c[1]), qneg(qmul(Q(4n), qmul(c[2], c[0])))); if(qf(D)<0) throw "실수인 답이 없는 식이에요.";
  const r = qsqrt(D), a2 = qmul(Q(2n), c[2]), xs = [qdiv(qadd(qneg(c[1]), qneg(r)), a2), qdiv(qadd(qneg(c[1]), r), a2)].sort((p, q)=>qf(p)-qf(q)).map(y=>eq(numStr(y, true)));
  return line + "\n" + [...new Set(xs)].join(",");
}
function calcTx(st){
  if(!st) return; const src = mathTidy(st.text); let out;
  try{ out = mathCalc(src); }catch(e){ if(typeof e!=="string") throw e; toast(e); return; }
  editTx([st], s=>{ s.text = out; s.mx = 1; });
}
/* 필기의 자리로 분수선·근호·지수를 찾아 나누고, 남은 한 줄짜리 조각만 글자 인식에 보냄 */
function mathTree(ss){
  if(!ss.length) return [];
  const it = ss.map(s=>{ const b = boxOf(s); return {s, l:b.l, r:b.r, t:b.t, b:b.b, w:b.r-b.l, h:b.b-b.t, cx:(b.l+b.r)/2, cy:(b.t+b.b)/2}; });
  const flat = x => x.w>=10 && x.h<=x.w*.35, H0 = Math.max(...it.map(x=>x.h)), dot = x => Math.max(x.w, x.h) < Math.max(5, H0*.16), S = a => a.map(x=>x.s);
  let best = null;
  for(const f of it){
    if(flat(f)){
      const inX = it.filter(x=>x!==f && x.cx>=f.l-6 && x.cx<=f.r+6), up = inX.filter(x=>x.cy<f.cy), dn = inX.filter(x=>x.cy>f.cy), solid = a => a.some(x=>!flat(x) && !dot(x));
      if(solid(up) && solid(dn) && up.every(x=>x.b<=f.cy+x.h*.25) && dn.every(x=>x.t>=f.cy-x.h*.25) && (!best || f.w>best.f.w)) best = {k:"f", f, up, dn, inn:[f, ...inX]};
    }
    const p = f.s.pts, e = p[p.length-1], a = p[0];
    if(f.w>f.h*.7 && f.h>12 && e[0]>=f.r-f.w*.12 && e[1]<=f.t+f.h*.3 && a[0]<=f.l+f.w*.3 && Math.min(...p.filter(q=>q[0]>f.l+f.w*.55).map(q=>f.b-q[1]))>f.h*.6){
      const inn = it.filter(x=>x!==f && x.cx>f.l+f.w*.1 && x.cx<f.r+4 && x.cy>f.t && x.cy<f.b+f.h*.25); if(inn.some(x=>!flat(x)) && (!best || f.w>best.f.w)) best = {k:"r", f, up:inn, inn:[f, ...inn]};
    }
  }
  if(best){
    const L = it.filter(x=>!best.inn.includes(x) && x.cx<best.f.l+best.f.w/2), R = it.filter(x=>!best.inn.includes(x) && !L.includes(x));
    /* 분수·근호 바로 뒤 위쪽의 작은 글자는 지수로 보지 않고 이어지는 식으로 봄 */
    return [...mathTree(S(L)), best.k==="f" ? {k:"f", a:mathTree(S(best.up)), b:mathTree(S(best.dn))} : {k:"r", a:mathTree(S(best.up))}, ...mathTree(S(R))];
  }
  /* 가로로 겹치는 획끼리 한 글자로 */
  const sy = []; it.sort((a, b)=>a.l-b.l).forEach(x=>{ const g = sy[sy.length-1], ov = g ? Math.min(g.r, x.r)-Math.max(g.l, x.l) : -1;
    if(g && (ov > Math.min(g.r-g.l, x.w)*.35 || x.w < 8 && x.cx < g.r-(g.r-g.l)*.2) && !(x.b < g.t+(g.b-g.t)*.3 && x.h < (g.b-g.t)*.7 && x.l > g.l+(g.r-g.l)*.5)){ g.m.push(x); g.l = Math.min(g.l, x.l); g.r = Math.max(g.r, x.r); g.t = Math.min(g.t, x.t); g.b = Math.max(g.b, x.b); } else sy.push({m:[x], l:x.l, r:x.r, t:x.t, b:x.b}); });
  /* + - = ÷ 는 모양만으로 분명해서 직접 정함(글자 인식은 짧은 줄을 1이나 따옴표로 읽기도 함) */
  const sign = m => { const F = m.filter(flat), D = m.filter(dot);
    if(m.length===1 && F.length===1) return "-";
    if(m.length===1 && m[0].h>=H0*.45 && m[0].w<=m[0].h*.14) return "1";
    if(m.length===2 && F.length===2) return Math.abs(F[0].cy-F[1].cy) > 2 && Math.min(F[0].r, F[1].r)-Math.max(F[0].l, F[1].l) > Math.min(F[0].w, F[1].w)*.5 ? "=" : "";
    if(m.length===3 && F.length===1 && D.length===2 && !D.includes(F[0]) && (D[0].cy-F[0].cy)*(D[1].cy-F[0].cy) < 0) return "÷";
    if(m.length===2 && F.length===1){ const f = F[0], v = m.find(x=>x!==f); if(v.w<=v.h*.4 && Math.abs(v.cx-f.cx)<f.w*.3 && Math.abs(v.cy-f.cy)<v.h*.3 && v.h<f.w*2.2) return "+"; }
    return ""; };
  const out = []; let run = [], sup = [], base = null;
  const flush = () => { if(sup.length){ if(run.length){ out.push({k:"t", s:S(run)}); run = []; } out.push({k:"s", a:mathTree(S(sup))}); sup = []; } };
  sy.forEach((g, i)=>{
    const h = g.b-g.t, w = g.r-g.l, op = h<=w*.6 || g.m.length>=2 && g.m.every(x=>flat(x)), H = base ? base.b-base.t : 0;
    const up = y => base && g.b < base.t+H*.55 && (g.t+g.b)/2 < base.t+H*.32, next = sy[i+1];
    if(base && !op && up() && h<H*.85) sup.push(...g.m);
    else if(base && op && g.b < base.t+H*.32 && next && next.b < base.t+H*.6) sup.push(...g.m);
    else { flush(); const o = sign(g.m); if(o){ if(run.length) out.push({k:"t", s:S(run)}); run = []; out.push({k:"o", v:o}); base = o==="1" ? g : null; } else { run.push(...g.m); if(!op && h>H0*.35) base = g; } }
  });
  flush(); if(run.length) out.push({k:"t", s:S(run)});
  return out;
}
const MFIX = {o:"0", O:"0", Q:"0", D:"0", l:"1", I:"1", "|":"1", i:"1", "!":"1", S:"5", s:"5", Z:"2", z:"2", B:"8", g:"9", q:"9", b:"6", G:"6", t:"+", T:"+", "†":"+", "_":"-", "~":"-", "—":"-", "–":"-", "−":"-", ":":"÷", "*":"×", "•":".", "·":".", "'":"", "`":"", ">":"7", "{":"(", "[":"(", "}":")", "]":")", "Х":"x", "х":"x", "χ":"x", "%":"÷"};
function mathPick(list){                             /* 후보 가운데 식으로 읽히고 고친 글자가 적은 것 */
  let best = null;
  list.forEach((c, i)=>{ let fix = 0; const t = mathTidy([...c.replace(/\s/g, "")].map(ch=>{ if(/[0-9+\-×÷=().^√πxyan/,X*]/.test(ch)) return ch; fix++; return MFIX[ch] ?? "\u0000"; }).join(""));
    if(!t || t.includes("\u0000")) return; const score = i*.7 + fix*1.5; if(!best || score<best.score) best = {t, score}; });
  return best ? best.t : null;
}
function handToMath(calc){
  const k = SEL.k, hand = selStrokes().filter(isHand); if(!hand.length) return;
  return busy(async ()=>{
    const tree = mathTree(hand), leaf = []; (function w(a){ a.forEach(n=>{ if(n.k==="t") leaf.push(n); else if(n.a){ w(n.a); n.b && w(n.b); } }); })(tree);
    const at = new Map(hand.map((s, i)=>[s, i])); leaf.forEach(n=>n.s.sort((a, b)=>at.get(a)-at.get(b)));
    if(!leaf.length){ toast("수식을 알아보지 못했어요. 한 식만 골라 다시 해 보세요."); return; }
    const res = await hwAsk(leaf.map(n=>n.s), ["en"]); if(document.fonts) await document.fonts.load(TXFONT(30, 0, TXFN)).catch(()=>{});   /* 글꼴을 받은 뒤 폭을 재야 상자가 맞음 */
    if(!stillThere(k, hand)) return;
    leaf.forEach((n, i)=>{ n.v = mathPick(res[i][0]); });
    const one = s => /^(\d+(\.\d+)?|[a-zπ])$/.test(s) ? s : "("+s+")";
    const str = a => a.map(n=>n.k==="t" || n.k==="o" ? n.v ?? "?" : n.k==="s" ? "^"+one(str(n.a)) : n.k==="r" ? "√"+one(str(n.a)) : one(str(n.a))+"/"+one(str(n.b))).join("");
    let src = mathTidy(str(tree));
    if(src.includes("?") || !mathParse(src)){ toast("수식을 알아보지 못했어요. 한 식만 골라 다시 해 보세요."); return; }
    let msg = ""; if(calc) try{ src = mathCalc(src); }catch(e){ if(typeof e!=="string") throw e; msg = e; }
    const lf = leaf.map(n=>Math.max(...n.s.map(s=>{ const b = boxOf(s); return b.b-b.t; }))), fs = Math.round(Math.max(18, Math.min(110, Math.max(...lf)*1.2)));
    putText(k, hand, src, fs, 1, null); if(msg) toast(msg);
  });
}

/* ---------- 타이머, 스톱워치, 뽀모도로 (T) ---------- */
/* 하나만 돌아감. 시작하면 왼쪽 위에 시간이 보이고 같이 쓰기 상대 화면에도 맞춰짐.
   뽀모도로: 집중과 쉬기가 저절로 이어지고(소리로 알림), 정한 횟수를 마치면 긴 쉬기 뒤에 끝남 */
const TM = {mode:"timer", dur:180000, left:180000, end:0, run:false, done:false, up:0, t0:0, laps:[], ph:"f", set:1};
const PM = {f:25, r:5, n:4, l:15};
let tmTab = "timer";
try{ const d = +localStorage.getItem("boardTimer"); if(d > 0) TM.dur = TM.left = d; }catch(e){}
try{ const d = JSON.parse(localStorage.getItem("boardPomo") || "null"); if(d) for(const k in PM) if(d[k] > 0) PM[k] = d[k]; }catch(e){}
let tmT = 0, tmTimer = TM.dur;                      /* tmTimer: 타이머 탭에 정해 둔 시간 */
const tmFmt = ms => { const s = Math.ceil(ms/1000); return Math.floor(s/60) + ":" + String(s%60).padStart(2,"0"); };
const swFmt = ms => { const d = Math.floor(ms/100), s = Math.floor(d/10), h = Math.floor(s/3600); return (h ? h + ":" + String(Math.floor(s/60)%60).padStart(2,"0") : Math.floor(s/60)) + ":" + String(s%60).padStart(2,"0") + "." + d%10; };
const tmLeft = () => TM.run ? Math.max(0, TM.end - performance.now()) : TM.left;
const swUp = () => TM.up + (TM.mode==="sw" && TM.run ? performance.now() - TM.t0 : 0);
const pmLen = p => (p==="f" ? PM.f : p==="r" ? PM.r : PM.l) * 60000, pmName = p => p==="f" ? "집중" : p==="r" ? "쉬기" : "긴 쉬기";
function tmAudio(){ try{ const A = tmAudio.a ||= new (window.AudioContext || window.webkitAudioContext)(); if(A.state==="suspended") A.resume(); return A; }catch(e){ return null; } }
function tmBeep(hz = [880, 880, 880]){
  const A = tmAudio(); if(!A) return;
  hz.forEach((f, i)=>{
    const o = A.createOscillator(), g = A.createGain(), t0 = A.currentTime + i*.4;
    o.frequency.value = f; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.3, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .3);
    o.connect(g); g.connect(A.destination); o.start(t0); o.stop(t0 + .32);
  });
}
function tmInputs(){
  const s = Math.round(tmTimer/1000); $("tmM").value = Math.floor(s/60); $("tmS").value = s%60;
  $("pmF").value = PM.f; $("pmR").value = PM.r; $("pmN").value = PM.n; $("pmL").value = PM.l;
}
function pmNext(){                                  /* 다음 구간으로. 긴 쉬기까지 끝나면 false */
  if(TM.ph==="l") return false;
  if(TM.ph==="f") TM.ph = TM.set >= PM.n ? "l" : "r"; else { TM.ph = "f"; TM.set++; }
  TM.dur = TM.left = pmLen(TM.ph); return true;
}
function tmDraw(){
  clearTimeout(tmT);
  const m = TM.mode, l = tmLeft();
  if(m!=="sw" && TM.run && l <= 0){
    if(m==="pm" && pmNext()){ TM.end = performance.now() + TM.left; tmBeep(TM.ph==="f" ? [660, 880] : [880, 660]); toast(TM.ph==="f" ? `집중 ${TM.set}/${PM.n}` : pmName(TM.ph) + " " + tmFmt(TM.left)); }
    else { TM.run = false; TM.left = 0; TM.done = true; tmBeep(); }
  }
  const sh = $("tmrShow"), on = m==="sw" ? TM.run || TM.up > 0 : TM.run || TM.done || TM.left < TM.dur || (m==="pm" && (TM.ph!=="f" || TM.set>1));
  sh.style.display = on ? "block" : "none";
  sh.textContent = m==="sw" ? swFmt(swUp()) : (m==="pm" && !TM.done ? (TM.ph==="f" ? `집중 ${TM.set}/${PM.n} ` : pmName(TM.ph) + " ") : "") + tmFmt(TM.done ? 0 : tmLeft());
  sh.classList.toggle("done", TM.done); sh.classList.toggle("pause", !TM.run && !TM.done); sh.classList.toggle("rest", m==="pm" && TM.ph!=="f" && !TM.done);
  tmPanelDraw(); $("timerBtn").classList.toggle("live", TM.run); moreLive();
  if(TM.run) tmT = setTimeout(tmDraw, m==="sw" ? 100 : Math.min(250, (tmLeft() % 1000) + 5));
}
function tmPanelDraw(){
  const mine = TM.mode===tmTab, p = $("tmr");
  p.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("on", b.dataset.mode===tmTab)); p.querySelectorAll(".pn").forEach(b=>b.classList.toggle("on", b.dataset.pn===tmTab));
  const mid = mine && !TM.run && (tmTab==="sw" ? TM.up > 0 : !TM.done && (TM.left < TM.dur || (tmTab==="pm" && (TM.ph!=="f" || TM.set>1))));
  $("tmGo").textContent = mine && TM.run ? "멈춤" : mid ? "계속" : "시작";
  $("tmLap").style.display = tmTab==="sw" && mine && TM.run ? "" : "none"; $("tmSkip").style.display = tmTab==="pm" && mine && (TM.run || mid) && TM.ph!=="l" ? "" : "none";
  if(tmTab==="sw"){ $("swBig").textContent = swFmt(mine ? swUp() : 0); const h = mine ? TM.laps.map((x, i)=>`<div><span>${i+1}</span><span>${swFmt(x - (i ? TM.laps[i-1] : 0))}</span><span>${swFmt(x)}</span></div>`).reverse().join("") : ""; if($("swLaps").innerHTML!==h) $("swLaps").innerHTML = h; }
  if(tmTab==="pm") $("pmSt").textContent = mine && (TM.run || mid) ? `${pmName(TM.ph)} ${TM.ph==="f" ? TM.set + "/" + PM.n + " " : ""}${tmFmt(tmLeft())}` : `모두 ${PM.f*PM.n + PM.r*(PM.n-1) + PM.l}분`;
}
function tmSend(){ send({type:"timer", mode:TM.mode, dur:TM.dur, left:tmLeft(), run:TM.run, done:TM.done, up:swUp(), laps:TM.laps, ph:TM.ph, set:TM.set, pm:{...PM}}); }
function tmClear(mode){ TM.mode = mode; TM.run = TM.done = false; TM.up = 0; TM.laps = []; TM.ph = "f"; TM.set = 1; TM.dur = TM.left = mode==="pm" ? pmLen("f") : tmTimer; }
function tmSet(sec){
  tmTimer = Math.max(1, Math.min(5999, Math.round(sec) || 0))*1000; try{ localStorage.setItem("boardTimer", tmTimer); }catch(e){}
  if(TM.mode==="timer" || !TM.run) tmClear("timer"); tmInputs(); tmDraw(); tmSend();
}
function tmGo(){
  tmAudio();                                        /* 누른 순간 소리를 열어 둬야 끝날 때 소리가 남 */
  if(TM.mode!==tmTab) tmClear(tmTab);               /* 다른 것이 돌고 있었으면 그것은 그만두고 이것을 시작 */
  if(TM.run){ if(TM.mode==="sw") TM.up = swUp(); else TM.left = tmLeft(); TM.run = false; }
  else{
    if(TM.done || (TM.mode!=="sw" && TM.left <= 0)) tmClear(TM.mode);
    TM.run = true; if(TM.mode==="sw") TM.t0 = performance.now(); else { TM.end = performance.now() + TM.left; tmPanel(false); }
  }
  tmDraw(); tmSend();
}
function tmReset(){ tmClear(TM.done ? TM.mode : tmTab); tmDraw(); tmSend(); }
function tmPanel(open = !$("tmr").classList.contains("open")){
  const m = $("tmr"); m.classList.toggle("open", open); if(!open) return;
  recPanel(false); if(TM.run || TM.mode!=="timer") tmTab = TM.mode;
  tmInputs(); tmPanelDraw(); panelAt(m, 100);
}
/* 더보기 버튼 위에 창 띄우기. 판서가 꺼져 버튼이 안 보이면 왼쪽 위에 */
function panelAt(m, dx){
  const r = $("moreBtn").getBoundingClientRect(), vis = r.width > 0;
  if(vis){ menuX(m, r.left - dx*BK); m.style.top = "auto"; m.style.bottom = (innerHeight - r.top + 8*BK) + "px"; m.style.transformOrigin = "left bottom"; }
  else { m.style.left = "10px"; m.style.bottom = "auto"; m.style.top = 60*BK + "px"; m.style.transformOrigin = "left top"; }
}
$("timerBtn").addEventListener("click", ()=>{ menusOff(); tmPanel(); });
$("coverBtn").addEventListener("click", menusOff);
$("tmr").addEventListener("click", e=>{
  const b = e.target.closest("button"); if(!b) return;
  if(b.dataset.tm) tmSet(+b.dataset.tm);
  else if(b.dataset.mode){ tmTab = b.dataset.mode; tmPanelDraw(); }
  else if(b.id==="tmGo") tmGo();
  else if(b.id==="tmReset") tmReset();
  else if(b.id==="tmLap"){ TM.laps.push(swUp()); tmPanelDraw(); tmSend(); }
  else if(b.id==="tmSkip"){ if(pmNext()){ TM.end = performance.now() + TM.left; tmDraw(); tmSend(); } }
});
$("tmr").addEventListener("change", e=>{
  const id = e.target.id;
  if(id==="tmM" || id==="tmS"){ tmSet((+$("tmM").value || 0)*60 + (+$("tmS").value || 0)); return; }
  const k = {pmF:"f", pmR:"r", pmN:"n", pmL:"l"}[id]; if(!k) return;
  PM[k] = Math.max(1, Math.min(+e.target.max, Math.round(+e.target.value) || 1)); try{ localStorage.setItem("boardPomo", JSON.stringify(PM)); }catch(err){}
  if(TM.mode==="pm" && !TM.run && TM.ph==="f" && TM.set===1) tmClear("pm");
  tmInputs(); tmDraw(); if(TM.mode==="pm") tmSend();
});
$("tmr").addEventListener("keydown", e=>{ if(e.key==="Enter"){ e.target.blur(); tmGo(); } if(e.key==="Escape") tmPanel(false); });
$("tmrShow").addEventListener("click", ()=>{ if(TM.done) tmReset(); else tmPanel(); });
function tmApply(msg){
  Object.assign(TM, {mode:msg.mode || "timer", dur:msg.dur, left:msg.left, run:!!msg.run, done:!!msg.done, up:msg.up || 0, laps:msg.laps || [], ph:msg.ph || "f", set:msg.set || 1});
  if(msg.pm) for(const k in PM) if(msg.pm[k] > 0) PM[k] = msg.pm[k];
  if(TM.run){ TM.end = performance.now() + TM.left; TM.t0 = performance.now(); }
  if($("tmr").classList.contains("open")) tmInputs();
  tmDraw();
}

/* ---------- 녹음 (R) ---------- */
/* 마이크 소리를 이 기기(브라우저)에만 저장(IndexedDB boardRec). 5초마다 조각을 저장해 창이 갑자기 닫혀도 그때까지는 남음. 인터넷이나 같이 쓰기 상대에게 보내지 않음 */
const REC = {mr:null, st:null, id:"", n:0, base:0, t0:0, busy:false, wait:Promise.resolve()};
let recT = 0, recUrl = "";
const recMs = () => REC.base + (REC.mr && REC.mr.state==="recording" ? performance.now() - REC.t0 : 0);
const recFmt = ms => { const s = Math.floor(ms/1000), h = Math.floor(s/3600); return (h ? h + ":" + String(Math.floor(s/60)%60).padStart(2,"0") : Math.floor(s/60)) + ":" + String(s%60).padStart(2,"0"); };
const recDb = (()=>{ let p = null; return () => p ||= new Promise((ok, no)=>{ const r = indexedDB.open("boardRec", 1); r.onupgradeneeded = ()=>{ r.result.createObjectStore("meta", {keyPath:"id"}); r.result.createObjectStore("part", {keyPath:["id", "n"]}); }; r.onsuccess = ()=>ok(r.result); r.onerror = ()=>no(r.error); }); })();
const recTx = (stores, mode, fn) => recDb().then(db=>new Promise((ok, no)=>{ const t = db.transaction(stores, mode), q = fn(t); t.oncomplete = ()=>ok(q && q.result); t.onerror = t.onabort = ()=>no(t.error); }));
const recRange = id => IDBKeyRange.bound([id, 0], [id, 1e9]);
const recMeta = () => ({id:REC.id, title:document.title, at:+REC.id.slice(1), ms:Math.round(recMs()), type:REC.mr.mimeType || "audio/webm"});
function moreLive(){ const m = $("moreBtn"); if(!m) return; const on = !!(REC.mr); m.classList.toggle("rec", on); m.classList.toggle("on2", !on && (TM.run || COVER.on)); $("recBtn").classList.toggle("rec", on); }
function recDraw(){
  clearTimeout(recT); const on = !!REC.mr, ps = on && REC.mr.state==="paused";
  $("recTime").textContent = recFmt(recMs()); $("recGo").textContent = on ? "녹음 끝내기" : "녹음 시작"; $("recPause").style.display = on ? "" : "none"; $("recPause").textContent = ps ? "이어서 녹음" : "잠깐 멈춤";
  const s = $("recShow"); s.style.display = on ? "block" : "none"; s.textContent = (ps ? "멈춤 " : "녹음 ") + recFmt(recMs()); s.classList.toggle("pause", ps); moreLive();
  if(on) recT = setTimeout(recDraw, 250);
}
async function recStart(){
  if(REC.busy || REC.mr) return; REC.busy = true;
  try{
    if(!navigator.mediaDevices || !window.MediaRecorder) throw {name:"no"};
    const st = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}});
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find(t=>MediaRecorder.isTypeSupported(t));
    let mr; try{ mr = new MediaRecorder(st, {...(type ? {mimeType:type} : {}), audioBitsPerSecond:64000}); }catch(e){ st.getTracks().forEach(t=>t.stop()); throw e; }
    Object.assign(REC, {mr, st, id:"r" + Date.now(), n:0, base:0, t0:performance.now(), wait:Promise.resolve()});
    const id = REC.id; let warned = false;
    mr.ondataavailable = e=>{ if(!e.data || !e.data.size) return; const n = REC.n++, meta = recMeta();
      REC.wait = REC.wait.then(()=>recTx(["meta", "part"], "readwrite", t=>{ t.objectStore("part").put({id, n, b:e.data}); t.objectStore("meta").put(meta); })).catch(()=>{ if(!warned){ warned = true; toast("녹음을 저장하지 못했어요. 이 기기의 저장 공간을 확인해 주세요."); } }); };
    st.getAudioTracks()[0].addEventListener("ended", ()=>{ if(REC.mr===mr){ toast("마이크 연결이 끊겨 녹음을 끝냈어요."); recStop(); } });
    mr.start(5000);
  }catch(e){ toast(e && (e.name==="NotAllowedError" || e.name==="SecurityError") ? "마이크가 막혀 있어요. 주소창에서 마이크를 허용해 주세요." : e && e.name==="NotFoundError" ? "마이크를 찾지 못했어요." : "이 화면에서는 녹음할 수 없어요."); }
  REC.busy = false; recDraw();
}
async function recStop(){
  const mr = REC.mr; if(!mr || REC.busy) return; REC.busy = true; REC.base = recMs(); REC.t0 = performance.now();
  if(mr.state==="recording"){ mr.pause(); }          /* 시간을 여기서 멈춤 */
  await new Promise(ok=>{ if(mr.state==="inactive") return ok(); mr.onstop = ok; mr.stop(); });
  await REC.wait; REC.st.getTracks().forEach(t=>t.stop()); REC.mr = REC.st = null; REC.base = 0; REC.busy = false; recDraw(); recListDraw();
}
function recPauseGo(){ const mr = REC.mr; if(!mr) return; if(mr.state==="recording"){ REC.base = recMs(); mr.pause(); } else { REC.t0 = performance.now(); mr.resume(); } recDraw(); }
async function recBlob(id){ const ps = await recTx(["part"], "readonly", t=>t.objectStore("part").getAll(recRange(id))), m = await recTx(["meta"], "readonly", t=>t.objectStore("meta").get(id)); return {m, blob:new Blob(ps.map(p=>p.b), {type:(m && m.type || "audio/webm").split(";")[0]})}; }
const recWhen = at => { const d = new Date(at), p = x => String(x).padStart(2, "0"); return `${d.getMonth()+1}월 ${d.getDate()}일 ${p(d.getHours())}:${p(d.getMinutes())}`; };
async function recListDraw(){
  let a = []; try{ a = await recTx(["meta"], "readonly", t=>t.objectStore("meta").getAll()); }catch(e){}
  const box = $("recList"); box.textContent = "";
  a.filter(m=>!(REC.mr && m.id===REC.id)).sort((x, y)=>y.at-x.at).forEach(m=>{ const d = document.createElement("div"); d.className = "it"; d.dataset.id = m.id;
    d.innerHTML = `<span></span><button data-r="play">듣기</button><button data-r="save">저장</button><button data-r="del">삭제</button>`; d.firstChild.textContent = `${recWhen(m.at)} (${recFmt(m.ms)}) ${m.title}`; box.appendChild(d); });
}
function recPanel(open = !$("recBox").classList.contains("open")){
  const m = $("recBox"); m.classList.toggle("open", open); if(!open){ $("recAu").pause(); return; }
  tmPanel(false); recDraw(); recListDraw(); panelAt(m, 130);
}
$("recBtn").addEventListener("click", ()=>{ menusOff(); recPanel(); });
$("recX").onclick = ()=>recPanel(false); $("recShow").onclick = ()=>recPanel();
$("recGo").onclick = ()=>REC.mr ? recStop() : recStart(); $("recPause").onclick = recPauseGo;
$("recList").addEventListener("click", async e=>{
  const b = e.target.closest("button"), it = b && b.closest(".it"); if(!it) return; const id = it.dataset.id, au = $("recAu");
  if(b.dataset.r==="del"){                          /* 되살릴 수 없으므로 두 번 눌러야 지움 */
    if(!b.classList.contains("arm")){ b.classList.add("arm"); b.textContent = "한 번 더"; setTimeout(()=>{ b.classList.remove("arm"); b.textContent = "삭제"; }, 3000); return; }
    await recTx(["meta", "part"], "readwrite", t=>{ t.objectStore("meta").delete(id); t.objectStore("part").delete(recRange(id)); }); if(au.dataset.id===id){ au.pause(); au.removeAttribute("src"); au.classList.remove("on"); } recListDraw(); return;
  }
  const {m, blob} = await recBlob(id); if(!blob.size){ toast("녹음 내용이 비어 있어요."); return; }
  const url = URL.createObjectURL(blob);
  if(b.dataset.r==="save"){ const d = new Date(m.at), p = x => String(x).padStart(2, "0"), a = document.createElement("a"); a.href = url;
    a.download = `${m.title.replace(/[\\/:*?"<>|]/g, " ").trim()} ${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}.${blob.type.includes("mp4") ? "m4a" : "webm"}`; a.click(); setTimeout(()=>URL.revokeObjectURL(url), 60000); return; }
  if(recUrl) URL.revokeObjectURL(recUrl); recUrl = url; au.dataset.id = id; au.classList.add("on"); au.src = url;
  /* 브라우저 녹음 파일에는 길이가 안 적혀 있어 끝으로 한 번 보내 길이를 알아낸 뒤 처음부터 */
  au.onloadedmetadata = ()=>{ if(au.duration===Infinity){ au.ondurationchange = ()=>{ if(au.duration!==Infinity){ au.ondurationchange = null; au.currentTime = 0; au.play(); } }; au.currentTime = 1e9; } else au.play(); };
});
addEventListener("beforeunload", e=>{ if(REC.mr){ try{ REC.mr.requestData(); }catch(err){} e.preventDefault(); e.returnValue = ""; } });   /* 녹음 중에 창을 닫으려 하면 한 번 물음 */
tmInputs(); tmDraw(); recDraw();

/* ---------- 레이저·상대 커서 ---------- */
const LASER = {};                                 /* 누구 → {pts:[{x,y,t}], down, hover, q:받은 것 줄, off} */
let laserDown = false, fxOn = false, lastLaser = 0, laserBuf = [], laserT = 0;
const LIFE = 320;                                 /* 꼬리가 남아 있는 시간(ms) */
const LDELAY = 70;                                /* 받는 쪽: 이만큼 늦춰 고르게 재생(네트워크 흔들림을 메움) */
/* 레이저: 누르고 있는 동안만 빨간 점이 따라오고, 떼면 꼬리가 부드럽게 줄어들며 사라짐 */
function laserPush(L, x, y, t){
  const a = L.pts, last = a[a.length-1];
  /* 손떨림 거르기: 조금 움직이면 덜 따라가고(떨림이 줄어듦), 크게 움직이면 바로 따라감. 점(머리)은 실제 자리에 그대로 */
  if(!a.length || !L.f) L.f = {x, y};
  else{ const d = Math.hypot(x-L.f.x, y-L.f.y), k = Math.min(1, .3 + d/30); L.f.x += (x-L.f.x)*k; L.f.y += (y-L.f.y)*k; }
  x = L.f.x; y = L.f.y;
  if(last){ if(t < last.t) t = last.t; if(Math.hypot(x-last.x, y-last.y) < 1.2){ last.t = t; return; } }
  a.push({x, y, t}); if(a.length > 500) a.splice(0, a.length-500);
}
/* 레이저: 평소엔 빨간 점만 따라다니고(커서 대신), 누르고 있는 동안은 점 뒤로 꼬리가 생김.
   ts: 포인터 이벤트 시각 — 한 번에 묶여 온 점(coalesced)도 저마다 제 시각을 가져야 꼬리가 고르게 가늘어짐 */
function laserAt(q, phase, ts){                    /* phase: "hover" | "down" | "move" | "up" | "out" */
  const L = LASER.me ||= {pts:[], down:false, hover:null}, now = performance.now();
  const t = ts > 0 && ts <= now && now - ts < 200 ? ts : now;
  if(phase==="out" || phase==="up"){
    laserFlush(true);
    if(phase==="out") L.hover = null; else L.down = false;
    send({type:"laser", who:ME, out:phase==="out", up:phase==="up", t}); kickFx(); return;
  }
  if(!q) return;
  L.hover = {x:q[0], y:q[1]};
  if(phase==="down"){ L.pts = []; L.down = true; }
  if(L.down) laserPush(L, q[0], q[1], t);
  if(conns.length){                                /* 지난번 보낸 뒤 움직인 점을 모두(시각과 함께) 모아 보냄 */
    if(phase==="down") laserBuf = [];
    laserBuf.push([Math.round(q[0]*10)/10, Math.round(q[1]*10)/10, Math.round(t)]);
    if(laserBuf.length > 40) laserBuf.splice(0, laserBuf.length-40);
    laserFlush(phase==="down", phase==="down");
    clearTimeout(laserT); if(laserBuf.length) laserT = setTimeout(()=>laserFlush(true), 20);   /* 멈춘 자리도 꼭 보냄 */
  }
  kickFx();
}
function laserFlush(force, down){
  if(!conns.length || !laserBuf.length) return;
  const L = LASER.me; if(!force && Date.now()-lastLaser < (L && L.down ? 16 : 30)) return;
  lastLaser = Date.now(); const z = laserBuf[laserBuf.length-1];
  send({type:"laser", who:ME, x:z[0], y:z[1], down:!!down, hover:!(L && L.down), ps:laserBuf, t:z[2]});   /* x,y: 예전 board.js용 */
  laserBuf = [];
}
function hideLaser(){ const L = LASER.me; laserBuf = []; clearTimeout(laserT); if(L && (L.down || L.pts.length || L.hover)){ L.down = false; L.pts = []; L.hover = null; laserDown = false; send({type:"laser", who:ME, out:true}); kickFx(); } }
function kickFx(){ if(!fxOn){ fxOn = true; requestAnimationFrame(drawFx); } }
/* 레이저·지우개 고리·올가미가 없을 때는 이 판도 숨김(같은 까닭: 겹 하나 줄이기) */
let fxVis = false; fx.style.display = "none";
const fxShow = on => { if(on!==fxVis){ fxVis = on; fx.style.display = on ? "" : "none"; } };
/* 받은 레이저: 보낸 쪽 시각을 내 시각으로 옮겨(off) 줄(q)에 넣고, drawFx가 LDELAY만큼 늦춰 차례로 재생 */
function laserRecv(Lz, msg){
  const now = performance.now();
  if(msg.t==null){                                  /* 예전 board.js(또는 레이저 끄기): 받은 대로 바로 */
    if(msg.out){ Lz.hover = null; Lz.down = false; Lz.pts = []; Lz.q = []; Lz.hx = null; }
    else if(msg.up){ Lz.down = false; }
    else if(msg.hover){ Lz.hover = {x:msg.x, y:msg.y}; Lz.down = false; }
    else if(msg.x!=null){ Lz.hover = {x:msg.x, y:msg.y}; if(msg.down || !Lz.down){ Lz.pts = []; Lz.down = true; } laserPush(Lz, msg.x, msg.y, now); }
    return;
  }
  const s = now - msg.t;                            /* 시계 차이 + 전송 시간 — 가장 빨리 온 것을 기준으로, 조금씩 늦춰 줌 */
  Lz.off = Lz.off==null || Math.abs(s - Lz.off) > 1500 ? s : Math.min(Lz.off + .3, s);
  const q = Lz.q ||= [];
  if(msg.out || msg.up){ q.push({k:msg.out ? "out" : "up", t:msg.t + Lz.off}); return; }
  const ps = msg.ps || [[msg.x, msg.y, msg.t]];
  ps.forEach((p,i)=>q.push({k:msg.hover ? "hover" : (msg.down && i===0 ? "down" : "move"), x:p[0], y:p[1], t:p[2] + Lz.off}));
  if(q.length > 400) q.splice(0, q.length-400);
}
function laserPlay(Lz, now){
  const q = Lz.q; if(!q || !q.length) return;
  const T = now - LDELAY;
  while(q.length && q[0].t <= T){
    const e = q.shift();
    if(e.k==="out"){ Lz.hover = null; Lz.down = false; Lz.hx = null; }
    else if(e.k==="up"){ Lz.down = false; }
    else{
      if(e.k==="down" || (e.k==="move" && !Lz.down)){ Lz.pts = []; Lz.down = true; }
      if(e.k==="hover") Lz.down = false;
      Lz.hover = {x:e.x, y:e.y}; Lz.hx = e;
      if(Lz.down) laserPush(Lz, e.x, e.y, e.t + LDELAY);
    }
  }
  const n = q[0], p = Lz.hx;                        /* 다음 점까지 시간에 맞춰 이어 줌 */
  if(n && p && n.x!=null && n.k!=="down" && n.t > p.t){
    const k = Math.max(0, Math.min(1, (T - p.t)/(n.t - p.t))), x = p.x + (n.x-p.x)*k, y = p.y + (n.y-p.y)*k;
    Lz.hover = {x, y};
    if(Lz.down) laserPush(Lz, x, y, now);
  }
}
function smoothPts(a){                              /* 점 사이를 곡선(Catmull-Rom)으로 메워 꼬리가 각지지 않게 */
  const n = a.length; if(n < 3) return a;
  const out = [a[0]];
  for(let i=0;i<n-1;i++){
    const p0 = a[Math.max(0,i-1)], p1 = a[i], p2 = a[i+1], p3 = a[Math.min(n-1,i+2)];
    const m = Math.min(14, Math.floor(Math.hypot(p2.x-p1.x, p2.y-p1.y)/2));
    for(let j=1;j<=m;j++){
      const s = j/(m+1), s2 = s*s, s3 = s2*s;
      out.push({x:.5*(2*p1.x + (-p0.x+p2.x)*s + (2*p0.x-5*p1.x+4*p2.x-p3.x)*s2 + (-p0.x+3*p1.x-3*p2.x+p3.x)*s3),
                y:.5*(2*p1.y + (-p0.y+p2.y)*s + (2*p0.y-5*p1.y+4*p2.y-p3.y)*s2 + (-p0.y+3*p1.y-3*p2.y+p3.y)*s3),
                t:p1.t + (p2.t-p1.t)*s});
    }
    out.push(p2);
  }
  return out;
}
function ribbon(a, now, maxW){                     /* 시간이 지날수록 가늘어지는 꼬리 띠(채운 다각형) */
  const n = a.length, L = [], R = [];
  for(let i=0;i<n;i++){
    const p = a[i], q0 = a[Math.max(0,i-1)], q1 = a[Math.min(n-1,i+1)];
    let dx = q1.x-q0.x, dy = q1.y-q0.y; const d = Math.hypot(dx,dy) || 1; dx /= d; dy /= d;
    const f = Math.max(0, 1 - (now - p.t)/LIFE), w = maxW * Math.pow(f, .7) / 2;
    L.push([p.x - dy*w, p.y + dx*w]); R.push([p.x + dy*w, p.y - dx*w]);
  }
  fctx.beginPath(); fctx.moveTo(L[0][0], L[0][1]);
  for(let i=1;i<n;i++) fctx.lineTo(L[i][0], L[i][1]);
  for(let i=n-1;i>=0;i--) fctx.lineTo(R[i][0], R[i][1]);
  fctx.closePath(); fctx.fill();
  const z = a[n-1], wz = maxW * Math.pow(Math.max(0, 1 - (now - z.t)/LIFE), .7) / 2;   /* 머리 쪽 끝은 둥글게 */
  if(wz > .3){ fctx.beginPath(); fctx.arc(z.x, z.y, wz, 0, 7); fctx.fill(); }
}
function drawFx(){
  const now = performance.now(), cut = now - LIFE;
  fctx.setTransform(1,0,0,1,0,0); fctx.clearRect(0,0,fx.width,fx.height); fctx.setTransform(RES,0,0,RES,0,0);
  let alive = false;
  for(const who in LASER){
    const Lz = LASER[who];
    if(who!=="me") laserPlay(Lz, now);
    const a = Lz.pts;
    while(a.length > 2 && a[1].t < cut) a.shift();               /* 오래된 점은 버리되 */
    if(a.length >= 2 && a[0].t < cut){                            /* 맨 끝은 시간에 맞춰 조금씩 당겨 부드럽게 줄어듦 */
      const k = Math.min(1, (cut - a[0].t) / Math.max(1, a[1].t - a[0].t));
      a[0] = {x:a[0].x + (a[1].x-a[0].x)*k, y:a[0].y + (a[1].y-a[0].y)*k, t:cut};
    }
    if(!Lz.down && a.length && a[a.length-1].t < cut) Lz.pts = [];
    if(Lz.down || Lz.hover || Lz.pts.length || (Lz.q && Lz.q.length)) alive = true;
    const h = Lz.down && Lz.hover ? Lz.hover : Lz.down && Lz.pts.length ? Lz.pts[Lz.pts.length-1] : Lz.hover;
    if(Lz.pts.length >= 2 || (Lz.down && h && Lz.pts.length)){
      const src = Lz.down && h ? Lz.pts.concat([{x:h.x, y:h.y, t:now}]) : Lz.pts;   /* 꼬리 끝을 점(실제 자리)까지 이어 줌 */
      const sm = smoothPts(src);
      fctx.fillStyle = "rgba(255,40,40,.09)"; ribbon(sm, now, 17);   /* 바깥 빛: 옅은 띠 두 겹으로 가장자리가 부드럽게 */
      fctx.fillStyle = "rgba(255,40,40,.16)"; ribbon(sm, now, 10);
      fctx.fillStyle = "rgba(255,55,55,.92)"; ribbon(sm, now, 4.2);
    }
    if(h){                                         /* 빛나는 빨간 점 */
      const g = fctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, 15);
      g.addColorStop(0, "rgba(255,50,50,.55)"); g.addColorStop(1, "rgba(255,0,0,0)");
      fctx.fillStyle = g; fctx.beginPath(); fctx.arc(h.x, h.y, 15, 0, 7); fctx.fill();
      fctx.fillStyle = "#ff2b2b"; fctx.beginPath(); fctx.arc(h.x, h.y, 5, 0, 7); fctx.fill();
      fctx.fillStyle = "rgba(255,236,236,.95)"; fctx.beginPath(); fctx.arc(h.x, h.y, 1.9, 0, 7); fctx.fill();
    }
  }
  lsDraw();
  if(ERING && document.body.classList.contains("drawing")){
    alive = true;
    fctx.save(); fctx.lineWidth = 3; fctx.strokeStyle = "rgba(255,255,255,.9)"; fctx.setLineDash(ERING.se ? [5,4] : []);
    fctx.beginPath(); fctx.arc(ERING.x, ERING.y, ERING.r, 0, 7); fctx.stroke();
    fctx.lineWidth = 1.4; fctx.strokeStyle = "rgba(29,36,51,.85)"; fctx.stroke(); fctx.restore();
  }
  fxShow(alive || !!(LSD && LSD.mode==="lasso" && LSD.path.length > 1) || !!selBox());
  if(alive) requestAnimationFrame(drawFx); else fxOn = false;
}
const rcur = $("rcur"); let rcurT = 0, lastCur = 0, curOut = true;
function showRcur(m){
  if(m.x==null || m.draw || m.laser){ rcur.style.display = "none"; return; }   /* 상대가 쓰는 중이거나 레이저일 땐 화살표 숨김 */
  rcur.style.display = "block"; rcur.style.left = m.x + "px"; rcur.style.top = m.y + "px";
  clearTimeout(rcurT); rcurT = setTimeout(()=>rcur.style.display = "none", 5000);
}
addEventListener("pointermove", e=>{               /* 내 커서 위치를 상대에게 (내 화면엔 표시 안 함) */
  if(!conns.length || Date.now()-lastCur < 60) return;
  lastCur = Date.now();
  const r = stage.getBoundingClientRect(), x = (e.clientX-r.left)/r.width*1280, y = (e.clientY-r.top)/r.height*720;
  const inside = x>=0 && x<=1280 && y>=0 && y<=720;
  if(!inside){ if(!curOut){ curOut = true; send({type:"cur", x:null}); } return; }
  curOut = false;
  send({type:"cur", x, y, draw:!!stroke, laser:tool==="laser" && document.body.classList.contains("drawing")});
});
document.addEventListener("mouseleave", ()=>{ if(conns.length){ curOut = true; send({type:"cur", x:null}); } });

/* ---------- 퀴즈 정답 열기 동기화 ---------- */
const QUIZ = {};                                   /* 슬라이드 이름 → {번호: 열림} */
stage.addEventListener("click", e=>{
  const q = e.target.closest(".q"); if(!q) return;
  setTimeout(()=>{                                  /* 페이지가 open을 바꾼 뒤에 읽음 */
    const sl = q.closest(".slide"), i = [...sl.querySelectorAll(".q")].indexOf(q), k = skey(slides.indexOf(sl)), open = q.classList.contains("open");
    (QUIZ[k] ||= {})[i] = open; send({type:"quiz", k, i, open});
  });
});
function applyQuiz(k, i, open){
  (QUIZ[k] ||= {})[i] = open;
  const sl = slides[indexOfKey(k)]; const q = sl && sl.querySelectorAll(".q")[i]; if(q) q.classList.toggle("open", open);
}

/* ---------- 빈 칠판 ---------- */
const BLANKS = [];                                 /* [{id, after}] 추가한 순서대로 */
const blankHTML = id => `<section class="slide blank" data-blank="${id}"><div class="bk">빈 칠판</div><div class="ft">빈 칠판<span class="pg"></span></div></section>`;
function renumber(){ slides.forEach((s,i)=>{ const p = s.querySelector(".pg"); if(p) p.textContent = `${i+1} / ${slides.length}`; }); }
function insertBlank(id, after, mine){
  if(data().some(x=>x.blank===id)) return;
  let i = indexOfKey(after); if(i<0) i = slides.length-1;
  const tmp = document.createElement("div"); tmp.innerHTML = blankHTML(id); const el = tmp.firstElementChild;
  slides[i].after(el); slides.splice(i+1, 0, el); data().splice(i+1, 0, {raw:blankHTML(id), blank:id});
  if(!BLANKS.some(b=>b.id===id)) BLANKS.push({id, after});
  if(i+1 <= cur && !mine) cur++;                 /* 앞쪽에 끼워 넣어지면 지금 보던 장 번호를 한 칸 밀기 */
  renumber();
  remoteGo = true; window.go(mine ? i+1 : cur); remoteGo = false;
}
function removeBlank(id){
  const j = data().findIndex(x=>x.blank===id); if(j<0) return;
  const k = skey(j); delete INK[k];
  slides[j].remove(); slides.splice(j,1); data().splice(j,1);
  const b = BLANKS.findIndex(x=>x.id===id); if(b>=0) BLANKS.splice(b,1);
  if(cur >= j && cur > 0) cur--;
  renumber(); remoteGo = true; window.go(Math.min(cur, slides.length-1)); remoteGo = false;
}
$("blankBtn").onclick = ()=>{
  if(!canNav()){ toast("지금은 상대만 슬라이드를 넘길 수 있어요."); return; }
  const id = Math.random().toString(36).slice(2,8), after = skey();
  insertBlank(id, after, true); send({type:"blank", id, after}); send({type:"go", k:skey()});
  if(!document.body.classList.contains("drawing")) togglePen(true);
};
/* 빈 칠판 지우기: 아래 막대에 있고(판서 중에도 누를 수 있게), 두 번 눌러야 지워짐(확인 창은 다른 사이트 화면 안에서 막힐 수 있어서 안 씀) */
let armT = 0;
function blankUI(){
  const b = $("unblankBtn"), on = !!(data()[cur] && data()[cur].blank);
  b.style.display = on ? "" : "none";
  if(!on){ b.classList.remove("arm"); b.querySelector("span").textContent = "칠판 지우기"; }
}
$("unblankBtn").onclick = ()=>{
  const b = $("unblankBtn"), x = data()[cur]; if(!x || !x.blank) return;
  if(!canNav()){ toast("지금은 상대만 슬라이드를 바꿀 수 있어요."); return; }
  if(!b.classList.contains("arm")){
    b.classList.add("arm"); b.querySelector("span").textContent = "한 번 더 누르면 지워져요";
    clearTimeout(armT); armT = setTimeout(blankUI, 3000); return;
  }
  clearTimeout(armT); const id = x.blank;
  removeBlank(id); send({type:"unblank", id}); send({type:"go", k:skey()}); blankUI();
};

/* ---------- 같이 쓰기 (PeerJS) ---------- */
const LIVE = {};
let peer = null, conns = [], isHost = false, room = "", active = false, retryT = 0, autoOpen = false;
let touched = /^#([2-9]|\d\d)/.test(location.hash), coLoaded = false, LOCK = null;
setTimeout(()=>coLoaded = true, 1500);
const connected = () => conns.some(c=>c.open);
const canNav = () => !LOCK || LOCK===CID || !connected();
function send(msg, except){ msg.from = CID; conns.forEach(c=>{ if(c!==except && c.open) try{ c.send(msg); }catch(e){} }); }
const CAPS = ["dl", "hb"];                          /* dl: 늘어난 점만 받기, hb: 연결 확인 신호 */
function syncMsg(){ return {type:"sync", caps:CAPS, ink:INK, k:skey(), touched, host:isHost, cid:CID, lock:LOCK, view:viewState(), quiz:QUIZ, blanks:BLANKS}; }
function apply(msg, from){
  const t = msg.type;
  if(from){ from.rx = Date.now(); if(t==="ping"){ from.hb = true; from.hid = !!msg.hid; return; } }
  if(t==="sync"){
    if(from) from.caps = msg.caps || [];
    (msg.blanks||[]).forEach(b=>insertBlank(b.id, b.after, false));
    for(const [k, arr] of Object.entries(msg.ink||{})){
      const mine = INK[k] ||= [], ids = new Set(mine.map(s=>s.id));
      arr.forEach(s=>{ if(!ids.has(s.id)) mine.push(s); });
    }
    for(const [k, m] of Object.entries(msg.quiz||{})) for(const [i, o] of Object.entries(m)) if(o) applyQuiz(k, +i, true);
    if(LOCK && LOCK!==CID && LOCK!==msg.cid && !msg.lock) LOCK = null;   /* 주인이 사라진 잠금은 풂 */
    if(msg.lock && !LOCK) LOCK = msg.lock;
    /* 어느 화면을 따를지: 슬라이드 잠금 주인 > 이미 수업 중이던 쪽 > 방을 맡은 쪽 */
    const follow = msg.lock && msg.lock===msg.cid ? true : LOCK===CID ? false
                 : (msg.touched && (!touched || msg.host)) || (!touched && !msg.touched && msg.host);
    if(follow){ applyView(msg.view); goKey(msg.k); touched = true; }
    lockUI();
  }
  else if(t==="live"){
    if(msg.p0!=null){                              /* 늘어난 점만 온 경우: 받던 획에 이어 붙임 */
      const o = LIVE[msg.who];
      if(!o || o.id!==msg.st.id || !o.pts || o.pts.length < msg.p0) return;   /* 앞부분을 못 받았으면 다 그은 뒤 "add"로 맞춰짐 */
      o.pts.length = msg.p0; o.pts.push(...msg.add); Object.assign(o, msg.st);
    } else LIVE[msg.who] = msg.st;
  }
  else if(t==="add"){ delete LIVE[msg.who]; const a = INK[msg.st.k] ||= []; if(!a.some(s=>s.id===msg.st.id)) a.push(msg.st); }
  else if(t==="del"){ const a = INK[msg.k]||[]; const j = a.findIndex(s=>s.id===msg.id); if(j>=0) a.splice(j,1); }
  else if(t==="mm"){ const st = (INK[msg.k]||[]).find(s=>s.id===msg.id); if(st) mmSet(st, !!msg.op); }
  else if(t==="clear"){ INK[msg.k] = []; }
  else if(t==="go"){
    if(LOCK && msg.from!==LOCK){ if(LOCK===CID) send({type:"go", k:skey()}); }   /* 잠금 주인이 아니면 무시하고 내 위치로 되돌림 */
    else goKey(msg.k);
  }
  else if(t==="view"){ applyView(msg); }
  else if(t==="quiz"){ applyQuiz(msg.k, msg.i, msg.open); }
  else if(t==="lock"){ LOCK = msg.owner || null; lockUI(); toast(LOCK ? "상대가 슬라이드 넘기기를 '나만'으로 정했어요." : "이제 둘 다 슬라이드를 넘길 수 있어요."); }
  else if(t==="blank"){ insertBlank(msg.id, msg.after, false); }
  else if(t==="unblank"){ removeBlank(msg.id); }
  else if(t==="cur"){ showRcur(msg); }
  else if(t==="timer"){ tmApply(msg); }
  else if(t==="mv"){ mvSet(msg.k, msg.list); }
  else if(t==="cover"){ coverSet(msg.on, msg.y, false); }
  else if(t==="inkoff"){ inkOff(!!msg.on, false); }
  else if(t==="app"){ dispatchEvent(new CustomEvent("boardapp", {detail:msg.data})); }   /* 페이지가 보낸 자기 메시지(예: 소리 맞추기) */
  else if(t==="laser"){
    const Lz = LASER[msg.who] ||= {pts:[], down:false, hover:null};
    laserRecv(Lz, msg);
    kickFx();
  }
  if(isHost && t!=="sync") send(msg, from);
  if(t==="live" || t==="cur" || t==="laser") drawSoon(); else drawInk();   /* 자주 오는 것은 한 프레임에 한 번만 다시 그림 */
}
function pid(){ let h = 5381; for(const ch of document.title) h = (h*33 ^ ch.codePointAt(0))>>>0; return `s2ionn-${h.toString(36)}-${room}`; }
const setSt = h => $("coSt").innerHTML = h;
function coStatus(){
  const n = conns.filter(c=>c.open).length;
  if(active) setSt(n ? "<b>● 연결됨</b> · 함께 쓰는 중" : isHost ? "상대가 들어오기를 기다리는 중…" : "연결하는 중…");
  $("coBtn").classList.toggle("live", n>0);
  $("coLock").style.display = n ? "" : "none";
  lockUI();
  if(n && autoOpen){ autoOpen = false; setTimeout(()=>coPanel(false), 1500); }
}
function lockUI(){
  const other = LOCK && LOCK!==CID && connected();
  document.querySelectorAll("#coLock [data-lock]").forEach(b=>{
    b.classList.toggle("on", b.dataset.lock==="both" ? !LOCK : LOCK===CID);
    b.disabled = !!other;
  });
  $("coLockSt").textContent = other ? "상대가 '나만'으로 정했어요. 상대만 넘길 수 있어요." : LOCK===CID ? "나만 슬라이드를 넘길 수 있어요." : "";
  document.querySelectorAll("#ui .nav, #penDock .nav, #blankBtn, #unblankBtn").forEach(b=>b.classList.toggle("locked", !!other));
}
document.querySelectorAll("#coLock [data-lock]").forEach(b=>b.onclick = ()=>{
  if(LOCK && LOCK!==CID) return;
  LOCK = b.dataset.lock==="me" ? CID : null;
  send({type:"lock", owner:LOCK}); lockUI();
  if(LOCK) send({type:"go", k:skey()});
});
function coPanel(open = !$("co").classList.contains("open")){ $("co").classList.toggle("open", open); }
function coUI(){
  $("coIdle").style.display = active ? "none" : "";
  $("coOn").style.display = active ? "" : "none";
  $("coCode").textContent = room;
  coStatus();
}
function loadPeer(){
  return window.Peer ? Promise.resolve() : new Promise((ok, no)=>{
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js";
    s.onload = ok; s.onerror = ()=>{ s.remove(); no(new Error("load")); }; document.head.appendChild(s);
  });
}
function dropPeer(){
  const old = conns; conns = [];
  old.forEach(c=>{ try{ c.close(); }catch(e){} });
  if(peer){ const p = peer; peer = null; try{ p.destroy(); }catch(e){} }
}
function wire(c){
  c.on("open", ()=>{ c.rx = Date.now(); if(!conns.includes(c)) conns.push(c); c.send(syncMsg()); coStatus(); });
  c.on("data", m=>apply(m, c));
  c.on("close", ()=>{
    if(!conns.includes(c)) return;
    conns = conns.filter(x=>x!==c); Object.keys(LIVE).forEach(k=>delete LIVE[k]); Object.keys(LASER).forEach(k=>{ if(k!=="me") delete LASER[k]; });
    rcur.style.display = "none"; drawInk(); coStatus();
    if(!isHost && active){ clearTimeout(retryT); retryT = setTimeout(enter, 1000); }
  });
  c.on("error", ()=>{});
}
/* 연결 확인: 2초마다 신호를 보내고, 신호를 주고받던 상대에게서 8초 동안 아무것도 안 오면 끊긴 것으로 보고 다시 연결
   (와이파이가 잠깐 끊기거나 태블릿이 잠들면 연결이 "연결됨"으로 남은 채 아무것도 안 오는 경우가 있음) */
setInterval(()=>{
  if(!active) return;
  const now = Date.now();
  conns.forEach(c=>{
    if(!c.open) return;
    try{ c.send({type:"ping", hid:document.hidden}); }catch(e){}
    /* 상대 창이 뒤로 가 있으면 브라우저가 타이머를 늦추므로 넉넉히 기다림. 내 창이 뒤에 있을 때는 판단하지 않음 */
    if(c.hb && !document.hidden && now - (c.rx||0) > (c.hid ? 75000 : 8000)){ try{ c.close(); }catch(e){} c.emit?.("close"); }
  });
}, 2000);
const SOFT = ["network", "server-error", "socket-error", "socket-closed", "disconnected"];   /* 중계 서버만 끊긴 오류: 두 기기 사이 연결은 살아 있을 수 있음 */
function softRetry(p){ clearTimeout(retryT); retryT = setTimeout(()=>{ if(p===peer && active){ if(connected()){ try{ if(p.disconnected) p.reconnect(); }catch(e){} } else enter(); } }, 3000); }
async function enter(){                            /* 먼저 온 쪽이 방을 맡고, 나중에 온 쪽이 붙음 */
  clearTimeout(retryT); if(!active) return;
  try{ await loadPeer(); }catch(e){ setSt("인터넷 연결을 확인해 주세요. 다시 시도하는 중…"); retryT = setTimeout(enter, 5000); return; }
  if(!active) return;
  dropPeer(); isHost = false; coStatus();
  const p = peer = new Peer(pid());
  p.on("open", ()=>{ if(p===peer){ isHost = true; coStatus(); } });
  p.on("connection", c=>{ if(p===peer) wire(c); });
  p.on("disconnected", ()=>{ if(p===peer && active) try{ p.reconnect(); }catch(e){} });
  p.on("error", err=>{
    if(p!==peer) return;
    if(err.type==="unavailable-id") join();
    else if(connected() && SOFT.includes(err.type)) softRetry(p);   /* 같이 쓰는 중이면 끊지 않고 중계 서버만 다시 붙음 */
    else{ setSt("연결 오류 · 다시 시도하는 중…"); clearTimeout(retryT); retryT = setTimeout(enter, 3000); }
  });
}
function join(){
  dropPeer(); isHost = false;
  const p = peer = new Peer();
  p.on("open", ()=>{
    if(p!==peer) return;
    const c = p.connect(pid(), {reliable:true}); wire(c);
    setTimeout(()=>{ if(p===peer && !c.open) enter(); }, 8000);
  });
  p.on("error", err=>{
    if(p!==peer) return;
    if(connected() && SOFT.includes(err.type)) return softRetry(p);   /* 이미 붙어 있으면 그대로 둠 */
    clearTimeout(retryT); retryT = setTimeout(enter, 2000);
  });
}
function coStart(name){
  name = String(name||"").toLowerCase().replace(/[^a-z0-9]/g, "");
  if(name.length<2){ alert("방 이름은 영어나 숫자로 2글자 이상 적어 주세요."); return; }
  room = name; active = true;
  try{ localStorage.setItem("coRoom", name); }catch(e){}
  try{ const u = new URL(location.href); u.searchParams.set("room", name); history.replaceState(null, "", u); }catch(e){}
  coUI(); enter(); cloudJoin();
}
function coLeave(){
  cloudRoom = ""; active = false; clearTimeout(retryT); dropPeer(); isHost = false; LOCK = null;
  try{ const u = new URL(location.href); u.searchParams.delete("room"); history.replaceState(null, "", u); }catch(e){}
  coUI();
}
function coCopy(){
  const url = location.origin + location.pathname + "?room=" + room;
  const ok = ()=>{ const b = $("coCopy"); b.textContent = "복사했어요!"; setTimeout(()=>b.textContent = "수업방에 올릴 링크 복사", 1500); };
  const ask = ()=>prompt("이 링크를 복사해서 수업방에 올리세요", url);
  try{ navigator.clipboard.writeText(url).then(ok, ask); }catch(e){ ask(); }
}
$("coX").onclick = ()=>coPanel(false);
$("coGo").onclick = ()=>coStart($("coIn").value);
$("coIn").addEventListener("keydown", e=>{ e.stopPropagation(); if(e.key==="Enter") coStart(e.target.value); });
$("coLeave").onclick = coLeave;
$("coCopy").onclick = coCopy;
addEventListener("pagehide", ()=>{ if(peer) peer.destroy(); });
/* 뒤로 가기 캐시에서 되살아나거나(아이패드 사파리), 다른 앱에 갔다 돌아왔는데 끊겨 있으면 바로 다시 연결 */
addEventListener("pageshow", e=>{ if(e.persisted && active){ peer = null; conns = []; enter(); } });
document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState==="visible" && active && !connected()){ clearTimeout(retryT); retryT = setTimeout(enter, 300); } });
/* ---------- 사진 저장: 슬라이드와 필기를 PNG로 (여러 장이면 zip 하나) ---------- */
/* 슬라이드를 글꼴·그림까지 담은 SVG(foreignObject)로 만들어 판에 그리고 그 위에 필기를 얹음. 바깥 도구를 받아 오지 않음.
   인쇄 때 숨기는 것(버튼 등)은 사진에서도 숨김 */
const SHOT = {url:new Map(), busy:false};
const shotData = u => { if(!SHOT.url.has(u)) SHOT.url.set(u, fetch(u).then(r=>{ if(!r.ok) throw 0; return r.blob(); }).then(b=>new Promise((ok, no)=>{ const f = new FileReader(); f.onload = ()=>ok(f.result); f.onerror = no; f.readAsDataURL(b); })).catch(()=>null)); return SHOT.url.get(u); };
async function shotUrls(css, base){                /* url(...)을 data 주소로 */
  const m = [...new Set([...css.matchAll(/url\(\s*(["']?)(?!data:|#)([^"')]+)\1\s*\)/g)].map(x=>x[2]))];
  for(const u of m){ let a; try{ a = new URL(u, base).href; }catch(e){ continue; } const d = await shotData(a); if(d) css = css.split(u).join(d); }
  return css;
}
async function shotSheets(){                       /* 페이지의 모든 스타일: 글꼴 선언은 따로 떼어 둠 */
  let css = "", hide = "";
  for(const sh of document.styleSheets){
    const n = sh.ownerNode, base = sh.href || document.baseURI; let t = "";
    if(n && n.tagName==="STYLE") t = n.textContent; else if(sh.href) try{ t = await (await fetch(sh.href)).text(); }catch(e){}
    css += t.replace(/@font-face\s*\{[^}]*\}/g, f=>{ faces.push({f, base}); return ""; }) + "\n";
    try{ for(const r of sh.cssRules) if(r.media && /^print$/.test(r.media.mediaText.trim())) for(const x of r.cssRules) if(x.style && x.style.display==="none") hide += x.selectorText + "{display:none!important}\n"; }catch(e){}
  }
  return {css:await shotUrls(css, document.baseURI), hide};
}
let faces = [];
async function shotFonts(sl){                      /* 이 장에서 쓰는 글꼴만 */
  const fam = new Set(), chars = new Set([...sl.textContent].map(c=>c.codePointAt(0))), out = [];
  for(const el of [sl, ...sl.querySelectorAll("*")]) for(const ps of [null, "::before", "::after"]) getComputedStyle(el, ps).fontFamily.split(",").forEach(f=>fam.add(f.trim().replace(/["']/g, "").toLowerCase()));
  for(const x of faces){
    const name = (/font-family\s*:\s*["']?([^;"'}]+)/.exec(x.f) || [])[1]; if(!name || !fam.has(name.trim().toLowerCase())) continue;
    const ur = (/unicode-range\s*:\s*([^;}]+)/i.exec(x.f) || [])[1];
    if(ur && !ur.split(",").some(r=>{ const [a, b] = r.trim().replace(/^u\+/i, "").split("-"), lo = parseInt(a.replace(/\?/g, "0"), 16), hi = parseInt(b || a.replace(/\?/g, "F"), 16); for(const c of chars) if(c>=lo && c<=hi) return true; return false; })) continue;
    x.done ||= shotUrls(x.f, x.base); out.push(await x.done);
  }
  return out.join("\n");
}
async function shotSlide(sl, sheet){
  const NS = "http://www.w3.org/1999/xhtml", now = getComputedStyle(slides[cur]).display, c = sl.cloneNode(true);
  const src = [sl, ...sl.querySelectorAll("*")], cp = [c, ...c.querySelectorAll("*")];
  const jobs = []; src.forEach((a, i)=>{ const b = cp[i];
    if(a.tagName==="IMG"){ b.removeAttribute("srcset"); b.removeAttribute("loading"); const u = a.currentSrc || a.src; if(u && !u.startsWith("data:")) jobs.push(shotData(u).then(d=>{ if(d) b.setAttribute("src", d); })); }
    else if(a.tagName==="CANVAS") try{ const im = document.createElement("img"); im.src = a.toDataURL(); im.style.cssText = getComputedStyle(a).cssText; b.replaceWith(im); }catch(e){}
    else if(a.tagName==="INPUT"){ b.setAttribute("value", a.value); if(a.checked) b.setAttribute("checked", ""); }
    else if(a.tagName==="TEXTAREA") b.textContent = a.value;
    const s = b.getAttribute && b.getAttribute("style"); if(s && s.includes("url(")) jobs.push(shotUrls(s, document.baseURI).then(v=>b.setAttribute("style", v))); });
  await Promise.all(jobs);
  c.querySelectorAll("script, iframe, video, audio, img.bd-print").forEach(x=>x.remove());
  /* 지금 보이는 장에만 붙는 표시(on, active 등)를 이 장에도 */
  for(const k of slides[cur].classList) if(slides.length>1 && slides.every((x, i)=>i===cur || !x.classList.contains(k)) && k!=="show" && k!=="tr") c.classList.add(k);
  const box = "left:0!important;top:0!important;right:auto!important;bottom:auto!important;width:1280px!important;height:720px!important;margin:0!important;transform:none!important;position:absolute!important;";
  c.style.cssText += ";" + box + `display:${now==="none" ? "block" : now}!important;opacity:1!important;visibility:visible!important`;
  let top = c; for(let p = sl.parentElement; p && p!==document.body; p = p.parentElement){ const w = p.cloneNode(false); w.style.cssText += ";" + box + (p===stage ? "" : "display:block!important"); w.appendChild(top); top = w; }
  const html = document.createElementNS(NS, "html"), body = document.body.cloneNode(false), st = document.createElementNS(NS, "style");
  for(const a of document.documentElement.attributes) html.setAttribute(a.name, a.value);
  body.classList.remove("drawing", "er", "laser"); body.style.cssText += ";margin:0!important;width:1280px!important;height:720px!important;overflow:hidden!important";
  st.textContent = await shotFonts(sl) + sheet.css + "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}" + sheet.hide;
  body.appendChild(st); if(c.querySelector("use")) document.querySelectorAll("body > svg").forEach(x=>body.appendChild(x.cloneNode(true)));
  body.appendChild(top); html.appendChild(body);
  const xml = new XMLSerializer().serializeToString(html).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><foreignObject x="0" y="0" width="1280" height="720">${xml}</foreignObject></svg>`);
  await im.decode(); return im;
}
async function shotPng(i, sheet){
  const im = await shotSlide(slides[i], sheet), mk = () => { const c = document.createElement("canvas"); c.width = 2560; c.height = 1440; return c; };
  const out = mk(), g = out.getContext("2d"), arr = INK[skey(i)] || []; g.fillStyle = "#fff"; g.fillRect(0, 0, 2560, 1440); g.drawImage(im, 0, 0, 2560, 1440);
  if(arr.length){
    const cv = mk(), h = cv.getContext("2d");
    if(arr.some(onHl)){ h.setTransform(2,0,0,2,0,0); arr.forEach(s=>{ if(onHl(s) || onBoth(s)) paint(s, h); }); g.globalCompositeOperation = "multiply"; g.drawImage(cv, 0, 0); g.globalCompositeOperation = "source-over"; h.setTransform(1,0,0,1,0,0); h.clearRect(0, 0, 2560, 1440); }
    h.setTransform(2,0,0,2,0,0); arr.forEach(s=>{ if(!onHl(s)) paint(s, h); }); g.drawImage(cv, 0, 0);
  }
  return new Promise((ok, no)=>out.toBlob(b=>b ? ok(b) : no(new Error("png")), "image/png"));
}
async function zipOf(files){                       /* 압축 없이 묶기만 하는 zip (PNG는 이미 압축돼 있음) */
  const T = zipOf.t ||= Uint32Array.from({length:256}, (_, n)=>{ for(let k=0;k<8;k++) n = n&1 ? 0xEDB88320 ^ (n>>>1) : n>>>1; return n>>>0; });
  const d = new Date(), tm = d.getHours()<<11 | d.getMinutes()<<5 | d.getSeconds()>>1, dt = (d.getFullYear()-1980)<<9 | (d.getMonth()+1)<<5 | d.getDate(), out = [], dir = []; let at = 0, dl = 0;
  for(const {name, blob} of files){
    const b = new Uint8Array(await blob.arrayBuffer()), nm = new TextEncoder().encode(name); let c = ~0; for(let i=0;i<b.length;i++) c = T[(c^b[i])&255] ^ (c>>>8); c = ~c>>>0;
    const head = (sig, n) => { const v = new DataView(new ArrayBuffer(n)), o = n===46 ? 2 : 0; v.setUint32(0, sig, true); if(o) v.setUint16(4, 20, true);
      v.setUint16(4+o, 20, true); v.setUint16(6+o, 0x800, true); v.setUint16(10+o, tm, true); v.setUint16(12+o, dt, true); v.setUint32(14+o, c, true); v.setUint32(18+o, b.length, true); v.setUint32(22+o, b.length, true); v.setUint16(26+o, nm.length, true); if(o) v.setUint32(42, at, true); return v; };
    dir.push(head(0x02014b50, 46), nm); dl += 46 + nm.length; out.push(head(0x04034b50, 30), nm, b); at += 30 + nm.length + b.length;
  }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, dl, true); e.setUint32(16, at, true);
  return new Blob([...out, ...dir, e], {type:"application/zip"});
}
function download(blob, name){ const a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 60000); }
const saveList = mode => slides.map((_, i)=>i).filter(i=>mode==="all" || (mode==="cur" ? i===cur : (INK[skey(i)] || []).length));
async function savePhoto(mode){
  if(SHOT.busy) return; SHOT.busy = true; saveAsk(false); txCommit();
  const list = saveList(mode), title = (document.title || "슬라이드").replace(/[\\/:*?"<>|]/g, " ").trim(), files = [], w = String(slides.length).length; faces = [];
  try{
    const sheet = await shotSheets();
    for(const [n, i] of list.entries()){ if(list.length>1) toast(`사진 만드는 중 ${n+1}/${list.length}`); files.push({name:`${title} ${String(i+1).padStart(w, "0")}.png`, blob:await shotPng(i, sheet)}); await new Promise(r=>setTimeout(r, 0)); }
    if(files.length===1) download(files[0].blob, files[0].name); else download(await zipOf(files), title + ".zip");
    toast(files.length===1 ? "사진을 저장했어요." : `사진 ${files.length}장을 압축 파일 하나로 저장했어요.`); savedSig = inkSig();
  }catch(e){ console.error(e); toast("이 화면에서는 사진으로 저장할 수 없어요. PDF로 저장해 주세요."); }
  SHOT.busy = false; faces = [];
}
/* ---------- 필기 PDF 저장 : 판서를 장마다 그림으로 얹고 인쇄(→ PDF로 저장) ---------- */
let savedSig = "", prepared = false;
const inkCount = () => Object.values(INK).reduce((s,a)=>s + a.length, 0);
const inkSig = () => "r" + inkRev + Object.entries(INK).map(([k,a])=>k + a.length + (a.length ? a[a.length-1].id : "") + "o" + a.filter(s=>s.op).length).join("|");   /* 암기펜 열림도 저장되게 */
const unsaved = () => inkCount() > 0 && inkSig() !== savedSig;
function preparePrint(mode){
  cleanupPrint();
  const cv = document.createElement("canvas"); cv.width = 2560; cv.height = 1440; const g = cv.getContext("2d");
  slides.forEach((sl,i)=>{
    const arr = INK[skey(i)] || [];
    if(mode==="cur" ? i!==cur : mode==="ink" && !arr.length){ sl.classList.add("bd-noprint"); return; }
    if(!arr.length) return;
    if(arr.some(onHl)){                            /* 형광펜은 따로 그림으로 얹어 글자 뒤처럼(곱하기) */
      g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,2560,1440); g.setTransform(2,0,0,2,0,0);
      arr.forEach(st=>{ if(onHl(st) || onBoth(st)) paint(st, g); });
      const ih = new Image(); ih.className = "bd-print hl"; ih.src = cv.toDataURL("image/png"); sl.appendChild(ih);
    }
    g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,2560,1440); g.setTransform(2,0,0,2,0,0);
    arr.forEach(st=>{ if(!onHl(st)) paint(st, g); });
    const im = new Image(); im.className = "bd-print"; im.src = cv.toDataURL("image/png"); sl.appendChild(im);
  });
  prepared = true;
}
function cleanupPrint(){
  document.querySelectorAll("img.bd-print").forEach(x=>x.remove());
  document.querySelectorAll(".slide.bd-noprint").forEach(x=>x.classList.remove("bd-noprint"));
  prepared = false;
}
addEventListener("beforeprint", ()=>{ if(ZM.s!==1) zoomTo(1); if(!prepared) preparePrint("all"); });   /* Ctrl+P로 인쇄해도 필기가 같이 나옴 */
addEventListener("afterprint", ()=>{ cleanupPrint(); savedSig = inkSig(); });
function savePdf(mode){
  saveAsk(false); txCommit(); preparePrint(mode);
  setTimeout(()=>{ try{ window.print(); }catch(e){ cleanupPrint(); toast("이 화면에서는 인쇄가 막혀 있어요. 새 창에서 열어 저장해 주세요."); } }, 60);
}
let saveFmt = "pdf"; try{ if(localStorage.getItem("boardSaveFmt")==="png") saveFmt = "png"; }catch(e){}
function saveAsk(on = true){
  $("saveAsk").classList.toggle("open", on);
  document.querySelectorAll("#saveAsk [data-fmt]").forEach(b=>b.classList.toggle("on", b.dataset.fmt===saveFmt)); $("saveHow").style.display = saveFmt==="pdf" ? "" : "none";
}
$("pdfBtn").onclick = ()=>saveAsk(true);
$("saveAsk").querySelector(".box").addEventListener("click", e=>{
  const b = e.target.closest("button"); if(!b) return;
  if(b.dataset.fmt){ saveFmt = b.dataset.fmt; try{ localStorage.setItem("boardSaveFmt", saveFmt); }catch(err){} saveAsk(true); return; }
  const m = b.dataset.save; if(!m) return;
  if(m==="ink" && !saveList("ink").length){ toast("아직 필기한 장이 없어요."); return; }
  saveFmt==="png" ? savePhoto(m) : savePdf(m);
});
$("saveX").onclick = ()=>saveAsk(false);
$("saveAsk").addEventListener("click", e=>{ if(e.target.id==="saveAsk") saveAsk(false); });
/* 창을 닫을 때는 묻지 않음 — 필기는 자동 저장되므로 */

try{ $("coIn").value = localStorage.getItem("coRoom") || ""; }catch(e){}

/* ---------- 필기 자동 저장 : 이 기기(브라우저)에 페이지마다 저장, 다시 열면 그대로 ----------
   IndexedDB에 저장(같은 사이트의 모든 슬라이드가 함께 쓰는 localStorage 5MB 한도에 걸리지 않게).
   창을 닫는 순간엔 비동기 저장이 끝나지 못할 수 있어 localStorage에도 같은 내용을 한 번 더 써 둠(넘치면 건너뜀).
   불러올 때는 둘 중 더 최근 것(t)을 씀. 브라우저가 공간이 모자라도 지우지 않게 persist()를 요청 */
const STORE = "boardInk:" + location.pathname + "|" + document.title;
let storedSig = "", storeWarned = false, inkLoaded = false;
const storeSig = () => inkSig() + "#" + BLANKS.map(b=>b.id).join(",");
const idb = (()=>{ let p = null; return ()=> p ||= new Promise((ok, no)=>{
  try{ const r = indexedDB.open("boardInk", 1); r.onupgradeneeded = ()=>r.result.createObjectStore("ink"); r.onsuccess = ()=>ok(r.result); r.onerror = ()=>no(r.error); }catch(e){ no(e); } }); })();
const idbGet = k => idb().then(db=>new Promise((ok, no)=>{ const q = db.transaction("ink").objectStore("ink").get(k); q.onsuccess = ()=>ok(q.result); q.onerror = ()=>no(q.error); }));
const idbPut = (k, v) => idb().then(db=>new Promise((ok, no)=>{ const tx = db.transaction("ink", "readwrite"); v==null ? tx.objectStore("ink").delete(k) : tx.objectStore("ink").put(v, k); tx.oncomplete = ok; tx.onerror = ()=>no(tx.error); }));
const round1 = (k,v)=>typeof v==="number" ? Math.round(v*10)/10 : v;
function inkRecord(){
  const ink = {}; for(const [k,a] of Object.entries(INK)) if(a.length) ink[k] = a;
  return Object.keys(ink).length || BLANKS.length ? JSON.parse(JSON.stringify({v:2, t:Date.now(), ink, blanks:BLANKS}, round1)) : null;
}
function storeInk(closing){
  if(!inkLoaded) return;                           /* 불러오기 전에 빈 내용으로 덮어쓰지 않게 */
  const sig = storeSig(); if(sig===storedSig && !closing) return;
  const rec = inkRecord();
  idbPut(STORE, rec).then(()=>{ storedSig = sig; }).catch(()=>{ if(!storeWarned){ storeWarned = true; toast("이 기기에 필기를 저장하지 못했어요. PDF로 저장해 두세요."); } });
  if(closing) try{ rec ? localStorage.setItem(STORE, JSON.stringify(rec)) : localStorage.removeItem(STORE); }catch(e){}
}
function applyInkRecord(d){
  (d.blanks||[]).forEach(b=>insertBlank(b.id, b.after, false));
  for(const [k, arr] of Object.entries(d.ink||{})){
    const mine = INK[k] ||= [], ids = new Set(mine.map(s=>s.id));
    arr.forEach(s=>{ if(!ids.has(s.id)) mine.push(s); });
  }
}
(async function loadInk(){
  let a = null, b = null;
  try{ a = await idbGet(STORE); }catch(e){}
  try{ b = JSON.parse(localStorage.getItem(STORE) || "null"); }catch(e){}
  const d = [a, b].filter(x=>x && x.ink).sort((x,y)=>(y.t||0)-(x.t||0))[0];
  if(d){ applyInkRecord(d); doneSig = ""; drawInk(); }
  storedSig = d ? "" : storeSig(); savedSig = inkSig();   /* 불러온 필기만으로는 "PDF로 저장할까요?"를 묻지 않음 */
  inkLoaded = true; storeInk();                    /* 예전 localStorage 저장분을 IndexedDB로 옮김 */
  try{ localStorage.removeItem(STORE); }catch(e){}
  try{ navigator.storage && navigator.storage.persist && navigator.storage.persist(); }catch(e){}
})();
setInterval(storeInk, 1500);

/* ---------- 기기 간 저장 (Firebase Realtime Database) ----------
   같이 쓰기 방에 들어가 있으면 필기를 그 방 이름으로 인터넷에도 저장. 다른 기기에서 같은 방 링크로 열면 불러옴.
   이 기기에서 지난 저장 뒤로 바뀐 게 없으면 인터넷 것을 그대로 쓰고(다른 기기에서 지운 것도 반영), 바뀐 게 있으면 합침 */
const CLOUD_DB = "https://class-tools-a213a-default-rtdb.asia-southeast1.firebasedatabase.app";                               /* Firebase Realtime Database 주소. 비어 있으면 기기 간 저장 안 함 */
const pageHash = () => { let h = 5381; for(const ch of document.title) h = (h*33 ^ ch.codePointAt(0))>>>0; return h.toString(36); };
const cloudUrl = r => `${CLOUD_DB}/ink/${pageHash()}/${r}.json`;
const syncKey = r => STORE + "|cloud:" + r;
let cloudRoom = "", cloudSig = "", cloudBusy = false, cloudWarned = false;
function cloudFail(){ if(!cloudWarned){ cloudWarned = true; toast("필기를 인터넷에 저장하지 못했어요. 이 기기에는 저장돼 있어요."); } }
function replaceInk(rec){
  BLANKS.slice().forEach(b=>{ if(!(rec.blanks||[]).some(x=>x.id===b.id)) removeBlank(b.id); });
  Object.keys(INK).forEach(k=>{ INK[k] = []; });
  applyInkRecord(rec);
}
async function cloudJoin(){
  const r = room; if(!CLOUD_DB || !r) return;
  cloudRoom = "";
  let rec = null, last = null;
  try{ const res = await fetch(cloudUrl(r), {cache:"no-store"}); if(!res.ok) throw 0; rec = await res.json(); }catch(e){ cloudFail(); return; }
  while(!inkLoaded) await new Promise(ok=>setTimeout(ok, 100));
  try{ last = await idbGet(syncKey(r)); }catch(e){}
  if(room!==r || !active) return;
  if(rec && rec.ink){
    if(last!=null && last===storeSig()) replaceInk(rec); else applyInkRecord(rec);
    doneSig = ""; drawInk(); toast("인터넷에 저장된 필기를 불러왔어요.");
  }
  cloudRoom = r; cloudSig = ""; cloudPush();
}
async function cloudPush(){
  const r = cloudRoom; if(!r || r!==room || cloudBusy) return;
  const sig = storeSig(); if(sig===cloudSig) return;
  cloudBusy = true;
  try{
    const rec = inkRecord();
    const res = await fetch(cloudUrl(r), rec ? {method:"PUT", body:JSON.stringify(rec)} : {method:"DELETE"});
    if(!res.ok) throw 0;
    cloudSig = sig; idbPut(syncKey(r), sig).catch(()=>{});
  }catch(e){ cloudFail(); }
  cloudBusy = false;
}
setInterval(cloudPush, 3000);
addEventListener("pagehide", ()=>{                 /* 닫을 때 못 올린 것이 있으면 마지막으로 한 번 */
  if(!cloudRoom || cloudRoom!==room || storeSig()===cloudSig) return;
  const rec = inkRecord();
  /* sendBeacon은 늘 POST로 나가서 덮어쓰기(PUT)·지우기(DELETE)를 주소 뒤 꼬리표로 알려야 했음 → 평소 저장(cloudPush)과 똑같이 PUT·DELETE로 보냄.
     keepalive: 창이 닫혀도 끝까지 보냄(보낼 수 있는 크기는 sendBeacon과 같은 64KB까지) */
  try{ fetch(cloudUrl(cloudRoom), rec ? {method:"PUT", body:JSON.stringify(rec), keepalive:true} : {method:"DELETE", keepalive:true}).catch(()=>{}); }catch(e){}
});
addEventListener("pagehide", ()=>storeInk(true));
document.addEventListener("visibilitychange", ()=>{ if(document.hidden) storeInk(true); });

/* ---------- 버튼·단축키 ---------- */
$("prevBtn").onclick = ()=>window.go(cur-1);
$("nextBtn").onclick = ()=>window.go(cur+1);
$("prevBtn2").onclick = ()=>$("prevBtn").click(); $("nextBtn2").onclick = ()=>$("nextBtn").click();   /* 오른쪽 아래의 이전·다음: 왼쪽 것을 누른 것과 똑같이(페이지가 왼쪽 버튼에 걸어 둔 동작도 그대로) */
$("penBtn").onclick = ()=>togglePen();
$("coBtn").onclick = ()=>coPanel();
$("koBtn").onclick = ()=>window.tg("hideKo");
$("ntBtn").onclick = ()=>window.tg("hideNt");
$("fsBtn").onclick = ()=>window.fs();
const helpOpen = (on = !$("help").classList.contains("open")) => $("help").classList.toggle("open", on);
$("helpBtn").onclick = ()=>helpOpen();
$("helpX").onclick = ()=>helpOpen(false);
$("help").addEventListener("click", e=>{ if(e.target.id==="help") helpOpen(false); });
addEventListener("keydown", e=>{
  const k = e.key;
  if(e.target.matches && e.target.matches("input, textarea")) return;
  if((e.ctrlKey||e.metaKey) && (k==="z"||k==="Z")){ e.preventDefault(); e.shiftKey ? redoInk() : undoInk(); return; }
  if((e.ctrlKey||e.metaKey) && (k==="y"||k==="Y")){ e.preventDefault(); redoInk(); return; }
  if($("help").classList.contains("open") && k==="Escape"){ helpOpen(false); return; }
  if($("saveAsk").classList.contains("open") && k==="Escape"){ saveAsk(false); return; }
  if(k==="?"){ helpOpen(); return; }
  if(k==="+" || k==="=" || k==="-" || k==="_" || (k==="0" && (ZM.s!==1 || e.ctrlKey || e.metaKey))){   /* 확대 (Ctrl과 같이 눌러도 브라우저 대신 슬라이드를) */
    e.preventDefault(); zoomSmooth(k==="0" ? 1 : (zT ? zT.s : ZM.s)*(k==="-" || k==="_" ? 1/1.25 : 1.25)); return;
  }
  if(k==="p"||k==="P"){ togglePen(); return; }
  if(k==="t"||k==="T"){ tmPanel(); return; }
  if((k==="r"||k==="R") && !e.ctrlKey && !e.metaKey){ recPanel(); return; }
  if(k==="Escape" && $("recBox").classList.contains("open")){ recPanel(false); return; }
  if(k==="h"||k==="H"){ inkOff(!INKOFF); return; }
  if(k==="c"||k==="C"){ coverSet(!COVER.on); return; }
  if(k==="Escape" && $("tmr").classList.contains("open")){ tmPanel(false); return; }
  if(document.body.classList.contains("drawing")){
    if(k==="e"||k==="E"){ setTool(tool==="er" || tool==="se" ? drawBase : eraseMode); return; }
    if(k==="l"||k==="L"){ setTool(tool==="laser" ? drawBase : "laser"); return; }
    if(k==="s"||k==="S"){ setTool(tool==="se" ? drawBase : "se"); return; }
    if(k==="m"||k==="M"){ setTool(tool==="mm" ? drawBase : "mm"); return; }
    if((k==="Delete" || k==="Backspace") && SEL){ lsDelete(); return; }
    if(k==="Delete"){ clearInk(); return; }
    if(k==="x"||k==="X"){ setTool(tool==="tx" ? drawBase : "tx"); return; }
    if(k==="b"||k==="B"){ setTool(tool==="nt" ? drawBase : "nt"); return; }
    if(k==="o"||k==="O"){ setTool(tool==="ls" ? drawBase : "ls"); return; }
    if(k==="Escape"){ togglePen(false); return; }
  }
});

buildBar(); drawInk();
const roomQ = new URLSearchParams(location.search).get("room");
if(roomQ){ autoOpen = true; coPanel(true); coStart(roomQ); }
window.Board = {appSend: d=>send({type:"app", data:d}), get connected(){ return connected(); }, VERSION, INK, REDO, UNDO, QUIZ, BLANKS, setTool, togglePen, skey, recognize, rdp, get state(){ return {tool, LOCK, CID, isHost, conns:conns.length, cur}; }, sel, insertBlank};
})();
