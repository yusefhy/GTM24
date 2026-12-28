const el=id=>document.getElementById(id);
const [o,t,estimate]=JSON.parse(el('words').textContent);
const form=el('lead'), f=form.elements, modal=el('box'), textBox=el('result');
const ui=JSON.parse(el('ui').textContent);
let mode=0,files=[],subject='';
el('chatLang').onchange=function(){
 el('quick').href=this.value;
 el('code').textContent=['DE','ES','EN','NL','FR','AR','RU'][this.selectedIndex];
 this.parentElement.querySelector(".flag").src=window.localFiles["/"+this.selectedOptions[0].lang+".svg"];
};
function toggle(group,hide){
 group.hidden=hide;
 group.querySelectorAll('input,select,textarea').forEach(x=>x.disabled=hide);
}
const [j,care,towns]=JSON.parse(el('journey').textContent);
let chosen='',recommended='',draftKind='',criteria={},busy=false;
const clearPhotos=()=>{files.forEach(x=>URL.revokeObjectURL(x.url));files=[];el('gallery').replaceChildren();el('warn').textContent=''};
form.addEventListener('change',({target})=>{
 if(target.name!=='area'||!target.checked)return;
 for(const box of form.querySelectorAll('[name=area]')){
  if(box!==target && [box,target].some(x=>towns[x.dataset.index]==='Costa del Sol'))box.checked=false;
 }
});
function resetForm(){
 selectedRequest=null
 el('board28').checked=false
 clearPhotos();form.reset();textBox.value='';subject='';recommended='';
 delete f.amount.dataset.rent;delete f.amount.dataset.sale;
 for(const d of form.querySelectorAll('details'))d.open=false;
 for(const field of f)field.setCustomValidity?.('');
 el('replyTo').value='';el('sendStatus').textContent='';el('receipt').hidden=true;
 el('suggestion').hidden=true;el('attachments').hidden=true;
 el('sendMail').removeAttribute('href');el('sendWA').removeAttribute('href');
}
function fields(){
 const rent=f.intent.value===o[7];
 toggle(el('core'),mode>=6);
 if(mode<6){
  toggle(el('purpose'),mode===1||mode===2);
  toggle(el('transaction'),mode===1||mode===2);
  toggle(f.year.closest('label'),f.reno.value!==o[14]);
 }
 toggle(el('searchBox'),mode!==6);toggle(el('assistBox'),mode!==7);
 toggle(el('careBox'),mode!==8&&mode!==1);
 toggle(el('planInputs'),mode!==8);
 toggle(el('photoZone'),mode===6||mode>=9);
 toggle(el('bankTopics'),mode!==10);
 updatePlot();
 f.year.max=new Date().getFullYear();
 for(const [field,index] of [[f.amount,17],[f.timing,19]])field.closest('label').querySelector('span').textContent=o[index+Number(rent)];
 f.amount.value=f.amount.dataset[rent?'rent':'sale']||'';
}
function show(n,plan=''){
 if(busy)return;
 resetForm();chosen=plan;mode=n;
 if(n===3||n===5)f.intent.value=n===3?o[7]:o[8];
 el('heading').textContent=({1:t[10],2:estimate,6:j[3],7:j[1],8:plan||j[61],9:j[2],10:banking[0]})[n]||o[2];
 el('contactInfo').open=n>=6;
 el('review').hidden=true;form.hidden=false;fields();if(mode===8){copyTariff();suggest()}beginSteps();if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function suggest(){
 const picks=Array.from(form.querySelectorAll('[name=services]:checked'),x=>Number(x.dataset.index));
 const freq=f.frequency.selectedIndex;
 recommended=chosen||(!freq&&!picks.length?'':picks.some(k=>k>=8)||freq===3||freq===4?'Premium':picks.some(k=>[2,6].includes(k))||freq===2?'Comfort':'Essential');
 const index=['Essential','Comfort','Premium','Signature'].indexOf(recommended);
 el('suggestion').hidden=index<0;
 const type=mode===8?el('quoteType').selectedIndex:f.property.selectedIndex-1,size=Number(mode===8?el('quoteSize').value:f.size.value);
 if(index>=0)el('suggestion').textContent=(chosen?'':j[43]+' · ')+recommended+' · '+rateLabel(type,size,index)+(index===3?'':' · '+care[4+index])+' · '+extraWords[4];
}
form.addEventListener('change',e=>{
 if(e.target.name==='intent'&&(mode===3||mode===5||mode===4||mode===0)){
  const next=e.target.value===o[7]?3:5;
  if(mode!==next&&[3,5].includes(mode)){
   mode=next;fields()
  }
  mode=next;
 }
 if(e.target.name==='services'||e.target.name==='frequency')suggest()
});
form.addEventListener('input',()=>{
 f.high.setCustomValidity(f.high.value&&+f.low.value>+f.high.value?ui[19]:'');
 f.end.setCustomValidity(f.end.value&&f.start.value>f.end.value?ui[19]:'');
});
f.amount.oninput=()=>{f.amount.dataset[f.intent.value===o[7]?'rent':'sale']=f.amount.value};
const reasons={intent:18,size:15,rooms:16,city:17,year:0};
form.addEventListener('invalid',e=>{
 const target=e.target;
 const section=target.closest('details');if(section)section.open=true;
 if(['high','end'].includes(target.name)&&target.validity.customError)return;target.setCustomValidity('');
 const key=reasons[target.name];
 target.setCustomValidity(isPlot()&&target.name==='size'?plotWords[2]+' *':target.name==='year'?o[43]:key&&target.validity.valueMissing?ui[key]:ui[19])
},true);
form.addEventListener('input',e=>{
 if(!['high','end'].includes(e.target.name))e.target.setCustomValidity('');
 if(e.target.name==='intent')for(const r of f.intent)r.setCustomValidity('')
});
form.onchange=e=>{if(['reno','intent','property','type'].includes(e.target.name))fields()};
function update(){
 el('sendMail').href='mailto:info@gtm24.es?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(textBox.value);
 el('sendWA').href='https://wa.me/34663366376?text='+encodeURIComponent('GTM24 · '+t[0].toUpperCase()+'\n'+textBox.value);
 el('copyBtn').textContent=t[25];
}
textBox.oninput=update;
form.onsubmit=e=>{
 e.preventDefault();
 if(!stepValid())return
 if(stepNo<journeySteps.length-1){paintStep(stepNo+1);return}
 if(mode<6&&!isPlot()&&!geoCurrent()){
  paintStep(1);
  geoMsg.textContent=geo[12];(geoPoint?geoTick:el('geoGo')).focus();return
 }
 const rent=f.intent.value===o[7];
 draftKind=({1:'manage',2:'value',6:'search',7:'assist',8:'care',9:'advice',10:'banking'})[mode]||(rent?'rent':'sell');
 const kind=isPlot()?plotWords[1]+' · '+plotActions[Number(rent)]:mode>=6||mode===1||mode===2?el('heading').textContent:rent?o[47]:o[46];
 const area=Array.from(form.querySelectorAll('[name=area]:checked'),x=>towns[x.dataset.index]);
 const place=mode===6?area.join(', '):mode<6?f.city.value.trim():f.city.defaultValue;
 criteria={places:mode===6?area:place?[place]:[],low:+f.low.value,high:+f.high.value,minSize:+f.minSize.value,beds:f.beds.disabled?0:+f.beds.value,size:+f.size.value,price:+f.amount.value,type:mode===6?f.type.selectedIndex:f.property.selectedIndex,plan:chosen};
 if(mode===6||mode===7)criteria.financeStatus=(mode===6?f.finance:f.assistFinance).selectedIndex
 subject=['GTM24',kind,place].filter(Boolean).join(' · ');
 el('allow28').hidden=draftKind!=='search'
 const lines=[kind];
 if(selectedRequest&&draftKind==='sell'){
  criteria.replyRef=selectedRequest.ref
  lines.push(boardCopy[0]+' · GTM–'+selectedRequest.ref)
 }
 if(isPlot()){criteria.plotLocation=f.plotPlace.value.trim();criteria.landUse=f.landUse.value.trim();criteria.asset="land"}
 else if(mode<6){criteria.address=geoPoint;lines.push('CartoCiudad · '+geoPoint.label)}
 textBox.readOnly=mode<6;
 if(mode>6&&place)lines.push(o[11]+' – '+place);
 if(mode===8){
  lines.push(t[18]+' – '+el('quoteType').value);
  if(el('quoteSize').value)lines.push(o[9]+' – '+el('quoteSize').value);
  criteria.type=el('quoteType').selectedIndex+1;criteria.size=+el('quoteSize').value
 }
 if(recommended)lines.push(el('suggestion').textContent);
 for(const input of f){
  if(input.disabled||input.name==='street'||input.name==='intent'||!input.name||!input.value.trim()||['radio','checkbox'].includes(input.type)&&!input.checked)continue;
  const title=['radio','checkbox'].includes(input.type)?input.closest('fieldset').querySelector('legend'):input.closest('label').querySelector('span');
  lines.push(title.textContent.replace(/\s\*$/,'')+' – '+input.value.trim());
 }
 textBox.value=lines.join('\n');update();
 el('replyTo').value=f.email.value.trim()||f.phone.value.trim();
 el('sendStatus').textContent='';
 el('attachments').hidden=!files.length;
 el('sharePics').hidden=!files.length||!navigator.canShare?.({files:files.map(x=>x.file)});
 form.hidden=true;el('review').hidden=false;modal.scrollTop=0;el('review').scrollTop=0;el('heading').focus({preventScroll:true});
};
el('sendDirect').onclick=async function(){
 const contact=el('replyTo').value.trim(),summary=textBox.value.trim();
 const msg=el('sendStatus');
 if(!summary||!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)||/^\+?[0-9٠-٩ ()-]{6,32}$/.test(contact)&&contact.replace(/[^0-9٠-٩]/g,'').length>=6)){
  msg.textContent=summary?j[54]:ui[19];(summary?el('replyTo'):textBox).focus();return
 }
 const body=new FormData();
 body.set('summary',summary+'\n'+t[5]+' · '+contact);body.set('lang',t[0]);body.set('kind',draftKind);body.set('criteria',JSON.stringify({...criteria,boardPermission:draftKind==='search'&&el('board28').checked}));
 for(const item of files)body.append('photos',item.file);
 const controls=modal.querySelectorAll('button');controls.forEach(b=>b.disabled=true);textBox.readOnly=true;
 this.disabled=busy=true;msg.textContent='…';
 try{
  const res=await fetch('/api/inbox',{method:'POST',headers:{'X-GTM':'1'},body});
  if(res.status===409){msg.textContent=boardCopy[14];return}
  if(res.status===422||res.status===503){msg.textContent=geo[res.status===422?12:6];return}if(!res.ok)throw Error();
  const data=await res.json();if(!data.id)throw Error();
  resetForm();el('review').hidden=true;el('receipt').hidden=false;
  el('receipt').querySelector('p').textContent='GTM24 · '+data.id.slice(0,8);modal.scrollTop=0;
 }catch{msg.textContent=j[56]}finally{busy=this.disabled=false;controls.forEach(b=>b.disabled=false);textBox.readOnly=mode<6}
};
modal.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
modal.addEventListener('close',()=>{if(!busy&&!modal.open)resetForm()});
el('copyBtn').onclick=async()=>{try{await navigator.clipboard.writeText(textBox.value);el('copyBtn').textContent=o[45]}catch{textBox.select();if(document.execCommand('copy'))el('copyBtn').textContent=o[45]}};
el('review').querySelector('button[onclick]').onclick=()=>{el('review').hidden=true;form.hidden=false;paintStep(stepNo)};
el('clearForm').onclick=()=>{
 if(!confirm(ui[14]))return;
 files.forEach(x=>URL.revokeObjectURL(x.url));files=[];el('gallery').replaceChildren();el('warn').textContent='';
 form.reset();textBox.value='';subject='';update();delete f.amount.dataset.rent;delete f.amount.dataset.sale;
 for(const d of form.querySelectorAll('details'))d.open=false;
 show(mode,chosen);
};
el('photos').onchange=e=>{
 el('warn').textContent='';
 for(const file of e.target.files){
  if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>4000000||files.length>=6){el('warn').textContent=j[57];continue}
  const item={file,url:URL.createObjectURL(file)};files.push(item);
  const card=document.createElement('figure'),img=new Image(),del=document.createElement('button');
  img.src=item.url;img.alt=file.name;del.type='button';del.textContent='×';del.setAttribute('aria-label',o[30]+' '+file.name);
  del.onclick=()=>{URL.revokeObjectURL(item.url);files=files.filter(x=>x!==item);card.remove()};
  card.append(img,del);el('gallery').append(card)
 }
 e.target.value='';
};
el('sharePics').onclick=async()=>{try{await navigator.share({files:files.map(x=>x.file),text:textBox.value,title:subject})}catch(err){if(err.name!=='AbortError')el('sharePics').hidden=true}};
async function base64(blob){
 return new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1].replace(/.{76}/g,'$&\r\n'));reader.onerror=fail;reader.readAsDataURL(blob)})
}
el('draft').onclick=async function(){
 this.disabled=true;
 try{
  const sep='gtm24_'+Date.now(),parts=['X-Unsent: 1','To: info@gtm24.es','Subject: GTM24 - Costa del Sol','MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+sep+'"','','--'+sep,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',await base64(new Blob([textBox.value]))];
  for(const [i,{file}] of files.entries()){
   const name='GTM24-'+(i+1)+'.'+file.type.split('/')[1].replace(/[^a-z0-9]/gi,'');
   parts.push('--'+sep,'Content-Type: '+file.type,'Content-Disposition: attachment; filename="'+name+'"','Content-Transfer-Encoding: base64','',await base64(file))
  }
  parts.push('--'+sep+'--','');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([parts.join('\r\n')],{type:'message/rfc822'}));a.download='GTM24.eml';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{this.parentElement.querySelector('small').textContent=ui[20]}finally{this.disabled=false}
};

// Use vector flags on desktop browsers, including systems without flag emoji.
if ('showPopover' in HTMLElement.prototype && matchMedia('(pointer:fine)').matches) {
 for(const select of document.querySelectorAll('.lang select,#chatLang')){
  const host=select.parentElement, chat=select.id==='chatLang';
  const trigger=document.createElement('button'),list=document.createElement('div');
  trigger.className='flagToggle';
  list.className='flagList';
  list.popover='auto';
  document.body.append(list);
  trigger.popoverTargetElement=list;
  function refreshFlags(){
   trigger.setAttribute('aria-label',select.getAttribute('aria-label')+' · '+select.selectedOptions[0].text);
   Array.from(list.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===select.selectedIndex)));
  }
  for(const option of select.options){
   const btn=document.createElement('button'),img=document.createElement('img'),name=document.createElement('bdi');
   img.className='flag';img.src=window.localFiles['/'+option.lang+'.svg'];img.alt='';
   name.lang=option.lang;name.textContent=option.text.slice(option.text.indexOf(' ')+1);
   btn.append(img,name);
   btn.onclick=()=>{
    list.hidePopover();trigger.focus();
    select.selectedIndex=option.index;
    refreshFlags();select.dispatchEvent(new Event('change'));
   };
   list.append(btn);
  }
  list.addEventListener('beforetoggle',e=>{
   if(e.newState!=='open')return;
   const box=host.getBoundingClientRect();
   list.style.left=Math.max(6,Math.min(innerWidth-216,box.left+box.width/2-103))+'px';
   const up=box.top>innerHeight/2;list.style.top=list.style.bottom="auto";if(up)list.style.bottom=(innerHeight-box.top+8)+'px';
   else list.style.top=(box.bottom+8)+'px';
   list.style.maxHeight=Math.max(60,(up?box.top:innerHeight-box.bottom)-16)+'px';
  });
  select.hidden=true;host.append(trigger);refreshFlags();
  window.addEventListener('scroll',()=>{if(list.matches(':popover-open'))list.hidePopover()},{passive:true});
 }
}

