const csvUrl =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSPOQpWCRp_ecJB8-Hws8wBr2rMk5nKTr47yJD1PgXQzci6rWGvwf76CilGsBC5JJOlZKYJyCWQEm3L/pub?output=csv";

const stato = document.getElementById("stato-mappa");

if (!window.L || !window.Papa) {
  stato.textContent = "Non riesco a caricare le librerie della mappa.";
} else {
  const mappa = L.map("mappa").setView([45.07049, 7.68682], 13);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(mappa);

  stato.textContent = "Caricamento dei locali…";

  Papa.parse(csvUrl, {
    download: true,
    header: true,
    skipEmptyLines: true,

    complete: function (risultato) {
      const righe = risultato.data || [];

      if (righe.length === 0) {
        stato.textContent = "Non ci sono locali da mostrare.";
        return;
      }

      const punti = righe
        .map(function (riga) {
          const latTesto = String(riga.latitudine ?? "").trim();
          const lonTesto = String(riga.longitudine ?? "").trim();

          return {
            nome: String(riga.nome ?? "").trim(),
            categoria: String(riga.categoria ?? "").trim(),
            indirizzo: String(riga.indirizzo ?? "").trim(),
            lat: Number(latTesto),
            lon: Number(lonTesto),
            haCoordinate: latTesto !== "" && lonTesto !== ""
          };
        })
        .filter(function (locale) {
          return (
            locale.nome &&
            locale.haCoordinate &&
            Number.isFinite(locale.lat) &&
            Number.isFinite(locale.lon) &&
            locale.lat >= -90 &&
            locale.lat <= 90 &&
            locale.lon >= -180 &&
            locale.lon <= 180
          );
        });

      if (punti.length === 0) {
        stato.textContent =
          "I dati sono stati letti, ma nessun locale ha coordinate valide.";
        return;
      }

      const marcatori = [];

      for (const locale of punti) {
        const marcatore = L.marker([locale.lat, locale.lon]).addTo(mappa);

        const popup = document.createElement("div");
        const titolo = document.createElement("strong");
        titolo.textContent = locale.nome;
        popup.appendChild(titolo);

        if (locale.categoria) {
          const categoria = document.createElement("p");
          categoria.textContent = locale.categoria;
          popup.appendChild(categoria);
        }

        if (locale.indirizzo) {
          const indirizzo = document.createElement("p");
          indirizzo.textContent = locale.indirizzo;
          popup.appendChild(indirizzo);
        }

        marcatore.bindPopup(popup);
        marcatori.push(marcatore);
      }

      stato.textContent = `Locali sulla mappa: ${punti.length}.`;

      if (marcatori.length === 1) {
        mappa.setView(marcatori[0].getLatLng(), 15);
      } else {
        mappa.fitBounds(L.featureGroup(marcatori).getBounds().pad(0.15));
      }
    },

    error: function () {
      stato.textContent =
        "Non riesco a caricare i dati dei locali. Riprova più tardi.";
    }
  });
}
