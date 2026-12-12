// =====================================================================
// explore.js - the two interactive charts of the page "Explore"
// COUNTRIES comes from data.js
// =====================================================================

const FONT = { family: "'Source Serif 4', Georgia, serif", color: "#2b2622", size: 13 };


// ---------------------------------------------------------------------
// PART 1: SCATTER PLOT WITH FILTERS
// ---------------------------------------------------------------------
const OUTCOME_LABELS = {
  flfp: "Women in the labour force (%)",
  ownership: "Firms with female owners (%)",
  politics: "Women in parliament (%)",
};
const CONTINENT_COLORS = {
  "Africa": "#c0392b", "Asia": "#d68910", "Europe": "#2874a6",
  "North America": "#7d3c98", "South America": "#229954", "Oceania": "#5d6d7e",
};
const CONTINENTS = Object.keys(CONTINENT_COLORS);

// The choices of the visitor (they change when buttons are clicked)
const choice = { outcome: "flfp", communist: "all", continents: new Set(CONTINENTS) };

// One pill button per continent
const pillBox = document.getElementById("continents");
CONTINENTS.forEach(function (name) {
  const btn = document.createElement("button");
  btn.textContent = name;
  btn.className = "active";
  btn.onclick = function () {
    if (choice.continents.has(name)) choice.continents.delete(name);
    else choice.continents.add(name);
    btn.classList.toggle("active");
    drawScatter();
  };
  pillBox.appendChild(btn);
});

document.getElementById("outcome").onchange = function (e) {
  choice.outcome = e.target.value;
  drawScatter();
};
document.querySelectorAll('#communist input').forEach(function (radio) {
  radio.onchange = function () { choice.communist = radio.value; drawScatter(); };
});

// Straight-line fit (ordinary least squares with one variable)
function fitLine(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let cov = 0, varx = 0;
  for (let i = 0; i < n; i++) {
    cov += (xs[i] - mx) * (ys[i] - my);
    varx += (xs[i] - mx) ** 2;
  }
  const slope = cov / varx;
  return { slope: slope, intercept: my - slope * mx };
}

function drawScatter() {
  const y = choice.outcome;
  document.getElementById("no-continent").hidden = choice.continents.size > 0;

  // Keep only the countries that match the choices
  const rows = COUNTRIES.filter(c =>
    c[y] !== null &&
    choice.continents.has(c.continent) &&
    (choice.communist === "all" || String(c.communist) === choice.communist)
  );

  // One group of dots per continent, each with its own colour
  const traces = CONTINENTS.filter(k => choice.continents.has(k)).map(function (k) {
    const g = rows.filter(c => c.continent === k);
    return {
      x: g.map(c => c.plow), y: g.map(c => c[y]), text: g.map(c => c.country),
      name: k, mode: "markers", type: "scatter",
      marker: { color: CONTINENT_COLORS[k], size: 9, opacity: 0.75, line: { color: "white", width: 1 } },
      hovertemplate: "<b>%{text}</b><br>Plough heritage: %{x:.0%}<br>" + OUTCOME_LABELS[y] + ": %{y:.1f}<extra></extra>",
    };
  });

  // Trend line and the sentence under the chart
  const result = document.getElementById("scatter-result");
  if (rows.length >= 5) {
    const fit = fitLine(rows.map(c => c.plow), rows.map(c => c[y]));
    traces.push({
      x: [0, 1], y: [fit.intercept, fit.intercept + fit.slope],
      mode: "lines", name: "Trend", hoverinfo: "skip",
      line: { color: "#2b2622", width: 3, dash: "dash" },
    });
    const direction = fit.slope < 0 ? "lower" : "higher";
    result.innerHTML = `In these <b>${rows.length} countries</b>, going from no plough heritage to full plough ` +
      `heritage goes along with a value that is <b>${Math.abs(fit.slope).toFixed(1)} percentage points ${direction}</b>.`;
  } else {
    result.textContent = "Too few countries selected to draw a trend line.";
  }

  Plotly.react("scatter", traces, {
    xaxis: { title: { text: "Share of population with plough-using ancestors" }, tickformat: ".0%", range: [-0.05, 1.05], zeroline: false },
    yaxis: { title: { text: OUTCOME_LABELS[y] }, zeroline: false },
    legend: { orientation: "h", y: -0.25 },
    margin: { t: 20, r: 20, b: 60, l: 60 },
    height: 480,
    paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)",
    font: FONT,
  }, { responsive: true, displayModeBar: false });
}

drawScatter();


