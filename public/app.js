const games = [
 {id:"islands",name:"Tropical Islands",desc:"Explore a sunny island paradise.",tag:"ADVENTURE",players:"128 playing",emoji:"🌴",art:"island",tip:"Explore the island and find the glowing star!"},
 {id:"city",name:"Neon City",desc:"A colorful place to hang out.",tag:"SOCIAL",players:"86 playing",emoji:"🌆",art:"city",tip:"Wander around Neon City and meet other players."},
 {id:"obby",name:"Sky Obby",desc:"Jump across floating platforms.",tag:"OBBY",players:"214 playing",emoji:"🧗",art:"obby",tip:"Reach the glowing goal without falling!"},
 {id:"race",name:"Turbo Track",desc:"Race around a wild obstacle track.",tag:"ADVENTURE",players:"53 playing",emoji:"🏎️",art:"race",tip:"Race to the finish line!"}
];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let playerName=localStorage.getItem("rovexName")||"Rover", avatarColor=localStorage.getItem("rovexColor")||"#8b5cf6", currentFilter="all";
let coins=Math.max(0,Number(localStorage.getItem("rovexCoins")||"0"));
function card(g){return `<article class="game-card" data-game="${g.id}"><div class="game-art art-${g.art}"><span class="emoji">${g.emoji}</span></div><div class="game-info"><h3>${g.name}</h3><p>${g.desc}</p><div class="game-meta"><span>${g.tag}</span><span class="live">● ${g.players}</span></div></div></article>`}
function renderGames(){ $("#homeGames").innerHTML=games.slice(0,4).map(card).join(""); $("#allGames").innerHTML=games.filter(g=>currentFilter==="all"||g.tag.toLowerCase()===currentFilter).map(card).join("");}
function updateCoins(){const el=$("#coinBalance");if(el)el.textContent=coins.toLocaleString();localStorage.setItem("rovexCoins",String(coins));}
function awardCoins(amount){coins+=amount;updateCoins();const pop=document.createElement("div");pop.className="coin-reward";pop.textContent=`+${amount} VexBux  ✦`;document.body.appendChild(pop);setTimeout(()=>pop.remove(),2200);}
function setName(){ $("#playerNameTop").textContent=playerName;$("#miniAvatar").textContent=playerName[0].toUpperCase();$("#miniAvatar").style.background=avatarColor;$("#nameInput").value=playerName;$("#bigAvatar .big-body").style.background=avatarColor;$("#miniAvatar").style.color="#fff";}
function showPage(page){$$(".page").forEach(p=>p.classList.remove("active"));$("#"+page+"Page").classList.add("active");$$(".nav").forEach(n=>n.classList.toggle("active",n.dataset.page===page));$("#crumb").textContent=page[0].toUpperCase()+page.slice(1);window.scrollTo(0,0);}
$$(".nav").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.goto)));
$("#heroExplore").onclick=()=>showPage("discover");
$$(".filter").forEach(b=>b.onclick=()=>{currentFilter=b.dataset.filter;$$(".filter").forEach(x=>x.classList.toggle("active",x===b));renderGames()});
function play(id){startGame(id)}
document.addEventListener("click",e=>{const c=e.target.closest("[data-game]");if(c)play(c.dataset.game);const p=e.target.closest("[data-play]");if(p)play(p.dataset.play)});
$("#search").addEventListener("input",e=>{const q=e.target.value.toLowerCase();showPage("discover");$("#allGames").innerHTML=games.filter(g=>(g.name+" "+g.desc+" "+g.tag).toLowerCase().includes(q)).map(card).join("")});
$$(".swatch").forEach(b=>b.onclick=()=>{$$(".swatch").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");avatarColor=b.dataset.color;$("#bigAvatar .big-body").style.background=avatarColor});
$("#saveAvatar").onclick=()=>{playerName=$("#nameInput").value.trim()||"Rover";localStorage.setItem("rovexName",playerName);localStorage.setItem("rovexColor",avatarColor);setName();$("#saveAvatar").textContent="Saved ✓";setTimeout(()=>$("#saveAvatar").textContent="Save avatar",1300)};
$("#copyLink").onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$("#copyLink").textContent="Link copied ✓"}catch{ $("#copyLink").textContent="Copy unavailable"}};
setName();updateCoins();renderGames();

