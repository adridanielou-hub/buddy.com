import { useState, useReducer, useEffect, useRef, useCallback } from "react";

// ─── TOKENS ───────────────────────────────────────────────────────────────────
const P="#7B6CF6",PL="#EDE9FF",PD="#5548C8";
const BG="#F7F5FF",SURF="#FFFFFF",BRD="#E4DCFF";
const TX="#1E1640",MUT="#8B82B0",LIG="#C0B8E0";
const SUC="#22C9A0",DNG="#F45A5A",WRN="#F4A23A";
const AVATARS=["🐣","🐥","🦋","🦄","⭐","🐉","🦊","🤖","👾"];
const DAYS=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
const DSHORT=["L","Ma","Me","J","V","S","D"];
const CAL_C={
  sport:    {bg:"#E0FBF4",bd:"#22C9A0",tx:"#0F6E56"},
  cours:    {bg:"#E6F1FB",bd:"#378ADD",tx:"#185FA5"},
  revisions:{bg:"#FFF4E0",bd:"#F4A23A",tx:"#854F0B"},
  bien:     {bg:"#EDE9FF",bd:"#7B6CF6",tx:"#5548C8"},
  perso:    {bg:"#FBEAF0",bd:"#D4537E",tx:"#993556"},
  repas:    {bg:"#F1EFE8",bd:"#888780",tx:"#5F5E5A"},
  sommeil:  {bg:"#E8E0FF",bd:"#534AB7",tx:"#3C3489"},
};
const CAT_LBL={sport:"🏃 Sport",bien:"🧘 Bien-être",dev:"📚 Révisions",cours:"🎓 Cours",perso:"🎮 Perso",autre:"✏️ Autre"};

// ─── XP TABLE ────────────────────────────────────────────────────────────────
const XP_TABLE={
  sport:    {base:50,perMin:0.5},
  revisions:{base:30,perMin:0.4},
  cours:    {base:20,perMin:0.2},
  bien:     {base:25,perMin:0.3},
  perso:    {base:10,perMin:0.1},
  repas:    {base:5, perMin:0},
};
const calcXP=(type,dur)=>{const t=XP_TABLE[type]||{base:10,perMin:0};return Math.round(t.base+t.perMin*dur);};

// ─── ACTIVITY DETAIL FIELDS ───────────────────────────────────────────────────
const SPORT_FIELDS={
  running:    [{k:"distance",l:"Distance (km)",t:"number",ph:"5.2"},{k:"duree",l:"Durée réelle (min)",t:"number",ph:"30"},{k:"ressenti",l:"Ressenti",t:"select",opts:["Facile","Moyen","Difficile","Épuisant"]}],
  musculation:[{k:"exercices",l:"Exercices réalisés",t:"text",ph:"Squat, développé couché..."},{k:"series",l:"Séries",t:"number",ph:"3"},{k:"ressenti",l:"Ressenti",t:"select",opts:["Facile","Moyen","Difficile","Épuisant"]}],
  natation:   [{k:"distance",l:"Distance (m)",t:"number",ph:"1000"},{k:"duree",l:"Durée réelle (min)",t:"number",ph:"40"},{k:"ressenti",l:"Ressenti",t:"select",opts:["Facile","Moyen","Difficile","Épuisant"]}],
  velo:       [{k:"distance",l:"Distance (km)",t:"number",ph:"25"},{k:"duree",l:"Durée réelle (min)",t:"number",ph:"60"},{k:"denivele",l:"Dénivelé (m)",t:"number",ph:"200"},{k:"ressenti",l:"Ressenti",t:"select",opts:["Facile","Moyen","Difficile","Épuisant"]}],
  yoga:       [{k:"duree",l:"Durée réelle (min)",t:"number",ph:"45"},{k:"focus",l:"Focus de la séance",t:"text",ph:"Assouplissement, respiration..."},{k:"ressenti",l:"Ressenti",t:"select",opts:["Reposant","Neutre","Intense","Très bien"]}],
  collectif:  [{k:"sport",l:"Sport pratiqué",t:"text",ph:"Football, basketball..."},{k:"duree",l:"Durée (min)",t:"number",ph:"90"},{k:"resultat",l:"Résultat",t:"text",ph:"Victoire 3-1..."},{k:"ressenti",l:"Ressenti",t:"select",opts:["Facile","Moyen","Difficile","Épuisant"]}],
  default:    [{k:"duree",l:"Durée réelle (min)",t:"number",ph:"60"},{k:"ressenti",l:"Ressenti",t:"select",opts:["Facile","Moyen","Difficile","Épuisant"]}],
};
function getFields(cat,title,sportType){
  if(cat==="sport"){const t=sportType||"default";return SPORT_FIELDS[t]||SPORT_FIELDS.default;}
  if(cat==="revisions")return[{k:"sujets",l:"Sujets travaillés",t:"textarea",ph:"Mathématiques - dérivées\nPhysique - optique..."},{k:"duree",l:"Durée réelle (min)",t:"number",ph:"90"},{k:"efficacite",l:"Efficacité",t:"select",opts:["Très productive","Productive","Moyenne","Peu productive"]}];
  if(cat==="cours")return[{k:"matieres",l:"Matières du jour",t:"text",ph:"Maths, Physique..."},{k:"comprehension",l:"Compréhension",t:"select",opts:["Excellente","Bonne","Moyenne","À retravailler"]}];
  if(cat==="bien"){
    const tl=title.toLowerCase();
    if(tl.includes("méditation")||tl.includes("meditation"))return[{k:"duree",l:"Durée (min)",t:"number",ph:"15"},{k:"technique",l:"Type",t:"text",ph:"Pleine conscience..."},{k:"etat",l:"État après",t:"select",opts:["Très détendu","Calme","Neutre","Difficile"]}];
    if(tl.includes("journal")||tl.includes("réflexion"))return[{k:"reflexion",l:"Réflexion du soir",t:"textarea",ph:"Comment s'est passée ta journée ?"},{k:"gratitude",l:"3 choses positives",t:"textarea",ph:"1. ...\n2. ...\n3. ..."}];
    return[{k:"activite",l:"Activité réalisée",t:"text",ph:"Étirements, promenade..."},{k:"duree",l:"Durée (min)",t:"number",ph:"20"},{k:"etat",l:"État après",t:"select",opts:["Très bien","Bien","Neutre","Fatigué"]}];
  }
  return[{k:"notes",l:"Notes",t:"textarea",ph:"Quelque chose à noter ?"}];
}

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
function createNotif(title,msg,type="info"){
  return{id:Date.now()+"_"+Math.random().toString(36).slice(2),title,msg,type,ts:Date.now(),read:false};
}
// Generate activity reminder notifications based on current time vs today's schedule
function getActivityReminders(calendar){
  if(!calendar)return[];
  const today=getTodayDayName();
  const events=calendar.schedule?.[today]||[];
  const now=new Date();
  const nowMin=now.getHours()*60+now.getMinutes();
  return events.filter(ev=>{
    if(!["sport","revisions","cours","bien"].includes(ev.type))return false;
    const st=toMin(ev.time);
    // Notify if event starts within 10 min ahead or is currently happening
    return(st>nowMin&&st<=nowMin+10)||(st<=nowMin&&st+ev.duration>nowMin);
  }).map(ev=>{
    const st=toMin(ev.time);
    const ongoing=st<=nowMin&&st+ev.duration>nowMin;
    const msgs={
      sport:ongoing?`C'est l'heure de ta séance de sport ! 💪 Go !`:`Ta séance de sport commence dans quelques minutes. Prépare-toi ! 🏃`,
      revisions:ongoing?`Tu devrais être en train de réviser. Concentre-toi ! 📚`:`Tes révisions commencent bientôt. Prépare ton espace de travail 📖`,
      cours:ongoing?`Tu es en cours ! Bonne concentration 🎓`:`Tes cours commencent dans quelques minutes 🎓`,
      bien:ongoing?`Moment de prendre soin de toi 🧘`:`Ton moment bien-être arrive. Prends une pause 🌿`,
    };
    return createNotif(
      ongoing?"🔴 En cours maintenant":"⏰ Bientôt",
      msgs[ev.type]||`${ev.emoji} ${ev.title} ${ongoing?"en cours":"bientôt"}`,
      ongoing?"urgent":"reminder"
    );
  });
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
const hp=pw=>{let h=0;for(let i=0;i<pw.length;i++)h=(Math.imul(31,h)+pw.charCodeAt(i))|0;return String(h);};
const authDB=()=>{try{return JSON.parse(localStorage.getItem("buddy_auth")||"{}");}catch{return{};}};
function authRegister(email,pw,name){const db=authDB();if(db[email])return{ok:false,err:"Email déjà utilisé."};db[email]={hash:hp(pw),name};localStorage.setItem("buddy_auth",JSON.stringify(db));return{ok:true};}
function authLogin(email,pw){const db=authDB();const u=db[email];if(!u)return{ok:false,err:"Aucun compte avec cet email."};if(u.hash!==hp(pw))return{ok:false,err:"Mot de passe incorrect."};return{ok:true,name:u.name};}
function authDelete(email){const db=authDB();delete db[email];localStorage.setItem("buddy_auth",JSON.stringify(db));localStorage.removeItem(`bdata_${email}`);}
const saveUD=(e,d)=>localStorage.setItem(`bdata_${e}`,JSON.stringify(d));
const loadUD=e=>{try{return JSON.parse(localStorage.getItem(`bdata_${e}`));}catch{return null;}};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function toMin(t){const[h,m]=t.split(":").map(Number);return h*60+m;}
function minToTime(m){const h=Math.floor(m/60)%24,mm=m%60;return`${String(h).padStart(2,"0")}:${String(mm).padStart(2,"0")}`;}
function mk(min,dur,title,type,emoji){return{time:minToTime(min),duration:dur,title,type,emoji};}
function getTodayDayName(){const map=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];return map[new Date().getDay()];}
function getTodayIdx(){return DAYS.indexOf(getTodayDayName());}
function spreadDays(freq,excluded=[]){
  const all=[0,1,2,3,4,5,6];
  const pool=all.filter(d=>!excluded.includes(d));
  const src=pool.length>=freq?pool:all;
  const step=Math.max(1,Math.floor(src.length/freq));
  return Array.from({length:Math.min(freq,src.length)},(_,i)=>src[(i*step)%src.length]);
}
function parseCours(text,day){
  if(!text?.trim())return[];
  const short=day.slice(0,3).toLowerCase();
  return text.split("\n").flatMap(line=>{
    if(!line.toLowerCase().includes(short)&&!line.toLowerCase().includes(day.toLowerCase()))return[];
    const rx=/(\d{1,2})[hH:]?(\d{0,2})\s*[-–à]\s*(\d{1,2})[hH:]?(\d{0,2})/g;
    const slots=[];let m;
    while((m=rx.exec(line))!==null){
      const s=+m[1]*60+(+m[2]||0),e=+m[3]*60+(+m[4]||0);
      if(e>s)slots.push({start:s,dur:e-s});
    }
    return slots;
  }).sort((a,b)=>a.start-b.start);
}

