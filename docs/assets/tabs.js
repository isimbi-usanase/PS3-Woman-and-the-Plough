// =====================================================================
// tabs.js - the buttons above the tables (page "Results")
// Clicking a button shows its table and hides the others.
// =====================================================================

const tabButtons = document.querySelectorAll("#tabs button");

tabButtons.forEach(function (btn) {
  btn.onclick = function () {
    tabButtons.forEach(function (b) {
      b.classList.toggle("active", b === btn);
      document.getElementById(b.dataset.tab).hidden = b !== btn;
    });
  };
});
