/* Port of the published S1 algebraic evaluator. No refitting. */
(function(root){
'use strict';
const C=typeof AFT_COEFFICIENTS!=='undefined'?AFT_COEFFICIENTS:require('./coefficients.json');
const groups=arr=>[1,2,3,4].map(r=>arr.filter(x=>x[0]===r));
const D=groups(C.dry),B=groups(C.steam);
const DOI='10.1016/j.fuel.2026.142420',VERSION='1.0.0-rc.2';
const HREF=3354.487471731085;
const fuels=[['Methane',4],['Ethane',3],['Propane',8/3],['Isobutane',2.5],['n-Pentane',2.4],['Hexane',14/6],['Heptane',16/7],['Iso-octane',18/8],['Decane',22/10],['Dodecane',26/12],['Hexadecane',34/16],['Benzene',1],['Toluene',8/7],['Propylbenzene',12/9],['Naphthalene',0.8]];
function region(phi,tu){return (phi<=1?0:2)+(tu<600?1:2);}
function baseline(phi,p,tu,hc,r){
 const [a,al,b,lam,a1,b1,c1,a2,b2,c2,a3,b3,c3]=C.gulder[r-1],sig=r<=2?phi:phi-0.7,th=tu/300;
 const x=a1+b1*sig+c1*sig**2,y=a2+b2*sig+c2*sig**2,z=a3+b3*sig+c3*sig**2;
 const xx=b1+2*c1*sig,yy=b2+2*c2*sig,zz=b3+2*c3*sig;
 const t=a*sig**al*Math.exp(b*(sig+lam)**2)*p**x*th**y*hc**z;
 const ap=al/sig+2*b*(sig+lam)+xx*Math.log(p)+yy*Math.log(th)+zz*Math.log(hc);
 return [t,t*ap,t*y/tu,t*(ap*y+yy)/tu];
}
function polynomial(rows,u,L,theta,psi,s,eta,wet){
 let f=0,fp=0,ft=0,fpt=0;
 for(const row of rows){
  const [,i,j,k,l]=row, c=row[row.length-1];
  const common=c*L**j*psi**l*(wet?s**row[5]*eta**row[6]:1);
  f+=common*u**i*theta**k;
  if(i>0)fp+=common*i*u**(i-1)*theta**k;
  if(k>0)ft+=common*k/300*u**i*theta**(k-1);
  if(i>0&&k>0)fpt+=common*i*k/300*u**(i-1)*theta**(k-1);
 }
 return [f,fp,ft,fpt];
}
function regional(phi,p,tu,hc,s,h,r=region(phi,tu)){
 const g=baseline(phi,p,tu,hc,r), u=phi-1,L=Math.log(p),theta=tu/300-1,psi=(hc-2)/2;
 const d=polynomial(D[r-1],u,L,theta,psi,0,0,false);
 const f=s===0?[0,0,0,0]:polynomial(B[r-1],u,L,theta,psi,s,(h-HREF)/1000,true);
 return g.map((v,i)=>v+d[i]-s*f[i]);
}
function hermite(x,x0,x1,y0,y1,d0,d1){const dx=x1-x0,q=(x-x0)/dx;return (2*q**3-3*q**2+1)*y0+(q**3-2*q**2+q)*dx*d0+(-2*q**3+3*q**2)*y1+(q**3-q**2)*dx*d1;}
function phiHermite(phi,p,tu,hc,s,h,r){
 if(phi<=1||phi>=1.075){const v=regional(phi,p,tu,hc,s,h,phi<=1?r:r+2);return [v[0],v[2]];}
 const a=regional(1,p,tu,hc,s,h,r),b=regional(1.075,p,tu,hc,s,h,r+2);
 return [hermite(phi,1,1.075,a[0],b[0],a[1],b[1]),hermite(phi,1,1.075,a[2],b[2],a[3],b[3])];
}
function temperature(phi,p,tu,hc,s,h){
 if((tu<=500||tu>=600)&&(phi<=1||phi>=1.075))return regional(phi,p,tu,hc,s,h)[0];
 if(tu<=500)return phiHermite(phi,p,tu,hc,s,h,1)[0];
 if(tu>=600)return phiHermite(phi,p,tu,hc,s,h,2)[0];
 const a=phiHermite(phi,p,500,hc,s,h,1),b=phiHermite(phi,p,600,hc,s,h,2);
 return hermite(tu,500,600,a[0],b[0],a[1],b[1]);
}
function evaluate(phi,p,tu,hc,s=0,h=NaN,allowLowTemperature=false){
 for(const [v,min,max,n] of [[phi,.3,1.6,'Equivalence ratio'],[p,1,50,'Pressure (atm)'],[tu,allowLowTemperature===true?298.15:300,900,'Reactant temperature (K)'],[hc,.8,4,'Atomic H/C'],[s,0,.2,'Steam/air mass ratio']])if(!Number.isFinite(v)||v<min||v>max)throw Error(`${n} must be within ${min}–${max}.`);
 if(s>0&&(!Number.isFinite(h)||h<=0))throw Error('Provide positive injected-steam enthalpy in kJ/kg.');
 const tad=temperature(phi,p,tu,hc,s,h),tdry=s===0?tad:temperature(phi,p,tu,hc,0,NaN),r=region(phi,tu),tg=baseline(phi,p,tu,hc,r)[0];
 if(!Number.isFinite(tad)||tad<=0)throw Error('Nonphysical prediction; verify input enthalpy and domain.');
 return {Tad_K:tad,Tdry_K:tdry,Tgulder_K:tg,dTdry_K:tdry-tg,Fsteam_K:s===0?0:(tdry-tad)/s,region:r};
}
const api={evaluate,regional,baseline,temperature,fuels,DOI,VERSION,HREF,counts:[C.gulder.flat().length,C.dry.length,C.steam.length]};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KayadelenAFT=api;
})(typeof globalThis!=='undefined'?globalThis:this);
