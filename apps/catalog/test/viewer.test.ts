import { describe, expect, it } from "vitest";
import { effectiveViewport } from "../src/lib/viewer";

describe("effectiveViewport", () => {
  it("buckets measured stage widths into the shared labels", () => {
    expect(effectiveViewport(360)).toBe("mobile");
    expect(effectiveViewport(480)).toBe("mobile");
    expect(effectiveViewport(481)).toBe("tablet");
    expect(effectiveViewport(680)).toBe("tablet");
    expect(effectiveViewport(900)).toBe("tablet");
    expect(effectiveViewport(901)).toBe("desktop");
    expect(effectiveViewport(1440)).toBe("desktop");
  });
});
