import { describe, it, expect, afterEach } from "vitest";
import "../src/elements/index.ts";

type MountedCard = HTMLElement & { updateComplete: Promise<unknown> };

async function mount(tag: string): Promise<MountedCard> {
  const el = document.createElement(tag) as MountedCard;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

function flush() {
  return new Promise((r) => setTimeout(r, 0));
}

/** Wait for MutationObserver → requestUpdate → render cycles. */
async function settle(card: { updateComplete: Promise<unknown> }) {
  await flush();
  await card.updateComplete;
  await flush();
  await card.updateComplete;
}

function mediaRegion(card: HTMLElement): Element | null {
  return card.shadowRoot?.querySelector(".strata-card__media") ?? null;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-card media region", () => {
  it("renders no media container when nothing is assigned to the media slot", async () => {
    const card = await mount("strata-card");
    card.innerHTML =
      '<div slot="header"><h3>Título</h3></div><p>Cuerpo sin imagen.</p>';
    await settle(card);

    expect(mediaRegion(card)).toBeNull();
    expect(
      card.shadowRoot?.querySelector(".strata-card__media-fallback"),
    ).toBeNull();
    // The content still renders and fills the card.
    expect(
      card.shadowRoot?.querySelector(".strata-card__content"),
    ).toBeTruthy();
    expect(card.shadowRoot?.querySelector("slot:not([name])")).toBeTruthy();
    card.remove();
  });

  it("renders the media region only when media is assigned", async () => {
    const card = await mount("strata-card");
    const body = document.createElement("p");
    body.textContent = "Cuerpo";
    card.append(body);
    document.body.appendChild(card);
    await card.updateComplete;
    expect(mediaRegion(card)).toBeNull();

    const media = document.createElement("img");
    media.slot = "media";
    media.setAttribute("src", "https://example.test/a.jpg");
    media.setAttribute("alt", "Demonstración");
    card.append(media);
    await settle(card);

    expect(mediaRegion(card)).toBeTruthy();
    expect(mediaRegion(card)?.querySelector('slot[name="media"]')).toBeTruthy();
    card.remove();
  });

  it("removes the media region when the media node is removed", async () => {
    const card = await mount("strata-card");
    const media = document.createElement("div");
    media.slot = "media";
    media.textContent = "Visual";
    card.append(media);
    document.body.appendChild(card);
    await settle(card);
    expect(mediaRegion(card)).toBeTruthy();

    media.remove();
    await settle(card);
    expect(mediaRegion(card)).toBeNull();
    card.remove();
  });

  it("shows a controlled fallback only after a real media load error", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    const media = document.createElement("img");
    media.slot = "media";
    media.setAttribute("src", "https://example.test/roto.jpg");
    media.setAttribute("alt", "Imagen rota");
    card.append(media);
    document.body.appendChild(card);
    await settle(card);

    // No fallback before the error: absence of error is not an error state.
    expect(
      mediaRegion(card)?.querySelector(".strata-card__media-fallback"),
    ).toBeNull();

    media.dispatchEvent(new Event("error"));
    await settle(card);

    const fallback = mediaRegion(card)?.querySelector(
      ".strata-card__media-fallback",
    );
    expect(fallback).toBeTruthy();
    // The slot stays mounted so the media node keeps receiving events; the
    // fallback is a visual overlay, and the image keeps its own alt text.
    expect(mediaRegion(card)?.querySelector('slot[name="media"]')).toBeTruthy();
    card.remove();
  });

  it("restores the media slot when the image loads after a failure", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    const media = document.createElement("img");
    media.slot = "media";
    media.setAttribute("src", "https://example.test/roto.jpg");
    card.append(media);
    document.body.appendChild(card);
    await settle(card);

    media.dispatchEvent(new Event("error"));
    await settle(card);
    expect(
      mediaRegion(card)?.querySelector(".strata-card__media-fallback"),
    ).toBeTruthy();

    // Simulate a successful (re)load: jsdom never sets `complete`, so mark it.
    Object.defineProperty(media, "complete", {
      value: true,
      configurable: true,
    });
    Object.defineProperty(media, "naturalWidth", {
      value: 640,
      configurable: true,
    });
    media.dispatchEvent(new Event("load"));
    await settle(card);

    expect(
      mediaRegion(card)?.querySelector(".strata-card__media-fallback"),
    ).toBeNull();
    expect(mediaRegion(card)?.querySelector('slot[name="media"]')).toBeTruthy();
    card.remove();
  });

  it("ignores load errors from images outside the media slot", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    const avatar = document.createElement("img");
    avatar.setAttribute("slot", "header");
    avatar.setAttribute("src", "https://example.test/avatar.jpg");
    const body = document.createElement("p");
    body.textContent = "Cuerpo";
    card.append(avatar, body);
    document.body.appendChild(card);
    await settle(card);

    avatar.dispatchEvent(new Event("error"));
    await settle(card);

    expect(mediaRegion(card)).toBeNull();
    expect(
      card.shadowRoot?.querySelector(".strata-card__media-fallback"),
    ).toBeNull();
    card.remove();
  });
});

