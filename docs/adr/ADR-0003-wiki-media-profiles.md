# ADR-0003: Perfiles de distribución Wiki, Media y Extras

- Estado: Aceptado
- Fecha: 2026-12-10

## Contexto

STRATA evolucionó como sistema genérico. MamayaWiki necesita un bundle centrado en lectura, revisión y administración de contenido; otros consumidores pueden necesitar componentes de presentación y medios. El catálogo también utiliza algunos widgets que no deben confundirse con las dependencias centrales de Wiki o Media.

## Decisión

Conservar el entrypoint raíz por compatibilidad y mantener los subpaths de distribución `./wiki` y `./media`. Cada elemento del catálogo canónico debe pertenecer exactamente a un perfil: `wiki`, `media` o `extra`.

- **Wiki:** conocimiento, navegación, formularios, revisión, procedencia, prosa, historial y auditoría.
- **Media:** componentes específicos de medios. Actualmente, Quote es el único integrante canónico.
- **Extras:** Sticky, Card, Tile, ThemeToggle, Carousel, Slideshow, Grille, Logo, Ticker, RankedList, Gallery y ViewerSettings.

Cada Extra se mantiene disponible mediante su entrypoint individual `./extras/<nombre>`. Los Extras quedan excluidos de los bundles Wiki y Media; no se requiere un bundle agregado de Extras.

ContextSwitcher es un wrapper de Select que no aporta un contrato diferenciado de gestión de contexto. Sale del catálogo canónico y del perfil Wiki. Su implementación permanece disponible en el bundle raíz por compatibilidad mientras los consumidores migran a Select o a patrones de contexto controlados por el host.

El perfil Wiki sigue siendo la entrada recomendada para MamayaWiki. La clasificación define empaquetado y responsabilidad, no autorización, persistencia, sanitización ni propiedad del dominio; esas responsabilidades siguen perteneciendo al host.

## Consecuencias

- Los tests deben comprobar la sincronización entre catálogo, perfiles y entrypoints.
- El entrypoint raíz se conserva; esta decisión no elimina sus exports existentes.
- Los bundles deben compilarse y medirse antes de afirmar reducciones de tamaño.
- Catálogo canónico actual: 102 componentes — 89 Wiki, 1 Media y 12 Extras.
- Los cambios de API pública deben acompañarse de Changesets.

## Verificación

CI debe validar formato, lint, tipos, build, pruebas unitarias y empaquetado. La inspección estática por sí sola no equivale a una verificación satisfactoria.
