// 本地存储的 key
const STORAGE_KEY = "mood_diary_entries_v2";

let currentFilters = {
  mood: "",
  weather: "",
};

function getTodayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (e) {
    console.error("读取本地心情记录失败:", e);
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function renderEntries(entries) {
  const list = document.getElementById("historyList");
  const tpl = document.getElementById("historyItemTemplate");
  list.innerHTML = "";

  if (entries.length === 0) {
    const empty = document.createElement("div");
    empty.textContent = "还没有记录，先写下今天的心情吧～";
    empty.style.fontSize = "13px";
    empty.style.color = "#777";
    list.appendChild(empty);
    return;
  }

  // 按日期倒序
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  for (const entry of sorted) {
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.querySelector(".history-date").textContent = entry.date;

    const moodText = entry.mood || "未选心情";
    const stateText = entry.state || "未选状态";
    const weatherText = entry.weather || "未选天气";
    const energyText =
      typeof entry.energy === "number" ? `${entry.energy}/10` : "未记录";

    node.querySelector(".tag-mood").textContent = `心情：${moodText}`;
    node.querySelector(".tag-state").textContent = `状态：${stateText}`;
    node.querySelector(".tag-weather").textContent = `天气：${weatherText}`;
    node.querySelector(".tag-energy").textContent = `精力：${energyText}`;

    node.querySelector(".history-note").textContent =
      entry.note && entry.note.trim() ? entry.note : "（今天什么也没写）";

    const delBtn = node.querySelector(".delete-btn");
    delBtn.addEventListener("click", () => {
      if (!confirm(`确定要删除 ${entry.date} 的记录吗？`)) return;
      const newEntries = loadEntries().filter((e) => e.date !== entry.date);
      saveEntries(newEntries);
      renderEntriesWithFilters();
    });

    list.appendChild(node);
  }
}

function setTodayDefaultDate() {
  const dateInput = document.getElementById("date");
  if (!dateInput.value) {
    dateInput.value = getTodayStr();
  }
}

function setupChipGroup(containerId, dataAttr) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.addEventListener("click", (e) => {
    const btn = e.target.closest(`button[${dataAttr}]`);
    if (!btn) return;

    Array.from(container.querySelectorAll(`button[${dataAttr}]`)).forEach((b) =>
      b.classList.remove("active")
    );
    btn.classList.add("active");
  });
}

function setupMoodButtons() {
  setupChipGroup("moodOptions", "data-mood");
}

function setupStateButtons() {
  setupChipGroup("stateOptions", "data-state");
}

function setupWeatherButtons() {
  setupChipGroup("weatherOptions", "data-weather");
}

function getSelectedMood() {
  const btn = document.querySelector("#moodOptions button.active");
  return btn ? btn.dataset.mood : "";
}

function getSelectedState() {
  const btn = document.querySelector("#stateOptions button.active");
  return btn ? btn.dataset.state : "";
}

function getSelectedWeather() {
  const btn = document.querySelector("#weatherOptions button.active");
  return btn ? btn.dataset.weather : "";
}

function setupEnergySlider() {
  const slider = document.getElementById("energy");
  const label = document.getElementById("energyLabel");
  if (!slider || !label) return;

  const sync = () => {
    label.textContent = slider.value;
  };

  slider.addEventListener("input", sync);
  sync();
}

function applyFilters(entries) {
  return entries.filter((e) => {
    if (currentFilters.mood && e.mood !== currentFilters.mood) return false;
    if (currentFilters.weather && e.weather !== currentFilters.weather)
      return false;
    return true;
  });
}

function renderEntriesWithFilters() {
  const all = loadEntries();
  const filtered = applyFilters(all);
  renderEntries(filtered);
}

function setupSaveHandler() {
  const saveBtn = document.getElementById("saveBtn");
  const dateInput = document.getElementById("date");
  const noteInput = document.getElementById("note");
  const energyInput = document.getElementById("energy");

  saveBtn.addEventListener("click", () => {
    const date = dateInput.value || getTodayStr();
    const mood = getSelectedMood();
    const state = getSelectedState();
    const weather = getSelectedWeather();
    const energy = energyInput ? Number(energyInput.value) : null;
    const note = noteInput.value.trim();

    if (!mood) {
      alert("请选择今天的心情～");
      return;
    }

    const entries = loadEntries();
    const existingIndex = entries.findIndex((e) => e.date === date);

    const newEntry = { date, mood, state, weather, energy, note };

    if (existingIndex >= 0) {
      // 覆盖当天记录
      entries[existingIndex] = newEntry;
    } else {
      entries.push(newEntry);
    }

    saveEntries(entries);
    renderEntriesWithFilters();

    // 轻微反馈
    saveBtn.textContent = "已保存 ✅";
    setTimeout(() => {
      saveBtn.textContent = "保存今天的日记";
    }, 1200);
  });
}

function setupFilterBar() {
  const moodSelect = document.getElementById("filterMood");
  const weatherSelect = document.getElementById("filterWeather");
  const clearBtn = document.getElementById("clearFilter");

  if (moodSelect) {
    moodSelect.addEventListener("change", () => {
      currentFilters.mood = moodSelect.value;
      renderEntriesWithFilters();
    });
  }

  if (weatherSelect) {
    weatherSelect.addEventListener("change", () => {
      currentFilters.weather = weatherSelect.value;
      renderEntriesWithFilters();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      currentFilters.mood = "";
      currentFilters.weather = "";
      if (moodSelect) moodSelect.value = "";
      if (weatherSelect) weatherSelect.value = "";
      renderEntriesWithFilters();
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setTodayDefaultDate();
  setupMoodButtons();
  setupStateButtons();
  setupWeatherButtons();
  setupEnergySlider();
  setupSaveHandler();
  setupFilterBar();
  renderEntriesWithFilters();
});

