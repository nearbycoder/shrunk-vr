export function thumb(type,id,label=''){
  const x=(id%4)*100/3, y=Math.floor(id/4)*100/(type==='build'?2:type==='core'?1:3);
  return '<span class="thumb art-'+type+'" '+(label?'role="img" aria-label="'+label+'"':'aria-hidden="true"')+' style="background-position:'+x+'% '+y+'%"></span>';
}
