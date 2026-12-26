// The score: original electronic metalcore, one track for every stage, one for the title, one for two players, one for
// the kaiju. Racing trance riffs over down-tuned chugs, dance-floor verses, big sung choruses, half-time breakdowns.
Object.assign(INST,{
 super:{o:[[-.16,'w',1],[-.05,'w',1],[.06,'w',1],[.15,'w',1],[12.03,'w',.4]],a:.004,d:.12,s:.75,r:.09,f:6200,k:1.3,echo:.4},
 vox:{o:[[0,'w',1],[.05,'q',.5],[-.06,'w',.6]],a:.018,d:.08,s:.92,r:.07,f:6000,vow:[[760,1],[1240,.7],[2750,.35]],k:1.5,echo:.4},
 choir:{o:[[-.12,'w',1],[.12,'w',1],[12,'w',.5]],a:.09,d:.2,s:.9,r:.25,f:5000,vow:[[480,1],[880,.7],[2500,.2]],echo:.3},
 trem:{o:[[0,'w',1],[.07,'w',.8],[12,'w',.35]],a:.001,d:.12,s:.5,r:.03,f:2300,k:4.5,echo:.12},
 organ:{o:[[0,'s',1],[12,'s',.7],[19,'s',.45],[24,'s',.4],[-12,'s',.6]],a:.008,d:.1,s:.9,r:.07,f:6000,k:1.8,echo:.3},
 flute:{o:[[0,'t',1],[12,'s',.22]],a:.03,d:.1,s:.88,r:.08,f:5200,vib:1.7,br:.16,echo:.45},
 sham:{o:[[0,'q',.7],[.04,'w',.8],[19.02,'t',.25]],a:.001,d:.17,s:0,r:.04,f:3400,fe:2.4,k:2.4,echo:.15},
 reese:{o:[[-.13,'w',1],[.13,'w',1],[-12,'t',.9]],a:.004,d:.1,s:.9,r:.04,f:700,k:2}});
const MIN=[0,2,3,5,7,8,10],PHR=[0,1,3,5,7,8,10],HAR=[0,2,3,5,7,8,11];
// Drums, a sixteenth to a letter (a triplet in twelve): x full, 1-9 softer, | the next bar. k kick, s snare, h hat,
// o open hat, x china, t taiko.
const KIT={
 dbl:{k:'x.xxx.xxx..xx.xx|x.xxx.xxx.xxxxxx',s:'....x.......x...',h:'x...x...x...x...',o:'..x...x...x...x.'},
 four:{k:'x...x...x...x...',s:'....7.......7...',h:'5.55..555.55..55',o:'..x...x...x...x.'},
 skank:{k:'x...x...x...x...|x...x...x...x.xx',s:'..7...7...7...7.',h:'x.x.x.x.x.x.x.x.'},
 blast:{k:'x.x.x.x.x.x.x.x.',s:'.5.5.5.5.5.5.5.5',h:'x...x...x...x...'},
 dbeat:{k:'x.....x.x.....x.|x.....x.x...x.x.',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},
 dnb:{k:'x.........x.....|x.........x..x..',s:'....x..2.3..x..2',h:'x.7.x.7.x.7.x.7.'},
 half:{k:'x..x..x.x..xx...|x..x..x.xxxxx...',s:'........x.......',x:'x...5...5...5...',t:'x..x..x...x.x...'},
 stomp:{k:'x...x...x...x...|x...x...x.xxxxxx',s:'........x.......',x:'x...4...4...4...'},
 taiko:{t:'x..xx.x.x..xx.xx|x..xx.x.x.xxxxxx',k:'x.......x.......',h:'..4...4...4...4.'},
 roll:{k:'x...x...x...x...|x...x...x...x...|x.x.x.x.x.x.x.x.|xxxxxxxxxxxx....',s:'3...3...4...4...|4...4...5...5...|5.5.5.6.6.6.7.7.|77778888999x....'},
 shuf:{k:'x.xx.xx.xx.x|x.xx.xx.xxxx',s:'...x.....x..',h:'x..x..x..x..',o:'..5..5..5..5'},
 four3:{k:'x..x..x..x..',s:'...7.....7..',o:'..x..x..x..x',h:'5..5..5..5..'},
 mats:{t:'x.xx.xx..x.x|x..x.xx.xx.x',k:'x.....x.....',h:'...4.....4..'},
 half3:{k:'x.xx....xx.x|x.xx.xx.xxxx',s:'......x.....',x:'x..5..5..5..',t:'x.x..xx..x..'},
 roll3:{k:'x..x..x..x..|x..x..x..x..|x.xx.xx.xx.x|xxxxxxxxx...',s:'3..3..4..4..|4..4..5..5..|5.56.66.67.7|777888999...'}};
