'use strict';
const questions = [
  {
    title: '缶詰と缶切り、どっちが先？',
    prompt: 'デュランドの食品保存法と、ワーナーの缶切りの特許を比べます。',
    options: ['缶詰', '缶切り'], correct: 0,
    timeline: '1810年：食品の密封保存法 → 1858年：ワーナーの缶切り',
    reason: '今回の特許資料には48年の差。ワーナーの道具は、先端で金属のふたに穴を開け、刃で縁を切る形でした。今の回転式とは違います。',
    sources: [['食品保存法の特許資料', 'https://wellcomecollection.org/works/rg6hs683'], ['缶切りの特許図', 'https://patents.google.com/patent/US19063A/en']]
  },
  {
    title: '蓄音機と電話、どっちが先？',
    prompt: 'エジソンの蓄音機と、ベルの電話に関する米国特許の発行年を比べます。',
    options: ['蓄音機', '電話'], correct: 1,
    timeline: '1876年：ベルの電話関連特許 → 1878年：エジソンの蓄音機特許',
    reason: 'ベルの特許は、声などの音に合わせて電気を変化させ、離れた場所へ伝える方法。エジソンの蓄音機は、音の振動を物理的な跡に残して再生する仕組み。声を「届ける」と「残す」では発想が違います。',
    sources: [['ベルの特許資料', 'https://patents.google.com/patent/US174465A/en'], ['エジソンの特許資料', 'https://patents.google.com/patent/US200521A/en']]
  },
  {
    title: '電子レンジと気泡緩衝材、どっちが先？',
    prompt: 'マイクロ波での調理法と、いわゆる「プチプチ」にあたる緩衝材の製法。米国特許の出願年を比べます。',
    options: ['電子レンジの調理法', '気泡緩衝材の製法'], correct: 0,
    timeline: '1945年：マイクロ波調理法を出願 → 1959年：気泡緩衝材の製法を出願',
    reason: 'スペンサーの出願はマイクロ波を食べ物に当てて加熱する方法。シャヴァンヌの出願は薄い素材を重ね、空気を閉じ込める緩衝材の製法。どちらも身近ですが、資料を比べると14年差です。',
    sources: [['調理法の特許資料', 'https://patents.google.com/patent/US2495429A/en'], ['緩衝材の特許資料', 'https://patents.google.com/patent/US3142599A/en']]
  }
];

const el = id => document.getElementById(id);
let index = 0, score = 0, answered = false;

function play() {
  index = 0;
  score = 0;
  el('cover').hidden = true;
  el('result').hidden = true;
  el('game').hidden = false;
  renderQuestion();
}

function renderQuestion() {
  const q = questions[index];
  answered = false;
  el('counter').textContent = `問題 ${index + 1} / ${questions.length}`;
  el('progress').value = index + 1;
  el('question').textContent = q.title;
  el('prompt').textContent = q.prompt;
  el('feedback').hidden = true;
  el('next').hidden = true;
  el('choices').replaceChildren(...q.options.map((option, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option';
    const key = document.createElement('span');
    key.className = 'key';
    key.setAttribute('aria-hidden', 'true');
    key.textContent = ['A', 'B'][i];
    button.append(key, document.createTextNode(option));
    button.addEventListener('click', () => answer(i));
    return button;
  }));
  el('question').focus();
}

function answer(i) {
  if (answered) return;
  answered = true;
  const q = questions[index];
  const right = i === q.correct;
  if (right) score++;
  [...el('choices').children].forEach((button, place) => {
    button.disabled = true;
    if (place === q.correct) button.classList.add('correct');
    else if (place === i) button.classList.add('wrong');
  });
  el('verdict').textContent = `${right ? '正解' : '惜しい！正解'}：${q.options[q.correct]}`;
  el('timeline').textContent = q.timeline;
  el('reason').textContent = q.reason;
  el('sources').replaceChildren(...q.sources.map(([label, href]) => {
    const a = document.createElement('a');
    a.textContent = label;
    a.href = href;
    return a;
  }));
  el('feedback').hidden = false;
  el('next').textContent = index === questions.length - 1 ? '結果を見る' : '次の問題';
  el('next').hidden = false;
  el('verdict').focus();
}

function advance() {
  if (!answered) return;
  if (index + 1 < questions.length) {
    index++;
    renderQuestion();
    return;
  }
  el('game').hidden = true;
  el('score').textContent = score;
  el('recap').textContent = score === questions.length
    ? '全問正解！「発明の先輩」たちの順番、全部見抜きました。'
    : '一番意外だった組み合わせを、今度は友だちに出題してみよう。';
  el('share-status').textContent = '';
  el('fallback').hidden = true;
  el('result').hidden = false;
  el('result-title').focus();
}

async function share() {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  const data = { title: document.title, text: `発明の順番クイズ、私は${score} / ${questions.length}問正解。あなたは何問わかる？`, url: url.href };
  if (navigator.share) {
    try {
      await navigator.share(data);
      return;
    } catch (err) {
      if (err.name === 'AbortError') return;
    }
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(`${data.text}\n${data.url}`);
      el('share-status').textContent = '出題メッセージとリンクをコピーしました。';
      return;
    } catch {}
  }
  el('share-status').textContent = '下のリンクをコピーして共有できます。';
  el('fallback').hidden = false;
  el('share-url').value = data.url;
  el('share-url').focus();
  el('share-url').select();
}

el('start').addEventListener('click', play);
el('next').addEventListener('click', advance);
el('restart').addEventListener('click', play);
el('share').addEventListener('click', share);
