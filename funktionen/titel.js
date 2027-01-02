// TITEL: Fährt man mit der Maus über eine Zahl, erscheint rechts davon der Titel
// und läuft als Band nach links, zwischen der Zahl und dem rechten Bildschirmrand.

const LAUFTEMPO = 1.2; // Zahlenhöhen pro Sekunde (grösser = schneller)
const PAUSE = 500; // so lange steht der Titel still, bevor er losfährt (Millisekunden)
const AUSBLENDEN = 250; // gleich lang wie bei .titel in style.css

document.querySelectorAll(".zeile").forEach((zeile) => {
    const zahl = zeile.querySelector(".zahl");
    const titel = zeile.querySelector(".titel");
    if (!titel) return;

    // Der Titel steht zweimal hintereinander, damit das Band ohne Lücke weiterläuft
    const text = titel.textContent;
    const band = document.createElement("span");
    band.className = "band";
    const kopien = [0, 1].map(() => {
        const kopie = document.createElement("span");
        kopie.textContent = text;
        return kopie;
    });
    band.append(...kopien);
    titel.replaceChildren(band);

    let lauf = null;
    let warten = null;

    function start() {
        clearTimeout(warten);
        lauf?.cancel();
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        // Kurze Titel bekommen so viel Platz, dass der nächste erst am rechten Rand auftaucht
        kopien.forEach((kopie) => (kopie.style.minWidth = `${titel.clientWidth}px`));
        const strecke = kopien[0].getBoundingClientRect().width;
        lauf = band.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-strecke}px)` }], {
            delay: PAUSE,
            duration: (strecke / (zahl.offsetHeight * LAUFTEMPO)) * 1000,
            iterations: Infinity,
        });
    }

    function stopp() {
        lauf?.pause();
        warten = setTimeout(() => lauf?.cancel(), AUSBLENDEN);
    }

    zahl.addEventListener("mouseenter", start);
    zahl.addEventListener("mouseleave", stopp);
    zahl.addEventListener("focus", () => zahl.matches(":focus-visible") && start());
    zahl.addEventListener("blur", stopp);
});
