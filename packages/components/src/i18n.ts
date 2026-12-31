import { strataLangFor, strataT } from "@strata-design-system/core";

export {
  registerStrataI18n,
  strataLangFor,
  strataT,
  en,
  es,
} from "@strata-design-system/core";
export type { StrataI18nDictionary } from "@strata-design-system/core";

/** Translate `key` for the language nearest to `el` (see core i18n docs). */
export function strataTranslate(
  el: Element | null | undefined,
  key: string,
  vars?: Record<string, string | number>,
): string {
  return strataT(key, strataLangFor(el), vars);
}
