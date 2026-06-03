"use strict";

const assets = (name) => `./public/assets/${name}`;

const navItems = [
  ["home", "首页"],
  ["analysis", "AI分析"],
  ["demand", "需求发布"],
  ["stores", "门店预约"],
  ["merchant", "商家中心"],
  ["mine", "我的"],
];

const steps = ["上传手图", "Nail BTI 分析", "AI试戴"];

const nailStyles = [
  {
    id: "ice",
    name: "冰透猫眼轻法式",
    img: "style-ice-cat.jpg",
    reason: "显白、不挑手、适合短甲和通勤场景。",
    tags: ["冰透", "猫眼", "轻法式", "显白"],
  },
  {
    id: "milktea",
    name: "奶茶裸粉",
    img: "style-milktea.jpg",
    reason: "低饱和、耐看，适合日常约会和办公室。",
    tags: ["奶茶", "裸粉", "低饱和"],
  },
  {
    id: "glitter",
    name: "细闪渐变",
    img: "style-glitter.jpg",
    reason: "轻微提亮甲面，细节感强但不厚重。",
    tags: ["细闪", "渐变", "清透"],
  },
  {
    id: "pearl",
    name: "轻法式珍珠",
    img: "style-pearl.jpg",
    reason: "线条柔和，保留精致感，短甲也能驾驭。",
    tags: ["轻法式", "珍珠", "精致"],
  },
  {
    id: "lowcat",
    name: "低饱和猫眼",
    img: "style-lowcat.jpg",
    reason: "猫眼质感克制，显白且更适合通勤。",
    tags: ["低饱和", "猫眼", "日常"],
  },
];

const stores = [
  {
    id: "a",
    name: "Nail Studio A",
    distance: "1.2km",
    price: "168-228 元",
    score: "4.8",
    slots: ["今天 16:00", "今天 18:30", "明天 14:00"],
    img: "store-a.jpg",
    badge: "优选",
  },
  {
    id: "b",
    name: "Nail Studio B",
    distance: "1.8km",
    price: "188-258 元",
    score: "4.7",
    slots: ["今天 18:30", "明天 16:00"],
    img: "store-b.jpg",
    badge: "可约",
  },
  {
    id: "c",
    name: "Nail Studio C",
    distance: "2.1km",
    price: "198-268 元",
    score: "4.6",
    slots: ["明天 14:00", "周五 11:30"],
    img: "store-c.jpg",
    badge: "新客礼",
  },
];

const state = {
  view: "home",
  aiStep: 0,
  selectedStyle: "ice",
  demandTab: "new",
  demandSource: "upload",
  storeFilter: "distance",
  selectedStore: "a",
  selectedSlot: "今天 16:00",
  modal: null,
  toast: "",
};

let analysisTimer = null;
let toastTimer = null;

const app = document.querySelector("#app");
const modalRoot = document.querySelector("#modal-root");

if (!app || !modalRoot) {
  throw new Error("Nail Alpha app roots are missing.");
}

function icon(name) {
  return `<i data-lucide="${name}" aria-hidden="true"></i>`;
}

function activeStyle() {
  return nailStyles.find((item) => item.id === state.selectedStyle) || nailStyles[0];
}

function activeStore() {
  return stores.find((item) => item.id === state.selectedStore) || stores[0];
}

function shell(content) {
  return `
    <header class="topbar">
      <div class="topbar-inner">
        <button class="brand" type="button" data-nav="home" aria-label="回到首页">
          <span class="brand-mark">${icon("gem")}</span>
          <span class="brand-copy">
            <span class="brand-cn">甲市雷达 Nail Alpha</span>
            <span class="brand-en">AI NAIL RADAR</span>
          </span>
        </button>
        <nav class="nav" aria-label="主导航">
          ${navItems
            .map(
              ([id, label]) => `
                <button class="nav-item ${state.view === id ? "active" : ""}" type="button" data-nav="${id}">
                  ${label}
                </button>
              `,
            )
            .join("")}
        </nav>
        <div class="account">
          <button class="icon-button" type="button" aria-label="通知">${icon("bell")}</button>
          <img class="avatar" src="${assets("user-avatar.jpg")}" alt="用户头像" />
        </div>
      </div>
    </header>
    ${content}
  `;
}

function renderHome() {
  return `
    <main class="hero">
      <div class="hero-media" aria-hidden="true">
        <img src="${assets("hero-hand.jpg")}" alt="" />
      </div>
      <div class="hero-inner">
        <section class="hero-copy">
          <h1>找到最适合你的美甲</h1>
          <p>先分析你的手型与气质，再用 AI 试戴适合你的款式。</p>
          <button class="btn primary large" type="button" data-action="start-ai">
            ${icon("sparkles")}<span>开始分析美甲</span>
          </button>
          <div class="hero-note">AI 识别手部特征 <span>·</span> 推荐适合风格 <span>·</span> 试戴上手效果</div>
        </section>
      </div>
    </main>
  `;
}

function pageHead(title, subtitle = "") {
  return `
    <div class="page-head">
      <div>
        <h1 class="page-title">${title}</h1>
        ${subtitle ? `<p class="page-subtitle">${subtitle}</p>` : ""}
      </div>
    </div>
  `;
}

function stepper() {
  return `
    <div class="stepper" aria-label="AI分析步骤">
      ${steps
        .map((label, index) => {
          const status = index === state.aiStep ? "active" : index < state.aiStep ? "done" : "";
          const sep = index < steps.length - 1 ? `<span class="step-sep">${icon("arrow-right")}</span>` : "";
          return `
            <button class="step ${status}" type="button" data-ai-step="${index}">
              <span class="step-number">${index + 1}</span>
              <span>${label}</span>
            </button>
            ${sep}
          `;
        })
        .join("")}
    </div>
  `;
}

