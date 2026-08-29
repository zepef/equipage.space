(function () {
  // ?lang=fr|en → page équivalente. Vercel le fait déjà côté serveur ; ceci couvre l'aperçu local.
  var q = new URLSearchParams(location.search).get("lang");
  if (q) {
    var alt = document.querySelector('link[rel="alternate"][hreflang="' + q + '"]');
    if (alt) {
      var target = new URL(alt.href).pathname;
      if (target !== location.pathname) location.replace(target);
      else history.replaceState(null, "", location.pathname);
    }
  }

  // Maquette : le formulaire n'envoie rien, il accuse réception côté client.
  var form = document.querySelector("form[data-bord]");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var recu = document.getElementById("bord-recu");
    form.hidden = true;
    recu.hidden = false;
    recu.focus();
  });
})();