/* A part. b: bars. c: chords, one a bar, as steps of the scale. d: drums. g: guitars, x muted, X left ringing.
   r: synth riff in steps above the chord (ri: its instrument). z: a line on the five-note scale of koto and shamisen (zi).
   a: chord tones as an arpeggio (ai). u: bass (ui) where there are no guitars. l: melody, step:length, - a rest
   (li: who plays it; l2, l2i a second voice). y: the crowd shouts. pad: how loud the strings are. up: a riser. */
const THEME='9:3 9:3 7:2 9:4 11:4|10:6 8:2 8:4 9:2 8:2|8:3 8:3 4:2 8:4 11:4|9:6 8:2 7:8|9:3 9:3 7:2 9:4 12:4|13:6 12:2 11:4 10:4|11:3 9:3 14:2 14:8|14:2 13:2 12:2 11:2 10:2 9:2 8:4|14:3 14:3 12:2 14:4 16:4|15:6 13:2 13:4 14:2 13:2|15:3 15:3 11:2 13:4 15:4|16:6 15:2 14:8|14:3 14:3 12:2 14:4 16:4|17:6 16:2 15:4 13:4|16:3 14:3 18:2 18:8|18:2 17:2 16:2 15:2 14:2 13:2 11:4';
const BREAK={b:4,c:'0001',d:'half',g:'X..x..X.x..XX...|X..x..X.xxxxX...',z:'9...8.7.5...7.8.|9...a.c.9..9.a.c|e...c.a.9...7.8.|a.9.8.7.5......5',zi:'koto',y:'x.......x...x...|x.......x.x.x.x.',wob:1},
 BUILD={b:4,c:'5566',d:'roll',g:'X...X...X...X...',up:1,pad:1.5,y:'|||............x.x.'};
