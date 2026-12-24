// Next 15 can pass a percent-encoded path segment to server components.
// Static generation may already supply the literal Notion value (e.g. "100%").
export function routeParam(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