function renderAnalysis() {
  const screens = [renderUploadState, renderBtiState, renderTryonState];
  return `
    <main class="page">
      ${pageHead("AI分析")}
      ${stepper()}
      ${screens[state.aiStep]()}
    </main>
  `;
}

function renderUploadState() {
  return `
    <section class="layout-two">
      <div class="tool-panel">
        <h2 class="panel-title">${icon("upload-cloud")}上传手部照片</h2>
        <button class="dropzone" type="button" data-action="open-modal" data-modal="crop">
          ${icon("upload-cloud")}
          <p class="dropzone-title">选择照片 / 拖拽上传</p>
          <small>支持 JPG、PNG，建议手掌自然平放，指甲完整露出</small>
        </button>
        <hr class="divider" />
        <button class="btn primary full" type="button" data-action="open-modal" data-modal="crop">
          ${icon("scan-line")}<span>开始分析</span>
        </button>
      </div>
      <aside class="panel">
        <h2 class="panel-title">${icon("sparkles")}你将获得</h2>
        <div class="benefit-list">
          ${[
            ["bar-chart-3", "Nail BTI 分析结果"],
            ["gauge", "四个核心指数"],
            ["compass", "适合风格与避雷风格"],
            ["wand-sparkles", "AI 推荐试戴款式"],
          ]
            .map(([name, text]) => `<div class="benefit-item">${icon(name)}<span>${text}</span></div>`)
            .join("")}
        </div>
        <hr class="divider" />
        <h3>拍照建议</h3>
        <div class="advice-grid">
          ${[
            ["hand", "手掌自然平放"],
            ["fingerprint", "指甲尽量露出"],
            ["sun", "光线充足"],
            ["ban", "不要遮挡手指"],
          ]
            .map(([name, text]) => `<div class="advice-item">${icon(name)}<span>${text}</span></div>`)
            .join("")}
        </div>
      </aside>
    </section>
  `;
}

function renderBtiState() {
  return `
    <section class="layout-two">
      <div class="tool-panel">
        <div class="bti-card">
          <div>
            <h2 class="panel-title">${icon("sparkle")}你的 Nail BTI</h2>
            <span class="muted">人格</span>
            <h3 class="bti-name">奶茶通勤系</h3>
            <span class="pill">温柔知性 · 耐看百搭 · 轻松驾驭</span>
            <p class="page-subtitle">你的气质温柔干净，甲面条件适合低饱和与自然感，适合日常通勤与多场合切换的精致美甲风格。</p>
          </div>
          <div class="persona-img">
            <img src="${assets("persona.jpg")}" alt="奶茶通勤系专属形象" />
          </div>
        </div>
        <div class="metric-grid">
          ${[
            ["显白指数", 92],
            ["修手指数", 87],
            ["甲面承载指数", 84],
            ["线条气质指数", 90],
          ]
            .map(
              ([label, value]) => `
                <div class="score-card">
                  <b>${label}</b>
                  <div class="score">${value}<small>/100</small></div>
                  <div class="meter"><span style="width:${value}%"></span></div>
                </div>
              `,
            )
            .join("")}
        </div>
        <div class="summary-box">
          ${icon("gem")}
          <div>
            <strong>风格总结</strong>
            <p class="muted">你适合低饱和、显白、耐看的美甲风格。</p>
          </div>
        </div>
        <div class="btn-row">
          <button class="btn secondary" type="button" data-action="open-modal" data-modal="shareBti">${icon("download")}保存卡片</button>
          <button class="btn secondary" type="button" data-action="open-modal" data-modal="shareBti">${icon("share-2")}分享卡片</button>
        </div>
      </div>
      <aside class="panel">
        <h2 class="panel-title">${icon("sparkles")}适合风格结果</h2>
        <p class="muted"><strong>最推荐主风格</strong></p>
        <div class="style-hero">
          <img src="${assets("style-ice-cat.jpg")}" alt="冰透猫眼轻法式" />
          <div>
            <h3>冰透猫眼轻法式</h3>
            <div class="tag-row">
              <span class="tag">显白</span>
              <span class="tag sage">灵动</span>
              <span class="tag gold">通勤百搭</span>
            </div>
            <p class="muted">冰透底色搭配猫眼光泽与轻法式边缘，干净显白，质感灵动，适合日常通勤与多场合。</p>
          </div>
        </div>
        <hr class="divider" />
        <p><strong>可考虑风格</strong></p>
        <div class="style-grid">
          ${nailStyles
            .slice(1)
            .map((item) => `<button class="style-tile" type="button" data-style="${item.id}"><img src="${assets(item.img)}" alt="${item.name}" /><span>${item.name}</span></button>`)
            .join("")}
        </div>
        <hr class="divider" />
        <p><strong>避雷风格</strong></p>
        <div class="avoid-list">
          <span class="chip">${icon("x")}大面积荧光色</span>
          <span class="chip">${icon("x")}厚重雕花</span>
          <span class="chip">${icon("x")}高饱和撞色</span>
        </div>
        <hr class="divider" />
        <button class="btn primary full" type="button" data-action="enter-tryon">${icon("wand-sparkles")}进入 AI试戴</button>
      </aside>
    </section>
  `;
}