let socket=null, gameId="obby", keys={}, player={x:100,y:340}, others=new Map(), raf=0, lastMove=0, reached=false;
const canvas=$("#gameCanvas"),ctx=canvas.getContext("2d");
function startGame(id){
 gameId=id;const g=games.find(x=>x.id===id)||games[2];$("#gameTitle").textContent=g.name;$("#gameTip").textContent=g.tip;$("#gameOverlay").classList.add("open");player={x:75,y:350};others.clear();reached=false;
 if(socket)socket.disconnect();socket=io();socket.on("connect",()=>{socket.emit("join-game",{gameId,name:playerName,color:avatarColor});$("#playerCount").textContent="Connected · Multiplayer beta"});
 socket.on("world-state",list=>{others.clear();list.forEach(p=>others.set(p.id,p))});
 socket.on("player-joined",p=>others.set(p.id,p));socket.on("player-moved",p=>others.set(p.id,p));socket.on("player-left",id=>others.delete(id));
 cancelAnimationFrame(raf);loop();
}
function leave(){cancelAnimationFrame(raf);if(socket){socket.disconnect();socket=null}$("#gameOverlay").classList.remove("open")}
$("#leaveGame").onclick=leave;
window.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys[e.key.toLowerCase()]=true});
window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
function roundRect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function drawPlayer(p,isMe){ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle="#0005";ctx.beginPath();ctx.ellipse(0,20,17,6,0,0,Math.PI*2);ctx.fill();roundRect(-12,-18,24,25,6,p.color||"#8b5cf6");roundRect(-11,-34,22,19,6,"#ffbd78");ctx.fillStyle="#242238";ctx.fillRect(-6,-27,3,4);ctx.fillRect(4,-27,3,4);ctx.fillStyle="#fff";ctx.font="10px DM Sans";ctx.textAlign="center";ctx.fillText(isMe?playerName:(p.name||"Player"),0,-41);ctx.restore()}
function drawWorld(){
 const w=800,h=450;ctx.clearRect(0,0,w,h);
 const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,gameId==="city"?"#25245b":"#438ec2");sky.addColorStop(1,gameId==="obby"?"#f6a66b":"#8ad4bd");ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 if(gameId==="city"){for(let i=0;i<12;i++){let x=i*75;let bh=90+(i*37%150);ctx.fillStyle=["#38365f","#45406f","#2e3b64"][i%3];ctx.fillRect(x,280-bh,58,bh);for(let y=295-bh;y<270;y+=20)for(let xx=x+10;xx<x+50;xx+=18){ctx.fillStyle="#f9d78a";ctx.fillRect(xx,y,7,8)}}}
 else if(gameId==="islands"){ctx.fillStyle="#2b9b89";ctx.fillRect(0,330,w,120);ctx.fillStyle="#e9d18d";ctx.beginPath();ctx.ellipse(390,365,360,80,0,0,Math.PI*2);ctx.fill();for(let i=0;i<6;i++){let x=90+i*125;ctx.strokeStyle="#704b32";ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(x,305);ctx.lineTo(x-5,230);ctx.stroke();ctx.fillStyle="#22a77e";ctx.beginPath();ctx.arc(x-5,220,32,0,Math.PI*2);ctx.fill()}}
 else {ctx.fillStyle="#d9e2f2";ctx.fillRect(0,390,w,60);for(let i=0;i<8;i++){let x=25+i*105;let y=330-(i%3)*48;roundRect(x,y,70,18,5,i%2?"#8d72e8":"#2dd0b0");roundRect(x+8,y+18,54,8,3,"#fff5")}}
 // platforms and goal
 if(gameId==="obby"||gameId==="race"){for(let i=0;i<7;i++){let x=30+i*112,y=385-(i%3)*48;roundRect(x,y,76,15,5,i%2?"#8e75ef":"#28c8a8")}}
 ctx.fillStyle="#fff";ctx.font="12px DM Sans";ctx.fillText("GOAL",720,75);ctx.fillStyle="#ffe56e";ctx.beginPath();ctx.arc(740,105,17,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff8";ctx.fillRect(735,110,10,32);
}
function loop(){
 if($("#gameOverlay").classList.contains("open")){
 let dx=0,dy=0;if(keys.a||keys.arrowleft)dx--;if(keys.d||keys.arrowright)dx++;if(keys.w||keys.arrowup)dy--;if(keys.s||keys.arrowdown)dy++;
 const speed=3.2;player.x=Math.max(18,Math.min(780,player.x+dx*speed));player.y=Math.max(45,Math.min(390,player.y+dy*speed));
 if(socket&&Date.now()-lastMove>45){socket.emit("move",player);lastMove=Date.now()}
 drawWorld();others.forEach(p=>drawPlayer(p,false));drawPlayer({...player,color:avatarColor},true);
 if(player.x>715&&player.y<150&&!reached){reached=true;$("#gameTip").textContent="You reached the goal! Nice work 🎉";awardCoins(25)}
 raf=requestAnimationFrame(loop);
 }
}
