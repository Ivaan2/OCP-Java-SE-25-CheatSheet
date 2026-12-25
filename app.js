"use strict";
const $=s=>document.querySelector(s), app=$("#app"), dialog=$("dialog");
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const topic=id=>topics.find(t=>t.id===Number(id)), question=id=>bank.find(q=>q.id===id);
const letters="ABCD", modeNames={weekly:"Quiz semanal",diagnostic:"Diagnóstico",learn:"Aprendizaje",exam:"Examen"};
const fmt=(date,year=false)=>new Date(date+"T12:00:00").toLocaleDateString("es-ES",{day:"numeric",month:"short",...(year?{year:"numeric"}:{})}).replaceAll(".","");
const dateHere=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const pct=([a,b])=>b?Math.round(a/b*100):null;
const sum=pairs=>pairs.reduce(([a,b],[x,y])=>[a+x,b+y],[0,0]);
const count=s=>sum(Object.values(s.stats)), score=s=>pct(count(s));
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem("ocp25."+k))??f}catch{return f}};
function store(k,value){try{localStorage.setItem("ocp25."+k,JSON.stringify(value))}catch{notify("No se pudo guardar. Exporta una copia antes de salir.")}}
let attempts=get("attempts",[]), session=get("session",null), dark=get("dark",false);
let scope="all", period=10, sort="best", filter="all", deck=0, flash=0, revealed=false, result=null, setupTopic=0, setupMode="learn", size=10;
let notice;
function notify(msg){clearTimeout(notice);$("#toast").textContent=msg;notice=setTimeout(()=>$("#toast").textContent="",4000)}
const all=()=>[...archive,...attempts].sort((a,b)=>a.date.localeCompare(b.date)||(a.time||0)-(b.time||0));
const selectSessions=mode=>all().filter(s=>mode==="all"||s.mode===mode);
function summary(list){
  return topics.map(t=>{
    const rows=list.filter(s=>s.stats[t.id]);
    const [a,b]=sum(rows.map(s=>s.stats[t.id]));
    return {...t,a,b,value:pct([a,b]),rows};
  });
}
function rank(rows){
  return rows.filter(t=>t.b&&t.a<t.b).sort((a,b)=>
    (b.b-b.a)*(100-b.value)-(a.b-a.a)*(100-a.value));
}
function status(t){
  if(!t.b)return ["gray","Sin evaluar"];
  if(t.b<3)return ["blue","Pocos datos"];
  return t.value>=70?["teal","Fortaleza"]:t.value>=50?["amber","En progreso"]:["red","Reforzar"];
}
function popup(title,body){
  dialog.innerHTML=`<div class="row"><h2 id="modalHeading">${title}</h2><button class="plain" data-act="close" aria-label="Cerrar">${icon("x",21)}</button></div>${body}`;
  if(!dialog.open)dialog.showModal();
}
const go=page=>{if(location.hash==="#"+page)render();else location.hash=page};
const link=(text,page,kind="link",symbol="arrow")=>`<a class="${kind}" href="#${page}">${text} ${icon(symbol,16)}</a>`;
const practiceButton=()=>`<a href="#practica" class="btn primary">${icon("play",15)} ${session?"Continuar práctica":"Nueva práctica"}</a>`;
const tile=(sym,color)=>`<span class="tile ${color}">${icon(sym,20)}</span>`;
const pageHead=(title,desc,action="")=>`<div class="pagehead row"><div><h1>${title}</h1><p>${desc}</p></div>${action}</div>`;
const modes=(val,id)=>`<label class="select">${icon("filter",16)}<select id="${id}" aria-label="Filtrar por modalidad">${Object.entries({all:"Todas las sesiones",...modeNames}).map(([k,n])=>`<option value="${k}" ${k===val?"selected":""}>${n}</option>`).join("")}</select>${icon("down",15)}</label>`;
function header(page){
  document.documentElement.classList.toggle("dark",dark);
  $("nav").innerHTML=[["resumen","home","Resumen"],["temario","book","Temario"],["practica","learn","Práctica"],["historial","clock","Historial"]].map(([id,s,label])=>`<a href="#${id}" ${page===id?'aria-current="page"':""}>${icon(s)}${label}</a>`).join("");
  $(".tools").innerHTML=`<button class="plain" data-act="theme" title="Cambiar tema" aria-label="Cambiar tema">${icon(dark?"sun":"moon",21)}</button><i></i><button class="avatar" data-act="data" aria-label="Datos y preferencias" title="Datos y preferencias">IM</button>`;
}
function chart(rows,compact=false){
  const small=compact||innerWidth<620, w=small?320:680, h=small?186:182;
  const left=small?39:46, right=w-(small?14:25);
  const x=i=>rows.length===1?(left+right)/2:left+(right-left)*i/(rows.length-1);
  const y=p=>12+(100-p)*(h-23)/100;
  const p=rows.map((r,i)=>[x(i),y(score(r))]);
  let d="M"+p[0].join(" ");
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[c,e]=p[i],k=(c-a)*.36;
    d+=` C${a+k} ${b} ${c-k} ${e} ${c} ${e}`;
  }
  return `<div class="chart"><svg viewBox="0 0 ${w} ${h+25}" role="group" aria-label="Porcentaje de aciertos por sesión">
  <defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#7953ff" stop-opacity=".24"/><stop offset="1" stop-color="#7953ff" stop-opacity=".012"/></linearGradient></defs>
  ${[0,25,50,75,100].map(v=>`<text x="0" y="${y(v)+4}">${v}%</text><path d="M${left} ${y(v)}H${right}" stroke="var(--grid)" stroke-dasharray="4 4"/>`).join("")}
  <path d="${d} L${x(rows.length-1)} ${y(0)} H${x(0)}Z" fill="url(#area)"/>
  <path d="${d}" fill="none" stroke="var(--line)" stroke-width="3" vector-effect="non-scaling-stroke"/>
  ${rows.map((r,i)=>{
    const text=`${r.name} · ${fmt(r.date)} · ${score(r)}%`;
    const last=i===rows.length-1;
    return `<g data-act="details" data-id="${r.id}" role="button" tabindex="0" aria-label="${text}" data-tip="${text}">
    ${last?`<circle cx="${x(i)}" cy="${p[i][1]}" r="10" fill="var(--line)" opacity=".16"/>`:""}
    <circle cx="${x(i)}" cy="${p[i][1]}" r="4.3" stroke="var(--line)" stroke-width="2.6" fill="${last?'var(--line)':'var(--card)'}"/>
    <circle cx="${x(i)}" cy="${p[i][1]}" r="13" fill="transparent"/>
    ${last||(i%Math.ceil(rows.length/(small?5:10))===0 && rows.length-i>Math.ceil(rows.length/(small?5:10)))?`<text x="${x(i)}" y="${h+16}" text-anchor="${last&&small?'end':'middle'}">${fmt(r.date)}</text>`:""}</g>`;
  }).join("")}</svg><output></output></div>`;
}
function table(rows,full=false){
  const sorted=[...rows];
  if(!full&&sort!=="program")sorted.sort((a,b)=>a.b&&b.b?(sort==="best"?b.value-a.value:a.value-b.value):b.b-a.b);
  return `<div class="list">${sorted.map(t=>{
    const [color,label]=status(t);
    return `<a class="topicRow" href="#temario/${t.id}">
      <span class="topicName">${tile(t.symbol,t.color)}<b>${t.name}</b></span>
      <span class="meter"><i><em class="${color}" style="width:${t.value||0}%"></em></i><b>${t.b?t.value+"%":"—"}</b></span>
      <span class="fraction">${t.b?t.a+" / "+t.b:"—"}</span><small class="tag ${color}">${label}</small>${icon("right",15)}
      </a>`;
  }).join("")}</div>`;
}
function dashboard(){
  const list=selectSessions(scope), rows=summary(list), last=list.at(-1), prev=list.at(-2);
  const [a,b]=sum(list.map(count)), change=prev?score(last)-score(prev):0;
  let html=pageHead("Mi progreso","Java SE 25 Developer Professional <span class='sep'>·</span> 1Z0-831",`<div class="actions">${modes(scope,"scope")}${practiceButton()}</div>`);
  if(!list.length)return html+`<div class="card empty">Todavía no hay resultados para esta modalidad. ${link("Practicar","practica")}</div>`;
  const kpis=[["target","violet","Acierto global",pct([a,b])+"%",a+" de "+b+" correctas"],["calendar","blue","Sesiones",list.length,"completadas"],["done","teal","Preguntas",b,"evaluadas"],["trend","amber","Última sesión",score(last)+"%",prev?`<span class="delta ${change<0?"red":"teal"}">${change>0?"↗ +":change<0?"↘ ":""}${change} pp</span>`:fmt(last.date)]];
  const weak=rank(rows), focus=weak[0]||rows.find(t=>!t.b)||rows[0];
  const strength=rows.filter(t=>t.b>=3&&t.value>=70).sort((a,b)=>b.value-a.value);
  const cards=bank.filter(q=>q.topic===focus.id);
  return html+`<div class="kpis">${kpis.map(([sym,c,label,v,sub])=>`<div class="card kpi"><div>${tile(sym,c)}<span>${label}</span></div><div><strong>${v}</strong><small>${sub}</small></div></div>`).join("")}</div>
  <div class="split">
    <section class="card graph"><div class="row"><h2>Evolución de aciertos</h2><label class="select compact"><select id="period" aria-label="Sesiones en la gráfica">${[5,10,20].filter(n=>n<20||list.length>10).map(n=>`<option value="${n}" ${n===period?"selected":""}>Últimas ${n}</option>`).join("")}</select>${icon("down",14)}</label></div>
    ${chart(list.slice(-period))}</section>
    <section class="feature"><img src="study.svg" alt=""><div class="eyebrow">${icon("star",18)} Repaso recomendado</div>
      <h2>${focus.name}</h2><p>${focus.b?focus.a+" aciertos de "+focus.b+" preguntas":"Pendiente de evaluar"}</p>
      <div class="meta">${icon("layers",16)} ${cards.length} fichas <span>·</span> ${icon("timer",16)} 5 min</div>
      ${link("Repasar ahora","temario/"+focus.id+"/fichas","btn primary")}</section>
    <section class="card progress"><div class="row"><h2>Progreso por tema</h2><label class="select compact"><select id="sort" aria-label="Ordenar temas">${[["best","Mayor acierto"],["worst","Menor acierto"],["program","Temario"]].map(([k,v])=>`<option value="${k}" ${sort===k?"selected":""}>${v}</option>`).join("")}</select>${icon("down",14)}</label></div>
      ${table(rows)}<button class="link foot" data-act="method">${icon("info",16)} Cómo se calcula el progreso</button></section>
    <div class="stack"><section class="card"><h2>Diagnóstico</h2>
      ${[["medal","teal","Fortalezas",strength],["target","red","Áreas de repaso",weak.filter(t=>t.b>=3&&t.value<50).slice(0,3)]].map(([ic,c,n,arr])=>`<div class="diagnosis"><h3 class="${c}">${icon(ic,19)} ${n}</h3>
      ${arr.length?arr.map(t=>`<a href="#temario/${t.id}">${t.name} <b>${t.value}%</b></a>`).join(""):"<p>Sin temas con suficientes datos.</p>"}</div>`).join("")}
      ${link("Ver temario completo","temario","link foot")}</section>
      <section class="card"><h2>Sesiones recientes</h2>${list.slice(-4).reverse().map(sessionRow).join("")}${link("Ver historial","historial","link foot")}</section></div>
  </div>`;
}
function sessionRow(r){
  return `<button class="sessionRow" data-act="details" data-id="${r.id}"><span><b>${r.name}</b><small>${fmt(r.date,true)} · ${count(r).join("/")}</small></span><b>${score(r)}%</b>${icon("right",16)}</button>`;
}
function historyPage(){
  const list=selectSessions(filter).reverse();
  return pageHead("Historial","Selecciona una sesión para consultar su desglose.",`<div class="actions">${modes(filter,"filter")}<button class="btn primary" data-act="register">${icon("plus",16)} Registrar quiz</button></div>`)+
   `<div class="split"><section class="card"><h2>Sesiones (${list.length})</h2>${list.map(sessionRow).join("")||"<p>No hay sesiones en esta modalidad.</p>"}</section>
   <div class="stack"><section class="card prose"><h2>Auditoría del histórico</h2><p>Se han recuperado ${archive.filter(s=>s.mode==="diagnostic").length} pruebas temáticas y ${archive.filter(s=>s.mode==="weekly").length} cuestionarios semanales. Los quizzes #17 y #18 y otras tandas sin corrección confirmada quedan fuera del cálculo.</p><p>Se excluyó la pregunta anulada del #14 y se aplicó la rectificación del #16. Las sesiones usan la fecha del cuestionario.</p><button class="link" data-act="method">Ver criterios ${icon("arrow",16)}</button></section>
   <section class="card prose"><h2>Mis datos</h2><p>Las prácticas nuevas se guardan en este navegador. Para continuar en otro dispositivo, exporta e importa una copia.</p><button class="btn" data-act="data">Gestionar datos</button></section></div></div>`;
}
function syllabus(id,sub){
  const rows=summary(all());
  if(!topic(id))return pageHead("Temario","10 bloques de estudio · Java SE 25 · 1Z0-831",practiceButton())+`<section class="card"><div class="row"><h2>Rendimiento acumulado</h2><button data-act="method" class="plain" aria-label="Ver criterios">${icon("info")}</button></div>${table(rows,true)}</section>`;
  const t=rows[id-1],qs=bank.filter(q=>q.topic===t.id);
  const intro=`<a class="link breadcrumb" href="#temario">${icon("back")} Temario</a>`;
  if(sub==="fichas"){
    if(deck!==t.id){deck=t.id;flash=0;revealed=false}
    const q=qs[flash];
    return intro+`<div class="narrow"><section class="card question">
    <div class="row"><span class="eyebrow">${t.name}</span>${flash+1} / ${qs.length}</div><h1>${q.title}</h1>
    <p>${esc(q.prompt)}</p>${code(q)}
    ${optionList(q)}
    ${revealed?`<div class="feedback teal"><b>${explainKey(q)}</b><p>${esc(q.why)}</p></div>`:`<button class="btn" data-act="reveal">Mostrar solución</button>`}
    <div class="row bottom"><button class="btn" data-act="prevCard" ${!flash?"disabled":""}>Anterior</button>
    ${flash===qs.length-1?link("Practicar tema","practica/"+t.id,"btn primary"):'<button class="btn primary" data-act="nextCard">Siguiente ficha</button>'}</div>
    </section></div>`;
  }
  return intro+pageHead(t.name,t.scope,link("Practicar tema","practica/"+id,"btn primary"))+`<div class="split">
    <div class="stack"><section class="card guide"><h2>Guía rápida</h2>
    ${guides[id].map(([label,txt])=>`<div><b>${esc(label)}</b><p>${esc(txt)}</p></div>`).join("")}</section>
    <section class="card prose"><div class="row"><h2>Fichas de repaso</h2>${link("Repasar","temario/"+id+"/fichas")}</div>
    ${qs.map(q=>`<details><summary>${q.title}</summary><p>${esc(q.prompt)}</p>${code(q)}${optionList(q)}<b>Correcta · ${q.key}</b><p>${esc(q.why)}</p></details>`).join("")}
    <a class="link foot" target="_blank" rel="noopener" href="${t.link}">Documentación de Java 25 ↗</a></section></div>
    <section class="card topicChart"><h2>${t.b?t.a+" / "+t.b+" aciertos · "+t.value+"%":"Sin evaluar"}</h2><p>${t.b?"Resultados por sesión en este tema.":"Practica este tema para obtener tu primera medición."}</p>
    ${t.rows.length>1?chart(t.rows.slice(-8).map(r=>({...r,stats:{[id]:r.stats[id]}})),true):""}
    ${t.rows.slice().reverse().map(r=>`<button class="sessionRow" data-act="details" data-id="${r.id}"><span>${r.name}<small>${fmt(r.date,true)}</small></span><b>${r.stats[id].join("/")}</b>${icon("right",16)}</button>`).join("")}</section></div>`;
}
const code=q=>`<pre><code>${esc(q.code)}</code></pre>`;
const optionList=q=>`<ol type="A" class="flashOptions">${q.options.map(o=>`<li>${esc(o)}</li>`).join("")}</ol>`;
const explainKey=q=>[...q.key].map(k=>k+". "+esc(q.options[letters.indexOf(k)])).join(" · ");


