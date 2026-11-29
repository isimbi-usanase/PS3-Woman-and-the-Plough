# PS3 – Women and the Plough: Replication and Extension

Replication package for our Problem Set 3 report.

We replicate and extend:

> Alesina, A., Giuliano, P., & Nunn, N. (2013). On the Origins of Gender Roles: Women and the Plough. *Quarterly Journal of Economics*, 128(2), 469–530. https://doi.org/10.1093/qje/qjt005

**Group members**

| Name | Student ID |
|---|---|
| Ginevra Bettata | 22-211-460 |
| Isimbi Elsa Usanase | 23-317-480 |
| Leandra Shana Grossniklaus | 23-708-589 |
| Rahel Tiffany Gutzwiller | 23-734-254 |

---

## Folder structure

```
PS3-Woman-and-the-Plough/
├── README.md                            # this file
├── crosscountry_dataset.dta             # data (country-level cross-section, from the authors)
├── PS3_Replication_and_Extension.Rmd    # master script: replication + extension
├── PS3_Template_Report.tex              # LaTeX source of the report
├── tables/                              # LaTeX tables written by the script
│   ├── table_ols_replication.tex
│   ├── table_iv_replication.tex
│   └── table_extension.tex
└── figures/                             # figures written by the script
    ├── figure_iva_replication.pdf
    └── figure_iva_replication.png
```

The `tables/` and `figures/` folders are created automatically if they do not exist, and their contents are overwritten every time the script is knitted.

---

## What produces what

The single script `PS3_Replication_and_Extension.Rmd` runs everything in this order:

| Section of the script | Report output | File written |
|---|---|---|
| **Table VIII – IV replication** (first stage, reduced form, 2SLS, Hausman test, Hansen J test, same-sample OLS) | Table 2 (IV replication) and the IV statistics in Sections 3.2 and 4 | `tables/table_iv_replication.tex` |
| **Tables III and IV – OLS replication** | Table 1 (OLS replication) | `tables/table_ols_replication.tex` |
| Figure IVa – partial regression plot (Frisch–Waugh–Lovell) | Figure 1 | `figures/figure_iva_replication.pdf` (+ `.png`) |
| Omitted variable bias: dropping income | Numbers in Section 4, Threat 2 (bias of −3.54, turning point, share below) | printed in the knitted output |
| Significance: 95% confidence interval | Confidence interval in Section 3.1 | printed in the knitted output |
| **Extension: heterogeneity of the plough effect** (plough × communist history, plough × centred log income, effect in communist countries β1+β3) | Table 4 (extension) | `tables/table_extension.tex` |
| Extension robustness check (without continent fixed effects) | Statement in Section 5.1 | printed in the knitted output |

All three tables that contain estimates (Tables 1, 2 and 4) are written by the script and included in `PS3_Template_Report.tex` with `\input{tables/...}`. Table 3 (threats to internal validity) summarises the discussion in Section 4 and is written by hand; it contains no new estimates.

---

## Data

- **File:** `crosscountry_dataset.dta` (Stata format, read with `haven::read_dta`).
- **Source:** the original replication package of Alesina, Giuliano & Nunn (2013): https://www.dropbox.com/scl/fi/qaacivo811xrnik5jmdz0/Alesina_Giuliano_Nunn_QJE_2013_Replication_Materials.zip?e=2&file_subpath=%2FReplication_Materials&rlkey=n3q8pf0x2nee26vfilhmrvkqb&dl=0.
- **Unit of observation:** country (cross-section, outcomes measured around 2000).
- **Main variables used:**

| Variable | Description |
|---|---|
| `flfp2000` | Female labour force participation in 2000 (%) |
| `female_ownership` | Share of firms with female ownership (%) – extension |
| `women_politics` | Share of women in parliament (%) – extension |
| `plow` | Share of the population whose ancestors used the plough (0–1) |
| `plow_positive_crops`, `plow_negative_crops` | Instruments: suitability of ancestral land for plough-positive (wheat, barley, rye) and plough-negative (sorghum, millet) crops |
| `agricultural_suitability`, `tropical_climate`, `large_animals`, `political_hierarchies`, `economic_complexity` | Historical controls |
| `ln_income`, `ln_income_squared` | Contemporary controls: log real GDP per capita in 2000 and its square |
| `continent` | Continent (used for fixed effects) |
| `communist_dummy` | Communist history indicator – extension |
| `isocode` | Country code (labels in Figure 1) |

The raw data are not modified. Samples are built in the code by listwise deletion, as in the original Stata code (165 countries for the main OLS specification, 160 for the IV).

---

## Software

- **R** 4.6.2
- **R packages:** `haven`, `ivreg`, `sandwich`, `lmtest`, `ggplot2`, `knitr`, `kableExtra`, `dplyr`, `fixest`, `rmarkdown`

Install them with:

```r
install.packages(c("haven", "ivreg", "sandwich", "lmtest", "ggplot2",
                   "knitr", "kableExtra", "dplyr", "fixest", "rmarkdown"))
```

- A LaTeX distribution (e.g. TeX Live, MiKTeX or TinyTeX) to compile the report.

No random numbers are used, so no seed is needed.

---

## Differences from the original code

The original analysis was done in Stata. We rewrote it in R and used the authors' dataset only. Coefficients and standard errors match the paper to the third decimal:

- OLS: heteroskedasticity-robust standard errors HC1 (= Stata `, robust`).
- IV: HC0 standard errors (= Stata `ivreg2, robust`, no small-sample correction).
- Continent fixed effects enter as dummies, as in the original code.

The authors' original code and output are **not** included in this repository.

---

## References

- Alesina, A., Giuliano, P., & Nunn, N. (2013). On the Origins of Gender Roles: Women and the Plough. *Quarterly Journal of Economics*, 128(2), 469–530.
- Original replication package: https://www.dropbox.com/scl/fi/qaacivo811xrnik5jmdz0/Alesina_Giuliano_Nunn_QJE_2013_Replication_Materials.zip?e=2&file_subpath=%2FReplication_Materials&rlkey=n3q8pf0x2nee26vfilhmrvkqb&dl=0
