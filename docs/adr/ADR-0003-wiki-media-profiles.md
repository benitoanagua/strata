# ADR-0003: Perfiles de distribución wiki y media

- Estado: Aceptado
- Fecha: 2026-12-10

## Contexto

STRATA evolucionó como sistema genérico. MamayaWiki necesita un bundle centrado en lectura, revisión y administración de contenido; los componentes multimedia siguen siendo útiles para otros consumidores.

## Decisión

Conservar todos los exports y etiquetas actuales. Introducir perfiles `wiki` y `media` en los catálogos y subrutas de distribución, con un entrypoint `./wiki` que excluya los elementos multimedia y `./media` con los elementos clasificados en dicho perfil. El entrypoint raíz mantiene compatibilidad y documenta su alcance completo.

Chat, compositor, mensaje y streaming quedan explícitamente fuera del nicho.

## Consecuencias

- Ninguna API pública existente se elimina ni renombra.
- Los bundles deben medirse y presupuestarse después de ejecutar los builds reales.
