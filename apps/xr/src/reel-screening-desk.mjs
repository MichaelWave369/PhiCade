import {SCREENING_STATIONS,createScreeningInvite,parseScreeningInvite,screeningStatus} from "./reel-screening.mjs";
const root=document.getElementById("reel-screening");
if(root){
 const get=id=>root.querySelector("#reel-screening-"+id);
 const channel=get("channel"),code=get("code"),summary=get("summary"),notice=get("notice");
 let invite=null,timer=null;
 for(const s of SCREENING_STATIONS){
  const option=document.createElement("option");option.value=String(s.channel);
  option.textContent="CH "+String(s.channel).padStart(3,"0")+" · "+s.name;channel.append(option);
 }
 function refresh(){
  summary.textContent=invite?SCREENING_STATIONS.find(s=>s.channel===invite.channel).name+" · "+new Date(invite.startsAtMs).toISOString()+" · "+screeningStatus(invite,Date.now()):"";
 }
 function stop(){if(timer!==null){clearInterval(timer);timer=null;}}
 function update(next,message){invite=next;notice.textContent=message;refresh();stop();if(invite&&root.open)timer=setInterval(refresh,1000);}
 function clear(){code.value="";update(null,"");}
 get("create").addEventListener("click",()=>{
  const next=createScreeningInvite(Number(channel.value),Date.now()+300000);
  code.value=next?JSON.stringify(next):"";update(next,"Copy the invitation to share a proposed channel and UTC time.");
 });
 get("inspect").addEventListener("click",()=>{
  const next=parseScreeningInvite(code.value,Date.now());if(next)channel.value=String(next.channel);
  update(next,next?"Appointment inspected locally. No connection or playback started.":"Invalid, expired or out-of-range invitation.");
 });
 get("clear").addEventListener("click",clear);
 channel.addEventListener("change",clear);
 code.addEventListener("input",()=>update(null,""));
 root.addEventListener("toggle",()=>{stop();if(root.open){refresh();if(invite)timer=setInterval(refresh,1000);}});
 window.addEventListener("pagehide",stop);
 window.addEventListener("pageshow",()=>{stop();if(root.open&&invite){refresh();timer=setInterval(refresh,1000);}});
}
