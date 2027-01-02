// VERWANDLUNG: Beim Klick wird der Umriss einer Zahl zum Umriss des ganzen Bildes.
// Gilt für alle Zahlen, die in index.html "data-verwandlung" haben.

const DAUER = 1100; // Millisekunden (1000 = eine Sekunde)
const TEMPO = "cubic-bezier(0.65, 0, 0.2, 1)"; // langsam anfahren, sanft auslaufen

// Umriss der Ziffern in Helvetica, bei 1000 px Schriftgrösse (y zeigt nach oben).
// M = Startpunkt, L = gerade Linie, C = Kurve
const UMRISSE = {
    2: `M 31.25 0
        C 34.51 60.22 46.96 112.63 68.6 157.23
        C 90.25 201.82 132.49 242.35 195.31 278.81
        L 289.06 333.01
        C 331.05 357.42 360.51 378.26 377.44 395.51
        C 404.13 422.53 417.48 453.45 417.48 488.28
        C 417.48 528.97 405.27 561.28 380.86 585.21
        C 356.45 609.13 323.89 621.09 283.2 621.09
        C 222.98 621.09 181.32 598.31 158.2 552.73
        C 145.83 528.32 139 494.47 137.7 451.17
        L 48.34 451.17
        C 49.32 512.04 60.55 561.69 82.03 600.1
        C 120.12 667.81 187.34 701.66 283.69 701.66
        C 363.77 701.66 422.28 680.01 459.23 636.72
        C 496.18 593.42 514.65 545.25 514.65 492.19
        C 514.65 436.2 494.95 388.35 455.57 348.63
        C 432.78 325.52 391.93 297.53 333.01 264.65
        L 266.11 227.54
        C 234.21 209.96 209.15 193.2 190.92 177.25
        C 158.37 148.93 137.86 117.51 129.39 83.01
        L 511.23 83.01
        L 511.23 0
        L 31.25 0`,
};

