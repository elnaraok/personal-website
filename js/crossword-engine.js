/* Pure crossword rules shared by the game UI and logic checks. */
window.CrosswordEngine = (() => {
  function createInventory(answer, wordId) {
    return [...answer].map((letter, index) => ({ id: `${wordId}-tile-${index + 1}`, letter, index, used: false, cellKey: null }));
  }

  function placeTile(inventory, tileId, expectedLetter, cellKey, answers) {
    const tile = inventory.find(item => item.id === tileId);
    if (!tile || tile.used || tile.letter !== expectedLetter) return false;
    if (answers[cellKey] && answers[cellKey] !== expectedLetter) return false;
    tile.used = true;
    tile.cellKey = cellKey;
    if (!answers[cellKey]) answers[cellKey] = tile.letter;
    return true;
  }

  function removeTile(inventory, cellKey, answers, preserveAnswer = false) {
    const tile = inventory.find(item => item.used && item.cellKey === cellKey);
    if (!tile) return false;
    if (!preserveAnswer) delete answers[cellKey];
    tile.used = false;
    tile.cellKey = null;
    return true;
  }

  function isAnswerComplete(answer, cells, answers, keyForCell, inventory) {
    return cells.every((cell, index) => answers[keyForCell(cell)] === answer[index])
      && inventory.every(tile => tile.used);
  }

  function sanitizeCompleted(value, count) {
    const set = new Set(Array.isArray(value) ? value.filter(index => Number.isInteger(index) && index >= 0 && index < count) : []);
    const completed = [];
    for (let index = 0; index < count && set.has(index); index++) completed.push(index);
    return completed;
  }

  function isUnlocked(index, completed) { return index === 0 || completed.includes(index - 1); }

  function completeLevel(completed, index, count) {
    if (index < 0 || index >= count || !isUnlocked(index, completed)) return false;
    if (!completed.includes(index)) completed.push(index);
    completed.sort((a, b) => a - b);
    return true;
  }

  return { createInventory, placeTile, removeTile, isAnswerComplete, sanitizeCompleted, isUnlocked, completeLevel };
})();