const TRACKS=[
 // Neon district: the headlong one
 {n:'Ignition',bpm:176,key:40,sc:MIN,form:'IVPCDB',from:'V',hit:'pluck',
  I:{b:4,c:'0056',d:'dbl',g:'X.....X...X.X...',r:'0740740740749797|0740740740747654',y:'|||....x...x...x.x.'},
  V:{b:8,c:'05600564',d:'dbl',g:'x.xxx.xxX..xx.x.|x.xxx.xxX.X.x.xx',u:'0.7.0.7.0.7.0.7.',ui:'acid',li:['vox'],l:'7:2 7:2 9:2 7:2 -:2 7:2 9:2 11:2|9:4 8:2 7:2 7:8|8:2 8:2 10:2 8:2 -:2 8:2 10:2 11:2|11:4 9:4 7:8|11:2 11:2 9:2 11:2 -:2 11:2 13:2 11:2|12:4 11:2 9:2 7:8|10:2 10:2 8:2 10:2 -:2 10:2 11:2 13:2|11:4 13:4 15:8',y:'....x.......x...|'},
  P:{b:8,c:'33554466',d:'four',u:'0.00.00.0.00.07.',ui:'acid',a:'0213021302130213',ai:'pluck',pad:1.4,li:['super'],l:'10:6 12:6 14:4|12:12 10:4|9:6 12:6 14:4|16:12 14:4|11:6 13:6 15:4|13:12 11:4|13:6 15:6 17:4|18:2 17:2 15:2 13:2 15:8'},
  C:{b:16,c:'0560056456005644',d:'dbl',g:'X..xX..xX..xX.xx',r:'0740740740749797|0740740740747654',li:['lead','vox'],l:'7:3 8:3 9:2 11:4 9:2 8:2|9:3 7:3 5:2 7:6 -:2|8:3 9:3 10:2 13:4 10:2 8:2|9:3 8:3 7:10|7:3 8:3 9:2 11:4 13:2 14:2|14:3 12:3 11:2 9:6 11:2|10:3 11:3 13:2 12:2 11:2 10:2 8:2|8:3 6:3 8:2 11:8|14:6 12:2 11:4 9:4|13:6 11:2 10:4 8:4|11:3 12:3 11:2 9:4 7:4|9:12 8:2 9:2|14:6 15:2 16:4 14:4|15:6 14:2 13:4 15:4|18:3 17:3 15:2 13:4 11:4|11:2 13:2 15:2 13:2 11:2 10:2 8:4'},
  D:BREAK,B:{...BUILD,r:'0740740740740740'}},
 // Bamboo grid: shamisen, taiko and a circle pit
 {n:'Bamboo riot',bpm:186,key:45,sc:MIN,form:'IVCPCDB',from:'V',hit:'koto',
  I:{b:4,c:'0000',d:'taiko',z:'5.7.8.7.5.7.9.8.|5.7.8.a.9.8.7.5.|a.9.8.a.9.8.7.8.|9.8.7.5.7.5.3.5.',zi:'sham',y:'|x...............|x.......x.......|x...x...x.x.x.x.',g:'X...............|X...............|X.......X.......|X...X...X.X.xxxx'},
  V:{b:8,c:'00530054',d:'skank',g:'x.x.x.x.X...x.x.|x.x.x.x.X.X.x.xx',z:'5576557855765987|5576557899876575|7798779a77987a98|8875887a98757535',zi:'sham',y:'|........x...x...'},
  P:{b:8,c:'55660044',d:'four',u:'0.00.00.0.00.00.',ui:'reese',z:'5.7.9.7.5.7.9.7.|5.7.8.7.a.8.7.5.',zi:'koto',pad:1.4,li:['vox'],l:'9:6 7:2 9:4 12:4|11:4 9:4 7:8|10:6 8:2 10:4 13:4|11:4 10:4 8:8|11:6 9:2 11:4 14:4|13:4 11:4 9:8|11:6 13:2 15:8|15:4 13:4 11:4 13:4'},
  C:{b:16,c:'05340560',d:'dbl',g:'X.xxx.xxX.xxx.xx',r:'0.4.7.4.0.4.9.4.',ri:'sham',li:['super','lead'],l:'11:3 12:3 11:2 9:4 8:4|7:3 8:3 9:2 12:8|12:3 14:3 12:2 11:4 12:4|11:6 8:2 8:8|11:3 12:3 11:2 14:4 15:4|16:3 15:3 14:2 12:8|13:4 12:2 11:2 10:4 8:4|7:4 8:2 9:2 7:8'},
  D:{...BREAK,b:8,d:'half',c:'00010005',z:'9...8.7.5...7.8.|9...a.c.9..9.a.c|e...c.a.9...7.8.|a.9.8.7.5......5'},B:{...BUILD,c:'5544',z:'5757575778787878|8a8a8a8a9c9c9c9c',zi:'sham'}},
 // Moon rooftops: running on glass, drum and bass
 {n:'Moonrunner',bpm:174,key:47,sc:MIN,form:'IVPCDB',from:'V',hit:'glass',
  I:{b:4,c:'5602',d:'roll',a:'0246420246424602',ai:'bell',pad:1.8,up:1,g:'|||X...X...X.X.X...'},
  V:{b:8,c:'56025634',d:'dnb',u:'0.....0.0.....0.|0.....0.0...7.4.',ui:'reese',a:'0246420246424602',ai:'bell',pad:1.5,li:['choir','glass'],l:'9:8 12:8|10:8 8:8|11:12 9:4|11:16|12:8 14:8|13:8 15:8|14:12 12:4|13:8 11:8'},
  P:{b:8,c:'00552266',d:'dnb',g:'X.....x.X..x..xx|X.....x.X.x.X.xx',r:'0479479479b97974|0479479479749420',y:'|............x.x.'},
  C:{b:16,c:'56025634',d:'dbl',g:'X..xx.xxX.x.xx.x',a:'0246420246424602',ai:'pluck',pad:1.4,li:['super','vox'],l:'12:3 11:3 9:2 12:4 14:4|13:3 12:3 10:2 8:8|11:3 9:3 7:2 9:4 11:4|13:6 11:2 9:8|12:2 14:2 16:4 14:2 12:2 11:4|13:2 15:2 17:4 15:2 13:2 12:4|14:3 12:3 10:2 14:8|13:4 15:4 11:8'},
  D:{b:8,c:'00550034',d:'stomp',g:'X.......X..x..xx',u:'0.......0.......',ui:'reese',a:'0...4...2...6...',ai:'bell',wob:2,y:'x...............|........x.......'},B:{...BUILD,a:'0246024602460246',ai:'pluck'}},
 // Night market: a street festival at double time, in three
 {n:'Matsuri',bpm:166,key:41,sc:MIN,n3:1,form:'IVCPCDB',from:'V',hit:'sham',
  I:{b:4,c:'0000',d:'mats',y:'...x.....x..|...x.....x..|...x..x..x..|x..x..x.xx.x',li:['flute'],l:'11:2 14:1 14:3 13:2 11:1 10:3|11:12|14:2 13:1 11:3 10:2 9:1 7:3|7:12',g:'|||X..X..X.XX.X'},
  V:{b:8,c:'00530064',d:'shuf',g:'x.xX..x.xx.x|x.xX..x.xX.x',z:'5.57.58.75.7|5.57.89.87.5|7.78.79.87.8|a.98.97.57.8',zi:'sham',y:'......x..x..|'},
  P:{b:8,c:'33660044',d:'four3',u:'0.70.70.70.7',ui:'acid',a:'021021021021',ai:'pluck',pad:1.4,li:['vox'],l:'10:3 12:3 14:6|13:2 12:1 10:9|13:3 15:3 17:6|16:2 15:1 13:9|14:3 16:3 18:6|16:2 14:1 11:9|15:3 13:3 11:6|13:3 15:3 18:6'},
  C:{b:16,c:'05600340',d:'shuf',g:'X.xX.xX.xX.x',r:'7.47.49.47.4|7.47.4b.97.4',li:['flute','super'],l:'11:2 14:1 14:3 13:2 11:1 10:3|9:2 10:1 9:3 7:6|8:2 10:1 10:3 11:2 13:1 10:3|11:9 9:2 10:1|11:2 14:1 14:3 16:2 15:1 14:3|17:2 16:1 14:3 12:6|13:2 15:1 13:3 11:3 8:3|9:2 8:1 7:9'},
  D:{b:4,c:'0001',d:'half3',g:'X.xX....XX.x|X.xX.xX.xxxx',z:'9..8.75..7.8|9..a.c9..9.a|e..c.a9..7.8|a.98.75....5',zi:'koto',y:'x.....x..x..|x..x..x.xx.x',wob:1},B:{b:4,c:'5566',d:'roll3',g:'X..X..X..X..',up:1,pad:1.5,r:'7.47.47.47.4'}},
 // Shadow core: blast beats and an organ, and the title's tune come back
 {n:'Shadow core',bpm:192,key:37,sc:HAR,form:'IVPCDB',from:'V',hit:'organ',
  I:{b:4,c:'0054',d:'stomp',g:'X.......X.......|X.......X.X.X.X.',a:'0123456543210123',ai:'organ',pad:1.6,y:'|||x.x.x.x.x.x.x.x.'},
  V:{b:8,c:'00540054',d:'blast',g:'x.x.x.x.x.x.x.x.|x.x.x.x.X...X...',r:'7877787778777b98|7877787776543210',ri:'trem',li:['lead'],l:'7:2 -:1 7:1 8:2 9:2 8:2 7:2 6:4|7:3 9:3 11:2 9:8|12:3 11:3 9:2 12:8|11:2 13:2 11:2 8:2 6:8|14:2 -:1 14:1 15:2 16:2 15:2 14:2 13:4|14:3 11:3 9:2 11:8|12:2 14:2 16:4 14:2 12:2 11:4|13:4 11:4 13:4 15:4'},
  P:{b:8,c:'03540354',d:'dbeat',g:'x..x..x.x..x..x.',a:'0246420246424602',ai:'organ',li:['choir','vox'],l:'11:12 9:4|10:12 12:4|14:12 12:4|13:8 11:8|14:12 11:4|14:8 17:8|16:8 14:8|15:8 18:8'},
  C:{b:16,c:'5640560456405604',sc:MIN,d:'dbl',g:'X.xxX.xxX.xxX.xx',r:'7472947274729b94|7472947297b9e9b9',ri:'trem',li:['super','vox'],l:THEME,pad:1.4},
  D:{b:8,c:'00010005',d:'half',g:'X..x..X.x..XX...|X..x..X.xxxxX...',a:'0...2...4...3...',ai:'organ',y:'x.......x...x...|x.......x.x.x.x.',wob:2},B:{...BUILD,a:'0123456701234567',ai:'organ'}}];
