// Long Hồn Chiến Ký — game idle chiến thuật gốc
const $ = id => document.getElementById(id);

const state = {
  gold: 350, gem: 300, power: 12, stage: 1,
  enemy: { name: "Sơn Tặc", level: 1, hp: 80, maxHp: 80 },
  heroes: [], lastTick: Date.now(), afkRate: 2
};

const HERO_POOL = [
  { name: "Triệu Vân", icon: "🐉", power: 18, rarity: "Huyền thoại", weight: 3 },
  { name: "Gia Cát Lượng", icon: "🧙", power: 15, rarity: "Sử thi", weight: 12 },
  { name: "Điêu Thuyền", icon: "🌸", power: 12, rarity: "Hiếm", weight: 30 },
  { name: "Quan Bình", icon: "🛡️", power: 8, rarity: "Thường", weight: 55 }
];
const SKILLS = [
  { name: "Long Hồn chiến trận", desc: "+8 sức mạnh", cost: 80, apply: () => state.power += 8 },
  { name: "Kho lương quân", desc: "+3 vàng/giây", cost: 120, apply: () => state.afkRate += 3 },
  { name: "Luyện binh", desc: "+15 sức mạnh", cost: 180, apply: () => state.power += 15 }
];

function render() {
  $("gold").textContent = Math.floor(state.gold); $("gem").textContent = state.gem;
  $("power").textContent = state.power; $("stage").textContent = `1-${state.stage}`;
  $("enemyHp").textContent = Math.max(0, Math.floor(state.enemy.hp)); $("enemyMaxHp").textContent = state.enemy.maxHp;
  $("hpBar").style.width = `${Math.max(0, state.enemy.hp / state.enemy.maxHp * 100)}%`;
  $("enemy").textContent = `Quái: ${state.enemy.name} Lv.${state.enemy.level}`;
  $("goldPerSec").textContent = state.afkRate;
  $("heroList").innerHTML = state.heroes.map(h => `<div class="hero-card"><div>${h.icon}</div><strong>${h.name}</strong><span class="rarity">${h.rarity}</span><div class="power">+${h.power} lực chiến</div></div>`).join("") || `<p class="muted">Chưa có tướng. Hãy chiêu mộ!</p>`;
  $("formationList").innerHTML = state.heroes.slice(0, 5).map(h => `<div class="hero-card"><div>${h.icon}</div><strong>${h.name}</strong><span class="power">+${h.power}</span></div>`).join("") || `<div class="hero-card">➕<br><small>Ô trống</small></div>`;
  $("skillList").innerHTML = SKILLS.map((s, i) => `<div class="skill-card"><strong>✨ ${s.name}</strong><p class="muted">${s.desc}</p><button onclick="buySkill(${i})">Nâng cấp ${s.cost} 💰</button></div>`).join("");
}
function attack() {
  state.enemy.hp -= state.power;
  $("damageLog").textContent = `Đội hình gây ${state.power} sát thương!`;
  if (state.enemy.hp <= 0) {
    const reward = 25 + state.enemy.level * 12; state.gold += reward; state.stage++;
    state.enemy.level++; state.enemy.maxHp = Math.round(80 * Math.pow(1.18, state.enemy.level - 1)); state.enemy.hp = state.enemy.maxHp;
    state.enemy.name = ["Sơn Tặc", "Yêu Quái", "Tướng Địch", "Ma Vương"][Math.min(3, Math.floor(state.enemy.level / 3))];
    $("damageLog").textContent = `🎉 Qua ải! Nhận ${reward} vàng.`;
  } render();
}
function buySkill(i) { const s = SKILLS[i]; if (state.gold < s.cost) return alert("Không đủ vàng!"); state.gold -= s.cost; s.apply(); render(); }
function pull() {
  if (state.gem < 100) return alert("Không đủ ngọc!"); state.gem -= 100;
  let roll = Math.random() * 100, total = 0, hero = HERO_POOL[HERO_POOL.length - 1];
  for (const item of HERO_POOL) { total += item.weight; if (roll < total) { hero = item; break; } }
  state.heroes.push(hero); state.power += hero.power; state.afkRate += 1;
  $("gachaResult").textContent = `🎉 ${hero.icon} ${hero.name} — ${hero.rarity}! +${hero.power} lực chiến`;
  render();
}
function claimAfk() { const sec = Math.floor((Date.now() - state.lastTick) / 1000); const gain = sec * state.afkRate; state.gold += gain; state.lastTick = Date.now(); $("afkMsg").textContent = `Đã nhận ${gain} vàng sau ${sec} giây.`; render(); }

// The game is browser-only. Keeping DOM setup behind this guard also allows
// syntax checks and non-browser tooling to load app.js without a `document`.
if (typeof document !== "undefined") {
  document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        document.querySelectorAll(".panel").forEach(p => p.classList.add("hidden"));
        $(tab.dataset.tab).classList.remove("hidden");
  }));
  $("attackBtn").addEventListener("click", attack);
  $("pullBtn").addEventListener("click", pull);
  $("claimBtn").addEventListener("click", claimAfk);
  setInterval(() => { state.gold += state.afkRate / 10; render(); }, 100);
  render();
}