function setup(){
  const qs=bank.filter(q=>!setupTopic||q.topic===setupTopic), n=Math.min(qs.length,size);
  const pending=missed();
  return pageHead("Nueva práctica","Preguntas originales de preparación para Java SE 25.")+`<div class="split">
  <section class="card config"><h2>Modalidad</h2><div class="choices">${["learn","exam"].map((m,i)=>`<button data-act="mode" data-id="${m}" aria-pressed="${setupMode===m}">${icon(i?"timer":"book",24)}<b>${modeNames[m]}</b><span>${i?"Cuenta atrás y corrección al finalizar.":"Sin límite de tiempo y corrección inmediata."}</span></button>`).join("")}</div>
  <label for="subject">Tema</label><select class="field" id="subject"><option value="0">Todos los temas</option>${topics.map(t=>`<option value="${t.id}" ${setupTopic===t.id?"selected":""}>${t.name}</option>`).join("")}</select>
  <label for="size">Preguntas</label><select class="field" id="size">${(setupTopic?[2,4]:[5,10,20,40]).map(v=>`<option ${v===n?"selected":""}>${v}</option>`).join("")}</select>
  <div class="row bottom"><span>${setupMode==="exam"?n*1.5+" min":"A tu ritmo"}</span><button class="btn primary" data-act="start">Comenzar ${icon("arrow")}</button></div></section>
  <div class="stack"><section class="card prose"><h2>Repasar mis fallos</h2><p>${pending.length?pending.length+" preguntas pendientes en este navegador. Vuelve a intentarlas hasta acertarlas.":"Aquí aparecerán las preguntas que falles en tus prácticas."}</p>${pending.length?'<button class="btn" data-act="retry">Practicar fallos</button>':""}</section>
  <section class="card prose"><h2>Criterio de corrección</h2><p>Selecciona todas las opciones correctas. Una respuesta parcial cuenta como fallo. Supón los imports necesarios y las excepciones comprobadas gestionadas por el llamador, salvo indicación contraria.</p><p>Puedes volver al panel y reanudar la sesión. En examen, el tiempo sigue corriendo.</p></section></div></div>`;
}
function missed(){
  const unique=new Set();
  for(const a of all())for(const [id,answer] of Object.entries(a.answers||{})){
    if(question(id).key===answer)unique.delete(id);else unique.add(id);
  }
  return [...unique];
}
function start(repeat){
  const pool=bank.filter(q=>!setupTopic||q.topic===setupTopic).map(q=>q.id);
  const lastSeen=new Map();
  all().forEach((a,i)=>Object.keys(a.answers||{}).forEach(id=>lastSeen.set(id,i)));
  for(let i=pool.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];
  }
  pool.sort((a,b)=>(lastSeen.get(a)??-1)-(lastSeen.get(b)??-1));
  // Reparte los bloques antes de repetir uno en una ronda mixta.
  const seen={};
  const turn=Object.fromEntries(pool.map(id=>[id,seen[question(id).topic]=(seen[question(id).topic]||0)+1]));
  pool.sort((a,b)=>turn[a]-turn[b]);
  const ids=repeat?missed():pool.slice(0,size);
  if(!ids.length)return;
  session={ids,mode:repeat?"learn":setupMode,start:Date.now(),answers:{},checked:{},flags:{},i:0};
  saveSession();render();
}
function saveSession(){store("session",session)}
const clock=sec=>[Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,"0")).join(":");
const elapsed=()=>Math.max(0,Math.floor((Date.now()-session.start)/1000));
function tick(){
  if(!session)return;
  const left=session.ids.length*90-elapsed();
  if(session.mode==="exam"&&left<=0){finish(true);return}
  if($("#time"))$("#time").textContent=clock(session.mode==="exam"?left:elapsed());
}
function quiz(){
  const {ids,i,mode,answers,checked,flags}=session;
  const id=ids[i],q=question(id),selected=answers[id]||"",locked=checked[id];
  return `<div class="narrow"><div class="row quizHead"><b>${modeNames[mode]} · ${i+1} de ${ids.length}</b><span>${icon("timer")}<b id="time"></b></span></div>
  <div class="numbers">${ids.map((k,j)=>`<button data-act="jump" data-id="${j}" class="${i===j?"current":answers[k]?"filled":""} ${flags[k]?"flag":""}" aria-label="Pregunta ${j+1}${flags[k]?", marcada":""}${answers[k]?", respondida":""}">${j+1}</button>`).join("")}</div>
  <section class="card question"><div class="row"><span class="eyebrow">${topic(q.topic).name}</span><button class="link" data-act="flag" aria-pressed="${!!flags[id]}">${icon("flag")} ${flags[id]?"Marcada":"Marcar"}</button></div>
  <h2>${esc(q.prompt)}</h2>${code(q)}<p>Selecciona ${q.key.length===1?"una opción":q.key.length+" opciones"}.</p>
  ${q.options.map((o,j)=>{
    const l=letters[j],on=selected.includes(l);
    return `<button data-act="answer" data-id="${l}" aria-pressed="${on}" class="option ${locked?q.key.includes(l)?"good":on?"bad":"":""}" ${locked?"disabled":""}><b>${l}</b><span>${esc(o)}</span>${locked&&q.key.includes(l)?icon("check"):on?icon(locked?"x":"check"):""}</button>`;
  }).join("")}
  ${locked?`<div class="feedback ${selected===q.key?"teal":"red"}"><b>${selected===q.key?"¡Correcto!":"Respuesta correcta · "+q.key}</b><p>${esc(q.why)}</p></div>`:""}
  <div class="row bottom"><button class="btn" data-act="jump" data-id="${i-1}" ${i?"":"disabled"}>Anterior</button>
  ${mode==="learn"&&!locked?`<button class="btn primary" data-act="check" ${selected?"":"disabled"}>Comprobar</button>`:i<ids.length-1?`<button class="btn primary" data-act="jump" data-id="${i+1}">Siguiente ${icon("arrow",16)}</button>`:""}</div></section>
  <div class="row bottom"><button class="link" data-act="discard">Descartar</button><button class="btn" data-act="end">Finalizar sesión</button></div></div>`;
}
function record(mode,time,duration,answers){
  const stats={};
  for(const [id,answer] of Object.entries(answers)){
    const q=question(id), pair=stats[q.topic]??=[0,0];
    pair[1]++; if(answer===q.key)pair[0]++;
  }
  return {id:"local-"+time,date:dateHere(new Date(time)),time,duration,answers,mode,name:modeNames[mode],stats};
}
function finish(auto){
  if(!session)return;
  const s=session, answers=Object.fromEntries(s.ids.map(id=>[id,s.answers[id]||""]));
  result=record(s.mode,Date.now(),auto?s.ids.length*90:elapsed(),answers);
  attempts.push(result);store("attempts",attempts);
  session=null;saveSession();dialog.close();scope=filter="all";period=10;setupTopic=0;size=10;
  if(location.hash.startsWith("#practica"))go("historial/"+result.id);
  else render(false);
  if(auto)notify("Tiempo agotado. Resultado guardado en Historial.");
}
function results(r){
  const entries=Object.entries(r.answers).sort(([a,x],[b,y])=>Number(question(a).key===x)-Number(question(b).key===y));
  const misses=entries.filter(([id,x])=>question(id).key!==x);
  return `<a class="link breadcrumb" href="#historial">${icon("back")} Historial</a>`+
    pageHead(`${count(r).join("/")} aciertos · ${score(r)}%`,`${r.name} · ${fmt(r.date,true)} · ${clock(r.duration)}`,practiceButton())+
    `<div class="split"><section class="card prose"><h2>Corrección por pregunta</h2>
    ${entries.map(([id,x])=>{const q=question(id),ok=q.key===x;
      return `<details><summary class="${ok?"teal":"red"}">${ok?"✓":"×"} ${q.title} · ${x||"En blanco"}</summary><p>${esc(q.prompt)}</p>${code(q)}${optionList(q)}<b>Correcta · ${q.key}</b><p>${esc(q.why)}</p></details>`;
    }).join("")}</section><section class="card prose"><h2>${misses.length?"Fichas para reforzar":"Todo correcto"}</h2>${misses.map(([id])=>`<h3>${question(id).title}</h3><p>${esc(question(id).why)}</p>`).join("")||"<p>Prueba una nueva combinación de temas.</p>"}${link("Ir a práctica","practica")}</section></div>`;
}
function showSession(id){
  const r=all().find(a=>a.id===id);
  if(r.answers)return go("historial/"+id);
  popup(r.name+" · "+score(r)+"%",`<p>${fmt(r.date,true)} · ${count(r).join("/")} aciertos</p><p>${r.note}</p>${r.number?`<button class="link foot" data-act="editQuiz" data-id="${r.id}">Editar registro</button>`:""}${Object.entries(r.stats).map(([k,v])=>`<a href="#temario/${k}" class="sessionRow">${topic(k).name}<b>${v.join("/")}</b>${icon("right")}</a>`).join("")}`);
}
function addQuiz(existing){
  const today=dateHere(new Date());
  popup(existing?"Editar quiz":"Registrar quiz del chat",`<form id="external" data-existing="${existing?.id||""}">
    <p>Indica cuántas preguntas acertaste y cuántas se evaluaron por tema. Deja en blanco los temas no tratados. Cuenta cada pregunta una sola vez.</p>
    <div class="externalMeta"><label>Fecha<input class="field" type="date" name="date" required min="2020-01-01" max="${today}" value="${today}"></label>
    <label>N.º de quiz<input class="field" type="number" inputmode="numeric" name="number" required min="1" max="9999" placeholder="Ej. 21"></label></div>
    <div class="pair"><b>Tema</b><b>Aciertos</b><b>Total</b></div>
    ${topics.map(t=>`<div class="pair"><span>${t.name}</span>${["Aciertos","Total"].map((x,i)=>`<input type="number" name="t${t.id}-${i}" aria-label="${x} de ${t.name}" min="0" max="100" placeholder="0" inputmode="numeric">`).join("")}</div>`).join("")}
    <p role="alert" id="quizError"></p>
    <div class="row"><button type="button" class="btn" data-act="close">Cancelar</button><button type="submit" class="btn primary">Guardar quiz</button></div>
    </form>`);
  if(existing){
    const fields=$("#external").elements;
    fields.date.value=existing.date;
    fields.number.value=existing.number;
    for(const [k,v] of Object.entries(existing.stats))v.forEach((n,j)=>fields["t"+k+"-"+j].value=n);
  }
}
function externalRecord(date,number,stats){
  if(typeof date!=="string"||!/^20[2-9]\d-\d\d-\d\d$/.test(date)||dateHere(new Date(date+"T12:00:00"))!==date||
     !Number.isInteger(number)||number<1||number>9999||!stats||Array.isArray(stats)||!Object.keys(stats).length)throw Error();
  for(const [k,v] of Object.entries(stats)){
    if(!topic(k)||String(topic(k).id)!==k||!Array.isArray(v)||v.length!==2||!v.every(Number.isInteger)||
       v[0]<0||v[0]>v[1]||v[1]<1||v[1]>100)throw Error();
  }
  return {id:"quiz-"+number,mode:"weekly",date,number,name:"Quiz #"+number,stats,note:"Cuestionario registrado manualmente por tema."};
}
dialog.addEventListener("submit",e=>{
  e.preventDefault();
  const data=new FormData(e.target),stats={},number=Number(data.get("number"));
  const error=$("#quizError");
  const old=e.target.dataset.existing;
  if(all().some(r=>r.id!==old&&r.name==="Quiz #"+number)){error.textContent="Ese número de quiz ya existe en el historial.";return}
  for(const t of topics){
    const a=Number(data.get("t"+t.id+"-0")),b=Number(data.get("t"+t.id+"-1"));
    if(a>b){error.textContent=t.name+" · Hay más aciertos que preguntas.";return}
    if(b)stats[t.id]=[a,b];
  }
  if(!Object.keys(stats).length){error.textContent="Incluye al menos una pregunta evaluada.";return}
  const entry=externalRecord(data.get("date"),number,stats);
  attempts=attempts.filter(a=>a.id!==old);attempts.push(entry);store("attempts",attempts);
  filter=scope="all";render();showSession(entry.id);
});

