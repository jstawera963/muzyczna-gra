let tracks=[], stream=null, scanning=false, raf=0, selected=null, faceDown=false, launchAttempted=false, launchTimer=null;
const $=id=>document.getElementById(id);
fetch('tracks.json').then(r=>r.json()).then(x=>tracks=x).catch(()=>{$('scanStatus').textContent='Nie udało się wczytać bazy utworów.'});
function show(id){['intro','scannerPanel','readyPanel'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
function trackIdFromText(raw){try{let u=new URL(raw);let m=u.pathname.match(/track\/([A-Za-z0-9]+)/);if(m)return m[1]}catch(e){}let m=raw.match(/spotify:track:([A-Za-z0-9]+)/);return m?m[1]:null}
function findTrack(raw){const id=trackIdFromText(raw);if(!id)return null;return tracks.find(t=>t.url.includes(id))||null}
async function startCamera(){
  if(!navigator.mediaDevices?.getUserMedia){$('scanStatus').textContent='Ta przeglądarka nie udostępnia aparatu. Otwórz aplikację przez HTTPS.';return}
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    $('video').srcObject=stream;await $('video').play();scanning=true;show('scannerPanel');scanFrame();
  }catch(e){$('scanStatus').textContent='Nie udało się uruchomić aparatu. Sprawdź uprawnienia Chrome i połączenie HTTPS.'}
}
function scanFrame(){
 if(!scanning)return;const v=$('video'),c=$('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});
 if(v.readyState===v.HAVE_ENOUGH_DATA){c.width=v.videoWidth;c.height=v.videoHeight;ctx.drawImage(v,0,0,c.width,c.height);let d=ctx.getImageData(0,0,c.width,c.height);let code=window.jsQR?.(d.data,d.width,d.height,{inversionAttempts:'dontInvert'});if(code){const t=findTrack(code.data);if(t){stopCamera();selectTrack(t);return}else{$('scanStatus').textContent='Kod odczytany, ale nie znaleziono go w naszej talii.'}}}
 raf=requestAnimationFrame(scanFrame)
}
function stopCamera(){scanning=false;cancelAnimationFrame(raf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
function selectTrack(t){selected=t;launchAttempted=false;$('answer').classList.add('hidden');$('answer').innerHTML='';$('motionStatus').textContent=motionEnabled?'Czujnik aktywny — odwróć telefon ekranem do dołu.':'Czujnik niedostępny. Możesz użyć przycisku Otwórz Spotify teraz.';show('readyPanel')}
let motionEnabled=false;
async function enableMotion(){
 if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
   try{const p=await DeviceOrientationEvent.requestPermission();if(p!=='granted'){$('motionStatus').textContent='Brak zgody na czujniki. Użyj przycisku Otwórz Spotify.';return}}catch(e){$('motionStatus').textContent='Nie udało się uzyskać dostępu do czujników.';return}
 }
 window.removeEventListener('deviceorientation',orientationHandler);
 window.addEventListener('deviceorientation',orientationHandler);
 motionEnabled=true
}
function orientationHandler(e){
 // Face-down is commonly represented by beta near +/-180 degrees; device implementations vary.
 const down=Math.abs(e.beta)>150 && Math.abs(e.gamma)<35;
 if(down&&!faceDown){faceDown=true;$('motionStatus').textContent='Telefon odwrócony. Za 2 sekundy otworzę Spotify…';tryLaunch()}
 if(!down){faceDown=false;if(launchTimer){clearTimeout(launchTimer);launchTimer=null;launchAttempted=false;$('motionStatus').textContent='Telefon ponownie ekranem do góry. Odwróć go, gdy będzie gotowy.'}}
}
function tryLaunch(){
 if(!selected||launchAttempted)return;launchAttempted=true;
 // Two-second pause gives the player time to put the phone down.
 launchTimer=setTimeout(()=>{
   launchTimer=null;
   if(!selected||!faceDown){launchAttempted=false;return}
   const id=trackIdFromText(selected.url);
   if(id)window.location.href='spotify:track:'+id;
   else window.open(selected.url,'_blank');
   setTimeout(()=>{$('motionStatus').textContent='Jeśli Spotify się nie otworzyło, stuknij przycisk poniżej.';launchAttempted=false},1300)
 },2000)
}
function play(){if(!selected)return;const id=trackIdFromText(selected.url);if(id)window.location.href='spotify:track:'+id;else window.open(selected.url,'_blank')}
$('startBtn').addEventListener('click',async()=>{await enableMotion();await startCamera()});
$('stopBtn').addEventListener('click',()=>{stopCamera();show('intro')});
$('manualPlay').addEventListener('click',play);
$('showAnswer').addEventListener('click',()=>{if(!selected)return;$('answer').innerHTML=`${escapeHtml(selected.title)}<small>${escapeHtml(selected.artist)} • ${selected.year??'rok nieznany'}</small>`;$('answer').classList.remove('hidden')});
$('nextBtn').addEventListener('click',()=>{if(launchTimer){clearTimeout(launchTimer);launchTimer=null}window.removeEventListener('deviceorientation',orientationHandler);selected=null;faceDown=false;launchAttempted=false;show('intro')});
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
