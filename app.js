
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('es-ES',{style:'currency',currency:'EUR'});
const REF=new Date('2012-02-12T00:00:00');
$('fin').value=new Date().toISOString().slice(0,10);
function months(a,b){ // meses completos + fracción redondeada a mes completo
  if(b<=a) return 0;
  let m=(b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth());
  const t=new Date(a); t.setMonth(t.getMonth()+m);
  if(t>b){ m--; }
  const t2=new Date(a); t2.setMonth(t2.getMonth()+m);
  if(t2<b) m++; return Math.max(0,m);
}
function calc(){
  const a=new Date($('ini').value+'T00:00:00'), b=new Date($('fin').value+'T00:00:00');
  const sal=+$('sal').value||0, tipo=$('tipo').value, vac=+$('vac').value||0;
  const dia=sal/365; let dias=0, tope='—', det='';
  if(isNaN(a)||isNaN(b)||b<=a){ $('r-total').textContent='Revisa las fechas'; return; }
  const mt=months(a,b);
  if(tipo==='imp'){
    if(a>=REF){ dias=33*mt/12; if(dias>720){dias=720;tope='24 mensualidades';} det='33 días por año trabajado.'; }
    else { const m1=months(a,REF), m2=mt-m1; const d1=45*m1/12, d2=33*Math.max(0,m2)/12;
      if(d1>720){ dias=Math.min(d1,1260); tope=d1>1260?'42 mensualidades':'Se mantiene lo generado hasta 2012'; }
      else { dias=Math.min(d1+d2,720); if(d1+d2>720) tope='24 mensualidades'; }
      det=`${(m1/12).toFixed(2).replace('.',',')} años a 45 días (antes del 12/02/2012) + ${(Math.max(0,m2)/12).toFixed(2).replace('.',',')} años a 33 días.`; }
  } else if(tipo==='obj'){ dias=20*mt/12; if(dias>360){dias=360;tope='12 mensualidades';} det='20 días por año trabajado.'; }
  else { dias=12*mt/12; det='12 días por año trabajado.'; }
  const total=dias*dia;
  $('r-total').textContent=fmt(total); $('r-dia').textContent=fmt(dia);
  $('r-ant').textContent=`${Math.floor(mt/12)} años y ${mt%12} meses`;
  $('r-dias').textContent=dias.toFixed(2).replace('.',','); $('r-tope').textContent=tope;
  $('r-vac').textContent=fmt(vac*dia); $('r-detalle').textContent=det;
  const lr=$('l-res'); if(lr) lr.value=`${$('tipo').selectedOptions[0].text}: ${fmt(total)} (${$('r-ant').textContent})`;
}
['ini','fin','sal','tipo','vac'].forEach(id=>$(id).addEventListener('input',calc));
$('share').addEventListener('click',async()=>{ const t=`Mi indemnización estimada por ${$('tipo').selectedOptions[0].text.toLowerCase()}: ${$('r-total').textContent} (${$('r-ant').textContent} trabajados). Calcúlalo tú:`;
  try{ if(navigator.share) await navigator.share({title:document.title,text:t,url:location.href}); else { await navigator.clipboard.writeText(t+' '+location.href); $('share').textContent='¡Copiado!'; } }catch(e){} window.siteTrack&&siteTrack('share'); });
let tracked=false; $('sal').addEventListener('change',()=>{if(!tracked&&window.siteTrack){siteTrack('calc-used');tracked=true;}});
calc();
