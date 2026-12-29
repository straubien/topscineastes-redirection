// Transforme le site construit par Jekyll en copie de travail.
//     node preparer-copie.js <dossier du site> <date de la version, ISO>
// Appelé par .github/workflows/copier-le-site.yml.
const fs = require('node:fs');
const path = require('node:path');

const NOINDEX = '<meta name="robots" content="noindex, nofollow">';

function preparerPage(html, mention){
  let s = html
    .replace(/<meta\s+name="robots"[^>]*>\s*/gi, '')
    // « noindex » et une adresse canonique se contredisent : on garde le premier.
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    // Les visites de travail ne comptent pas dans les statistiques du site.
    .replace(/<script\s+data-goatcounter=[^>]*><\/script>\s*/gi, '');
  if(!/<head>/i.test(s) || !/<\/body>/i.test(s)) throw new Error('page sans <head> ou sans </body>');
  s = s.replace(/<head>/i, function(m){ return m + '\n' + NOINDEX; });
  const i = s.toLowerCase().lastIndexOf('</body>');
  return s.slice(0, i) + '<p style="margin:0;padding:6px;text-align:center;font:12px/1.4 sans-serif;color:#666;background:#eee">'
    + mention + '</p>\n' + s.slice(i);
}

function preparerCopie(dossier, dateVersion){
  const quand = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Paris' })
    .format(new Date(dateVersion));
  const mention = 'Copie de travail — version du site du ' + quand;
  // Propres au site officiel : plan du site, consignes et clé de Google.
  fs.readdirSync(dossier).forEach(function(f){
    if(f === 'sitemap.xml' || f === 'robots.txt' || /^google[0-9a-f]+\.html$/.test(f)) fs.rmSync(path.join(dossier, f));
  });
  const pages = fs.readdirSync(dossier).filter(function(f){ return f.endsWith('.html'); });
  ['index.html', 'admin.html', 'submit.html'].forEach(function(f){
    if(!pages.includes(f)) throw new Error(f + ' manque : la copie n’est pas publiée.');
  });
  pages.forEach(function(f){
    const chemin = path.join(dossier, f);
    fs.writeFileSync(chemin, preparerPage(fs.readFileSync(chemin, 'utf8'), mention));
  });
  fs.writeFileSync(path.join(dossier, '404.html'), '<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="UTF-8">\n' + NOINDEX
    + '\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>Page absente de la copie</title>\n</head>\n<body>\n'
    + '<p>Cette page n’existe que sur le site officiel.</p>\n<p><a href="/topscineastes-redirection/">Retour à la copie de travail</a></p>\n</body>\n</html>\n');
  return pages.length;
}

module.exports = { preparerPage, preparerCopie };
if(require.main === module) console.log(preparerCopie(process.argv[2], process.argv[3]) + ' pages préparées');
