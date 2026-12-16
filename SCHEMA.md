# Schema dei dati — Torino in tazza

## A cosa servono i dati

La raccolta alimenta le schede della pagina `guida.html` e i punti
visualizzati nella pagina `mappa.html`.

## Entità: Locale

| Campo | Tipo | Obbligatorio | Esempio |
|---|---|---:|---|
| `id` | testo, chiave univoca | sì | `locale-001` |
| `nome` | testo | sì | `Nome locale di esempio` |
| `categoria` | testo con valori ammessi | sì | `sala da tè` |
| `indirizzo` | testo | sì | `Via di esempio 1, Torino` |
| `descrizione` | testo | sì | `Breve descrizione del locale.` |
| `fascia_prezzo` | testo | no | `€€` |
| `latitudine` | numero | no | da compilare con coordinate verificate |
| `longitudine` | numero | no | da compilare con coordinate verificate |
| `url_sito` | URL | no | sito ufficiale del locale |
| `fonte_url` | URL o testo | sì | fonte usata per verificare le informazioni |

Valori ammessi per `categoria`: `sala da tè`, `negozio di tè`,
`altro`.

## Chiavi e relazioni

`id` è la chiave primaria: identifica in modo univoco ogni locale.
In questa versione c'è una sola entità, quindi non ci sono relazioni
con altre tabelle.

## Quantità e aggiornamento

La raccolta iniziale avrà circa 8–12 locali. La aggiorna l'autrice
o l'autore del progetto, modificando il foglio dati e controllando
che le informazioni siano ancora corrette.

## Cosa mostra il sito

La Guida mostra nome, categoria, indirizzo e descrizione.
La Mappa usa latitudine e longitudine per posizionare i locali.
I campi facoltativi non inseriti non devono impedire la visualizzazione
delle altre informazioni.

## Diagramma

```mermaid
erDiagram
    LOCALE {
        string id PK
        string nome
        string categoria
        string indirizzo
        string descrizione
        string fascia\_prezzo
        number latitudine
        number longitudine
        string url\_sito
        string fonte\_url
        string immagine
    }

| `immagine` | stringa, opzionale | Percorso relativo della foto nel progetto | `img/locali/tazza1.jpg` |

