// TITEL: Fährt man mit der Maus über eine Zahl, erscheint ihr Titel
// neben dem Cursor und folgt ihm weich. Das Ein- und Ausblenden steht in style.css.

const NACHLAUF = 0.38; // wie träge der Titel folgt, in Sekunden (gleich wie im alten Portfolio)
const ABSTAND_ZUM_CURSOR = 18; // Pixel
const RAND = 12; // so viel Abstand hält der Titel mindestens zum Bildschirmrand (Pixel)

document.querySelectorAll(".zeile").forEach((zeile) => {
    const zahl = zeile.querySelector(".zahl");
    const titel = zeile.querySelector(".titel");
    if (!titel) return;

    let ziel = { x: 0, y: 0 };
    let jetzt = { x: 0, y: 0 };
    let bild = null; // laufende Animation
    let letzteZeit = 0;

    // Platz rechts neben dem Cursor. Ist dort zu wenig Platz, rückt der Titel herein.
    function setzeZiel(cursorX, cursorY) {
        const maxX = document.documentElement.clientWidth - titel.offsetWidth - RAND;
        const maxY = window.innerHeight - titel.offsetHeight - RAND;
        ziel = {
            x: Math.max(RAND, Math.min(maxX, cursorX + ABSTAND_ZUM_CURSOR)),
            y: Math.max(RAND, Math.min(maxY, cursorY - titel.offsetHeight / 2)),
        };
    }

    function zeichne() {
        titel.style.transform = `translate3d(${jetzt.x}px, ${jetzt.y}px, 0)`;
    }

    function springe() {
        jetzt = { ...ziel };
        zeichne();
    }

    // Nähert sich bei jedem Bild dem Ziel an und läuft dadurch sanft aus
    function folge(zeit) {
        const vergangen = Math.min((zeit - letzteZeit) / 1000, 0.05);
        letzteZeit = zeit;
        const anteil = 1 - Math.exp(-vergangen / NACHLAUF);
        jetzt.x += (ziel.x - jetzt.x) * anteil;
        jetzt.y += (ziel.y - jetzt.y) * anteil;

        if (Math.hypot(ziel.x - jetzt.x, ziel.y - jetzt.y) < 0.15) {
            springe();
            bild = null;
            return;
        }
        zeichne();
        bild = requestAnimationFrame(folge);
    }

    zahl.addEventListener("mouseenter", (maus) => {
        setzeZiel(maus.clientX, maus.clientY);
        springe();
    });

    zahl.addEventListener("mousemove", (maus) => {
        setzeZiel(maus.clientX, maus.clientY);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
            springe();
        } else if (bild === null) {
            letzteZeit = performance.now();
            bild = requestAnimationFrame(folge);
        }
    });

    // Mit der Tastatur ausgewählt: Titel neben die Mitte der Zahl
    zahl.addEventListener("focus", () => {
        if (!zahl.matches(":focus-visible")) return;
        const kasten = zahl.getBoundingClientRect();
        setzeZiel(kasten.left + kasten.width / 2, kasten.top + kasten.height / 2);
        springe();
    });
});
