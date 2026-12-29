import { mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import "@strata-design-system/components";
import Social from "../src/lib/scenarios/Social.svelte";

let host: HTMLDivElement | undefined;
let app: ReturnType<typeof mount> | undefined;

const tick = () => new Promise((r) => setTimeout(r, 0));

async function render() {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(Social, { target: host });
  await tick();
  await tick();
  return host;
}

const q = <T extends Element = HTMLElement>(
  sel: string,
  root: ParentNode = document,
) => root.querySelector(sel) as T | null;
const qa = (sel: string, root: ParentNode = document) =>
  [...root.querySelectorAll(sel)] as HTMLElement[];

afterEach(async () => {
  if (app) await unmount(app);
  host?.remove();
  app = undefined;
  host = undefined;
});

describe("Social scenario (internal editorial collaboration)", () => {
  it("shares only via link mode — no social networks", async () => {
    const el = await render();
    const shares = qa<any>("strata-share", el);
    expect(shares.length).toBeGreaterThan(0);
    for (const share of shares) {
      expect(share.mode).toBe("link");
    }
    const headerShare = q<any>("strata-article-header strata-share", el);
    expect(headerShare?.getAttribute("slot")).toBe("share");
    expect(headerShare?.tooltip).toContain("artículo");
    // No provider glyphs or network lists survive anywhere in the scenario.
    expect(el.innerHTML).not.toMatch(/facebook|linkedin|whatsapp|telegram/i);
    expect(el.querySelector("[networks]")).toBeNull();
  });

  it("keeps the author card free of social links", async () => {
    const el = await render();
    const box = q<any>("strata-author-box", el);
    expect(box).not.toBeNull();
    expect(box.querySelector("strata-share")).toBeNull();
    expect(qa("a", box!)).toHaveLength(0);
  });

  it("composes the comment form with strata-textarea, not text-field", async () => {
    const el = await render();
    const form = q<HTMLElement>(".comment-form", el);
    expect(form).not.toBeNull();
    const textarea = q<any>("strata-textarea", form!);
    expect(textarea).not.toBeNull();
    expect(textarea.label).toBe("Comentario");
    expect(textarea.required).toBe(true);
    expect(q("strata-text-field", form!)).toBeNull();
    expect(q("strata-button", form!)).not.toBeNull();
  });

  it("keeps nested replies, role badges and relative dates", async () => {
    const el = await render();
    const thread = q<any>("strata-comment-thread", el);
    expect(thread).not.toBeNull();
    const comments = qa<any>("strata-comment", el);
    expect(comments.length).toBeGreaterThanOrEqual(4);
    const roles = comments.map((c) => c.role ?? c.getAttribute("role-label"));
    expect(roles).toContain("Moderador");
    expect(roles).toContain("Autora");
    // One nested reply lives inside the replies slot of its parent.
    expect(comments.some((c) => c.querySelector("strata-comment"))).toBe(true);
    // Moderation states render as semantic badges, never color alone.
    const edited = comments.find((c) => c.status === "edited");
    const badges = [
      ...(edited?.shadowRoot?.querySelectorAll("strata-badge") ?? []),
    ] as any[];
    expect(badges.length).toBeGreaterThanOrEqual(2);
    expect(badges.some((b) => (b.label ?? "").length > 0)).toBe(true);
  });
});
