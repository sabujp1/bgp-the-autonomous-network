var rh={"65535:65281":"NO_EXPORT","65535:65282":"NO_ADVERTISE","65535:0":"GRACEFUL_SHUTDOWN","65535:666":"BLACKHOLE",NO_EXPORT:"NO_EXPORT",NO_ADVERTISE:"NO_ADVERTISE",GRACEFUL_SHUTDOWN:"GRACEFUL_SHUTDOWN",BLACKHOLE:"BLACKHOLE"},Td={i:0,IGP:0,e:1,EGP:1,"?":2,INCOMPLETE:2};function Hi(i){if(!i)return 0;let e=String(i).split("/")[0].trim().split(".").map(Number);return e.length!==4||e.some(t=>Number.isNaN(t)||t<0||t>255)?0:(e[0]<<24>>>0)+(e[1]<<16>>>0)+(e[2]<<8>>>0)+(e[3]>>>0)>>>0}function si(i){if(!i)return null;let[e,t]=String(i).trim().split("/"),n=t===void 0?32:Number(t);if(Number.isNaN(n)||n<0||n>32)return null;let s=n===0?0:4294967295<<32-n>>>0;return{ip:e,len:n,mask:s,net:(Hi(e)&s)>>>0}}function yl(i,e){let t=si(e);return t?(Hi(i)&t.mask)>>>0===t.net:!1}function Jr(i,e){let t=si(i),n=si(e);return t&&n&&n.len>=t.len&&(n.net&t.mask)>>>0===t.net}function Vi(i){return Array.isArray(i)?i.join(" "):String(i||"").trim()}function wd(i,e){try{return{ok:!0,hit:new RegExp(String(e).trim().replace(/_/g,"(?:^|$|[ ,{}()])")).test(Vi(i))}}catch(t){return{ok:!1,hit:!1,err:t.message}}}function Zr(i){let e=0;for(let t of i.asPath||[]){let n=String(t);n.startsWith("{")?e+=1:n.startsWith("(")?e+=0:n!==""&&(e+=1)}return e}function Ad(i,e=0){for(let t=(i.asPath||[]).length-1;t>=0;t--)if(/^\d+$/.test(String(i.asPath[t])))return Number(i.asPath[t]);return e}function oh(i){for(let e of i.asPath||[])if(/^\d+$/.test(String(e)))return Number(e);return 0}function ah(i,e,t=[]){let n=si(i);if(!n)return"not_found";let s=t.filter(r=>Jr(r.prefix,i));return s.length?s.some(r=>Number(r.asn)===Number(e)&&n.len<=Number(r.maxLength))?"valid":"invalid":"not_found"}function Rd(i){return["0.0.0.0/8","127.0.0.0/8","169.254.0.0/16","224.0.0.0/4","240.0.0.0/4"].some(e=>Jr(e,i))}function Sl(i,e=0){let t=i.origin??"i";return{id:i.id||`c-${e}`,prefix:i.prefix||"0.0.0.0/0",nextHop:i.nextHop||"0.0.0.0",nextHopReachable:i.nextHopReachable!==!1,asPathLoop:!!i.asPathLoop,rpkiState:i.rpkiState||"not_found",weight:Number(i.weight??(i.originated?32768:0)),localPref:Number(i.localPref??100),originated:!!(i.originated||i.nextHop==="0.0.0.0"),asPath:Array.isArray(i.asPath)?[...i.asPath]:[],origin:t,originRank:Td[t]??2,med:Number(i.med??0),sessionType:i.sessionType||(i.originated?"local":"ebgp"),igpMetric:Number(i.igpMetric??10),age:Number(i.age??100),originatorId:i.originatorId||null,routerId:i.routerId||i.neighborIp||"0.0.0.0",clusterList:Array.isArray(i.clusterList)?[...i.clusterList]:[],neighborIp:i.neighborIp||"0.0.0.0",communities:Array.isArray(i.communities)?[...i.communities]:[],learnedFromRouterId:i.learnedFromRouterId||null,learnedFromClient:!!i.learnedFromClient,otc:i.otc||null,suppressed:!!i.suppressed}}function qr(i){return i==="local"?3:i==="ebgp"?2:i==="confed-ebgp"?1:0}function lh(i,e,t={}){if(i.weight!==e.weight)return{w:i.weight>e.weight?"a":"b",step:1,name:"WEIGHT",why:`Weight ${Math.max(i.weight,e.weight)} > ${Math.min(i.weight,e.weight)}`};if(i.localPref!==e.localPref)return{w:i.localPref>e.localPref?"a":"b",step:2,name:"LOCAL_PREF",why:`LOCAL_PREF ${Math.max(i.localPref,e.localPref)} > ${Math.min(i.localPref,e.localPref)}`};if(i.originated!==e.originated)return{w:i.originated?"a":"b",step:3,name:"Local Origination",why:"Self-originated path preferred"};let n=Zr(i),s=Zr(e);if(n!==s)return{w:n<s?"a":"b",step:4,name:"AS_PATH Length",why:`Shorter AS_PATH (${Math.min(n,s)} < ${Math.max(n,s)})`};if(i.originRank!==e.originRank)return{w:i.originRank<e.originRank?"a":"b",step:5,name:"ORIGIN",why:`Origin ${i.originRank<e.originRank?i.origin:e.origin} preferred`};if((t.alwaysCompareMed||oh(i)===oh(e))&&i.med!==e.med)return{w:i.med<e.med?"a":"b",step:6,name:"MED",why:`Lower MED (${Math.min(i.med,e.med)})`};if(qr(i.sessionType)!==qr(e.sessionType))return{w:qr(i.sessionType)>qr(e.sessionType)?"a":"b",step:7,name:"eBGP > iBGP",why:"External beats internal"};if(i.igpMetric!==e.igpMetric)return{w:i.igpMetric<e.igpMetric?"a":"b",step:8,name:"IGP Metric",why:`Hot-Potato lower IGP (${Math.min(i.igpMetric,e.igpMetric)})`};if(!t.compareRouterId&&i.sessionType==="ebgp"&&e.sessionType==="ebgp"&&i.age!==e.age)return{w:i.age>e.age?"a":"b",step:10,name:"Oldest eBGP",why:"Older stable route preferred"};let r=Hi(i.originatorId||i.routerId),o=Hi(e.originatorId||e.routerId);return r!==o?{w:r<o?"a":"b",step:11,name:"Router-ID",why:"Lower Router/Originator-ID"}:i.clusterList.length!==e.clusterList.length?{w:i.clusterList.length<e.clusterList.length?"a":"b",step:12,name:"Cluster-List",why:"Shorter CLUSTER_LIST"}:{w:Hi(i.neighborIp)<=Hi(e.neighborIp)?"a":"b",step:13,name:"Neighbor IP",why:"Lowest Neighbor IP"}}function ch(i,e={}){let t=i.map((l,c)=>Sl(l,c)),n=t.filter(l=>l.nextHopReachable&&!l.asPathLoop&&!(e.rpkiDropInvalid&&l.rpkiState==="invalid")&&!(e.dropBogons&&Rd(l.prefix)));if(!n.length)return{best:null,ecmp:[],step:0,name:"Filtered",why:"No eligible path."};if(n.length===1)return{best:n[0],ecmp:[n[0]],step:t.length>1?0:1,name:t.length>1?"Filtered":"Single",why:"Only eligible path."};let s=n[0];for(let l=1;l<n.length;l++)lh(s,n[l],e).w==="b"&&(s=n[l]);let r={step:1,name:"Tie",why:""};for(let l of n){if(l.id===s.id)continue;let c=lh(s,l,e);c.step>=r.step&&(r=c)}let o=Number(e.maximumPaths||1),a=[s];return o>1&&(a=n.filter(l=>l.id===s.id||l.weight===s.weight&&l.localPref===s.localPref&&Zr(l)===Zr(s)&&Vi(l.asPath)===Vi(s.asPath)&&l.originRank===s.originRank&&l.med===s.med&&l.igpMetric===s.igpMetric&&l.sessionType===s.sessionType).slice(0,o)),{best:s,ecmp:a,step:a.length>1?9:r.step,name:a.length>1?"Multipath ECMP":r.name,why:a.length>1?`${a.length} equal-cost paths installed`:r.why}}function Yr(i,e){if(!e||e==="*")return!0;let t=Number(i);return String(e).split(/[|,]/).some(n=>n.trim().split("&").every(s=>{let r=s.trim().match(/^(>=|<=|>|<|!=|=)?\s*(\d+)$/);if(!r)return!1;let o=r[1]||"=",a=Number(r[2]);return o==="="?t===a:o==="!="?t!==a:o===">="?t>=a:o==="<="?t<=a:o===">"?t>a:t<a}))}function Wi(i,e){let t=0,n=0,s=0,r=0;return{rows:e.map(a=>{let l=i.find(f=>{let u=f.match||{};return!(u.dstPrefix&&!yl(a.dstIp,u.dstPrefix)||u.ipProto&&!Yr(a.ipProto,u.ipProto)||u.srcPort&&!Yr(a.srcPort,u.srcPort)||u.dstPort&&!Yr(a.dstPort,u.dstPort)||u.packetLength&&!Yr(a.packetLength,u.packetLength))}),c=a.gbps,h="FORWARDED";if(l){let f=l.action?.type||"discard";f==="discard"?(c=0,h="VAPORIZED (rate 0)"):f==="redirect"?(c=a.isAttack?0:a.gbps,h="SCRUBBED (VRF)"):(c=Math.min(a.gbps,.1),h="POLICED")}return a.isAttack?(t+=a.gbps,n+=a.gbps-c):(s+=a.gbps,r+=c),{...a,delivered:Number(c.toFixed(1)),verdict:h}}),atkPct:t?Math.round(n/t*100):100,legPct:s?Math.round(r/s*100):100}}var Ps=class{constructor(e){this.links=JSON.parse(JSON.stringify(e.links||[])),this.roas=JSON.parse(JSON.stringify(e.roas||[])),this.routers={};for(let t of e.routers||[])this.routers[t.id]={id:t.id,name:t.name||t.id,asn:Number(t.asn),confedId:t.confedId?Number(t.confedId):null,routerId:t.routerId||"1.1.1.1",loopback:t.loopback||t.routerId||"1.1.1.1",vendor:t.vendor||"cisco",x:t.x??400,y:t.y??210,role:t.role||"edge",clusterId:t.clusterId||null,staticRoutes:JSON.parse(JSON.stringify(t.staticRoutes||[])),networks:JSON.parse(JSON.stringify(t.networks||[])),aggregates:JSON.parse(JSON.stringify(t.aggregates||[])),neighbors:JSON.parse(JSON.stringify(t.neighbors||[])),policies:JSON.parse(JSON.stringify(t.policies||{prefixLists:{},asPathLists:{},routeMaps:{}})),options:{alwaysCompareMed:!1,compareRouterId:!1,maximumPaths:1,rpkiDropInvalid:!1,dropBogons:!1,gracefulRestart:!1,bfd:!1,...t.options||{}},adjRibIn:[],locRib:{},adjRibOut:{},fib:[]};this.converge()}getRouter(e){return this.routers[e]||null}getLink(e,t){return this.links.find(n=>n.from===e&&n.to===t||n.from===t&&n.to===e)}toggleCable(e){return this.links[e]?(this.links[e].plugged=this.links[e].plugged===!1,this.converge(),this.links[e]):null}evalFsm(e,t){if(t.shutdown)return{state:"Idle",reason:"Admin shutdown (Cease)"};let n=this.routers[t.peerRouterId];if(!n)return{state:"Active",reason:"Peer IP unreachable"};let s=this.getLink(e.id,n.id);if(s&&s.plugged===!1)return{state:"Idle",reason:`Fiber ${s.label||""} SEVERED / UNPLUGGED`};let r=n.neighbors.find(h=>h.peerRouterId===e.id);if(!r||r.shutdown)return{state:"Active",reason:`Peer ${n.name} not listening on TCP 179`};if(t.useLoopback&&(!t.updateSource||!r.updateSource))return{state:"Active",reason:"Loopback peering requires update-source Loopback0"};let o=e.asn!==n.asn,a=t.hops??(t.useLoopback&&o?2:1);if(o&&a>1&&Number(t.ebgpMultihop||1)<a)return{state:"Idle",reason:`eBGP TTL=1: requires ebgp-multihop ${a}`};if((t.password||r.password)&&t.password!==r.password)return{state:"Active",reason:"TCP MD5/AO auth mismatch"};let l=n.confedId&&n.confedId!==e.confedId?n.confedId:n.asn,c=e.confedId&&e.confedId!==n.confedId?e.confedId:e.asn;return Number(t.remoteAs)!==l||Number(r.remoteAs)!==c?{state:"OpenSent",reason:`NOTIFICATION 2/2 Bad Peer AS (expected ${t.remoteAs}, got ${l})`}:e.routerId===n.routerId?{state:"OpenConfirm",reason:`NOTIFICATION 2/3 Duplicate Router-ID ${e.routerId}`}:{state:"Established",reason:`TCP 179 Established${t.bfd?" \xB7 BFD Up":""}${e.options.gracefulRestart?" \xB7 GR":""}`}}matchPfxList(e,t,n){let s=e.policies?.prefixLists?.[t];if(!s?.length)return!0;let r=si(n);for(let o of s){let a=si(o.prefix);if(!a)continue;let l=o.ge??a.len,c=o.le??(o.ge!==void 0?32:a.len);if(Jr(o.prefix,n)&&r.len>=l&&r.len<=c)return o.action!=="deny"}return!1}matchAsList(e,t,n){let s=e.policies?.asPathLists?.[t];if(!s?.length)return!0;for(let r of s)if(wd(n,r.regex).hit)return r.action!=="deny";return!1}applyMap(e,t,n){let s=e.policies?.routeMaps?.[t];if(!s?.length)return{ok:!0,route:n};for(let r of s){if(r.matchPfx&&!this.matchPfxList(e,r.matchPfx,n.prefix))continue;if(r.action==="deny")return{ok:!1,route:n};let o=JSON.parse(JSON.stringify(n));return r.setLocalPref!==void 0&&(o.localPref=Number(r.setLocalPref)),r.setMed!==void 0&&(o.med=Number(r.setMed)),r.prependAs&&(o.asPath=[...Array(Number(r.prependCount||1)).fill(Number(r.prependAs)),...o.asPath||[]]),r.addCommunity&&(o.communities=[...new Set([...o.communities||[],r.addCommunity])]),{ok:!0,route:o}}return{ok:!1,route:n}}isNhUp(e,t){if(!t||t==="0.0.0.0"||t==="Null0"||e.neighbors.some(s=>s.ip===t)||e.neighbors.some(s=>this.routers[s.peerRouterId]?.role==="rs"&&yl(t,s.ip.replace(/\.\d+$/,".0/24"))))return!0;let n=Object.values(this.routers).find(s=>s.loopback===t||s.routerId===t);return!!(n&&n.asn===e.asn)}converge(){for(let e of Object.values(this.routers)){for(let t of e.neighbors){let n=this.evalFsm(e,t);t.fsmState=n.state,t.fsmReason=n.reason}e.adjRibIn=[],e.locRib={},e.adjRibOut={};for(let t of e.networks)e.adjRibIn.push(Sl({id:`${e.id}-loc-${t.prefix}`,prefix:t.prefix,nextHop:"0.0.0.0",originated:!0,localPref:t.localPref??100,origin:t.origin||"i",med:t.med??0,asPath:t.asPath?[...t.asPath]:[],routerId:e.routerId,communities:t.communities||[],rpkiState:ah(t.prefix,e.asn,this.roas),learnedFromRouterId:e.id}))}for(let e=0;e<10;e++){let t=!1;for(let n of Object.values(this.routers)){let s={};for(let r of n.adjRibIn)(s[r.prefix]||=[]).push(r);for(let r of n.aggregates){let o=Object.keys(s).filter(a=>a!==r.prefix&&Jr(r.prefix,a));if(o.length){let a=new Set;o.forEach(l=>{let c=ch(s[l],n.options).best;c&&c.asPath.forEach(h=>typeof h=="number"&&a.add(h))}),(s[r.prefix]||=[]).push(Sl({id:`${n.id}-agg-${r.prefix}`,prefix:r.prefix,nextHop:"0.0.0.0",originated:!0,asPath:r.asSet&&a.size?[`{${[...a].join(",")}}`]:[],routerId:n.routerId,learnedFromRouterId:n.id})),r.summaryOnly&&o.forEach(l=>s[l].forEach(c=>{c.suppressed=!0}))}}n.locRib={};for(let[r,o]of Object.entries(s))n.locRib[r]={...ch(o,n.options),candidates:o}}for(let n of Object.values(this.routers))for(let s of n.neighbors){if(s.fsmState!=="Established")continue;let r=this.routers[s.peerRouterId],o=r?.neighbors.find(f=>f.peerRouterId===n.id);if(!r||!o)continue;let a=n.asn===r.asn,l=!a&&n.confedId&&n.confedId===r.confedId,c=!a&&!l;n.adjRibOut[s.ip]=[];let h=0;for(let[f,u]of Object.entries(n.locRib)){let p=u.best;if(!p||p.suppressed||p.learnedFromRouterId===r.id)continue;let x=(p.communities||[]).map(M=>rh[M]||M);if(x.includes("NO_ADVERTISE")||c&&x.includes("NO_EXPORT")||a&&p.sessionType==="ibgp"&&(!(n.role==="rr"||n.neighbors.some(A=>A.routeReflectorClient))||!p.learnedFromClient&&!s.routeReflectorClient)||c&&p.otc&&(s.bgpRole==="provider"||s.bgpRole==="peer"))continue;let _=JSON.parse(JSON.stringify(p));if(_.id=`${n.id}->${r.id}:${f}`,_.weight=Number(o.weight??0),_.originated=!1,_.learnedFromRouterId=n.id,_.learnedFromClient=!!o.routeReflectorClient,_.neighborIp=o.ip,_.routerId=n.routerId,_.age=(p.age||100)-1,a)_.sessionType="ibgp",(s.nextHopSelf||p.nextHop==="0.0.0.0")&&(_.nextHop=n.loopback),p.sessionType==="ibgp"&&(_.originatorId=p.originatorId||p.routerId,_.clusterList=[n.clusterId||n.routerId,...p.clusterList||[]]);else if(l)_.sessionType="confed-ebgp",_.asPath=[`(${n.asn})`,...p.asPath||[]],(s.nextHopSelf||p.nextHop==="0.0.0.0")&&(_.nextHop=o.ip);else{_.sessionType="ebgp";let M=n.confedId||n.asn,A=(p.asPath||[]).filter(b=>!(typeof b=="string"&&b.startsWith("(")));_.asPath=n.role==="rs"?A:[M,...A],_.nextHop=n.role==="rs"&&p.nextHop!=="0.0.0.0"?p.nextHop:o.ip,_.localPref=100,_.originatorId=null,_.clusterList=[],s.sendCommunity||(_.communities=[]),(s.bgpRole==="customer"||s.bgpRole==="peer")&&!_.otc&&(_.otc=M)}if((s.gracefulShutdown||o.gracefulShutdown)&&(_.communities=[...new Set([..._.communities||[],"65535:0"])]),s.prefixListOut&&!this.matchPfxList(n,s.prefixListOut,f)||s.asPathListOut&&!this.matchAsList(n,s.asPathListOut,p.asPath))continue;if(s.routeMapOut){let M=this.applyMap(n,s.routeMapOut,_);if(!M.ok)continue;_=M.route}if(n.adjRibOut[s.ip].push(_),a&&(_.originatorId===r.routerId||_.clusterList.includes(r.clusterId||r.routerId)))continue;let d=r.confedId||r.asn;if(c&&_.asPath.filter(M=>Number(M)===d).length>0&&(_.asPathLoop=!0),c&&o.bgpRole==="customer"&&_.otc||o.prefixListIn&&!this.matchPfxList(r,o.prefixListIn,f)||o.asPathListIn&&!this.matchAsList(r,o.asPathListIn,_.asPath))continue;if(o.routeMapIn){let M=this.applyMap(r,o.routeMapIn,_);if(!M.ok)continue;_=M.route}if(h++,o.maxPrefix&&h>o.maxPrefix)continue;let m=(_.communities||[]).map(M=>rh[M]||M);m.includes("GRACEFUL_SHUTDOWN")&&(_.localPref=0),m.includes("BLACKHOLE")&&(_.nextHop="Null0"),_.nextHopReachable=this.isNhUp(r,_.nextHop),_.rpkiState=ah(_.prefix,Ad(_,n.asn),this.roas);let v=r.adjRibIn.findIndex(M=>M.id===_.id),w=JSON.stringify(_);v===-1?(r.adjRibIn.push(_),t=!0):JSON.stringify(r.adjRibIn[v])!==w&&(r.adjRibIn[v]=_,t=!0)}}if(!t)break}for(let e of Object.values(this.routers)){let t=[];for(let n of e.staticRoutes||[]){let s=e.neighbors.find(o=>o.ip===n.nextHop)?.peerRouterId||n.nextRouterId,r=s?this.getLink(e.id,s):null;r&&r.plugged===!1||t.push({proto:"S",prefix:n.prefix,len:si(n.prefix)?.len||0,nextHop:n.nextHop,nextRouterId:s,ad:1})}for(let[n,s]of Object.entries(e.locRib)){if(!s.best)continue;let r=s.best,o=Object.values(this.routers).find(l=>l.role==="rs")?.neighbors.find(l=>l.ip===r.nextHop)?.peerRouterId,a=r.nextHop==="0.0.0.0"?e.id:r.nextHop==="Null0"?"Null0":e.neighbors.find(l=>l.ip===r.nextHop)?.peerRouterId||o||Object.values(this.routers).find(l=>l.loopback===r.nextHop)?.id||r.learnedFromRouterId;t.push({proto:"B",prefix:n,len:si(n)?.len||0,nextHop:r.nextHop,nextRouterId:a,ad:r.sessionType==="ebgp"?20:200,best:r,ecmp:s.ecmp.length})}t.sort((n,s)=>s.len-n.len||n.ad-s.ad),e.fib=t}}trace(e,t){let n=[],s=new Set,r=e;for(let o=0;o<12;o++){let a=this.routers[r];if(!a)return{reached:!1,status:"UNKNOWN",hops:n};let l=a.fib.find(f=>yl(t,f.prefix));if(!l)return n.push({routerId:r,name:a.name,asn:a.asn,action:"DROP (No Route)"}),{reached:!1,status:"BLACKHOLE",hops:n};if(l.nextHop==="Null0")return n.push({routerId:r,name:a.name,asn:a.asn,prefix:l.prefix,action:"NULL0 DISCARD"}),{reached:!1,status:"NULL0",hops:n};if(l.nextHop==="0.0.0.0")return n.push({routerId:r,name:a.name,asn:a.asn,prefix:l.prefix,action:"DELIVERED"}),{reached:!0,status:"DELIVERED",destinationRouterId:r,hops:n};if(s.has(r))return{reached:!1,status:"ROUTING_LOOP",hops:n};s.add(r);let c=l.nextRouterId,h=this.getLink(r,c);if(h&&h.plugged===!1)return n.push({routerId:r,name:a.name,asn:a.asn,action:"FIBER SEVERED"}),{reached:!1,status:"LINK_DOWN",hops:n};n.push({routerId:r,name:a.name,asn:a.asn,prefix:l.prefix,action:`-> ${this.routers[c]?.name||l.nextHop}`}),r=c}return{reached:!1,status:"TTL",hops:n}}};function bl(i,e){if(e==="junos"){let n=[`set routing-options router-id ${i.routerId}`,`set routing-options autonomous-system ${i.asn}`];return i.staticRoutes.forEach(s=>n.push(`set routing-options static route ${s.prefix} next-hop ${s.nextHop}`)),i.neighbors.forEach(s=>{let r=s.remoteAs===i.asn?"IBGP":`EBGP_AS${s.remoteAs}`;n.push(`set protocols bgp group ${r} type ${s.remoteAs===i.asn?"internal":"external"}`),n.push(`set protocols bgp group ${r} neighbor ${s.ip} peer-as ${s.remoteAs}`),s.nextHopSelf&&n.push(`set protocols bgp group ${r} export NEXT_HOP_SELF`),s.routeReflectorClient&&n.push(`set protocols bgp group ${r} cluster ${i.clusterId||i.routerId}`)}),n.join(`
`)}if(e==="huawei"){let n=[`bgp ${i.asn}`,` router-id ${i.routerId}`];return i.staticRoutes.forEach(s=>n.push(`ip route-static ${s.prefix} ${s.nextHop}`)),i.networks.forEach(s=>n.push(` network ${s.prefix}`)),i.neighbors.forEach(s=>{n.push(` peer ${s.ip} as-number ${s.remoteAs}`),s.nextHopSelf&&n.push(` peer ${s.ip} next-hop-local`),s.routeReflectorClient&&n.push(` peer ${s.ip} reflect-client`)}),n.join(`
`)}if(e==="mikrotik"){let n=[`/routing/bgp/template set default as=${i.asn} router-id=${i.routerId}`];return i.staticRoutes.forEach(s=>n.push(`/ip/route/add dst-address=${s.prefix} gateway=${s.nextHop}`)),i.neighbors.forEach(s=>n.push(`/routing/bgp/connection/add name=peer-${s.peerRouterId} remote.address=${s.ip} remote.as=${s.remoteAs}${s.nextHopSelf?" nexthop-choice=force-self":""}`)),n.join(`
`)}let t=[`router bgp ${i.asn}`,` bgp router-id ${i.routerId}`];return i.confedId&&t.push(` bgp confederation identifier ${i.confedId}`),i.clusterId&&t.push(` bgp cluster-id ${i.clusterId}`),i.options.rpkiDropInvalid&&t.push(" bgp bestpath prefix-validate disallow-invalid"),i.options.dropBogons&&t.push(" bgp filter-bogons enabled"),i.options.gracefulRestart&&t.push(" bgp graceful-restart"),i.options.maximumPaths>1&&t.push(` maximum-paths ${i.options.maximumPaths}`),i.staticRoutes.forEach(n=>t.push(`ip route ${n.prefix} ${n.nextHop}`)),i.networks.forEach(n=>t.push(` network ${n.prefix}`)),i.aggregates.forEach(n=>t.push(` aggregate-address ${n.prefix}${n.summaryOnly?" summary-only":""}${n.asSet?" as-set":""}`)),i.neighbors.forEach(n=>{t.push(` neighbor ${n.ip} remote-as ${n.remoteAs}`),n.updateSource&&t.push(` neighbor ${n.ip} update-source ${n.updateSource}`),n.ebgpMultihop>1&&t.push(` neighbor ${n.ip} ebgp-multihop ${n.ebgpMultihop}`),n.nextHopSelf&&t.push(` neighbor ${n.ip} next-hop-self`),n.routeReflectorClient&&t.push(` neighbor ${n.ip} route-reflector-client`),n.sendCommunity&&t.push(` neighbor ${n.ip} send-community both`),n.bfd&&t.push(` neighbor ${n.ip} fall-over bfd`),n.bgpRole&&t.push(` neighbor ${n.ip} role ${n.bgpRole}`),n.maxPrefix&&t.push(` neighbor ${n.ip} maximum-prefix ${n.maxPrefix}`),n.gracefulShutdown&&t.push(` neighbor ${n.ip} graceful-shutdown`),n.routeMapIn&&t.push(` neighbor ${n.ip} route-map ${n.routeMapIn} in`),n.routeMapOut&&t.push(` neighbor ${n.ip} route-map ${n.routeMapOut} out`),n.prefixListIn&&t.push(` neighbor ${n.ip} prefix-list ${n.prefixListIn} in`),n.asPathListOut&&t.push(` neighbor ${n.ip} filter-list ${n.asPathListOut} out`)}),t.join(`
`)}function hh(i,e,t,n="cisco"){let s=i.getRouter(e),r=String(t||"").trim(),o=r.toLowerCase();if(!r)return{ok:!0,out:""};if(o==="help"||o==="?")return{ok:!0,out:[`[${n.toUpperCase()} + Cross-Platform CLI]`,"  show bgp summary | display bgp peer | /routing/bgp/session/print","  show bgp ipv4 unicast | display bgp routing-table | show ip route","  show route advertising-protocol bgp <ip> | show route receive-protocol bgp <ip>","  show configuration protocols bgp | ping <ip> | traceroute <ip>","  ip route <pfx/len> <nh> | network <pfx/len>","  neighbor <ip> remote-as <asn> | next-hop-self | route-reflector-client","  neighbor <ip> update-source lo0 | ebgp-multihop <n> | local-pref <val> | prepend <as> <n>","  neighbor <ip> community NO_EXPORT | role customer | maximum-prefix <n> | fall-over bfd","  neighbor <ip> no shutdown | no prefix-list in | filter-list <acl> out","  ip as-path access-list <acl> permit <regex> | aggregate-address <pfx> summary-only as-set","  maximum-paths <n> | bgp rpki drop-invalid | bgp filter-bogons | bgp graceful-restart"].join(`
`)};if(/^(show\s+(ip\s+)?bgp\s+summary|display\s+bgp\s+peer|\/routing\/bgp\/session\/print)$/i.test(r))return{ok:!0,out:`Router ${s.name} (AS ${s.asn}, RID ${s.routerId}, ${n.toUpperCase()})
Neighbor         AS       State         Diagnostics
`+s.neighbors.map(c=>`${c.ip.padEnd(16)} ${String(c.remoteAs).padEnd(8)} ${c.fsmState.padEnd(13)} ${c.fsmReason}`).join(`
`)};if(/^(show\s+(ip\s+)?bgp(\s+ipv4\s+unicast)?|display\s+bgp\s+routing-table)$/i.test(r)){let c=[`BGP Table on ${s.name} (* valid, > best, m ECMP, V RPKI-Valid, I RPKI-Invalid)`];for(let[h,f]of Object.entries(s.locRib))for(let u of f.candidates){let p=`${u.nextHopReachable&&!u.asPathLoop?"*":" "}${f.best?.id===u.id?">":f.ecmp.some(x=>x.id===u.id)?"m":" "}${u.rpkiState==="valid"?"V":u.rpkiState==="invalid"?"I":" "}`;c.push(`${p} ${h.padEnd(17)} NH:${u.nextHop.padEnd(13)} LP:${String(u.localPref).padEnd(4)} MED:${String(u.med).padEnd(4)} PATH:${Vi(u.asPath)||"(local)"} ${u.origin}`)}return{ok:!0,out:c.join(`
`)}}if(/^(show\s+(ip\s+)?route|display\s+ip\s+routing-table|\/ip\/route\/print)$/i.test(r))return{ok:!0,out:`FIB on ${s.name}:
`+(s.fib.map(c=>`[${c.proto} AD:${c.ad}] ${c.prefix.padEnd(18)} via ${c.nextHop} (${i.getRouter(c.nextRouterId)?.name||c.nextHop})`).join(`
`)||"(empty)")};let a;if(a=r.match(/^show\s+route\s+advertising-protocol\s+bgp\s+(\S+)$/i)){let c=s.adjRibOut[a[1]]||[];return{ok:!0,out:`Adj-RIB-Out to ${a[1]}:
`+(c.map(h=>`  ${h.prefix.padEnd(18)} NH:${h.nextHop} PATH:[${Vi(h.asPath)}]`).join(`
`)||"  (none)")}}if(a=r.match(/^show\s+route\s+receive-protocol\s+bgp\s+(\S+)$/i)){let c=s.adjRibIn.filter(h=>h.neighborIp===a[1]);return{ok:!0,out:`Adj-RIB-In from ${a[1]}:
`+(c.map(h=>`  ${h.prefix.padEnd(18)} NH:${h.nextHop} LP:${h.localPref} PATH:[${Vi(h.asPath)}] RPKI:${h.rpkiState}`).join(`
`)||"  (none)")}}if(/^(show\s+configuration\s+protocols\s+bgp|show\s+running-config|show\s+run|display\s+current-configuration|\/routing\/bgp\/connection\/print)$/i.test(r))return{ok:!0,out:bl(s,n)};if(/^(ping|traceroute)\s+(\S+)$/i.test(r)){let c=r.split(/\s+/)[1],h=i.trace(e,c);return{ok:!0,out:`${r.split(/\s+/)[0].toUpperCase()} ${c}:
`+h.hops.map((f,u)=>`  ${u+1}. ${f.name} (AS${f.asn}) ${f.prefix||""} ${f.action}`).join(`
`)+`
=> ${h.reached?"REACHABLE (1.2ms)":h.status}`}}let l=c=>s.neighbors.find(h=>h.ip===c||h.peerRouterId.toLowerCase()===c.toLowerCase());if(a=r.match(/^(?:ip\s+route|ip\s+route-static)\s+(\d+\.\d+\.\d+\.\d+\/\d+)\s+(\d+\.\d+\.\d+\.\d+)$/i))return s.staticRoutes=s.staticRoutes.filter(c=>c.prefix!==a[1]),s.staticRoutes.push({prefix:a[1],nextHop:a[2]}),i.converge(),{ok:!0,mutated:!0,out:`Installed static route ${a[1]} via ${a[2]}.`};if((a=r.match(/^(?:neighbor|peer)\s+(\S+)\s+(?:remote-as|as-number)\s+(\d+)$/i))||(a=r.match(/^set\s+protocols\s+bgp\s+group\s+\S+\s+neighbor\s+(\S+)\s+peer-as\s+(\d+)$/i))){let c=l(a[1]);return c?(c.remoteAs=Number(a[2]),i.converge(),{ok:!0,mutated:!0,out:`Set remote-as ${c.remoteAs} -> FSM: ${c.fsmState}.`}):{ok:!1,out:`% Neighbor ${a[1]} not found.`}}if(a=r.match(/^(?:neighbor|peer)\s+(\S+)\s+(?:next-hop-self|next-hop-local)$/i)){let c=l(a[1]);return c?(c.nextHopSelf=!0,i.converge(),{ok:!0,mutated:!0,out:`Enabled next-hop-self toward ${c.ip}.`}):{ok:!1,out:"% Not found."}}if(a=r.match(/^(?:neighbor|peer)\s+(\S+)\s+(?:route-reflector-client|reflect-client)$/i)){let c=l(a[1]);return c?(c.routeReflectorClient=!0,s.role="rr",s.clusterId||=s.routerId,i.converge(),{ok:!0,mutated:!0,out:`Added RR client ${c.ip}.`}):{ok:!1,out:"% Not found."}}if(a=r.match(/^neighbor\s+(\S+)\s+update-source\s+(\S+)$/i)){let c=l(a[1]);return c?(c.updateSource=a[2],i.converge(),{ok:!0,mutated:!0,out:`Set update-source ${a[2]} -> ${c.fsmState}.`}):{ok:!1,out:"% Not found."}}if(a=r.match(/^neighbor\s+(\S+)\s+ebgp-multihop(?:\s+(\d+))?$/i)){let c=l(a[1]);return c?(c.ebgpMultihop=Number(a[2]||255),i.converge(),{ok:!0,mutated:!0,out:`Set ebgp-multihop ${c.ebgpMultihop} -> ${c.fsmState}.`}):{ok:!1,out:"% Not found."}}if(a=r.match(/^neighbor\s+(\S+)\s+local-pref\s+(\d+)$/i)){let c=l(a[1]);if(!c)return{ok:!1,out:"% Not found."};let h=`LP_${c.ip}`;return s.policies.routeMaps[h]=[{action:"permit",setLocalPref:Number(a[2])}],c.routeMapIn=h,i.converge(),{ok:!0,mutated:!0,out:`Applied inbound LOCAL_PREF ${a[2]} on ${c.ip}.`}}if(a=r.match(/^neighbor\s+(\S+)\s+med\s+(\d+)$/i)){let c=l(a[1]);if(!c)return{ok:!1,out:"% Not found."};let h=`MED_${c.ip}`;return s.policies.routeMaps[h]=[{action:"permit",setMed:Number(a[2])}],c.routeMapOut=h,i.converge(),{ok:!0,mutated:!0,out:`Applied outbound MED ${a[2]} toward ${c.ip}.`}}if(a=r.match(/^neighbor\s+(\S+)\s+prepend\s+(\d+)(?:\s+(\d+))?$/i)){let c=l(a[1]);if(!c)return{ok:!1,out:"% Not found."};let h=`PR_${c.ip}`;return s.policies.routeMaps[h]=[{action:"permit",prependAs:Number(a[2]),prependCount:Number(a[3]||2)}],c.routeMapOut=h,i.converge(),{ok:!0,mutated:!0,out:`Prepended AS ${a[2]} x${a[3]||2} outbound to ${c.ip}.`}}if(a=r.match(/^neighbor\s+(\S+)\s+community\s+(\S+)$/i)){let c=l(a[1]);if(!c)return{ok:!1,out:"% Not found."};let h=`CM_${c.ip}`;return s.policies.routeMaps[h]=[{action:"permit",addCommunity:a[2].toUpperCase()}],c.routeMapOut=h,c.sendCommunity=!0,i.converge(),{ok:!0,mutated:!0,out:`Tagged outbound community ${a[2].toUpperCase()}.`}}if(a=r.match(/^neighbor\s+(\S+)\s+send-community/i)){let c=l(a[1]);return c?(c.sendCommunity=!0,i.converge(),{ok:!0,mutated:!0,out:"Enabled send-community."}):{ok:!1,out:"% Not found."}}if(a=r.match(/^neighbor\s+(\S+)\s+role\s+(customer|provider|peer)$/i)){let c=l(a[1]);return c?(c.bgpRole=a[2].toLowerCase(),i.converge(),{ok:!0,mutated:!0,out:`Configured RFC 9234 role '${c.bgpRole}'.`}):{ok:!1,out:"% Not found."}}if(a=r.match(/^neighbor\s+(\S+)\s+maximum-prefix\s+(\d+)$/i)){let c=l(a[1]);return c?(c.maxPrefix=Number(a[2]),i.converge(),{ok:!0,mutated:!0,out:`Set maximum-prefix ${c.maxPrefix}.`}):{ok:!1,out:"% Not found."}}if(a=r.match(/^neighbor\s+(\S+)\s+fall-over\s+bfd$/i)){let c=l(a[1]);return c?(c.bfd=!0,i.converge(),{ok:!0,mutated:!0,out:"Enabled sub-second BFD."}):{ok:!1,out:"% Not found."}}if(a=r.match(/^neighbor\s+(\S+)\s+graceful-shutdown$/i)){let c=l(a[1]);return c?(c.gracefulShutdown=!0,c.sendCommunity=!0,i.converge(),{ok:!0,mutated:!0,out:"Enabled Graceful Shutdown (65535:0)."}):{ok:!1,out:"% Not found."}}if(a=r.match(/^(?:no\s+neighbor\s+(\S+)\s+shutdown|neighbor\s+(\S+)\s+no\s+shutdown)$/i)){let c=l(a[1]||a[2]);return c?(c.shutdown=!1,i.converge(),{ok:!0,mutated:!0,out:`Neighbor ${c.ip} UP -> ${c.fsmState}.`}):{ok:!1,out:"% Not found."}}if(a=r.match(/^neighbor\s+(\S+)\s+no\s+prefix-list\s+(in|out)$/i)){let c=l(a[1]);return c?(a[2].toLowerCase()==="in"?delete c.prefixListIn:delete c.prefixListOut,i.converge(),{ok:!0,mutated:!0,out:`Removed ${a[2]} prefix-list.`}):{ok:!1,out:"% Not found."}}if(a=r.match(/^neighbor\s+(\S+)\s+filter-list\s+(\S+)\s+(in|out)$/i)){let c=l(a[1]);return c?(a[3].toLowerCase()==="in"?c.asPathListIn=a[2]:c.asPathListOut=a[2],i.converge(),{ok:!0,mutated:!0,out:`Applied filter-list ${a[2]} ${a[3]}.`}):{ok:!1,out:"% Not found."}}if(a=r.match(/^ip\s+as-path\s+access-list\s+(\S+)\s+(permit|deny)\s+(.+)$/i))return(s.policies.asPathLists[a[1]]||=[]).push({action:a[2].toLowerCase(),regex:a[3].trim()}),i.converge(),{ok:!0,mutated:!0,out:`Added AS-path ACL ${a[1]} ${a[2]} ${a[3].trim()}.`};if(a=r.match(/^network\s+(\d+\.\d+\.\d+\.\d+\/\d+)$/i))return s.networks.some(c=>c.prefix===a[1])||s.networks.push({prefix:a[1],origin:"i"}),i.converge(),{ok:!0,mutated:!0,out:`Advertised network ${a[1]}.`};if(a=r.match(/^aggregate-address\s+(\d+\.\d+\.\d+\.\d+\/\d+)(.*)$/i)){let c=(a[2]||"").toLowerCase();return s.aggregates.push({prefix:a[1],summaryOnly:c.includes("summary-only"),asSet:c.includes("as-set")}),i.converge(),{ok:!0,mutated:!0,out:`Configured aggregate-address ${a[1]}${c}.`}}return(a=r.match(/^maximum-paths\s+(\d+)$/i))?(s.options.maximumPaths=Number(a[1]),i.converge(),{ok:!0,mutated:!0,out:`Enabled maximum-paths ${a[1]}.`}):/^(?:bgp\s+)?rpki\s+drop-invalid$/i.test(r)?(s.options.rpkiDropInvalid=!0,i.converge(),{ok:!0,mutated:!0,out:"Enabled RPKI ROV drop-invalid!"}):/^bgp\s+filter-bogons$/i.test(r)?(s.options.dropBogons=!0,i.converge(),{ok:!0,mutated:!0,out:"Enabled Bogon prefix filter!"}):/^bgp\s+graceful-restart$/i.test(r)?(s.options.gracefulRestart=!0,i.converge(),{ok:!0,mutated:!0,out:"Enabled Graceful Restart!"}):{ok:!1,out:`% Unrecognized command '${r}'. Type 'help'.`}}var wn=[{num:1,title:"Networking Foundations",env:"Orbital Sector-01 NOC",xp:300,timeLimit:240,defaultRouter:"R1",trace:{from:"R1",ip:"198.51.100.10"},story:"Welcome aboard Orbital NOC Sector-01! The primary optical tether between R1-Cisco and R2-Junos is severed and sparking. Repair the physical fiber bridge ([F]) and install a static route to 198.51.100.0/24!",scenario:"Walk ARIA-7 to the sparking relay or press [F] to fire the Cyan Energy Tether linking R1 \u2194 R2, then open R1's Holo-Terminal ([E]) and run `ip route 198.51.100.0/24 10.0.12.2`.",rfc:["CIDR `/24` provides 254 usable host IPs; routers always forward via **Longest Prefix Match**.","An **Autonomous System (AS)** is a network under one administrative policy interconnected globally via BGP."],vendorCheat:`Cisco: ip route 198.51.100.0/24 10.0.12.2
Huawei: ip route-static 198.51.100.0/24 10.0.12.2`,explain:"Restoring the optical tether brings Layer-1 carrier detect online, and adding the static route (AD 1) populates R1's FIB so packets reach 198.51.100.10.",unlock:"Optical Tether Gauntlet & Catalyst Core Monolith",guided:[{label:"1. Fire Cyan Tether: Link Fiber R1 \u2194 R2 [F]",cableIdx:0},{label:"2. Install Static Route 198.51.100.0/24 on R1",rid:"R1",cmd:"ip route 198.51.100.0/24 10.0.12.2"}],hints:["Press [F] to tether the sparking fiber link, then press [E] on R1 and run `ip route 198.51.100.0/24 10.0.12.2`."],topo:{routers:[{id:"R1",name:"R1-Cisco",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:240,y:210,role:"customer",networks:[],neighbors:[{ip:"10.0.12.2",peerRouterId:"R2",remoteAs:65002,shutdown:!0}]},{id:"R2",name:"R2-Junos",asn:65002,vendor:"junos",routerId:"2.2.2.2",x:560,y:210,role:"provider",networks:[{prefix:"198.51.100.0/24",origin:"i"}],neighbors:[{ip:"10.0.12.1",peerRouterId:"R1",remoteAs:65001,shutdown:!0}]}],links:[{from:"R1",to:"R2",label:"OPTICAL-10G",plugged:!1}]},objs:[{t:"Tether physical fiber bridge R1 \u2194 R2 [F]",fn:i=>i.links[0].plugged!==!1},{t:"Configure static route so 198.51.100.10 is reachable",fn:i=>i.trace("R1","198.51.100.10").reached}],quiz:[{q:"Usable host addresses in a `/24` IPv4 subnet?",opts:["126","254","510","65534"],ans:1,exp:"256 total addresses minus network & broadcast = 254 usable hosts."},{q:"What defines an Autonomous System (AS)?",opts:["One Ethernet switch","IP prefixes under a single administrative routing policy","A VLAN","A DNS zone"],ans:1,exp:"Each AS operates under one administrative policy."},{q:"Which route wins in the FIB: `/22` or `/24`?",opts:["/22","/24 (Longest Prefix Match)","Lowest ASN","Random"],ans:1,exp:"Longest Prefix Match always wins in IP forwarding."}]},{num:2,title:"Introduction to BGP",env:"Orbital Core Deck",xp:350,timeLimit:240,defaultRouter:"R1",trace:{from:"ISP1",ip:"198.51.100.5"},story:"Time to ignite Border Gateway Protocol (BGP-4, RFC 4271)! Bring R1's TCP-179 peering with Carrier AS 64500 online and broadcast your autonomous prefix `198.51.100.0/24` across the orbital relay.",scenario:"Enable R1's neighbor `10.0.12.2` (`no neighbor 10.0.12.2 shutdown`) and originate `198.51.100.0/24` (`network 198.51.100.0/24`).",rfc:["**BGP-4 (RFC 4271)** is a Path-Vector protocol over **TCP port 179**.","Private ASNs: 16-bit `64512\u201365534`, 32-bit `4200000000\u20134294967294`."],vendorCheat:`no neighbor 10.0.12.2 shutdown
network 198.51.100.0/24`,explain:"Removing shutdown establishes TCP 179 and `network` advertises 198.51.100.0/24 with ORIGIN=IGP (`i`) and AS_PATH `[65001]`.",unlock:"Juniper MX-Quantum Core Monolith",guided:[{label:"1. Activate TCP 179 peer on R1",rid:"R1",cmd:"no neighbor 10.0.12.2 shutdown"},{label:"2. Advertise 198.51.100.0/24 on R1",rid:"R1",cmd:"network 198.51.100.0/24"}],hints:["Run `no neighbor 10.0.12.2 shutdown` and `network 198.51.100.0/24` on R1."],topo:{routers:[{id:"R1",name:"R1-HQ",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:240,y:210,role:"customer",networks:[],neighbors:[{ip:"10.0.12.2",peerRouterId:"ISP1",remoteAs:64500,shutdown:!0}]},{id:"ISP1",name:"ISP1-Carrier",asn:64500,vendor:"junos",routerId:"2.2.2.2",x:560,y:210,role:"provider",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.0.12.1",peerRouterId:"R1",remoteAs:65001}]}],links:[{from:"R1",to:"ISP1",label:"TRANSIT-01",plugged:!0}]},objs:[{t:"Establish BGP session R1 \u2194 ISP1",fn:i=>i.getRouter("R1").neighbors[0].fsmState==="Established"},{t:"ISP1 learns 198.51.100.0/24",fn:i=>!!i.getRouter("ISP1").locRib["198.51.100.0/24"]?.best}],quiz:[{q:"BGP-4 belongs to which protocol class?",opts:["Link-State","Path-Vector","Pure Hop-Count","Layer-2"],ans:1,exp:"BGP is a Path-Vector protocol carrying traversed ASNs."},{q:"16-bit Private ASN range?",opts:["1\u20131024","64512\u201365534","20000\u201330000","65535 only"],ans:1,exp:"64512\u201365534 are 16-bit private ASNs."},{q:"Why TCP port 179?",opts:["Multicast","Reliable ordered delivery of incremental UPDATEs","Bypasses IP","Zero latency"],ans:1,exp:"TCP handles reliability so BGP only sends deltas and Keepalives."}]},{num:3,title:"eBGP Peering & 6-State FSM",env:"Deep-Space Telecom Array",xp:400,timeLimit:240,defaultRouter:"R1",trace:{from:"R1",ip:"203.0.113.20"},story:"Two carrier sessions are failing! R1\u2194R2 is stuck in OpenSent (Bad Peer AS), while R2\u2194R3 peers via Loopback0 across 2 hops and drops due to default eBGP TTL=1!",scenario:"Fix R1 `remote-as 65002`, and configure `update-source Loopback0` + `ebgp-multihop 2` on R3.",rfc:["6 FSM States: `Idle \u2192 Connect \u2192 Active \u2192 OpenSent \u2192 OpenConfirm \u2192 Established`.","eBGP defaults to **TTL=1**; loopback multihop needs `update-source Loopback0` + `ebgp-multihop <hops>`."],vendorCheat:`R1: neighbor 10.0.12.2 remote-as 65002
R3: neighbor 2.2.2.2 update-source Loopback0
R3: neighbor 2.2.2.2 ebgp-multihop 2`,explain:"Fixing the remote-as clears NOTIFICATION 2/2, while update-source + ebgp-multihop 2 lets TCP 179 traverse two hops cleanly.",unlock:"Huawei NE & MikroTik CCR Orbital Nodes",guided:[{label:"1. Fix R1 remote-as -> 65002",rid:"R1",cmd:"neighbor 10.0.12.2 remote-as 65002"},{label:"2. Set update-source lo0 on R3",rid:"R3",cmd:"neighbor 2.2.2.2 update-source Loopback0"},{label:"3. Set ebgp-multihop 2 on R3",rid:"R3",cmd:"neighbor 2.2.2.2 ebgp-multihop 2"}],hints:["Fix R1 remote-as 65002, then add update-source Loopback0 & ebgp-multihop 2 on R3."],topo:{routers:[{id:"R1",name:"R1-Cisco",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:160,y:210,role:"edge",networks:[{prefix:"198.51.100.0/24",origin:"i"}],neighbors:[{ip:"10.0.12.2",peerRouterId:"R2",remoteAs:65999}]},{id:"R2",name:"R2-Huawei",asn:65002,vendor:"huawei",routerId:"2.2.2.2",loopback:"2.2.2.2",x:400,y:210,role:"core",networks:[],neighbors:[{ip:"10.0.12.1",peerRouterId:"R1",remoteAs:65001},{ip:"3.3.3.3",peerRouterId:"R3",remoteAs:65003,useLoopback:!0,updateSource:"Loopback0",ebgpMultihop:2,hops:2}]},{id:"R3",name:"R3-MikroTik",asn:65003,vendor:"mikrotik",routerId:"3.3.3.3",loopback:"3.3.3.3",x:640,y:210,role:"edge",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"2.2.2.2",peerRouterId:"R2",remoteAs:65002,useLoopback:!0,hops:2}]}],links:[{from:"R1",to:"R2"},{from:"R2",to:"R3"}]},objs:[{t:"R1 \u2194 R2 Established",fn:i=>i.getRouter("R1").neighbors[0].fsmState==="Established"},{t:"R2 \u2194 R3 Multihop Established",fn:i=>i.getRouter("R3").neighbors[0].fsmState==="Established"}],quiz:[{q:'What does BGP state "Active" signify?',opts:["Passing traffic","Actively retrying failed TCP 179 connections","Flapping","Idle"],ans:1,exp:"Active is a TCP connection failure state."},{q:"Default IP TTL for eBGP?",opts:["255","64","1","32"],ans:2,exp:"eBGP defaults to TTL=1."},{q:"Error 2/2 NOTIFICATION means?",opts:["Hold Expired","Bad Peer AS","AS Loop","Bogon"],ans:1,exp:"Code 2 Subcode 2 is Bad Peer AS."}]},{num:4,title:"iBGP, Split-Horizon & Route Reflectors",env:"Citadel Core Sector",xp:450,timeLimit:240,defaultRouter:"RR1",trace:{from:"R3",ip:"203.0.113.5"},story:"Internal citadel node R3 is dark! iBGP Split-Horizon blocks RR1 from forwarding routes, and R1 preserved the external ISP next-hop instead of setting `next-hop-self`!",scenario:"Enable `next-hop-self` on R1 toward RR1 (`2.2.2.2`), and add R1 (`1.1.1.1`) & R3 (`3.3.3.3`) as `route-reflector-client` on RR1!",rfc:["iBGP Split-Horizon forbids re-advertising iBGP\u2192iBGP. **Route Reflectors (RFC 4456)** reflect Client routes using `ORIGINATOR_ID` & `CLUSTER_LIST`.","Border routers need **`next-hop-self`** toward iBGP peers."],vendorCheat:`R1: neighbor 2.2.2.2 next-hop-self
RR1: neighbor 1.1.1.1 route-reflector-client
RR1: neighbor 3.3.3.3 route-reflector-client`,explain:"Next-hop-self makes the external prefix resolvable inside AS 65001, and Route Reflector client reflection breaks iBGP split-horizon safely.",unlock:"Twin-Ring Holographic Route Reflector",guided:[{label:"1. Enable next-hop-self on R1 -> RR1",rid:"R1",cmd:"neighbor 2.2.2.2 next-hop-self"},{label:"2. Make R1 RR client on RR1",rid:"RR1",cmd:"neighbor 1.1.1.1 route-reflector-client"},{label:"3. Make R3 RR client on RR1",rid:"RR1",cmd:"neighbor 3.3.3.3 route-reflector-client"}],hints:["Set next-hop-self on R1 and add both 1.1.1.1 & 3.3.3.3 as RR clients on RR1."],topo:{routers:[{id:"R3",name:"R3-Core",asn:65001,vendor:"cisco",routerId:"3.3.3.3",x:150,y:250,role:"core",networks:[{prefix:"10.3.0.0/24",origin:"i"}],neighbors:[{ip:"2.2.2.2",peerRouterId:"RR1",remoteAs:65001,updateSource:"Loopback0"}]},{id:"RR1",name:"RR1-Reflector",asn:65001,vendor:"junos",routerId:"2.2.2.2",clusterId:"2.2.2.2",x:350,y:120,role:"rr",networks:[],neighbors:[{ip:"3.3.3.3",peerRouterId:"R3",remoteAs:65001,updateSource:"Loopback0"},{ip:"1.1.1.1",peerRouterId:"R1",remoteAs:65001,updateSource:"Loopback0"}]},{id:"R1",name:"R1-Border",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:520,y:240,role:"edge",networks:[],neighbors:[{ip:"2.2.2.2",peerRouterId:"RR1",remoteAs:65001,updateSource:"Loopback0",nextHopSelf:!1},{ip:"10.0.14.2",peerRouterId:"ISP",remoteAs:65200}]},{id:"ISP",name:"ISP-Edge",asn:65200,vendor:"huawei",routerId:"4.4.4.4",x:680,y:180,role:"provider",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.0.14.1",peerRouterId:"R1",remoteAs:65001}]}],links:[{from:"R3",to:"RR1"},{from:"RR1",to:"R1"},{from:"R1",to:"ISP"}]},objs:[{t:"Configure RR clients on RR1 & next-hop-self on R1",fn:i=>i.getRouter("RR1").neighbors.every(e=>e.routeReflectorClient)&&!!i.getRouter("R1").neighbors[0].nextHopSelf},{t:"R3 reaches 203.0.113.5",fn:i=>i.trace("R3","203.0.113.5").reached}],quiz:[{q:"iBGP sessions required for a 10-router full mesh?",opts:["10","45","90","100"],ans:1,exp:"N*(N-1)/2 = 45."},{q:"Two RR loop-prevention attributes?",opts:["MED & Weight","ORIGINATOR_ID & CLUSTER_LIST","LP & Origin","AS_SET"],ans:1,exp:"RFC 4456 uses ORIGINATOR_ID and CLUSTER_LIST."},{q:"Can an RR reflect Non-Client \u2192 Non-Client?",opts:["Yes","No \u2014 Non-Clients must be full-meshed","IPv6 only","With MED=0"],ans:1,exp:"Non-Client to Non-Client reflection is forbidden."}]},{num:5,title:"BGP Route Advertisement",env:"Orbital Cloud Gateway",xp:400,timeLimit:240,defaultRouter:"CUST",trace:{from:"REMOTE",ip:"198.51.100.10"},story:"All BGP sessions glow green, yet Remote AS 65300 cannot reach our cloud subnet `198.51.100.0/24` because nobody originated it into BGP!",scenario:"Originate `198.51.100.0/24` on `CUST`, inspect Adj-RIB-Out (`show route advertising-protocol bgp 10.0.12.2`), and verify `ping 198.51.100.10` from `REMOTE`!",rfc:["Prefixes must be originated via `network`, `redistribute`, or `aggregate-address`.","Inspect Adj-RIB-Out with `show route advertising-protocol bgp <peer>`."],vendorCheat:`CUST: network 198.51.100.0/24
CUST: show route advertising-protocol bgp 10.0.12.2`,explain:"Originating 198.51.100.0/24 propagates it through AS 65100 to Remote AS 65300 with AS_PATH `[65100 65001]`.",unlock:"Junos Adj-RIB Holo-Scanner",guided:[{label:"1. Originate 198.51.100.0/24 on CUST",rid:"CUST",cmd:"network 198.51.100.0/24"},{label:"2. Inspect Adj-RIB-Out on CUST",rid:"CUST",cmd:"show route advertising-protocol bgp 10.0.12.2"}],hints:["Run `network 198.51.100.0/24` on CUST."],topo:{routers:[{id:"CUST",name:"Cust-Edge",asn:65001,vendor:"junos",routerId:"1.1.1.1",x:160,y:210,role:"customer",networks:[],neighbors:[{ip:"10.0.12.2",peerRouterId:"ISP",remoteAs:65100}]},{id:"ISP",name:"Transit-ISP",asn:65100,vendor:"cisco",routerId:"2.2.2.2",x:400,y:210,role:"provider",networks:[],neighbors:[{ip:"10.0.12.1",peerRouterId:"CUST",remoteAs:65001},{ip:"10.0.23.2",peerRouterId:"REMOTE",remoteAs:65300}]},{id:"REMOTE",name:"Remote-AS",asn:65300,vendor:"mikrotik",routerId:"3.3.3.3",x:640,y:210,role:"edge",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.0.23.1",peerRouterId:"ISP",remoteAs:65100}]}],links:[{from:"CUST",to:"ISP"},{from:"ISP",to:"REMOTE"}]},objs:[{t:"REMOTE learns 198.51.100.0/24 with AS_PATH [65100 65001]",fn:i=>i.getRouter("REMOTE").locRib["198.51.100.0/24"]?.best?.asPath.join(" ")==="65100 65001"},{t:"REMOTE pings 198.51.100.10",fn:i=>i.trace("REMOTE","198.51.100.10").reached}],quiz:[{q:"Junos command for outbound Adj-RIB-Out?",opts:["show bgp summary","show route advertising-protocol bgp <peer>","show ip route","ping"],ans:1,exp:"Shows post-policy routes sent to that peer."},{q:"ORIGIN code set by `network` statement?",opts:["?","i (IGP)","e","None"],ans:1,exp:"`network` assigns IGP (`i`)."},{q:"What happens when an eBGP session drops?",opts:["Routes stay forever","Learned routes are withdrawn & purged","MED=0","Path doubles"],ans:1,exp:"Routes from the failed peer are withdrawn immediately."}]},{num:6,title:"BGP Path Selection (ISP-A / B / C)",env:"Orbital Routing Nexus",xp:500,timeLimit:240,defaultRouter:"ISPA",trace:{from:"ISPA",ip:"203.0.113.10"},story:"Three Autonomous Systems \u2014 ISP-A (AS65001), ISP-B (AS65002), and ISP-C (AS65003) \u2014 form a glowing triangle! Watch the golden plasma beam reroute live in 3D when you raise **LOCAL_PREF** on ISP-B!",scenario:"Override ISP-C's shorter AS_PATH by setting inbound `LOCAL_PREF = 250` on ISP-A for ISP-B (`10.0.12.2`)!",rfc:["**Step 2 (Highest LOCAL_PREF)** beats **Step 4 (Shortest AS_PATH)**.","Full order: Weight \u2192 LOCAL_PREF \u2192 Local \u2192 AS_PATH \u2192 Origin \u2192 MED \u2192 eBGP>iBGP \u2192 IGP \u2192 Multipath \u2192 Oldest \u2192 RID \u2192 Cluster \u2192 Peer IP."],vendorCheat:"ISPA: neighbor 10.0.12.2 local-pref 250",explain:"LOCAL_PREF (Step 2) overrides shorter AS_PATH (Step 4), instantly rerouting the golden traffic beam through ISP-B.",unlock:"Best-Path Vector Beam Visualizer",guided:[{label:"1. Set LOCAL_PREF 250 on ISP-A -> ISP-B",rid:"ISPA",cmd:"neighbor 10.0.12.2 local-pref 250"},{label:"2. Traceroute 203.0.113.10",rid:"ISPA",cmd:"traceroute 203.0.113.10"}],hints:["Run `neighbor 10.0.12.2 local-pref 250` on ISPA and watch the 3D gold energy conduit switch to ISP-B!"],topo:{routers:[{id:"ISPA",name:"ISP-A",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:160,y:210,role:"edge",networks:[],neighbors:[{ip:"10.0.12.2",peerRouterId:"ISPB",remoteAs:65002},{ip:"10.0.13.2",peerRouterId:"ISPC",remoteAs:65003}]},{id:"ISPB",name:"ISP-B",asn:65002,vendor:"junos",routerId:"2.2.2.2",x:400,y:110,role:"provider",networks:[],neighbors:[{ip:"10.0.12.1",peerRouterId:"ISPA",remoteAs:65001},{ip:"10.0.23.2",peerRouterId:"ISPC",remoteAs:65003}]},{id:"ISPC",name:"ISP-C",asn:65003,vendor:"huawei",routerId:"3.3.3.3",x:640,y:240,role:"core",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.0.13.1",peerRouterId:"ISPA",remoteAs:65001},{ip:"10.0.23.1",peerRouterId:"ISPB",remoteAs:65002}]}],links:[{from:"ISPA",to:"ISPB"},{from:"ISPB",to:"ISPC"},{from:"ISPA",to:"ISPC"}]},objs:[{t:"Raise LOCAL_PREF > 100 on ISP-A for ISP-B",fn:i=>(i.getRouter("ISPA").locRib["203.0.113.0/24"]?.best?.localPref||0)>100},{t:"Traffic beam flows ISP-A \u2192 ISP-B \u2192 ISP-C",fn:i=>{let e=i.trace("ISPA","203.0.113.10");return e.reached&&e.hops.some(t=>t.routerId==="ISPB")}}],quiz:[{q:"Why did ISP-B beat ISP-C's shorter AS_PATH?",opts:["MED","Step 2 LOCAL_PREF beats Step 4 AS_PATH","Router-ID","Origin"],ans:1,exp:"LOCAL_PREF is evaluated before AS_PATH length."},{q:"Default MED comparison rule?",opts:["Always","Only across paths from the SAME neighbor AS","Never","iBGP only"],ans:1,exp:"Requires `always-compare-med` to compare across different neighbor ASNs."},{q:"Step 7 prefers?",opts:["iBGP over eBGP","eBGP over iBGP","MED over Weight","? over i"],ans:1,exp:"External beats internal (Hot-Potato)."}]},{num:7,title:"BGP Attributes & Communities",env:"Orbital Financial Relay",xp:450,timeLimit:240,defaultRouter:"BANK",story:"Bank AS 65001 shares `198.51.100.0/24` with Partner-ISP, but MUST prevent export out to Global-Net (AS 65900)! Tag it with well-known community `NO_EXPORT`!",scenario:"Tag outbound routes from `BANK` toward `Partner-ISP (10.0.12.2)` with `NO_EXPORT` (`65535:65281`).",rfc:["Well-Known Mandatory: `ORIGIN`, `AS_PATH`, `NEXT_HOP`. Optional Transitive: `COMMUNITY` (32b), Extended (64b), Large (96b RFC 8092).","`NO_EXPORT` keeps routes inside the peer AS without exporting to external eBGP."],vendorCheat:"BANK: neighbor 10.0.12.2 community NO_EXPORT",explain:"Attaching NO_EXPORT allows Partner-ISP to reach Bank locally while preventing export to Global-Net.",unlock:"RFC 8092 Large Community Tagger",guided:[{label:"Tag outbound NO_EXPORT toward Partner-ISP",rid:"BANK",cmd:"neighbor 10.0.12.2 community NO_EXPORT"}],hints:["Run `neighbor 10.0.12.2 community NO_EXPORT` on BANK."],topo:{routers:[{id:"BANK",name:"Bank-Edge",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:160,y:210,role:"customer",networks:[{prefix:"198.51.100.0/24",origin:"i"}],neighbors:[{ip:"10.0.12.2",peerRouterId:"ISPA",remoteAs:65100}]},{id:"ISPA",name:"Partner-ISP",asn:65100,vendor:"junos",routerId:"2.2.2.2",x:400,y:210,role:"provider",networks:[],neighbors:[{ip:"10.0.12.1",peerRouterId:"BANK",remoteAs:65001,sendCommunity:!0},{ip:"10.0.23.2",peerRouterId:"GLOB",remoteAs:65900,sendCommunity:!0}]},{id:"GLOB",name:"Global-Net",asn:65900,vendor:"huawei",routerId:"9.9.9.9",x:640,y:210,role:"core",networks:[],neighbors:[{ip:"10.0.23.1",peerRouterId:"ISPA",remoteAs:65100}]}],links:[{from:"BANK",to:"ISPA"},{from:"ISPA",to:"GLOB"}]},objs:[{t:"Partner-ISP keeps 198.51.100.0/24; Global-Net does NOT receive it",fn:i=>!!i.getRouter("ISPA").locRib["198.51.100.0/24"]?.best&&!i.getRouter("GLOB").locRib["198.51.100.0/24"]?.best}],quiz:[{q:"Three Well-Known Mandatory attributes?",opts:["MED, LP, Wt","ORIGIN, AS_PATH, NEXT_HOP","COMM, MED, LP","Cluster, RID, IP"],ans:1,exp:"Every UPDATE requires ORIGIN, AS_PATH, NEXT_HOP."},{q:"Why RFC 8092 Large Communities?",opts:["Speed","4-byte ASNs do not fit in classic 16-bit community ASN field","Encryption","Replaces MED"],ans:1,exp:"Provides three 32-bit fields (ASN:D1:D2)."},{q:"NO_EXPORT vs NO_ADVERTISE?",opts:["Identical","NO_EXPORT allows iBGP; NO_ADVERTISE forbids ALL peers","NO_ADVERTISE is eBGP only","None"],ans:1,exp:"NO_ADVERTISE blocks even internal iBGP propagation."}]},{num:8,title:"Routing Policy & AS-Path Filters",env:"Policy Forge Station",xp:450,timeLimit:240,defaultRouter:"R1",story:"Dual-homed R1 is leaking ISP-A routes into ISP-B \u2014 acting as free accidental transit! Lock outbound advertisements down to local routes ONLY using AS-Path regex `^$`!",scenario:"Create `ip as-path access-list LOCAL_ONLY permit ^$` on R1 and apply `filter-list LOCAL_ONLY out` to BOTH `10.0.1.2` and `10.0.2.2`!",rfc:["`^$` matches empty pre-prepend Loc-RIB AS_PATH (your own routes only), stopping accidental transit!"],vendorCheat:`ip as-path access-list LOCAL_ONLY permit ^$
neighbor 10.0.1.2 filter-list LOCAL_ONLY out
neighbor 10.0.2.2 filter-list LOCAL_ONLY out`,explain:"Applying `^$` outbound advertises only 198.51.100.0/24 while dropping all transit routes between ISP-A and ISP-B.",unlock:"Regex Policy Firewall Matrix",guided:[{label:"1. Create AS-Path ACL permit ^$",rid:"R1",cmd:"ip as-path access-list LOCAL_ONLY permit ^$"},{label:"2. Apply filter-list out to ISP-A",rid:"R1",cmd:"neighbor 10.0.1.2 filter-list LOCAL_ONLY out"},{label:"3. Apply filter-list out to ISP-B",rid:"R1",cmd:"neighbor 10.0.2.2 filter-list LOCAL_ONLY out"}],hints:["Create LOCAL_ONLY permit ^$ and apply outbound on both peers on R1."],topo:{routers:[{id:"R1",name:"R1-Enterprise",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:400,y:260,role:"edge",networks:[{prefix:"198.51.100.0/24",origin:"i"}],neighbors:[{ip:"10.0.1.2",peerRouterId:"ISPA",remoteAs:65100},{ip:"10.0.2.2",peerRouterId:"ISPB",remoteAs:65200}]},{id:"ISPA",name:"ISP-A",asn:65100,vendor:"junos",routerId:"2.2.2.2",x:180,y:120,role:"provider",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.0.1.1",peerRouterId:"R1",remoteAs:65001}]},{id:"ISPB",name:"ISP-B",asn:65200,vendor:"huawei",routerId:"3.3.3.3",x:620,y:120,role:"provider",networks:[{prefix:"192.0.2.0/24",origin:"i"}],neighbors:[{ip:"10.0.2.1",peerRouterId:"R1",remoteAs:65001}]}],links:[{from:"R1",to:"ISPA"},{from:"R1",to:"ISPB"}]},objs:[{t:"Both ISPs see 198.51.100.0/24 with ZERO accidental transit",fn:i=>!!i.getRouter("ISPA").locRib["198.51.100.0/24"]?.best&&!!i.getRouter("ISPB").locRib["198.51.100.0/24"]?.best&&!i.getRouter("ISPB").locRib["203.0.113.0/24"]?.best&&!i.getRouter("ISPA").locRib["192.0.2.0/24"]?.best}],quiz:[{q:"What does BGP regex `^$` match?",opts:["All routes","Locally originated routes only (empty AS_PATH)","1-hop","Private AS"],ans:1,exp:"Prevents accidental transit."},{q:"What does `_` match in BGP regex?",opts:["Literal _","ASN boundaries (start, end, space, comma, braces, parens)","Digits","Wildcard"],ans:1,exp:"Cleanly isolates exact ASNs."},{q:"What does RFC 8212 enforce?",opts:["Auto FlowSpec","Default-deny on eBGP until explicit policies exist","TTL=255","Full mesh"],ans:1,exp:"Stops accidental leaks on new eBGP sessions."}]},{num:9,title:"Internet Exchange Point (IXP)",env:"Metro Orbital IXP Ring",xp:500,timeLimit:240,defaultRouter:"R1",trace:{from:"R1",ip:"203.0.113.50"},story:"Bypass expensive Paid-Transit! Tether your 100G optical link ([F]) to the transparent **IXP Route Server** and raise `LOCAL_PREF = 200` for settlement-free peering directly with Content-CDN!",scenario:"1) Tether Fiber `IXP-100G` (R1 \u2194 RS1), and 2) Set `neighbor 10.99.0.1 local-pref 200` on R1!",rfc:["An **IXP Route Server (RFC 7947)** keeps AS_PATH transparent and preserves member third-party NEXT_HOP on the shared peering LAN!"],vendorCheat:`1) Tether IXP-100G [F]
2) R1: neighbor 10.99.0.1 local-pref 200`,explain:"Direct IXP peering cuts latency and transit costs while traffic flows straight across the shared 10.99.0.0/24 peering fabric.",unlock:"100G Orbital IXP Peering Fabric",guided:[{label:"1. Tether 100G Fiber into IXP Route Server [F]",cableIdx:1},{label:"2. Prefer IXP Route Server (LP 200)",rid:"R1",cmd:"neighbor 10.99.0.1 local-pref 200"}],hints:["Tether IXP-100G and run `neighbor 10.99.0.1 local-pref 200` on R1."],topo:{routers:[{id:"R1",name:"R1-Metro",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:160,y:210,role:"edge",networks:[{prefix:"198.51.100.0/24",origin:"i"}],neighbors:[{ip:"10.0.1.2",peerRouterId:"TR",remoteAs:65100},{ip:"10.99.0.1",peerRouterId:"RS1",remoteAs:65500}]},{id:"TR",name:"Paid-Transit",asn:65100,vendor:"huawei",routerId:"2.2.2.2",x:400,y:310,role:"provider",networks:[],neighbors:[{ip:"10.0.1.1",peerRouterId:"R1",remoteAs:65001},{ip:"10.0.2.2",peerRouterId:"CDN",remoteAs:65400}]},{id:"RS1",name:"IXP-RouteServer",asn:65500,vendor:"junos",routerId:"99.99.99.1",x:400,y:100,role:"rs",networks:[],neighbors:[{ip:"10.99.0.10",peerRouterId:"R1",remoteAs:65001},{ip:"10.99.0.40",peerRouterId:"CDN",remoteAs:65400}]},{id:"CDN",name:"Content-CDN",asn:65400,vendor:"mikrotik",routerId:"4.4.4.4",x:640,y:210,role:"core",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.0.2.1",peerRouterId:"TR",remoteAs:65100},{ip:"10.99.0.1",peerRouterId:"RS1",remoteAs:65500}]}],links:[{from:"R1",to:"TR",label:"PAID-TRANSIT",plugged:!0},{from:"R1",to:"RS1",label:"IXP-100G",plugged:!1},{from:"RS1",to:"CDN",label:"IXP-CDN",plugged:!0},{from:"TR",to:"CDN",label:"TRANSIT-CDN",plugged:!0}]},objs:[{t:"Connect IXP-100G fiber & establish RS1 session",fn:i=>i.getRouter("R1").neighbors[1].fsmState==="Established"},{t:"Traffic bypasses Paid-Transit over free IXP",fn:i=>{let e=i.trace("R1","203.0.113.50");return e.reached&&!e.hops.some(t=>t.routerId==="TR")}}],quiz:[{q:"How does an IXP Route Server handle AS_PATH & NEXT_HOP?",opts:["Doubles AS_PATH","Omits its own ASN & preserves member NEXT_HOP","Uses OSPF","Drops /24"],ans:1,exp:"Control-plane only: packets flow directly member-to-member."},{q:"Why join an IXP?",opts:["Higher latency","Direct peering, lower latency & transit savings","More hops","TCP req"],ans:1,exp:"Keeps regional traffic direct and settlement-free."},{q:"What is PNI?",opts:["Shared IXP","Dedicated bilateral fiber between two networks","VPN","Static route"],ans:1,exp:"Private Network Interconnect."}]},{num:10,title:"ISP Engineering & Multihoming",env:"Tier-2 Transit Hub",xp:500,timeLimit:240,defaultRouter:"R1",trace:{from:"GLOB",ip:"198.51.100.10"},story:"Inbound traffic is saturating your Backup-1G link! Prepend AS `65001` x3 outbound to Backup-1G (`10.0.12.2`) and activate ECMP (`maximum-paths 2`) on R1!",scenario:"Prepend AS `65001` 3 times toward Backup-1G and enable `maximum-paths 2` on R1.",rfc:["**Inbound TE**: Prepend your OWN ASN on backup links.","**Outbound ECMP**: `maximum-paths <n>` installs multiple equal-cost paths."],vendorCheat:`R1: neighbor 10.0.12.2 prepend 65001 3
R1: maximum-paths 2`,explain:"Prepending lengthens the Backup path globally so inbound traffic enters via Primary-10G, while maximum-paths 2 enables ECMP.",unlock:"ECMP Plasma Load-Balancer",guided:[{label:"1. Prepend AS 65001 x3 toward Backup-1G",rid:"R1",cmd:"neighbor 10.0.12.2 prepend 65001 3"},{label:"2. Enable maximum-paths 2 on R1",rid:"R1",cmd:"maximum-paths 2"}],hints:["Run `neighbor 10.0.12.2 prepend 65001 3` and `maximum-paths 2` on R1."],topo:{routers:[{id:"R1",name:"R1-Edge",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:160,y:210,role:"edge",networks:[{prefix:"198.51.100.0/24",origin:"i"}],neighbors:[{ip:"10.0.11.2",peerRouterId:"P1",remoteAs:65100},{ip:"10.0.12.2",peerRouterId:"P2",remoteAs:65200}]},{id:"P1",name:"Primary-10G",asn:65100,vendor:"junos",routerId:"2.2.2.2",x:400,y:110,role:"provider",networks:[],neighbors:[{ip:"10.0.11.1",peerRouterId:"R1",remoteAs:65001},{ip:"10.0.31.2",peerRouterId:"GLOB",remoteAs:65900}]},{id:"P2",name:"Backup-1G",asn:65200,vendor:"huawei",routerId:"3.3.3.3",x:400,y:310,role:"provider",networks:[],neighbors:[{ip:"10.0.12.1",peerRouterId:"R1",remoteAs:65001},{ip:"10.0.32.2",peerRouterId:"GLOB",remoteAs:65900}]},{id:"GLOB",name:"Global-Users",asn:65900,vendor:"cisco",routerId:"9.9.9.9",x:640,y:210,role:"core",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.0.31.1",peerRouterId:"P1",remoteAs:65100},{ip:"10.0.32.1",peerRouterId:"P2",remoteAs:65200}]}],links:[{from:"R1",to:"P1"},{from:"R1",to:"P2"},{from:"P1",to:"GLOB"},{from:"P2",to:"GLOB"}]},objs:[{t:"Global-Users route inbound via Primary-10G",fn:i=>{let e=i.trace("GLOB","198.51.100.10");return e.reached&&e.hops.some(t=>t.routerId==="P1")}},{t:"Enable maximum-paths 2 on R1",fn:i=>i.getRouter("R1").options.maximumPaths>=2}],quiz:[{q:"Why only prepend your OWN ASN?",opts:["Shorter","Prepending another AS triggers loop rejection by that AS","MD5","RAM"],ans:1,exp:"eBGP drops updates containing its own ASN."},{q:"Valley-Free routes advertised to a Transit Provider?",opts:["Peer routes","Own + Customer routes ONLY","Other Providers","All"],ans:1,exp:"Prevents route leaks."},{q:"Which step enables BGP ECMP?",opts:["Step 1","Step 9 (maximum-paths)","Step 13","Step 5"],ans:1,exp:"Step 9 installs equal-cost multipaths."}]},{num:11,title:"Advanced BGP: Aggregation, GR & BFD",env:"Hyper-Scale Aggregation Deck",xp:550,timeLimit:240,defaultRouter:"AGG",story:"Optimize the carrier core! Summarize customer `/24`s into a clean `/23` with `summary-only as-set`, enable RFC 4724 **Graceful Restart**, and turn on sub-second **BFD**!",scenario:"On `AGG`: run `aggregate-address 198.51.100.0/23 summary-only as-set`, `bgp graceful-restart`, and `neighbor 10.0.3.2 fall-over bfd`.",rfc:["`as-set` counts as **1 hop** and keeps loop safety; `summary-only` suppresses specifics.","**BFD** detects link failure in ~150ms; **Graceful Restart** keeps FIB forwarding while control plane restarts."],vendorCheat:`aggregate-address 198.51.100.0/23 summary-only as-set
bgp graceful-restart
neighbor 10.0.3.2 fall-over bfd`,explain:"Aggregation compresses routing tables safely while BFD and Graceful Restart deliver carrier-grade high availability.",unlock:"Sub-Second BFD & Graceful Restart Core",guided:[{label:"1. Aggregate /23 summary-only as-set",rid:"AGG",cmd:"aggregate-address 198.51.100.0/23 summary-only as-set"},{label:"2. Enable Graceful Restart",rid:"AGG",cmd:"bgp graceful-restart"},{label:"3. Enable BFD toward Tier1-ISP",rid:"AGG",cmd:"neighbor 10.0.3.2 fall-over bfd"}],hints:["Run all three carrier-hardening commands on AGG!"],topo:{routers:[{id:"C1",name:"Cust-1",asn:65011,vendor:"mikrotik",routerId:"11.1.1.1",x:150,y:120,role:"customer",networks:[{prefix:"198.51.100.0/24",origin:"i"}],neighbors:[{ip:"10.0.1.2",peerRouterId:"AGG",remoteAs:65001}]},{id:"C2",name:"Cust-2",asn:65012,vendor:"mikrotik",routerId:"12.1.1.1",x:150,y:300,role:"customer",networks:[{prefix:"198.51.101.0/24",origin:"i"}],neighbors:[{ip:"10.0.2.2",peerRouterId:"AGG",remoteAs:65001}]},{id:"AGG",name:"AGG-Core",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:400,y:210,role:"core",networks:[],neighbors:[{ip:"10.0.1.1",peerRouterId:"C1",remoteAs:65011},{ip:"10.0.2.1",peerRouterId:"C2",remoteAs:65012},{ip:"10.0.3.2",peerRouterId:"ISP",remoteAs:65300}]},{id:"ISP",name:"Tier1-ISP",asn:65300,vendor:"junos",routerId:"3.3.3.3",x:640,y:210,role:"provider",networks:[],neighbors:[{ip:"10.0.3.1",peerRouterId:"AGG",remoteAs:65001}]}],links:[{from:"C1",to:"AGG"},{from:"C2",to:"AGG"},{from:"AGG",to:"ISP"}]},objs:[{t:"ISP gets /23 with AS_SET & zero leaked /24s",fn:i=>{let e=i.getRouter("ISP"),t=e.locRib["198.51.100.0/23"]?.best;return!!t&&!e.locRib["198.51.100.0/24"]?.best&&t.asPath.some(n=>String(n).startsWith("{"))}},{t:"Enable Graceful Restart & BFD on AGG",fn:i=>i.getRouter("AGG").options.gracefulRestart&&!!i.getRouter("AGG").neighbors[2].bfd}],quiz:[{q:"What does Graceful Restart (RFC 4724) protect?",opts:["Passwords","Data-plane FIB keeps forwarding during BGP restart","IPv4","DNS"],ans:1,exp:"Prevents forwarding outages during daemon restarts."},{q:"AS_CONFED_SEQUENCE hop length?",opts:["2","1","0 hops","5"],ans:2,exp:"Confederation segments add 0."},{q:"BFD vs Hold Timer detection?",opts:["~150ms vs 180s","Same","10 min","Manual"],ans:0,exp:"Sub-second failure detection."}]},{num:12,title:"BGP Security: RPKI, Bogons & FlowSpec Shield",env:"Orbital Cyber Defense Citadel",xp:600,timeLimit:240,defaultRouter:"ISP",hijackAlert:!0,ddosAlert:!0,trace:{from:"ISP",ip:"198.51.100.50"},story:"RED ALERT! Rogue AS 666 is hijacking Bank's `/22` with a rogue `/24`, injecting Bogon `127.0.0.0/8`, AND firing an 85 Gbps UDP/123 DDoS swarm! Raise the **3D Geodesic FlowSpec Energy Shield** and watch the crimson swarm vaporize!",scenario:"On `ISP`: enable `bgp rpki drop-invalid`, `bgp filter-bogons`, `neighbor 10.0.13.2 maximum-prefix 50`, AND deploy FlowSpec blocking `198.51.100.50/32`, Proto `=17`, SrcPort `=123`, Len `>=400`!",rfc:["**RPKI ROV (RFC 6811)** drops invalid origin/maxLength hijacks.","**BGP FlowSpec (RFC 8955, SAFI 133)** surgically vaporizes L3/L4 attack flows while keeping HTTPS 100% online!"],vendorCheat:`bgp rpki drop-invalid
bgp filter-bogons
neighbor 10.0.13.2 maximum-prefix 50
+ FlowSpec Shield`,explain:"RPKI ROV kills the hijack, Bogon & max-prefix harden control-plane hygiene, and FlowSpec raises the 3D shield vaporizing the NTP amplification flood.",unlock:"Geodesic 3D FlowSpec Plasma Shield",flowSpec:{target:"198.51.100.50/32",preset:{match:{dstPrefix:"198.51.100.50/32",ipProto:"=17",srcPort:"=123",packetLength:">=400"},action:{type:"discard"}},flows:[{label:"NTP Amp Swarm (UDP/123)",dstIp:"198.51.100.50",ipProto:17,srcPort:123,dstPort:51e3,packetLength:1400,isAttack:!0,gbps:85},{label:"Bank Customer HTTPS (443)",dstIp:"198.51.100.50",ipProto:6,srcPort:49200,dstPort:443,packetLength:1200,isAttack:!1,gbps:16}]},guided:[{label:"1. Enable RPKI ROV drop-invalid on ISP",rid:"ISP",cmd:"bgp rpki drop-invalid"},{label:"2. Enable Bogon filtering on ISP",rid:"ISP",cmd:"bgp filter-bogons"},{label:"3. Set maximum-prefix 50 on Rogue",rid:"ISP",cmd:"neighbor 10.0.13.2 maximum-prefix 50"}],hints:["Enable RPKI, Bogons, max-prefix on ISP, then deploy the FlowSpec rule!"],topo:{roas:[{prefix:"198.51.100.0/22",maxLength:23,asn:65010}],routers:[{id:"ISP",name:"ISP-Shield",asn:65100,vendor:"cisco",routerId:"1.1.1.1",x:200,y:210,role:"scrubber",networks:[],neighbors:[{ip:"10.0.12.2",peerRouterId:"BANK",remoteAs:65010},{ip:"10.0.13.2",peerRouterId:"ROGUE",remoteAs:666}]},{id:"BANK",name:"Bank-AS65010",asn:65010,vendor:"junos",routerId:"2.2.2.2",x:560,y:110,role:"customer",networks:[{prefix:"198.51.100.0/22",origin:"i"}],neighbors:[{ip:"10.0.12.1",peerRouterId:"ISP",remoteAs:65100}]},{id:"ROGUE",name:"Rogue-AS666",asn:666,vendor:"mikrotik",routerId:"6.6.6.6",x:560,y:310,role:"attacker",networks:[{prefix:"198.51.100.0/24",origin:"i"},{prefix:"127.0.0.0/8",origin:"i"}],neighbors:[{ip:"10.0.13.1",peerRouterId:"ISP",remoteAs:65100}]}],links:[{from:"ISP",to:"BANK"},{from:"ISP",to:"ROGUE"}]},objs:[{t:"Drop RPKI Hijack + Bogon + set max-prefix",fn:i=>i.getRouter("ISP").options.rpkiDropInvalid&&i.getRouter("ISP").options.dropBogons&&!!i.getRouter("ISP").neighbors[1].maxPrefix&&i.trace("ISP","198.51.100.50").destinationRouterId==="BANK"},{t:"Vaporize 100% NTP DDoS with 100% HTTPS safe via FlowSpec",fn:(i,e)=>e.fsStats?.atkPct===100&&e.fsStats?.legPct===100}],quiz:[{q:"Why does a rogue `/24` beat a legit `/22` without RPKI?",opts:["MED","Longest Prefix Match chooses /24 over /22","RID","UDP"],ans:1,exp:"More-specific prefixes win unless dropped by ROV."},{q:"What does `maximum-prefix` prevent?",opts:["Fiber cuts","Memory/CPU exhaustion from leaked full tables","MD5 errors","Hold expiry"],ans:1,exp:"Protects router stability."},{q:"RFC defining IPv4 BGP FlowSpec?",opts:["RFC 4271","RFC 8955","RFC 4456","RFC 1918"],ans:1,exp:"RFC 8955 (IPv4) & RFC 8956 (IPv6)."}]},{num:13,title:"3AM Real-World Troubleshooting",env:"Emergency Incident Deck",xp:600,timeLimit:240,defaultRouter:"R2",trace:{from:"R1",ip:"203.0.113.10"},story:"Triple-fault outage! R2\u2192CLOUD has a bad remote-as, R2\u2192R1 lacks `next-hop-self`, AND R1 has a misconfigured `BLOCK_ALL` inbound prefix-list!",scenario:"Fix R2 `remote-as 65300`, enable `next-hop-self` on R2\u2192R1, and remove the broken inbound prefix-list on R1 (`neighbor 2.2.2.2 no prefix-list in`)!",rfc:["Troubleshooting order: Layer-1 \u2192 FSM (ASN/MD5/TTL) \u2192 Filters \u2192 Next-Hop Reachability \u2192 Best-Path!"],vendorCheat:`R2: neighbor 10.0.23.2 remote-as 65300
R2: neighbor 1.1.1.1 next-hop-self
R1: neighbor 2.2.2.2 no prefix-list in`,explain:"Resolving all three layers restores full end-to-end reachability from R1 to Cloud.",unlock:"Senior Incident Commander Crest",guided:[{label:"1. Fix remote-as -> 65300 on R2",rid:"R2",cmd:"neighbor 10.0.23.2 remote-as 65300"},{label:"2. Enable next-hop-self on R2 -> R1",rid:"R2",cmd:"neighbor 1.1.1.1 next-hop-self"},{label:"3. Remove BLOCK_ALL prefix-list on R1",rid:"R1",cmd:"neighbor 2.2.2.2 no prefix-list in"}],hints:["Fix R2 remote-as 65300, R2 next-hop-self, and remove R1 inbound prefix-list!"],topo:{routers:[{id:"R1",name:"R1-Access",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:160,y:210,role:"core",networks:[{prefix:"198.51.100.0/24",origin:"i"}],policies:{prefixLists:{BLOCK_ALL:[{action:"deny",prefix:"0.0.0.0/0",le:32}]},asPathLists:{},routeMaps:{}},neighbors:[{ip:"2.2.2.2",peerRouterId:"R2",remoteAs:65001,updateSource:"Loopback0",prefixListIn:"BLOCK_ALL"}]},{id:"R2",name:"R2-Border",asn:65001,vendor:"junos",routerId:"2.2.2.2",x:400,y:210,role:"edge",networks:[],neighbors:[{ip:"1.1.1.1",peerRouterId:"R1",remoteAs:65001,updateSource:"Loopback0",nextHopSelf:!1},{ip:"10.0.23.2",peerRouterId:"CLOUD",remoteAs:65999}]},{id:"CLOUD",name:"Cloud-AS65300",asn:65300,vendor:"huawei",routerId:"3.3.3.3",x:640,y:210,role:"provider",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.0.23.1",peerRouterId:"R2",remoteAs:65001}]}],links:[{from:"R1",to:"R2"},{from:"R2",to:"CLOUD"}]},objs:[{t:"R2 \u2194 CLOUD Established",fn:i=>i.getRouter("R2").neighbors[1].fsmState==="Established"},{t:"R1 reaches 203.0.113.10",fn:i=>i.trace("R1","203.0.113.10").reached}],quiz:[{q:"Route is in Adj-RIB-In but missing from Loc-RIB \u2014 why?",opts:["Cable cut","Inbound filter / RPKI / invalid Next-Hop rejected it","TCP 179","Duplicate RID"],ans:1,exp:"Pre-policy receipt + missing Loc-RIB indicates inbound filtering or unreachable next-hop."},{q:"What creates asymmetric routing?",opts:["Matching policies","Outbound LP chooses ISP-A while remote ASes return via ISP-B","BFD","Static routes"],ans:1,exp:"Inbound & outbound BGP policies are independent."},{q:"Best command to verify actual hop-by-hop FIB forwarding?",opts:["show bgp summary","traceroute <ip>","clear ip bgp","no shutdown"],ans:1,exp:"Tests real data-plane forwarding."}]},{num:14,title:"Global ISP & Undersea Cable Station",env:"Transoceanic Orbital Landing Deck",xp:650,timeLimit:240,defaultRouter:"US1",trace:{from:"US1",ip:"203.0.113.10"},story:"Commission the transatlantic submarine fiber! Tether `SUBSEA-TAT14` ([F]), prefer the direct submarine link with `LOCAL_PREF = 220`, and lock down RFC 9234 `role customer` on Global-Transit!",scenario:"1) Tether `SUBSEA-TAT14`, 2) Set `neighbor 10.88.0.2 local-pref 220` on US1, 3) Set `neighbor 10.0.1.1 role customer` on TR1!",rfc:["Combines direct submarine peering (highest LP), hot-standby Transit, and **RFC 9234 `OTC`** leak protection."],vendorCheat:`1) Tether SUBSEA-TAT14 [F]
2) US1: neighbor 10.88.0.2 local-pref 220
3) TR1: neighbor 10.0.1.1 role customer`,explain:"Transoceanic traffic shifts onto the direct low-latency fiber while Transit stands by with OTC route-leak safety.",unlock:"Transoceanic Quantum Cable Array",guided:[{label:"1. Tether Undersea Fiber SUBSEA-TAT14 [F]",cableIdx:0},{label:"2. Prefer Direct Subsea (LP 220) on US1",rid:"US1",cmd:"neighbor 10.88.0.2 local-pref 220"},{label:"3. Enable RFC 9234 role customer on TR1",rid:"TR1",cmd:"neighbor 10.0.1.1 role customer"}],hints:["Tether SUBSEA-TAT14, raise LP 220 on US1, and set role customer on TR1."],topo:{routers:[{id:"US1",name:"US-Landing",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:160,y:210,role:"edge",networks:[{prefix:"198.51.100.0/24",origin:"i"}],neighbors:[{ip:"10.88.0.2",peerRouterId:"EU1",remoteAs:65400},{ip:"10.0.1.2",peerRouterId:"TR1",remoteAs:65100}]},{id:"TR1",name:"Global-Transit",asn:65100,vendor:"junos",routerId:"2.2.2.2",x:400,y:310,role:"provider",networks:[],neighbors:[{ip:"10.0.1.1",peerRouterId:"US1",remoteAs:65001},{ip:"10.0.2.2",peerRouterId:"EU1",remoteAs:65400}]},{id:"EU1",name:"EU-Landing",asn:65400,vendor:"huawei",routerId:"4.4.4.4",x:640,y:170,role:"core",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.88.0.1",peerRouterId:"US1",remoteAs:65001},{ip:"10.0.2.1",peerRouterId:"TR1",remoteAs:65100}]}],links:[{from:"US1",to:"EU1",label:"SUBSEA-TAT14",plugged:!1},{from:"US1",to:"TR1",label:"BACKUP-TRANSIT",plugged:!0},{from:"TR1",to:"EU1",label:"TRANSIT-EU",plugged:!0}]},objs:[{t:"Tether SUBSEA-TAT14 & route US1 directly to EU1",fn:i=>{let e=i.trace("US1","203.0.113.10");return i.links[0].plugged!==!1&&e.reached&&!e.hops.some(t=>t.routerId==="TR1")}},{t:"Enable RFC 9234 role customer on TR1",fn:i=>i.getRouter("TR1").neighbors[0].bgpRole==="customer"}],quiz:[{q:"What does RFC 9234 `OTC` prevent?",opts:["Cable cuts","Valley-free route leaks between providers/peers","DNS spoofing","Static routes"],ans:1,exp:"Blocks leaked routes from propagating upward."},{q:"Why keep backup Transit with submarine peering?",opts:["More hops","Automatic BGP failover if undersea fiber is severed","Higher MED","RFC req"],ans:1,exp:"Ensures global uptime on cable cuts."},{q:"Graceful Shutdown well-known community?",opts:["65535:666","65535:0","65535:65282","0:1"],ans:1,exp:"RFC 8326 sets peer LOCAL_PREF=0."}]},{num:15,title:"FINAL MISSION: Global Internet Crisis",env:"Planetary Command Citadel",xp:1200,timeLimit:300,defaultRouter:"B1",hijackAlert:!0,ddosAlert:!0,trace:{from:"CORE",ip:"203.0.113.10"},story:"PLANETARY CODE RED! Four simultaneous crises threaten the global Internet: severed `SUBSEA-CORE` fiber, missing `next-hop-self` & RR clients, live RPKI hijack by AS 666, AND a 140 Gbps UDP/11211 DDoS assault!",scenario:"Tether `SUBSEA-CORE`, enable `bgp rpki drop-invalid` + `next-hop-self` on B1, add B1 & CORE as RR clients on RR1, and deploy FlowSpec blocking `198.51.100.50/32`, Proto `=17`, SrcPort `=11211`!",rfc:["Full-stack Internet Defense: Layer-1 Redundancy + iBGP RR/Next-Hop-Self + RPKI ROV (RFC 6811) + BGP FlowSpec (RFC 8955)!"],vendorCheat:`1) Tether SUBSEA-CORE [F]
2) B1: bgp rpki drop-invalid + neighbor 2.2.2.2 next-hop-self
3) RR1: neighbor 1.1.1.1 & 3.3.3.3 route-reflector-client
4) FlowSpec Shield`,explain:"Restoring the physical tether, dropping the hijack via RPKI, fixing iBGP reflection, and raising the FlowSpec shield saves the global Internet!",unlock:"\u{1F451} Grandmaster of the Autonomous Network",flowSpec:{target:"198.51.100.50/32",preset:{match:{dstPrefix:"198.51.100.50/32",ipProto:"=17",srcPort:"=11211"},action:{type:"discard"}},flows:[{label:"Memcached Swarm (UDP/11211)",dstIp:"198.51.100.50",ipProto:17,srcPort:11211,dstPort:41e3,packetLength:1400,isAttack:!0,gbps:140},{label:"Global Banking HTTPS (443)",dstIp:"198.51.100.50",ipProto:6,srcPort:50120,dstPort:443,packetLength:1320,isAttack:!1,gbps:34}]},guided:[{label:"1. Tether SUBSEA-CORE Fiber (B1 \u2194 CLOUD) [F]",cableIdx:2},{label:"2. Drop Rogue AS666 hijack via RPKI ROV on B1",rid:"B1",cmd:"bgp rpki drop-invalid"},{label:"3. Enable next-hop-self on B1 -> RR1",rid:"B1",cmd:"neighbor 2.2.2.2 next-hop-self"},{label:"4. Make B1 RR client on RR1",rid:"RR1",cmd:"neighbor 1.1.1.1 route-reflector-client"},{label:"5. Make CORE RR client on RR1",rid:"RR1",cmd:"neighbor 3.3.3.3 route-reflector-client"}],hints:["Tether SUBSEA-CORE, apply RPKI + next-hop-self on B1, add RR clients on RR1, and deploy the FlowSpec Shield!"],topo:{roas:[{prefix:"203.0.113.0/22",maxLength:23,asn:65100}],routers:[{id:"CORE",name:"Core-App",asn:65001,vendor:"cisco",routerId:"3.3.3.3",x:140,y:260,role:"core",networks:[{prefix:"198.51.100.0/24",origin:"i"}],neighbors:[{ip:"2.2.2.2",peerRouterId:"RR1",remoteAs:65001,updateSource:"Loopback0"}]},{id:"RR1",name:"RR1-Junos",asn:65001,vendor:"junos",routerId:"2.2.2.2",clusterId:"2.2.2.2",x:290,y:120,role:"rr",networks:[],neighbors:[{ip:"3.3.3.3",peerRouterId:"CORE",remoteAs:65001,updateSource:"Loopback0"},{ip:"1.1.1.1",peerRouterId:"B1",remoteAs:65001,updateSource:"Loopback0"}]},{id:"B1",name:"B1-Border",asn:65001,vendor:"cisco",routerId:"1.1.1.1",x:440,y:220,role:"scrubber",networks:[],neighbors:[{ip:"2.2.2.2",peerRouterId:"RR1",remoteAs:65001,updateSource:"Loopback0",nextHopSelf:!1},{ip:"10.0.14.2",peerRouterId:"CLOUD",remoteAs:65100},{ip:"10.0.15.2",peerRouterId:"ROGUE",remoteAs:666}]},{id:"CLOUD",name:"Legit-Cloud",asn:65100,vendor:"huawei",routerId:"4.4.4.4",x:660,y:110,role:"provider",networks:[{prefix:"203.0.113.0/22",origin:"i"}],neighbors:[{ip:"10.0.14.1",peerRouterId:"B1",remoteAs:65001}]},{id:"ROGUE",name:"Rogue-AS666",asn:666,vendor:"mikrotik",routerId:"6.6.6.6",x:660,y:310,role:"attacker",networks:[{prefix:"203.0.113.0/24",origin:"i"}],neighbors:[{ip:"10.0.15.1",peerRouterId:"B1",remoteAs:65001}]}],links:[{from:"CORE",to:"RR1",label:"IBGP-1",plugged:!0},{from:"RR1",to:"B1",label:"IBGP-2",plugged:!0},{from:"B1",to:"CLOUD",label:"SUBSEA-CORE",plugged:!1},{from:"B1",to:"ROGUE",label:"HIJACK+DDOS",plugged:!0}]},objs:[{t:"Tether SUBSEA-CORE & drop AS666 hijack via RPKI",fn:i=>i.links[2].plugged!==!1&&i.getRouter("B1").options.rpkiDropInvalid},{t:"Restore Core-App \u2192 Legit-Cloud path (RR + next-hop-self)",fn:i=>i.trace("CORE","203.0.113.10").destinationRouterId==="CLOUD"},{t:"Vaporize 100% UDP/11211 DDoS with 100% HTTPS safe",fn:(i,e)=>e.fsStats?.atkPct===100&&e.fsStats?.legPct===100}],quiz:[{q:"Which 4 layers saved the Internet?",opts:["Layer-1 Fiber, RPKI ROV, iBGP RR/Next-Hop-Self & BGP FlowSpec","DNS only","Static only","MD5 only"],ans:0,exp:"Full-stack defense from optics to FlowSpec!"},{q:"Core BGP-4 RFC?",opts:["RFC 4271","RFC 8955","RFC 9234","RFC 5880"],ans:0,exp:"RFC 4271."},{q:"Why did HTTPS stay at 100% during the 140G DDoS?",opts:["RTBH","FlowSpec surgically filtered only UDP/11211","Hold expiry","Split-horizon"],ans:1,exp:"Zero collateral downtime with FlowSpec!"}]}],uh=[{id:"c1",icon:"\u{1F50C}",name:"CCNA Foundations",fn:i=>i.done.includes(1)&&i.done.includes(2)},{id:"c2",icon:"\u{1F91D}",name:"eBGP & iBGP Specialist",fn:i=>i.done.includes(3)&&i.done.includes(4)},{id:"c3",icon:"\u2696\uFE0F",name:"Best-Path Strategist",fn:i=>i.done.includes(6)&&i.done.includes(7)},{id:"c4",icon:"\u{1F3DB}\uFE0F",name:"IXP Peering Architect",fn:i=>i.done.includes(9)&&i.done.includes(10)},{id:"c5",icon:"\u{1F510}",name:"RPKI & FlowSpec Defender",fn:i=>i.done.includes(12)},{id:"c6",icon:"\u{1FA7A}",name:"3AM NOC Troubleshooter",fn:i=>i.done.includes(13)},{id:"c7",icon:"\u{1F30A}",name:"Global Subsea Architect",fn:i=>i.done.includes(14)},{id:"c8",icon:"\u{1F451}",name:"CCIE / JNCIE Grandmaster",fn:i=>i.done.includes(15)}];var Jh=0,ac=1,Zh=2;var gr=1,fa=2,ys=3,gi=0,Ot=1,Ht=2,Kn=0,Ss=1,un=2,lc=3,cc=4,Kh=5;var Di=100,jh=101,Qh=102,eu=103,tu=104,nu=200,iu=201,su=202,ru=203,hc=204,uc=205,ou=206,au=207,lu=208,cu=209,hu=210,uu=211,du=212,fu=213,pu=214,Io=0,Po=1,Lo=2,os=3,No=4,Do=5,Oo=6,Uo=7,pa=0,mu=1,gu=2,kn=0,xr=1,_r=2,vr=3,Oi=4,yr=5,Sr=6,br=7;var dc=300,jn=301,xi=302,Mr=303,Er=304,Ci=1e3,Cn=1001,Fo=1002,ft=1003,ma=1004;var fc=1005;var $t=1006,xu=1007;var Ui=1008;var Yt=1009,pc=1010,mc=1011,bs=1012,ga=1013,bn=1014,tn=1015,Ut=1016,xa=1017,_a=1018,Fi=1020,gc=35902,xc=35899,_c=1021,vc=1022,Mn=1023,Pn=1026,Gn=1027,va=1028,ya=1029,_i=1030,Sa=1031;var ba=1033,Tr=33776,wr=33777,Ar=33778,Rr=33779,Ma=35840,Ea=35841,Ta=35842,wa=35843,Aa=36196,Ra=37492,Ca=37496,Ia=37488,Pa=37489,Cr=37490,La=37491,Na=37808,Da=37809,Oa=37810,Ua=37811,Fa=37812,Ba=37813,ka=37814,Ga=37815,za=37816,Ha=37817,Va=37818,Wa=37819,Xa=37820,$a=37821,qa=36492,Ya=36494,Ja=36495,Za=36283,Ka=36284,Ir=36285,ja=36286;var zs=2300,Bo=2301,Ro=2302,Kl=2303,jl=2400,Ql=2401,ec=2402;var _u=3200;var Pr=0,vu=1,Qn="",Nt="srgb",Hs="srgb-linear",Vs="linear",je="srgb";var Co=7680;var yu=519,Su=512,bu=513,Mu=514,yc=515,Eu=516,Tu=517,Sc=518,bc=519,wu=35044;var Mc="300 es",cn=2e3,as=2001;function Cd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var Id={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Id.Float16Array=Float16Array);function Pd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ws(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Au(){let i=Ws("canvas");return i.style.display="block",i}var dh={},ls=null;function Ec(...i){let e="THREE."+i.shift();ls?ls("log",e,...i):console.log(e,...i)}function Ru(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Le(...i){i=Ru(i);let e="THREE."+i.shift();if(ls)ls("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ne(...i){i=Ru(i);let e="THREE."+i.shift();if(ls)ls("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function In(...i){let e=i.join(" ");e in dh||(dh[e]=!0,Le(...i))}function Cu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Iu={[Io]:Io,[Lo]:Oo,[No]:No,[os]:Do,[Po]:Po,[Oo]:Lo,[Uo]:Uo,[Do]:os},Ln=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},kt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ml=Math.PI/180,ko=180/Math.PI;function Lr(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(kt[i&255]+kt[i>>8&255]+kt[i>>16&255]+kt[i>>24&255]+"-"+kt[e&255]+kt[e>>8&255]+"-"+kt[e>>16&15|64]+kt[e>>24&255]+"-"+kt[t&63|128]+kt[t>>8&255]+"-"+kt[t>>16&255]+kt[t>>24&255]+kt[n&255]+kt[n>>8&255]+kt[n>>16&255]+kt[n>>24&255]).toLowerCase()}function $e(i,e,t){return Math.max(e,Math.min(t,i))}function Ld(i,e){return(i%e+e)%e}function El(i,e,t){return(1-t)*i+t*e}function Qa(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Tc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Nd(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Tc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Dd(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Tc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var ue=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Nn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],f=n[s+3],u=r[o+0],p=r[o+1],x=r[o+2],_=r[o+3];if(f!==_||l!==u||c!==p||h!==x){let d=l*u+c*p+h*x+f*_;d<0&&(u=-u,p=-p,x=-x,_=-_,d=-d);let m=1-a;if(d<.9995){let v=Math.acos(d),w=Math.sin(v);m=Math.sin(m*v)/w,a=Math.sin(a*v)/w,l=l*m+u*a,c=c*m+p*a,h=h*m+x*a,f=f*m+_*a}else{l=l*m+u*a,c=c*m+p*a,h=h*m+x*a,f=f*m+_*a;let v=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=v,c*=v,h*=v,f*=v}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],f=r[o],u=r[o+1],p=r[o+2],x=r[o+3];return e[t]=a*x+h*f+l*p-c*u,e[t+1]=l*x+h*u+c*f-a*p,e[t+2]=c*x+h*p+a*u-l*f,e[t+3]=h*x-a*f-l*u-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),f=a(r/2),u=l(n/2),p=l(s/2),x=l(r/2);switch(o){case"XYZ":this._x=u*h*f+c*p*x,this._y=c*p*f-u*h*x,this._z=c*h*x+u*p*f,this._w=c*h*f-u*p*x;break;case"YXZ":this._x=u*h*f+c*p*x,this._y=c*p*f-u*h*x,this._z=c*h*x-u*p*f,this._w=c*h*f+u*p*x;break;case"ZXY":this._x=u*h*f-c*p*x,this._y=c*p*f+u*h*x,this._z=c*h*x+u*p*f,this._w=c*h*f-u*p*x;break;case"ZYX":this._x=u*h*f-c*p*x,this._y=c*p*f+u*h*x,this._z=c*h*x-u*p*f,this._w=c*h*f+u*p*x;break;case"YZX":this._x=u*h*f+c*p*x,this._y=c*p*f+u*h*x,this._z=c*h*x-u*p*f,this._w=c*h*f-u*p*x;break;case"XZY":this._x=u*h*f-c*p*x,this._y=c*p*f-u*h*x,this._z=c*h*x+u*p*f,this._w=c*h*f+u*p*x;break;default:Le("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],f=t[10],u=n+a+f;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(o-s)*p}else if(n>a&&n>f){let p=2*Math.sqrt(1+n-a-f);this._w=(h-l)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+c)/p}else if(a>f){let p=2*Math.sqrt(1+a-n-f);this._w=(r-c)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+f-n-a);this._w=(o-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($e(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},I=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),h=2*(a*t-r*s),f=2*(r*n-o*t);return this.x=t+l*c+o*f-a*h,this.y=n+l*h+a*c-r*f,this.z=s+l*f+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Tl.copy(this).projectOnVector(e),this.sub(Tl)}reflect(e){return this.sub(Tl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos($e(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Tl=new I,fh=new Nn,Be=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],p=n[5],x=n[8],_=s[0],d=s[3],m=s[6],v=s[1],w=s[4],M=s[7],A=s[2],b=s[5],g=s[8];return r[0]=o*_+a*v+l*A,r[3]=o*d+a*w+l*b,r[6]=o*m+a*M+l*g,r[1]=c*_+h*v+f*A,r[4]=c*d+h*w+f*b,r[7]=c*m+h*M+f*g,r[2]=u*_+p*v+x*A,r[5]=u*d+p*w+x*b,r[8]=u*m+p*M+x*g,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],f=h*o-a*c,u=a*l-h*r,p=c*r-o*l,x=t*f+n*u+s*p;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/x;return e[0]=f*_,e[1]=(s*c-h*n)*_,e[2]=(a*n-s*o)*_,e[3]=u*_,e[4]=(h*t-s*l)*_,e[5]=(s*r-a*t)*_,e[6]=p*_,e[7]=(n*l-c*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return In("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(wl.makeScale(e,t)),this}rotate(e){return In("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(wl.makeRotation(-e)),this}translate(e,t){return In("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(wl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},wl=new Be,ph=new Be().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),mh=new Be().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Od(){let i={enabled:!0,workingColorSpace:Hs,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===je&&(s.r=Yn(s.r),s.g=Yn(s.g),s.b=Yn(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===je&&(s.r=rs(s.r),s.g=rs(s.g),s.b=rs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Qn?Vs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Hs]:{primaries:e,whitePoint:n,transfer:Vs,toXYZ:ph,fromXYZ:mh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Nt},outputColorSpaceConfig:{drawingBufferColorSpace:Nt}},[Nt]:{primaries:e,whitePoint:n,transfer:je,toXYZ:ph,fromXYZ:mh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Nt}}}),i}var Xe=Od();function Yn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function rs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Xi,Go=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Xi===void 0&&(Xi=Ws("canvas")),Xi.width=e.width,Xi.height=e.height;let s=Xi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Xi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ws("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Yn(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Yn(t[n]/255)*255):t[n]=Yn(t[n]);return{data:t,width:e.width,height:e.height}}else return Le("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Ud=0,cs=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ud++}),this.uuid=Lr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Al(s[o].image)):r.push(Al(s[o]))}else r=Al(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Al(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Go.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Le("Texture: Unable to serialize Texture."),{})}var Fd=0,Rl=new I,qt=class i extends Ln{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Cn,s=Cn,r=$t,o=Ui,a=Mn,l=Yt,c=i.DEFAULT_ANISOTROPY,h=Qn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Fd++}),this.uuid=Lr(),this.name="",this.source=new cs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ue(0,0),this.repeat=new ue(1,1),this.center=new ue(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Be,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Rl).x}get height(){return this.source.getSize(Rl).y}get depth(){return this.source.getSize(Rl).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Le(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Le(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==dc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ci:e.x=e.x-Math.floor(e.x);break;case Cn:e.x=e.x<0?0:1;break;case Fo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ci:e.y=e.y-Math.floor(e.y);break;case Cn:e.y=e.y<0?0:1;break;case Fo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};qt.DEFAULT_IMAGE=null;qt.DEFAULT_MAPPING=dc;qt.DEFAULT_ANISOTROPY=1;var rt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=$e(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],f=l[8],u=l[1],p=l[5],x=l[9],_=l[2],d=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-_)<.01&&Math.abs(x-d)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+_)<.1&&Math.abs(x+d)<.1&&Math.abs(c+p+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let w=(c+1)/2,M=(p+1)/2,A=(m+1)/2,b=(h+u)/4,g=(f+_)/4,E=(x+d)/4;return w>M&&w>A?w<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(w),s=b/n,r=g/n):M>A?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=b/s,r=E/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=g/r,s=E/r),this.set(n,s,r,t),this}let v=Math.sqrt((d-x)*(d-x)+(f-_)*(f-_)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(d-x)/v,this.y=(f-_)/v,this.z=(u-h)/v,this.w=Math.acos((c+p+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this.w=$e(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this.w=$e(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar($e(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},zo=class extends Ln{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:$t,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new rt(0,0,e,t),this.scissorTest=!1,this.viewport=new rt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new qt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:$t,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=e,l.height=t,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new cs(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Et=class extends zo{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Xs=class extends qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ft,this.minFilter=ft,this.wrapR=Cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ho=class extends qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ft,this.minFilter=ft,this.wrapR=Cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var tt=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,o,a,l,c,h,f,u,p,x,_,d){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,h,f,u,p,x,_,d)}set(e,t,n,s,r,o,a,l,c,h,f,u,p,x,_,d){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=f,m[14]=u,m[3]=p,m[7]=x,m[11]=_,m[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/$i.setFromMatrixColumn(e,0).length(),r=1/$i.setFromMatrixColumn(e,1).length(),o=1/$i.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){let u=o*h,p=o*f,x=a*h,_=a*f;t[0]=l*h,t[4]=-l*f,t[8]=c,t[1]=p+x*c,t[5]=u-_*c,t[9]=-a*l,t[2]=_-u*c,t[6]=x+p*c,t[10]=o*l}else if(e.order==="YXZ"){let u=l*h,p=l*f,x=c*h,_=c*f;t[0]=u+_*a,t[4]=x*a-p,t[8]=o*c,t[1]=o*f,t[5]=o*h,t[9]=-a,t[2]=p*a-x,t[6]=_+u*a,t[10]=o*l}else if(e.order==="ZXY"){let u=l*h,p=l*f,x=c*h,_=c*f;t[0]=u-_*a,t[4]=-o*f,t[8]=x+p*a,t[1]=p+x*a,t[5]=o*h,t[9]=_-u*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let u=o*h,p=o*f,x=a*h,_=a*f;t[0]=l*h,t[4]=x*c-p,t[8]=u*c+_,t[1]=l*f,t[5]=_*c+u,t[9]=p*c-x,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let u=o*l,p=o*c,x=a*l,_=a*c;t[0]=l*h,t[4]=_-u*f,t[8]=x*f+p,t[1]=f,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=p*f+x,t[10]=u-_*f}else if(e.order==="XZY"){let u=o*l,p=o*c,x=a*l,_=a*c;t[0]=l*h,t[4]=-f,t[8]=c*h,t[1]=u*f+_,t[5]=o*h,t[9]=p*f-x,t[2]=x*f-p,t[6]=a*h,t[10]=_*f+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Bd,e,kd)}lookAt(e,t,n){let s=this.elements;return Kt.subVectors(e,t),Kt.lengthSq()===0&&(Kt.z=1),Kt.normalize(),ri.crossVectors(n,Kt),ri.lengthSq()===0&&(Math.abs(n.z)===1?Kt.x+=1e-4:Kt.z+=1e-4,Kt.normalize(),ri.crossVectors(n,Kt)),ri.normalize(),Kr.crossVectors(Kt,ri),s[0]=ri.x,s[4]=Kr.x,s[8]=Kt.x,s[1]=ri.y,s[5]=Kr.y,s[9]=Kt.y,s[2]=ri.z,s[6]=Kr.z,s[10]=Kt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],p=n[13],x=n[2],_=n[6],d=n[10],m=n[14],v=n[3],w=n[7],M=n[11],A=n[15],b=s[0],g=s[4],E=s[8],P=s[12],C=s[1],O=s[5],B=s[9],D=s[13],F=s[2],H=s[6],J=s[10],W=s[14],j=s[3],X=s[7],Q=s[11],ve=s[15];return r[0]=o*b+a*C+l*F+c*j,r[4]=o*g+a*O+l*H+c*X,r[8]=o*E+a*B+l*J+c*Q,r[12]=o*P+a*D+l*W+c*ve,r[1]=h*b+f*C+u*F+p*j,r[5]=h*g+f*O+u*H+p*X,r[9]=h*E+f*B+u*J+p*Q,r[13]=h*P+f*D+u*W+p*ve,r[2]=x*b+_*C+d*F+m*j,r[6]=x*g+_*O+d*H+m*X,r[10]=x*E+_*B+d*J+m*Q,r[14]=x*P+_*D+d*W+m*ve,r[3]=v*b+w*C+M*F+A*j,r[7]=v*g+w*O+M*H+A*X,r[11]=v*E+w*B+M*J+A*Q,r[15]=v*P+w*D+M*W+A*ve,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],f=e[6],u=e[10],p=e[14],x=e[3],_=e[7],d=e[11],m=e[15],v=l*p-c*u,w=a*p-c*f,M=a*u-l*f,A=o*p-c*h,b=o*u-l*h,g=o*f-a*h;return t*(_*v-d*w+m*M)-n*(x*v-d*A+m*b)+s*(x*w-_*A+m*g)-r*(x*M-_*b+d*g)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-n*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],f=e[9],u=e[10],p=e[11],x=e[12],_=e[13],d=e[14],m=e[15],v=t*a-n*o,w=t*l-s*o,M=t*c-r*o,A=n*l-s*a,b=n*c-r*a,g=s*c-r*l,E=h*_-f*x,P=h*d-u*x,C=h*m-p*x,O=f*d-u*_,B=f*m-p*_,D=u*m-p*d,F=v*D-w*B+M*O+A*C-b*P+g*E;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/F;return e[0]=(a*D-l*B+c*O)*H,e[1]=(s*B-n*D-r*O)*H,e[2]=(_*g-d*b+m*A)*H,e[3]=(u*b-f*g-p*A)*H,e[4]=(l*C-o*D-c*P)*H,e[5]=(t*D-s*C+r*P)*H,e[6]=(d*M-x*g-m*w)*H,e[7]=(h*g-u*M+p*w)*H,e[8]=(o*B-a*C+c*E)*H,e[9]=(n*C-t*B-r*E)*H,e[10]=(x*b-_*M+m*v)*H,e[11]=(f*M-h*b-p*v)*H,e[12]=(a*P-o*O-l*E)*H,e[13]=(t*O-n*P+s*E)*H,e[14]=(_*w-x*A-d*v)*H,e[15]=(h*A-f*w+u*v)*H,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,f=a+a,u=r*c,p=r*h,x=r*f,_=o*h,d=o*f,m=a*f,v=l*c,w=l*h,M=l*f,A=n.x,b=n.y,g=n.z;return s[0]=(1-(_+m))*A,s[1]=(p+M)*A,s[2]=(x-w)*A,s[3]=0,s[4]=(p-M)*b,s[5]=(1-(u+m))*b,s[6]=(d+v)*b,s[7]=0,s[8]=(x+w)*g,s[9]=(d-v)*g,s[10]=(1-(u+_))*g,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=$i.set(s[0],s[1],s[2]).length(),a=$i.set(s[4],s[5],s[6]).length(),l=$i.set(s[8],s[9],s[10]).length();r<0&&(o=-o),gn.copy(this);let c=1/o,h=1/a,f=1/l;return gn.elements[0]*=c,gn.elements[1]*=c,gn.elements[2]*=c,gn.elements[4]*=h,gn.elements[5]*=h,gn.elements[6]*=h,gn.elements[8]*=f,gn.elements[9]*=f,gn.elements[10]*=f,t.setFromRotationMatrix(gn),n.x=o,n.y=a,n.z=l,this}makePerspective(e,t,n,s,r,o,a=cn,l=!1){let c=this.elements,h=2*r/(t-e),f=2*r/(n-s),u=(t+e)/(t-e),p=(n+s)/(n-s),x,_;if(l)x=r/(o-r),_=o*r/(o-r);else if(a===cn)x=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===as)x=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=cn,l=!1){let c=this.elements,h=2/(t-e),f=2/(n-s),u=-(t+e)/(t-e),p=-(n+s)/(n-s),x,_;if(l)x=1/(o-r),_=o/(o-r);else if(a===cn)x=-2/(o-r),_=-(o+r)/(o-r);else if(a===as)x=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=x,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},$i=new I,gn=new tt,Bd=new I(0,0,0),kd=new I(1,1,1),ri=new I,Kr=new I,Kt=new I,gh=new tt,xh=new Nn,Dn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],f=s[2],u=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin($e(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-$e(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin($e(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-$e(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin($e(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-$e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Le("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return gh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(gh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xh.setFromEuler(this),this.setFromQuaternion(xh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Dn.DEFAULT_ORDER="XYZ";var hs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Gd=0,_h=new I,qi=new Nn,Vn=new tt,jr=new I,Ls=new I,zd=new I,Hd=new Nn,vh=new I(1,0,0),yh=new I(0,1,0),Sh=new I(0,0,1),bh={type:"added"},Vd={type:"removed"},Yi={type:"childadded",child:null},Cl={type:"childremoved",child:null},Il=!0,Pl=!0,Rt=class i extends Ln{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Gd++}),this.uuid=Lr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new I,t=new Dn,n=new Nn,s=new I(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new tt},normalMatrix:{value:new Be}}),this.matrix=new tt,this.matrixWorld=new tt,this.matrixAutoUpdate=Il,this.matrixWorldAutoUpdate=Pl,this.matrixWorldNeedsUpdate=!1,this.layers=new hs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return qi.setFromAxisAngle(e,t),this.quaternion.multiply(qi),this}rotateOnWorldAxis(e,t){return qi.setFromAxisAngle(e,t),this.quaternion.premultiply(qi),this}rotateX(e){return this.rotateOnAxis(vh,e)}rotateY(e){return this.rotateOnAxis(yh,e)}rotateZ(e){return this.rotateOnAxis(Sh,e)}translateOnAxis(e,t){return _h.copy(e).applyQuaternion(this.quaternion),this.position.add(_h.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(vh,e)}translateY(e){return this.translateOnAxis(yh,e)}translateZ(e){return this.translateOnAxis(Sh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Vn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?jr.copy(e):jr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vn.lookAt(Ls,jr,this.up):Vn.lookAt(jr,Ls,this.up),this.quaternion.setFromRotationMatrix(Vn),s&&(Vn.extractRotation(s.matrixWorld),qi.setFromRotationMatrix(Vn),this.quaternion.premultiply(qi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ne("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(bh),Yi.child=e,this.dispatchEvent(Yi),Yi.child=null):Ne("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Vd),Cl.child=e,this.dispatchEvent(Cl),Cl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Vn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Vn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Vn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(bh),Yi.child=e,this.dispatchEvent(Yi),Yi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,e,zd),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,Hd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(e.shapes,f)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),f=o(e.shapes),u=o(e.skeletons),p=o(e.animations),x=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),x.length>0&&(n.nodes=x)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return In('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Il}static set DEFAULT_MATRIX_AUTO_UPDATE(e){In('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Il=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return In('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Pl}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){In('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Pl=e}};Rt.DEFAULT_UP=new I(0,1,0);var _t=class extends Rt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Wd={type:"move"},us=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _t,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _t,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _t,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let _ of e.hand.values()){let d=t.getJointPose(_,n),m=this._getHandJoint(c,_);d!==null&&(m.matrix.fromArray(d.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=d.radius),m.visible=d!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),p=.02,x=.005;c.inputState.pinching&&u>p+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=p-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Wd)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new _t;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Pu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},xn={h:0,s:0,l:0},Ei={h:0,s:0,l:0};function Ll(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ae=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Nt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Xe.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Xe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Xe.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Xe.workingColorSpace){if(e=Ld(e,1),t=$e(t,0,1),n=$e(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Ll(o,r,e+1/3),this.g=Ll(o,r,e),this.b=Ll(o,r,e-1/3)}return Xe.colorSpaceToWorking(this,s),this}setStyle(e,t=Nt){function n(r){r!==void 0&&parseFloat(r)<1&&Le("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Le("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Le("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Nt){let n=Pu[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Le("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Yn(e.r),this.g=Yn(e.g),this.b=Yn(e.b),this}copyLinearToSRGB(e){return this.r=rs(e.r),this.g=rs(e.g),this.b=rs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Nt){return Xe.workingToColorSpace(Gt.copy(this),e),Math.round($e(Gt.r*255,0,255))*65536+Math.round($e(Gt.g*255,0,255))*256+Math.round($e(Gt.b*255,0,255))}getHexString(e=Nt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Xe.workingColorSpace){Xe.workingToColorSpace(Gt.copy(this),t);let n=Gt.r,s=Gt.g,r=Gt.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let f=o-a;switch(c=h<=.5?f/(o+a):f/(2-o-a),o){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Xe.workingColorSpace){return Xe.workingToColorSpace(Gt.copy(this),t),e.r=Gt.r,e.g=Gt.g,e.b=Gt.b,e}getStyle(e=Nt){Xe.workingToColorSpace(Gt.copy(this),e);let t=Gt.r,n=Gt.g,s=Gt.b;return e!==Nt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(xn),this.setHSL(xn.h+e,xn.s+t,xn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(xn),e.getHSL(Ei),xn.s===0&&(xn.h=Ei.h),Ei.s===0&&(Ei.h=xn.h);let n=El(xn.h,Ei.h,t),s=El(xn.s,Ei.s,t),r=El(xn.l,Ei.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Gt=new Ae;Ae.NAMES=Pu;var $s=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ae(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Ii=class extends Rt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Dn,this.environmentIntensity=1,this.environmentRotation=new Dn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},_n=new I,Wn=new I,Nl=new I,Xn=new I,Ji=new I,Zi=new I,Mh=new I,Dl=new I,Ol=new I,Ul=new I,Fl=new rt,Bl=new rt,kl=new rt,qs=class i{constructor(e=new I,t=new I,n=new I){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),_n.subVectors(e,t),s.cross(_n);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){_n.subVectors(s,t),Wn.subVectors(n,t),Nl.subVectors(e,t);let o=_n.dot(_n),a=_n.dot(Wn),l=_n.dot(Nl),c=Wn.dot(Wn),h=Wn.dot(Nl),f=o*c-a*a;if(f===0)return r.set(0,0,0),null;let u=1/f,p=(c*l-a*h)*u,x=(o*h-a*l)*u;return r.set(1-p-x,x,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Xn)===null?!1:Xn.x>=0&&Xn.y>=0&&Xn.x+Xn.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,Xn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Xn.x),l.addScaledVector(o,Xn.y),l.addScaledVector(a,Xn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return Fl.setScalar(0),Bl.setScalar(0),kl.setScalar(0),Fl.fromBufferAttribute(e,t),Bl.fromBufferAttribute(e,n),kl.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Fl,r.x),o.addScaledVector(Bl,r.y),o.addScaledVector(kl,r.z),o}static isFrontFacing(e,t,n,s){return _n.subVectors(n,t),Wn.subVectors(e,t),_n.cross(Wn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _n.subVectors(this.c,this.b),Wn.subVectors(this.a,this.b),_n.cross(Wn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Ji.subVectors(s,n),Zi.subVectors(r,n),Dl.subVectors(e,n);let l=Ji.dot(Dl),c=Zi.dot(Dl);if(l<=0&&c<=0)return t.copy(n);Ol.subVectors(e,s);let h=Ji.dot(Ol),f=Zi.dot(Ol);if(h>=0&&f<=h)return t.copy(s);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(n).addScaledVector(Ji,o);Ul.subVectors(e,r);let p=Ji.dot(Ul),x=Zi.dot(Ul);if(x>=0&&p<=x)return t.copy(r);let _=p*c-l*x;if(_<=0&&c>=0&&x<=0)return a=c/(c-x),t.copy(n).addScaledVector(Zi,a);let d=h*x-p*f;if(d<=0&&f-h>=0&&p-x>=0)return Mh.subVectors(r,s),a=(f-h)/(f-h+(p-x)),t.copy(s).addScaledVector(Mh,a);let m=1/(d+_+u);return o=_*m,a=u*m,t.copy(n).addScaledVector(Ji,o).addScaledVector(Zi,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},On=class{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(vn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(vn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=vn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,vn):vn.fromBufferAttribute(r,o),vn.applyMatrix4(e.matrixWorld),this.expandByPoint(vn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Qr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Qr.copy(n.boundingBox)),Qr.applyMatrix4(e.matrixWorld),this.union(Qr)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,vn),vn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Ns),eo.subVectors(this.max,Ns),Ki.subVectors(e.a,Ns),ji.subVectors(e.b,Ns),Qi.subVectors(e.c,Ns),!Gl(Xd,Ki,ji,Qi,eo)))return!1;oi.subVectors(ji,Ki),ai.subVectors(Qi,ji),Ti.subVectors(Ki,Qi);let t=[0,-oi.z,oi.y,0,-ai.z,ai.y,0,-Ti.z,Ti.y,oi.z,0,-oi.x,ai.z,0,-ai.x,Ti.z,0,-Ti.x,-oi.y,oi.x,0,-ai.y,ai.x,0,-Ti.y,Ti.x,0];return Gl(t,Ki,ji,Qi,eo)?(to.crossVectors(oi,ai),t=[to.x,to.y,to.z],Gl(t,Ki,ji,Qi,eo)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,vn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(vn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:($n[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),$n[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),$n[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),$n[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),$n[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),$n[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),$n[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),$n[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints($n),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},$n=[new I,new I,new I,new I,new I,new I,new I,new I],vn=new I,Qr=new On,Ki=new I,ji=new I,Qi=new I,oi=new I,ai=new I,Ti=new I,Ns=new I,eo=new I,to=new I,wi=new I,Xd=[1,0,0,0,1,0,0,0,1];function Gl(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){wi.fromArray(i,r);let a=s.x*Math.abs(wi.x)+s.y*Math.abs(wi.y)+s.z*Math.abs(wi.z),l=e.dot(wi),c=t.dot(wi),h=n.dot(wi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var St=new I,no=new ue,$d=0,Xt=class extends Ln{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:$d++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=wu,this.updateRanges=[],this.gpuType=tn,this.version=0,this._normalizationScale=e!==void 0?Tc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)no.fromBufferAttribute(this,t),no.applyMatrix3(e),this.setXY(t,no.x,no.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.applyMatrix3(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.applyMatrix4(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.applyNormalMatrix(e),this.setXYZ(t,St.x,St.y,St.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)St.fromBufferAttribute(this,t),St.transformDirection(e),this.setXYZ(t,St.x,St.y,St.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Nd(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Dd(e,this.array)}};var Ys=class extends Xt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Js=class extends Xt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ye=class extends Xt{constructor(e,t,n){super(new Float32Array(e),t,n)}},qd=new On,Ds=new I,zl=new I,Un=class{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):qd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ds.subVectors(e,this.center);let t=Ds.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ds,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(zl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ds.copy(e.center).add(zl)),this.expandByPoint(Ds.copy(e.center).sub(zl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Yd=0,ln=new tt,Hl=new Rt,es=new I,jt=new On,Os=new On,An=new I,io=new I,so=new I,pt=class i extends Ln{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Yd++}),this.uuid=Lr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Cd(e)?Js:Ys)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Be().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ln.makeRotationFromQuaternion(e),this.applyMatrix4(ln),this}rotateX(e){return ln.makeRotationX(e),this.applyMatrix4(ln),this}rotateY(e){return ln.makeRotationY(e),this.applyMatrix4(ln),this}rotateZ(e){return ln.makeRotationZ(e),this.applyMatrix4(ln),this}translate(e,t,n){return ln.makeTranslation(e,t,n),this.applyMatrix4(ln),this}scale(e,t,n){return ln.makeScale(e,t,n),this.applyMatrix4(ln),this}lookAt(e){return Hl.lookAt(e),Hl.updateMatrix(),this.applyMatrix4(Hl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(es).negate(),this.translate(es.x,es.y,es.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ye(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Le("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new On);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ne("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];jt.setFromBufferAttribute(r),this.morphTargetsRelative?(io.addVectors(this.boundingBox.min,jt.min),so.addVectors(this.boundingBox.max,jt.max),this.boundingBox.expandByPoint(io),this.boundingBox.expandByPoint(so)):(this.boundingBox.expandByPoint(jt.min),this.boundingBox.expandByPoint(jt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ne('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Un);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ne("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(e){let n=this.boundingSphere.center;if(jt.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Os.setFromBufferAttribute(a),this.morphTargetsRelative?(io.addVectors(jt.min,Os.min),so.addVectors(jt.max,Os.max),jt.expandByPoint(io),jt.expandByPoint(so)):(jt.expandByPoint(Os.min),jt.expandByPoint(Os.max))}jt.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)An.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(An));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)An.fromBufferAttribute(a,c),l&&(es.fromBufferAttribute(e,c),An.add(es)),s=Math.max(s,n.distanceToSquared(An))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ne('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ne("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Xt(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let P=0;P<n.count;P++)a[P]=new I,l[P]=new I;let h=new I,f=new I,u=new I,p=new ue,x=new ue,_=new ue,d=new I,m=new I;function v(P,C,O){c[P]=c[C]=c[O]=1,h.fromBufferAttribute(n,P),f.fromBufferAttribute(n,C),u.fromBufferAttribute(n,O),p.fromBufferAttribute(r,P),x.fromBufferAttribute(r,C),_.fromBufferAttribute(r,O),f.sub(h),u.sub(h),x.sub(p),_.sub(p);let B=1/(x.x*_.y-_.x*x.y);isFinite(B)&&(d.copy(f).multiplyScalar(_.y).addScaledVector(u,-x.y).multiplyScalar(B),m.copy(u).multiplyScalar(x.x).addScaledVector(f,-_.x).multiplyScalar(B),a[P].add(d),a[C].add(d),a[O].add(d),l[P].add(m),l[C].add(m),l[O].add(m))}let w=this.groups;w.length===0&&(w=[{start:0,count:e.count}]);for(let P=0,C=w.length;P<C;++P){let O=w[P],B=O.start,D=O.count;for(let F=B,H=Math.min(e.count,B+D);F<H;F+=3)v(e.getX(F+0),e.getX(F+1),e.getX(F+2))}let M=new I,A=new I,b=new I,g=new I;function E(P){b.fromBufferAttribute(s,P),g.copy(b);let C=a[P];M.copy(C),M.sub(b.multiplyScalar(b.dot(C))).normalize(),M.lengthSq()===0&&(Math.abs(g.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(g,M).normalize()),A.crossVectors(g,C);let B=A.dot(l[P])<0?-1:1;o.setXYZW(P,M.x,M.y,M.z,B)}for(let P=0,C=n.count;P<C;++P)c[P]&&E(P);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Xt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let s=new I,r=new I,o=new I,a=new I,l=new I,c=new I,h=new I,f=new I;if(e)for(let u=0,p=e.count;u<p;u+=3){let x=e.getX(u+0),_=e.getX(u+1),d=e.getX(u+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,d),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),a.fromBufferAttribute(n,x),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,d),a.add(h),l.add(h),c.add(h),n.setXYZ(x,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(d,c.x,c.y,c.z)}else for(let u=0,p=t.count;u<p;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)An.fromBufferAttribute(e,t),An.normalize(),e.setXYZ(t,An.x,An.y,An.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,f=a.normalized,u=new c.constructor(l.length*h),p=0,x=0;for(let _=0,d=l.length;_<d;_++){a.isInterleavedBufferAttribute?p=l[_]*a.data.stride+a.offset:p=l[_]*h;for(let m=0;m<h;m++)u[x++]=c[p++]}return new Xt(u,h,f)}if(this.index===null)return Le("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,f=c.length;h<f;h++){let u=c[h],p=e(u,n);l.push(p)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let p=c[f];h.push(p.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],f=r[c];for(let u=0,p=f.length;u<p;u++)h.push(f[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let f=o[c];this.addGroup(f.start,f.count,f.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Vl=new I,Jd=new I,Zd=new Be,yn=class{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Vl.subVectors(n,t).cross(Jd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Vl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Zd.getNormalMatrix(e),s=this.coplanarPoint(Vl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Kd=0,Sn=class extends Ln{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kd++}),this.uuid=Lr(),this.name="",this.type="Material",this.blending=Ss,this.side=gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=hc,this.blendDst=uc,this.blendEquation=Di,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ae(0,0,0),this.blendAlpha=0,this.depthFunc=os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=yu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Co,this.stencilZFail=Co,this.stencilZPass=Co,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Le(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Le(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ae().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new yn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ue().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ue().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var qn=new I,Wl=new I,ro=new I,oo=new I,Pi=class{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,qn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=qn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(qn.copy(this.origin).addScaledVector(this.direction,t),qn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Wl.copy(e).add(t).multiplyScalar(.5),ro.copy(t).sub(e).normalize(),oo.copy(this.origin).sub(Wl);let r=e.distanceTo(t)*.5,o=-this.direction.dot(ro),a=oo.dot(this.direction),l=-oo.dot(ro),c=oo.lengthSq(),h=Math.abs(1-o*o),f,u,p,x;if(h>0)if(f=o*l-a,u=o*a-l,x=r*h,f>=0)if(u>=-x)if(u<=x){let _=1/h;f*=_,u*=_,p=f*(f+o*u+2*a)+u*(o*f+u+2*l)+c}else u=r,f=Math.max(0,-(o*u+a)),p=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(o*u+a)),p=-f*f+u*(u+2*l)+c;else u<=-x?(f=Math.max(0,-(-o*r+a)),u=f>0?-r:Math.min(Math.max(-r,-l),r),p=-f*f+u*(u+2*l)+c):u<=x?(f=0,u=Math.min(Math.max(-r,-l),r),p=u*(u+2*l)+c):(f=Math.max(0,-(o*r+a)),u=f>0?r:Math.min(Math.max(-r,-l),r),p=-f*f+u*(u+2*l)+c);else u=o>0?-r:r,f=Math.max(0,-(o*u+a)),p=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Wl).addScaledVector(ro,u),p}intersectSphere(e,t){if(e.radius<0)return null;qn.subVectors(e.center,this.origin);let n=qn.dot(this.direction),s=qn.dot(qn)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,o=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,o=(e.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(e.min.z-u.z)*f,l=(e.max.z-u.z)*f):(a=(e.max.z-u.z)*f,l=(e.min.z-u.z)*f),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,qn)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,f=e.x-o.x,u=e.y-o.y,p=e.z-o.z,x=t.x-o.x,_=t.y-o.y,d=t.z-o.z,m=n.x-o.x,v=n.y-o.y,w=n.z-o.z,M=Math.abs(l),A=Math.abs(c),b=Math.abs(h),g,E,P,C,O,B,D,F,H,J,W,j;if(M>=A&&M>=b?(P=l,B=f,H=x,j=m,l>=0?(g=c,E=h,C=u,O=p,D=_,F=d,J=v,W=w):(g=h,E=c,C=p,O=u,D=d,F=_,J=w,W=v)):A>=b?(P=c,B=u,H=_,j=v,c>=0?(g=h,E=l,C=p,O=f,D=d,F=x,J=w,W=m):(g=l,E=h,C=f,O=p,D=x,F=d,J=m,W=w)):(P=h,B=p,H=d,j=w,h>=0?(g=l,E=c,C=f,O=u,D=x,F=_,J=m,W=v):(g=c,E=l,C=u,O=f,D=_,F=x,J=v,W=m)),P===0)return null;let X=g/P,Q=E/P,ve=1/P,ye=C-X*B,qe=O-Q*B,Z=D-X*H,me=F-Q*H,be=J-X*j,Pe=W-Q*j,ge=be*me-Pe*Z,Ge=ye*Pe-qe*be,vt=Z*qe-me*ye;if(s){if(ge<0||Ge<0||vt<0)return null}else if((ge<0||Ge<0||vt<0)&&(ge>0||Ge>0||vt>0))return null;let De=ge+Ge+vt;if(De===0)return null;let nt=ve*(ge*B+Ge*H+vt*j);return(De>0?nt<0:nt>0)?null:this.at(nt/De,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},mt=class extends Sn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Dn,this.combine=pa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Eh=new tt,Ai=new Pi,ao=new Un,Th=new I,lo=new I,co=new I,ho=new I,wh=new I,Ah=new I,Rh=new I,uo=new ue,fo=new ue,po=new ue,Xl=new rt,mo=new rt,Ch=new I,go=new I,xe=class extends Rt{constructor(e=new pt,t=new mt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],o=s.morphAttributes[e],a=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let l=this.morphTargetInfluences;if(o&&l){mo.setScalar(0);for(let c=0,h=o.length;c<h;c++){let f=l[c];f!==0&&(Xl.fromBufferAttribute(o[c],t),a?mo.addScaledVector(Xl,f):mo.addScaledVector(Xl.sub(n),f))}n.add(mo)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ao.copy(n.boundingSphere),ao.applyMatrix4(r),Ai.copy(e.ray).recast(e.near),!(ao.containsPoint(Ai.origin)===!1&&(Ai.intersectSphere(ao,Th)===null||Ai.origin.distanceToSquared(Th)>(e.far-e.near)**2))&&(Eh.copy(r).invert(),Ai.copy(e.ray).applyMatrix4(Eh),!(n.boundingBox!==null&&Ai.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ai)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,_=u.length;x<_;x++){let d=u[x],m=o[d.materialIndex],v=Math.max(d.start,p.start),w=Math.min(a.count,Math.min(d.start+d.count,p.start+p.count));for(let M=v,A=w;M<A;M+=3){let b=a.getX(M),g=a.getX(M+1),E=a.getX(M+2);s=xo(this,m,e,n,c,h,f,b,g,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let x=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let d=x,m=_;d<m;d+=3){let v=a.getX(d),w=a.getX(d+1),M=a.getX(d+2);s=xo(this,o,e,n,c,h,f,v,w,M),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let x=0,_=u.length;x<_;x++){let d=u[x],m=o[d.materialIndex],v=Math.max(d.start,p.start),w=Math.min(l.count,Math.min(d.start+d.count,p.start+p.count));for(let M=v,A=w;M<A;M+=3){let b=M,g=M+1,E=M+2;s=xo(this,m,e,n,c,h,f,b,g,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=d.materialIndex,t.push(s))}}else{let x=Math.max(0,p.start),_=Math.min(l.count,p.start+p.count);for(let d=x,m=_;d<m;d+=3){let v=d,w=d+1,M=d+2;s=xo(this,o,e,n,c,h,f,v,w,M),s&&(s.faceIndex=Math.floor(d/3),t.push(s))}}}};function jd(i,e,t,n,s,r,o,a){let l;if(e.side===Ot?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===gi,a),l===null)return null;go.copy(a),go.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(go);return c<t.near||c>t.far?null:{distance:c,point:go.clone(),object:i}}function xo(i,e,t,n,s,r,o,a,l,c){i.getVertexAttribute("position",a,lo),i.getVertexAttribute("position",l,co),i.getVertexAttribute("position",c,ho);let h=jd(i,e,t,n,lo,co,ho,Ch);if(h){let f=new I;qs.getBarycoord(Ch,lo,co,ho,f),s&&(i.getVertexAttribute("uv",a,uo),i.getVertexAttribute("uv",l,fo),i.getVertexAttribute("uv",c,po),h.uv=new ue().addScaledVector(uo,f.x).addScaledVector(fo,f.y).addScaledVector(po,f.z)),r&&(i.getVertexAttribute("uv1",a,uo),i.getVertexAttribute("uv1",l,fo),i.getVertexAttribute("uv1",c,po),h.uv1=new ue().addScaledVector(uo,f.x).addScaledVector(fo,f.y).addScaledVector(po,f.z)),o&&(i.getVertexAttribute("normal",a,wh),i.getVertexAttribute("normal",l,Ah),i.getVertexAttribute("normal",c,Rh),h.normal=new I().addScaledVector(wh,f.x).addScaledVector(Ah,f.y).addScaledVector(Rh,f.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new I,materialIndex:0};qs.getNormal(lo,co,ho,u.normal),h.face=u,h.barycoord=f}return h}var Zs=class extends qt{constructor(e=null,t=1,n=1,s,r,o,a,l,c=ft,h=ft,f,u){super(null,o,a,l,c,h,s,r,f,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ks=class extends Xt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ts=new tt,Ih=new tt,_o=[],Ph=new On,Qd=new tt,Us=new xe,Fs=new Un,js=class extends xe{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ks(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Qd)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new On),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ts),Ph.copy(e.boundingBox).applyMatrix4(ts),this.boundingBox.union(Ph)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Un),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ts),Fs.copy(e.boundingSphere).applyMatrix4(ts),this.boundingSphere.union(Fs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Us.geometry=this.geometry,Us.material=this.material,Us.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Fs.copy(this.boundingSphere),Fs.applyMatrix4(n),e.ray.intersectsSphere(Fs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ts),Ih.multiplyMatrices(n,ts),Us.matrixWorld=Ih,Us.raycast(e,_o);for(let o=0,a=_o.length;o<a;o++){let l=_o[o];l.instanceId=r,l.object=this,t.push(l)}_o.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ks(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Zs(new Float32Array(s*this.count),s,this.count,va,tn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ri=new Un,ef=new ue(.5,.5),vo=new I,ci=class{constructor(e=new yn,t=new yn,n=new yn,s=new yn,r=new yn,o=new yn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=cn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],p=r[7],x=r[8],_=r[9],d=r[10],m=r[11],v=r[12],w=r[13],M=r[14],A=r[15];if(s[0].setComponents(c-o,p-h,m-x,A-v).normalize(),s[1].setComponents(c+o,p+h,m+x,A+v).normalize(),s[2].setComponents(c+a,p+f,m+_,A+w).normalize(),s[3].setComponents(c-a,p-f,m-_,A-w).normalize(),n)s[4].setComponents(l,u,d,M).normalize(),s[5].setComponents(c-l,p-u,m-d,A-M).normalize();else if(s[4].setComponents(c-l,p-u,m-d,A-M).normalize(),t===cn)s[5].setComponents(c+l,p+u,m+d,A+M).normalize();else if(t===as)s[5].setComponents(l,u,d,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ri.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ri.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ri)}intersectsSprite(e){Ri.center.set(0,0,0);let t=ef.distanceTo(e.center);return Ri.radius=.7071067811865476+t,Ri.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ri)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(vo.x=s.normal.x>0?e.max.x:e.min.x,vo.y=s.normal.y>0?e.max.y:e.min.y,vo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(vo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Lh=new tt,Vo=class i{constructor(){this.coordinateSystem=cn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Lh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ci),n[s].setFromProjectionMatrix(Lh,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ci),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var ds=class extends Sn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ae(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Wo=new I,Xo=new I,Nh=new tt,Bs=new Pi,yo=new Un,$l=new I,Dh=new I,Qs=class extends Rt{constructor(e=new pt,t=new ds){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Wo.fromBufferAttribute(t,s-1),Xo.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Wo.distanceTo(Xo);e.setAttribute("lineDistance",new Ye(n,1))}else Le("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),yo.copy(n.boundingSphere),yo.applyMatrix4(s),yo.radius+=r,e.ray.intersectsSphere(yo)===!1)return;Nh.copy(s).invert(),Bs.copy(e.ray).applyMatrix4(Nh);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let p=Math.max(0,o.start),x=Math.min(h.count,o.start+o.count);for(let _=p,d=x-1;_<d;_+=c){let m=h.getX(_),v=h.getX(_+1),w=So(this,e,Bs,l,m,v,_);w&&t.push(w)}if(this.isLineLoop){let _=h.getX(x-1),d=h.getX(p),m=So(this,e,Bs,l,_,d,x-1);m&&t.push(m)}}else{let p=Math.max(0,o.start),x=Math.min(u.count,o.start+o.count);for(let _=p,d=x-1;_<d;_+=c){let m=So(this,e,Bs,l,_,_+1,_);m&&t.push(m)}if(this.isLineLoop){let _=So(this,e,Bs,l,x-1,p,x-1);_&&t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function So(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(Wo.fromBufferAttribute(a,s),Xo.fromBufferAttribute(a,r),t.distanceSqToSegment(Wo,Xo,$l,Dh)>n)return;$l.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo($l);if(!(c<e.near||c>e.far))return{distance:c,point:Dh.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Li=class extends Sn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ae(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Oh=new tt,tc=new Pi,bo=new Un,Mo=new I,fs=class extends Rt{constructor(e=new pt,t=new Li){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),bo.copy(n.boundingSphere),bo.applyMatrix4(s),bo.radius+=r,e.ray.intersectsSphere(bo)===!1)return;Oh.copy(s).invert(),tc.copy(e.ray).applyMatrix4(Oh);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=n.index,f=n.attributes.position;if(c!==null){let u=Math.max(0,o.start),p=Math.min(c.count,o.start+o.count);for(let x=u,_=p;x<_;x++){let d=c.getX(x);Mo.fromBufferAttribute(f,d),Uh(Mo,d,l,s,e,t,this)}}else{let u=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let x=u,_=p;x<_;x++)Mo.fromBufferAttribute(f,x),Uh(Mo,x,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Uh(i,e,t,n,s,r,o){let a=tc.distanceSqToPoint(i);if(a<t){let l=new I;tc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var er=class extends qt{constructor(e=[],t=jn,n,s,r,o,a,l,c,h){super(e,t,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Jn=class extends qt{constructor(e,t,n,s,r,o,a,l,c){super(e,t,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Zn=class extends qt{constructor(e,t,n=bn,s,r,o,a=ft,l=ft,c,h=Pn,f=1){if(h!==Pn&&h!==Gn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:f};super(u,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new cs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},tr=class extends Zn{constructor(e,t=bn,n=jn,s,r,o=ft,a=ft,l,c=Pn){let h={width:e,height:e,depth:1},f=[h,h,h,h,h,h];super(e,e,t,n,s,r,o,a,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},nr=class extends qt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ct=class i extends pt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],f=[],u=0,p=0;x("z","y","x",-1,-1,n,t,e,o,r,0),x("z","y","x",1,-1,n,t,-e,o,r,1),x("x","z","y",1,1,e,n,t,s,o,2),x("x","z","y",1,-1,e,n,-t,s,o,3),x("x","y","z",1,-1,e,t,n,s,r,4),x("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ye(c,3)),this.setAttribute("normal",new Ye(h,3)),this.setAttribute("uv",new Ye(f,2));function x(_,d,m,v,w,M,A,b,g,E,P){let C=M/g,O=A/E,B=M/2,D=A/2,F=b/2,H=g+1,J=E+1,W=0,j=0,X=new I;for(let Q=0;Q<J;Q++){let ve=Q*O-D;for(let ye=0;ye<H;ye++){let qe=ye*C-B;X[_]=qe*v,X[d]=ve*w,X[m]=F,c.push(X.x,X.y,X.z),X[_]=0,X[d]=0,X[m]=b>0?1:-1,h.push(X.x,X.y,X.z),f.push(ye/g),f.push(1-Q/E),W+=1}}for(let Q=0;Q<E;Q++)for(let ve=0;ve<g;ve++){let ye=u+ve+H*Q,qe=u+ve+H*(Q+1),Z=u+(ve+1)+H*(Q+1),me=u+(ve+1)+H*Q;l.push(ye,qe,me),l.push(qe,Z,me),j+=6}a.addGroup(p,j,P),p+=j,u+=W}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},ps=class i extends pt{constructor(e=1,t=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:s,heightSegments:r},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],l=[],c=[],h=t/2,f=Math.PI/2*e,u=t,p=2*f+u,x=n*2+r,_=s+1,d=new I,m=new I;for(let v=0;v<=x;v++){let w=0,M=0,A=0,b=0;if(v<=n){let P=v/n,C=P*Math.PI/2;M=-h-e*Math.cos(C),A=e*Math.sin(C),b=-e*Math.cos(C),w=P*f}else if(v<=n+r){let P=(v-n)/r;M=-h+P*t,A=e,b=0,w=f+P*u}else{let P=(v-n-r)/n,C=P*Math.PI/2;M=h+e*Math.sin(C),A=e*Math.cos(C),b=e*Math.sin(C),w=f+u+P*f}let g=Math.max(0,Math.min(1,w/p)),E=0;v===0?E=-.5/s:v===x&&(E=.5/s);for(let P=0;P<=s;P++){let C=P/s,O=C*Math.PI*2,B=Math.sin(O),D=Math.cos(O);m.x=-A*D,m.y=M,m.z=A*B,a.push(m.x,m.y,m.z),d.set(-A*D,b,A*B),d.normalize(),l.push(d.x,d.y,d.z),c.push(C+E,g)}if(v>0){let P=(v-1)*_;for(let C=0;C<s;C++){let O=P+C,B=P+C+1,D=v*_+C,F=v*_+C+1;o.push(O,B,D),o.push(B,F,D)}}}this.setIndex(o),this.setAttribute("position",new Ye(a,3)),this.setAttribute("normal",new Ye(l,3)),this.setAttribute("uv",new Ye(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}};var Qt=class i extends pt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],f=[],u=[],p=[],x=0,_=[],d=n/2,m=0;v(),o===!1&&(e>0&&w(!0),t>0&&w(!1)),this.setIndex(h),this.setAttribute("position",new Ye(f,3)),this.setAttribute("normal",new Ye(u,3)),this.setAttribute("uv",new Ye(p,2));function v(){let M=new I,A=new I,b=0,g=(t-e)/n;for(let E=0;E<=r;E++){let P=[],C=E/r,O=C*(t-e)+e;for(let B=0;B<=s;B++){let D=B/s,F=D*l+a,H=Math.sin(F),J=Math.cos(F);A.x=O*H,A.y=-C*n+d,A.z=O*J,f.push(A.x,A.y,A.z),M.set(H,g,J).normalize(),u.push(M.x,M.y,M.z),p.push(D,1-C),P.push(x++)}_.push(P)}for(let E=0;E<s;E++)for(let P=0;P<r;P++){let C=_[P][E],O=_[P+1][E],B=_[P+1][E+1],D=_[P][E+1];(e>0||P!==0)&&(h.push(C,O,D),b+=3),(t>0||P!==r-1)&&(h.push(O,B,D),b+=3)}c.addGroup(m,b,0),m+=b}function w(M){let A=x,b=new ue,g=new I,E=0,P=M===!0?e:t,C=M===!0?1:-1;for(let B=1;B<=s;B++)f.push(0,d*C,0),u.push(0,C,0),p.push(.5,.5),x++;let O=x;for(let B=0;B<=s;B++){let F=B/s*l+a,H=Math.cos(F),J=Math.sin(F);g.x=P*J,g.y=d*C,g.z=P*H,f.push(g.x,g.y,g.z),u.push(0,C,0),b.x=H*.5+.5,b.y=J*.5*C+.5,p.push(b.x,b.y),x++}for(let B=0;B<s;B++){let D=A+B,F=O+B;M===!0?h.push(F,F+1,D):h.push(F+1,F,D),E+=3}c.addGroup(m,E,M===!0?1:2),m+=E}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ir=class i extends Qt{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},sr=class i extends pt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new Ye(r,3)),this.setAttribute("normal",new Ye(r.slice(),3)),this.setAttribute("uv",new Ye(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){let w=new I,M=new I,A=new I;for(let b=0;b<t.length;b+=3)p(t[b+0],w),p(t[b+1],M),p(t[b+2],A),l(w,M,A,v)}function l(v,w,M,A){let b=A+1,g=[];for(let E=0;E<=b;E++){g[E]=[];let P=v.clone().lerp(M,E/b),C=w.clone().lerp(M,E/b),O=b-E;for(let B=0;B<=O;B++)B===0&&E===b?g[E][B]=P:g[E][B]=P.clone().lerp(C,B/O)}for(let E=0;E<b;E++)for(let P=0;P<2*(b-E)-1;P++){let C=Math.floor(P/2);P%2===0?(u(g[E][C+1]),u(g[E+1][C]),u(g[E][C])):(u(g[E][C+1]),u(g[E+1][C+1]),u(g[E+1][C]))}}function c(v){let w=new I;for(let M=0;M<r.length;M+=3)w.x=r[M+0],w.y=r[M+1],w.z=r[M+2],w.normalize().multiplyScalar(v),r[M+0]=w.x,r[M+1]=w.y,r[M+2]=w.z}function h(){let v=new I;for(let w=0;w<r.length;w+=3){v.x=r[w+0],v.y=r[w+1],v.z=r[w+2];let M=d(v)/2/Math.PI+.5,A=m(v)/Math.PI+.5;o.push(M,1-A)}x(),f()}function f(){for(let v=0;v<o.length;v+=6){let w=o[v+0],M=o[v+2],A=o[v+4],b=Math.max(w,M,A),g=Math.min(w,M,A);b>.9&&g<.1&&(w<.2&&(o[v+0]+=1),M<.2&&(o[v+2]+=1),A<.2&&(o[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function p(v,w){let M=v*3;w.x=e[M+0],w.y=e[M+1],w.z=e[M+2]}function x(){let v=new I,w=new I,M=new I,A=new I,b=new ue,g=new ue,E=new ue;for(let P=0,C=0;P<r.length;P+=9,C+=6){v.set(r[P+0],r[P+1],r[P+2]),w.set(r[P+3],r[P+4],r[P+5]),M.set(r[P+6],r[P+7],r[P+8]),b.set(o[C+0],o[C+1]),g.set(o[C+2],o[C+3]),E.set(o[C+4],o[C+5]),A.copy(v).add(w).add(M).divideScalar(3);let O=d(A);_(b,C+0,v,O),_(g,C+2,w,O),_(E,C+4,M,O)}}function _(v,w,M,A){A<0&&v.x===1&&(o[w]=v.x-1),M.x===0&&M.z===0&&(o[w]=A/2/Math.PI+.5)}function d(v){return Math.atan2(v.z,-v.x)}function m(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var hn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Le("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],u=n[s+1]-h,p=(o-h)/u;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new ue:new I);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new I,s=[],r=[],o=[],a=new I,l=new tt;for(let p=0;p<=e;p++){let x=p/e;s[p]=this.getTangentAt(x,new I)}r[0]=new I,o[0]=new I;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),f=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),u<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();let x=Math.acos($e(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(a,x))}o[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos($e(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(p=-p);for(let x=1;x<=e;x++)r[x].applyMatrix4(l.makeRotationAxis(s[x],p*x)),o[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},rr=class extends hn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new ue){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*h-p*f+this.aX,c=u*f+p*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},$o=class extends rr{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function wc(){let i=0,e=0,t=0,n=0;function s(r,o,a,l){i=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,f){let u=(o-r)/c-(a-r)/(c+h)+(a-o)/h,p=(a-o)/h-(l-o)/(h+f)+(l-a)/f;u*=h,p*=h,s(o,a,u,p)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var Fh=new I,Bh=new I,ql=new wc,Yl=new wc,Jl=new wc,qo=class extends hn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new I){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Bh.subVectors(s[0],s[1]).add(s[0]),c=Bh);let f=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Fh.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Fh),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,x=Math.pow(c.distanceToSquared(f),p),_=Math.pow(f.distanceToSquared(u),p),d=Math.pow(u.distanceToSquared(h),p);_<1e-4&&(_=1),x<1e-4&&(x=_),d<1e-4&&(d=_),ql.initNonuniformCatmullRom(c.x,f.x,u.x,h.x,x,_,d),Yl.initNonuniformCatmullRom(c.y,f.y,u.y,h.y,x,_,d),Jl.initNonuniformCatmullRom(c.z,f.z,u.z,h.z,x,_,d)}else this.curveType==="catmullrom"&&(ql.initCatmullRom(c.x,f.x,u.x,h.x,this.tension),Yl.initCatmullRom(c.y,f.y,u.y,h.y,this.tension),Jl.initCatmullRom(c.z,f.z,u.z,h.z,this.tension));return n.set(ql.calc(l),Yl.calc(l),Jl.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new I().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function kh(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,l=i*a;return(2*t-2*n+r+o)*l+(-3*t+3*n-2*r-o)*a+r*i+t}function tf(i,e){let t=1-i;return t*t*e}function nf(i,e){return 2*(1-i)*i*e}function sf(i,e){return i*i*e}function ks(i,e,t,n){return tf(i,e)+nf(i,t)+sf(i,n)}function rf(i,e){let t=1-i;return t*t*t*e}function of(i,e){let t=1-i;return 3*t*t*i*e}function af(i,e){return 3*(1-i)*i*i*e}function lf(i,e){return i*i*i*e}function Gs(i,e,t,n,s){return rf(i,e)+of(i,t)+af(i,n)+lf(i,s)}var Yo=class extends hn{constructor(e=new ue,t=new ue,n=new ue,s=new ue){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new ue){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Gs(e,s.x,r.x,o.x,a.x),Gs(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Jo=class extends hn{constructor(e=new I,t=new I,n=new I,s=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new I){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Gs(e,s.x,r.x,o.x,a.x),Gs(e,s.y,r.y,o.y,a.y),Gs(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Zo=class extends hn{constructor(e=new ue,t=new ue){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ue){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ue){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ko=class extends hn{constructor(e=new I,t=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new I){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new I){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},jo=class extends hn{constructor(e=new ue,t=new ue,n=new ue){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ue){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(ks(e,s.x,r.x,o.x),ks(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},hi=class extends hn{constructor(e=new I,t=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new I){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(ks(e,s.x,r.x,o.x),ks(e,s.y,r.y,o.y),ks(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Qo=class extends hn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ue){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],f=s[o>s.length-3?s.length-1:o+2];return n.set(kh(a,l.x,c.x,h.x,f.x),kh(a,l.y,c.y,h.y,f.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ue().fromArray(s))}return this}},cf=Object.freeze({__proto__:null,ArcCurve:$o,CatmullRomCurve3:qo,CubicBezierCurve:Yo,CubicBezierCurve3:Jo,EllipseCurve:rr,LineCurve:Zo,LineCurve3:Ko,QuadraticBezierCurve:jo,QuadraticBezierCurve3:hi,SplineCurve:Qo});var ms=class i extends sr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Fn=class i extends sr{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},or=class i extends pt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,f=e/a,u=t/l,p=[],x=[],_=[],d=[];for(let m=0;m<h;m++){let v=m*u-o;for(let w=0;w<c;w++){let M=w*f-r;x.push(M,-v,0),_.push(0,0,1),d.push(w/a),d.push(1-m/l)}}for(let m=0;m<l;m++)for(let v=0;v<a;v++){let w=v+c*m,M=v+c*(m+1),A=v+1+c*(m+1),b=v+1+c*m;p.push(w,M,b),p.push(M,A,b)}this.setIndex(p),this.setAttribute("position",new Ye(x,3)),this.setAttribute("normal",new Ye(_,3)),this.setAttribute("uv",new Ye(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},ui=class i extends pt{constructor(e=.5,t=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],l=[],c=[],h=[],f=e,u=(t-e)/s,p=new I,x=new ue;for(let _=0;_<=s;_++){for(let d=0;d<=n;d++){let m=r+d/n*o;p.x=f*Math.cos(m),p.y=f*Math.sin(m),l.push(p.x,p.y,p.z),c.push(0,0,1),x.x=(p.x/t+1)/2,x.y=(p.y/t+1)/2,h.push(x.x,x.y)}f+=u}for(let _=0;_<s;_++){let d=_*(n+1);for(let m=0;m<n;m++){let v=m+d,w=v,M=v+n+1,A=v+n+2,b=v+1;a.push(w,M,b),a.push(M,A,b)}}this.setIndex(a),this.setAttribute("position",new Ye(l,3)),this.setAttribute("normal",new Ye(c,3)),this.setAttribute("uv",new Ye(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Bn=class i extends pt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],f=new I,u=new I,p=[],x=[],_=[],d=[];for(let m=0;m<=n;m++){let v=[],w=m/n,M=o+w*a,A=e*Math.cos(M),b=Math.sqrt(e*e-A*A),g=0;m===0&&o===0?g=.5/t:m===n&&l===Math.PI&&(g=-.5/t);for(let E=0;E<=t;E++){let P=E/t,C=s+P*r;f.x=-b*Math.cos(C),f.y=A,f.z=b*Math.sin(C),x.push(f.x,f.y,f.z),u.copy(f).normalize(),_.push(u.x,u.y,u.z),d.push(P+g,1-w),v.push(c++)}h.push(v)}for(let m=0;m<n;m++)for(let v=0;v<t;v++){let w=h[m][v+1],M=h[m][v],A=h[m+1][v],b=h[m+1][v+1];(m!==0||o>0)&&p.push(w,M,b),(m!==n-1||l<Math.PI)&&p.push(M,A,b)}this.setIndex(p),this.setAttribute("position",new Ye(x,3)),this.setAttribute("normal",new Ye(_,3)),this.setAttribute("uv",new Ye(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Dt=class i extends pt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],f=[],u=new I,p=new I,x=new I;for(let _=0;_<=n;_++){let d=o+_/n*a;for(let m=0;m<=s;m++){let v=m/s*r;p.x=(e+t*Math.cos(d))*Math.cos(v),p.y=(e+t*Math.cos(d))*Math.sin(v),p.z=t*Math.sin(d),c.push(p.x,p.y,p.z),u.x=e*Math.cos(v),u.y=e*Math.sin(v),x.subVectors(p,u).normalize(),h.push(x.x,x.y,x.z),f.push(m/s),f.push(_/n)}}for(let _=1;_<=n;_++)for(let d=1;d<=s;d++){let m=(s+1)*_+d-1,v=(s+1)*(_-1)+d-1,w=(s+1)*(_-1)+d,M=(s+1)*_+d;l.push(m,v,M),l.push(v,w,M)}this.setIndex(l),this.setAttribute("position",new Ye(c,3)),this.setAttribute("normal",new Ye(h,3)),this.setAttribute("uv",new Ye(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var ar=class i extends pt{constructor(e=new hi(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new I,l=new I,c=new ue,h=new I,f=[],u=[],p=[],x=[];_(),this.setIndex(x),this.setAttribute("position",new Ye(f,3)),this.setAttribute("normal",new Ye(u,3)),this.setAttribute("uv",new Ye(p,2));function _(){for(let w=0;w<t;w++)d(w);d(r===!1?t:0),v(),m()}function d(w){h=e.getPointAt(w/t,h);let M=o.normals[w],A=o.binormals[w];for(let b=0;b<=s;b++){let g=b/s*Math.PI*2,E=Math.sin(g),P=-Math.cos(g);l.x=P*M.x+E*A.x,l.y=P*M.y+E*A.y,l.z=P*M.z+E*A.z,l.normalize(),u.push(l.x,l.y,l.z),a.x=h.x+n*l.x,a.y=h.y+n*l.y,a.z=h.z+n*l.z,f.push(a.x,a.y,a.z)}}function m(){for(let w=1;w<=t;w++)for(let M=1;M<=s;M++){let A=(s+1)*(w-1)+(M-1),b=(s+1)*w+(M-1),g=(s+1)*w+M,E=(s+1)*(w-1)+M;x.push(A,b,E),x.push(b,g,E)}}function v(){for(let w=0;w<=t;w++)for(let M=0;M<=s;M++)c.x=w/t,c.y=M/s,p.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new cf[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function Bi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Gh(s))s.isRenderTargetTexture?(Le("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Gh(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Vt(i){let e={};for(let t=0;t<i.length;t++){let n=Bi(i[t]);for(let s in n)e[s]=n[s]}return e}function Gh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function hf(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Ac(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Xe.workingColorSpace}var ei={clone:Bi,merge:Vt},uf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,df=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,It=class extends Sn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=uf,this.fragmentShader=df,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Bi(e.uniforms),this.uniformsGroups=hf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Ae().setHex(s.value);break;case"v2":this.uniforms[n].value=new ue().fromArray(s.value);break;case"v3":this.uniforms[n].value=new I().fromArray(s.value);break;case"v4":this.uniforms[n].value=new rt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Be().fromArray(s.value);break;case"m4":this.uniforms[n].value=new tt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},gs=class extends It{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Qe=class extends Sn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ae(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Pr,this.normalScale=new ue(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Dn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var lr=class extends Sn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Pr,this.normalScale=new ue(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Dn,this.combine=pa,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ea=class extends Sn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=_u,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ta=class extends Sn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ns(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Eo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var di=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},na=class extends di{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:jl,endingEnd:jl}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Ql:r=e,a=2*t-n;break;case ec:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Ql:o=e,l=2*n-t;break;case ec:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,p=this._weightNext,x=(n-t)/(s-t),_=x*x,d=_*x,m=-u*d+2*u*_-u*x,v=(1+u)*d+(-1.5-2*u)*_+(-.5+u)*x+1,w=(-1-p)*d+(1.5+p)*_+.5*x,M=p*d-p*_;for(let A=0;A!==a;++A)r[A]=m*o[h+A]+v*o[c+A]+w*o[l+A]+M*o[f+A];return r}},ia=class extends di{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(s-t),f=1-h;for(let u=0;u!==a;++u)r[u]=o[c+u]*f+o[l+u]*h;return r}},sa=class extends di{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},ra=class extends di{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,f=this.outTangents;if(!h||!f){let x=(n-t)/(s-t),_=1-x;for(let d=0;d!==a;++d)r[d]=o[c+d]*_+o[l+d]*x;return r}let u=a*2,p=e-1;for(let x=0;x!==a;++x){let _=o[c+x],d=o[l+x],m=p*u+x*2,v=f[m],w=f[m+1],M=e*u+x*2,A=h[M],b=h[M+1],g=pf(n,t,v,A,s);r[x]=Lu(g,_,w,b,d)}return r}};function Lu(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function ff(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function pf(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=Lu(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let l=ff(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var en=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ns(t,this.TimeBufferType),this.values=ns(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ns(e.times,Array),values:ns(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Eo(e.settings)&&(n.settings={inTangents:ns(e.settings.inTangents,Array),outTangents:ns(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new sa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ia(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new na(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ra(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case zs:t=this.InterpolantFactoryMethodDiscrete;break;case Bo:t=this.InterpolantFactoryMethodLinear;break;case Ro:t=this.InterpolantFactoryMethodSmooth;break;case Kl:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Le("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return zs;case this.InterpolantFactoryMethodLinear:return Bo;case this.InterpolantFactoryMethodSmooth:return Ro;case this.InterpolantFactoryMethodBezier:return Kl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Eo(this.settings)&&(zh(this.settings.inTangents,e),zh(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Eo(this.settings)&&(Hh(this.settings.inTangents,e),Hh(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ne("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ne("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){Ne("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Ne("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&Pd(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Ne("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Ro,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let f=a*n,u=f-n,p=f+n;for(let x=0;x!==n;++x){let _=t[f+x];if(_!==t[u+x]||_!==t[p+x]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let f=a*n,u=o*n;for(let p=0;p!==n;++p)t[u+p]=t[f+p]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Eo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function zh(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Hh(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}en.prototype.ValueTypeName="";en.prototype.TimeBufferType=Float32Array;en.prototype.ValueBufferType=Float32Array;en.prototype.DefaultInterpolation=Bo;var fi=class extends en{constructor(e,t,n){super(e,t,n)}};fi.prototype.ValueTypeName="bool";fi.prototype.ValueBufferType=Array;fi.prototype.DefaultInterpolation=zs;fi.prototype.InterpolantFactoryMethodLinear=void 0;fi.prototype.InterpolantFactoryMethodSmooth=void 0;var oa=class extends en{constructor(e,t,n,s){super(e,t,n,s)}};oa.prototype.ValueTypeName="color";var aa=class extends en{constructor(e,t,n,s){super(e,t,n,s)}};aa.prototype.ValueTypeName="number";var la=class extends di{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)Nn.slerpFlat(r,0,o,c-a,o,c,l);return r}},cr=class extends en{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new la(this.times,this.values,this.getValueSize(),e)}};cr.prototype.ValueTypeName="quaternion";cr.prototype.InterpolantFactoryMethodSmooth=void 0;var pi=class extends en{constructor(e,t,n){super(e,t,n)}};pi.prototype.ValueTypeName="string";pi.prototype.ValueBufferType=Array;pi.prototype.DefaultInterpolation=zs;pi.prototype.InterpolantFactoryMethodLinear=void 0;pi.prototype.InterpolantFactoryMethodSmooth=void 0;var ca=class extends en{constructor(e,t,n,s){super(e,t,n,s)}};ca.prototype.ValueTypeName="vector";var ha=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let p=c[f],x=c[f+1];if(p.global&&(p.lastIndex=0),p.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Nu=new ha,ua=class{constructor(e){this.manager=e!==void 0?e:Nu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};ua.DEFAULT_MATERIAL_NAME="__DEFAULT";var xs=class extends Rt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ae(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},hr=class extends xs{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ae(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Zl=new tt,Vh=new I,Wh=new I,ur=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ue(512,512),this.mapType=Yt,this.map=null,this.mapPass=null,this.matrix=new tt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ci,this._frameExtents=new ue(1,1),this._viewportCount=1,this._viewports=[new rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Vh.setFromMatrixPosition(e.matrixWorld),t.position.copy(Vh),Wh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Wh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Zl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Zl,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===as||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(Zl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},To=new I,wo=new Nn,Rn=new I,dr=class extends Rt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new tt,this.projectionMatrix=new tt,this.projectionMatrixInverse=new tt,this.coordinateSystem=cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(To,wo,Rn),Rn.x===1&&Rn.y===1&&Rn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(To,wo,Rn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(To,wo,Rn),Rn.x===1&&Rn.y===1&&Rn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(To,wo,Rn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},li=new I,Xh=new ue,$h=new ue,zt=class extends dr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ko*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ml*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ko*2*Math.atan(Math.tan(Ml*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){li.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(li.x,li.y).multiplyScalar(-e/li.z),li.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(li.x,li.y).multiplyScalar(-e/li.z)}getViewSize(e,t){return this.getViewBounds(e,Xh,$h),t.subVectors($h,Xh)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ml*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var nc=class extends ur{constructor(){super(new zt(90,1,.5,500)),this.isPointLightShadow=!0}},mi=class extends xs{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new nc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Ni=class extends dr{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ic=class extends ur{constructor(){super(new Ni(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},_s=class extends xs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Rt.DEFAULT_UP),this.updateMatrix(),this.target=new Rt,this.shadow=new ic}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var is=-90,ss=1,vs=class extends Rt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new zt(is,ss,e,t);s.layers=this.layers,this.add(s);let r=new zt(is,ss,e,t);r.layers=this.layers,this.add(r);let o=new zt(is,ss,e,t);o.layers=this.layers,this.add(o);let a=new zt(is,ss,e,t);a.layers=this.layers,this.add(a);let l=new zt(is,ss,e,t);l.layers=this.layers,this.add(l);let c=new zt(is,ss,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===cn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===as)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,f=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let d=!1;e.isWebGLRenderer===!0?d=e.state.buffers.depth.getReversed():d=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=_,e.setRenderTarget(n,5,s),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(f,u,p),e.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},da=class extends zt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},fr=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=mf.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function mf(){this._document.hidden===!1&&this.reset()}var Rc="\\[\\]\\.:\\/",gf=new RegExp("["+Rc+"]","g"),Cc="[^"+Rc+"]",xf="[^"+Rc.replace("\\.","")+"]",_f=/((?:WC+[\/:])*)/.source.replace("WC",Cc),vf=/(WCOD+)?/.source.replace("WCOD",xf),yf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Cc),Sf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Cc),bf=new RegExp("^"+_f+vf+yf+Sf+"$"),Mf=["material","materials","bones","map"],Ao=["__proto__","constructor","prototype"],sc=class{constructor(e,t,n){let s=n||lt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},lt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(gf,"")}static parseTrackName(e){let t=bf.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Mf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Le("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ao.includes(n)||Ao.includes(t.objectIndex)||Ao.includes(s)||Ao.includes(r)){Ne("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Ne("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ne("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ne("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ne("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ne("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ne("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Ne("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;Ne("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ne("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ne("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(o[r]===void 0){Ne("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};lt.Composite=sc;lt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};lt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};lt.prototype.GetterByBindingType=[lt.prototype._getValue_direct,lt.prototype._getValue_array,lt.prototype._getValue_arrayElement,lt.prototype._getValue_toArray];lt.prototype.SetterByBindingTypeAndVersioning=[[lt.prototype._setValue_direct,lt.prototype._setValue_direct_setNeedsUpdate,lt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_array,lt.prototype._setValue_array_setNeedsUpdate,lt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_arrayElement,lt.prototype._setValue_arrayElement_setNeedsUpdate,lt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[lt.prototype._setValue_fromArray,lt.prototype._setValue_fromArray_setNeedsUpdate,lt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ox=new Float32Array(1);var qh=new tt,pr=class{constructor(e,t,n=0,s=1/0){this.ray=new Pi(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new hs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ne("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return qh.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(qh),this}intersectObject(e,t=!0,n=[]){return rc(e,this,n,t),n.sort(Yh),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)rc(e[s],this,n,t);return n.sort(Yh),n}};function Yh(i,e){return i.distance-e.distance}function rc(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)rc(r[o],e,t,!0)}}var mr=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Le("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};var oc=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};function Ic(i,e,t,n){let s=Ef(n);switch(t){case _c:return i*e;case va:return i*e/s.components*s.byteLength;case ya:return i*e/s.components*s.byteLength;case _i:return i*e*2/s.components*s.byteLength;case Sa:return i*e*2/s.components*s.byteLength;case vc:return i*e*3/s.components*s.byteLength;case Mn:return i*e*4/s.components*s.byteLength;case ba:return i*e*4/s.components*s.byteLength;case Tr:case wr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ar:case Rr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ea:case wa:return Math.max(i,16)*Math.max(e,8)/4;case Ma:case Ta:return Math.max(i,8)*Math.max(e,8)/2;case Aa:case Ra:case Ia:case Pa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Ca:case Cr:case La:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Na:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Da:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Oa:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Ua:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Fa:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Ba:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case ka:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Ga:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case za:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ha:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Va:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Wa:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Xa:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case $a:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case qa:case Ya:case Ja:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Za:case Ka:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Ir:case ja:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Ef(i){switch(i){case Yt:case pc:return{byteLength:1,components:1};case bs:case mc:case Ut:return{byteLength:2,components:1};case xa:case _a:return{byteLength:2,components:4};case bn:case ga:case tn:return{byteLength:4,components:1};case gc:case xc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Le("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function td(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function wf(i){let e=new WeakMap;function t(l,c){let h=l.array,f=l.usage,u=h.byteLength,p=i.createBuffer();i.bindBuffer(c,p),i.bufferData(c,h,f),l.onUploadCallback();let x;if(h instanceof Float32Array)x=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)x=i.HALF_FLOAT;else if(h instanceof Uint16Array)x=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)x=i.SHORT;else if(h instanceof Uint32Array)x=i.UNSIGNED_INT;else if(h instanceof Int32Array)x=i.INT;else if(h instanceof Int8Array)x=i.BYTE;else if(h instanceof Uint8Array)x=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)x=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:x,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){let f=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,f);else{u.sort(s);let p=0;for(let x=1;x<u.length;x++){let _=u[p],d=u[x];d.start<=_.start+_.count+1?_.count=Math.max(_.count,d.start+d.count-_.start):(++p,u[p]=d)}u.length=p+1;for(let x=0,_=u.length;x<_;x++){let d=u[x];i.bufferSubData(h,d.start*f.BYTES_PER_ELEMENT,f,d.start,d.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let f=e.get(l);(!f||f.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:o,update:a}}var Af=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Rf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Cf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,If=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Pf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Lf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Nf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Df=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Of=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Uf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ff=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Bf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,kf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Gf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,zf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Hf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Vf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Xf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,$f=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,qf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Yf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Jf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Zf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Kf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,jf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Qf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ep=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,np="gl_FragColor = linearToOutputTexel( gl_FragColor );",ip=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,sp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,rp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,op=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ap=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,lp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,cp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,hp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,up=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,dp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,fp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,pp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,mp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,gp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,xp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,_p=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,vp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Sp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,bp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Mp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ep=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Tp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,wp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ap=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Rp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Cp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Lp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Np=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Dp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Op=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Up=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Fp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Bp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,kp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Gp=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,zp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Vp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Xp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,$p=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Jp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Zp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Kp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,jp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Qp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,em=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,tm=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,nm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,im=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,sm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,rm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,om=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,am=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,lm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,cm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,hm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,um=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,dm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,fm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,pm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,mm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,gm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,xm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_m=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,vm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,ym=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Sm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,bm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Mm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Em=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Tm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,wm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Am=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cm=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Nm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Dm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Om=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Um=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,km=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Gm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,zm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Xm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$m=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,qm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ym=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Jm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Km=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,eg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,tg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ng=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ig=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,rg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ve={alphahash_fragment:Af,alphahash_pars_fragment:Rf,alphamap_fragment:Cf,alphamap_pars_fragment:If,alphatest_fragment:Pf,alphatest_pars_fragment:Lf,aomap_fragment:Nf,aomap_pars_fragment:Df,batching_pars_vertex:Of,batching_vertex:Uf,begin_vertex:Ff,beginnormal_vertex:Bf,bsdfs:kf,iridescence_fragment:Gf,bumpmap_pars_fragment:zf,clipping_planes_fragment:Hf,clipping_planes_pars_fragment:Vf,clipping_planes_pars_vertex:Wf,clipping_planes_vertex:Xf,color_fragment:$f,color_pars_fragment:qf,color_pars_vertex:Yf,color_vertex:Jf,common:Zf,defaultnormal_vertex:Kf,displacementmap_pars_vertex:jf,displacementmap_vertex:Qf,emissivemap_fragment:ep,emissivemap_pars_fragment:tp,colorspace_fragment:np,colorspace_pars_fragment:ip,envmap_fragment:sp,envmap_common_pars_fragment:rp,envmap_pars_fragment:op,envmap_pars_vertex:ap,envmap_physical_pars_fragment:_p,envmap_vertex:lp,fog_vertex:cp,fog_pars_vertex:hp,fog_fragment:up,fog_pars_fragment:dp,gradientmap_pars_fragment:fp,lightmap_pars_fragment:pp,lights_lambert_fragment:mp,lights_lambert_pars_fragment:gp,lights_pars_begin:xp,lights_toon_fragment:vp,lights_toon_pars_fragment:yp,lights_phong_fragment:Sp,lights_phong_pars_fragment:bp,lights_physical_fragment:Mp,lights_physical_pars_fragment:Ep,lights_fragment_begin:Tp,lights_fragment_maps:wp,lights_fragment_end:Ap,lightprobes_pars_fragment:Rp,logdepthbuf_fragment:Cp,logdepthbuf_pars_fragment:Ip,logdepthbuf_pars_vertex:Pp,logdepthbuf_vertex:Lp,map_fragment:Np,map_pars_fragment:Dp,map_particle_fragment:Op,map_particle_pars_fragment:Up,metalnessmap_fragment:Fp,metalnessmap_pars_fragment:Bp,morphinstance_vertex:kp,morphcolor_vertex:Gp,morphnormal_vertex:zp,morphtarget_pars_vertex:Hp,morphtarget_vertex:Vp,normal_fragment_begin:Wp,normal_fragment_maps:Xp,normal_pars_fragment:$p,normal_pars_vertex:qp,normal_vertex:Yp,normalmap_pars_fragment:Jp,clearcoat_normal_fragment_begin:Zp,clearcoat_normal_fragment_maps:Kp,clearcoat_pars_fragment:jp,iridescence_pars_fragment:Qp,opaque_fragment:em,packing:tm,premultiplied_alpha_fragment:nm,project_vertex:im,dithering_fragment:sm,dithering_pars_fragment:rm,roughnessmap_fragment:om,roughnessmap_pars_fragment:am,shadowmap_pars_fragment:lm,shadowmap_pars_vertex:cm,shadowmap_vertex:hm,shadowmask_pars_fragment:um,skinbase_vertex:dm,skinning_pars_vertex:fm,skinning_vertex:pm,skinnormal_vertex:mm,specularmap_fragment:gm,specularmap_pars_fragment:xm,tonemapping_fragment:_m,tonemapping_pars_fragment:vm,transmission_fragment:ym,transmission_pars_fragment:Sm,uv_pars_fragment:bm,uv_pars_vertex:Mm,uv_vertex:Em,worldpos_vertex:Tm,background_vert:wm,background_frag:Am,backgroundCube_vert:Rm,backgroundCube_frag:Cm,cube_vert:Im,cube_frag:Pm,depth_vert:Lm,depth_frag:Nm,distance_vert:Dm,distance_frag:Om,equirect_vert:Um,equirect_frag:Fm,linedashed_vert:Bm,linedashed_frag:km,meshbasic_vert:Gm,meshbasic_frag:zm,meshlambert_vert:Hm,meshlambert_frag:Vm,meshmatcap_vert:Wm,meshmatcap_frag:Xm,meshnormal_vert:$m,meshnormal_frag:qm,meshphong_vert:Ym,meshphong_frag:Jm,meshphysical_vert:Zm,meshphysical_frag:Km,meshtoon_vert:jm,meshtoon_frag:Qm,points_vert:eg,points_frag:tg,shadow_vert:ng,shadow_frag:ig,sprite_vert:sg,sprite_frag:rg},Or=class extends Et{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new er(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ct(5,5,5),r=new It({name:"CubemapFromEquirect",uniforms:Bi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ot,blending:Kn});r.uniforms.tEquirect.value=t;let o=new xe(s,r),a=t.minFilter;return t.minFilter===Ui&&(t.minFilter=$t),new vs(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},nl=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new vs(1,10,null),this._boxMesh=new xe(new Ct(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===jn||e.mapping===xi?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ou(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Du(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ou(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Du(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function il(i,e,t){return new Or(i,{minFilter:Ui,generateMipmaps:e,type:Ut,colorSpace:Hs,depthBuffer:t})}function Ts(i,e,t){return new It({name:i,uniforms:e,vertexShader:Ve.cube_vert,fragmentShader:t,side:Ot,blending:Kn,depthTest:!1,depthWrite:!1})}function Du(i){return Ts(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Ou(i){return Ts(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var og=256,Uu=256,ag=512,Nc=class{constructor(e){this._cubeMapGenerator=new nl(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(Qa(6/r),16),og),a=Math.min(2*o,Uu),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=il(o,!1,!1),n.texture.minFilter=$t);let f=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=lg());let u=this._blurMaterial.uniforms;return u.envMap.value=f.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(f.width/a),u.sourceSize.value=a,u.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===jn||e.mapping===xi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Qa(s),Uu),ag);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=il(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function lg(){return Ts("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var pe={common:{diffuse:{value:new Ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Be}},envmap:{envMap:{value:null},envMapRotation:{value:new Be},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Be}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Be}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Be},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Be},normalScale:{value:new ue(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Be},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Be}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Be}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Be}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ae(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0},uvTransform:{value:new Be}},sprite:{diffuse:{value:new Ae(16777215)},opacity:{value:1},center:{value:new ue(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}}},Hn={basic:{uniforms:Vt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.fog]),vertexShader:Ve.meshbasic_vert,fragmentShader:Ve.meshbasic_frag},lambert:{uniforms:Vt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new Ae(0)},envMapIntensity:{value:1}}]),vertexShader:Ve.meshlambert_vert,fragmentShader:Ve.meshlambert_frag},phong:{uniforms:Vt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new Ae(0)},specular:{value:new Ae(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ve.meshphong_vert,fragmentShader:Ve.meshphong_frag},standard:{uniforms:Vt([pe.common,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.roughnessmap,pe.metalnessmap,pe.fog,pe.lights,{emissive:{value:new Ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ve.meshphysical_vert,fragmentShader:Ve.meshphysical_frag},toon:{uniforms:Vt([pe.common,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.gradientmap,pe.fog,pe.lights,{emissive:{value:new Ae(0)}}]),vertexShader:Ve.meshtoon_vert,fragmentShader:Ve.meshtoon_frag},matcap:{uniforms:Vt([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,{matcap:{value:null}}]),vertexShader:Ve.meshmatcap_vert,fragmentShader:Ve.meshmatcap_frag},points:{uniforms:Vt([pe.points,pe.fog]),vertexShader:Ve.points_vert,fragmentShader:Ve.points_frag},dashed:{uniforms:Vt([pe.common,pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ve.linedashed_vert,fragmentShader:Ve.linedashed_frag},depth:{uniforms:Vt([pe.common,pe.displacementmap]),vertexShader:Ve.depth_vert,fragmentShader:Ve.depth_frag},normal:{uniforms:Vt([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,{opacity:{value:1}}]),vertexShader:Ve.meshnormal_vert,fragmentShader:Ve.meshnormal_frag},sprite:{uniforms:Vt([pe.sprite,pe.fog]),vertexShader:Ve.sprite_vert,fragmentShader:Ve.sprite_frag},background:{uniforms:{uvTransform:{value:new Be},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ve.background_vert,fragmentShader:Ve.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Be}},vertexShader:Ve.backgroundCube_vert,fragmentShader:Ve.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ve.cube_vert,fragmentShader:Ve.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ve.equirect_vert,fragmentShader:Ve.equirect_frag},distance:{uniforms:Vt([pe.common,pe.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ve.distance_vert,fragmentShader:Ve.distance_frag},shadow:{uniforms:Vt([pe.lights,pe.fog,{color:{value:new Ae(0)},opacity:{value:1}}]),vertexShader:Ve.shadow_vert,fragmentShader:Ve.shadow_frag}};Hn.physical={uniforms:Vt([Hn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Be},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Be},clearcoatNormalScale:{value:new ue(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Be},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Be},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Be},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Be},sheen:{value:0},sheenColor:{value:new Ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Be},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Be},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Be},transmissionSamplerSize:{value:new ue},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Be},attenuationDistance:{value:0},attenuationColor:{value:new Ae(0)},specularColor:{value:new Ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Be},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Be},anisotropyVector:{value:new ue},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Be}}]),vertexShader:Ve.meshphysical_vert,fragmentShader:Ve.meshphysical_frag};var el={r:0,b:0,g:0},cg=new tt,nd=new Be;nd.set(-1,0,0,0,1,0,0,0,1);function hg(i,e,t,n,s,r){let o=new Ae(0),a=s===!0?0:1,l,c,h=null,f=0,u=null,p=new WeakMap,x=null;function _(A){let b=A.isScene===!0?A.background:null;if(b&&b.isTexture){let g=b.mapping;(g===jn||g===xi||g===Mr||g===Er)&&A.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=d(A):b=e.get(b)}return b}function d(A){let b=A.background,g=p.get(A);g===void 0&&(g={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){g.texture.removeEventListener("dispose",g.onTextureDispose),g.texture=null,g.renderTarget.dispose(),g.renderTarget=null}},p.set(A,g));let E=A.backgroundBlurriness;if(g.texture!==b||g.version!==b.pmremVersion||g.blurriness!==E){let P=b.image;if(!(P&&(b.isCubeTexture===!0?P.length===6&&P.includes(void 0)===!1:P.height>0)))return null;x===null&&(x=new Nc(i)),g.renderTarget=x.fromTexture(b,E,g.renderTarget),g.texture!==b&&(g.texture!==null&&g.texture.removeEventListener("dispose",g.onTextureDispose),b.addEventListener("dispose",g.onTextureDispose),g.texture=b),g.version=b.pmremVersion,g.blurriness=E}return g.renderTarget.texture}function m(A){let b=!1,g=_(A);g===null?w(o,a):g&&g.isColor&&(w(g,1),b=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(A,b){let g=_(b);g&&g.isCubeTexture?(c===void 0&&(c=new xe(new Ct(1,1,1),new It({name:"BackgroundCubeMaterial",uniforms:Bi(Hn.backgroundCube.uniforms),vertexShader:Hn.backgroundCube.vertexShader,fragmentShader:Hn.backgroundCube.fragmentShader,side:Ot,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,P,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=g,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(cg.makeRotationFromEuler(b.backgroundRotation)).transpose(),g.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(nd),c.material.toneMapped=Xe.getTransfer(g.colorSpace)!==je,(h!==g||f!==g.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=g,f=g.version,u=i.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null)):g&&g.isTexture&&(l===void 0&&(l=new xe(new or(2,2),new It({name:"BackgroundMaterial",uniforms:Bi(Hn.background.uniforms),vertexShader:Hn.background.vertexShader,fragmentShader:Hn.background.fragmentShader,side:gi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=g,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=Xe.getTransfer(g.colorSpace)!==je,g.matrixAutoUpdate===!0&&g.updateMatrix(),l.material.uniforms.uvTransform.value.copy(g.matrix),(h!==g||f!==g.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=g,f=g.version,u=i.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function w(A,b){A.getRGB(el,Ac(i)),t.buffers.color.setClear(el.r,el.g,el.b,b,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),p=new WeakMap,x!==null&&(x.dispose(),x=null)}return{getClearColor:function(){return o},setClearColor:function(A,b=1){o.set(A),a=b,w(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(A){a=A,w(o,a)},render:m,addToRenderList:v,dispose:M}}function ug(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(O,B,D,F,H){let J=!1,W=f(O,F,D,B);r!==W&&(r=W,c(r.object)),J=p(O,F,D,H),J&&x(O,F,D,H),H!==null&&e.update(H,i.ELEMENT_ARRAY_BUFFER),(J||o)&&(o=!1,M(O,B,D,F),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function l(){return i.createVertexArray()}function c(O){return i.bindVertexArray(O)}function h(O){return i.deleteVertexArray(O)}function f(O,B,D,F){let H=F.wireframe===!0,J=n[B.id];J===void 0&&(J={},n[B.id]=J);let W=O.isInstancedMesh===!0?O.id:0,j=J[W];j===void 0&&(j={},J[W]=j);let X=j[D.id];X===void 0&&(X={},j[D.id]=X);let Q=X[H];return Q===void 0&&(Q=u(l()),X[H]=Q),Q}function u(O){let B=[],D=[],F=[];for(let H=0;H<t;H++)B[H]=0,D[H]=0,F[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:D,attributeDivisors:F,object:O,attributes:{},index:null}}function p(O,B,D,F){let H=r.attributes,J=B.attributes,W=0,j=D.getAttributes();for(let X in j)if(j[X].location>=0){let ve=H[X],ye=J[X];if(ye===void 0&&(X==="instanceMatrix"&&O.instanceMatrix&&(ye=O.instanceMatrix),X==="instanceColor"&&O.instanceColor&&(ye=O.instanceColor)),ve===void 0||ve.attribute!==ye||ye&&ve.data!==ye.data)return!0;W++}return r.attributesNum!==W||r.index!==F}function x(O,B,D,F){let H={},J=B.attributes,W=0,j=D.getAttributes();for(let X in j)if(j[X].location>=0){let ve=J[X];ve===void 0&&(X==="instanceMatrix"&&O.instanceMatrix&&(ve=O.instanceMatrix),X==="instanceColor"&&O.instanceColor&&(ve=O.instanceColor));let ye={};ye.attribute=ve,ve&&ve.data&&(ye.data=ve.data),H[X]=ye,W++}r.attributes=H,r.attributesNum=W,r.index=F}function _(){let O=r.newAttributes;for(let B=0,D=O.length;B<D;B++)O[B]=0}function d(O){m(O,0)}function m(O,B){let D=r.newAttributes,F=r.enabledAttributes,H=r.attributeDivisors;D[O]=1,F[O]===0&&(i.enableVertexAttribArray(O),F[O]=1),H[O]!==B&&(i.vertexAttribDivisor(O,B),H[O]=B)}function v(){let O=r.newAttributes,B=r.enabledAttributes;for(let D=0,F=B.length;D<F;D++)B[D]!==O[D]&&(i.disableVertexAttribArray(D),B[D]=0)}function w(O,B,D,F,H,J,W){W===!0?i.vertexAttribIPointer(O,B,D,H,J):i.vertexAttribPointer(O,B,D,F,H,J)}function M(O,B,D,F){_();let H=F.attributes,J=D.getAttributes(),W=B.defaultAttributeValues;for(let j in J){let X=J[j];if(X.location>=0){let Q=H[j];if(Q===void 0&&(j==="instanceMatrix"&&O.instanceMatrix&&(Q=O.instanceMatrix),j==="instanceColor"&&O.instanceColor&&(Q=O.instanceColor)),Q!==void 0){let ve=Q.normalized,ye=Q.itemSize,qe=e.get(Q);if(qe===void 0)continue;let Z=qe.buffer,me=qe.type,be=qe.bytesPerElement,Pe=me===i.INT||me===i.UNSIGNED_INT||Q.gpuType===ga;if(Q.isInterleavedBufferAttribute){let ge=Q.data,Ge=ge.isInterleavedBuffer===!0?ge.stride:ge.itemSize,vt=Q.offset;if(ge.isInstancedInterleavedBuffer||ge.isInstancedBufferAttribute){for(let De=0;De<X.locationSize;De++)m(X.location+De,ge.meshPerAttribute);O.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let De=0;De<X.locationSize;De++)d(X.location+De);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let De=0;De<X.locationSize;De++)w(X.location+De,ye/X.locationSize,me,ve,Ge*be,(vt+ye/X.locationSize*De)*be,Pe)}else{if(Q.isInstancedBufferAttribute){for(let ge=0;ge<X.locationSize;ge++)m(X.location+ge,Q.meshPerAttribute);O.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let ge=0;ge<X.locationSize;ge++)d(X.location+ge);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let ge=0;ge<X.locationSize;ge++)w(X.location+ge,ye/X.locationSize,me,ve,ye*be,ye/X.locationSize*ge*be,Pe)}}else if(W!==void 0){let ve=W[j];if(ve!==void 0)switch(ve.length){case 2:i.vertexAttrib2fv(X.location,ve);break;case 3:i.vertexAttrib3fv(X.location,ve);break;case 4:i.vertexAttrib4fv(X.location,ve);break;default:i.vertexAttrib1fv(X.location,ve)}}}}v()}function A(){P();for(let O in n){let B=n[O];for(let D in B){let F=B[D];for(let H in F){let J=F[H];for(let W in J)h(J[W].object),delete J[W];delete F[H]}}delete n[O]}}function b(O){if(n[O.id]===void 0)return;let B=n[O.id];for(let D in B){let F=B[D];for(let H in F){let J=F[H];for(let W in J)h(J[W].object),delete J[W];delete F[H]}}delete n[O.id]}function g(O){for(let B in n){let D=n[B];for(let F in D){let H=D[F];if(H[O.id]===void 0)continue;let J=H[O.id];for(let W in J)h(J[W].object),delete J[W];delete H[O.id]}}}function E(O){for(let B in n){let D=n[B],F=O.isInstancedMesh===!0?O.id:0,H=D[F];if(H!==void 0){for(let J in H){let W=H[J];for(let j in W)h(W[j].object),delete W[j];delete H[J]}delete D[F],Object.keys(D).length===0&&delete n[B]}}}function P(){C(),o=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:P,resetDefaultState:C,dispose:A,releaseStatesOfGeometry:b,releaseStatesOfObject:E,releaseStatesOfProgram:g,initAttributes:_,enableAttribute:d,disableUnusedAttributes:v}}function dg(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function o(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let p=0;p<h;p++)u+=c[p];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function fg(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let g=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(g){return!(g!==Mn&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(g){let E=g===Ut&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(g!==Yt&&g!==tn&&!E&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(g){if(g==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Le("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&f===!1;t.reversedDepthBuffer===!0&&f===!1&&Le("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&f===!0&&Le("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),w=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:x,maxTextureSize:_,maxCubemapSize:d,maxAttributes:m,maxVertexUniforms:v,maxVaryings:w,maxFragmentUniforms:M,maxSamples:A,samples:b}}function pg(i){let e=this,t=null,n=0,s=!1,r=!1,o=new yn,a=new Be,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let p=f.length!==0||u||n!==0||s;return s=u,n=f.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){t=h(f,u,0)},this.setState=function(f,u,p){let x=f.clippingPlanes,_=f.clipIntersection,d=f.clipShadows,m=i.get(f);if(!s||x===null||x.length===0||r&&!d)r?h(null):c();else{let v=r?0:n,w=v*4,M=m.clippingState||null;l.value=M,M=h(x,u,w,p);for(let A=0;A!==w;++A)M[A]=t[A];m.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(f,u,p,x){let _=f!==null?f.length:0,d=null;if(_!==0){if(d=l.value,x!==!0||d===null){let m=p+_*4,v=u.matrixWorldInverse;a.getNormalMatrix(v),(d===null||d.length<m)&&(d=new Float32Array(m));for(let w=0,M=p;w!==_;++w,M+=4)o.copy(f[w]).applyMatrix4(v,a),o.normal.toArray(d,M),d[M+3]=o.constant}l.value=d,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,d}}var Fu=256,mg=3,gg=20,id=256,sd=16,xg=3,_g=new I,vg=new Ae,Es=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new nl(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=_g}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,u=l.autoClearColor,p=l.autoClearDepth,x=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(vg));let d=new vs(n,s,h);return d.position.copy(a),d.update(l,e),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=p,l.autoClearStencil=x,e.background=_,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Fu,Qa(e))}_fromTexture(e,t){e.mapping===jn||e.mapping===xi?this._setSize(e.image.length===0?Fu:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=il(e,!1,!1),n=Math.log2(e)-mg;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=il(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=yg(),this._integrationMaterial=Sg());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/sd);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-xg)r.roughness.value=a,this._cubeMapGenerator.render(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(id*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=bg());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function yg(){return Ts("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${id}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Sg(){return Ts("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:sd}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function bg(){return Ts("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${gg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Mg(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,p=!1){return u==null?null:p?o(u):r(u)}function r(u){if(u&&u.isTexture){let p=u.mapping;if(p===Mr||p===Er)if(e.has(u)){let x=e.get(u).texture;return a(x,u.mapping)}else{let x=u.image;if(x&&x.height>0){let _=new Or(x.height);return _.fromEquirectangularTexture(i,u),e.set(u,_),u.addEventListener("dispose",c),a(_.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let p=u.mapping,x=p===Mr||p===Er,_=p===jn||p===xi;if(x||_){let d=t.get(u),m=d!==void 0?d.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new Es(i)),d=x?n.fromEquirectangular(u,d):n.fromCubemap(u,d),d.texture.pmremVersion=u.pmremVersion,t.set(u,d),d.texture;if(d!==void 0)return d.texture;{let v=u.image;return x&&v&&v.height>0||_&&v&&l(v)?(n===null&&(n=new Es(i)),d=x?n.fromEquirectangular(u):n.fromCubemap(u),d.texture.pmremVersion=u.pmremVersion,t.set(u,d),u.addEventListener("dispose",h),d.texture):null}}}return u}function a(u,p){return p===Mr?u.mapping=jn:p===Er&&(u.mapping=xi),u}function l(u){let p=0,x=6;for(let _=0;_<x;_++)u[_]!==void 0&&p++;return p===x}function c(u){let p=u.target;p.removeEventListener("dispose",c);let x=e.get(p);x!==void 0&&(e.delete(p),x.dispose())}function h(u){let p=u.target;p.removeEventListener("dispose",h);let x=t.get(p);x!==void 0&&(t.delete(p),x.dispose())}function f(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function Eg(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&In("WebGLRenderer: "+n+" extension not supported."),s}}}function Tg(i,e,t,n){let s={},r=new WeakMap,o=new FinalizationRegistry(x=>delete s[x]);function a(x){l(x.target)}function l(x){x.index!==null&&e.remove(x.index);for(let d in x.attributes)e.remove(x.attributes[d]);x.removeEventListener("dispose",a),delete s[x.id],o.unregister(x);let _=r.get(x);_&&(e.remove(_),r.delete(x)),n.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function c(x,_){return s[_.id]!==void 0||(_.addEventListener("dispose",a),s[_.id]=new WeakRef(_),o.register(_,_.id,_),t.memory.geometries++),_}function h(x){let _=x.attributes;for(let d in _)e.update(_[d],i.ARRAY_BUFFER)}function f(x){let _=x.index,d=x.attributes.position,m=0;if(d===void 0)return;let v=_!==null?_.count:d.count-1,w=d.count>=65535?Js:Ys,M=new w(Math.ceil(v/3)*6,1),A=M.array;if(_!==null){let g=_.array;m=_.version;for(let E=0,P=0;E<v;E+=3){let C=g[E+0],O=g[E+1],B=g[E+2];A[P++]=C,A[P++]=O,A[P++]=O,A[P++]=B,A[P++]=B,A[P++]=C}}else{m=d.version;for(let g=0,E=0;g<v;g+=3){let P=g+0,C=g+1,O=g+2;A[E++]=P,A[E++]=C,A[E++]=C,A[E++]=O,A[E++]=O,A[E++]=P}}M.version=m;let b=r.get(x);b&&e.remove(b),r.set(x,M)}function u(x){let _=r.get(x);if(_){let d=x.index;d!==null&&_.version<d.version&&f(x)}else f(x);return r.get(x)}function p(){for(let x in s){let _=s[x].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:u,dispose:p}}function wg(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,u){i.drawElements(n,u,r,f*o),t.update(u,n,1)}function c(f,u,p){p!==0&&(i.drawElementsInstanced(n,u,r,f*o,p),t.update(u,n,p))}function h(f,u,p){if(p===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,p);let _=0;for(let d=0;d<p;d++)_+=u[d];t.update(_,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Ag(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:Ne("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Rg(i,e,t){let n=new WeakMap,s=new rt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==f){let P=function(){g.dispose(),n.delete(a),a.removeEventListener("dispose",P)};u!==void 0&&u.texture.dispose();let p=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,d=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],w=0;p===!0&&(w=1),x===!0&&(w=2),_===!0&&(w=3);let M=a.attributes.position.count*w,A=1;M>e.maxTextureSize&&(A=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let b=new Float32Array(M*A*4*f),g=new Xs(b,M,A,f);g.type=tn,g.needsUpdate=!0;let E=w*4;for(let C=0;C<f;C++){let O=d[C],B=m[C],D=v[C],F=M*A*4*C;for(let H=0;H<O.count;H++){let J=H*E;p===!0&&(s.fromBufferAttribute(O,H),b[F+J+0]=s.x,b[F+J+1]=s.y,b[F+J+2]=s.z,b[F+J+3]=0),x===!0&&(s.fromBufferAttribute(B,H),b[F+J+4]=s.x,b[F+J+5]=s.y,b[F+J+6]=s.z,b[F+J+7]=0),_===!0&&(s.fromBufferAttribute(D,H),b[F+J+8]=s.x,b[F+J+9]=s.y,b[F+J+10]=s.z,b[F+J+11]=D.itemSize===4?s.w:1)}}u={count:f,texture:g,size:new ue(M,A)},n.set(a,u),a.addEventListener("dispose",P)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let p=0;for(let _=0;_<c.length;_++)p+=c[_];let x=a.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",x),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Cg(i,e,t,n,s){let r=new WeakMap;function o(c){let h=s.render.frame,f=c.geometry,u=e.get(c,f);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return u}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var Ig={[xr]:"LINEAR_TONE_MAPPING",[_r]:"REINHARD_TONE_MAPPING",[vr]:"CINEON_TONE_MAPPING",[Oi]:"ACES_FILMIC_TONE_MAPPING",[Sr]:"AGX_TONE_MAPPING",[br]:"NEUTRAL_TONE_MAPPING",[yr]:"CUSTOM_TONE_MAPPING"};function Pg(i,e,t,n,s,r){let o=new Et(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new pt;h.setAttribute("position",new Ye([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ye([0,2,0,0,2,0],2));let f=new gs({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new xe(h,f),p=new Ni(-1,1,1,-1,0,1),x=null,_=null,d=!1,m,v=null,w=[],M=!1,A=performance.now();this.setSize=function(b,g){o.setSize(b,g),a!==null&&a.setSize(b,g),l!==null&&l.setSize(b,g);for(let E=0;E<w.length;E++){let P=w[E];P.setSize&&P.setSize(b,g)}},this.setEffects=function(b){w=b,M=w.length>0&&w[0].isRenderPass===!0;let g=o.width,E=o.height;w.length>0&&a===null&&(a=new Et(g,E,{type:Ut,depthBuffer:!1,stencilBuffer:!1}),l=new Et(g,E,{type:Ut,depthBuffer:!1,stencilBuffer:!1}));let P=s===!0&&w.some(C=>C.needsDepthTexture===!0);P!==(o.depthTexture!==null)&&(P===!0&&c===null&&(c=new Zn(g,E),r===!0&&(c.format=Gn,c.type=Fi)),o.dispose(),o.depthTexture=P?c:null,o.resolveDepthBuffer=P,o.storeMultisampledDepthBuffer=P);for(let C=0;C<w.length;C++){let O=w[C];O.setSize&&O.setSize(g,E),P&&O.needsDepthTexture===!0&&O.setDepthTexture&&O.setDepthTexture(c)}},this.begin=function(b,g){if(d||b.toneMapping===kn&&w.length===0)return!1;if(v=g,g!==null){let E=g.width,P=g.height;(o.width!==E||o.height!==P)&&this.setSize(E,P)}return M===!1&&b.setRenderTarget(o),m=b.toneMapping,b.toneMapping=kn,!0},this.hasRenderPass=function(){return M},this.end=function(b){b.toneMapping=m,d=!0;let g=performance.now(),E=(g-A)/1e3;A=g;let P=o,C=a;for(let O=0;O<w.length;O++){let B=w[O];B.enabled!==!1&&(B.render(b,C,P,E),B.needsSwap!==!1&&(P=C,C=C===a?l:a))}if(x!==b.outputColorSpace||_!==b.toneMapping){x=b.outputColorSpace,_=b.toneMapping,f.defines={},Xe.getTransfer(x)===je&&(f.defines.SRGB_TRANSFER="");let O=Ig[_];O&&(f.defines[O]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=P.texture,b.setRenderTarget(v),b.render(u,p),v=null,d=!1},this.isCompositing=function(){return d},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),f.dispose()}}var rd=new qt,od=new Zn(1,1),ad=new tr(1),ld=new Xs,cd=new Ho,hd=new er,Bu=[],ku=[],Gu=new Float32Array(16),zu=new Float32Array(9),Hu=new Float32Array(4);function ws(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Bu[s];if(r===void 0&&(r=new Float32Array(s),Bu[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Tt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function wt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function rl(i,e){let t=ku[e];t===void 0&&(t=new Int32Array(e),ku[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Lg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Ng(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;i.uniform2fv(this.addr,e),wt(t,e)}}function Dg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Tt(t,e))return;i.uniform3fv(this.addr,e),wt(t,e)}}function Og(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;i.uniform4fv(this.addr,e),wt(t,e)}}function Ug(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Tt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),wt(t,e)}else{if(Tt(t,n))return;Hu.set(n),i.uniformMatrix2fv(this.addr,!1,Hu),wt(t,n)}}function Fg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Tt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),wt(t,e)}else{if(Tt(t,n))return;zu.set(n),i.uniformMatrix3fv(this.addr,!1,zu),wt(t,n)}}function Bg(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Tt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),wt(t,e)}else{if(Tt(t,n))return;Gu.set(n),i.uniformMatrix4fv(this.addr,!1,Gu),wt(t,n)}}function kg(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Gg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;i.uniform2iv(this.addr,e),wt(t,e)}}function zg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Tt(t,e))return;i.uniform3iv(this.addr,e),wt(t,e)}}function Hg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;i.uniform4iv(this.addr,e),wt(t,e)}}function Vg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Wg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;i.uniform2uiv(this.addr,e),wt(t,e)}}function Xg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Tt(t,e))return;i.uniform3uiv(this.addr,e),wt(t,e)}}function $g(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;i.uniform4uiv(this.addr,e),wt(t,e)}}function ol(i){return i.version===0&&(i.compareFunction=bc,i.needsUpdate=!0),i}function qg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=ol(od):r=rd,t.setTexture2D(e||r,s)}function Yg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||cd,s)}function Jg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=ol(ad):r=hd,t.setTextureCube(e||r,s)}function Zg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||ld,s)}function Kg(i){switch(i){case 5126:return Lg;case 35664:return Ng;case 35665:return Dg;case 35666:return Og;case 35674:return Ug;case 35675:return Fg;case 35676:return Bg;case 5124:case 35670:return kg;case 35667:case 35671:return Gg;case 35668:case 35672:return zg;case 35669:case 35673:return Hg;case 5125:return Vg;case 36294:return Wg;case 36295:return Xg;case 36296:return $g;case 35678:case 36198:case 36298:case 36306:case 35682:return qg;case 35679:case 36299:case 36307:return Yg;case 35680:case 36300:case 36308:case 36293:return Jg;case 36289:case 36303:case 36311:case 36292:return Zg}}function jg(i,e){i.uniform1fv(this.addr,e)}function Qg(i,e){let t=ws(e,this.size,2);i.uniform2fv(this.addr,t)}function e0(i,e){let t=ws(e,this.size,3);i.uniform3fv(this.addr,t)}function t0(i,e){let t=ws(e,this.size,4);i.uniform4fv(this.addr,t)}function n0(i,e){let t=ws(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function i0(i,e){let t=ws(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function s0(i,e){let t=ws(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function r0(i,e){i.uniform1iv(this.addr,e)}function o0(i,e){i.uniform2iv(this.addr,e)}function a0(i,e){i.uniform3iv(this.addr,e)}function l0(i,e){i.uniform4iv(this.addr,e)}function c0(i,e){i.uniform1uiv(this.addr,e)}function h0(i,e){i.uniform2uiv(this.addr,e)}function u0(i,e){i.uniform3uiv(this.addr,e)}function d0(i,e){i.uniform4uiv(this.addr,e)}function f0(i,e,t){let n=this.cache,s=e.length,r=rl(t,s);Tt(n,r)||(i.uniform1iv(this.addr,r),wt(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=ol(od):o=rd;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function p0(i,e,t){let n=this.cache,s=e.length,r=rl(t,s);Tt(n,r)||(i.uniform1iv(this.addr,r),wt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||cd,r[o])}function m0(i,e,t){let n=this.cache,s=e.length,r=rl(t,s);Tt(n,r)||(i.uniform1iv(this.addr,r),wt(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=ol(ad):o=hd;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function g0(i,e,t){let n=this.cache,s=e.length,r=rl(t,s);Tt(n,r)||(i.uniform1iv(this.addr,r),wt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||ld,r[o])}function x0(i){switch(i){case 5126:return jg;case 35664:return Qg;case 35665:return e0;case 35666:return t0;case 35674:return n0;case 35675:return i0;case 35676:return s0;case 5124:case 35670:return r0;case 35667:case 35671:return o0;case 35668:case 35672:return a0;case 35669:case 35673:return l0;case 5125:return c0;case 36294:return h0;case 36295:return u0;case 36296:return d0;case 35678:case 36198:case 36298:case 36306:case 35682:return f0;case 35679:case 36299:case 36307:return p0;case 35680:case 36300:case 36308:case 36293:return m0;case 36289:case 36303:case 36311:case 36292:return g0}}var Dc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Kg(t.type)}},Oc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=x0(t.type)}},Uc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},Pc=/(\w+)(\])?(\[|\.)?/g;function Vu(i,e){i.seq.push(e),i.map[e.id]=e}function _0(i,e,t){let n=i.name,s=n.length;for(Pc.lastIndex=0;;){let r=Pc.exec(n),o=Pc.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Vu(t,c===void 0?new Dc(a,i,e):new Oc(a,i,e));break}else{let f=t.map[a];f===void 0&&(f=new Uc(a),Vu(t,f)),t=f}}}var Ms=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);_0(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function Wu(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var v0=37297,y0=0;function S0(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Xu=new Be;function b0(i){Xe._getMatrix(Xu,Xe.workingColorSpace,i);let e=`mat3( ${Xu.elements.map(t=>t.toFixed(4))} )`;switch(Xe.getTransfer(i)){case Vs:return[e,"LinearTransferOETF"];case je:return[e,"sRGBTransferOETF"];default:return Le("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function $u(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+S0(i.getShaderSource(e),a)}else return r}function M0(i,e){let t=b0(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var E0={[xr]:"Linear",[_r]:"Reinhard",[vr]:"Cineon",[Oi]:"ACESFilmic",[Sr]:"AgX",[br]:"Neutral",[yr]:"Custom"};function T0(i,e){let t=E0[e];return t===void 0?(Le("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var tl=new I;function w0(){Xe.getLuminanceCoefficients(tl);let i=tl.x.toFixed(4),e=tl.y.toFixed(4),t=tl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function A0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Dr).join(`
`)}function R0(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function C0(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Dr(i){return i!==""}function qu(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Yu(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var I0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fc(i){return i.replace(I0,P0)}function P0(i,e){let t=Ve[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Fc(t)}var L0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ju(i){return i.replace(L0,N0)}function N0(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Zu(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var D0={[gr]:"SHADOWMAP_TYPE_PCF",[ys]:"SHADOWMAP_TYPE_VSM"};function O0(i){return D0[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var U0={[xi]:"ENVMAP_MODE_REFRACTION"};function F0(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":U0[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var B0={[pa]:"ENVMAP_BLENDING_MULTIPLY",[mu]:"ENVMAP_BLENDING_MIX",[gu]:"ENVMAP_BLENDING_ADD"};function k0(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":B0[i.combine]||"ENVMAP_BLENDING_NONE"}function G0(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=O0(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=F0(t),f=k0(t),u=A0(t),p=R0(r),x=s.createProgram(),_,d,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(Dr).join(`
`),_.length>0&&(_+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p].filter(Dr).join(`
`),d.length>0&&(d+=`
`)):(_=[Zu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Dr).join(`
`),d=[Zu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,p,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==kn?"#define TONE_MAPPING":"",t.toneMapping!==kn?Ve.tonemapping_pars_fragment:"",t.toneMapping!==kn?T0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ve.colorspace_pars_fragment,M0("linearToOutputTexel",t.outputColorSpace),w0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Dr).join(`
`)),o=Fc(o),o=qu(o,t),o=Yu(o,t),a=Fc(a),a=qu(a,t),a=Yu(a,t),o=Ju(o),a=Ju(a),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,_=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,d=["#define varying in",t.glslVersion===Mc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Mc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let v=m+_+o,w=m+d+a,M=Wu(s,s.VERTEX_SHADER,v),A=Wu(s,s.FRAGMENT_SHADER,w);s.attachShader(x,M),s.attachShader(x,A),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function b(C){if(i.debug.checkShaderErrors){let O=s.getProgramInfoLog(x)||"",B=s.getShaderInfoLog(M)||"",D=s.getShaderInfoLog(A)||"",F=O.trim(),H=B.trim(),J=D.trim(),W=!0,j=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(W=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,M,A);else{let X=$u(s,M,"vertex"),Q=$u(s,A,"fragment");Ne("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+F+`
`+X+`
`+Q)}else F!==""?Le("WebGLProgram: Program Info Log:",F):(H===""||J==="")&&(j=!1);j&&(C.diagnostics={runnable:W,programLog:F,vertexShader:{log:H,prefix:_},fragmentShader:{log:J,prefix:d}})}s.deleteShader(M),s.deleteShader(A),g=new Ms(s,x),E=C0(s,x)}let g;this.getUniforms=function(){return g===void 0&&b(this),g};let E;this.getAttributes=function(){return E===void 0&&b(this),E};let P=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=s.getProgramParameter(x,v0)),P},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=y0++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=M,this.fragmentShader=A,this}var z0=0,Bc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new kc(e),t.set(e,n)),n}},kc=class{constructor(e){this.id=z0++,this.code=e,this.usedTimes=0}};function H0(i){return i===_i||i===Cr||i===Ir}function V0(i,e,t,n,s,r){let o=new hs,a=new Bc,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(g){return l.add(g),g===0?"uv":`uv${g}`}function x(g,E,P,C,O,B){let D=C.fog,F=O.geometry,H=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?C.environment:null,J=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,W=e.get(g.envMap||H,J),j=u[g.type],X=n.precision;g.precision!==null&&(X=n.getMaxPrecision(g.precision),X!==g.precision&&Le("WebGLProgram.getParameters:",g.precision,"not supported, using",X,"instead."));let Q=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,ve=Q!==void 0?Q.length:0,ye=0;F.morphAttributes.position!==void 0&&(ye=1),F.morphAttributes.normal!==void 0&&(ye=2),F.morphAttributes.color!==void 0&&(ye=3);let qe,Z,me,be;if(j){let fe=Hn[j];qe=fe.vertexShader,Z=fe.fragmentShader}else{qe=g.vertexShader,Z=g.fragmentShader;let fe=a.getVertexShaderStage(g),He=a.getFragmentShaderStage(g);a.update(g,fe,He),me=fe.id,be=He.id}let Pe=i.getRenderTarget(),ge=i.state.buffers.depth.getReversed(),Ge=O.isInstancedMesh===!0,vt=O.isBatchedMesh===!0,De=!!g.map,nt=!!g.matcap,ct=!!W,Je=ct&&W.isPMREMTexture===!0,Pt=!!g.aoMap,gt=!!g.lightMap,sn=!!g.bumpMap&&g.wireframe===!1,ht=!!g.normalMap,fn=!!g.displacementMap,Lt=!!g.emissiveMap,Zt=!!g.metalnessMap,rn=!!g.roughnessMap,on=g.anisotropy>0,U=g.clearcoat>0,an=g.diffuseRoughness>0,ut=g.dispersion>0,dt=g.retroreflectivity>0,oe=g.iridescence>0,bt=g.sheen>0,Oe=g.transmission>0,ke=on&&!!g.anisotropyMap,R=U&&!!g.clearcoatMap,y=U&&!!g.clearcoatNormalMap,k=U&&!!g.clearcoatRoughnessMap,ee=an&&!!g.diffuseRoughnessMap,K=oe&&!!g.iridescenceMap,se=oe&&!!g.iridescenceThicknessMap,ae=bt&&!!g.sheenColorMap,q=bt&&!!g.sheenRoughnessMap,Y=!!g.specularMap,re=!!g.specularColorMap,Se=!!g.specularIntensityMap,L=Oe&&!!g.transmissionMap,$=Oe&&!!g.thicknessMap,te=!!g.gradientMap,ie=!!g.alphaMap,he=g.alphaTest>0,de=!!g.alphaHash,Ue=!!g.extensions,ne=kn;g.toneMapped&&(Pe===null||Pe.isXRRenderTarget===!0)&&(ne=i.toneMapping);let ze=Je?W.isCompressedCubeTexture?W.image[0].mipmaps:W.mipmaps:null,we={shaderID:j,shaderType:g.type,shaderName:g.name,vertexShader:qe,fragmentShader:Z,defines:g.defines,customVertexShaderID:me,customFragmentShaderID:be,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:X,batching:vt,batchingColor:vt&&O._colorsTexture!==null,instancing:Ge,instancingColor:Ge&&O.instanceColor!==null,instancingMorph:Ge&&O.morphTexture!==null,outputColorSpace:Pe===null?i.outputColorSpace:Pe.isXRRenderTarget===!0?Pe.texture.colorSpace:Xe.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:De,matcap:nt,envMap:ct,envMapMode:ct&&W.mapping,envMapPMREM:Je,envMapMaxLod:Je?ze.length-1:null,envMapSize:Je?ze[0].width:null,aoMap:Pt,lightMap:gt,bumpMap:sn,normalMap:ht,displacementMap:fn,emissiveMap:Lt,normalMapObjectSpace:ht&&g.normalMapType===vu,normalMapTangentSpace:ht&&g.normalMapType===Pr,packedNormalMap:ht&&g.normalMapType===Pr&&H0(g.normalMap.format),metalnessMap:Zt,roughnessMap:rn,anisotropy:on,anisotropyMap:ke,clearcoat:U,clearcoatMap:R,clearcoatNormalMap:y,clearcoatRoughnessMap:k,diffuseRoughness:an,diffuseRoughnessMap:ee,dispersion:ut,retroreflection:dt,iridescence:oe,iridescenceMap:K,iridescenceThicknessMap:se,sheen:bt,sheenColorMap:ae,sheenRoughnessMap:q,specularMap:Y,specularColorMap:re,specularIntensityMap:Se,transmission:Oe,transmissionMap:L,thicknessMap:$,gradientMap:te,opaque:g.transparent===!1&&g.blending===Ss&&g.alphaToCoverage===!1,alphaMap:ie,alphaTest:he,alphaHash:de,combine:g.combine,mapUv:De&&p(g.map.channel),aoMapUv:Pt&&p(g.aoMap.channel),lightMapUv:gt&&p(g.lightMap.channel),bumpMapUv:sn&&p(g.bumpMap.channel),normalMapUv:ht&&p(g.normalMap.channel),displacementMapUv:fn&&p(g.displacementMap.channel),emissiveMapUv:Lt&&p(g.emissiveMap.channel),metalnessMapUv:Zt&&p(g.metalnessMap.channel),roughnessMapUv:rn&&p(g.roughnessMap.channel),anisotropyMapUv:ke&&p(g.anisotropyMap.channel),clearcoatMapUv:R&&p(g.clearcoatMap.channel),clearcoatNormalMapUv:y&&p(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:k&&p(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ee&&p(g.diffuseRoughnessMap.channel),iridescenceMapUv:K&&p(g.iridescenceMap.channel),iridescenceThicknessMapUv:se&&p(g.iridescenceThicknessMap.channel),sheenColorMapUv:ae&&p(g.sheenColorMap.channel),sheenRoughnessMapUv:q&&p(g.sheenRoughnessMap.channel),specularMapUv:Y&&p(g.specularMap.channel),specularColorMapUv:re&&p(g.specularColorMap.channel),specularIntensityMapUv:Se&&p(g.specularIntensityMap.channel),transmissionMapUv:L&&p(g.transmissionMap.channel),thicknessMapUv:$&&p(g.thicknessMap.channel),alphaMapUv:ie&&p(g.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(ht||on),vertexNormals:!!F.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!F.attributes.uv&&(De||ie),fog:!!D,useFog:g.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||F.attributes.normal===void 0&&ht===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:ge,skinning:O.isSkinnedMesh===!0,hasPositionAttribute:F.attributes.position!==void 0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:ve,morphTextureStride:ye,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(fe=>fe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:ne,decodeVideoTexture:De&&g.map.isVideoTexture===!0&&Xe.getTransfer(g.map.colorSpace)===je,decodeVideoTextureEmissive:Lt&&g.emissiveMap.isVideoTexture===!0&&Xe.getTransfer(g.emissiveMap.colorSpace)===je,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===Ht,flipSided:g.side===Ot,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Ue&&g.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ue&&g.extensions.multiDraw===!0||vt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return we.vertexUv1s=l.has(1),we.vertexUv2s=l.has(2),we.vertexUv3s=l.has(3),l.clear(),we}function _(g){let E=[];if(g.shaderID?E.push(g.shaderID):(E.push(g.customVertexShaderID),E.push(g.customFragmentShaderID)),g.defines!==void 0)for(let P in g.defines)E.push(P),E.push(g.defines[P]);return g.isRawShaderMaterial===!1&&(d(E,g),m(E,g)),E.push(g.customProgramCacheKey),E.join()}function d(g,E){g.push(E.precision),g.push(E.outputColorSpace),g.push(E.envMapMode),g.push(E.envMapPMREM),g.push(E.envMapMaxLod),g.push(E.envMapSize),g.push(E.mapUv),g.push(E.alphaMapUv),g.push(E.lightMapUv),g.push(E.aoMapUv),g.push(E.bumpMapUv),g.push(E.normalMapUv),g.push(E.displacementMapUv),g.push(E.emissiveMapUv),g.push(E.metalnessMapUv),g.push(E.roughnessMapUv),g.push(E.anisotropyMapUv),g.push(E.clearcoatMapUv),g.push(E.clearcoatNormalMapUv),g.push(E.clearcoatRoughnessMapUv),g.push(E.diffuseRoughnessMapUv),g.push(E.iridescenceMapUv),g.push(E.iridescenceThicknessMapUv),g.push(E.sheenColorMapUv),g.push(E.sheenRoughnessMapUv),g.push(E.specularMapUv),g.push(E.specularColorMapUv),g.push(E.specularIntensityMapUv),g.push(E.transmissionMapUv),g.push(E.thicknessMapUv),g.push(E.combine),g.push(E.fogExp2),g.push(E.sizeAttenuation),g.push(E.morphTargetsCount),g.push(E.numSunLights),g.push(E.numDirLights),g.push(E.numPointLights),g.push(E.numSpotLights),g.push(E.numSpotLightMaps),g.push(E.numHemiLights),g.push(E.numRectAreaLights),g.push(E.numSunLightShadows),g.push(E.numDirLightShadows),g.push(E.numPointLightShadows),g.push(E.numSpotLightShadows),g.push(E.numSpotLightShadowsWithMaps),g.push(E.numLightProbeGrids),g.push(E.shadowMapType),g.push(E.toneMapping),g.push(E.numClippingPlanes),g.push(E.numClipIntersection),g.push(E.depthPacking)}function m(g,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.retroreflection&&o.enable(24),E.diffuseRoughness&&o.enable(25),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),E.packedNormalMap&&o.enable(22),E.vertexNormals&&o.enable(23),g.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),E.numLightProbeGrids>0&&o.enable(22),E.hasPositionAttribute&&o.enable(23),g.push(o.mask)}function v(g){let E=u[g.type],P;if(E){let C=Hn[E];P=ei.clone(C.uniforms)}else P=g.uniforms;return P}function w(g,E){let P=h.get(E);return P!==void 0?++P.usedTimes:(P=new G0(i,E,g,s),c.push(P),h.set(E,P)),P}function M(g){if(--g.usedTimes===0){let E=c.indexOf(g);c[E]=c[c.length-1],c.pop(),h.delete(g.cacheKey),g.destroy()}}function A(g){a.remove(g)}function b(){a.dispose()}return{getParameters:x,getProgramCacheKey:_,getUniforms:v,acquireProgram:w,releaseProgram:M,releaseShaderCache:A,programs:c,dispose:b}}function W0(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function X0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Ku(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function ju(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u){let p=0;return u.isInstancedMesh&&(p+=2),u.isSkinnedMesh&&(p+=1),p}function a(u,p,x,_,d,m){let v=i[e];return v===void 0?(v={id:u.id,object:u,geometry:p,material:x,materialVariant:o(u),groupOrder:_,renderOrder:u.renderOrder,z:d,group:m},i[e]=v):(v.id=u.id,v.object=u,v.geometry=p,v.material=x,v.materialVariant=o(u),v.groupOrder=_,v.renderOrder=u.renderOrder,v.z=d,v.group=m),e++,v}function l(u,p,x,_,d,m,v){v.reversedDepth===!0&&(d=-d);let w=a(u,p,x,_,d,m);x.transmission>0?n.push(w):x.transparent===!0?s.push(w):t.push(w)}function c(u,p,x,_,d,m){let v=a(u,p,x,_,d,m);x.transmission>0?n.unshift(v):x.transparent===!0?s.unshift(v):t.unshift(v)}function h(u,p){t.length>1&&t.sort(u||X0),n.length>1&&n.sort(p||Ku),s.length>1&&s.sort(p||Ku)}function f(){for(let u=e,p=i.length;u<p;u++){let x=i[u];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:f,sort:h}}function $0(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new ju,i.set(n,[o])):s>=r.length?(o=new ju,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function q0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new I,color:new Ae};break;case"SpotLight":t={position:new I,direction:new I,color:new Ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new I,color:new Ae,distance:0,decay:0};break;case"HemisphereLight":t={direction:new I,skyColor:new Ae,groundColor:new Ae};break;case"RectAreaLight":t={color:new Ae,position:new I,halfWidth:new I,halfHeight:new I};break}return i[e.id]=t,t}}}function Y0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ue,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var J0=0;function Z0(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function K0(i){let e=new q0,t=Y0(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new I,r=new tt,o=new tt;function a(c){let h=0,f=0,u=0,p=0,x=0,_=0,d=0,m=0,v=0,w=0,M=0,A=0,b=0,g=0,E=0,P=0;c.sort(Z0);for(let O=0,B=c.length;O<B;O++){let D=c[O],F=D.color,H=D.intensity,J=D.distance,W=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===_i?W=D.shadow.map.texture:W=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)h+=F.r*H,f+=F.g*H,u+=F.b*H;else if(D.isSunLight){let j=e.get(D);if(j.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let X=D.shadow,Q=t.get(D);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),n.sunShadow[x]=Q,n.sunShadowMap[x]=W;let ve=X.getViewportCount();for(let ye=0;ye<ve;ye++)n.sunShadowMatrix[_+ye]=X.getMatrix(ye),n.sunShadowCascade[_+ye]=X._cascadeData[ye];_+=ve,x++}n.sun[p]=j,p++}else if(D.isDirectionalLight){let j=e.get(D);if(j.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let X=D.shadow,Q=t.get(D);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize=X.mapSize,n.directionalShadow[d]=Q,n.directionalShadowMap[d]=W,n.directionalShadowMatrix[d]=D.shadow.matrix,A++}n.directional[d]=j,d++}else if(D.isSpotLight){let j=e.get(D);j.position.setFromMatrixPosition(D.matrixWorld),j.color.copy(F).multiplyScalar(H),j.distance=J,j.coneCos=Math.cos(D.angle),j.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),j.decay=D.decay,n.spot[v]=j;let X=D.shadow;if(D.map&&(n.spotLightMap[E]=D.map,E++,X.updateMatrices(D),D.castShadow&&P++),n.spotLightMatrix[v]=X.matrix,D.castShadow){let Q=t.get(D);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize=X.mapSize,n.spotShadow[v]=Q,n.spotShadowMap[v]=W,g++}v++}else if(D.isRectAreaLight){let j=e.get(D);j.color.copy(F).multiplyScalar(H),j.halfWidth.set(D.width*.5,0,0),j.halfHeight.set(0,D.height*.5,0),n.rectArea[w]=j,w++}else if(D.isPointLight){let j=e.get(D);if(j.color.copy(D.color).multiplyScalar(D.intensity),j.distance=D.distance,j.decay=D.decay,D.castShadow){let X=D.shadow,Q=t.get(D);Q.shadowIntensity=X.intensity,Q.shadowBias=X.bias,Q.shadowNormalBias=X.normalBias,Q.shadowRadius=X.radius,Q.shadowMapSize=X.mapSize,Q.shadowCameraNear=X.camera.near,Q.shadowCameraFar=X.camera.far,n.pointShadow[m]=Q,n.pointShadowMap[m]=W,n.pointShadowMatrix[m]=D.shadow.matrix,b++}n.point[m]=j,m++}else if(D.isHemisphereLight){let j=e.get(D);j.skyColor.copy(D.color).multiplyScalar(H),j.groundColor.copy(D.groundColor).multiplyScalar(H),n.hemi[M]=j,M++}}w>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=pe.LTC_FLOAT_1,n.rectAreaLTC2=pe.LTC_FLOAT_2):(n.rectAreaLTC1=pe.LTC_HALF_1,n.rectAreaLTC2=pe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let C=n.hash;(C.sunLength!==p||C.directionalLength!==d||C.pointLength!==m||C.spotLength!==v||C.rectAreaLength!==w||C.hemiLength!==M||C.numSunShadows!==x||C.numDirectionalShadows!==A||C.numPointShadows!==b||C.numSpotShadows!==g||C.numSpotMaps!==E)&&(n.sun.length=p,n.directional.length=d,n.spot.length=v,n.rectArea.length=w,n.point.length=m,n.hemi.length=M,n.sunShadow.length=x,n.sunShadowMap.length=x,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=g,n.spotShadowMap.length=g,n.spotLightMatrix.length=g+E-P,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=P,C.sunLength=p,C.directionalLength=d,C.pointLength=m,C.spotLength=v,C.rectAreaLength=w,C.hemiLength=M,C.numSunShadows=x,C.numDirectionalShadows=A,C.numPointShadows=b,C.numSpotShadows=g,C.numSpotMaps=E,n.version=J0++)}function l(c,h){let f=0,u=0,p=0,x=0,_=0,d=0,m=h.matrixWorldInverse;for(let v=0,w=c.length;v<w;v++){let M=c[v];if(M.isSunLight){let A=n.sun[f];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(m),f++}else if(M.isDirectionalLight){let A=n.directional[u];A.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),u++}else if(M.isSpotLight){let A=n.spot[x];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(m),A.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(m),x++}else if(M.isRectAreaLight){let A=n.rectArea[_];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(m),o.identity(),r.copy(M.matrixWorld),r.premultiply(m),o.extractRotation(r),A.halfWidth.set(M.width*.5,0,0),A.halfHeight.set(0,M.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),_++}else if(M.isPointLight){let A=n.point[p];A.position.setFromMatrixPosition(M.matrixWorld),A.position.applyMatrix4(m),p++}else if(M.isHemisphereLight){let A=n.hemi[d];A.direction.setFromMatrixPosition(M.matrixWorld),A.direction.transformDirection(m),d++}}}return{setup:a,setupView:l,state:n}}function Qu(i){let e=new K0(i),t=[],n=[],s=[];function r(f){h.camera=f,t.length=0,n.length=0,s.length=0}function o(f){f.isLightProbeGrid?s.push(f):t.push(f)}function a(f){n.push(f)}function l(){e.setup(t),s.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){e.setupView(t,f)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function j0(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Qu(i),e.set(s,[a])):r>=o.length?(a=new Qu(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Q0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ex=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,tx=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],nx=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],ed=new tt,Nr=new I,Lc=new I;function ix(i,e,t){let n=new ci,s=new ue,r=new ue,o=new rt,a=new ea,l=new ta,c={},h=t.maxTextureSize,f={[gi]:Ot,[Ot]:gi,[Ht]:Ht},u=new It({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ue},radius:{value:4}},vertexShader:Q0,fragmentShader:ex}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let x=new pt;x.setAttribute("position",new Xt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new xe(x,u),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=gr;let m=this.type;this.render=function(b,g,E){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||b.length===0)return;this.type===fa&&(Le("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=gr);let P=i.getRenderTarget(),C=i.getActiveCubeFace(),O=i.getActiveMipmapLevel(),B=i.state;B.setBlending(Kn),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let D=m!==this.type;D&&g.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(H=>H.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,H=b.length;F<H;F++){let J=b[F],W=J.shadow;if(W===void 0){Le("WebGLShadowMap:",J,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;s.copy(W.mapSize);let j=W.getFrameExtents();s.multiply(j),r.copy(W.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/j.x),s.x=r.x*j.x,W.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/j.y),s.y=r.y*j.y,W.mapSize.y=r.y));let X=i.state.buffers.depth.getReversed();if(W.camera._reversedDepth=X,W.map===null||D===!0){if(W.map!==null&&(W.map.depthTexture!==null&&(W.map.depthTexture.dispose(),W.map.depthTexture=null),W.map.dispose()),this.type===ys){if(J.isPointLight){Le("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}W.map=new Et(s.x,s.y,{format:_i,type:Ut,minFilter:$t,magFilter:$t,generateMipmaps:!1}),W.map.texture.name=J.name+".shadowMap",W.map.depthTexture=new Zn(s.x,s.y,tn),W.map.depthTexture.name=J.name+".shadowMapDepth",W.map.depthTexture.format=Pn,W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=ft,W.map.depthTexture.magFilter=ft}else J.isPointLight?(W.map=new Or(s.x),W.map.depthTexture=new tr(s.x,bn)):(W.map=new Et(s.x,s.y),W.map.depthTexture=new Zn(s.x,s.y,bn)),W.map.depthTexture.name=J.name+".shadowMap",W.map.depthTexture.format=Pn,this.type===gr?(W.map.depthTexture.compareFunction=X?Sc:yc,W.map.depthTexture.minFilter=$t,W.map.depthTexture.magFilter=$t):(W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=ft,W.map.depthTexture.magFilter=ft);W.camera.updateProjectionMatrix()}W.map.isWebGLCubeRenderTarget!==!0&&(W.map.width!==s.x||W.map.height!==s.y)&&W.map.setSize(s.x,s.y);let Q=W.map.isWebGLCubeRenderTarget?6:W.getViewportCount();J.isPointLight!==!0&&W.updateMatrices(J,E);let ve=(W.camera.layers.mask&4294967294)!==0?W.camera.layers:E.layers;for(let ye=0;ye<Q;ye++){let qe=W.getCamera(ye);if(J.isPointLight){let Z=W.camera,me=W.matrix,be=J.distance||Z.far;be!==Z.far&&(Z.far=be,Z.updateProjectionMatrix()),Nr.setFromMatrixPosition(J.matrixWorld),Z.position.copy(Nr),Lc.copy(Z.position),Lc.add(tx[ye]),Z.up.copy(nx[ye]),Z.lookAt(Lc),Z.updateMatrixWorld(),me.makeTranslation(-Nr.x,-Nr.y,-Nr.z),ed.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),W._frustum.setFromProjectionMatrix(ed,Z.coordinateSystem,Z.reversedDepth)}if(W.map.isWebGLCubeRenderTarget)i.setRenderTarget(W.map,ye),i.clear();else{ye===0&&(i.setRenderTarget(W.map),i.clear());let Z=W.getViewport(ye);o.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),B.viewport(o)}n=W.getFrustum(ye),M(g,E,qe,J,ve,this.type)}W.isPointLightShadow!==!0&&this.type===ys&&v(W,E),W.needsUpdate=!1}m=this.type,d.needsUpdate=!1,i.setRenderTarget(P,C,O)};function v(b,g){let E=e.update(_);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,p.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),b.mapPass===null?b.mapPass=new Et(s.x,s.y,{format:_i,type:Ut}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),u.uniforms.shadow_pass.value=b.map.depthTexture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(g,null,E,u,_,null),p.uniforms.shadow_pass.value=b.mapPass.texture,p.uniforms.resolution.value.set(b.map.width,b.map.height),p.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(g,null,E,p,_,null)}function w(b,g,E,P){let C=null,O=E.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(O!==void 0)C=O;else if(C=E.isPointLight===!0?l:a,i.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){let B=C.uuid,D=g.uuid,F=c[B];F===void 0&&(F={},c[B]=F);let H=F[D];H===void 0&&(H=C.clone(),F[D]=H,g.addEventListener("dispose",A)),C=H}if(C.visible=g.visible,C.wireframe=g.wireframe,P===ys?C.side=g.shadowSide!==null?g.shadowSide:g.side:C.side=g.shadowSide!==null?g.shadowSide:f[g.side],C.alphaMap=g.alphaMap,C.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,C.map=g.map,C.clipShadows=g.clipShadows,C.clippingPlanes=g.clippingPlanes,C.clipIntersection=g.clipIntersection,C.displacementMap=g.displacementMap,C.displacementScale=g.displacementScale,C.displacementBias=g.displacementBias,C.wireframeLinewidth=g.wireframeLinewidth,C.linewidth=g.linewidth,E.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let B=i.properties.get(C);B.light=E}return C}function M(b,g,E,P,C,O){if(b.visible===!1)return;if(b.layers.test(C)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&O===ys)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,b.matrixWorld);let F=e.update(b),H=b.material;if(Array.isArray(H)){let J=F.groups;for(let W=0,j=J.length;W<j;W++){let X=J[W],Q=H[X.materialIndex];if(Q&&Q.visible){let ve=w(b,Q,P,O);b.onBeforeShadow(i,b,g,E,F,ve,X),i.renderBufferDirect(E,null,F,ve,b,X),b.onAfterShadow(i,b,g,E,F,ve,X)}}}else if(H.visible){let J=w(b,H,P,O);b.onBeforeShadow(i,b,g,E,F,J,null),i.renderBufferDirect(E,null,F,J,b,null),b.onAfterShadow(i,b,g,E,F,J,null)}}let D=b.children;for(let F=0,H=D.length;F<H;F++)M(D[F],g,E,P,C,O)}function A(b){b.target.removeEventListener("dispose",A);for(let E in c){let P=c[E],C=b.target.uuid;C in P&&(P[C].dispose(),delete P[C])}}}function sx(i,e){function t(){let L=!1,$=new rt,te=null,ie=new rt(0,0,0,0);return{setMask:function(he){te!==he&&!L&&(i.colorMask(he,he,he,he),te=he)},setLocked:function(he){L=he},setClear:function(he,de,Ue,ne,ze){ze===!0&&(he*=ne,de*=ne,Ue*=ne),$.set(he,de,Ue,ne),ie.equals($)===!1&&(i.clearColor(he,de,Ue,ne),ie.copy($))},reset:function(){L=!1,te=null,ie.set(-1,0,0,0)}}}function n(){let L=!1,$=!1,te=null,ie=null,he=null;return{setReversed:function(de){if($!==de){let Ue=e.get("EXT_clip_control");de?Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.ZERO_TO_ONE_EXT):Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.NEGATIVE_ONE_TO_ONE_EXT),$=de;let ne=he;he=null,this.setClear(ne)}},getReversed:function(){return $},setTest:function(de){de?ge(i.DEPTH_TEST):Ge(i.DEPTH_TEST)},setMask:function(de){te!==de&&!L&&(i.depthMask(de),te=de)},setFunc:function(de){if($&&(de=Iu[de]),ie!==de){switch(de){case Io:i.depthFunc(i.NEVER);break;case Po:i.depthFunc(i.ALWAYS);break;case Lo:i.depthFunc(i.LESS);break;case os:i.depthFunc(i.LEQUAL);break;case No:i.depthFunc(i.EQUAL);break;case Do:i.depthFunc(i.GEQUAL);break;case Oo:i.depthFunc(i.GREATER);break;case Uo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ie=de}},setLocked:function(de){L=de},setClear:function(de){he!==de&&(he=de,$&&(de=1-de),i.clearDepth(de))},reset:function(){L=!1,te=null,ie=null,he=null,$=!1}}}function s(){let L=!1,$=null,te=null,ie=null,he=null,de=null,Ue=null,ne=null,ze=null;return{setTest:function(we){L||(we?ge(i.STENCIL_TEST):Ge(i.STENCIL_TEST))},setMask:function(we){$!==we&&!L&&(i.stencilMask(we),$=we)},setFunc:function(we,fe,He){(te!==we||ie!==fe||he!==He)&&(i.stencilFunc(we,fe,He),te=we,ie=fe,he=He)},setOp:function(we,fe,He){(de!==we||Ue!==fe||ne!==He)&&(i.stencilOp(we,fe,He),de=we,Ue=fe,ne=He)},setLocked:function(we){L=we},setClear:function(we){ze!==we&&(i.clearStencil(we),ze=we)},reset:function(){L=!1,$=null,te=null,ie=null,he=null,de=null,Ue=null,ne=null,ze=null}}}let r=new t,o=new n,a=new s,l={},c=new WeakMap,h={},f={},u={},p=new WeakMap,x=[],_=null,d=!1,m=null,v=null,w=null,M=null,A=null,b=null,g=null,E=new Ae(0,0,0),P=0,C=!1,O=null,B=null,D=null,F=null,H=null,J=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,j=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(X)[1]),W=j>=1):X.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),W=j>=2);let Q=null,ve={},ye=i.getParameter(i.SCISSOR_BOX),qe=i.getParameter(i.VIEWPORT),Z=new rt().fromArray(ye),me=new rt().fromArray(qe);function be(L,$,te,ie){let he=new Uint8Array(4),de=i.createTexture();i.bindTexture(L,de),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ue=0;Ue<te;Ue++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D($,0,i.RGBA,1,1,ie,0,i.RGBA,i.UNSIGNED_BYTE,he):i.texImage2D($+Ue,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,he);return de}let Pe={};Pe[i.TEXTURE_2D]=be(i.TEXTURE_2D,i.TEXTURE_2D,1),Pe[i.TEXTURE_CUBE_MAP]=be(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Pe[i.TEXTURE_2D_ARRAY]=be(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Pe[i.TEXTURE_3D]=be(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ge(i.DEPTH_TEST),o.setFunc(os),ht(!1),fn(ac),ge(i.CULL_FACE),gt(Kn);function ge(L){h[L]!==!0&&(i.enable(L),h[L]=!0)}function Ge(L){h[L]!==!1&&(i.disable(L),h[L]=!1)}function vt(L,$){return L===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===$&&u[i.READ_FRAMEBUFFER]===$?!1:(i.bindFramebuffer(i.FRAMEBUFFER,$),u[i.DRAW_FRAMEBUFFER]=$,u[i.READ_FRAMEBUFFER]=$,!0):u[L]===$?!1:(i.bindFramebuffer(L,$),u[L]=$,!0)}function De(L){return L===i.FRAMEBUFFER&&(L=i.DRAW_FRAMEBUFFER),u[L]||null}function nt(L,$){let te=x,ie=!1;if(L){te=p.get($),te===void 0&&(te=[],p.set($,te));let he=L.textures;if(te.length!==he.length||te[0]!==i.COLOR_ATTACHMENT0){for(let de=0,Ue=he.length;de<Ue;de++)te[de]=i.COLOR_ATTACHMENT0+de;te.length=he.length,ie=!0}}else te[0]!==i.BACK&&(te[0]=i.BACK,ie=!0);ie&&i.drawBuffers(te)}function ct(L){return _!==L?(i.useProgram(L),_=L,!0):!1}let Je={[Di]:i.FUNC_ADD,[jh]:i.FUNC_SUBTRACT,[Qh]:i.FUNC_REVERSE_SUBTRACT};Je[eu]=i.MIN,Je[tu]=i.MAX;let Pt={[nu]:i.ZERO,[iu]:i.ONE,[su]:i.SRC_COLOR,[hc]:i.SRC_ALPHA,[hu]:i.SRC_ALPHA_SATURATE,[lu]:i.DST_COLOR,[ou]:i.DST_ALPHA,[ru]:i.ONE_MINUS_SRC_COLOR,[uc]:i.ONE_MINUS_SRC_ALPHA,[cu]:i.ONE_MINUS_DST_COLOR,[au]:i.ONE_MINUS_DST_ALPHA,[uu]:i.CONSTANT_COLOR,[du]:i.ONE_MINUS_CONSTANT_COLOR,[fu]:i.CONSTANT_ALPHA,[pu]:i.ONE_MINUS_CONSTANT_ALPHA};function gt(L,$,te,ie,he,de,Ue,ne,ze,we){if(L===Kn){d===!0&&(Ge(i.BLEND),d=!1);return}if(d===!1&&(ge(i.BLEND),d=!0),L!==Kh){if(L!==m||we!==C){if((v!==Di||A!==Di)&&(i.blendEquation(i.FUNC_ADD),v=Di,A=Di),we)switch(L){case Ss:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case un:i.blendFunc(i.ONE,i.ONE);break;case lc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case cc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ne("WebGLState: Invalid blending: ",L);break}else switch(L){case Ss:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case un:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case lc:Ne("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case cc:Ne("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ne("WebGLState: Invalid blending: ",L);break}w=null,M=null,b=null,g=null,E.set(0,0,0),P=0,m=L,C=we}return}he=he||$,de=de||te,Ue=Ue||ie,($!==v||he!==A)&&(i.blendEquationSeparate(Je[$],Je[he]),v=$,A=he),(te!==w||ie!==M||de!==b||Ue!==g)&&(i.blendFuncSeparate(Pt[te],Pt[ie],Pt[de],Pt[Ue]),w=te,M=ie,b=de,g=Ue),(ne.equals(E)===!1||ze!==P)&&(i.blendColor(ne.r,ne.g,ne.b,ze),E.copy(ne),P=ze),m=L,C=!1}function sn(L,$){L.side===Ht?Ge(i.CULL_FACE):ge(i.CULL_FACE);let te=L.side===Ot;$&&(te=!te),ht(te),L.blending===Ss&&L.transparent===!1?gt(Kn):gt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),o.setFunc(L.depthFunc),o.setTest(L.depthTest),o.setMask(L.depthWrite),r.setMask(L.colorWrite);let ie=L.stencilWrite;a.setTest(ie),ie&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Zt(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?ge(i.SAMPLE_ALPHA_TO_COVERAGE):Ge(i.SAMPLE_ALPHA_TO_COVERAGE)}function ht(L){O!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),O=L)}function fn(L){L!==Jh?(ge(i.CULL_FACE),L!==B&&(L===ac?i.cullFace(i.BACK):L===Zh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ge(i.CULL_FACE),B=L}function Lt(L){L!==D&&(W&&i.lineWidth(L),D=L)}function Zt(L,$,te){L?(ge(i.POLYGON_OFFSET_FILL),(F!==$||H!==te)&&(F=$,H=te,o.getReversed()&&($=-$,te=-te),i.polygonOffset($,te))):Ge(i.POLYGON_OFFSET_FILL)}function rn(L){L?ge(i.SCISSOR_TEST):Ge(i.SCISSOR_TEST)}function on(L){L===void 0&&(L=i.TEXTURE0+J-1),Q!==L&&(i.activeTexture(L),Q=L)}function U(L,$,te){te===void 0&&(Q===null?te=i.TEXTURE0+J-1:te=Q);let ie=ve[te];ie===void 0&&(ie={type:void 0,texture:void 0},ve[te]=ie),(ie.type!==L||ie.texture!==$)&&(Q!==te&&(i.activeTexture(te),Q=te),i.bindTexture(L,$||Pe[L]),ie.type=L,ie.texture=$)}function an(){let L=ve[Q];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function ut(){try{i.compressedTexImage2D(...arguments)}catch(L){Ne("WebGLState:",L)}}function dt(){try{i.compressedTexImage3D(...arguments)}catch(L){Ne("WebGLState:",L)}}function oe(){try{i.texSubImage2D(...arguments)}catch(L){Ne("WebGLState:",L)}}function bt(){try{i.texSubImage3D(...arguments)}catch(L){Ne("WebGLState:",L)}}function Oe(){try{i.compressedTexSubImage2D(...arguments)}catch(L){Ne("WebGLState:",L)}}function ke(){try{i.compressedTexSubImage3D(...arguments)}catch(L){Ne("WebGLState:",L)}}function R(){try{i.texStorage2D(...arguments)}catch(L){Ne("WebGLState:",L)}}function y(){try{i.texStorage3D(...arguments)}catch(L){Ne("WebGLState:",L)}}function k(){try{i.texImage2D(...arguments)}catch(L){Ne("WebGLState:",L)}}function ee(){try{i.texImage3D(...arguments)}catch(L){Ne("WebGLState:",L)}}function K(L){return f[L]!==void 0?f[L]:i.getParameter(L)}function se(L,$){f[L]!==$&&(i.pixelStorei(L,$),f[L]=$)}function ae(L){Z.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),Z.copy(L))}function q(L){me.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),me.copy(L))}function Y(L,$){let te=c.get($);te===void 0&&(te=new WeakMap,c.set($,te));let ie=te.get(L);ie===void 0&&(ie=i.getUniformBlockIndex($,L.name),i.uniformBlockBinding($,ie,ie),te.set(L,ie))}function re(L,$,te){let he=c.get($).get(L);l[he]!==te&&(i.bindBufferBase(i.UNIFORM_BUFFER,he,te),l[he]=te)}function Se(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},f={},Q=null,ve={},u={},l={},p=new WeakMap,x=[],_=null,d=!1,m=null,v=null,w=null,M=null,A=null,b=null,g=null,E=new Ae(0,0,0),P=0,C=!1,O=null,B=null,D=null,F=null,H=null,Z.set(0,0,i.canvas.width,i.canvas.height),me.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ge,disable:Ge,bindFramebuffer:vt,getBoundFramebuffer:De,drawBuffers:nt,useProgram:ct,setBlending:gt,setMaterial:sn,setFlipSided:ht,setCullFace:fn,setLineWidth:Lt,setPolygonOffset:Zt,setScissorTest:rn,activeTexture:on,bindTexture:U,unbindTexture:an,compressedTexImage2D:ut,compressedTexImage3D:dt,texImage2D:k,texImage3D:ee,pixelStorei:se,getParameter:K,updateUBOMapping:Y,uniformBlockBinding:re,texStorage2D:R,texStorage3D:y,texSubImage2D:oe,texSubImage3D:bt,compressedTexSubImage2D:Oe,compressedTexSubImage3D:ke,scissor:ae,viewport:q,reset:Se}}function rx(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ue,h=new WeakMap,f=new Set,u,p=new WeakMap,x=new Set,_=new FinalizationRegistry(R=>x.delete(R)),d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,y){return d?new OffscreenCanvas(R,y):Ws("canvas")}function v(R,y,k){let ee=1,K=ke(R);if((K.width>k||K.height>k)&&(ee=k/Math.max(K.width,K.height)),ee<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let se=Math.floor(ee*K.width),ae=Math.floor(ee*K.height);u===void 0&&(u=m(se,ae));let q=y?m(se,ae):u;return q.width=se,q.height=ae,q.getContext("2d").drawImage(R,0,0,se,ae),Le("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+se+"x"+ae+")."),q}else return"data"in R&&Le("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),R;return R}function w(R){return R.type===tn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function M(R){i.generateMipmap(R)}function A(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(R,y,k,ee,K,se=!1){if(R!==null){if(i[R]!==void 0)return i[R];Le("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ae;ee&&(ae=e.get("EXT_texture_norm16"),ae||Le("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let q=y;if(y===i.RED&&(k===i.FLOAT&&(q=i.R32F),k===i.HALF_FLOAT&&(q=i.R16F),k===i.UNSIGNED_BYTE&&(q=i.R8),k===i.UNSIGNED_SHORT&&ae&&(q=ae.R16_EXT),k===i.SHORT&&ae&&(q=ae.R16_SNORM_EXT)),y===i.RED_INTEGER&&(k===i.UNSIGNED_BYTE&&(q=i.R8UI),k===i.UNSIGNED_SHORT&&(q=i.R16UI),k===i.UNSIGNED_INT&&(q=i.R32UI),k===i.BYTE&&(q=i.R8I),k===i.SHORT&&(q=i.R16I),k===i.INT&&(q=i.R32I)),y===i.RG&&(k===i.FLOAT&&(q=i.RG32F),k===i.HALF_FLOAT&&(q=i.RG16F),k===i.UNSIGNED_BYTE&&(q=i.RG8),k===i.UNSIGNED_SHORT&&ae&&(q=ae.RG16_EXT),k===i.SHORT&&ae&&(q=ae.RG16_SNORM_EXT)),y===i.RG_INTEGER&&(k===i.UNSIGNED_BYTE&&(q=i.RG8UI),k===i.UNSIGNED_SHORT&&(q=i.RG16UI),k===i.UNSIGNED_INT&&(q=i.RG32UI),k===i.BYTE&&(q=i.RG8I),k===i.SHORT&&(q=i.RG16I),k===i.INT&&(q=i.RG32I)),y===i.RGB_INTEGER&&(k===i.UNSIGNED_BYTE&&(q=i.RGB8UI),k===i.UNSIGNED_SHORT&&(q=i.RGB16UI),k===i.UNSIGNED_INT&&(q=i.RGB32UI),k===i.BYTE&&(q=i.RGB8I),k===i.SHORT&&(q=i.RGB16I),k===i.INT&&(q=i.RGB32I)),y===i.RGBA_INTEGER&&(k===i.UNSIGNED_BYTE&&(q=i.RGBA8UI),k===i.UNSIGNED_SHORT&&(q=i.RGBA16UI),k===i.UNSIGNED_INT&&(q=i.RGBA32UI),k===i.BYTE&&(q=i.RGBA8I),k===i.SHORT&&(q=i.RGBA16I),k===i.INT&&(q=i.RGBA32I)),y===i.RGB&&(k===i.UNSIGNED_SHORT&&ae&&(q=ae.RGB16_EXT),k===i.SHORT&&ae&&(q=ae.RGB16_SNORM_EXT),k===i.UNSIGNED_INT_5_9_9_9_REV&&(q=i.RGB9_E5),k===i.UNSIGNED_INT_10F_11F_11F_REV&&(q=i.R11F_G11F_B10F)),y===i.RGBA){let Y=se?Vs:Xe.getTransfer(K);k===i.FLOAT&&(q=i.RGBA32F),k===i.HALF_FLOAT&&(q=i.RGBA16F),k===i.UNSIGNED_BYTE&&(q=Y===je?i.SRGB8_ALPHA8:i.RGBA8),k===i.UNSIGNED_SHORT&&ae&&(q=ae.RGBA16_EXT),k===i.SHORT&&ae&&(q=ae.RGBA16_SNORM_EXT),k===i.UNSIGNED_SHORT_4_4_4_4&&(q=i.RGBA4),k===i.UNSIGNED_SHORT_5_5_5_1&&(q=i.RGB5_A1)}return(q===i.R16F||q===i.R32F||q===i.RG16F||q===i.RG32F||q===i.RGBA16F||q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),q}function g(R,y){let k;return R?y===null||y===bn||y===Fi?k=i.DEPTH24_STENCIL8:y===tn?k=i.DEPTH32F_STENCIL8:y===bs&&(k=i.DEPTH24_STENCIL8,Le("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===bn||y===Fi?k=i.DEPTH_COMPONENT24:y===tn?k=i.DEPTH_COMPONENT32F:y===bs&&(k=i.DEPTH_COMPONENT16),k}function E(R,y){return w(R)===!0||R.isFramebufferTexture&&R.minFilter!==ft&&R.minFilter!==$t?Math.log2(Math.max(y.width,y.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?y.mipmaps.length:1}function P(R){let y=new WeakRef(R);n.get(R).__ref=y,x.add(y),_.register(R,y,y)}function C(R){let y=n.get(R).__ref;y!==void 0&&(x.delete(y),_.unregister(y))}function O(R){D(R.target)}function B(R){F(R.target)}function D(R){R.removeEventListener("dispose",O),C(R),J(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&f.delete(R)}function F(R){R.removeEventListener("dispose",B),C(R),j(R)}function H(){for(let R of x){let y=R.deref();y!==void 0&&(y.isRenderTarget===!0?F(y):D(y))}x.clear(),f.clear()}function J(R){let y=n.get(R);if(y.__webglInit===void 0)return;let k=R.source,ee=p.get(k);if(ee){let K=ee[y.__cacheKey];K.usedTimes--,K.usedTimes===0&&W(R),Object.keys(ee).length===0&&p.delete(k)}n.remove(R)}function W(R){let y=n.get(R);i.deleteTexture(y.__webglTexture);let k=R.source,ee=p.get(k);delete ee[y.__cacheKey],o.memory.textures--}function j(R){let y=n.get(R);y.__depthDisposeCallback&&y.__depthDisposeCallback();let k=R.depthTexture;if(k&&k.renderTarget===R&&D(k),R.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(y.__webglFramebuffer[K]))for(let se=0;se<y.__webglFramebuffer[K].length;se++)i.deleteFramebuffer(y.__webglFramebuffer[K][se]);else i.deleteFramebuffer(y.__webglFramebuffer[K]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[K])}else{if(Array.isArray(y.__webglFramebuffer))for(let K=0;K<y.__webglFramebuffer.length;K++)i.deleteFramebuffer(y.__webglFramebuffer[K]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let K=0;K<y.__webglColorRenderbuffer.length;K++)y.__webglColorRenderbuffer[K]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[K]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let ee=R.textures;for(let K=0,se=ee.length;K<se;K++){let ae=n.get(ee[K]);ae.__webglTexture&&(i.deleteTexture(ae.__webglTexture),o.memory.textures--),n.remove(ee[K])}n.remove(R)}let X=0;function Q(){X=0}function ve(){return X}function ye(R){X=R}function qe(){let R=X;return R>=s.maxTextures&&Le("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,R}function Z(R){let y=[];return y.push(R.wrapS),y.push(R.wrapT),y.push(R.wrapR||0),y.push(R.magFilter),y.push(R.minFilter),y.push(R.anisotropy),y.push(R.internalFormat),y.push(R.format),y.push(R.type),y.push(R.generateMipmaps),y.push(R.mipmapsAutoUpdate),y.push(R.premultiplyAlpha),y.push(R.flipY),y.push(R.unpackAlignment),y.push(R.colorSpace),y.join()}function me(R,y){let k=n.get(R);if(R.isVideoTexture&&bt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&k.__version!==R.version){let ee=R.image;if(ee===null)Le("WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)Le("WebGLRenderer: Texture marked for update but image is incomplete");else{gt(k,R,y);return}}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,k.__webglTexture,i.TEXTURE0+y)}function be(R,y){let k=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){gt(k,R,y);return}else R.isExternalTexture&&(k.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,k.__webglTexture,i.TEXTURE0+y)}function Pe(R,y){let k=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&k.__version!==R.version){gt(k,R,y);return}t.bindTexture(i.TEXTURE_3D,k.__webglTexture,i.TEXTURE0+y)}function ge(R,y){let k=n.get(R);if(R.version>0&&k.__version!==R.version){sn(k,R,y);return}t.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+y)}let Ge={[Ci]:i.REPEAT,[Cn]:i.CLAMP_TO_EDGE,[Fo]:i.MIRRORED_REPEAT},vt={[ft]:i.NEAREST,[ma]:i.NEAREST_MIPMAP_NEAREST,[fc]:i.NEAREST_MIPMAP_LINEAR,[$t]:i.LINEAR,[xu]:i.LINEAR_MIPMAP_NEAREST,[Ui]:i.LINEAR_MIPMAP_LINEAR},De={[Su]:i.NEVER,[bc]:i.ALWAYS,[bu]:i.LESS,[yc]:i.LEQUAL,[Mu]:i.EQUAL,[Sc]:i.GEQUAL,[Eu]:i.GREATER,[Tu]:i.NOTEQUAL};function nt(R,y){let k=y.magFilter,ee=y.minFilter;if(y.type===tn&&y.format!==Pn&&y.format!==Gn&&e.has("OES_texture_float_linear")===!1&&((k!==ft||ee!==ft&&ee!==ma)&&In("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),k=ft,ee=ee!==ft&&ee!==$t&&y.mipmaps.length>0?ma:ft),i.texParameteri(R,i.TEXTURE_WRAP_S,Ge[y.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,Ge[y.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,Ge[y.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,vt[k]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,vt[ee]),y.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,De[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===ft||y.minFilter!==fc&&y.minFilter!==Ui||y.type===tn&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){let K=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function ct(R,y){let k=!1;R.__webglInit===void 0&&(R.__webglInit=!0,y.addEventListener("dispose",O),P(y));let ee=y.source,K=p.get(ee);K===void 0&&(K={},p.set(ee,K));let se=Z(y);if(se!==R.__cacheKey){K[se]===void 0&&(K[se]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,k=!0),K[se].usedTimes++;let ae=K[R.__cacheKey];ae!==void 0&&(K[R.__cacheKey].usedTimes--,ae.usedTimes===0&&W(y)),R.__cacheKey=se,R.__webglTexture=K[se].texture}return k}function Je(R,y,k){return Math.floor(Math.floor(R/k)/y)}function Pt(R,y,k,ee){let se=R.updateRanges;if(se.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,y.width,y.height,k,ee,y.data);else{se.sort((Se,L)=>Se.start-L.start);let ae=0;for(let Se=1;Se<se.length;Se++){let L=se[ae],$=se[Se],te=L.start+L.count,ie=Je($.start,y.width,4),he=Je(L.start,y.width,4);$.start<=te+1&&ie===he&&Je($.start+$.count-1,y.width,4)===ie?L.count=Math.max(L.count,$.start+$.count-L.start):(++ae,se[ae]=$)}se.length=ae+1;let q=t.getParameter(i.UNPACK_ROW_LENGTH),Y=t.getParameter(i.UNPACK_SKIP_PIXELS),re=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,y.width);for(let Se=0,L=se.length;Se<L;Se++){let $=se[Se],te=Math.floor($.start/4),ie=Math.ceil($.count/4),he=te%y.width,de=Math.floor(te/y.width),Ue=ie,ne=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,he),t.pixelStorei(i.UNPACK_SKIP_ROWS,de),t.texSubImage2D(i.TEXTURE_2D,0,he,de,Ue,ne,k,ee,y.data)}R.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,q),t.pixelStorei(i.UNPACK_SKIP_PIXELS,Y),t.pixelStorei(i.UNPACK_SKIP_ROWS,re)}}function gt(R,y,k){let ee=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(ee=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(ee=i.TEXTURE_3D);let K=ct(R,y),se=y.source;t.bindTexture(ee,R.__webglTexture,i.TEXTURE0+k);let ae=n.get(se);if(se.version!==ae.__version||K===!0){if(t.activeTexture(i.TEXTURE0+k),(typeof ImageBitmap<"u"&&y.image instanceof ImageBitmap)===!1){let ne=Xe.getPrimaries(Xe.workingColorSpace),ze=y.colorSpace===Qn?null:Xe.getPrimaries(y.colorSpace),we=y.colorSpace===Qn||ne===ze?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we)}t.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment);let Y=v(y.image,!1,s.maxTextureSize);Y=Oe(y,Y);let re=r.convert(y.format,y.colorSpace),Se=r.convert(y.type),L=b(y.internalFormat,re,Se,y.normalized,y.colorSpace,y.isVideoTexture);nt(ee,y);let $,te=y.mipmaps,ie=y.isVideoTexture!==!0,he=ae.__version===void 0||K===!0,de=se.dataReady,Ue=E(y,Y);if(y.isDepthTexture)L=g(y.format===Gn,y.type),he&&(ie?t.texStorage2D(i.TEXTURE_2D,1,L,Y.width,Y.height):t.texImage2D(i.TEXTURE_2D,0,L,Y.width,Y.height,0,re,Se,null));else if(y.isDataTexture)if(te.length>0){ie&&he&&t.texStorage2D(i.TEXTURE_2D,Ue,L,te[0].width,te[0].height);for(let ne=0,ze=te.length;ne<ze;ne++)$=te[ne],ie?de&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,$.width,$.height,re,Se,$.data):t.texImage2D(i.TEXTURE_2D,ne,L,$.width,$.height,0,re,Se,$.data);y.generateMipmaps=!1}else ie?(he&&t.texStorage2D(i.TEXTURE_2D,Ue,L,Y.width,Y.height),de&&Pt(y,Y,re,Se)):t.texImage2D(i.TEXTURE_2D,0,L,Y.width,Y.height,0,re,Se,Y.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){ie&&he&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ue,L,te[0].width,te[0].height,Y.depth);for(let ne=0,ze=te.length;ne<ze;ne++)if($=te[ne],y.format!==Mn)if(re!==null)if(ie){if(de)if(y.layerUpdates.size>0){let we=Ic($.width,$.height,y.format,y.type);for(let fe of y.layerUpdates){let He=$.data.subarray(fe*we/$.data.BYTES_PER_ELEMENT,(fe+1)*we/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,fe,$.width,$.height,1,re,He)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,$.width,$.height,Y.depth,re,$.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,L,$.width,$.height,Y.depth,0,$.data,0,0);else Le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?de&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,$.width,$.height,Y.depth,re,Se,$.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,L,$.width,$.height,Y.depth,0,re,Se,$.data);y.layerUpdates.size>0&&y.clearLayerUpdates()}else{ie&&he&&t.texStorage2D(i.TEXTURE_2D,Ue,L,te[0].width,te[0].height);for(let ne=0,ze=te.length;ne<ze;ne++)$=te[ne],y.format!==Mn?re!==null?ie?de&&t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,$.width,$.height,re,$.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,L,$.width,$.height,0,$.data):Le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?de&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,$.width,$.height,re,Se,$.data):t.texImage2D(i.TEXTURE_2D,ne,L,$.width,$.height,0,re,Se,$.data)}else if(y.isDataArrayTexture)if(ie){if(he&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ue,L,Y.width,Y.height,Y.depth),de)if(y.layerUpdates.size>0){let ne=Ic(Y.width,Y.height,y.format,y.type);for(let ze of y.layerUpdates){let we=Y.data.subarray(ze*ne/Y.data.BYTES_PER_ELEMENT,(ze+1)*ne/Y.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ze,Y.width,Y.height,1,re,Se,we)}y.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Y.width,Y.height,Y.depth,re,Se,Y.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,L,Y.width,Y.height,Y.depth,0,re,Se,Y.data);else if(y.isData3DTexture)ie?(he&&t.texStorage3D(i.TEXTURE_3D,Ue,L,Y.width,Y.height,Y.depth),de&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Y.width,Y.height,Y.depth,re,Se,Y.data)):t.texImage3D(i.TEXTURE_3D,0,L,Y.width,Y.height,Y.depth,0,re,Se,Y.data);else if(y.isFramebufferTexture){if(he)if(ie)t.texStorage2D(i.TEXTURE_2D,Ue,L,Y.width,Y.height);else{let ne=Y.width,ze=Y.height;for(let we=0;we<Ue;we++)t.texImage2D(i.TEXTURE_2D,we,L,ne,ze,0,re,Se,null),ne>>=1,ze>>=1}}else if(y.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let ne=i.canvas;if(ne.getAttribute("content")!=="drawable"&&ne.setAttribute("content","drawable"),Y.hasAttribute("drawable")||Y.setAttribute("drawable",""),Y.parentNode!==ne){ne.appendChild(Y),f.add(y),ne.onpaint=He=>{let yt=He.changedElements;for(let pn of f)yt.includes(pn.image)&&(pn.needsUpdate=!0)},ne.requestPaint();return}let ze;try{ze=ne.getElementImageDefaultSize(Y)}catch(He){if(He.name!=="InvalidStateError")throw He;ne.requestPaint();return}let we=Math.ceil(ze.width),fe=Math.ceil(ze.height);if(we===0||fe===0)return;(he||R.__width!==we||R.__height!==fe)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,we,fe,0,i.RGBA,i.UNSIGNED_BYTE,null),R.__width=we,R.__height=fe),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,Y,{width:we,height:fe}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(te.length>0){if(ie&&he){let ne=ke(te[0]);t.texStorage2D(i.TEXTURE_2D,Ue,L,ne.width,ne.height)}for(let ne=0,ze=te.length;ne<ze;ne++)$=te[ne],ie?de&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,re,Se,$):t.texImage2D(i.TEXTURE_2D,ne,L,re,Se,$);y.generateMipmaps=!1}else if(ie){if(he){let ne=ke(Y);t.texStorage2D(i.TEXTURE_2D,Ue,L,ne.width,ne.height)}de&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,re,Se,Y)}else t.texImage2D(i.TEXTURE_2D,0,L,re,Se,Y);w(y)&&y.mipmapsAutoUpdate===!0&&M(ee),ae.__version=se.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function sn(R,y,k){if(y.image.length!==6)return;let ee=ct(R,y),K=y.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+k);let se=n.get(K);if(K.version!==se.__version||ee===!0){t.activeTexture(i.TEXTURE0+k);let ae=Xe.getPrimaries(Xe.workingColorSpace),q=y.colorSpace===Qn?null:Xe.getPrimaries(y.colorSpace),Y=y.colorSpace===Qn||ae===q?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Y);let re=y.isCompressedTexture||y.image[0].isCompressedTexture,Se=y.image[0]&&y.image[0].isDataTexture,L=[];for(let fe=0;fe<6;fe++)!re&&!Se?L[fe]=v(y.image[fe],!0,s.maxCubemapSize):L[fe]=Se?y.image[fe].image:y.image[fe],L[fe]=Oe(y,L[fe]);let $=L[0],te=r.convert(y.format,y.colorSpace),ie=r.convert(y.type),he=b(y.internalFormat,te,ie,y.normalized,y.colorSpace),de=y.isVideoTexture!==!0,Ue=se.__version===void 0||ee===!0,ne=K.dataReady,ze=E(y,$);nt(i.TEXTURE_CUBE_MAP,y);let we;if(y.isDepthTexture){if(he=g(y.format===Gn,y.type),Ue)if(de)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,he,$.width,$.height);else for(let fe=0;fe<6;fe++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,he,$.width,$.height,0,te,ie,null)}else if(re){de&&Ue&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,he,$.width,$.height);for(let fe=0;fe<6;fe++){we=L[fe].mipmaps;for(let He=0;He<we.length;He++){let yt=we[He];y.format!==Mn?te!==null?de?ne&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He,0,0,yt.width,yt.height,te,yt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He,he,yt.width,yt.height,0,yt.data):Le("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):de?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He,0,0,yt.width,yt.height,te,ie,yt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He,he,yt.width,yt.height,0,te,ie,yt.data)}}}else{if(we=y.mipmaps,de&&Ue){we.length>0&&ze++;let fe=ke(L[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,he,fe.width,fe.height)}for(let fe=0;fe<6;fe++)if(Se){de?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,L[fe].width,L[fe].height,te,ie,L[fe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,he,L[fe].width,L[fe].height,0,te,ie,L[fe].data);for(let He=0;He<we.length;He++){let pn=we[He].image[fe].image;de?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He+1,0,0,pn.width,pn.height,te,ie,pn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He+1,he,pn.width,pn.height,0,te,ie,pn.data)}}else{de?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,te,ie,L[fe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,he,te,ie,L[fe]);for(let He=0;He<we.length;He++){let yt=we[He];de?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He+1,0,0,te,ie,yt.image[fe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,He+1,he,te,ie,yt.image[fe])}}}w(y)&&y.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),se.__version=K.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function ht(R,y,k,ee,K,se){let ae=r.convert(k.format,k.colorSpace),q=r.convert(k.type),Y=b(k.internalFormat,ae,q,k.normalized,k.colorSpace),re=n.get(y),Se=n.get(k);if(Se.__renderTarget=y,!re.__hasExternalTextures){let L=Math.max(1,y.width>>se),$=Math.max(1,y.height>>se);K===i.TEXTURE_3D||K===i.TEXTURE_2D_ARRAY?t.texImage3D(K,se,Y,L,$,y.depth,0,ae,q,null):t.texImage2D(K,se,Y,L,$,0,ae,q,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),oe(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ee,K,Se.__webglTexture,0,dt(y)):(K===i.TEXTURE_2D||K>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ee,K,Se.__webglTexture,se),t.bindFramebuffer(i.FRAMEBUFFER,null)}function fn(R,y,k){if(i.bindRenderbuffer(i.RENDERBUFFER,R),y.depthBuffer){let ee=y.depthTexture,K=ee&&ee.isDepthTexture?ee.type:null,se=g(y.stencilBuffer,K),ae=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;oe(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,dt(y),se,y.width,y.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,dt(y),se,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,se,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ae,i.RENDERBUFFER,R)}else{let ee=y.textures;for(let K=0;K<ee.length;K++){let se=ee[K],ae=r.convert(se.format,se.colorSpace),q=r.convert(se.type),Y=b(se.internalFormat,ae,q,se.normalized,se.colorSpace);oe(y)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,dt(y),Y,y.width,y.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,dt(y),Y,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,Y,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Lt(R,y,k){let ee=y.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let K=n.get(y.depthTexture);K.__renderTarget=y;let se=ee?y.depthTexture.image[0]:y.depthTexture.image;(!K.__webglTexture||se.width!==y.width||se.height!==y.height)&&(se.width=y.width,se.height=y.height,y.depthTexture.needsUpdate=!0),ee?ge(y.depthTexture,0):me(y.depthTexture,0);let ae=K.__webglTexture,q=dt(y),Y=ee?i.TEXTURE_CUBE_MAP_POSITIVE_X+k:i.TEXTURE_2D,re=y.depthTexture.format===Gn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(y.depthTexture.format===Pn)oe(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,re,Y,ae,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,re,Y,ae,0);else if(y.depthTexture.format===Gn)oe(y)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,re,Y,ae,0,q):i.framebufferTexture2D(i.FRAMEBUFFER,re,Y,ae,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Zt(R){let y=n.get(R),k=R.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==R.depthTexture){let ee=R.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),ee){let K=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,ee.removeEventListener("dispose",K)};ee.addEventListener("dispose",K),y.__depthDisposeCallback=K}y.__boundDepthTexture=ee}if(R.depthTexture&&!y.__autoAllocateDepthBuffer)if(k)for(let ee=0;ee<6;ee++)Lt(y.__webglFramebuffer[ee],R,ee);else R.texture.mipmaps.length>0?Lt(y.__webglFramebuffer[0],R,0):Lt(y.__webglFramebuffer,R,0);else if(k){y.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[ee]),y.__webglDepthbuffer[ee]===void 0)y.__webglDepthbuffer[ee]=i.createRenderbuffer(),fn(y.__webglDepthbuffer[ee],R,!1);else{let K=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,se=y.__webglDepthbuffer[ee];i.bindRenderbuffer(i.RENDERBUFFER,se),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,se)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),fn(y.__webglDepthbuffer,R,!1);else{let K=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,se=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,se),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,se)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function rn(R,y,k){let ee=n.get(R);y!==void 0&&ht(ee.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),k!==void 0&&Zt(R)}function on(R){let y=R.texture,k=n.get(R),ee=n.get(y);R.addEventListener("dispose",B),P(R);let K=R.textures,se=R.isWebGLCubeRenderTarget===!0,ae=K.length>1;if(ae||(ee.__webglTexture===void 0&&(ee.__webglTexture=i.createTexture()),ee.__version=y.version,o.memory.textures++),se){k.__webglFramebuffer=[];for(let q=0;q<6;q++)if(y.mipmaps.length>0){k.__webglFramebuffer[q]=[];for(let Y=0;Y<y.mipmaps.length;Y++)k.__webglFramebuffer[q][Y]=i.createFramebuffer()}else k.__webglFramebuffer[q]=i.createFramebuffer()}else{if(y.mipmaps.length>0){k.__webglFramebuffer=[];for(let q=0;q<y.mipmaps.length;q++)k.__webglFramebuffer[q]=i.createFramebuffer()}else k.__webglFramebuffer=i.createFramebuffer();if(ae)for(let q=0,Y=K.length;q<Y;q++){let re=n.get(K[q]);re.__webglTexture===void 0&&(re.__webglTexture=i.createTexture(),o.memory.textures++)}if(R.samples>0&&oe(R)===!1){k.__webglMultisampledFramebuffer=i.createFramebuffer(),k.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let q=0;q<K.length;q++){let Y=K[q];k.__webglColorRenderbuffer[q]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,k.__webglColorRenderbuffer[q]);let re=r.convert(Y.format,Y.colorSpace),Se=r.convert(Y.type),L=b(Y.internalFormat,re,Se,Y.normalized,Y.colorSpace,R.isXRRenderTarget===!0),$=dt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,L,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+q,i.RENDERBUFFER,k.__webglColorRenderbuffer[q])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(k.__webglDepthRenderbuffer=i.createRenderbuffer(),fn(k.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(se){t.bindTexture(i.TEXTURE_CUBE_MAP,ee.__webglTexture),nt(i.TEXTURE_CUBE_MAP,y);for(let q=0;q<6;q++)if(y.mipmaps.length>0)for(let Y=0;Y<y.mipmaps.length;Y++)ht(k.__webglFramebuffer[q][Y],R,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+q,Y);else ht(k.__webglFramebuffer[q],R,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+q,0);w(y)?M(i.TEXTURE_CUBE_MAP):y.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),t.unbindTexture()}else if(ae){for(let q=0,Y=K.length;q<Y;q++){let re=K[q],Se=n.get(re),L=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(L=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(L,Se.__webglTexture),nt(L,re),ht(k.__webglFramebuffer,R,re,i.COLOR_ATTACHMENT0+q,L,0),w(re)&&M(L)}t.unbindTexture()}else{let q=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(q=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(q,ee.__webglTexture),nt(q,y),y.mipmaps.length>0)for(let Y=0;Y<y.mipmaps.length;Y++)ht(k.__webglFramebuffer[Y],R,y,i.COLOR_ATTACHMENT0,q,Y);else ht(k.__webglFramebuffer,R,y,i.COLOR_ATTACHMENT0,q,0);w(y)?M(q):y.mipmaps.length>0&&i.texParameteri(q,i.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&Zt(R)}function U(R){let y=R.textures;for(let k=0,ee=y.length;k<ee;k++){let K=y[k];if(w(K)&&K.mipmapsAutoUpdate===!0){let se=A(R),ae=n.get(K).__webglTexture;t.bindTexture(se,ae),M(se),t.unbindTexture()}}}let an=[];function ut(R){if(R.samples>0){if(oe(R)===!1){let y=R.textures,k=R.width,ee=R.height,K=i.COLOR_BUFFER_BIT,se=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ae=n.get(R),q=y.length>1;if(q)for(let re=0;re<y.length;re++)t.bindFramebuffer(i.FRAMEBUFFER,ae.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ae.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ae.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ae.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ae.__webglFramebuffer);for(let re=0;re<y.length;re++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(K|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(K|=i.STENCIL_BUFFER_BIT)),q){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ae.__webglColorRenderbuffer[re]);let Se=n.get(y[re]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Se,0)}i.blitFramebuffer(0,0,k,ee,0,0,k,ee,K,i.NEAREST),l===!0&&(an.length=0,an.push(i.COLOR_ATTACHMENT0+re),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&an.push(se),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,an))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),q)for(let re=0;re<y.length;re++){t.bindFramebuffer(i.FRAMEBUFFER,ae.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,ae.__webglColorRenderbuffer[re]);let Se=n.get(y[re]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ae.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.TEXTURE_2D,Se,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ae.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let y=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function dt(R){return Math.min(s.maxSamples,R.samples)}function oe(R){let y=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function bt(R){let y=o.render.frame;h.get(R)!==y&&(h.set(R,y),R.update())}function Oe(R,y){let k=R.colorSpace,ee=R.format,K=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||k!==Hs&&k!==Qn&&(Xe.getTransfer(k)===je?(ee!==Mn||K!==Yt)&&Le("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ne("WebGLTextures: Unsupported texture color space:",k)),y}function ke(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=qe,this.resetTextureUnits=Q,this.getTextureUnits=ve,this.setTextureUnits=ye,this.setTexture2D=me,this.setTexture2DArray=be,this.setTexture3D=Pe,this.setTextureCube=ge,this.rebindTextures=rn,this.setupRenderTarget=on,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=ut,this.setupDepthRenderbuffer=Zt,this.setupFrameBufferTexture=ht,this.useMultisampledRTT=oe,this.dispose=H}function ox(i,e){function t(n,s=Qn){let r,o=Xe.getTransfer(s);if(n===Yt)return i.UNSIGNED_BYTE;if(n===xa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===_a)return i.UNSIGNED_SHORT_5_5_5_1;if(n===gc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===xc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===pc)return i.BYTE;if(n===mc)return i.SHORT;if(n===bs)return i.UNSIGNED_SHORT;if(n===ga)return i.INT;if(n===bn)return i.UNSIGNED_INT;if(n===tn)return i.FLOAT;if(n===Ut)return i.HALF_FLOAT;if(n===_c)return i.ALPHA;if(n===vc)return i.RGB;if(n===Mn)return i.RGBA;if(n===Pn)return i.DEPTH_COMPONENT;if(n===Gn)return i.DEPTH_STENCIL;if(n===va)return i.RED;if(n===ya)return i.RED_INTEGER;if(n===_i)return i.RG;if(n===Sa)return i.RG_INTEGER;if(n===ba)return i.RGBA_INTEGER;if(n===Tr||n===wr||n===Ar||n===Rr)if(o===je)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Tr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ar)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Rr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Tr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===wr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ar)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Rr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ma||n===Ea||n===Ta||n===wa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ma)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ea)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ta)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===wa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Aa||n===Ra||n===Ca||n===Ia||n===Pa||n===Cr||n===La)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Aa||n===Ra)return o===je?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ca)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ia)return r.COMPRESSED_R11_EAC;if(n===Pa)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Cr)return r.COMPRESSED_RG11_EAC;if(n===La)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Na||n===Da||n===Oa||n===Ua||n===Fa||n===Ba||n===ka||n===Ga||n===za||n===Ha||n===Va||n===Wa||n===Xa||n===$a)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Na)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Da)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Oa)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ua)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Fa)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ba)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ka)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ga)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===za)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ha)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Va)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Wa)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Xa)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===$a)return o===je?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===qa||n===Ya||n===Ja)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===qa)return o===je?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ya)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ja)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Za||n===Ka||n===Ir||n===ja)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Za)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ka)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ir)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ja)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Fi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var ax=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,lx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Gc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new nr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new It({vertexShader:ax,fragmentShader:lx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new xe(new or(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},zc=class extends Ln{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,f=null,u=null,p=null,x=null,_=typeof XRWebGLBinding<"u",d=new Gc,m={},v=t.getContextAttributes(),w=null,M=null,A=[],b=[],g=new ue,E=null,P=null,C=new zt;C.viewport=new rt;let O=new zt;O.viewport=new rt;let B=[C,O],D=new da,F=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let me=A[Z];return me===void 0&&(me=new us,A[Z]=me),me.getTargetRaySpace()},this.getControllerGrip=function(Z){let me=A[Z];return me===void 0&&(me=new us,A[Z]=me),me.getGripSpace()},this.getHand=function(Z){let me=A[Z];return me===void 0&&(me=new us,A[Z]=me),me.getHandSpace()};function J(Z){let me=b.indexOf(Z.inputSource);if(me===-1)return;let be=A[me];be!==void 0&&(be.update(Z.inputSource,Z.frame,c||o),be.dispatchEvent({type:Z.type,data:Z.inputSource}))}function W(){s.removeEventListener("select",J),s.removeEventListener("selectstart",J),s.removeEventListener("selectend",J),s.removeEventListener("squeeze",J),s.removeEventListener("squeezestart",J),s.removeEventListener("squeezeend",J),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",j);for(let Z=0;Z<A.length;Z++){let me=b[Z];me!==null&&(b[Z]=null,A[Z].disconnect(me))}F=null,H=null,d.reset();for(let Z in m)delete m[Z];if(e.setRenderTarget(w),p=null,u=null,f=null,s=null,M=null,qe.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(g.width,g.height,!1),P!==null){let Z=P.camera;Z.fov=P.fov,Z.zoom=P.zoom,Z.updateProjectionMatrix(),P=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&Le("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,n.isPresenting===!0&&Le("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return f===null&&_&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(w=e.getRenderTarget(),s.addEventListener("select",J),s.addEventListener("selectstart",J),s.addEventListener("selectend",J),s.addEventListener("squeeze",J),s.addEventListener("squeezestart",J),s.addEventListener("squeezeend",J),s.addEventListener("end",W),s.addEventListener("inputsourceschange",j),v.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(g),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let be=null,Pe=null,ge=null;v.depth&&(ge=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,be=v.stencil?Gn:Pn,Pe=v.stencil?Fi:bn);let Ge={colorFormat:t.RGBA8,depthFormat:ge,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Ge),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),M=new Et(u.textureWidth,u.textureHeight,{format:Mn,type:Yt,depthTexture:new Zn(u.textureWidth,u.textureHeight,Pe,void 0,void 0,void 0,void 0,void 0,void 0,be),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let be={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,be),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new Et(p.framebufferWidth,p.framebufferHeight,{format:Mn,type:Yt,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),qe.setContext(s),qe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return d.getDepthTexture()};function j(Z){for(let me=0;me<Z.removed.length;me++){let be=Z.removed[me],Pe=b.indexOf(be);Pe>=0&&(b[Pe]=null,A[Pe].disconnect(be))}for(let me=0;me<Z.added.length;me++){let be=Z.added[me],Pe=b.indexOf(be);if(Pe===-1){for(let Ge=0;Ge<A.length;Ge++)if(Ge>=b.length){b.push(be),Pe=Ge;break}else if(b[Ge]===null){b[Ge]=be,Pe=Ge;break}if(Pe===-1)break}let ge=A[Pe];ge&&ge.connect(be)}}function X(Z,me){me===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(me.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let me=Z.near,be=Z.far;d.texture!==null&&(d.depthNear>0&&(me=d.depthNear),d.depthFar>0&&(be=d.depthFar)),D.near=O.near=C.near=me,D.far=O.far=C.far=be,(F!==D.near||H!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),F=D.near,H=D.far),D.layers.mask=Z.layers.mask|6,C.layers.mask=D.layers.mask&-5,O.layers.mask=D.layers.mask&-3;let Pe=Z.parent,ge=D.cameras;X(D,Pe);for(let Ge=0;Ge<ge.length;Ge++)X(ge[Ge],Pe);D.projectionMatrix.copy(C.projectionMatrix),D.projectionMatrixInverse.copy(C.projectionMatrixInverse),P===null&&Z.isPerspectiveCamera&&(P={camera:Z,fov:Z.fov,zoom:Z.zoom}),Q(Z,D,Pe)};function Q(Z,me,be){be===null?Z.matrix.copy(me.matrixWorld):(Z.matrix.copy(be.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(me.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(me.projectionMatrix),Z.projectionMatrixInverse.copy(me.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=ko*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(Z){l=Z,u!==null&&(u.fixedFoveation=Z),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Z)},this.hasDepthSensing=function(){return d.texture!==null},this.getDepthSensingMesh=function(){return d.getMesh(D)},this.getCameraTexture=function(Z){return m[Z]};let ve=null;function ye(Z,me){if(h=me.getViewerPose(c||o),x=me,h!==null){let be=h.views;p!==null&&(e.setRenderTargetFramebuffer(M,p.framebuffer),e.setRenderTarget(M));let Pe=!1;be.length!==D.cameras.length&&(D.cameras.length=0,Pe=!0);for(let De=0;De<be.length;De++){let nt=be[De],ct=null;if(p!==null)ct=p.getViewport(nt);else{let Pt=f.getViewSubImage(u,nt);ct=Pt.viewport,De===0&&(e.setRenderTargetTextures(M,Pt.colorTexture,Pt.depthStencilTexture),e.setRenderTarget(M))}let Je=B[De];Je===void 0&&(Je=new zt,Je.layers.enable(De),Je.viewport=new rt,B[De]=Je),Je.matrix.fromArray(nt.transform.matrix),Je.matrix.decompose(Je.position,Je.quaternion,Je.scale),Je.projectionMatrix.fromArray(nt.projectionMatrix),Je.projectionMatrixInverse.copy(Je.projectionMatrix).invert(),Je.viewport.set(ct.x,ct.y,ct.width,ct.height),De===0&&(D.matrix.copy(Je.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Pe===!0&&D.cameras.push(Je)}let ge=s.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){f=n.getBinding();let De=f.getDepthInformation(be[0]);De&&De.isValid&&De.texture&&d.init(De,s.renderState)}if(ge&&ge.includes("camera-access")&&_){e.state.unbindTexture(),f=n.getBinding();for(let De=0;De<be.length;De++){let nt=be[De].camera;if(nt){let ct=m[nt];ct||(ct=new nr,m[nt]=ct);let Je=f.getCameraImage(nt);ct.sourceTexture=Je}}}}for(let be=0;be<A.length;be++){let Pe=b[be],ge=A[be];Pe!==null&&ge!==void 0&&ge.update(Pe,me,c||o)}ve&&ve(Z,me),me.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:me}),x=null}let qe=new td;qe.setAnimationLoop(ye),this.setAnimationLoop=function(Z){ve=Z},this.dispose=function(){}}},cx=new tt,ud=new Be;ud.set(-1,0,0,0,1,0,0,0,1);function hx(i,e){function t(d,m){d.matrixAutoUpdate===!0&&d.updateMatrix(),m.value.copy(d.matrix)}function n(d,m){m.color.getRGB(d.fogColor.value,Ac(i)),m.isFog?(d.fogNear.value=m.near,d.fogFar.value=m.far):m.isFogExp2&&(d.fogDensity.value=m.density)}function s(d,m,v,w,M){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(d,m):m.isMeshLambertMaterial?(r(d,m),m.envMap&&(d.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(d,m),f(d,m)):m.isMeshPhongMaterial?(r(d,m),h(d,m),m.envMap&&(d.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(d,m),u(d,m),m.isMeshPhysicalMaterial&&p(d,m,M)):m.isMeshMatcapMaterial?(r(d,m),x(d,m)):m.isMeshDepthMaterial?r(d,m):m.isMeshDistanceMaterial?(r(d,m),_(d,m)):m.isMeshNormalMaterial?r(d,m):m.isLineBasicMaterial?(o(d,m),m.isLineDashedMaterial&&a(d,m)):m.isPointsMaterial?l(d,m,v,w):m.isSpriteMaterial?c(d,m):m.isShadowMaterial?(d.color.value.copy(m.color),d.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(d,m){d.opacity.value=m.opacity,m.color&&d.diffuse.value.copy(m.color),m.emissive&&d.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(d.map.value=m.map,t(m.map,d.mapTransform)),m.alphaMap&&(d.alphaMap.value=m.alphaMap,t(m.alphaMap,d.alphaMapTransform)),m.bumpMap&&(d.bumpMap.value=m.bumpMap,t(m.bumpMap,d.bumpMapTransform),d.bumpScale.value=m.bumpScale,m.side===Ot&&(d.bumpScale.value*=-1)),m.normalMap&&(d.normalMap.value=m.normalMap,t(m.normalMap,d.normalMapTransform),d.normalScale.value.copy(m.normalScale),m.side===Ot&&d.normalScale.value.negate()),m.displacementMap&&(d.displacementMap.value=m.displacementMap,t(m.displacementMap,d.displacementMapTransform),d.displacementScale.value=m.displacementScale,d.displacementBias.value=m.displacementBias),m.emissiveMap&&(d.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,d.emissiveMapTransform)),m.specularMap&&(d.specularMap.value=m.specularMap,t(m.specularMap,d.specularMapTransform)),m.alphaTest>0&&(d.alphaTest.value=m.alphaTest);let v=e.get(m),w=v.envMap,M=v.envMapRotation;w&&(d.envMap.value=w,d.envMapRotation.value.setFromMatrix4(cx.makeRotationFromEuler(M)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&d.envMapRotation.value.premultiply(ud),d.reflectivity.value=m.reflectivity,d.ior.value=m.ior,d.refractionRatio.value=m.refractionRatio),m.lightMap&&(d.lightMap.value=m.lightMap,d.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,d.lightMapTransform)),m.aoMap&&(d.aoMap.value=m.aoMap,d.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,d.aoMapTransform))}function o(d,m){d.diffuse.value.copy(m.color),d.opacity.value=m.opacity,m.map&&(d.map.value=m.map,t(m.map,d.mapTransform))}function a(d,m){d.dashSize.value=m.dashSize,d.totalSize.value=m.dashSize+m.gapSize,d.scale.value=m.scale}function l(d,m,v,w){d.diffuse.value.copy(m.color),d.opacity.value=m.opacity,d.size.value=m.size*v,d.scale.value=w*.5,m.map&&(d.map.value=m.map,t(m.map,d.uvTransform)),m.alphaMap&&(d.alphaMap.value=m.alphaMap,t(m.alphaMap,d.alphaMapTransform)),m.alphaTest>0&&(d.alphaTest.value=m.alphaTest)}function c(d,m){d.diffuse.value.copy(m.color),d.opacity.value=m.opacity,d.rotation.value=m.rotation,m.map&&(d.map.value=m.map,t(m.map,d.mapTransform)),m.alphaMap&&(d.alphaMap.value=m.alphaMap,t(m.alphaMap,d.alphaMapTransform)),m.alphaTest>0&&(d.alphaTest.value=m.alphaTest)}function h(d,m){d.specular.value.copy(m.specular),d.shininess.value=Math.max(m.shininess,1e-4)}function f(d,m){m.gradientMap&&(d.gradientMap.value=m.gradientMap)}function u(d,m){d.metalness.value=m.metalness,m.metalnessMap&&(d.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,d.metalnessMapTransform)),d.roughness.value=m.roughness,m.roughnessMap&&(d.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,d.roughnessMapTransform)),m.envMap&&(d.envMapIntensity.value=m.envMapIntensity)}function p(d,m,v){d.ior.value=m.ior,m.diffuseRoughness>0&&(d.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(d.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,d.diffuseRoughnessMapTransform))),m.sheen>0&&(d.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),d.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(d.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,d.sheenColorMapTransform)),m.sheenRoughnessMap&&(d.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,d.sheenRoughnessMapTransform))),m.clearcoat>0&&(d.clearcoat.value=m.clearcoat,d.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(d.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,d.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(d.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ot&&d.clearcoatNormalScale.value.negate())),m.dispersion>0&&(d.dispersion.value=m.dispersion),m.retroreflectivity>0&&(d.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(d.iridescence.value=m.iridescence,d.iridescenceIOR.value=m.iridescenceIOR,d.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,d.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(d.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,d.iridescenceMapTransform)),m.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),m.transmission>0&&(d.transmission.value=m.transmission,d.transmissionSamplerMap.value=v.texture,d.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap&&(d.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,d.transmissionMapTransform)),d.thickness.value=m.thickness,m.thicknessMap&&(d.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=m.attenuationDistance,d.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(d.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(d.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=m.specularIntensity,d.specularColor.value.copy(m.specularColor),m.specularColorMap&&(d.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,d.specularColorMapTransform)),m.specularIntensityMap&&(d.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,d.specularIntensityMapTransform))}function x(d,m){m.matcap&&(d.matcap.value=m.matcap)}function _(d,m){let v=e.get(m).light;d.referencePosition.value.setFromMatrixPosition(v.matrixWorld),d.nearDistance.value=v.shadow.camera.near,d.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ux(i,e,t,n){let s={},r={};function o(v,w){let M=w.program;n.uniformBlockBinding(v,M,s[v.id])}function a(v,w){let M=s[v.id];M===void 0&&(x(v),M=l(v),s[v.id]=M,v.addEventListener("dispose",d));let A=w.program;n.updateUBOMapping(v,A);let b=e.render.frame;r[v.id]!==b&&(c(v),r[v.id]=b)}function l(v){let w=i.createBuffer(),M=v.__size,A=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,w),i.bufferData(i.UNIFORM_BUFFER,M,A),i.bindBuffer(i.UNIFORM_BUFFER,null),w}function c(v){let w=s[v.id],M=v.uniforms,A=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,w);for(let b=0,g=M.length;b<g;b++){let E=M[b];if(Array.isArray(E))for(let P=0,C=E.length;P<C;P++)h(E[P],b,P,A);else h(E,b,0,A)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,w,M,A){if(u(v,w,M,A)===!0){let b=v.__offset,g=v.value;if(Array.isArray(g)){let E=0;for(let P=0;P<g.length;P++){let C=g[P],O=_(C,!0);f(C,v.__data,E),E+=O.storage/Float32Array.BYTES_PER_ELEMENT}}else f(g,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,v.__data)}}function f(v,w,M){typeof v=="number"||typeof v=="boolean"?w[M]=v:v.isMatrix3?(w[M]=v.elements[0],w[M+1]=v.elements[1],w[M+2]=v.elements[2],w[M+3]=0,w[M+4]=v.elements[3],w[M+5]=v.elements[4],w[M+6]=v.elements[5],w[M+7]=0,w[M+8]=v.elements[6],w[M+9]=v.elements[7],w[M+10]=v.elements[8],w[M+11]=0):ArrayBuffer.isView(v)?w.set(v.subarray(0,w.length-M),M):v.toArray(w,M)}function u(v,w,M,A){let b=v.value,g=w+"_"+M;if(Array.isArray(b)){A[g]===void 0&&(A[g]=[]);let E=A[g],P=!1;for(let C=0;C<b.length;C++)p(b[C],E,C)===!0&&(P=!0);return P}return p(b,A,g)}function p(v,w,M){if(w[M]===void 0)return typeof v=="number"||typeof v=="boolean"?w[M]=v:ArrayBuffer.isView(v)?w[M]=v.slice():w[M]=v.clone(),!0;{let A=w[M];if(typeof v=="number"||typeof v=="boolean"){if(A!==v)return w[M]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(A.equals(v)===!1)return A.copy(v),!0}}return!1}function x(v){let w=v.uniforms,M=0,A=16;for(let g=0,E=w.length;g<E;g++){let P=Array.isArray(w[g])?w[g]:[w[g]];for(let C=0,O=P.length;C<O;C++){let B=P[C],D=Array.isArray(B.value)?B.value:[B.value],F=Array.isArray(w[g])||Array.isArray(B.value),H=M;for(let W=0,j=D.length;W<j;W++){let X=D[W],Q=_(X,F),ve=M%A,ye=ve%Q.boundary,qe=ve+ye;M+=ye,qe!==0&&A-qe<Q.storage&&(M+=A-qe),W===0&&(H=M),M+=Q.storage}let J=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new J((M-H)/Float32Array.BYTES_PER_ELEMENT),B.__offset=H}}let b=M%A;return b>0&&(M+=A-b),v.__size=M,v.__cache={},this}function _(v,w){let M={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(M.boundary=4,M.storage=4):v.isVector2?(M.boundary=8,M.storage=8):v.isVector3||v.isColor?(M.boundary=16,M.storage=12):v.isVector4?(M.boundary=16,M.storage=16):v.isMatrix3?(M.boundary=16,M.storage=48):v.isMatrix4?(M.boundary=16,M.storage=64):v.isTexture?Le("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(M.boundary=16,M.storage=v.byteLength):Le("WebGLRenderer: Unsupported uniform value type.",v),w===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function d(v){let w=v.target;w.removeEventListener("dispose",d),i.deleteBuffer(s[w.id]),delete s[w.id],delete r[w.id]}function m(){for(let v in s)i.deleteBuffer(s[v]);s={},r={}}return{bind:o,update:a,dispose:m}}var dx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),zn=null;function fx(){return zn===null&&(zn=new Zs(dx,16,16,_i,Ut),zn.name="DFG_LUT",zn.minFilter=$t,zn.magFilter=$t,zn.wrapS=Cn,zn.wrapT=Cn,zn.generateMipmaps=!1,zn.needsUpdate=!0),zn}var sl=class{constructor(e={}){let{canvas:t=Au(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:p=Yt}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=n.getContextAttributes().alpha}else x=o;let _=p,d=new Set([ba,Sa,ya]),m=new Set([Yt,bn,bs,Fi,xa,_a]),v=new Uint32Array(4),w=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,b=null,g=[],E=[],P=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,O=!1,B=null,D=null,F=null,H=null;this._outputColorSpace=Nt;let J=0,W=0,j=null,X=-1,Q=null,ve=new rt,ye=new rt,qe=null,Z=new Ae(0),me=0,be=t.width,Pe=t.height,ge=1,Ge=null,vt=null,De=new rt(0,0,be,Pe),nt=new rt(0,0,be,Pe),ct=!1,Je=new ci,Pt=new Vo,gt=!1,sn=!1,ht=new tt,fn=new I,Lt=new rt,Zt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},rn=!1;function on(){return j===null?ge:1}let U=n;function an(S,N){return t.getContext(S,N)}let ut,dt,oe,bt,Oe,ke,R,y,k,ee,K,se,ae,q,Y,re,Se,L,$,te,ie,he,de;try{let S={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",ze,!1),t.addEventListener("webglcontextrestored",we,!1),t.addEventListener("webglcontextcreationerror",fe,!1),U===null){let N="webgl2";if(U=an(N,S),U===null)throw an(N)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ue()}catch(S){throw t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),Ne("WebGLRenderer: "+S.message),S}function Ue(){ut=new Eg(U),ut.init(),ie=new ox(U,ut),dt=new fg(U,ut,e,ie),oe=new sx(U,ut),dt.reversedDepthBuffer&&u&&oe.buffers.depth.setReversed(!0),D=U.createFramebuffer(),F=U.createFramebuffer(),H=U.createFramebuffer(),bt=new Ag(U),Oe=new W0,ke=new rx(U,ut,oe,Oe,dt,ie,bt),R=new Mg(C),y=new wf(U),he=new ug(U,y),k=new Tg(U,y,bt,he),ee=new Cg(U,k,y,he,bt),L=new Rg(U,dt,ke),Y=new pg(Oe),K=new V0(C,R,ut,dt,he,Y),se=new hx(C,Oe),ae=new $0,q=new j0(ut),Se=new hg(C,R,oe,ee,x,l),re=new ix(C,ee,dt),de=new ux(U,bt,dt,oe),$=new dg(U,ut,bt),te=new wg(U,ut,bt),bt.programs=K.programs,C.capabilities=dt,C.extensions=ut,C.properties=Oe,C.renderLists=ae,C.shadowMap=re,C.state=oe,C.info=bt}_!==Yt&&(P=new Pg(_,t.width,t.height,a,s,r));let ne=new zc(C,U);this.xr=ne,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let S=ut.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=ut.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(S){S===void 0||S===ge||(ge=S,this.setSize(be,Pe,!1))},this.getSize=function(S){return S.set(be,Pe)},this.setSize=function(S,N,V=!0){if(ne.isPresenting){Le("WebGLRenderer: Can't change size while VR device is presenting.");return}be=S,Pe=N,t.width=Math.floor(S*ge),t.height=Math.floor(N*ge),V===!0&&(t.style.width=S+"px",t.style.height=N+"px"),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,S,N)},this.getDrawingBufferSize=function(S){return S.set(be*ge,Pe*ge).floor()},this.setDrawingBufferSize=function(S,N,V){be=S,Pe=N,ge=V,t.width=Math.floor(S*V),t.height=Math.floor(N*V),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,S,N)},this.setEffects=function(S){if(_===Yt){Ne("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let N=0;N<S.length;N++)if(S[N].isOutputPass===!0){Le("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(ve)},this.getViewport=function(S){return S.copy(De)},this.setViewport=function(S,N,V,G){S.isVector4?De.set(S.x,S.y,S.z,S.w):De.set(S,N,V,G),oe.viewport(ve.copy(De).multiplyScalar(on()).round())},this.getScissor=function(S){return S.copy(nt)},this.setScissor=function(S,N,V,G){S.isVector4?nt.set(S.x,S.y,S.z,S.w):nt.set(S,N,V,G),oe.scissor(ye.copy(nt).multiplyScalar(on()).round())},this.getScissorTest=function(){return ct},this.setScissorTest=function(S){oe.setScissorTest(ct=S)},this.setOpaqueSort=function(S){Ge=S},this.setTransparentSort=function(S){vt=S},this.getClearColor=function(S){return S.copy(Se.getClearColor())},this.setClearColor=function(){Se.setClearColor(...arguments)},this.getClearAlpha=function(){return Se.getClearAlpha()},this.setClearAlpha=function(){Se.setClearAlpha(...arguments)},this.clear=function(S=!0,N=!0,V=!0){let G=0;if(S){let z=!1;if(j!==null){let le=j.texture.format;z=d.has(le)}if(z){let le=j.texture.type,Me=m.has(le),ce=Se.getClearColor(),_e=Se.getClearAlpha(),Ce=ce.r,Fe=ce.g,Ze=ce.b;Me?(v[0]=Ce,v[1]=Fe,v[2]=Ze,v[3]=_e,U.clearBufferuiv(U.COLOR,0,v)):(w[0]=Ce,w[1]=Fe,w[2]=Ze,w[3]=_e,U.clearBufferiv(U.COLOR,0,w))}else G|=U.COLOR_BUFFER_BIT}N&&(G|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),V&&(G|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&U.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),B=S},this.dispose=function(){t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),P!==null&&P.dispose(),Se.dispose(),ae.dispose(),q.dispose(),ke.dispose(),Oe.dispose(),R.dispose(),ee.dispose(),k.dispose(),he.dispose(),de.dispose(),K.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",Jc),ne.removeEventListener("sessionend",Zc),Si.stop()};function ze(S){S.preventDefault(),Ec("WebGLRenderer: Context Lost."),O=!0}function we(){Ec("WebGLRenderer: Context Restored."),O=!1;let S=bt.autoReset,N=re.enabled,V=re.autoUpdate,G=re.needsUpdate,z=re.type;Ue(),bt.autoReset=S,re.enabled=N,re.autoUpdate=V,re.needsUpdate=G,re.type=z}function fe(S){Ne("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function He(S){let N=S.target;N.removeEventListener("dispose",He),yt(N)}function yt(S){pn(S),Oe.remove(S)}function pn(S){let N=Oe.get(S).programs;N!==void 0&&(N.forEach(function(V){K.releaseProgram(V)}),(S.isShaderMaterial||S.isNodeMaterial)&&K.releaseShaderCache(S))}this.renderBufferDirect=function(S,N,V,G,z,le){N===null&&(N=Zt);let Me=z.isMesh&&z.matrixWorld.determinantAffine()<0,ce=bd(S,N,V,G,z);oe.setMaterial(G,Me);let _e=V.index,Ce=1;if(G.wireframe===!0){if(_e=k.getWireframeAttribute(V),_e===void 0)return;Ce=2}let Fe=V.drawRange,Ze=V.attributes.position,Te=Fe.start*Ce,We=(Fe.start+Fe.count)*Ce;le!==null&&(Te=Math.max(Te,le.start*Ce),We=Math.min(We,(le.start+le.count)*Ce)),_e!==null?(Te=Math.max(Te,0),We=Math.min(We,_e.count)):Ze!=null&&(Te=Math.max(Te,0),We=Math.min(We,Ze.count));let xt=We-Te;if(xt<0||xt===1/0)return;he.setup(z,G,ce,V,_e);let st,it=$;if(_e!==null&&(st=y.get(_e),it=te,it.setIndex(st)),z.isMesh)G.wireframe===!0?(oe.setLineWidth(G.wireframeLinewidth*on()),it.setMode(U.LINES)):it.setMode(U.TRIANGLES);else if(z.isLine){let Ft=G.linewidth;Ft===void 0&&(Ft=1),oe.setLineWidth(Ft*on()),z.isLineSegments?it.setMode(U.LINES):z.isLineLoop?it.setMode(U.LINE_LOOP):it.setMode(U.LINE_STRIP)}else z.isPoints?it.setMode(U.POINTS):z.isSprite&&it.setMode(U.TRIANGLES);if(z.isBatchedMesh)if(ut.get("WEBGL_multi_draw"))it.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{let Ft=z._multiDrawStarts,Ee=z._multiDrawCounts,Wt=z._multiDrawCount,et=_e?y.get(_e).bytesPerElement:1,bi=Oe.get(G).currentProgram.getUniforms();for(let Bt=0;Bt<Wt;Bt++)bi.setValue(U,"_gl_DrawID",Bt),it.render(Ft[Bt]/et,Ee[Bt])}else if(z.isInstancedMesh)it.renderInstances(Te,xt,z.count);else if(V.isInstancedBufferGeometry){let Ft=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,Ee=Math.min(V.instanceCount,Ft);it.renderInstances(Te,xt,Ee)}else it.render(Te,xt)};function Yc(S,N,V,G){B!==null&&S.isNodeMaterial&&B.setObject(G,S),gt===!0&&Y.setState(S,V,!1),S.transparent===!0&&S.side===Ht&&S.forceSinglePass===!1?(S.side=Ot,S.needsUpdate=!0,Is(S,N,G),S.side=gi,S.needsUpdate=!0,Is(S,N,G),S.side=Ht):Is(S,N,G)}this.compile=function(S,N,V=null){V===null&&(V=S),B!==null&&B.renderStart(S,N,V),b=q.get(V),b.init(N),E.push(b),V.traverseVisible(function(z){z.isLight&&z.layers.test(N.layers)&&(b.pushLight(z),z.castShadow&&b.pushShadow(z))}),S!==V&&S.traverseVisible(function(z){z.isLight&&z.layers.test(N.layers)&&(b.pushLight(z),z.castShadow&&b.pushShadow(z))}),b.setupLights(),B!==null&&B.updateLights(b.state.lightsArray),sn=this.localClippingEnabled,gt=Y.init(this.clippingPlanes,sn),gt===!0&&Y.setGlobalState(this.clippingPlanes,N),B!==null&&re.render(b.state.shadowsArray,V,N);let G=new Set;return S.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;let le=z.material;if(le)if(Array.isArray(le))for(let Me=0;Me<le.length;Me++){let ce=le[Me];Yc(ce,V,N,z),G.add(ce)}else Yc(le,V,N,z),G.add(le)}),b=E.pop(),B!==null&&B.renderEnd(),G},this.compileAsync=function(S,N,V=null){let G=this.compile(S,N,V);return new Promise(z=>{function le(){if(G.forEach(function(Me){let _e=Oe.get(Me).currentProgram;(_e===void 0||_e.isReady())&&G.delete(Me)}),G.size===0){z(S);return}setTimeout(le,10)}ut.get("KHR_parallel_shader_compile")!==null?le():setTimeout(le,10)})};let _l=null;function yd(S){_l&&_l(S)}function Jc(){Si.stop()}function Zc(){Si.start()}let Si=new td;Si.setAnimationLoop(yd),typeof self<"u"&&Si.setContext(self),this.setAnimationLoop=function(S){_l=S,ne.setAnimationLoop(S),S===null?Si.stop():Si.start()},ne.addEventListener("sessionstart",Jc),ne.addEventListener("sessionend",Zc),this.render=function(S,N){if(N!==void 0&&N.isCamera!==!0){Ne("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(O===!0)return;B!==null&&B.renderStart(S,N);let V=ne.enabled===!0&&ne.isPresenting===!0,G=P!==null&&(j===null||V)&&P.begin(C,j);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(N),N=ne.getCamera()),S.isScene===!0&&S.onBeforeRender(C,S,N,j),b=q.get(S,E.length),b.init(N),b.state.textureUnits=ke.getTextureUnits(),E.push(b),ht.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),N.isArrayCamera?Pt.setFromArrayCamera(N):Je.setFromProjectionMatrix(ht,cn,N.reversedDepth),sn=this.localClippingEnabled,gt=Y.init(this.clippingPlanes,sn),A=ae.get(S,g.length),A.init(),g.push(A),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){let Me=C.xr.getDepthSensingMesh();Me!==null&&vl(Me,N,-1/0,C.sortObjects)}vl(S,N,0,C.sortObjects),A.finish(),B!==null&&B.updateLights(b.state.lightsArray),C.sortObjects===!0&&A.sort(Ge,vt),rn=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,rn&&Se.addToRenderList(A,S),this.info.autoReset===!0&&this.info.reset(),gt===!0&&Y.beginShadows();let z=b.state.shadowsArray;if(re.render(z,S,N),gt===!0&&Y.endShadows(),(G&&P.hasRenderPass())===!1){let Me=A.opaque,ce=A.transmissive;if(b.setupLights(),N.isArrayCamera){let _e=N.cameras;if(ce.length>0)for(let Ce=0,Fe=_e.length;Ce<Fe;Ce++){let Ze=_e[Ce];jc(Me,ce,S,Ze)}rn&&Se.render(S);for(let Ce=0,Fe=_e.length;Ce<Fe;Ce++){let Ze=_e[Ce];Kc(A,S,Ze,Ze.viewport)}}else ce.length>0&&jc(Me,ce,S,N),rn&&Se.render(S),Kc(A,S,N)}j!==null&&W===0&&(ke.updateMultisampleRenderTarget(j),ke.updateRenderTargetMipmap(j)),G&&P.end(C),S.isScene===!0&&S.onAfterRender(C,S,N),he.resetDefaultState(),X=-1,Q=null,E.pop(),E.length>0?(b=E[E.length-1],ke.setTextureUnits(b.state.textureUnits),gt===!0&&Y.setGlobalState(C.clippingPlanes,b.state.camera)):b=null,g.pop(),g.length>0?A=g[g.length-1]:A=null,B!==null&&B.renderEnd()};function vl(S,N,V,G){if(S.visible===!1)return;if(S.layers.test(N.layers)){if(S.isGroup)V=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(N);else if(S.isLight)b.pushLight(S),S.castShadow&&b.pushShadow(S);else if(S.isSprite){let Me=N.isArrayCamera?Pt:Je;if(!S.frustumCulled||S.intersectsFrustum(Me)){G&&Lt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(ht);let ce=ee.update(S),_e=S.material;_e.visible&&A.push(S,ce,_e,V,Lt.z,null,N)}}else if(S.isMesh||S.isLine||S.isPoints){let Me=N.isArrayCamera?Pt:Je;if(!S.frustumCulled||S.intersectsFrustum(Me)){let ce=ee.update(S),_e=S.material;if(G&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Lt.copy(S.boundingSphere.center)):(ce.boundingSphere===null&&ce.computeBoundingSphere(),Lt.copy(ce.boundingSphere.center)),Lt.applyMatrix4(S.matrixWorld).applyMatrix4(ht)),Array.isArray(_e)){let Ce=ce.groups;for(let Fe=0,Ze=Ce.length;Fe<Ze;Fe++){let Te=Ce[Fe],We=_e[Te.materialIndex];We&&We.visible&&A.push(S,ce,We,V,Lt.z,Te,N)}}else _e.visible&&A.push(S,ce,_e,V,Lt.z,null,N)}}}let le=S.children;for(let Me=0,ce=le.length;Me<ce;Me++)vl(le[Me],N,V,G)}function Kc(S,N,V,G){let{opaque:z,transmissive:le,transparent:Me}=S;b.setupLightsView(V),gt===!0&&Y.setGlobalState(C.clippingPlanes,V),G&&oe.viewport(ve.copy(G)),z.length>0&&Xr(z,N,V),le.length>0&&Xr(le,N,V),Me.length>0&&Xr(Me,N,V),oe.buffers.depth.setTest(!0),oe.buffers.depth.setMask(!0),oe.buffers.color.setMask(!0),oe.setPolygonOffset(!1)}function jc(S,N,V,G){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[G.id]===void 0){let Te=ut.has("EXT_color_buffer_half_float")||ut.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[G.id]=new Et(1,1,{generateMipmaps:!0,type:Te?Ut:Yt,minFilter:Ui,samples:Math.max(4,dt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Xe.workingColorSpace})}let le=b.state.transmissionRenderTarget[G.id],Me=G.viewport||ve;le.setSize(Me.z*C.transmissionResolutionScale,Me.w*C.transmissionResolutionScale);let ce=C.getRenderTarget(),_e=C.getActiveCubeFace(),Ce=C.getActiveMipmapLevel();C.setRenderTarget(le),C.getClearColor(Z),me=C.getClearAlpha(),me<1&&C.setClearColor(16777215,.5),C.clear(),rn&&Se.render(V);let Fe=C.toneMapping;C.toneMapping=kn;let Ze=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),b.setupLightsView(G),gt===!0&&Y.setGlobalState(C.clippingPlanes,G),Xr(S,V,G),ke.updateMultisampleRenderTarget(le),ke.updateRenderTargetMipmap(le),ut.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let We=0,xt=N.length;We<xt;We++){let st=N[We],{object:it,geometry:Ft,material:Ee,group:Wt}=st;if(Ee.side===Ht&&it.layers.test(G.layers)){let et=Ee.side;Ee.side=Ot,Ee.needsUpdate=!0,Qc(it,V,G,Ft,Ee,Wt),Ee.side=et,Ee.needsUpdate=!0,Te=!0}}Te===!0&&(ke.updateMultisampleRenderTarget(le),ke.updateRenderTargetMipmap(le))}C.setRenderTarget(ce,_e,Ce),C.setClearColor(Z,me),Ze!==void 0&&(G.viewport=Ze),C.toneMapping=Fe}function Xr(S,N,V){let G=N.isScene===!0?N.overrideMaterial:null;for(let z=0,le=S.length;z<le;z++){let Me=S[z],{object:ce,geometry:_e,group:Ce}=Me,Fe=Me.material;Fe.allowOverride===!0&&G!==null&&(Fe=G),ce.layers.test(V.layers)&&Qc(ce,N,V,_e,Fe,Ce)}}function Qc(S,N,V,G,z,le){B!==null&&z.isNodeMaterial&&B.setObject(S,z),S.onBeforeRender(C,N,V,G,z,le),S.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),z.onBeforeRender(C,N,V,G,S,le),z.transparent===!0&&z.side===Ht&&z.forceSinglePass===!1?(z.side=Ot,z.needsUpdate=!0,C.renderBufferDirect(V,N,G,z,S,le),z.side=gi,z.needsUpdate=!0,C.renderBufferDirect(V,N,G,z,S,le),z.side=Ht):C.renderBufferDirect(V,N,G,z,S,le),S.onAfterRender(C,N,V,G,z,le)}function eh(S){let N=0;for(let V of S)V.texture!==null&&N++;return N}function Is(S,N,V){N.isScene!==!0&&(N=Zt);let G=Oe.get(S),z=b.state.lights,le=b.state.shadowsArray,Me=z.state.version,ce=K.getParameters(S,z.state,le,N,V,b.state.lightProbeGridArray),_e=K.getProgramCacheKey(ce),Ce=G.programs;G.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?N.environment:null,G.fog=N.fog;let Fe=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;G.envMap=R.get(S.envMap||G.environment,Fe),G.envMapRotation=G.environment!==null&&S.envMap===null?N.environmentRotation:S.envMapRotation,Ce===void 0&&(S.addEventListener("dispose",He),Ce=new Map,G.programs=Ce,G.programVariants=new Map);let Ze=Ce.get(_e);if(Ze!==void 0){if(G.currentProgram===Ze&&G.lightsStateVersion===Me)return nh(S,ce),Ze}else ce.uniforms=K.getUniforms(S),B!==null&&S.isNodeMaterial&&B.build(S,V,ce),S.onBeforeCompile(ce,C),Ze=K.acquireProgram(ce,_e),Ce.set(_e,Ze),G.uniforms=ce.uniforms;let Te=G.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Te.clippingPlanes=Y.uniform),nh(S,ce),G.needsLights=Ed(S),G.lightsStateVersion=Me,G.needsLights&&(Te.ambientLightColor.value=z.state.ambient,Te.sunLights.value=z.state.sun,Te.sunLightShadows.value=z.state.sunShadow,Te.directionalLights.value=z.state.directional,Te.directionalLightShadows.value=z.state.directionalShadow,Te.spotLights.value=z.state.spot,Te.spotLightShadows.value=z.state.spotShadow,Te.rectAreaLights.value=z.state.rectArea,Te.ltc_1.value=z.state.rectAreaLTC1,Te.ltc_2.value=z.state.rectAreaLTC2,Te.pointLights.value=z.state.point,Te.pointLightShadows.value=z.state.pointShadow,Te.hemisphereLights.value=z.state.hemi,Te.sunShadowMatrix.value=z.state.sunShadowMatrix,Te.sunShadowCascade.value=z.state.sunShadowCascade,Te.directionalShadowMatrix.value=z.state.directionalShadowMatrix,Te.spotLightMatrix.value=z.state.spotLightMatrix,Te.spotLightMap.value=z.state.spotLightMap,Te.pointShadowMatrix.value=z.state.pointShadowMatrix),G.numLightProbeGrids=eh(b.state.lightProbeGridArray),G.currentProgram=Ze,G.uniformsList=null,Ze}function Sd(S,N,V,G,z){let le=Oe.get(S),Me=le.currentProgram.id+","+G+","+z,ce=le.programVariants.get(Me);return ce===void 0?(ce=Is(S,N,V),le.programVariants.set(Me,ce)):(le.currentProgram=ce,le.uniformsList=null,le.outputColorSpace=G,le.toneMapping=z),ce}function th(S){if(S.uniformsList===null){let N=S.currentProgram.getUniforms();S.uniformsList=Ms.seqWithValue(N.seq,S.uniforms)}return S.uniformsList}function nh(S,N){let V=Oe.get(S);V.outputColorSpace=N.outputColorSpace,V.batching=N.batching,V.batchingColor=N.batchingColor,V.instancing=N.instancing,V.instancingColor=N.instancingColor,V.instancingMorph=N.instancingMorph,V.skinning=N.skinning,V.morphTargets=N.morphTargets,V.morphNormals=N.morphNormals,V.morphColors=N.morphColors,V.morphTargetsCount=N.morphTargetsCount,V.numClippingPlanes=N.numClippingPlanes,V.numIntersection=N.numClipIntersection,V.vertexAlphas=N.vertexAlphas,V.vertexTangents=N.vertexTangents,V.toneMapping=N.toneMapping}function bd(S,N,V,G,z){N.isScene!==!0&&(N=Zt),ke.resetTextureUnits();let le=N.fog,Me=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?N.environment:null,ce=j===null?C.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:Xe.workingColorSpace,_e=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,Ce=R.get(G.envMap||Me,_e),Fe=G.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Ze=!!V.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Te=!!V.morphAttributes.position,We=!!V.morphAttributes.normal,xt=!!V.morphAttributes.color,st=kn;G.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(st=C.toneMapping);let it=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,Ft=it!==void 0?it.length:0,Ee=Oe.get(G),Wt=b.state.lights;if(gt===!0&&(sn===!0||S!==Q)){let at=S===Q&&G.id===X;Y.setState(G,S,at)}let et=!1,bi=!1;G.version===Ee.__version?Ee.needsLights&&Ee.lightsStateVersion!==Wt.state.version||z.isBatchedMesh&&Ee.batching===!1||!z.isBatchedMesh&&Ee.batching===!0||z.isBatchedMesh&&Ee.batchingColor===!0&&z._colorsTexture===null||z.isBatchedMesh&&Ee.batchingColor===!1&&z._colorsTexture!==null||z.isInstancedMesh&&Ee.instancing===!1||!z.isInstancedMesh&&Ee.instancing===!0||z.isSkinnedMesh&&Ee.skinning===!1||!z.isSkinnedMesh&&Ee.skinning===!0||z.isInstancedMesh&&Ee.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Ee.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&Ee.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&Ee.instancingMorph===!1&&z.morphTexture!==null||Ee.envMap!==Ce||G.fog===!0&&Ee.fog!==le||Ee.numClippingPlanes!==void 0&&(Ee.numClippingPlanes!==Y.numPlanes||Ee.numIntersection!==Y.numIntersection)||Ee.vertexAlphas!==Fe||Ee.vertexTangents!==Ze||Ee.morphTargets!==Te||Ee.morphNormals!==We||Ee.morphColors!==xt||Ee.morphTargetsCount!==Ft||Ee.numLightProbeGrids!==eh(b.state.lightProbeGridArray)?et=!0:(Ee.outputColorSpace!==ce||Ee.toneMapping!==st)&&(bi=!0):(et=!0,Ee.__version=G.version);let Bt=Ee.currentProgram;(et===!0||bi===!0)&&(Bt=bi===!0?Sd(G,N,z,ce,st):Is(G,N,z),B&&G.isNodeMaterial&&B.onUpdateProgram(G,Bt,Ee));let $r=!1,ii=!1,Mi=!1,Ke=Bt.getUniforms(),At=Ee.uniforms;if(oe.useProgram(Bt.program)&&($r=!0,ii=!0,Mi=!0),G.id!==X&&(X=G.id,ii=!0),$r||Q!==S){oe.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),Ke.setValue(U,"projectionMatrix",S.projectionMatrix),Ke.setValue(U,"viewMatrix",S.matrixWorldInverse);let Mt=Ke.map.cameraPosition;Mt!==void 0&&Mt.setValue(U,fn.setFromMatrixPosition(S.matrixWorld)),dt.logarithmicDepthBuffer&&Ke.setValue(U,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&Ke.setValue(U,"isOrthographic",S.isOrthographicCamera===!0),Q!==S&&(Q=S,ii=!0,Mi=!0)}if(Ee.needsLights&&(Wt.state.sunShadowMap.length>0&&Ke.setValue(U,"sunShadowMap",Wt.state.sunShadowMap,ke),Wt.state.directionalShadowMap.length>0&&Ke.setValue(U,"directionalShadowMap",Wt.state.directionalShadowMap,ke),Wt.state.spotShadowMap.length>0&&Ke.setValue(U,"spotShadowMap",Wt.state.spotShadowMap,ke),Wt.state.pointShadowMap.length>0&&Ke.setValue(U,"pointShadowMap",Wt.state.pointShadowMap,ke)),z.isSkinnedMesh){Ke.setOptional(U,z,"bindMatrix"),Ke.setOptional(U,z,"bindMatrixInverse");let at=z.skeleton;at&&(at.boneTexture===null&&at.computeBoneTexture(),Ke.setValue(U,"boneTexture",at.boneTexture,ke))}z.isBatchedMesh&&(Ke.setOptional(U,z,"batchingTexture"),Ke.setValue(U,"batchingTexture",z._matricesTexture,ke),Ke.setOptional(U,z,"batchingIdTexture"),Ke.setValue(U,"batchingIdTexture",z._indirectTexture,ke),Ke.setOptional(U,z,"batchingColorTexture"),z._colorsTexture!==null&&Ke.setValue(U,"batchingColorTexture",z._colorsTexture,ke));let mn=V.morphAttributes;if((mn.position!==void 0||mn.normal!==void 0||mn.color!==void 0)&&L.update(z,V,Bt),(ii||Ee.receiveShadow!==z.receiveShadow)&&(Ee.receiveShadow=z.receiveShadow,Ke.setValue(U,"receiveShadow",z.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&N.environment!==null&&(At.envMapIntensity.value=N.environmentIntensity),At.dfgLUT!==void 0&&(At.dfgLUT.value=fx()),ii){if(Ke.setValue(U,"toneMappingExposure",C.toneMappingExposure),Ee.needsLights&&Md(At,Mi),le&&G.fog===!0&&se.refreshFogUniforms(At,le),se.refreshMaterialUniforms(At,G,ge,Pe,b.state.transmissionRenderTarget[S.id]),Ee.needsLights&&Ee.numLightProbeGrids>0){let at=M,Mt=0;for(let Tn of b.state.lightProbeGridArray)Tn.texture!==null&&(at.textures[Mt]=Tn.texture,at.min[Mt]=Tn.boundingBox.min,at.max[Mt]=Tn.boundingBox.max,at.resolution[Mt]=Tn.resolution,at.intensity[Mt]=Tn.intensity,Mt++);for(let Tn in at)at[Tn].length=Mt;At.probesSH.value=at.textures,At.probesMin.value=at.min,At.probesMax.value=at.max,At.probesResolution.value=at.resolution,At.probesIntensity.value=at.intensity}Ms.upload(U,th(Ee),At,ke)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Ms.upload(U,th(Ee),At,ke),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&Ke.setValue(U,"center",z.center),Ke.setValue(U,"modelViewMatrix",z.modelViewMatrix),Ke.setValue(U,"normalMatrix",z.normalMatrix),Ke.setValue(U,"modelMatrix",z.matrixWorld),G.uniformsGroups!==void 0){let at=G.uniformsGroups;for(let Mt=0,Tn=at.length;Mt<Tn;Mt++){let sh=at[Mt];de.update(sh,Bt),de.bind(sh,Bt)}}return Bt}function Md(S,N){S.ambientLightColor.needsUpdate=N,S.sunLights.needsUpdate=N,S.sunLightShadows.needsUpdate=N,S.directionalLights.needsUpdate=N,S.directionalLightShadows.needsUpdate=N,S.pointLights.needsUpdate=N,S.pointLightShadows.needsUpdate=N,S.spotLights.needsUpdate=N,S.spotLightShadows.needsUpdate=N,S.rectAreaLights.needsUpdate=N,S.hemisphereLights.needsUpdate=N}function Ed(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return W},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(S,N,V){let G=Oe.get(S);G.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),Oe.get(S.texture).__webglTexture=N,Oe.get(S.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:V,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,N){let V=Oe.get(S);V.__webglFramebuffer=N,V.__useDefaultFramebuffer=N===void 0},this.setRenderTarget=function(S,N=0,V=0){j=S,J=N,W=V;let G=null,z=!1,le=!1;if(S){let ce=Oe.get(S);if(ce.__useDefaultFramebuffer!==void 0){oe.bindFramebuffer(U.FRAMEBUFFER,ce.__webglFramebuffer),ve.copy(S.viewport),ye.copy(S.scissor),qe=S.scissorTest,oe.viewport(ve),oe.scissor(ye),oe.setScissorTest(qe),X=-1;return}else if(ce.__webglFramebuffer===void 0)ke.setupRenderTarget(S);else if(ce.__hasExternalTextures)ke.rebindTextures(S,Oe.get(S.texture).__webglTexture,Oe.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Fe=S.depthTexture;if(ce.__boundDepthTexture!==Fe){if(Fe!==null&&Oe.has(Fe)&&(S.width!==Fe.image.width||S.height!==Fe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ke.setupDepthRenderbuffer(S)}}let _e=S.texture;(_e.isData3DTexture||_e.isDataArrayTexture||_e.isCompressedArrayTexture)&&(le=!0);let Ce=Oe.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ce[N])?G=Ce[N][V]:G=Ce[N],z=!0):S.samples>0&&ke.useMultisampledRTT(S)===!1?G=Oe.get(S).__webglMultisampledFramebuffer:Array.isArray(Ce)?G=Ce[V]:G=Ce,ve.copy(S.viewport),ye.copy(S.scissor),qe=S.scissorTest}else ve.copy(De).multiplyScalar(ge).round(),ye.copy(nt).multiplyScalar(ge).round(),qe=ct;if(V!==0&&(G=D),oe.bindFramebuffer(U.FRAMEBUFFER,G)&&oe.drawBuffers(S,G),oe.viewport(ve),oe.scissor(ye),oe.setScissorTest(qe),z){let ce=Oe.get(S.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+N,ce.__webglTexture,V)}else if(le){let ce=N;for(let _e=0;_e<S.textures.length;_e++){let Ce=Oe.get(S.textures[_e]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+_e,Ce.__webglTexture,V,ce)}}else if(S!==null&&V!==0){let ce=Oe.get(S.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,ce.__webglTexture,V)}X=-1};function ih(S){let N=Oe.get(S);return(N.__readFormat!==S.format||N.__readType!==S.type)&&(N.__readFormat=S.format,N.__readType=S.type,N.__formatReadable=dt.textureFormatReadable(S.format),N.__typeReadable=dt.textureTypeReadable(S.type)),N}this.readRenderTargetPixels=function(S,N,V,G,z,le,Me,ce=0){if(!(S&&S.isWebGLRenderTarget)){Ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _e=Oe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Me!==void 0&&(_e=_e[Me]),Array.isArray(_e)&&(_e=_e[0]),_e){let Ce=oe.getBoundFramebuffer(U.READ_FRAMEBUFFER);oe.bindFramebuffer(U.READ_FRAMEBUFFER,_e);try{let Fe=S.textures[ce],Ze=Fe.format,Te=Fe.type;S.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+ce);let We=ih(Fe);if(We.__formatReadable===!1){Ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(We.__typeReadable===!1){Ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=S.width-G&&V>=0&&V<=S.height-z&&U.readPixels(N,V,G,z,ie.convert(Ze),ie.convert(Te),le)}finally{oe.bindFramebuffer(U.READ_FRAMEBUFFER,Ce)}}},this.readRenderTargetPixelsAsync=async function(S,N,V,G,z,le,Me,ce=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _e=Oe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Me!==void 0&&(_e=_e[Me]),Array.isArray(_e)&&(_e=_e[0]),_e)if(N>=0&&N<=S.width-G&&V>=0&&V<=S.height-z){let Ce=oe.getBoundFramebuffer(U.READ_FRAMEBUFFER);oe.bindFramebuffer(U.READ_FRAMEBUFFER,_e);let Fe=S.textures[ce],Ze=Fe.format,Te=Fe.type;S.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+ce);let We=ih(Fe);if(We.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(We.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let xt=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,xt),U.bufferData(U.PIXEL_PACK_BUFFER,le.byteLength,U.STREAM_READ),U.readPixels(N,V,G,z,ie.convert(Ze),ie.convert(Te),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),oe.bindFramebuffer(U.READ_FRAMEBUFFER,Ce);let st=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Cu(U,st,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,xt),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,le),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(xt),U.deleteSync(st),le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,N=null,V=0){let G=Math.pow(2,-V),z=Math.floor(S.image.width*G),le=Math.floor(S.image.height*G),Me=N!==null?N.x:0,ce=N!==null?N.y:0;ke.setTexture2D(S,0),oe.activeTexture(U.TEXTURE0),U.copyTexSubImage2D(U.TEXTURE_2D,V,0,0,Me,ce,z,le),oe.unbindTexture()},this.copyTextureToTexture=function(S,N,V=null,G=null,z=0,le=0){let Me,ce,_e,Ce,Fe,Ze,Te,We,xt,st=S.isCompressedTexture?S.mipmaps[le]:S.image;if(V!==null)Me=V.max.x-V.min.x,ce=V.max.y-V.min.y,_e=V.isBox3?V.max.z-V.min.z:1,Ce=V.min.x,Fe=V.min.y,Ze=V.isBox3?V.min.z:0;else{let Ke=Math.pow(2,-z);Me=Math.floor(S.width*Ke),ce=Math.floor(S.height*Ke),S.isDataArrayTexture?_e=st.depth:S.isData3DTexture?_e=Math.floor(st.depth*Ke):_e=1,Ce=0,Fe=0,Ze=0}G!==null?(Te=G.x,We=G.y,xt=G.z):(Te=0,We=0,xt=0);let it=ie.convert(N.format),Ft=ie.convert(N.type),Ee;N.isData3DTexture?(ke.setTexture3D(N,0),Ee=U.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(ke.setTexture2DArray(N,0),Ee=U.TEXTURE_2D_ARRAY):(ke.setTexture2D(N,0),Ee=U.TEXTURE_2D),oe.activeTexture(U.TEXTURE0),oe.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,N.flipY),oe.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),oe.pixelStorei(U.UNPACK_ALIGNMENT,N.unpackAlignment);let Wt=oe.getParameter(U.UNPACK_ROW_LENGTH),et=oe.getParameter(U.UNPACK_IMAGE_HEIGHT),bi=oe.getParameter(U.UNPACK_SKIP_PIXELS),Bt=oe.getParameter(U.UNPACK_SKIP_ROWS),$r=oe.getParameter(U.UNPACK_SKIP_IMAGES);oe.pixelStorei(U.UNPACK_ROW_LENGTH,st.width),oe.pixelStorei(U.UNPACK_IMAGE_HEIGHT,st.height),oe.pixelStorei(U.UNPACK_SKIP_PIXELS,Ce),oe.pixelStorei(U.UNPACK_SKIP_ROWS,Fe),oe.pixelStorei(U.UNPACK_SKIP_IMAGES,Ze);let ii=S.isDataArrayTexture||S.isData3DTexture,Mi=N.isDataArrayTexture||N.isData3DTexture;if(S.isDepthTexture){let Ke=Oe.get(S),At=Oe.get(N),mn=Oe.get(Ke.__renderTarget),at=Oe.get(At.__renderTarget);oe.bindFramebuffer(U.READ_FRAMEBUFFER,mn.__webglFramebuffer),oe.bindFramebuffer(U.DRAW_FRAMEBUFFER,at.__webglFramebuffer);for(let Mt=0;Mt<_e;Mt++)ii&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Oe.get(S).__webglTexture,z,Ze+Mt),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Oe.get(N).__webglTexture,le,xt+Mt)),U.blitFramebuffer(Ce,Fe,Ce+Me,Fe+ce,Te,We,Te+Me,We+ce,U.DEPTH_BUFFER_BIT,U.NEAREST);oe.bindFramebuffer(U.READ_FRAMEBUFFER,null),oe.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(z!==0||S.isRenderTargetTexture||Oe.has(S)){let Ke=Oe.get(S),At=Oe.get(N);oe.bindFramebuffer(U.READ_FRAMEBUFFER,F),oe.bindFramebuffer(U.DRAW_FRAMEBUFFER,H);for(let mn=0;mn<_e;mn++)ii?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ke.__webglTexture,z,Ze+mn):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ke.__webglTexture,z),Mi?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,At.__webglTexture,le,xt+mn):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,At.__webglTexture,le),z!==0?U.blitFramebuffer(Ce,Fe,Ce+Me,Fe+ce,Te,We,Te+Me,We+ce,U.COLOR_BUFFER_BIT,U.NEAREST):Mi?U.copyTexSubImage3D(Ee,le,Te,We,xt+mn,Ce,Fe,Me,ce):U.copyTexSubImage2D(Ee,le,Te,We,Ce,Fe,Me,ce);oe.bindFramebuffer(U.READ_FRAMEBUFFER,null),oe.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else Mi?S.isDataTexture||S.isData3DTexture?U.texSubImage3D(Ee,le,Te,We,xt,Me,ce,_e,it,Ft,st.data):N.isCompressedArrayTexture?U.compressedTexSubImage3D(Ee,le,Te,We,xt,st.width,st.height,_e,it,st.data):U.texSubImage3D(Ee,le,Te,We,xt,Me,ce,_e,it,Ft,st):S.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,le,Te,We,Me,ce,it,Ft,st.data):S.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,le,Te,We,st.width,st.height,it,st.data):U.texSubImage2D(U.TEXTURE_2D,le,Te,We,Me,ce,it,Ft,st);oe.pixelStorei(U.UNPACK_ROW_LENGTH,Wt),oe.pixelStorei(U.UNPACK_IMAGE_HEIGHT,et),oe.pixelStorei(U.UNPACK_SKIP_PIXELS,bi),oe.pixelStorei(U.UNPACK_SKIP_ROWS,Bt),oe.pixelStorei(U.UNPACK_SKIP_IMAGES,$r),le===0&&N.generateMipmaps===!0&&N.mipmapsAutoUpdate===!0&&U.generateMipmap(Ee),oe.unbindTexture()},this.initRenderTarget=function(S){Oe.get(S).__webglFramebuffer===void 0&&ke.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?ke.setTextureCube(S,0):S.isData3DTexture?ke.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?ke.setTexture2DArray(S,0):ke.setTexture2D(S,0),oe.unbindTexture()},this.resetState=function(){J=0,W=0,j=null,oe.reset(),he.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Xe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Xe._getUnpackColorSpace()}};var As={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var nn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},mx=new Ni(-1,1,1,-1,0,1),Hc=class extends pt{constructor(){super(),this.setAttribute("position",new Ye([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Ye([0,2,0,0,2,0],2))}},gx=new Hc,vi=class{constructor(e){this._mesh=new xe(gx,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,mx)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var al=class extends nn{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof It?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ei.clone(e.uniforms),this.material=new It({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new vi(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Ur=class extends nn{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},ll=class extends nn{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var cl=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new ue);this._width=n.width,this._height=n.height,t=new Et(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Ut}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new al(As),this.copyPass.material.blending=Kn,this.timer=new fr}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),o.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Ur!==void 0&&(o instanceof Ur?n=!0:o instanceof ll&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new ue);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var hl=class extends nn{constructor(e,t,n=null,s=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Ae}render(e,t,n){let s=e.autoClear;e.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=s}};var dd={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ae(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Rs=class i extends nn{constructor(e,t=1,n,s){super(),this.strength=t,this.radius=n,this.threshold=s,this.resolution=e!==void 0?new ue(e.x,e.y):new ue(256,256),this.clearColor=new Ae(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Et(r,o,{type:Ut,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let f=new Et(r,o,{type:Ut,depthBuffer:!1});f.texture.name="UnrealBloomPass.h"+h,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);let u=new Et(r,o,{type:Ut,depthBuffer:!1});u.texture.name="UnrealBloomPass.v"+h,u.texture.generateMipmaps=!1,this.renderTargetsVertical.push(u),r=Math.round(r/2),o=Math.round(o/2)}let a=dd;this.highPassUniforms=ei.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new It({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new ue(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=ei.clone(As.uniforms),this.blendMaterial=new It({uniforms:this.copyUniforms,vertexShader:As.vertexShader,fragmentShader:As.fragmentShader,premultipliedAlpha:!0,blending:un,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Ae,this._oldClearAlpha=1,this._basic=new mt,this._fsQuad=new vi(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new ue(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(e,t,n,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(n*n))/n);let s=[],r=[];for(let o=1;o<e;o+=2){let a=t[o],l=o+1<e?t[o+1]:0,c=a+l;s.push((o*a+(o+1)*l)/c),r.push(c)}return new It({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new ue(.5,.5)},direction:{value:new ue(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new It({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Rs.BlurDirectionX=new ue(1,0);Rs.BlurDirectionY=new ue(0,1);var Fr={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var ul=class extends nn{constructor(){super(),this.isOutputPass=!0,this.uniforms=ei.clone(Fr.uniforms),this.material=new gs({name:Fr.name,uniforms:this.uniforms,vertexShader:Fr.vertexShader,fragmentShader:Fr.fragmentShader}),this._fsQuad=new vi(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Xe.getTransfer(this._outputColorSpace)===je&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===xr?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===_r?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===vr?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Oi?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Sr?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===br?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===yr&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var dl=class extends Ii{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new Ct;e.deleteAttribute("uv");let t=new Qe({side:Ot}),n=new Qe,s=new mi(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new xe(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new js(e,n,6),a=new Rt;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let l=new xe(e,Cs(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new xe(e,Cs(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new xe(e,Cs(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let f=new xe(e,Cs(43));f.position.set(-.462,8.89,14.52),f.scale.set(4.38,5.441,.088),this.add(f);let u=new xe(e,Cs(20));u.position.set(3.235,11.486,-12.541),u.scale.set(2.5,2,.1),this.add(u);let p=new xe(e,Cs(100));p.position.set(0,20,0),p.scale.set(1,.1,1),this.add(p)}dispose(){super.dispose();let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Cs(i){return new lr({color:0,emissive:16777215,emissiveIntensity:i})}var xx={cisco:58879,junos:1096065,huawei:16096779,mikrotik:3718648};function _x(){let e=document.createElement("canvas");e.width=1024,e.height=1024;let t=e.getContext("2d"),n=document.createElement("canvas");n.width=1024,n.height=1024;let s=n.getContext("2d");t.fillStyle="#08101d",t.fillRect(0,0,1024,1024),s.fillStyle="#707070",s.fillRect(0,0,1024,1024);for(let h=0;h<420;h++){let f=Math.random()*1024;t.fillStyle=`rgba(148, 185, 225, ${.015+Math.random()*.025})`,t.fillRect(0,f,1024,1)}let r=48,o=r*1.5,a=r*Math.sqrt(3);for(let h=-1;h<1024/a+2;h++)for(let f=-1;f<1024/o+2;f++){let u=f*o,p=h*a+(f%2?a*.5:0),x=(d,m)=>{d.beginPath();for(let v=0;v<6;v++){let w=Math.PI/3*v,M=u+Math.cos(w)*m,A=p+Math.sin(w)*m;v===0?d.moveTo(M,A):d.lineTo(M,A)}d.closePath()};x(t,r-3);let _=(h*7+f*13&3)*3;t.fillStyle=`rgb(${10+_}, ${19+_}, ${34+_})`,t.fill(),x(t,r-1),t.strokeStyle="#03060c",t.lineWidth=3.2,t.stroke(),x(t,r-5),t.strokeStyle="rgba(0, 229, 255, 0.14)",t.lineWidth=1,t.stroke(),(h+f*3)%5===0&&(x(t,r-14),t.strokeStyle="rgba(0, 229, 255, 0.28)",t.lineWidth=1.4,t.stroke(),t.fillStyle="rgba(0, 229, 255, 0.5)",t.beginPath(),t.arc(u,p,2.5,0,Math.PI*2),t.fill()),x(s,r-3),s.fillStyle="#686868",s.fill(),x(s,r-1),s.strokeStyle="#d4d4d4",s.lineWidth=3,s.stroke()}let l=new Jn(e);l.wrapS=l.wrapT=Ci,l.repeat.set(5,5),l.colorSpace=Nt,l.anisotropy=8;let c=new Jn(n);return c.wrapS=c.wrapT=Ci,c.repeat.set(5,5),{map:l,roughnessMap:c}}function vx(i=58879,e=!1){let s=document.createElement("canvas");s.width=256,s.height=512;let r=s.getContext("2d"),o="#"+i.toString(16).padStart(6,"0");r.fillStyle="#070c16",r.fillRect(0,0,256,512),r.strokeStyle="#1b2b44",r.lineWidth=8,r.strokeRect(4,4,248,504);for(let l=0;l<10;l++){let c=18+l*48;r.fillStyle="#0e1728",r.fillRect(16,c,224,40),r.strokeStyle="#1e304d",r.lineWidth=1.5,r.strokeRect(16,c,224,40),r.fillStyle="#04080f";for(let h=26;h<126;h+=8)r.fillRect(h,c+8,4,24);for(let h=136;h<196;h+=14)r.fillStyle="#03060c",r.fillRect(h,c+11,10,18),r.fillStyle=e?"#ff2e4c":l%3===0?o:"#10b981",r.fillRect(h+2,c+7,6,3);r.fillStyle=e?"#ff2e4c":o,r.fillRect(212,c+10,14,6),r.fillStyle=e?"#f59e0b":l%2===0?"#10b981":"#00e5ff",r.fillRect(212,c+22,14,6)}let a=new Jn(s);return a.colorSpace=Nt,a}function yx(){let t=document.createElement("canvas");t.width=1024,t.height=512;let n=t.getContext("2d"),s=n.createLinearGradient(0,0,0,512);s.addColorStop(0,"#040b18"),s.addColorStop(.5,"#07172e"),s.addColorStop(1,"#040b18"),n.fillStyle=s,n.fillRect(0,0,1024,512),n.strokeStyle="rgba(0, 229, 255, 0.16)",n.lineWidth=1;for(let l=0;l<=1024;l+=32)n.beginPath(),n.moveTo(l,0),n.lineTo(l,512),n.stroke();for(let l=0;l<=512;l+=32)n.beginPath(),n.moveTo(0,l),n.lineTo(1024,l),n.stroke();let r=[[180,160,110,65],[270,210,75,55],[295,330,65,90],[510,155,95,55],[530,285,78,92],[690,180,145,72],[775,290,82,55],[840,365,62,42]];for(let[l,c,h,f]of r){let u=n.createRadialGradient(l,c,10,l,c,Math.max(h,f));u.addColorStop(0,"rgba(14, 165, 233, 0.42)"),u.addColorStop(.7,"rgba(0, 229, 255, 0.18)"),u.addColorStop(1,"rgba(0, 229, 255, 0)"),n.fillStyle=u,n.beginPath(),n.ellipse(l,c,h,f,.15,0,Math.PI*2),n.fill()}let o=[[220,175,490,155],[295,290,520,275],[560,165,730,185],[760,240,845,355]];n.strokeStyle="rgba(0, 229, 255, 0.65)",n.lineWidth=2;for(let[l,c,h,f]of o)n.beginPath(),n.moveTo(l,c),n.quadraticCurveTo((l+h)*.5,Math.min(c,f)-42,h,f),n.stroke();let a=new Jn(t);return a.colorSpace=Nt,a}function Sx(){let e=document.createElement("canvas");e.width=128,e.height=128;let t=e.getContext("2d"),n=t.createRadialGradient(128/2,128/2,2,128/2,128/2,128/2);return n.addColorStop(0,"rgba(255,255,255,1)"),n.addColorStop(.25,"rgba(255,255,255,0.75)"),n.addColorStop(.6,"rgba(255,255,255,0.18)"),n.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=n,t.fillRect(0,0,128,128),new Jn(e)}var fl=class{constructor(e,t,n,s={}){this.canvas=e,this.labelLayer=t,this.radarCanvas=n,this.radarCtx=n?n.getContext("2d"):null,this.cb=s,this.sim=null,this.mission=null,this.selectedRid=null,this.flowSpecActive=!1,this.bloomStrength=.42,this.camMode="3rd",this.orbitYaw=.24,this.orbitPitch=.31,this.orbitDist=14.2,this.orbitalZoom=29,this.dragging=!1,this.dragMoved=!1,this.lastMouse={x:0,y:0},this.keys=new Set,this.shakeTime=0,this.shakeAmp=0,this.player={pos:new I(0,0,10.6),vel:new I,yaw:Math.PI,vy:0,onGround:!0,jumpsLeft:2,target:null,stride:0,boosting:!1,tetherTimer:0,tetherEnd:new I,carryingCable:null,blasterCooldown:0,empCooldown:0},this.clock=new mr,this.elapsed=0,this.routerNodes=new Map,this.linkMeshes=[],this.packets=[],this.dataCores=[],this.drones=[],this.bolts=[],this.jumpPads=[],this.particles=[],this.shockwaves=[],this.labelEls=new Map,this.cableLabelEls=new Map,this.nearestRouter=null,this.nearestBrokenCable=null,this.collectedCoreIds=new Set,this.droneRespawnTimer=2.5,this.initRenderer(),this.initEnvironment(),this.initJumpPads(),this.initPlayer(),this.initWaypointAndTether(),this.initEvents(),this.animate()}initRenderer(){this.scene=new Ii,this.scene.background=new Ae(132623),this.scene.fog=new $s(198676,.0085);let e=window.innerWidth,t=window.innerHeight;this.camera=new zt(52,e/t,.15,280),this.camera.position.set(0,10,22),this.renderer=new sl({canvas:this.canvas,antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.setSize(e,t,!1),this.renderer.toneMapping=Oi,this.renderer.toneMappingExposure=.98,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=fa;try{let n=new Es(this.renderer),s=n.fromScene(new dl,.04).texture;this.scene.environment=s,this.scene.environmentIntensity=.32,n.dispose()}catch{}try{this.composer=new cl(this.renderer),this.composer.addPass(new hl(this.scene,this.camera)),this.bloomPass=new Rs(new ue(e,t),this.bloomStrength,.42,.88),this.composer.addPass(this.bloomPass),this.composer.addPass(new ul)}catch{this.composer=null,this.bloomPass=null}this.glowTex=Sx(),this.raycaster=new pr,this.ndc=new ue}initEnvironment(){let e=new hr(5417192,462879,.65);this.scene.add(e);let t=new _s(13363455,1.15);t.position.set(18,28,16),t.castShadow=!0,t.shadow.mapSize.set(2048,2048),t.shadow.camera.left=-26,t.shadow.camera.right=26,t.shadow.camera.top=26,t.shadow.camera.bottom=-26,t.shadow.bias=-4e-4,this.scene.add(t);let n=new _s(959977,.72);n.position.set(-22,12,-18),this.scene.add(n);let s=2200,r=new Float32Array(s*3),o=new Float32Array(s*3),a=[new Ae(16777215),new Ae(10217727),new Ae(3718648),new Ae(16639626)];for(let b=0;b<s;b++){let g=75+Math.random()*140,E=Math.random()*Math.PI*2,P=Math.acos(2*Math.random()-1);r[b*3]=g*Math.sin(P)*Math.cos(E),r[b*3+1]=g*Math.cos(P),r[b*3+2]=g*Math.sin(P)*Math.sin(E);let C=a[b%a.length];o[b*3]=C.r,o[b*3+1]=C.g,o[b*3+2]=C.b}let l=new pt;l.setAttribute("position",new Xt(r,3)),l.setAttribute("color",new Xt(o,3)),this.stars=new fs(l,new Li({size:.75,map:this.glowTex,vertexColors:!0,transparent:!0,opacity:.9,depthWrite:!1,blending:un})),this.scene.add(this.stars),this.planetGroup=new _t,this.planetGroup.position.set(0,-25.5,-4);let c=yx(),h=new xe(new Bn(18.5,48,36),new Qe({map:c,emissiveMap:c,emissive:new Ae(1474744),emissiveIntensity:.75,roughness:.65,metalness:.2}));this.planetGroup.add(h),this.planetCage=new xe(new ms(19.3,2),new mt({color:58879,wireframe:!0,transparent:!0,opacity:.14})),this.planetGroup.add(this.planetCage);let f=new xe(new Dt(23.2,.08,12,120),new mt({color:58879,transparent:!0,opacity:.45}));f.rotation.x=Math.PI*.48,f.rotation.y=.15,this.planetGroup.add(f),this.scene.add(this.planetGroup);let{map:u,roughnessMap:p}=_x();this.deckGroup=new _t;let x=new xe(new Qt(20.5,21.8,.9,8),new Qe({map:u,roughnessMap:p,roughness:.62,metalness:.62}));x.position.y=-.45,x.receiveShadow=!0,this.deckMesh=x,this.deckGroup.add(x);let _=new xe(new Dt(20.5,.11,12,8),new Qe({color:58879,emissive:58879,emissiveIntensity:1.45,roughness:.25,metalness:.8}));_.rotation.x=Math.PI/2,_.rotation.z=Math.PI/8,_.position.y=.03,this.deckGroup.add(_);let d=new xe(new Qt(18.5,9.5,3.2,8),new Qe({color:726052,roughness:.55,metalness:.85}));d.position.y=-2.5,this.deckGroup.add(d),this.pylonRings=[];let m=new Qe({color:1451066,metalness:.85,roughness:.35}),v=new Qe({color:58879,emissive:58879,emissiveIntensity:1.4});for(let b=0;b<4;b++){let g=Math.PI/2*b+Math.PI/4,E=new _t;E.position.set(Math.cos(g)*18.2,0,Math.sin(g)*18.2),E.lookAt(0,0,0);let P=new xe(new Ct(.9,6.2,.9),m);P.position.y=3.1,P.castShadow=!0,E.add(P);let C=new xe(new Ct(.18,5.4,.96),v);C.position.y=3.1,E.add(C);let O=new xe(new Dt(1.15,.055,10,32),new mt({color:58879,transparent:!0,opacity:.72}));O.position.y=6.7,E.add(O),this.pylonRings.push(O),this.deckGroup.add(E)}let w=180,M=new Float32Array(w*3);for(let b=0;b<w;b++){let g=Math.random()*Math.PI*2,E=2+Math.random()*18;M[b*3]=Math.cos(g)*E,M[b*3+1]=.5+Math.random()*7.5,M[b*3+2]=Math.sin(g)*E}let A=new pt;A.setAttribute("position",new Xt(M,3)),this.motes=new fs(A,new Li({size:.22,map:this.glowTex,color:3718648,transparent:!0,opacity:.55,depthWrite:!1,blending:un})),this.scene.add(this.motes),this.scene.add(this.deckGroup),this.topoGroup=new _t,this.scene.add(this.topoGroup),this.fxGroup=new _t,this.scene.add(this.fxGroup)}initJumpPads(){let e=[new I(-13.8,.06,0),new I(13.8,.06,0),new I(0,.06,14.2),new I(0,.06,-13.6)];for(let t of e){let n=new _t;n.position.copy(t);let s=new xe(new Qt(1.15,1.3,.14,16),new Qe({color:991030,metalness:.85,roughness:.3})),r=new xe(new Dt(.95,.07,8,28),new Qe({color:61695,emissive:58879,emissiveIntensity:2}));r.rotation.x=Math.PI/2,r.position.y=.09;let o=new xe(new ui(.35,.55,18),new mt({color:3718648,side:Ht,transparent:!0,opacity:.75}));o.rotation.x=-Math.PI/2,o.position.y=.25,n.add(s,r,o),this.deckGroup.add(n),this.jumpPads.push({pos:t,inner:o,cooldown:0})}}initPlayer(){let e=new _t,t=new Qe({color:7050173,metalness:.65,roughness:.36}),n=new Qe({color:923689,metalness:.8,roughness:.42}),s=new Qe({color:61695,emissive:58879,emissiveIntensity:1.75,roughness:.15}),r=x=>{let _=new _t;_.position.set(x,.92,0);let d=new xe(new ps(.14,.32,6,12),n);d.position.y=-.22,d.castShadow=!0,_.add(d);let m=new xe(new Ct(.24,.46,.26),t);m.position.y=-.6,m.castShadow=!0,_.add(m);let v=new xe(new Ct(.26,.09,.34),s);return v.position.set(0,-.84,.04),_.add(v),_};this.legL=r(-.2),this.legR=r(.2),e.add(this.legL,this.legR);let o=new xe(new Qt(.34,.25,.76,8),t);o.position.y=1.32,o.castShadow=!0,e.add(o);let a=new xe(new Ct(.54,.42,.34),n);a.position.set(0,1.4,.07),e.add(a);let l=new xe(new Fn(.11,0),s);l.position.set(0,1.42,.25),e.add(l);let c=new xe(new Ct(.46,.56,.26),n);c.position.set(0,1.4,-.28),c.castShadow=!0,e.add(c),this.thrusterFlames=[];for(let x of[-.14,.14]){let _=new xe(new Qt(.07,.1,.2,8),n);_.position.set(x,1.08,-.3),e.add(_);let d=new xe(new ir(.085,.52,8),new mt({color:61695,transparent:!0,opacity:.85}));d.rotation.x=Math.PI,d.position.set(x,.82,-.3),e.add(d),this.thrusterFlames.push(d)}let h=(x,_)=>{let d=new _t;d.position.set(x,1.62,0),d.add(new xe(new Bn(.17,10,10),t));let m=new xe(new ps(.1,.44,6,10),n);if(m.position.y=-.32,m.castShadow=!0,d.add(m),_){let v=new xe(new Dt(.13,.03,8,18),s);v.rotation.x=Math.PI/2,v.position.y=-.54,d.add(v)}return d};this.armL=h(-.46,!1),this.armR=h(.46,!0),e.add(this.armL,this.armR);let f=new xe(new Bn(.25,16,14),t);f.position.y=1.96,f.scale.set(.96,1.04,1.05),f.castShadow=!0,e.add(f);let u=new xe(new Ct(.34,.14,.18),s);u.position.set(0,1.97,.18),e.add(u);let p=new xe(new ui(.42,.56,24),new mt({color:58879,side:Ht,transparent:!0,opacity:.65}));p.rotation.x=-Math.PI/2,p.position.y=.04,e.add(p),this.playerLight=new mi(58879,1.6,8),this.playerLight.position.set(0,1.7,.4),e.add(this.playerLight),e.position.copy(this.player.pos),this.playerGroup=e,this.scene.add(e)}initWaypointAndTether(){this.waypoint=new xe(new ui(.35,.55,24),new mt({color:58879,side:Ht,transparent:!0,opacity:0})),this.waypoint.rotation.x=-Math.PI/2,this.waypoint.position.y=.06,this.scene.add(this.waypoint);let e=new Qt(.075,.075,1,8,1,!0);e.translate(0,.5,0),e.rotateX(Math.PI/2),this.tetherBeam=new xe(e,new mt({color:61695,transparent:!0,opacity:0,blending:un})),this.tetherBeam.visible=!1,this.scene.add(this.tetherBeam),this.carryLineGeo=new pt,this.carryLine=new Qs(this.carryLineGeo,new ds({color:16498468,linewidth:2})),this.carryLine.visible=!1,this.scene.add(this.carryLine)}initEvents(){window.addEventListener("resize",()=>this.onResize()),window.addEventListener("keydown",e=>{if(e.target&&["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName))return;let t=e.key.toLowerCase();this.keys.add(t),t===" "&&this.player.jumpsLeft>0&&(e.preventDefault(),this.player.vy=this.player.onGround?8.8:9.4,this.player.onGround=!1,this.player.jumpsLeft-=1,this.cb.onJetJump?.(),this.spawnBurst(this.player.pos.clone().add(new I(0,.4,0)),61695,14)),t==="c"&&this.cycleCamera(),t==="q"&&this.firePlasmaPulse(),t==="e"&&this.nearestRouter&&this.cb.onInteractRouter?.(this.nearestRouter.id),t==="f"&&this.handleFiberActionKey()}),window.addEventListener("keyup",e=>this.keys.delete(e.key.toLowerCase())),this.canvas.addEventListener("pointerdown",e=>{this.dragging=!0,this.dragMoved=!1,this.lastMouse={x:e.clientX,y:e.clientY}}),window.addEventListener("pointermove",e=>{if(!this.dragging)return;let t=e.clientX-this.lastMouse.x,n=e.clientY-this.lastMouse.y;Math.hypot(t,n)>4&&(this.dragMoved=!0),this.orbitYaw-=t*.0055,this.orbitPitch=Math.max(.14,Math.min(1.22,this.orbitPitch+n*.0045)),this.lastMouse={x:e.clientX,y:e.clientY}}),window.addEventListener("pointerup",e=>{this.dragging&&(this.dragging=!1,!this.dragMoved&&e.target===this.canvas&&this.handleClick(e))}),this.canvas.addEventListener("wheel",e=>{e.preventDefault(),this.camMode==="orbital"?this.orbitalZoom=Math.max(18,Math.min(44,this.orbitalZoom+e.deltaY*.02)):this.orbitDist=Math.max(6.5,Math.min(24,this.orbitDist+e.deltaY*.012))},{passive:!1})}onResize(){let e=window.innerWidth,t=window.innerHeight;this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t,!1),this.composer&&this.composer.setSize(e,t),this.bloomPass&&this.bloomPass.setSize(e,t)}setBloomStrength(e){this.bloomStrength=e,this.bloomPass&&(this.bloomPass.strength=e)}cycleCamera(e=null){let t=["3rd","1st","orbital"];this.camMode=e||t[(t.indexOf(this.camMode)+1)%t.length],this.playerGroup.visible=this.camMode!=="1st",this.cb.onCameraChange?.(this.camMode)}addShake(e=.25,t=.22){this.shakeAmp=Math.max(this.shakeAmp,e),this.shakeTime=Math.max(this.shakeTime,t)}mapCoord(e,t){return new I((e-400)/290*11.5,0,(t-210)/140*6.8)}spawnFloatingText(e,t,n="#00f0ff"){let s=e.clone().project(this.camera);if(s.z>1)return;let r=(s.x*.5+.5)*window.innerWidth,o=(-s.y*.5+.5)*window.innerHeight,a=document.createElement("div");a.className="float-pop",a.textContent=t,a.style.left=`${r}px`,a.style.top=`${o}px`,a.style.color=n,this.labelLayer.appendChild(a),setTimeout(()=>a.remove(),1150)}clearDrones(){for(let e of this.drones)this.fxGroup.remove(e.group);this.drones=[]}spawnAnomalyDrone(e,t="hijack"){let n=this.routerNodes.get(e);if(!n)return;let s=new _t,r=t==="ddos",o=r?16723532:16347926,a=new xe(new Fn(.42,0),new Qe({color:o,emissive:o,emissiveIntensity:2.3,metalness:.4,roughness:.2})),l=new xe(new Dt(.68,.055,6,12),new Qe({color:1976635,emissive:o,emissiveIntensity:1.2}));l.rotation.x=Math.PI/2,s.add(a,l);let c=Math.random()*Math.PI*2,h=2.8+Math.random()*2.2;s.position.set(n.pos.x+Math.cos(c)*h,2.6+Math.random()*1.4,n.pos.z+Math.sin(c)*h),s.userData={droneRef:!0},this.fxGroup.add(s);let f={group:s,core:a,blade:l,targetRid:e,center:n.pos.clone(),angle:c,radius:h,speed:1.3+Math.random()*.9,hp:r?2:1,kind:t,attackTimer:1.5+Math.random()*1.5};s.userData.drone=f,a.userData.drone=f,l.userData.drone=f,this.drones.push(f)}syncThreatDrones(e=0){if(!this.sim||e<=0){this.drones.length&&this.purgeAllDrones();return}let t=Object.values(this.sim.routers).filter(n=>n.role!=="attacker");if(t.length)for(;this.drones.length<e;){let n=t[Math.floor(Math.random()*t.length)];this.spawnAnomalyDrone(n.id,this.mission?.ddosAlert?"ddos":"hijack")}}purgeAllDrones(e=!0){if(!this.drones.length)return;let t=0;for(let n of this.drones)this.spawnBurst(n.group.position,1096065,18),this.spawnShockwave(n.group.position.clone().setY(.25),61695,5.2),e&&t<3&&this.spawnFloatingText(n.group.position,"PURGED!","#10b981"),this.fxGroup.remove(n.group),t++;this.drones=[],this.addShake(.38,.35),this.cb.onArenaPurge?.(t)}firePlasmaPulse(e=null){if(this.player.blasterCooldown>0)return;this.player.blasterCooldown=.22;let t=this.player.pos.clone().add(new I(0,1.5,0)),n=e;if(!n&&this.drones.length){let s=26;for(let r of this.drones){let o=r.group.position.distanceTo(t);o<s&&(s=o,n=r)}}if(n){let s=n.group.position.clone().sub(t).normalize();this.player.yaw=Math.atan2(s.x,s.z),this.player.tetherTimer=.16,this.player.tetherEnd.copy(n.group.position);let r=new xe(new Bn(.18,8,8),new mt({color:61695}));r.position.copy(t),this.fxGroup.add(r),this.bolts.push({mesh:r,target:n,vel:s.multiplyScalar(32),life:1.2}),this.cb.onFireBlaster?.()}else this.spawnShockwave(this.player.pos.clone().setY(.15),61695,5.2),this.spawnBurst(t,58879,14),this.addShake(.15,.14),this.cb.onFireBlaster?.()}handleFiberActionKey(){if(!this.sim)return;if(this.player.carryingCable){this.triggerTetherRepair(this.player.carryingCable.cableIdx),this.player.carryingCable=null,this.carryLine.visible=!1;return}let e=this.nearestBrokenCable??this.sim.links.findIndex(r=>r.plugged===!1);if(e===null||e===-1)return;let t=this.sim.links[e],n=this.routerNodes.get(t.from),s=this.routerNodes.get(t.to);if(n&&s){let r=this.player.pos.distanceTo(n.pos),o=this.player.pos.distanceTo(s.pos);if(r<4.8&&o>4.8){this.player.carryingCable={cableIdx:e,fromRid:t.from,toRid:t.to,anchorPos:n.pos.clone().add(new I(0,1.5,0))},this.spawnBurst(this.player.pos.clone().add(new I(0,1.4,0)),16498468,16),this.spawnFloatingText(this.player.pos.clone().add(new I(0,2.5,0)),`CARRYING ${t.label||"FIBER"} \u2192 RUN TO ${s.router.name}!`,"#fbbf24"),this.cb.onPickupCable?.(t,s.router.name);return}if(o<4.8&&r>4.8){this.player.carryingCable={cableIdx:e,fromRid:t.to,toRid:t.from,anchorPos:s.pos.clone().add(new I(0,1.5,0))},this.spawnBurst(this.player.pos.clone().add(new I(0,1.4,0)),16498468,16),this.spawnFloatingText(this.player.pos.clone().add(new I(0,2.5,0)),`CARRYING ${t.label||"FIBER"} \u2192 RUN TO ${n.router.name}!`,"#fbbf24"),this.cb.onPickupCable?.(t,n.router.name);return}}this.triggerTetherRepair(e)}loadMission(e,t,n,s=!1,r=0){this.mission=e,this.sim=t,this.selectedRid=n,this.flowSpecActive=s,this.collectedCoreIds.clear(),this.player.carryingCable=null,this.carryLine.visible=!1,this.clearDrones(),this.player.pos.set(0,0,10.6),this.player.target=null,this.player.yaw=Math.PI,this.player.vy=0,this.player.onGround=!0,this.player.jumpsLeft=2,this.rebuildTopology(!0),this.syncThreatDrones(r)}syncSim(e,t,n=!1,s=0){this.sim=e,this.selectedRid=t;let r=this.flowSpecActive;if(this.flowSpecActive=n,this.rebuildTopology(!1),this.syncThreatDrones(s),n&&!r){this.addShake(.32,.3);for(let o of this.routerNodes.values())o.router.role==="scrubber"&&(this.spawnShockwave(o.pos.clone().add(new I(0,1.2,0)),1096065,6.8),this.spawnBurst(o.pos.clone().add(new I(0,2,0)),61695,28),this.spawnFloatingText(o.pos.clone().add(new I(0,3.6,0)),"SHIELD ONLINE!","#10b981"))}}clearGroup(e){for(;e.children.length;)e.remove(e.children[0])}rebuildTopology(e=!1){if(!this.sim)return;this.clearGroup(this.topoGroup),this.routerNodes.clear(),this.linkMeshes=[],this.packets=[],this.labelLayer.querySelectorAll(".world-tag").forEach(r=>r.remove()),this.labelEls.clear(),this.cableLabelEls.clear();let t=Object.values(this.sim.routers),n={};for(let r of t)(n[r.asn]||=[]).push(r);for(let r of Object.values(n)){let o=r.map(_=>this.mapCoord(_.x,_.y)),a=o.reduce((_,d)=>_+d.x,0)/o.length,l=o.reduce((_,d)=>_+d.z,0)/o.length,c=2.6;for(let _ of o)c=Math.max(c,Math.hypot(_.x-a,_.z-l)+2.3);let h=r.some(_=>_.role==="attacker"),f=r.some(_=>_.role==="rs"),u=h?16723532:f?1096065:58879,p=new xe(new Qt(c,c*1.07,.24,6),new Qe({color:h?2230546:858670,metalness:.8,roughness:.34}));p.position.set(a,.12,l),p.receiveShadow=!0,this.topoGroup.add(p);let x=new xe(new Dt(c+.04,.06,8,6),new Qe({color:u,emissive:u,emissiveIntensity:1.7}));x.rotation.x=Math.PI/2,x.position.set(a,.26,l),this.topoGroup.add(x)}for(let r of t){let o=this.mapCoord(r.x,r.y),a=r.id===this.selectedRid,l=r.role==="attacker",c=r.role==="rr",h=r.role==="rs",f=r.role==="scrubber",u=r.neighbors.length>0&&r.neighbors.every(F=>F.fsmState==="Established"),p=l?16723532:xx[r.vendor]||58879,x=l?16723532:a?16096779:u?1096065:58879,_=new _t;_.position.set(o.x,.24,o.z);let d=new xe(new Qt(1.15,1.32,.3,8),new Qe({color:1187894,metalness:.82,roughness:.32}));d.position.y=.15,d.castShadow=!0,d.receiveShadow=!0,d.userData={routerId:r.id},_.add(d);let m=new xe(new Dt(1.24,.065,10,32),new Qe({color:x,emissive:x,emissiveIntensity:a?2.6:1.7}));m.rotation.x=Math.PI/2,m.position.y=.31,_.add(m);let v=vx(p,l),w=new Qe({color:l?2493460:1055792,metalness:.85,roughness:.3}),M=new Qe({map:v,emissiveMap:v,emissive:new Ae(16777215),emissiveIntensity:.78,metalness:.45,roughness:.38}),A=c||h?3.35:2.85,b=new xe(new Ct(1.36,A,1.12),[w,w,w,w,M,M]);b.position.y=.3+A/2,b.castShadow=!0,b.receiveShadow=!0,b.userData={routerId:r.id},_.add(b);let g=new Qe({color:p,emissive:p,emissiveIntensity:1.9});for(let F of[-.69,.69])for(let H of[-.57,.57]){let J=new xe(new Ct(.06,A-.12,.06),g);J.position.set(F,.3+A/2,H),_.add(J)}let E=new xe(new Fn(.32,0),new Qe({color:x,emissive:x,emissiveIntensity:2.3,roughness:.15}));E.position.y=A+.95,_.add(E);let P=null,C=null;if(c||h){let F=h?1096065:58879,H=new Qe({color:F,emissive:F,emissiveIntensity:1.9});P=new xe(new Dt(1.05,.045,10,36),H),P.position.y=A+.95,_.add(P),C=new xe(new Dt(.76,.038,10,32),H),C.position.y=A+.95,C.rotation.x=Math.PI/2,_.add(C)}let O=null;if(f&&this.flowSpecActive){let F=new _t;F.position.y=1.6;let H=new xe(new ms(2.65,2),new mt({color:61695,wireframe:!0,transparent:!0,opacity:.58,blending:un})),J=new xe(new Bn(2.58,28,20),new mt({color:1096065,transparent:!0,opacity:.14,side:Ht,depthWrite:!1,blending:un}));F.add(H,J),_.add(F),O=F}if(a){let F=new xe(new Dt(1.62,.05,8,40),new mt({color:16096779,transparent:!0,opacity:.85}));F.rotation.x=Math.PI/2,F.position.y=.06,_.add(F)}let B=new mi(x,l?2.4:1.3,8.5);B.position.y=A+.8,_.add(B),this.topoGroup.add(_),this.routerNodes.set(r.id,{id:r.id,router:r,pos:o,group:_,crystal:E,spinnerA:P,spinnerB:C,shieldDome:O,height:A});let D=document.createElement("div");D.className=`world-tag ${a?"selected":""} ${l?"attacker":""} ${u?"up":""}`,D.innerHTML=`<span class="wt-dot"></span><span class="wt-name">${r.name}</span><span class="wt-meta">AS${r.asn}</span>`,D.onclick=()=>this.cb.onInteractRouter?.(r.id),this.labelLayer.appendChild(D),this.labelEls.set(r.id,D)}let s=new Set;if(this.mission?.trace){let r=this.sim.trace(this.mission.trace.from,this.mission.trace.ip);for(let o=0;o<r.hops.length-1;o++){let a=r.hops[o].routerId,l=r.hops[o+1].routerId;s.add(`${a}|${l}`),s.add(`${l}|${a}`)}}if(this.sim.links.forEach((r,o)=>{let a=this.routerNodes.get(r.from),l=this.routerNodes.get(r.to);if(!a||!l)return;let c=a.pos.clone().add(new I(0,1.55,0)),h=l.pos.clone().add(new I(0,1.55,0)),f=c.clone().lerp(h,.5);f.y+=Math.max(1.2,c.distanceTo(h)*.22);let u=new hi(c,f,h),p=r.plugged!==!1,x=p&&s.has(`${r.from}|${r.to}`),_=p&&this.mission?.ddosAlert&&(a.router.role==="attacker"||l.router.role==="attacker"),d=a.router.neighbors.find(g=>g.peerRouterId===r.to),m=l.router.neighbors.find(g=>g.peerRouterId===r.from),v=p&&d?.fsmState==="Established"&&m?.fsmState==="Established",w=58879,M=1.4;p?_?(w=16723532,M=2.1):x?(w=16096779,M=2.4):v?(w=1096065,M=1.7):(w=16347926,M=1):(w=4674921,M=.2);let A=new xe(new ar(u,28,x?.11:.07,8,!1),new Qe({color:w,emissive:w,emissiveIntensity:M,transparent:!p,opacity:p?.95:.35}));this.topoGroup.add(A);let b=null;if(!p){b=new xe(new Dt(.68,.06,10,24),new Qe({color:16096779,emissive:16096779,emissiveIntensity:2.3})),b.position.copy(f),this.topoGroup.add(b);let g=document.createElement("div");g.className="world-tag cable-broken",g.innerHTML=`\u26A1 SEVERED ${r.label||"FIBER"} \xB7 <strong>[F] TETHER</strong>`,g.onclick=()=>this.triggerTetherRepair(o),this.labelLayer.appendChild(g),this.cableLabelEls.set(o,{el:g,pos:f.clone()})}if(this.linkMeshes.push({idx:o,lk:r,curve:u,mid:f,plugged:p,isTrace:x,isDdosLink:_,bgpUp:v,brokenBeacon:b}),p){let g=_?7:x?5:v?3:1;for(let E=0;E<g;E++){let P=_&&l.router.role==="attacker",C=_?16723532:x?16498468:v?61695:16347926,O=new xe(_?new Fn(.22,0):new Bn(x?.2:.14,10,10),new mt({color:C}));this.topoGroup.add(O),this.packets.push({mesh:O,curve:u,t:E/g,speed:_?.85:x?.62:v?.36:.18,dir:_?P?-1:1:E%2===0?1:-1,isDdos:_,shieldTargetPos:P?c:h})}}}),e)this.dataCores=[],[new I(-11.8,1.35,7.2),new I(11.8,1.35,7.2),new I(0,1.35,-10.5)].forEach((o,a)=>{let l=`${this.mission?.num||1}-core-${a}`;if(this.collectedCoreIds.has(l))return;let c=new _t;c.position.copy(o);let h=new xe(new Fn(.45,0),new Qe({color:16498468,emissive:16096779,emissiveIntensity:2.1,metalness:.6,roughness:.18})),f=new xe(new Dt(.72,.04,8,24),new mt({color:16639626,transparent:!0,opacity:.8}));c.add(h,f),this.topoGroup.add(c),this.dataCores.push({id:l,group:c,gem:h,orbit:f,basePos:o.clone(),collected:!1})});else for(let r of this.dataCores)r.collected||this.topoGroup.add(r.group)}handleClick(e){let t=this.canvas.getBoundingClientRect();this.ndc.x=(e.clientX-t.left)/t.width*2-1,this.ndc.y=-((e.clientY-t.top)/t.height)*2+1,this.raycaster.setFromCamera(this.ndc,this.camera);let n=this.raycaster.intersectObjects(this.fxGroup.children,!0);for(let o of n)if(o.object.userData?.drone){this.firePlasmaPulse(o.object.userData.drone);return}let s=this.raycaster.intersectObjects(this.topoGroup.children,!0);for(let o of s)if(o.object.userData?.routerId){let a=o.object.userData.routerId;this.cb.onSelectRouter?.(a);let l=this.routerNodes.get(a);if(l){let c=this.player.pos.clone().sub(l.pos).setY(0).normalize();c.lengthSq()<.01&&c.set(0,0,1),this.setMoveTarget(l.pos.clone().add(c.multiplyScalar(2.6)))}return}let r=this.raycaster.intersectObject(this.deckMesh);if(r.length){let o=r[0].point;Math.hypot(o.x,o.z)<18.8&&this.setMoveTarget(new I(o.x,0,o.z))}}setMoveTarget(e){this.player.target=e.clone(),this.waypoint.position.set(e.x,.06,e.z),this.waypoint.material.opacity=.9}triggerTetherRepair(e){let t=this.linkMeshes.find(r=>r.idx===e);if(!t)return;this.player.tetherTimer=.85,this.player.tetherEnd.copy(t.mid);let n=t.mid.x-this.player.pos.x,s=t.mid.z-this.player.pos.z;this.player.yaw=Math.atan2(n,s),this.spawnBurst(t.mid,61695,30),this.spawnShockwave(t.mid,1096065,5.4),this.spawnFloatingText(t.mid,"\u26A1 TETHER SLAM +150 XP!","#10b981"),this.addShake(.32,.28),this.cb.onRepairCable?.(e)}spawnBurst(e,t,n=14){for(let s=0;s<n;s++){let r=new xe(new Fn(.09+Math.random()*.08,0),new mt({color:t,transparent:!0,opacity:1}));r.position.copy(e),this.scene.add(r),this.particles.push({mesh:r,vel:new I((Math.random()-.5)*7.2,1.4+Math.random()*5,(Math.random()-.5)*7.2),life:.45+Math.random()*.45,maxLife:.9})}}spawnShockwave(e,t,n=5.5){let s=new xe(new ui(.45,.68,32),new mt({color:t,side:Ht,transparent:!0,opacity:.95,blending:un}));s.position.copy(e),s.rotation.x=-Math.PI/2,this.scene.add(s),this.shockwaves.push({mesh:s,life:.72,maxLife:.72,maxScale:n})}updatePlayer(e){let t=this.player;t.blasterCooldown=Math.max(0,t.blasterCooldown-e),t.empCooldown=Math.max(0,t.empCooldown-e);let n=new I(-Math.sin(this.orbitYaw),0,-Math.cos(this.orbitYaw)),s=new I(Math.cos(this.orbitYaw),0,-Math.sin(this.orbitYaw)),r=new I;(this.keys.has("w")||this.keys.has("arrowup"))&&r.add(n),(this.keys.has("s")||this.keys.has("arrowdown"))&&r.sub(n),(this.keys.has("d")||this.keys.has("arrowright"))&&r.add(s),(this.keys.has("a")||this.keys.has("arrowleft"))&&r.sub(s);let o=this.keys.has("shift");t.boosting=o;let a=o?13.8:7.6;if(r.lengthSq()>.001)r.normalize(),t.target=null,this.waypoint.material.opacity=0,t.vel.lerp(r.multiplyScalar(a),Math.min(1,e*12));else if(t.target){let d=t.target.clone().sub(t.pos).setY(0);d.length()<.35?(t.target=null,this.waypoint.material.opacity=0,t.vel.lerp(new I,Math.min(1,e*12))):(d.normalize().multiplyScalar(a*.94),t.vel.lerp(d,Math.min(1,e*10)))}else t.vel.lerp(new I,Math.min(1,e*12));t.pos.x+=t.vel.x*e,t.pos.z+=t.vel.z*e;let l=Math.hypot(t.pos.x,t.pos.z);l>18.7&&(t.pos.x=t.pos.x/l*18.7,t.pos.z=t.pos.z/l*18.7);for(let d of this.jumpPads)d.cooldown=Math.max(0,d.cooldown-e),d.inner.position.y=.25+this.elapsed*1.6%.65,d.inner.material.opacity=1-this.elapsed*1.6%.65/.65,d.cooldown<=0&&Math.hypot(t.pos.x-d.pos.x,t.pos.z-d.pos.z)<1.3&&t.pos.y<.8&&(d.cooldown=1.2,t.vy=14.5,t.onGround=!1,t.jumpsLeft=1,this.spawnShockwave(d.pos.clone().setY(.18),61695,4.5),this.spawnBurst(d.pos.clone().setY(.4),61695,22),this.spawnFloatingText(d.pos.clone().setY(1.8),"\u{1F680} GRAV-LAUNCH!","#00f0ff"),this.addShake(.22,.2),this.cb.onJumpPad?.());(!t.onGround||t.vy>0)&&(t.pos.y+=t.vy*e,t.vy-=21*e,t.pos.y<=0&&(t.pos.y=0,t.vy=0,t.onGround=!0,t.jumpsLeft=2));let c=Math.hypot(t.vel.x,t.vel.z);if(c>.25){let m=Math.atan2(t.vel.x,t.vel.z)-t.yaw;for(;m>Math.PI;)m-=Math.PI*2;for(;m<-Math.PI;)m+=Math.PI*2;t.yaw+=m*Math.min(1,e*14),t.stride+=e*c*1.45}let h=c>.25&&t.onGround?Math.sin(t.stride)*.62:0;this.legL.rotation.x=h,this.legR.rotation.x=-h,this.armL.rotation.x=-h*.7,this.armR.rotation.x=t.tetherTimer>0||t.carryingCable?-1.35:h*.7;let f=o||!t.onGround||c>5.5;for(let d of this.thrusterFlames){let m=f?.9+Math.random()*.7:.25+Math.sin(this.elapsed*8)*.08;d.scale.set(1,m,1),d.material.opacity=f?.92:.35}if((o&&c>2||!t.onGround)&&Math.random()<.5){let d=new I(-Math.sin(t.yaw)*.35,.9,-Math.cos(t.yaw)*.35);this.spawnBurst(t.pos.clone().add(d),58879,1)}if(this.playerGroup.position.copy(t.pos),this.playerGroup.rotation.y=t.yaw,t.carryingCable){let d=this.routerNodes.get(t.carryingCable.toRid),m=t.pos.clone().add(new I(Math.sin(t.yaw)*.5,1.45,Math.cos(t.yaw)*.5)),v=t.carryingCable.anchorPos.clone().lerp(m,.5);v.y+=1.4;let w=new hi(t.carryingCable.anchorPos,v,m).getPoints(18);if(this.carryLineGeo.setFromPoints(w),this.carryLine.visible=!0,d&&Math.hypot(t.pos.x-d.pos.x,t.pos.z-d.pos.z)<3.4){let M=t.carryingCable.cableIdx;t.carryingCable=null,this.carryLine.visible=!1,this.triggerTetherRepair(M)}}else this.carryLine.visible=!1;if(t.tetherTimer>0){t.tetherTimer-=e;let d=t.pos.clone().add(new I(Math.sin(t.yaw)*.55,1.45,Math.cos(t.yaw)*.55)),m=d.distanceTo(t.tetherEnd);this.tetherBeam.visible=!0,this.tetherBeam.position.copy(d),this.tetherBeam.lookAt(t.tetherEnd),this.tetherBeam.scale.set(1+Math.sin(this.elapsed*45)*.3,1,m),this.tetherBeam.material.opacity=Math.min(1,t.tetherTimer*2.2)}else this.tetherBeam.visible=!1;for(let d of this.dataCores)d.collected||(d.gem.rotation.y+=e*2.4,d.orbit.rotation.x+=e*1.9,d.orbit.rotation.z+=e*1.4,d.group.position.y=d.basePos.y+Math.sin(this.elapsed*2.8+d.basePos.x)*.24,t.pos.distanceTo(d.group.position)<2.35&&(d.collected=!0,this.collectedCoreIds.add(d.id),this.topoGroup.remove(d.group),this.spawnBurst(d.group.position,16498468,24),this.spawnShockwave(d.group.position.clone().setY(.1),16498468,3.8),this.spawnFloatingText(d.group.position,"+50 DATA CORE!","#fbbf24"),this.cb.onCollectCore?.(50)));let u=null,p=5.4;for(let d of this.routerNodes.values()){let m=Math.hypot(t.pos.x-d.pos.x,t.pos.z-d.pos.z);m<p&&(p=m,u=d.router)}this.nearestRouter=u;let x=null,_=99;for(let d of this.linkMeshes)if(!d.plugged){let m=Math.hypot(t.pos.x-d.mid.x,t.pos.z-d.mid.z);m<_&&(_=m,x=d.idx)}this.nearestBrokenCable=x,this.cb.onProximity?.({router:u,brokenCableIdx:x,carryingCable:!!t.carryingCable,droneCount:this.drones.length})}updateDronesAndBolts(e){for(let t of this.drones)t.angle+=e*t.speed,t.group.position.x=t.center.x+Math.cos(t.angle)*t.radius,t.group.position.z=t.center.z+Math.sin(t.angle)*t.radius,t.group.position.y=2.6+Math.sin(this.elapsed*3.4+t.angle)*.45,t.core.rotation.y+=e*4,t.blade.rotation.z-=e*6.5,t.attackTimer-=e,t.attackTimer<=0&&(t.attackTimer=2.2+Math.random()*1.4,this.spawnBurst(t.group.position,t.kind==="ddos"?16723532:16347926,4),this.cb.onDroneStrike?.(t.kind));for(let t=this.bolts.length-1;t>=0;t--){let n=this.bolts[t];if(n.life-=e,n.life<=0||!this.drones.includes(n.target)){this.fxGroup.remove(n.mesh),this.bolts.splice(t,1);continue}let s=n.target.group.position.clone().sub(n.mesh.position);if(s.length()<.85){if(n.target.hp-=1,this.spawnBurst(n.target.group.position,61695,12),this.fxGroup.remove(n.mesh),this.bolts.splice(t,1),n.target.hp<=0){let o=n.target.group.position.clone();this.spawnBurst(o,16723532,22),this.spawnShockwave(o.clone().setY(.2),61695,3.8),this.addShake(.24,.2),this.fxGroup.remove(n.target.group),this.drones=this.drones.filter(a=>a!==n.target),this.cb.onDroneDestroyed?.(o)}}else n.mesh.position.addScaledVector(s.normalize(),34*e)}}updateCamera(e){let t=this.player,n=new I,s=new I;if(this.camMode==="1st")n.set(t.pos.x,t.pos.y+1.95,t.pos.z),s.set(t.pos.x-Math.sin(this.orbitYaw)*8,t.pos.y+1.95-Math.sin(this.orbitPitch-.32)*5,t.pos.z-Math.cos(this.orbitYaw)*8),this.camera.position.lerp(n,Math.min(1,e*16));else if(this.camMode==="orbital")n.set(Math.sin(this.orbitYaw)*this.orbitalZoom*Math.cos(.72),this.orbitalZoom*Math.sin(.72),Math.cos(this.orbitYaw)*this.orbitalZoom*Math.cos(.72)),s.set(0,.5,0),this.camera.position.lerp(n,Math.min(1,e*6));else{let r=this.orbitDist+(t.boosting?1.5:0);n.set(t.pos.x+Math.sin(this.orbitYaw)*r*Math.cos(this.orbitPitch),t.pos.y+2.2+Math.sin(this.orbitPitch)*r,t.pos.z+Math.cos(this.orbitYaw)*r*Math.cos(this.orbitPitch)),s.set(t.pos.x,t.pos.y+1.85,t.pos.z),this.camera.position.lerp(n,Math.min(1,e*7.5))}if(this.shakeTime>0){this.shakeTime-=e;let r=this.shakeAmp*Math.min(1,this.shakeTime*4);this.camera.position.x+=(Math.random()-.5)*r,this.camera.position.y+=(Math.random()-.5)*r}else this.shakeAmp=0;this.camera.lookAt(s)}updateWorldFX(e){this.stars.rotation.y+=e*.008,this.planetGroup.rotation.y+=e*.032,this.planetCage.rotation.y-=e*.048,this.motes.rotation.y+=e*.02;for(let t=0;t<this.pylonRings.length;t++)this.pylonRings[t].rotation.y+=e*(.9+t*.12),this.pylonRings[t].rotation.x=Math.sin(this.elapsed+t)*.4;for(let t of this.routerNodes.values())t.crystal.rotation.y+=e*1.9,t.crystal.position.y=t.height+.95+Math.sin(this.elapsed*2.5+t.pos.x)*.16,t.spinnerA&&(t.spinnerA.rotation.y+=e*1.6,t.spinnerA.rotation.x+=e*.7),t.spinnerB&&(t.spinnerB.rotation.z-=e*2.1,t.spinnerB.rotation.y+=e*.9),t.shieldDome&&(t.shieldDome.rotation.y+=e*.55,t.shieldDome.rotation.x+=e*.25,t.shieldDome.scale.setScalar(1+Math.sin(this.elapsed*4.2)*.028));for(let t of this.linkMeshes)t.brokenBeacon&&(t.brokenBeacon.rotation.y+=e*2.5,t.brokenBeacon.rotation.x+=e*1.4,Math.random()<.2&&this.spawnBurst(t.mid,16096779,1));for(let t of this.packets){t.t+=e*t.speed*t.dir,t.t>1&&(t.t-=1),t.t<0&&(t.t+=1);let n=t.curve.getPoint(t.t);if(t.isDdos&&this.flowSpecActive&&n.distanceTo(t.shieldTargetPos)<2.85){this.spawnBurst(n,61695,5),t.t=t.dir>0?.02:.98;continue}t.mesh.position.copy(n),t.isDdos&&(t.mesh.rotation.x+=e*8)}for(let t=this.particles.length-1;t>=0;t--){let n=this.particles[t];n.life-=e,n.life<=0?(this.scene.remove(n.mesh),this.particles.splice(t,1)):(n.mesh.position.addScaledVector(n.vel,e),n.vel.y-=7.5*e,n.mesh.material.opacity=n.life/n.maxLife,n.mesh.scale.setScalar(.3+.7*(n.life/n.maxLife)))}for(let t=this.shockwaves.length-1;t>=0;t--){let n=this.shockwaves[t];if(n.life-=e,n.life<=0)this.scene.remove(n.mesh),this.shockwaves.splice(t,1);else{let s=1-n.life/n.maxLife;n.mesh.scale.setScalar(1+s*n.maxScale),n.mesh.material.opacity=(1-s)*.9}}this.waypoint.material.opacity>0&&(this.waypoint.rotation.z+=e*2.4)}updateLabels(){let e=window.innerWidth,t=window.innerHeight,n=new I;for(let[s,r]of this.labelEls.entries()){let o=this.routerNodes.get(s);if(o)if(n.set(o.pos.x,o.height+1.85,o.pos.z),n.project(this.camera),n.z>1)r.style.display="none";else{r.style.display="flex";let a=(n.x*.5+.5)*e,l=(-n.y*.5+.5)*t;r.style.transform=`translate3d(${a.toFixed(1)}px, ${l.toFixed(1)}px, 0) translate(-50%, -100%)`,r.classList.toggle("near",this.nearestRouter?.id===s)}}for(let{el:s,pos:r}of this.cableLabelEls.values())if(n.copy(r).add(new I(0,1,0)),n.project(this.camera),n.z>1)s.style.display="none";else{s.style.display="flex";let o=(n.x*.5+.5)*e,a=(-n.y*.5+.5)*t;s.style.transform=`translate3d(${o.toFixed(1)}px, ${a.toFixed(1)}px, 0) translate(-50%, -100%)`}}drawRadar(){let e=this.radarCtx;if(!e||!this.radarCanvas)return;let t=this.radarCanvas.width,n=t/2,s=(n-10)/21;e.clearRect(0,0,t,t),e.fillStyle="rgba(4, 12, 24, 0.85)",e.beginPath(),e.arc(n,n,n-2,0,Math.PI*2),e.fill(),e.strokeStyle="rgba(0, 229, 255, 0.35)",e.lineWidth=1.5,e.stroke(),e.strokeStyle="rgba(0, 229, 255, 0.14)",e.lineWidth=1;for(let l of[n*.35,n*.68])e.beginPath(),e.arc(n,n,l,0,Math.PI*2),e.stroke();let r=this.elapsed*2.2;e.strokeStyle="rgba(0, 229, 255, 0.45)",e.beginPath(),e.moveTo(n,n),e.lineTo(n+Math.cos(r)*(n-4),n+Math.sin(r)*(n-4)),e.stroke();for(let l of this.linkMeshes){let c=this.routerNodes.get(l.lk.from)?.pos,h=this.routerNodes.get(l.lk.to)?.pos;!c||!h||(e.strokeStyle=l.plugged?l.isDdosLink?"#ff2e4c":l.isTrace?"#fbbf24":"#10b981":"#f59e0b",e.lineWidth=l.isTrace?2:1.2,e.beginPath(),e.moveTo(n+c.x*s,n+c.z*s),e.lineTo(n+h.x*s,n+h.z*s),e.stroke())}for(let l of this.routerNodes.values())e.fillStyle=l.router.role==="attacker"?"#ff2e4c":l.id===this.selectedRid?"#f59e0b":"#00e5ff",e.beginPath(),e.arc(n+l.pos.x*s,n+l.pos.z*s,4,0,Math.PI*2),e.fill();for(let l of this.dataCores)l.collected||(e.fillStyle="#fde68a",e.fillRect(n+l.basePos.x*s-2,n+l.basePos.z*s-2,4,4));for(let l of this.drones)e.fillStyle="#ff2e4c",e.beginPath(),e.arc(n+l.group.position.x*s,n+l.group.position.z*s,3,0,Math.PI*2),e.fill();let o=n+this.player.pos.x*s,a=n+this.player.pos.z*s;e.save(),e.translate(o,a),e.rotate(-this.player.yaw+Math.PI),e.fillStyle="#ffffff",e.beginPath(),e.moveTo(0,-5),e.lineTo(4,4),e.lineTo(-4,4),e.closePath(),e.fill(),e.restore()}animate(){requestAnimationFrame(()=>this.animate());let e=Math.min(.05,this.clock.getDelta());this.elapsed+=e,this.updatePlayer(e),this.updateDronesAndBolts(e),this.updateWorldFX(e),this.updateCamera(e),this.updateLabels(),this.drawRadar(),this.composer?this.composer.render():this.renderer.render(this.scene,this.camera)}};var Wc=class{constructor(){this.enabled=!0,this.ctx=null}ensure(){if(!this.enabled)return null;if(!this.ctx){let e=window.AudioContext||window.webkitAudioContext;e&&(this.ctx=new e)}return this.ctx?.state==="suspended"&&this.ctx.resume().catch(()=>{}),this.ctx}tone(e,t=.12,n="sine",s=.08,r=null){let o=this.ensure();if(!o)return;let a=o.currentTime,l=o.createOscillator(),c=o.createGain();l.type=n,l.frequency.setValueAtTime(e,a),r&&l.frequency.exponentialRampToValueAtTime(r,a+t),c.gain.setValueAtTime(s,a),c.gain.exponentialRampToValueAtTime(8e-4,a+t),l.connect(c).connect(o.destination),l.start(a),l.stop(a+t+.02)}click(){this.tone(720,.05,"triangle",.05,980)}blaster(){this.tone(940,.11,"sawtooth",.065,240)}explode(){this.tone(160,.22,"sawtooth",.09,48),setTimeout(()=>this.tone(320,.14,"triangle",.05,90),40)}jump(){this.tone(220,.2,"sawtooth",.05,620)}launch(){this.tone(180,.34,"sawtooth",.075,1120)}tether(){this.tone(420,.25,"sawtooth",.07,1180),setTimeout(()=>this.tone(880,.22,"sine",.08,1360),85)}core(){this.tone(740,.1,"sine",.08,987),setTimeout(()=>this.tone(1174,.16,"triangle",.08,1520),80)}shield(){this.tone(180,.38,"sawtooth",.07,680),setTimeout(()=>this.tone(540,.32,"sine",.08,940),110)}purge(){[330,440,659,880,1318].forEach((e,t)=>setTimeout(()=>this.tone(e,.22,"triangle",.085),t*55))}victory(){[523.25,659.25,783.99,1046.5].forEach((e,t)=>setTimeout(()=>this.tone(e,.26,"triangle",.09),t*105))}error(){this.tone(210,.16,"sawtooth",.07,120)}},Re=new Wc,fd=[{icon:"\u26A0\uFE0F",title:"Set Wrong Local-Pref 50",desc:"De-prefers the link instead of boosting it!",cmd:"neighbor 10.0.12.2 local-pref 50",tag:"DECOY"},{icon:"\u26A0\uFE0F",title:"Disable ECMP (maximum-paths 1)",desc:"Restricts router to single-path forwarding.",cmd:"maximum-paths 1",tag:"DECOY"},{icon:"\u26A0\uFE0F",title:"Enable Graceful Shutdown",desc:"Signals peer to drain traffic away (LP=0).",cmd:"neighbor 10.0.12.2 graceful-shutdown",tag:"DECOY"}];function bx(i,e,t){let n=[];if(i.guided?.length&&i.guided.forEach((s,r)=>{if(s.cableIdx!==void 0){let o=e.links[s.cableIdx],a=o&&o.plugged!==!1;n.push({id:`g-cable-${r}`,icon:"\u{1F517}",title:s.label.replace(/^\d+\.\s*/,""),cmd:`TETHER FIBER [F] \xB7 ${o?.label||"OPTICAL"}`,rid:null,cableIdx:s.cableIdx,done:a,kind:"tether"})}else s.cmd&&n.push({id:`g-cmd-${r}`,icon:s.cmd.includes("rpki")?"\u{1F6E1}\uFE0F":s.cmd.includes("local-pref")?"\u2696\uFE0F":s.cmd.includes("route-reflector")?"\u{1F504}":s.cmd.includes("filter-list")||s.cmd.includes("as-path")?"\u{1F9F1}":"\u26A1",title:s.label.replace(/^\d+\.\s*/,""),cmd:s.cmd,rid:s.rid||i.defaultRouter,done:!1,kind:"bgp"})}),i.flowSpec&&n.push({id:"g-flowspec",icon:"\u{1F6E1}\uFE0F",title:"Raise 3D Geodesic FlowSpec Plasma Shield",cmd:`RFC 8955 SAFI 133 \xB7 Discard ${i.flowSpec.preset.match.dstPrefix} Proto ${i.flowSpec.preset.match.ipProto}`,rid:i.defaultRouter,openFlowSpec:!0,done:Vr(),kind:"shield"}),t==="professional"&&n.length>0){let s=fd[i.num%fd.length];n.push({id:"decoy-0",icon:s.icon,title:s.title,cmd:s.cmd,rid:i.defaultRouter,isDecoy:!0,kind:"decoy"})}return n}var pl=[{name:"WAVE 1 \xB7 SUBSEA FIBER SABOTAGE",story:"Rogue saboteurs severed the primary TRANSIT-01 fiber AND launched 3 Hijack Drones! Blast the drones ([Q] or Click) & slam-plug the fiber ([F])!",drones:3,missionRef:wn[0]},{name:"WAVE 2 \xB7 ROGUE AS 666 HIJACK & 85G DDOS",story:"CODE RED! Rogue AS 666 is hijacking Bank /22 and flooding UDP/123! Blast the DDoS drones, deploy RPKI ROV, and raise the 3D FlowSpec Shield!",drones:5,missionRef:wn[11]},{name:"WAVE 3 \xB7 IXP TRAFFIC HIJACK EMERGENCY",story:"Paid-Transit is congested! Tether the 100G IXP optical link ([F]) and boost IXP Route Server LOCAL_PREF to 200 before Integrity drops!",drones:4,missionRef:wn[8]},{name:"WAVE 4 \xB7 ACCIDENTAL TRANSIT LEAK STORM",story:"Route Leak Storm! Lock down outbound advertisements using AS-Path regex `^$` on R1 while blasting Leak Drones!",drones:5,missionRef:wn[7]},{name:"WAVE 5 \xB7 PLANETARY INTERNET CRISIS",story:"ALL SYSTEMS RED! Severed Subsea Core + Broken Route Reflector + AS 666 Hijack + 140G Memcached DDoS Swarm! Save the Global Internet!",drones:6,missionRef:wn[14]}],gd="bgp_scifi_guest_v3";function Mx(){try{let i=JSON.parse(localStorage.getItem(gd)||"{}");return{diff:i.diff||"beginner",score:Number(i.score)||0,streak:Number(i.streak)||0,curNum:Number(i.curNum)||1,done:Array.isArray(i.done)?i.done:[],quizDone:i.quizDone||{},quizAns:i.quizAns||{}}}catch{return{diff:"beginner",score:0,streak:0,curNum:1,done:[],quizDone:{},quizAns:{}}}}var T={user:null,save:Mx(),mode:"campaign",arcadeWave:0,arcadeWaveCleared:0,integrity:100,combo:1,comboTimer:0,mission:wn[0],sim:null,selectedRid:"R1",vendor:"cisco",drawerOpen:!1,drawerTab:"tactical",cliHistory:[],cliHistIdx:-1,cliLogs:{},executedCmds:new Set,fsRules:[],fsStats:null,missionClearedBannerShown:!1,missionStartTime:Date.now(),missionMistakes:0,timerSec:240,timerHandle:null,proxRouter:null,proxBrokenCable:null,carryingCable:!1,droneCount:0};function Ex(){try{localStorage.setItem(gd,JSON.stringify(T.save))}catch{}}var pd=null;function zi(){Ex(),T.user&&(clearTimeout(pd),pd=setTimeout(async()=>{try{let i=await fetch("/api/progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({diff:T.save.diff,score:T.save.score,streak:T.save.streak,curNum:T.save.curNum,done:T.save.done,quizDone:T.save.quizDone,quizAns:T.save.quizAns})});if(i.ok){let e=await i.json();e.user&&(T.user=e.user,Gr())}}catch{}},450))}function Tx(i){return i>=15?"Autonomous Grandmaster":i>=12?"Principal Security Architect":i>=9?"Senior IXP Architect":i>=6?"BGP Traffic Engineer":i>=3?"Core NOC Specialist":"Junior NOC Engineer"}function ti(i,e=null,t=null,n="cyan"){let s=Math.round(i*T.combo);T.save.score+=s,T.combo=Math.min(10,T.combo+1),T.comboTimer=9,zi(),Gr(),Br(),t&&ot&&ot.spawnFloatingText(t,`+${s} XP${T.combo>2?` (x${T.combo})`:""}`,n==="gold"?"#fbbf24":"#00f0ff"),e&&dn(`${e} \xB7 +${s} XP${T.combo>2?` [COMBO x${T.combo}]`:""}`,n)}function dn(i,e="cyan"){let t=document.getElementById("toast-stack");if(!t)return;let n=document.createElement("div");for(n.className=`toast toast-${e}`,n.textContent=i,t.appendChild(n);t.children.length>3;)t.firstChild.remove();setTimeout(()=>n.classList.add("out"),2500),setTimeout(()=>n.remove(),2900)}function ni(i){let e=document.getElementById("aria-comms-text");e&&(e.textContent=i)}var ot=null;function wx(){let i=document.getElementById("game-canvas"),e=document.getElementById("world-labels"),t=document.getElementById("radar-canvas");ot=new fl(i,e,t,{onSelectRouter:n=>{Re.click(),ml(n,!1)},onInteractRouter:n=>{Re.click(),ml(n,!0)},onPickupCable:(n,s)=>{Re.tether(),ni(`Live fiber ${n.label||""} locked to gauntlet! Jet-boost over to ${s} to slam-plug it!`),dn(`\u26A1 CARRYING ${n.label||"FIBER"} \u2014 SPRINT TO ${s}!`,"gold")},onRepairCable:n=>Rx(n),onCollectCore:n=>{Re.core(),ti(n,"\u26A1 DATA CORE ABSORBED",null,"gold"),T.integrity=Math.min(100,T.integrity+8),Br()},onFireBlaster:()=>Re.blaster(),onJumpPad:()=>{Re.launch(),ni("Gravity Launch Pad engaged! Double-tap SPACE mid-air for jetpack boost!")},onDroneDestroyed:n=>{Re.explode(),T.integrity=Math.min(100,T.integrity+4),ti(45,"\u{1F4A5} ANOMALY DRONE VAPORIZED",n,"cyan"),ni(`Direct hit! Combo x${T.combo}! Now lock down the BGP config to stop more drones!`)},onDroneStrike:()=>{if(document.getElementById("main-menu")?.classList.contains("open")||T.missionClearedBannerShown)return;let n=T.mode==="arcade"?3.5:1.2;T.integrity=Math.max(T.mode==="arcade"?0:15,T.integrity-n),Br(),T.mode==="arcade"&&T.integrity<=0&&Ax()},onArenaPurge:n=>{Re.purge(),n>0&&ti(n*60,`\u{1F31F} ARENA PURGE (${n} DRONES VAPORIZED)`,null,"emerald")},onJetJump:()=>Re.jump(),onCameraChange:n=>{let s=document.getElementById("btn-cam");s&&(s.textContent=n==="3rd"?"\u{1F3A5} 3RD":n==="1st"?"\u{1F97D} 1ST":"\u{1F6F0}\uFE0F ORBIT")},onProximity:({router:n,brokenCableIdx:s,carryingCable:r,droneCount:o})=>{(T.proxRouter?.id!==n?.id||T.proxBrokenCable!==s||T.carryingCable!==r||T.droneCount!==o)&&(T.proxRouter=n,T.proxBrokenCable=s,T.carryingCable=r,T.droneCount=o,$c())}}),setInterval(()=>{if(!document.getElementById("main-menu")?.classList.contains("open")&&(T.combo>1&&(T.comboTimer-=.5,T.comboTimer<=0&&(T.combo=1,Br())),!T.missionClearedBannerShown&&T.sim&&ot)){let n=xl();ot.drones.length<n&&Math.random()<.28&&ot.syncThreatDrones(ot.drones.length+1)}},500)}function xl(){return T.missionClearedBannerShown?0:T.mode==="arcade"?pl[T.arcadeWave%pl.length].drones:T.mission?.ddosAlert?5:T.mission?.num>=8?3:2}function ki(i,e=!1){T.mode="campaign";let t=wn.find(n=>n.num===Number(i))||wn[0];T.mission=t,T.save.curNum=t.num,T.sim=new Ps(t.topo),T.selectedRid=t.defaultRouter||Object.keys(T.sim.routers)[0],T.vendor=T.sim.getRouter(T.selectedRid)?.vendor||"cisco",T.cliLogs={},T.executedCmds=new Set,T.fsRules=[],T.fsStats=t.flowSpec?Wi([],t.flowSpec.flows):null,T.missionClearedBannerShown=!1,T.missionStartTime=Date.now(),T.missionMistakes=0,T.integrity=100,T.timerSec=t.timeLimit||240,T.drawerTab=T.save.diff==="expert"?"cli":"tactical";for(let n of Object.values(T.sim.routers))T.cliLogs[n.id]=[`\u2550\u2550\u2550 HOLO-LINK: ${n.name} (AS ${n.asn} \xB7 ${n.vendor.toUpperCase()}) \u2550\u2550\u2550`,`Sector ${t.num}: ${t.title}`,"TIP: Type real commands here for a +50% CLI MASTERY XP BONUS!"];ot?.loadMission(t,T.sim,T.selectedRid,!1,xl()),ni(t.story),zi(),Wr(),xd(),e&&Lx()}function kr(i=0){T.mode="arcade",T.arcadeWave=i,i===0&&(T.arcadeWaveCleared=0,T.integrity=100,T.combo=1);let e=pl[i%pl.length],t=e.missionRef;T.mission={...t,title:e.name,env:"ENDLESS SURVIVAL",story:e.story},T.sim=new Ps(t.topo),T.selectedRid=t.defaultRouter||Object.keys(T.sim.routers)[0],T.vendor=T.sim.getRouter(T.selectedRid)?.vendor||"cisco",T.cliLogs={},T.executedCmds=new Set,T.fsRules=[],T.fsStats=t.flowSpec?Wi([],t.flowSpec.flows):null,T.missionClearedBannerShown=!1,T.missionStartTime=Date.now(),T.drawerTab="tactical";for(let n of Object.values(T.sim.routers))T.cliLogs[n.id]=[`\u2550\u2550\u2550 ARCADE WAVE ${i+1}: ${n.name} (AS ${n.asn}) \u2550\u2550\u2550`,e.story];ot?.loadMission(T.mission,T.sim,T.selectedRid,!1,e.drones),ni(e.story),dn(`\u26A1 ${e.name} \u2014 DEFEND GLOBAL INTEGRITY!`,"gold"),Wr()}function Ax(){T.missionClearedBannerShown=!0,Re.error(),ot?.clearDrones(),En("\u{1F4A5} INTERNET INTEGRITY DEPLETED \u2014 ARCADE RUN COMPLETE",`<div class="brief-grid">
      <div class="profile-card">
        <div class="pc-name">WAVES SURVIVED: ${T.arcadeWaveCleared}</div>
        <div class="pc-sub">Total Career XP Synced: ${T.save.score.toLocaleString()} XP</div>
      </div>
      <div class="modal-actions">
        <button class="btn-lg btn-cyan" id="arc-retry">\u26A1 PLAY ARCADE AGAIN</button>
        <button class="btn-lg btn-gold" id="arc-lb">\u{1F3C6} GLOBAL LEADERBOARD</button>
        <button class="btn-lg btn-ghost" id="arc-camp">\u{1F5FA}\uFE0F BACK TO CAMPAIGN</button>
      </div>
    </div>`),document.getElementById("arc-retry").onclick=()=>{Jt(),kr(0)},document.getElementById("arc-lb").onclick=()=>zr(),document.getElementById("arc-camp").onclick=()=>{Jt(),ki(T.save.curNum||1,!1)}}function xd(){clearInterval(T.timerHandle);let i=document.getElementById("hud-timer");if(T.save.diff!=="expert"){i&&(i.style.display="none");return}i&&(i.style.display="inline-flex"),T.timerHandle=setInterval(()=>{if(document.getElementById("main-menu")?.classList.contains("open"))return;T.timerSec=Math.max(0,T.timerSec-1);let e=String(Math.floor(T.timerSec/60)).padStart(2,"0"),t=String(T.timerSec%60).padStart(2,"0");i&&(i.textContent=`\u23F1 ${e}:${t}`)},1e3)}function ml(i,e=!1){T.sim?.getRouter(i)&&(T.selectedRid=i,T.vendor=T.sim.getRouter(i).vendor||T.vendor,e&&yi(!0),ot?.syncSim(T.sim,T.selectedRid,Vr(),xl()),Gi(),$c())}function yi(i,e=null){T.drawerOpen=i,e&&(T.drawerTab=e),document.getElementById("holo-drawer")?.classList.toggle("open",i),Gi()}function Vr(){return!!(T.mission?.flowSpec&&T.fsStats?.atkPct===100)}function Rx(i){if(!T.sim?.links[i])return;let e=T.sim.links[i],t=e.plugged===!1;T.sim.toggleCable(i),t?(Re.tether(),T.integrity=Math.min(100,T.integrity+12),ti(150,`\u{1F517} FIBER ${e.label||"OPTICAL"} LOCKED`,null,"emerald"),ni(`Optical link ${e.label||""} restored! Layer-1 carrier detect is GREEN!`)):(Re.click(),dn(`\u{1F50C} Cable ${e.label||i} disconnected`,"amber")),gl()}function Vc(i,e=null,t=!1){let n=e||T.selectedRid,s=String(i||"").trim();if(!s||!T.sim)return;let r=T.sim.getRouter(n);if(!r)return;n!==T.selectedRid&&(T.selectedRid=n,T.vendor=r.vendor||T.vendor);let o=hh(T.sim,n,s,T.vendor),a=T.cliLogs[n]||=[];if(a.push(`${r.name}# ${s}`),a.push(o.out),a.length>80&&a.splice(0,a.length-80),T.cliHistory.unshift(s),T.cliHistory.length>40&&T.cliHistory.pop(),T.cliHistIdx=-1,o.ok){if(Re.click(),o.mutated){T.executedCmds.add(`${n}:${s.toLowerCase()}`);let l=ot?.routerNodes.get(n);l&&(ot.spawnShockwave(l.pos.clone().setY(.3),61695,4.2),ot.spawnBurst(l.pos.clone().add(new THREE.Vector3(0,2.2,0)),1096065,16)),t?ti(75,"\u2328\uFE0F PRO CLI MASTERY BONUS",l?.pos.clone().setY(3.4),"gold"):ti(40,`\u26A1 DEPLOYED ON ${r.name}`,l?.pos.clone().setY(3.4),"cyan"),ni(`${r.name}: ${o.out}`),gl();return}}else T.missionMistakes+=1,Re.error(),dn(o.out,"amber");Gi()}function gl(){Cx(),ot?.syncSim(T.sim,T.selectedRid,Vr(),xl()),Wr()}function Cx(){let i=T.mission;if(!i||!T.sim||T.missionClearedBannerShown||!i.objs.every(r=>{try{return!!r.fn(T.sim,T)}catch{return!1}}))return;if(T.missionClearedBannerShown=!0,ot?.purgeAllDrones(!0),Re.victory(),T.mode==="arcade"){T.arcadeWaveCleared+=1,T.integrity=Math.min(100,T.integrity+25),ti(450+T.arcadeWaveCleared*100,`\u{1F3C6} WAVE ${T.arcadeWave+1} CLEARED!`,null,"emerald"),ni(`WAVE ${T.arcadeWave+1} NEUTRALIZED! +25% Integrity restored \u2014 bracing for Wave ${T.arcadeWave+2}!`),yi(!1),setTimeout(()=>kr(T.arcadeWave+1),2200);return}let t=!T.save.done.includes(i.num),n=Math.round((Date.now()-T.missionStartTime)/1e3),s=Math.max(0,Math.min(200,(120-n)*2));if(t){T.save.done=[...new Set([...T.save.done,i.num])].sort((a,l)=>a-l);let r=T.save.diff==="expert"?1.5:T.save.diff==="professional"?1.25:1,o=Math.round((i.xp+s)*r);T.save.score+=o,T.save.streak+=1,zi(),dn(`\u{1F3C6} SECTOR ${i.num} CLEARED! +${o} XP \xB7 Unlocked: ${i.unlock}`,"emerald")}else dn(`\u{1F3C6} SECTOR ${i.num} MASTERED!`,"emerald");ni(`Sector ${i.num} secured! All BGP anomalies purged from the autonomous fabric!`),Wr(),setTimeout(()=>vd(n),750)}function Ie(i){return String(i??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e])}function _d(i){return Ie(i).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/`([^`]+)`/g,'<code class="inline-code">$1</code>')}function Wr(){Gr(),Br(),Ix(),Px(),$c(),Gi()}function Gr(){let i=T.save.done.length;document.getElementById("hud-xp").textContent=`${T.save.score.toLocaleString()} XP`,document.getElementById("hud-rank").textContent=Tx(i),document.getElementById("hud-progress").textContent=`${i}/15`;let e=document.getElementById("btn-account");e&&(e.innerHTML=T.user?`<span class="acct-dot online"></span> ${Ie(T.user.displayName||T.user.username)}`:'<span class="acct-dot"></span> Sign In / Join')}function Br(){let i=document.getElementById("integrity-fill"),e=document.getElementById("integrity-val"),t=document.getElementById("combo-badge"),n=Math.max(0,Math.min(100,Math.round(T.integrity)));i&&(i.style.width=`${n}%`,i.className=`int-fill ${n>60?"ok":n>30?"warn":"crit"}`),e&&(e.textContent=`${n}%`),t&&(t.textContent=`COMBO x${T.combo}`,t.classList.toggle("hot",T.combo>=3))}function Ix(){let i=T.mission;if(!i||!T.sim)return;document.getElementById("obj-lvl").textContent=T.mode==="arcade"?`ARCADE WAVE ${T.arcadeWave+1}`:`SECTOR ${String(i.num).padStart(2,"0")} / 15`,document.getElementById("obj-env").textContent=i.env,document.getElementById("obj-title").textContent=i.title;let e=document.getElementById("obj-list"),t=!0;e.innerHTML=i.objs.map(s=>{let r=!1;try{r=!!s.fn(T.sim,T)}catch{}return r||(t=!1),`<li class="${r?"done":""}"><span>${r?"\u2714":"\u25C8"}</span><span>${Ie(s.t)}</span></li>`}).join("");let n=document.getElementById("obj-cta");if(t&&T.mode==="campaign"){let s=i.num<15?i.num+1:1;n.innerHTML=`
      <button class="btn-sm btn-emerald" id="cta-next">${i.num<15?`NEXT SECTOR ${s} \u2192`:"\u{1F3C6} VICTORY BRIEF"}</button>
      <button class="btn-sm btn-gold" id="cta-quiz">QUIZ (+150 XP)</button>`,document.getElementById("cta-next").onclick=()=>i.num<15?ki(s,!1):vd(),document.getElementById("cta-quiz").onclick=()=>qc()}else n.innerHTML=""}function Px(){let i=document.getElementById("alert-pill");if(!i||!T.sim||!T.mission)return;let e=T.sim.links.findIndex(n=>n.plugged===!1),t=T.mission.ddosAlert&&!Vr();if(T.carryingCable)i.className="alert-pill alert-amber",i.innerHTML="\u26A1 LIVE FIBER ATTACHED \u2014 JET-BOOST TO THE TARGET ROUTER TO SLAM-PLUG IT!",i.onclick=()=>ot?.handleFiberActionKey();else if(t)i.className="alert-pill alert-red",i.innerHTML="\u{1F6A8} CODE RED: BLAST DRONES [Q] & DEPLOY 3D FLOWSPEC SHIELD!",i.onclick=()=>yi(!0,"flowspec");else if(e!==-1){let n=T.sim.links[e];i.className="alert-pill alert-amber",i.innerHTML=`\u26A1 FIBER SEVERED (${Ie(n.label||"LINK")}) \u2014 PRESS [F] TO CARRY OR TETHER!`,i.onclick=()=>ot?.handleFiberActionKey()}else if(T.mission.trace){let n=T.sim.trace(T.mission.trace.from,T.mission.trace.ip);n.reached?(i.className="alert-pill alert-emerald",i.innerHTML=`\u2726 LIVE ROUTE: ${Ie(n.hops.map(s=>s.name).join(" \u2192 "))}`,i.onclick=null):(i.className="alert-pill alert-cyan",i.innerHTML="\u25C8 BLAST DRONES [Q] OR PRESS [E] TO DEPLOY TACTICAL BGP MODULES",i.onclick=()=>yi(!0,"tactical"))}else i.className="alert-pill alert-cyan",i.innerHTML="\u25C8 PRESS [Q] PLASMA BLAST \xB7 [E] TACTICAL DECK \xB7 JUMP PADS ACTIVE",i.onclick=null}function $c(){let i=document.getElementById("dock-interact"),e=document.getElementById("dock-pulse"),t=document.getElementById("dock-tether"),n=document.getElementById("dock-flowspec"),s=T.proxRouter||T.sim?.getRouter(T.selectedRid);i&&s&&(i.innerHTML=`<kbd>E</kbd> HACK: <strong>${Ie(s.name)}</strong>`,i.classList.toggle("highlight",!!T.proxRouter)),e&&(e.innerHTML=T.droneCount>0?`<kbd>Q</kbd> BLAST (${T.droneCount})`:"<kbd>Q</kbd> EMP PULSE",e.classList.toggle("alert-pulse",T.droneCount>0));let r=T.sim?.links.findIndex(o=>o.plugged===!1)??-1;t&&(t.style.display=r!==-1||T.carryingCable?"inline-flex":"none",t.innerHTML=T.carryingCable?"<kbd>F</kbd> SLAM-PLUG FIBER":"<kbd>F</kbd> TETHER FIBER"),n&&(n.style.display=T.mission?.flowSpec?"inline-flex":"none",n.classList.toggle("alert-pulse",!!(T.mission?.flowSpec&&!Vr())))}function Gi(){if(!T.sim)return;let i=T.sim.getRouter(T.selectedRid)||Object.values(T.sim.routers)[0];if(!i)return;let e=document.getElementById("drawer-routers");e.innerHTML=Object.values(T.sim.routers).map(s=>{let r=s.neighbors.length>0&&s.neighbors.every(o=>o.fsmState==="Established");return`<button class="r-chip ${s.id===i.id?"active":""} ${s.role==="attacker"?"atk":""}" data-rid="${s.id}">
        <span class="dot ${r?"up":"warn"}"></span>${Ie(s.name)} <small>AS${s.asn}</small>
      </button>`}).join(""),e.querySelectorAll(".r-chip").forEach(s=>{s.onclick=()=>{Re.click(),ml(s.dataset.rid,!0)}});let t=document.getElementById("drawer-vendor");t&&(t.value=T.vendor),document.querySelectorAll(".dtab").forEach(s=>{s.classList.toggle("active",s.dataset.tab===T.drawerTab),s.dataset.tab==="flowspec"&&(s.style.display=T.mission?.flowSpec?"inline-flex":"none")});let n=document.getElementById("drawer-body");if(T.drawerTab==="tactical"){let s=bx(T.mission,T.sim,T.save.diff),r=s.map((o,a)=>{let l=o.done||o.rid&&o.cmd&&T.executedCmds.has(`${o.rid}:${o.cmd.toLowerCase()}`);return`<button class="tac-card ${l?"deployed":""} ${o.kind==="shield"?"shield-card":""}" data-tidx="${a}">
          <div class="tc-top">
            <span class="tc-icon">${o.icon}</span>
            <span class="tc-title">${Ie(o.title)}</span>
            <span class="tc-badge">${l?"\u2714 ACTIVE":o.rid?`\u2192 ${Ie(o.rid)}`:"3D ACTION"}</span>
          </div>
          <code class="tc-cmd">${Ie(o.cmd)}</code>
        </button>`}).join("");n.innerHTML=`
      <div class="tac-intro">
        <strong>\u26A1 TACTICAL BGP POWER-MODULES</strong> \u2014 Deploy live protocol modules directly into the 3D router hardware, or switch to <b>Pro CLI</b> for a <b>+50% Mastery XP Bonus</b>!
      </div>
      <div class="tac-list">${r||'<div class="muted">Use Pro CLI tab in Expert mode!</div>'}</div>
      <div class="brief-box">
        <strong>\u{1F4D8} WHY IT WORKS (RFC INTEL)</strong>
        <ul>${(T.mission.rfc||[]).map(o=>`<li>${_d(o)}</li>`).join("")}</ul>
      </div>`,n.querySelectorAll(".tac-card").forEach(o=>{o.onclick=()=>{let a=s[Number(o.dataset.tidx)];if(a){if(a.isDecoy){T.missionMistakes+=1,Re.error(),dn("\u26A0\uFE0F TRAP MODULE! That policy hurts routing \u2014 check RFC Intel!","amber");return}if(a.openFlowSpec){Re.click(),T.drawerTab="flowspec",Gi();return}if(a.cableIdx!==void 0){ot?.triggerTetherRepair(a.cableIdx);return}a.cmd&&Vc(a.cmd,a.rid,!1)}}})}else if(T.drawerTab==="cli"){let s=(T.cliLogs[i.id]||[]).join(`
`),r=["show bgp summary","show bgp ipv4 unicast","show ip route",T.mission?.trace?`traceroute ${T.mission.trace.ip}`:"show run"];n.innerHTML=`
      <div class="cli-bonus-bar">\u{1F525} PRO CLI MODE: Manual commands earn <b>+50% Mastery XP Bonus</b>!</div>
      <div class="quick-cmds">${r.map(c=>`<button class="qc-btn" data-cmd="${Ie(c)}">${Ie(c)}</button>`).join("")}</div>
      <pre class="cli-out" id="cli-out">${Ie(s)}</pre>
      <form class="cli-form" id="cli-form">
        <span class="cli-prompt">${Ie(i.name)}#</span>
        <input id="cli-input" type="text" autocomplete="off" spellcheck="false" placeholder="Type BGP command or 'help'..." />
        <button type="submit" class="btn-run">RUN</button>
      </form>`;let o=document.getElementById("cli-out");o&&(o.scrollTop=o.scrollHeight),n.querySelectorAll(".qc-btn").forEach(c=>{c.onclick=()=>Vc(c.dataset.cmd,null,!1)});let a=document.getElementById("cli-form"),l=document.getElementById("cli-input");a.onsubmit=c=>{c.preventDefault(),l.value.trim()&&(Vc(l.value,null,!0),l.value="")},l.onkeydown=c=>{c.key==="ArrowUp"&&T.cliHistory.length?(c.preventDefault(),T.cliHistIdx=Math.min(T.cliHistory.length-1,T.cliHistIdx+1),l.value=T.cliHistory[T.cliHistIdx]):c.key==="ArrowDown"&&(c.preventDefault(),T.cliHistIdx=Math.max(-1,T.cliHistIdx-1),l.value=T.cliHistIdx===-1?"":T.cliHistory[T.cliHistIdx])}}else if(T.drawerTab==="rib"){let s=i.neighbors.map(l=>`<div class="rib-row">
        <div><strong>${Ie(l.ip)}</strong> <small>AS${l.remoteAs}</small></div>
        <span class="fsm-badge fsm-${l.fsmState.toLowerCase()}">${Ie(l.fsmState)}</span>
        <div class="rib-sub">${Ie(l.fsmReason)}</div>
      </div>`).join("")||'<div class="muted">No BGP peers configured.</div>',r=Object.entries(i.locRib),o=r.length?r.map(([l,c])=>c.candidates.map(h=>{let f=c.best?.id===h.id;return`<div class="rib-row ${f?"best":""}">
                  <div><strong>${f?"*>":"* "} ${Ie(l)}</strong> <small>via ${Ie(h.nextHop)}</small></div>
                  <div class="rib-meta">LP:${h.localPref} \xB7 MED:${h.med} \xB7 PATH:[${Ie(h.asPath.join(" ")||"local")}] \xB7 RPKI:${Ie(h.rpkiState)}</div>
                </div>`}).join("")).join(""):'<div class="muted">Loc-RIB empty.</div>',a=T.sim.links.map((l,c)=>`<div class="cable-row">
        <span>${l.plugged!==!1?"\u{1F7E2}":"\u26A1"} <strong>${Ie(l.label||`LINK-${c+1}`)}</strong> (${Ie(l.from)} \u2194 ${Ie(l.to)})</span>
        <button class="btn-sm ${l.plugged!==!1?"btn-ghost":"btn-amber"}" data-cidx="${c}">${l.plugged!==!1?"Unplug":"Tether [F]"}</button>
      </div>`).join("");n.innerHTML=`<div class="sec-h">BGP PEER FSM SESSIONS</div>${s}<div class="sec-h">BGP LOC-RIB TABLE</div>${o}<div class="sec-h">OPTICAL FIBER PATCH PANEL</div>${a}`,n.querySelectorAll("[data-cidx]").forEach(l=>{l.onclick=()=>ot?.triggerTetherRepair(Number(l.dataset.cidx))})}else if(T.drawerTab==="cfg")n.innerHTML=`<div class="sec-h">${Ie(T.vendor.toUpperCase())} LIVE CONFIGURATION \u2014 ${Ie(i.name)}</div><pre class="cli-out cfg-view">${Ie(bl(i,T.vendor))}</pre>`;else if(T.drawerTab==="flowspec"&&T.mission?.flowSpec){let s=T.mission.flowSpec,r=T.fsStats||Wi(T.fsRules,s.flows),o=T.fsRules[0]?.match||{};n.innerHTML=`
      <div class="fs-card">
        <div class="sec-h">\u{1F6E1}\uFE0F RFC 8955 BGP FLOWSPEC SHIELD (SAFI 133)</div>
        <p class="fs-desc">Deploy surgical L3/L4 FlowSpec filtering to raise the <strong>3D Geodesic Plasma Shield</strong> and vaporize DDoS traffic while keeping HTTPS 100% online!</p>
        <div class="fs-meters">
          <div class="meter"><span>DDoS Vaporized</span><strong class="${r.atkPct===100?"ok":"bad"}">${r.atkPct}%</strong></div>
          <div class="meter"><span>HTTPS Protected</span><strong class="${r.legPct===100?"ok":"bad"}">${r.legPct}%</strong></div>
        </div>
        <div class="fs-grid">
          <label>Dest Prefix<input id="fs-dst" value="${Ie(o.dstPrefix||s.target)}" /></label>
          <label>IP Proto (17=UDP, 6=TCP)<input id="fs-proto" value="${Ie(o.ipProto||"")}" placeholder="e.g. =17" /></label>
          <label>Source Port<input id="fs-sport" value="${Ie(o.srcPort||"")}" placeholder="e.g. =123" /></label>
          <label>Packet Len<input id="fs-len" value="${Ie(o.packetLength||"")}" placeholder="e.g. >=400" /></label>
        </div>
        <div class="fs-actions">
          <button class="btn-sm btn-emerald" id="fs-deploy">\u26A1 RAISE 3D FLOWSPEC SHIELD</button>
          ${T.save.diff!=="expert"?'<button class="btn-sm btn-cyan" id="fs-preset">Auto-Fill Signature</button>':""}
          <button class="btn-sm btn-ghost" id="fs-clear">Clear</button>
        </div>
        <div class="sec-h">LIVE TRAFFIC TELEMETRY</div>
        ${r.rows.map(l=>`<div class="rib-row ${l.isAttack?"atk-row":"leg-row"}"><div><strong>${Ie(l.label)}</strong> \xB7 ${l.gbps} Gbps</div><div class="rib-meta">Delivered: ${l.delivered} Gbps \xB7 <strong>${Ie(l.verdict)}</strong></div></div>`).join("")}
      </div>`,document.getElementById("fs-deploy").onclick=()=>{T.fsRules=[{match:{dstPrefix:document.getElementById("fs-dst").value.trim(),ipProto:document.getElementById("fs-proto").value.trim(),srcPort:document.getElementById("fs-sport").value.trim(),packetLength:document.getElementById("fs-len").value.trim()},action:{type:"discard"}}],T.fsStats=Wi(T.fsRules,s.flows),T.fsStats.atkPct===100&&T.fsStats.legPct===100?(Re.shield(),ti(220,"\u{1F6E1}\uFE0F 3D GEODESIC FLOWSPEC SHIELD ONLINE",null,"emerald")):(Re.error(),dn(`Filter check: DDoS blocked ${T.fsStats.atkPct}%, HTTPS safe ${T.fsStats.legPct}%`,"amber")),gl()};let a=document.getElementById("fs-preset");a&&(a.onclick=()=>{let l=s.preset.match;document.getElementById("fs-dst").value=l.dstPrefix||"",document.getElementById("fs-proto").value=l.ipProto||"",document.getElementById("fs-sport").value=l.srcPort||"",document.getElementById("fs-len").value=l.packetLength||"",Re.click()}),document.getElementById("fs-clear").onclick=()=>{T.fsRules=[],T.fsStats=Wi([],s.flows),gl()}}}function En(i,e){document.getElementById("modal-title").textContent=i,document.getElementById("modal-body").innerHTML=e,document.getElementById("modal-backdrop").classList.add("open")}function Jt(){document.getElementById("modal-backdrop").classList.remove("open")}function Lx(){let i=T.mission;En(`SECTOR ${String(i.num).padStart(2,"0")} \xB7 ${i.title}`,`<div class="brief-grid">
      <p class="brief-story">${Ie(i.story)}</p>
      <div class="brief-box"><strong>\u{1F3AF} MISSION OBJECTIVE</strong><p>${Ie(i.scenario)}</p></div>
      <div class="brief-box"><strong>\u{1F4D8} RFC ENGINEERING BRIEF</strong><ul>${i.rfc.map(e=>`<li>${_d(e)}</li>`).join("")}</ul></div>
      <div class="brief-box"><strong>\u2328\uFE0F CLI REFERENCE</strong><pre class="cli-out small">${Ie(i.vendorCheat)}</pre></div>
      <div class="modal-actions">
        <button class="btn-lg btn-cyan" id="brief-go">DEPLOY ARIA-7</button>
        <button class="btn-lg btn-ghost" id="brief-cli">OPEN TACTICAL DECK</button>
      </div>
    </div>`),document.getElementById("brief-go").onclick=()=>{Re.click(),Jt()},document.getElementById("brief-cli").onclick=()=>{Re.click(),Jt(),yi(!0,"tactical")}}function vd(i=45){let e=T.mission,t=e.num<15?e.num+1:1,n=T.missionMistakes===0&&i<95?"\u2605\u2605\u2605":T.missionMistakes<=1?"\u2605\u2605\u2606":"\u2605\u2606\u2606";En(`\u{1F3C6} SECTOR ${String(e.num).padStart(2,"0")} CLEARED \xB7 ${n}`,`<div class="brief-grid">
      <div class="victory-banner">RATING: <strong>${n}</strong> \xB7 TIME: <strong>${i}s</strong> \xB7 UNLOCKED: <strong>${Ie(e.unlock)}</strong></div>
      <div class="brief-box"><strong>\u2705 ENGINEERING BREAKDOWN</strong><p>${Ie(e.explain)}</p></div>
      <div class="modal-actions">
        <button class="btn-lg btn-gold" id="sol-quiz">QUIZ CHALLENGE (+150 XP)</button>
        <button class="btn-lg btn-emerald" id="sol-next">${e.num<15?`NEXT SECTOR ${t} \u2192`:"\u{1F3C6} GLOBAL LEADERBOARD"}</button>
        <button class="btn-lg btn-ghost" id="sol-stay">KEEP EXPLORING</button>
      </div>
    </div>`),document.getElementById("sol-quiz").onclick=()=>{Re.click(),qc()},document.getElementById("sol-next").onclick=()=>{Re.click(),Jt(),e.num<15?ki(t,!1):zr()},document.getElementById("sol-stay").onclick=()=>{Re.click(),Jt()}}function md(){let i=uh.map(t=>`<div class="cert-chip ${t.fn(T.save)?"unlocked":""}">${t.icon} ${Ie(t.name)}</div>`).join(""),e=wn.map(t=>{let n=T.save.done.includes(t.num),s=T.mode==="campaign"&&t.num===T.mission.num;return`<button class="mission-card ${n?"cleared":""} ${s?"active":""}" data-mnum="${t.num}">
      <div class="mc-top"><span>LVL ${String(t.num).padStart(2,"0")}</span><span>${n?"\u2714 CLEARED":`+${t.xp} XP`}</span></div>
      <div class="mc-title">${Ie(t.title)}</div>
      <div class="mc-env">${Ie(t.env)}</div>
    </button>`}).join("");En("CAMPAIGN SECTORS (15 LEVELS) & CERTIFICATIONS",`<div class="certs-row">${i}</div><div class="missions-grid">${e}</div>`),document.querySelectorAll(".mission-card").forEach(t=>{t.onclick=()=>{Re.click(),Jt(),document.getElementById("main-menu")?.classList.remove("open"),ki(Number(t.dataset.mnum),!1)}})}function qc(){let i=T.mission,e=()=>{let t=i.quiz.map((n,s)=>{let r=`${i.num}-${s}`,o=T.save.quizAns[r],a=o!==void 0;return`<div class="quiz-q">
        <div class="qq-title">Q${s+1}. ${Ie(n.q)}</div>
        <div class="qq-opts">${n.opts.map((l,c)=>{let h="q-opt";return a&&(c===n.ans?h+=" correct":c===o&&(h+=" wrong")),`<button class="${h}" data-qi="${s}" data-oi="${c}" ${a?"disabled":""}>${Ie(l)}</button>`}).join("")}</div>
        ${a?`<div class="qq-exp">${o===n.ans?"\u2705 Correct!":"\u274C Review:"} ${Ie(n.exp)}</div>`:""}
      </div>`}).join("");En(`KNOWLEDGE ASSESSMENT \xB7 LEVEL ${i.num}`,`<div class="quiz-wrap">${t}</div>`),document.querySelectorAll(".q-opt").forEach(n=>{n.onclick=()=>{let s=Number(n.dataset.qi),r=Number(n.dataset.oi),o=`${i.num}-${s}`;T.save.quizAns[o]=r,r===i.quiz[s].ans?(Re.core(),T.save.quizDone[o]||(T.save.quizDone[o]=!0,ti(50,"\u2714 QUIZ ANSWER CORRECT",null,"emerald"))):Re.error(),zi(),e()}})};e()}async function zr(){En("\u{1F3C6} GLOBAL AUTONOMOUS ENGINEER LEADERBOARD",'<div class="muted">Syncing live telemetry...</div>');try{let e=await(await fetch("/api/leaderboard")).json(),t=(e.entries||[]).map((r,o)=>`
      <tr class="${T.user&&T.user.id===r.id?"me-row":""}">
        <td>#${o+1}</td>
        <td><strong>${Ie(r.name)}</strong> <small>@${Ie(r.username)}</small></td>
        <td>${Ie(r.cert)}</td>
        <td>${r.missions}/15</td>
        <td>${r.quizzes}/45</td>
        <td class="xp-col">${Number(r.score).toLocaleString()} XP</td>
      </tr>`).join(""),n=T.user?`<div class="lb-cta ok">Signed in as <strong>${Ie(T.user.displayName)}</strong> (@${Ie(T.user.username)}) \u2014 XP & progress auto-sync live!</div>`:'<div class="lb-cta">Playing as Guest \u2014 <button class="btn-sm btn-cyan" id="lb-join">Create Account / Sign In</button> to claim your rank on the live global leaderboard!</div>';En(`\u{1F3C6} GLOBAL LEADERBOARD (${e.stats?.totalEngineers||0} ENGINEERS)`,`${n}<div class="lb-table-wrap"><table class="lb-table"><thead><tr><th>Rank</th><th>Engineer</th><th>Certification</th><th>Levels</th><th>Quiz</th><th>Score</th></tr></thead><tbody>${t||'<tr><td colspan="6" class="muted">No engineers yet \u2014 sign up to claim #1!</td></tr>'}</tbody></table></div>`);let s=document.getElementById("lb-join");s&&(s.onclick=()=>Hr("register"))}catch{En("\u{1F3C6} GLOBAL LEADERBOARD",'<div class="muted">Unable to reach leaderboard API right now.</div>')}}function Hr(i="login"){if(T.user){En("ENGINEER PROFILE",`<div class="auth-box"><div class="profile-card"><div class="pc-name">${Ie(T.user.displayName)}</div><div class="pc-sub">@${Ie(T.user.username)} \xB7 ${Ie(T.user.cert)}</div><div class="pc-stats"><span>${T.save.score.toLocaleString()} XP</span><span>${T.save.done.length}/15 Levels</span></div></div><div class="modal-actions"><button class="btn-lg btn-cyan" id="auth-lb">LEADERBOARD</button><button class="btn-lg btn-ghost" id="auth-logout">SIGN OUT</button></div></div>`),document.getElementById("auth-lb").onclick=()=>zr(),document.getElementById("auth-logout").onclick=async()=>{await fetch("/api/auth/logout",{method:"POST"}),T.user=null,Gr(),Jt(),dn("Signed out","cyan")};return}let e=i==="register";En(e?"CREATE ENGINEER ACCOUNT":"ENGINEER SIGN IN",`<div class="auth-box">
      <div class="auth-tabs"><button class="atab ${e?"":"active"}" id="tab-login">Sign In</button><button class="atab ${e?"active":""}" id="tab-reg">Create Account</button></div>
      <form id="auth-form" class="auth-form">
        <label>Username<input id="a-user" required minlength="3" maxlength="24" placeholder="e.g. bgp_ace" /></label>
        ${e?'<label>Callsign / Display Name<input id="a-name" maxlength="28" placeholder="e.g. Cmdr. ARIA" /></label>':""}
        <label>Password<input id="a-pass" type="password" required minlength="4" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" /></label>
        <div id="auth-err" class="auth-err"></div>
        <button type="submit" class="btn-lg btn-cyan">${e?"CREATE ACCOUNT & SYNC SCORE":"SIGN IN"}</button>
      </form>
    </div>`),document.getElementById("tab-login").onclick=()=>Hr("login"),document.getElementById("tab-reg").onclick=()=>Hr("register"),document.getElementById("auth-form").onsubmit=async t=>{t.preventDefault();let n=document.getElementById("a-user").value.trim(),s=document.getElementById("a-pass").value,r=document.getElementById("a-name")?.value.trim()||n,o=document.getElementById("auth-err");o.textContent="";try{let a=await fetch(e?"/api/auth/register":"/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e?{username:n,password:s,displayName:r,initialProgress:T.save}:{username:n,password:s})}),l=await a.json();if(!a.ok){o.textContent=l.error||"Authentication failed.",Re.error();return}T.user=l.user,T.save={diff:l.user.diff||T.save.diff,score:Math.max(T.save.score,l.user.score||0),streak:Math.max(T.save.streak,l.user.streak||0),curNum:l.user.curNum||T.save.curNum,done:[...new Set([...T.save.done,...l.user.done||[]])].sort((c,h)=>c-h),quizDone:{...T.save.quizDone,...l.user.quizDone||{}},quizAns:{...T.save.quizAns,...l.user.quizAns||{}}},zi(),Gr(),Re.victory(),Jt(),dn(`Welcome aboard, ${T.user.displayName}!`,"emerald")}catch{o.textContent="Network error."}}}function Xc(){En("\u2699\uFE0F GRAPHICS, CAMERA & SYSTEM SETTINGS",`<div class="settings-box">
      <div class="set-row"><span>UnrealBloom Glow Intensity</span><input id="set-bloom" type="range" min="0" max="1.2" step="0.05" value="${ot?.bloomStrength??.42}" /></div>
      <div class="set-row"><span>Camera Perspective</span><div class="seg-btns"><button class="btn-sm btn-ghost" data-cam="3rd">3rd Person</button><button class="btn-sm btn-ghost" data-cam="1st">1st Visor</button><button class="btn-sm btn-ghost" data-cam="orbital">Orbital</button></div></div>
      <div class="set-row"><span>Difficulty Mode</span><div class="seg-btns"><button class="btn-sm ${T.save.diff==="beginner"?"btn-cyan":"btn-ghost"}" data-diff="beginner">Beginner</button><button class="btn-sm ${T.save.diff==="professional"?"btn-cyan":"btn-ghost"}" data-diff="professional">Pro</button><button class="btn-sm ${T.save.diff==="expert"?"btn-cyan":"btn-ghost"}" data-diff="expert">Expert</button></div></div>
      <div class="set-row"><span>Sci-Fi Audio Synthesizer</span><button class="btn-sm btn-cyan" id="set-audio">${Re.enabled?"\u{1F50A} ENABLED":"\u{1F507} MUTED"}</button></div>
      <div class="modal-actions"><button class="btn-lg btn-ghost" id="set-reset">RESET LEVEL</button><button class="btn-lg btn-cyan" id="set-menu">MAIN MENU</button></div>
    </div>`),document.getElementById("set-bloom").oninput=i=>ot?.setBloomStrength(Number(i.target.value)),document.querySelectorAll("[data-cam]").forEach(i=>{i.onclick=()=>ot?.cycleCamera(i.dataset.cam)}),document.querySelectorAll("[data-diff]").forEach(i=>{i.onclick=()=>{T.save.diff=i.dataset.diff,zi(),Wr(),xd(),Xc()}}),document.getElementById("set-audio").onclick=()=>{Re.enabled=!Re.enabled,document.getElementById("btn-audio").textContent=Re.enabled?"\u{1F50A}":"\u{1F507}",Xc()},document.getElementById("set-reset").onclick=()=>{Jt(),T.mode==="arcade"?kr(0):ki(T.mission.num,!1)},document.getElementById("set-menu").onclick=()=>{Jt(),document.getElementById("main-menu").classList.add("open")}}async function Nx(){wx();try{let i=await fetch("/api/auth/me");if(i.ok){let e=await i.json();e.user&&(T.user=e.user,T.save={diff:e.user.diff||T.save.diff,score:Math.max(T.save.score,e.user.score||0),streak:Math.max(T.save.streak,e.user.streak||0),curNum:e.user.curNum||1,done:[...new Set([...T.save.done,...e.user.done||[]])].sort((t,n)=>t-n),quizDone:{...T.save.quizDone,...e.user.quizDone||{}},quizAns:{...T.save.quizAns,...e.user.quizAns||{}}})}}catch{}ki(T.save.curNum||1,!1),document.querySelectorAll(".diff-pill").forEach(i=>{i.classList.toggle("active",i.dataset.diff===T.save.diff),i.onclick=()=>{Re.click(),T.save.diff=i.dataset.diff,document.querySelectorAll(".diff-pill").forEach(e=>e.classList.toggle("active",e===i)),zi()}}),document.getElementById("menu-play").onclick=()=>{Re.victory(),document.getElementById("main-menu").classList.remove("open"),ki(T.save.curNum||1,!1),dn("\u{1F680} ARIA-7 LIVE \xB7 [Q] Blast Drones \xB7 [F] Carry/Tether Fiber \xB7 [E] Tactical BGP Deck \xB7 Jump Pads Active!","cyan")},document.getElementById("menu-arcade").onclick=()=>{Re.purge(),document.getElementById("main-menu").classList.remove("open"),kr(0)},document.getElementById("menu-missions").onclick=()=>{Re.click(),md()},document.getElementById("menu-leaderboard").onclick=()=>{Re.click(),zr()},document.getElementById("menu-account").onclick=()=>{Re.click(),Hr("login")},document.getElementById("btn-cam").onclick=()=>{Re.click(),ot?.cycleCamera()},document.getElementById("btn-audio").onclick=i=>{Re.enabled=!Re.enabled,i.currentTarget.textContent=Re.enabled?"\u{1F50A}":"\u{1F507}"},document.getElementById("btn-account").onclick=()=>{Re.click(),Hr("login")},document.getElementById("btn-settings").onclick=()=>{Re.click(),Xc()},document.getElementById("dock-pulse").onclick=()=>ot?.firePlasmaPulse(),document.getElementById("dock-interact").onclick=()=>{Re.click(),ml(T.proxRouter?.id||T.selectedRid,!0)},document.getElementById("dock-tether").onclick=()=>ot?.handleFiberActionKey(),document.getElementById("dock-flowspec").onclick=()=>{Re.click(),yi(!0,"flowspec")},document.getElementById("dock-arcade").onclick=()=>{Re.purge(),kr(0)},document.getElementById("dock-missions").onclick=()=>{Re.click(),md()},document.getElementById("dock-quiz").onclick=()=>{Re.click(),qc()},document.getElementById("dock-lb").onclick=()=>{Re.click(),zr()},document.getElementById("drawer-close").onclick=()=>{Re.click(),yi(!1)},document.getElementById("drawer-vendor").onchange=i=>{T.vendor=i.target.value,Re.click(),Gi()},document.querySelectorAll(".dtab").forEach(i=>{i.onclick=()=>{Re.click(),T.drawerTab=i.dataset.tab,Gi()}}),document.getElementById("modal-close").onclick=Jt,document.getElementById("modal-backdrop").onclick=i=>{i.target.id==="modal-backdrop"&&Jt()},window.addEventListener("keydown",i=>{i.key==="Escape"&&(document.getElementById("modal-backdrop").classList.contains("open")?Jt():T.drawerOpen&&yi(!1))})}Nx();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
