// Le plein écran sur téléphone. Android et iPad : un bouton suffit. iPhone : aucun navigateur ne le permet à une page,
// il faut ajouter le jeu à l'écran d'accueil. Cette app-là a son propre stockage, d'où la partie à copier puis à coller.
const root = document.documentElement, can = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), touch = matchMedia('(pointer: coarse)').matches, iphone = /iPhone|iPod/.test(navigator.userAgent);
const alone = navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches, framed = window.top !== window; // alone : déjà ouvert depuis l'écran d'accueil
const now = () => document.fullscreenElement || document.webkitFullscreenElement;

export function createFullscreen({ St, open, close, toast, ico, home, redraw }) {
  const blank = () => St.S.story === 0 && !St.S.rush && !St.S.best && St.S.heroes.length <= 3;
  const mode = () => (alone ? (iphone && blank() ? 'paste' : null) : !touch ? null : can ? 'full' : iphone && !framed ? 'guide' : null);
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => redraw());
  let found = null;
  const guide = () => open(`<h2>Plein écran sur iPhone</h2><ol class="steps"><li>Copie ta partie avec ce bouton.<button class="au" data-a="fscopy">${ico('bag', 1.5)}Copier ma partie</button></li><li>Appuie sur Partager, dans la barre de ton navigateur, puis choisis l'ajout à l'écran d'accueil.</li><li>Ouvre World Defense depuis ton écran d'accueil et appuie sur « Reprendre ma partie ».</li></ol><p class="m s">Les iPhone n'autorisent pas le plein écran dans une page : le jeu s'affiche en entier seulement depuis l'écran d'accueil.</p><button class="go" data-a="close">C'est compris</button>`);
  const paste = (why = '') => open(`<h2>Reprendre ma partie</h2><p>Appuie sur « Coller ma partie ».</p><p class="m s">Pas encore copiée ? Ouvre le jeu dans ton navigateur, appuie sur le bouton plein écran, puis sur « Copier ma partie ».</p>${why ? `<p class="bad">${why}</p>` : ''}<textarea id="fscode" rows="3" placeholder="Ta partie copiée" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ta partie copiée"></textarea><div class="row"><button class="grow" data-a="close">Plus tard</button><button class="grow go" data-a="fspaste">Coller ma partie</button></div>`);
  return {
    button: () => { const m = mode(); return !m ? '' : m === 'paste' ? `<button class="au" data-a="full">Reprendre ma partie</button>` : `<button data-a="full" aria-label="${now() ? 'Quitter le plein écran' : 'Plein écran'}" title="Plein écran">${ico('full', 2)}</button>`; },
    row: () => { const m = mode(); return m && m !== 'paste' ? `<button data-a="full">${ico('full', 1.5)}${now() ? 'Quitter le plein écran' : 'Plein écran'}</button>` : ''; },
    actions: {
      full: async () => {
        const m = mode(); if (m === 'guide') return guide(); if (m === 'paste') return paste();
        try { if (now()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }); close(); } catch { toast('Ton navigateur refuse le plein écran'); }
      },
      fscopy: async () => { try { await navigator.clipboard.writeText(St.exportSave()); toast('Partie copiée'); } catch { toast('La copie a été refusée par le navigateur'); } },
      fspaste: async () => {
        const box = document.querySelector('#fscode'); let code = box?.value.trim(); if (!code) try { code = (await navigator.clipboard.readText()).trim(); } catch { box?.focus(); return toast('Colle ta partie dans le cadre, puis appuie encore'); }
        found = St.readSave(code); if (!found) return paste('Ce n\'est pas une partie copiée. Recommence depuis ton navigateur.');
        open(`<h2>Partie trouvée</h2><p>${found.heroes.length} héros, histoire ${found.story} sur 10, ${Math.round(found.gems)} gemmes.</p><p class="m">Elle remplacera la partie de cette app.</p><div class="row"><button class="grow" data-a="close">Annuler</button><button class="grow go" data-a="fsload">Reprendre</button></div>`);
      },
      fsload: () => { if (!found) return; St.importSave(found); found = null; close(); home(); toast('Ta partie est là'); },
    },
  };
}
