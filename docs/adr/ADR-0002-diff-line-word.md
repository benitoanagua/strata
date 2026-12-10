# ADR-0002: Granularidad de comparación versionada

- Estado: Aceptado
- Fecha: 2026-12-10

## Contexto

La comparación textual histórica solo etiqueta bloques completos antes/después. Para una wiki versionada, los revisores necesitan localizar líneas y palabras concretas sin interpretar HTML.

## Decisión

`strata-diff` añade `granularity="line|word|none"`. El nuevo valor por defecto es `line`; `none` reproduce el renderizado histórico. El algoritmo opera exclusivamente sobre cadenas de texto y se limita por seguridad a un máximo de 5.000 líneas por lado; al superar ese umbral se degrada a `none` y anuncia un mensaje localizado.

## Consecuencias

- Cambios de API son aditivos; las propiedades antiguas continúan disponibles.
- El comportamiento predeterminado es más informativo y debe reflejarse en changeset.
- El renderer nunca interpreta markup enviado por el host.
