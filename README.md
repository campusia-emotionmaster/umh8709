# umh8709 · Técnicas analíticas de productos e ingredientes para el cuidado de la piel

Laboratorios interactivos de **Técnicas analíticas de productos e ingredientes para el cuidado de la piel** (UMH 8709, optativa, 4 ECTS), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8709/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=calib`, `uv`, `cromato`, `reologia`, `traza`, `matriz`, `calidad` o `norma`.

> *English summary.* Eight interactive labs (calibration and limits, UV-Vis spectroscopy, chromatography, rheology, traces and conformity, sample preparation and matrix effect, quality control, regulatory map). Each follows predict → experiment → explain → practise. All data are simulated or illustrative; challenges are generated and marked by code; each numerical simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official UMH objectives is a proposal pending review by the teaching staff. The regulatory map is a simplified teaching model, not regulatory or legal advice.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Calibración y límites | Recta de calibrado con ruido y una muestra desconocida | Regresión, concentración inversa, LOD = 3,3σ/S y LOQ = 10σ/S (ICH Q2), recuperación, dilución |
| Espectroscopía UV-Vis | Un filtro UV: concentración, paso óptico y luz difusa | Beer–Lambert, %T, intervalo lineal, factor de dilución |
| Cromatografía | Dos picos: fuerza de la fase móvil y eficacia de la columna | Factor de retención, selectividad, platos, resolución y ecuación maestra |
| Reología | Curva de viscosidad de una crema y cremado de una emulsión | Ley de la potencia y tensión umbral, índice de flujo, velocidad de Stokes, span |
| Trazas y conformidad | De la lectura del equipo al contenido del producto | mg/kg = µg/g = ppm, factor de dilución, incertidumbre combinada y expandida, decisión conforme / dudosa / no conforme |
| Matriz y extracción | pH y extracción de un analito ionizable; efecto matriz | Henderson–Hasselbalch, extracciones sucesivas, efecto matriz, adición patrón, patrón interno |
| Control de calidad | Carta de control con deriva y puntuación z | Reglas de Shewhart/Westgard (1₃s, 2₂s, 4₁s, 10 seguidos), z, RSD y sesgo |
| Normativa | Mapa de situaciones del laboratorio → documento | Opción múltiple y verdadero/falso sobre anexos y artículos del Reglamento (CE) 1223/2009, ISO 22716, ISO 11930, ISO 17516, BPL de la OCDE y guías de validación |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

Los objetivos de la asignatura son los **literales de la ficha de la UMH** (asignatura 8709, validada el 22/06/2026). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** los cuatro objetivos de la ficha de forma parcial: principios de las técnicas (calibración, UV-Vis, cromatografía), idoneidad del método según matriz, analito y límites de detección, interpretación de espectros, cromatogramas y cartas de control, y un mapa de normativa y guías.
- **No cubre** la espectrometría de masas, la RMN ni el IR, las determinaciones de alérgenos concretas, los enfoques ómicos, las muestras biológicas más allá del efecto matriz ni las cuestiones medioambientales (unidad 4 de la ficha). Tampoco sustituye a las sesiones prácticas de laboratorio ni a su documentación (25 % de la nota), a los cuestionarios de teoría (25 %) ni al examen final (50 %).
- El único resultado de aprendizaje de la ficha (identificar grupos funcionales, su reactividad y diseñar nuevos compuestos) no se corresponde con las unidades didácticas de esta asignatura y parece arrastrado de otra; la app no lo trabaja.
- El **mapa normativo** es un modelo docente: resume qué anexo, artículo o norma responde a cada pregunta, sin límites legales numéricos. **No es asesoría regulatoria ni jurídica**; los anexos y las normas se actualizan y hay que consultar la versión vigente.
- El límite que se compara en el laboratorio de trazas es un valor docente, no un límite legal.

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos simulados: sirven para razonar y practicar el cálculo, no para validar un método real, analizar muestras reales, certificar un producto ni tomar decisiones regulatorias.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (calibración, UV-Vis, cromatografía, extracción, reología, trazas, control de calidad, generación y corrección de retos, dominio, agregación, validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Currie (1995) doi:10.1351/pac199567101699 · Thompson, Ellison y Wood (2002) doi:10.1351/pac200274050835 · Shabir (2003) doi:10.1016/S0021-9673(02)01536-4 · Matuszewski et al. (2003) doi:10.1021/ac020361s · Westgard et al. (1981) doi:10.1093/clinchem/27.3.493 · Salvador y Chisvert (eds.), *Analysis of cosmetic products* (Elsevier; bibliografía de la ficha). La lista completa está en la propia app.

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Enrique Barrajón-Catalán ([0000-0001-8113-0795](https://orcid.org/0000-0001-8113-0795)), Rocío Díaz-Puertas ([0000-0002-3288-5697](https://orcid.org/0000-0002-3288-5697)), Vicente Micol ([0000-0001-8089-0696](https://orcid.org/0000-0001-8089-0696)), Francisco Javier Álvarez-Martínez ([0000-0002-5275-1282](https://orcid.org/0000-0002-5275-1282)) y María Losada-Echeberría ([0000-0002-9083-3692](https://orcid.org/0000-0002-9083-3692)), Universidad Miguel Hernández de Elche. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación. El ORCID de Vicente Micol consta con confianza media (único registro) y debe confirmarse.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25336409.svg)](https://doi.org/10.5281/zenodo.25336409)

Borrás Rocher, F., Barrajón-Catalán, E., Díaz-Puertas, R., Micol, V., Álvarez-Martínez, F. J. y Losada-Echeberría, M. (2026). *umh8709: interactive labs for Analytical techniques for skincare products and ingredients (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. Zenodo. https://doi.org/10.5281/zenodo.25336409

El DOI 10.5281/zenodo.25336409 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25336410. Los metadatos de cita están en `CITATION.cff`.
