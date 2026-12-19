# ADR-0001: Segunda tinta para revisión de contenido

- Estado: Aceptado
- Fecha: 2026-12-10

## Contexto

STRATA conserva su lenguaje de tinta cálida sobre papel y su jerarquía editorial de serif, filetes y regla doble. MamayaWiki necesita distinguir cambios versionados, estados de revisión y fragmentos de código con rapidez. El texto general no requiere más luminosidad; los cambios sí necesitan color funcional legible.

## Decisión

Adoptar una segunda tinta cromática acotada para enlaces, selección y foco, y familias funcionales para revisión (añadido, eliminado, movido) y sintaxis. El color nunca será la única señal: cada estado de revisión se acompaña de glifo, etiqueta textual o decoración estructural. `borderSubtle` permanece reservado a divisores editoriales; `borderControl` identifica el límite interactivo de un campo/acción.

Los valores propuestos se someten al validador WCAG automatizado. Si un par falla, se corrige el token más cercano sin alterar el contraste de texto base.

## Consecuencias

- El contraste queda como contrato de build, no como revisión manual ocasional.
- La paleta diff puede ser cromática sin convertir el sistema general en arcoíris.
- Se mantienen los tokens históricos mientras existan consumidores; cualquier sustitución será aditiva y documentada.
