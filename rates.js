const extraWords=JSON.parse(document.getElementById('extraWords').textContent)
const tariffs=[[69,119,219],[99,169,299],[149,239,399]],increments=[15,25,45],included=[100,150,200];
function calcRate(type,size,k){
 if(!Number.isFinite(size)||size<1||size>350||!tariffs[type]||k<0||k>2)return null
 return tariffs[type][k]+increments[k]*Math.max(0,Math.ceil((size-included[type])/50))
}
function formatEuro(v){
 return new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:'EUR',maximumFractionDigits:2,minimumFractionDigits:0}).format(v)
}
function rateLabel(type,size,k){
 const price=calcRate(type,size,k)
 return price===null?extraWords[8]:formatEuro(price)+' '+care[3]
}
function copyTariff(){
 el('quoteType').selectedIndex=el('rateType').selectedIndex
 el('quoteSize').value=el('rateSize').value
}
function priceCards(){
 const type=el('rateType').selectedIndex,size=Number(el('rateSize').value)
 el('formula').textContent=size<1?ui[15]:extraWords[5]+' '+included[type]+' m² · '+extraWords[6]+' · '+increments.map((n,k)=>['Essential','Comfort','Premium'][k]+' +'+formatEuro(n)).join(' / ')
 document.querySelectorAll('.plan .rate').forEach((box,k)=>{
 const price=calcRate(type,size,k),plan=['Essential','Comfort','Premium'][k]
 const tag=el('rateType').value+' · '+(size>=1?size+' m² · ':'')+rateLabel(type,size,k)
 const label=plan+' · '+tag
 box.replaceChildren()
 const amount=document.createElement('bdi');amount.textContent=price===null?extraWords[8]:formatEuro(price);box.append(amount,price===null?'':care[3])
 el('planTitle'+k).textContent=label
 const links=el('plan'+k).querySelectorAll('a')
 for(const a of links){
  if(!a.dataset.source)a.dataset.source=a.href
  const url=new URL(a.dataset.source),field=url.protocol==='mailto:'?'body':'text'
  url.searchParams.set(field,url.searchParams.get(field)+'\n'+tag)
  a.href=url.href.replaceAll('+','%20')
  if(url.hostname==='wa.me'&&box.parentElement.querySelector('.planWA'))box.parentElement.querySelector('.planWA').href=a.href
 }
 })
}
function estimateCost(){
 const ns=Array.from(document.querySelectorAll('[data-cost]'))
 const numbers=ns.map(i=>Math.round(Number(i.value)*100))
 const borrowed=numbers.pop(),total=numbers.reduce((a,b)=>a+b,0)
 const invalid=ns.some(n=>!n.validity.valid)
 el('grand').textContent=invalid?ui[19]:formatEuro(total/100)
 el('equity').textContent=invalid||borrowed>total?ui[19]:formatEuro((total-borrowed)/100)
}
document.addEventListener('DOMContentLoaded',()=>{
 for(const id of ['rateType','rateSize'])el(id).addEventListener('input',priceCards)
 for(const id of ['quoteType','quoteSize'])el(id).addEventListener('input',suggest)
 for(const id of ['size','property'])f[id].addEventListener('input',()=>{if(mode===1)suggest()})
 el('budget').addEventListener('input',estimateCost)
 priceCards();estimateCost()
})
