
import { STORAGE_KEY } from '../constants/columns.js';


export function saveState(state) {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    console.error('[Storage] Failed to save state:', error);
  }
}


export function loadState() {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (serialized === null) return null;
    return JSON.parse(serialized);
  } catch (error) {
    console.error('[Storage] Failed to load state:', error);
    return null;
  }
}


export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('[Storage] Failed to clear state:', error);
  }
}