function renderTryonState() {
  const picked = activeStyle();
  return `
    <section class="tryon-layout">
      <div class="tool-panel">
        <h2 class="panel-title">${icon("palette")}推荐款式</h2>
        <div class="style-hero">
          <img src="${assets(picked.img)}" alt="${picked.name}" />
          <div>
            <span class="pill">主推款</span>
            <h3>${picked.name}</h3>
            <p class="muted"><strong>推荐理由：</strong>${picked.reason}</p>
          </div>
        </div>
        <hr class="divider" />
        <p><strong>4 个可尝试款</strong></p>
        <div class="style-grid">
          ${nailStyles
            .slice(1)
            .map(
              (item) => `
                <button class="style-tile ${item.id === picked.id ? "active" : ""}" type="button" data-style="${item.id}">
                  <img src="${assets(item.img)}" alt="${item.name}" />
                  <span>${item.name}</span>
                </button>
              `,
            )
            .join("")}
        </div>
        <hr class="divider" />
        <button class="btn soft full" type="button" data-action="cycle-style">${icon("refresh-cw")}试戴其他推荐款</button>
      </div>
      <div class="panel compare-card">
        <div class="compare-head">
          <div><strong>当前选择：</strong>${picked.name}</div>
          <div class="muted"><strong>推荐说明：</strong>${picked.reason}</div>
        </div>
        <div class="compare-grid">
          <figure class="compare-frame">
            <span class="label">原始手图</span>
            <img src="${assets("hand-before.jpg")}" alt="原始手图" />
          </figure>
          <figure class="compare-frame">
            <span class="label">试戴效果</span>
            <img src="${assets("hand-after.jpg")}" alt="AI 试戴效果" />
          </figure>
        </div>
        <hr class="divider" />
        <div class="btn-row">
          <button class="btn primary" type="button" data-nav="stores">${icon("map-pin")}找门店做这款</button>
          <button class="btn secondary" type="button" data-action="open-modal" data-modal="importTryon">${icon("send")}发布定制需求</button>
        </div>
      </div>
    </section>
  `;
}

function renderDemand() {
  return `
    <main class="page">
      ${pageHead("需求发布", "上传参考图、粘贴链接，或导入 AI 试戴结果，让商家为你接单。")}
      <div class="tabbar" role="tablist" aria-label="需求页签">
        <button class="${state.demandTab === "new" ? "active" : ""}" type="button" data-demand-tab="new">新建需求</button>
        <button class="${state.demandTab === "mine" ? "active" : ""}" type="button" data-demand-tab="mine">我的需求</button>
      </div>
      <div style="height:20px"></div>
      ${state.demandTab === "new" ? renderDemandNew() : renderDemandMine()}
    </main>
  `;
}

function renderDemandNew() {
  return `
    <section class="layout-two wide-right">
      <div class="tool-panel">
        <h2 class="panel-title">${icon("file-plus-2")}输入来源</h2>
        <p><strong>选择输入方式</strong></p>
        <div class="source-grid">
          ${[
            ["upload", "upload-cloud", "上传参考图"],
            ["link", "link", "粘贴小红书链接"],
            ["import", "wand-sparkles", "导入 AI试戴结果"],
          ]
            .map(
              ([id, iconName, label]) => `
                <button class="source-option ${state.demandSource === id ? "active" : ""}" type="button" data-demand-source="${id}">
                  ${icon(iconName)}<span>${label}</span>
                </button>
              `,
            )
            .join("")}
        </div>
        ${renderDemandSourceInput()}
        <div class="form-grid">
          <div class="form-row">
            <label>预算区间</label>
            <div class="budget-grid">
              <input class="input" value="168" aria-label="最低预算" />
              <span class="muted">-</span>
              <input class="input" value="228" aria-label="最高预算" />
              <span class="muted">元</span>
            </div>
          </div>
          <div class="form-row">
            <label>补充描述</label>
            <textarea class="textarea">希望显白、日常、不厚重。</textarea>
          </div>
        </div>
        <hr class="divider" />
        <button class="btn primary full" type="button" data-action="generate-demand">${icon("sparkles")}生成需求单</button>
      </div>
      <aside class="panel preview-box">
        <h2 class="panel-title">${icon("clipboard-list")}需求单预览</h2>
        <h3 class="preview-title">想做一款冰透猫眼轻法式</h3>
        <p><strong>参考图</strong></p>
        <div class="image-strip">
          ${[1, 2, 3, 4].map((n) => `<img src="${assets(`demand-ref-${n}.jpg`)}" alt="参考图 ${n}" />`).join("")}
        </div>
        <hr class="divider" />
        <p><strong>款式标签</strong></p>
        <div class="tag-row">
          ${["冰透", "猫眼", "轻法式", "显白"].map((tag) => `<span class="tag">${tag}</span>`).join("")}
        </div>
        <hr class="divider" />
        <p><strong>Nail BTI 适配</strong></p>
        <p class="muted">奶茶通勤系，适合轻量显白款</p>
        <p><strong>自动生成文案</strong></p>
        <p class="preview-text">想做一款冰透猫眼轻法式，适合短甲，希望显白、日常、不厚重。附近能做类似效果的商家可以接单。</p>
        <button class="btn primary full" type="button" data-action="open-modal" data-modal="publishSuccess">${icon("send")}发布到需求榜</button>
      </aside>
    </section>
  `;
}

