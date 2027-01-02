// Merkt sich beim Klick auf eine Zahl, auf welcher Höhe sie gerade auf dem
// Bildschirm steht. So erscheint das ganze Bild danach an derselben Stelle.
document.querySelectorAll(".zahl").forEach((zahl) => {
    zahl.addEventListener("click", () => {
        const oben = zahl.getBoundingClientRect().top / window.innerHeight;
        const seite = zahl.getAttribute("href").split("/").pop();
        try {
            sessionStorage.setItem(seite, oben);
        } catch {
            // Ohne Speicher steht das Bild einfach an seinem Standardplatz.
        }
    });
});
