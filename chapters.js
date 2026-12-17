(()=>{
  let boundVideo, boundButton;
  const starts=[0,55.7191875,82.31185416666666,112.03920833333333,144.3265625,213.31595833333333,335.59514583333333];
  function bind(){
    const video=document.getElementById('creation-video');
    const list=document.getElementById('how');
    if(!video||!list||!video.hasAttribute("data-dc-tpl"))return;
    const buttons=[...list.querySelectorAll('.cp-chapter-select')];
    if(buttons.length!==7 || (video===boundVideo && buttons[0]===boundButton))return;
    boundVideo=video;boundButton=buttons[0];let active=-1;
    function activate(index){
      if(index===active)return;active=index;
      buttons.forEach((button,i)=>{
        const selected=i===index;
        button.setAttribute('aria-expanded',String(selected));
        if(selected)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
        button.parentElement.classList.toggle('is-active',selected);
        document.getElementById(button.getAttribute('aria-controls')).hidden=!selected;
        button.querySelector('.cp-chapter-chevron').textContent=selected?'−':'+';
      });
      // Scroll only the chapter pane, never the page or the keyboard focus.
      const row=buttons[index].parentElement;
      if(matchMedia('(min-width:1024px)').matches){
        if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop;
        else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight;
      }
    }
    function sync(){let index=0;for(let i=1;i<starts.length;i++)if(video.currentTime>=starts[i])index=i;activate(index);}
    buttons.forEach((button,i)=>button.addEventListener('click',()=>{
      activate(i);
      const seek=()=>{video.currentTime=starts[i];const play=video.play();if(play)play.catch(()=>{});};
      if(video.readyState>=1)seek();else{video.addEventListener('loadedmetadata',seek,{once:true});video.preload='metadata';video.load();}
    }));
    video.addEventListener('timeupdate',sync);video.addEventListener('seeked',sync);video.addEventListener('loadedmetadata',sync);sync();
  }
  bind();new MutationObserver(bind).observe(document.body,{childList:true,subtree:true});
})();