// Macht aus dem Umriss viele einzelne Punkte.
function punkteAus(umriss) {
    const punkte = [];
    for (const [, art, zahlen] of umriss.matchAll(/([MLC])([^MLC]+)/g)) {
        const z = zahlen.trim().split(/\s+/).map(Number);
        if (art === "M") {
            punkte.push(z);
            continue;
        }
        const [x0, y0] = punkte.at(-1);
        const schritte = 14;
        for (let i = 1; i <= schritte; i++) {
            const t = i / schritte;
            const u = 1 - t;
            if (art === "L") {
                punkte.push([x0 * u + z[0] * t, y0 * u + z[1] * t]);
            } else {
                const kurve = (a, b, c, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
                punkte.push([kurve(x0, z[0], z[2], z[4]), kurve(y0, z[1], z[3], z[5])]);
            }
        }
    }
    return punkte;
}

// Ordnet jedem Punkt der Zahl einen Punkt auf dem Bildrand zu (in Prozent).
// Die vier äussersten Punkte der Zahl werden zu den vier Ecken des Bildes.
function punkteAufBildrand(punkte) {
    const aeusserster = (wert) => punkte.reduce((best, p, i) => (wert(p) > wert(punkte[best]) ? i : best), 0);
    const ecken = [
        { index: 0, ecke: [0, 100] }, // unten links
        { index: aeusserster(([x, y]) => y - x), ecke: [0, 0] }, // oben links
        { index: aeusserster(([x, y]) => y + x), ecke: [100, 0] }, // oben rechts
        { index: aeusserster(([x, y]) => x - y), ecke: [100, 100] }, // unten rechts
        { index: punkte.length - 1, ecke: [0, 100] }, // wieder unten links
    ];

    const ziel = [];
    for (let e = 0; e < ecken.length - 1; e++) {
        const von = ecken[e];
        const bis = ecken[e + 1];
        const weg = [0];
        for (let i = von.index + 1; i <= bis.index; i++) {
            weg.push(weg.at(-1) + Math.hypot(punkte[i][0] - punkte[i - 1][0], punkte[i][1] - punkte[i - 1][1]));
        }
        weg.forEach((strecke, i) => {
            const t = strecke / weg.at(-1);
            ziel[von.index + i] = [0, 1].map((k) => von.ecke[k] * (1 - t) + bis.ecke[k] * t);
        });
    }
    return ziel;
}

const alsPolygon = (punkte) => `polygon(${punkte.map(([x, y]) => `${x.toFixed(3)}% ${y.toFixed(3)}%`).join(",")})`;

// Wo steht die Ziffer gerade auf dem Bildschirm? (Grundlinie links und Schriftgrösse)
function lageDerZiffer(zahl) {
    const stil = getComputedStyle(zahl);
    const bereich = document.createRange();
    bereich.selectNodeContents(zahl);
    const rechteck = bereich.getBoundingClientRect();
    const stift = document.createElement("canvas").getContext("2d");
    stift.font = `${stil.fontWeight} ${stil.fontSize} ${stil.fontFamily}`;
    const masse = stift.measureText(zahl.textContent);
    return {
        x: rechteck.left,
        y: rechteck.top + masse.fontBoundingBoxAscent,
        groesse: parseFloat(stil.fontSize),
    };
}

// Wo liegt das Bild, aus dem die Zahl ausgeschnitten ist?
function lageDesAusschnitts(zahl) {
    const stil = getComputedStyle(zahl);
    const kasten = zahl.getBoundingClientRect();
    const [links, oben] = stil.backgroundPosition.split(" ").map(parseFloat);
    return { x: kasten.left + links, y: kasten.top + oben, breite: parseFloat(stil.backgroundSize) };
}

async function verwandle(zahl) {
    const ziffer = zahl.textContent.trim();

    // Das ganze Bild an seinen endgültigen Platz legen, gleich wie auf der Projektseite
    const buehne = document.createElement("div");
    buehne.className = "buehne";
    buehne.style.setProperty("--zahl-oben", `${zahl.getBoundingClientRect().top}px`);
    const bild = new Image();
    bild.src = "bilder/tulpen.jpg";
    bild.alt = "";
    bild.className = `ganzes-bild bild-${ziffer}`;
    bild.style.visibility = "hidden";
    buehne.append(bild);
    document.body.append(buehne);
    await bild.decode();

    const ende = bild.getBoundingClientRect();
    const anfang = lageDesAusschnitts(zahl);
    const schrift = lageDerZiffer(zahl);
    const massstab = anfang.breite / ende.width;

    // Umriss der Zahl in Prozent des Bildes
    const punkte = punkteAus(UMRISSE[ziffer]);
    const start = punkte.map(([x, y]) => [
        ((schrift.x + (x / 1000) * schrift.groesse - anfang.x) / anfang.breite) * 100,
        ((schrift.y - (y / 1000) * schrift.groesse - anfang.y) / (ende.height * massstab)) * 100,
    ]);
    const ziel = punkteAufBildrand(punkte);

    bild.style.visibility = "";
    document.body.classList.add("verwandelt");
    zahl.style.visibility = "hidden";

    const ablauf = bild.animate(
        [
            {
                clipPath: alsPolygon(start),
                transform: `translate(${anfang.x - ende.left}px, ${anfang.y - ende.top}px) scale(${massstab})`,
            },
            { clipPath: alsPolygon(ziel), transform: "translate(0px, 0px) scale(1)" },
        ],
        { duration: DAUER, easing: TEMPO, fill: "both" },
    );
    await ablauf.finished;
}

function aufraeumen() {
    document.querySelector(".buehne")?.remove();
    document.body.classList.remove("verwandelt");
    document.querySelectorAll(".zahl").forEach((zahl) => (zahl.style.visibility = ""));
}

document.querySelectorAll(".zahl[data-verwandlung]").forEach((zahl) => {
    zahl.addEventListener("click", async (klick) => {
        // In neuem Tab öffnen oder reduzierte Bewegung: normaler Link ohne Animation
        if (klick.metaKey || klick.ctrlKey || klick.shiftKey || klick.altKey) return;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        klick.preventDefault();
        if (document.querySelector(".buehne")) return; // läuft schon
        try {
            await verwandle(zahl);
        } catch (fehler) {
            console.error(fehler); // Seite trotzdem öffnen
        }
        location.href = zahl.href;
    });
});

// Kommt man mit "Zurück" auf die Startseite, sind alle Zahlen wieder da.
window.addEventListener("pageshow", (ereignis) => {
    if (ereignis.persisted) aufraeumen();
});
