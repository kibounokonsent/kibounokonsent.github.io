// ゲームの数値はすべてここ。数値はどれも試作用の仮置き
export const CFG = {
  room: { x0: -6.5, x1: 6.5, z0: -5, z1: 8, h: 3.4 },
  // 残り時間は、さばくと増え、客を怒らせて帰すと減る。0になったら終わり
  time: { start: 30, max: 45, add: 1.3, keep: .84, angry: 2 },
// 1回の営業。朝・昼・夕方・夜のあと、閉店前に超巨大客が来る。n＝人数、lv＝客のきつさ、rows＝列の数
  waves: [{ name: '朝', n: 12, lv: 1, rows: 2 }, { name: '昼', n: 18, lv: 3, rows: 3 }, { name: '夕方', n: 24, lv: 5, rows: 3 }, { name: '夜', n: 30, lv: 7, rows: 3 }],
  rest: 2.6, bonus: 8,                            // 波の前の静かな時間、波を越えると増える秒数
  slots: 5,                                       // 体に持てる改造の数。合体進化すると2つが1枠になる
  day: { lv: 4, n: .2, hp: .55, fast: .42, wait: .88 }, // 1日ごとに上がる、客のきつさ・人数・ボスの胃袋・時間の速さ、客が待つ長さ
  boss: { hp: 40, scale: 20, x: .3, z: 4.9, item: 2.1, time: 40, add: .85, sneeze: 9, warn: 3.2, pain: 4 },
  // 最後の相手。wing・body＝[基本, 進化の数の2乗ごと] の体力、every＝投げてくる間隔、fly＝届くまでの秒数、idle＝何もしないと語り出すまで
  final: { day: 3, size: 1.02, time: 45, add: [.76, .19], wing: [1.5, .42], body: [14, 4.4], every: 5.5, more: .16, fly: 3.4, back: 4, pain: 6, gust: 10, idle: 9 },
  special: { base: .06, more: .075, bonus: 2.5, critic: 6, hasty: 4.4 }, // 厄介な客の出やすさ、さばいた時の時間の倍率、短気な客が待つ秒数
  patience: { base: 13, down: .8, min: 5.5 },     // 客が待てる秒数。ラッシュが進むほど短い
  fly: { speed: 14, up: 4.4, g: 12, delay: .13 }, // さばいた客のぶっ飛び方
  big: { need: 3, size: 1.24, blast: 2.6 },       // 大食い：バーガー3個。飛ぶ時の熱風で周りの生の材料が焼ける
  // バーガーをさばくと油が、ポテトをさばくと火が大きく戻る。交互にさばくと息が続く
  refill: { burger: [.02, .17], fries: [.26, .02], critic: .5, less: .07 },
  sauce: 1.45,                                    // 激うまソースの熱風が届く距離（1段ごと）
  player: { walk: 3.6, run: 5.4, x: 4.4, z: [-1.9, -.28] },  // 歩ける範囲は厨房の中
  throw: { rate: 8, speed: 13, g: 9.8 },       // 連射数／秒、投げる速さ、重力
  aim: .13,                                       // 顔への吸い付き（ラジアン）
  fire: { len: 6.2, grow: 20, full: 1.7, back: 9, wait: .4 }, // 届く距離、伸びる速さ、息が続く秒数、回復の秒数
  oil: { len: 6.2, grow: 20, full: 1.7, back: 9, wait: .4 },
  cook: { patty: .12, potato: .12 },              // 火・油に当てている必要がある秒数
  lanes: [-2.6, -1.3, 0, 1.3, 2.6], rows: [1.22, 2.3, 3.4], shift: [0, .65, .3], // 客の並ぶ場所
  crowd: { speed: 4.6, max: 22 },
};
export const FOLK = ['c1', 'c2', 'c3', 'c4', 'c5'];
// 注文の順番は毎回同じ。運ではなく、やり方で記録が変わるようにするため
export const ORDERS = 'BBFBFBBFBBFFBBFBBFBF'.split('').map(c => c === 'B' ? 'burger' : 'fries');