// The kaiju: slow feet, fast hands. Every one of them in its own key, each faster than the last.
const LAIR={n:'Kaiju',sc:PHR,form:'IVCHX',from:'V',hit:'pluck',
  I:{b:2,c:'00',d:'stomp',g:'X.......X.......|X...X...X.X.xxxx',y:'x...............|x...x...x.x.....',wob:1},
  V:{b:8,c:'00110561',d:'dbl',g:'xxxxX..xxxxxX.x.|xxxxX..xX.X.X.X.',r:'7707797707797b97|7707797707794321',ri:'trem',y:'|........x.x.x...'},
  C:{b:8,c:'00110561',d:'dbl',g:'xxxxX..xxxxxX.x.',r:'7707797707797b97|7707797707794321',li:['lead','super'],l:'7:2 7:2 9:2 7:2 11:4 10:2 9:2|8:2 8:2 9:2 8:2 7:8|8:2 10:2 12:4 10:2 8:2 10:4|12:6 11:2 10:4 8:4|14:2 14:2 12:2 11:2 9:4 11:4|12:4 14:4 9:8|10:2 11:2 13:4 10:4 8:4|8:8 10:4 8:4'},
  H:{b:8,c:'00110016',d:'half',g:'X..x..X.x..XX...|X..x..X.xxxxX...',pad:1.8,li:['choir'],l:'7:8 9:8|11:8 9:8|8:8 10:8|12:16|14:8 11:8|9:16|12:8 10:8|13:16',wob:2,y:'x...............'},
  X:{b:4,c:'0016',d:'blast',g:'x.x.x.x.x.x.x.x.|X...X...X.X.xxxx',r:'7b7a797877767574|7b7a797877747271',ri:'trem',up:1}};
