const el=id=>document.getElementById(id);
const player=el('player'), video=player.querySelector('video'), gallery=el('gallery');
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
}
const quality=el('quality'), notice=el('notice');
const levels=Array.from(quality.querySelectorAll('button'));
const nativeHls=video.canPlayType('application/vnd.apple.mpegurl');
const master=el('master').href;
let film, selected, pending, waitTimer, revision=0;
const buffering='4K lädt … Der Film ist 271 MB groß. Für eine schnellere Wiedergabe wähle HD.';

function stopWaiting(){
  clearTimeout(waitTimer);
  player.removeAttribute('data-loading');
  if(notice.textContent===buffering)setNotice('');
}

function startWaiting(){
  if(!player.open||selected!=='4k'||player.hasAttribute('data-loading'))return;
  player.setAttribute('data-loading','');
  waitTimer=setTimeout(()=>{
    if(notice.hidden)setNotice(buffering);
  },1500);
}
video.addEventListener('waiting',startWaiting);
video.addEventListener('playing',stopWaiting);
video.addEventListener('pause',()=>{if(video.readyState>=2)stopWaiting()});
video.addEventListener('seeked',()=>{if(video.paused&&video.readyState>=2)stopWaiting()});

function setNotice(text){
  notice.textContent=text;
  notice.hidden=!text;
}

function changeSource(level, state, message='', direct=false){
  const token=++revision;
  selected=level;
  pending=state;
  const ultra=level==='4k';
  const hls=ultra && nativeHls && !direct;
  const source=ultra?(hls?'stream4k/film.m3u8':master):film+'.mp4';
  for(const button of levels)button.setAttribute('aria-pressed',String(button.dataset.quality===level));
  stopWaiting();
  el('error').hidden=true;
  el('error').querySelector('a').href=film+'.mp4';
  setNotice(message);

  video.onloadedmetadata=()=>{
    if(token!==revision || !video.readyState)return;
    if(state.time>0)video.currentTime=Math.min(state.time,video.duration);
    video.playbackRate=state.rate;
    pending=null;
  };
  video.onloadeddata=()=>{if(token===revision&&video.paused&&!video.seeking)stopWaiting()};
  video.onerror=()=>{
    if(token!==revision||!player.open||!video.error)return;
    const resume=pending||{time:video.currentTime,playing:!video.paused,rate:video.playbackRate};
    if(hls){changeSource('4k',resume,'',true);return}
    if(ultra){changeSource('hd',resume,'4K konnte nicht geladen werden. HD ist wieder aktiv.');return}
    stopWaiting();
    setNotice('');
    el('error').hidden=false;
  };
  // Keep the same media element for mute and volume. Start within the click
  // gesture so browsers that require user activation can resume playback.
  video.preload='auto';
  video.src=source;
  video.load();
  startWaiting();
  if(state.playing)video.play().catch(error=>{
    if(token===revision && error.name==='NotAllowedError')setNotice('Zum Fortsetzen bitte auf Wiedergabe drücken.');
  });
}

for(const button of levels){
  button.onclick=()=>{
    if(button.dataset.quality===selected)return;
    const state=pending||{time:video.currentTime,playing:!video.paused,rate:video.playbackRate};
    changeSource(button.dataset.quality,state);
  };
}
for(const button of document.querySelectorAll('[data-film]')){
  button.onclick=()=>{
    film=button.dataset.film;
    el('filmtitle').textContent=film==='film'?'Die Sternenuhr':'Nachtbahn';
    quality.hidden=film!=='film';
    player.showModal();
    changeSource('hd',{time:0,playing:true,rate:1});
  };
}
player.onclose=()=>{
  if(player.open)return;
  revision++;
  video.onerror=video.onloadedmetadata=video.onloadeddata=null;
  video.pause();
  video.removeAttribute('src');
  video.preload='none';
  video.load();
  pending=null;
  stopWaiting();
};
const images=[
 ['Leuchtfeuer','05','Der kupferne Leuchtturm leuchtet über den Dächern.'],
 ['Uhrwerk','01','Eine blaue Glaskugel im Innern der Sternenuhr.'],
 ['Nachtbahn','07','Zwei erleuchtete Wagen vor der Schwanzflosse.'],
 ['Rumpf','09','Messingringe und genietete Platten am Kopf des Wals.'],
 ['Finsternis','11','Zwei Wale schweben unter dem dunklen Mond.'],
 ['Saphirglas','png','Strahlen und Spiegelungen in der Glashülle der Uhr, mit Blender Cycles berechnet.']
];
let index=0;
function select(i){
  index=(i+images.length)%images.length;
  const [title,path,alt]=images[index];
  el('name').textContent=title;
  el('counter').textContent=(index+1)+' / '+images.length;
  el('picture').alt=alt;
  el('picture').src=el('save').href=path==='png'?'bilder/saphirglas.png':'vergleich/motiv-'+path+'.jpg';
  el('save').download=title+(path==='png'?'.png':'.jpg');
}
el('prev').onclick=()=>select(index-1);
el('next').onclick=()=>select(index+1);
gallery.onkeydown=e=>{
  if(e.key==='ArrowRight')select(index+1);
  if(e.key==='ArrowLeft')select(index-1);
};
for(const button of document.querySelectorAll('[data-open]')){
  button.onclick=()=>{
    if(button.dataset.open==='gallery')select(0);
    el(button.dataset.open).showModal();
  };
}
