/* IAPWS R7-97(2012), Tables 10,11,34; equations 15–17,31.
   Attribution: International Association for the Properties of Water and Steam.
   https://iapws.org/technical-guidance/release/IF97-Rev
   Region 2 stable vapor and Region 4 saturation; not a general steam-table library. */
(function(root){'use strict';
const ideal=[[0,-9.6927686500217],[1,10.086655968018],[-5,-.005608791128302],[-4,.071452738081455],[-3,-.4071049823928],[-2,1.4240819171444],[-1,-4.383951131945],[2,-.28408632460772],[3,.021268463753307]];
const residual=[[1,0,-.0017731742473213],[1,1,-.017834862292358],[1,2,-.045996013696365],[1,3,-.057581259083432],[1,6,-.05032527872793],[2,1,-.000033032641670203],[2,2,-.00018948987516315],[2,4,-.0039392777243355],[2,7,-.043797295650573],[2,36,-.000026674547914087],[3,0,2.0481737692309e-8],[3,1,4.3870667284435e-7],[3,3,-.00003227767723857],[3,6,-.0015033924542148],[3,35,-.040668253562649],[4,1,-7.8847309559367e-10],[4,2,1.2790717852285e-8],[4,3,4.8225372718507e-7],[5,7,2.2922076337661e-6],[6,3,-1.6714766451061e-11],[6,16,-.0021171472321355],[6,35,-23.895741934104],[7,0,-5.905956432427e-18],[7,11,-1.2621808899101e-6],[7,25,-.038946842435739],[8,8,1.1256211360459e-11],[8,36,-8.2311340897998],[9,13,1.9809712802088e-8],[10,4,1.0406965210174e-19],[10,10,-1.0234747095929e-13],[10,14,-1.0018179379511e-9],[16,29,-8.0882908646985e-11],[16,50,.10693031879409],[18,57,-.33662250574171],[20,20,8.9185845355421e-25],[20,35,3.0629316876232e-13],[20,48,-4.2002467698208e-6],[21,21,-5.9056029685639e-26],[22,53,3.7826947613457e-6],[23,39,-1.2768608934681e-15],[24,26,7.3087610595061e-29],[24,40,5.5414715350778e-17],[24,58,-9.436970724121e-7]];
const n=[0,1167.0521452767,-724213.16703206,-17.073846940092,12020.82470247,-3232555.0322333,14.91510861353,-4823.2657361591,405113.40542057,-.23855557567849,650.17534844798];
function saturationK(p){if(!Number.isFinite(p)||p<.000611213||p>22.064)throw Error('Saturation pressure outside IF97 Region 4.');const b=p**.25,E=b*b+n[3]*b+n[6],F=n[1]*b*b+n[4]*b+n[7],G=n[2]*b*b+n[5]*b+n[8],D=2*G/(-F-Math.sqrt(F*F-4*E*G));return (n[10]+D-Math.sqrt((n[10]+D)**2-4*(n[9]+n[10]*D)))/2;}
function hRegion2(p,T){const tau=540/T;let d=0;for(const [j,a] of ideal)if(j)d+=a*j*tau**(j-1);for(const [i,j,a] of residual)if(j)d+=a*p**i*j*(tau-.5)**(j-1);return .461526*T*tau*d;}
const TMIN=450,TMAX=1000,EPS=1e-6;
// Reference-grid support reconstructed from the original V7 and PHI_EXT_V6 generator.
const PRESSURES=[1,3,5,7,10,15,20,25,30,40,50];
const STEAM_TEMPERATURES=[300,350,400,450,500,550,600,700,800,900,1000];
const sampledMin=p=>STEAM_TEMPERATURES.find(t=>t>saturationK((1.01325*p+4)/10));
// At intermediate pressure use the upper bracketing pressure's minimum; conservative policy.
function gridLowerBound(p){return sampledMin(PRESSURES.find(q=>q>=p));}
function bounds(patm){if(!Number.isFinite(patm)||patm<1||patm>50)throw Error('Combustion pressure must be 1–50 atm.');const pbar=1.01325*patm+4,p=pbar/10,ts=saturationK(p),gridMin=gridLowerBound(patm),lo=Math.max(gridMin,ts+2*EPS);return {pbar,p,ts,lo,hi:TMAX,gridMin};}
function fromTemperature(patm,T){const b=bounds(patm);if(!Number.isFinite(T)||T<TMIN||T>TMAX)throw Error('Steam-temperature range: 450–1000 K.');if(T<=b.ts+EPS)throw Error(`Superheated steam required: Tst must exceed ${b.ts.toFixed(4)} K at ${b.pbar.toFixed(4)} bar.`);if(T<b.gridMin)throw Error(`Below conservative reference-grid support: minimum ${b.gridMin} K at this pressure.`);return {p_st_bar:b.pbar,T_st_K:T,T_sat_K:b.ts,h_st_kJkg:hRegion2(b.p,T),source:'IAPWS-IF97 Region 2',mode:'temperature'};}
function fromEnthalpy(patm,h){const b=bounds(patm),a=hRegion2(b.p,b.lo),z=hRegion2(b.p,b.hi);if(!Number.isFinite(h)||h<a||h>z)throw Error(`Steam enthalpy outside allowed superheated range at this pressure (${a.toFixed(3)}–${z.toFixed(3)} kJ/kg).`);let l=b.lo,r=b.hi;for(let i=0;i<55;i++){const m=(l+r)/2;if(hRegion2(b.p,m)<h)l=m;else r=m;}const T=Math.max(b.lo,Math.min(b.hi,(l+r)/2));return {...fromTemperature(patm,T),h_st_kJkg:h,source:'User enthalpy; IF97 state checked',mode:'enthalpy'};}
const api={saturationK,hRegion2,bounds,fromTemperature,fromEnthalpy,TMIN,TMAX,PRESSURES,STEAM_TEMPERATURES,sampledMin,gridLowerBound};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KayadelenSteam=api;
})(typeof globalThis!=='undefined'?globalThis:this);
