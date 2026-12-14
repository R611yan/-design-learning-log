"use strict";

const KEY = "tarot-learning-v2";
const MINUTE = 60_000;
const delays = { again: 10 * MINUTE, hard: 24 * 60 * MINUTE, good: 3 * 24 * 60 * MINUTE };
const ratingMessages = { again: "10 分鐘後到期", hard: "明天到期", good: "3 天後到期" };
const positions = ["現況", "阻礙", "下一步"];
const scenarios = {
  project: {
    prompt: "你做專題時想改方向，卻一直不確定自己是遇到瓶頸，還是真的不適合這個方向。",
    cards: [9, 18, 7],
    example: "我需要先安靜想清楚自己想做什麼（隱者）。但我還不確定自己是卡在方法，還是對題目失去興趣（月亮）。因此先選一個小段落，試做一個能給人看的版本，再用回饋決定方向（戰車）。",
    note: "先用「但」說出阻礙，再用「因此」把下一步接回原本的問題。"
  },
  habit: {
    prompt: "你想每週練習三次，但一次排太多內容，忙起來就會整週跳過。",
    cards: [1, 15, 14],
    example: "我已經有牌卡和零碎時間，可以開始練習（魔術師）。真正讓我停下來的是，我太習慣把一次練習想成很長的一段時間（惡魔）。接下來把每次練習縮到十分鐘，先試一週，看哪個頻率維持得住（節制）。",
    note: "把「阻礙」說成具體習慣，再讓最後一張牌回答要怎樣調整它。"
  },
  choice: {
    prompt: "你在兩個方向之間猶豫，一個很有興趣，另一個比較符合現在能投入的時間。",
    cards: [6, 11, 0],
    example: "眼前兩個方向都對應我重視的東西，一個是興趣，一個是可負擔的投入（戀人）。我卡在心裡同時用兩種標準比較，還沒想清楚今天該把哪個放前面（正義）。我可以先挑其中一個方向試做一小步，增加一個可以比較的依據（愚者）。",
    note: "示範把「起步」寫成可逆的小試驗，讓行動和前面兩張牌有關。"
  }
};

function byId(id) {
  return document.getElementById(id);
}

function create(tag, value, className = "") {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return { cards: saved?.cards ?? {}, drafts: saved?.drafts ?? {}, scenario: saved?.scenario };
  } catch {
    return { cards: {}, drafts: {} };
  }
}

