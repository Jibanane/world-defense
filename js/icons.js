// Icônes en pixel art. Les types ont chacun une petite tête, avec son caractère.
import { build } from './sprites.js';
import { CANDLES } from './data.js';
const F = (pal, rows) => ({ pal, forms: [{ h: ['.'], add: [[0, 0, rows]] }] }); // dessin complet
const M = (pal, h) => ({ pal, forms: [{ h, add: [] }] }); // moitié gauche, recopiée en miroir
const TWISTER = (pal) => F(pal, ['.aaaaaaaaaaa.', 'abbbbbbbbbbbc', '.ccccccccccc.', '..aaaaaaaa...', '..abbbbbbbc..', '...cccccccc..', '.....aaaaaa..', '....abbbbc...', '.....cccc....', '....aabc.....', '.....bbc.....', '......bc.....', '.....cc......']);
const FIST = (pal) => F(pal, ['...aa.aa.aa..', '..abbabbabba.', '..abbabbabbba', '.aabbabbabbbc', 'abbccbccbccbc', 'abbbbbbbbbbbc', 'abbaaaaabbbbc', '.cbbbbbbabbc.', '..cbbbbbcbbc.', '...cbbbbbbc..', '...rrrrrrrr..', '...rcrrrrcr..', '...rrrrrrrr..']);
// l'équipement : une forme par emplacement et par série, une couleur par rareté
const WEAR = {
  sentier: { tete: M, torse: M, bottes: F, art: { tete: ['...aaaa', '..abbbb', '.abbbbb', '.abbbbb', 'abbbbbb', 'ggggggg', 'accccgc', 'ackkkcc', 'ac...cc', '.c....c'], torse: ['.aaa...', 'aabbaa.', 'abbbbba', 'cbbbbbg', 'cbcbbbb', 'cc.cbbg', '...cbbb', '...gggg', '...cbbb', '..ccbbb', '..ccccc'], bottes: ['.aaa..aaa..', '.abb..abb..', '.abb..abb..', '.ggg..ggg..', '.abb..abb..', '.abbb.abbb.', '.abbbbabbbb', '.cbbbbcbbbb', '.cccccccccc'] } },
  berger: { tete: M, torse: M, bottes: F, art: { tete: ['....aaa', '...aabb', '...abbb', '...ccbb', '..ggggg', '.aabbbb', 'aabbabb', 'abbabbb', '.cccccc'], torse: ['.wwww..', 'wwwwww.', 'awwwwww', 'cbbawww', 'cbcbbaw', 'cb.cbbg', 'cc.cbbb', '...cbbg', '...gggg', '...cbbb', '..wwwww', '...w.w.'], bottes: ['.ww...ww...', '.wwg..wwg..', '.gww..gww..', '.ggg..ggg..', '.aab..aab..', '.abbb.abbb.', 'aabbbabbbba', 'abbbbbabbbb', '.cccc.cccc.'] } },
  orage: { tete: M, torse: M, bottes: F, art: { tete: ['g.....g', 'gg...aa', '.gg.abb', '.ggaabb', '..abbbg', '.abbbgg', 'abbbbbg', 'ggggggg', 'ackkkcg', 'ac..kcc', 'ac...cc', '.c....c'], torse: ['.gg....', 'gabb...', 'abbbaa.', 'abbbbba', 'cbbbbgg', 'cbcbggg', 'cc.cbgg', '...cbbg', '...gggg', '...cbbb', '..ccbcb', '..c..c.'], bottes: ['g..g.g..g..', 'gaag.gaag..', '.abb..abb..', '.ggg..ggg..', '.abg..abg..', '.agbb.agbb.', '.abgbbabgbb', '.cbbbbcbbbb', '.cccccccccc'] } },
  cristal: { tete: M, torse: M, bottes: F, art: { tete: ['......w', '.w...wa', '.a...ab', 'wab.aab', 'abb.abb', 'abbaabg', 'cbbbbgg', 'ggggggg', 'cbkkkbc', 'cb.kkcc', '.c...cc'], torse: ['.w.....', 'wa..aa.', 'abbabba', 'abbbwbb', 'cbbabwg', '.ccbagg', '...cbag', '...cbba', '...gggg', '...cbab', '..cbabb', '.cb.cb.', '.c...c.'], bottes: ['.w....w....', '.wa...wa...', '.abb..abb..', '.ggg..ggg..', '.abw..abw..', '.abbb.abbb.', '.awbbbawbbb', 'wcbbbbcbbbb', '.c.c.cc.c.c'] } },
  givre: { tete: M, torse: M, bottes: F, art: { tete: ['w.....w', 'wa..w.a', '.aaaaaa', '.abbbbb', 'aabbbbb', 'wwwwwww', 'gwcwggw', 'ackkkcc', 'ac...cc', 'w.....c'], torse: ['wwwww..', 'wwwwwww', 'aawwwww', 'cbbaawg', 'cbcbbbb', 'ww.cbbg', '...cbbb', '...gggg', '...cbbb', '..wwwww', '...w.w.'], bottes: ['wwww.wwww..', 'wwww.wwww..', '.abb..abb..', '.ggg..ggg..', '.abb..abb..', '.abbb.abbb.', '.abbbbabbbb', 'wcbbbwcbbbb', '.w.w.w.w.w.'] } },
};
const CLOTH = { sentier: { commun: ['#b7a58a', '#8d7a60', '#5f4f3d', '#c9b48e'], rare: ['#9fc4ea', '#5f8fc4', '#38598a', '#dfe8f5'], epique: ['#d9a0ee', '#a45cc8', '#6b3590', '#ffd84a'], legendaire: ['#ffe58a', '#f0b429', '#a86a16', '#ff5d6e'] }, berger: { commun: ['#e6cf94', '#c2a05e', '#86693a', '#8a5a34'], rare: ['#cfe29a', '#86a84a', '#4c6a2c', '#b5573a'], epique: ['#f2cda2', '#c8804e', '#7c4326', '#7fd06a'], legendaire: ['#fff0b0', '#e8b53c', '#93661c', '#4fbf6a'] },
  orage: { commun: ['#c3c8d6', '#858da6', '#4f566e', '#e6c65a'], rare: ['#a9c6f2', '#5b7fd0', '#31487f', '#ffe04a'], epique: ['#b9b0f5', '#6c5bd0', '#3b2f85', '#ffe04a'], legendaire: ['#fff3a0', '#f0b92a', '#8c5f12', '#7fe6ff'] },
  cristal: { commun: ['#d8cdf2', '#9d8bc8', '#5f5088', '#f2ecff'], rare: ['#d4b8ff', '#9a6ae0', '#5a3597', '#8ff0ff'], epique: ['#ffc4f2', '#d865c8', '#85307c', '#9af2ff'], legendaire: ['#f6ecff', '#c08cff', '#6c36c4', '#ffd84a'] },
  givre: { commun: ['#dbe7f2', '#a5b9cd', '#6d8299', '#c9d6e4'], rare: ['#bfe6ff', '#6fb8ea', '#33719f', '#ffffff'], epique: ['#c9c4ff', '#7f86ea', '#4447a3', '#8ff0ff'], legendaire: ['#d9fbff', '#4fd2f0', '#1b7fae', '#ffd84a'] } };
