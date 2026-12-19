const csvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSPOQpWCRp_ecJB8-Hws8wBr2rMk5nKTr47yJD1PgXQzci6rWGvwf76CilGsBC5JJOlZKYJyCWQEm3L/pub?output=csv";

const stato = document.getElementById("stato-dati");
const elenco = document.getElementById("elenco-locali");
const ricerca = document.getElementById("ricerca-locali");
const filtroCategoria = document.getElementById("filtro-categoria");

let tuttiILocali = [];

function normalizza(valore) {
  return String(valore ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("it");
}

function mostraLink(contenitore, valore, testo) {
  if (!valore) return;

  try {
    const url = new URL(String(valore).trim());

    if (url.protocol !== "https:" && url.protocol !== "http:") return;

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

  const valoreFoto = String(locale.immagine ?? "").trim();
  let percorsoFoto;

  if (!valoreFoto) {
    percorsoFoto = "./img/locali/placeholder.jpg";
  } else if (/^https?:\/\//i.test(valoreFoto)) {
    percorsoFoto = valoreFoto;
  } else {
    const percorsoPulito = valoreFoto.replace(/^\.?\//, "");
    percorsoFoto = percorsoPulito.includes("/")
      ? `./${percorsoPulito}`
      : `./img/locali/${percorsoPulito}`;
  }

  const foto = document.createElement("img");
  foto.className = "locale-card__foto";
  foto.src = percorsoFoto;
  foto.alt =
    String(locale.alt_immagine ?? "").trim() ||
    "Immagine illustrativa di tè";
  foto.loading = "lazy";
  foto.decoding = "async";

  foto.onerror = () => {
    if (foto.dataset.placeholder === "true") {
      foto.remove();
      return;
    }

    foto.dataset.placeholder = "true";
    foto.src = "./img/locali/placeholder.jpg";
  };

  scheda.appendChild(foto);

  const contenuto = document.createElement("div");
  contenuto.className = "locale-card__contenuto";

  const nome = document.createElement("h3");
  nome.textContent = String(locale.nome ?? "").trim();
  contenuto.appendChild(nome);

  const campi = [
    ["Categoria", locale.categoria],
    ["Indirizzo", locale.indirizzo],
    ["Descrizione", locale.descrizione],
    ["Fascia di prezzo", locale.fascia_prezzo]
  ];

  for (const [etichetta, valore] of campi) {
    const testo = String(valore ?? "").trim();

    if (testo) {
      const paragrafo = document.createElement("p");
      paragrafo.textContent = `${etichetta}: ${testo}`;
      contenuto.appendChild(paragrafo);
    }
  }

  mostraLink(contenuto, locale.url_sito, "Visita il sito del locale");
  mostraLink(contenuto, locale.fonte_url, "Fonte delle informazioni");

  scheda.appendChild(contenuto);
  return scheda;
}
function applicaFiltri() {
  const testoCercato = normalizza(ricerca.value);
  const categoriaScelta = normalizza(filtroCategoria.value);

  const localiFiltrati = tuttiILocali.filter((locale) => {
    const testoLocale = normalizza([
      locale.nome,
      locale.categoria,
      locale.indirizzo,
      locale.descrizione
    ].join(" "));

    const corrispondeTesto =
      !testoCercato || testoLocale.includes(testoCercato);

    const corrispondeCategoria =
      !categoriaScelta ||
      normalizza(locale.categoria) === categoriaScelta;

    return corrispondeTesto && corrispondeCategoria;
  });

  elenco.replaceChildren();

  for (const locale of localiFiltrati) {
    elenco.appendChild(creaScheda(locale));
  }

  if (localiFiltrati.length === 0) {
    stato.textContent = "Nessun locale corrisponde alla ricerca.";
  } else {
    stato.textContent =
      `Mostrati ${localiFiltrati.length} di ${tuttiILocali.length} locali.`;
  }
}

ricerca.addEventListener("input", applicaFiltri);
filtroCategoria.addEventListener("change", applicaFiltri);

if (!window.Papa) {
  stato.textContent = "Non riesco a caricare la libreria per leggere i dati.";
} else {
  stato.textContent = "Caricamento dei locali…";

  Papa.parse(csvUrl, {
    download: true,
    header: true,
    skipEmptyLines: true,

    complete: function (risultato) {
      tuttiILocali = risultato.data.filter((riga) => {
        return riga.id && riga.id.trim() && riga.nome && riga.nome.trim();
      });

      if (tuttiILocali.length === 0) {
        stato.textContent =
          "Non ci sono locali da mostrare. Controlla le intestazioni e le righe del foglio.";
        return;
      }

      applicaFiltri();
    },

    error: function () {
      stato.textContent =
        "Non riesco a caricare i dati. Controlla il link CSV o riprova più tardi.";
    }
  });
}

