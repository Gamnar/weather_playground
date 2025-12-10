/* ============================
   CONFIGURACIÓN
============================ */
const API_KEY = "https://api.open-meteo.com/v1/forecast?latitude=28.6353&longitude=-106.0889&daily=temperature_2m_max,temperature_2m_min&current_weather=true&timezone=auto";

/* ============================
   ELEMENTOS DOM
============================ */
const tempEl = document.getElementById("temp");
const descEl = document.getElementById("desc");
const iconEl = document.getElementById("icon");
const refreshBtn = document.getElementById("refresh");

/* ============================
   DATASET ESTÁTICO (BACKUP)
============================ */
const fallbackData = {
  current: {
    temp: 22,
    desc: "Datos locales de respaldo",
    icon: "sun.svg"
  },
  forecast: {
    days: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    temps: [21, 23, 25, 22, 20, 19, 21]
  }
};

/* ============================
   ICONOS
============================ */
function elegirIcono(codigo) {
  if (codigo === undefined) return "sun.svg";

  if (codigo < 3) return "sun.svg";
  if (codigo < 50) return "cloud.svg";
  if (codigo < 70) return "rain.svg";

  return "sun.svg";
}

/* ============================
   OBTENER DATOS DEL CLIMA
============================ */
async function obtenerClima() {
  try {
    const res = await fetch(API_KEY);
    const data = await res.json();

    actualizarClimaActual(data);
    actualizarGrafica(data);

  } catch (error) {
    console.log("API falló, usando dataset local");
    usarBackup();
  }
}

/* ============================
   CLIMA ACTUAL
============================ */
function actualizarClimaActual(data) {
  tempEl.textContent = `${data.current_weather.temperature}°C`;
  descEl.textContent = "Clima en vivo • Chihuahua";
  iconEl.src = `assets/${elegirIcono(data.current_weather.weathercode)}`;
}

/* ============================
   BACKUP
============================ */
function usarBackup() {
  tempEl.textContent = `${fallbackData.current.temp}°C`;
  descEl.textContent = fallbackData.current.desc;
  iconEl.src = `assets/${fallbackData.current.icon}`;
  actualizarGrafica(fallbackData);
}

/* ============================
   GRÁFICA CON CHART.JS
============================ */
let chart;

function actualizarGrafica(data) {
  const ctx = document.getElementById("forecastChart");

  const dias = data.daily?.time
    ? data.daily.time.map(d => d.slice(5))
    : fallbackData.forecast.days;

  const temps = data.daily?.temperature_2m_max
    ? data.daily.temperature_2m_max
    : fallbackData.forecast.temps;

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: dias,
      datasets: [{
        label: "Temperatura Máxima (°C)",
        data: temps,
        borderWidth: 3,
        tension: 0.4
      }]
    }
  });
}

/* ============================
   EVENTOS
============================ */
refreshBtn.addEventListener("click", obtenerClima);

/* ============================
   INICIO
============================ */
obtenerClima();