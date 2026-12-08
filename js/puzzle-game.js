/* Personal crossword: stable letter inventory, intersecting cells, and level progression. */
document.addEventListener("DOMContentLoaded", () => {
  const root = document.querySelector("[data-crossword-game]");
  const levels = window.crosswordLevels;
  const engine = window.CrosswordEngine;
  if (!root || !levels || !engine) return;
  const $ = selector => root.querySelector(selector);
  const cards = $("[data-level-cards]"), panel = $("[data-question-panel]"), play = $("[data-crossword-play]"), done = $("[data-level-complete]"), certificate = $("[data-final-screen]");
  const heading = $("[data-level-heading]"), overallLabel = $("[data-overall-label]"), overallBar = $("[data-overall-progress]"), grid = $("[data-crossword-grid]"), tray = $("[data-letter-tray]"), clues = $("[data-clue-list]"), message = $("[data-game-message]");
  let stored = {};
  try { stored = JSON.parse(sessionStorage.getItem("elnara-crossword-progress") || "{}"); } catch { stored = {}; }
  const progress = { completed: engine.sanitizeCompleted(stored.completed, levels.length) };
  let levelIndex = 0, activeWord = null, selectedTileId = null, dragTileId = null;
  let inventory = [], answers = Object.create(null), wordDone = new Set();
  const save = () => sessionStorage.setItem("elnara-crossword-progress", JSON.stringify(progress));
  const cellKey = p => `${p.r}:${p.c}`;
  const isUnlocked = index => engine.isUnlocked(index, progress.completed);
  const cellsFor = word => [...word.answer].map((_, i) => ({ r: word.row + (word.direction === "down" ? i : 0), c: word.col + (word.direction === "across" ? i : 0) }));
  const isProtectedCell = (key, exceptWord = activeWord) => levels[levelIndex].words.some((word, index) => index !== exceptWord && wordDone.has(index) && cellsFor(word).some(cell => cellKey(cell) === key));

  function updateProgress() {
    overallLabel.textContent = `${progress.completed.length} of ${levels.length} levels`;
    overallBar.style.width = `${progress.completed.length / levels.length * 100}%`;
  }

  function renderCards() {
    cards.innerHTML = levels.map((level, index) => `<button type="button" class="level-card ${isUnlocked(index) ? "" : "is-locked"} ${progress.completed.includes(index) ? "is-complete" : ""}" data-level="${index}" ${isUnlocked(index) ? "" : "disabled"} aria-label="Level ${level.number}, ${level.title}, ${progress.completed.includes(index) ? "complete" : isUnlocked(index) ? "unlocked" : "locked"}"><span class="level-illustration" aria-hidden="true">${level.illustration}</span><span class="level-number">LEVEL ${level.number}</span><strong>${level.title}</strong><span class="level-status">${progress.completed.includes(index) ? "✓ Complete" : isUnlocked(index) ? "✦ Unlocked" : "🔒 Locked"}</span><span class="level-mini-progress"><i style="width:${progress.completed.includes(index) ? 100 : 0}%"></i></span></button>`).join("");
    cards.querySelectorAll("[data-level]").forEach(card => card.addEventListener("click", () => openQuestion(Number(card.dataset.level))));
    heading.textContent = progress.completed.length === levels.length ? "Your little world, discovered" : "Choose your next little chapter";
    updateProgress();
  }

  function openQuestion(index) {
    if (!isUnlocked(index)) return;
    levelIndex = index;
    const level = levels[index];
    cards.hidden = true;
    panel.hidden = false;
    play.hidden = true;
    done.hidden = true;
    certificate.hidden = true;
    $("[data-question-level]").textContent = `LEVEL ${level.number} · ${level.title.toUpperCase()}`;
    $("[data-question-title]").textContent = `A little question about ${index === 0 ? "my favorites" : index === 1 ? "my creative side" : "the things I collect"}…`;
    $("[data-question-intro]").textContent = level.intro;
    panel.classList.remove("question-enter");
    void panel.offsetWidth;
    panel.classList.add("question-enter");
  }

  function startLevel() {
    panel.hidden = true;
    play.hidden = false;
    play.classList.remove("character-helping");
    void play.offsetWidth;
    play.classList.add("character-helping");
    activeWord = null;
    selectedTileId = null;
    dragTileId = null;
    inventory = [];
    answers = Object.create(null);
    wordDone = new Set();
    const level = levels[levelIndex];
    $("[data-active-level]").textContent = `LEVEL ${level.number} · ${level.title}`;
    $("[data-character-caption]").textContent = "I’ll help you carry each letter into place.";
    renderClues();
    renderGrid();
    tray.replaceChildren();
    message.textContent = "Choose a clue, then move each letter into the matching cell.";
  }

  function renderClues() {
    $("[data-word-progress]").textContent = `${wordDone.size} / ${levels[levelIndex].words.length} words`;
    clues.innerHTML = levels[levelIndex].words.map((word, index) => `<button type="button" class="clue-card ${activeWord === index ? "is-active" : ""} ${wordDone.has(index) ? "is-solved" : ""}" data-word="${index}"><span>${word.direction === "across" ? "→" : "↓"} ${index + 1}</span><strong>${word.clue}</strong><small>${wordDone.has(index) ? "Solved ✦" : `${word.answer.length} letters`}</small></button>`).join("");
    clues.querySelectorAll("[data-word]").forEach(button => button.addEventListener("click", () => selectWord(Number(button.dataset.word))));
  }

  function renderGrid() {
    const occupied = new Map();
    levels[levelIndex].words.forEach((word, wordIndex) => cellsFor(word).forEach((position, letterIndex) => {
      const key = cellKey(position), cell = occupied.get(key) || { ...position, words: [] };
      cell.words.push({ wordIndex, letterIndex });
      occupied.set(key, cell);
    }));
    const coordinates = [...occupied.values()];
    const minRow = Math.min(...coordinates.map(cell => cell.r)), maxRow = Math.max(...coordinates.map(cell => cell.r));
    const minColumn = Math.min(...coordinates.map(cell => cell.c)), maxColumn = Math.max(...coordinates.map(cell => cell.c));
    grid.style.setProperty("--grid-cols", maxColumn - minColumn + 1);
    grid.style.setProperty("--grid-rows", maxRow - minRow + 1);
    grid.replaceChildren();
    for (let row = minRow; row <= maxRow; row++) for (let column = minColumn; column <= maxColumn; column++) {
      const position = occupied.get(`${row}:${column}`);
      if (!position) { const blank = document.createElement("span"); blank.className = "crossword-empty"; grid.append(blank); continue; }
      const key = cellKey(position), cell = document.createElement("button");
      cell.type = "button";
      cell.className = "crossword-cell";
      cell.dataset.cell = key;
      cell.setAttribute("role", "gridcell");
      cell.setAttribute("aria-label", `Row ${row - minRow + 1}, column ${column - minColumn + 1}${answers[key] ? `, ${answers[key]}` : ", empty"}`);
      if (position.words.some(item => item.letterIndex === 0)) cell.dataset.number = String(Math.min(...position.words.filter(item => item.letterIndex === 0).map(item => item.wordIndex + 1)));
      if (position.words.some(item => item.wordIndex === activeWord)) cell.classList.add("in-word");
      if (answers[key]) { cell.textContent = answers[key]; cell.classList.add("has-letter"); }
      cell.addEventListener("click", () => onCellClick(position));
      cell.addEventListener("dragover", event => event.preventDefault());
      cell.addEventListener("drop", event => { event.preventDefault(); if (dragTileId) putLetter(dragTileId, key); dragTileId = null; });
      grid.append(cell);
    }
  }

  function selectWord(index) {
    if (wordDone.has(index)) return;
    if (activeWord !== null && activeWord !== index && inventory.some(tile => tile.used && !tile.locked)) {
      message.textContent = "Finish this word or reset it before choosing another clue.";
      return;
    }
    activeWord = index;
    selectedTileId = null;
    const word = levels[levelIndex].words[index];
    inventory = engine.createInventory(word.answer, `level-${levelIndex + 1}-word-${index + 1}`);
    renderClues();
    renderGrid();
    renderTray();
    message.textContent = `${word.clue} Select a letter, then its highlighted cell.`;
  }

  function renderTray() {
    tray.replaceChildren();
    const shuffled = [...inventory].sort(() => Math.random() - 0.5);
    shuffled.forEach(tile => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "letter-tile";
      button.textContent = tile.letter;
      button.dataset.tileId = tile.id;
      button.draggable = true;
      button.setAttribute("aria-label", `Letter ${tile.letter}, tile ${tile.index + 1}`);
      button.addEventListener("click", () => {
        if (tile.used) return;
        selectedTileId = tile.id;
        syncTray();
        message.textContent = `${tile.letter} selected. Choose a highlighted crossword square.`;
      });
      button.addEventListener("dragstart", () => { if (!tile.used) dragTileId = tile.id; });
      button.addEventListener("dragend", () => { dragTileId = null; });
      tray.append(button);
    });
    syncTray();
  }

  function syncTray() {
    tray.querySelectorAll("[data-tile-id]").forEach(button => {
      const tile = inventory.find(item => item.id === button.dataset.tileId);
      if (!tile) return;
      button.disabled = tile.used;
      button.classList.toggle("tile-used", tile.used);
      button.classList.toggle("letter-selected", selectedTileId === tile.id && !tile.used);
      button.setAttribute("aria-pressed", String(selectedTileId === tile.id && !tile.used));
    });
  }

  function onCellClick(position) {
    if (activeWord === null) return;
    const key = cellKey(position);
    if (selectedTileId) {
      putLetter(selectedTileId, key);
      return;
    }
    if (!answers[key]) { message.textContent = "Pick an available letter first."; return; }
    const currentTile = inventory.find(tile => tile.used && tile.cellKey === key); if (isProtectedCell(key) && !currentTile) { message.textContent = "That shared letter belongs to a completed word."; return; }
    if (engine.removeTile(inventory, key, answers, isProtectedCell(key))) {
      renderGrid();
      syncTray();
      message.textContent = "Letter returned to your tray.";
    }
  }

  function putLetter(tileId, key) {
    if (activeWord === null) return;
    const word = levels[levelIndex].words[activeWord];
    const target = cellsFor(word).findIndex(position => cellKey(position) === key);
    if (target < 0) { message.textContent = "Choose a square in the highlighted word."; return; }
    if (inventory.some(tile => tile.used && tile.cellKey === key)) { message.textContent = "That crossword square already has its tile."; return; }
    const correct = engine.placeTile(inventory, tileId, word.answer[target], key, answers);
    if (!correct) {
      message.textContent = "Almost — try that letter in another square.";
      const cell = grid.querySelector(`[data-cell="${key}"]`);
      cell?.classList.add("cell-wrong");
      setTimeout(() => cell?.classList.remove("cell-wrong"), 450);
      return;
    }
    if (selectedTileId === tileId) selectedTileId = null;
    renderGrid();
    syncTray();
    message.textContent = "That letter fits beautifully.";
    if (engine.isAnswerComplete(word.answer, cellsFor(word), answers, cellKey, inventory)) message.textContent = "Word filled! Press Check answer to keep it.";
  }

  function resetWord() {
    if (activeWord === null) return;
    const word = levels[levelIndex].words[activeWord];
    cellsFor(word).forEach(position => { const key = cellKey(position); if (!isProtectedCell(key)) delete answers[key]; });
    selectedTileId = null;
    inventory = engine.createInventory(word.answer, `level-${levelIndex + 1}-word-${activeWord + 1}`);
    renderGrid();
    renderTray();
    message.textContent = "This word is clear. Its letters are available again.";
  }

  function checkWord() {
    if (activeWord === null) { message.textContent = "Choose a clue first."; return; }
    const word = levels[levelIndex].words[activeWord];
    if (!engine.isAnswerComplete(word.answer, cellsFor(word), answers, cellKey, inventory)) { message.textContent = "A few letters are still waiting for their places."; return; }
    wordDone.add(activeWord);
    activeWord = null;
    selectedTileId = null;
    $("[data-character-caption]").textContent = "We found it! One little celebration for you.";
    play.classList.remove("character-celebrate");
    void play.offsetWidth;
    play.classList.add("character-celebrate");
    renderClues();
    tray.replaceChildren();
    if (wordDone.size === levels[levelIndex].words.length) completeLevel();
    else { renderGrid(); message.textContent = "Lovely! Choose another clue to keep discovering."; }
  }

  function completeLevel() {
    if (!engine.completeLevel(progress.completed, levelIndex, levels.length)) return;
    save();
    play.hidden = true;
    renderCards();
    if (progress.completed.length === levels.length) {
      cards.hidden = true;
      done.hidden = true;
      showCertificate();
      return;
    }
    done.hidden = false;
    $("[data-complete-title]").textContent = `Level ${levels[levelIndex].number} complete!`;
    $("[data-complete-message]").textContent = levels[levelIndex].completion;
    $("[data-earned-badge]").innerHTML = `<span>${levels[levelIndex].illustration}</span>${levels[levelIndex].badge}`;
    $("[data-continue]").textContent = `CONTINUE TO LEVEL ${levelIndex + 2}`;
  }

  function showCertificate() {
    certificate.hidden = false;
    certificate.classList.remove("certificate-enter");
    void certificate.offsetWidth;
    certificate.classList.add("certificate-enter");
    $("[data-discovered-items]").innerHTML = [["✦", "Purple-themed collectible"], ["🍒", "Cherries"], ["🥭", "Mango passion fruit cocktail"], ["▤", "Book"], ["✎", "Drawing pencil"], ["✧", "Collection keepsake"]].map(item => `<div><span>${item[0]}</span><small>${item[1]}</small></div>`).join("");
    root.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  $("[data-start-level]").addEventListener("click", startLevel);
  $("[data-close-question]").addEventListener("click", () => { panel.hidden = true; cards.hidden = false; renderCards(); });
  $("[data-back-levels]").addEventListener("click", () => { activeWord = null; play.hidden = true; cards.hidden = false; renderCards(); });
  $("[data-hint]").addEventListener("click", () => {
    if (activeWord === null) {
      const next = levels[levelIndex].words.findIndex((_, index) => !wordDone.has(index));
      if (next < 0) { message.textContent = "Every clue is solved."; return; }
      selectWord(next);
    }
    const word = levels[levelIndex].words[activeWord], cells = cellsFor(word);
    const tile = inventory.find(item => !item.used && !inventory.some(placed => placed.used && placed.cellKey === cellKey(cells[item.index])));
    if (!tile) { message.textContent = "This word is ready to check."; return; }
    const target = tile.index;
    putLetter(tile.id, cellKey(cells[target]));
    message.textContent = `A little hint: ${word.answer[target]} is in square ${target + 1}.`;
  });
  $("[data-reset-word]").addEventListener("click", resetWord);
  $("[data-check-word]").addEventListener("click", checkWord);
  $("[data-continue]").addEventListener("click", () => {
    const nextIndex = levelIndex + 1;
    if (nextIndex < levels.length && progress.completed.includes(levelIndex) && isUnlocked(nextIndex)) {
      done.hidden = true;
      openQuestion(nextIndex);
    }
  });
  $("[data-print-certificate]").addEventListener("click", () => window.print());
  $("[data-replay]").addEventListener("click", () => {
    progress.completed = [];
    save();
    levelIndex = 0;
    activeWord = null;
    selectedTileId = null;
    dragTileId = null;
    inventory = [];
    answers = Object.create(null);
    wordDone = new Set();
    certificate.hidden = true;
    done.hidden = true;
    play.hidden = true;
    panel.hidden = true;
    cards.hidden = false;
    renderCards();
    root.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) { panel.hidden = true; cards.hidden = false; renderCards(); }
    if (play.hidden || activeWord === null || event.key.length !== 1 || !/^[a-z]$/i.test(event.key)) return;
    const word = levels[levelIndex].words[activeWord];
    const cells = cellsFor(word), tile = inventory.find(item => !item.used && !inventory.some(placed => placed.used && placed.cellKey === cellKey(cells[item.index])));
    if (!tile) return;
    const target = tile.index;
    if (event.key.toUpperCase() === word.answer[target]) putLetter(tile.id, cellKey(cells[target]));
    else message.textContent = "That key does not fit here yet. Try another letter.";
  });

  renderCards();
  if (progress.completed.length === levels.length) { cards.hidden = true; showCertificate(); }
});