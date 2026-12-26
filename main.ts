// Deterministic BotArena bidding strategy.
// Note: pass when no valid profitable bid exists (size over capacity, or
// ceiling at/below cost 3/unit) or when ceiling-per-unit is thin while
// capacity is scarce. Otherwise bid cost plus a share of the margin that
// shrinks for high ceiling-per-unit orders, so good orders are won cheaply
// and mediocre ones only consume capacity when well paid. Pure function of
// the moment line: no randomness, clock, or state between lines.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

function bid(order: number, size: number, ceiling: number, capacity: number, seat: number): string {
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) return "pass";
  const ordersLeft = 31 - order;
  const capacityPerOrder = capacity / Math.max(1, ordersLeft);
  const perUnit = ceiling / size;
  if (perUnit < 4.5 && capacityPerOrder < 1.5) return "pass";
  const quality = perUnit >= 7 ? 0.1 : perUnit >= 5.5 ? 0.25 : 0.45;
  const share = capacityPerOrder >= 2 ? quality / 2 : quality;
  const price = cost + Math.max(1, Math.floor((ceiling - cost) * share));
  return String(Math.min(ceiling, Math.max(cost + 1, price)));
}

const file = readdirSync("/input").find((f) => f.endsWith(".in")) ?? readdirSync("/input")[0];
const text = readFileSync("/input/" + file, "utf8");
const lines = text.split("\n").filter((l) => l.trim() !== "");
const n = Number(lines[0]);
const out: string[] = [];
for (let i = 1; i <= n; i++) {
  const [order, size, ceiling, capacity, seat] = lines[i].trim().split(/\s+/).map(Number);
  out.push(bid(order, size, ceiling, capacity, seat));
}
mkdirSync("/output", { recursive: true });
writeFileSync("/output/" + file.replace(/\.in$/, ".out"), out.join("\n") + "\n");
