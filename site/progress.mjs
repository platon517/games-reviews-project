export const KEY = 'game-reviews-course.progress.v1';
export function readProgress(storage, ids) {
  try {
    const data = JSON.parse(storage.getItem(KEY));
    if (data?.version !== 1 || !Array.isArray(data.completed)) return {completed: []};
    return {completed: [...new Set(data.completed.filter((id) => ids.includes(id)))]};
  } catch {
    return {completed: []};
  }
}
export function writeProgress(storage, state) {
  try {
    storage.setItem(KEY, JSON.stringify({version: 1, completed: state.completed}));
    return true;
  } catch {
    return false;
  }
}
