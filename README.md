# Geospatial Heritage Science

A free, open learning path into remote sensing, GIS, scientific dating and AI for archaeology, written for students of archaeology and history who are new to these tools.

**Live site:** https://soniadas123.github.io/geospatial-heritage-science/

A project by **Sonia Das**. Website content, research, design and code by Sonia Das.

## What is on the site

### Lessons
Short lessons, best taken in order. Each ends with a small exercise you can do on your own computer.

1. Seeing from above
2. Reading satellite images
3. Cropmarks and vegetation
4. Old maps as evidence
5. Old satellite photographs
6. Height and terrain
7. Checking on the ground
8. Putting a date on a site (radiocarbon dating), *coming soon*
9. Building a site database
10. Ethics and protection

### Hands-on practice
Click-by-click guides using free, no-code tools: Google Earth Pro or GeoLibre, QGIS basics, georeferencing an old map, making an NDVI image, and exploring elevation.

### Modern geospatial tools
- **Watching World Heritage sites from space:** the World Heritage Site Monitor, a Google Earth Engine app with four linked views of any World Heritage site (true colour, false colour, radar and night lights). Research and code by Sonia Das.
- **Next step: Python**, *coming soon*
- **Agentic AI for archaeology**, *coming soon*

Also: a Start here page, a list of free data sources, and a glossary of every technical term in plain language.

## Principles
- **Free and open.** Every exercise uses publicly available data and free software.
- **No code first.** Lessons start with point-and-click tools; code comes later, and is optional.
- **Original material.** Published research is cited by DOI rather than reproduced.

## Run it locally
The site is plain HTML and CSS with no build step. Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

then visit http://localhost:8000.

## Structure

```
index.html, start-here.html, about.html, data-sources.html, glossary.html
lessons/        the ten lessons
hands-on/       practical exercises
modern-tools/   cloud and AI tools
images/         screenshots and banner images
style.css       shared styles (light and dark mode)
script.js       mobile menu
```

## Contributing
Corrections and suggestions are welcome. Please open an issue or a pull request.

## Licence
- **Content** (lessons, guides, glossary, diagrams and original images): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Reuse and adapt freely, with credit.
- **Code** (`style.css`, `script.js`, HTML markup): MIT.

Suggested credit: *Geospatial Heritage Science by Sonia Das, licensed under CC BY 4.0.*

Copernicus imagery, third-party interfaces shown in screenshots, and cited publications keep their own terms. See [LICENSE](LICENSE) for details.

## Credits
Satellite imagery in screenshots contains modified Copernicus Sentinel data, viewed in the Copernicus Browser and Google Earth Engine. Diagrams on this site are AI-generated illustrations, reviewed by a human.
