/* Playwright 전용 브라우저 없이, 컴퓨터에 깔린 Edge(없으면 Chrome)로 check.js 를 돌린다.
   node -r ./tools/edge.cjs tools/check.js */
const{chromium}=require('playwright'),launch=chromium.launch.bind(chromium);
chromium.launch=async o=>{for(const channel of['msedge','chrome'])try{return await launch({...o,channel})}catch(e){console.log(channel,e.message.split('\n')[0])}throw Error('Edge 나 Chrome 을 찾지 못했어요')};
