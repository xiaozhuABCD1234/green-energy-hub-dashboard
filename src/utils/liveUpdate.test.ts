import { afterEach, describe, expect, it, vi } from "vitest";
import { createBoundedInterval } from "./liveUpdate";

afterEach(() => vi.useRealTimers());

describe("createBoundedInterval", () => {
  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    "uses a safe fallback instead of a 0ms loop for %s",
    (invalidDelay) => {
      vi.useFakeTimers();
      const callback = vi.fn();
      const stop = createBoundedInterval(callback, invalidDelay);

      vi.advanceTimersByTime(999);
      expect(callback).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(callback).toHaveBeenCalledTimes(1);
      stop();
    },
  );
});
