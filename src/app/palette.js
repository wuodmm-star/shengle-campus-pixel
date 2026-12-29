// Colours of the four seasons. Grass in summer is the grass colour of the original demo (#5a8a32).
export const SEASON = ['spring', 'summer', 'autumn', 'winter'];
const same = (a, b, c) => [[a, b, c], [a, b, c], [a, b, c], [a, b, c]];
export const GROUND = [ // per class: spring, summer, autumn, winter; each: main, dark, light
  [['#8a9a45', '#7d7440', '#a3b052'], ['#66893a', '#74713a', '#7fa045'], ['#b08d42', '#8f7434', '#c6a452'], ['#a08a5c', '#83704a', '#b59f70']], // 0 meadow
  [['#6f9e3a', '#5b8432', '#84b048'], ['#5a8a32', '#4a742a', '#6c9c3c'], ['#a3933f', '#84742f', '#bba64d'], ['#97875a', '#7b6d49', '#ab9a6b']], // 1 lawn
  same('#5b5d60', '#4d4f52', '#66686b'), same('#aaa69c', '#8d897f', '#bbb7ad'), same('#bfb7a6', '#a39a88', '#d2cab9'), same('#93564a', '#7a463c', '#a86a5c'),
  [['#2f4b4a', '#26403f', '#3b5a58'], ['#294644', '#213a39', '#355552'], ['#2a4550', '#213842', '#365562'], ['#b4d0de', '#9cbccd', '#cde1ea']], // 6 water
  same('#9a4c40', '#8d4338', '#a6574a'), same('#4b8548', '#42793f', '#559152'), same('#466d8e', '#3d6282', '#527a9c'), same('#467a5e', '#3c6e53', '#52876a'), same('#7f6549', '#6b533c', '#917556'),
  [['#6f573d', '#5a4531', '#8a6d50'], ['#55833a', '#3c6129', '#6f9c4a'], ['#a68642', '#80663a', '#c2a052'], ['#8a7250', '#6d593e', '#a08760']], // 12 farm
  same('#bfb092', '#a4957a', '#d1c3a6'),
  [['#77803f', '#66593a', '#8d9a4a'], ['#4f7334', '#5a4a33', '#64883f'], ['#96703a', '#6e5237', '#b98a3f'], ['#8b7450', '#6b5840', '#9f885f']], // 14 forest floor
  same('#547a6c', '#496d60', '#618879'), same('#c3b8a4', '#aea38f', '#d3c9b7'), same('#7d5f3f', '#5b4229', '#93714c'),
  [['#a59a5c', '#6a6844', '#c7b880'], ['#5d8240', '#40602f', '#7ba04e'], ['#b8923f', '#8a6c36', '#d6b35c'], ['#ab9565', '#83714c', '#c4af7c']], // 18 reed
  same('#908a7f', '#767065', '#aba598'), same('#bdb8ab', '#a39e92', '#cdc8bc'), same('#99948a', '#807b71', '#aeaa9f'), same('#7e838d', '#71767f', '#8b909a'), same('#999999', '#888888', '#aaaaaa'), // 22 soft blue-grey path (photo no. 2)
  same('#534e63', '#474256', '#5f5a70'), same('#823630', '#702d29', '#93443c'), // 24, 25 purple and dark red asphalt
  same('#b9b8b2', '#a7a6a1', '#c8c7c1'), same('#7c5a54', '#6b4a45', '#8c8783'), same('#8f7350', '#745b3e', '#6f7f42'), same('#a89184', '#997f73', '#b6a297'), same('#ab9084', '#a29a92', '#b57f6e'), // 29 beige-pink bricks, 30 salmon and grey slabs
  same('#9a9a9c', '#85868c', '#b0afae'), // 31 light grey bricks
  // 26, 27, 28 slabs in a grid, red and grey basket bricks, needles
];
export const LEAF = [ // per tree kind and season: light to dark
  [['#b8d068', '#97b855', '#769c40', '#557c31'], ['#7f9a50', '#5f7a3d', '#466032', '#324828'], ['#f3c945', '#e0a62d', '#be8023', '#8b5b1d'], ['#8d8072', '#776a5d', '#62564b', '#4e443b']], // poplar
  [['#c9da6e', '#a9c353', '#8aa843', '#68873b'], ['#9fc05a', '#7ea548', '#5f893a', '#456b2f'], ['#e7d05f', '#ccb046', '#a68b38', '#7d6b2f'], ['#b39a5f', '#97804f', '#7c6840', '#5f5034']], // willow
  [['#abce62', '#88b04a', '#679130', '#4a722f'], ['#76a045', '#578336', '#41692d', '#2e5026'], ['#e69136', '#cd6e2a', '#a75223', '#7b3b1d'], ['#7f7061', '#6a5c50', '#564a41', '#433a33']], // elm
  [['#659455', '#4a7a48', '#375f3c', '#274830'], ['#5f8f58', '#46764a', '#335c3c', '#24452f'], ['#5f8a52', '#467146', '#335839', '#24422c'], ['#587f56', '#416848', '#30523b', '#223d2d']], // pine
  [['#ffe6ee', '#fbc6d6', '#f0a2bd', '#d97ea1'], ['#86ae4c', '#648f3c', '#4a7331', '#345828'], ['#da6a3b', '#ba4c31', '#973929', '#6f2b23'], ['#8d7768', '#745f54', '#5e4c44', '#4a3b36']], // blossom
  [['#9fc458', '#7ea646', '#618a39', '#476d2c'], ['#76a446', '#588939', '#416e2d', '#2f5525'], ['#ca8c3d', '#aa6d31', '#865229', '#644020'], ['#9a8766', '#827154', '#6a5c47', '#524737']], // hedge
];
export const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// average colours for reflections and the small map
export const WALLC = [0x99493b, 0xb0665e, 0x8c9196, 0x5a6d7c, 0xdbd6c8, 0xccb894, 0x785349, 0x8f614d, 0x6b94ad, 0x8f473b, 0xb3b3af, 0x9e2b24];
export const ROOFC = [0x6b6e70, 0x4d5259, 0x4580b3, 0xbd5e3b, 0x874a3d, 0xdbddd6, 0x29426b, 0xc4bdae, 0x2b405c, 0x528045];
