export const topics = {
  "x-ray": {
    "title": "レントゲンで、なぜ骨は白く見える？",
    "label": "放射線・X線",
    "lines": [
      [
        "骨が白いのは、なぜ？",
        "手のレントゲン写真では、指の骨が白く見えます。白く光っているように見えるのは、なぜでしょう。"
      ],
      [
        "見えないX線が、手を通る",
        "エックス線は、目には見えません。図では、同じ数のエックス線を、色のついた点で表します。"
      ],
      [
        "骨を通るほうは、届く数が少ない",
        "骨があるところでは、エックス線がより多く吸収されます。だから、反対側に届く数が少なくなります。"
      ],
      [
        "検出器が、届いた量を記録",
        "手の向こうの検出器は、場所ごとに届いた量を記録します。それが画像のもとになります。"
      ],
      [
        "届いた量が少ない場所ほど、白い",
        "ふつうのレントゲン画像では、届いた量が少ない場所を明るく表示します。それで、骨が白く見えます。"
      ],
      [
        "骨の白さは、X線の通り方の違い",
        "骨が白く見えるのは、手を通りぬけたエックス線の量が、場所によって違うからです。"
      ]
    ],
    "sources": [
      [
        "FDA：X線画像の原理",
        "https://www.fda.gov/radiation-emitting-products/medical-x-ray-imaging/what-computed-tomography"
      ],
      [
        "IAEA：放射線の医療利用",
        "https://www.iaea.org/sites/default/files/radiation0204.pdf#page=38"
      ]
    ]
  },
  "gps-time": {
    "title": "宇宙の時計がずれると、なぜ地図がずれる？",
    "label": "相対性理論・GPS",
    "lines": [
      [
        "地図の青い点は、時計で決まる？",
        "スマホの地図に出る青い点。いまいる場所を知るために、空を回る衛星の時計が役立っています。"
      ],
      [
        "信号が届く時間で、距離がわかる",
        "衛星は、信号を出した時刻を知らせます。受信機は、届くまでの時間から、衛星までの距離を見積もります。"
      ],
      [
        "速く動く衛星の時計は、少し遅れる",
        "衛星は地球のまわりを速く動きます。速さの効果だけなら、時計は一日で約七マイクロ秒遅れます。"
      ],
      [
        "重力が弱い場所では、時計が少し進む",
        "衛星の高さでは地上より重力が弱くなります。その効果だけなら、一日で約四十五マイクロ秒進みます。"
      ],
      [
        "合わせると、1日で約38マイクロ秒進む",
        "二つの効果を合わせると、衛星の時計は一日で約三十八マイクロ秒進みます。百万分の一秒が、一マイクロ秒です。"
      ],
      [
        "時計を補正して、地図の位置を求める",
        "GPSは、このずれをあらかじめ補正します。いくつもの衛星の信号を使って、受信機がいまいる場所を求めます。"
      ]
    ],
    "sources": [
      [
        "NIST：GPSと相対性理論",
        "https://www.nist.gov/atomic-clocks/a-powerful-tool-for-science/putting-einstein-test"
      ],
      [
        "NASA：一般相対性理論100年",
        "https://pcos.gsfc.nasa.gov/docs/brochures/GR_Centennial_Brochure-Mar2016-final.pdf"
      ]
    ]
  },
  "sound-amplitude": {"title":"同じ「おはよう」なのに、小声はなぜ聞こえなくなる？","label":"音・振幅","lines":[["同じ「おはよう」、聞こえ方は？","同じおはようの録音を、音量だけ変えて比べてみよう。"],["音は、空気の振動として耳に届く","声を出すと空気が振動します。振動は空気を伝わり、耳に届きます。"],["波の間隔は同じ。高さだけが違う","同じ録音の音量を下げると、波の振幅が小さくなります。波が繰り返す間隔は変わりません。"],["小さな振動は聞き取りにくい","振幅が小さければ、鼓膜をゆらす力も小さくなります。耳に届いていても、音に気づきにくくなります。"],["まわりの音に埋もれることも","雑音が重なると、同じ小さな声を聞き分けにくくなります。声の波は、耳まで届いています。"],["録音の音量だけを変えたモデル","実際にささやくと、声の出し方が変わり、音の成分も変わります。この例は録音の音量だけを変えています。"]],"sources":[["NIDCD：耳が音をとらえる仕組み","https://www.nidcd.nih.gov/health/how-do-we-hear"],["OpenStax：音の強さと音量","https://openstax.org/books/physics/pages/14-2-sound-intensity-and-sound-level"]]}
};