function renderDemandSourceInput() {
  if (state.demandSource === "link") {
    return `
      <div class="form-row">
        <label>链接</label>
        <div class="btn-row" style="flex-wrap:nowrap">
          <input class="input" value="https://www.xiaohongshu.com/explore/nail-alpha" aria-label="小红书链接" />
          <button class="btn secondary" type="button" data-action="open-modal" data-modal="parseLink">${icon("search")}解析</button>
        </div>
      </div>
      <hr class="divider" />
    `;
  }
  if (state.demandSource === "import") {
    return `
      <div class="summary-box">
        ${icon("wand-sparkles")}
        <div>
          <strong>已选择 AI 试戴结果</strong>
          <p class="muted">当前试戴款：冰透猫眼轻法式。确认后会自动带入图片和推荐说明。</p>
        </div>
      </div>
      <button class="btn secondary full" type="button" data-action="open-modal" data-modal="importTryon">${icon("download")}确认导入</button>
      <hr class="divider" />
    `;
  }
  return `
    <button class="mini-upload" type="button" data-action="toast" data-toast="参考图已加入需求预览">
      ${icon("upload-cloud")}<span>点击或拖拽图片到此处上传</span>
      <small>支持 JPG / PNG / WEBP，最多 9 张</small>
    </button>
    <hr class="divider" />
  `;
}

