export function emitValueEvent<T>(
  target: EventTarget,
  type: "strata-input" | "strata-change",
  value: T,
): void {
  target.dispatchEvent(
    new CustomEvent(type, {
      bubbles: true,
      composed: true,
      detail: { value },
    }),
  );
}

/**
 * Emits a STRATA event under its canonical `strata-`-prefixed name plus the
 * legacy unprefixed alias, so consumers migrating to the prefixed contract
 * keep working during the `next` prerelease line.
 *
 * Names already starting with `strata-` are emitted once. For cancelable
 * events both dispatches are cancelable; the return value is `false` when
 * either listener called `preventDefault()`.
 */
export function emitStrataEvent(
  target: EventTarget,
  name: string,
  init: { detail?: unknown; cancelable?: boolean } = {},
): boolean {
  const canonical = name.startsWith("strata-") ? name : `strata-${name}`;
  const options = {
    bubbles: true,
    composed: true,
    detail: init.detail,
    cancelable: init.cancelable === true,
  };
  let allowed = target.dispatchEvent(new CustomEvent(canonical, options));
  if (canonical !== name) {
    allowed = target.dispatchEvent(new CustomEvent(name, options)) && allowed;
  }
  return allowed;
}
