/* Puzzle My Journey: pointer dragging, tap-to-select, keyboard placement, and chapter progress. */
document.addEventListener("DOMContentLoaded", () => {
  const game = document.querySelector("[data-game]"), chapters = window.siteContent && window.siteContent.chapters;
  if (!game || !chapters) return;
  const board = game.querySelector("[data-board]"), tray = game.querySelector("[data-tray]"), tabs = game.querySelector("[data-chapter-tabs]");
  const message = game.querySelector("[data-game-message]"), progress = game.querySelector("[data-progress]"), progressLabel = game.querySelector("[data-progress-label]");
  const title = game.querySelector("[data-game-chapter]"), story = game.querySelector("[data-chapter-story]"), xpEl = game.querySelector("[data-xp]"), badges = game.querySelector("[data-badges]"), completion = game.querySelector("[data-completion]");
  const icons = { book: "▤", pen: "✎", globe: "◎", code: "</>", laptop: "▣", spark: "✦", star: "★", moon: "☾", rocket: "↗" };
  let activeChapter = 0, unlocked = 0, xp = 0, placed = [], selected = null, drag = null, earned = [];
  const shuffle = array => { for (let i = array.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [array[i], array[j]] = [array[j], array[i]]; } return array; };
  function renderTabs() {
    tabs.innerHTML = chapters.map((chapter, i) => `<button class="chapter-tab ${i === activeChapter ? "current" : ""} ${i > unlocked ? "locked" : ""}" type="button" data-tab="${i}" ${i > unlocked ? "disabled" : ""} aria-current="${i === activeChapter ? "step" : "false"}"><span>${i <= unlocked ? "✦" : "🔒"}</span> Chapter ${i + 1}</button>`).join("");
    tabs.querySelectorAll("[data-tab]").forEach(btn => btn.addEventListener("click", () => { if (+btn.dataset.tab <= unlocked) { activeChapter = +btn.dataset.tab; renderChapter(); } }));
  }
  function renderBadges() { badges.innerHTML = earned.map((name, i) => `<span class="badge ${i === earned.length - 1 ? "badge-new" : ""}">✧ ${name}</span>`).join("") || "<span class=badge-placeholder>Your badges will appear here ✧</span>"; }
  function renderChapter() {
    const chapter = chapters[activeChapter]; placed = []; selected = null; completion.hidden = true;
    title.textContent = chapter.title; story.textContent = chapter.story; renderTabs();
    board.innerHTML = chapter.symbols.map((symbol, i) => `<button class="puzzle-slot" type="button" data-slot="${i}" aria-label="Empty puzzle spot ${i + 1}"><span class="slot-number">${i + 1}</span></button>`).join("");
    tray.innerHTML = "";
    shuffle(chapter.symbols.map((symbol, i) => ({ symbol, answer: i }))).forEach(piece => {
      const button = document.createElement("button"); button.type = "button"; button.className = "puzzle-piece"; button.dataset.answer = piece.answer; button.setAttribute("aria-label", `Puzzle piece ${piece.answer + 1}: ${piece.symbol}`);
      button.innerHTML = `<span class="piece-icon">${icons[piece.symbol]}</span><span class="piece-word">${piece.symbol}</span>`; tray.append(button);
    });
    board.querySelectorAll("[data-slot]").forEach(slot => { slot.addEventListener("click", () => placeSelected(+slot.dataset.slot)); slot.addEventListener("pointerup", e => { if (drag) { e.preventDefault(); const p = drag; drag = null; place(p, +slot.dataset.slot); } }); });
    tray.querySelectorAll(".puzzle-piece").forEach(piece => {
      piece.addEventListener("click", () => { if (!piece.classList.contains("placed")) { tray.querySelectorAll(".selected").forEach(p => p.classList.remove("selected")); piece.classList.add("selected"); selected = piece; message.textContent = `Piece selected. Choose spot ${+piece.dataset.answer + 1} or drag it there.`; } });
      piece.addEventListener("pointerdown", e => { if (piece.classList.contains("placed")) return; drag = piece; selected = piece; piece.classList.add("dragging"); piece.setPointerCapture(e.pointerId); });
      piece.addEventListener("pointerup", e => { if (!drag) return; const p = drag; drag = null; p.classList.remove("dragging"); const target = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-slot]"); if (target && board.contains(target)) place(p, +target.dataset.slot); else if (e.target === p || p.contains(e.target)) { p.click(); } });
      piece.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selected = piece; piece.classList.add("selected"); message.textContent = `Piece selected. Press Tab to a spot, then Enter to place.`; } });
    });
    updateProgress(); message.textContent = "Choose a puzzle piece to begin.";
  }
  function placeSelected(slot) { if (selected) place(selected, slot); }
  function place(piece, slotIndex) {
    if (!piece || piece.classList.contains("placed")) return;
    const slot = board.querySelector(`[data-slot="${slotIndex}"]`), answer = +piece.dataset.answer;
    if (slot.classList.contains("filled")) { message.textContent = "That spot already has a piece. Try an empty one."; slot.classList.add("wrong"); setTimeout(() => slot.classList.remove("wrong"), 500); return; }
    if (answer !== slotIndex) { message.textContent = "Not quite — that piece belongs in another spot. Try again!"; slot.classList.add("wrong"); piece.classList.add("wrong"); setTimeout(() => { slot.classList.remove("wrong"); piece.classList.remove("wrong"); }, 550); return; }
    slot.classList.add("filled", "correct-pop"); slot.innerHTML = `<span class="piece-icon">${icons[chapters[activeChapter].symbols[answer]]}</span><span class="piece-word">${chapters[activeChapter].symbols[answer]}</span>`; slot.setAttribute("aria-label", `Completed puzzle spot ${slotIndex + 1}`);
    piece.classList.add("placed"); piece.disabled = true; piece.classList.remove("selected"); selected = null; placed.push(slotIndex); xp += 10; xpEl.textContent = xp;
    message.textContent = placed.length === 3 ? "Lovely! Chapter complete — your next chapter is ready." : "That fits perfectly! One more little piece.";
    updateProgress();
    if (placed.length === 3) { if (!earned.includes(chapters[activeChapter].badge)) earned.push(chapters[activeChapter].badge); renderBadges(); if (activeChapter < chapters.length - 1) unlocked = Math.max(unlocked, activeChapter + 1); renderTabs(); if (activeChapter === chapters.length - 1) completion.hidden = false; }
  }
  function updateProgress() { const n = placed.length; progress.style.width = `${n / 3 * 100}%`; progressLabel.textContent = `${n} / 3 pieces`; }
  game.querySelector("[data-restart]").addEventListener("click", () => { activeChapter = 0; unlocked = 0; xp = 0; earned = []; xpEl.textContent = "0"; renderBadges(); renderChapter(); });
  renderBadges(); renderChapter();
});