function renderDemandMine() {
  const rows = [
    ["婚礼晚宴美甲设计", "已收到 5 家报价", "报价中"],
    ["日常通勤简约美甲", "已选定商家", "进行中"],
    ["夏日度假风美甲", "服务已完成", "已完成"],
  ];
  return `
    <section class="panel">
      <h2 class="panel-title">${icon("list-checks")}我的需求</h2>
      <div class="history-list">
        ${rows
          .map(
            ([title, desc, status], index) => `
              <div class="quote-card">
                <img src="${assets(`demand-ref-${Math.min(index + 1, 4)}.jpg`)}" alt="${title}" />
                <div>
                  <h3>${title}</h3>
                  <p class="muted">${desc}</p>
                  <span class="tag ${status === "已完成" ? "sage" : ""}">${status}</span>
                </div>
                <div class="quote-actions">
                  <button class="btn secondary" type="button" data-action="open-modal" data-modal="quoteDetail">${icon("receipt")}查看报价</button>
                  <button class="btn soft" type="button" data-nav="stores">${icon("map-pin")}去预约</button>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderStores() {
  const store = activeStore();
  return `
    <main class="page">
      ${pageHead("门店预约")}
      <section class="store-context">
        <img src="${assets("style-ice-cat.jpg")}" alt="当前款式：冰透猫眼轻法式" />
        <div>
          <h2 class="panel-title" style="margin-bottom:12px">${icon("gem")}当前款式：冰透猫眼轻法式</h2>
          <div class="tag-row">${["冰透", "猫眼", "轻法式", "显白"].map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>
        </div>
      </section>
      <div class="filter-row" style="margin-bottom:20px">
        ${[
          ["distance", "map-pin", "距离最近"],
          ["price", "circle-dollar-sign", "价格优先"],
          ["score", "star", "评分最高"],
          ["friend", "users", "支持好友同行"],
        ]
          .map(
            ([id, iconName, label]) => `
              <button class="chip ${state.storeFilter === id ? "active" : ""}" type="button" data-filter="${id}">
                ${icon(iconName)}${label}
              </button>
            `,
          )
          .join("")}
      </div>
      <section class="layout-two">
        <div class="store-list">
          ${stores
            .map(
              (item) => `
                <article class="store-card ${item.id === state.selectedStore ? "active" : ""}">
                  <img src="${assets(item.img)}" alt="${item.name}" />
                  <div>
                    <h3>${item.name} <span class="tag">${item.badge}</span></h3>
                    <div class="store-meta">
                      <span>${icon("map-pin")}${item.distance}</span>
                      <span>${icon("circle-dollar-sign")}${item.price}</span>
                      <span>${icon("clock")}可约：${item.slots.slice(0, 2).join(" / ")}</span>
                    </div>
                  </div>
                  <button class="btn secondary" type="button" data-store="${item.id}">${icon("search")}查看详情</button>
                </article>
              `,
            )
            .join("")}
        </div>
        <aside class="panel store-detail">
          <div class="store-detail-head">
            <img src="${assets(store.img)}" alt="${store.name}" />
            <div>
              <h3>${store.name}</h3>
              <p class="store-meta">
                <span>${icon("map-pin")}距离 ${store.distance}</span>
                <span>${icon("star")}评分 ${store.score}</span>
              </p>
              <p><strong>当前可做款式：</strong><span class="tag">冰透猫眼轻法式</span></p>
            </div>
          </div>
          <div>
            <p><strong>同款 / 相似案例</strong></p>
            <div class="case-strip">
              ${[1, 2, 3].map((n) => `<img src="${assets(`case-${n}.jpg`)}" alt="门店案例 ${n}" />`).join("")}
            </div>
          </div>
          <div>
            <p><strong>可预约时间</strong></p>
            <div class="slot-row">
              ${store.slots
                .map((slot) => `<button class="chip ${state.selectedSlot === slot ? "active" : ""}" type="button" data-slot="${slot}">${slot}</button>`)
                .join("")}
            </div>
          </div>
          <div class="summary-box">
            ${icon("users")}
            <div><strong>优惠说明</strong><p class="muted">支持好友同行，各享 9 折</p></div>
          </div>
          <div class="btn-row">
            <button class="btn primary" type="button" data-action="open-modal" data-modal="bookingTime">${icon("calendar-check")}预约到店</button>
            <button class="btn secondary" type="button" data-action="open-modal" data-modal="friendInvite">${icon("users")}邀请好友同行</button>
          </div>
        </aside>
      </section>
    </main>
  `;
}

function renderMerchant() {
  return `
    <main class="page">
      ${pageHead("商家中心", "看趋势、接需求、让 AI 生成每日运营建议。")}
      <section class="overview">
        ${[
          ["clipboard-plus", "新增需求", "18"],
          ["tag", "待报价", "7"],
          ["calendar-check", "今日预约", "12"],
          ["shopping-bag", "建议上新", "3"],
          ["flame", "本周热度最高", "冰透猫眼"],
        ]
          .map(([iconName, label, value]) => `<div class="metric">${icon(iconName)}<div><span>${label}</span><b>${value}</b></div></div>`)
          .join("")}
      </section>
      <section class="layout-merchant">
        <aside class="panel">
          <h2 class="panel-title">${icon("bar-chart-3")}趋势分析</h2>
          <p><strong>站内趋势</strong></p>
          <div class="trend-list">
            ${[
              ["style-ice-cat.jpg", "今日上涨款：冰透猫眼", "+38%"],
              ["style-milktea.jpg", "稳定高转化：奶茶裸粉", "稳"],
              ["style-glitter.jpg", "高试戴低预约：多巴胺渐变", "需优化"],
              ["style-pearl.jpg", "本地供给缺口：轻法式", "机会"],
            ]
              .map(
                ([img, title, value]) => `
                  <button class="trend-item" type="button" data-action="open-modal" data-modal="trendDetail">
                    <img src="${assets(img)}" alt="${title}" />
                    <span><strong>${title}</strong><small class="muted">站内行为已验证</small></span>
                    <span class="trend-up">${value}</span>
                  </button>
                `,
              )
              .join("")}
          </div>
          <hr class="divider" />
          <p><strong>站外趋势</strong></p>
          <div class="benefit-list">
            <div class="benefit-item">${icon("book-open")}小红书高热：冰透猫眼 + 轻法式</div>
            <div class="benefit-item">${icon("sparkles")}上升元素：猫眼 / 蝴蝶结 / 珍珠</div>
            <div class="benefit-item">${icon("shield-check")}双重验证：冰透猫眼已被站内试戴验证</div>
          </div>
        </aside>
        <section class="panel">
          <h2 class="panel-title">${icon("inbox")}需求接单池</h2>
          <div class="history-list">
            ${[
              ["merchant-demand.jpg", "冰透猫眼轻法式", "奶茶通勤系", "热度 87", true],
              ["merchant-demand-2.jpg", "多巴胺渐变", "个性潮流系", "热度 62", false],
            ]
              .map(
                ([img, title, bti, heat, primary]) => `
                  <article class="quote-card">
                    <img src="${assets(img)}" alt="${title}" />
                    <div>
                      <h3>${title}</h3>
                      <div class="tag-row">
                        <span class="tag">冰透</span><span class="tag">猫眼</span><span class="tag">轻法式</span>
                      </div>
                      <p class="muted">Nail BTI：${bti} · ${heat}</p>
                    </div>
                    <div class="quote-actions">
                      <button class="btn ${primary ? "primary" : "secondary"}" type="button" data-action="open-modal" data-modal="quoteOrder">${icon("receipt")}报价接单</button>
                      <button class="btn secondary" type="button" data-action="open-modal" data-modal="uploadCase">${icon("image-plus")}上传案例</button>
                      <button class="btn soft" type="button" data-action="open-modal" data-modal="recommendChange">${icon("lightbulb")}推荐改款</button>
                    </div>
                  </article>
                `,
              )
              .join("")}
          </div>
        </section>
        <aside class="panel">
          <h2 class="panel-title">${icon("bot")}智能运营 Agent</h2>
          <div class="agent-list">
            ${[
              ["gift", "今天上什么：冰透猫眼轻法式"],
              ["file-text", "今天接什么：5 个冰透猫眼相关需求"],
              ["user-round-check", "今天推给谁：25-35 岁通勤用户"],
              ["calendar-plus", "今天怎么准备：周末增加预约位"],
            ]
              .map(([iconName, text]) => `<div class="agent-row">${icon(iconName)}<strong>${text}</strong><button class="btn icon-only" type="button" data-action="toast" data-toast="已复制建议">${icon("copy")}</button></div>`)
              .join("")}
          </div>
          <hr class="divider" />
          <div class="btn-row">
            <button class="btn primary" type="button" data-action="open-modal" data-modal="trendDetail">${icon("sparkles")}生成运营方案</button>
            <button class="btn secondary" type="button" data-action="open-modal" data-modal="launchStyle">${icon("upload")}一键上架</button>
            <button class="btn soft" type="button" data-action="open-modal" data-modal="pushConfirm">${icon("send")}推送目标用户</button>
          </div>
        </aside>
      </section>
    </main>
  `;
}

function renderMine() {
  return `
    <main class="page">
      ${pageHead("我的", "记录你的美甲分析、试戴、需求和预约历史。")}
      <section class="panel profile-card">
        <div class="profile-avatar"><img src="${assets("user-avatar.jpg")}" alt="用户头像" /></div>
        <div>
          <h2 class="panel-title" style="margin-bottom:10px">小美爱美甲 <span class="tag gold">Lv.3</span></h2>
          <p class="muted">最近一次 Nail BTI</p>
          <span class="pill">奶茶通勤系</span>
        </div>
        <button class="btn secondary" type="button" data-nav="analysis">${icon("arrow-right")}查看分析</button>
      </section>
      <div style="height:26px"></div>
      <section>
        <h2 class="panel-title">${icon("history")}历史记录区</h2>
        <div class="history-list">
          ${[
            ["radar", "我的 Nail BTI", "查看历史 BTI 结果", "analysis"],
            ["hand", "我的试戴记录", "查看历史试戴款式", "analysis"],
            ["file-text", "我的需求发布", "查看已发布需求和商家报价", "demand"],
            ["calendar-check", "我的预约记录", "查看门店预约和核销信息", "stores"],
            ["share-2", "我的分享记录", "查看分享过的 BTI 卡片和试戴结果", "analysis"],
          ]
            .map(
              ([iconName, title, desc, nav]) => `
                <button class="history-row" type="button" data-nav="${nav}">
                  ${icon(iconName)}
                  <strong>${title}</strong>
                  <span class="muted">${desc}</span>
                  ${icon("chevron-right")}
                </button>
              `,
            )
            .join("")}
        </div>
      </section>
    </main>
  `;
}

function renderModal() {
  if (!state.modal) return "";
  const modal = {
    crop: modalCrop,
    analyzing: modalAnalyzing,
    shareBti: modalShareBti,
    importTryon: modalImportTryon,
    parseLink: modalParseLink,
    publishSuccess: modalPublishSuccess,
    quoteDetail: modalQuoteDetail,
    bookingTime: modalBookingTime,
    friendInvite: modalFriendInvite,
    appointmentSuccess: modalAppointmentSuccess,
    trendDetail: modalTrendDetail,
    quoteOrder: modalQuoteOrder,
    uploadCase: modalUploadCase,
    recommendChange: modalRecommendChange,
    launchStyle: modalLaunchStyle,
    pushConfirm: modalPushConfirm,
  }[state.modal];
  return modal ? `<div class="modal-backdrop" role="dialog" aria-modal="true">${modal()}</div>` : "";
}

function modalFrame(title, body, footer = "", wide = false) {
  return `
    <section class="modal-card ${wide ? "wide" : ""}">
      <button class="btn icon-only close-x" type="button" data-action="close-modal" aria-label="关闭">${icon("x")}</button>
      <h2 class="modal-title">${icon("sparkle")}${title}</h2>
      ${body}
      ${footer ? `<div class="modal-footer">${footer}</div>` : ""}
    </section>
  `;
}

function modalCrop() {
  return modalFrame(
    "上传手部照片",
    `
      <div class="crop-preview">
        <img src="${assets("hero-hand.jpg")}" alt="手部照片裁切预览" />
        <span class="crop-box" aria-hidden="true"></span>
      </div>
      <p class="muted" style="text-align:center">调整手部区域后继续分析</p>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">取消</button>
      <button class="btn primary" type="button" data-action="confirm-crop">${icon("scan-line")}确认并分析</button>
    `,
    true,
  );
}

function modalAnalyzing() {
  return modalFrame(
    "AI 正在分析中...",
    `
      <div class="scan-panel">
        ${["识别手部轮廓", "识别肤色冷暖", "识别甲床比例", "生成 Nail BTI"]
          .map((text) => `<div class="scan-line">${icon("check-circle")}${text}</div>`)
          .join("")}
        <div class="progress" aria-label="分析进度"><span></span></div>
      </div>
      <p class="muted" style="text-align:center">预计还需 8 秒</p>
    `,
  );
}

function modalShareBti() {
  return modalFrame(
    "分享你的 Nail BTI",
    `
      <div class="share-card">
        <div class="bti-card">
          <div>
            <span class="muted">你的 Nail BTI</span>
            <h3 class="bti-name">奶茶通勤系</h3>
            <p class="muted">适合低饱和、显白、耐看的美甲风格。</p>
          </div>
          <div class="persona-img"><img src="${assets("persona.jpg")}" alt="BTI 卡片预览" /></div>
        </div>
        <div class="share-scores">
          ${[
            ["显白指数", 92],
            ["修手指数", 87],
            ["甲面承载指数", 84],
            ["线条气质指数", 90],
          ]
            .map(([label, value]) => `<span>${label}<b>${value}</b></span>`)
            .join("")}
        </div>
      </div>
    `,
    `
      <button class="btn secondary" type="button" data-action="toast" data-toast="BTI 卡片已保存">${icon("download")}保存图片</button>
      <button class="btn secondary" type="button" data-action="toast" data-toast="分享链接已复制">${icon("copy")}复制链接</button>
      <button class="btn primary" type="button" data-action="toast" data-toast="已打开分享面板">${icon("share-2")}分享给好友</button>
    `,
    true,
  );
}

function modalImportTryon() {
  return modalFrame(
    "导入当前试戴结果",
    `
      <div class="summary-box">
        ${icon("wand-sparkles")}
        <div>
          <strong>当前试戴款：冰透猫眼轻法式</strong>
          <p class="muted">是否将该试戴图片和说明带入需求发布？</p>
        </div>
      </div>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">取消</button>
      <button class="btn primary" type="button" data-action="confirm-import">${icon("download")}确认导入</button>
    `,
  );
}

function modalParseLink() {
  return modalFrame(
    "粘贴小红书链接",
    `
      <div class="form-grid">
        <div class="form-row">
          <label>输入链接</label>
          <input class="input" value="https://www.xiaohongshu.com/explore/nail-alpha" />
        </div>
        <p class="muted">系统将自动识别图片、款式标签和参考描述。</p>
      </div>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">取消</button>
      <button class="btn primary" type="button" data-action="parse-link">${icon("search")}开始解析</button>
    `,
  );
}

function modalPublishSuccess() {
  return modalFrame(
    "发布成功",
    `<p class="preview-text">你的需求已进入需求榜，附近商家将陆续报价。</p>`,
    `
      <button class="btn secondary" type="button" data-action="view-my-demand">${icon("list-checks")}查看我的需求</button>
      <button class="btn primary" type="button" data-action="continue-demand">${icon("file-plus-2")}继续发布</button>
    `,
  );
}

function modalQuoteDetail() {
  return modalFrame(
    "商家报价详情",
    `
      <div class="quote-modal-head">
        <img src="${assets("store-a.jpg")}" alt="Nail Studio A" />
        <div>
          <h3>Nail Studio A <span class="tag">优质商家</span></h3>
          <p class="muted">报价：¥178 · 可预约时间：明天 10:00</p>
        </div>
      </div>
      <hr class="divider" />
      <p><strong>相似案例</strong></p>
      <div class="case-strip">
        <img src="${assets("case-1.jpg")}" alt="相似案例 1" />
        <img src="${assets("case-2.jpg")}" alt="相似案例 2" />
        <img src="${assets("case-3.jpg")}" alt="相似案例 3" />
      </div>
      <p class="preview-text"><strong>改款建议：</strong>减少亮片面积，更适合短甲。</p>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">关闭</button>
      <button class="btn primary" type="button" data-action="choose-quote-store">${icon("check")}选择这家</button>
    `,
    true,
  );
}

function modalBookingTime() {
  const store = activeStore();
  return modalFrame(
    "选择预约时间",
    `
      <div class="summary-box">${icon("store")}<div><strong>门店：${store.name}</strong><p class="muted">款式：冰透猫眼轻法式</p></div></div>
      <p><strong>可预约时间</strong></p>
      <div class="slot-row">
        ${["今天 16:00", "今天 18:30", "明天 14:00", "明天 16:00"]
          .map((slot) => `<button class="chip ${state.selectedSlot === slot ? "active" : ""}" type="button" data-slot="${slot}">${slot}</button>`)
          .join("")}
      </div>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">取消</button>
      <button class="btn primary" type="button" data-action="confirm-booking">${icon("calendar-check")}确认预约</button>
    `,
  );
}

function modalFriendInvite() {
  const store = activeStore();
  return modalFrame(
    "邀请好友同行",
    `
      <div class="summary-box">
        ${icon("users")}
        <div>
          <strong>你已选择：冰透猫眼轻法式</strong>
          <p class="muted">推荐门店：${store.name} · 时间：${state.selectedSlot}</p>
        </div>
      </div>
      <p class="preview-text"><strong>优惠规则：</strong>两人到店完成后各享 9 折</p>
    `,
    `
      <button class="btn secondary" type="button" data-action="toast" data-toast="邀请链接已复制">${icon("copy")}复制邀请链接</button>
      <button class="btn primary" type="button" data-action="toast" data-toast="双人预约已确认">${icon("users")}确认双人预约</button>
    `,
  );
}

function modalAppointmentSuccess() {
  const store = activeStore();
  return modalFrame(
    "预约成功",
    `
      <div class="summary-box">
        ${icon("badge-check")}
        <div>
          <strong>门店：${store.name}</strong>
          <p class="muted">时间：${state.selectedSlot} · 款式：冰透猫眼轻法式</p>
          <p><strong>核销码：N8A2K6</strong></p>
        </div>
      </div>
    `,
    `
      <button class="btn secondary" type="button" data-nav="mine">${icon("calendar-check")}查看我的预约</button>
      <button class="btn primary" type="button" data-action="open-modal" data-modal="friendInvite">${icon("users")}邀请好友同行</button>
    `,
  );
}

function modalTrendDetail() {
  return modalFrame(
    "趋势详情：冰透猫眼轻法式",
    `
      <div class="modal-stats">
        <div class="modal-stat"><span>热度涨幅</span><b>+38%</b></div>
        <div class="modal-stat"><span>收藏率</span><b>+24%</b></div>
        <div class="modal-stat"><span>预约转化</span><b>持续上升</b></div>
      </div>
      <hr class="divider" />
      <p class="preview-text"><strong>用户画像：</strong>20-29 岁短甲用户。<br /><strong>系统判断：</strong>站外热 + 站内热，建议重点跟进。</p>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">关闭</button>
      <button class="btn primary" type="button" data-action="toast" data-toast="运营方案已生成">${icon("sparkles")}生成运营方案</button>
    `,
  );
}

function modalQuoteOrder() {
  return modalFrame(
    "报价接单",
    `
      <div class="form-grid">
        <div class="form-row"><label>报价金额</label><input class="input" value="178" /></div>
        <div class="form-row"><label>可预约时间</label><input class="input" value="明天 10:00" /></div>
        <div class="form-row"><label>服务说明</label><textarea class="textarea">可做轻量版冰透猫眼轻法式，适合短甲。</textarea></div>
      </div>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">取消</button>
      <button class="btn primary" type="button" data-action="toast" data-toast="报价已发送">${icon("send")}发送报价</button>
    `,
  );
}

function modalUploadCase() {
  return modalFrame(
    "上传相似案例",
    `
      <button class="mini-upload" type="button" data-action="toast" data-toast="案例图片已上传">${icon("image-plus")}上传图片</button>
      <div style="height:14px"></div>
      <div class="form-row"><label>案例说明</label><textarea class="textarea">冰透猫眼轻法式，同款可做，短甲友好。</textarea></div>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">取消</button>
      <button class="btn primary" type="button" data-action="toast" data-toast="案例已上传">${icon("check")}确认上传</button>
    `,
  );
}

function modalRecommendChange() {
  return modalFrame(
    "推荐改款",
    `
      <p class="preview-text"><strong>原需求：</strong>冰透猫眼轻法式<br /><strong>改款建议：</strong>减少厚重装饰，改为轻法式版本，更适合短甲。</p>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">取消</button>
      <button class="btn primary" type="button" data-action="toast" data-toast="改款建议已发送">${icon("send")}发送建议</button>
    `,
  );
}

function modalLaunchStyle() {
  return modalFrame(
    "上架新款",
    `
      <div class="form-grid">
        <div class="form-row"><label>款式名称</label><input class="input" value="冰透猫眼轻法式" /></div>
        <div class="form-row"><label>价格区间</label><input class="input" value="168-228 元" /></div>
        <div class="form-row"><label>封面图</label><button class="mini-upload" type="button" data-action="toast" data-toast="已使用 AI 图作为封面">${icon("image")}上传 / 使用 AI 图</button></div>
        <div class="form-row"><label>服务说明</label><textarea class="textarea">显白、日常、适合短甲，建议预约 90 分钟。</textarea></div>
      </div>
    `,
    `
      <button class="btn secondary" type="button" data-action="toast" data-toast="草稿已保存">${icon("save")}保存草稿</button>
      <button class="btn primary" type="button" data-action="toast" data-toast="新款已发布上架">${icon("upload")}发布上架</button>
    `,
    true,
  );
}

function modalPushConfirm() {
  return modalFrame(
    "推送目标用户",
    `
      <div class="summary-box">
        ${icon("send")}
        <div>
          <strong>目标人群：25-35 岁通勤用户</strong>
          <p class="muted">推送内容：奶茶裸粉 / 冰透猫眼推荐</p>
        </div>
      </div>
      <p class="preview-text">确认向符合条件的用户发送推荐？</p>
    `,
    `
      <button class="btn secondary" type="button" data-action="close-modal">取消</button>
      <button class="btn primary" type="button" data-action="toast" data-toast="已确认推送">${icon("send")}确认推送</button>
    `,
  );
}

function render() {
  const views = {
    home: renderHome,
    analysis: renderAnalysis,
    demand: renderDemand,
    stores: renderStores,
    merchant: renderMerchant,
    mine: renderMine,
  };
  app.innerHTML = shell((views[state.view] || renderHome)());
  modalRoot.innerHTML = `${renderModal()}${state.toast ? `<div class="toast">${state.toast}</div>` : ""}`;
  if (window.lucide) {
    window.lucide.createIcons({
      attrs: {
        "stroke-width": 1.8,
      },
    });
  }
}

function setView(view) {
  state.view = view;
  state.modal = null;
  if (view === "analysis" && typeof state.aiStep !== "number") state.aiStep = 0;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message) {
  state.toast = message;
  render();
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    state.toast = "";
    render();
  }, 1800);
}

