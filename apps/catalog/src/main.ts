import { mount } from "svelte";
import App from "./App.svelte";
import "@strata-design-system/tokens/styles.css";
import "@strata-design-system/components";
import "@strata-design-system/components/extras/tile";
import "@strata-design-system/components/extras/theme-toggle";
import "@strata-design-system/components/extras/viewer-settings";
import "@strata-design-system/components/extras/logo";
import "@strata-design-system/components/extras/grille";
import "@strata-design-system/components/extras/carousel";
import "@strata-design-system/components/extras/slideshow";
import "@strata-design-system/components/extras/card";
import "@strata-design-system/components/styles.css";
import "@strata-design-system/prose/prose.css";
import "./styles.css";

mount(App, { target: document.getElementById("app")! });
