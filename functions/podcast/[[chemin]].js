// 29/12/2026 : Apple Podcasts exige HEAD avec la taille et les requêtes partielles (Range) ; Cloudflare Pages ne fait ni
// l'un ni l'autre sur les fichiers statiques. Source : we/cloudflare/podcast_range.js (recopié dans le site par we/site.py).
export async function onRequest({ request, env, next }) {
  const u = new URL(request.url);
  if (!["GET", "HEAD"].includes(request.method) || !/\.(mp3|jpg|png|vtt|xml)$/.test(u.pathname)) return next();
  const r = await env.ASSETS.fetch(new Request(u.toString()));
  if (r.status !== 200) return r;
  const donnees = await r.arrayBuffer();
  const taille = donnees.byteLength;
  const entetes = new Headers(r.headers);
  entetes.delete("content-encoding");
  entetes.set("accept-ranges", "bytes");
  entetes.set("cache-control", "public, max-age=600, no-transform");
  let statut = 200, debut = 0, fin = taille - 1;
  const plage = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (plage && (plage[1] || plage[2])) {
    if (plage[1]) { debut = Number(plage[1]); if (plage[2]) fin = Math.min(Number(plage[2]), fin); }
    else debut = Math.max(taille - Number(plage[2]), 0);
    if (debut > fin) {
      entetes.set("content-range", `bytes */${taille}`);
      entetes.set("content-length", "0");
      return new Response(null, { status: 416, headers: entetes });
    }
    statut = 206;
    entetes.set("content-range", `bytes ${debut}-${fin}/${taille}`);
  }
  entetes.set("content-length", String(fin - debut + 1));
  const corps = request.method === "HEAD" ? null : donnees.slice(debut, fin + 1);
  return new Response(corps, { status: statut, headers: entetes });
}
