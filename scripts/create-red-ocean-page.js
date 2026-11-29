const fs = require("fs");
const path = require("path");

const build = path.join(__dirname, "..", "build");
const title = "Red Ocean — Elzen | Guitarra jazz y flamenco";
const description =
  "Escucha Red Ocean y descubre la música de Elzen, guitarrista de Torreón con influencias de jazz y flamenco.";
const url = "https://elzenmusic.com/red-ocean";
const image = "https://elzenmusic.com/images/covers/red_ocean.jpg";
let html = fs.readFileSync(path.join(build, "index.html"), "utf8");

function replaceRequired(pattern, replacement) {
  if (!pattern.test(html)) {
    throw new Error(`Missing expected HTML tag: ${pattern}`);
  }
  html = html.replace(pattern, replacement);
}

function setMeta(attribute, name, content) {
  replaceRequired(
    new RegExp(`(<meta ${attribute}="${name}" content=")[^"]*(")`),
    `$1${content}$2`
  );
}

replaceRequired(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
replaceRequired(
  /(<link rel="canonical" href=")[^"]*(")/,
  `$1${url}$2`
);
setMeta("name", "description", description);
setMeta("property", "og:title", title);
setMeta("property", "og:description", description);
setMeta("property", "og:url", url);
setMeta("property", "og:image", image);
setMeta("name", "twitter:title", title);
setMeta("name", "twitter:description", description);
setMeta("name", "twitter:image", image);
replaceRequired(
  /<noscript>[\s\S]*?<\/noscript>/,
  `<noscript><main><h1>Red Ocean — Elzen</h1><p>${description}</p>` +
    `<p><a href="https://open.spotify.com/album/6fVTD5jVP8XBdFMfKV7rGj">Escucha Red Ocean en Spotify</a></p>` +
    `<p><a href="/website">Visita el sitio oficial de Elzen Music</a></p></main></noscript>`
);

fs.writeFileSync(path.join(build, "red-ocean.html"), html);
setMeta("name", "robots", "noindex, follow");
fs.writeFileSync(path.join(build, "spotify-gate.html"), html);