const geo=JSON.parse(el('geoWords').textContent), geoTick=el('geoCheck'), geoMsg=el('geoMsg'), geoList=el('geoList');
let geoPoint=null,geoSeq=0,geoWait;
function clearGeo(){
 clearTimeout(geoWait);geoSeq++;geoPoint=null;geoTick.checked=false;
 el("googleCheck")?.remove()
 el('geoResult').hidden=true;el('geoMap').removeAttribute('href');geoList.replaceChildren();geoMsg.textContent='';
}
function geoCurrent(){
 return geoPoint&&geoPoint.city===f.city.value.trim()&&geoPoint.street===f.street.value.trim()&&geoTick.checked;
}
async function findGeo(){
 clearGeo();
 const city=f.city.value.trim(),street=f.street.value.trim(),seq=geoSeq;
 if(!city||street.length<3){geoMsg.textContent=geo[5];(!city?f.city:f.street).focus();return}
 geoMsg.textContent='…';
 try{
  const response=await fetch('/api/address',{method:'POST',headers:{'X-GTM':'1','Content-Type':'application/json'},body:JSON.stringify({city,street})});
  if(!response.ok)throw Error();
  const results=await response.json();
  if(seq!==geoSeq)return;
  geoMsg.textContent=results.length?(results[0].id?geo[12]:geo[4]):geo[5];
  for(const item of results){
   const b=document.createElement('button');b.type='button';b.dir='auto';b.textContent=item.label||item.street;
   b.onclick=()=>{
    if(seq!==geoSeq)return;
    clearGeo();
    if(!item.id){f.street.value=item.street+' ';geoMsg.textContent=geo[4];f.street.focus();return}
    geoPoint={city,street,id:item.id,label:item.label,confirmed:true};
    el('geoName').textContent=item.label;
    el('geoMap').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(item.lat+','+item.lng);
    el('geoResult').hidden=false;geoTick.focus();
    if(item.google)googleCheck(geoPoint)
   };
   geoList.append(b)
  }
 }catch{if(seq===geoSeq)geoMsg.textContent=geo[6]}
}
for(const input of [f.street,f.city]){
 input.addEventListener('input',()=>{
  clearGeo();
  // Submit addresses only when the visitor actively requests a search.
 });
 input.addEventListener('keydown',e=>{if(!isPlot()&&e.key==='Enter'){e.preventDefault();findGeo()}});
}
form.addEventListener('reset',clearGeo);
el('geoGo').onclick=findGeo;
geoTick.onchange=()=>{geoMsg.textContent=geoTick.checked?'':geo[12]};