// ─── CALENDAR GENERATOR ───────────────────────────────────────────────────────
function buildCalendar(profile){
  const{
    wakeupTime="07:30",sleepTime="23:00",
    sports=[],sportFrequency=3,sportDuration=60,
    coursDays=[],coursHours="",
    revisionDays=[],revisionsHoursPerDay=2,
    chronotype="neutre",name="toi",
    specialRequests="",
    sportSchedule={},    // {running:"18h",velo:"09h",...}
    activityDurations={},// {velo:90,...}
  }=profile;

  const noSport=sports.includes("aucun")||sports.length===0;
  const sportDayIdxs=noSport?[]:spreadDays(sportFrequency,coursDays.map(Number));
  const[wH,wM]=wakeupTime.split(":").map(Number);
  const[sH,sM]=sleepTime.split(":").map(Number);
  const sleepMin=sH*60+sM;
  const wakeMin=wH*60+wM;

  const schedule={};

  DAYS.forEach((day,idx)=>{
    const evts=[];
    let c=wakeMin;

    // Réveil
    evts.push(mk(c,30,"Réveil & petit-déjeuner","repas","🌅"));
    c+=30;

    const slots=parseCours(coursHours,day);
    const hasCours=slots.length>0||coursDays.includes(String(idx));
    let lunchPlaced=false;

    if(slots.length>0){
      slots.forEach((sl,si)=>{
        if(sl.start>c+20)evts.push(mk(c,Math.min(sl.start-c,60),"Temps libre","perso","☕"));

        // Try to place lunch if there's a gap before this slot and it's lunchtime
        if(!lunchPlaced&&sl.start>=11*60+30&&sl.start<=14*60){
          const prev=si>0?slots[si-1]:null;
          const prevEnd=prev?prev.start+prev.dur:c;
          const gap=sl.start-prevEnd;
          if(gap>=45){evts.push(mk(Math.max(prevEnd,11*60+30),45,"Déjeuner","repas","🍽️"));lunchPlaced=true;}
        }

        evts.push(mk(sl.start,sl.dur,"Cours","cours","🎓"));
        c=sl.start+sl.dur;

        // Lunch after last slot if before 14h
        if(!lunchPlaced&&si===slots.length-1&&c<=14*60){
          evts.push(mk(c,45,"Déjeuner","repas","🍽️"));lunchPlaced=true;c+=45;
        }
      });
      // If courses spanned over noon without a gap but end before 14h
      if(!lunchPlaced&&c<=14*60){
        evts.push(mk(c,45,"Déjeuner","repas","🍽️"));lunchPlaced=true;c+=45;
      }
    } else if(coursDays.includes(String(idx))){
      const cs=c+30;
      evts.push(mk(cs,180,"Cours / Travail","cours","🎓"));c=cs+180;
      if(!lunchPlaced&&c<=14*60){evts.push(mk(c,45,"Déjeuner","repas","🍽️"));lunchPlaced=true;c+=45;}
    } else {
      evts.push(mk(12*60,45,"Déjeuner","repas","🍽️"));lunchPlaced=true;
    }

    // Sync cursor
    {const last=evts[evts.length-1];const le=toMin(last.time)+last.duration;if(le>c)c=le;}

    // ── REVISIONS — split morning + afternoon ─────────────────────────────────
    const canRev=revisionDays.length===0||revisionDays.includes(day);
    const revTotalMin=canRev&&idx<5?revisionsHoursPerDay*60:0;

    if(revTotalMin>0){
      // Morning block: before lunch or before cours if available
      const firstCours=slots[0]?.start||9*60;
      const morningEnd=hasCours?firstCours:12*60;
      const morningAvail=Math.max(0,morningEnd-(wakeMin+30+15)); // after breakfast+buffer
      const morningBlock=Math.min(Math.floor(revTotalMin/2),Math.min(morningAvail,90));

      if(morningBlock>=30&&!hasCours){
        // Place morning rev block right after breakfast
        const mrt=wakeMin+30+15; // 15min after breakfast
        evts.push(mk(mrt,morningBlock,"Révisions — matin","revisions","📖"));
      }

      // Afternoon block
      const aftRevMin=morningBlock>=30?revTotalMin-morningBlock:revTotalMin;
      const aftStart=Math.max(c,chronotype==="soir"?17*60:14*60);
      if(aftRevMin>0){
        let rem=aftRevMin,t=aftStart,b=0;
        while(rem>0&&t+Math.min(rem,90)<sleepMin-90&&b<4){
          const dur=Math.min(rem,90);b++;
          evts.push(mk(t,dur,b===1&&morningBlock<30?"Révisions":"Révisions — après-midi","revisions","📚"));
          t+=dur+20;rem-=dur;
        }
        c=aftStart+aftRevMin+20;
      }
    }

    // ── SPORT ─────────────────────────────────────────────────────────────────
    if(sportDayIdxs.includes(idx)&&!noSport){
      const mainSport=sports.find(s=>!["aucun","autre"].includes(s))||sports[0]||"sport";
      const dur=activityDurations?.[mainSport]||sportDuration;
      const emoji={running:"🏃",musculation:"💪",natation:"🏊",velo:"🚴",yoga:"🧘",collectif:"⚽","arts-martiaux":"🥋"}[mainSport]||"🏃";
      const label={running:"Course à pied",musculation:"Musculation",natation:"Natation",velo:"Vélo",yoga:"Yoga",collectif:"Sport collectif","arts-martiaux":"Arts martiaux"}[mainSport]||"Sport";

      // Use specified schedule time if provided
      let st;
      if(sportSchedule?.[mainSport]){
        const sp=sportSchedule[mainSport];
        const[sh,sm2]=(sp.includes("h")?sp.replace("h",":")+"00":sp).split(":").map(Number);
        st=sh*60+(sm2||0);
      } else {
        const pref=chronotype==="matin"?Math.max(c,7*60):Math.max(c,17*60);
        st=Math.min(pref,19*60);
      }
      if(st+dur<sleepMin-60)evts.push(mk(st,dur,label,"sport",emoji));
    }

    // ── BIEN-ÊTRE complémentaires ─────────────────────────────────────────────
    // Morning meditation (short, before cours or right after breakfast)
    const hasMed=evts.some(e=>e.title.toLowerCase().includes("méditat"));
    if(!hasMed){
      const mt=wakeMin+35;
      const next=evts.filter(e=>toMin(e.time)>mt).sort((a,b)=>toMin(a.time)-toMin(b.time))[0];
      const avail=next?toMin(next.time)-mt:60;
      if(avail>=15&&mt+15<12*60)evts.push(mk(mt,15,"Méditation matinale","bien","🧘"));
    }
    // Evening journaling
    const hasJournal=evts.some(e=>e.title.toLowerCase().includes("journal"));
    if(!hasJournal&&idx<5){
      const jt=sleepMin-50;
      if(jt>c&&jt+15<sleepMin)evts.push(mk(jt,20,"Journaling du soir","bien","✍️"));
    }

    // Dîner
    const dinnerT=Math.max(c,19*60);
    if(dinnerT+45<sleepMin-30)evts.push(mk(dinnerT,45,"Dîner","repas","🍽️"));

    // Routine soir
    evts.push(mk(sleepMin-25,20,"Routine du soir","bien","🌙"));

    evts.sort((a,b)=>a.time.localeCompare(b.time));
    schedule[day]=evts;
  });

  const sportDayNames=sportDayIdxs.map(i=>DSHORT[i]).join(", ");
  const revDays=revisionDays.length>0?revisionDays.join(", "):"chaque jour de semaine";
  const splitNote=revisionsHoursPerDay>=2?" Réparties en blocs matin + après-midi.":"";
  const specialNote=specialRequests?` Note : ${specialRequests.slice(0,80)}.`:"";
  return{
    schedule,
    summary:`Planning créé pour ${name}. Sport : ${noSport?"aucun":sportDayNames}. Révisions : ${revDays}.${splitNote}${specialNote}`,
    tips:[
      chronotype==="matin"?"Profite de tes matins pour les révisions exigeantes — c'est là que ta concentration est au pic.":chronotype==="soir"?"Ton énergie est max en soirée. Garde les révisions complexes pour après 18h.":"Alterne bien-être le matin et travail intellectuel l'après-midi.",
      noSport?"Intègre 20 min de marche quotidienne pour booster ta concentration.":"Tes séances sont espacées pour favoriser la récupération.",
      "La méditation matinale améliore la concentration jusqu'à 4h après la séance.",
    ],
  };
}

function calEventToTask(ev,profile,id){
  const actionable=["sport","revisions","cours","bien"];
  if(!actionable.includes(ev.type))return null;
  const xp=calcXP(ev.type,ev.duration);
  const mainSport=profile?.sports?.find(s=>!["aucun","autre"].includes(s))||"default";
  return{id,title:ev.title,cat:ev.type==="revisions"?"dev":ev.type,xp,done:false,fromCalendar:true,calTime:ev.time,calDuration:ev.duration,sportType:ev.type==="sport"?mainSport:null,emoji:ev.emoji};
}

// ─── GAME REDUCER ─────────────────────────────────────────────────────────────
const makeInit=(name="Alex")=>({
  name,face:"🐣",level:1,xp:0,maxXp:100,streak:0,
  // FIX: moodLog indexed by real day of week (0=Mon...6=Sun)
  moodLog:[0,0,0,0,0,0,0],
  history:[],nextId:1,tasks:[],
  badges:[
    {icon:"🔥",name:"Régularité",  cond:"7 jours de streak",   unlocked:false},
    {icon:"🏃",name:"Sportif",     cond:"5 séances sport",      unlocked:false},
    {icon:"📚",name:"Lecteur",     cond:"100 pages lues",       unlocked:false},
    {icon:"⭐",name:"Expert",      cond:"Atteindre Niv. 5",     unlocked:false},
    {icon:"🧘",name:"Zen",         cond:"30 séances bien-être", unlocked:false},
    {icon:"🌙",name:"Noctambule",  cond:"10 réflexions soir",   unlocked:false},
    {icon:"💎",name:"Diamant",     cond:"500 XP total",         unlocked:false},
    {icon:"🎯",name:"Précision",   cond:"10 tâches parfaites",  unlocked:false},
    {icon:"🤝",name:"Social",      cond:"Inviter un ami",       unlocked:false},
  ],
  challenges:[
    {name:"Semaine sportive",   icon:"🏃",total:3,done:0,xpReward:150,cat:"sport"},
    {name:"Matin productif",    icon:"🌅",total:5,done:0,xpReward:100,cat:"dev"},
    {name:"Bien-être quotidien",icon:"🧘",total:7,done:0,xpReward:200,cat:"bien"},
  ],
  modal:null,onboardingDone:false,userProfile:null,calendar:null,
  lastTaskDate:null,
  notifications:[], // [{id,title,msg,type,ts,read}]
  activeNotif:null, // currently shown popup notif
});

function gameReducer(s,a){
  switch(a.type){
    case"COMPLETE_TASK":{
      const t=s.tasks.find(x=>x.id===a.id);if(!t||t.done)return s;
      const tasks=s.tasks.map(x=>x.id===a.id?{...x,done:true,details:a.details||null}:x);
      let xp=s.xp+t.xp,level=s.level,maxXp=s.maxXp,face=s.face,lvl=false;
      if(xp>=maxXp){level++;xp-=maxXp;maxXp=Math.round(maxXp*1.3);face=AVATARS[Math.min(level-1,AVATARS.length-1)];lvl=true;}
      const cum=xp+(level-1)*300;
      const badges=s.badges.map((b,i)=>({...b,unlocked:b.unlocked||(i===6&&cum>=500)||(i===3&&level>=5)}));
      const challenges=s.challenges.map(c=>c.cat===t.cat&&c.done<c.total?{...c,done:c.done+1}:c);
      const history=[{text:`${t.emoji||"✅"} ${t.title}`,xp:t.xp,details:a.details||null},...s.history.slice(0,9)];
      const modal=lvl?{icon:"🎊",title:`Niveau ${level} !`,sub:"Buddy a évolué !",badge:"✨ Nouveau niveau"}:{icon:"🎉",title:"Activité complétée !",sub:`${t.title} — +${t.xp} XP !`,badge:`+${t.xp} XP`};
      return{...s,tasks,xp,level,maxXp,face,badges,challenges,history,modal};
    }
    case"ADD_TASK":return{...s,nextId:s.nextId+1,tasks:[...s.tasks,{id:s.nextId,done:false,...a.task}]};
    case"SET_TODAY_TASKS":return{...s,tasks:a.tasks,nextId:a.nextId,lastTaskDate:a.date};
    case"SET_MOOD":{
      // FIX: store mood at today's real index (0=Mon...6=Sun)
      const ml=[...s.moodLog];
      ml[getTodayIdx()]=a.val;
      return{...s,moodLog:ml};
    }
    case"SET_PROFILE":return{...s,name:a.name||s.name,face:a.face||s.face};
    case"FINISH_OB":return{...s,onboardingDone:true,userProfile:a.profile,name:a.name||s.name};
    case"SET_CAL":return{...s,calendar:a.calendar};
    case"SHOW_MODAL":return{...s,modal:a.data};
    case"CLOSE_MODAL":return{...s,modal:null};
    case"ADD_NOTIF":return{...s,notifications:[a.notif,...s.notifications].slice(0,30)};
    case"MARK_NOTIFS_READ":return{...s,notifications:s.notifications.map(n=>({...n,read:true}))};
    case"SET_ACTIVE_NOTIF":return{...s,activeNotif:a.notif};
    case"CLEAR_ACTIVE_NOTIF":return{...s,activeNotif:null};
    default:return s;
  }
}

