// 12/12/2026 (Watt alors) : l'ancienne adresse Cloudflare renvoie définitivement vers la nouvelle (flux podcast compris).
export async function onRequest({ request, next }) {
  const u = new URL(request.url);
  if (u.hostname.endsWith("wattelse.pages.dev"))
    return Response.redirect("https://wattalors.pages.dev" + u.pathname + u.search, 301);
  return next();
}