const FACE={
 // The title: the tune the whole game hangs on
 title:{n:'1983',bpm:172,key:38,sc:MIN,form:'IRACDB',from:'R',hit:'pluck',
  I:{b:4,c:'5604',d:'roll',a:'0213243502132435',ai:'pluck',pad:2,up:1,y:'|||........x.x.x...'},
  R:{b:8,c:'56405604',d:'dbl',g:'X.xxx.xxX.xxx.xx|X.xxx.xxX.X.X.X.',r:'7472947274729b94|7472947297b9e9b9',ri:'super',y:'|............x.x.'},
  A:{b:8,c:'56405640',d:'four',u:'0.00.00.0.00.07.',ui:'acid',a:'0213021302130213',ai:'pluck',pad:1.4,li:['vox'],l:'-:2 9:2 9:2 8:2 9:3 11:3 9:2|-:2 8:2 8:2 9:2 10:3 8:3 8:2|-:2 8:2 8:2 7:2 8:3 11:3 8:2|9:4 8:4 7:8|-:2 9:2 9:2 8:2 9:3 11:3 12:2|-:2 13:2 13:2 12:2 10:3 8:3 10:2|-:2 11:2 11:2 13:2 11:3 8:3 8:2|9:4 10:4 11:8'},
  C:{b:16,c:'5640560456405604',d:'dbl',g:'X..xX..xX..xX.xx',a:'0213021302130213',ai:'pluck',pad:1.4,li:['super','vox'],l:THEME},
  D:BREAK,B:{...BUILD,c:'5566',r:'7474747494949494|b4b4b4b4e7e7e7e7'}},
 // Two players: blue asks from the left, purple answers from the right, then both at once
 duel:{n:'Versus',bpm:190,key:42,sc:MIN,form:'IACACDB',from:'A',hit:'pluck',
  I:{b:2,c:'04',d:'stomp',g:'X...X...X...X...|X.X.X.X.xxxxxxxx',y:'x.......x.......|x...x...x.x.x.x.'},
  A:{b:8,c:'00553344',d:'dbl',g:'x.xxx.xxX..xx.xx|x.xxx.xxX.X.X.xx',li:['super'],pan:1,l:'11:1 11:1 14:2 13:1 11:1 9:2 11:1 11:1 16:2 14:2 13:2|-:16|12:1 12:1 14:2 13:1 12:1 9:2 12:1 12:1 16:2 14:2 12:2|-:16|10:1 10:1 14:2 12:1 10:1 12:2 14:1 14:1 17:2 16:2 14:2|-:16|11:1 11:1 15:2 13:1 11:1 13:2 15:1 15:1 18:2 17:2 15:2|-:16',
   l2i:'trem',l2:'-:16|7:1 7:1 4:2 5:1 7:1 9:2 7:1 7:1 2:2 4:2 5:2|-:16|5:1 5:1 2:2 4:1 5:1 7:2 5:1 5:1 9:2 7:2 5:2|-:16|3:1 3:1 7:2 5:1 3:1 5:2 7:1 7:1 10:2 9:2 7:2|-:16|4:1 4:1 8:2 6:1 4:1 6:2 8:1 8:1 11:2 10:2 8:2'},
  C:{b:8,c:'56405604',d:'dbl',g:'X..xX..xX..xX.xx',pad:1.4,pan:1,li:['super'],l:'14:6 12:2 14:4 16:4|15:6 13:2 13:4 10:4|11:3 13:3 15:2 18:8|16:6 15:2 14:8|14:6 12:2 14:4 19:4|17:6 15:2 13:4 15:4|16:3 14:3 11:2 14:4 16:4|18:4 17:4 15:8',
   l2i:'trem',l2:'9:2 7:2 5:4 9:2 7:2 5:4|10:2 8:2 6:4 10:2 8:2 6:4|8:2 6:2 4:4 8:2 11:2 8:4|9:2 7:2 4:4 9:2 11:2 9:4|9:2 7:2 5:4 9:2 12:2 9:4|10:2 8:2 6:4 10:2 13:2 10:4|4:2 7:2 9:4 11:2 9:2 7:4|8:2 6:2 4:4 6:2 8:2 11:4'},
  D:{b:4,c:'0001',d:'half',g:'X..x..X.x..XX...|X..x..X.xxxxX...',y:'x.......x.......|x...x...x.x.x.x.',wob:2},B:{...BUILD,r:'7474747494949494'}}};
