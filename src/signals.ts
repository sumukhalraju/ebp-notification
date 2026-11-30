import { Candle } from "./types";

export type Signal = {
  id: "sweep_low" | "sweep_high";
  label: string;
};

function bodyHigh(candle: Candle): number {
  return Math.max(candle.open, candle.close);
}

function bodyLow(candle: Candle): number {
  return Math.min(candle.open, candle.close);
}

// Close must clear the previous body, not merely the previous open.
// A bullish previous candle has its close above its open, so a close back
// above only the open is still inside that body and is not a bullish EBP.
export function evaluateSignals(previous: Candle, current: Candle): Signal[] {
  const signals: Signal[] = [];

  if (current.low < previous.low && current.close > bodyHigh(previous)) {
    signals.push({
      id: "sweep_low",
      label: "Low sweep and close above previous body"
    });
  }

  if (current.high > previous.high && current.close < bodyLow(previous)) {
    signals.push({
      id: "sweep_high",
      label: "High sweep and close below previous body"
    });
  }

  return signals;
}