// ─── SHARED UI ────────────────────────────────────────────────────────────────
const card={background:SURF,borderRadius:16,padding:"14px 16px",border:`1px solid ${BRD}`,marginBottom:10};
const cardSm={background:SURF,borderRadius:12,padding:"12px 14px",border:`1px solid ${BRD}`,marginBottom:8};
const sLbl={fontSize:11,fontWeight:700,color:MUT,letterSpacing:"0.8px",marginBottom:10};
function XpBar({xp,maxXp}){return<div><div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:MUT,marginBottom:4}}><span>XP</span><span>{xp}/{maxXp}</span></div><div style={{background:PL,borderRadius:6,height:8,overflow:"hidden"}}><div style={{background:P,height:"100%",borderRadius:6,width:`${Math.round((xp/maxXp)*100)}%`,transition:"width .5s"}}/></div></div>;}
function Tag({cat}){const M={sport:{bg:"#E0FBF4",t:"#0F6E56"},bien:{bg:PL,t:PD},dev:{bg:"#FFF4E0",t:"#854F0B"},cours:{bg:"#E6F1FB",t:"#185FA5"},perso:{bg:"#FBEAF0",t:"#993556"},autre:{bg:"#F1EFE8",t:"#5F5E5A"}};const c=M[cat]||M.autre;return<span style={{fontSize:10,padding:"2px 8px",borderRadius:8,fontWeight:700,background:c.bg,color:c.t}}>{CAT_LBL[cat]||cat}</span>;}
function Toggle({on,onToggle}){return<div onClick={onToggle} style={{width:36,height:20,borderRadius:10,background:on?P:"#DDD",position:"relative",cursor:"pointer",transition:"background .2s",flexShrink:0}}><div style={{position:"absolute",top:3,left:on?19:3,width:14,height:14,borderRadius:"50%",background:"#fff",transition:"left .2s"}}/></div>;}

function GameModal({data,onClose}){
  if(!data)return null;
  return<div onClick={onClose} style={{position:"absolute",inset:0,background:"rgba(30,22,64,.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:50}}><div onClick={e=>e.stopPropagation()} style={{background:SURF,borderRadius:24,padding:"28px 24px",textAlign:"center",width:290}}><div style={{fontSize:52}}>{data.icon}</div><div style={{fontSize:18,fontWeight:800,color:TX,marginTop:10}}>{data.title}</div><div style={{fontSize:13,color:MUT,marginTop:4,lineHeight:1.5}}>{data.sub}</div><div style={{display:"inline-block",background:PL,color:PD,fontSize:13,fontWeight:700,padding:"5px 16px",borderRadius:20,marginTop:10}}>{data.badge}</div><button onClick={onClose} style={{marginTop:16,background:P,color:"#fff",border:"none",padding:"12px 0",borderRadius:14,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%"}}>Super !</button></div></div>;
}

// Active notification popup (urgent activity reminder)
function ActiveNotifPopup({notif,onClose}){
  if(!notif)return null;
  const isUrgent=notif.type==="urgent";
  return(
    <div style={{position:"absolute",top:70,left:12,right:12,zIndex:60}}>
      <div style={{background:isUrgent?"#FFF0F0":PL,border:`1.5px solid ${isUrgent?DNG:P}`,borderRadius:16,padding:"14px 16px",boxShadow:"0 4px 20px rgba(30,22,64,.15)"}}>
        <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
          <div style={{fontSize:24,flexShrink:0}}>{isUrgent?"🔴":"⏰"}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:800,color:isUrgent?DNG:PD,marginBottom:3}}>{notif.title}</div>
            <div style={{fontSize:12,color:TX,lineHeight:1.5}}>{notif.msg}</div>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:18,cursor:"pointer",color:MUT,padding:0,flexShrink:0}}>✕</button>
        </div>
      </div>
    </div>
  );
}

