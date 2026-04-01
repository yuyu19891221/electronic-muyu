const STORAGE_KEY = "electronic-muyu-state";

const blessings = [
  {
    topic: "静观",
    title: "真武灵签",
    lot: "第九签",
    level: "中平",
    columns: ["今日宜缓缓而行", "心定之后万事自明", "不争一时自有回响"]
  },
  {
    topic: "心灯",
    title: "真武灵签",
    lot: "第十二签",
    level: "小吉",
    columns: ["你心中所念", "不必急问", "静下来便有回音"]
  },
  {
    topic: "福缘",
    title: "真武灵签",
    lot: "第十八签",
    level: "中吉",
    columns: ["慢一步不是停滞", "是给福缘留门", "时到花便自开"]
  },
  {
    topic: "清明",
    title: "真武灵签",
    lot: "第二十签",
    level: "上吉",
    columns: ["功德不在多寡", "只在此刻一念", "柔和清明便是福"]
  },
  {
    topic: "新启",
    title: "真武灵签",
    lot: "第二十四签",
    level: "中吉",
    columns: ["今日气运顺和", "礼佛之后", "适合启一桩新事"]
  },
  {
    topic: "徐行",
    title: "真武灵签",
    lot: "第三十签",
    level: "小吉",
    columns: ["香烟既起", "杂念随散", "所求之事可徐图"]
  }
];

const buddhaWords = [
  "佛祖低头看你一眼：此子今日颇有慧根。",
  "佛祖轻轻点头：别熬夜，功德会掉帧。",
  "佛祖赐语：凡事先稳住呼吸，再处理世界。",
  "佛祖表示认可：你这一拜，心诚则灵。",
  "佛祖提醒：积德虽好，也记得去喝水。"
];

const incenseLines = [
  "第一炷香，敬平安。",
  "第二炷香，敬顺遂。",
  "第三炷香，敬心安。"
];

const heavenlyStems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const earthlyBranches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const elementCycle = ["木", "火", "土", "金", "水"];
const fortuneLevels = ["小吉", "中吉", "上上签", "顺遂", "福至"];
const baziReadings = [
  "今天更适合稳步推进，不适合情绪上头时做决定。",
  "气运偏稳，先把手上的小事做好，大事自然顺。",
  "此刻适合修心静气，耐心越足，回报越好。",
  "今日宜聚焦一件最重要的事，杂念少一些更顺。",
  "木鱼声能替你定神，先安静下来再行动会更准。"
];
const baziAdvices = [
  "适合签到、拜佛、整理计划。",
  "适合敲木鱼、烧香、复盘一天。",
  "适合做减法，先完成眼前最小的一步。",
  "适合安静独处，再开始新的安排。",
  "适合先求签再行动，今天讲究一个心定。"
];

let knockImpulse = 0;

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultState() {
  return {
    merit: 0,
    todayKnocks: 0,
    incenseCount: 0,
    signInStreak: 0,
    lastSignIn: "",
    lastActiveDay: "",
    audienceDay: "",
    oracle: "静心片刻，签意自会缓缓现前。",
    baziResult: null,
    logs: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return normalizeState(defaultState());
    return normalizeState(JSON.parse(raw));
  } catch (_error) {
    return normalizeState(defaultState());
  }
}

function normalizeState(state) {
  const merged = { ...defaultState(), ...state };
  const today = todayKey();

  if (merged.lastActiveDay !== today) {
    merged.todayKnocks = 0;
    merged.incenseCount = 0;
    if (merged.audienceDay !== today) {
      merged.audienceDay = "";
    }
    merged.lastActiveDay = today;
  }

  merged.logs = Array.isArray(merged.logs) ? merged.logs.slice(0, 30) : [];
  return merged;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function addLog(text) {
  state.logs.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    text,
    time: new Date().toLocaleString("zh-CN", {
      hour12: false
    })
  });
  state.logs = state.logs.slice(0, 20);
}

function formatStatus(done, pendingText = "未完成") {
  return done ? "已完成" : pendingText;
}

function renderLog() {
  if (!state.logs.length) {
    elements.eventLog.innerHTML = '<div class="empty-log">还没有记录，先敲第一下木鱼吧。</div>';
    return;
  }

  elements.eventLog.innerHTML = state.logs
    .map(
      (item) => `
        <article class="log-item">
          <time>${item.time}</time>
          <div>${item.text}</div>
        </article>
      `
    )
    .join("");
}