const palette = { ink: "#392a26", cream: "#fff4df", clay: "#ae5842", teal: "#326863", gold: "#ffd16c", dark: "#302a3d" };
const label = (x, y, value, color = palette.ink, size = 26) =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="700" text-anchor="middle">${value}</text>`;

const hand = "M155 386 Q126 361 112 316 L93 249 Q87 226 104 223 Q120 218 132 241 L157 281 L146 153 Q144 128 162 124 Q181 119 186 143 L207 234 L208 98 Q210 73 228 73 Q248 73 251 98 L255 224 L272 117 Q276 92 294 94 Q316 97 311 123 L301 241 L321 173 Q328 153 344 159 Q359 164 355 186 L341 284 Q335 327 309 365 L303 414 H160Z";
const bones = '<path d="m163 283-40-42m76 40-26-131m60 117-4-171m34 177 26-153m-2 168 50-108m-119 122-17 92m54-91 17 91" fill="none" stroke="#fff4df" stroke-width="13" stroke-linecap="round"/><circle cx="234" cy="293" r="20" fill="#fff4df"/>';

function xray(scene, progress) {
  const { clay, dark, gold, teal, ink } = palette;
  if (scene === 0 || scene >= 4) {
    return `<rect x="90" y="58" width="540" height="362" rx="32" fill="${dark}"/>
      <g transform="translate(193 69) scale(.76)"><path d="${hand}" fill="#696478"/>${bones}</g>
      <circle cx="372" cy="${208 + progress * 75}" r="81" fill="none" stroke="${gold}" stroke-width="3" opacity=".85"/>
      ${label(360,465,scene === 0 ? "手のレントゲン写真" : "届いた量が少ない所を白く表示",ink,28)}`;
  }
  const tracks = [170, 210, 250, 290, 430, 470, 510, 550];
  const moving = tracks.map((x, index) => {
    const stopped = index === 1 || index === 2 || index === 3;
    const y = Math.min(365, 101 + progress * 271);
    return stopped && scene >= 2 && y > 224
      ? `<circle cx="${x}" cy="224" r="12" fill="${clay}" opacity=".75"/>`
      : `<circle cx="${x}" cy="${y}" r="10" fill="${gold}" stroke="#98652e" stroke-width="2"/>`;
  }).join("");
  return `
    ${label(360,58,"同じ数のX線",ink,30)}
    ${tracks.map(x=>`<path d="M${x} 99V369" stroke="#876f61" stroke-dasharray="5 10" opacity=".48"/>`).join("")}
    <rect x="124" y="188" width="472" height="78" rx="30" fill="#d99b85" opacity=".85"/>
    <path d="M157 219q-17-19 8-20l143 5q30-4 33 19-4 24-32 17l-143 3q-23 1-9-24Z" fill="#fff4df"/>
    ${moving}
    <rect x="130" y="370" width="464" height="32" rx="12" fill="${teal}"/>
    ${scene >= 2 ? [170,430,470,510,550].map(x => `<circle cx="${x}" cy="385" r="7" fill="${gold}" opacity="${.25+.75*progress}"/>`).join("") : ""}
    ${label(225,301,"骨がある所",ink,23)}${label(490,301,"骨がない所",ink,23)}
    ${label(360,449,"検出器",ink,26)}`;
}

const clock = (x, y, angle, fill) => `<circle cx="${x}" cy="${y}" r="44" fill="${fill}" stroke="#6e5650" stroke-width="4"/>
  <path d="M${x} ${y-29}V${y}h23" stroke="#514043" stroke-width="5" fill="none" stroke-linecap="round" transform="rotate(${angle} ${x} ${y})"/>`;

function gps(scene, progress) {
  const { teal, clay, dark, gold, ink } = palette;
  if (scene === 0 || scene === 5) {
    const dot = scene === 0 ? 345 + 24 * Math.sin(progress * 7) : 296 + 49 * progress;
    return `<rect x="185" y="27" width="350" height="440" rx="46" fill="${dark}"/>
    <rect x="207" y="61" width="306" height="359" rx="21" fill="#e9dfc4"/>
    <path d="M245 73l54 332m117-339-42 346m-157-249 290 47m-288 92 286-43" stroke="#fff8ec" stroke-width="20"/>
    <path d="M226 339l66-94 85 14 69-90" fill="none" stroke="${teal}" stroke-width="9" stroke-linecap="round" stroke-dasharray="8 10"/>
    <circle cx="${dot}" cy="256" r="${25+10*progress}" fill="#58a7c7" opacity=".38"/><circle cx="${dot}" cy="256" r="13" fill="#236888" stroke="#fff" stroke-width="5"/>
    ${label(360,493,scene === 0 ? "スマホの現在地" : "補正した時刻で現在地を求める",ink,28)}`;
  }
  const sx=415+100*progress, sy=125-38*Math.sin(progress*Math.PI);
  const angle = progress * (scene === 2 ? -35 : 53);
  return `<rect x="44" y="34" width="632" height="460" rx="38" fill="${dark}"/>
    <path d="M115 427a250 250 0 0 1 492 0Z" fill="#527e79"/>
    <path d="M154 376q80-29 106 21l78 29H119zM490 353q62 26 79 73h-61l-50-40z" fill="#91a77d"/>
    <path d="M387 148q88-91 174-37" fill="none" stroke="#f4e5cb" stroke-opacity=".45" stroke-dasharray="7 10" stroke-width="3"/>
    <g transform="translate(${sx} ${sy})"><rect x="-20" y="-15" width="40" height="30" rx="6" fill="${gold}"/><path d="M-22 0h-45m89 0h45" stroke="#f7e8d3" stroke-width="5"/><rect x="-70" y="-14" width="40" height="28" rx="3" fill="#7faec7"/><rect x="30" y="-14" width="40" height="28" rx="3" fill="#7faec7"/></g>
    <path d="M${sx} ${sy+18}L336 310" stroke="#e8ca88" stroke-width="3" stroke-dasharray="7 11"/>
    <circle cx="${sx+(336-sx)*progress}" cy="${sy+18+(292-sy)*progress}" r="8" fill="${gold}"/>
    ${clock(167,157,progress*26,"#fff6e1")}${clock(167,305,progress*26+angle,"#ffe5a7")}
    ${label(167,225,"地上の時計","#fff4df",22)}${label(167,371,"衛星の時計","#fff4df",22)}
    ${label(360,465,["","信号の移動時間 → 距離","速さの効果   約 −7 µs／日","重力の効果   約 ＋45 µs／日","合計   約 ＋38 µs／日"][scene],"#fff4df",27)}`;
}

function sound(scene, progress) {
  const { ink, teal, clay } = palette;
  const wave = (center, height, phase = 0) => Array.from({length: 101}, (_, i) => {
    const x = 170 + i * 3.8;
    const y = center + height * Math.sin(i * Math.PI * .08 - phase);
    return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const phase = progress * Math.PI * 2;
  const noise = scene === 4;
  const waveGuide = scene >= 3 ? '<path d="M170 358H550M170 391H550" stroke="#9a806b" stroke-dasharray="5 8"/>' : "";
  return `
    <circle cx="99" cy="125" r="46" fill="#ecbf9d"/>
    <path d="M57 123q-7-56 38-55 23-9 43 24-27-8-35-13-18 25-46 44Z" fill="#624239"/>
    <circle cx="115" cy="116" r="4" fill="#48322a"/><path d="M129 139h16" stroke="#773e3a" stroke-width="5" stroke-linecap="round"/>
    <path d="M610 148q-6-52 31-51 32 0 30 34-2 20-18 29-9 5-10 17-15 20-26 7" fill="#ecbf9d" stroke="#9f6b58" stroke-width="5" stroke-linecap="round"/>
    <path d="M627 146q-4-24 11-25 14-2 12 12l-13 10" fill="none" stroke="#9f6b58" stroke-width="5"/>
    ${[0,1,2].map(i=>`<circle cx="${166+((i*.28+progress)%1)*409}" cy="132" r="7" fill="${clay}" opacity=".75"/>`).join("")}
    ${label(101,214,"話す人",ink,24)}${label(360,168,"空気の振動",ink,26)}${label(643,214,"耳",ink,24)}
    <rect x="131" y="236" width="458" height="201" rx="18" fill="#fff6e4"/>
    <path d="M170 302H550M170 374H550" stroke="#ccb198" stroke-width="2"/>
    ${waveGuide}
    <path d="${wave(302,25,phase)}" fill="none" stroke="${teal}" stroke-width="5"/>
    ${noise ? `<path d="${wave(374,31,phase+2)}" fill="none" stroke="#a18a79" stroke-width="4"/>` : ""}
    <path d="${wave(374,9,phase)}" fill="none" stroke="${clay}" stroke-width="5"/>
    ${label(141,309,"大",teal,22)}${label(141,381,"小",clay,22)}
    ${label(360,478,noise ? "茶色の小声に雑音が重なる" : scene >= 3 ? "破線は聞き取りやすさの目安" : "同じ間隔・違う高さ",ink,27)}`;
}


export function illustration(topic, scene, progress) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 525" font-family="Meiryo, sans-serif" aria-hidden="true">
    <rect width="720" height="525" rx="32" fill="#f3e3c8"/>
    ${topic === "x-ray" ? xray(scene,progress) : topic === "gps-time" ? gps(scene,progress) : sound(scene,progress)}
  </svg>`;
}

export const sceneSeconds = 8.5;