// Keep all previous answers in the same form while showing one short step.
const stepLabels=JSON.parse(el('stepLabels').textContent)
const stepPanel=el('stepBody'),stepTop=el('stepTop'),stepBack=el('stepBack')
const goButton=form.querySelector('.sticky .btn')
const stepCore=el('core'), roomsHelp=el('roomHint')
let stepNo=0,journeySteps=[]
form.noValidate=true
const firstSmall=stepCore.querySelector('small')
firstSmall.textContent='* '+o[34]
const privacyNote=modal.querySelector(':scope > p')
if(privacyNote)el('review').append(privacyNote)
const choiceLabels=el('purpose').querySelectorAll('label span')
choiceLabels[1].textContent=stepLabels[13]
for(const cap of form.querySelectorAll('label>span,legend')){
 if(!cap.children.length)cap.textContent=cap.textContent.replace(/ \*$/,'\u00a0*')
}
function beginSteps(){
 el('bankTopics').classList.remove('later23')
 const last=[el('contactInfo'),el('photoZone')]
 const core=[firstSmall,el('purpose'),...(offerMode()?[propertyLabel]:[]),f.size.closest('.pair'),roomsHelp]
 const address=[f.city.closest('label'),form.querySelector('.geoBox'),plotLocation]
 const search=Array.from(el('searchBox').children)
 const careGroup=el('careBox'),details=el('propertyInfo')
 const group=(key,...nodes)=>({key,nodes})
 if(mode<6){
  journeySteps=[group(3,...core),group(4,...address)]
  if(mode===1)journeySteps.push(group(14,careGroup))
  journeySteps.push(group(5,details,...last))
 }else if(mode===6){
  journeySteps=[group(6,search[0],search[1]),group(7,...search.slice(2)),group(8,...last)]
 }else if(mode===10)journeySteps=[group(8,el('bankTopics'),el('contactInfo'))]
 else if(mode===9)journeySteps=[group(8,...last)]
 else journeySteps=[group(14,mode===7?el('assistBox'):careGroup),group(8,...last)]
 for(const node of stepPanel.querySelectorAll('.later23'))node.classList.remove('later23')
 paintStep(0)
}
function paintStep(index){
 stepNo=index
 const currentStep=journeySteps[index]
 journeySteps.forEach(({nodes},i)=>nodes.forEach(n=>n.classList.toggle('later23',i!==index)))
 stepBack.hidden=!index
 goButton.textContent=index===journeySteps.length-1?o[33]:stepLabels[1]
 stepTop.hidden=journeySteps.length===1
 const caption=document.createElement('div')
 caption.textContent=stepLabels[12]+' '+(index+1)+' / '+journeySteps.length+' · '+(isPlot()&&index===0?plotWords[1]:isPlot()&&index===1?plotWords[3]:stepLabels[currentStep.key])
 const track=document.createElement('div')
 track.className='track23'
 for(let i=0;i<journeySteps.length;i++){
  const bar=document.createElement('i');if(i<=index)bar.className='done23';track.append(bar)
 }
 stepTop.replaceChildren(caption,track)
 stepPanel.scrollTop=0
 if(modal.open)el('heading').focus({preventScroll:true})
}
stepBack.onclick=()=>{if(stepNo)paintStep(stepNo-1)}
function stepValid(){
 const now=journeySteps[stepNo]
 for(const block of now.nodes){
  for(const control of block.querySelectorAll('input,textarea,select')){
   if(!control.willValidate||control.validity.valid)continue
   const section=control.closest('details');if(section)section.open=true
   control.reportValidity()
   return false
  }
 }
 if(now.key===4&&!isPlot()&&!geoCurrent()){
  geoMsg.textContent=geo[12]
  ;(geoPoint?geoTick:el('geoGo')).focus()
  return false
 }
 return true
}

