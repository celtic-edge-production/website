// Page de maintenance, servie à la place du site pendant son build (docker/frontend-start.sh).
// Next ne tourne pas encore : une page HTML autonome reprend l'apparence de la page d'état du
// site (components/shared/status-page-view.tsx). Textes, polices et images sont lus dans
// frontend/ (répertoire courant), rien n'est à recopier ici.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const read = (file) => readFileSync(file);
const dataUrl = (file, type) => `data:${type};base64,${read(file).toString("base64")}`;

const display = dataUrl("src/fonts/caesardressing-regular.ttf", "font/ttf");
const body = dataUrl("src/fonts/lato-regular.ttf", "font/ttf");
const logo = dataUrl("public/logo.png", "image/png");
const knot = dataUrl("public/celtic-knot.svg", "image/svg+xml");

function page(locale) {
  const { Status } = JSON.parse(read(`messages/${locale}.json`));
  const { title, description } = Status.maintenance;

  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="20">
<title>${title} — Celtic Edge</title>
<style>
@font-face { font-family: Caesar; src: url(${display}); }
@font-face { font-family: Lato; src: url(${body}); }
* { box-sizing: border-box; margin: 0; }
body {
  min-height: 100svh; display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 48px 20px; text-align: center;
  background: #0d1314; color: #9aa5a0; font: 16px/1.6 Lato, sans-serif;
}
img { height: 40px; width: auto; margin-bottom: 56px; }
.code { font: 128px/1 Caesar, serif; color: #b8703f; }
h1 { margin-top: 24px; font: 400 36px/1.15 Caesar, serif; color: #ede6d6; }
p.text { margin-top: 16px; max-width: 28rem; }
.knot {
  width: 100%; max-width: 28rem; height: 24px; margin-top: 64px; opacity: .7;
  background: url(${knot}) center / auto 100% repeat-x;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent);
}
</style>
</head>
<body>
<img src="${logo}" alt="Celtic Edge">
<div class="code" aria-hidden="true">503</div>
<h1>${title}</h1>
<p class="text">${description}</p>
<div class="knot"></div>
</body>
</html>`;
}

const pages = { fr: page("fr"), en: page("en") };

createServer((request, response) => {
  const locale = /^\/en(\/|\?|$)/.test(request.url ?? "") ? "en" : "fr";
  // 503 : les moteurs de recherche repassent plus tard, et le conteneur reste « pas encore sain »
  response.writeHead(503, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "Retry-After": "120",
  });
  response.end(pages[locale]);
}).listen(Number(process.env.PORT ?? 3000), "0.0.0.0");
