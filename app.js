// PF Coach — PWA version
const STORAGE_KEY = "pf_coach_logs_pwa";
const PREFS_KEY = "pf_coach_prefs_pwa";

const PROGRESSION = { upper: 5, lower: 10 };
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

function todayISO(){ const d=new Date(); const off=d.getTimezoneOffset(); const local=new Date(d.getTime()-off*60000); return local.toISOString().slice(0,10); }
function getLogs(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}"); }catch{ return {}; } }
function setLogs(x){ localStorage.setItem(STORAGE_KEY, JSON.stringify(x)); }
function getPrefs(){ try{ return JSON.parse(localStorage.getItem(PREFS_KEY)||"{}"); }catch{ return {}; } }
function setPrefs(x){ localStorage.setItem(PREFS_KEY, JSON.stringify(x)); }
function isLowerBody(id){ return /squat|lunge|leg|deadlift|step|rdl|carry/i.test(id); }
function makeVideoLink(q){ return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`; }
function parseRepRange(repStr){ if(!repStr) return [1,Infinity]; const s=repStr.toLowerCase().replace(/\s/g,''); if(s==="max") return [1,Infinity]; const m=s.match(/(\d+)[–-](\d+)/); if(m) return [parseInt(m[1]), parseInt(m[2])]; const n=parseInt(s); if(!isNaN(n)) return [n,n]; return [1,Infinity]; }
function findPreviousFor(exId,dateStr){ const logs=getLogs(); const dates=Object.keys(logs).filter(d=>d<dateStr).sort().reverse(); for(const d of dates){ if(logs[d]&&logs[d][exId]&&logs[d][exId].length) return {date:d, sets:logs[d][exId]}; } return null; }
function progressionSuggestion(ex,prev){ if(!prev) return null; const [,top]=parseRepRange(ex.reps); if(!isFinite(top)) return null; const allAtTop=prev.sets&&prev.sets.length&&prev.sets.every(s=>(s.r||0)>=top && s.w!=null); if(!allAtTop) return null; const inc=isLowerBody(ex.id)?PROGRESSION.lower:PROGRESSION.upper; return `Great work last time. Aim for +${inc} lb across sets today if form stays solid.`; }

const DAYS = [
  { id:"push", name:"Day 1 — Push", exercises:[
    { id:"chest_press_machine", name:"Chest Press Machine", sets:4, reps:"8–12", videoQuery:"chest press machine proper form",
      cues:["Seat height: handles level with mid‑chest.","Scaps down/back; elbows ~45°.","Control the negative 2–3s."],
      subs:[{id:"smith_incline_press",name:"Smith Incline Press",videoQuery:"smith machine incline press form"},
            {id:"db_flat_press",name:"Dumbbell Flat Press",videoQuery:"dumbbell bench press form"}] },
    { id:"db_shoulder_press", name:"Dumbbell Shoulder Press", sets:3, reps:"8–12", videoQuery:"dumbbell shoulder press form",
      cues:["Neutral spine; ribs down.","Press slightly in front of ears.","Brace through feet."],
      subs:[{id:"smith_overhead_press",name:"Smith Overhead Press",videoQuery:"smith machine overhead press form"},
            {id:"machine_shoulder_press",name:"Machine Shoulder Press",videoQuery:"machine shoulder press form"}] },
    { id:"incline_db_press", name:"Incline Dumbbell Press", sets:3, reps:"8–12", videoQuery:"incline dumbbell press form",
      cues:["Bench 15–30°.","Elbows ~45°; touch lower chest.","Squeeze at top."],
      subs:[{id:"machine_incline_press",name:"Machine Incline Press",videoQuery:"incline chest press machine form"},
            {id:"pushups",name:"Push‑Ups",videoQuery:"push up form"}] },
    { id:"rope_pushdown", name:"Triceps Rope Pushdown", sets:3, reps:"12–15", videoQuery:"triceps rope pushdown form",
      cues:["Elbows pinned; forearms move.","Spread rope at bottom.","No torso swing."],
      subs:[{id:"cable_overhead_triceps",name:"Cable Overhead Triceps",videoQuery:"cable overhead triceps extension rope form"},
            {id:"db_triceps_kickback",name:"DB Triceps Kickback",videoQuery:"dumbbell triceps kickback form"}] },
    { id:"pushups", name:"Push‑Ups", sets:3, reps:"max", videoQuery:"push up form",
      cues:["Straight line head‑to‑heels.","Elbows ~45°.","Full range; no shrugging."],
      subs:[{id:"smith_pushups",name:"Smith Bar Push‑Ups",videoQuery:"incline push up smith machine form"},
            {id:"pec_deck",name:"Pec Deck",videoQuery:"pec deck machine form"}] }
  ]},
  { id:"pull", name:"Day 2 — Pull", exercises:[
    { id:"lat_pulldown", name:"Lat Pulldown", sets:4, reps:"8–12", videoQuery:"lat pulldown proper form",
      cues:["Slight lean back; scaps first.","Bar to upper chest.","Smooth tempo."],
      subs:[{id:"close_grip_pulldown",name:"Close‑Grip Pulldown",videoQuery:"close grip lat pulldown form"},
            {id:"assisted_pullup",name:"Assisted Pull‑Up",videoQuery:"assisted pull up machine form"}] },
    { id:"seated_cable_row", name:"Seated Cable Row", sets:3, reps:"8–12", videoQuery:"seated cable row form",
      cues:["Neutral spine.","Pull to lower ribs.","Control return."],
      subs:[{id:"machine_row",name:"Machine Row",videoQuery:"machine row proper form"},
            {id:"chest_supported_db_row",name:"Chest‑Supported DB Row",videoQuery:"chest supported dumbbell row form"}] },
    { id:"one_arm_db_row", name:"One‑Arm Dumbbell Row", sets:3, reps:"8–12/side", videoQuery:"one arm dumbbell row form",
      cues:["Hinge; flat back.","Row toward hip.","No torso twist."],
      subs:[{id:"cable_one_arm_row",name:"Cable One‑Arm Row",videoQuery:"single arm cable row form"},
            {id:"t_bar_row_machine",name:"T‑Bar Row (Machine)",videoQuery:"t bar row machine form"}] },
    { id:"face_pulls", name:"Face Pulls (Rope)", sets:3, reps:"12–15", videoQuery:"cable face pull form",
      cues:["Cable above face.","Pull to nose; thumbs back.","Ribs down."],
      subs:[{id:"rear_delt_fly_machine",name:"Rear‑Delt Fly (Machine)",videoQuery:"rear delt fly machine form"},
            {id:"band_face_pull",name:"Band Face Pull",videoQuery:"band face pull form"}] },
    { id:"db_curl", name:"Dumbbell Biceps Curl", sets:3, reps:"10–12", videoQuery:"dumbbell bicep curl form",
      cues:["Elbows steady; no swing.","Squeeze at top; slow lower.","Wrists neutral."],
      subs:[{id:"cable_curl",name:"Cable Curl",videoQuery:"cable curl rope straight bar form"},
            {id:"ez_bar_curl_fixed",name:"Fixed EZ‑Bar Curl",videoQuery:"ez curl bar proper form"}] }
  ]},
  { id:"legs_core", name:"Day 4 — Legs & Core", exercises:[
    { id:"goblet_squat", name:"Goblet Squat (or Smith Squat)", sets:4, reps:"8–12", videoQuery:"goblet squat form",
      cues:["Chest tall; elbows under bell.","Sit between knees; heels down.","Knees track over toes."],
      subs:[{id:"smith_squat",name:"Smith Back Squat",videoQuery:"smith machine back squat form"},
            {id:"leg_press",name:"Leg Press",videoQuery:"leg press machine form"}] },
    { id:"walking_lunge", name:"Walking Lunges", sets:3, reps:"10–12/side", videoQuery:"walking lunge form",
      cues:["Long step; shin vertical.","Torso tall; push through heel.","Hips square."],
      subs:[{id:"smith_split_squat",name:"Smith Bulgarian Split Squat",videoQuery:"smith machine bulgarian split squat form"},
            {id:"reverse_lunge",name:"Reverse Lunge (DB)",videoQuery:"reverse lunge dumbbell form"}] },
    { id:"leg_press", name:"Leg Press", sets:3, reps:"10–12", videoQuery:"leg press machine form",
      cues:["Thighs ~90° at bottom.","Feet mid‑sled; whole foot.","Don’t lock knees."],
      subs:[{id:"hack_squat_machine",name:"Hack Squat (Machine)",videoQuery:"hack squat machine form"},
            {id:"smith_front_squat",name:"Smith Front Squat",videoQuery:"smith machine front squat form"}] },
    { id:"db_rdl", name:"Romanian Deadlift (DB)", sets:3, reps:"8–12", videoQuery:"dumbbell romanian deadlift form",
      cues:["Soft knees; hinge back; flat spine.","Bells close; hamstrings stretch.","Stand tall; squeeze glutes."],
      subs:[{id:"smith_rdl",name:"Smith RDL",videoQuery:"smith machine romanian deadlift form"},
            {id:"back_extension",name:"Back Extension",videoQuery:"back extension 45 degree form"}] },
    { id:"plank", name:"Plank", sets:3, reps:"30–60s", videoQuery:"plank proper form",
      cues:["Ribs down; glutes tight.","Push floor away; no sag.","Calm breathing."],
      subs:[{id:"side_plank",name:"Side Plank",videoQuery:"side plank form"},
            {id:"pallof_press",name:"Pallof Press (Cable)",videoQuery:"pallof press cable form"}] }
  ]},
  { id:"functional_pf", name:"Day 5 — Functional (PF)", exercises:[
    { id:"db_deadlift", name:"Dumbbell Deadlift", sets:4, reps:"8–10", videoQuery:"dumbbell deadlift form",
      cues:["Hinge; flat back.","Bells graze shins; stand tall.","Brace core; lats tight."],
      subs:[{id:"kb_suitcase_deadlift",name:"Suitcase Deadlift (2 DBs)",videoQuery:"suitcase deadlift dumbbell form"},
            {id:"smith_rdl",name:"Smith RDL",videoQuery:"smith machine romanian deadlift form"}] },
    { id:"cable_woodchop", name:"Cable Woodchopper", sets:3, reps:"10–12/side", videoQuery:"cable woodchop form",
      cues:["High‑low or low‑high.","Rotate torso; hips stable.","Arms long; move from core."],
      subs:[{id:"med_ball_slam",name:"Med Ball Slam",videoQuery:"medicine ball slam form"},
            {id:"cable_rotation",name:"Cable Rotation",videoQuery:"cable rotation core exercise form"}] },
    { id:"farmers_carry", name:"Farmer’s Carry (DB)", sets:4, reps:"30–40s", videoQuery:"farmer carry dumbbell form",
      cues:["Heavy bells; shoulders back.","Short, controlled steps.","Brace; don’t lean."],
      subs:[{id:"suitcase_carry",name:"Suitcase Carry (1 DB)",videoQuery:"suitcase carry form"},
            {id:"rack_carry",name:"DB Rack Carry",videoQuery:"dumbbell front rack carry form"}] },
    { id:"db_stepup", name:"Dumbbell Step‑Up", sets:3, reps:"8–12/side", videoQuery:"dumbbell step up form",
      cues:["Full foot on bench; knee over toes.","Push through heel; control down.","Hips square; torso tall."],
      subs:[{id:"smith_split_squat",name:"Smith Bulgarian Split Squat",videoQuery:"smith machine bulgarian split squat form"},
            {id:"leg_press",name:"Leg Press",videoQuery:"leg press machine form"}] },
    { id:"face_pulls_func", name:"Face Pulls (Rope)", sets:3, reps:"12–15", videoQuery:"cable face pull form",
      cues:["Cable above face; pull to nose.","Externally rotate; squeeze mid‑back.","Ribs down."],
      subs:[{id:"rear_delt_fly_machine",name:"Rear‑Delt Fly (Machine)",videoQuery:"rear delt fly machine form"},
            {id:"band_face_pull",name:"Band Face Pull",videoQuery:"band face pull form"}] },
    { id:"pallof_press", name:"Pallof Press (Cable)", sets:3, reps:"10–12/side", videoQuery:"pallof press cable form",
      cues:["Side‑on; handle at sternum.","Press out; resist rotation.","Slow tempo; feet shoulder‑width."],
      subs:[{id:"plank",name:"Plank",videoQuery:"plank proper form"},
            {id:"side_plank",name:"Side Plank",videoQuery:"side plank form"}] }
  ]}
];

function applyTheme(){ const t=(getPrefs().theme||"dark"); document.body.classList.toggle("light", t==="light"); }
function toggleTheme(){ const p=getPrefs(); p.theme=(p.theme==="light")?"dark":"light"; setPrefs(p); applyTheme(); }

function exerciseCard(ex,dateStr){
  const prev=findPreviousFor(ex.id,dateStr);
  const suggest=progressionSuggestion(ex,prev);

  const card=document.createElement("div");
  card.className="card";
  card.innerHTML=`
    <div class="exercise-header">
      <h3>${ex.name}</h3>
      <span class="badge">${ex.sets} × ${ex.reps}</span>
    </div>

    <div class="sub-row">
      <label>Sub:</label>
      <select class="subSelect">
        <option value="">Keep ${ex.name}</option>
        ${(ex.subs||[]).map(s=>`<option value="${s.id}" data-name="${s.name}" data-video="${s.videoQuery}">${s.name}</option>`).join("")}
      </select>
      <a class="videoLink" href="${makeVideoLink(ex.videoQuery)}" target="_blank" rel="noopener">Video</a>
    </div>

    <div class="meta">
      <span>${ex.id.replace(/_/g,'-')}</span>
      <span>${ex.name.toLowerCase().includes("carry") || /s$/.test(ex.reps) ? "Time-based ok" : "Reps-based"}</span>
    </div>

    <p class="cues"><strong>Coaching cues:</strong> ${ex.cues.map(c=>`• ${c}`).join(" ")}</p>

    <div class="sets">
      ${Array.from({length: ex.sets}).map((_,i)=>`
        <div class="col">
          <label>Set ${i+1} — Weight (lb)</label>
          <input type="number" step="0.5" inputmode="decimal" class="weight" data-set="${i}"/>
        </div>
        <div class="col">
          <label>Set ${i+1} — Reps / sec</label>
          <input type="number" step="1" inputmode="numeric" class="reps" data-set="${i}"/>
          <div class="row-inline">
            <button class="timer" data-set="${i}">Timer</button>
            <span class="timerDisplay" data-set="${i}">00:00</span>
            <label style="display:flex;align-items:center;gap:6px;">
              <input type="checkbox" class="done" data-set="${i}" style="width:18px;height:18px;"> Done
            </label>
          </div>
        </div>
      `).join("")}
    </div>

    <hr class="soft"/>
    <div class="prev">${prev ? (`Last: ${prev.date} — ` + prev.sets.map((s,idx)=>`S${idx+1}:${s.w||0}×${s.r||0}`).join(" | ")) : "No previous session found."}</div>
    ${suggest ? `<div class="suggest">${suggest}</div>` : ""}
  `;

  const subSel=$(".subSelect",card);
  const videoA=$(".videoLink",card);
  const title=card.querySelector(".exercise-header h3");
  function applySub(){
    const opt=subSel.selectedOptions[0];
    if(!opt||!opt.value){ title.textContent=ex.name; videoA.href=makeVideoLink(ex.videoQuery); card.dataset.effectiveId=ex.id; return; }
    title.textContent=opt.dataset.name+" (sub)";
    videoA.href=makeVideoLink(opt.dataset.video);
    card.dataset.effectiveId=`${ex.id}__${opt.value}`;
  }
  subSel.addEventListener("change",applySub);
  applySub();

  // timers
  const timers={};
  const timerBtns=$$(".timer",card);
  const displays=$$(".timerDisplay",card);
  function fmt(sec){ const m=String(Math.floor(sec/60)).padStart(2,"0"); const s=String(Math.floor(sec%60)).padStart(2,"0"); return `${m}:${s}`; }
  timerBtns.forEach(btn=>{
    btn.addEventListener("click",()=>{
      const idx=btn.dataset.set;
      const disp=displays.find(d=>d.dataset.set===idx);
      if(!timers[idx]){ timers[idx]={start:Date.now()/1000}; btn.textContent="Stop"; timers[idx].int=setInterval(()=>{ disp.textContent=fmt((Date.now()/1000)-timers[idx].start); },200); }
      else { const sec=Math.round((Date.now()/1000)-timers[idx].start); clearInterval(timers[idx].int); delete timers[idx]; btn.textContent="Timer"; disp.textContent=fmt(sec); const repsInput=card.querySelector(`.reps[data-set="${idx}"]`); if(repsInput) repsInput.value=sec; }
    });
  });

  return card;
}

function buildUI(){
  const sel=$("#daySelect"); sel.innerHTML="";
  DAYS.forEach(d=>{ const opt=document.createElement("option"); opt.value=d.id; opt.textContent=d.name; sel.appendChild(opt); });
  sel.value="functional_pf";
  sel.addEventListener("change",renderWorkout);
  $("#dateInput").value=todayISO();
  $("#exportBtn").addEventListener("click",exportCSV);
  $("#clearAllBtn").addEventListener("click",deleteAllLogs);
  $("#themeToggle").addEventListener("click",toggleTheme);
  $("#saveAll").addEventListener("click",saveAll);
  $("#loadPrevAll").addEventListener("click",loadPrevAll);
}

function renderWorkout(){
  const d=DAYS.find(x=>x.id===$("#daySelect").value);
  const cont=$("#workoutContainer"); cont.innerHTML="";
  const dateStr=$("#dateInput").value||todayISO();
  d.exercises.forEach(ex=>cont.appendChild(exerciseCard(ex,dateStr)));
}

function collectCardData(card){
  const effId=card.dataset.effectiveId || card.querySelector(".meta span").textContent.replace(/-/g,'_');
  const weights=Array.from(card.querySelectorAll(".weight"));
  const reps=Array.from(card.querySelectorAll(".reps"));
  const checks=Array.from(card.querySelectorAll(".done"));
  const sets=weights.map((w,i)=>({ w:w.value?parseFloat(w.value):null, r:reps[i].value?parseInt(reps[i].value):null, d:checks[i].checked||false }));
  return {effId, sets};
}

function saveAll(){
  const dateKey=$("#dateInput").value||todayISO();
  const logs=getLogs(); logs[dateKey]=logs[dateKey]||{};
  $$(".card").forEach(card=>{ const {effId,sets}=collectCardData(card); logs[dateKey][effId]=sets; });
  setLogs(logs); alert("Saved all exercises for "+dateKey);
}

function loadPrevAll(){
  const dateKey=$("#dateInput").value||todayISO();
  $$(".card").forEach(card=>{
    const effId=card.dataset.effectiveId || "";
    let prev=findPreviousFor(effId,dateKey) || findPreviousFor(effId.split("__")[0],dateKey);
    if(!prev) return;
    const weights=Array.from(card.querySelectorAll(".weight"));
    const reps=Array.from(card.querySelectorAll(".reps"));
    const checks=Array.from(card.querySelectorAll(".done"));
    prev.sets.forEach((s,i)=>{ if(weights[i]) weights[i].value=(s.w??""); if(reps[i]) reps[i].value=(s.r??""); if(checks[i]) checks[i].checked=!!s.d; });
  });
}

function exportCSV(){
  const logs=getLogs();
  let rows=[["date","exercise_id","set_index","weight_lbs","reps_or_sec","done"]];
  Object.keys(logs).sort().forEach(date=>{
    const per=logs[date];
    Object.keys(per).forEach(exId=>{
      per[exId].forEach((s,idx)=>rows.push([date,exId,idx+1,s.w??"",s.r??"",s.d?"yes":"no"]));
    });
  });
  const csv=rows.map(r=>r.map(x=>(typeof x==="string"&&x.includes(","))?`"${x.replace(/"/g,'""')}"`:x).join(",")).join("\\n");
  const blob=new Blob([csv],{type:"text/csv"}); const url=URL.createObjectURL(blob);
  const a=document.createElement("a"); a.href=url; a.download="pf_coach_logs.csv"; a.click(); URL.revokeObjectURL(url);
}

function deleteAllLogs(){
  if(!confirm("Delete ALL saved logs on this device?")) return;
  localStorage.removeItem(STORAGE_KEY); alert("All logs deleted.");
}

document.addEventListener("DOMContentLoaded",()=>{
  const prefs=getPrefs();
  document.body.classList.toggle("light", (prefs.theme||"dark")==="light");
  buildUI();
  renderWorkout();
});