function render() {
  const signedToday = state.lastSignIn === todayKey();
  const oracleText =
    typeof state.oracle === "string"
      ? state.oracle
      : Array.isArray(state.oracle?.columns)
        ? state.oracle.columns.join(" ")
        : "静心片刻 签意自会缓缓现前";
  elements.meritValue.textContent = state.merit;
  elements.headerMeritValue.textContent = state.merit;
  elements.todayKnocks.textContent = state.todayKnocks;
  elements.profileStreakValue.textContent = `${state.signInStreak} 天`;
  elements.incenseValue.textContent = `${state.incenseCount}`;
  elements.incenseFill.style.width = `${Math.min(state.incenseCount, 10) * 10}%`;
  elements.incenseStatus.textContent = "香火不断，心意常在。";
  elements.signInStatus.textContent = formatStatus(signedToday);
  elements.practiceSignInStatus.textContent = formatStatus(signedToday);
  elements.audienceStatus.textContent = formatStatus(state.audienceDay === todayKey());
  elements.ritualStatus.textContent = `${state.incenseCount} 次`;
  elements.oracleText.textContent = oracleText;
  elements.signInBtn.disabled = signedToday;
  elements.signInBtn.textContent = signedToday ? "今日已签到" : "每日签到";
  renderBazi();
  renderLog();
}

function showBurst(text = "功德 +1") {
  elements.gongdeBurst.textContent = text;
  elements.gongdeBurst.classList.remove("show");
  window.requestAnimationFrame(() => {
    elements.gongdeBurst.classList.add("show");
  });
}

function clearBurst() {
  elements.gongdeBurst.classList.remove("show");
}

function triggerAudienceAnimation() {
  elements.altarBackdrop.classList.remove("audience-active");
  window.requestAnimationFrame(() => {
    elements.altarBackdrop.classList.add("audience-active");
  });

  window.clearTimeout(audienceAnimationTimer);
  audienceAnimationTimer = window.setTimeout(() => {
    elements.altarBackdrop.classList.remove("audience-active");
  }, 2500);
}

function triggerIncenseAnimation() {
  elements.incenseVisual.classList.remove("is-active");
  window.requestAnimationFrame(() => {
    elements.incenseVisual.classList.add("is-active");
  });

  window.clearTimeout(incenseAnimationTimer);
  incenseAnimationTimer = window.setTimeout(() => {
    elements.incenseVisual.classList.remove("is-active");
  }, 2200);
}

function triggerFortuneAnimation(onDone) {
  elements.fortuneVisual.classList.remove("is-active");
  window.requestAnimationFrame(() => {
    elements.fortuneVisual.classList.add("is-active");
  });

  window.clearTimeout(fortuneAnimationTimer);
  fortuneAnimationTimer = window.setTimeout(() => {
    elements.fortuneVisual.classList.remove("is-active");
    if (typeof onDone === "function") {
      onDone();
    }
  }, 1350);
}

function ensureAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (!masterGain) {
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.72;
    masterGain.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  return audioContext;
}

function startAmbientAudio() {
  ambientStarted = true;
}

function playKnockSound() {
  const context = ensureAudioContext();
  startAmbientAudio();

  const now = context.currentTime;
  const crackOsc = context.createOscillator();
  const crackGain = context.createGain();
  const crackFilter = context.createBiquadFilter();

  crackOsc.type = "triangle";
  crackOsc.frequency.setValueAtTime(660, now);
  crackOsc.frequency.exponentialRampToValueAtTime(240, now + 0.08);

  crackFilter.type = "bandpass";
  crackFilter.frequency.setValueAtTime(1080, now);
  crackFilter.Q.value = 1.5;

  crackGain.gain.setValueAtTime(0.0001, now);
  crackGain.gain.exponentialRampToValueAtTime(0.09, now + 0.003);
  crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

  crackOsc.connect(crackFilter);
  crackFilter.connect(crackGain);
  crackGain.connect(masterGain);

  const bodyOsc = context.createOscillator();
  const bodyGain = context.createGain();
  const bodyFilter = context.createBiquadFilter();

  bodyOsc.type = "sine";
  bodyOsc.frequency.setValueAtTime(235, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(148, now + 0.16);

  bodyFilter.type = "lowpass";
  bodyFilter.frequency.setValueAtTime(560, now);
  bodyFilter.Q.value = 0.9;

  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

  bodyOsc.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(masterGain);

  const noiseBuffer = context.createBuffer(1, context.sampleRate * 0.08, context.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseData.length; i += 1) {
    noiseData[i] = (Math.random() * 2 - 1) * Math.exp((-16 * i) / noiseData.length);
  }

  const noiseSource = context.createBufferSource();
  const noiseFilter = context.createBiquadFilter();
  const noiseGain = context.createGain();
  noiseSource.buffer = noiseBuffer;
  noiseFilter.type = "bandpass";
  noiseFilter.frequency.setValueAtTime(1320, now);
  noiseFilter.Q.value = 1.15;
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.03, now + 0.002);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
  noiseSource.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(masterGain);

  crackOsc.start(now);
  crackOsc.stop(now + 0.09);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.22);
  noiseSource.start(now);
  noiseSource.stop(now + 0.05);
}

