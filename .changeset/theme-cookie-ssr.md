---
"@strata-design-system/core": minor
"@strata-design-system/components": minor
"@strata-design-system/tokens": minor
"@strata-design-system/prose": minor
---

feat(theme): write strata-theme cookie alongside localStorage for SSR/Razor zero-FOUC

setStrataTheme and getStrataTheme in @strata-design-system/core now read and
write a strata-theme cookie (SameSite=Lax; Path=/; Max-Age=1year) alongside
localStorage. An ASP.NET Razor server can read the cookie on the next request
and render data-theme on html before first paint with zero FOUC and no inline script.

- setStrataTheme("dark"|"light") writes both cookie and localStorage.
- setStrataTheme("auto") deletes both so the server omits data-theme and
  prefers-color-scheme applies.
- getStrataTheme() now checks in priority: data-theme attr, cookie,
  localStorage, prefers-color-scheme.
- StrataTheme type now includes "auto" as a valid value.
- strata-theme-toggle delegates to setStrataTheme/getStrataTheme from core.
