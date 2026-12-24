import { chapters } from '../content.js';

// Painted once. Each transparent decal has a four-pixel gutter, so the
// bilinear footprint of a grazing view stays inside its own print.
const cream='#fff2c9',ochre='#f7b84a',carmine='#d72932',navy='#172e41',cobalt='#12536c',peacock='#09858e';
const books=['THE SMALL HOURS','MAP OF THE MOON','A LIFE IN CRUMBS','THE COPPER TRAIN','BEES AT DAWN','TWO LEFT MITTENS'];
export function lettering(renderer){
  if(renderer.printed)return;
  renderer.printed=true;
  const paper=document.createElement('canvas');
  paper.width=paper.height=2048;
  const g=paper.getContext('2d');
  const tile=(i,draw)=>{
    g.save();g.translate((i%8)*256+4,Math.floor(i/8)*256+4);g.scale(2.48,2.48);
    g.beginPath();g.rect(0,0,100,100);g.clip();draw();g.restore();
  };
  const shape=(x,y,w,h,c,r=0)=>{
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();
  };
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  const label=(word,x,y,height,c=cream,w=92,face='"Barlow Condensed",sans-serif')=>{
    g.font='bold '+height+'px '+face;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
    g.save();g.translate(x,y);g.scale(w/Math.max(1,g.measureText(word).width),1);g.fillText(word,0,0);g.restore();
  };
  // Signals on doors facing both directions.
  for(const room of chapters){
    tile(room.id,()=>{
      shape(1,4,98,92,navy,7);shape(2,10,96,3,ochre);shape(2,86,96,3,ochre);
      label(String(room.id+1).padStart(2,'0'),10,51,55,ochre,11);
      shape(18,25,.59,50,cream);
      label(room.place.toUpperCase(),57.1,52,61,cream,72);
    });
  }
  for(let i=0;i<12;i++)tile(6+i,()=>label(['1','2','3','4','5','6','7','8','9','–','0','+'][i],50,53,88,'#e8eeff',47));
  tile(18,()=>{
    shape(1,2,98,96,carmine,4);shape(3,4,94,92,cream,4);shape(4,5,92,90,carmine,3);
    label('GOOD MORNING',50,16,13,ochre,69);
    label('SUNNY',50,39,39,navy,86,'"Anton", Impact, sans-serif');label('SUNNY',49,36,39,cream,86,'"Anton", Impact, sans-serif');
    label('LOOPS',50,73,42,navy,85,'"Anton", Impact, sans-serif');label('LOOPS',49,70,42,ochre,85,'"Anton", Impact, sans-serif');
  });
  tile(19,()=>{
    shape(0,2,100,96,cream);
    for(let j=0;j<7;j++){
      shape(3+j*14,7,10,32,j%2?peacock:carmine);
      circle(8+j*14,23,3.7,ochre);
    }
    label('GOLDEN OAT RINGS',50,67,40,navy,86);
  });
  tile(20,()=>{
    shape(0,1,100,98,navy,10);shape(2,6,96,88,ochre,8);shape(3.4,11,93.2,78,navy,7);
    label('PARALLAX',50,42,54,cream,78);
    label('INSTRUMENTS   •   MODEL 06',50,75,18,ochre,86);
    for(const x of [6.4,93.6])circle(x,48,1.65,ochre);
  });
  tile(21,()=>{
    shape(0,0,100,100,carmine,16);shape(2,5,96,90,ochre,13);shape(4,11,92,78,carmine,9);
    label('No. 03',50,53,58,cream,70);
  });
  tile(22,()=>{
    shape(0,0,100,100,peacock,16);shape(2,5,96,90,cream,13);shape(4,11,92,78,peacock,9);
    label('PILLOW EXPRESS',50,53,61,cream,81);
  });
  tile(23,()=>{
    shape(0,0,100,100,ochre,8);shape(3,10,94,80,navy,6);label('FOCUS',50,56,62,ochre,76);
  });
  for(const [j,name] of books.entries())tile(24+j,()=>{
    shape(1,1,98,4,ochre);shape(1,95,98,4,ochre);
    label(name,50,51,64,'#ffe4a9',88,'Georgia, serif');
    for(const x of [1.8,98.2])shape(x-1,26,1.71,48,ochre);
  });
  for(const [j,name] of ['JET','IN','TRAP','OUT','CATCH','WEST','FIRE','EAST','GRID','HIVE','COIL','X','POWER','Z'].entries())tile(30+j,()=>{
    shape(0,4,100,92,navy,9);shape(3,11,94,78,cream,5);
    label(name,50,55,64,navy,Math.min(72,name.length*22));
  });
  tile(44,()=>{label('AIR',50,54,72,cream,65)});
  tile(45,()=>{label('1.5 V',50,54,72,cream,77)});
  tile(46,()=>{label('PIP',50,54,67,cream,78)});
  tile(47,()=>{label('OK',50,54,68,cream,78)});
  for(const [i,name] of ['SUGAR','FLOUR','THREAD','RETURN','01','02','03','04','05','06','RADIO','SERVICE','RELAY','SERIES 6'].entries())tile(48+i,()=>{
    shape(0,0,100,100,cream,6);
    shape(2,6,96,88,i%2?cobalt:carmine,5);
    label(name,50,54,62,cream,82);
  });
  for(const [i,name] of ['NIGHT MAIL','TICKET TOWN'].entries())tile(62+i,()=>{
    shape(0,0,100,100,ochre,8);shape(1.8,6,96.4,88,i?navy:carmine,5);
    for(const x of [5,95])circle(x,53,1.71,ochre);
    label(name,50,55,69,cream,79,'Georgia, serif');
  });
  renderer.setTexture(2,paper);
}
