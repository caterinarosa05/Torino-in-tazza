const csvUrl = "https://docs.goohttps://docs.google.com/spreadsheets/d/e/2PACX-1vSPOQpWCRp_ecJB8-Hws8wBr2rMk5nKTr47yJD1PgXQzci6rWGvwf76CilGsBC5JJOlZKYJyCWQEm3L/pubhtmlgle.com/spreadsheets/d/e/2PACX-1vSPOQpWCRp_ecJB8-Hws8wBr2rMk5nKTr47yJD1PgXQzci6rWGvwf76CilGsBC5JJOlZKYCWQEm3L/pub?output=csv";

const stato = document.getElementById("stato-dati");
const elenco = document.getElementById("elenco-locali");

function mostraLink(contenitore, valore, testo) {
  if (!valore) return;

  try {
    const url = new URL(valore.trim());

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return;
    }

    const link = document.createElement("a");
    link.href = url.href;
    link.textContent = testo;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    contenitore.appendChild(link);
  } catch {
    // Se il valore non è un URL valido, il link non viene mostrato.
  }
}

function creaScheda(locale) {
  const scheda = document.createElement("article");
  scheda.className = "locale-card";

  const nome = document.createElement("h3");
  nome.textContent = locale.nome.trim();
  scheda.appendChild(nome);

  const campi = [
    ["Categoria", locale.categoria],
    ["Indirizzo", locale.indirizzo],
    ["Descrizione", locale.descrizione],
    ["Fascia di prezzo", locale.fascia_prezzo]
  ];

  for (const [etichetta, valore] of campi) {
    if (valore && valore.trim()) {
      const paragrafo = document.createElement("p");
      paragrafo.textContent = `${etichetta}: ${valore.trim()}`;
      scheda.appendChild(paragrafo);
    }
  }

  mostraLink(scheda, locale.url_sito, "Visita il sito del locale");
  mostraLink(scheda, locale.fonte_url, "Fonte delle informazioni");

  elenco.appendChild(scheda);
}

if (!window.Papa) {
  stato.textContent = "Non riesco a caricare la libreria per leggere i dati.";
} else {
  stato.textContent = "Caricamento dei locali…";

  Papa.parse(csvUrl, {
    download: true,
    header: true,
    skipEmptyLines: true,

    complete: function (risultato) {
      const locali = risultato.data.filter(function (riga) {
        return riga.id && riga.id.trim() && riga.nome && riga.nome.trim();
      });

      if (locali.length === 0) {
        stato.textContent =
          "Non ci sono ancora locali da mostrare. Controlla che il foglio abbia righe compilate dopo le intestazioni.";
        return;
      }

      stato.textContent = `Locali caricati: ${locali.length}.`;

      for (const locale of locali) {
        creaScheda(locale);
      }
    },

    error: function () {
      stato.textContent =
        "Non riesco a caricare i dati. La pagina resta utilizzabile; controlla il link CSV o riprova più tardi.";
    }
  });
}
