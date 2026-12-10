export function currency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

export function makeId() {
  return Date.now().toString() +
    Math.random().toString(16).slice(2);
}
