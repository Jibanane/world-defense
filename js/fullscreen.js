// Le plein écran sur téléphone, et l'ajout du jeu à l'écran d'accueil. Android et iPad ont un vrai plein écran ; sur iPhone, aucun navigateur
// ne le permet à une page : il faut passer par l'écran d'accueil. Chez Apple, cette app-là a son propre stockage, d'où la partie à copier puis à coller.
const root = document.documentElement, can = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), touch = matchMedia('(pointer: coarse)').matches;
const iphone = /iPhone|iPod/.test(navigator.userAgent), apple = iphone || /iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const alone = navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches, framed = window.top !== window; // alone : déjà ouvert depuis l'écran d'accueil
const now = () => document.fullscreenElement || document.webkitFullscreenElement;
let offer = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; }); // Android peut proposer l'ajout lui-même, on garde son invitation pour le bouton

export function createFullscreen({ St, open, close, toast, ico, home, redraw }) {
  const blank = () => St.S.story === 0 && !St.S.rush && !St.S.best && St.S.heroes.length <= 3;
  const mode = () => (alone ? (apple && blank() ? 'paste' : null) : !touch ? null : can ? 'full' : iphone && !framed ? 'guide' : null);
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => redraw());
  let found = null;
  const step = (pic, t) => `<div><span>${pic}</span><p>${t}</p></div>`;
  const guide = () => {
    const last = step('<img class="px" alt="" src="images/pic-192.png" width="54" height="54">', 'Ouvre World Defense depuis ton écran d\'accueil.'), steps = apple
      ? step(ico('partage', 4), 'Appuie sur Partager, à côté de l\'adresse du site ou dans le menu « … ».') + step(ico('ajout', 4), 'Descends dans la liste et choisis l\'ajout à l\'écran d\'accueil.') + last
      : offer ? step(ico('ajout', 4), 'Appuie sur « Ajouter », et ton téléphone fait le reste.') + last
        : step(ico('menu3', 4), 'Ouvre le menu de ton navigateur, en haut ou en bas à droite.') + step(ico('ajout', 4), 'Choisis «&nbsp;Ajouter à l\'écran d\'accueil&nbsp;» ou «&nbsp;Installer&nbsp;».') + last;
    const copy = apple && !blank() ? `<p class="m">Cette app commence avec une partie vide. Copie la tienne ici, puis appuie là-bas sur «&nbsp;Reprendre ma partie&nbsp;».</p><button class="au" data-a="fscopy">${ico('bag', 1.5)}Copier ma partie</button>` : '';
    open(`<h2>Joue en plein écran</h2><p>Ajoute le jeu à ton écran d'accueil : il s'ouvre comme une app, sans la barre du navigateur.</p><div class="howto">${steps}</div>${copy}${!apple && offer ? '<div class="row"><button class="grow" data-a="close">Plus tard</button><button class="grow go" data-a="fsadd">Ajouter</button></div>' : '<button class="go" data-a="close">C\'est compris</button>'}`);
  };
  const paste = (why = '') => open(`<h2>Reprendre ma partie</h2><p>Colle le code de ta partie dans le cadre.</p><p class="m s">Pas encore de code ? Ouvre le jeu là où tu as joué, appuie sur « Aide », puis sur « Copier ma partie ».</p>${why ? `<p class="bad">${why}</p>` : ''}<textarea id="fscode" rows="3" placeholder="Ta partie copiée" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ta partie copiée"></textarea><div class="row"><button class="grow" data-a="close">Plus tard</button><button class="grow go" data-a="fspaste">Coller ma partie</button></div>`);
  return {
    guide,
    // une seule fois, sur téléphone, et jamais dans l'app elle-même
    invite: () => { if (!touch || alone || framed || St.S.seen.homescreen) return false; St.S.seen.homescreen = 1; St.save(); guide(); return true; },
    button: () => { const m = mode(); return !m ? '' : m === 'paste' ? '<button class="au" data-a="full">Reprendre ma partie</button>' : `<button data-a="full" aria-label="${now() ? 'Quitter le plein écran' : 'Plein écran'}" title="Plein écran">${ico('full', 2)}</button>`; },
    copy: () => `${blank() ? '' : `<button class="grow" data-a="fscopy">${ico('bag', 1.5)}Copier ma partie</button>`}<button class="grow" data-a="fsopen">${ico('ajout', 1.5)}Coller une partie</button>`, // dans « Aide »
    row: () => { const m = mode(); return !m || m === 'paste' ? '' : `<button data-a="full">${ico('full', 1.5)}${now() ? 'Quitter le plein écran' : 'Plein écran'}</button>${m === 'full' && !framed ? `<button data-a="fsguide">${ico('ajout', 1.5)}Ajouter à l'écran d'accueil</button>` : ''}`; },
    actions: {
      full: async () => {
        const m = mode(); if (m === 'guide') return guide(); if (m === 'paste') return paste();
        try { if (now()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }); close(); } catch { toast('Ton navigateur refuse le plein écran'); }
      },
      fsguide: guide,
      fsadd: async () => { const e = offer; offer = null; close(); try { await e.prompt(); } catch { toast('Passe par le menu de ton navigateur'); } },
      fsopen: () => paste(),
      // le code se prépare avant le bouton : sur iPhone, la copie n'est permise que pendant l'appui
      fscopy: async () => { const code = await St.exportSave(); open(`<h2>Copier ma partie</h2><p>Envoie-toi ce code. Sur l'autre appareil, appuie sur « Aide », puis sur « Coller une partie ».</p><textarea id="fscode" rows="4" readonly aria-label="Le code de ta partie">${code}</textarea><p class="m s">${code.length} caractères</p><div class="row"><button class="grow" data-a="close">Fermer</button><button class="grow go" data-a="fstake">Copier le code</button></div>`); },
      fstake: async () => { const box = document.querySelector('#fscode'); box.select(); try { await navigator.clipboard.writeText(box.value); toast('Code copié'); } catch { toast('Copie-le à la main : il est sélectionné'); } },
      fspaste: async () => {
        const box = document.querySelector('#fscode'); let code = box?.value.trim(); if (!code) try { code = (await navigator.clipboard.readText()).trim(); } catch { box?.focus(); return toast('Colle ta partie dans le cadre, puis appuie encore'); }
        found = await St.readSave(code); if (!found) return paste('Ce n\'est pas une partie copiée. Recopie le code en entier.');
        open(`<h2>Partie trouvée</h2><p>${found.heroes.length} héros, histoire ${found.story} sur 10, ${Math.round(found.gems)} gemmes.</p><p class="m">Elle remplacera ta partie normale sur cet appareil.</p><div class="row"><button class="grow" data-a="close">Annuler</button><button class="grow go" data-a="fsload">Reprendre</button></div>`);
      },
      fsload: () => { if (!found) return; if (St.importSave(found)) return; found = null; close(); home(); toast('Ta partie est là'); },
    },
  };
}
