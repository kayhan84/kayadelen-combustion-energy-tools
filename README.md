# Kayadelen Combustion & Energy Research Tools

Version 1.0.0 — numerically verified scientific calculator.

Open `index.html` locally in a browser. No server, MATLAB, or network is needed. Build from source using `python build.py`. The coefficients, steam module and algebraic expressions are unchanged. The evaluation guard now allows 298.15–<300 K only with explicit opt-in; this is unvalidated extrapolation and is flagged in results and CSV. The published 300–900 K domain and previous numerical evidence are unchanged.

The tool implements the 1,676-coefficient C1 Hermite equilibrium AFT surrogate in Kayadelen (2027), Fuel 431, 142420, https://doi.org/10.1016/j.fuel.2026.142420. No refitting. The IF97 Region 2/4 implementation uses the IAPWS R7-97(2012) formulation (https://iapws.org/technical-guidance/release/IF97-Rev). The application assumes gas-phase hydrocarbon fuels and dry air, constant-pressure equilibrium, and superheated steam at P_st = 1.01325 P + 4 bar with P in atm. It uses conservative reference-grid support; no experimental, kinetic, or safety-critical prediction is claimed.

## Use the online calculator

[Launch the browser calculator](https://kayhan84.github.io/kayadelen-combustion-energy-tools/). No account or installation is required for calculations. If the hosted page is unavailable, open the repository's `index.html` locally.

### Reproducible example

Select methane, equivalence ratio 1, pressure 10 atm and reactant temperature 700 K. With no steam, the predicted AFT is 2489.920 K. Then set steam/air mass ratio to 0.10 and select steam temperature mode at 700 K. The injected steam pressure is 14.1325 bar, enthalpy is 3315.718 kJ/kg and predicted AFT is 2293.016 K. Export CSV to retain the inputs and calculation metadata. These are software example outputs, not measurements.

### Model limits

Published input domain: equivalence ratio 0.3–1.6, absolute pressure 1–50 atm, reactant temperature 300–900 K, atomic H/C 0.8–4, steam/dry-air mass ratio 0–0.20. Steam must be superheated and within the pressure-dependent reference-grid bounds. The optional 298.15–<300 K extension is not independently validated. The 15 reference fuels are supported directly; other hydrocarbons are represented approximately by H/C. This is an equilibrium temperature surrogate, not a finite-rate kinetic or emissions model.

## Verification
Author-provided MATLAB R2026a Update 1 results: 4,050 original-model and 1,900 XSteam/coupled AFT comparisons passed. Independent row-by-row checks of fixtures, outputs, hashes and tolerances passed. See VALIDATION.json for aggregate evidence. The original logs, local file paths, raw author source and private ResearchAgent components are excluded. This is a consistency audit, not cryptographic proof of authentic execution.

## License and attribution
MIT (see LICENSE) for the original software and author-owned contributions. Third-party scientific formulations and published coefficients retain their respective provenance and any applicable rights; the license does not grant rights the author does not hold. Cite the original Fuel article when using the model in research. The article DOI above is not a software DOI. The v1.0.0 application preserves the frozen rc.2 numerical engine identifier for traceability.

## Fixed oxidizer composition
Dry-air mole fractions: O2 = 0.2095, N2 = 0.7809, Ar = 0.0096, CO2 = 0, H2O = 0 (sum = 1). Injected steam is separate; s is kg steam/kg dry air. The application displays these fixed assumptions and appends them to both CSV exports. Oxidizer composition is not a model input. No calculation code or coefficients have changed from rc.2.