// ---------------------------------------------------------------------
// PART 2: HOW BIG IS THE EFFECT? A SLIDER WITH A MOVING DOT
// Numbers from our replication: coefficient, robust standard error, countries
// ---------------------------------------------------------------------
const ESTIMATES = {
  ols: { coef: -12.93, se: 3.54, n: 165 },   // Table 1, column 4
  iv:  { coef: -25.01, se: 7.51, n: 160 },   // Table 2, 2SLS
};
const MEAN_FLFP = 51.35;                    // average female labour force participation (%)

let estimate = "ols";

document.querySelectorAll("#estimate button").forEach(function (btn) {
  btn.onclick = function () {
    document.querySelectorAll("#estimate button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    estimate = btn.dataset.value;
    drawEffect();
  };
});
document.getElementById("share").oninput = drawEffect;

function drawEffect() {
  const { coef, se, n } = ESTIMATES[estimate];
  const share = Number(document.getElementById("share").value) / 100;
  document.getElementById("share-value").textContent = Math.round(share * 100) + "%";

  // Effect at this share, with a 95% confidence interval (coefficient ± 1.96 standard errors)
  const effect = coef * share;
  const low = (coef - 1.96 * se) * share;
  const high = (coef + 1.96 * se) * share;

  const box = document.getElementById("effect-result");
  if (share === 0) {
    box.innerHTML = "<p>With <b>no plough heritage</b>, this is the comparison country itself: the difference is zero. " +
                    "Move the slider to the right.</p>";
  } else {
    box.innerHTML =
      `<p>A country where <b>${Math.round(share * 100)}%</b> of the ancestors used the plough has on average ` +
      `<b>${Math.abs(effect).toFixed(1)} percentage points fewer women in the labour force</b>.</p>` +
      `<p>That is about <b>${Math.round(Math.abs(effect) / MEAN_FLFP * 100)}%</b> of the average participation rate of ` +
      `${Math.round(MEAN_FLFP)}%. Range of plausible values (95% confidence interval): ` +
      `${Math.abs(high).toFixed(1)} to ${Math.abs(low).toFixed(1)} points fewer.</p>`;
  }

  // The line, its confidence band and the dot
  const xs = Array.from({ length: 101 }, (_, i) => i / 100);
  const upper = xs.map(x => (coef + 1.96 * se) * x);
  const lower = xs.map(x => (coef - 1.96 * se) * x);
  const traces = [
    { x: xs.concat([...xs].reverse()), y: upper.concat([...lower].reverse()),
      fill: "toself", fillcolor: "rgba(160, 82, 45, 0.15)", line: { width: 0 },
      name: "95% confidence band", hoverinfo: "skip", type: "scatter", mode: "lines" },
    { x: xs, y: xs.map(x => coef * x), mode: "lines", name: "Estimated effect",
      line: { color: "#a0522d", width: 3 }, hoverinfo: "skip" },
    { x: [share], y: [effect], mode: "markers", name: "Your choice",
      marker: { color: "#2b2622", size: 14, line: { color: "white", width: 2 } },
      hovertemplate: "%{x:.0%} plough heritage: %{y:.1f} points<extra></extra>" },
  ];
  Plotly.react("effect-chart", traces, {
    xaxis: { title: { text: "Share of population with plough-using ancestors" }, tickformat: ".0%", range: [-0.02, 1.02], zeroline: false },
    yaxis: { title: { text: "Difference in women in the<br>labour force (percentage points)" }, range: [-45, 3], zeroline: false },
    shapes: [{ type: "line", xref: "paper", x0: 0, x1: 1, y0: 0, y1: 0, line: { color: "#9a948c", width: 1, dash: "dash" } }],
    legend: { orientation: "h", y: -0.3, entrywidth: 170 },
    margin: { t: 20, r: 20, b: 60, l: 70 },
    height: 420,
    paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)",
    font: FONT,
  }, { responsive: true, displayModeBar: false });

  document.getElementById("effect-caption").innerHTML = estimate === "iv"
    ? "How to read this chart: the brown line is the estimated effect, the shaded band shows the range of " +
      "plausible values, and the dot is your choice. The natural experiment (IV) uses only the variation in " +
      `plough use explained by which crops ancestral land could grow (${n} countries in this estimate). ` +
      "Its effect is about twice as large, but its band is wider and it rests on stronger assumptions " +
      "(see <b>Can we trust it?</b>)."
    : "How to read this chart: the brown line is the estimated effect, the shaded band shows the range of " +
      "plausible values, and the dot is your choice. The band gets wider to the right because the " +
      `uncertainty grows with the share of plough heritage (${n} countries in this estimate).`;
}

drawEffect();
