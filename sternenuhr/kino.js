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
for(const button of document.querySelectorAll('[data-film]')){
  button.onclick=()=>{
    const film=button.dataset.film;
    el('filmtitle').textContent=film==='film'?'Die Sternenuhr':'Nachtbahn';
    el('error').hidden=true;
    video.src=film+'.mp4';
    el('error').querySelector('a').href=video.src;
    player.showModal();
    video.play().catch(()=>{if(video.error)el('error').hidden=false});
  };
}
video.onerror=()=>{if(player.open)el('error').hidden=false};
player.onclose=()=>{video.pause(); video.removeAttribute('src'); video.load()};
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
