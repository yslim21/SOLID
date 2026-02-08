const chatEl = document.getElementById("chat");
const inputEl = document.getElementById("input");
const sendBtn = document.getElementById("sendBtn");
const chipsEl = document.getElementById("chips");
const btnDetail = document.getElementById("btnDetail");
const banner = document.getElementById("banner");

function formatKoreanTime(d = new Date()) {
  let h = d.getHours();
  const m = d.getMinutes();
  const isPM = h >= 12;
  const hh = (h % 12) === 0 ? 12 : (h % 12);
  const mm = String(m).padStart(2, "0");
  return `${isPM ? "PM" : "AM"} ${String(hh).padStart(2, "0")}:${mm}`;
}

// 화면에 표시용은 "오후 03:44" 형태에 가깝게
function formatKoreanTimeLabel(d = new Date()) {
  let h = d.getHours();
  const m = d.getMinutes();
  const isPM = h >= 12;
  const hh = (h % 12) === 0 ? 12 : (h % 12);
  const mm = String(m).padStart(2, "0");
  return `${String(hh).padStart(2, "0")}:${mm}`;
}

// 초기 시간 라벨 채우기
document.querySelectorAll("[data-time]").forEach((el) => {
  el.textContent = formatKoreanTimeLabel(new Date());
});

function scrollToBottom() {
  chatEl.scrollTop = chatEl.scrollHeight;
}

function setLoading(v) {
  sendBtn.disabled = v;
  sendBtn.textContent = v ? "전송중" : "전송";
  inputEl.disabled = v;
}

function addUserBubble(text) {
  const wrap = document.createElement("section");
  wrap.className = "msg-row";
  wrap.style.justifyContent = "flex-end";
  wrap.innerHTML = `
    <div class="msg-col" style="display:flex; flex-direction:column; align-items:flex-end;">
      <div class="bubble user">${escapeHtml(text)}</div>
    </div>
  `;
  chatEl.appendChild(wrap);
}

function addBotBubble(text) {
  const wrap = document.createElement("section");
  wrap.className = "msg-row";
  wrap.innerHTML = `
    <div class="avatar avatar-bot"></div>
    <div class="msg-col">
      <div class="meta">오후 <span class="time">${formatKoreanTimeLabel(new Date())}</span></div>
      <div class="bubble bot">${escapeHtml(text).replaceAll("\n", "<br/>")}</div>
    </div>
  `;
  chatEl.appendChild(wrap);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function sendMessage(text) {
  const msg = (text || "").trim();
  if (!msg) return;

  addUserBubble(msg);
  scrollToBottom();

  setLoading(true);
  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg })
    });
    const data = await r.json();
    addBotBubble(data.reply || "응답이 없습니다.");
  } catch (e) {
    addBotBubble("네트워크 오류가 발생했습니다.");
  } finally {
    setLoading(false);
    inputEl.value = "";
    inputEl.focus();
    scrollToBottom();
  }
}

// 전송 버튼
sendBtn.addEventListener("click", () => sendMessage(inputEl.value));

// 엔터 전송
inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    sendMessage(inputEl.value);
  }
});

// 칩 클릭
chipsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-text]");
  if (!btn) return;
  sendMessage(btn.getAttribute("data-text"));
});

// 카드 버튼
btnDetail.addEventListener("click", () => {
  sendMessage("오늘의 금융 이슈 자세히 알려줘");
});

// 배너 클릭
banner.addEventListener("click", () => {
  sendMessage("예적금 추천 간단히 해줘");
});

// 최초 스크롤
scrollToBottom();