function knockMuyu() {
  state.merit += 1;
  state.todayKnocks += 1;
  state.oracle = "木鱼一响，烦恼减半，功德 +1。";
  addLog(`敲了一下木鱼，当前功德 ${state.merit}。`);
  elements.muyuBtn.classList.add("is-knocking");
  knockImpulse = 1;
  setTimeout(() => elements.muyuBtn.classList.remove("is-knocking"), 160);
  showBurst("功德 +1");
  playKnockSound();
  saveState();
  render();
}

function sameDay(a, b) {
  return Boolean(a) && a === b;
}

function previousDay(dayText) {
  if (!dayText) return "";
  const [year, month, day] = dayText.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 1);
  const prevYear = date.getFullYear();
  const prevMonth = String(date.getMonth() + 1).padStart(2, "0");
  const prevDay = String(date.getDate()).padStart(2, "0");
  return `${prevYear}-${prevMonth}-${prevDay}`;
}

function signIn() {
  const today = todayKey();
  if (sameDay(state.lastSignIn, today)) {
    state.oracle = "今日已签到，福气已经到账。";
    addLog("重复签到失败，今天已经签过到了。");
    showBurst("今日已签到");
    saveState();
    render();
    return;
  }

  state.merit += 8;
  state.signInStreak = sameDay(state.lastSignIn, previousDay(today))
    ? state.signInStreak + 1
    : 1;
  state.lastSignIn = today;
  state.oracle = `签到成功，连续签到 ${state.signInStreak} 天，功德 +8。`;
  addLog(`完成每日签到，连续 ${state.signInStreak} 天，功德 +8。`);
  showBurst("签到 +8");
  saveState();
  render();
}

function audienceBuddha() {
  const today = todayKey();
  if (sameDay(state.audienceDay, today)) {
    state.oracle = "今日已经拜见过佛祖，心诚即可，不必反复排队。";
    addLog("再次拜见佛祖，但今日次数已满。");
    showBurst("已拜见");
    triggerAudienceAnimation();
    saveState();
    render();
    return;
  }

  state.audienceDay = today;
  state.merit += 6;
  state.oracle = buddhaWords[Math.floor(Math.random() * buddhaWords.length)];
  addLog(`拜见佛祖一次，功德 +6。`);
  showBurst("拜见 +6");
  triggerAudienceAnimation();
  saveState();
  render();
}

function burnIncense() {
  state.incenseCount += 1;
  state.merit += 3;
  state.oracle = incenseLines[(state.incenseCount - 1) % incenseLines.length];
  addLog(`烧了第 ${state.incenseCount} 炷香，功德 +3。`);
  clearBurst();
  triggerIncenseAnimation();
  saveState();
  render();
}

function drawBlessing() {
  state.oracle = blessings[Math.floor(Math.random() * blessings.length)];
  addLog(`求了一签，得 ${state.oracle.lot} ${state.oracle.level}。`);
  saveState();
  render();
  triggerFortuneAnimation(() => openFortuneModal(state.oracle));
}

function sexagenary(offset) {
  return `${heavenlyStems[offset % 10]}${earthlyBranches[offset % 12]}`;
}

function renderBazi() {
  const bazi =
    state.baziResult || {
      text: "甲子年 乙丑月 丙寅日 丁卯时",
      element: "金土偏旺",
      fortune: "上上签",
      reading: "今日宜稳住心神，先修心，再做事。",
      advice: "适合签到、拜佛、清理杂念。"
    };

  elements.baziValue.textContent = bazi.text;
  elements.baziElement.textContent = bazi.element;
  elements.baziFortune.textContent = bazi.fortune;
  elements.baziReading.textContent = bazi.reading;
  elements.baziAdvice.textContent = bazi.advice;
}

