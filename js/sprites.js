// Personnages en pixel art. Un caractère = un pixel, « . » = vide.
// h : moitié gauche du dessin, colonne centrale comprise ; elle est recopiée en miroir.
// add : morceaux non symétriques posés par-dessus, [x, y, lignes].
// Le contour sombre et l'ombre du côté droit sont ajoutés automatiquement par build().
const INK = '#0b1020';

export const HEROES_ART = {
  tison: { pal: { c: '#4a4f68', d: '#2d3145', f: '#fb923c', y: '#fde68a', r: '#dc2626', s: '#f6cfa8', k: '#14131c', o: '#ea580c', g: '#8a93ad', w: '#fff7e0' }, forms: [
    { h: ['......y', '.....yf', '....cff', '...cccc', '..ccccc', '..cdsss', '..cdkss', '..cdsss', '...cddd', '...rrrr', '..cccfc', '..scccc', '...cccc', '...dd..'],
      add: [[11, 8, ['.g.', 'ggg', 'gyg', 'gfg', 'ggg']]] },
    { h: ['.......y.', '....y.yf.', '....fyffy', '...yfffff', '...cforff', '..ccccccc', '..ccdssss', '..ccdkkss', '..ccdksss', '...ccddss', '..rrrrrrr', '.ccccfccf', '.cccccfyf', '.sdccccfc', '..dcccccc', '..dccdccd', '..rr.rrr.', '...kkk...'],
      add: [[15, 9, ['..g..', '.ggg.', 'ggygg', 'gyfyg', 'gfofg', '.ggg.']]] },
    { h: ['...........y', '........y.yf', '.y......fyff', '.fy...y.yfff', '.ffy..fyfffo', 'yfffy.yccccc', '.fooffcccccc', 'yffooccdssss', '.fffoccdkyss', '..ffoccdksss', '.yfoogccddss', '..foggrrrrrr', '..yoggccfyyy', '...osdcccfyf', '....sdccfcfc', '.....dccccfc', '.....rcccccc', '....rrccdccd', '....rr.rrrr.', '.......kkk..'],
      add: [] },
  ] },
  mousse: { pal: { r: '#cf4a35', d: '#8f2c25', w: '#fbeedb', g: '#6fae4e', m: '#437a3a', b: '#7a5637', n: '#523721', y: '#fde047', k: '#1c1510', p: '#f472b6' }, forms: [
    { h: ['....rrrr', '..rrwwrr', '.rrrwwrr', '.rrrrrrw', '.ddddddd', '...wwwww', '...wkwww', '...wwwkk', '..ggwwww', '.gg.gggg', '.b..bbbb', '....bb..'], add: [] },
    { h: ['.....rrrr', '...rrrwwr', '..rrrrwwr', '.rwwrrrrr', '.rwwrrrrw', '.dddddddd', '....wwwww', '..m.wkkww', '.mm.wkkww', '.gggwwwkk', 'gggggwwww', 'gg.gggggg', 'bb.bggbgg', 'bb.bbbbbb', '...bbnbbn', '...bbb.b.', '..nnn....'],
      add: [[13, 10, ['p..', 'gp.']]] },
    { h: ['.......rrrrr', '....rrrrwwrr', '..rrwwrrwwrr', '.rrrwwrrrrrr', '.rrrrrrrrrww', 'rrwwrrrrrrww', 'dddddddddddd', '..m...wwwwww', '.mmm..wykwww', '.gmgg.wkkwww', 'ggggggwwwkkk', 'gggpgggwwwww', 'bgggbggggggg', 'bbg.bbggpggg', 'bbb.bbbgbggb', 'bnb.bbbbbbbb', 'bb..bbnbbnbb', '...bbbn.bnbb', '...bbbb.....', '..nnnnn.....'], add: [] },
  ] },
  neve: { pal: { w: '#f1f7ff', i: '#a9d8f5', b: '#3b82c4', d: '#23507f', s: '#fbdcc4', k: '#10203a', p: '#f9a8d4', c: '#e0fbff', o: '#7dd3fc', g: '#d6a53a' }, forms: [
    { h: ['..w....', '..ww...', '..wpw..', '..wwwww', '..wwwww', '..wssss', '..wksss', '..wpsss', '...wwww', '..bbbbb', '...iiii', '..swwww', '...iiii', '...dd..'],
      add: [[12, 7, ['b..', 'cb.', '.cb', '..b', '.cb', 'cb.', 'b..']]] },
    { h: ['.w.......', '.ww......', '.wpw..www', '.wwpwwwww', '.wwwwwwwo', '..wwissss', '..wikksss', '..wikssss', '...wpssss', '..wbbbbbb', '.wwwbbbib', '.iiwiiiii', '.s.iiwiii', '...iiwwii', '...wwwwww', '...bb.b..', '...dd....'],
      add: [[15, 5, ['bb...', '.cb..', 'c.ob.', '.c.ob', 'ccccb', '.c.ob', 'c.ob.', '.cb..', 'bb...']], [-3, 9, ['..ww', '.www', 'wwww', 'iww.', 'ii..']]] },
    { h: ['..c.........', '.cw.........', '.cww.....c..', '.wwpw...coc.', '.wwppw.wwwwo', '.iwwpwwwwwoc', '..iwwwwwwwwo', '...wwiisssss', '...wwikcssss', '...wiikksss', '....wwpsssss', '..owbbbbbbbb', '.oiwwbbbbgbg', '.oiiwiibbbgc', '..s.wiiiiibg', '..s.iiiwiiii', '....iiwwwiii', '...wwwwwwwww', '....ddd.dd..', '....ddd.....'],
      add: [[19, 4, ['oo....', '.co...', 'c..ob.', '.c..ob', '..c.cb', 'cccccb', '..c.cb', '.c..ob', 'c..ob.', '.co...', 'oo....']], [-5, 9, ['....ww.', '..wwwwo', '.wwwwwo', 'wwwwwo.', 'iwwwo..', 'iiww...', '.iii...']], [-6, 14, ['..ww..', '.wwwo.', 'wwwo..', 'iwo...', 'ii....']]] },
  ] },
  ampere: { pal: { o: '#c08a4e', d: '#8a5a2c', e: '#f3dcb4', k: '#1a1420', g: '#22d3ee', c: '#d97736', y: '#fde047', n: '#475569', w: '#ffffff', b: '#2f4a7a', a: '#94a3b8' }, forms: [
    { h: ['.oo....', '.odoooo', '.oooooo', '..nnnnn', '..nggnn', '..oeeee', '..oeekk', '...oeww', '..bbbbb', '.oobbyb', '..obbbb', '...bbbb', '..dd...'],
      add: [[13, 2, ['.y.', 'yyy', '.a.', '.a.', '.a.', '.a.', '.a.', '.a.']]] },
    { h: ['......y..', '.oo..yy..', '.odooyooo', '.oooooooo', '.nnnnnnnn', '..nggwnnn', '..ngggnnn', '..oeeeeee', '..oeeeekk', '...oeeeww', '.ccbbbbbb', 'cc.bbbyyb', 'oo.bbyybb', 'oo.bbbyyb', '...bbbybb', '...bbbbbb', '..ddd.d..'],
      add: [[17, 1, ['.ccc.', 'cyyyc', '.ccc.', 'cyyyc', '.ccc.', '..a..', '..a..', '..a..', '..a..', '..a..', '..a..', '..a..']]] },
    { h: ['....y.......', '...yy....y..', '..yyy...yy..', '...yyooyyooo', '..ooooooyooo', '..odoooooooo', '..nnnnnnnnnn', '...nggwwnnnn', '...nggggnnnn', '...oeeeeeeee', '..aoeeeeeekk', '.aaaoeeeeeww', '.aacbbbbbbbb', 'aaccbbbyyybb', 'oo.cbbbbyyyy', 'oo.cbbbyyybb', 'nn.cbbbbbybb', 'nn..bbbbbbbb', '....bbb.bb..', '...nnnn.....'],
      add: [[22, 0, ['..yyy..', '.cyyyc.', 'ccwywcc', '.cyyyc.', '..ccc..', '..aaa..', '..ccc..', '..aaa..', '..ccc..', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...']], [-4, 3, ['ccc.', 'yyy.', 'ccc.', 'yyy.', 'ccc.', '.a..', '.aa.', '..aa']]] },
  ] },
  suie: { pal: { k: '#2c2840', d: '#1a1729', p: '#8b5cf6', q: '#5b3aa8', y: '#e9b949', r: '#f43f5e', w: '#f1f5f9', a: '#cbd5e1', b: '#46405f' }, forms: [
    { h: ['...kkkk', '..kkkkk', '..kbbbb', '..kbrby', '..kbbyy', '...kkyy', '...ppyp', '..pkkkk', '..kkkkp', '..bkkkk', '...kkkk', '...k.k.', '...yy..'],
      add: [[12, 1, ['.aa', '.a.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.w.', '.a.']]] },
    { h: ['....qqqqq', '....kkkkk', '.qqqqqqqq', '...kbbbbb', '...kbrrby', '...kbrbyy', '....kbbyy', '...pppkyy', '..ppppppy', '.kkkkpkkp', '.kkkkkkkk', '.k.kkkykk', '.b.kkkkkk', '...kkqkkk', '..kkqqkkk', '..kk..kk.', '....yy...'],
      add: [[16, 0, ['..aa.', '..a.a', '..aa.', '..w..', '..w..', '..w..', '..w..', '..w..', '..w..', '..w..', '..w..', '..w..', '..a..']], [18, 3, ['r', '.', 'r']]] },
    { h: ['......qqqqqq', '......kkkkkk', '......krrrrr', '...qqqqqqqqq', '.....kbbbbbb', '.....kbrrwby', '.k...kbrrbyy', '.kk...kbbbyy', 'kkk..pppkkyy', 'kkkkpppppppy', '.kkkkkppppkp', 'kkkbkkkkppkk', 'kkbbkkkkkykk', '.kb.kkkkkkkk', '..b.kqkkkykk', '....kqqkkkkk', '...kkqqkkkkk', '...kqqq.kkkk', '..kk......k.', '......yyy...'],
      add: [[20, -1, ['...aaa.', '..a...a', '..a...a', '...aaa.', '...ww..', '...ww..', '...ww..', '...ww..', '...ww..', '...ww..', '...ww..', '...ww..', '...ww..', '...ww..', '...w...', '...w...']], [18, 2, ['.....r', '....r.', '...r..', '..r...']]] },
  ] },
  cornaline: { pal: { r: '#d2564a', d: '#97332f', h: '#f5e6c4', a: '#7a4b2a', b: '#54301a', k: '#1a0f12', y: '#fbbf24', g: '#64748b', w: '#cbd5e1', o: '#f97316', n: '#2a1a24' }, forms: [
    { h: ['h........', 'hh.......', '.hh.nnnnn', '..hnnnnnn', '...nrrrrr', '...nrkkrr', '...rrykrr', '....rrrrr', '....rrwkk', '..rrraaaa', '.rrrraaaa', '.rr.aaaya', '.rr.aaaaa', '....abaab', '....dd...'],
      add: [[15, 6, ['ggggg', 'gwwwg', 'ggggg', '..a..', '..a..', '..a..', '..a..']]] },
    { h: ['.h.........', 'hh.........', 'hhh.....nnn', '.hhh.nnnnnn', '..hhnnnnnnn', '....nnrrrrr', '....nrkkkrr', '....nrrykrr', '.....rrrrrr', '.....rrwrkk', '..rrrrrrrrr', '.rrrryaaaaa', 'rrrr.aaaaaa', 'rrr..aayyya', 'ddd..aaaaaa', '.....abaaab', '.....bbb.b.', '....ddd....'],
      add: [[18, 3, ['.ggggg.', 'ggwwwgg', 'ggooogg', 'ggwwwgg', '.ggggg.', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...']]] },
    { h: ['h..o.........', 'hh.oo........', 'hhh.......oo.', 'ohhh...o.ooyo', '.ohhhnnooooyy', '..hhhnnnnoooo', '....nnnnnnnnn', '....nnrrrrrrr', '....nrkkkkrrr', '....nrryykrrr', '.....rrrrrrrr', '.gg..rrwwrkkk', '.gggrrrrrrrrr', 'ggwgrryaaaaaa', 'ggggr.ayaaaaa', 'rrrr..aaayoya', 'rrrr..aaaoyoo', 'dddd..aaayoya', '......abaaaab', '......abaaaab', '......bbb.bb.', '.....dddd....'],
      add: [[21, 1, ['..ooooo..', '.ggggggg.', 'gggwwwggg', 'ggooyoogg', 'ggoyyyogg', 'ggooyoogg', 'gggwwwggg', '.ggggggg.', '....a....', '....a....', '....y....', '....a....', '....a....', '....a....', '....a....', '....y....']]] },
  ] },
  vesper: { pal: { w: '#fdf3e0', e: '#e2cfae', v: '#a3d977', g: '#5da04f', d: '#33693a', p: '#f48fb8', q: '#c24d86', k: '#1d1a26', y: '#ffe08a', s: '#f7e3cd' }, forms: [
    { h: ['...e....', '..e.e...', '.....eww', '....wwww', '....wkkw', '.gg.wkkw', 'gvvgwwww', 'gvpvgewe', 'gvvvgwww', '.gvvgeww', '..gg.www', '.....e.e'], add: [] },
    { h: ['....e.....', '..ee.e....', '......ewww', 'gg...wwwww', 'gvgg.wkkww', 'gvvvgwkyww', 'gvpvvgwwww', 'gvpqvvewew', '.gvpvvgwww', '..gvvvgeww', '.ggvvggwww', 'gvpvg..eww', 'gvvg...www', '.gg....ew.', '........e.'], add: [] },
    { h: ['......ee......', '....ee..e.....', '...e.....eyyyy', 'gg.......wwwww', 'gvggg...wwwwww', 'gvvvvgg.wkkkww', 'gvpppvvgwkyyww', '.gvpqpvvgwwwww', '.gvpqqpvvewewe', '..gvpppvvgwwww', '..ggvvvvvgeeww', '.gvvvgvvggwwww', 'gvppvvgg.wwyww', 'gvpqpvg..ewwww', '.gvppvg..wwyww', '.gvvvg...wwwww', '..gvg....ewwew', '..gg......ew..', '..g........e..'], add: [] },
  ] },
  aurore: { pal: { a: '#5eead4', b: '#7dd3fc', c: '#c4b5fd', w: '#f5fbff', s: '#e9d5c9', d: '#3f5fa8', k: '#14213f', p: '#f0abfc', y: '#fef3c7', h: '#dbeafe', n: '#263a73' }, forms: [
    { h: ['.a.......', '.a.a.....', '..aa.a...', '...aa....', '....ahhhh', '...hhhhhh', '...hhssss', '...hsksss', '...hhspss', '....hhsss', '....dbbbb', '...sbbybb', '...s.bbbb', '....dcccc', '...dccccc', '....kk...'], add: [] },
    { h: ['a..........', 'a.a........', '.aa..a.....', '..aa.a.a...', '...aaaa....', '.....ahhhhh', '....hhhhhyh', '....hhsssss', '...hhskksss', '...hhskssss', '...h.hspsss', '..hh..ddbbb', '...absbbbyb', '..aabsdbbbb', '.aab..dbbbb', '.ab..dcccbc', '....dccccbc', '....dcppccc', '...dcpppccc', '.....kk....'], add: [] },
    { h: ['.a...........', 'aa..a........', 'a..aa..a.....', 'aa.a...a.a...', '.aaa..aa.a...', '...aaaaaa....', '......aayyyyy', '.....hhhhhyhh', '....hhhhhhhhh', '....hhhssssss', '...hhhskkssss', '...hhhsbkssss', '..hhh.hsspsss', '..hh...ddbbbb', '.aa..bsbbbyyb', 'abba.bsdbbbyb', 'abcba.sdbbbbb', '.bccb..dbbbbb', '..bcc.dccccbc', '...bcddcccbbc', '....ddcppcccc', '...ddcpppppcc', '..ddcpp.ppccc', '.......kk....'],
      add: [] },
  ] },
  bourrask: { pal: { w: '#f4f7ff', e: '#c3d0ea', b: '#5b7fc4', d: '#33508c', k: '#0f1730', y: '#fde047', o: '#f59e0b', c: '#8b98b8', t: '#ffffff', n: '#5a6688' }, forms: [
    { h: ['....cccc', '..cccccc', '...wywww', '..wwwwww', '..wwbbbb', '..wbkkbb', '.wwbbkbb', '.wwwbbbb', 'wwwwbtkk', 'wwwwwwww', 'wwewwwww', 'bb.wwwww', 'bb.ewwww', '...ww...', '..bbb...'], add: [] },
    { h: ['....ccccc..', '..ccccccccc', '.cccccccccc', '..y.nnnnnnn', '...yywwwwww', '..ywwwwwwww', '...wwbbbbbb', '...wbkkkbbb', '..wwbbykbbb', '..wwwbbbbbb', '.wwwwbtkkkk', 'wwwwwwwtwww', 'wwwewwwwwww', 'wwwewywwwww', 'www.wwywwyw', 'bbb.wwwywyw', 'bbb.eewwwww', '....www.w..', '...dddd....'], add: [] },
    { h: ['...y....o....', '...yy..oyo..o', '..ccccoyyyooy', '.ccccccyyyyyy', 'cccccccoooooo', 'ccccccccccccc', '.nnnccccccccc', '..y.nnnnnnnnn', '.yy..wwwwwwww', '..yywwbbbbbbb', '....wbbkkkbbb', '...wwbbyykbbb', '..wwwwbbbbbbb', '.wwwwwbttkkkk', 'wwwwwwwwtwwww', 'wwwewwwwwwwww', 'wwwewyywwwwww', 'wwww.wwyywwyy', 'wwww.wwwyyyyw', 'bbbb.wwwwwyyw', 'bdbb.eewwwwww', 'dd...www.ww..', '....dddd.....'],
      add: [] },
  ] },
  // mythique : Azimut, coursier des cimes, et son bouquetin
  azimut: { pal: { w: '#fff1d6', d: '#d8b88a', h: '#8a5a34', n: '#5a3820', k: '#1a1420', t: '#1fb8a6', u: '#0f766e', y: '#ffd23f', s: '#c98a5c', o: '#ff7a2f', c: '#fff6c2', r: '#e0442e', b: '#ffe07a', e: '#d99a35', g: '#aeb9cc', x: '#5d6880' }, forms: [
    { h: ['.'], add: [[0, 0, ['...h.....h.....', '..hhwwwwwhh....', '...wwwwwww.....', '..byyyyyyyb....', '..bsssssssb....', '..bsksssksb....', '..bsssssssb....', '.t.ttttttt.....', 't.wwwwwwwwsggg.', '.sswwwwwww.x...', '.s.yyyyyyy.....', '.ssttttttttt...', 'ttssttuuttttthh', 'hhuu......uuhh.']]] },
    { h: ['.'], add: [[0, 0, ['.....hh.....hh......', '....hn.......nh.....', '....hhhwwwwwhhh.....', '......wwwwwww..nhh..', '.....yyyyyyyyynh..h.', '....bbykkykkybb..hh.', '....bebsssssbebh....', 't.ttbebskssksbebwwww', '.tttbbttttttbbwwwkww', '..tt..uuuuusswwwwwww', '......uuuuuuwwwwwwd.', '.wwwwwrgxrrwwwwww...', 'wwwwwwwgtuwwwwwww...', 'dwwwwwwnnwwwwwwd....', '.wwwwwwwwwwwwww.....', '.dww.dww.ww..ww.....', '.dw..dw...w...w.....', '.nn..nn..nn..nn.....']]] },
    { h: ['.'], add: [[0, 0, ['........hh.....hh...........', '.......hn.......nh..........', '.......hhhwwywwhhhnhhhhh....', '.........wwyoyww..nh..ohh...', '....t...yyyyyyyyynhh.c..oh..', '..tttt.bbykkykkybbh.ccc.oh..', 'ttt.tttbebsssssbebh..c.ohh..', '...t.ttbebskssksbebhh.hhhh..', '..tttttbbttttttbb.nwyyyyw...', 'ttt.ttt.yyyuuuyyywwwwwkwwo..', '........yoyuyuyoywwwwwoyyyy.', '...wwwwwrryyyyyrywwwwwwwwd..', 'o.wwooowyrryrrywooowwwdd....', 'cowowwwowtuwwwwowwwow.......', 'ocwowowowooooowowowow.......', '.odowoowwoyyyowowoowd.......', '..dwowwwwooooowwowwwd.......', '..dwww.dwww..wwww.www.......', '..dww...dww...www..ww.......', '..yy....yy....yy....y.......', '..oo....oo...oo....oo.......', '.occo..occo.occo..occo......']]] },
  ] },
  // mythiques de La Longue Nuit : Isarn, le garde du trône qui a déserté, et Narwenn, l'enfant du lac pris
  isarn: { pal: { a: '#a9c4e4', b: '#5f7fb0', d: '#34507f', c: '#eefaff', i: '#7cd0f2', k: '#101a34', e: '#ffb13b', y: '#ffd35c', o: '#c98a2b', f: '#ffffff', g: '#ccd8ea', r: '#a83256', q: '#6e1f42' }, forms: [
    { h: ['c......', 'ci..aaa', '.iiaaaa', '...abby', '...akkk', '...akek', '...abbb', '..fffff', '.baggaa', '.b.aaby', '...ddoo', '...aa.d', '...bb..'], add: [[11, 6, ['.ccccc.', 'ciiiiic', 'cicicic', 'ciiciic', 'cicicic', '.ciiic.', '..ccc..']], [-1, 3, ['.c', '.i', '.i', '.i', '.i', 'yy', '.o']]] },
    { h: ['c........', 'cc......y', '.ci..aaay', '.cii.aaaa', '..iiaaaab', '....abbbb', '....akkkk', '....akeek', '....aabbb', '..ffffyff', '.fffffyff', 'bbagaaaaa', 'bb.agaaby', 'gg.baaayy', '...rddddo', '..rraaaba', '..rrbb..d', '..q.dd...'], add: [[15, 6, ['.c.ccc.c.', 'ccciiiccc', 'ciiiiiiic', 'ciiiciiic', 'ciicccicc', 'ciiiciiic', 'cicicicic', '.ciiciic.', '.ciiiiic.', '..ciiic..', '...ccc...']], [-2, 1, ['..c', '.cc', '.ci', '.ii', '.ii', '.ii', '.ii', '.ii', '.ii', 'yyy', '.o.', '.o.']]] },
    { h: ['.........y..y', 'c........yy.y', 'cc.....c.yyyy', '.cc....cayyoy', '.cii...caaaaa', '..cii..aaaabb', '...ii.aabbbbb', '......aakkkkk', '......akkeeek', '......aakkkkk', '..c...aaabbbk', '.ccc.ffffyyff', 'ccifffffyccyf', 'cibbffaafyyff', '.bbbaagaaaaaa', '.bdb.aagaabby', '.ggg.baagabyy', '..g.rbbaaaaby', '...rrddddddoy', '..rrraaaabdoo', '..rrqaabb..dd', '.rrqqbbbb....', '.rq.qddd.....'], add: [[21, 5, ['c...ccc...c', 'cc.cciic.cc', 'cicciiiccic', 'ciiiiiiiiic', 'ciiiiciiiic', 'cbicicicibc', 'cbiicciibbc', 'cbcccicccbc', 'cbiiccciibc', 'cbicicicibc', 'cbiiiciiibc', '.cbiiiiibc.', '.cbbiiibbc.', '..cbbibbc..', '...cbbbc...', '....ccc....']], [-4, 0, ['...c.', '..cc.', '..cic', '..iic', '..iic', '.ciic', '..iic', '..iic', '..iic', '..iic', '..iic', '..iic', 'yyyyy', '.y.o.', '...o.', '...o.', '...y.']]] },
  ] },
  narwenn: { pal: { m: '#5aa9e0', n: '#2d6cab', l: '#e2f5ff', v: '#a9dcf7', c: '#fff0c0', a: '#e0b050', y: '#ffc93a', o: '#df8a1c', h: '#2fbfae', j: '#1a7f7c', s: '#ffd9bd', k: '#12182c', w: '#ffffff', r: '#ff8f9f', p: '#8b6cf0', q: '#b4c2d8', x: '#5a6b8c', i: '#6fd8ff', e: '#dcfaff' }, forms: [
    { h: ['.'], add: [[0, 0, ['.........yyyy...........', '........yyyyyy.......c..', '.......yyhhhhyy.....c.w.', '.......yhssssss....a..w.', '..mm...yhsksksy...a...w.', '.mmmm..yyssssyy..a....w.', '.mkmmn..yyyyyy..a.....w.', '.mmmmnn.oyyyyyysa.....w.', 'xqqqqqqxoyyyyysss.....c.', 'xwqqqqqx.oyyyyyy.....c..', '.xqqqqx.oyyyyyyy........', '.xwqqqx.nnnn.nnnn.......', '.xqqqqx.nnn...nnn.......']]] },
    { h: ['.'], add: [[0, 0, ['.....c...........xxxxxxx.......', '....cc...........xwqqqqx......c', '....a...........xxwqqqqxx....c.', '...cc...........xwqqqqqqx...a..', '..mmmm.........xxxxxxxxxxx.a...', '.mmmmmmm........hhsssssh..c....', '.mmkmmmmm......hhhskssksh.a....', '.mmmmmmmmm.....hh.ssssss.a.....', '.rmmmmmmmmn....hh.yyyyyy.c.....', '.llmmmmmmmnn..hh.oyyyyyya......', '.llllmmmmmnn..h.ooyyppyyss.....', '..llllmmmmnn.nn.ooyppppya......', '..lllllmmnnn.nnnooyyppyyc......', '...lllllnnnnnnn.oyyyyyyya......', '....lllllnnnnn..oyyyyyyyc......', '.www.lllll.nn...nnn..nnn.......', 'wwwwwwwwwwwwwww.nnn..nnn.......']]] },
    { h: ['.'], add: [[0, 0, ['............e.e.e...................', '...........eieieie..................', '............iiiiii..............e...', '...........hhhhhhhh............e....', '..........hhhhhhhhhh..........i.....', '.........hhhhsssssss.........e......', '........hhhhsskssks.........i.......', '.......hhh.hhsssssss.......e........', '......hhh..ee.ssss.ee.....i.........', 'n....hh...eiiyyyyyyiie...e..........', 'nn...h...eiiieieieiiiie.i..........e', 'mnn.nn...eiie.ieiei.eisse.........e.', '.mnnnn....ee..iieii..esi.........e..', '..mnnn.ooyyyyiiiiiyyyommmmm.....i...', '...nnnnonooyyyyyyyoonmmmmmmmm..e....', '...nnmmnnmmmmmmmmmmmmmmmmkkmmmi.....', '....nmmmeemmmmmeemmmmmmmkwkmmmm.....', '....nnmmveimmmmveimmmmmmkkkmmmmm....', '.....nmmmmmmmmmmmmmmmmmmmmmmmmmm....', '.....nnlmmmmmmmnnnmmmmmmmmmrrmm.....', '......lllllmmmmnnnnnlllllllllk......', '..w....lllllllllnnnnnllllllll.......', '.www....lllllllllnnnnlllllll..w.....', 'wwwwww.w..llllllll.nnlll..w.www.....', 'w.wwwwwwww..wwww.wwwww.wwwwwww......']]] },
  ] },
  // mythique : Minuit, une horloge qui rejoue ses coups
  minuit: { pal: { v: '#5b3fb0', d: '#35226f', n: '#1d1342', w: '#fff3d2', g: '#e3cf9f', y: '#ffcf40', o: '#c78a22', k: '#130e28', p: '#b79bff', r: '#ff5f86', c: '#7ff0e0', b: '#8a5230', s: '#5c3420' }, forms: [
    { h: ['.yyy.....', 'yyyyy...o', 'yyoo..yyo', '.oovvvvvv', '..vvvgggg', '..vvgwwww', '.vvgwwwww', '.vvgwkwww', '.vvgwkwww', 'wvvgwrwwo', 'wdvvgwwww', '..dvvgggg', '...dvvvvv', '....ddddd', '...yy....', '...yy....'], add: [[8, 5, ['o', 'o', 'o', 'o']], [9, 8, ['oo']]] },
    { h: ['.........b', '.......bbb', '.....bbbby', '...bbbbyyy', '.bbbbssvvv', 'bbbssvvggg', '.ss.vvgwww', '....vgwwww', '....vgwkww', '....vgwkww', '.ww.vgrwwo', '.wpvvggwww', '..pvvvvggg', '...sbbbbbb', '....dvvnnn', '....dvnnny', '....dvnnny', '....dvnnyy', '....ddnnyo', '....sbbbbb', '....yy....', '...yyy....'], add: [[9, 6, ['o', 'o', 'o', 'o', 'o']], [10, 9, ['.o', 'o.']]] },
    { h: ['...........y.', '..p......y.yy', '.pp......yyyy', '.p......bbbyr', 'pp.....bbbbyy', 'p....bbbbssss', 'pp.bbbbssvvvv', '.pbbbssvvyyyy', '..ss..vvyggww', '......vygwwww', '.....vvygwwww', '.....vygkkwww', '.....vygkpwww', '.....vygwwwww', '.....vvyrwwwo', '..ww.vvyggwww', '.wwpvvvvyyggg', '..pvvvvvvvyyy', '...pdsbbbbbbb', '....ddvvynnnn', '...dddvvynnnn', '...d.dvvynnny', '..dd.dvvynnyy', '..d..dvvynnyo', '.....ddvynnyy', '..d..ddvvyyyy', '.....sbbbbbbb', '....sbbssssss', '....yy..yy...'], add: [[12, 9, ['o', 'o', 'o', 'o', 'o', 'o']], [13, 12, ['.o', 'o.']], [20, 3, ['.yyyy..', 'yyooyy.', 'yo..oyy', '.....oy', '.....yy', '....yy.', '....y..', '....b..', '....b..', '....b..', '....b..', '....b..', '....b..', '....b..', '....b..', '....b..', '....b..', '....b..', '....b..', '....b..', '....b..', '....s..']]] },
  ] },
  // unité d'argent : Pécule, un hamster qui thésaurise
  pecule: { pal: { b: '#dc9850', c: '#fbe8c6', d: '#9c5f2c', k: '#1a1420', p: '#f49aa8', y: '#ffd23f', o: '#c9801c', w: '#fff6c9', g: '#4f9a4a', r: '#e0442e' }, forms: [ // tout petit, même couronné
    { h: ['dd...', 'dpbbb', '.bbbb', '.bkbb', 'ppkcc', 'ccccp', '.byyy', '.bywy', '.byyy', '.dbbb', '..d..'], add: [] },
    { h: ['..gggg', '.ggggg', 'ddrrrr', 'dpbbbb', '.bbkbb', '.ppkcc', '.ccccp', '.rrrrr', 'bbyyyy', 'bbywwy', '.byyyy', '.dbbbb', '..dd..'], add: [[10, 6, ['.d.', 'dyd', 'dcd', 'dcd', '.d.']]] },
    { h: ['...y..y', '...yyyy', '...yyyr', '..doooo', '.dpdbbb', '..dbbbb', '..bkbbb', '.ppkbcc', '.ccccpp', '.rrryyy', '.rrbyww', '.rrbywy', 'yrdbbbb', 'yyoyyoy', 'yoyyoyy'], add: [] },
  ] },
  // unité d'argent : Coffrin, un coffre vivant
  coffrin: { pal: { b: '#8a4f2c', l: '#b5713e', d: '#4f2b1a', y: '#ffcf40', o: '#b8741a', k: '#160c1e', w: '#fff6dc', r: '#e8547a', e: '#c79bff', v: '#6b3fae' }, forms: [
    { h: ['..ddddd', '.dlllll', 'dlbbbyy', 'dyyyyyy', 'kwkwkwk', 'kkeekkk', 'kwkwkrr', 'dyyyyrr', 'dbbbbbr', 'dbbbbbb', '.dd....'], add: [] },
    { h: ['...dddddd', '..dllllll', '.dlbbbbbb', '.dbbbbbyy', '.dyyyyyoo', '.kwkwkwkw', '.kkkeekkk', '.kkkeekkk', 'd.kkkkkrr', 'dbkwkwkrr', '.dyyyyyrr', '.dbybbbbr', '.dbybbbbb', '.dyyyyyyy', '..dd..dd.'], add: [] },
    { h: ['......y....y', '......yy..yy', '......yyyyyr', '....vvoooooo', '...vlllllvvv', '..vlvvvvvvvv', '..vvvvvvvvyy', '..yyyyyyyyoo', '..kwkwkwkwkw', '..kkkeeekkkk', 'y.kkkkeekkkk', 'yykwyywkyrrk', '.ykyyyyyyrrr', '..yyyoyyyrrr', '..vyvvvvvvrr', '..vyvvvvvvvv', '..vyvvvvyyyy', '..yyyyyyyooy', '.yyyo..dd...', 'yoyyyy.dd...'], add: [] },
  ] },
  // mythique : Célestine, dont l'auréole vole d'allié en allié
  celestine: { pal: { w: '#ffffff', c: '#dcd3fb', v: '#a493e4', y: '#ffd84a', o: '#ffab2e', h: '#ff9fbd', j: '#d96f95', s: '#ffe1cc', k: '#2a1836', b: '#fff7ea', t: '#7fe0e8' }, forms: [
    { h: ['.....yyyy', '....y....', '.....yyyy', '.........', '.....hhhh', '....hhhhh', '....hhsss', 'w...hskss', 'wc..hsssk', 'wwc.jbbbb', '.wwcbbbyy', '..wc.bbbb', '....bbbbb', '....ccccc', '.....ss..'], add: [] },
    { h: ['......yyyyy', '.....yo....', '......yyyyy', '...........', '......hhhhh', '.....hhhhhh', 'w....hhssss', 'ww...hskkss', 'wwc..hsktss', 'wwwc.hhsssj', '.wwwcjbbbbb', '.wcwwbbbyyy', '..wcwsbbbyt', '...wc.bbbyy', '.....bbbbbb', '.....bbbbbb', '....cbbbbbb', '....ccccccc', '......ss...'], add: [] },
    { h: ['....y...y...yy', '.....y..oyyyyy', '...y...yo.....', '....y...oyyyyy', '..............', 'w.......hhhhhh', 'ww.....hhhyyyy', 'wwc....hhhhhhy', 'wwwc...hhsssss', 'cwwwc..hskksss', '.wwwwc.hsktsss', 'w.cwwwchhssssj', 'wwwcwwwjbbbbbb', '.cwwwwcbbbyyyy', '..cwwwsbbbbyto', '.wwwcwssbbbyyy', '..ccwc.jbbbbbb', '...cc.bbbbbbbb', '......bbbbbbbb', '.....cbbbbybbb', '.....cbbbyyybb', '....vccccccccc', '.....v.vv.vv.v'], add: [] },
  ] },
  // World Unit : Hivernelle, la petite reine des glaces
  hivernelle: { pal: { y: '#ffd76a', c: '#e6f7ff', i: '#7cc7ee', b: '#3c74b8', d: '#1f4a86', s: '#dfeaf8', k: '#0c1c36', p: '#c4b5fd', w: '#ffffff', r: '#f49ac0' }, forms: [
    { h: ['..wwwww', '.wwwwww', '.wwssss', '.wwskss', '.wwrsss', '.wwwbbb', '..wbbib', '..sbbbi', '..bbbbb', '.cwcwcw'], add: [[13, 0, ['.i.', 'ici', '.i.', '.d.', '.d.', '.d.', '.d.', '.d.', '.d.', '.d.']]] },
    { h: ['.....c..c', '....iciic', '....wwwww', '..wwwwwww', '.wwwwwwww', '.wwwwssss', '.wwwsssss', '.wwskksss', '.wwskpsss', '.wwwrsssk', '..wwwssss', '.cwbbbbbb', 'cicbbbibb', '.isdbbbib', '..s.bbbbi', '...bbbibb', '..bbbbbbb', '..dbbibbb', '.cwwcwwcw'], add: [[17, 0, ['...c...', '..cwc..', 'c.cwc.c', 'iccwcci', '.icwci.', 'ciipiic', '.icpci.', '..iii..', '...y...', '..ddd..', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '..ddd..']]] },
    { h: ['...c....c', '...cc..cc', '...ic.cic', '....iciic', '....wwwww', '...wwwwww', '..wwwwsss', '..wwsssss', '..wwskkss', '..wwskpss', '..wwrsssk', '..wwwssss', '..wwwwcss', '.cwwccbbc', '.ciwibbbi', '..wsibbbb', '..s.dbbib', '..s..bbbb', '.....ibbb', '....dbbbi', '....bbibb', '....bbbbb', '...dbbbib', '...bibbbb', '...bbbbbb', '..dbbbibb', '..bbibbbb', '.cbbbbbib', 'cwccwccwc'], add: [[17, 2, ['...c...', '..cic..', 'i.cwc.i', 'cicwcic', 'i.cwc.i', '..cic..', '...y...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...', '...d...']], [-5, 20, ['....c....', '....ci...', '.c..ci...', '.ci.cii..', '.cii.cii.', 'ccii.ciic', '.ciiiciii', 'ciiidciid', 'iiidiiidi']], [13, 22, ['.....c...', '..c..ci..', '..ci.cii.', '.cii.ciic', '.ciiiciii', 'ciidciidi', 'iiiidiiid']]] },
  ] },
  nox: { pal: { k: '#15102a', d: '#2b1f52', y: '#fcd34d', o: '#f59e0b', w: '#fffbeb', v: '#7c3aed', p: '#c4b5fd', r: '#fb7185' }, forms: [
    { h: ['....yyyy', '...yokkk', '..yokkkk', '..ykwkkk', '..yokkkk', '...yokkk', '....yyyy', '...ddvdd', '..dddvdd', '..d.dddy', '....dddd', '....dpdd', '.....ddd', '......d.'], add: [] },
    { h: ['.....y...y', '...y.yyyyy', '....yyoooo', '..yyokkkkk', '...yokkkkk', '..yokwwkkk', 'yyyokwkkkk', '..yokkkkkk', '...yokkkkk', '..yyyokkkk', '....yyyyyy', '..vdddvddd', '.vddddvddy', '.dd.dddvdd', '.d..dpdddd', '....dddddp', '....dddpdd', '.....ddddd', '......d.d.'], add: [] },
    { h: ['.......y.....', '...y...y....y', '....y..yy..yy', '.....yyyyyyyy', '....yyooooooo', '.y.yyookkkkkk', '..yyokkkkkkkk', '...yokkkkkkkk', '..yyokwwwkkkk', 'yyyyokwrkkkkk', '..yyokkkkkkkk', '...yokkkkkkkk', '.y.yyokkkkkkk', 'v...yyooookkk', 'vv..y.yyyyyyy', 'vvdddddvddddd', '.vdddpdvvdddy', '..dd.dddvddyw', '..d..dpdddddy', '.y...ddddpddd', '.....pdddddpd', '......ddpdddd', '.......dddddd', '........d..d.'], add: [] },
  ] },
};

const E = (pal, h, add) => ({ pal, forms: [{ h, add: add || [] }] });
export const ENEMY_ART = {
  galet: E({ g: '#9aa3b5', d: '#667086', m: '#6fae4e', k: '#0b1020', r: '#fb7185' }, ['..mmmm', '.mmggg', '.ggggg', 'ggkggg', 'gggggg', 'ddgggk', '.ddddd', '.kk...']),
  lievre: E({ w: '#c9a57c', d: '#9a7650', e: '#e8b7a0', t: '#f7efe2', h: '#5b3f28', k: '#0b1020', p: '#d98a8a' }, ['.'], [[0, 0, ['......hh.hh..', '......wewew..', '......wewew..', '.......wwwww.', '..www..wwkww.', '.wwwwwwwwwwwp', 'twwwwwwwwwtt.', 'ttwwwwwwwtt..', '.dwwwd.wtt...', '..dddd.dd.dd.']]]),
  cabri: E({ w: '#e9e2d4', d: '#a99a82', h: '#6b4a2f', k: '#0b1020', r: '#ef4444' }, ['.'], [[0, 0, ['.........hh..', '........h.hh.', '........wwww.', 'd......wwwkww', '.wwwwwwwwwwww', 'wwwwwwwwww.d.', 'wwwwwwwwww...', 'dwwwwwwwd....', '.d.d..d.d....', '.k.k..k.k....']]]),
  golem: E({ g: '#8b8fa3', d: '#5b5f75', l: '#b9bdd0', y: '#fb923c', k: '#0b1020', m: '#4f8a45' }, ['...mmlll', '...ggggg', '...gyygg', '...ggggg', 'llggdddd', 'lggggggg', 'gg.ggygg', 'gg.gyyyg', 'gg.ggygg', 'dd.ddddd', 'dd.gg.g.', '...ddd..']),
  chauve: E({ v: '#6d5a9c', d: '#43366b', k: '#0b1020', r: '#fda4af', w: '#fff' }, ['v......v', 'vv...vvv', 'vvvvvvvv', 'dvvvvrkv', '.dvvvvvv', '.d.dvvwk', '....dddv', '......d.']),
  chaman: E({ c: '#3f7f77', d: '#2a5650', w: '#efe6cf', k: '#0b1020', y: '#a7f3d0', b: '#6b4a2f' }, ['w......', '.w.cccc', '..ccccc', '..cwwww', '..cwkww', '..cwwww', '...cwkw', '..ccccc', '.cccycc', '.w.cccc', '...cccc', '..ddddd'], [[12, 0, ['yyy', 'yyy', '.b.', '.b.', '.b.', '.b.', '.b.', '.b.', '.b.', '.b.', '.b.']]]),
  roc: E({ g: '#7d8296', d: '#4c5066', l: '#b4b9cc', o: '#fb923c', y: '#fde68a', k: '#0b1020', m: '#4f8a45', n: '#2f6b35' }, ['......mmmmmm', '....mmnmmmll', '....lggggggg', '....goyogggg', '....googgggg', '.ll.gggggkkk', 'llllggggkoko', 'lgggddgggggg', 'gggggggglggg', 'ggggggggoogg', 'ggg.gggoyyog', 'ggg.gggoyyyo', 'gdg.ggggooog', 'ggg.dggggggg', 'lgg.ddgggggg', 'ddd..ggg.gg.', '.....ggg....', '....dddd....']),
  // le vieux pêcheur du ponton
  pecheur: E({ y: '#e0b23a', o: '#a87a1e', s: '#e8b48c', k: '#1a1420', w: '#eef2f8', g: '#c2cbdc', b: '#2f5f8f', d: '#1f4266', n: '#4a3222', r: '#c96a4a' }, ['...yyy', '..yyyy', 'oooooo', '..ssss', '..sksr', '..wwwr', '..wwww', '.bwwww', 'bbbwww', 'bbbbww', 's.bbbb', '..bbbb', '..dddd', '..dd..', '..nn..'], [[12, -5, ['.....n', '....n.', '...n..', '..n...', '.nn...', '.n....', 'nn....', 'n.....', 'n.....', 'n.....']]]),
  // le bouquetin du défi d'Azimut, encore sauvage : ni selle, ni cavalier
  monture: E({ w: '#fff1d6', d: '#d8b88a', h: '#8a5a34', n: '#5a3820', k: '#1a1420', g: '#b98a5a', r: '#e0442e' }, ['.'], [[0, 0, ['.........nhh..nhh.....', '........nh...nh.......', '........hh..hh........', '........hn..hn........', '.........hh..hh.......', '..........hhwhhw......', '..........wwwwwwww....', 'd........dwwwrkwwww...', 'ww......wwwwwwwwwwnn..', '.wwwwwwwwwwwwwwwwdnn..', '..wwwwwwwwwwwwwddd....', '.wwwwwwwwwwwwwwgg.....', '.wwwwwwwwwwwwwwg......', '.dwwwwwwwwwwwwd.......', '.ddwwwddddwwwwd.......', '.dww.dww..ww.dww......', '.dw...dw..dw..ww......', '.dw...dw..dw...w......', '.nn...nn..nn..nn......']]]),
  // le Maître de la Rotation : grand chapeau, cape de sable, une boule en métal dans chaque main
  rotation: E({ h: '#6b2f2a', d: '#4a1d20', y: '#ffd23f', c: '#c97a3c', e: '#9a5426', b: '#e9b872', k: '#1a1020', s: '#2f7f86', t: '#1d565e', m: '#c9d3ea', w: '#ffffff', g: '#7c88a6', n: '#3a2430' }, ['.......hhh', '......hhhh', '......hhhh', '......yyyy', '..hhhhhhhh', 'dhhhhhhhhh', '.ddddddddd', '.....kkkkk', '.....kyykk', '.....sssss', '....ssssss', '...bccstss', '..bccccccs', '.bcccecccc', '.bcceccccy', 'mmcceccyyy', 'wmgcecccyc', 'mmg.eccccc', '.gg.eccecc', '....eccecc', '...eeccecc', '...ecccecc', '...ee.eeee', '....nnn...'], []),
  // le Garde des Glaces : une armure vide, tenue debout par le gel, avec sa hallebarde et son grand bouclier
  garde: E({ w: '#ffffff', c: '#cfefff', i: '#7cc0ea', b: '#3a6fae', d: '#1b3a68', k: '#071022', y: '#8ff6ff', s: '#9fb0c8', n: '#4a5a78' }, ['......w.c', '......cwc', '.....wcic', '....cciii', '....ciiii', '....ikkkk', '....ikyyk', '....dkkkk', '..ww.diii', '.wcccwddd', 'wcccciibb', 'cciiidbbc', 'iiidd.bcw', '.di..bbbc', '.ci..dbbb', '.ci..ciic', '.cc..biib', '.wc..bbib', '.....bbdb', '.....bb.d', '.....dd..', '.....ic..', '....cci..', '...cccd..'], [[-6, 8, ['..www...', '.wcccci.', 'wcciiibd', 'wciwwibd', 'wciwwibd', 'wciwwibd', 'wciiiibd', 'wcciiibd', '.wcciid.', '.wccibd.', '..wcid..', '...id...']], [15, -4, ['...w....', '...wc...', '..wwci..', '...wc.ww', '.wwncccw', 'wcciniic', '.wwnccci', '...n.ii.', '...n....', '...n....', '...n....', '...n....', '...n....', '...n....', '..cnc...', '...n....', '...n....', '...n....', '...n....', '...n....', '...n....', '...n....', '...n....', '...n....', '...n....', '...n....']]]),
  hivernale: E({ c: '#e6f7ff', i: '#7cc7ee', b: '#2c5f9e', d: '#173a6b', s: '#d7e6f5', k: '#081326', p: '#c4b5fd', w: '#ffffff' }, ['..c......c..', '..cc...c.cc.', '...cc..cc.cc', '...cic.cicci', '....ciiciiii', '....wwwwwwww', '...wwwssssss', '...wwskksssw', '..www.sikkss', '..ww..ssssss', '..ww...sskkk', '.cww.bbbbbbb', 'cicbbbbibbib', 'ciibbdbbibib', '.is.dbbbbiic', '.ss.dbbbbbib', '....dbbbbbib', '...ddbibbbbb', '...dbbiibbbb', '..ddbbibbibb', '..dbbbbbiibb', '.cdbbbbbbibb', 'cccwwcwwwcww'], [[-3, 6, ['.i.', 'ici', '.i.', '.d.', '.d.', '.d.', '.d.', '.d.', '.d.', '.d.', '.d.', '.d.', '.d.', '.d.', '.d.']]]),
  astreval: E({ k: '#0d0a1f', d: '#241a47', y: '#fcd34d', o: '#f59e0b', w: '#fffbeb', v: '#6d28d9', r: '#fb7185', p: '#c4b5fd' }, ['y......y.....', '.y..y..yy...y', '..yy.yyyyyyyy', '...yyoooooooo', '.yyookkkkkkkk', '..yokkkkkkkkk', 'yyyokkkkkkkkk', '..yokrrrkkkkk', '..yokkrrrkkkk', 'yyyokkkkkkkkk', '..yokkkkwkwkw', '.yyookkkkwkwk', '...yyoooookkk', '..yy.yyyyyyyy', 'dd..vvddddddd', 'dddvvddyddddd', 'dddddddydddyd', '.dd.dddydddyy', 'pd..ddddddyyw', 'pp..dddddddyy', '....ddpdddddd', '...dddddddpdd', '...ddddpddddd', '....d.ddd.ddd', '......d...d..']),
};
export const GUIDE_ART = { pal: { n: '#b45309', h: '#5a3420', s: '#f6cfa8', k: '#14131c', r: '#ef4444', g: '#2f7a5f', y: '#f5c542', b: '#7c4a24', a: '#cbd5e1', w: '#fffbe0', p: '#3b4a72', f: '#f5c542' }, forms: [
  { h: ['...nnnn', '.nnnnnn', '...hsss', '...sksk', '...ssss', '..rrrrr', '..ggggg', '.sggygg', '..ggggg', '...pp..', '...kk..'], add: [[-1, 5, ['bb', 'bb', 'bb', 'bb']], [12, 5, ['.a', 'afa', 'afw', 'afa']]] },
  // la lanterne levée à hauteur des yeux : il la regarde
  { h: [''], add: [[0, 0, ['...nnnnnnn...', '.nnnnnnnnnnn.', '...hsssssh...', '...ssksksk...', '...sssssss..s', '..rrrrrrrrrgg', '..ggggggggg..', '.sggygggygg..', '..ggggggggg..', '...pp...pp...', '...kk...kk...']], [-1, 5, ['bb', 'bb', 'bb', 'bb']], [12, 0, ['.a', 'afa', 'afw', 'afa']]] },
] };
// flame : la couleur de sa flamme. up : 1 quand il lève la lanterne
const guides = new Map();
export function guideArt(flame = null, up = 0) { const k = `${flame}.${up}`; if (!guides.has(k)) guides.set(k, build(flame ? { forms: [{ ...GUIDE_ART.forms[up], pal: { ...GUIDE_ART.pal, f: flame, w: '#ffffff' } }] } : GUIDE_ART, flame ? 0 : up)); return guides.get(k); }

// assemble un dessin : miroir, ajouts, ombre du côté droit, contour
const cache = new Map();
export function build(art, form = 0, tint = null) {
  const f = art.forms[Math.min(form, art.forms.length - 1)]; const key = tint || 'base';
  let c = cache.get(f); if (!c) cache.set(f, (c = {})); if (c[key]) return c[key];
  const px = new Map(); const put = (x, y, ch) => { if (ch && ch !== '.') px.set(`${x},${y}`, ch); };
  const hw = Math.max(...f.h.map((r) => r.length));
  f.h.forEach((r, y) => { const row = r.padEnd(hw, '.'); [...row].forEach((ch, x) => { put(x, y, ch); if (x < hw - 1) put(2 * (hw - 1) - x, y, ch); }); });
  for (const [ax, ay, rows] of f.add) rows.forEach((r, y) => [...r].forEach((ch, x) => put(ax + x, ay + y, ch)));
  const pts = [...px].map(([k, ch]) => [...k.split(',').map(Number), ch]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const W = x1 - x0 + 3, H = y1 - y0 + 3; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = INK; for (const [x, y] of pts) { g.fillRect(x - x0, y - y0 + 1, 3, 1); g.fillRect(x - x0 + 1, y - y0, 1, 3); }
  const has = (x, y) => px.has(`${x},${y}`);
  for (const [x, y, ch] of pts) {
    g.fillStyle = (f.pal || art.pal)[ch] || '#f0f'; g.fillRect(x - x0 + 1, y - y0 + 1, 1, 1);
    if (!has(x + 1, y) || !has(x, y + 1)) { g.fillStyle = 'rgba(11,16,32,.26)'; g.fillRect(x - x0 + 1, y - y0 + 1, 1, 1); }
    else if (!has(x, y - 1)) { g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x - x0 + 1, y - y0 + 1, 1, 1); }
  }
  if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, W, H); }
  cv.ax = f.add.length && hw > 1 ? hw - 1 - x0 + 1.5 : W / 2; // axe du corps, pour que l'arme ne décale pas le personnage. Sans corps en miroir (Azimut, Narwenn), le milieu du dessin
  return (c[key] = cv);
}
