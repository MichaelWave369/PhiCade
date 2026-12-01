import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
// Browser-native portable model is deliberately JavaScript, shared verbatim.
// @ts-ignore JS module is tested by Vitest, not part of the application TS graph.
import {SCREENING_STATIONS,createScreeningInvite,parseScreeningInvite,screeningStatus} from "../../apps/xr/src/reel-screening.mjs";
describe("REEL Together appointment compatibility",()=>{
 it("matches the REEL House fixture and UTC boundaries",()=>{
  const t=1000000,v=createScreeningInvite(54,t);
  expect(SCREENING_STATIONS).toHaveLength(12);
  expect(v).toEqual({schema:"REEL_SCREENING_INVITE_V1",channel:54,startsAtMs:t,expiresAtMs:t+7200000,playbackAuthorized:false,publicationAuthorized:false});
  expect(parseScreeningInvite(JSON.stringify(v),t-1)).toEqual(v);
  expect(screeningStatus(v,t-1)).toBe("Upcoming appointment");
  expect(screeningStatus(v,t)).toBe("Appointment window active");
  expect(parseScreeningInvite(JSON.stringify(v),t+7200000)).toBeNull();
 });
 it("rejects routes, permissions and invalid appointment values",()=>{
  const t=1000000,v=createScreeningInvite(54,t);
  for(const input of ["{","x".repeat(1025),JSON.stringify({...v,channel:50}),JSON.stringify({...v,playbackAuthorized:true}),JSON.stringify({...v,mediaUrl:"https://example.org"}),JSON.stringify({...v,expiresAtMs:t+1}),JSON.stringify(createScreeningInvite(54,t+86400001))])
   expect(parseScreeningInvite(input,t)).toBeNull();
 });
 it("keeps the desk separate from game and peer control",()=>{
  const html=readFileSync(new URL("../../apps/xr/index.html",import.meta.url),"utf8");
  expect(html).toContain('id="reel-screening"');
  const desk=readFileSync(new URL("../../apps/xr/src/reel-screening-desk.mjs",import.meta.url),"utf8");
  expect(desk).not.toMatch(/fetch\(|RTCPeerConnection|localStorage|currentTime\s*=/);
 });
});
