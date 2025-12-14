const ADMIN_CODE = "1234"; // change this

// ---------- STORAGE ----------
function get(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function set(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------- ADMIN ----------
function addName() {
  const adminCode = document.getElementById("adminCode");
  const nameInput = document.getElementById("nameInput");
  const adminMsg = document.getElementById("adminMsg");

  if (!adminCode || adminCode.value !== ADMIN_CODE) return;

  const name = nameInput.value.trim();
  if (!name) return;

  const names = get("names");

  if (names.includes(name)) {
    adminMsg.textContent = "⚠ Name already exists";
    return;
  }

  names.push(name);
  set("names", names);

  nameInput.value = "";
  adminMsg.textContent = `✅ Added: ${name}`;
  updateRemaining();
}

function resetAll() {
  const adminCode = document.getElementById("adminCode");
  if (!adminCode || adminCode.value !== ADMIN_CODE) return;

  localStorage.clear();
  alert("All data reset");
}

function exportResults() {
  const adminCode = document.getElementById("adminCode");
  if (!adminCode || adminCode.value !== ADMIN_CODE) return;

  const results = get("results");
  if (!results.length) {
    alert("No results yet");
    return;
  }

  const csv = "Giver,Receiver\n" +
    results.map(r => `${r.giver},${r.receiver}`).join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "secret-draw-results.csv";
  a.click();
  URL.revokeObjectURL(url);
}

// ---------- PARTICIPANT ----------
function drawName() {
  const playerInput = document.getElementById("playerName");
  const drawBtn = document.getElementById("drawBtn");
  const resultEl = document.getElementById("result");

  if (!playerInput || !drawBtn || !resultEl) return;

  const playerName = playerInput.value.trim();

  if (!playerName) {
    resultEl.textContent = "❌ Please enter your name";
    return;
  }

  if (localStorage.getItem("hasDrawn")) {
    resultEl.textContent = "❌ You already drew a name";
    drawBtn.disabled = true;
    return;
  }

  let names = get("names");

  if (!names.includes(playerName)) {
    resultEl.textContent = "❌ Your name is not in the list";
    return;
  }

  // Remove own name from draw pool
  const availableNames = names.filter(n => n !== playerName);

  if (availableNames.length === 0) {
    resultEl.textContent = "❌ No valid names to draw";
    return;
  }

  const randomIndex = Math.floor(Math.random() * availableNames.length);
  const picked = availableNames[randomIndex];

  // Remove picked name from global list
  names = names.filter(n => n !== picked);
  set("names", names);

  // Save result
  const results = get("results");
  results.push({ giver: playerName, receiver: picked });
  set("results", results);

  localStorage.setItem("hasDrawn", "true");

  resultEl.textContent = `🎉 You got: ${picked}`;
  drawBtn.disabled = true;
  updateRemaining();
}

// ---------- UI ----------
function updateRemaining() {
  const remaining = document.getElementById("remaining");
  if (remaining) {
    remaining.textContent = `Remaining names: ${get("names").length}`;
  }
}

// ---------- INIT ----------
document.addEventListener("DOMContentLoaded", () => {
  const drawBtn = document.getElementById("drawBtn");
  const result = document.getElementById("result");

  if (localStorage.getItem("hasDrawn") && drawBtn && result) {
    drawBtn.disabled = true;
    result.textContent = "✔ You already drew a name";
  }

  updateRemaining();
});
