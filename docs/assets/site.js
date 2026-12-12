// =====================================================================
// site.js - header and footer, the same on every page
// To add a page or change the GitHub link, edit only this file.
// =====================================================================

// Link to the code on GitHub
const REPO_URL = "https://github.com/isimbi-usanase/PS3-Woman-and-the-Plough";

// The pages of the website, in the order of the header: [file, title]
const PAGES = [
  ["index.html", "Home"],
  ["map.html", "The map"],
  ["explore.html", "Explore"],
  ["results.html", "Results"],
  ["trust.html", "Can we trust it?"],
  ["questions.html", "Test yourself"],
  ["about.html", "About"],
];

// Which page is open? ("" means the home page)
const currentFile = location.pathname.split("/").pop() || "index.html";

// HEADER: one link per page, the open page is highlighted
const nav = document.getElementById("site-nav");
nav.className = "site-nav";
nav.innerHTML = PAGES.map(function ([file, title]) {
  const active = file === currentFile ? ' class="active"' : "";
  return `<a href="${file}"${active}>${title}</a>`;
}).join("");

// FOOTER
const footer = document.getElementById("site-footer");
footer.className = "site-footer";
footer.innerHTML =
  "<p>Built by <b>Team Plough</b> for the course Empirical Methods.</p>" +
  "<p>Paper: Alesina, A., Giuliano, P., &amp; Nunn, N. (2013). On the Origins of Gender Roles: " +
  "Women and the Plough. <em>Quarterly Journal of Economics</em>, 128(2), 469–530.</p>" +
  `<p>Data: the authors' replication package. Code: <a href="${REPO_URL}">GitHub repository</a>.</p>`;

// Same GitHub link inside pages (for example on About)
document.querySelectorAll("a.repo-link").forEach(function (a) { a.href = REPO_URL; });