function download(){
  const json=JSON.stringify({version:1,attempts},null,2);
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([json],{type:"application/json"}));
  a.download="ocp25-"+dateHere(new Date())+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function merge(data){
  if(data.version!==1||!Array.isArray(data.attempts))throw Error();
  const next=new Map(attempts.map(a=>[a.id,a]));
  for(const item of data.attempts){
    const {mode,time,duration,answers}=item;
    if(mode==="weekly"){
      const entry=externalRecord(item.date,item.number,item.stats);
      if(!archive.some(r=>r.name===entry.name)&&!next.has(entry.id))next.set(entry.id,entry);
      continue;
    }
    if(!["exam","learn"].includes(mode)||!Number.isSafeInteger(time)||time<=0||time>8640000000000000||!Number.isSafeInteger(duration)||duration<0||!answers||!Object.keys(answers).length)throw Error();
    for(const [k,v] of Object.entries(answers)){
      if(!question(k)||typeof v!=="string"||!/^A?B?C?D?$/.test(v))throw Error();
    }
    const entry=record(mode,time,duration,answers);
    if(!next.has(entry.id))next.set(entry.id,entry);
  }
  const added=next.size-attempts.length;attempts=[...next.values()];store("attempts",attempts);return added;
}
$("#file").onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>5000000)throw Error();
    const n=merge(JSON.parse(await file.text()));dialog.close();render();notify("Sesiones incorporadas: "+n);
  }catch{dialog.close();notify("Copia no válida. Usa el JSON exportado por esta versión.")}
  e.target.value="";
};
function render(top=true){
  dialog.close();
  const [page,id,sub]=location.hash.slice(1).split("/");
  header(page||"resumen");
  if(page==="practica"){
    if(!session&&top){
      setupTopic=topic(id)?.id||0;size=setupTopic?4:10;
    }
    app.innerHTML=session?quiz():setup();
  }else if(page==="historial"){
    const r=attempts.find(a=>a.id===id&&a.answers);
    app.innerHTML=r?results(r):historyPage();
  }else if(page==="temario")app.innerHTML=syllabus(topic(id)?.id,sub);
  else app.innerHTML=dashboard();
  if(top){window.scrollTo(0,0);app.focus({preventScroll:true})}
  tick();
}
document.addEventListener("change",e=>{
  const {id,value}=e.target;
  if(id==="scope"){scope=value;period=10}
  else if(id==="sort")sort=value;
  else if(id==="period")period=Number(value);
  else if(id==="filter")filter=value;
  else if(id==="subject"){setupTopic=Number(value);size=setupTopic?4:10}
  else if(id==="size")size=Number(value);
  else return;
  render(false);
});
document.addEventListener("click",e=>{
  const el=e.target.closest("[data-act]");if(!el)return;
  const {act,id}=el.dataset;
  if(act==="theme"){dark=!dark;store("dark",dark);header(location.hash.slice(1).split("/")[0]||"resumen");return}
  if(act==="close")return dialog.close();
  if(act==="method")return popup("Criterios del panel",`<p>El acierto global divide todos los aciertos entre las preguntas válidas. Cada pregunta cuenta una vez en su tema principal. El cambio en puntos porcentuales (pp) compara las dos últimas sesiones del filtro.</p><p>Con menos de tres preguntas se indica muestra insuficiente. Desde tres, se clasifica el porcentaje redondeado en fortaleza (70 % o más), en progreso (50–69 %) y reforzar (menos de 50 %).</p><p>El repaso prioriza el número de fallos multiplicado por el porcentaje de error. Son criterios de estudio propios. El histórico incluye pruebas de dificultad variable y no predice la nota oficial.</p>`);
  if(act==="data")return popup("Datos y copias",`<p>El histórico inicial contiene cifras agregadas de diez sesiones. Tus ${attempts.length} sesiones locales se guardan en este navegador.</p><p>La copia incluye tus prácticas finalizadas y los quizzes que registres. Importar combina los resultados sin duplicar intentos. No hay sincronización automática ni conexión al chat.</p><div class="actions"><button class="btn" data-act="import">Importar JSON</button><button class="btn primary" data-act="export">Exportar JSON</button></div>`);
  if(act==="register")return addQuiz();
  if(act==="editQuiz")return addQuiz(attempts.find(a=>a.id===id));
  if(act==="export")return download();
  if(act==="import")return $("#file").click();
  if(act==="details")return showSession(id);
  if(act==="reveal"){revealed=true;render(false);return}
  if(act==="prevCard"||act==="nextCard"){flash+=act==="nextCard"?1:-1;revealed=false;render();return}
  if(act==="mode"){setupMode=id;render(false);return}
  if(act==="start"||act==="retry")return start(act==="retry");
  if(!session)return;
  if(session.mode==="exam"&&elapsed()>=session.ids.length*90)return finish(true);
  const s=session,k=s.ids[s.i];
  if(act==="jump")s.i=Number(id);
  if(act==="flag")s.flags[k]=!s.flags[k];
  if(act==="check")s.checked[k]=true;
  if(act==="answer"&&!s.checked[k]){
    const v=s.answers[k]||"";
    s.answers[k]=v.includes(id)?v.replace(id,""):question(k).key.length===1?id:[...v,id].sort().join("");
  }
  if(act==="discard"||act==="end"){
    const blanks=s.ids.filter(x=>!s.answers[x]).length,flagged=s.ids.filter(x=>s.flags[x]).length;
    return popup(act==="end"?"¿Finalizar sesión?":"¿Descartar sesión?",`<p>${act==="end"?`Sin responder: ${blanks}. Marcadas: ${flagged}. Las respuestas en blanco cuentan como fallos.`:"Perderás solo la práctica en curso."}</p><div class="actions"><button class="btn" data-act="close">Volver</button><button class="btn primary" data-act="${act==="end"?"finish":"remove"}">${act==="end"?"Corregir":"Descartar"}</button></div>`);
  }
  if(act==="finish")return finish(false);
  if(act==="remove"){session=null;saveSession();return go("practica")}
  saveSession();render(act==="jump");
  if(act==="check")$(".feedback")?.scrollIntoView({block:"nearest"});
  if(act==="answer")document.querySelector('[data-act="answer"][data-id="'+id+'"]')?.focus({preventScroll:true});
});
function tip(e){
  const out=$(".chart output");if(!out)return;
  const g=e.target.closest("[data-tip]");
  out.textContent=g?.dataset.tip||"";
  if(g){
    const c=g.querySelector("circle").getBoundingClientRect(),box=out.parentElement.getBoundingClientRect();
    out.style.left=Math.max(0,Math.min(box.width-out.offsetWidth,c.left-box.left-out.offsetWidth/2))+"px";
    out.style.top=c.top-box.top-37+"px";
  }
}
document.addEventListener("mouseover",tip);document.addEventListener("focusin",tip);
document.addEventListener("keydown",e=>{if(e.target.matches("[data-tip]")&&["Enter"," "].includes(e.key)){e.preventDefault();showSession(e.target.dataset.id)}});
window.addEventListener("hashchange",()=>{deck=0;render()});
matchMedia("(max-width:619px)").addEventListener("change",()=>render(false));
setInterval(tick,1000);render();

