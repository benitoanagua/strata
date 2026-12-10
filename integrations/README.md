# STRATA integrations

This directory contains the supported platform adapter for **ASP.NET Core MVC / Razor**.

## Supported integration

| Directory | Package                      | Target                                | Artifact                             |
| --------- | ---------------------------- | ------------------------------------- | ------------------------------------ |
| `aspnet/` | `@strata/integration-aspnet` | ASP.NET Core MVC / Razor (strict CSP) | `dist/strata-web/` and NuGet package |

The adapter consumes the published STRATA packages and produces the assets and
NuGet package required by ASP.NET Core applications. Platform-specific code
stays in `integrations/aspnet`; reusable design-system functionality belongs
in `packages/`.

See [the ASP.NET Core integration guide](aspnet/README.md).
