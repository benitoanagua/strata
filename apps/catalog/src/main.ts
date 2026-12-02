import { mount } from "svelte";
import App from "./App.svelte";
import "@strata-design-system/tokens/styles.css";
import "@strata-design-system/components";
import "@strata-design-system/components/styles.css";
import "@strata-design-system/prose/prose.css";
import "./styles.css";

mount(App, { target: document.getElementById("app")! });