function generateBazi() {
  const now = new Date();
  const yearOffset = (now.getFullYear() - 4) % 60;
  const monthOffset = (now.getMonth() + yearOffset * 2) % 60;
  const start = new Date(now.getFullYear(), 0, 1);
  const dayOffset = Math.floor((now - start) / 86400000) % 60;
  const hourOffset = Math.floor(now.getHours() / 2) % 12;
  const randomOffset = Math.floor(Math.random() * 5);
  const result = `${sexagenary(yearOffset)}年 ${sexagenary(monthOffset)}月 ${sexagenary(dayOffset)}日 ${heavenlyStems[(dayOffset * 2 + hourOffset) % 10]}${earthlyBranches[hourOffset]}时`;
  const elementA = elementCycle[yearOffset % elementCycle.length];
  const elementB = elementCycle[(dayOffset + hourOffset + randomOffset) % elementCycle.length];
  const fortune = fortuneLevels[(monthOffset + hourOffset + randomOffset) % fortuneLevels.length];
  const reading = baziReadings[(dayOffset + monthOffset + randomOffset) % baziReadings.length];
  const advice = baziAdvices[(yearOffset + hourOffset + randomOffset) % baziAdvices.length];

  state.baziResult = {
    text: result,
    element: `${elementA}${elementB}偏旺`,
    fortune,
    reading,
    advice
  };
  renderBazi();
  addLog(`生成了一次八字：${result}，今日气运 ${fortune}。`);
  saveState();
  render();
}

function switchTab(tab) {
  const homeActive = tab === "home";
  clearBurst();
  elements.homePage.hidden = !homeActive;
  elements.recordPage.hidden = homeActive;
  elements.homePage.classList.toggle("is-active", homeActive);
  elements.recordPage.classList.toggle("is-active", !homeActive);
  elements.homePage.style.display = homeActive ? "flex" : "none";
  elements.recordPage.style.display = homeActive ? "none" : "grid";
  elements.homePage.setAttribute("aria-hidden", String(!homeActive));
  elements.recordPage.setAttribute("aria-hidden", String(homeActive));
  elements.homeTabBtn.classList.toggle("is-active", homeActive);
  elements.recordTabBtn.classList.toggle("is-active", !homeActive);
  elements.homeTabBtn.setAttribute("aria-pressed", String(homeActive));
  elements.recordTabBtn.setAttribute("aria-pressed", String(!homeActive));
  elements.headerMeritPill.hidden = !homeActive;
  if (homeActive) {
    closeDetailPanel();
  }
}

function openFortuneModal(text) {
  const blessing =
    typeof text === "string"
      ? {
          topic: "静观",
          title: "真武灵签",
          lot: "第九签",
          level: "中平",
          columns: [text]
        }
      : text;

  elements.fortuneTitle.textContent = blessing.title;
  elements.fortuneTopic.textContent = blessing.topic;
  elements.fortuneLot.textContent = blessing.lot;
  elements.fortuneLevel.textContent = blessing.level;
  elements.fortuneValue.innerHTML = blessing.columns
    .map((column) => `<span class="fortune-col">${column}</span>`)
    .join("");
  elements.fortuneModal.hidden = false;
}

function closeFortuneModal() {
  elements.fortuneModal.hidden = true;
}

function openDetailPanel(targetId) {
  elements.detailSheets.forEach((sheet) => {
    sheet.hidden = sheet.id !== targetId;
  });

  const titles = {
    practiceSheet: "签到与修行",
    baziSheet: "赛博八字",
    logSheet: "功德记录"
  };

  elements.detailTitle.textContent = titles[targetId] || "详情";
  elements.detailModal.hidden = false;
}

function closeDetailPanel() {
  elements.detailModal.hidden = true;
}

let state = loadState();
let audioContext = null;
let masterGain = null;
let ambientStarted = false;
let audienceAnimationTimer = null;
let incenseAnimationTimer = null;
let fortuneAnimationTimer = null;

