// REEL Together V1: portable appointment, not a connected room or media authorization.
export const SCREENING_SCHEMA = "REEL_SCREENING_INVITE_V1";
const names = ["Retro","Saturday","Midnight","Silicon","Arcade","Underground","Cosmos","Time Machine","Groove","Mystery","Cinema Classics","Random"];
export const SCREENING_STATIONS = Object.freeze(names.map((name,i)=>Object.freeze({channel:51+i,name:"REEL "+name})));
const HOUR=3600000, MAX_TIME=4102444800000;
const validTime=v=>Number.isSafeInteger(v)&&v>=0&&v<=MAX_TIME;
const validChannel=v=>SCREENING_STATIONS.some(s=>s.channel===v);
const keys=["schema","channel","startsAtMs","expiresAtMs","playbackAuthorized","publicationAuthorized"];
export function createScreeningInvite(channel,startsAtMs){
  if(!validChannel(channel)||!validTime(startsAtMs)||startsAtMs>MAX_TIME-2*HOUR)return null;
  return Object.freeze({schema:SCREENING_SCHEMA,channel,startsAtMs,expiresAtMs:startsAtMs+2*HOUR,
    playbackAuthorized:false,publicationAuthorized:false});
}
export function parseScreeningInvite(text,nowMs){
  if(typeof text!=="string"||text.length>1024||!validTime(nowMs))return null;
  try{
    const v=JSON.parse(text);
    if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length!==keys.length||
      !keys.every(k=>Object.hasOwn(v,k))||v.schema!==SCREENING_SCHEMA||
      v.playbackAuthorized!==false||v.publicationAuthorized!==false)return null;
    const result=createScreeningInvite(v.channel,v.startsAtMs);
    if(!result||v.expiresAtMs!==result.expiresAtMs||nowMs>=result.expiresAtMs||
      result.startsAtMs-nowMs>24*HOUR)return null;
    return result;
  }catch{return null;}
}
export function screeningStatus(invite,nowMs){
  if(!invite||!validTime(nowMs))return "No appointment selected";
  if(nowMs>=invite.expiresAtMs)return "Appointment expired";
  if(nowMs<invite.startsAtMs)return "Upcoming appointment";
  return "Appointment window active";
}
