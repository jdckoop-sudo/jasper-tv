# Werkwijze Jasper.tv

Browserprogramma om te streamen via Discord. Statische site op GitHub Pages, zonder build: wat in `main` staat, is na ongeveer anderhalve minuut live.

## Stappen per versie
1. Lees open feedback in Discord (#jasper-feedback) en neem die mee.
2. Bouw en bekijk het resultaat op beeld, ook op 1000 pixels breed en op de telefoon.
3. Nieuwe tekst schrijf je in het Nederlands. Zet de Engelse versie erbij in `taal-en.js` (`Nederlands|Engels`, `{0}` voor een wisselend stuk). `werk/test.sh ta` zoekt vergeten teksten.
4. Zet bovenaan `wijzigingen.json` een regel per verandering: `d` datum, `t` tijd, `s` nieuw/beter/fix, `r` jasper/jelle/claude, `w` wat. Verwerkte feedback komt onder `feedback`.
5. Werk `uitleg.html` en `uitleg-en.html` bij.
6. Test met `werk/test.sh`, draai `werk/zet.sh`, commit en push.
7. Controleer online of `versie.json` klopt. Verwijder daarna de verwerkte feedbackberichten.

## Vaste afspraken
- De programmanaam blijft Jasper.tv. De streamer vult zelf een naam in; gebruik `{naam}` of `wieS()`, nooit een vaste naam.
- Engels is de standaardtaal, Nederlands is te kiezen bij Instellingen, Taal.
- Geen emoji's in het programma. Icoontjes staan in `icoontjes.js` (gekleurd) en `IC` in `index.html` (lijnen).
- Rustig ontwerp: donkere knoppen, dunne randen, het kleurverloop van het logo alleen bij aanwijzen en als klein accent.
- Menuknoppen openen een venster over het dashboard, dat met het kruisje, Escape of ernaast klikken dichtgaat.
- Streamvenster, regiepaneel, telefoon en kijklink delen dezelfde stand `S`. Het streamvenster (`isBig`) voert uit, het regiepaneel (`regie`) stuurt.
- Nooit in de repo: botcodes, webhooks, privélinks en spelbestanden.

## Bestanden
| Bestand | Wat |
| --- | --- |
| `index.html` | streamvenster en regiepaneel |
| `chatspel.js`, `chatkast.js`, `chatui.js`, `schaak.js` | chatspellen, spelcomputers, Discord-controller, schaken |
| `scenes.js` | scènes (beeld, indeling en thema samen), startscherm, mixer, balk en tabbladen van de editor |
| `themabalk.js` | thema's in de editor, in groepen |
| `bewaar.js` | bewaren als bestand en in Google Drive (alleen de verborgen map van de app) |
| `effecten.js` | schermeffecten van het soundboard |
| `krant.js`, `radio.js`, `clips.js`, `verzoek.js`, `chatterbox.js` | lichtkrant, Top 2000, clips, verzoeknummers, voorlezen |
| `profiel.js`, `icoontjes.js`, `taal.js`, `taal-en.js` | poppetje, icoontjes, taal |
| `telefoon.html`, `kijk.html`, `feedback.html` | telefoon, kijklink, feedback |
