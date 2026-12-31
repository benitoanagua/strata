<script lang="ts">
  import type { Component } from "svelte";
  import type { StrataTreeNode } from "@strata-design-system/components";
  import Controls from "./lib/PropertyControls.svelte";
  import QuickPreview from "./lib/QuickPreview.svelte";
  import { createStoryManifest } from "./stories/storyManifest";
  import EdgeHandle from "./lib/EdgeHandle.svelte";
  import AlertSnackbarDemo from "./lib/demos/AlertSnackbarDemo.svelte";
  import CodeExample from "./lib/CodeExample.svelte";
  import { deriveControls, type PropInfo } from "./lib/props";
  import {
    catalog,
    defaultsFor,
    entryById,
    type ControlValue,
  } from "./lib/componentRegistry";
  import { scenarioById } from "./lib/scenarios";
  import { initialPlaygroundValues, normalizePlaygroundValue, usesRichPreviewFixture } from "./lib/playgroundPolicy";
  import {
    buildTreeNodes,
    nodeIdForRoute,
  } from "./lib/treeData";
  import {
    canvasSurface,
    effectiveViewport,
    loadViewerPreferences,
    resolveTheme,
    saveViewerPreferences,
    type ViewerPreferences,
    type ViewerSettingsValue,
  } from "./lib/viewer";
  import {
    mountStrataElement,
    type StrataMountHandle,
  } from "./lib/renderer";
  import tokens from "@strata-design-system/tokens/tokens.json";

  type Route =
    | { kind: "component"; id: string }
    | { kind: "scenario"; id: string }
    | { kind: "foundations" };

  function parseHash(): Route {
    const hash = location.hash.replace(/^#\/?/, "");
    if (hash === "foundations") return { kind: "foundations" };
    if (hash.startsWith("scenario/")) {
      const id = hash.slice("scenario/".length);
      if (scenarioById(id)) return { kind: "scenario", id };
    }
    if (hash && entryById(hash)) return { kind: "component", id: hash };
    return { kind: "component", id: "button" };
  }

  let route = $state<Route>(parseHash());
  let search = $state("");
  let sidebarOpen = $state(false);
  let previewHost = $state<HTMLDivElement>();
  let searchField = $state<HTMLElement>();
  let propertyPopoverOpen = $state(false);

  // Viewer preferences: persisted under `strata-catalog-viewer`, never under
  // the global `strata-theme` key used by strata-theme-toggle.
  let prefs = $state<ViewerPreferences>(loadViewerPreferences());
  let systemDark = $state(false);

  const effectiveTheme = $derived(resolveTheme(prefs.theme, systemDark));
  const canvas = $derived(canvasSurface(prefs.surface, effectiveTheme));

  // The app chrome follows the theme preference on the document root; the
  // canvas surface is always scoped to the .canvas element itself.
  $effect(() => {
    const root = document.documentElement;
    if (prefs.theme === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", prefs.theme);
  });
  $effect(() => {
    const root = document.documentElement;
    if (prefs.motion === "reduced") root.setAttribute("data-motion", "reduced");
    else root.removeAttribute("data-motion");
  });
  $effect(() => {
    saveViewerPreferences(prefs);
  });
  $effect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => (systemDark = media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  });

  function onViewerChange(event: Event) {
    const value = (event as CustomEvent<{ value: ViewerSettingsValue }>)
      .detail?.value;
    if (
      !value ||
      !["system", "light", "dark"].includes(value.theme) ||
      !["auto", "light", "dark", "grid"].includes(value.surface) ||
      !["desktop", "tablet", "mobile"].includes(value.viewport) ||
      !["system", "reduced"].includes(value.motion)
    ) return;
    prefs = { ...prefs, ...value };
  }

  // The viewport preference only caps the stage width; the label on each
  // canvas reports the width the stage actually renders at, so a narrow
  // window never claims DESKTOP while showing a mobile layout.
  let viewportWidths = $state<Record<string, number>>({});
  function observeViewport(node: HTMLElement, id: string) {
    const measure = () => {
      viewportWidths[id] = node.getBoundingClientRect().width;
    };
    measure();
    if (typeof ResizeObserver === "undefined") return {};
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }
  function viewportLabel(id: string) {
    const width = viewportWidths[id];
    return (width === undefined ? prefs.viewport : effectiveViewport(width)).toUpperCase();
  }

  const foundationPalettes = [
    { name: "Sand", family: "sand", role: "Neutral surfaces" },
    { name: "Teal", family: "teal", role: "Brand and interaction" },
    { name: "Red", family: "red", role: "Error and destructive" },
    { name: "Amber", family: "amber", role: "Warnings" },
    { name: "Green", family: "green", role: "Success" },
    { name: "Blue", family: "blue", role: "Information" },
  ];
  const foundationSteps = Array.from({ length: 12 }, (_, index) => index + 1);
  const foundationThemes = ["light", "dark"];

  const kebab = (name: string) =>
    name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

  const foundationTypeScale = Object.entries(tokens.typography).map(
    ([name, spec]) => ({
      cssName: kebab(name),
      label: name,
      ...spec,
    }),
  );
  const foundationSpacing = Object.entries(tokens.spacing).map(
    ([name, px]) => ({ name, px }),
  );
  const foundationMotionDurations = Object.entries(tokens.motion);
  const foundationMotionEasings = Object.entries(tokens.ease);
  const foundationIconSizes = Object.entries(tokens.icon);
  const foundationControlHeights = Object.entries(tokens.controlHeight);
  const foundationSemanticSwatches = [
    { label: "Page", role: "surface-page" },
    { label: "Raised", role: "surface-raised" },
    { label: "Subtle", role: "surface-subtle" },
    { label: "Hover", role: "surface-hover" },
    { label: "Selected", role: "surface-selected" },
    { label: "Action", role: "action-primary" },
    { label: "Border", role: "border-subtle" },
    { label: "Focus", role: "focus-ring" },
    { label: "Overlay", role: "overlay" },
  ];
  const foundationZLayers = Object.entries(tokens.zIndex);

  let selectedEntry = $derived(
    route.kind === "component" ? entryById(route.id) : undefined,
  );
  let selectedScenario = $derived(
    route.kind === "scenario" ? scenarioById(route.id) : undefined,
  );
  // Scenarios are code-split: only the selected one is fetched.
  let ScenarioComponent = $state<Component | undefined>(undefined);
  $effect(() => {
    const scenario = selectedScenario;
    if (!scenario) {
      ScenarioComponent = undefined;
      return;
    }
    let live = true;
    scenario.load().then((m) => {
      if (live) ScenarioComponent = m.default;
    });
    return () => {
      live = false;
    };
  });

  let controls = $derived<PropInfo[]>(
    selectedEntry ? deriveControls(selectedEntry) : [],
  );
  let values = $state<Record<string, ControlValue>>({});

  const treeNodes = $derived(buildTreeNodes(search));
  const selectedNodeId = $derived(route.kind === "foundations" ? "" : nodeIdForRoute(route));

  function defaults() {
    return Object.fromEntries(
      controls.map((c) => [c.name, c.defaultValue]),
    ) as Record<string, ControlValue>;
  }

  const largeQuickViewIds = new Set([
    "card", "modal", "drawer", "popover", "tile", "data-table",
    "accordion", "carousel", "slideshow", "sticky", "grille", "author-box", "comment-thread", "article-header",
    "entry", "quote", "ticker", "gallery", "page-layout", "toc", "references",
    "article-nav", "tree", "ranked-list", "index-list", "list", "list-item",
  ]);

  function quickViewSize(entryId: string): "small" | "large" {
    return largeQuickViewIds.has(entryId) ? "large" : "small";
  }

  function quickViewDefaults() {
    const base = defaults();
    return selectedEntry && usesRichPreviewFixture(selectedEntry.id)
      ? initialPlaygroundValues(selectedEntry.id, base)
      : base;
  }

  const quickViewStories = $derived.by(() => {
    if (!selectedEntry) return [];
    return createStoryManifest(selectedEntry).map((story) => {
      // Composition stories may provide raw preview HTML (multiple elements)
      // instead of mounting a single custom element instance.
      const previewHtml = story.previewHtml;
      return {
        ...story,
        previewTagName: selectedEntry.tagName,
        previewHtml,
        props: previewHtml ? {} : presetProps(story.args),
        slotHtml: previewHtml ? undefined : (story.slotHtml ?? selectedEntry.slotHtml),
        slotContent: previewHtml
          ? undefined
          : (story.slotContent ?? selectedEntry.slotContent),
      };
    });
  });

  function presetProps(preset: Record<string, ControlValue>) {
    const next: Record<string, ControlValue> = { ...quickViewDefaults(), ...preset };
    return Object.fromEntries(
      Object.entries(next).map(([name, value]) => [
        name,
        selectedEntry
          ? normalizePlaygroundValue(selectedEntry.id, name, value)
          : value,
      ]),
    ) as Record<string, ControlValue>;
  }

  function onHashChange() {
    route = parseHash();
    sidebarOpen = false;
    propertyPopoverOpen = false;
  }

  $effect(() => {
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  });

  // Lock document scroll while the mobile drawer is open.
  $effect(() => {
    if (!sidebarOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  });

  // Reset values whenever the selection or derived controls change.
  $effect(() => {
    selectedEntry;
    controls;
    // These components open on their editorial overview stories: a bare
    // marker or empty hatnote is meaningless without article context, so
    // the composed demo is the default view. Like any selected story it
    // takes over the preview stage.
    selectedStoryId = ["cite", "references", "hatnote"].includes(
      selectedEntry?.id ?? "",
    )
      ? "default"
      : "";
    values = selectedEntry && usesRichPreviewFixture(selectedEntry.id)
      ? initialPlaygroundValues(selectedEntry.id, defaults())
      : defaults();
  });

  function updateValue(name: string, value: ControlValue) {
    const normalized = selectedEntry
      ? normalizePlaygroundValue(selectedEntry.id, name, value)
      : value;
    values = { ...values, [name]: normalized };
  }

  function resetValues() {
    values = defaults();
  }

  function closePropertyPopover() {
    propertyPopoverOpen = false;
  }

  // Mount the real element once per entry; subsequent property updates go
  // through handle.update() so the instance is never recreated.
  let previewHandle: StrataMountHandle | undefined;
  let mountedTag = "";
  let mountedStoryId = "";
  let selectedStoryId = $state("");
  let previewMountVersion = 0;

  $effect(() => {
    const entry = selectedEntry;
    const host = previewHost;
    const mountVersion = ++previewMountVersion;
    if (route.kind !== "component" || !entry || !host) {
      previewHandle?.destroy();
      previewHandle = undefined;
      mountedTag = "";
      mountedStoryId = "";
      return;
    }
    const storyProps: Record<string, unknown> = {};
    let storySlotHtml = entry.slotHtml;
    let storySlotContent = entry.slotContent;
    let storyPreviewHtml: string | undefined;
    const selectedStory = quickViewStories.find((s) => s.id === selectedStoryId);
    if (selectedStory) {
      Object.assign(storyProps, selectedStory.props);
      storySlotHtml = selectedStory.slotHtml ?? entry.slotHtml;
      storySlotContent = selectedStory.slotContent ?? entry.slotContent;
      storyPreviewHtml = selectedStory.previewHtml;
    } else {
      for (const control of controls) {
        const value = values[control.name];
        if (value !== undefined) storyProps[control.name] = value;
      }
    }

    const articleEnhancers = new Set(["toc", "reading-progress"]);
    const needsArticleFixture = articleEnhancers.has(entry.id);
    if (needsArticleFixture) storyProps.target = "#strata-catalog-article";

    const storyId = selectedStoryId || "__default";
    const isFloatingSurface = [
      "strata-modal",
      "strata-drawer",
      "strata-message-bar",
    ].includes(entry.tagName);

    if (isFloatingSurface) {
      previewHandle?.destroy();
      previewHandle = undefined;
      host.replaceChildren();
      host.style.cssText = "";
      mountedTag = entry.tagName;
      mountedStoryId = storyId;

      const launcher = document.createElement("button");
      launcher.type = "button";
      launcher.className = "preview-launch";
      launcher.textContent = `Open ${entry.name}`;
      launcher.setAttribute("aria-label", `Open ${entry.name} preview`);
      let mounting = false;

      launcher.addEventListener("click", async () => {
        if (mounting) return;
        if (previewHandle) {
          (previewHandle.element as HTMLElement & { open?: boolean }).open = true;
          return;
        }
        mounting = true;
        launcher.disabled = true;
        launcher.textContent = `Opening ${entry.name}…`;
        try {
          const handle = await mountStrataElement(host, {
            tagName: entry.tagName,
            props: { ...storyProps, open: true },
            slotHtml: storySlotHtml,
            slotContent: storySlotContent,
          });
          previewHandle = handle;
          for (const eventName of ["strata-modal-close", "strata-drawer-close", "strata-message-bar-close", "strata-popover-close"]) {
            handle.element.addEventListener(eventName, () => {
              launcher.disabled = false;
              launcher.textContent = `Open ${entry.name}`;
            });
          }
          launcher.disabled = false;
          launcher.textContent = `Open ${entry.name}`;
        } catch {
          launcher.textContent = "Preview unavailable";
          launcher.disabled = true;
        } finally {
          mounting = false;
        }
      });
      host.appendChild(launcher);
      return;
    }

    if (
      previewHandle &&
      mountedTag === entry.tagName &&
      mountedStoryId === storyId
    ) {
      previewHandle.update(storyProps);
      return;
    }
    previewHandle?.destroy();
    previewHandle = undefined;
    host.replaceChildren();
    host.style.cssText = entry.id === "sticky"
      ? "display:block;height:220px;overflow:auto;overscroll-behavior:contain;padding:0;"
      : needsArticleFixture
        ? "display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:center;gap:24px;width:100%;"
        : "";
    // The sticky demo scrolls inside the stage, so the region must be
    // keyboard reachable (WCAG scrollable-region-focusable).
    if (entry.id === "sticky") {
      host.tabIndex = 0;
      host.setAttribute("role", "region");
      host.setAttribute("aria-label", "Sticky preview scroll area");
    } else {
      host.removeAttribute("tabindex");
      host.removeAttribute("role");
      host.removeAttribute("aria-label");
    }
    if (entry.id === "sticky") {
      const leadIn = document.createElement("div");
      leadIn.textContent = "SCROLL TO TEST STICKY";
      leadIn.style.cssText = "height:100px;display:flex;align-items:center;padding:16px;color:var(--strata-color-text-secondary);font:9px var(--strata-font-mono);";
      host.appendChild(leadIn);
    }

    let article: HTMLElement | undefined;
    if (needsArticleFixture) {
      article = document.createElement("article");
      article.id = "strata-catalog-article";
      article.className = "strata-catalog-article";
      article.innerHTML = `
        <p style="font:var(--strata-type-label-small) var(--strata-font-mono);color:var(--strata-color-text-secondary);margin:0 0 12px">ARTICLE PREVIEW / 01</p>
        <h2 id="catalog-introduction">Introduction</h2>
        <p>STRATA is an editorial design system for clear, composed reading experiences. This sample article gives navigation enhancers real content to work with.</p>
        <h2 id="catalog-history">History</h2>
        <p>Readable interfaces depend on hierarchy, spacing and meaningful navigation. Section anchors make each heading directly linkable.</p>
        <h3 id="catalog-origins">Origins</h3>
        <p>Small details support the reader without competing with the text.</p>
        <h2 id="catalog-geography">Geography</h2>
        <p>A stable article measure and visible section structure help demonstrate the table of contents and reading progress.</p>
        <h2 id="catalog-culture">Culture</h2>
        <p>Editorial systems earn trust by staying out of the way. Every rule, rule line and navigation cue exists to orient the reader, never to decorate the page.</p>
        <p>When the structure is honest, the interface disappears and only the argument remains.</p>
        <h3 id="catalog-typography">Typography</h3>
        <p>A single serif voice carries the prose; headings step down in scale rather than shouting in size or color.</p>
        <h2 id="catalog-future">Future</h2>
        <p>This fixture intentionally runs long enough for the page to scroll, so scroll-spy tables of contents and reading progress indicators have a real range to report.</p>
        <p>Scroll down and watch the progress bar advance; the contents rail highlights the section you are reading.</p>
      `;
      article.style.cssText = "box-sizing:border-box;flex:1 1 420px;min-width:0;max-width:720px;padding:24px;border:1px solid var(--strata-color-border-subtle);background:var(--strata-color-surface-page);color:var(--strata-color-text-primary);";
      article.querySelectorAll("h2").forEach((heading) => {
        (heading as HTMLElement).style.cssText = "margin:18px 0 8px;font:var(--strata-type-headline-small) var(--strata-font-serif);";
      });
      article.querySelectorAll("h3").forEach((heading) => {
        (heading as HTMLElement).style.cssText = "margin:14px 0 6px;font:var(--strata-type-title-large) var(--strata-font-serif);";
      });
      article.querySelectorAll("p:not(:first-child)").forEach((paragraph) => {
        (paragraph as HTMLElement).style.cssText = "margin:0 0 14px;line-height:1.6;max-width:65ch;";
      });
      host.appendChild(article);
    }

    mountedTag = entry.tagName;
    mountedStoryId = storyId;

    // Composition stories may render raw HTML (multiple elements) rather than
    // mounting a single custom element.
    if (storyPreviewHtml) {
      host.replaceChildren();
      if (selectedStory?.shadowScope) {
        // Isolated document scope (cite numbering is root-global). The
        // wrapper needs a definite width: flex-stage children size to
        // max-content, which collapses to 0 inside shadow-slot grids.
        const scope = document.createElement("div");
        scope.style.cssText = "display:block;width:100%;min-width:0";
        host.appendChild(scope);
        scope.attachShadow({ mode: "open" }).innerHTML = storyPreviewHtml;
      } else {
        host.innerHTML = storyPreviewHtml;
      }
      return;
    }

    // Mount into the real preview host so layout-dependent components
    // (ResizeObserver, container queries and percentage sizing) measure their
    // actual dimensions on first render. A stale async mount removes only its
    // own element if the user has already navigated elsewhere.
    void mountStrataElement(host, {
      tagName: entry.tagName,
      props: storyProps,
      slotHtml: storySlotHtml,
      slotContent: storySlotContent,
    }).then((handle) => {
      if (mountVersion !== previewMountVersion) {
        handle.destroy();
        return;
      }
      previewHandle = handle;
      if (article) {
        handle.element.style.flex = entry.id === "reading-progress" ? "0 0 100%" : "0 0 220px";
        host.insertBefore(handle.element, article);
      } else if (entry.fill) {
        // Page-level components span the stage instead of shrink-wrapping
        // centered inside the flex preview area.
        handle.element.style.width = "100%";
      } else if (entry.id === "sticky") {
        const tail = document.createElement("div");
        tail.textContent = "END OF STICKY CONTAINER";
        tail.style.cssText = "height:300px;display:flex;align-items:flex-end;padding:16px;color:var(--strata-color-text-secondary);font:9px var(--strata-font-mono);";
        host.appendChild(tail);
      }
    }).catch(() => {
      if (mountVersion === previewMountVersion) {
        host.textContent = "Preview unavailable";
        host.setAttribute("role", "status");
      }
    });
  });

  function onStorySelect(storyId: string) {
    selectedStoryId = storyId;
  }

  function onTreeSelect(event: Event) {
    const detail = (
      event as CustomEvent<{ node?: StrataTreeNode }>
    ).detail;
    const href = detail?.node?.href;
    if (typeof href === "string" && href) location.hash = href;
  }

  // Variant and state exploration now use the shared Quick view row above.

  function onKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      if (propertyPopoverOpen) {
        event.preventDefault();
        closePropertyPopover();
        return;
      }
      if (sidebarOpen) {
        event.preventDefault();
        sidebarOpen = false;
        return;
      }
    }
    if (
      event.key === "/" &&
      !(event.target instanceof HTMLInputElement) &&
      !(event.target instanceof HTMLTextAreaElement) &&
      !(event.target instanceof HTMLSelectElement)
    ) {
      event.preventDefault();
      const inner = searchField?.shadowRoot?.querySelector("input");
      (inner as HTMLInputElement | null)?.focus();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<svelte:head>
  <title>
    {selectedEntry
      ? `${selectedEntry.name} — STRATA Catalog`
      : selectedScenario
        ? `${selectedScenario.name} — STRATA Catalog`
        : "STRATA Catalog"}
  </title>
</svelte:head>

<div class="app-shell" class:sidebar-open={sidebarOpen}>
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <strata-icon-button
    class="nav-toggle"
    size="small"
    icon="carbon:list-bulleted"
    label="Toggle navigation"
    expanded={sidebarOpen}
    onclick={() => (sidebarOpen = !sidebarOpen)}
  ></strata-icon-button>

  <aside class="sidebar" aria-label="Component library">
    <a class="brand" href="#/button" aria-label="STRATA component catalog">
      <span class="brand-mark">S</span>
      <span class="brand-wordmark"><strong>STRATA</strong><small>DESIGN SYSTEM</small></span>
    </a>

    <strata-search-field
      bind:this={searchField}
      class="sidebar-search"
      label="Search components"
      placeholder="Search components…"
      value={search}
      onstrata-input={(event: Event) =>
        (search = String(
          (event as CustomEvent<{ value: unknown }>).detail?.value ?? "",
        ))}
    ></strata-search-field>

    <p class="sidebar-caption">LIBRARY · {catalog.length}</p>
    <nav class="sidebar-nav" aria-label="Component navigation">
      <a class="foundations-link" href="#/foundations" aria-current={route.kind === "foundations" ? "page" : undefined}>
        <span class="foundations-link-mark">◫</span><span>Foundations</span>
      </a>
      <strata-tree
        label="Component library"
        expand-mode="single"
        empty-label={'No components match "' + search + '".'}
        nodes={JSON.stringify(treeNodes)}
        selected-ids={JSON.stringify([selectedNodeId])}
        onstrata-select={onTreeSelect}
      ></strata-tree>
    </nav>

    <div class="sidebar-bottom">
      <span class="online-dot"></span><span>Local catalog</span><span class="version">v2.5.0</span>
    </div>
  </aside>
  {#if sidebarOpen}
    <button class="sidebar-scrim" type="button" aria-label="Close navigation" onclick={() => (sidebarOpen = false)}></button>
  {/if}

  <main class="main-content">
    {#if route.kind === "foundations"}
      <header class="topbar">
        <div class="breadcrumbs">
          <span>Library</span>
          <span class="breadcrumb-divider">/</span>
          <strong>Foundations</strong>
        </div>
        <div class="topbar-meta">
          <strata-viewer-settings
            theme={prefs.theme}
            surface={prefs.surface}
            viewport={prefs.viewport}
            motion={prefs.motion}
            onstrata-change={onViewerChange}
          ></strata-viewer-settings>
          <span class="maturity maturity-beta">foundation</span>
        </div>
      </header>

      <div class="page-content foundations-page">
        <section class="page-heading">
          <div>
            <p class="eyebrow">
              DESIGN SYSTEM
              <span class="eyebrow-separator">/</span>
              FOUNDATIONS
            </p>
            <h1>Foundations<span class="heading-period">.</span></h1>
            <p class="lead">
              The visual language behind STRATA: warm neutrals, teal interaction,
              semantic color and balanced depth.
            </p>
          </div>
          <code class="element-tag">Sand · Teal</code>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-colors-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">01 / COLOR PRIMITIVES</p>
              <h2 id="foundation-colors-title">Radix color scales</h2>
            </div>
            <p>Radix Colors 3.0.0 · 12 steps · Light and Dark</p>
          </div>

          <div class="foundation-palette-grid">
            {#each foundationPalettes as palette}
              {#each foundationThemes as theme}
                <article class="foundation-palette-card">
                  <header>
                    <div>
                      <h3>{palette.name}{theme === "dark" ? " Dark" : ""}</h3>
                      <p>{palette.role}</p>
                    </div>
                    <span class="foundation-theme-label">{theme}</span>
                  </header>

                  <div class="foundation-swatches">
                    {#each foundationSteps as step}
                      <div class="foundation-swatch">
                        <div
                          class="foundation-swatch-chip"
                          style={"background: var(--strata-primitive-" + palette.family + (theme === "dark" ? "-dark" : "") + "-" + step + ")"}
                        ></div>
                        <span>{String(step).padStart(2, "0")}</span>
                      </div>
                    {/each}
                  </div>
                </article>
              {/each}
            {/each}
          </div>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-semantic-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">02 / SEMANTIC TOKENS</p>
              <h2 id="foundation-semantic-title">Surfaces and actions</h2>
            </div>
            <p>Change Viewer settings to compare themes.</p>
          </div>

          <div class="foundation-semantic-grid">
            <article
              class="foundation-semantic-card"
              style="background: var(--strata-color-surface-page); color: var(--strata-color-text-primary)"
            >
              <span class="foundation-token-label">SURFACE PAGE</span>
              <h3>Reading surface</h3>
              <p>
                Primary content canvas with high-contrast text and a warm neutral
                base.
              </p>
              <div
                class="foundation-semantic-inset"
                style="background: var(--strata-color-surface-raised); border: 1px solid var(--strata-color-border-subtle)"
              >
                Raised surface
              </div>
            </article>

            <article
              class="foundation-semantic-card"
              style="background: var(--strata-color-surface-default); color: var(--strata-color-text-primary); border: 1px solid var(--strata-color-border-subtle)"
            >
              <span class="foundation-token-label">ACTION PRIMARY</span>
              <h3>Teal interaction</h3>
              <p>
                Use the accent for primary actions, links and meaningful active
                states.
              </p>
              <button class="foundation-action">Primary action</button>
            </article>

            <article
              class="foundation-semantic-card"
              style="background: var(--strata-color-surface-default); color: var(--strata-color-text-primary); border: 1px solid var(--strata-color-border-subtle)"
            >
              <span class="foundation-token-label">FOCUS RING</span>
              <h3>Keyboard clarity</h3>
              <p>
                Focus is visible without overwhelming the selected component.
              </p>
              <button class="foundation-focus-demo">Focus treatment</button>
            </article>
          </div>

          <div class="foundation-theme-compare">
            {#each foundationThemes as theme}
              <article class="foundation-theme-panel" data-theme={theme}>
                <header>
                  <span class="foundation-token-label"
                    >{theme.toUpperCase()}</span
                  >
                  <strong>{theme === "light" ? "Paper" : "Ink"}</strong>
                </header>
                <div class="foundation-theme-swatches">
                  {#each foundationSemanticSwatches as swatch}
                    <div
                      class="foundation-theme-swatch"
                      style={"background: var(--strata-color-" +
                        swatch.role +
                        "); border: 1px solid var(--strata-color-border-subtle)"}
                    >
                      <span>{swatch.label}</span>
                    </div>
                  {/each}
                </div>
              </article>
            {/each}
          </div>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-status-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">03 / FEEDBACK</p>
              <h2 id="foundation-status-title">Functional status colors</h2>
            </div>
            <p>Color is paired with explicit meaning.</p>
          </div>

          <div class="foundation-status-grid">
            {#each [
              { name: "Error", key: "error" },
              { name: "Warning", key: "warning" },
              { name: "Success", key: "success" },
              { name: "Information", key: "info" },
            ] as status}
              <article
                class="foundation-status-card"
                style={"background: var(--strata-color-status-" + status.key + "-background); border: 1px solid var(--strata-color-status-" + status.key + "-border); color: var(--strata-color-status-" + status.key + ")"}
              >
                <span class="foundation-token-label">
                  {status.name.toUpperCase()}
                </span>
                <strong>{status.name}</strong>
                <span>Semantic feedback state</span>
              </article>
            {/each}
          </div>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-depth-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">04 / DEPTH AND GEOMETRY</p>
              <h2 id="foundation-depth-title">Balanced surfaces</h2>
            </div>
            <p>Depth supports spatial hierarchy, not decoration.</p>
          </div>

          <div class="foundation-depth-grid">
            <article class="foundation-depth-card">
              <span class="foundation-token-label">ELEVATION 0</span>
              <strong>Page</strong>
              <p>Flat editorial canvas.</p>
            </article>
            <article class="foundation-depth-card foundation-depth-card-raised">
              <span class="foundation-token-label">ELEVATION 1</span>
              <strong>Card</strong>
              <p>Subtle resting separation.</p>
            </article>
            <article class="foundation-depth-card foundation-depth-popover">
              <span class="foundation-token-label">ELEVATION 2</span>
              <strong>Popover</strong>
              <p>Floating interactive layer.</p>
            </article>
            <article class="foundation-depth-card foundation-depth-modal">
              <span class="foundation-token-label">ELEVATION 3</span>
              <strong>Modal</strong>
              <p>Highest surface priority.</p>
            </article>
          </div>

          <div class="foundation-radius-row">
            {#each ["micro", "small", "medium", "large", "hero"] as size}
              <div>
                <div
                  class="foundation-radius-sample"
                  style={"border-radius: var(--strata-radius-" + size + ")"}
                ></div>
                <span>{size}</span>
              </div>
            {/each}
          </div>

          <div class="foundation-layout-row">
            {#each Object.entries(tokens.editorial) as [name, value]}
              <div class="foundation-control-row">
                <span class="foundation-space-name">editorial-{name}</span>
                <span class="foundation-space-px">{value}px</span>
              </div>
            {/each}
          </div>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-type-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">05 / TYPOGRAPHY</p>
              <h2 id="foundation-type-title">Type scale</h2>
            </div>
            <p>Hierarchy carried by size, weight and tracking.</p>
          </div>

          <div class="foundation-type-list">
            {#each foundationTypeScale as spec}
              <div class="foundation-type-row">
                <span class="foundation-type-name">{spec.label}</span>
                <span
                  class="foundation-type-specimen"
                  style={"font: var(--strata-type-" +
                    spec.cssName +
                    ") var(--strata-font-sans); letter-spacing: var(--strata-type-" +
                    spec.cssName +
                    "-tracking)"}
                  >Ag</span
                >
                <span class="foundation-type-meta"
                  >{spec.size}px / {spec.lineHeight}px · {spec.weight} ·
                  {spec.letterSpacing}px</span
                >
              </div>
            {/each}
          </div>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-space-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">06 / SPACING</p>
              <h2 id="foundation-space-title">Space scale</h2>
            </div>
            <p>Rhythm in 4 px increments on a perceptual ramp.</p>
          </div>

          <div class="foundation-space-list">
            {#each foundationSpacing as step}
              <div class="foundation-space-row">
                <span
                  class="foundation-space-bar"
                  style={"width: var(--strata-space-" + step.name + ")"}
                ></span>
                <span class="foundation-space-name">space-{step.name}</span>
                <span class="foundation-space-px">{step.px}px</span>
              </div>
            {/each}
          </div>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-motion-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">07 / MOTION</p>
              <h2 id="foundation-motion-title">Durations and easing</h2>
            </div>
            <p>Short, purposeful transitions; reduced motion is respected.</p>
          </div>

          <div class="foundation-motion-grid">
            {#each foundationMotionDurations as [name, ms]}
              <div class="foundation-motion-card">
                <span class="foundation-token-label"
                  >{name.toUpperCase()}</span
                >
                <strong>{ms}ms</strong>
                <span class="foundation-motion-easing"
                  >var(--strata-motion-{name})</span
                >
              </div>
            {/each}
            {#each foundationMotionEasings as [name, curve]}
              <div class="foundation-motion-card">
                <span class="foundation-token-label"
                  >{name.toUpperCase()} EASE</span
                >
                <strong class="foundation-motion-curve">{curve}</strong>
                <span class="foundation-motion-easing"
                  >var(--strata-ease-{name})</span
                >
              </div>
            {/each}
          </div>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-icon-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">08 / ICONOGRAPHY</p>
              <h2 id="foundation-icon-title">Icon sizes</h2>
            </div>
            <p>
              Glyph sizes follow the component scale; touchTarget keeps a 48 px
              hit area.
            </p>
          </div>

          <div class="foundation-icon-list">
            {#each foundationIconSizes as [name, px]}
              <div class="foundation-icon-row">
                <span
                  class="foundation-icon-glyph"
                  style={"width: var(--strata-icon-" +
                    name +
                    "); height: var(--strata-icon-" +
                    name +
                    ");"}
                  aria-hidden="true"
                ></span>
                <span class="foundation-space-name">icon-{name}</span>
                <span class="foundation-space-px">{px}px</span>
              </div>
            {/each}
          </div>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-control-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">09 / CONTROL HEIGHTS</p>
              <h2 id="foundation-control-title">Shared control heights</h2>
            </div>
            <p>
              Buttons, fields and pickers share the same effective heights per
              size.
            </p>
          </div>

          <div class="foundation-control-list">
            {#each foundationControlHeights as [name, px]}
              <div class="foundation-control-row">
                <span
                  class="foundation-control-bar"
                  style={"height: var(--strata-control-height-" + name + ")"}
                ></span>
                <span class="foundation-space-name">{name}</span>
                <span class="foundation-space-px">{px}px</span>
              </div>
            {/each}
          </div>
        </section>

        <section
          class="foundation-section"
          aria-labelledby="foundation-layers-title"
        >
          <div class="foundation-section-heading">
            <div>
              <p class="eyebrow">10 / LAYERS</p>
              <h2 id="foundation-layers-title">Z-index contract</h2>
            </div>
            <p>
              Page-level stacking uses named tokens; local stacking stays inside
              components.
            </p>
          </div>

          <div class="foundation-z-list">
            {#each foundationZLayers as [name, value]}
              <div class="foundation-z-row">
                <span class="foundation-space-name">z-{name}</span>
                <span
                  class="foundation-z-track"
                  style={"width: " + Math.min(100, Number(value) / 10) + "%"}
                ></span>
                <span class="foundation-space-px">{value}</span>
              </div>
            {/each}
          </div>
        </section>

        <footer class="page-footer">
          <span>STRATA DESIGN SYSTEM</span>
          <span>SAND · TEAL · SEMANTIC COLOR · BALANCED DEPTH</span>
        </footer>
      </div>
    {:else if selectedEntry}
      {@const entry = selectedEntry}
      <header class="topbar">
        <div class="breadcrumbs">
          <span>Library</span><span class="breadcrumb-divider">/</span>
          <span>{entry.category}</span><span class="breadcrumb-divider">/</span>
          <strong>{entry.name}</strong>
        </div>
        <div class="topbar-meta">
          <strata-viewer-settings
            theme={prefs.theme}
            surface={prefs.surface}
            viewport={prefs.viewport}
            motion={prefs.motion}
            onstrata-change={onViewerChange}
          ></strata-viewer-settings>
          <span class="maturity maturity-{entry.maturity}">{entry.maturity}</span>
          <span class="topbar-divider"></span><span class="mono">{entry.tagName}</span>
        </div>
      </header>
      <EdgeHandle
        open={propertyPopoverOpen}
        onToggle={() => (propertyPopoverOpen = !propertyPopoverOpen)}
      />

      {#if propertyPopoverOpen}
        <div class="playground-popover" id="playground-properties" role="dialog" aria-label={`Playground properties for ${entry.name}`}>
          <header class="playground-popover-heading">
            <div>
              <h2 class="popover-title">Playground <span>· {entry.name}</span></h2>
            </div>
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <strata-icon-button
              size="small"
              icon="carbon:close"
              label="Close properties"
              onclick={closePropertyPopover}
            ></strata-icon-button>
          </header>
          <p class="playground-description">Changes update the preview and example instantly.</p>
          <Controls {controls} {values} onValueChange={updateValue} onReset={resetValues} />
        </div>
      {/if}

      <div class="page-content">
        <section class="page-heading">
          <div>
            <p class="eyebrow">COMPONENT <span class="eyebrow-separator">/</span> {entry.category.toUpperCase()}</p>
            <h1>{entry.name}<span class="heading-period">.</span></h1>
            <p class="lead">{entry.description}</p>
          </div>
          <code class="element-tag">{entry.tagName}</code>
        </section>

        <section class="preview-block" aria-labelledby="preview-title">
          <div class="section-toolbar">
            <div class="section-heading">
              <span class="section-mark">▣</span><h2 id="preview-title">Preview</h2>
              <span class="section-subtitle">Interactive component</span>
            </div>
          </div>
          <div class="canvas" class:canvas-grid={canvas.grid} data-theme={canvas.theme}>
            <div class="preview-viewport viewport-{prefs.viewport}" use:observeViewport={"component"}>
              <div class="canvas-labels">
                <span>PREVIEW AREA</span>
                <span class="preview-selection">
                  DEFAULT COMPONENT
                  <span>{viewportLabel("component")} / 01</span>
                </span>
              </div>
              <div class="preview-stage" bind:this={previewHost}></div>
            </div>
            <span class="canvas-footer">STRATA COMPONENT CATALOG</span>
          </div>
        </section>

        {#if entry.id === "alert"}
          <section class="preview-block" aria-labelledby="snackbar-demo-title">
            <div class="section-toolbar">
              <div class="section-heading">
                <span class="section-mark">◈</span><h2 id="snackbar-demo-title">Interactive Snackbar</h2>
                <span class="section-subtitle">Transient notification · fixed to the viewport</span>
              </div>
            </div>
            <div class="canvas" class:canvas-grid={canvas.grid} data-theme={canvas.theme}>
              <div class="preview-viewport viewport-{prefs.viewport}" use:observeViewport={"snackbar"}>
                <div class="canvas-labels">
                  <span>INTERACTIVE DEMO</span>
                  <span>{viewportLabel("snackbar")} / SNACKBAR</span>
                </div>
                <AlertSnackbarDemo />
              </div>
              <span class="canvas-footer">STRATA COMPONENT CATALOG</span>
            </div>
          </section>
        {/if}

        <section class="quick-view-gallery" aria-label="Quick view story gallery">
          <header class="quick-view-gallery-heading">
            <span class="playground-presets-label">Quick view</span>
            <span class="quick-view-gallery-count">{quickViewStories.length} stories</span>
          </header>
          <div class="quick-view-gallery-track">
            {#each quickViewStories as story (`${entry.id}:${story.id}`)}
              <QuickPreview
                id={story.id}
                label={story.title}
                group={story.group}
                tagName={story.previewTagName}
                props={story.props}
                slotHtml={story.slotHtml}
                slotContent={story.slotContent}
                previewHtml={story.previewHtml}
                size={quickViewSize(entry.id)}
                wide={story.wide || (entry.id === "carousel" && (story.id.startsWith("gap-") || story.id.startsWith("navigation-")))}
                span={story.span ?? 1}
                shadowScope={story.shadowScope}
                selected={story.id === selectedStoryId}
                onSelect={(storyId) => onStorySelect(storyId)}
              />
            {/each}
          </div>
        </section>

        <strata-tabs class="detail-tabs">
          <strata-tab slot="tabs">Properties</strata-tab>
          <strata-tab slot="tabs">API</strata-tab>
          <strata-tab slot="tabs">Examples</strata-tab>
          <strata-tab slot="tabs">Accessibility</strata-tab>

          <strata-tab-panel slot="panels">
            <div class="details-grid">
              <section class="usage-panel">
                <p class="eyebrow">IMPLEMENTATION</p>
                <h2>Native by design.</h2>
                <p>
                  This element is registered by the Lit component package. Properties are assigned
                  directly to the DOM node so boolean, numeric and typed values remain intact.
                </p>
                <div class="metadata-line"><span>TAG</span><code>{entry.tagName}</code></div>
                <div class="metadata-line"><span>PROPERTIES</span><strong>{controls.length} reactive</strong></div>
                <div class="metadata-line"><span>MATURITY</span><strong>{entry.maturity}</strong></div>
                {#if entry.notes}<div class="metadata-line"><span>NOTES</span><span>{entry.notes}</span></div>{/if}
              </section>

            </div>
          </strata-tab-panel>

          <strata-tab-panel slot="panels">
            <section class="api-panel" aria-label="API reference">
              <h2>Properties</h2>
              <table class="api-table">
                <thead><tr><th>Property</th><th>Attribute</th><th>Type</th><th>Default</th></tr></thead>
                <tbody>
                  {#each controls as c}
                    <tr>
                      <td><code>{c.name}</code></td>
                      <td><code>{c.attribute ?? "—"}</code></td>
                      <td>{c.type}{c.propertyType ? ` (${c.propertyType})` : ""}</td>
                      <td><code>{JSON.stringify(c.defaultValue)}</code></td>
                    </tr>
                  {/each}
                </tbody>
              </table>
              {#if entry.events?.length}
                <h3>Events</h3>
                <table class="api-table">
                  <thead><tr><th>Event</th><th>Detail</th><th>Description</th></tr></thead>
                  <tbody>
                    {#each entry.events as ev}
                      <tr><td><code>{ev.name}</code></td><td><code>{ev.detail ?? "—"}</code></td><td>{ev.description}</td></tr>
                    {/each}
                  </tbody>
                </table>
              {/if}
              {#if entry.slots?.length}
                <h3>Slots</h3>
                <table class="api-table">
                  <thead><tr><th>Slot</th><th>Description</th></tr></thead>
                  <tbody>
                    {#each entry.slots as s}
                      <tr><td><code>{s.name}</code></td><td>{s.description}</td></tr>
                    {/each}
                  </tbody>
                </table>
              {/if}
            </section>
          </strata-tab-panel>

          <strata-tab-panel slot="panels">
            <section class="examples-panel" aria-label="Usage examples">
              <CodeExample tagName={entry.tagName} {controls} {values} slotHtml={entry.slotHtml} slotContent={entry.slotContent} theme={effectiveTheme} />
              <div class="usage-panel">
                <p class="eyebrow">COMPOSITION</p>
                <p>
                  {#if entry.slotHtml || entry.slotContent}
                    The preview above composes the element with its default fixture. Edit the
                    controls on the Properties tab and the snippet updates live.
                  {:else}
                    This element takes no slotted content; configure it entirely through properties.
                  {/if}
                </p>
                <p class="mono-note">
                  Import once: <code>import "@strata-design-system/components";</code> — styles:
                  <code>@strata-design-system/components/styles.css</code>, tokens:{" "}
                  <code>@strata-design-system/tokens/styles.css</code>.
                </p>
              </div>
            </section>
          </strata-tab-panel>

          <strata-tab-panel slot="panels">
            <section class="a11y-panel" aria-label="Accessibility notes">
              <h2>Accessibility</h2>
              {#if entry.a11y}
                <p>{entry.a11y}</p>
              {:else}
                <p>No specific notes — the element follows STRATA base semantics.</p>
              {/if}
              <h3>Keyboard & focus</h3>
              <ul>
                <li>Interactive elements are native controls or expose button/link roles.</li>
                <li>Overlays (dialog, modal and drawer) trap focus, close on Escape and restore focus.</li>
                <li>Tabs, menus, trees and accordions support arrow-key navigation where applicable.</li>
                <li>Reduced-motion preferences are respected by animated components.</li>
              </ul>
              <h3>Testing</h3>
              <p>
                Every catalog entry is mounted by the unit suite, axe-scanned per theme and covered
                by a visual baseline where geometry matters.
              </p>
            </section>
          </strata-tab-panel>
        </strata-tabs>

        <footer class="page-footer">
          <span>STRATA DESIGN SYSTEM</span><span>SAND · TEAL · SEMANTIC COLOR · BALANCED DEPTH</span>
        </footer>
      </div>
    {:else if selectedScenario}
      {@const scenario = selectedScenario}
      <header class="topbar">
        <div class="breadcrumbs">
          <span>Scenarios</span><span class="breadcrumb-divider">/</span><strong>{scenario.name}</strong>
        </div>
        <div class="topbar-meta">
          <strata-viewer-settings
            theme={prefs.theme}
            surface={prefs.surface}
            viewport={prefs.viewport}
            motion={prefs.motion}
            onstrata-change={onViewerChange}
          ></strata-viewer-settings>
          <span class="mono">{scenario.id}</span>
        </div>
      </header>
      <div class="page-content" class:scenario-page={selectedScenario}>
        <section class="page-heading">
          <div>
            <p class="eyebrow">SCENARIO</p>
            <h1>{scenario.name}<span class="heading-period">.</span></h1>
            <p class="lead">{scenario.description}</p>
          </div>
        </section>
        <section class="preview-block" aria-labelledby="preview-title">
          <div class="section-toolbar">
            <div class="section-heading">
              <span class="section-mark">◈</span><h2 id="preview-title">Live scenario</h2>
              <span class="section-subtitle">Real components</span>
            </div>
          </div>
          <div class="canvas" class:canvas-grid={canvas.grid} data-theme={canvas.theme}>
            <div class="preview-viewport viewport-{prefs.viewport} scenario-viewport" use:observeViewport={"scenario"}>
              <div class="canvas-labels"><span>SCENARIO</span><span>{viewportLabel("scenario")}</span></div>
              <div class="preview-stage scenario-stage">
                {#if ScenarioComponent}
                  <ScenarioComponent />
                {/if}
              </div>
            </div>
            <span class="canvas-footer">STRATA COMPONENT CATALOG</span>
          </div>
        </section>
        <footer class="page-footer">
          <span>STRATA DESIGN SYSTEM</span><span>SCENARIOS USE ONLY PUBLIC APIs</span>
        </footer>
      </div>
    {/if}
  </main>
</div>
