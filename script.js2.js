(function(){
  var SUBJ=[{n:"Mathematics",c:"#6aa9f0"},{n:"Physics",c:"#5fcf8a"},{n:"Web app development",c:"#f5b84a"},{n:"Data structures",c:"#f0789a"},{n:"Chemistry",c:"#a58af0"}];
  var DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  var KEY="study-planner-v1";
  var S={tasks:[],blocks:[],log:{},notes:"",accent:""};
  function loadS(){S={tasks:[],blocks:[],log:{},notes:"",accent:""};try{var raw=localStorage.getItem(KEY);if(raw){var p=JSON.parse(raw);if(p&&p.tasks){for(var k in p)S[k]=p[k];}}}catch(e){}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
  var $=function(i){return document.getElementById(i)};
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function color(n){for(var i=0;i<SUBJ.length;i++)if(SUBJ[i].n===n)return SUBJ[i].c;return"#aab"}
  function iso(d){var m=d.getMonth()+1,x=d.getDate();return d.getFullYear()+"-"+(m<10?"0":"")+m+"-"+(x<10?"0":"")+x}
  var now=new Date(),todayIso=iso(now);
  var todayIdx=(now.getDay()+6)%7;
  var filter="all",query="",user={id:"",name:"",email:""};

  $("today").textContent=now.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});
  var h=now.getHours();
  $("greet").textContent=(h<12?"Good morning":h<18?"Good afternoon":"Good evening")+". Plan the week, then work the plan.";

  var opts=SUBJ.map(function(s){return'<option>'+s.n+'</option>'}).join("");
  ["tsubj","fsubj","bsubj"].forEach(function(i){$(i).innerHTML=opts});$("accent").innerHTML='<option value="">Theme: Default</option>'+SUBJ.map(function(x){return'<option value="'+x.n+'">Theme: '+x.n+'</option>'}).join("");
  $("bday").innerHTML=DAYS.map(function(d,i){return'<option value="'+i+'"'+(i===todayIdx?" selected":"")+'>'+d+'</option>'}).join("");
  var dd=new Date(now.getTime()+7*864e5);$("tdue").value=iso(dd);

  function toast(m){var t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove("show")},2200)}

  function fmtDue(d){
    var diff=Math.round((new Date(d+"T00:00:00")-new Date(todayIso+"T00:00:00"))/864e5);
    if(diff<0)return{t:"Overdue by "+(-diff)+(diff===-1?" day":" days"),late:true};
    if(diff===0)return{t:"Due today",late:true};
    if(diff===1)return{t:"Due tomorrow"};
    return{t:"Due in "+diff+" days"};
  }

  function renderTasks(){
    var list=S.tasks.slice().sort(function(a,b){return a.done-b.done||a.due.localeCompare(b.due)});
    if(filter==="open")list=list.filter(function(t){return!t.done});
    if(filter==="done")list=list.filter(function(t){return t.done});
    if(query)list=list.filter(function(t){return (t.name+" "+t.subj).toLowerCase().indexOf(query)>-1});
    $("tasks").innerHTML=list.length?list.map(function(t){
      var d=fmtDue(t.due);
      return'<li class="task'+(t.done?" done":"")+'"><input type="checkbox" data-id="'+t.id+'" aria-label="Mark done"'+(t.done?" checked":"")+'>'+
      '<div class="t"><strong>'+esc(t.name)+'</strong><div class="meta"><span class="chip"><i class="dot" style="background:'+color(t.subj)+'"></i>'+esc(t.subj)+'</span>'+
      '<span'+(d.late&&!t.done?' style="color:var(--bad);font-weight:600"':"")+'>'+d.t+'</span><span class="pri-'+t.pri+'">'+t.pri.charAt(0).toUpperCase()+t.pri.slice(1)+' priority</span></div></div>'+
      '<button class="del" data-del="'+t.id+'" aria-label="Delete task">&times;</button></li>'}).join("")
      :'<li class="empty">'+(S.tasks.length?(query?"No tasks match your search.":"Nothing here with this filter."):"No tasks yet. Add an assignment or exam above to start planning.")+'</li>';
  }

  function minsToday(){var l=S.log[todayIso]||{},s=0;for(var k in l)s+=l[k];return s}
  function renderStats(){
    var open=S.tasks.filter(function(t){return!t.done}),total=S.tasks.length;
    $("s-open").textContent=open.length;
    $("s-done").textContent=total?Math.round((total-open.length)/total*100)+"%":"0%";
    var m=minsToday();$("s-focus").textContent=m>=60?Math.floor(m/60)+"h "+(m%60)+"m":m+"m";
    var week=iso(new Date(now.getTime()+7*864e5));
    $("s-due").textContent=open.filter(function(t){return t.due<=week}).length;
    var nxt=open.slice().sort(function(a,b){return a.due.localeCompare(b.due)})[0];
    $("nextline").textContent=nxt?"Next up: "+nxt.name+" ("+nxt.subj+"). "+fmtDue(nxt.due).t+".":(total?"Everything is done. Enjoy the free time.":"Add your first assignment to get started.");
  }

  function renderSubjects(){
    var tot={},max=1;
    SUBJ.forEach(function(s){tot[s.n]=0});
    for(var d in S.log)for(var k in S.log[d])if(k in tot)tot[k]+=S.log[d][k];
    
    for(var k2 in tot)max=Math.max(max,tot[k2]);
    $("subjects").innerHTML=SUBJ.map(function(s){var v=tot[s.n],hrs=(v/60).toFixed(1);
      return'<li><div class="top"><span>'+s.n+'</span><span>'+hrs+' h</span></div><div class="bar"><i style="width:'+(v/max*100)+'%;background:'+s.c+'"></i></div></li>'}).join("");
  }

  function renderWeek(){
    $("days").innerHTML=DAYS.map(function(d,i){
      var bl=S.blocks.filter(function(b){return b.day===i}).sort(function(a,b){return a.start.localeCompare(b.start)});
      return'<div class="day'+(i===todayIdx?" today":"")+'"><h3>'+d.slice(0,3)+(i===todayIdx?" (today)":"")+'</h3>'+
      (bl.length?bl.map(function(b){return'<div class="block" style="background:'+color(b.subj)+'"><b>'+esc(b.label||b.subj)+'</b>'+b.start+" to "+b.end+'<br>'+esc(b.subj)+'<button data-bdel="'+b.id+'" aria-label="Remove block">&times;</button></div>'}).join(""):'<div class="sub">Free</div>')+'</div>'}).join("");
  }

  function renderToday(){
    var bl=S.blocks.filter(function(b){return b.day===todayIdx}).sort(function(a,b){return a.start.localeCompare(b.start)});
    var n=new Date(),hm=(n.getHours()<10?"0":"")+n.getHours()+":"+(n.getMinutes()<10?"0":"")+n.getMinutes();
    $("todaylist").innerHTML=bl.length?bl.map(function(b){return'<li class="'+(b.start<=hm&&hm<b.end?"now":"")+'" style="background:'+color(b.subj)+'"><b>'+esc(b.label||b.subj)+'</b><br>'+b.start+" to "+b.end+" · "+esc(b.subj)+'</li>'}).join(""):'<li class="empty">Nothing scheduled today. Add a block in This week.</li>';
  }
  function renderProgress(){
    var tot=S.tasks.length,dn=S.tasks.filter(function(t){return t.done}).length,p=tot?Math.round(dn/tot*100):0;
    $("pbar").style.width=p+"%";$("pall").textContent=dn+" of "+tot+" done ("+p+"%)";
    $("pubj").innerHTML=SUBJ.map(function(x){var a=S.tasks.filter(function(t){return t.subj===x.n}),d=a.filter(function(t){return t.done}).length,q=a.length?Math.round(d/a.length*100):0;
      return'<li><div class="top"><span>'+x.n+'</span><span>'+d+'/'+a.length+'</span></div><div class="bar"><i style="width:'+q+'%;background:'+x.c+'"></i></div></li>'}).join("");
  }
  function renderProfile(){
    $("pname").textContent=user.name;$("pemail").textContent=user.email;$("pnamef").value=user.name;
    $("avatar").textContent=(user.name||"?").charAt(0).toUpperCase();
    $("pinfo").textContent=S.tasks.length+" tasks, "+S.blocks.length+" schedule blocks.";
  }
  function applyAccent(){
    var r=document.documentElement.style,c=S.accent?color(S.accent):"";
    if(c){r.setProperty("--brand",c);r.setProperty("--brand-hover",c);r.setProperty("--brand-ink","#1d1d1f")}
    else{r.removeProperty("--brand");r.removeProperty("--brand-hover");r.removeProperty("--brand-ink")}
    $("accent").value=S.accent||"";
  }
  function all(){renderTasks();renderStats();renderSubjects();renderWeek();renderToday();renderProgress();renderProfile()}
  $("search").addEventListener("input",function(){query=this.value.trim().toLowerCase();renderTasks()});
  $("accent").addEventListener("change",function(){S.accent=this.value;save();applyAccent()});
  var nt;$("notes").addEventListener("input",function(){S.notes=this.value;$("nsave").textContent="Saving...";clearTimeout(nt);nt=setTimeout(function(){save();$("nsave").textContent="Saved on this device"},400)});
  $("pform").addEventListener("submit",function(e){
    e.preventDefault();var n=$("pnamef").value.trim();if(!n)return;
    var db=users();if(db[user.id]){db[user.id].name=n;ss(USERS,JSON.stringify(db))}
    user.name=n;renderProfile();setGreet();toast("Name saved");
  });
  var links=document.querySelectorAll(".links a");
  window.addEventListener("scroll",function(){
    document.querySelector("header.nav").classList.toggle("scrolled",window.scrollY>8);
    var cur="";links.forEach(function(a){var el=document.querySelector(a.getAttribute("href"));if(el&&el.getBoundingClientRect().top<140)cur=a.getAttribute("href")});
    links.forEach(function(a){a.classList.toggle("on",a.getAttribute("href")===cur)});
  },{passive:true});

  $("taskform").addEventListener("submit",function(e){
    e.preventDefault();
    var n=$("tname").value.trim();if(!n)return;
    S.tasks.push({id:Date.now(),name:n,subj:$("tsubj").value,due:$("tdue").value,pri:$("tpri").value,done:false});
    $("tname").value="";save();all();toast("Task added");
  });
  $("tasks").addEventListener("click",function(e){
    var id=e.target.getAttribute("data-id"),del=e.target.getAttribute("data-del");
    if(id){S.tasks.forEach(function(t){if(String(t.id)===id)t.done=e.target.checked});save();all();}
    if(del){S.tasks=S.tasks.filter(function(t){return String(t.id)!==del});save();all();toast("Task deleted");}
  });
  document.querySelectorAll("[data-f]").forEach(function(b){b.addEventListener("click",function(){
    filter=b.getAttribute("data-f");
    document.querySelectorAll("[data-f]").forEach(function(x){x.setAttribute("aria-pressed",x===b)});renderTasks();});});

  $("blockform").addEventListener("submit",function(e){
    e.preventDefault();
    var s=$("bstart").value,en=$("bend").value;
    if(en<=s){toast("End time must be after start time");return}
    S.blocks.push({id:Date.now(),day:+$("bday").value,start:s,end:en,subj:$("bsubj").value,label:$("blabel").value.trim()});
    $("blabel").value="";save();renderWeek();renderToday();renderProfile();toast("Block added");
  });
  $("days").addEventListener("click",function(e){
    var id=e.target.getAttribute("data-bdel");
    if(id){S.blocks=S.blocks.filter(function(b){return String(b.id)!==id});save();renderWeek();renderToday();renderProfile();}
  });

  /* Focus timer */
  var tm=25,left=tm*60,timer=null,C=552.9;
  function draw(){
    var m=Math.floor(left/60),s=left%60;
    $("clock").textContent=(m<10?"0":"")+m+":"+(s<10?"0":"")+s;
    $("arc").setAttribute("stroke-dashoffset",C*(1-left/(tm*60)));
    document.title=timer?$("clock").textContent+" | Semester Planner":"Semester Planner";
  }
  function stop(){clearInterval(timer);timer=null;$("start").textContent="Start";draw()}
  $("start").addEventListener("click",function(){
    if(timer){stop();return}
    $("start").textContent="Pause";
    timer=setInterval(function(){
      left--;
      if(left<=0){
        var done=tm;left=tm*60;stop();
        if(done>=20){var l=S.log[todayIso]=S.log[todayIso]||{},sj=$("fsubj").value;l[sj]=(l[sj]||0)+done;save();renderStats();renderSubjects();}
        toast(done>=20?"Session complete. Take a break.":"Break over. Ready to focus?");
      }else draw();
    },1000);
  });
  $("reset").addEventListener("click",function(){left=tm*60;stop()});
  document.querySelectorAll("[data-m]").forEach(function(b){b.addEventListener("click",function(){
    tm=+b.getAttribute("data-m");left=tm*60;
    document.querySelectorAll("[data-m]").forEach(function(x){x.setAttribute("aria-pressed",x===b)});stop();});});

  /* Theme */
  function theme(t){
    if(t){document.documentElement.setAttribute("data-theme",t)}
    var dark=document.documentElement.getAttribute("data-theme")==="dark"||(!document.documentElement.getAttribute("data-theme")&&matchMedia("(prefers-color-scheme:dark)").matches);
    $("theme").textContent=dark?"Light mode":"Dark mode";return dark;
  }
  try{var tv=localStorage.getItem("study-theme");if(tv)document.documentElement.setAttribute("data-theme",tv)}catch(e){}
  theme();
  $("theme").addEventListener("click",function(){
    var t=theme()?"light":"dark";theme(t);
    try{localStorage.setItem("study-theme",t)}catch(e){}
  });

  /* Views and accounts */
  var USERS="sp-users",SESS="sp-session",mode="signup";
  function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function ss(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
  function users(){var d={};try{d=JSON.parse(ls(USERS)||"{}")||{}}catch(e){}return d}
  function hash(s){
    if(!window.crypto||!crypto.subtle)return Promise.resolve("p:"+s);
    return crypto.subtle.digest("SHA-256",new TextEncoder().encode("sp:"+s)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return("0"+x.toString(16)).slice(-2)}).join("")});
  }
  function view(v){["home","auth","app"].forEach(function(i){$(i).hidden=i!==v});window.scrollTo(0,0)}
  function setMode(m){
    mode=m;$("nameRow").hidden=m!=="signup";$("namef").required=m==="signup";
    document.querySelectorAll("[data-a]").forEach(function(b){b.setAttribute("aria-selected",b.getAttribute("data-a")===m)});
    $("asubmit").textContent=m==="signup"?"Create account":"Log in";$("aerr").textContent="";
  }
  function setGreet(){$("greet").textContent=(h<12?"Good morning":h<18?"Good afternoon":"Good evening")+", "+user.name.split(" ")[0]+". Plan the week, then work the plan."}
  function enter(u){
    ss(SESS,u.id);KEY="study-planner-v1:"+u.id;loadS();
    if(u.id==="demo"&&!S.tasks.length){
      var d1=function(n){return iso(new Date(now.getTime()+n*864e5))};
      S.tasks=[{id:1,name:"Problem set 4",subj:"Mathematics",due:d1(2),pri:"high",done:false},{id:2,name:"Lab report draft",subj:"Physics",due:d1(5),pri:"medium",done:false},{id:3,name:"Essay outline",subj:"Web app development",due:d1(8),pri:"low",done:false}];
      S.blocks=[{id:4,day:todayIdx,start:"10:00",end:"11:30",subj:"Mathematics",label:"Lecture"},{id:5,day:(todayIdx+1)%7,start:"14:00",end:"16:00",subj:"Physics",label:"Lab"}];save();
    }
    user={id:u.id,name:u.name,email:u.id==="demo"?"Guest session":u.id};
    $("notes").value=S.notes||"";$("search").value="";query="";applyAccent();setGreet();
    all();view("app");
  }
  document.addEventListener("click",function(e){
    var t=e.target.closest("[data-open],[data-demo],[data-home],[data-out],[data-a]");if(!t)return;
    if(t.hasAttribute("data-a")){setMode(t.getAttribute("data-a"))}
    else if(t.hasAttribute("data-open")){setMode(t.getAttribute("data-open"));view("auth")}
    else if(t.hasAttribute("data-demo")){enter({id:"demo",name:"Guest"})}
    else if(t.hasAttribute("data-home")){view("home")}
    else if(t.hasAttribute("data-out")){stop();ss(SESS,null);S.accent="";applyAccent();view("home")}
  });
  $("authform").addEventListener("submit",function(e){
    e.preventDefault();
    var em=$("emailf").value.trim().toLowerCase(),pw=$("passf").value,nm=$("namef").value.trim(),err=$("aerr"),db=users();
    if(pw.length<6){err.textContent="Use at least 6 characters for your password.";return}
    hash(pw).then(function(hp){
      if(mode==="signup"){
        if(!nm){err.textContent="Enter your full name.";return}
        if(db[em]){err.textContent="That email already has an account. Switch to Log in.";return}
        db[em]={name:nm,pass:hp};ss(USERS,JSON.stringify(db));enter({id:em,name:nm});
      }else{
        if(!db[em]||db[em].pass!==hp){err.textContent="Email or password is incorrect.";return}
        enter({id:em,name:db[em].name});
      }
      $("authform").reset();
    });
  });
  draw();all();setMode("signup");
  var sid=ls(SESS);
  if(sid==="demo")enter({id:"demo",name:"Guest"});
  else if(sid&&users()[sid])enter({id:sid,name:users()[sid].name});
  else view("home");
})();