const WORN = Object.fromEntries(Object.entries(WEAR).flatMap(([s, W]) => Object.entries(W.art).flatMap(([slot, rows]) => Object.entries(CLOTH[s]).map(([rar, [a, b, c, g]]) => [`eq_${s}_${slot}_${rar}`, W[slot]({ a, b, c, g, k: '#0d1426', w: '#ffffff' }, rows)]))));
export const ICONS = {
  ...WORN,
  eq_couronne: M({ w: '#ffffff', c: '#bfeaff', i: '#6fbdf0', b: '#2f6fb5', y: '#ffd84a', r: '#ff5d8f' }, ['......w', '.w....c', '.c...wc', 'wc..wci', 'ic..cic', 'icw.cic', 'iccwcir', 'biiicrr', 'byyyyyr', 'bbyybyy', '.bbbbbb']),
  // types : la flamme qui rigole, le glaçon qui boude, la pousse qui dort, l'éclair en colère, le fantôme à un œil
  braise: M({ o: '#f2642a', y: '#ffb52e', w: '#fff2b0', k: '#3a0d0d', r: '#c23a1c' }, ['......y', '.o...yy', '.oo..yo', '.ooo.oo', 'rooo.oo', 'roooooo', 'rookooy', 'rookoyy', 'rooyyyy', '.roykkk', '.rooykw', '..rrooo']),
  givre: M({ w: '#f4fdff', c: '#8fdcff', b: '#3d8fd1', k: '#0c2b52' }, ['......w', '.....wc', '....wcc', '...wccc', '..wcccc', '.wkkccc', 'wccckcc', 'bcckkcc', '.bccccc', '..bcckk', '...bkcc', '....bcc', '.....bb']),
  sylve: M({ l: '#a5dd4c', g: '#58b04a', d: '#2c6e3c', k: '#12331f', p: '#f29bb4', b: '#8a5a34' }, ['.lll...', 'llgll.b', '.llggll', '...lllb', '..ggggb', '.ggllgg', 'ggggggg', 'gkgkggg', 'ggkgggg', 'gppgggk', 'dgggggg', '.dddggg', '...dddd']),
  foudre: F({ y: '#ffe04a', o: '#f0a020', w: '#fffbe0', k: '#3b2300' }, ['.....yyyyyy.', '....ywyyyy..', '...ywyyyy...', '..ykyyykyy..', '.yyykykyyy..', '.yyykykyyyyy', 'yyyyyyyyyyo.', 'ooookkkyyo..', '....yyyyo...', '...yyyo.....', '..yyyo......', '..yyo.......', '.yo.........']),
  ombre: M({ v: '#7d55c7', d: '#4b2f8a', w: '#ffffff', k: '#170b30', r: '#ff6b8b' }, ['...vvvv', '..vvvvv', '.vvvvvv', '.vvvvww', 'vvvvwww', 'vvvvwrr', 'vvvvwrk', 'vvvvvww', 'dvvvvvv', 'dvvvkkk', 'dvvvvkw', 'ddvvvvv', 'dd.dvvd', 'd...dd.']),
  // stats
  dmg: F({ a: '#dfe8f5', b: '#8fa3bf', g: '#e8a93a', r: '#a0402c' }, ['.........aaa', '........aaab', '.......aaab.', '......aaab..', '.....aaab...', '.g..aaab....', '.gg.aab.....', '..ggab......', '...gg.......', '..rggg......', '.rr..gg.....', 'rr..........']),
  spa: M({ g: '#e8a93a', w: '#fff6dc', k: '#2a1a10', r: '#e0442e' }, ['....ggg', '......g', '..ggggg', '.ggwwww', 'ggwwwwk', 'gwwwwwk', 'gwwwwwk', 'gwwwwwr', 'gwwwwww', 'ggwwwww', '.ggwwww', '..ggggg']),
  rng: M({ r: '#e0442e', w: '#fff6dc', k: '#2a1a10' }, ['......k', '...rrrk', '..rwwwk', '.rwwrrr', '.rwrwww', '.rwrwww', 'kkkrwwr', '.rwrwww', '.rwrwww', '.rwwrrr', '..rwwwk', '...rrrk', '......k']),
  // zones d'attaque : le héros est au centre, la zone touchée est allumée
  z_point: F({ g: '#5b5290', r: '#ff6b52', w: '#fff0c9' }, ['....ggg....', '..gg...gg..', '.g.......g.', '.g...rr..g.', 'g...rrrr..g', 'g.w.rrrr..g', 'g....rr...g', '.g.......g.', '.g.......g.', '..gg...gg..', '....ggg....']),
  z_big: F({ g: '#5b5290', r: '#ff6b52', w: '#fff0c9' }, ['....ggg....', '..gg...gg..', '.g..rrrr.g.', '.g.rrrrrrg.', 'g..rrrrrr.g', 'g.wrrrrrr.g', 'g..rrrrrr.g', '.g.rrrrrrg.', '.g..rrrr.g.', '..gg...gg..', '....ggg....']),
  z_line: F({ g: '#5b5290', r: '#ff6b52', w: '#fff0c9' }, ['....ggg....', '..gg...gg..', '.g.......g.', '.grrrrrrrrr', 'g.rrrrrrrrr', 'gwwrrrrrrrr', 'g.rrrrrrrrr', '.grrrrrrrrr', '.g.......g.', '..gg...gg..', '....ggg....']),
  z_cone: F({ g: '#5b5290', r: '#ff6b52', w: '#fff0c9' }, ['....ggg....', '..gg...rr..', '.g...rrrrr.', '.g..rrrrrr.', 'g..rrrrrrrr', 'g.wwrrrrrrr', 'g..rrrrrrrr', '.g..rrrrrr.', '.g...rrrrr.', '..gg...rr..', '....ggg....']),
  z_half: F({ g: '#5b5290', r: '#ff6b52', w: '#fff0c9' }, ['....grr....', '..gg.rrrr..', '.g...rrrrr.', '.g...rrrrr.', 'g....rrrrrr', 'g...wwrrrrr', 'g....rrrrrr', '.g...rrrrr.', '.g...rrrrr.', '..gg.rrrr..', '....grr....']),
  z_full: F({ r: '#ff6b52', w: '#fff0c9' }, ['....rrr....', '..rrrrrrr..', '.rrrrrrrrr.', '.rrrrrrrrr.', 'rrrrrwrrrrr', 'rrrrwwwrrrr', 'rrrrrwrrrrr', '.rrrrrrrrr.', '.rrrrrrrrr.', '..rrrrrrr..', '....rrr....']),
  z_ally: F({ g: '#5b5290', y: '#ffd84a', w: '#fff0c9', b: '#8fdcff' }, ['....yyy....', '..yy...yy..', '.y.......y.', '.y..b....y.', 'y...b.....y', 'y..bbb.w..y', 'y...b.www.y', '.y..b..w.y.', '.y.......y.', '..yy...yy..', '....yyy....']),
  z_farm: F({ y: '#ffcf40', o: '#c9801c', w: '#fff3b8' }, ['...........', '...yyyyy...', '..ywwwwyo..', '..yyyyyoo..', '...ooooo...', '.yyyyy.....', 'ywwwwyoyyyy', 'yyyyyooywwy', '.ooooo.yyyo', '...yyyyooo.', '...ooooo...']),
  // butin
  core: M({ w: '#ffffff', a: '#9be7ff', b: '#3f8fe0', y: '#ffd84a', k: '#1a2f6e' }, ['....yyy', '..yykkk', '.ykkbbb', '.ykbaaa', 'ykbaaww', 'ykbawww', 'ykbaaww', '.ykbaaa', '.ykkbbb', '..yykkk', '....yyy']),
  arme: F({ a: '#dfe8f5', b: '#8fa3bf', g: '#e8a93a', r: '#a0402c' }, ['..aaaaaa...', '.aab...aaa.', 'aab..r...aa', 'ab..rr....b', 'b..rr......', '..rr.......', '.rr........', 'rr.........', 'g..........']),
  armure: M({ a: '#5fae8a', b: '#33705c', y: '#ffd76a' }, ['.aa....', 'aaaa..a', 'aaaaaaa', 'a.aaaay', '..aaaay', '..aabby', '..aabby', '..abbby', '..abbbb', '..bb.bb']),
  relique: M({ y: '#ffcf40', o: '#b8741a', v: '#c79bff', w: '#ffffff' }, ['...yyyy', '..y....', '..y....', '...y...', '....yyy', '...yooo', '..yovvv', '..yovww', '..yovvv', '...yooo', '....yyy']),
  // artéfacts
  a_cristal: M({ w: '#ffffff', c: '#a8e6ff', b: '#4f9ede', d: '#255f9e' }, ['......w', '.....wc', '.....wc', '....wcc', '....wcb', '...wccb', '...wcbb', '..wccbb', '..wcbbd', '...cbbd', '...cbd.', '....bd.', '.....d.']),
  a_bouclier: M({ w: '#f2fbff', c: '#8fd4f5', b: '#3d86bd', d: '#17305c', y: '#ffffff' }, ['.wwwwww', 'wccccbw', 'wcbbbby', 'wcbbbyc', 'wcbbycc', 'wcbbbyc', 'wcbbbby', 'wcbbbby', '.wcbbby', '.wcbbby', '..wcbby', '...wcbb', '....wcb', '.....dd']),
  a_poisson: F({ a: '#7ff0ff', b: '#3d8fd1', w: '#f4fdff', k: '#0c2b52', d: '#255f9e' }, ['.....bbb......', '...bbaaabb..b.', '..baawaaaabbb.', '.baaaaaaaaabb.', 'bakaawaaaaab..', 'baaaaaaaaaabb.', '.bwwaaawaabbb.', '..bwwwwwbb..b.', '...ddbbdd.....', '.....dd.......']),
  a_boule: F({ a: '#dfe8f5', b: '#9aa9c4', d: '#5d6880', k: '#2b3247', w: '#ffffff' }, ['....bbbbb....', '..bbaaaaabb..', '.baawwaaakab.', '.bawwakkkaab.', 'baawakaaakabd', 'baaakaakaakbd', 'baaakakkaakbd', 'baaakaaaakabd', '.baaakkkkabd.', '.dbaaaaaabbd.', '..ddbbbbbdd..', '....ddddd....']),
  a_couronne: M({ w: '#ffffff', c: '#bfeaff', i: '#6fbdf0', b: '#2f6fb5', p: '#c4b5fd' }, ['w.....w', 'cw...wc', 'ic...cc', 'icw.wci', 'iccwcci', 'iiccciw', 'biiicpp', 'bbbbbbb', '.wccccc']),
  a_sceau: M({ r: '#ff5d8f', d: '#a02458', w: '#ffe3ec', y: '#ffd84a' }, ['....rrr', '..rrrrr', '.rrrddd', '.rrdddy', 'rrdddyy', 'rrddyyw', 'rrdyyww', 'rrddyyw', '.rrddyy', '.rrrddd', '..rrrrr', '.dd.rrr', '.d...dd']),
  defi: M({ r: '#e0442e', d: '#8c2119', w: '#fff6dc', y: '#ffcf40' }, ['yy.....', 'yrrrrrr', '.rrrrrr', '.rrwwrr', '.rrwwrr', '.rrrwwr', '.rrrrww', '.rrrrww', '.rrrwwr', '.rrwwrr', '.rrwwrr', '..rrrrr', '...drrr', '.....dd']),
  sceau: M({ r: '#e0442e', d: '#8c2119', w: '#ffd9c9' }, ['...rrrr', '.rrrrrr', '.rrdddd', 'rrdrrrw', 'rrdrwww', 'rrdrrrw', '.rrdddd', '.rrrrrr', '...rrrr', '..dd.dd', '..d..dd']),
  xp: M({ g: '#7ee06a', d: '#2f7a42' }, ['......g', '.....gg', '....ggg', '...gggg', '..ggggg', '.dddggg', '....ggg', '....ggg', '....ddd']),
  skull: M({ w: '#f3ecff', d: '#a59cc9', k: '#1a1430' }, ['..wwww', '.wwwww', 'wwwwww', 'wkkwww', 'wkkwww', 'wwwwwk', '.dwwww', '..wkwk', '..wkwk', '..dddd']),
  clock: M({ g: '#b9c6dc', w: '#fff6dc', k: '#2a1a10' }, ['...gggg', '..gwwww', '.gwwwwk', 'gwwwwwk', 'gwwwwwk', 'gwwwwwk', 'gwwwwww', '.gwwwww', '..gwwww', '...gggg']),
  crown: M({ y: '#ffcf40', o: '#c9801c', r: '#e0442e' }, ['y.....y', 'yy...yy', 'yyy.yyy', 'yyyyyyy', 'yyyryyr', 'ooooooo']),
  lantern: M({ k: '#7a5630', y: '#ffd76a', w: '#fffbe0', o: '#ff9d4a' }, ['....kk', '...k..', '..kkkk', '..kyyy', '..kyww', '..koww', '..kyww', '..kyyy', '..kkkk', '...kkk']),
  // traits Mythiques : chacun a son emblème
  // les traits. Un trait et sa version plus forte partagent le même dessin, dans une autre couleur : Vif et Tempête, Costaud et Titan
  t_vif: TWISTER({ a: '#f4f8ff', b: '#a9bcd6', c: '#66799a' }), t_tempete: TWISTER({ a: '#ffe6ff', b: '#e879f9', c: '#8f3bc0' }),
  t_costaud: FIST({ a: '#eef3fb', b: '#a9bcd6', c: '#5f7192', r: '#7e8fae' }), t_titan: FIST({ a: '#fff6c9', b: '#ffcf40', c: '#b3741a', r: '#e0442e' }),
  t_longuevue: F({ a: '#dfe8f5', b: '#b07a48', c: '#7a4e2c', g: '#ffd76a', w: '#8fdcff' }, ['.........gg..', '.......bbgwg.', '......bbbgwwg', '...ggbbbccgwg', '...agbbcc.gg.', '.ggaagcc.....', '.gaaccg......', 'gaacc........', 'gacc.........', '.gg..........']),
  t_econome: M({ s: '#7dd3fc', w: '#f0fbff', d: '#2f7fc0', b: '#9c6b3f', c: '#6d4627', y: '#ffd84a' }, ['......s', '.....sw', '....ssw', '...bbsd', '...yyyy', '..bbbbb', '.bbbbbb', 'bbbbbbb', 'bbbcyyy', 'bbbcccc', '.bbbbbb', '..ccccc']),
  t_chasseur: M({ r: '#ff5a4a', k: '#2a1030', w: '#f4ecdc', d: '#b8a98e', h: '#c9a25a' }, ['h......', 'hh....r', '.hh...r', '.hhwwww', '..wwwww', '..wwwww', '..wkkww', 'rrwkkww', '..wwwwk', '...wwww', '...dwdw', '......r', '......r']),
  t_assassin: F({ a: '#f4f8ff', b: '#94a9c8', g: '#e8a93a', r: '#c2304a', p: '#ff5d6e' }, ['..........aa', '.........aab', '........aab.', '.......aab..', '......aab...', '.g...aab....', '.gg.aab.....', '..ggab...p..', '...gg...pp..', '..rrgg..ppp.', '.rr..g..ppp.', 'rr.......p..']),
  t_aimant: M({ r: '#e0445a', d: '#9c2440', w: '#f4f8ff', y: '#7dd3fc' }, ['.y...y.', '.......', 'wwww...', 'wwww...', 'rrrd...', 'rrrd...', 'rrrd...', 'rrrrd..', 'rrrrrrd', '.rrrrrr', '..rrrrr', '...dddd']),
  t_fortune: M({ l: '#8fe06a', g: '#4bae4a', d: '#2b7238', y: '#ffd84a' }, ['..lll..', '.lllll.', '.llllgl', '..lllgg', 'll.lggg', 'llllggy', 'lllgggy', 'llggg.g', '.ggg.gg', '...gggd', '..ggggd', '..ggg.d', '......d']),
  t_elu: M({ y: '#ffd84a', o: '#d98e1c', p: '#ff5d8f', w: '#fff6c9', b: '#4aa8f0', g: '#62c46a' }, ['......y', '.y...yy', '.yy..yp', '.yyyyyw', '.oooooo', '...bbbb', '..bbggb', '..bgggb', '..bbggg', '...bbbg', '....bbb']),
  note: F({ v: '#ff9abf', w: '#ffe3ee' }, ['...vvvvvvv', '...vwwwwwv', '...v.....v', '...v.....v', '...v.....v', '.vvv...vvv', 'vwvv..vwvv', 'vvvv..vvvv', '.vv....vv.']),
  noteoff: F({ v: '#7c88a6', w: '#9aa6c4', r: '#ef4444' }, ['r..vvvvvvv', '.r.vwwwwwv', '..rv.....v', '...r.....v', '...vr....v', '.vvv.r.vvv', 'vwvv..rwvv', 'vvvv..vrvv', '.vv....vr.']),
  open: F({ g: '#c3cfe2', s: '#8fa3bf', h: '#b3afd0', y: '#8b87ab', d: '#5f5b80', k: '#1d1838' }, ['...ggggg...', '..gg...gs..', '..g.....s..', '..g........', '..g........', '.hhhhhhhhh.', 'hyyyyyyyyyd', 'hyyykkkyyyd', 'hyyykkkyyyd', 'hyyyykyyyyd', 'hyyyykyyyyd', '.ddddddddd.']),
  eye: M({ v: '#c79bff', w: '#ffffff', k: '#2a1450' }, ['...vvv', '.vvwww', 'vwwwvv', 'vwwvkk', 'vwwwvv', '.vvwww', '...vvv']),
  // monnaies
  gold: M({ y: '#ffcf40', o: '#c9801c', w: '#fff3b8', k: '#5a3000' }, ['...yyyy', '..ywwww', '.ywyyyy', 'ywyyyyy', 'yyykyyy', 'yyykyyy', 'yyyyyyy', 'oykyyyy', 'oyykkkk', '.oyyyyy', '..ooooo']),
  gems: M({ w: '#eafff8', a: '#58e0c0', b: '#219c92', k: '#0d4a4c' }, ['..wwwww', '.waaaww', 'waaaawa', 'aaaaaaa', 'bbbaaaa', '.bbbaaa', '..bbbaa', '...bbba', '....bbb', '.....bb', '......b']),
  dice: F({ w: '#fff6e6', p: '#e07ad0', q: '#a83f9c', k: '#3a1038' }, ['..wwwwwwwww.', '.wwkwwwwkwqq', 'ppppppppppqq', 'pkkpppkkppqq', 'pkkpppkkppqq', 'ppppppppppqk', 'pppkkpppppqq', 'pppkkpppppqq', 'ppppppppppqq', 'pkkpppkkppq.', 'pkkpppkkpp..', 'pppppppppp..']),
  crystal: M({ w: '#fff0ff', a: '#c79bff', b: '#8a4fe0', d: '#4a2391' }, ['.....w', '....wa', '...waa', '..waaa', '..wawa', '..waaa', '..aaaa', '..baaa', '..bbaa', '..dbba', '...dbb', '....db', '.....d']),
  cube: F({ w: '#fff6c9', y: '#ffcf40', o: '#d98e1c', q: '#9a5c14', k: '#3a1c06' }, ['.....ww.....', '...wwyyww...', '.wwyyyyyyww.', 'wyyyyyyyyyyw', 'oowyyyyyywqq', 'ooooyyyyqqqq', 'ooooooqqqqqq', 'ookkooqqkkqq', 'ookkooqqkkqq', '.oooooqqqqq.', '...oooqqq...', '.....oq.....']),
  heart: M({ r: '#ef4444', w: '#ffd3d3', d: '#a11f2e' }, ['.rrrr..', 'rwwrrr.', 'rwrrrrr', 'rrrrrrr', 'rrrrrrr', '.rrrrrr', '..rrrrr', '...drrr', '....drr', '.....dd']),
  shard: M({ w: '#e6fbff', a: '#4cc3ff', b: '#1c6fc4' }, ['....w', '...wa', '..waa', '.waaa', '.aaab', '..abb', '...bb', '....b']),
  // menus
  home: M({ r: '#c8442f', d: '#8c2a20', w: '#f3dcae', k: '#4a2a18', y: '#ffd76a' }, ['......r', '.....rr', '....rrd', '...rrdr', '..rrdrr', '.rrdrrr', 'rrdrrrr', '..wwwww', '..wyyww', '..wyywk', '..wwwwk', '..wwwwk']),
  story: M({ r: '#e0442e', d: '#9a2a22', w: '#f3dcae', k: '#1c0f0c', y: '#ffd76a' }, ['......y', '......r', '.....rr', '.....rw', '....rrw', '....rww', '...rrwk', '...rwkk', '..rrwkk', '..rwwkk', '.rrwkkk', '.ddddkk']),
  rush: F({ s: '#eef6ff', g: '#8794ae', d: '#56617c', r: '#e0442e', k: '#3a2a20' }, ['.......krr..', '.......krrr.', '......sk....', '.....sss....', '.....sssg...', '....sgssg...', '..s.gggdgg..', '.ssgggddggg.', '.sggggddgggd', 'ggggddgggddd', 'gggdddgggddd', 'ggdddggggddd']),
  team: M({ a: '#b9c6dc', b: '#6f7f9e', r: '#e0442e', k: '#141225', y: '#ffd76a' }, ['....rrr', '...rrrr', '....rrr', '..aaaay', '.aaaaay', '.aabbby', 'aabkkky', 'aabkkky', 'aabbbby', 'aab.bby', '.ab.bba', '..b.bab']),
  upgrade: F({ g: '#8fa3bf', d: '#4d5b78', w: '#dfe8f5', b: '#8a5a34', y: '#ffd76a' }, ['....y....y..', '.yy..y......', '..bb........', '..bbb....y..', '.wwwwwwwwww.', 'ggggggggggww', '.dgggggggg..', '....gggg....', '....dggg....', '...dgggggg..', '..dddddddddd']),
  summon: M({ v: '#8a4fd8', p: '#e07ad0', y: '#ffe07a', w: '#ffffff', d: '#4b2a86' }, ['...vvvv', '..vpppp', '.vpdddd', 'vpddddy', 'vpdddyy', 'vpdyyyw', 'vpddyyw', 'vpdddyy', 'vpddyyd', '.vpdddd', '..vpppp', '...vvvv']),
  bag: M({ b: '#a86a36', d: '#6d3f1f', y: '#ffd76a', w: '#e9c48c' }, ['....ddd', '....d..', '..bbbbb', '.bwwwww', '.bbbbbb', 'bbbbbbb', 'ddddddy', 'bbbbbyy', 'bbbbbby', 'bbwwwww', 'bbwbbbb', '.dddddd']),
  quests: F({ w: '#f8e8bf', d: '#cfa968', k: '#7a5630', g: '#4fa84a', b: '#8a5a2c' }, ['...bbbb...', '.bbbbbbbb.', '.bwwwwwwb.', '.bwgwkkwb.', '.bwwwwwwb.', '.bwgwkkwb.', '.bwwwwwwb.', '.bwdwkkwb.', '.bwwwwwwb.', '.bbbbbbbb.']),
  scroll: F({ w: '#f8e8bf', d: '#cfa968', k: '#7a5630', r: '#e0442e' }, ['.wwwwwwwwwd.', 'wwwwwwwwwwdd', 'ddwkkkkkwwd.', '..wwwwwwww..', '..wkkkkkww..', '..wwwwwwww..', '..wkkkwrrw..', '..wwwwwrrw..', '.wwwwwwwwwdd', 'wwwwwwwwwwd.', '.dddddddddd.']),
  bolt: F({ y: '#ffd84a', o: '#d98e1c' }, ['....yyyy', '...yyyy.', '..yyyy..', '.yyyyyy.', '...yyyo.', '...yyo..', '..yyo...', '..yo....', '.yo.....']),
  partage: F({ a: '#7dd3fc', w: '#dfe8f5' }, ['.....a.....', '....aaa....', '...aaaaa...', '.....a.....', 'www..a..www', 'w....a....w', 'w....a....w', 'w....a....w', 'w.........w', 'w.........w', 'w.........w', 'wwwwwwwwwww']),
  ajout: F({ a: '#7ee06a', w: '#dfe8f5' }, ['.wwwwwwwww.', 'w.........w', 'w....a....w', 'w....a....w', 'w....a....w', 'w.aaaaaaa.w', 'w....a....w', 'w....a....w', 'w....a....w', 'w.........w', '.wwwwwwwww.']),
  menu3: F({ w: '#dfe8f5' }, ['www', 'www', 'www', '...', 'www', 'www', 'www', '...', 'www', 'www', 'www']),
  full: F({ a: '#dfe8f5' }, ['aaaa...aaaa', 'aaaa...aaaa', 'aa.......aa', 'aa.......aa', '...........', '...........', '...........', 'aa.......aa', 'aa.......aa', 'aaaa...aaaa', 'aaaa...aaaa']),
  sound: F({ a: '#dfe8f5', y: '#ffd76a' }, ['....a...y..', '...aa.y..y.', 'aaaaa..y.y.', 'aaaaa..y.y.', 'aaaaa..y.y.', '...aa.y..y.', '....a...y..']),
  mute: F({ a: '#7c88a6', r: '#ef4444' }, ['....a......', '...aa.r..r.', 'aaaaa..rr..', 'aaaaa..rr..', 'aaaaa.r..r.', '...aa......', '....a......']),
  help: M({ y: '#ffd76a' }, ['..yyy', '.yyyy', '.yy..', '....y', '....y', '.....', '....y']),
  exit: F({ k: '#3a2018', d: '#8a5a2c', b: '#b98246', y: '#ffd76a', r: '#ff6b52', o: '#c23a2a' }, ['kkkkkk......', 'kddddk......', 'kdbbdk..r...', 'kdbbdk..rr..', 'kdbbdrrrrrr.', 'kdbydrrrrrro', 'kdbbdrrrrro.', 'kdbbdk..ro..', 'kdbbdk..o...', 'kddddk......', 'kkkkkk......']),
  cards: F({ k: '#1c0f2c', a: '#7a3fd0', b: '#c095ff', w: '#f8e8bf', y: '#ffcf40', d: '#cfa968' }, ['...aaaaaa...', '...abbbba...', 'wwwwwwbba...', 'wddddwbba...', 'wdyydwbba...', 'wyyyywbba...', 'wdyydwbba...', 'wddddwaaa...', 'wddddw......', 'wwwwww......']),
  lock: F({ g: '#e6edf8', s: '#a9b8d0', h: '#ffe58a', y: '#f0b429', d: '#a86a16', k: '#2a1a10' }, ['...ggggg...', '..gg...gs..', '..g.....s..', '..g.....s..', '.hhhhhhhhh.', 'hyyyyyyyyyd', 'hyyykkkyyyd', 'hyyykkkyyyd', 'hyyyykyyyyd', 'hyyyykyyyyd', '.ddddddddd.']),
  star: M({ y: '#ffd84a', o: '#d98e1c' }, ['.....y', '.....y', '....yy', 'yyyyyy', '.yyyyy', '..yyyy', '..yyyo', '.yyo..', '.o....']),
  hand: F({ w: '#ffffff', a: '#c9d3ea', r: '#e0442e' }, ['rr...www....', 'rrwwwwwwwww.', 'rrwwwwwwwwww', 'rrwwwww.....', 'rrwwwwww....', 'rraaaa......']),
  check: F({ g: '#7ee06a' }, ['........g', '.......gg', 'g.....gg.', 'gg...gg..', '.gg.gg...', '..ggg....', '...g.....']),
  tool: F({ a: '#b9c6dc', b: '#a86a36' }, ['.aaa.....', 'aaaaa....', 'aa.aab...', '....bbb..', '.....bbb.', '......bbb', '.......b.']),
};
const urls = {};
// les bougies magiques : la même bougie, la flamme de sa couleur
for (const [k, c] of Object.entries(CANDLES)) ICONS[`b_${k}`] = F({ f: c.color, W: '#ffffff', k: '#3a2a3a', w: '#f3ead2', e: '#cdbf9e', g: '#c9a25a', d: '#8a6a34' }, ['.....f.....', '....ff.....', '....fff....', '...ffWff...', '...fWWff...', '....fff....', '.....k.....', '...wwwww...', '...wwwee...', '...wwwee...', '...wwwee...', '...wwwee...', '.ggggggggg.', '..ddddddd..']);
export const icoUrl = (n) => (urls[n] ||= build(ICONS[n]).toDataURL());
export const ico = (n, k = 2, cls = '') => { const s = build(ICONS[n]); return `<img class="px ic ${cls}" alt="" src="${icoUrl(n)}" width="${s.width * k}" height="${s.height * k}">`; };
