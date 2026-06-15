const demoPlayers = {
  M: [
    { _id: "m1", name: "Jannik Sinner", nationality: "意大利", currentRanking: 1, points: 10330, rankChange: 0, wins: 38, losses: 3, winRate: 93, age: 23, gender: "M", isChinese: false },
    { _id: "m2", name: "Carlos Alcaraz", nationality: "西班牙", currentRanking: 2, points: 8580, rankChange: 1, wins: 32, losses: 6, winRate: 84, age: 22, gender: "M", isChinese: false },
    { _id: "m3", name: "Novak Djokovic", nationality: "塞尔维亚", currentRanking: 3, points: 8360, rankChange: -1, wins: 24, losses: 7, winRate: 77, age: 38, gender: "M", isChinese: false },
    { _id: "m4", name: "Alexander Zverev", nationality: "德国", currentRanking: 4, points: 6885, rankChange: 0, wins: 30, losses: 10, winRate: 75, age: 28, gender: "M", isChinese: false },
    { _id: "m5", name: "Zhizhen Zhang", nationality: "中国", currentRanking: 42, points: 1120, rankChange: 3, wins: 18, losses: 14, winRate: 56, age: 29, gender: "M", isChinese: true }
  ],
  W: [
    { _id: "w1", name: "Aryna Sabalenka", nationality: "白俄罗斯", currentRanking: 1, points: 10683, rankChange: 0, wins: 36, losses: 6, winRate: 86, age: 28, gender: "W", isChinese: false },
    { _id: "w2", name: "Iga Swiatek", nationality: "波兰", currentRanking: 2, points: 8288, rankChange: 0, wins: 34, losses: 7, winRate: 83, age: 25, gender: "W", isChinese: false },
    { _id: "w3", name: "Coco Gauff", nationality: "美国", currentRanking: 3, points: 6988, rankChange: 1, wins: 31, losses: 8, winRate: 79, age: 22, gender: "W", isChinese: false },
    { _id: "w4", name: "Zheng Qinwen", nationality: "中国", currentRanking: 8, points: 4050, rankChange: 2, wins: 26, losses: 10, winRate: 72, age: 23, gender: "W", isChinese: true },
    { _id: "w5", name: "Xinyu Wang", nationality: "中国", currentRanking: 37, points: 1378, rankChange: -2, wins: 16, losses: 15, winRate: 52, age: 24, gender: "W", isChinese: true }
  ]
};

