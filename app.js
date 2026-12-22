const list = document.querySelector("#deal-list");
const empty = document.querySelector("#empty");
const buttons = document.querySelectorAll(".filters button");

// 已领标记存在浏览器本地，刷新不丢；换设备不会同步
const claimed = new Set(JSON.parse(localStorage.getItem("claimed") || "[]"));
function saveClaimed() {
  localStorage.setItem("claimed", JSON.stringify([...claimed]));
}

document.querySelector("#today").textContent =
  new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date());

function timeLeft(deadline) {
  const ms = new Date(deadline) - new Date();
  if (ms <= 0) return "已截止";
  const hours = Math.floor(ms / 36e5);
  if (hours < 1) return "不到 1 小时";
  if (hours < 24) return `还剩 ${hours} 小时`;
  return `还剩 ${Math.floor(hours / 24)} 天`;
}

let currentFilter = "全部";

function render(filter = currentFilter) {
  currentFilter = filter;
  const now = new Date();
  const active = DEALS.filter(d => new Date(d.deadline) > now);
  const visible = active
    .filter(d => filter === "全部" || d.category === filter)
    // 没领的排前面（按截止时间），领过的沉底
    .sort((a, b) =>
      (claimed.has(a.url) - claimed.has(b.url)) ||
      (new Date(a.deadline) - new Date(b.deadline)));

  document.querySelector("#active-count").textContent =
    active.filter(d => !claimed.has(d.url)).length;
  document.querySelector("#ending-count").textContent =
    active.filter(d => !claimed.has(d.url) && new Date(d.deadline) - now < 864e5).length;

  const ticker = active.filter(d => !claimed.has(d.url))
    .map(d => `${d.title} · ${timeLeft(d.deadline)}`).join("<span>✦</span>");
  document.querySelector("#marquee").innerHTML = ticker
    ? `<span>${ticker}</span><span>✦</span><span>${ticker}</span><span>✦</span>`
    : "<span>全部领完了，明天再来</span><span>✦</span><span>全部领完了，明天再来</span><span>✦</span>";

  list.innerHTML = visible.map((d, i) => {
    const urgent = new Date(d.deadline) - now < 864e5;
    const done = claimed.has(d.url);
    return `
    <article class="deal${done ? " done" : ""}" style="animation-delay:${i * 70}ms">
      <div class="index">${String(i + 1).padStart(2, "0")}</div>
      <div>
        ${d.image ? `<img class="cover" src="${d.image}" alt="" loading="lazy">` : ""}
        <div class="meta">
          <span class="tag source">${d.source}</span>
          <span class="tag">${d.category}</span>
          <span class="deadline${urgent && !done ? " urgent" : ""}">${done ? "已领取" : timeLeft(d.deadline) + "截止"}</span>
        </div>
        <h2>${d.title}</h2>
        <p>${d.description}</p>
      </div>
      <div class="actions">
        <a class="claim" href="${d.url}" target="_blank" rel="noopener">去领取</a>
        <button class="mark" data-url="${d.url}">${done ? "取消已领" : "标为已领"}</button>
      </div>
    </article>`;
  }).join("");
  empty.hidden = visible.length > 0;

  list.querySelectorAll(".mark").forEach(btn =>
    btn.addEventListener("click", () => {
      const url = btn.dataset.url;
      claimed.has(url) ? claimed.delete(url) : claimed.add(url);
      saveClaimed();
      render();
    }));
}

buttons.forEach(btn => btn.addEventListener("click", () => {
  buttons.forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  render(btn.dataset.filter);
}));

render();