describe("strata-card media ratio", () => {
  it("applies a valid media-ratio as a fixed frame", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      mediaRatio: string;
      updateComplete: Promise<unknown>;
    };
    const media = document.createElement("img");
    media.slot = "media";
    media.setAttribute("src", "https://example.test/a.jpg");
    card.append(media);
    document.body.appendChild(card);
    card.mediaRatio = "16/9";
    await card.updateComplete;

    const region = mediaRegion(card);
    expect(region?.hasAttribute("data-ratio")).toBe(true);
    expect(region?.getAttribute("style")).toContain(
      "--strata-card-media-ratio:16/9",
    );
    card.remove();
  });

  it("keeps the intrinsic ratio for auto and invalid values", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      mediaRatio: string;
      updateComplete: Promise<unknown>;
    };
    const media = document.createElement("img");
    media.slot = "media";
    media.setAttribute("src", "https://example.test/a.jpg");
    card.append(media);
    document.body.appendChild(card);
    await card.updateComplete;

    for (const value of ["auto", "wide", "16x9", "0/0"]) {
      card.mediaRatio = value;
      await card.updateComplete;
      expect(mediaRegion(card)?.hasAttribute("data-ratio")).toBe(false);
    }
    card.remove();
  });
});

describe("strata-card full-card link", () => {
  function linkOf(card: HTMLElement): HTMLAnchorElement | null {
    return (
      (card.shadowRoot?.querySelector(
        "a.strata-card__link",
      ) as HTMLAnchorElement | null) ?? null
    );
  }

  it("keeps the surface a section and nests a real anchor around the grid", async () => {
    const card = await mount("strata-card");
    card.setAttribute("url", "/articulo/1");
    const body = document.createElement("p");
    body.textContent = "Contenido";
    card.append(body);
    await card.updateComplete;

    const surface = card.shadowRoot?.querySelector(".strata-card");
    expect(surface?.tagName).toBe("SECTION");
    expect(surface?.classList.contains("strata-card--linked")).toBe(true);

    const link = linkOf(card);
    expect(link).toBeTruthy();
    expect(link?.getAttribute("href")).toBe("/articulo/1");
    // Native anchor: keyboard-focusable without extra attributes.
    expect(link?.tabIndex).toBe(0);
    card.remove();
  });

  it("renders actions outside the anchor so interactive content never nests", async () => {
    const card = await mount("strata-card");
    card.setAttribute("url", "/articulo/1");
    const actions = document.createElement("div");
    actions.setAttribute("slot", "actions");
    const button = document.createElement("button");
    button.textContent = "Guardar";
    actions.append(button);
    card.append(actions);
    await settle(card);

    const link = linkOf(card);
    // The actions slot must not be reachable from inside the anchor.
    expect(link?.querySelector('slot[name="actions"]')).toBeNull();
    const region = card.shadowRoot?.querySelector(".strata-card__actions");
    expect(region).toBeTruthy();
    expect(region?.closest("a")).toBeNull();
    expect(region?.querySelector('slot[name="actions"]')).toBeTruthy();
    card.remove();
  });

  it("keeps actions inside the content column when the card is not a link", async () => {
    const card = await mount("strata-card");
    const actions = document.createElement("div");
    actions.setAttribute("slot", "actions");
    actions.textContent = "Acciones";
    card.append(actions);
    await settle(card);

    expect(linkOf(card)).toBeNull();
    const region = card.shadowRoot?.querySelector(".strata-card__actions");
    expect(region?.closest(".strata-card__content")).toBeTruthy();
    card.remove();
  });

  it("does not render an actions region when nothing is assigned", async () => {
    const card = await mount("strata-card");
    card.setAttribute("url", "/articulo/1");
    const body = document.createElement("p");
    body.textContent = "Sin acciones";
    card.append(body);
    await card.updateComplete;

    expect(card.shadowRoot?.querySelector(".strata-card__actions")).toBeNull();
    card.remove();
  });
});

describe("strata-card orientations", () => {
  it("reflects each orientation as a distinct layout class", async () => {
    const card = (await mount("strata-card")) as HTMLElement & {
      orientation: string;
      updateComplete: Promise<unknown>;
    };
    for (const orientation of [
      "vertical",
      "horizontal",
      "horizontal-reverse",
      "media-bottom",
    ]) {
      card.orientation = orientation;
      await card.updateComplete;
      const section = card.shadowRoot?.querySelector("section, a");
      expect(
        section?.classList.contains(`strata-card--orientation-${orientation}`),
      ).toBe(true);
    }
    card.remove();
  });
});
