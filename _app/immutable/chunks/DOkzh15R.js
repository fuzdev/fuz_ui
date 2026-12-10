import{Ct as e,Dt as t,G as n,J as r,Mt as i,Nt as a,Ot as o,U as s,X as c,Y as l,_t as u,et as d,ft as f,ht as p,mt as m,yt as h}from"./BiZ_fy9T.js";import{t as g}from"./0UF2qRsO.js";import{n as _}from"./BCzuZWS1.js";import{t as v}from"./vssoJSXz.js";import{t as y}from"./jjDWMCp5.js";var b=n(`<section><p>Preserves a button's normal width while animating.</p> <p>While <code>pending</code> the button is <code>aria-disabled</code> rather than natively <code>disabled</code>: it keeps focus and its accessible name, and it swallows clicks, so
			neither <code>onclick</code> nor a form submit runs twice. Pass <code>disabled</code> for a
			button that can't act at all.</p> <aside><p>This component may be replaced with an action in the future or otherwise change.</p></aside> <!> <p><button type="button">toggle the pending status of the buttons below</button></p> <!> <p><!></p> <!> <!></section>`);function x(n,l){o(l,!0);let x=_(`PendingButton`),S=h(!1),C=h(!0);y(n,{get tome(){return x},children:(t,n)=>{var o=b(),l=p(f(o),6);g(l,{lang:`ts`,dangerous_raw_html:`<span class="token_special_keyword">import</span> <span class="token_capitalized_identifier token_class_name">PendingButton</span> <span class="token_special_keyword">from</span> <span class="token_string">'@fuzdev/fuz_ui/PendingButton.svelte'</span><span class="token_punctuation">;</span>`});var h=p(l,2),_=m(h),y=p(h,2);{let t=e(()=>`<PendingButton
	pending={${d(S)}}
	onclick={() => (pending_1 = !pending_1)}
>
	do something async
</PendingButton>`);g(y,{get content(){return d(t)}})}var x=p(y,2),w=f(x);v(w,{get pending(){return d(S)},onclick:()=>u(S,!d(S)),children:(e,t)=>{i();var n=r(`do something async`);s(e,n)},$$slots:{default:!0}}),a(x);var T=p(x,2);{let t=e(()=>`<PendingButton
	pending={${d(C)}}
	onclick={() => (pending_2 = !pending_2)}
>
	do another
</PendingButton>`);g(T,{get content(){return d(t)}})}var E=p(T,2);v(E,{get pending(){return d(C)},onclick:()=>u(C,!d(C)),children:(e,t)=>{i();var n=r(`do another`);s(e,n)},$$slots:{default:!0}}),a(o),c(`click`,_,()=>{u(S,!d(S)),u(C,!d(C))}),s(t,o)},$$slots:{default:!0}}),t()}l([`click`]);export{x as t};