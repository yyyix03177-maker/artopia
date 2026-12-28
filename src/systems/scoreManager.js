
let score = 0;

const completedTasks = new Set();

function updateUI() {
  const element = document.getElementById('game-score');

  if (element) {
    element.textContent = `✨ 藝術能量：${score}`;
  }
}

export function addScore(points, taskId) {

  if (taskId && completedTasks.has(taskId)) {
    return false;
  }

  if (taskId) {
    completedTasks.add(taskId);
  }

  score = Math.max(0, score + points);

  updateUI();

  return true;
}

export function spendScore(points) {

  if (points < 0 || score < points) {
    return false;
  }

  score -= points;
  updateUI();

  return true;
}

export function getScore() {
  return score;
}

export function isCompleted(taskId) {
  return completedTasks.has(taskId);
}

export function resetScore() {
  score = 0;
  completedTasks.clear();
  updateUI();
}
