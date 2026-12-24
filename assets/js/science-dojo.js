(function () {
  "use strict";
  const courses = globalThis.SCIENCE_DOJO;
  const $ = id => document.getElementById(id);
  const KEY = "nazejinrui-science-dojo-v1";
  const letters = ["A", "B", "C", "D"];
  const data = Object.fromEntries(courses.map(c => [c.id,c]));
  const nodes = ["catalog","settings","exercise","results"];
  let course = null, run = null, storageOK = true, memory = {};
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) memory = parsed;
      }
    } catch (_) { storageOK = false; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(memory)); storageOK = true; }
    catch (_) { storageOK = false; }
  }
  function status(where) {
    $(where).textContent = storageOK ? "このブラウザに練習の進み具合を保存" : "ブラウザに保存できません。このページを閉じると記録が消えることがあります。";
  }
  function validRun(c,r) {
    if (!r || !Array.isArray(r.items) || !r.items.length || r.items.length > c.questions.length || !Number.isInteger(r.at) || r.at < 0 || r.at >= r.items.length) return false;
    const ids = new Set();
    for (const x of r.items) {
      if (!x || !c.questions.some(q=>q.id===x.id) || ids.has(x.id) || !Array.isArray(x.order) || x.order.length!==4 ||
          [...x.order].sort().join(",")!=="0,1,2,3" || !(x.answer===null || (Number.isInteger(x.answer)&&x.answer>=0&&x.answer<4))) return false;
      ids.add(x.id);
    }
    return r.items.slice(0,r.at).every(x=>x.answer!==null) && r.items.slice(r.at+1).every(x=>x.answer===null) && (!r.complete || r.items.every(x=>x.answer!==null));
  }
  function rec(c) {
    if (!memory[c.id] || typeof memory[c.id] !== "object" || Array.isArray(memory[c.id])) memory[c.id] = {};
    const r = memory[c.id];
    if (!validRun(c,r.run)) r.run = null;
    if (!validRun(c,r.last) || !r.last.complete) r.last = null;
    r.missed = Array.isArray(r.missed) ? [...new Set(r.missed)].filter(id=>c.questions.some(q=>q.id===id)) : [];
    return r;
  }
  const el = (tag,text,cls) => { const n=document.createElement(tag); if(text!==undefined)n.textContent=text; if(cls)n.className=cls; return n; };
  function show(view,focus) {
    for (const id of nodes) $(id).hidden = id !== view;
    if (focus) $(focus).focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function shuffle(array) {
    const result=[...array];
    for (let i=result.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1)); [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  function renderCatalog(focus=true) {
    course=null; run=null; $("course-list").replaceChildren();
    for (const c of courses) {
      const card=el("article",undefined,"course-card");
      const top=el("div",undefined,"course-top");
      const icon=el("span",c.icon,"course-icon"); icon.setAttribute("aria-hidden","true");
      const body=el("div"); body.append(el("h3",c.name),el("p",c.level,"course-level")); top.append(icon,body);
      card.append(top,el("p",c.outcome,"course-outcome"),el("p",c.questions.length+"問 · 独自練習問題","course-info"));
      const state=rec(c);
      if (state.run&&!state.run.complete) {
        card.append(el("p","続きあり · "+(state.run.items.filter(x=>x.answer!==null).length)+"/"+state.run.items.length+"問回答","card-resume"));
        const resume=el("button","続きから再開"); resume.type="button"; resume.addEventListener("click",()=>{course=c; run=rec(c).run; renderQuestion();}); card.append(resume);
      }
      const button=el("button","出題設定へ"+(state.run&&!state.run.complete?"":" →"),state.run&&!state.run.complete?"secondary":null);
      button.type="button"; button.setAttribute("aria-label",c.name+"の出題設定へ"); button.dataset.course=c.id;
      button.addEventListener("click",()=>openSettings(c)); card.append(button); $("course-list").append(card);
    }
    $("total").textContent=courses.reduce((n,c)=>n+c.questions.length,0);
    show("catalog",focus?"catalog-title":null);
  }
  function openSettings(c) {
    course=c; run=null;
    $("settings-title").textContent=c.name; $("settings-level").textContent=c.level; $("settings-outcome").textContent=c.outcome;
    $("overview-title").textContent=c.name+"の概要"; $("overview-outcome").textContent=c.outcome; $("overview-level").textContent="学習範囲の目安："+c.level;
    $("scope-link").href=c.scope; $("official-link").href=c.official;
    const state=rec(c); const unfinished=state.run && !state.run.complete;
    $("resume-box").hidden=!unfinished; $("overwrite").hidden=!unfinished;
    if(unfinished)$("resume-status").textContent=state.run.items.filter(x=>x.answer!==null).length+" / "+state.run.items.length+"問回答済み";
    $("review-box").hidden=state.missed.length===0;
    $("review-status").textContent="復習待ち "+state.missed.length+"問";
    $("topic").replaceChildren(new Option("すべての分野","all"));
    for (const topic of [...new Set(c.questions.map(q=>q.topic))]) $("topic").append(new Option(topic,topic));
    const pref=state.pref||{};
    $("topic").value=[...$("topic").options].some(x=>x.value===pref.topic)?pref.topic:"all";
    $("shuffle").checked=pref.shuffle!==false;
    updateAvailable(pref.count||"5");
    status("settings-storage");
    show("settings","settings-title");
  }
  function pool() { return course.questions.filter(q=>$("topic").value==="all"||q.topic===$("topic").value); }
  function updateAvailable(preferred) {
    const n=pool().length, previous=typeof preferred==="string"?preferred:$("count").value;
    $("count").replaceChildren();
    for (const num of [3,5,10,20]) if(num<n)$("count").append(new Option(num+"問",String(num)));
    $("count").append(new Option("すべて（"+n+"問）","all"));
    $("count").value=[...$("count").options].some(x=>x.value===previous)?previous:([ ...$("count").options ].some(x=>x.value==="5")?"5":"all");
    $("available").textContent="対象 "+n+"問";
    $("start").disabled=n===0;
  }
  function startRun(qs,review=false,pref=null) {
    if(!qs.length)return;
    const previous=rec(course).run;
    if(previous&&!previous.complete&&!window.confirm("この資格の途中の練習を終了して、"+(review?"誤答の復習":"新しい練習")+"に切り替えますか？ 誤答の記録は残りますが、途中の問題セットは置き換わります。"))return;
    run={items:qs.map(q=>({id:q.id,order:shuffle([0,1,2,3]),answer:null})),at:0,complete:false,review};
    if(pref)rec(course).pref=pref;
    rec(course).run=run;
    save(); renderQuestion();
  }
  function current() { return course.questions.find(q=>q.id===run.items[run.at].id); }
  function renderQuestion(focus=true) {
    if(run.complete){renderResults();return;}
    const item=run.items[run.at], q=current(), answered=item.answer!==null;
    $("question-course").textContent=course.name+" · 独自問題"; $("step").textContent=(run.at+1)+" / "+run.items.length+"問";
    $("progress").max=run.items.length; $("progress").value=run.items.filter(x=>x.answer!==null).length;
    $("question-topic").textContent=q.topic; $("prompt").textContent=q.prompt;
    $("choices").replaceChildren();
    item.order.forEach((id,pos)=>{
      const opt=q.options.find(o=>o.id===id);
      const label=el("label",undefined,"option");
      const input=el("input"); input.type="radio";input.name="choice";input.value=String(id);
      input.checked=item.answer===id;input.disabled=answered;
      label.append(input,el("span",letters[pos],"option-letter"),el("span",opt.text,"option-text"));
      if(answered){
        label.classList.add("frozen");
        if(id===q.correct){label.classList.add("correct");label.append(el("span","正解","option-state"));}
        else if(id===item.answer){label.classList.add("wrong");label.append(el("span","選択","option-state"));}
      }
      input.addEventListener("change",()=>{$("check").disabled=false;});
      $("choices").append(label);
    });
    $("check").hidden=answered; $("check").disabled=true;
    $("feedback").hidden=!answered; $("next").hidden=!answered;
    $("next").textContent=run.at===run.items.length-1?"結果を見る →":"次の問題 →";
    if(answered) {
      const yes=item.answer===q.correct;
      $("verdict").textContent=yes?"正解！":"不正解 · 正解は "+letters[item.order.indexOf(q.correct)];
      $("verdict").className=yes?"pass":"fail";
      $("reasons").replaceChildren();
      item.order.forEach((id,i)=>{
        const opt=q.options.find(o=>o.id===id), li=el("li");
        li.append(el("strong",letters[i]+"："+opt.text+(id===q.correct?"（正解）":"（不正解）")),el("span",opt.reason)); $("reasons").append(li);
      });
      $("lesson").hidden=!q.lesson;
      if(q.lesson)$("lesson").href=q.lesson; else $("lesson").removeAttribute("href");
    }
    status("exercise-storage");
    if(focus)show("exercise","prompt");
    else $("verdict").focus({preventScroll:false});
  }
  function wrongQuestions(r) { return r.items.filter(x=>x.answer!==course.questions.find(q=>q.id===x.id).correct).map(x=>course.questions.find(q=>q.id===x.id)); }
  function renderResults() {
    const right=run.items.length-wrongQuestions(run).length;
    $("result-title").textContent=course.name+" · 練習結果";
    $("score").textContent=Math.round(right/run.items.length*100)+"%";
    $("score-detail").textContent=right+" / "+run.items.length+"問正解";
    $("result-message").textContent=right===run.items.length?"すべて正解！ 次の分野にも挑戦しよう。":"間違えた問題をもう一度解いて、理解を深めよう。";
    $("topics-result").replaceChildren(); const groups=new Map();
    for(const item of run.items){const q=course.questions.find(q=>q.id===item.id);const g=groups.get(q.topic)||[0,0];g[1]++;g[0]+=Number(item.answer===q.correct);groups.set(q.topic,g);}
    for(const [topic,[ok,all]] of groups){const li=el("li");li.append(el("span",topic),el("strong",ok+" / "+all));$("topics-result").append(li);}
    $("retry").disabled=right===run.items.length;
    $("all-review").replaceChildren();
    for(const item of run.items){const q=course.questions.find(q=>q.id===item.id);const li=el("li");li.append(el("strong",q.prompt),el("p","あなたの回答："+q.options[item.answer].text+"（"+(item.answer===q.correct?"正解":"不正解")+"）"),el("p","正解："+q.options[q.correct].text+"。"+q.options[q.correct].reason));$("all-review").append(li);}
    show("results","result-title");
  }
  $("catalog-back").addEventListener("click",()=>renderCatalog());
  $("overview-open").addEventListener("click",()=>{$("overview").showModal();});
  $("overview").addEventListener("close",()=>$("overview-open").focus({preventScroll:true}));
  $("topic").addEventListener("change",()=>updateAvailable());
  $("settings-form").addEventListener("submit",e=>{
    e.preventDefault();
    const pref={topic:$("topic").value,count:$("count").value,shuffle:$("shuffle").checked};
    let chosen=pool(); if(pref.shuffle)chosen=shuffle(chosen);
    startRun(pref.count==="all"?chosen:chosen.slice(0,Number(pref.count)),false,pref);
  });
  $("resume").addEventListener("click",()=>{run=rec(course).run; if(run)renderQuestion();});
  $("retry-saved").addEventListener("click",()=>{startRun(shuffle(rec(course).missed.map(id=>course.questions.find(q=>q.id===id)).filter(Boolean)),true);});
  $("answer-form").addEventListener("submit",e=>{
    e.preventDefault();
    const item=run.items[run.at]; if(item.answer!==null)return;
    const selected=$("choices").querySelector("input:checked"); if(!selected)return;
    item.answer=Number(selected.value);
    const r=rec(course), q=current();
    r.missed=r.missed.filter(id=>id!==q.id); if(item.answer!==q.correct)r.missed.push(q.id);
    r.run=run; save(); renderQuestion(false);
  });
  $("next").addEventListener("click",()=>{
    if(run.items[run.at].answer===null)return;
    if(run.at===run.items.length-1){
      run.complete=true; rec(course).last=run; rec(course).run=run; save(); renderResults();
    }else{run.at++; rec(course).run=run; save(); renderQuestion();}
  });
  $("exit").addEventListener("click",()=>{openSettings(course);});
  $("result-back").addEventListener("click",()=>{openSettings(course);});
  $("another").addEventListener("click",()=>{openSettings(course);});
  $("retry").addEventListener("click",()=>{startRun(shuffle(wrongQuestions(run)),true);});
  load(); renderCatalog(false);
})();
