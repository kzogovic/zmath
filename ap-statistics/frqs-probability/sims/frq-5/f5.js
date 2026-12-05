(function(){const ZL=window.ZL={labs:{},viz:{}};const V=[0,2,10,50],Pp=[.816,.15,.03,.004];
ZL.labs.tix=el=>Z.labRV(el,{vals:V,probs:Pp,labels:['$0','$2','$10','$50'],steps:'Scratch tickets',play:()=>{const v=Z.pick(V,Pp);return {v,d:`prize <b>$${v}</b> → net ${Z.money(v-2)}.`}},fmt:v=>'$'+(+v).toFixed(2),mu:.8,sd:3.6,rlo:0,rhi:3,ev:[{t:'P(any prize)',f:v=>v>0,exact:'0.184',key:'win'},{t:'P(prize more than $2)',f:v=>v>2,exact:'0.034',key:'real'}],key:{mean:'ew'},extra:(X,m)=>`Average net per ticket = <b>${Z.money(m-2)}</b> (theory −$1.20).`});
ZL.labs.ten=el=>Z.labBinom(el,{n:10,p:.184,what:'winning tickets',steps:'Buy 10 tickets',ev:{t:'at least one winner',f:k=>k>=1,exact:'0.869',key:'ten'}});
ZL.labs.store=el=>Z.labBinom(el,{n:600,p:.004,what:'$50 winners',lo:0,hi:10,steps:'Simulate months of 600 tickets',ev:{t:'3 or more $50 winners',f:k=>k>=3,exact:'0.431',key:'store'}});
})();
