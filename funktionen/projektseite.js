// Setzt das Bild auf die Höhe, auf der die angeklickte Zahl stand.
try {
    const oben = sessionStorage.getItem(location.pathname.split("/").pop());
    if (oben !== null) {
        document.documentElement.style.setProperty("--zahl-oben", `calc(${Number(oben)} * 100svh)`);
    }
} catch {
    // Ohne Speicher steht das Bild einfach an seinem Standardplatz.
}
