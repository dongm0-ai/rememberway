// 2026-12-03: 요약 지도는 동선 하나. 예상 후보지는 돌아볼 곳 동선의 정거장으로 들어가고(보라 네모), 점수는 바꾸지 않는다.
import test from "node:test";
import assert from "node:assert/strict";
import { rankCandidates } from "../public/lib/priority.js";
import { tourOrderByPriority, pinHtml } from "../public/js/map.js";

test("rankCandidates: predicted 순위가 그대로 따라가고 점수는 안 바뀐다", () => {
  const r = rankCandidates([{ name: "믿음건강원", source: "memory", distance_m: 400, predicted: 0 }, { name: "달마암", source: "memory", distance_m: 90 }], [], 2000);
  const a = r.find((c) => c.name === "믿음건강원"), b = r.find((c) => c.name === "달마암");
  assert.equal(a.predicted, 0);
  assert.equal(b.predicted, null);
  assert.equal(a.score, b.score);   // 둘 다 추억 +3
});

test("tourOrderByPriority: GPS 예상 후보지 묶음(Infinity)을 먼저, 그 안에서는 순위 1위부터", () => {
  const home = { lat: 36.3084, lng: 127.4388 };
  const near = { name: "달마암", lat: 36.3082, lng: 127.4398, score: 3 };
  const p0 = { name: "믿음건강원", lat: 36.3122, lng: 127.4382, score: 3, predicted: 0 };
  const p1 = { name: "부사동정류소", lat: 36.3115, lng: 127.4365, score: 0, predicted: 1 };
  const tier = (c) => (Number.isInteger(c.predicted) ? Infinity : c.score);
  const order = tourOrderByPriority(home, [p0, p1, near], null, tier).map((c) => c.name);
  assert.deepEqual(order.slice(0, 2).sort(), ["믿음건강원", "부사동정류소"].sort());
  assert.equal(order[0], "믿음건강원");
  assert.equal(order[2], "달마암");
});

test("pinHtml: 동선 안의 예상 후보지는 보라 네모, 나머지는 파란 동그라미", () => {
  const pred = pinHtml({ name: "믿음건강원", pin: "1", predicted: 0 }, 0);
  const plain = pinHtml({ name: "달마암", pin: "2" }, 1);
  assert.match(pred, /#7b3fe4/); assert.match(pred, /border-radius:7px/);
  assert.match(plain, /#2f6fe4/); assert.match(plain, /border-radius:50%/);
  assert.doesNotMatch(pinHtml({ name: "x", pin: "·", predicted: 0 }, 0), /#7b3fe4/);   // 동선 밖 회색 점은 그대로
});
