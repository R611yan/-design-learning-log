"use strict";

const deck = [
  ["愚者", "起步、好奇", "你願意先試哪一小步？"],
  ["魔術師", "行動、運用資源", "手邊有哪些東西可以立刻派上用場？"],
  ["女祭司", "直覺、觀察", "有哪些訊號值得先觀察？"],
  ["皇后", "照顧、滋養", "什麼需要更多照顧才能成長？"],
  ["皇帝", "界線、秩序", "哪一條規則能讓情況更穩定？"],
  ["教皇", "學習、傳統", "你能跟誰學習，或參考哪個做法？"],
  ["戀人", "選擇、價值", "哪個選擇更符合你重視的事？"],
  ["戰車", "掌握方向、推進", "你可以把力氣集中在哪裡？"],
  ["力量", "耐心、溫柔的堅持", "怎麼在有壓力時仍保有耐心？"],
  ["隱者", "獨處、反思", "暫停一下，你會注意到什麼？"],
  ["命運之輪", "轉機、變動", "變化裡有哪些因素可以掌握？"],
  ["正義", "權衡、承擔後果", "哪個判斷有充分的依據？"],
  ["倒吊人", "暫停、換個視角", "如果先放下原本的解法，還能怎麼看？"],
  ["死神", "結束、轉變", "有什麼可以告一段落？"],
  ["節制", "調整、平衡", "哪兩種做法可以調整到更合適的比例？"],
  ["惡魔", "依賴、束縛", "哪種習慣讓你覺得沒有其他選擇？"],
  ["高塔", "突變、舊結構瓦解", "什麼原本理所當然的事需要重新檢視？"],
  ["星星", "希望、復原", "眼下有哪些跡象能讓你慢慢恢復信心？"],
  ["月亮", "不確定、情緒", "哪些是已知的事，哪些還只是猜測？"],
  ["太陽", "清楚、活力", "什麼事情現在比以前更明朗？"],
  ["審判", "回顧、重新決定", "回顧過去，你現在願意做什麼決定？"],
  ["世界", "完成、整合", "走完這個階段，你能帶走什麼？"]
];

const cards = document.querySelector("#cards");
const announcement = document.querySelector("#announcement");

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function renderCard([name, meaning, question], position) {
  const card = element("article", "", "card");
  if (position) card.append(element("p", position, "position"));
  card.append(element("h3", name, "card-name"));

  const answer = element("details", "");
  answer.append(
    element("summary", "翻看牌義"),
    element("p", meaning),
    element("p", question)
  );
  card.append(answer);
  return card;
}

const reading = document.querySelector("#reading");
const interpretation = document.querySelector("#interpretation");
const positions = ["現況", "阻礙", "可採取的行動"];

function drawCards(count) {
  const available = [...deck];
  return Array.from({ length: count }, () => {
    const index = Math.floor(Math.random() * available.length);
    return available.splice(index, 1)[0];
  });
}

function startPractice(count) {
  const isSpread = count === positions.length;
  if (interpretation.value.trim() && !window.confirm("重新抽牌會清空這次解讀，確定要繼續嗎？")) {
    return;
  }

  const drawn = drawCards(count);
  cards.replaceChildren(...drawn.map((card, index) =>
    renderCard(card, isSpread ? positions[index] : null)
  ));
  reading.hidden = !isSpread;
  interpretation.value = "";
  announcement.textContent = isSpread
    ? `抽到三張牌：${drawn.map(([name], index) => `${positions[index]}，${name}`).join("、")}。`
    : `抽到${drawn[0][0]}，請回想牌義。`;
}

document.querySelector("#draw").addEventListener("click", () => startPractice(1));
document.querySelector("#spread").addEventListener("click", () => startPractice(3));
