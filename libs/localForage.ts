import localforage from "localforage";

export const lf = localforage.createInstance({
  name: "budgetbox",
  storeName: "budgets"
});

export async function saveLocalBudget(key: string, value: any) {
  await lf.setItem(key, value);
}

export async function getLocalBudget(key: string) {
  return await lf.getItem(key);
}

export async function removeLocalBudget(key: string) {
  return await lf.removeItem(key);
}