const elements = {
  meritValue: document.querySelector("#meritValue"),
  headerMeritValue: document.querySelector("#headerMeritValue"),
  headerMeritPill: document.querySelector("#headerMeritPill"),
  todayKnocks: document.querySelector("#todayKnocks"),
  profileStreakValue: document.querySelector("#profileStreakValue"),
  practiceSignInStatus: document.querySelector("#practiceSignInStatus"),
  incenseValue: document.querySelector("#incenseValue"),
  incenseFill: document.querySelector("#incenseFill"),
  incenseStatus: document.querySelector("#incenseStatus"),
  signInStatus: document.querySelector("#signInStatus"),
  audienceStatus: document.querySelector("#audienceStatus"),
  ritualStatus: document.querySelector("#ritualStatus"),
  oracleText: document.querySelector("#oracleText"),
  eventLog: document.querySelector("#eventLog"),
  fortuneModal: document.querySelector("#fortuneModal"),
  fortuneBackdrop: document.querySelector("#fortuneBackdrop"),
  fortuneValue: document.querySelector("#fortuneValue"),
  fortuneTitle: document.querySelector("#fortuneTitle"),
  fortuneTopic: document.querySelector("#fortuneTopic"),
  fortuneLot: document.querySelector("#fortuneLot"),
  fortuneLevel: document.querySelector("#fortuneLevel"),
  fortuneCloseBtn: document.querySelector("#fortuneCloseBtn"),
  detailModal: document.querySelector("#detailModal"),
  detailBackdrop: document.querySelector("#detailBackdrop"),
  detailCloseBtn: document.querySelector("#detailCloseBtn"),
  detailTitle: document.querySelector("#detailTitle"),
  detailSheets: Array.from(document.querySelectorAll(".detail-sheet")),
  detailMenuButtons: Array.from(document.querySelectorAll("[data-panel-target]")),
  baziValue: document.querySelector("#baziValue"),
  baziElement: document.querySelector("#baziElement"),
  baziFortune: document.querySelector("#baziFortune"),
  baziReading: document.querySelector("#baziReading"),
  baziAdvice: document.querySelector("#baziAdvice"),
  generateBaziBtn: document.querySelector("#generateBaziBtn"),
  gongdeBurst: document.querySelector("#gongdeBurst"),
  incenseVisual: document.querySelector("#incenseVisual"),
  fortuneVisual: document.querySelector("#fortuneVisual"),
  altarBackdrop: document.querySelector("#altarBackdrop"),
  homePage: document.querySelector("#homePage"),
  recordPage: document.querySelector("#recordPage"),
  muyuBtn: document.querySelector("#muyuBtn"),
  signInBtn: document.querySelector("#signInBtn"),
  audienceBtn: document.querySelector("#audienceBtn"),
  incenseBtn: document.querySelector("#incenseBtn"),
  blessingBtn: document.querySelector("#blessingBtn"),
  homeTabBtn: document.querySelector("#homeTabBtn"),
  recordTabBtn: document.querySelector("#recordTabBtn")
};

elements.muyuBtn.addEventListener("click", knockMuyu);
elements.signInBtn.addEventListener("click", () => {
  startAmbientAudio();
  signIn();
});
elements.audienceBtn.addEventListener("click", () => {
  startAmbientAudio();
  audienceBuddha();
});
elements.incenseBtn.addEventListener("click", () => {
  startAmbientAudio();
  burnIncense();
});
elements.blessingBtn.addEventListener("click", () => {
  startAmbientAudio();
  drawBlessing();
});
elements.fortuneBackdrop.addEventListener("click", closeFortuneModal);
elements.fortuneCloseBtn.addEventListener("click", closeFortuneModal);
elements.detailBackdrop.addEventListener("click", closeDetailPanel);
elements.detailCloseBtn.addEventListener("click", closeDetailPanel);
elements.generateBaziBtn.addEventListener("click", generateBazi);
elements.homeTabBtn.addEventListener("click", () => switchTab("home"));
elements.recordTabBtn.addEventListener("click", () => switchTab("record"));
elements.gongdeBurst.addEventListener("animationend", clearBurst);
elements.detailMenuButtons.forEach((button) => {
  button.addEventListener("click", () => openDetailPanel(button.dataset.panelTarget));
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Escape" && !elements.fortuneModal.hidden) {
    closeFortuneModal();
    return;
  }

  if (event.code === "Escape" && !elements.detailModal.hidden) {
    closeDetailPanel();
    return;
  }

  if (event.code !== "Space") {
    return;
  }

  event.preventDefault();
  startAmbientAudio();
  knockMuyu();
});
generateBazi();
switchTab("home");
render();
