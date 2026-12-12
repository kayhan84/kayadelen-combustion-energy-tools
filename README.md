# Kayadelen Combustion & Energy Research Tools

Version 1.0.0 — numerically verified scientific calculator.

Open `index.html` locally in a browser. No server, MATLAB, or network is needed. Build from source using `python build.py`. The coefficients, steam module and algebraic expressions are unchanged. The evaluation guard now allows 298.15–<300 K only with explicit opt-in; this is unvalidated extrapolation and is flagged in results and CSV. The published 300–900 K domain and previous numerical evidence are unchanged.

The tool implements the 1,676-coefficient C1 Hermite equilibrium AFT surrogate in Kayadelen (2027), Fuel 431, 142420, https://doi.org/10.1016/j.fuel.2026.142420. No refitting. The IF97 Region 2/4 implementation uses the IAPWS R7-97(2012) formulation (https://iapws.org/technical-guidance/release/IF97-Rev). The application assumes gas-phase hydrocarbon fuels and dry air, constant-pressure equilibrium, and superheated steam at P_st = 1.01325 P + 4 bar with P in atm. It uses conservative reference-grid support; no experimental, kinetic, or safety-critical prediction is claimed.

## Verification
Author-provided MATLAB R2026a Update 1 results: 4,050 original-model and 1,900 XSteam/coupled AFT comparisons passed. Independent row-by-row checks of fixtures, outputs, hashes and tolerances passed. See VALIDATION.json for aggregate evidence. The original logs, local file paths, raw author source and private ResearchAgent components are excluded. This is a consistency audit, not cryptographic proof of authentic execution.

## License and attribution
MIT (see LICENSE) for the original software and author-owned contributions. Third-party scientific formulations and published coefficients retain their respective provenance and any applicable rights; the license does not grant rights the author does not hold. Cite the original Fuel article when using the model in research. The article DOI above is not a software DOI. The v1.0.0 application preserves the frozen rc.2 numerical engine identifier for traceability.

## Fixed oxidizer composition
Dry-air mole fractions: O2 = 0.2095, N2 = 0.7809, Ar = 0.0096, CO2 = 0, H2O = 0 (sum = 1). Injected steam is separate; s is kg steam/kg dry air. The application displays these fixed assumptions and appends them to both CSV exports. Oxidizer composition is not a model input. No calculation code or coefficients have changed from rc.2.
