// VERSUCH: Beim Darüberfahren erscheint das Bild der Zahl gross im Hintergrund
// und bewegt sich mit dem Cursor. Gilt für Zahlen mit "data-hintergrund" in index.html.
// Rückgängig machen: in index.html die zwei Zeilen mit "hintergrund.css" und "hintergrund.js" löschen.
{
    const ZOOM = 1.4; // 1 = füllt genau den Bildschirm, grösser = mehr Zoom und mehr Bewegung
    const TRAEGHEIT = 0.38; // wie weich das Bild nachläuft, in Sekunden (gleich wie im alten Portfolio)

    document.querySelectorAll(".zahl[data-hintergrund]").forEach((zahl) => {
        const flaeche = document.createElement("div");
        flaeche.className = "hintergrund";
        const foto = new Image();
        foto.alt = "";
        // Gleiches Bild wie in der Zahl
        foto.src = getComputedStyle(zahl).backgroundImage.match(/url\("?(.*?)"?\)/)[1];
        flaeche.append(foto);
        document.body.append(flaeche);

        let ziel = { x: 0, y: 0 };
        let jetzt = { x: 0, y: 0 };
        let animation = null;
        let letzteZeit = 0;

        // Cursor links auf der Zahl zeigt den linken Bildteil, rechts den rechten, ebenso oben und unten.
        // Das Bild füllt dabei immer den ganzen Bildschirm.
        function setzeZiel(maus) {
            const breite = window.innerWidth;
            const hoehe = window.innerHeight;
            const format = foto.naturalWidth / foto.naturalHeight || 1;
            const fotoBreite = Math.max(breite, hoehe * format) * ZOOM;
            const fotoHoehe = fotoBreite / format;
            foto.style.width = `${fotoBreite}px`;

            const kasten = zahl.getBoundingClientRect();
            const anteilX = Math.min(1, Math.max(0, (maus.clientX - kasten.left) / kasten.width));
            const anteilY = Math.min(1, Math.max(0, (maus.clientY - kasten.top) / kasten.height));
            ziel = { x: (breite - fotoBreite) * anteilX, y: (hoehe - fotoHoehe) * anteilY };
        }

        function springe() {
            jetzt = { ...ziel };
            zeichne();
        }

        function zeichne() {
            foto.style.transform = `translate3d(${jetzt.x}px, ${jetzt.y}px, 0)`;
        }

        function folge(zeit) {
            const vergangen = Math.min((zeit - letzteZeit) / 1000, 0.05);
            letzteZeit = zeit;
            const anteil = 1 - Math.exp(-vergangen / TRAEGHEIT);
            jetzt.x += (ziel.x - jetzt.x) * anteil;
            jetzt.y += (ziel.y - jetzt.y) * anteil;
            if (Math.hypot(ziel.x - jetzt.x, ziel.y - jetzt.y) < 0.15) {
                animation = null;
                springe();
                return;
            }
            zeichne();
            animation = requestAnimationFrame(folge);
        }

        zahl.addEventListener("mouseenter", (maus) => {
            if (!matchMedia("(hover: hover)").matches) return;
            setzeZiel(maus);
            springe();
            flaeche.classList.add("sichtbar");
        });

        zahl.addEventListener("mousemove", (maus) => {
            setzeZiel(maus);
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
                springe();
            } else if (animation === null) {
                letzteZeit = performance.now();
                animation = requestAnimationFrame(folge);
            }
        });

        const ausblenden = () => flaeche.classList.remove("sichtbar");
        zahl.addEventListener("mouseleave", ausblenden);
        window.addEventListener("pagehide", ausblenden);
    });
}
