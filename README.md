# Padma Erosion Case Study

**Can a past erosion rate predict the next ten years? A test on 40 years of published, measured data from the Padma.**

অতীতের ভাঙনের হার দিয়ে ভবিষ্যৎ বলা যায় কি না, পদ্মার প্রকাশিত আসল data দিয়ে তার পরীক্ষা।

**Live:** https://heijahid.github.io/padma-erosion-case-study/

## Result

Predicted erosion rate divided by the measured rate. 1.0 is perfect.

| Site | Period | Same as last period | Average so far | Straight-line trend |
|---|---|---|---|---|
| Padma | 1988–1994 | 0.38 | 0.38 | |
| Padma | 1994–2005 | 0.64 | 0.37 | **1.00** |
| Padma | 2005–2015 | 4.07 | 2.45 | **5.87** |
| Meghna, Chandpur | 2000–2010 | 3.10 | 3.10 | |
| Meghna, Chandpur | 2010–2020 | 10.21 | 20.96 | 0.00 |

The trend line was almost exactly right for 1994–2005 and nearly six times too high for the next decade. One good forecast does not validate a method.

## Limits

- Five forecasts at two sites. That is enough to show the methods can fail badly, not enough to rank them.
- These are areas for a whole reach. A single village can behave very differently.
- The Padma study compares images from different months (March, November, October, January). Water level affects where the bank appears.
- The 1975 image has 60 m pixels and the later ones 30 m.
- The Padma figures cover the full reach and the Meghna figures about 28 km of one bank, so compare the ratios, not the hectares.

## Measure your own site

The page includes a tool that measures banklines from satellite images in your browser:

1. Load images of the same place from different years.
2. Mark the same two fixed landmarks in every image and enter the real distance between them. This lines the images up.
3. Mark an asset, a direction, and the bank in each year.
4. Download a CSV that opens in [BD Riverbank Erosion Forecast](https://github.com/Heijahid/bd-riverbank-erosion-forecast).

No satellite images are included in this repository.

## Run

```bash
python analysis.py
python -m unittest discover tests
node tests/geo.test.js
```

## Data

| File | Source | Licence of the source |
|---|---|---|
| `data/padma_published.csv` | "Mapping and Monitoring Erosion-Accretion in an Alluvial River Using Satellite Imagery – The River Bank Changes of the Padma River in Bangladesh", *Quaestiones Geographicae*, 2018, Table 2. [doi:10.2478/quageo-2018-0027](https://doi.org/10.2478/quageo-2018-0027) | CC BY-NC-ND 3.0 |
| `data/meghna_chandpur_published.csv` | Hasan, Zaman and Faridatul, "Prediction of Dynamics of Riverbank Erosion: A Tale of the Riverine Town Chandpur Sadar", *Heliyon* 10(15), e35274, 2024. [PMC11334628](https://pmc.ncbi.nlm.nih.gov/articles/PMC11334628). Converted from km² to hectares. | CC BY-NC 4.0 |

The numbers belong to those studies: cite them, not this repository, and check the licences before commercial use. The forecast test is this repository's own work.

Code: MIT. Font: Anek Bangla, SIL Open Font License.
