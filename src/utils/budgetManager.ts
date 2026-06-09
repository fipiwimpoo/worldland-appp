import { getApiSettings } from '../components/ApiSettings';

const BUDGET_KEY = 'wow_rpg_api_budget';

export function getDailyLimit(): number {
  const settings = getApiSettings();
  if (settings.usePersonalKey) return settings.dailyLimit;
  return (import.meta as any).env.VITE_DAILY_LIMIT ? parseInt((import.meta as any).env.VITE_DAILY_LIMIT) : 20;
}

export function getGeminiModel(): string {
  const settings = getApiSettings();
  if (settings.usePersonalKey) return settings.model;
  return (import.meta as any).env.VITE_GEMINI_MODEL || 'gemini-3.1-flash-lite';
}

export interface APIBudget {
  requestCountToday: number;
  requestLimitToday: number;
  lastResetDate: string;
}

export function getBudget(): APIBudget {
  const dataStr = localStorage.getItem(BUDGET_KEY);
  const today = new Date().toISOString().split('T')[0];
  const currentLimit = getDailyLimit();

  if (!dataStr) {
    const newBudget = { requestCountToday: 0, requestLimitToday: currentLimit, lastResetDate: today };
    localStorage.setItem(BUDGET_KEY, JSON.stringify(newBudget));
    return newBudget;
  }

  const data = JSON.parse(dataStr) as APIBudget;
  
  // Migration sync for limit changes
  let needsSave = false;
  
  if (data.lastResetDate !== today) {
    data.requestCountToday = 0;
    data.lastResetDate = today;
    needsSave = true;
  }
  
  if (data.requestLimitToday !== currentLimit) {
    data.requestLimitToday = currentLimit;
    needsSave = true;
  }
  
  if (needsSave) {
    localStorage.setItem(BUDGET_KEY, JSON.stringify(data));
  }

  return data;
}

export function resetBudget(): APIBudget {
  const today = new Date().toISOString().split('T')[0];
  const currentLimit = getDailyLimit();
  const newBudget = { requestCountToday: 0, requestLimitToday: currentLimit, lastResetDate: today };
  localStorage.setItem(BUDGET_KEY, JSON.stringify(newBudget));
  return newBudget;
}

export function getRawBudgetStorage(): string | null {
  return localStorage.getItem(BUDGET_KEY);
}

export function consumeBudget(): boolean {
  const budget = getBudget();
  const currentLimit = getDailyLimit();
  if (budget.requestCountToday >= currentLimit) {
    return false; // Exhausted
  }
  budget.requestCountToday += 1;
  localStorage.setItem(BUDGET_KEY, JSON.stringify(budget));
  return true;
}

export function getRemainingRequests(): number {
  const budget = getBudget();
  const currentLimit = getDailyLimit();
  return Math.max(0, currentLimit - budget.requestCountToday);
}