function saveProgress() {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

function cardFace(id) {
  const image = document.createElement("img");
  image.className = "card-face";
  image.alt = deck[id][0] + "的偉特塔羅牌圖";
  image.referrerPolicy = "no-referrer";
  image.addEventListener("error", () => {
    image.replaceWith(create("p", "牌圖暫時無法載入。", "status"));
  }, { once: true });
  image.src = cardImages[id];
  return image;
}

const progress = readProgress();
const deckIds = deck.map((_, id) => id);
const singleCard = byId("single-card");
const keywords = byId("keywords");
const feedback = byId("feedback");
const reveal = byId("reveal");
const ratings = byId("ratings");
const status = byId("study-status");
const reviewButton = byId("review-card");
const scenarioSelect = byId("scenario");
const draft = byId("reading-draft");
let currentId;

function reviewQueue() {
  const now = Date.now();
  return deckIds.filter(id => {
    const result = progress.cards[id];
    return result && (result.rating !== "good" || result.due <= now);
  }).sort((first, second) => progress.cards[first].due - progress.cards[second].due);
}

function updateCounters() {
  const practiced = deckIds.filter(id => progress.cards[id]).length;
  const due = reviewQueue().length;
  byId("progress-label").textContent = `已練習 ${practiced}／${deck.length} 張`;
  byId("learned").value = practiced;
  byId("due-label").textContent = due ? `${due} 張可以複習` : "目前沒有待複習的牌";
  reviewButton.disabled = due === 0;
  byId("new-card").textContent = practiced === deck.length ? "任選一張" : "練新牌";
}

function showCard(id, focus = false) {
  currentId = id;
  const [name, meaning, question] = deck[id];
  singleCard.replaceChildren(create("h3", name), cardFace(id));
  byId("meaning").textContent = meaning;
  byId("visual-cue").textContent = visualCues[id];
  byId("card-question").textContent = question;
  feedback.hidden = true;
  reveal.setAttribute("aria-expanded", "false");
  reveal.textContent = "翻看牌義";
  keywords.value = "";
  const previous = progress.cards[id]?.keywords;
  byId("previous-answer").textContent = previous ? `你上次寫的關鍵字：${previous}` : "";
  byId("previous-answer").hidden = !previous;
  for (const button of ratings.querySelectorAll("button")) button.disabled = false;
  status.textContent = focus ? `這次練習：${name}` : "";
  if (focus) keywords.focus();
  updateCounters();
}

byId("new-card").addEventListener("click", () => {
  const unpracticed = deckIds.filter(id => !progress.cards[id] && id !== currentId);
  const next = unpracticed.length ? unpracticed[0] : deckIds.find(id => !progress.cards[id]);
  const otherCards = deckIds.filter(id => id !== currentId);
  showCard(next ?? otherCards[Math.floor(Math.random() * otherCards.length)], true);
});

reviewButton.addEventListener("click", () => {
  const queue = reviewQueue();
  const next = queue.find(id => id !== currentId) ?? queue[0];
  if (next !== undefined) showCard(next, true);
});

reveal.addEventListener("click", () => {
  feedback.hidden = !feedback.hidden;
  reveal.setAttribute("aria-expanded", String(!feedback.hidden));
  reveal.textContent = feedback.hidden ? "翻看牌義" : "收起牌義";
});

ratings.addEventListener("click", event => {
  const rating = event.target.dataset.rating;
  if (!Object.hasOwn(delays, rating)) return;
  progress.cards[currentId] = {
    rating,
    due: Date.now() + delays[rating],
    keywords: keywords.value.trim()
  };
  const saved = saveProgress();
  status.textContent = saved ? `已記錄。下次複習${ratingMessages[rating]}。` : "已記錄在本次頁面，瀏覽器目前無法保存。";
  for (const button of ratings.querySelectorAll("button")) button.disabled = true;
  updateCounters();
});

function showScenario(id) {
  const scenario = scenarios[id];
  byId("scenario-text").textContent = scenario.prompt;
  const cards = scenario.cards.map((cardId, index) => {
    const [name, meaning, question] = deck[cardId];
    const card = create("article", "", "spread-card");
    card.append(create("p", positions[index], "position"), cardFace(cardId), create("h3", name));
    const hint = document.createElement("details");
    hint.append(create("summary", "牌義提示"), create("p", meaning), create("p", question));
    card.append(hint);
    return card;
  });
  byId("spread").replaceChildren(...cards);
  draft.value = progress.drafts[id] ?? "";
  byId("draft-status").textContent = draft.value ? "已載入上次的解讀。" : "";
  byId("sample-text").textContent = scenario.example;
  byId("sample-note").textContent = scenario.note;
  byId("sample").open = false;
}

scenarioSelect.addEventListener("change", () => {
  progress.scenario = scenarioSelect.value;
  saveProgress();
  showScenario(scenarioSelect.value);
});

draft.addEventListener("input", () => {
  progress.drafts[scenarioSelect.value] = draft.value;
  byId("draft-status").textContent = saveProgress() ? "已儲存到此瀏覽器。" : "瀏覽器目前無法儲存這段解讀。";
});

window.addEventListener("focus", updateCounters);
reveal.setAttribute("aria-controls", "feedback");
scenarioSelect.value = Object.hasOwn(scenarios, progress.scenario) ? progress.scenario : "project";
showScenario(scenarioSelect.value);
showCard(reviewQueue()[0] ?? deckIds.find(id => !progress.cards[id]) ?? 0);