// Notification panel
function NotifPanel({notifs,onClose}){
  const fmt=ts=>{const d=new Date(ts);return`${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`;};
  return(
    <div style={{position:"absolute",top:60,right:12,width:300,zIndex:70,background:SURF,borderRadius:16,border:`1px solid ${BRD}`,overflow:"hidden",boxShadow:"0 4px 20px rgba(30,22,64,.12)"}}>
      <div style={{padding:"12px 14px",borderBottom:`1px solid ${BRD}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div style={{fontSize:13,fontWeight:800,color:TX}}>Notifications</div>
        <button onClick={onClose} style={{background:"none",border:"none",fontSize:16,cursor:"pointer",color:MUT}}>✕</button>
      </div>
      <div style={{maxHeight:360,overflowY:"auto"}}>
        {notifs.length===0?<div style={{padding:"20px 14px",textAlign:"center",fontSize:13,color:MUT}}>Aucune notification</div>
          :notifs.map(n=>(
            <div key={n.id} style={{padding:"10px 14px",borderBottom:`1px solid ${BRD}`,background:n.read?"transparent":"#F8F6FF",display:"flex",gap:10}}>
              <div style={{fontSize:18,flexShrink:0}}>{n.type==="urgent"?"🔴":n.type==="reminder"?"⏰":"💬"}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:700,color:TX}}>{n.title}</div>
                <div style={{fontSize:11,color:MUT,lineHeight:1.4,marginTop:2}}>{n.msg}</div>
                <div style={{fontSize:10,color:LIG,marginTop:3}}>{fmt(n.ts)}</div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

function ActivityDetailModal({task,onClose,onComplete}){
  const fields=getFields(task.cat,task.title,task.sportType);
  const[vals,setVals]=useState({});
  const set=(k,v)=>setVals(p=>({...p,[k]:v}));
  return(
    <div style={{position:"absolute",inset:0,background:"rgba(30,22,64,.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:60,padding:"0 16px"}}>
      <div style={{background:SURF,borderRadius:20,padding:"22px 20px",width:"100%",maxWidth:360,maxHeight:"85vh",overflowY:"auto"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:18}}>
          <span style={{fontSize:28}}>{task.emoji}</span>
          <div><div style={{fontSize:16,fontWeight:800,color:TX}}>{task.title}</div><div style={{fontSize:11,color:MUT}}>Renseigne les détails · <span style={{color:P,fontWeight:700}}>+{task.xp} XP</span></div></div>
        </div>
        {fields.map(f=>(
          <div key={f.k} style={{marginBottom:12}}>
            <div style={{fontSize:11,fontWeight:700,color:MUT,letterSpacing:".5px",marginBottom:5}}>{f.l.toUpperCase()}</div>
            {f.t==="select"?<select value={vals[f.k]||""} onChange={e=>set(f.k,e.target.value)} style={{width:"100%",padding:"9px 12px",borderRadius:10,border:`1.5px solid ${BRD}`,fontSize:13,color:TX,background:SURF,outline:"none"}}><option value="">Choisir...</option>{f.opts.map(o=><option key={o} value={o}>{o}</option>)}</select>
              :f.t==="textarea"?<textarea value={vals[f.k]||""} onChange={e=>set(f.k,e.target.value)} placeholder={f.ph} rows={3} style={{width:"100%",padding:"9px 12px",borderRadius:10,border:`1.5px solid ${BRD}`,fontSize:13,color:TX,background:SURF,outline:"none",resize:"vertical",fontFamily:"inherit",boxSizing:"border-box"}}/>
              :<input type={f.t} value={vals[f.k]||""} onChange={e=>set(f.k,e.target.value)} placeholder={f.ph} style={{width:"100%",padding:"9px 12px",borderRadius:10,border:`1.5px solid ${BRD}`,fontSize:13,color:TX,background:SURF,outline:"none",boxSizing:"border-box"}}/>}
          </div>
        ))}
        <button onClick={()=>onComplete(task.id,vals)} style={{background:P,color:"#fff",border:"none",padding:"12px 0",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginTop:4}}>Valider l'activité 🎉</button>
        <button onClick={onClose} style={{background:"none",border:"none",color:MUT,fontSize:13,cursor:"pointer",width:"100%",marginTop:8,textDecoration:"underline"}}>Annuler</button>
      </div>
    </div>
  );
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
function AuthForm({onSuccess,initialMode="login"}){
  const[mode,setMode]=useState(initialMode);
  const[email,setEmail]=useState("");const[pw,setPw]=useState("");const[pwc,setPwc]=useState("");const[name,setName]=useState("");const[err,setErr]=useState("");const[busy,setBusy]=useState(false);const[showPw,setShowPw]=useState(false);
  const sw=m=>{setMode(m);setErr("");setPw("");setPwc("");};
  const ok=()=>{
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setErr("Email invalide.");return false;}
    if(pw.length<6){setErr("Mot de passe : 6 car. minimum.");return false;}
    if(mode==="register"){if(!name.trim()){setErr("Entre ton prénom.");return false;}if(pw!==pwc){setErr("Mots de passe différents.");return false;}}
    return true;
  };
  const sub=()=>{setErr("");if(!ok())return;setBusy(true);setTimeout(()=>{
    if(mode==="register"){const r=authRegister(email.trim().toLowerCase(),pw,name.trim());setBusy(false);if(!r.ok){setErr(r.err);return;}onSuccess(email.trim().toLowerCase(),name.trim(),true);}
    else{const r=authLogin(email.trim().toLowerCase(),pw);setBusy(false);if(!r.ok){setErr(r.err);return;}onSuccess(email.trim().toLowerCase(),r.name,false);}
  },400);};
  const inp={width:"100%",padding:"10px 12px",borderRadius:10,border:`1.5px solid ${BRD}`,fontSize:13,color:TX,background:SURF,outline:"none",boxSizing:"border-box",fontFamily:"inherit",marginBottom:12};
  const lbl={fontSize:11,fontWeight:700,color:MUT,letterSpacing:".6px",marginBottom:5,display:"block"};
  return(
    <div style={{background:SURF,borderRadius:20,padding:"22px 20px",border:`1px solid ${BRD}`}}>
      <div style={{fontSize:17,fontWeight:800,color:TX,marginBottom:3}}>{mode==="login"?"Connexion":"Créer un compte"}</div>
      <div style={{fontSize:12,color:MUT,marginBottom:16}}>{mode==="login"?"Content de te revoir 👋":"Rejoins Buddy !"}</div>
      {mode==="register"&&<><span style={lbl}>PRÉNOM</span><input type="text" placeholder="Alex" value={name} onChange={e=>setName(e.target.value)} style={inp}/></>}
      <span style={lbl}>EMAIL</span><input type="email" placeholder="ton@email.com" value={email} onChange={e=>setEmail(e.target.value)} style={inp} onKeyDown={e=>e.key==="Enter"&&sub()}/>
      <span style={lbl}>MOT DE PASSE</span>
      <div style={{position:"relative",marginBottom:mode==="register"?12:0}}><input type={showPw?"text":"password"} placeholder="••••••••" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sub()} style={{...inp,marginBottom:0,paddingRight:38}}/><button onClick={()=>setShowPw(v=>!v)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",fontSize:15,color:MUT}}>{showPw?"🙈":"👁"}</button></div>
      {mode==="register"&&<><span style={{...lbl,marginTop:12}}>CONFIRMER</span><input type={showPw?"text":"password"} placeholder="••••••••" value={pwc} onChange={e=>setPwc(e.target.value)} style={inp}/></>}
      {err&&<div style={{background:"#FFF0F0",border:"1px solid #F45A5A44",borderRadius:10,padding:"8px 12px",fontSize:12,color:DNG,marginBottom:12}}>⚠️ {err}</div>}
      <button onClick={sub} disabled={busy} style={{background:P,color:"#fff",border:"none",padding:"12px 0",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",opacity:busy?0.7:1,marginTop:8}}>{busy?"Chargement...":mode==="login"?"Se connecter":"Créer mon compte"}</button>
      <div style={{textAlign:"center",fontSize:12,color:MUT,marginTop:12}}>{mode==="login"?<>Pas de compte ? <span onClick={()=>sw("register")} style={{color:P,fontWeight:700,cursor:"pointer"}}>S'inscrire</span></>:<>Déjà un compte ? <span onClick={()=>sw("login")} style={{color:P,fontWeight:700,cursor:"pointer"}}>Se connecter</span></>}</div>
    </div>
  );
}
function AuthWall({onSuccess}){return<div style={{minHeight:"100vh",background:BG,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"20px"}}><div style={{fontSize:72,marginBottom:16}}>🐣</div><div style={{fontSize:22,fontWeight:800,color:TX,marginBottom:4,textAlign:"center"}}>Bienvenue sur Buddy</div><div style={{fontSize:13,color:MUT,marginBottom:24,textAlign:"center",lineHeight:1.6}}>Connecte-toi ou crée un compte<br/>pour accéder à ton espace.</div><div style={{width:"100%",maxWidth:360}}><AuthForm onSuccess={onSuccess}/></div></div>;}

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
const GEN_LABELS=["Analyse du profil...","Optimisation sport & révisions...","Équilibrage de la semaine...","Finalisation..."];
const OB_STEPS=[
  {id:"welcome",type:"info"},
  {id:"name",type:"text",field:"name",q:"Comment tu t'appelles ?",ph:"Ton prénom...",ml:false},
  {id:"profile",type:"choice",field:"profileType",q:"Tu es plutôt...",choices:[{l:"Étudiant(e)",v:"etudiant",i:"🎓"},{l:"Jeune actif(ve)",v:"actif",i:"💼"},{l:"Les deux !",v:"les-deux",i:"⚡"}]},
  {id:"wakeup",type:"time",field:"wakeupTime",q:"À quelle heure tu te lèves en semaine ?",def:"07:30"},
  {id:"sleep",type:"time",field:"sleepTime",q:"Tu te couches généralement à quelle heure ?",def:"23:00"},
  {id:"sport",type:"multicheck",field:"sports",q:"Quels sports pratiques-tu ?",choices:[{l:"Course/Running",v:"running",i:"🏃"},{l:"Musculation",v:"musculation",i:"💪"},{l:"Natation",v:"natation",i:"🏊"},{l:"Vélo",v:"velo",i:"🚴"},{l:"Yoga/Pilates",v:"yoga",i:"🧘"},{l:"Sports collectifs",v:"collectif",i:"⚽"},{l:"Arts martiaux",v:"arts-martiaux",i:"🥋"},{l:"Autre sport",v:"autre",i:"🎾"},{l:"Pas de sport pour l'instant",v:"aucun",i:"😴"}]},
  {id:"sport_freq",type:"slider",field:"sportFrequency",q:"Combien de séances de sport par semaine ?",min:1,max:7,def:3,unit:"fois/semaine",cond:p=>p.sports&&!p.sports.includes("aucun")&&p.sports.length>0},
  {id:"sport_dur",type:"slider",field:"sportDuration",q:"Combien de temps par séance (durée par défaut) ?",min:20,max:120,step:10,def:60,unit:"minutes",cond:p=>p.sports&&!p.sports.includes("aucun")&&p.sports.length>0},
  {id:"cours_days",type:"multicheck",field:"coursDays",q:"Quels jours as-tu cours ou travail ?",choices:DAYS.map((d,i)=>({l:d,v:String(i),i:["📅","📅","📅","📅","📅","🌅","🌟"][i]}))},
  {id:"cours_hrs",type:"text",field:"coursHours",q:"Tes horaires de cours/travail ?\n(ex: Lundi 9h-12h, 14h-16h)",ph:"Lundi 9h-12h\nMardi 8h-12h...",ml:true},
  {id:"rev_days",type:"multicheck",field:"revisionDays",q:"Quels jours peux-tu réviser ?",choices:DAYS.map((d,i)=>({l:d,v:d,i:["📅","📅","📅","📅","📅","🌅","🌟"][i]}))},
  {id:"rev_hrs",type:"slider",field:"revisionsHoursPerDay",q:"Heures de révisions par jour ?",min:0,max:8,def:2,unit:"h/jour"},
  {id:"goals",type:"multicheck",field:"goals",q:"Tes objectifs principaux ?",choices:[{l:"Améliorer mes résultats",v:"resultats",i:"📈"},{l:"Être plus actif(ve)",v:"sport",i:"💪"},{l:"Réduire le stress",v:"stress",i:"😌"},{l:"Mieux gérer mon temps",v:"temps",i:"⏰"},{l:"Santé mentale",v:"mental",i:"🧠"},{l:"Équilibre vie sociale",v:"social",i:"🤝"},{l:"Bonnes habitudes",v:"habitudes",i:"✅"}]},
  {id:"chrono",type:"choice",field:"chronotype",q:"Tu es plutôt...",choices:[{l:"Lève-tôt 🌅",v:"matin",i:"☀️"},{l:"Couche-tard 🦉",v:"soir",i:"🌙"},{l:"Entre les deux",v:"neutre",i:"⚖️"}]},
  // NEW: personalization step
  {id:"perso",type:"personalization"},
  {id:"auth",type:"auth"},
];

function PulsingRobot(){const[big,setBig]=useState(false);useEffect(()=>{const t=setInterval(()=>setBig(v=>!v),900);return()=>clearInterval(t);},[]);return<div style={{fontSize:72,textAlign:"center",transform:big?"scale(1.1)":"scale(1)",transition:"transform .4s ease-in-out"}}>🤖</div>;}
function AnimDots(){const[d,setD]=useState(0);useEffect(()=>{const t=setInterval(()=>setD(v=>(v+1)%4),500);return()=>clearInterval(t);},[]);return<span style={{fontSize:12,color:P}}>{"●".repeat(d+1)}{"○".repeat(3-d)}</span>;}
function GenSteps({current}){return<div style={{display:"flex",flexDirection:"column",gap:8,marginTop:20,width:"100%",maxWidth:340}}>{GEN_LABELS.map((label,i)=>{const done=i<current,active=i===current;return<div key={i} style={{display:"flex",alignItems:"center",gap:12,background:SURF,borderRadius:12,padding:"11px 14px",border:`1px solid ${done?"#22C9A088":active?P:BRD}`,transition:"border-color .3s"}}><div style={{width:10,height:10,borderRadius:"50%",background:done?SUC:active?P:BRD,transition:"background .3s",flexShrink:0}}/><div style={{fontSize:13,flex:1,color:done?SUC:active?TX:MUT,fontWeight:active?700:400}}>{label}</div>{done&&<span style={{fontSize:14,color:SUC}}>✓</span>}{active&&<AnimDots/>}</div>;})}  </div>;}

// Personalization step component
function PersonalizationStep({profile,onSave,onBack}){
  const[sportSchedule,setSportSchedule]=useState(profile.sportSchedule||{});
  const[activityDurations,setActDur]=useState(profile.activityDurations||{});
  const[specialRequests,setSpecial]=useState(profile.specialRequests||"");
  const[gymSchedule,setGym]=useState(profile.gymSchedule||"");
  const sports=(profile.sports||[]).filter(s=>!["aucun","autre"].includes(s));
  const inp={width:"100%",padding:"9px 12px",borderRadius:10,border:`1.5px solid ${BRD}`,fontSize:13,color:TX,background:SURF,outline:"none",boxSizing:"border-box",fontFamily:"inherit"};
  const save=()=>onSave({sportSchedule,activityDurations,specialRequests,gymSchedule});
  return(
    <div>
      <div style={{fontSize:20,fontWeight:800,color:TX,marginBottom:6,lineHeight:1.3}}>✨ Personnalisation avancée</div>
      <div style={{fontSize:13,color:MUT,marginBottom:20,lineHeight:1.5}}>Ces détails permettent à Buddy d'affiner ton planning. Tu peux tout laisser vide et continuer.</div>

      {sports.length>0&&<>
        <div style={sLbl}>HORAIRES PRÉFÉRÉS POUR LE SPORT</div>
        {sports.map(sp=>(
          <div key={sp} style={{marginBottom:10}}>
            <div style={{fontSize:12,color:TX,marginBottom:5,fontWeight:600}}>{sp} — heure préférée</div>
            <input type="text" placeholder="ex: 18h30 ou 07h00" value={sportSchedule[sp]||""} onChange={e=>setSportSchedule(p=>({...p,[sp]:e.target.value}))} style={{...inp,marginBottom:0}}/>
          </div>
        ))}
        <div style={{marginBottom:16}}>
          <div style={sLbl}>DURÉE SPÉCIFIQUE PAR ACTIVITÉ (si différent)</div>
          {sports.map(sp=>(
            <div key={sp} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <div style={{fontSize:12,color:TX,fontWeight:600,width:120,flexShrink:0}}>{sp}</div>
              <input type="number" placeholder={`${profile.sportDuration||60} min`} value={activityDurations[sp]||""} onChange={e=>setActDur(p=>({...p,[sp]:+e.target.value}))} style={{...inp,width:90}}/>
              <div style={{fontSize:12,color:MUT}}>min</div>
            </div>
          ))}
        </div>
      </>}

      <div style={sLbl}>HORAIRES DE SALLE (si abonnement gym)</div>
      <input type="text" placeholder="ex: Lun-Ven 7h-22h, Sam 9h-18h" value={gymSchedule} onChange={e=>setGym(e.target.value)} style={{...inp,marginBottom:16}}/>

      <div style={sLbl}>REQUÊTES SPÉCIALES POUR L'IA</div>
      <textarea value={specialRequests} onChange={e=>setSpecial(e.target.value)} placeholder={"ex: Je préfère réviser en musique classique, pas avant 9h.\nPlacer le sport le matin uniquement.\nJ'ai une réunion d'équipe fixe le mardi à 10h."} rows={4}
        style={{...inp,resize:"vertical",minHeight:100,display:"block"}}/>
      <div style={{fontSize:11,color:MUT,marginTop:4,marginBottom:16}}>L'IA prendra ces préférences en compte pour créer ton planning.</div>

      <button onClick={save} style={{background:P,color:"#fff",border:"none",padding:"13px 0",borderRadius:14,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginTop:4}}>Continuer →</button>
      <button onClick={onBack} style={{background:SURF,color:MUT,border:`1px solid ${BRD}`,padding:"13px 0",borderRadius:14,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginTop:8}}>← Retour</button>
    </div>
  );
}

function OnboardingScreen({onComplete}){
  const[idx,setIdx]=useState(0);
  const[profile,setProfile]=useState({});
  const[wakeup,setWakeup]=useState("07:30");
  const[sleep,setSleep]=useState("23:00");
  const[textV,setTextV]=useState("");
  const[slider,setSlider]=useState(null);
  const[multi,setMulti]=useState([]);
  const[genPhase,setGenPhase]=useState("idle");
  const[genStep,setGenStep]=useState(-1);
  const genRef=useRef(null);

  const vis=OB_STEPS.filter(s=>!s.cond||s.cond(profile));
  const step=vis[idx];
  const total=vis.length;

  useEffect(()=>{
    if(!step)return;
    if(step.type==="text")setTextV(profile[step.field]||"");
    if(step.type==="slider")setSlider(profile[step.field]??step.def);
    if(step.type==="multicheck")setMulti(profile[step.field]||[]);
  },[idx]);

  const pct=Math.round((idx/(total-2))*100);
  const go=(field,val)=>{const np={...profile,...(field?{[field]:val}:{})};setProfile(np);setIdx(i=>i+1);};
  const back=()=>setIdx(i=>Math.max(0,i-1));
  const tog=v=>setMulti(p=>p.includes(v)?p.filter(x=>x!==v):[...p,v]);

  const handleAuth=(email,name)=>{const fp={...profile,name:name||profile.name,email};setProfile(fp);startGen(fp,{email,name});};
  const skipAuth=()=>startGen({...profile},null);

  const startGen=(fp,authData)=>{
    setGenPhase("running");setGenStep(-1);
    let s=-1;
    genRef.current=setInterval(()=>{
      s++;setGenStep(s);
      if(s>=GEN_LABELS.length){clearInterval(genRef.current);try{const cal=buildCalendar(fp);setGenPhase("done");onComplete(fp,cal,authData);}catch(e){console.error(e);setGenPhase("error");}}
    },750);
  };
  useEffect(()=>()=>clearInterval(genRef.current),[]);

  const bP={background:P,color:"#fff",border:"none",padding:"13px 0",borderRadius:14,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginTop:16};
  const bG={background:SURF,color:MUT,border:`1px solid ${BRD}`,padding:"13px 0",borderRadius:14,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginTop:8};
  const bBack=idx>1?<button onClick={back} style={bG}>← Retour</button>:null;

  if(genPhase==="running"||genPhase==="done")return<div style={{minHeight:"100vh",background:BG,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"0 24px",textAlign:"center"}}><PulsingRobot/><div style={{fontSize:20,fontWeight:800,color:TX,marginTop:8,marginBottom:6}}>Buddy prépare ton planning...</div><div style={{fontSize:13,color:MUT,lineHeight:1.6}}>L'algorithme analyse tes préférences<br/>et crée un emploi du temps optimisé.</div><GenSteps current={genStep}/></div>;
  if(genPhase==="error")return<div style={{minHeight:"100vh",background:BG,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"0 24px",textAlign:"center"}}><div style={{fontSize:64,marginBottom:16}}>😔</div><div style={{fontSize:18,fontWeight:800,color:TX,marginBottom:16}}>Une erreur s'est produite</div><button onClick={()=>onComplete(profile,null,null)} style={{...bP,width:280}}>Continuer sans planning</button></div>;
  if(!step)return null;

  return(
    <div style={{minHeight:"100vh",background:BG,display:"flex",flexDirection:"column",padding:"0 20px"}}>
      {step.type!=="info"&&step.type!=="auth"&&step.type!=="personalization"&&(
        <div style={{paddingTop:20,paddingBottom:8}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:MUT,marginBottom:5}}><span>Étape {idx}/{total-2}</span><span style={{color:P}}>{pct}%</span></div>
          <div style={{background:BRD,borderRadius:6,height:5,overflow:"hidden"}}><div style={{background:P,height:"100%",borderRadius:6,width:`${pct}%`,transition:"width .35s"}}/></div>
        </div>
      )}
      <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",paddingTop:16,paddingBottom:40}}>

        {step.type==="info"&&<div style={{textAlign:"center"}}><div style={{fontSize:90,marginBottom:16}}>🐣</div><div style={{fontSize:24,fontWeight:800,color:TX,marginBottom:8,lineHeight:1.2}}>Bienvenue sur Buddy ! 🎉</div><div style={{fontSize:14,color:P,fontWeight:600,marginBottom:16}}>Ton compagnon de vie intelligent</div><div style={{fontSize:14,color:MUT,lineHeight:1.7,marginBottom:28,background:SURF,borderRadius:16,padding:"16px 20px",border:`1px solid ${BRD}`}}>Je vais te poser quelques questions pour créer ton emploi du temps personnalisé. Ça prend 2 minutes !</div><button onClick={()=>setIdx(1)} style={{...bP,borderRadius:16,padding:"14px 0",fontSize:15}}>C'est parti !</button></div>}

        {step.type==="personalization"&&<PersonalizationStep profile={profile} onSave={vals=>{setProfile(p=>({...p,...vals}));setIdx(i=>i+1);}} onBack={back}/>}

        {step.type==="auth"&&<div><div style={{textAlign:"center",marginBottom:20}}><div style={{fontSize:52}}>🔐</div><div style={{fontSize:20,fontWeight:800,color:TX,marginTop:10,marginBottom:6}}>Dernière étape !</div><div style={{fontSize:13,color:MUT,lineHeight:1.6}}>Crée un compte pour sauvegarder ton planning, ou connecte-toi à un compte existant.</div></div><AuthForm onSuccess={handleAuth}/><button onClick={skipAuth} style={{background:"none",border:"none",color:MUT,fontSize:12,cursor:"pointer",width:"100%",textDecoration:"underline",padding:"10px 0",marginTop:4}}>Continuer sans compte →</button><button onClick={back} style={bG}>← Retour</button></div>}

        {step.type==="text"&&<div><div style={{fontSize:20,fontWeight:800,color:TX,marginBottom:20,lineHeight:1.3,whiteSpace:"pre-line"}}>{step.q}</div>{step.ml?<textarea value={textV} onChange={e=>setTextV(e.target.value)} placeholder={step.ph} style={{width:"100%",padding:"12px 14px",borderRadius:14,border:`1.5px solid ${BRD}`,fontSize:13,color:TX,background:SURF,outline:"none",resize:"vertical",minHeight:110,fontFamily:"inherit",boxSizing:"border-box"}} onFocus={e=>e.target.style.borderColor=P} onBlur={e=>e.target.style.borderColor=BRD}/>:<input value={textV} onChange={e=>setTextV(e.target.value)} placeholder={step.ph} autoFocus style={{width:"100%",padding:"14px 16px",borderRadius:14,border:`1.5px solid ${BRD}`,fontSize:15,color:TX,background:SURF,outline:"none",boxSizing:"border-box"}} onFocus={e=>e.target.style.borderColor=P} onBlur={e=>e.target.style.borderColor=BRD} onKeyDown={e=>e.key==="Enter"&&textV.trim()&&go(step.field,textV.trim())}/>}<button onClick={()=>textV.trim()&&go(step.field,textV.trim())} style={{...bP,opacity:textV.trim()?1:0.5}}>Continuer →</button>{bBack}</div>}

        {step.type==="time"&&<div><div style={{fontSize:20,fontWeight:800,color:TX,marginBottom:24,lineHeight:1.3}}>{step.q}</div><input type="time" value={step.field==="wakeupTime"?wakeup:sleep} onChange={e=>step.field==="wakeupTime"?setWakeup(e.target.value):setSleep(e.target.value)} style={{width:"100%",padding:"16px",borderRadius:14,border:`1.5px solid ${BRD}`,fontSize:20,color:TX,background:SURF,outline:"none",textAlign:"center",boxSizing:"border-box"}}/><div style={{textAlign:"center",marginTop:8,fontSize:12,color:MUT}}>Sélectionné : <b style={{color:P}}>{step.field==="wakeupTime"?wakeup:sleep}</b></div><button onClick={()=>go(step.field,step.field==="wakeupTime"?wakeup:sleep)} style={bP}>Continuer →</button>{bBack}</div>}

        {step.type==="choice"&&<div><div style={{fontSize:20,fontWeight:800,color:TX,marginBottom:20,lineHeight:1.3}}>{step.q}</div>{step.choices.map(ch=><button key={ch.v} onClick={()=>go(step.field,ch.v)} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 18px",borderRadius:14,border:`1.5px solid ${BRD}`,background:SURF,cursor:"pointer",fontSize:15,fontWeight:600,color:TX,textAlign:"left",transition:"all .15s",marginBottom:8,width:"100%"}} onMouseEnter={e=>{e.currentTarget.style.borderColor=P;e.currentTarget.style.background=PL;}} onMouseLeave={e=>{e.currentTarget.style.borderColor=BRD;e.currentTarget.style.background=SURF;}}><span style={{fontSize:24}}>{ch.i}</span><span>{ch.l}</span></button>)}{bBack}</div>}

        {step.type==="multicheck"&&<div><div style={{fontSize:20,fontWeight:800,color:TX,marginBottom:4,lineHeight:1.3}}>{step.q}</div><div style={{fontSize:12,color:MUT,marginBottom:14}}>Sélectionne tout ce qui s'applique</div><div style={{display:"flex",flexDirection:"column",gap:7,maxHeight:340,overflowY:"auto",paddingRight:4}}>{step.choices.map(ch=>{const sel=multi.includes(ch.v);return<button key={ch.v} onClick={()=>tog(ch.v)} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 16px",borderRadius:12,border:`1.5px solid ${sel?P:BRD}`,background:sel?PL:SURF,cursor:"pointer",textAlign:"left",transition:"all .15s",width:"100%"}}><span style={{fontSize:20}}>{ch.i}</span><span style={{fontSize:13,fontWeight:600,color:sel?PD:TX,flex:1}}>{ch.l}</span>{sel&&<span style={{fontSize:16,color:P}}>✓</span>}</button>;})}</div><button onClick={()=>multi.length>0&&go(step.field,[...multi])} style={{...bP,opacity:multi.length>0?1:0.5}}>Continuer ({multi.length} sélectionné{multi.length>1?"s":""}) →</button>{bBack}</div>}

        {step.type==="slider"&&<div><div style={{fontSize:20,fontWeight:800,color:TX,marginBottom:24,lineHeight:1.3}}>{step.q}</div><div style={{textAlign:"center",marginBottom:16}}><div style={{fontSize:52,fontWeight:800,color:P}}>{slider??step.def}</div><div style={{fontSize:14,color:MUT}}>{step.unit}</div></div><input type="range" min={step.min} max={step.max} step={step.step||1} value={slider??step.def} onChange={e=>setSlider(Number(e.target.value))} style={{width:"100%",accentColor:P,cursor:"pointer"}}/><div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:MUT,marginTop:5}}><span>{step.min} {step.unit}</span><span>{step.max} {step.unit}</span></div><button onClick={()=>go(step.field,slider??step.def)} style={bP}>Continuer →</button>{bBack}</div>}
      </div>
    </div>
  );
}

// ─── HOME SCREEN ──────────────────────────────────────────────────────────────
function HomeScreen({s,dispatch,onNotifClick}){
  const[showForm,setShowForm]=useState(false);
  const[nt,setNt]=useState("");const[nc,setNc]=useState("sport");const[nx,setNx]=useState(30);
  const[bMsg,setBMsg]=useState(`Bonne journée ${s.name} ! 😊`);
  const[pop,setPop]=useState(false);
  const[activeDetail,setActiveDetail]=useState(null);

  const TAPS=["Tu peux le faire ! 💪","Je crois en toi ! ⭐","On est une équipe 🤝","Chaque effort compte 🌱","Tu es incroyable ! 🚀"];
  const MOODS={super:"Super énergie ! 🌟",bien:"Bonne journée en vue 😊",moyen:"Je suis là pour t'aider 💪",bas:"Commence doucement 🤗",fatigué:"On y va step by step 💤"};

  useEffect(()=>{
    if(!s.calendar||!s.userProfile)return;
    const today=getTodayDayName();
    if(s.lastTaskDate===today)return;
    const dayEvents=s.calendar.schedule?.[today]||[];
    let id=s.nextId;const newTasks=[];
    dayEvents.forEach(ev=>{const task=calEventToTask(ev,s.userProfile,id);if(task){newTasks.push(task);id++;}});
    if(newTasks.length>0)dispatch({type:"SET_TODAY_TASKS",tasks:newTasks,nextId:id,date:today});
  },[s.calendar,s.userProfile]);

  const tap=()=>{setBMsg(TAPS[Math.floor(Math.random()*TAPS.length)]);setPop(true);setTimeout(()=>setPop(false),220);};
  const add=()=>{if(!nt.trim())return;dispatch({type:"ADD_TASK",task:{title:nt.trim(),cat:nc,xp:Number(nx)||30}});setNt("");setNx(30);setShowForm(false);};
  const handleClick=t=>{if(t.done)return;if(t.fromCalendar)setActiveDetail(t);else dispatch({type:"COMPLETE_TASK",id:t.id});};
  const inp={width:"100%",padding:"8px 10px",borderRadius:8,border:`1px solid ${BRD}`,fontSize:13,color:TX,background:SURF,outline:"none"};
  const today=getTodayDayName();
  const unread=s.notifications.filter(n=>!n.read).length;

  return(
    <div style={{padding:"16px 16px 4px",position:"relative"}}>
      {activeDetail&&<ActivityDetailModal task={activeDetail} onClose={()=>setActiveDetail(null)} onComplete={(id,details)=>{dispatch({type:"COMPLETE_TASK",id,details});setActiveDetail(null);}}/>}
      <div style={{marginBottom:14}}>
        <div style={{fontSize:11,fontWeight:700,color:P,letterSpacing:"0.8px"}}>BONJOUR 👋</div>
        <div style={{fontSize:22,fontWeight:800,color:TX,marginTop:2}}>{s.name}</div>
        <div style={{marginTop:6,display:"flex",alignItems:"center",gap:8}}>
          <span style={{background:"#FFF3E0",color:"#E65100",fontSize:12,fontWeight:700,padding:"4px 12px",borderRadius:20,display:"inline-flex",alignItems:"center",gap:4}}>🔥 {s.streak} jour{s.streak!==1?"s":""} de suite</span>
        </div>
      </div>
      <div style={{...card,display:"flex",gap:14,alignItems:"center",marginBottom:14}}>
        <div style={{position:"relative",flexShrink:0}}>
          <div onClick={tap} style={{width:80,height:80,borderRadius:"50%",background:PL,display:"flex",alignItems:"center",justifyContent:"center",fontSize:40,cursor:"pointer",border:`2px solid ${BRD}`,transform:pop?"scale(1.18)":"scale(1)",transition:"transform .2s"}}>{s.face}</div>
          <div style={{position:"absolute",bottom:2,right:2,background:P,color:"#fff",fontSize:9,fontWeight:800,padding:"2px 6px",borderRadius:10}}>Niv.{s.level}</div>
        </div>
        <div style={{flex:1,minWidth:0}}>
          <XpBar xp={s.xp} maxXp={s.maxXp}/>
          <div style={{fontSize:12,color:TX,marginTop:8,lineHeight:1.5,background:PL,padding:"8px 10px",borderRadius:10}}>{bMsg}</div>
        </div>
      </div>
      <div style={{marginBottom:14}}>
        <div style={sLbl}>COMMENT TU TE SENS ?</div>
        <div style={{display:"flex",gap:6}}>
          {[["😄","super"],["🙂","bien"],["😐","moyen"],["😔","bas"],["😴","fatigué"]].map(([em,k])=>(
            <div key={k} onClick={()=>{setBMsg(MOODS[k]);dispatch({type:"SET_MOOD",val:{super:5,bien:4,moyen:3,bas:2,fatigué:1}[k]});}}
              style={{flex:1,textAlign:"center",padding:"8px 2px",background:SURF,border:`1px solid ${BRD}`,borderRadius:12,fontSize:22,cursor:"pointer",transition:"all .18s"}}
              onMouseEnter={e=>{e.currentTarget.style.background=PL;e.currentTarget.style.borderColor=P;}}
              onMouseLeave={e=>{e.currentTarget.style.background=SURF;e.currentTarget.style.borderColor=BRD;}}
            >{em}</div>
          ))}
        </div>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <div><div style={{fontSize:15,fontWeight:700,color:TX}}>Objectifs du jour</div><div style={{fontSize:11,color:MUT}}>{today} · tirés de ton planning</div></div>
        <button onClick={()=>setShowForm(v=>!v)} style={{background:PL,color:PD,border:"none",padding:"5px 12px",borderRadius:10,fontSize:12,fontWeight:700,cursor:"pointer"}}>{showForm?"Annuler":"+ Ajouter"}</button>
      </div>
      {showForm&&(
        <div style={{background:PL,borderRadius:14,padding:12,marginBottom:10,border:`1px solid ${BRD}`}}>
          <input value={nt} onChange={e=>setNt(e.target.value)} placeholder="Nom de la tâche..." style={{...inp,marginBottom:8}} onKeyDown={e=>e.key==="Enter"&&add()} autoFocus/>
          <div style={{display:"flex",gap:8,marginBottom:8}}>
            <select value={nc} onChange={e=>setNc(e.target.value)} style={{...inp,flex:1}}>
              <option value="sport">🏃 Sport</option><option value="bien">🧘 Bien-être</option><option value="dev">📚 Révisions</option><option value="cours">🎓 Cours</option><option value="perso">🎮 Perso</option><option value="autre">✏️ Autre</option>
            </select>
            <input type="number" value={nx} onChange={e=>setNx(e.target.value)} min={5} max={200} style={{...inp,width:70}} placeholder="XP"/>
          </div>
          <button onClick={add} style={{background:P,color:"#fff",border:"none",padding:"9px 0",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer",width:"100%"}}>Ajouter</button>
        </div>
      )}
      {s.tasks.length===0&&<div style={{textAlign:"center",padding:"24px 0",color:MUT,fontSize:13}}>{s.calendar?"Aucune activité planifiée aujourd'hui 🎉":"Configure ton planning pour voir tes objectifs du jour !"}</div>}
      {s.tasks.map(t=>(
        <div key={t.id} style={{...cardSm,borderColor:t.done?SUC+"55":BRD,opacity:t.done?0.72:1}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div onClick={()=>handleClick(t)} style={{width:26,height:26,borderRadius:"50%",flexShrink:0,border:`2px solid ${t.done?SUC:P}`,background:t.done?SUC:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:t.done?"default":"pointer",color:"#fff",fontSize:13,fontWeight:700,transition:"all .2s"}}>
              {t.done?"✓":""}
            </div>
            <div style={{flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}>{t.emoji&&<span style={{fontSize:16}}>{t.emoji}</span>}<div style={{fontSize:13,fontWeight:600,color:TX,opacity:t.done?0.5:1,textDecoration:t.done?"line-through":"none"}}>{t.title}</div></div>
              <div style={{marginTop:3,display:"flex",gap:5,flexWrap:"wrap"}}><Tag cat={t.cat}/>{t.calTime&&<span style={{fontSize:10,color:MUT}}>· {t.calTime}</span>}{t.fromCalendar&&!t.done&&<span style={{fontSize:10,color:P,fontWeight:600}}>· Tap pour renseigner</span>}</div>
              {t.done&&t.details&&<div style={{marginTop:4,fontSize:11,color:MUT,background:"#F8F6FF",borderRadius:6,padding:"4px 8px"}}>{Object.entries(t.details).filter(([,v])=>v).map(([k,v])=>`${k}: ${v}`).join(" · ")}</div>}
            </div>
            <div style={{fontSize:12,color:t.done?SUC:P,fontWeight:700}}>+{t.xp} XP</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── CALENDAR SCREEN — 3 views: day | week | month ────────────────────────────
function CalendarScreen({s,dispatch,userProfile}){
  const todayIdx=getTodayIdx();
  const[selDay,setSelDay]=useState(todayIdx>=0?todayIdx:0);
  const[view,setView]=useState("day"); // "day"|"week"|"month"
  const[regen,setRegen]=useState(false);
  const[showTips,setShowTips]=useState(false);
  const cal=s.calendar;
  const now=new Date();
  const nowMin=now.getHours()*60+now.getMinutes();
  const fmt=m=>m>=60?`${Math.floor(m/60)}h${m%60>0?String(m%60).padStart(2,"0"):""}`:  `${m}min`;
  const regenerate=()=>{if(!userProfile)return;setRegen(true);setTimeout(()=>{try{const r=buildCalendar(userProfile);dispatch({type:"SET_CAL",calendar:r});}catch{dispatch({type:"SHOW_MODAL",data:{icon:"❌",title:"Erreur",sub:"Impossible de régénérer.",badge:"Réessaie"}});}setRegen(false);},2000);};
  if(!cal)return<div style={{padding:16,textAlign:"center",marginTop:60,color:MUT}}><div style={{fontSize:48,marginBottom:12}}>📅</div><div style={{fontSize:16,fontWeight:700,color:TX}}>Aucun planning</div><div style={{fontSize:13,marginTop:4}}>Termine l'onboarding pour générer ton planning.</div></div>;

  // ── DAY VIEW ────────────────────────────────────────────────────────────────
  const DayView=()=>{
    const dayKey=DAYS[selDay];
    const events=[...(cal.schedule?.[dayKey]||[])].sort((a,b)=>a.time.localeCompare(b.time));
    const isToday=selDay===todayIdx;
    const sm=events.filter(e=>e.type==="sport").reduce((a,e)=>a+e.duration,0);
    const rm=events.filter(e=>e.type==="revisions").reduce((a,e)=>a+e.duration,0);
    const cm=events.filter(e=>e.type==="cours").reduce((a,e)=>a+e.duration,0);
    return(
      <>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{fontSize:15,fontWeight:800,color:TX}}>{dayKey}</div>{isToday&&<span style={{background:P,color:"#fff",fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:10}}>Aujourd'hui</span>}</div>
          <div style={{display:"flex",gap:5}}>{sm>0&&<span style={{fontSize:10,fontWeight:700,background:"#E0FBF4",color:"#0F6E56",padding:"3px 7px",borderRadius:8}}>🏃 {fmt(sm)}</span>}{rm>0&&<span style={{fontSize:10,fontWeight:700,background:"#FFF4E0",color:"#854F0B",padding:"3px 7px",borderRadius:8}}>📚 {fmt(rm)}</span>}{cm>0&&<span style={{fontSize:10,fontWeight:700,background:"#E6F1FB",color:"#185FA5",padding:"3px 7px",borderRadius:8}}>🎓 {fmt(cm)}</span>}</div>
        </div>
        {events.length===0?<div style={{textAlign:"center",padding:"40px 20px",color:MUT,fontSize:13}}>Journée libre 🎉</div>:(
          <div style={{position:"relative"}}>
            <div style={{position:"absolute",left:50,top:0,bottom:0,width:1,background:BRD}}/>
            {events.map((ev,i)=>{
              const c=CAL_C[ev.type]||CAL_C.perso;
              const st=toMin(ev.time),en=st+ev.duration;
              // "EN COURS" badge — only for today, no buggy line
              const isActive=isToday&&nowMin>=st&&nowMin<en;
              const dur=ev.duration>=60?`${Math.floor(ev.duration/60)}h${ev.duration%60>0?String(ev.duration%60).padStart(2,"0"):""}`:  `${ev.duration}min`;
              return(
                <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
                  <div style={{width:50,flexShrink:0,paddingTop:12,textAlign:"right"}}><div style={{fontSize:10,fontWeight:700,color:MUT}}>{ev.time}</div></div>
                  <div style={{position:"relative",zIndex:1,width:10,flexShrink:0,marginTop:14,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <div style={{width:10,height:10,borderRadius:"50%",background:c.bd,border:"2px solid #fff"}}/>
                  </div>
                  <div style={{flex:1,background:c.bg,borderRadius:12,padding:"10px 12px",borderLeft:`3px solid ${c.bd}`,border:`1px solid ${c.bd}33`,borderLeftWidth:3}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:6}}>
                      <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
                        <span style={{fontSize:16}}>{ev.emoji}</span>
                        <div style={{fontSize:13,fontWeight:700,color:c.tx}}>{ev.title}</div>
                        {isActive&&<span style={{fontSize:9,background:DNG,color:"#fff",padding:"2px 6px",borderRadius:6,fontWeight:800,letterSpacing:".5px"}}>EN COURS</span>}
                      </div>
                      <div style={{fontSize:10,fontWeight:700,color:c.tx,background:"#fff",padding:"2px 7px",borderRadius:8,flexShrink:0}}>{dur}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </>
    );
  };

  // ── WEEK VIEW ───────────────────────────────────────────────────────────────
  const WeekView=()=>(
    <div>
      {DAYS.map((day,i)=>{
        const evts=(cal.schedule?.[day]||[]).filter(e=>["sport","cours","revisions","bien"].includes(e.type));
        const isToday=i===todayIdx;
        return(
          <div key={day} onClick={()=>{setSelDay(i);setView("day");}} style={{...cardSm,cursor:"pointer",borderColor:isToday?P:BRD,marginBottom:8,background:isToday?PL:SURF}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:36,flexShrink:0}}>
                <div style={{fontSize:12,fontWeight:800,color:isToday?P:TX}}>{DSHORT[i]}</div>
                {isToday&&<div style={{fontSize:9,color:P,fontWeight:700}}>auj.</div>}
              </div>
              <div style={{flex:1,display:"flex",flexWrap:"wrap",gap:4}}>
                {evts.length===0?<span style={{fontSize:11,color:MUT}}>Libre</span>:evts.slice(0,4).map((ev,j)=>{
                  const c=CAL_C[ev.type]||CAL_C.perso;
                  return<span key={j} style={{fontSize:11,background:c.bg,color:c.tx,padding:"2px 7px",borderRadius:6,fontWeight:600}}>{ev.emoji} {ev.title.split(" ").slice(0,2).join(" ")}</span>;
                })}
                {evts.length>4&&<span style={{fontSize:11,color:MUT}}>+{evts.length-4}</span>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  // ── MONTH VIEW ──────────────────────────────────────────────────────────────
  const MonthView=()=>{
    const dayOfWeekToday=new Date().getDay(); // 0=Sun
    // Since we have a 7-day repeating schedule, show 4 weeks
    const weeks=[[0,1,2,3,4,5,6],[0,1,2,3,4,5,6],[0,1,2,3,4,5,6],[0,1,2,3,4,5,6]];
    return(
      <div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:4}}>
          {DSHORT.map(d=><div key={d} style={{textAlign:"center",fontSize:10,fontWeight:700,color:MUT,padding:"4px 0"}}>{d}</div>)}
        </div>
        {weeks.map((week,wi)=>(
          <div key={wi} style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:2}}>
            {week.map(dayIdx=>{
              const dayKey=DAYS[dayIdx];
              const evts=cal.schedule?.[dayKey]||[];
              const sportEvt=evts.find(e=>e.type==="sport");
              const hasRev=evts.some(e=>e.type==="revisions");
              const hasCours=evts.some(e=>e.type==="cours");
              const isToday=dayIdx===todayIdx;
              const dateNum=wi*7+dayIdx+1;
              return(
                <div key={dayIdx} onClick={()=>{setSelDay(dayIdx);setView("day");}} style={{background:isToday?P:SURF,borderRadius:8,padding:"6px 4px",border:`1px solid ${isToday?P:BRD}`,cursor:"pointer",minHeight:60,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                  <div style={{fontSize:10,fontWeight:800,color:isToday?"#fff":TX}}>{dateNum}</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:2,justifyContent:"center"}}>
                    {sportEvt&&<div style={{width:8,height:8,borderRadius:"50%",background:"#22C9A0"}}/>}
                    {hasRev&&<div style={{width:8,height:8,borderRadius:"50%",background:"#F4A23A"}}/>}
                    {hasCours&&<div style={{width:8,height:8,borderRadius:"50%",background:"#378ADD"}}/>}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div style={{display:"flex",gap:12,marginTop:10,paddingTop:8,borderTop:`1px solid ${BRD}`}}>
          {[{c:"#22C9A0",l:"Sport"},{c:"#F4A23A",l:"Révisions"},{c:"#378ADD",l:"Cours"}].map(x=><div key={x.l} style={{display:"flex",alignItems:"center",gap:4}}><div style={{width:8,height:8,borderRadius:"50%",background:x.c}}/><span style={{fontSize:10,color:MUT}}>{x.l}</span></div>)}
        </div>
      </div>
    );
  };

  return(
    <div style={{padding:"16px 16px 4px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div style={{fontSize:15,fontWeight:800,color:TX}}>Planning IA</div>
        <button onClick={regenerate} disabled={regen} style={{display:"flex",alignItems:"center",gap:5,background:PL,border:"none",borderRadius:20,padding:"6px 12px",fontSize:12,fontWeight:700,color:PD,cursor:"pointer",opacity:regen?0.6:1}}>
          <span>{regen?"⏳":"🔄"}</span><span>{regen?"Génération...":"Régénérer"}</span>
        </button>
      </div>

      {cal.summary&&(
        <div style={{background:PL,borderRadius:14,padding:"12px 14px",marginBottom:14,border:`1px solid ${BRD}`}}>
          <div style={{...sLbl,marginBottom:5}}>💬 ANALYSE BUDDY</div>
          <div style={{fontSize:12,color:TX,lineHeight:1.6}}>{cal.summary}</div>
          {cal.tips&&<><button onClick={()=>setShowTips(v=>!v)} style={{fontSize:11,color:P,fontWeight:700,background:"none",border:"none",cursor:"pointer",padding:0,marginTop:8}}>{showTips?"▲ Masquer":"▼ Voir les conseils"}</button>{showTips&&cal.tips.map((t,i)=><div key={i} style={{display:"flex",gap:8,marginTop:6}}><span style={{color:P,fontSize:12,flexShrink:0}}>→</span><div style={{fontSize:12,color:PD,lineHeight:1.5}}>{t}</div></div>)}</>}
        </div>
      )}

      {/* View switcher */}
      <div style={{display:"flex",gap:4,marginBottom:14,background:"#F0ECFF",borderRadius:12,padding:4}}>
        {[{k:"day",l:"Jour"},{k:"week",l:"Semaine"},{k:"month",l:"Mois"}].map(v=>(
          <button key={v.k} onClick={()=>setView(v.k)} style={{flex:1,padding:"7px 0",border:"none",borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",background:view===v.k?SURF:  "transparent",color:view===v.k?P:MUT,transition:"all .15s"}}>
            {v.l}
          </button>
        ))}
      </div>

      {/* Day selector (shown for day view) */}
      {view==="day"&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginBottom:14}}>
          {DSHORT.map((d,i)=>{
            const isT=i===todayIdx,isSel=i===selDay;
            return<div key={i} onClick={()=>setSelDay(i)} style={{textAlign:"center",cursor:"pointer",padding:"8px 2px",borderRadius:10,background:isSel?P:SURF,border:`${isT&&!isSel?"2px":"1px"} solid ${isSel?P:isT?P:BRD}`,transition:"all .15s"}}>
              <div style={{fontSize:10,fontWeight:700,color:isSel?"rgba(255,255,255,.7)":isT?P:MUT,marginBottom:2}}>{d}</div>
              <div style={{fontSize:12,fontWeight:800,color:isSel?"#fff":TX}}>{i+1}</div>
              {isT&&!isSel&&<div style={{width:4,height:4,borderRadius:"50%",background:P,margin:"2px auto 0"}}/>}
            </div>;
          })}
        </div>
      )}

      {view==="day"&&<DayView/>}
      {view==="week"&&<WeekView/>}
      {view==="month"&&<MonthView/>}
    </div>
  );
}

// ─── REWARDS ──────────────────────────────────────────────────────────────────
function RewardsScreen({s}){
  const u=s.badges.filter(b=>b.unlocked).length,tot=s.xp+(s.level-1)*300;
  return<div style={{padding:"16px 16px 4px"}}><div style={{fontSize:15,fontWeight:700,color:TX,marginBottom:14}}>Récompenses</div><div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:16}}>{[{val:s.streak,lbl:"jours streak"},{val:tot,lbl:"XP total"},{val:u,lbl:"badges"}].map(x=><div key={x.lbl} style={{background:SURF,borderRadius:12,padding:"12px 8px",textAlign:"center",border:`1px solid ${BRD}`}}><div style={{fontSize:22,fontWeight:800,color:P}}>{x.val}</div><div style={{fontSize:10,color:MUT,marginTop:2}}>{x.lbl}</div></div>)}</div><div style={sLbl}>BADGES</div><div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:16}}>{s.badges.map(b=><div key={b.name} style={{background:SURF,borderRadius:14,padding:"14px 8px",textAlign:"center",border:`1px solid ${b.unlocked?P+"66":BRD}`,opacity:b.unlocked?1:0.35,filter:b.unlocked?"none":"grayscale(1)"}}><div style={{fontSize:26}}>{b.icon}</div><div style={{fontSize:10,color:PD,marginTop:4,fontWeight:700}}>{b.name}</div><div style={{fontSize:10,color:MUT}}>{b.cond}</div></div>)}</div><div style={sLbl}>DÉFIS EN COURS</div>{s.challenges.map(c=>{const pct=Math.round((c.done/c.total)*100),done=c.done>=c.total;return<div key={c.name} style={{...cardSm,borderColor:done?SUC+"88":BRD}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}><span style={{fontSize:13,fontWeight:700,color:done?SUC:TX}}>{c.icon} {c.name}{done?" ✓":""}</span><span style={{fontSize:11,color:P,fontWeight:700}}>+{c.xpReward} XP</span></div><div style={{background:PL,borderRadius:4,height:6,overflow:"hidden"}}><div style={{background:done?SUC:P,height:"100%",width:`${pct}%`,borderRadius:4,transition:"width .5s"}}/></div><div style={{fontSize:11,color:MUT,marginTop:4}}>{c.done}/{c.total}{done?" — Complété !":""}</div></div>;})} </div>;
}

// ─── PROGRESS (mood bug fixed) ─────────────────────────────────────────────────
function ProgressScreen({s}){
  const insights=[{e:"💡",t:"Tu complètes mieux tes objectifs le matin. Programme tes tâches importantes avant midi !"},{e:"🔥",t:"Continue ton streak ! Chaque jour compte."},{e:"😌",t:"Tes tâches sport boostent ton humeur."},{e:"📈",t:"Tu es dans le top 20 % des utilisateurs les plus réguliers."}];
  // FIX: moodLog[0]=Lundi ... moodLog[6]=Dimanche, which matches DSHORT order
  return(
    <div style={{padding:"16px 16px 4px"}}>
      <div style={{fontSize:15,fontWeight:700,color:TX,marginBottom:14}}>Ma progression</div>
      <div style={card}>
        <div style={sLbl}>SEMAINE EN COURS</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4}}>
          {DSHORT.map((d,i)=>{
            const todayI=getTodayIdx();
            // Determine completion status based on real day
            let ws="empty";
            if(i<todayI)ws="done";
            else if(i===todayI)ws="today";
            const cfg={done:{bg:P,color:"#fff"},today:{bg:"transparent",color:P,border:`2px solid ${P}`},empty:{bg:"#F0EBF8",color:LIG}}[ws];
            return<div key={i} style={{textAlign:"center"}}><div style={{fontSize:10,color:MUT,marginBottom:4}}>{d}</div><div style={{borderRadius:8,aspectRatio:"1",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,...cfg}}>{ws==="done"?"✓":"–"}</div></div>;
          })}
        </div>
      </div>
      <div style={card}>
        <div style={sLbl}>HUMEUR CETTE SEMAINE</div>
        <div style={{display:"flex",alignItems:"flex-end",gap:5,height:90}}>
          {/* FIX: s.moodLog[i] is the mood for day i (0=Mon), correct alignment with DSHORT */}
          {s.moodLog.map((v,i)=>(
            <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
              <div style={{width:"100%",background:P,borderRadius:"4px 4px 0 0",height:Math.max(v*16,0),opacity:i===getTodayIdx()?1:0.7,transition:"height .4s"}}/>
              <div style={{fontSize:9,color:i===getTodayIdx()?P:MUT,fontWeight:i===getTodayIdx()?700:400}}>{DSHORT[i]}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={sLbl}>INSIGHTS BUDDY</div>
      {insights.map((ins,i)=><div key={i} style={{background:SURF,borderRadius:"0 12px 12px 0",borderLeft:`3px solid ${P}`,borderTop:`1px solid ${BRD}`,borderRight:`1px solid ${BRD}`,borderBottom:`1px solid ${BRD}`,padding:"12px 14px",marginBottom:8}}><div style={{fontSize:16}}>{ins.e}</div><div style={{fontSize:12,color:TX,marginTop:4,lineHeight:1.55}}>{ins.t}</div></div>)}
      <div style={sLbl}>HISTORIQUE</div>
      <div style={card}>{s.history.length===0?<div style={{fontSize:13,color:MUT,textAlign:"center",padding:10}}>Aucune activité encore</div>:s.history.map((h,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:i<s.history.length-1?`1px solid ${BRD}`:"none"}}><div style={{width:8,height:8,borderRadius:"50%",background:P,flexShrink:0}}/><div style={{flex:1}}><div style={{fontSize:12,color:TX}}>{h.text}</div>{h.details&&<div style={{fontSize:11,color:MUT,marginTop:2}}>{Object.entries(h.details).filter(([,v])=>v).map(([k,v])=>`${k}: ${v}`).join(" · ")}</div>}</div><div style={{fontSize:11,color:MUT}}>+{h.xp} XP</div></div>)}</div>
    </div>
  );
}

// ─── PROFILE ──────────────────────────────────────────────────────────────────
function ProfileScreen({s,dispatch,auth,onLogout,onDeleteAccount,onOpenAuth}){
  const[nameVal,setNameVal]=useState(s.name);const[selFace,setSelFace]=useState(s.face);const[prefs,setPrefs]=useState({reminders:true,streakNotifs:true,sound:false});const[del,setDel]=useState(false);
  useEffect(()=>setNameVal(s.name),[s.name]);useEffect(()=>setSelFace(s.face),[s.face]);
  const save=()=>{dispatch({type:"SET_PROFILE",name:nameVal.trim(),face:selFace});dispatch({type:"SHOW_MODAL",data:{icon:"💾",title:"Profil sauvegardé !",sub:"Tes préférences sont enregistrées.",badge:"✓ Sauvegardé"}});};
  const inp={width:"100%",padding:"8px 10px",borderRadius:8,border:`1px solid ${BRD}`,fontSize:13,color:TX,background:SURF,outline:"none",marginBottom:14};
  return<div style={{padding:"16px 16px 4px"}}><div style={{fontSize:15,fontWeight:700,color:TX,marginBottom:14}}>Mon profil</div><div style={card}><div style={{textAlign:"center",marginBottom:14}}><div style={{width:72,height:72,borderRadius:"50%",background:PL,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,margin:"0 auto 10px",border:`3px solid ${BRD}`}}>{selFace}</div><div style={{fontSize:18,fontWeight:800,color:TX}}>{s.name}</div><div style={{fontSize:12,color:MUT,marginTop:2}}>Niveau {s.level} · {s.xp} XP</div>{auth&&<div style={{fontSize:11,color:LIG,marginTop:4}}>📧 {auth.email}</div>}</div>{!auth?<div style={{background:PL,borderRadius:12,padding:"12px 14px",marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between"}}><div><div style={{fontSize:13,fontWeight:700,color:PD}}>Non connecté</div><div style={{fontSize:11,color:MUT,marginTop:2}}>Connecte-toi pour sauvegarder</div></div><button onClick={onOpenAuth} style={{background:P,color:"#fff",border:"none",padding:"8px 14px",borderRadius:10,fontSize:12,fontWeight:700,cursor:"pointer",flexShrink:0,marginLeft:10}}>Connexion</button></div>:<div style={{background:"#E0FBF4",borderRadius:12,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:16}}>✅</span><div><div style={{fontSize:12,fontWeight:700,color:SUC}}>Compte connecté</div><div style={{fontSize:11,color:MUT}}>Progression sauvegardée automatiquement</div></div></div>}<div style={sLbl}>CHANGER LE NOM</div><input value={nameVal} onChange={e=>setNameVal(e.target.value)} placeholder="Ton prénom..." style={inp}/><div style={sLbl}>APPARENCE DE BUDDY</div><div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16}}>{AVATARS.map(a=><span key={a} onClick={()=>setSelFace(a)} style={{fontSize:26,cursor:"pointer",padding:6,borderRadius:10,border:`2px solid ${selFace===a?P:"transparent"}`,background:selFace===a?PL:"transparent",transition:"all .15s"}}>{a}</span>)}</div><button onClick={save} style={{background:P,color:"#fff",border:"none",padding:"11px 0",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%"}}>Sauvegarder</button></div><div style={card}><div style={sLbl}>PARAMÈTRES</div>{[{k:"reminders",l:"Rappels quotidiens"},{k:"streakNotifs",l:"Notifications de streak"},{k:"sound",l:"Son d'encouragement"}].map((p,i,arr)=><div key={p.k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<arr.length-1?`1px solid ${BRD}`:"none",fontSize:13,color:TX}}><span>{p.l}</span><Toggle on={prefs[p.k]} onToggle={()=>setPrefs(prev=>({...prev,[p.k]:!prev[p.k]}))}/></div>)}</div>{auth&&<div style={card}><div style={sLbl}>COMPTE</div><button onClick={onLogout} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:SURF,color:TX,border:`1px solid ${BRD}`,padding:"11px 0",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginBottom:10}}><span>🚪</span><span>Se déconnecter</span></button>{!del?<button onClick={()=>setDel(true)} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:SURF,color:DNG,border:"1px solid #F45A5A44",padding:"11px 0",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%"}}><span>🗑️</span><span>Supprimer mon compte</span></button>:<div style={{background:"#FFF0F0",borderRadius:12,padding:14,border:"1px solid #F45A5A44"}}><div style={{fontSize:13,fontWeight:700,color:DNG,marginBottom:4}}>⚠️ Supprimer définitivement ?</div><div style={{fontSize:12,color:MUT,marginBottom:12,lineHeight:1.5}}>Action irréversible.</div><div style={{display:"flex",gap:8}}><button onClick={()=>setDel(false)} style={{flex:1,padding:"9px 0",borderRadius:10,border:`1px solid ${BRD}`,background:SURF,fontSize:13,fontWeight:700,cursor:"pointer",color:MUT}}>Annuler</button><button onClick={onDeleteAccount} style={{flex:1,padding:"9px 0",borderRadius:10,border:"none",background:DNG,color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer"}}>Confirmer</button></div></div>}</div>}</div>;
}

// ─── KEEP PLAN DIALOG ──────────────────────────────────────────────────────────
function KeepPlanDialog({onKeep,onRedo}){
  return<div style={{position:"absolute",inset:0,background:"rgba(30,22,64,.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:80,padding:"0 20px"}}><div style={{background:SURF,borderRadius:24,padding:"28px 24px",width:"100%",maxWidth:340,textAlign:"center"}}><div style={{fontSize:52}}>📅</div><div style={{fontSize:18,fontWeight:800,color:TX,marginTop:10,marginBottom:6}}>Conserver ton planning ?</div><div style={{fontSize:13,color:MUT,lineHeight:1.6,marginBottom:20}}>Tu avais déjà un emploi du temps personnalisé. Veux-tu le conserver ou en créer un nouveau ?</div><button onClick={onKeep} style={{background:P,color:"#fff",border:"none",padding:"12px 0",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginBottom:8}}>Garder mon planning ✓</button><button onClick={onRedo} style={{background:SURF,color:MUT,border:`1px solid ${BRD}`,padding:"12px 0",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",width:"100%"}}>Créer un nouveau planning →</button></div></div>;
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function BuddyApp(){
  const[auth,setAuth]=useState(()=>{try{return JSON.parse(localStorage.getItem("buddy_session")||"null");}catch{return null;}});
  const[s,dispatch]=useReducer(gameReducer,null,()=>{
    const sess=(()=>{try{return JSON.parse(localStorage.getItem("buddy_session")||"null");}catch{return null;}})();
    if(sess?.email){const d=loadUD(sess.email);if(d)return d;}
    try{const g=localStorage.getItem("buddy_guest");if(g)return JSON.parse(g);}catch{}
    return makeInit("Alex");
  });
  const[screen,setScreen]=useState("home");
  const[showAuth,setShowAuth]=useState(false);
  const[showNotifs,setShowNotifs]=useState(false);
  const[keepPlanCtx,setKeepPlanCtx]=useState(null);
  const notifTimerRef=useRef(null);

  useEffect(()=>{if(auth?.email)saveUD(auth.email,s);else try{localStorage.setItem("buddy_guest",JSON.stringify(s));}catch{};},[s,auth]);
  useEffect(()=>{try{localStorage.setItem("buddy_session",JSON.stringify(auth));}catch{};},[auth]);

  // Notification polling — check every 5 min for activity reminders
  useEffect(()=>{
    const check=()=>{
      if(!s.calendar)return;
      const reminders=getActivityReminders(s.calendar);
      reminders.forEach(n=>{
        const exists=s.notifications.some(existing=>existing.msg===n.msg&&Date.now()-existing.ts<600000);
        if(!exists){
          dispatch({type:"ADD_NOTIF",notif:n});
          // Show popup for urgent reminders
          if(n.type==="urgent"||n.type==="reminder"){
            dispatch({type:"SET_ACTIVE_NOTIF",notif:n});
          }
        }
      });
    };
    check();
    notifTimerRef.current=setInterval(check,300000);
    return()=>clearInterval(notifTimerRef.current);
  },[s.calendar]);

  const finishOnboarding=(profile,calendar,authData)=>{
    const name=profile.name||"Alex";
    dispatch({type:"FINISH_OB",profile,name});
    if(calendar)dispatch({type:"SET_CAL",calendar});
    if(authData){const newAuth={email:authData.email,name:authData.name||name};setAuth(newAuth);localStorage.setItem("buddy_session",JSON.stringify(newAuth));saveUD(authData.email,{...makeInit(name),onboardingDone:true,userProfile:profile,calendar,name});}
  };

  const handleAuthSuccess=(email,name,isNew)=>{
    const newAuth={email,name};const saved=loadUD(email);
    localStorage.setItem("buddy_session",JSON.stringify(newAuth));
    if(saved){window.location.reload();return;}
    saveUD(email,{...s,name});setAuth(newAuth);dispatch({type:"SET_PROFILE",name,face:s.face});setShowAuth(false);
  };

  const handleLogout=()=>{
    const hadCal=!!s.calendar;
    try{localStorage.setItem("buddy_guest",JSON.stringify(s));}catch{}
    const ctx=hadCal?{prevCalendar:s.calendar,prevProfile:s.userProfile}:null;
    setAuth(null);localStorage.removeItem("buddy_session");
    if(ctx)setKeepPlanCtx(ctx);else{localStorage.removeItem("buddy_guest");window.location.reload();}
  };
  const handleDeleteAccount=()=>{if(auth?.email)authDelete(auth.email);setAuth(null);localStorage.removeItem("buddy_session");localStorage.removeItem("buddy_guest");window.location.reload();};
  const handleKeepPlan=()=>{dispatch({type:"FINISH_OB",profile:keepPlanCtx.prevProfile||{},name:s.name});dispatch({type:"SET_CAL",calendar:keepPlanCtx.prevCalendar});setKeepPlanCtx(null);};
  const handleRedoPlan=()=>{setKeepPlanCtx(null);localStorage.removeItem("buddy_guest");window.location.reload();};

  const font=<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800&display=swap" rel="stylesheet"/>;
  const wrap=ch=><div style={{fontFamily:"'DM Sans',system-ui,sans-serif",maxWidth:480,margin:"0 auto",position:"relative"}}>{font}{ch}</div>;

  if(!s.onboardingDone)return wrap(<OnboardingScreen onComplete={finishOnboarding}/>);
  if(!auth){
    if(keepPlanCtx)return wrap(<div style={{minHeight:"100vh",background:BG,position:"relative"}}><KeepPlanDialog onKeep={handleKeepPlan} onRedo={handleRedoPlan}/></div>);
    return wrap(<AuthWall onSuccess={(email,name,isNew)=>{const newAuth={email,name};const saved=loadUD(email);localStorage.setItem("buddy_session",JSON.stringify(newAuth));if(saved){window.location.reload();return;}saveUD(email,{...s,name});setAuth(newAuth);dispatch({type:"SET_PROFILE",name,face:s.face});}}/>);
  }

  const NAV=[{key:"home",icon:"🏠",label:"Accueil"},{key:"calendar",icon:"📅",label:"Planning"},{key:"rewards",icon:"🏆",label:"Récompenses"},{key:"progress",icon:"📊",label:"Progression"},{key:"profile",icon:"👤",label:"Profil"}];
  const init=(auth.name||"?").slice(0,2).toUpperCase();
  const unread=s.notifications.filter(n=>!n.read).length;

  return wrap(
    <div style={{background:BG,minHeight:"100vh",display:"flex",flexDirection:"column"}}>
      {/* Topbar */}
      <div style={{background:SURF,padding:"14px 20px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:`1px solid ${BRD}`,position:"sticky",top:0,zIndex:10}}>
        <div style={{fontSize:20,fontWeight:800,color:TX,letterSpacing:"-0.5px"}}>Buddy</div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {/* XP pill */}
          <div style={{display:"flex",alignItems:"center",gap:5,background:PL,padding:"5px 12px",borderRadius:20,fontSize:12,fontWeight:700,color:PD}}>
            <span style={{fontSize:14}}>⚡</span><span>{s.xp} XP</span>
          </div>
          {/* Notification bell */}
          <button onClick={()=>{setShowNotifs(v=>!v);if(!showNotifs)dispatch({type:"MARK_NOTIFS_READ"});}}
            style={{position:"relative",background:"none",border:`1px solid ${BRD}`,borderRadius:"50%",width:34,height:34,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>
            🔔
            {unread>0&&<div style={{position:"absolute",top:-2,right:-2,width:16,height:16,borderRadius:"50%",background:DNG,color:"#fff",fontSize:9,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center"}}>{unread>9?"9+":unread}</div>}
          </button>
          {/* Avatar */}
          <button onClick={()=>setScreen("profile")} style={{width:34,height:34,borderRadius:"50%",background:P,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:"#fff"}}>{init}</button>
        </div>
      </div>

      {/* Notification panel */}
      {showNotifs&&<NotifPanel notifs={s.notifications} onClose={()=>setShowNotifs(false)}/>}

      {/* Active notification popup */}
      {s.activeNotif&&<ActiveNotifPopup notif={s.activeNotif} onClose={()=>dispatch({type:"CLEAR_ACTIVE_NOTIF"})}/>}

      {/* Content */}
      <div style={{flex:1,overflowY:"auto",paddingBottom:80}} onClick={()=>showNotifs&&setShowNotifs(false)}>
        {screen==="home"    &&<HomeScreen     s={s} dispatch={dispatch}/>}
        {screen==="calendar"&&<CalendarScreen s={s} dispatch={dispatch} userProfile={s.userProfile}/>}
        {screen==="rewards" &&<RewardsScreen  s={s}/>}
        {screen==="progress"&&<ProgressScreen s={s}/>}
        {screen==="profile" &&<ProfileScreen  s={s} dispatch={dispatch} auth={auth} onLogout={handleLogout} onDeleteAccount={handleDeleteAccount} onOpenAuth={()=>setShowAuth(true)}/>}
      </div>

      {/* Bottom nav */}
      <div style={{background:SURF,borderTop:`1px solid ${BRD}`,display:"flex",padding:"8px 0 18px",position:"sticky",bottom:0,zIndex:10}}>
        {NAV.map(n=>{const active=screen===n.key;return<button key={n.key} onClick={()=>setScreen(n.key)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,cursor:"pointer",border:"none",background:"none",padding:"6px 0",opacity:active?1:0.38,transform:active?"scale(1.05)":"scale(1)",transition:"all .15s"}}><span style={{fontSize:20}}>{n.icon}</span><span style={{fontSize:9,color:active?P:MUT,fontWeight:active?700:500}}>{n.label}</span></button>;})}
      </div>

      {s.modal&&<GameModal data={s.modal} onClose={()=>dispatch({type:"CLOSE_MODAL"})}/>}
      {showAuth&&<div style={{position:"absolute",inset:0,background:"rgba(30,22,64,.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100}}><div style={{width:340,maxWidth:"92vw"}}><div style={{display:"flex",justifyContent:"flex-end",marginBottom:8}}><button onClick={()=>setShowAuth(false)} style={{background:"rgba(255,255,255,.15)",border:"none",borderRadius:"50%",width:32,height:32,cursor:"pointer",color:"#fff",fontSize:16}}>✕</button></div><AuthForm onSuccess={handleAuthSuccess}/></div></div>}
    </div>
  );
}
