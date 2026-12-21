import{$ as e,At as t,B as n,D as r,E as i,Et as a,F as o,Ft as s,G as c,It as l,K as u,L as d,N as f,Ot as p,Q as m,S as h,St as g,T as _,W as v,X as y,Y as b,Z as x,_t as S,b as C,bt as w,c as T,f as E,gt as D,h as O,ht as k,i as A,jt as j,k as M,l as N,lt as P,m as F,mt as I,n as L,o as R,p as z,pt as B,t as V,tt as H,u as U,ut as W,w as ee,x as te,y as ne,zt as re}from"./DC5vXTKl.js";import{t as ie}from"./BTimN5MV.js";import{n as ae}from"./DX0I8B4E.js";import{a as oe}from"./DzJbRhhb.js";import{t as G}from"./W548XaQ8.js";import{t as K}from"./Dj05PkGf.js";import{n as q,t as J}from"./Cz38ZY14.js";import{t as Y}from"./Bu_7Sk_r.js";import{a as se,i as ce,n as le,o as ue,r as de,t as fe}from"./CQ4gycFm.js";import{a as pe,c as me,d as he,f as ge,h as _e,i as ve,l as ye,m as be,n as xe,o as Se,p as X,r as Ce,s as we,t as Te,u as Ee}from"./BSBtw5QU.js";import{t as De}from"./U3DCE4-f.js";import{o as Oe}from"./DcJnqQxM.js";import{r as Z}from"./BNhgY4kg.js";import{l as ke}from"./CghY2aYM.js";import{r as Ae,t as je}from"./qbkkzwMh.js";import{t as Me}from"./BkltBeY-.js";import{t as Ne}from"./BnPlLGPQ.js";import{h as Pe}from"./C4JatdFc.js";import{c as Fe}from"./CKaaSNp3.js";import{t as Ie}from"./-Io1ITy6.js";import{t as Le}from"./CASyQId_.js";import{n as Re,t as ze}from"./DwS1zF0k.js";import"./BfeUqne3.js";var Be=new Set([`$$slots`,`$$events`,`$$legacy`,`tag`,`entries`,`children`]);function Q(e,n){j(n,!0);let r=V(n,`tag`,3,`span`),i=L(n,Be);var a=c(),o=k(a);ee(o,r,!1,(e,t)=>{h(e,()=>le(n.entries)),z(e,()=>({...i,[E]:{display:`contents`}}));var r=c(),a=k(r);d(a,()=>n.children),v(t,r)}),v(e,a),t()}var Ve=u(`<div class="contextmenu-root svelte-1472w04" role="group"><!></div>`),He=u(`<!> <!>`,1);function Ue(n,r){j(r,!0);let i=V(r,`contextmenu`,19,()=>new fe),o=V(r,`longpress_move_tolerance`,3,21),s=V(r,`longpress_duration`,3,633),u=V(r,`bypass_with_tap_then_longpress`,3,!0),p=V(r,`bypass_window`,3,750),_=V(r,`bypass_move_tolerance`,3,11),y=V(r,`open_offset_x`,3,-2),b=V(r,`open_offset_y`,3,-2),C=V(r,`scoped`,3,!1),T=V(r,`link_entry`,3,Ce),E=V(r,`text_entry`,3,pe),D=V(r,`separator_entry`,3,ve);ce.set(()=>i()),de(()=>C());let O=g(void 0),A=0,M=0,N=null,P=!1,F=new Se,L=new we,R=()=>{document.body.classList.add(`contextmenu-pending`)},z=()=>{document.body.classList.remove(`contextmenu-pending`)},U=()=>{P=!1,N!==null&&(clearTimeout(N),N=null),z()},W=()=>{U(),F.reset()},ee=a(()=>({open_offset_x:y(),open_offset_y:b(),link_enabled:T()!==null,text_enabled:E()!==null,separator_enabled:D()!==null})),te=e=>{if(!F.consume()){if(P){if(H(O)?.contains(e.target))return;W(),Z(e)}else Ee(e,i(),H(O),L,H(ee))&&W()}},ne=e=>{P=!1,L.touchstart();let{touches:t,target:n}=e;if(i().opened||t.length!==1||!ye(n,e.shiftKey)){W();return}let{clientX:r,clientY:a}=t[0];u()&&F.track(r,a,p(),_())||(A=r,M=a,R(),N!==null&&U(),N=setTimeout(()=>{P=!0,z(),ue(n,A+y(),M+b(),i(),H(ee))&&L.opened()},s()))},re=e=>{if(N===null||i().opened)return;let{touches:t}=e;if(t.length!==1)return;let{clientX:n,clientY:r}=t[0];Math.hypot(n-A,r-M)>o()?U():e.preventDefault()},ie=e=>{L.touchend(e),N!==null&&U(),F.consume()},ae=()=>{L.reset(),W()},oe=t=>{let n={passive:!0,capture:!0},r={passive:!1,capture:!0},i=e(t,`touchstart`,ne,n),a=e(t,`touchmove`,re,r),o=e(t,`touchend`,ie,r),s=e(t,`touchcancel`,ae,n);return()=>{i(),a(),o(),s()}};var G=He();m(`contextmenu`,B,function(...e){(C()?void 0:te)?.apply(this,e)}),h(B,()=>C()?void 0:oe);var K=k(G),q=e=>{var t=Ve(),n=I(t);d(n,()=>r.children),l(t),h(t,()=>oe),x(`contextmenu`,t,te),v(e,t)},J=e=>{var t=c(),n=k(t);d(n,()=>r.children),v(e,t)};f(K,e=>{C()?e(q):e(J,-1)});var Y=S(K,2);xe(Y,{get contextmenu(){return i()},get open_guard(){return L},get link_entry(){return T()},get text_entry(){return E()},get separator_entry(){return D()},get el(){return H(O)},set el(e){w(O,e)}}),v(n,G),t()}y([`contextmenu`]);var $=Oe(()=>new We(`standard`)),We=class{#e=g();get variant(){return H(this.#e)}set variant(e){w(this.#e,e)}#t=a(()=>this.variant===`standard`?Te:Ue);get component(){return H(this.#t)}set component(e){w(this.#t,e)}#n=a(()=>this.component===Te?`ContextmenuRoot`:`ContextmenuRootForSafariCompatibility`);get name(){return H(this.#n)}set name(e){w(this.#n,e)}constructor(e=`standard`){this.variant=e}},Ge=u(`<fieldset><legend><h4>Selected root component:</h4></legend> <label class="row"><input type="radio"/> <div>standard <!></div></label> <label class="row"><input type="radio"/> <div>iOS compat <!></div></label></fieldset>`);function Ke(e,n){j(n,!0);let r=[],i=$.get();var a=Ge(),o=S(I(a),2),s=I(o);F(s),s.value=s.__value=`standard`;var c=S(s,2),u=S(I(c));Y(u,{name:`ContextmenuRoot`}),l(c),l(o);var d=S(o,2),f=I(d);F(f),f.value=f.__value=`compat`;var p=S(f,2),m=S(I(p));Y(m,{name:`ContextmenuRootForSafariCompatibility`}),l(p),l(d),l(a),N(r,[],s,()=>i.variant,e=>i.variant=e),N(r,[],f,()=>i.variant,e=>i.variant=e),v(e,a),t()}var qe=u(`<p class="panel p_md">alert B -- also inherits A</p>`),Je=u(`<div class="panel p_md mb_lg"><p>alert A -- rightclick or longpress here to open the contextmenu</p> <!></div>`),Ye=u(`<code>navigator.vibrate</code>`),Xe=u(`<!> <p>Fuz provides a customizable contextmenu that overrides the system contextmenu to provide helpful
		capabilities to users. Popular websites with similar features include Google Docs and Discord.
		Below are caveats about this breaking some user expectations, and a workaround for iOS Safari
		support. See also the <!> docs and <a href="https://www.w3.org/TR/uievents/#event-type-contextmenu">w3 spec</a>.</p> <p>When you rightclick inside a <!>, or longpress on touch
		devices, it searches the DOM tree for behaviors defined with <!> starting from the target element up to the root. If any
		behaviors are found, the Fuz contextmenu opens, showing all contextually available actions. If
		no behaviors are found, the default system contextmenu opens.</p> <p>Here's a <code> </code> with a <!> inside
		another <!>:</p> <!> <!> <p>This simple hierarchical pattern gives users the full contextual actions by default -- not just
		the actions for the target being clicked, but all ancestor actions too. This means users don't
		need to hunt for specific parent elements to find the desired action, unlike many systems --
		instead, all actions in the tree are available, improving UX convenience and predictability at
		the cost of more noisy menus. Developers can opt out of this inheritance behavior by simply not
		nesting <!> declarations, and submenus are useful for
		managing complexity.</p> <h4>Mouse and keyboard:</h4> <ul><li>rightclick opens the Fuz contextmenu and not the system contextmenu (minus current exceptions
			for input/textarea/contenteditable)</li> <li>holding Shift opens the system contextmenu, bypassing the Fuz contextmenu</li> <li>keyboard navigation and activation should work similarly to the W3C <a href="https://www.w3.org/WAI/ARIA/apg/patterns/menubar/">APG menubar pattern</a></li></ul> <h4>Touch devices:</h4> <ul><li>longpress opens the Fuz contextmenu and not the system contextmenu (minus current exceptions
			for input/textarea/contenteditable)</li> <li>tap-then-longpress opens the system contextmenu or performs other default behavior like
			selecting text, bypassing the Fuz contextmenu</li> <li>tap-then-longpress can't work for clickable elements like links; longpress on the first
			contextmenu entry for those cases (double-longpress)</li></ul> <h4>All devices:</h4> <ul><li>opening the contextmenu on the contextmenu itself shows the system contextmenu, bypassing the
			Fuz contextmenu</li> <li>opening the contextmenu attempts haptic feedback with <!></li></ul> <!>`,1);function Ze(e,i){j(i,!0);let o=$.get(),c=a(()=>o.component),u=a(()=>o.name);q(e,{children:(e,t)=>{var i=Xe(),o=k(i);J(o,{text:`Introduction`});var d=S(o,2),f=S(I(d));K(f,{path:`Web/API/Element/contextmenu_event`}),s(3),l(d);var p=S(d,2),m=S(I(p));Y(m,{name:`ContextmenuRoot`});var h=S(m,2);Y(h,{name:`Contextmenu`}),s(),l(p);var g=S(p,2),_=S(I(g)),y=D(_,!0),x=S(_,2);Y(x,{name:`Contextmenu`});var C=S(x,2);Y(C,{name:`Contextmenu`}),s(),l(g);var w=S(g,2);r(w,()=>H(c),(e,t)=>{t(e,{scoped:!0,children:(e,t)=>{Q(e,{entries:e=>{X(e,{run:()=>alert(`alert A`),children:(e,t)=>{s();var n=b(`alert A`);v(e,n)},$$slots:{default:!0}})},children:(e,t)=>{var n=Je();Q(S(I(n),2),{entries:e=>{X(e,{run:()=>alert(`alert B`),children:(e,t)=>{s();var n=b(`alert B`);v(e,n)},$$slots:{default:!0}})},children:(e,t)=>{var n=qe();v(e,n)},$$slots:{entries:!0,default:!0}}),l(n),v(e,n)},$$slots:{entries:!0,default:!0}})},$$slots:{default:!0}})});var T=S(w,2);De(T,{summary:e=>{s();var t=b(`view code`);v(e,t)},children:(e,t)=>{{let t=a(()=>`<${H(u)}>
	<Contextmenu>
		{#snippet entries()}
			<ContextmenuEntry run={() => alert('alert A')}>
				alert A
			</ContextmenuEntry>
		{/snippet}
		<div class="panel p_md mb_lg">
			<p>alert A -- rightclick or longpress here to open the contextmenu</p>
			<Contextmenu>
				{#snippet entries()}
					<ContextmenuEntry run={() => alert('alert B')}>
						alert B
					</ContextmenuEntry>
				{/snippet}
				<p class="panel p_md">
					alert B -- also inherits A
				</p>
			</Contextmenu>
		</div>
	</Contextmenu>
</${H(u)}>`);G(e,{get content(){return H(t)}})}},$$slots:{summary:!0,default:!0}});var E=S(T,2),O=S(I(E));Y(O,{name:`Contextmenu`}),s(),l(E);var A=S(E,12),j=S(I(A),2),M=S(I(j));K(M,{path:`Web/API/Navigator/vibrate`,children:(e,t)=>{var n=Ye();v(e,n)},$$slots:{default:!0}}),l(j),l(A),Ke(S(A,2),{}),P(()=>n(y,H(u))),v(e,i)},$$slots:{default:!0}}),t()}var Qe=u(`<span class="font_family_mono">contextmenu</span> event`,1),$e=u(`<!> <p>Fuz provides two versions of the contextmenu root component with different tradeoffs due to iOS
		Safari not supporting the <code>contextmenu</code> event as of October 2025, see <a href="https://bugs.webkit.org/show_bug.cgi?id=213953">WebKit bug #213953</a>.</p> <p>Use <!> by default for better performance and haptic
		feedback. Use <!> only if you need
		iOS Safari support.</p> <h4>ContextmenuRoot</h4> <ul><li>standard, default implementation</li> <li>relies on the browser's <!></li> <li>much simpler, better performance with fewer and less intrusive event handlers, fewer edge
			cases that can go wrong</li> <li>does not work on iOS Safari until <a href="https://bugs.webkit.org/show_bug.cgi?id=213953">WebKit bug #213953</a> is fixed</li></ul> <h4>ContextmenuRootForSafariCompatibility</h4> <ul><li>opt-in hacky alternative when iOS support is needed</li> <li>implements custom longpress detection to work around iOS Safari's lacking <a href="https://bugs.webkit.org/show_bug.cgi?id=213953"><code>contextmenu</code> event support</a></li> <li>degraded experience because some browsers (including mobile Chrome) block <code>navigator.vibrate</code> haptic feedback due to the timeout-based gesture detection
			(because it's not a direct user action)</li> <li>works on all devices including iOS Safari</li> <li>more complex implementation with custom touch event handling and gesture detection, may cause
			edge case UX problems on some devices</li> <li>a longpress is cancelled if you move the touch past a threshold before it triggers</li> <li>opt into this version only if you need iOS Safari support</li></ul> <!>`,1),et=u(`<!> <p>The Fuz contextmenu provides powerful app-specific UX, but it breaks from normal browser
		behavior by replacing the system contextmenu.</p> <p>To mitigate the downsides:</p> <ul><li>The Fuz contextmenu only replaces the system contextmenu when the DOM tree has defined
			behaviors. Note that <code>a</code> links have default contextmenu behaviors unless disabled.
			Other interactive elements may have default behaviors added in the future.</li> <li>The Fuz contextmenu does not open on elements that allow clipboard pasting like inputs,
			textareas, and contenteditables -- however this may change for better app integration, or be
			configurable.</li> <li>To bypass on devices with a keyboard, hold Shift while rightclicking.</li> <li>To bypass on touch devices (e.g. to select text), use tap-then-longpress instead of longpress.</li> <li>Triggering the contextmenu inside the Fuz contextmenu shows the system contextmenu.</li></ul> <p>See also the <!> docs and the <a href="https://www.w3.org/TR/uievents/#event-type-contextmenu">w3 spec</a>.</p>`,1),tt=u(`<!> <!>`,1);function nt(e){var t=tt(),n=k(t);q(n,{children:(e,t)=>{var n=$e(),r=k(n);J(r,{text:`iOS compatibility`});var i=S(r,4),a=S(I(i));Y(a,{name:`ContextmenuRoot`});var o=S(a,2);Y(o,{name:`ContextmenuRootForSafariCompatibility`}),s(),l(i);var c=S(i,4),u=S(I(c),2),d=S(I(u));K(d,{path:`Web/API/Element/contextmenu_event`,children:(e,t)=>{var n=Qe();s(),v(e,n)},$$slots:{default:!0}}),l(u),s(4),l(c),Ke(S(c,6),{}),v(e,n)},$$slots:{default:!0}});var r=S(n,2);q(r,{children:(e,t)=>{var n=et(),r=k(n);J(r,{text:`Caveats`});var i=S(r,8),a=S(I(i));K(a,{path:`Web/API/Element/contextmenu_event`}),s(3),l(i),v(e,n)},$$slots:{default:!0}}),v(e,t)}function rt(e){let t=e-1;return t*t*t+1}function it(e){return--e*e*e*e*e+1}function at(e,{from:t,to:n},r={}){var{delay:i=0,duration:a=e=>Math.sqrt(e)*120,easing:o=rt}=r,s=getComputedStyle(e),c=s.transform===`none`?``:s.transform,[l,u]=s.transformOrigin.split(` `).map(parseFloat);l/=e.clientWidth,u/=e.clientHeight;var d=ot(e),f=e.clientWidth/n.width/d,p=e.clientHeight/n.height/d,m=t.left+t.width*l,h=t.top+t.height*u,g=n.left+n.width*l,_=n.top+n.height*u,v=(m-g)*f,y=(h-_)*p,b=t.width/n.width,x=t.height/n.height;return{delay:i,duration:typeof a==`function`?a(Math.sqrt(v*v+y*y)):a,easing:o,css:(e,t)=>`transform: ${c} translate(${t*v}px, ${t*y}px) scale(${e+t*b}, ${e+t*x});`}}function ot(e){if(`currentCSSZoom`in e)return e.currentCSSZoom;for(var t=e,n=1;t!==null;)n*=+getComputedStyle(t).zoom,t=t.parentElement;return n}var st=u(`<menu class="pane unstyled svelte-6kuqba"><!></menu>`),ct=u(`<li role="none" class="svelte-6kuqba"><div role="menuitem" aria-haspopup="menu" tabindex="-1"><div class="menuitem_content"><div class="menuitem_icon"><!></div> <div class="menuitem_title"><!></div></div> <div class="chevron svelte-6kuqba" aria-hidden="true"></div></div> <!></li>`);function lt(e,n){j(n,!0);let r=ce.get(),i=a(r),c=r().add_submenu(),u=a(()=>H(i).layout),p=a(()=>c.selected),h=g(void 0),_=se.get(),y=se.set(),b=g(0),x=g(0);W(()=>{H(h)&&T(H(h),H(u),_)});let T=(e,t,n)=>{let{x:r,y:i,width:a,height:o}=e.getBoundingClientRect();y.width=a,y.height=o;let s=me({base_x:r-H(b),base_y:i-H(x),width:a,height:o,parent_width:n.width,layout_width:t.width,layout_height:t.height});w(b,s.x),w(x,s.y)},E=null;o(()=>{E!==null&&clearTimeout(E)});var D=ct();let k;var A=I(D),M=I(A),N=I(M),F=I(N);_e(F,{get icon(){return n.icon}}),l(N);var L=S(N,2),z=I(L);d(z,()=>n.children),l(L),l(M),s(2),l(A);var B=S(A,2),V=e=>{var t=st();let r;var i=I(t);d(i,()=>n.menu),l(t),R(t,e=>w(h,e),()=>H(h)),P(()=>r=ne(t,``,r,{transform:`translate3d(${H(b)??``}px, ${H(x)??``}px, 0)`,"max-height":`${H(u).height??``}px`})),v(e,t)};f(B,e=>{H(p)&&e(V)}),l(D),P(()=>{k=ne(D,``,k,{"--contextmenu_depth":c.depth}),C(A,1,te([`menuitem plain selectable`,{selected:H(p)}])),O(A,`aria-expanded`,H(p))}),m(`mouseenter`,A,e=>{Z(e),E!==null&&clearTimeout(E),E=setTimeout(()=>{E=null,H(i).select(c)})}),v(e,D),t()}var ut=u(`<!> <!>`,1);function dt(e,r){j(r,!0);let i=V(r,`name`,3,`Cat`),o=V(r,`icon`,3,`😺`);lt(e,{get icon(){return o()},menu:e=>{var t=ut(),n=k(t);{let e=a(()=>r.position===`adventure`?`🏠`:`🌄`);X(n,{run:()=>r.act({type:r.position===`adventure`?`cat_go_home`:`cat_go_adventure`,name:i()}),get icon(){return H(e)},children:(e,t)=>{var n=c(),i=k(n),a=e=>{var t=b(`go home`);v(e,t)},o=e=>{var t=b(`go adventure`);v(e,t)};f(i,e=>{r.position===`adventure`?e(a):e(o,-1)}),v(e,n)},$$slots:{default:!0}})}var o=S(n,2);{let e=a(()=>r.position===`adventure`?`🌄`:`🏠`);X(o,{run:()=>r.act({type:`cat_be_or_do`,name:i(),position:r.position}),get icon(){return H(e)},children:(e,t)=>{var n=c(),i=k(n),a=e=>{var t=b(`do adventure`);v(e,t)},o=e=>{var t=b(`be home`);v(e,t)};f(i,e=>{r.position===`adventure`?e(a):e(o,-1)}),v(e,n)},$$slots:{default:!0}})}v(e,t)},children:(e,t)=>{s();var r=b();P(()=>n(r,i())),v(e,r)},$$slots:{menu:!0,default:!0}}),t()}var ft=u(`<!> <!> <!>`,1);function pt(e,t){var n=ft(),r=k(n);be(r,{href:`https://github.com/fuzdev/fuz_ui`,icon:e=>{Ne(e,{get data(){return Pe},size:`var(--icon_size_xs)`})},children:(e,t)=>{s();var n=b(`Source code`);v(e,n)},$$slots:{icon:!0,default:!0}});var i=S(r,2);he(i,{});var a=S(i,2);X(a,{get run(){return t.toggle_about_dialog},icon:e=>{Ne(e,{get data(){return Fe},size:`var(--icon_size_xs)`})},children:(e,t)=>{s();var n=b(`About`);v(e,n)},$$slots:{icon:!0,default:!0}}),v(e,n)}var mt=e=>{let t=e.length;if(t===2)return`cats`;if(t===0)return null;let n=e[0];return n.icon+n.name},ht=u(`<!> <!>`,1),gt=u(`<!> <!> <!>`,1);function _t(e,n){j(n,!0);let r=a(()=>mt(n.adventure_cats));lt(e,{icon:`🏠`,menu:e=>{var t=gt(),i=k(t),a=e=>{var t=ht(),r=k(t);X(r,{run:()=>n.act({type:`call_cats_home`}),icon:`🐈‍⬛`,children:(e,t)=>{s();var n=b(`call`);v(e,n)},$$slots:{default:!0}});var i=S(r,2),a=e=>{he(e,{})};f(i,e=>{n.home_cats.length>0&&e(a)}),v(e,t)};f(i,e=>{H(r)&&e(a)});var o=S(i,2);M(o,17,()=>n.home_cats,e=>e.name,(e,t)=>{dt(e,{get name(){return H(t).name},get icon(){return H(t).icon},get position(){return H(t).position},get act(){return n.act}})});var c=S(o,2),l=e=>{var t=ht(),r=k(t);X(r,{run:()=>n.act({type:`cat_be_or_do`,name:null,position:`home`}),icon:`🏠`,children:(e,t)=>{s();var n=b(`be`);v(e,n)},$$slots:{default:!0}});var i=S(r,2);X(i,{run:()=>n.act({type:`call_cats_adventure`}),icon:`🦋`,children:(e,t)=>{s();var n=b(`leave`);v(e,n)},$$slots:{default:!0}}),v(e,t)};f(c,e=>{H(r)||e(l)}),v(e,t)},children:(e,t)=>{s();var n=b(`home`);v(e,n)},$$slots:{menu:!0,default:!0}}),t()}var vt=u(`<!> <!>`,1),yt=u(`<!> <!> <!>`,1);function bt(e,n){j(n,!0);let r=a(()=>mt(n.home_cats));lt(e,{icon:`🌄`,menu:e=>{var t=yt(),i=k(t),a=e=>{var t=vt(),r=k(t);X(r,{run:()=>n.act({type:`call_cats_adventure`}),icon:`🦋`,children:(e,t)=>{s();var n=b(`call`);v(e,n)},$$slots:{default:!0}});var i=S(r,2),a=e=>{he(e,{})};f(i,e=>{n.adventure_cats.length>0&&e(a)}),v(e,t)};f(i,e=>{H(r)&&e(a)});var o=S(i,2);M(o,17,()=>n.adventure_cats,e=>e.name,(e,t)=>{dt(e,{get name(){return H(t).name},get icon(){return H(t).icon},get position(){return H(t).position},get act(){return n.act}})});var c=S(o,2),l=e=>{var t=vt(),r=k(t);X(r,{run:()=>n.act({type:`cat_be_or_do`,name:null,position:`adventure`}),icon:`🌄`,children:(e,t)=>{s();var n=b(`do`);v(e,n)},$$slots:{default:!0}});var i=S(r,2);X(i,{run:()=>n.act({type:`call_cats_home`}),icon:`🐈‍⬛`,children:(e,t)=>{s();var n=b(`leave`);v(e,n)},$$slots:{default:!0}}),v(e,t)};f(c,e=>{H(r)||e(l)}),v(e,t)},children:(e,t)=>{s();var n=b(`adventure`);v(e,n)},$$slots:{menu:!0,default:!0}}),t()}var xt=u(`<span class="cat svelte-1py4cgo"><span class="icon svelte-1py4cgo"> </span><span class="name svelte-1py4cgo"><!> </span></span>`);function St(e,t){let r=V(t,`name`,3,`Cat`),i=V(t,`icon`,3,`😺`);var a=xt(),o=I(a),s=D(o,!0),c=S(o),u=I(c);d(u,()=>t.children??re);var f=S(u,1,!0);l(c),l(a),P(()=>{n(s,i()),n(f,r())}),v(e,a)}var Ct=`<script lang="ts">
	import { flip } from 'svelte/animate';
	import { crossfade } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { SvelteSet } from 'svelte/reactivity';
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import Contextmenu from '#lib/Contextmenu.svelte';
	import Details from '#lib/Details.svelte';
	import GithubLink from '#lib/GithubLink.svelte';
	import ContextmenuTextEntry from '#lib/ContextmenuTextEntry.svelte';
	import CatContextmenu from './CatContextmenu.svelte';
	import AppContextmenu from './AppContextmenu.svelte';
	import HomeContextmenu from './HomeContextmenu.svelte';
	import AdventureContextmenu from './AdventureContextmenu.svelte';
	import CatView from './CatView.svelte';
	import type { Cat, CatPosition, HistoryItem } from './helpers.ts';
	import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
	import ThemeInput from '#lib/ThemeInput.svelte';
	import Dialog from '#lib/Dialog.svelte';
	import DialogContent from '#lib/DialogContent.svelte';
	import file_contents from './ExampleFull.svelte?raw';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import { selected_contextmenu_root_component_context } from './selected_root_component.svelte.ts';

	const selected = selected_contextmenu_root_component_context.get();
	const ContextmenuRootComponent = $derived(selected.component);

	const alyssa = 'Alyssa';
	const ben = 'Ben';

	const INITIAL_POSITION: CatPosition = 'home';
	let alyssa_position: CatPosition = $state.raw(INITIAL_POSITION);
	let ben_position: CatPosition = $state.raw(INITIAL_POSITION);

	const alyssa_icon = $derived(alyssa_position === ben_position ? '😺' : '😾');
	const ben_icon = $derived(alyssa_position === ben_position ? '😸' : '😿');

	const alyssa_cat = $derived({ name: alyssa, icon: alyssa_icon, position: alyssa_position });
	const ben_cat = $derived({ name: ben, icon: ben_icon, position: ben_position });

	let swapped = $state.raw(false);

	// cats wiggling because a swap had nothing to reorder
	const shaking_cats: SvelteSet<string> = new SvelteSet();

	// TODO this is weird but \`animate:\` needs an \`each\`?
	const locate_cats = (
		cats: Array<Cat>,
		swapped: boolean
	): { home_cats: Array<Cat>; adventure_cats: Array<Cat> } => {
		const home_cats: Array<Cat> = [];
		const adventure_cats: Array<Cat> = [];
		for (const cat of cats) {
			const list = cat.position === 'home' ? home_cats : adventure_cats;
			if (swapped) {
				list.unshift(cat);
			} else {
				list.push(cat);
			}
		}
		return { home_cats, adventure_cats };
	};

	const { home_cats, adventure_cats } = $derived(locate_cats([alyssa_cat, ben_cat], swapped));

	// const cats = [alyssa, ben];
	// TODO use these
	// const catMoods = ['😼', '😾', '😺', '😸', '😻'];

	const can_reset = $derived(
		alyssa_position !== INITIAL_POSITION || ben_position !== INITIAL_POSITION
	);

	// reset the tome's state
	const reset = () => {
		alyssa_position = INITIAL_POSITION;
		ben_position = INITIAL_POSITION;
	};

	let show_about_dialog = $state.raw(false);
	const toggle_about_dialog = () => {
		show_about_dialog = !show_about_dialog;
	};

	const act = (item: HistoryItem): void => {
		switch (item.type) {
			case 'call_cats_adventure': {
				alyssa_position = 'adventure';
				ben_position = 'adventure';
				break;
			}
			case 'call_cats_home': {
				alyssa_position = 'home';
				ben_position = 'home';
				break;
			}
			case 'cat_go_adventure': {
				if (item.name === alyssa) {
					alyssa_position = 'adventure';
				} else if (item.name === ben) {
					ben_position = 'adventure';
				}
				break;
			}
			case 'cat_go_home': {
				if (item.name === alyssa) {
					alyssa_position = 'home';
				} else if (item.name === ben) {
					ben_position = 'home';
				}
				break;
			}
			case 'cat_be_or_do': {
				const cats_here = item.position === 'home' ? home_cats : adventure_cats;
				if (cats_here.length > 1) {
					swapped = !swapped;
				} else {
					// swapping is invisible with a single cat, so shake it as feedback
					for (const cat of cats_here) {
						shaking_cats.add(cat.name);
					}
				}
				break;
			}
		}
	};

	const [send, receive] = crossfade({
		fallback: (node, _params) => {
			const style = window.getComputedStyle(node);
			const transform = style.transform === 'none' ? '' : style.transform;

			return {
				duration: 1500,
				easing: quintOut,
				css: (t) => \`
					transform: \${transform} scale(\${t});
					opacity: \${t}
				\`
			};
		}
	});
<\/script>

<ContextmenuRootComponent scoped>
	<TomeSection>
		<TomeSectionHeader text="Full example" />
		<Contextmenu>
			{#snippet entries()}
				{#if can_reset}
					<ContextmenuTextEntry run={reset} content="Reset" icon="↻" />
				{/if}
				<AppContextmenu {toggle_about_dialog} />
			{/snippet}
			<section class="flex">
				<div>
					<Contextmenu>
						{#snippet entries()}
							<HomeContextmenu {act} {home_cats} {adventure_cats} />
						{/snippet}
						<div class="position home">
							<div class="icon p_md">🏠</div>
							<div class="cats">
								{#each home_cats as { name, icon, position } (name)}
									<div
										class="cat-wrapper"
										in:receive={{ key: name }}
										out:send={{ key: name }}
										animate:flip
									>
										<div
											class:shaking={shaking_cats.has(name)}
											onanimationend={() => shaking_cats.delete(name)}
										>
											<Contextmenu>
												{#snippet entries()}
													<CatContextmenu {act} {name} {icon} {position} />
												{/snippet}
												<CatView {name} {icon} />
											</Contextmenu>
										</div>
									</div>
								{/each}
							</div>
						</div>
					</Contextmenu>
					<Contextmenu>
						{#snippet entries()}
							<AdventureContextmenu {act} {home_cats} {adventure_cats} />
						{/snippet}
						<div class="position adventure">
							<div class="icon p_md">🌄</div>
							<div class="cats">
								{#each adventure_cats as { name, icon, position } (name)}
									<div
										class="cat-wrapper"
										in:receive={{ key: name }}
										out:send={{ key: name }}
										animate:flip
									>
										<div
											class:shaking={shaking_cats.has(name)}
											onanimationend={() => shaking_cats.delete(name)}
										>
											<Contextmenu>
												{#snippet entries()}
													<CatContextmenu {act} {name} {icon} {position} />
												{/snippet}
												<CatView {name} {icon} />
											</Contextmenu>
										</div>
									</div>
								{/each}
							</div>
						</div>
					</Contextmenu>
				</div>
			</section>
			<section>
				<Details>
					{#snippet summary()}View example source{/snippet}
					<Code content={file_contents} />
				</Details>
			</section>
		</Contextmenu>
	</TomeSection>
</ContextmenuRootComponent>

{#if show_about_dialog}
	<Dialog onclose={() => (show_about_dialog = false)}>
		<DialogContent>
			<h1>About Fuz</h1>
			<blockquote>Svelte component library and frontend helpers</blockquote>
			<blockquote>
				free and open source at<br /><GithubLink path="fuzdev/fuz_ui" />
			</blockquote>
			<code class="block p_md mb_lg">
				npm i -D <a href="https://www.npmjs.com/package/@fuzdev/fuz_ui">@fuzdev/fuz_ui</a>
			</code>
			<div class="p_xl box">
				<h2>Color scheme</h2>
				<ColorSchemeInput />
				<h2>Theme</h2>
				<ThemeInput />
			</div>
		</DialogContent>
	</Dialog>
{/if}

<style>
	.position {
		border-radius: var(--border_radius_md);
		background-color: var(--shade_10);
		display: flex;
		border: transparent var(--border_width_4) double;
	}
	.position:hover {
		border-color: var(--border_color_10);
	}
	.position .icon {
		font-size: var(--icon_size_xl);
	}
	.cats {
		display: flex;
		flex-direction: column;
		justify-content: center;
	}
	.cat-wrapper {
		display: flex;
		flex-direction: column;
		width: 160px;
	}
	/* \`--duration_3\` has no fallback so \`prefers-reduced-motion\` disables the animation */
	.shaking {
		animation: shake var(--duration_3) ease-in-out;
	}
	@keyframes shake {
		0%,
		100% {
			transform: translateX(0);
		}
		20% {
			transform: translateX(-6px) rotate(-2deg);
		}
		40% {
			transform: translateX(5px) rotate(2deg);
		}
		60% {
			transform: translateX(-4px) rotate(-1deg);
		}
		80% {
			transform: translateX(3px) rotate(1deg);
		}
	}
</style>
`,wt=u(`<!> <!>`,1),Tt=u(`<div class="cat-wrapper svelte-177dlvm"><div><!></div></div>`),Et=u(`<div class="position home svelte-177dlvm"><div class="icon p_md svelte-177dlvm">🏠</div> <div class="cats svelte-177dlvm"></div></div>`),Dt=u(`<div class="position adventure svelte-177dlvm"><div class="icon p_md svelte-177dlvm">🌄</div> <div class="cats svelte-177dlvm"></div></div>`),Ot=u(`<section class="flex svelte-177dlvm"><div class="svelte-177dlvm"><!> <!></div></section> <section class="svelte-177dlvm"><!></section>`,1),kt=u(`<h1 class="svelte-177dlvm">About Fuz</h1> <blockquote class="svelte-177dlvm">Svelte component library and frontend helpers</blockquote> <blockquote class="svelte-177dlvm">free and open source at<br class="svelte-177dlvm"/><!></blockquote> <code class="block p_md mb_lg svelte-177dlvm">npm i -D <a href="https://www.npmjs.com/package/@fuzdev/fuz_ui" class="svelte-177dlvm">@fuzdev/fuz_ui</a></code> <div class="p_xl box svelte-177dlvm"><h2 class="svelte-177dlvm">Color scheme</h2> <!> <h2 class="svelte-177dlvm">Theme</h2> <!></div>`,1);function At(e,n){j(n,!0);let o=$.get(),c=a(()=>o.component),u=`Alyssa`,d=`home`,p=g(d),h=g(d),y=a(()=>H(p)===H(h)?`😺`:`😾`),x=a(()=>H(p)===H(h)?`😸`:`😿`),T=a(()=>({name:u,icon:H(y),position:H(p)})),E=a(()=>({name:`Ben`,icon:H(x),position:H(h)})),D=g(!1),O=new ke,A=(e,t)=>{let n=[],r=[];for(let i of e){let e=i.position===`home`?n:r;t?e.unshift(i):e.push(i)}return{home_cats:n,adventure_cats:r}},N=a(()=>A([H(T),H(E)],H(D))),F=a(()=>H(N).home_cats),L=a(()=>H(N).adventure_cats),R=a(()=>H(p)!==d||H(h)!==d),z=()=>{w(p,d),w(h,d)},B=g(!1),V=()=>{w(B,!H(B))},U=e=>{switch(e.type){case`call_cats_adventure`:w(p,`adventure`),w(h,`adventure`);break;case`call_cats_home`:w(p,`home`),w(h,`home`);break;case`cat_go_adventure`:e.name===u?w(p,`adventure`):e.name===`Ben`&&w(h,`adventure`);break;case`cat_go_home`:e.name===u?w(p,`home`):e.name===`Ben`&&w(h,`home`);break;case`cat_be_or_do`:{let t=e.position===`home`?H(F):H(L);if(t.length>1)w(D,!H(D));else for(let e of t)O.add(e.name);break}}},[W,ee]=je({fallback:(e,t)=>{let n=window.getComputedStyle(e),r=n.transform===`none`?``:n.transform;return{duration:1500,easing:it,css:e=>`
					transform: ${r} scale(${e});
					opacity: ${e}
				`}}});var te=wt(),ne=k(te);r(ne,()=>H(c),(e,t)=>{t(e,{scoped:!0,children:(e,t)=>{q(e,{children:(e,t)=>{var n=wt(),r=k(n);J(r,{text:`Full example`}),Q(S(r,2),{entries:e=>{var t=wt(),n=k(t),r=e=>{ge(e,{run:z,content:`Reset`,icon:`↻`})};f(n,e=>{H(R)&&e(r)}),pt(S(n,2),{toggle_about_dialog:V}),v(e,t)},children:(e,t)=>{var n=Ot(),r=k(n),a=I(r),o=I(a);Q(o,{entries:e=>{_t(e,{act:U,get home_cats(){return H(F)},get adventure_cats(){return H(L)}})},children:(e,t)=>{var n=Et(),r=S(I(n),2);M(r,29,()=>H(F),({name:e,icon:t,position:n})=>e,(e,t)=>{let n=()=>H(t).name,r=()=>H(t).icon,a=()=>H(t).position;var o=Tt(),s=I(o);let c;Q(I(s),{entries:e=>{dt(e,{act:U,get name(){return n()},get icon(){return r()},get position(){return a()}})},children:(e,t)=>{St(e,{get name(){return n()},get icon(){return r()}})},$$slots:{entries:!0,default:!0}}),l(s),l(o),P(e=>c=C(s,1,`svelte-177dlvm`,null,c,{shaking:e}),[()=>O.has(n())]),m(`animationend`,s,()=>O.delete(n())),i(1,o,()=>ee,()=>({key:n()})),i(2,o,()=>W,()=>({key:n()})),_(o,()=>at,null),v(e,o)}),l(r),l(n),v(e,n)},$$slots:{entries:!0,default:!0}}),Q(S(o,2),{entries:e=>{bt(e,{act:U,get home_cats(){return H(F)},get adventure_cats(){return H(L)}})},children:(e,t)=>{var n=Dt(),r=S(I(n),2);M(r,29,()=>H(L),({name:e,icon:t,position:n})=>e,(e,t)=>{let n=()=>H(t).name,r=()=>H(t).icon,a=()=>H(t).position;var o=Tt(),s=I(o);let c;Q(I(s),{entries:e=>{dt(e,{act:U,get name(){return n()},get icon(){return r()},get position(){return a()}})},children:(e,t)=>{St(e,{get name(){return n()},get icon(){return r()}})},$$slots:{entries:!0,default:!0}}),l(s),l(o),P(e=>c=C(s,1,`svelte-177dlvm`,null,c,{shaking:e}),[()=>O.has(n())]),m(`animationend`,s,()=>O.delete(n())),i(1,o,()=>ee,()=>({key:n()})),i(2,o,()=>W,()=>({key:n()})),_(o,()=>at,null),v(e,o)}),l(r),l(n),v(e,n)},$$slots:{entries:!0,default:!0}}),l(a),l(r);var c=S(r,2),u=I(c);De(u,{summary:e=>{s();var t=b(`View example source`);v(e,t)},children:(e,t)=>{G(e,{get content(){return Ct}})},$$slots:{summary:!0,default:!0}}),l(c),v(e,n)},$$slots:{entries:!0,default:!0}}),v(e,n)},$$slots:{default:!0}})},$$slots:{default:!0}})});var re=S(ne,2),ie=e=>{Re(e,{onclose:()=>w(B,!1),children:(e,t)=>{ze(e,{children:(e,t)=>{var n=kt(),r=S(k(n),4),i=S(I(r),2);Me(i,{path:`fuzdev/fuz_ui`}),l(r);var a=S(r,4),o=S(I(a),2);Ie(o,{});var s=S(o,4);Le(s,{}),l(a),v(e,n)},$$slots:{default:!0}})},$$slots:{default:!0}})};f(re,e=>{H(B)&&e(ie)}),v(e,te),t()}var jt=u(`<!> <!> <!>`,1),Mt=u(`<div class="panel p_md"><p>Try opening the contextmenu on this panel with rightclick or tap-and-hold.</p> <!> <div><code> </code></div> <div><code> </code></div> <div><code> </code></div> <aside class="mt_lg">The <code>scoped</code> prop is only needed when mounting a contextmenu inside a specific
					element instead of the entire page.</aside></div>`),Nt=u(`<!> <!>`,1);function Pt(e,i){j(i,!0);let o=$.get(),u=a(()=>o.component),d=a(()=>o.name),f=g(!1),p=g(!1),m=g(!1);var h=c(),_=k(h);r(_,()=>H(u),(e,t)=>{t(e,{scoped:!0,children:(e,t)=>{q(e,{children:(e,t)=>{var r=Nt(),i=k(r);J(i,{text:`Basic usage`}),Q(S(i,2),{entries:e=>{var t=jt(),n=k(t);X(n,{run:()=>void w(f,!H(f)),children:(e,t)=>{s();var n=b(`Hello world`);v(e,n)},$$slots:{default:!0}});var r=S(n,2);X(r,{run:()=>void w(p,!H(p)),icon:e=>{s();var t=b(`🌞`);v(e,t)},children:(e,t)=>{s();var n=b(`Hello with an optional icon snippet`);v(e,n)},$$slots:{icon:!0,default:!0}});var i=S(r,2);X(i,{run:()=>void w(m,!H(m)),icon:`🌚`,children:(e,t)=>{s();var n=b(`Hello with an optional icon string`);v(e,n)},$$slots:{default:!0}}),v(e,t)},children:(e,t)=>{var r=Mt(),i=S(I(r),2);{let e=a(()=>`<${H(d)} scoped>
  <Contextmenu>
    {#snippet entries()}
      <ContextmenuEntry run={() => (greeted = !greeted)}>
        Hello world <!-- ${H(f)} -->
      </ContextmenuEntry>
      <ContextmenuEntry run={() => (greeted_icon_snippet = !greeted_icon_snippet)}>
        {#snippet icon()}🌞{/snippet}
        Hello with an optional icon snippet <!-- ${H(p)} -->
      </ContextmenuEntry>
      <ContextmenuEntry run={() => (greeted_icon_string = !greeted_icon_string)} icon="🌚">
        Hello with an optional icon string <!-- ${H(m)} -->
      </ContextmenuEntry>
    {/snippet}
    ...markup with the above contextmenu behavior...
  </Contextmenu>
  ...markup with only default contextmenu behavior...
</${H(d)}>
...markup without contextmenu behavior...`);G(i,{get content(){return H(e)}})}var o=S(i,2),c=I(o);let u;var h=D(c);l(o);var g=S(o,2),_=I(g);let y;var b=D(_);l(g);var x=S(g,2),w=I(x);let T;var E=D(w);l(x),s(2),l(r),P(()=>{u=C(c,1,``,null,u,{color_g_60:H(f)}),n(h,`greeted = ${H(f)??``}`),y=C(_,1,``,null,y,{color_e_60:H(p)}),n(b,`greeted_icon_snippet = ${H(p)??``}`),T=C(w,1,``,null,T,{color_d_60:H(m)}),n(E,`greeted_icon_string = ${H(m)??``}`)}),v(e,r)},$$slots:{entries:!0,default:!0}}),v(e,r)},$$slots:{default:!0}})},$$slots:{default:!0}})}),v(e,h),t()}var Ft=new Set([`$$slots`,`$$events`,`$$legacy`,`glyph`,`size`]),It=u(`<span> </span>`);function Lt(e,r){j(r,!0);let i=L(r,Ft),o=a(()=>r.size??`var(--font_size, 1em)`);var s=It();z(s,()=>({...i,class:`glyph inline-block text-align:center line-height:1 white-space:nowrap font-weight:400 ${r.class??``}`,[E]:{width:H(o),height:H(o),"min-width":H(o),"min-height":H(o),"font-size":r.size??`var(--font_size, inherit)`}}));var c=D(s,!0);P(()=>n(c,r.glyph)),v(e,s),t()}var Rt=u(`<span class="color_f_60">option f</span>`),zt=u(`<span class="color_g_60">option g</span>`),Bt=u(`<span class="color_j_60">option j</span>`),Vt=u(`<!> <!> <!> <!>`,1),Ht=u(`<li class="negative_60">Error: <code> </code></li>`),Ut=u(`<div class="flex"><div class="box"><button type="button"><!></button> <div class="row"><button type="button"><!></button> <button type="button"><!></button> <button type="button"><!></button></div> <button type="button"><!></button></div></div>`),Wt=u(`<div class="panel p_md"><p class="mb_md">The <code> </code> prop <code>contextmenu</code> accepts a custom <code>ContextmenuState</code> instance, allowing you to observe its reactive state and
					control it programmatically.</p> <!> <!> <p class="mb_md">Try opening the contextmenu on this panel, then use the navigation buttons below to cycle
					through entries -- just like the arrow keys. The color entries return <code></code> to keep the menu open after activation, allowing
					you to select multiple colors using the activate button (↵).</p> <div><p>Reactive state:</p> <ul><li><code>contextmenu.opened</code> === <code> </code></li> <li><code>contextmenu.x</code> === <code> </code></li> <!></ul></div> <!></div>`),Gt=u(`<!> <!>`,1);function Kt(e,o){j(o,!0);let u=$.get(),d=a(()=>u.component),p=a(()=>u.name),h=new fe,_=g(void 0),y=a(()=>H(_)?`color_${H(_)}_60`:void 0),x=a(()=>H(_)?`palette_${H(_)}`:void 0);var T=c(),E=k(T);r(E,()=>H(d),(e,t)=>{t(e,{get contextmenu(){return h},scoped:!0,children:(e,t)=>{q(e,{children:(e,t)=>{var r=Gt(),o=k(r);J(o,{text:`Custom instance`}),Q(S(o,2),{entries:e=>{lt(e,{icon:`🎨`,menu:e=>{var t=Vt(),n=k(t);X(n,{run:()=>(w(_,`f`),{ok:!0,close:!1}),children:(e,t)=>{var n=Rt();v(e,n)},$$slots:{default:!0}});var r=S(n,2);X(r,{run:()=>(w(_,`g`),{ok:!0,close:!1}),children:(e,t)=>{var n=zt();v(e,n)},$$slots:{default:!0}});var i=S(r,2);X(i,{run:()=>(w(_,`j`),{ok:!0,close:!1}),children:(e,t)=>{var n=Bt();v(e,n)},$$slots:{default:!0}});var a=S(i,2);X(a,{run:()=>(h.close(),{ok:!0}),children:(e,t)=>{s();var n=b(`close contextmenu`);v(e,n)},$$slots:{default:!0}}),v(e,t)},children:(e,t)=>{s();var n=b(`select color`);v(e,n)},$$slots:{menu:!0,default:!0}})},children:(e,t)=>{var r=Wt(),o=I(r),c=S(I(o)),u=D(c,!0);s(5),l(o);var d=S(o,2);G(d,{lang:`ts`,dangerous_raw_html:`<span class="token_keyword">const</span> contextmenu <span class="token_operator">=</span> <span class="token_keyword">new</span> <span class="token_class_name">ContextmenuState</span><span class="token_punctuation">();</span>`});var g=S(d,2);{let e=a(()=>`<${H(p)} {contextmenu} scoped>...</${H(p)}>`);G(g,{get content(){return H(e)}})}var _=S(g,2),b=S(I(_));b.textContent=`{ok: true, close: false}`,s(),l(_);var w=S(_,2),T=S(I(w),2),E=I(T),O=S(I(E),2),k=D(O,!0);l(E);var A=S(E,2),j=S(I(A),2),M=D(j);l(A);var N=S(A,2),F=e=>{var t=Ht(),r=S(I(t)),i=D(r,!0);l(t),P(()=>n(i,h.error)),v(e,t)};f(N,e=>{h.error&&e(F)}),l(T),l(w);var L=S(w,2),R=e=>{var t=Ut(),n=I(t),r=I(n);Lt(I(r),{glyph:`↑`}),l(r);var a=S(r,2),o=I(a);Lt(I(o),{glyph:`←`}),l(o);var s=S(o,2);Lt(I(s),{glyph:`↵`}),l(s);var c=S(s,2);Lt(I(c),{glyph:`→`}),l(c),l(a);var u=S(a,2);Lt(I(u),{glyph:`↓`}),l(u),l(n),l(t),P(()=>{C(r,1,`border-bottom-left-radius:0 border-bottom-right-radius:0 ${H(x)??``}`),r.disabled=!h.can_select_sibling,C(o,1,`border-bottom-right-radius:0 border-top-right-radius:0 ${H(x)??``}`),o.disabled=!h.can_collapse,C(s,1,`border-radius:0 ${H(x)??``}`),s.disabled=!h.can_activate,C(c,1,`border-bottom-left-radius:0 border-top-left-radius:0 ${H(x)??``}`),c.disabled=!h.can_expand,C(u,1,`border-top-left-radius:0 border-top-right-radius:0 ${H(x)??``}`),u.disabled=!h.can_select_sibling}),m(`mousedown`,r,e=>{Z(e),h.select_previous()},!0),m(`mousedown`,o,e=>{Z(e),h.collapse_selected()},!0),m(`mousedown`,s,async e=>{Z(e),await h.activate_selected()},!0),m(`mousedown`,c,e=>{Z(e),h.expand_selected()},!0),m(`mousedown`,u,e=>{Z(e),h.select_next()},!0),i(3,t,()=>Ae),v(e,t)};f(L,e=>{h.opened&&e(R)}),l(r),P(()=>{n(u,H(p)),C(w,1,`mb_md ${H(y)??``}`),n(k,h.opened),n(M,`${h.x??``} && contextmenu.y === ${h.y??``}`)}),v(e,r)},$$slots:{entries:!0,default:!0}}),v(e,r)},$$slots:{default:!0}})},$$slots:{default:!0}})}),v(e,T),t()}var qt=u(`<div><div class="mb_lg"><p>When the Fuz contextmenu opens and the user has selected text, the menu includes a <code>copy text</code> entry.</p> <p>Try <button type="button">selecting text</button> and then opening the contextmenu on it.</p></div> <label class="svelte-1abzq1c"><input type="text" placeholder="paste text here?"/></label> <p>Opening the contextmenu on an <code>input</code> or <code>textarea</code> opens the
					browser's default contextmenu.</p> <label class="svelte-1abzq1c"><textarea placeholder="paste text here?"></textarea></label> <p><!> likewise has your browser's
					default contextmenu behavior.</p> <p><code>contenteditable</code></p> <blockquote contenteditable=""></blockquote> <p><code>contenteditable="plaintext-only"</code></p> <blockquote contenteditable="plaintext-only"></blockquote> <aside>Note that if there are no actions found (like the toggle here) the system contextmenu
					opens instead, bypassing the Fuz contextmenu, as demonstrated in the default behaviors.</aside></div>`),Jt=u(`<div><!></div> <!>`,1);function Yt(e,n){j(n,!0);let i=$.get(),o=a(()=>i.component),u=new fe,d=g(!1),f=g(void 0),m=()=>{let e=window.getSelection();if(!e||!H(f))return;let t=document.createRange();t.selectNodeContents(H(f)),e.removeAllRanges(),e.addRange(t)},h=g(``),_=a(()=>H(h)===`If a contextmenu is triggered on selected text, it includes a 'copy text' entry.  Try selecting text and then opening the contextmenu on it.`||H(h)===`If a contextmenu is triggered on selected text, it includes a 'copy text' entry.


Try selecting text and then opening the contextmenu on it.`||H(h)===`If a contextmenu is triggered on selected text, it includes a 'copy text' entry.

Try selecting text and then opening the contextmenu on it.`);var y=c(),T=k(y);r(T,()=>H(o),(e,t)=>{t(e,{get contextmenu(){return u},scoped:!0,children:(e,t)=>{q(e,{children:(e,t)=>{var n=Jt(),r=k(n);let i;var a=I(r);J(a,{text:`Select text`}),l(r),Q(S(r,2),{entries:e=>{X(e,{run:()=>void w(d,!H(d)),children:(e,t)=>{s();var n=b(`Toggle something`);v(e,n)},$$slots:{default:!0}})},children:(e,t)=>{var n=qt();let r;var i=I(n),a=S(I(i),2),o=S(I(a));let c;s(),l(a),l(i),R(i,e=>w(f,e),()=>H(f));var u=S(i,2),g=I(u);F(g),l(u);var y=S(u,2);let b;var T=S(y,2),E=I(T);p(E),l(T);var D=S(T,2),O=I(D);K(O,{path:`Web/HTML/Global_attributes/contenteditable`}),s(),l(D);var k=S(D,4),j=S(k,4);s(2),l(n),P(()=>{r=C(n,1,`panel p_md`,null,r,{color_g_60:H(_)}),c=C(o,1,``,null,c,{palette_a:H(d)}),b=C(y,1,``,null,b,{color_g_60:H(_)})}),x(`click`,o,m),U(g,()=>H(h),e=>w(h,e)),U(E,()=>H(h),e=>w(h,e)),A(`innerText`,k,()=>H(h),e=>w(h,e)),A(`innerText`,j,()=>H(h),e=>w(h,e)),v(e,n)},$$slots:{entries:!0,default:!0}}),P(()=>i=C(r,1,``,null,i,{color_d_60:H(_)})),v(e,n)},$$slots:{default:!0}})},$$slots:{default:!0}})}),v(e,y),t()}y([`click`]);var Xt=u(`<div class="panel p_md mb_lg"><p>Try <button type="button">selecting some text</button> and opening the contextmenu in this panel.</p> <p>Try opening the contextmenu on <a>this link</a>.</p></div>`),Zt=u(`<li>custom "some custom entry" entry</li>`),Qt=u(`<li>"copy text" entry when text is selected</li>`),$t=u(`<li>link entry when clicking on a link</li>`),en=u(`<p><strong>Expected:</strong> the Fuz contextmenu will open and show:</p> <ul><!> <!> <!></ul>`,1),tn=u(`<p><strong>Expected:</strong> no behaviors defined. The system contextmenu will show, bypassing
			the Fuz contextmenu.</p>`),nn=u(`<!> <p>Check the boxes below to disable automatic <code>a</code> link detection and <code>copy text</code> detection, and see how the contextmenu behaves.</p> <!> <fieldset><label class="row"><input type="checkbox"/> <span>disable automatic link entries, <code></code></span></label> <label class="row"><input type="checkbox"/> <span>disable automatic copy text entries, <code></code></span></label></fieldset> <!> <p>When no behaviors are defined, the system contextmenu is shown instead.</p> <div class="mb_md"><label class="row"><input type="checkbox"/> include a custom entry, which
			ensures the Fuz contextmenu is used</label></div> <!>`,1);function rn(e,n){j(n,!0);let i=e=>{var t=Xt(),n=I(t),r=S(I(n));let i;s(),l(n),R(n,e=>w(E,e),()=>H(E));var a=S(n,2),o=S(I(a));s(),l(a),l(t),P(e=>{i=C(r,1,``,null,i,{palette_h:H(y)}),O(o,`href`,e)},[()=>oe(`/`)]),x(`click`,r,D),v(e,t)},o=$.get(),u=a(()=>o.component),d=a(()=>o.name),p=new fe,m=g(!1),h=g(!1),_=g(!0),y=g(!1),E=g(void 0),D=()=>{let e=window.getSelection();if(!e||!H(E))return;let t=document.createRange();t.selectNodeContents(H(E)),e.removeAllRanges(),e.addRange(t)};q(e,{children:(e,t)=>{var n=nn(),o=k(n);J(o,{text:`Disable default behaviors`});var g=S(o,4);{let e=a(()=>`<${H(d)}${H(m)?` link_entry={null}`:``}${H(h)?` text_entry={null}`:``}>`);G(g,{get content(){return H(e)}})}var x=S(g,2),C=I(x),E=I(C);F(E);var D=S(E,2),O=S(I(D));O.textContent=`link_entry={null}`,l(D),l(C);var A=S(C,2),j=I(A);F(j);var M=S(j,2),N=S(I(M));N.textContent=`text_entry={null}`,l(M),l(A),l(x);var P=S(x,2);{let e=a(()=>H(m)?null:void 0),t=a(()=>H(h)?null:void 0);r(P,()=>H(u),(n,r)=>{r(n,{get contextmenu(){return p},scoped:!0,get link_entry(){return H(e)},get text_entry(){return H(t)},children:(e,t)=>{var n=c(),r=k(n),a=e=>{Q(e,{entries:e=>{X(e,{icon:`>`,run:()=>void w(y,!H(y)),children:(e,t)=>{s();var n=b(`some custom entry`);v(e,n)},$$slots:{default:!0}})},children:(e,t)=>{i(e)},$$slots:{entries:!0,default:!0}})},o=e=>{i(e)};f(r,e=>{H(_)?e(a):e(o,-1)}),v(e,n)},$$slots:{default:!0}})})}var L=S(P,4),R=I(L),z=I(R);F(z),s(),l(R),l(L);var B=S(L,2),V=e=>{var t=en(),n=S(k(t),2),r=I(n),i=e=>{var t=Zt();v(e,t)};f(r,e=>{H(_)&&e(i)});var a=S(r,2),o=e=>{var t=Qt();v(e,t)};f(a,e=>{H(h)||e(o)});var s=S(a,2),c=e=>{var t=$t();v(e,t)};f(s,e=>{H(m)||e(c)}),l(n),v(e,t)},U=e=>{var t=tn();v(e,t)};f(B,e=>{H(_)||!H(m)||!H(h)?e(V):e(U,-1)}),T(E,()=>H(m),e=>w(m,e)),T(j,()=>H(h),e=>w(h,e)),T(z,()=>H(_),e=>w(_,e)),v(e,n)},$$slots:{default:!0}}),t()}y([`click`]);var an=u(`<!> <div class="panel p_md"><!> <p>Opening the contextmenu on <a href="https://ui.fuz.dev/">a link like this one</a> has
				special behavior by default. To accesss your browser's normal contextmenu, open the
				contextmenu on the link inside the contextmenu itself or hold <code>Shift</code>.</p> <p>Although disruptive to default browser behavior, this allows links to have contextmenu
				behaviors, and it allows you to open the contextmenu anywhere to access all contextual
				behaviors.</p> <aside>Notice that opening the contextmenu on anything here except the link passes through to the
				browser's default contextmenu, because we didn't include any behaviors.</aside></div>`,1);function on(e,n){j(n,!0);let i=$.get(),o=a(()=>i.component),u=a(()=>i.name);var d=c(),f=k(d);r(f,()=>H(o),(e,t)=>{t(e,{scoped:!0,children:(e,t)=>{q(e,{children:(e,t)=>{var n=an(),r=k(n);J(r,{text:`Default behaviors`});var i=S(r,2),o=I(i);{let e=a(()=>`<${H(u)} scoped>
  ...<a href="https://ui.fuz.dev/">
    a link like this one
  </a>...
</${H(u)}>`);G(o,{get content(){return H(e)}})}s(6),l(i),v(e,n)},$$slots:{default:!0}})},$$slots:{default:!0}})}),v(e,d),t()}var sn=u(`<!> <!> <!> <!> <!> <!> <!> <!> <section><aside><p>todo: demonstrate using <code>contextmenu_attachment</code> to avoid the wrapper element</p></aside> <aside><p>todo: for mobile, probably change to a drawer-from-bottom design</p></aside></section>`,1);function cn(e,n){j(n,!0);let r=ae(`Contextmenu`);$.set(),ie(e,{get tome(){return r},children:(e,t)=>{var n=sn(),r=k(n);Ze(r,{});var i=S(r,2);Pt(i,{});var a=S(i,2);on(a,{});var o=S(a,2);Yt(o,{});var c=S(o,2);rn(c,{});var l=S(c,2);Kt(l,{});var u=S(l,2);At(u,{}),nt(S(u,2),{}),s(2),v(e,n)},$$slots:{default:!0}}),t()}export{cn as t};