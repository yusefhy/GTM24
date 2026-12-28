(()=>{
 const get=id=>document.getElementById(id)
 const [w,rates,paths,locations]=JSON.parse(get('data21').textContent)
 const town=get('zone21'),size=get('built21'),total=get('total21'),pdf=get('report21')
 const euro=x=>new Intl.NumberFormat(w[0],{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(x)
 const selected=paths.indexOf(new URLSearchParams(location.search).get('zone'))
 if(selected>=0){
  town.value=String(selected)
  f.city.defaultValue=locations[selected]
  form.querySelectorAll('[name=area]').forEach(x=>x.defaultChecked=+x.dataset.index===selected)
 }
 function compute(){
  const price=rates[+town.value],ok=size.value&&size.validity.valid&&price
  get('ref21').textContent=euro(price)+' / m²'
  total.textContent=ok?euro(price*Number(size.value)):'—'
  pdf.disabled=!ok
 }
 town.onchange=size.oninput=compute;compute()
 function print(title,lines){
  const sheet=document.createElement('article')
  sheet.id='sheet21'
  for(const [k,v] of [['h2','GTM24  /  PRIVATE REAL ESTATE'],['small',new Date().toLocaleDateString(w[0])],['h1',title],...lines,['hr',''],['p','GTM24 · Torremolinos · info@gtm24.es · +34 663 366 376']]){
   const tag=document.createElement(k);tag.textContent=v;sheet.append(tag)
  }
  get('sheet21')?.remove();document.body.append(sheet);window.print()
 }
 pdf.onclick=()=>{compute();if(!pdf.disabled)print(w[4]+' · '+town.selectedOptions[0].textContent,[['p',w[2]+' · '+size.value+' m²'],['p',w[3]+' · '+get('ref21').textContent],['h2',total.textContent],['p',w[5]],['p','idealista · 11/2026 · '+get('valor').querySelector('small a').href]])}
 get('samplePrint').onclick=()=>print(get('sample').querySelector('.tag').textContent,[['h2','Torremolinos · Comfort'],['p',get('sample').querySelector('p').textContent],['p',get('club').querySelector('small').textContent]])
 get('request21').onclick=()=>{show(2);f.city.value=locations[+town.value];f.city.dispatchEvent(new Event('input'));if(!pdf.disabled)f.more.value=w[2]+' · '+size.value+' m²'}
 get('join21').onclick=()=>{show(6);get('heading').textContent='GTM24 Private Club';f.more.value=w[9]}
 get('ask21').onclick=()=>{show(9);get('heading').textContent='GTM24 Concierge';f.more.value=get('choose21').value}
})()
