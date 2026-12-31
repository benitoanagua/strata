---
"@strata-design-system/components": patch
---

Apply a system-wide semantic color language to STRATA. Every component that communicates a review, validation, notification or upload state now colors both its indicator and its text label with matching semantic tokens (status-success/warning/error/info), never Teal for success states. ReviewChecklist marks are now geometrically perfect circles (aspect-ratio: 1 / 1, flex-shrink: 0, box-sizing: border-box, place-items: center). NotificationItem, UploadQueue, EditorFrame, CopyField and CodeBlock status labels now match their indicator color. EditorFrame no longer uses Teal for the "saving" operation (uses info instead). No literal HEX added; all colors from existing semantic tokens.
