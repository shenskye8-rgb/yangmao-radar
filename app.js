const list = document.querySelector("#deal-list");
const empty = document.querySelector("#empty");
const buttons = document.querySelectorAll(".filters button");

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

function render(filter = "全部") {
  const now = new Date();
  const active = DEALS.filter(d => new Date(d.deadline) > now);
  const visible = active
    .filter(d => filter === "全部" || d.category === filter)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  document.querySelector("#active-count").textContent = active.length;
  document.querySelector("#ending-count").textContent =
    active.filter(d => new Date(d.deadline) - now < 864e5).length;

  const ticker = active.map(d => `${d.title} · ${timeLeft(d.deadline)}`).join("<span>✦</span>");
  document.querySelector("#marquee").innerHTML =
    `<span>${ticker}</span><span>✦</span><span>${ticker}</span><span>✦</span>`;

  list.innerHTML = visible.map((d, i) => {
    const urgent = new Date(d.deadline) - now < 864e5;
    return `
    <article class="deal" style="animation-delay:${i * 70}ms">
      <div class="index">${String(i + 1).padStart(2, "0")}</div>
      <div>
        ${d.image ? `<img class="cover" src="${d.image}" alt="" loading="lazy">` : ""}
        <div class="meta">
          <span class="tag source">${d.source}</span>
          <span class="tag">${d.category}</span>
          <span class="deadline${urgent ? " urgent" : ""}">${timeLeft(d.deadline)}截止</span>
        </div>
        <h2>${d.title}</h2>
        <p>${d.description}</p>
      </div>
      <a class="claim" href="${d.url}" target="_blank" rel="noopener">去领取</a>
    </article>`;
  }).join("");
  empty.hidden = visible.length > 0;
}

buttons.forEach(btn => btn.addEventListener("click", () => {
  buttons.forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  render(btn.dataset.filter);
}));

render();