// In order: five stages, five kaiju, the title, two players, and stages six to ten: the same five, higher and faster.
const TITLE=10,DUEL=11,SONGS=[...TRACKS,...[[38,180],[36,183],[39,186],[37,189],[40,192]].map(([key,bpm])=>({...LAIR,key,bpm})),FACE.title,FACE.duel,...TRACKS.map(s=>({...s,key:s.key+2,bpm:Math.min(194,s.bpm+6)}))];
const songOf=f=>f%4===0?5+kingOf(f):f<=20?caveOf(f):12+(Math.ceil(f/4)-1)%5;
for(const s of SONGS){
 s.N=s.n3?12:16;const P={},bars=t=>t.split('|').map(b=>{let p=0;return b.split(' ').map(n=>{const[d,l]=n.split(':'),o={p,d:d==='-'?null:+d,l:+l};p+=+l;return o})});
 for(const k of new Set(s.form))P[k]={...s[k],L:s[k].l&&bars(s[k].l),L2:s[k].l2&&bars(s[k].l2)};
 s.bars=[];s.back=0;[...s.form].forEach((k,i)=>{if(k===s.from&&!s.back)s.back=s.bars.length;for(let b=0;b<P[k].b;b++)s.bars.push({P:P[k],b})})}

/* ---- Playing it ---- */
const barOf=(s,bar)=>s.bars[bar<s.bars.length?bar:s.back+(bar-s.back)%(s.bars.length-s.back)];
const chordAt=(s,bar)=>{const{P,b}=barOf(s,bar);return+P.c[b%P.c.length]};
const scaleAt=(s,bar)=>barOf(s,bar).P.sc||s.sc;
const HIRA=n=>[0,1,2,4,5][n%5]+7*(n/5|0),TRIAD=[0,2,4,7,9,11,14,16];
const inBar=(t,b,p)=>{const l=t.split('|'),v=l[b%l.length][p];return v===undefined?'.':v},loud9=c=>c==='.'?0:c==='x'?1:+c/10;
// Notes for the bar ahead are rendered a few at a time, so that none has to be made in the moment it is played.
let dry=false;const ahead=[];
function plan(song,bar){const was=M.song;dry=true;M.song=song;for(let p=0,N=SONGS[song].N;p<N;p++)play16(0,bar*N+p);M.song=was;dry=false}
function tick(){
 if(!ac||ac.state!=='running')return;const now=ac.currentTime;
 if(M.next<now-.1){M.next=now+.05;M.anchor=M.next-M.step*sixteenth()}
 if(M.want!==M.told){M.told=M.want;if(M.want!==M.song){ahead.length=0;plan(M.want,0);plan(M.want,1)}}
 while(M.next<now+.17){
  const N=SONGS[M.song].N;if(M.step%N===0){if(M.want!==M.song){M.song=M.want;M.step=0;M.anchor=M.next;bus.dl.delayTime.value=Math.min(.9,spb()*.75);hitBuf(M.next,'crash',.4)}
   const up=M.goal>M.lvl;M.lvl=M.goal;if(up&&M.lvl>1)hitBuf(M.next,'crash',.35);if(M.want===M.song)plan(M.song,M.step/SONGS[M.song].N+1)}
  play16(M.next,M.step);M.step++;M.next=M.anchor+M.step*sixteenth()}
 for(const t=performance.now();ahead.length&&performance.now()-t<5;)sample(...ahead.shift());
 bus.lp.frequency.setTargetAtTime(M.tone,now,.1)}