const demoRackets = [
  {
    _id: "r1",
    brand: "Wilson",
    seriesName: "Pro Staff 97",
    priceMin: 1799,
    priceMax: 2199,
    playStyle: "控制型",
    playerType: "进阶/专业",
    heat: 9856,
    versions: { 2024: { name: "Pro Staff 97 v14", year: 2024, image: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=900&q=80", models: [{ headSize: "97 sq.in", weight: "315g", balance: "31cm", stringPattern: "16x19", stiffness: "66 RA", gripSize: "2号柄" }], features: ["经典薄框手感", "适合精准进攻", "稳定控制"] } }
  },
  {
    _id: "r2",
    brand: "Babolat",
    seriesName: "Pure Aero",
    priceMin: 1699,
    priceMax: 2099,
    playStyle: "旋转型",
    playerType: "底线进攻",
    heat: 18652,
    versions: { 2024: { name: "Pure Aero 2024", year: 2024, image: "https://images.unsplash.com/photo-1530915365347-e35b749a0381?auto=format&fit=crop&w=900&q=80", models: [{ headSize: "100 sq.in", weight: "300g", balance: "32cm", stringPattern: "16x19", stiffness: "67 RA", gripSize: "2号柄" }], features: ["强上旋表现", "挥速轻快", "适合主动进攻"] } }
  },
  {
    _id: "r3",
    brand: "Head",
    seriesName: "Speed MP",
    priceMin: 1599,
    priceMax: 1999,
    playStyle: "全能型",
    playerType: "进阶",
    heat: 12890,
    versions: { 2024: { name: "Speed MP 2024", year: 2024, image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=900&q=80", models: [{ headSize: "100 sq.in", weight: "300g", balance: "32cm", stringPattern: "16x19", stiffness: "64 RA", gripSize: "2号柄" }], features: ["攻守均衡", "容错好", "适合多拍相持"] } }
  },
  {
    _id: "r4",
    brand: "Yonex",
    seriesName: "EZONE 100",
    priceMin: 1699,
    priceMax: 2099,
    playStyle: "舒适型",
    playerType: "初中级/进阶",
    heat: 7654,
    versions: { 2024: { name: "EZONE 100 2024", year: 2024, image: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=900&q=80", models: [{ headSize: "100 sq.in", weight: "300g", balance: "32cm", stringPattern: "16x19", stiffness: "68 RA", gripSize: "2号柄" }], features: ["甜区友好", "击球舒适", "上手容易"] } }
  }
];

let allRackets = [];
let currentRankingType = "M";
let allRankingData = [];
let displayedCount = 0;
const LOAD_BATCH_SIZE = 20;

const playerNameMap = {
  "Jannik Sinner": "扬尼克·辛纳",
  "Carlos Alcaraz": "卡洛斯·阿尔卡拉斯",
  "Novak Djokovic": "诺瓦克·德约科维奇",
  "Alexander Zverev": "亚历山大·兹维列夫",
  "Zhizhen Zhang": "张之臻",
  "Aryna Sabalenka": "阿丽娜·萨巴伦卡",
  "Iga Swiatek": "伊加·斯瓦泰克",
  "Coco Gauff": "可可·高芙",
  "Zheng Qinwen": "郑钦文",
  "Xinyu Wang": "王欣瑜"
};

function getPlayerChineseName(name) {
  const chineseName = playerNameMap[name] || name;
  return chineseName === name ? name : `${chineseName} <span class="player-en-name">(${name})</span>`;
}

function getPlayerChineseNamePlain(name) {
  return playerNameMap[name] || name;
}

function formatPrice(min = 0, max = 0) {
  if (!min && !max) return "价格待更新";
  if (min === max || !max) return `¥${Number(min).toLocaleString()}`;
  return `¥${Number(min).toLocaleString()} 起`;
}

function firstVersion(racket) {
  const versions = racket?.versions || {};
  const years = Object.keys(versions).sort((a, b) => Number(b) - Number(a));
  return years.length ? versions[years[0]] : null;
}

function firstModel(racket) {
  return firstVersion(racket)?.models?.[0] || {};
}

function normalizeRackets(items) {
  return (items || []).map((item, index) => ({ ...item, _id: item._id || item.id || `r${index + 1}` }));
}

async function fetchJson(url, fallback) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return data.success ? data.data : fallback;
  } catch (error) {
    console.warn("使用本地演示数据:", error.message);
    return fallback;
  }
}

function toggleMenu() {
  document.querySelector(".nav")?.classList.toggle("active");
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 1900);
}

function showSection(sectionId, btn) {
  document.querySelectorAll(".section").forEach((section) => section.classList.remove("active"));
  document.getElementById(sectionId)?.classList.add("active");

  document.querySelectorAll(".pc-nav .nav-btn, .mobile-nav-item").forEach((item) => item.classList.remove("active"));
  if (btn) btn.classList.add("active");

  const index = sectionId === "ranking" ? 0 : 1;
  document.querySelectorAll(".pc-nav .nav-btn")[index]?.classList.add("active");
  document.querySelectorAll(".mobile-nav-item")[index]?.classList.add("active");

  if (sectionId === "rackets" && !allRackets.length) loadRackets();
  if (sectionId === "ranking" && !allRankingData.length) loadRanking(currentRankingType);
}

async function loadRackets() {
  const grid = document.getElementById("racketGrid");
  if (!grid) return;
  grid.innerHTML = '<div class="loading">正在整理装备灵感...</div>';
  allRackets = normalizeRackets(await fetchJson("/api/rackets/public?sortBy=heat", demoRackets));
  renderRackets(allRackets);
}

function renderRackets(rackets) {
  const grid = document.getElementById("racketGrid");
  if (!grid) return;

  if (!rackets || rackets.length === 0) {
    grid.innerHTML = '<div class="empty-state">没有找到符合条件的球拍</div>';
    return;
  }

  grid.innerHTML = rackets.map((racket, index) => {
    const version = firstVersion(racket);
    const model = firstModel(racket);
    const image = version?.images?.[0] || version?.image || "";
    return `
      <article class="racket-card animate-in" style="animation-delay:${index * 45}ms" onclick="goToRacketDetail('${racket._id}')">
        <div class="racket-image">
          ${image ? `<img src="${image}" alt="${racket.seriesName}" loading="lazy">` : "<span>球拍图片待更新</span>"}
          <span class="racket-badge">${racket.playerType || "进阶"}</span>
        </div>
        <div class="racket-info">
          <div class="racket-brand">${racket.brand || "Brand"}</div>
          <div class="racket-name">${racket.seriesName || version?.name || "未命名球拍"}</div>
          <div class="racket-desc">${racket.playStyle || "全能型"}，适合${racket.playerType || "想提升手感"}的玩家。</div>
          <div class="racket-specs">
            <span>${model.weight || "300g"}</span>
            <span>${model.headSize || "100 sq.in"}</span>
          </div>
          <div class="racket-price">${formatPrice(racket.priceMin, racket.priceMax)}</div>
          <div class="racket-stars">热度 ${Number(racket.heat || 0).toLocaleString()}</div>
        </div>
      </article>
    `;
  }).join("");
}

function filterRackets(brand, btn) {
  document.querySelectorAll("#rackets .filter-btn").forEach((item) => item.classList.remove("active"));
  btn?.classList.add("active");
  renderRackets(brand === "all" ? allRackets : allRackets.filter((racket) => racket.brand === brand));
}

function searchRackets() {
  const keyword = (document.getElementById("racketSearch")?.value || document.getElementById("racketSearchMobile")?.value || "").trim().toLowerCase();
  if (!keyword) {
    renderRackets(allRackets);
    return;
  }
  renderRackets(allRackets.filter((racket) => {
    const haystack = `${racket.seriesName || ""} ${racket.brand || ""} ${racket.playStyle || ""} ${racket.playerType || ""}`.toLowerCase();
    return haystack.includes(keyword);
  }));
}

function goToRacketDetail(id) {
  window.location.href = `racket-detail.html?id=${id}`;
}

async function loadRanking(gender = currentRankingType) {
  currentRankingType = gender;
  const tbody = document.getElementById("rankingBody");
  const cards = document.getElementById("rankingCards");
  if (!tbody || !cards) return;

  tbody.innerHTML = '<tr><td colspan="5" class="loading">正在刷新球员动态...</td></tr>';
  cards.innerHTML = '<div class="loading">正在刷新球员动态...</div>';
  const data = await fetchJson(`/api/players/rankings?gender=${gender}&limit=100`, demoPlayers[gender] || demoPlayers.M);
  allRankingData = [...(data || [])].sort((a, b) => (a.currentRanking || 999) - (b.currentRanking || 999));
  displayedCount = 0;
  renderMoreRankings();
}

function switchRanking(type, btn) {
  document.querySelectorAll(".ranking-tab").forEach((item) => item.classList.remove("active"));
  btn?.classList.add("active");
  loadRanking(type);
}

function renderMoreRankings() {
  const tbody = document.getElementById("rankingBody");
  const cards = document.getElementById("rankingCards");
  if (!tbody || !cards) return;

  if (!allRankingData.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-state">暂无排名数据</td></tr>';
    cards.innerHTML = '<div class="empty-state">暂无排名数据</div>';
    return;
  }

  const players = allRankingData.slice(0, Math.min(displayedCount + LOAD_BATCH_SIZE, allRankingData.length));
  displayedCount = players.length;

  tbody.innerHTML = players.map(renderRankingRow).join("");
  cards.innerHTML = players.map(renderRankingCard).join("");
}

function renderRankingRow(player) {
  const rank = player.currentRanking || "-";
  const isTop3 = Number(rank) <= 3;
  const winRate = player.wins || player.losses ? `${player.winRate || 0}%` : "-";
  const plainName = getPlayerChineseNamePlain(player.name || "");
  const change = player.rankChange || 0;
  return `
    <tr onclick="goToPlayerDetail('${player._id || player.id || ""}')" style="cursor:pointer">
      <td><div class="rank-cell ${isTop3 ? "top" : ""}">${isTop3 ? "TOP" : ""} ${rank}</div></td>
      <td>
        <div class="player-cell">
          <div class="player-avatar-initial">${plainName.charAt(0) || "P"}</div>
          <div class="player-info">
            <h4>${getPlayerChineseName(player.name || "未知球员")} ${player.isChinese ? '<span class="cn-badge">国手</span>' : ""}</h4>
            <span>${player.nationality || "未知国家"}</span>
          </div>
        </div>
      </td>
      <td class="points-cell">${Number(player.points || 0).toLocaleString()} pts</td>
      <td>
        <div class="win-rate-cell">
          <div class="win-rate-bar"><div class="win-rate-fill" style="width:${player.winRate || 0}%"></div></div>
          <span class="win-rate-text">${winRate}</span>
        </div>
      </td>
      <td class="change-cell ${change > 0 ? "up" : change < 0 ? "down" : "same"}">${change > 0 ? "+" : ""}${change || "持平"}</td>
    </tr>
  `;
}

function renderRankingCard(player) {
  const rank = player.currentRanking || "-";
  const plainName = getPlayerChineseNamePlain(player.name || "");
  const change = player.rankChange || 0;
  return `
    <article class="ranking-card" onclick="goToPlayerDetail('${player._id || player.id || ""}')">
      <div class="ranking-card-header">
        <div class="ranking-card-rank">排名 ${rank}</div>
        <div class="change-cell ${change > 0 ? "up" : change < 0 ? "down" : "same"}">${change > 0 ? "+" : ""}${change || "持平"}</div>
      </div>
      <div class="ranking-card-player">
        <div class="player-avatar-initial">${plainName.charAt(0) || "P"}</div>
        <div class="player-info">
          <h4>${getPlayerChineseName(player.name || "未知球员")}</h4>
          <span>${player.nationality || "未知国家"}</span>
        </div>
      </div>
      <div class="ranking-card-stats">
        <div class="ranking-card-stat"><div class="ranking-card-stat-value">${Number(player.points || 0).toLocaleString()}</div><div class="ranking-card-stat-label">积分</div></div>
        <div class="ranking-card-stat"><div class="ranking-card-stat-value">${player.winRate || "-"}${player.winRate ? "%" : ""}</div><div class="ranking-card-stat-label">胜率</div></div>
        <div class="ranking-card-stat"><div class="ranking-card-stat-value">${player.wins || 0}-${player.losses || 0}</div><div class="ranking-card-stat-label">赛季</div></div>
      </div>
    </article>
  `;
}

function goToPlayerDetail(id) {
  window.location.href = `player-detail.html?id=${id}`;
}

document.addEventListener("DOMContentLoaded", () => {
  const activeSection = document.querySelector(".section.active");
  if (activeSection?.id === "ranking") loadRanking(currentRankingType);
  if (activeSection?.id === "rackets") loadRackets();
});
