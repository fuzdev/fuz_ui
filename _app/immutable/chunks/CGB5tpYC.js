import{At as e,Et as t,Ft as n,It as r,K as i,St as a,W as o,X as s,Y as c,Z as l,_t as u,bt as d,gt as f,jt as p,mt as m,tt as h}from"./DC5vXTKl.js";import{t as g}from"./W548XaQ8.js";import{n as _}from"./DX0I8B4E.js";import{t as v}from"./ANJpw7I_.js";import{t as y}from"./B9akhkdk.js";var b=i(`<section><p>Preserves a button's normal width while animating.</p> <p>While <code>pending</code> the button is <code>aria-disabled</code> rather than natively <code>disabled</code>: it keeps focus and its accessible name, and it swallows clicks, so
			neither <code>onclick</code> nor a form submit runs twice. Pass <code>disabled</code> for a
			button that can't act at all.</p> <aside><p>This component may be replaced with an action in the future or otherwise change.</p></aside> <!> <p><button type="button">toggle the pending status of the buttons below</button></p> <!> <p><!></p> <!> <!></section>`);function x(i,s){p(s,!0);let x=_(`PendingButton`),S=a(!1),C=a(!0);y(i,{get tome(){return x},children:(e,i)=>{var a=b(),s=u(m(a),6);g(s,{lang:`ts`,dangerous_raw_html:`<span class="token_special_keyword">import</span> <span class="token_capitalized_identifier token_class_name">PendingButton</span> <span class="token_special_keyword">from</span> <span class="token_string">'@fuzdev/fuz_ui/PendingButton.svelte'</span><span class="token_punctuation">;</span>`});var p=u(s,2),_=f(p),y=u(p,2);{let e=t(()=>`<PendingButton
	pending={${h(S)}}
	onclick={() => (pending_1 = !pending_1)}
>
	do something async
</PendingButton>`);g(y,{get content(){return h(e)}})}var x=u(y,2),w=m(x);v(w,{get pending(){return h(S)},onclick:()=>d(S,!h(S)),children:(e,t)=>{n();var r=c(`do something async`);o(e,r)},$$slots:{default:!0}}),r(x);var T=u(x,2);{let e=t(()=>`<PendingButton
	pending={${h(C)}}
	onclick={() => (pending_2 = !pending_2)}
>
	do another
</PendingButton>`);g(T,{get content(){return h(e)}})}var E=u(T,2);v(E,{get pending(){return h(C)},onclick:()=>d(C,!h(C)),children:(e,t)=>{n();var r=c(`do another`);o(e,r)},$$slots:{default:!0}}),r(a),l(`click`,_,()=>{d(S,!h(S)),d(C,!h(C))}),o(e,a)},$$slots:{default:!0}}),e()}s([`click`]);export{x as t};