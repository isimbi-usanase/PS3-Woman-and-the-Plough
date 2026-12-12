// =====================================================================
// map.js - the interactive world map (page "The map")
// COUNTRIES comes from data.js
// =====================================================================

// Two country codes in the dataset are out of date: update them for the map
const NEW_CODES = { ZAR: "COD", YUG: "SRB" };

// What each map shows
const MAPS = {
  plow: {
    name: "Plough heritage",
    colorscale: [[0, "#f7efe6"], [0.5, "#d9a273"], [1, "#7a3b1d"]],   // light beige -> dark brown
    legend: "Share of ancestors<br>who used the plough",
    tickformat: ".0%",
    hoverformat: ":.0%",
  },
  flfp: {
    name: "Women in the labour force",
    colorscale: [[0, "#f0f4ef"], [0.5, "#8fb996"], [1, "#2f6b45"]],   // light -> dark green
    legend: "Women in the<br>labour force (%)",
    tickformat: "",
    hoverformat: ":.1f",
  },
};

function drawMap(column) {
  const m = MAPS[column];
  const rows = COUNTRIES.filter(c => c[column] !== null);

  const trace = {
    type: "choropleth",
    locations: rows.map(c => NEW_CODES[c.iso] || c.iso),
    z: rows.map(c => c[column]),
    text: rows.map(c => c.country),
    colorscale: m.colorscale,
    marker: { line: { color: "white", width: 0.5 } },
    colorbar: {
      title: { text: m.legend, side: "top" },
      orientation: "h", x: 0.5, xanchor: "center", y: -0.02, yanchor: "top",
      thickness: 10, len: 0.6, tickformat: m.tickformat,
    },
    hovertemplate: "<b>%{text}</b><br>" + m.name + ": %{z" + m.hoverformat + "}<extra></extra>",
  };

  const layout = {
    geo: {
      projection: { type: "natural earth" },
      showcountries: true, countrycolor: "white",
      showland: true, landcolor: "#dcd8d2",        // grey for countries without data
      showocean: true, oceancolor: "#eef3f6",
      showframe: false, showcoastlines: false,
      bgcolor: "rgba(0,0,0,0)",
    },
    margin: { t: 0, r: 0, b: 70, l: 0 },
    height: 520,
    paper_bgcolor: "rgba(0,0,0,0)",
    font: { family: "'Source Serif 4', Georgia, serif", color: "#2b2622" },
  };

  Plotly.react("map", [trace], layout, { responsive: true, displayModeBar: false });
}

// Buttons: only one map at a time
document.querySelectorAll("#map-choice button").forEach(function (btn) {
  btn.onclick = function () {
    document.querySelectorAll("#map-choice button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    drawMap(btn.dataset.value);
  };
});

drawMap("plow");