// Keep plot offers aligned with the buyer form (4 = land, 5 = other).
const plotWords={
 de:['Grundstück anbieten','Grundstück','Grundstücksfläche (m²)','Lage oder Katasterreferenz','Geben Sie die Lage möglichst genau an, z. B. mit Koordinaten oder Flurstücksnummer.','Nutzung oder Bebaubarkeit (falls bekannt)','Was möchten Sie tun?','Grundstücksfläche ab (m²)'],
 es:['Ofrecer un terreno','Terreno','Superficie del terreno (m²)','Ubicación o referencia catastral','Indique la ubicación exacta, por ejemplo, las coordenadas o el polígono y la parcela.','Uso o edificabilidad, si los conoce','¿Qué desea hacer?','Superficie mínima del terreno (m²)'],
 en:['Offer a plot of land','Land','Plot area (m²)','Location or cadastral reference','Give a precise location, such as coordinates or a parcel number.','Land use or building rights, if known','What would you like to do?','Minimum plot area (m²)'],
 fr:['Proposer un terrain','Terrain','Superficie du terrain (m²)','Localisation ou référence cadastrale','Précisez la localisation, par exemple les coordonnées ou le numéro de parcelle.','Usage ou constructibilité, si vous les connaissez','Que souhaitez-vous faire ?','Superficie minimale du terrain (m²)'],
 nl:['Grond aanbieden','Perceel','Perceeloppervlakte (m²)','Ligging of kadastrale aanduiding','Vermeld de exacte locatie, bijvoorbeeld de coördinaten of het perceelnummer.','Bestemming of bouwmogelijkheden, indien bekend','Wat wilt u doen?','Minimale perceeloppervlakte (m²)'],
 ru:['Предложить участок','Земельный участок','Площадь участка (м²)','Местоположение или кадастровый номер','Уточните местоположение, например укажите координаты или номер участка.','Назначение земли или возможность застройки, если известны','Что вы хотите сделать?','Минимальная площадь участка (м²)'],
 ar:['عرض قطعة أرض','قطعة أرض','مساحة الأرض (م²)','الموقع أو الرقم العقاري','حدّد الموقع بدقة، مثلاً بإدخال الإحداثيات أو رقم القطعة.','استخدام الأرض أو إمكانية البناء إن كانت معروفة','ماذا تود أن تفعل؟','الحد الأدنى لمساحة الأرض (م²)']
}[t[0]]
const plotActions={de:['Verkaufen','Verpachten'],es:['Vender','Alquilar'],en:['Sell','Rent out'],fr:['Vendre','Louer'],nl:['Verkopen','Verhuren'],ar:['بيع','تأجير'],ru:['Продать','Сдать в аренду']}[t[0]]
const homeActions=Array.from(choiceLabels,x=>x.textContent)
const offerMode=()=>[0,3,4,5].includes(mode)
const isPlot=()=>offerMode()&&f.property.selectedIndex===4
const propertyLabel=f.property.closest('label')
const sizeLabel=f.size.previousElementSibling, minLabel=f.minSize.previousElementSibling
const homeSize=sizeLabel.textContent,homeMin=minLabel.textContent
const intentLabel=el('purpose').querySelector('legend'),homeIntent=intentLabel.textContent
const detailsBox=el('propertyInfo'),plotLocation=document.createElement('label')
plotLocation.innerHTML='<span></span><input name="plotPlace" dir="auto" required maxlength="180" pattern=".*\\S.*"><small></small>'
plotLocation.firstChild.textContent=plotWords[3]+' *'
plotLocation.lastChild.textContent=plotWords[4]
form.querySelector('.geoBox').after(plotLocation)
const landUse=document.createElement('label')
landUse.innerHTML='<span></span><input name="landUse" maxlength="160" dir="auto">'
landUse.firstChild.textContent=plotWords[5]
detailsBox.append(landUse)
const assetLabel={de:'Immobilienart',es:'Tipo de inmueble',en:'Property type',fr:'Type de bien',nl:'Type vastgoed',ar:'نوع العقار',ru:'Тип недвижимости'}[t[0]]
propertyLabel.firstElementChild.textContent=assetLabel
f.type.closest('label').firstElementChild.textContent=assetLabel
const detailText=detailsBox.querySelector('summary').firstChild,originalDetail=detailText.nodeValue
const plotOption=new Option(plotWords[1])
f.type.options[4].textContent=plotWords[1]
const plotButton=document.createElement('button')
plotButton.type='button'
plotButton.textContent=plotWords[0]
plotButton.style.display='block'
plotButton.onclick=()=>{show(5);f.property.selectedIndex=4;fields();detailsBox.open=true}
el('sell').querySelector('button').after(plotButton)
function updatePlot(){
 if(offerMode()){
  if(!plotOption.parentNode)f.property.add(plotOption,4)
  el('purpose').after(propertyLabel)
 }else{
  plotOption.remove()
  detailsBox.append(propertyLabel)
  propertyLabel.classList.remove('later23')
 }
 const plot=isPlot(),buyLand=mode===6&&f.type.selectedIndex===4
 toggle(f.beds.closest('label'),mode!==6||buyLand)
 minLabel.textContent=buyLand?plotWords[7]:homeMin
 f.minSize.closest('.pair').classList.toggle('landOnly',buyLand)
 detailText.nodeValue=plot?plotWords[1]:originalDetail
 toggle(plotLocation,!plot)
 toggle(landUse,!plot)
 toggle(form.querySelector('.geoBox'),mode>=6||plot)
 toggle(f.rooms.closest('label'),mode>=6||plot)
 roomsHelp.hidden=plot
 f.size.closest('.pair').classList.toggle('landOnly',plot)
 sizeLabel.textContent=plot?plotWords[2]+' *':homeSize
 choiceLabels.forEach((label,i)=>label.textContent=(plot?plotActions:homeActions)[i])
 intentLabel.textContent=plot?plotWords[6]+' *':homeIntent
 toggle(f.reno[0].closest('fieldset'),mode>=6||plot)
 toggle(f.year.closest('label'),mode>=6||plot||f.reno.value!==o[14])
 if(selectedRequest&&f.intent.value===o[7])selectedRequest=null
 if(offerMode())el('heading').textContent=selectedRequest?boardCopy[0]+' · GTM–'+selectedRequest.ref:plot?plotWords[0]:o[2]
}