function startAnalysis() {
  state.modal = "analyzing";
  state.view = "analysis";
  state.aiStep = 0;
  render();
  window.clearTimeout(analysisTimer);
  analysisTimer = window.setTimeout(() => {
    state.modal = null;
    state.aiStep = 1;
    showToast("Nail BTI 分析已完成");
  }, 1600);
}

document.addEventListener("click", (event) => {
  const target = event.target.closest(
    "[data-nav],[data-action],[data-ai-step],[data-style],[data-demand-tab],[data-demand-source],[data-filter],[data-store],[data-slot]",
  );
  if (!target) return;

  const nav = target.dataset.nav;
  if (nav) {
    setView(nav);
    return;
  }

  if (target.dataset.aiStep !== undefined) {
    state.aiStep = Number(target.dataset.aiStep);
    state.view = "analysis";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  if (target.dataset.style) {
    state.selectedStyle = target.dataset.style;
    if (state.aiStep < 2) state.aiStep = 2;
    render();
    return;
  }

  if (target.dataset.demandTab) {
    state.demandTab = target.dataset.demandTab;
    render();
    return;
  }

  if (target.dataset.demandSource) {
    state.demandSource = target.dataset.demandSource;
    render();
    return;
  }

  if (target.dataset.filter) {
    state.storeFilter = target.dataset.filter;
    showToast(`已切换为${target.textContent.trim()}`);
    return;
  }

  if (target.dataset.store) {
    state.selectedStore = target.dataset.store;
    state.selectedSlot = activeStore().slots[0];
    render();
    return;
  }

  if (target.dataset.slot) {
    state.selectedSlot = target.dataset.slot;
    render();
    return;
  }

  const action = target.dataset.action;
  const modal = target.dataset.modal;

  switch (action) {
    case "start-ai":
      state.view = "analysis";
      state.aiStep = 0;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      break;
    case "open-modal":
      state.modal = modal;
      render();
      break;
    case "close-modal":
      state.modal = null;
      render();
      break;
    case "confirm-crop":
      startAnalysis();
      break;
    case "enter-tryon":
      state.aiStep = 2;
      state.selectedStyle = "ice";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      break;
    case "cycle-style": {
      const index = nailStyles.findIndex((item) => item.id === state.selectedStyle);
      const next = nailStyles[(index + 1) % nailStyles.length];
      state.selectedStyle = next.id;
      showToast(`已切换到：${next.name}`);
      break;
    }
    case "generate-demand":
      showToast("需求单已生成，可直接发布");
      break;
    case "confirm-import":
      state.view = "demand";
      state.demandTab = "new";
      state.demandSource = "import";
      state.modal = null;
      showToast("AI 试戴结果已导入需求单");
      break;
    case "parse-link":
      state.modal = null;
      showToast("链接解析完成，已生成款式标签");
      break;
    case "view-my-demand":
      state.modal = null;
      state.view = "demand";
      state.demandTab = "mine";
      render();
      break;
    case "continue-demand":
      state.modal = null;
      state.view = "demand";
      state.demandTab = "new";
      state.demandSource = "upload";
      render();
      break;
    case "choose-quote-store":
      state.modal = null;
      state.view = "stores";
      state.selectedStore = "a";
      render();
      break;
    case "confirm-booking":
      state.modal = "appointmentSuccess";
      render();
      break;
    case "toast":
      showToast(target.dataset.toast || "操作已完成");
      break;
    default:
      break;
  }
});

render();
