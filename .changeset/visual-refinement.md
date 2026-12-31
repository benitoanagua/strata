---
"@strata-design-system/tokens": patch
"@strata-design-system/components": patch
---

Visual refinement: `borderStrong` moves to sand.10/sandDark.10 so control boundaries meet ~3:1 contrast (validator-enforced); new `textDisabled` semantic role fixes previously unresolved `--strata-color-text-disabled` consumers; form fields, selects, copy fields, steppers, filter selects and pagination share `radius-medium` geometry with buttons; text-level links in Provenance, Annotation and RelationshipGraph unify on `accentLink`.

Follow-up: `surfaceHover` now resolves to a light Teal tint (teal.3/tealDark.3) so hover states share the interaction chromatic language; control heights migrate to `controlHeight` tokens (fields 44px→40px medium, compact 36px→32px small); Button outlined/elevated borders move to `borderStrong`; `strata-provenance` items accept an optional taxonomy `hue` (auto-derived from the relation label) rendered as a marker dot plus inked relation label, with serif titles and row hover.
