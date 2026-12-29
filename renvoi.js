// Renvoie topscineastes.com vers la même page du site, sur github.io.
// Le chemin, les paramètres et l'ancre (« #cineaste/… ») sont conservés.
// « replace » : le bouton Retour ne repasse pas par ici.
(function(){
  var chemin = location.pathname;
  // Essai à l'adresse github.io de ce dépôt, avant d'y attacher le domaine.
  if(location.hostname === 'straubien.github.io') chemin = chemin.replace(/^\/[^\/]*/, '');
  if(chemin.charAt(0) !== '/') chemin = '/' + chemin;
  location.replace('https://straubien.github.io/tops-cineastes' + chemin + location.search + location.hash);
})();
