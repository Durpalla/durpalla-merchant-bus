/** A local HTTP preview can run a production Next build. Never relax cookies for a remote gateway. */
export function secureCookies() {
  const api = process.env.API_BASE_URL ?? "";
  const localApi = /^http:\/\/(?:localhost|127\.0\.0\.1|apigw\.durpalla\.site)(?::\d+)?\/?$/.test(api);
  return !(localApi && (process.env.NODE_ENV === "development" || process.env.STOREFRONT_LOCAL_HTTP === "1"));
}
