const csvUrl =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSPOQpWCRp_ecJB8-Hws8wBr2rMk5nKTr47yJD1PgXQzci6rWGvwf76CilGsBC5JJOlZKYJyCWQEm3L/pub?output=csv";

const stato = document.getElementById("stato-mappa");
const contenitore = document.getElementById("mappa");

if (!contenitore || !stato) {
  console.error("Manca #mappa o #stato-mappa in mappa.html");
} else if (!window.L) {
  stato.textContent = "Leaflet non è stato caricato.";
} else {
  const mappa = L.map(contenitore).setView([45.07049, 7.68682], 13);

  const tessere = L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  );

  tessere.on("tileerror", function () {
    stato.textContent =
      "La mappa è stata avviata, ma le tessere cartografiche non si caricano.";
  });

  tessere.addTo(mappa);

  setTimeout(function () {
    mappa.invalidateSize();
  }, 200);

  if (location.protocol === "file:") {
    stato.textContent =
      "Mappa di base avviata. Da file:/// il browser non carica il CSV remoto; i locali appariranno quando la pagina sarà online.";
  } else if (!window.Papa) {
    stato.textContent = "Papa Parse non è stato caricato.";
  } else {
    stato.textContent = "Caricamento dei locali…";

    Papa.parse(csvUrl, {
      download: true,
      header: true,
      skipEmptyLines: true,

      complete: function (risultato) {
        const righe = risultato.data || [];

        if (righe.length === 0) {
          stato.textContent = "Il CSV non contiene locali.";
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
              coordinatePresenti: latTesto !== "" && lonTesto !== ""
            };
          })
          .filter(function (locale) {
            return (
              locale.nome &&
              locale.coordinatePresenti &&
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
            "Il CSV è stato letto, ma non ci sono locali con coordinate valide.";
          return;
        }

        const marcatori = [];

        punti.forEach(function (locale) {
          const popup = document.createElement("div");
          const nome = document.createElement("strong");
          nome.textContent = locale.nome;
          popup.appendChild(nome);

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

          const marcatore = L.marker([locale.lat, locale.lon])
            .addTo(mappa)
            .bindPopup(popup);

          marcatori.push(marcatore);
        });

        stato.textContent = `Locali sulla mappa: ${punti.length}.`;

        if (marcatori.length === 1) {
          mappa.setView(marcatori[0].getLatLng(), 15);
        } else {
          mappa.fitBounds(L.featureGroup(marcatori).getBounds().pad(0.15));
        }
      },

      error: function (errore) {
        console.error("Errore CSV:", errore);
        stato.textContent =
          "Errore nel caricamento del CSV. Controlla la console del browser.";
      }
    });
  }
}

