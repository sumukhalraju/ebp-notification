import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateSignals } from "../src/signals";
import { Candle } from "../src/types";

function candle(partial: Partial<Candle> & Pick<Candle, "open" | "high" | "low" | "close">): Candle {
  return { time: 0, ...partial };
}

describe("evaluateSignals", () => {
  it("detects a bullish EBP that sweeps the previous low and closes above the previous body", () => {
    const previous = candle({ open: 100, high: 110, low: 95, close: 102 });
    const current = candle({ open: 101, high: 108, low: 90, close: 105 });
    const signals = evaluateSignals(previous, current);
    assert.deepEqual(
      signals.map((s) => s.id),
      ["sweep_low"]
    );
  });

  it("detects a bearish EBP that sweeps the previous high and closes below the previous body", () => {
    const previous = candle({ open: 100, high: 110, low: 95, close: 102 });
    const current = candle({ open: 101, high: 120, low: 98, close: 99 });
    const signals = evaluateSignals(previous, current);
    assert.deepEqual(
      signals.map((s) => s.id),
      ["sweep_high"]
    );
  });

  it("treats the previous open as the body edge when that open is the extreme", () => {
    const bearishPrevious = candle({ open: 100, high: 110, low: 90, close: 94 });
    const bullishEbp = candle({ open: 95, high: 108, low: 88, close: 101 });
    assert.deepEqual(
      evaluateSignals(bearishPrevious, bullishEbp).map((s) => s.id),
      ["sweep_low"]
    );

    const bullishPrevious = candle({ open: 94, high: 110, low: 90, close: 100 });
    const bearishEbp = candle({ open: 99, high: 112, low: 92, close: 93 });
    assert.deepEqual(
      evaluateSignals(bullishPrevious, bearishEbp).map((s) => s.id),
      ["sweep_high"]
    );
  });

  it("rejects a sweep that only crosses the previous open and finishes inside the body", () => {
    const bullishPrevious = candle({ open: 100, high: 110, low: 95, close: 108 });
    const stillInsideBody = candle({ open: 107, high: 109, low: 90, close: 104 });
    assert.equal(evaluateSignals(bullishPrevious, stillInsideBody).length, 0);

    const bearishPrevious = candle({ open: 110, high: 112, low: 90, close: 95 });
    const stillAboveBody = candle({ open: 96, high: 120, low: 94, close: 100 });
    assert.equal(evaluateSignals(bearishPrevious, stillAboveBody).length, 0);
  });

  it("requires a strict low/high break", () => {
    const previous = candle({ open: 100, high: 110, low: 95, close: 102 });
    const equalLow = candle({ open: 101, high: 108, low: 95, close: 105 });
    const equalHigh = candle({ open: 101, high: 110, low: 98, close: 99 });
    assert.equal(evaluateSignals(previous, equalLow).length, 0);
    assert.equal(evaluateSignals(previous, equalHigh).length, 0);
  });

  it("returns no signal when price does not sweep", () => {
    const previous = candle({ open: 100, high: 110, low: 95, close: 102 });
    const current = candle({ open: 101, high: 109, low: 96, close: 103 });
    assert.equal(evaluateSignals(previous, current).length, 0);
  });

  it("lets an outside bar count only when the close clears the whole previous body", () => {
    const previous = candle({ open: 100, high: 110, low: 95, close: 102 });
    const insideBody = candle({ open: 100, high: 120, low: 80, close: 101 });
    const aboveBody = candle({ open: 100, high: 120, low: 80, close: 103 });
    const belowBody = candle({ open: 100, high: 120, low: 80, close: 99 });
    assert.equal(evaluateSignals(previous, insideBody).length, 0);
    assert.deepEqual(
      evaluateSignals(previous, aboveBody).map((s) => s.id),
      ["sweep_low"]
    );
    assert.deepEqual(
      evaluateSignals(previous, belowBody).map((s) => s.id),
      ["sweep_high"]
    );
  });
});