// L: how far the match has got. 0 strings and riff, 1 a beat, 2 drums and guitars, 3 the melody, 4 harmonies.
function play16(t,st){
 const s=SONGS[M.song],N=s.N,bar=Math.floor(st/N),p=st%N,q=60/s.bpm/(N/4),L=M.lvl,{P,b}=barOf(s,bar),c=chordAt(s,bar),sc=P.sc||s.sc,low=s.key>42?-12:0,D=KIT[P.d],pass=P.L?Math.floor(b/P.L.length):0,last=b===P.b-1,first=b===0&&p===0;
 const D7=d=>s.key+12*Math.floor(d/7)+sc[(d%7+7)%7],drum=(k,B,v,r=1)=>{const x=D[k]?loud9(inBar(D[k],b,p)):0;if(x)hitBuf(t,B,v*x,r)};
 if(L>=2?D.k&&inBar(D.k,b,p)==='x':L===1&&p%(N/4)===0){hitBuf(t,'kick',.75);if(!dry){const g=bus.syn.gain;g.setValueAtTime(.42,t);g.linearRampToValueAtTime(1,t+Math.min(.11,q*1.6))}}
 if(p===0)for(const d of[0,2,4])note(t,D7(c+d)+12+(s.key>44?-12:0),q*(N-.5),'str',.05*(P.pad||.8));
 if(first&&bar&&L>1){hitBuf(t,'crash',.36);if(P.d==='half'||P.d==='stomp'||P.d==='half3')hitBuf(t,'boom',.45)}
 const hi=s.key<43?24:12;
 if(P.r){const f=inBar(P.r,b,p);if(f!=='.')note(t,D7(c+parseInt(f,36))+(P.ri==='trem'?12+(s.key<40?12:0):hi),q*.85,P.ri||'riff',(P.ri==='trem'?.13:P.ri==='super'?.19:P.ri==='sham'?.15:.25)*(P.L&&L>2?.75:1.1))}
 if(P.a){const f=inBar(P.a,b,p);if(f!=='.')note(t,D7(c+TRIAD[+f])+(P.ai==='organ'?12:hi),q*(P.ai==='organ'?.9:1.6),P.ai,{organ:.09,bell:.15,pluck:.12}[P.ai]*(P.L&&L>2?.8:1.1))}
 if(P.z){const f=inBar(P.z,b,p);if(f!=='.')note(t,D7(HIRA(parseInt(f,36)))+(s.key>44?0:12),q*(P.zi==='koto'?3:1.4),P.zi,P.zi==='koto'?.24:.2)}
 if(L>=2){
  drum('s','snare',.62);drum('h','hat',.2);drum('o','ohat',.17);drum('x','china',.3);drum('t','tom',.55,.62);
  if(last&&P.d!=='roll'&&P.d!=='roll3'&&p>=N*.75)hitBuf(t,'tom',.55,1.5-(p-N*.75)*.2);
  if(P.up&&b===Math.max(0,P.b-2)&&p===0)hitBuf(t,'rise',.32,1/(q*N));
  if(P.y&&L>2&&inBar(P.y,b,p)==='x')hitBuf(t,'hey',.42);
  if(P.g){const f=inBar(P.g,b,p);
   if(f==='x'){note(t,D7(c)+low,q*.7,'chug',.3,bus.lp);note(t,D7(c)+low,q*.8,'bass',.2,bus.lp)}
   if(f==='X'){let e=1;while(p+e<N&&inBar(P.g,b,p+e)==='.')e++;note(t,D7(c)+low,q*e*.95,'open',.26,bus.lp);note(t,D7(c)+low,q*e*.95,'bass',.24,bus.lp)}}}
 if(P.u&&(L>=2||L===1)){const f=inBar(P.u,b,p);if(f!=='.'){let e=1;while(p+e<N&&inBar(P.u,b,p+e)==='.')e++;const m=D7(c+parseInt(f,36))+low;note(t,m,q*(P.ui==='reese'?e*.95:.8),P.ui,P.ui==='reese'?.24:P.g?.09:.16,bus.lp);if(!P.g&&P.ui!=='reese')note(t,D7(c)+low,q*.9,'bass',.2,bus.lp)}}
 else if(L<2&&p%(N/8|0)===0)note(t,D7(c)+low,q*1.6,'bass',.17,bus.lp);
 if(L>=3){
  const sing=(l,i,o,v,out)=>{for(const n of l[b%l.length])if(n.p===p&&n.d!==null)note(t,D7(n.d+o)+12,q*n.l*.94,i,v,out)},[A,B]=P.li||[];
  if(P.L){sing(P.L,A,0,{vox:.18,choir:.24,flute:.2,super:.24,lead:.2}[A],P.pan?bus.left:undefined);if(B)sing(P.L,B,0,B==='vox'?.1:.13);if(L>=4&&!P.pan||pass)sing(P.L,'harm',-2,.1)}
  if(P.L2)sing(P.L2,P.l2i,0,.2,bus.right)}
 // growling bass in the breakdowns, and all the time in Overdrive
 if(L>=3&&P.wob&&p%(N/2)===0)note(t,D7(c)+low+(p&&b%2?12:0),q*(N/2-.4),'open',.28,bus.lp,q*N/4*[1,.667,.5,.333][(b*P.wob%2)*2+(p?1:0)]);
 else if(L>=4&&fever&&p%(N/2)===0)note(t,D7(c)+low,q*(N/2-.4),'open',.2,bus.lp,q*N/4*(p?.667:1))}