let selectedRequest=null
const boardCopy={
 de:'Kaufgesuche|Wir suchen für unsere Kunden|Passt Ihre Immobilie zu einem Gesuch? Wir prüfen Ihr Angebot und stimmen die nächsten Schritte mit Ihnen ab.|Beispiel · kein echter Suchauftrag|Ich habe eine passende Immobilie|Bis|Ab|Schlafzimmer|Mehr Gesuche|Familie aus Deutschland|Investor aus den Niederlanden|Investor aus Dubai|Mehrfamilienhaus|Beispiel ansehen|Dieses Gesuch ist nicht mehr verfügbar. Bitte laden Sie die Seite neu.|Gesuche können gerade nicht geladen werden.|Immobilie anbieten',
 es:'Solicitudes de compra|Buscamos para nuestros clientes|¿Su inmueble encaja con alguna búsqueda? Revisaremos su propuesta y acordaremos con usted los siguientes pasos.|Ejemplo ficticio|Tengo un inmueble que encaja|Hasta|Desde|Dormitorios|Ver más solicitudes|Familia de Alemania|Inversor de los Países Bajos|Inversor de Dubái|Edificio residencial completo|Ver ejemplo|Esta solicitud ya no está disponible. Actualice la página.|No se han podido cargar las solicitudes.|Ofrecer un inmueble',
 en:'Buyer requests|What our clients are looking for|Does your property match a request? We’ll review your offer and discuss the next steps with you.|Fictional example|I have a matching property|Up to|From|Bedrooms|More requests|Family from Germany|Investor from the Netherlands|Investor from Dubai|Entire residential building|View example|This request is no longer available. Please reload the page.|Unable to load requests right now.|Offer a property',
 fr:'Recherches d’achat|Nos clients recherchent|Votre bien correspond à une recherche ? Nous étudierons votre proposition et conviendrons avec vous de la suite.|Exemple fictif|J’ai un bien correspondant|Jusqu’à|À partir de|Chambres|Voir plus de recherches|Famille allemande|Investisseur néerlandais|Investisseur de Dubaï|Immeuble résidentiel entier|Voir l’exemple|Cette recherche n’est plus disponible. Actualisez la page.|Impossible de charger les recherches pour le moment.|Proposer un bien',
 nl:'Zoekopdrachten|Dit zoeken onze klanten|Past uw eigendom bij een zoekopdracht? Wij bekijken uw aanbod en bespreken de volgende stappen met u.|Fictief voorbeeld|Ik heb een passend aanbod|Tot|Vanaf|Slaapkamers|Meer zoekopdrachten|Gezin uit Duitsland|Investeerder uit Nederland|Investeerder uit Dubai|Volledig woongebouw|Voorbeeld bekijken|Deze zoekopdracht is niet meer beschikbaar. Vernieuw de pagina.|Zoekopdrachten kunnen nu niet worden geladen.|Vastgoed aanbieden',
 ar:'طلبات الشراء|ما يبحث عنه عملاؤنا|هل يناسب عقارك أحد الطلبات؟ نراجع عرضك ونتفق معك على الخطوات التالية.|مثال افتراضي|لدي عقار مناسب|حتى|من|غرف النوم|المزيد من الطلبات|عائلة من ألمانيا|مستثمر من هولندا|مستثمر من دبي|مبنى سكني كامل|عرض المثال|لم يعد هذا الطلب متاحًا. يرجى تحديث الصفحة.|يتعذر تحميل الطلبات حاليًا.|عرض عقار',
 ru:'Заявки на покупку|Что ищут наши клиенты|Ваш объект подходит под запрос? Мы рассмотрим предложение и обсудим с вами дальнейшие шаги.|Вымышленный пример|У меня есть подходящий объект|До|От|Спальни|Ещё заявки|Семья из Германии|Инвестор из Нидерландов|Инвестор из Дубая|Многоквартирный дом целиком|Посмотреть пример|Заявка больше недоступна. Обновите страницу.|Не удалось загрузить заявки.|Предложить объект'
}[t[0]].split('|')
function openRequest(item){
 show(5)
 selectedRequest=item
 f.property.selectedIndex=item.type
 f.city.value=item.places.length===1&&item.places[0]!=='Costa del Sol'?item.places[0]:''
 fields()
 el('heading').textContent=boardCopy[0]+' · GTM–'+item.ref
}
function wantedBoard(){
 const w=boardCopy
 function add(parent,tag,value=''){
  const n=document.createElement(tag);n.textContent=value;parent.append(n);return n
 }
 const section=document.createElement('section')
 section.id='wanted'
 el('club').before(section)
 const link=document.createElement('a');link.textContent=w[0];link.href='#wanted'
 document.querySelector('.mini21')?.prepend(link)
 add(section,'div','GTM24  /  '+w[0]).className='tag'
 add(section,'h2',w[1])
 const intro=add(section,'p',w[2])
 const grid=add(section,'div');grid.className='wantedGrid'
 const more=add(section,'button',w[8]);more.hidden=true
 const euro=new Intl.NumberFormat(t[0]==='es'?'es-ES':t[0],{style:'currency',currency:'EUR',maximumFractionDigits:0})
 function card(item){
  const c=add(grid,'article')
  add(c,'small',item.ref?'GTM–'+item.ref:w[3])
  add(c,'h3',item.places.join(' · ')).dir='auto'
  add(c,'strong',item.type===5?w[12]:f.type.options[item.type].textContent)
  const facts=[]
  if(item.person)facts.push(item.person)
  if(item.minSize)facts.push(w[6]+' '+item.minSize+' m²')
  if(item.beds)facts.push(w[7]+' '+item.beds)
  if(facts.length)add(c,'p',facts.join(' · '))
  if(item.high)add(c,'div',w[5]+' '+euro.format(item.high)).className='wantedPrice'
  const button=add(c,'button',item.ref?w[4]:w[16])
  button.onclick=()=>{
   if(item.ref)return openRequest(item)
   show(5);f.property.selectedIndex=item.type;f.city.value=item.places[0];fields()
  }
 }
 fetch('/api/inbox?view=wanted',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(items=>{
  if(!items.length){
   section.querySelector('h2').textContent={de:'Beispiele für Kaufgesuche',es:'Ejemplos de solicitudes de compra',en:'Sample buyer requests',fr:'Exemples de recherches',nl:'Voorbeelden van zoekopdrachten',ar:'أمثلة على طلبات الشراء',ru:'Примеры заявок на покупку'}[t[0]]
   intro.hidden=true
   ;[['Marbella',3,1500000],['Mijas',4,800000],['Málaga',5,5000000]].forEach(([place,type,high],i)=>card({places:[place],type,high,person:w[9+i]}))
   return
  }
  let offset=0
  function page(){items.slice(offset,offset+3).forEach(card);offset+=3;more.hidden=offset>=items.length}
  more.onclick=page;page()
 }).catch(()=>{intro.textContent=w[15]})
}
wantedBoard()

// Banking enquiries are separate from the local calculation.
const banking={
de:"Finanzierung & Bankservice|Wie viel möchten Sie monatlich zahlen?|Mit dem Rechner können Sie Ihre Rate schätzen. Auf Wunsch teilen wir Ihnen mit, wie Sie ein Kreditinstitut kontaktieren können. Über dieses Formular übermitteln wir keine Daten an die Bank.|Finanzierung anfragen|Monatsrate berechnen|Kaufpreis (€)|Eigenkapital für den Kaufpreis (€)|Nominalzins pro Jahr (%)|Laufzeit (Jahre)|Darlehen|Monatsrate|Beispiel mit festem Zinssatz, ohne Steuern, Gebühren und Versicherungen. Die Bank prüft jede Anfrage individuell. Die Berechnung ist kein Kreditangebot.|Bitte prüfen Sie die Eingaben. Das Eigenkapital darf den Kaufpreis nicht übersteigen.|Benötigen Sie eine Finanzierung?|Ja, ich wünsche allgemeine Informationen|Nein, ich kaufe aus Eigenmitteln|Eine Finanzierungsbestätigung liegt vor|Ihr Anliegen|Immobilienfinanzierung|Konto in Spanien eröffnen|Budget vor der Suche klären|Investitionen, Grundstücke oder Bauprojekte|Ihre Anfrage geht an GTM24. Wir leiten keine Daten automatisch an die Bank weiter.",
es:"Financiación y servicios bancarios|¿Qué cuota mensual le conviene?|Puede utilizar el simulador para estimar la cuota. Si nos lo pide, le indicaremos cómo contactar con una entidad. No enviamos sus datos al banco desde este formulario.|Consultar financiación|Calcular la cuota mensual|Precio de compra (€)|Aportación inicial (€)|Interés nominal anual (%)|Plazo (años)|Préstamo|Cuota mensual|Ejemplo a tipo fijo, sin impuestos, comisiones ni seguros. El banco estudia cada solicitud. El cálculo no constituye una oferta de crédito.|Revise los datos. La aportación no puede superar el precio de compra.|¿Necesita financiación?|Sí, deseo información general|No, compraré con fondos propios|Ya tengo confirmación de financiación|Motivo de la consulta|Financiación inmobiliaria|Abrir una cuenta en España|Definir el presupuesto antes de buscar|Inversiones, terrenos o proyectos de construcción|GTM24 recibirá su consulta. No enviamos sus datos al banco de forma automática.",
en:"Financing and banking|What monthly payment suits you?|Use the calculator to estimate your instalment. If you ask us, we can tell you how to contact a financial institution. We do not send your data to the bank through this form.|Enquire about financing|Calculate monthly payment|Purchase price (€)|Down payment (€)|Annual nominal rate (%)|Term (years)|Loan amount|Monthly payment|Fixed-rate example excluding taxes, fees and insurance. The bank assesses each application individually. This estimate is not a loan offer.|Check your entries. The down payment cannot exceed the purchase price.|Do you need financing?|Yes, I would like general information|No, I am using my own funds|I already have financing confirmation|Enquiry topic|Property financing|Open a bank account in Spain|Set a budget before searching|Investments, land or construction projects|Your enquiry goes to GTM24. We do not automatically forward your details to the bank.",
fr:"Financement et services bancaires|Quelle mensualité vous convient ?|Vous pouvez utiliser le simulateur pour estimer votre mensualité. Sur demande, nous vous indiquerons comment contacter un établissement bancaire. Ce formulaire ne transmet pas vos données à la banque.|Demander un financement|Calculer la mensualité|Prix d’achat (€)|Apport personnel (€)|Taux nominal annuel (%)|Durée (années)|Montant emprunté|Mensualité|Exemple à taux fixe hors taxes, frais et assurances. La banque étudie chaque demande. Cette estimation ne constitue pas une offre de prêt.|Vérifiez les données. L’apport ne peut pas dépasser le prix d’achat.|Avez-vous besoin d’un financement ?|Oui, je souhaite des informations générales|Non, j’achète sur fonds propres|Mon financement est déjà confirmé|Objet de la demande|Financement immobilier|Ouvrir un compte en Espagne|Définir mon budget avant la recherche|Investissements, terrains ou projets de construction|Votre demande est adressée à GTM24. Vos données ne sont pas transmises automatiquement à la banque.",
nl:"Financiering en bankzaken|Welk maandbedrag past bij u?|Met de rekentool kunt u uw maandbedrag schatten. Op verzoek laten wij u weten hoe u een bank kunt bereiken. Wij sturen uw gegevens via dit formulier niet naar de bank.|Financiering bespreken|Maandbedrag berekenen|Koopprijs (€)|Eigen inbreng (€)|Nominale jaarrente (%)|Looptijd (jaren)|Leenbedrag|Maandbedrag|Rekenvoorbeeld met vaste rente, exclusief belastingen, kosten en verzekeringen. De bank beoordeelt elke aanvraag. Deze berekening is geen kredietaanbod.|Controleer uw gegevens. De eigen inbreng mag de koopprijs niet overschrijden.|Heeft u financiering nodig?|Ja, ik wil algemene informatie ontvangen|Nee, ik koop met eigen middelen|Mijn financiering is al bevestigd|Onderwerp|Vastgoedfinanciering|Een rekening openen in Spanje|Budget bepalen vóór de zoektocht|Investeringen, grond of bouwprojecten|Uw aanvraag gaat naar GTM24. Wij sturen uw gegevens niet automatisch door naar de bank.",
ar:"التمويل والخدمات المصرفية|ما القسط الشهري المناسب لك؟|يمكنكم استخدام الحاسبة لتقدير قيمة القسط. وبناءً على طلبكم، سنوضح لكم كيفية التواصل مع مؤسسة مالية. ولا نرسل بياناتكم إلى البنك من خلال هذا النموذج.|استفسر عن التمويل|احسب القسط الشهري|سعر الشراء (€)|الدفعة الأولى (€)|الفائدة الاسمية السنوية (%)|المدة بالسنوات|مبلغ القرض|القسط الشهري|مثال بفائدة ثابتة لا يشمل الضرائب أو الرسوم أو التأمين. يدرس البنك كل طلب على حدة. هذا التقدير ليس عرضًا للتمويل.|تحقق من البيانات. يجب ألا تتجاوز الدفعة الأولى سعر الشراء.|هل تحتاج إلى تمويل؟|نعم، أرغب في الحصول على معلومات عامة|لا، سأشتري من أموالي الخاصة|لدي تأكيد للتمويل|موضوع الاستفسار|تمويل عقاري|فتح حساب في إسبانيا|تحديد الميزانية قبل البحث|الاستثمارات أو الأراضي أو مشاريع البناء|يصل طلبك إلى GTM24. لا نرسل بياناتك تلقائيًا إلى البنك.",
ru:"Финансирование и банковские услуги|Какой ежемесячный платёж вам подходит?|Для оценки размера платежа воспользуйтесь калькулятором. По вашему запросу мы сообщим, как связаться с финансовой организацией. Через эту форму мы не передаём ваши данные банку.|Обсудить финансирование|Рассчитать платёж|Цена покупки (€)|Первоначальный взнос (€)|Номинальная годовая ставка (%)|Срок в годах|Сумма кредита|Ежемесячный платёж|Пример с фиксированной ставкой без налогов, комиссий и страховки. Банк рассматривает каждую заявку отдельно. Расчёт не является предложением кредита.|Проверьте данные. Взнос не может превышать цену покупки.|Вам нужно финансирование?|Да, я хочу получить общую информацию|Нет, покупаю за свои средства|У меня уже есть подтверждение финансирования|Тема обращения|Финансирование недвижимости|Открытие счёта в Испании|Определение бюджета до начала поиска|Инвестиции, земля или строительство|Ваше обращение получит GTM24. Мы не передаём ваши данные в банк автоматически."
}[t[0]].split('|')

function setupBanking(){
 const w=banking
 function add(parent,tag,text='',cls=''){
  const node=document.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node
 }
 const label=f.finance.closest('label')
 label.querySelector('span').textContent=w[13]
 f.finance.replaceChildren(new Option('—',''),...w.slice(14,17).map(v=>new Option(v)))
 const copy=label.cloneNode(true)
 copy.querySelector('select').name='assistFinance'
 el('assistBox').prepend(copy)
 const topics=add(stepPanel,'div');topics.id='bankTopics'
 const subjectLabel=add(topics,'label')
 add(subjectLabel,'span',w[17])
 const select=add(subjectLabel,'select');select.name='bankTopic'
 for(const entry of w.slice(18,22))select.add(new Option(entry))
 add(topics,'small',w[22])
 const section=document.createElement('section')
 section.className='feature';section.id='financing'
 el('budget').after(section)
 const link=add(document.querySelector('.mini21'),'a',w[0]);link.href='#financing'
 const intro=add(section,'div')
 add(intro,'div',w[0],'tag');add(intro,'h2',w[1]);add(intro,'p',w[2])
 const services=add(intro,'ul')
 for(const entry of w.slice(18,22))add(services,'li',entry)
 const actions=add(intro,'div','','actions')
 add(actions,'button',w[3],'btn').onclick=()=>show(10)
 const jump=add(actions,'a',w[4],'plain');jump.href='#instalments'
 const panel=add(section,'div');panel.id='instalments'
 add(panel,'h3',w[4])
 const inputs=add(panel,'div','','loanInputs')
 const controls=[350000,105000,3.5,25].map((value,i)=>{
  const box=add(inputs,'label');add(box,'span',w[5+i])
  const field=add(box,'input')
  Object.assign(field,{type:'number',inputMode:i===3?'numeric':'decimal',min:[0.01,0,0,1][i],max:[1e10,1e10,100,100][i],step:i===3?1:'any',value,required:true})
  return field
 })
 const result=add(panel,'div','','loanOutput');result.setAttribute('aria-live','polite')
 const total=add(result,'div'),payment=add(result,'strong'),error=add(result,'small')
 add(panel,'small',w[11])
 const money=new Intl.NumberFormat(t[0],{style:'currency',currency:'EUR'})
 function calculate(){
  const [price,cash,rate,years]=controls.map(x=>x.valueAsNumber)
  if(controls.some(x=>!x.validity.valid)||cash>price){
   total.textContent=payment.textContent='';error.textContent=w[12];return
  }
  const loan=price-cash,r=rate/1200,n=years*12
  const monthly=r===0?loan/n:loan*r/(-Math.expm1(-n*Math.log1p(r)))
  error.textContent=''
  total.textContent=w[9]+' · '+money.format(loan)
  payment.textContent=w[10]+' · '+money.format(monthly)
 }
 inputs.oninput=calculate;calculate()
}
setupBanking()

const locale27=JSON.parse(el('locale27').textContent)
function googleCheck(point){
 const box=document.createElement('div')
 box.id='googleCheck'
 const b=document.createElement('button'),msg=document.createElement('span')
 b.type='button';b.textContent=locale27[2];msg.role='status'
 box.append(b,msg);el('geoMap').after(box)
 b.onclick=async()=>{
  if(geoPoint!==point)return
  b.disabled=true;msg.textContent='…'
  try{
   const r=await fetch('/api/address',{method:'POST',headers:{'X-GTM':'1','Content-Type':'application/json'},body:JSON.stringify({checkGoogle:point})})
   if(!r.ok)throw Error()
   const {matched}=await r.json()
   msg.textContent=locale27[matched?3:4]
  }catch{msg.textContent=locale27[5];b.disabled=false}
 }
}
function setupMobile(){
 const toggle=document.querySelector('.more27'),more=el('extras27')
 if(!toggle||!more)return
 const main=document.querySelector('.hero .actions'),links=document.querySelector('.mini21')
 links.querySelectorAll('a').forEach(a=>a.classList.add('btn','outline'))
 const buttons=Array.from(main.children)
 const compact=matchMedia('(max-width:950px)')
 function arrange(){
  more.hidden=true;toggle.setAttribute('aria-expanded','false')
  if(compact.matches){
   more.append(buttons[3],buttons[5],buttons[6],links)
  }else{
   main.append(...buttons);toggle.closest('.hero').after(links)
  }
 }
 toggle.onclick=()=>{more.hidden=!more.hidden;toggle.setAttribute('aria-expanded',String(!more.hidden))}
 compact.addEventListener('change',arrange)
 arrange()
}
setupMobile()
