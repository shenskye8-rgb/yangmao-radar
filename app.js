const list = document.querySelector("#deal-list");
const empty = document.querySelector("#empty");
const buttons = document.querySelectorAll(".filters button");

document.querySelector("#today").textContent =
  new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date());

function timeLeft(deadline) {
  const ms = new Date(deadline) - new Date();
  if (ms <= 0) return "已截止";
  const hours = Math.floor(ms / 36e5);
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

  list.innerHTML = visible.map((d, i) => `
    <article class="deal" style="animation-delay:${i * 60}ms">
      <div>
        <div class="meta">${d.source} · ${d.category}</div>
        <h2>${d.title}</h2>
        <p>${d.description}</p>
        <p class="deadline">${timeLeft(d.deadline)}截止</p>
      </div>
      <a class="claim" href="${d.url}" target="_blank" rel="noopener">去领取</a>
    </article>`).join("");
  empty.hidden = visible.length > 0;
}

buttons.forEach(btn => btn.addEventListener("click", () => {
  buttons.forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  render(btn.dataset.filter);
}));

render();
