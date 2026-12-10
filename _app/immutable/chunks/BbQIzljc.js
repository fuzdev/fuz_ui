import{B as e,Ct as t,D as n,Dt as r,E as i,F as a,G as o,It as s,J as c,L as l,Mt as u,N as d,Nt as f,Ot as p,Q as m,S as h,T as g,Tt as _,U as v,W as y,X as b,Y as x,Z as S,_t as C,b as w,c as T,ct as E,dt as D,et as O,f as k,ft as A,h as j,ht as M,i as N,k as P,l as F,m as I,mt as L,n as R,o as z,p as B,pt as V,st as H,t as U,u as ee,w as te,x as ne,y as re,yt as W}from"./BiZ_fy9T.js";import{t as ie}from"./jjDWMCp5.js";import{n as ae}from"./BCzuZWS1.js";import{a as oe}from"./CewvzDaS.js";import{t as G}from"./0UF2qRsO.js";import{t as K}from"./ZXvH1sMz.js";import{n as q,t as J}from"./DChIFGQR.js";import{t as Y}from"./BCOMKGQK.js";import{a as se,i as ce,n as le,o as ue,r as de,t as fe}from"./CtDfIOmP.js";import{a as pe,c as me,d as he,f as ge,h as _e,i as ve,l as ye,m as be,n as xe,o as Se,p as X,r as Ce,s as we,t as Te,u as Ee}from"./0nvRQFpM.js";import{t as De}from"./f09G2n3k.js";import{o as Oe}from"./BqZhhJfS.js";import{r as Z}from"./BNhgY4kg.js";import{l as ke}from"./CDL1MpA5.js";import{r as Ae,t as je}from"./B6LCP3Gh.js";import{t as Me}from"./CkCz2B7a.js";import{t as Ne}from"./D6FhaXe4.js";import{h as Pe}from"./CS8o5dH5.js";import{a as Fe}from"./C_d61x6a.js";import{t as Ie}from"./D2do2xyK.js";import{t as Le}from"./BydccZIU.js";import{n as Re,t as ze}from"./Dw4Pcaaz.js";import"./CsPCovrZ.js";var Be=new Set([`$$slots`,`$$events`,`$$legacy`,`tag`,`entries`,`children`]);function Q(e,t){p(t,!0);let n=U(t,`tag`,3,`span`),i=R(t,Be);var a=y(),o=V(a);te(o,n,!1,(e,n)=>{h(e,()=>le(t.entries)),B(e,()=>({...i,[k]:{display:`contents`}}));var r=y(),a=V(r);l(a,()=>t.children),v(n,r)}),v(e,a),r()}var Ve=o(`<div class="contextmenu-root svelte-1472w04" role="group"><!></div>`),He=o(`<!> <!>`,1);function Ue(e,n){p(n,!0);let i=U(n,`contextmenu`,19,()=>new fe),a=U(n,`longpress_move_tolerance`,3,21),o=U(n,`longpress_duration`,3,633),s=U(n,`bypass_with_tap_then_longpress`,3,!0),c=U(n,`bypass_window`,3,750),u=U(n,`bypass_move_tolerance`,3,11),g=U(n,`open_offset_x`,3,-2),_=U(n,`open_offset_y`,3,-2),x=U(n,`scoped`,3,!1),w=U(n,`link_entry`,3,Ce),T=U(n,`text_entry`,3,pe),E=U(n,`separator_entry`,3,ve);ce.set(()=>i()),de(()=>x());let k=W(void 0),j=0,N=0,P=null,F=!1,I=new Se,L=new we,R=()=>{document.body.classList.add(`contextmenu-pending`)},z=()=>{document.body.classList.remove(`contextmenu-pending`)},B=()=>{F=!1,P!==null&&(clearTimeout(P),P=null),z()},H=()=>{B(),I.reset()},ee=t(()=>({open_offset_x:g(),open_offset_y:_(),link_enabled:w()!==null,text_enabled:T()!==null,separator_enabled:E()!==null})),te=e=>{if(!I.consume()){if(F){if(O(k)?.contains(e.target))return;H(),Z(e)}else Ee(e,i(),O(k),L,O(ee))&&H()}},ne=e=>{F=!1,L.touchstart();let{touches:t,target:n}=e;if(i().opened||t.length!==1||!ye(n,e.shiftKey)){H();return}let{clientX:r,clientY:a}=t[0];s()&&I.track(r,a,c(),u())||(j=r,N=a,R(),P!==null&&B(),P=setTimeout(()=>{F=!0,z(),ue(n,j+g(),N+_(),i(),O(ee))&&L.opened()},o()))},re=e=>{if(P===null||i().opened)return;let{touches:t}=e;if(t.length!==1)return;let{clientX:n,clientY:r}=t[0];Math.hypot(n-j,r-N)>a()?B():e.preventDefault()},ie=e=>{L.touchend(e),P!==null&&B(),I.consume()},ae=()=>{L.reset(),H()},oe=e=>{let t={passive:!0,capture:!0},n={passive:!1,capture:!0},r=m(e,`touchstart`,ne,t),i=m(e,`touchmove`,re,n),a=m(e,`touchend`,ie,n),o=m(e,`touchcancel`,ae,t);return()=>{r(),i(),a(),o()}};var G=He();S(`contextmenu`,D,function(...e){(x()?void 0:te)?.apply(this,e)}),h(D,()=>x()?void 0:oe);var K=V(G),q=e=>{var t=Ve(),r=A(t);l(r,()=>n.children),f(t),h(t,()=>oe),b(`contextmenu`,t,te),v(e,t)},J=e=>{var t=y(),r=V(t);l(r,()=>n.children),v(e,t)};d(K,e=>{x()?e(q):e(J,-1)});var Y=M(K,2);xe(Y,{get contextmenu(){return i()},get open_guard(){return L},get link_entry(){return w()},get text_entry(){return T()},get separator_entry(){return E()},get el(){return O(k)},set el(e){C(k,e)}}),v(e,G),r()}x([`contextmenu`]);var $=Oe(()=>new We(`standard`)),We=class{#e=W();get variant(){return O(this.#e)}set variant(e){C(this.#e,e)}#t=t(()=>this.variant===`standard`?Te:Ue);get component(){return O(this.#t)}set component(e){C(this.#t,e)}#n=t(()=>this.component===Te?`ContextmenuRoot`:`ContextmenuRootForSafariCompatibility`);get name(){return O(this.#n)}set name(e){C(this.#n,e)}constructor(e=`standard`){this.variant=e}},Ge=o(`<fieldset><legend><h4>Selected root component:</h4></legend> <label class="row"><input type="radio"/> <div>standard <!></div></label> <label class="row"><input type="radio"/> <div>iOS compat <!></div></label></fieldset>`);function Ke(e,t){p(t,!0);let n=[],i=$.get();var a=Ge(),o=M(A(a),2),s=A(o);I(s),s.value=s.__value=`standard`;var c=M(s,2),l=M(A(c));Y(l,{name:`ContextmenuRoot`}),f(c),f(o);var u=M(o,2),d=A(u);I(d),d.value=d.__value=`compat`;var m=M(d,2),h=M(A(m));Y(h,{name:`ContextmenuRootForSafariCompatibility`}),f(m),f(u),f(a),F(n,[],s,()=>i.variant,e=>i.variant=e),F(n,[],d,()=>i.variant,e=>i.variant=e),v(e,a),r()}var qe=o(`<p class="panel p_md">alert B -- also inherits A</p>`),Je=o(`<div class="panel p_md mb_lg"><p>alert A -- rightclick or longpress here to open the contextmenu</p> <!></div>`),Ye=o(`<code>navigator.vibrate</code>`),Xe=o(`<!> <p>Fuz provides a customizable contextmenu that overrides the system contextmenu to provide helpful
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
			Fuz contextmenu</li> <li>opening the contextmenu attempts haptic feedback with <!></li></ul> <!>`,1);function Ze(i,a){p(a,!0);let o=$.get(),s=t(()=>o.component),l=t(()=>o.name);q(i,{children:(r,i)=>{var a=Xe(),o=V(a);J(o,{text:`Introduction`});var d=M(o,2),p=M(A(d));K(p,{path:`Web/API/Element/contextmenu_event`}),u(3),f(d);var m=M(d,2),h=M(A(m));Y(h,{name:`ContextmenuRoot`});var g=M(h,2);Y(g,{name:`Contextmenu`}),u(),f(m);var _=M(m,2),y=M(A(_)),b=L(y,!0),x=M(y,2);Y(x,{name:`Contextmenu`});var S=M(x,2);Y(S,{name:`Contextmenu`}),u(),f(_);var C=M(_,2);n(C,()=>O(s),(e,t)=>{t(e,{scoped:!0,children:(e,t)=>{Q(e,{entries:e=>{X(e,{run:()=>alert(`alert A`),children:(e,t)=>{u();var n=c(`alert A`);v(e,n)},$$slots:{default:!0}})},children:(e,t)=>{var n=Je();Q(M(A(n),2),{entries:e=>{X(e,{run:()=>alert(`alert B`),children:(e,t)=>{u();var n=c(`alert B`);v(e,n)},$$slots:{default:!0}})},children:(e,t)=>{var n=qe();v(e,n)},$$slots:{entries:!0,default:!0}}),f(n),v(e,n)},$$slots:{entries:!0,default:!0}})},$$slots:{default:!0}})});var w=M(C,2);De(w,{summary:e=>{u();var t=c(`view code`);v(e,t)},children:(e,n)=>{{let n=t(()=>`<${O(l)}>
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
</${O(l)}>`);G(e,{get content(){return O(n)}})}},$$slots:{summary:!0,default:!0}});var T=M(w,2),E=M(A(T));Y(E,{name:`Contextmenu`}),u(),f(T);var D=M(T,12),k=M(A(D),2),j=M(A(k));K(j,{path:`Web/API/Navigator/vibrate`,children:(e,t)=>{var n=Ye();v(e,n)},$$slots:{default:!0}}),f(k),f(D),Ke(M(D,2),{}),H(()=>e(b,O(l))),v(r,a)},$$slots:{default:!0}}),r()}var Qe=o(`<span class="font_family_mono">contextmenu</span> event`,1),$e=o(`<!> <p>Fuz provides two versions of the contextmenu root component with different tradeoffs due to iOS
		Safari not supporting the <code>contextmenu</code> event as of October 2025, see <a href="https://bugs.webkit.org/show_bug.cgi?id=213953">WebKit bug #213953</a>.</p> <p>Use <!> by default for better performance and haptic
		feedback. Use <!> only if you need
		iOS Safari support.</p> <h4>ContextmenuRoot</h4> <ul><li>standard, default implementation</li> <li>relies on the browser's <!></li> <li>much simpler, better performance with fewer and less intrusive event handlers, fewer edge
			cases that can go wrong</li> <li>does not work on iOS Safari until <a href="https://bugs.webkit.org/show_bug.cgi?id=213953">WebKit bug #213953</a> is fixed</li></ul> <h4>ContextmenuRootForSafariCompatibility</h4> <ul><li>opt-in hacky alternative when iOS support is needed</li> <li>implements custom longpress detection to work around iOS Safari's lacking <a href="https://bugs.webkit.org/show_bug.cgi?id=213953"><code>contextmenu</code> event support</a></li> <li>degraded experience because some browsers (including mobile Chrome) block <code>navigator.vibrate</code> haptic feedback due to the timeout-based gesture detection
			(because it's not a direct user action)</li> <li>works on all devices including iOS Safari</li> <li>more complex implementation with custom touch event handling and gesture detection, may cause
			edge case UX problems on some devices</li> <li>a longpress is cancelled if you move the touch past a threshold before it triggers</li> <li>opt into this version only if you need iOS Safari support</li></ul> <!>`,1),et=o(`<!> <p>The Fuz contextmenu provides powerful app-specific UX, but it breaks from normal browser
		behavior by replacing the system contextmenu.</p> <p>To mitigate the downsides:</p> <ul><li>The Fuz contextmenu only replaces the system contextmenu when the DOM tree has defined
			behaviors. Note that <code>a</code> links have default contextmenu behaviors unless disabled.
			Other interactive elements may have default behaviors added in the future.</li> <li>The Fuz contextmenu does not open on elements that allow clipboard pasting like inputs,
			textareas, and contenteditables -- however this may change for better app integration, or be
			configurable.</li> <li>To bypass on devices with a keyboard, hold Shift while rightclicking.</li> <li>To bypass on touch devices (e.g. to select text), use tap-then-longpress instead of longpress.</li> <li>Triggering the contextmenu inside the Fuz contextmenu shows the system contextmenu.</li></ul> <p>See also the <!> docs and the <a href="https://www.w3.org/TR/uievents/#event-type-contextmenu">w3 spec</a>.</p>`,1),tt=o(`<!> <!>`,1);function nt(e){var t=tt(),n=V(t);q(n,{children:(e,t)=>{var n=$e(),r=V(n);J(r,{text:`iOS compatibility`});var i=M(r,4),a=M(A(i));Y(a,{name:`ContextmenuRoot`});var o=M(a,2);Y(o,{name:`ContextmenuRootForSafariCompatibility`}),u(),f(i);var s=M(i,4),c=M(A(s),2),l=M(A(c));K(l,{path:`Web/API/Element/contextmenu_event`,children:(e,t)=>{var n=Qe();u(),v(e,n)},$$slots:{default:!0}}),f(c),u(4),f(s),Ke(M(s,6),{}),v(e,n)},$$slots:{default:!0}});var r=M(n,2);q(r,{children:(e,t)=>{var n=et(),r=V(n);J(r,{text:`Caveats`});var i=M(r,8),a=M(A(i));K(a,{path:`Web/API/Element/contextmenu_event`}),u(3),f(i),v(e,n)},$$slots:{default:!0}}),v(e,t)}function rt(e){let t=e-1;return t*t*t+1}function it(e){return--e*e*e*e*e+1}function at(e,{from:t,to:n},r={}){var{delay:i=0,duration:a=e=>Math.sqrt(e)*120,easing:o=rt}=r,s=getComputedStyle(e),c=s.transform===`none`?``:s.transform,[l,u]=s.transformOrigin.split(` `).map(parseFloat);l/=e.clientWidth,u/=e.clientHeight;var d=ot(e),f=e.clientWidth/n.width/d,p=e.clientHeight/n.height/d,m=t.left+t.width*l,h=t.top+t.height*u,g=n.left+n.width*l,_=n.top+n.height*u,v=(m-g)*f,y=(h-_)*p,b=t.width/n.width,x=t.height/n.height;return{delay:i,duration:typeof a==`function`?a(Math.sqrt(v*v+y*y)):a,easing:o,css:(e,t)=>`transform: ${c} translate(${t*v}px, ${t*y}px) scale(${e+t*b}, ${e+t*x});`}}function ot(e){if(`currentCSSZoom`in e)return e.currentCSSZoom;for(var t=e,n=1;t!==null;)n*=+getComputedStyle(t).zoom,t=t.parentElement;return n}var st=o(`<menu class="pane unstyled svelte-6kuqba"><!></menu>`),ct=o(`<li role="none" class="svelte-6kuqba"><div role="menuitem" aria-haspopup="menu" tabindex="-1"><div class="menuitem_content"><div class="menuitem_icon"><!></div> <div class="menuitem_title"><!></div></div> <div class="chevron svelte-6kuqba" aria-hidden="true"></div></div> <!></li>`);function lt(e,n){p(n,!0);let i=ce.get(),o=t(i),s=i().add_submenu(),c=t(()=>O(o).layout),m=t(()=>s.selected),h=W(void 0),g=se.get(),_=se.set(),y=W(0),b=W(0);E(()=>{O(h)&&x(O(h),O(c),g)});let x=(e,t,n)=>{let{x:r,y:i,width:a,height:o}=e.getBoundingClientRect();_.width=a,_.height=o;let s=me({base_x:r-O(y),base_y:i-O(b),width:a,height:o,parent_width:n.width,layout_width:t.width,layout_height:t.height});C(y,s.x),C(b,s.y)},T=null;a(()=>{T!==null&&clearTimeout(T)});var D=ct();let k;var N=A(D),P=A(N),F=A(P),I=A(F);_e(I,{get icon(){return n.icon}}),f(F);var L=M(F,2),R=A(L);l(R,()=>n.children),f(L),f(P),u(2),f(N);var B=M(N,2),V=e=>{var t=st();let r;var i=A(t);l(i,()=>n.menu),f(t),z(t,e=>C(h,e),()=>O(h)),H(()=>r=re(t,``,r,{transform:`translate3d(${O(y)??``}px, ${O(b)??``}px, 0)`,"max-height":`${O(c).height??``}px`})),v(e,t)};d(B,e=>{O(m)&&e(V)}),f(D),H(()=>{k=re(D,``,k,{"--contextmenu_depth":s.depth}),w(N,1,ne([`menuitem plain selectable`,{selected:O(m)}])),j(N,`aria-expanded`,O(m))}),S(`mouseenter`,N,e=>{Z(e),T!==null&&clearTimeout(T),T=setTimeout(()=>{T=null,O(o).select(s)})}),v(e,D),r()}var ut=o(`<!> <!>`,1);function dt(n,i){p(i,!0);let a=U(i,`name`,3,`Cat`),o=U(i,`icon`,3,`😺`);lt(n,{get icon(){return o()},menu:e=>{var n=ut(),r=V(n);{let e=t(()=>i.position===`adventure`?`🏠`:`🌄`);X(r,{run:()=>i.act({type:i.position===`adventure`?`cat_go_home`:`cat_go_adventure`,name:a()}),get icon(){return O(e)},children:(e,t)=>{var n=y(),r=V(n),a=e=>{var t=c(`go home`);v(e,t)},o=e=>{var t=c(`go adventure`);v(e,t)};d(r,e=>{i.position===`adventure`?e(a):e(o,-1)}),v(e,n)},$$slots:{default:!0}})}var o=M(r,2);{let e=t(()=>i.position===`adventure`?`🌄`:`🏠`);X(o,{run:()=>i.act({type:`cat_be_or_do`,name:a(),position:i.position}),get icon(){return O(e)},children:(e,t)=>{var n=y(),r=V(n),a=e=>{var t=c(`do adventure`);v(e,t)},o=e=>{var t=c(`be home`);v(e,t)};d(r,e=>{i.position===`adventure`?e(a):e(o,-1)}),v(e,n)},$$slots:{default:!0}})}v(e,n)},children:(t,n)=>{u();var r=c();H(()=>e(r,a())),v(t,r)},$$slots:{menu:!0,default:!0}}),r()}var ft=o(`<!> <!> <!>`,1);function pt(e,t){var n=ft(),r=V(n);be(r,{href:`https://github.com/fuzdev/fuz_ui`,icon:e=>{Ne(e,{get data(){return Pe},size:`var(--icon_size_xs)`})},children:(e,t)=>{u();var n=c(`Source code`);v(e,n)},$$slots:{icon:!0,default:!0}});var i=M(r,2);he(i,{});var a=M(i,2);X(a,{get run(){return t.toggle_about_dialog},icon:e=>{Ne(e,{get data(){return Fe},size:`var(--icon_size_xs)`})},children:(e,t)=>{u();var n=c(`About`);v(e,n)},$$slots:{icon:!0,default:!0}}),v(e,n)}var mt=e=>{let t=e.length;if(t===2)return`cats`;if(t===0)return null;let n=e[0];return n.icon+n.name},ht=o(`<!> <!>`,1),gt=o(`<!> <!> <!>`,1);function _t(e,n){p(n,!0);let i=t(()=>mt(n.adventure_cats));lt(e,{icon:`🏠`,menu:e=>{var t=gt(),r=V(t),a=e=>{var t=ht(),r=V(t);X(r,{run:()=>n.act({type:`call_cats_home`}),icon:`🐈‍⬛`,children:(e,t)=>{u();var n=c(`call`);v(e,n)},$$slots:{default:!0}});var i=M(r,2),a=e=>{he(e,{})};d(i,e=>{n.home_cats.length>0&&e(a)}),v(e,t)};d(r,e=>{O(i)&&e(a)});var o=M(r,2);P(o,17,()=>n.home_cats,e=>e.name,(e,t)=>{dt(e,{get name(){return O(t).name},get icon(){return O(t).icon},get position(){return O(t).position},get act(){return n.act}})});var s=M(o,2),l=e=>{var t=ht(),r=V(t);X(r,{run:()=>n.act({type:`cat_be_or_do`,name:null,position:`home`}),icon:`🏠`,children:(e,t)=>{u();var n=c(`be`);v(e,n)},$$slots:{default:!0}});var i=M(r,2);X(i,{run:()=>n.act({type:`call_cats_adventure`}),icon:`🦋`,children:(e,t)=>{u();var n=c(`leave`);v(e,n)},$$slots:{default:!0}}),v(e,t)};d(s,e=>{O(i)||e(l)}),v(e,t)},children:(e,t)=>{u();var n=c(`home`);v(e,n)},$$slots:{menu:!0,default:!0}}),r()}var vt=o(`<!> <!>`,1),yt=o(`<!> <!> <!>`,1);function bt(e,n){p(n,!0);let i=t(()=>mt(n.home_cats));lt(e,{icon:`🌄`,menu:e=>{var t=yt(),r=V(t),a=e=>{var t=vt(),r=V(t);X(r,{run:()=>n.act({type:`call_cats_adventure`}),icon:`🦋`,children:(e,t)=>{u();var n=c(`call`);v(e,n)},$$slots:{default:!0}});var i=M(r,2),a=e=>{he(e,{})};d(i,e=>{n.adventure_cats.length>0&&e(a)}),v(e,t)};d(r,e=>{O(i)&&e(a)});var o=M(r,2);P(o,17,()=>n.adventure_cats,e=>e.name,(e,t)=>{dt(e,{get name(){return O(t).name},get icon(){return O(t).icon},get position(){return O(t).position},get act(){return n.act}})});var s=M(o,2),l=e=>{var t=vt(),r=V(t);X(r,{run:()=>n.act({type:`cat_be_or_do`,name:null,position:`adventure`}),icon:`🌄`,children:(e,t)=>{u();var n=c(`do`);v(e,n)},$$slots:{default:!0}});var i=M(r,2);X(i,{run:()=>n.act({type:`call_cats_home`}),icon:`🐈‍⬛`,children:(e,t)=>{u();var n=c(`leave`);v(e,n)},$$slots:{default:!0}}),v(e,t)};d(s,e=>{O(i)||e(l)}),v(e,t)},children:(e,t)=>{u();var n=c(`adventure`);v(e,n)},$$slots:{menu:!0,default:!0}}),r()}var xt=o(`<span class="cat svelte-1py4cgo"><span class="icon svelte-1py4cgo"> </span><span class="name svelte-1py4cgo"><!> </span></span>`);function St(t,n){let r=U(n,`name`,3,`Cat`),i=U(n,`icon`,3,`😺`);var a=xt(),o=A(a),c=L(o,!0),u=M(o),d=A(u);l(d,()=>n.children??s);var p=M(d,1,!0);f(u),f(a),H(()=>{e(c,i()),e(p,r())}),v(t,a)}var Ct=`<script lang="ts">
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
`,wt=o(`<!> <!>`,1),Tt=o(`<div class="cat-wrapper svelte-177dlvm"><div><!></div></div>`),Et=o(`<div class="position home svelte-177dlvm"><div class="icon p_md svelte-177dlvm">🏠</div> <div class="cats svelte-177dlvm"></div></div>`),Dt=o(`<div class="position adventure svelte-177dlvm"><div class="icon p_md svelte-177dlvm">🌄</div> <div class="cats svelte-177dlvm"></div></div>`),Ot=o(`<section class="flex svelte-177dlvm"><div class="svelte-177dlvm"><!> <!></div></section> <section class="svelte-177dlvm"><!></section>`,1),kt=o(`<h1 class="svelte-177dlvm">About Fuz</h1> <blockquote class="svelte-177dlvm">Svelte component library and frontend helpers</blockquote> <blockquote class="svelte-177dlvm">free and open source at<br class="svelte-177dlvm"/><!></blockquote> <code class="block p_md mb_lg svelte-177dlvm">npm i -D <a href="https://www.npmjs.com/package/@fuzdev/fuz_ui" class="svelte-177dlvm">@fuzdev/fuz_ui</a></code> <div class="p_xl box svelte-177dlvm"><h2 class="svelte-177dlvm">Color scheme</h2> <!> <h2 class="svelte-177dlvm">Theme</h2> <!></div>`,1);function At(e,a){p(a,!0);let o=$.get(),s=t(()=>o.component),l=`Alyssa`,m=`home`,h=W(m),_=W(m),y=t(()=>O(h)===O(_)?`😺`:`😾`),b=t(()=>O(h)===O(_)?`😸`:`😿`),x=t(()=>({name:l,icon:O(y),position:O(h)})),T=t(()=>({name:`Ben`,icon:O(b),position:O(_)})),E=W(!1),D=new ke,k=(e,t)=>{let n=[],r=[];for(let i of e){let e=i.position===`home`?n:r;t?e.unshift(i):e.push(i)}return{home_cats:n,adventure_cats:r}},j=t(()=>k([O(x),O(T)],O(E))),N=t(()=>O(j).home_cats),F=t(()=>O(j).adventure_cats),I=t(()=>O(h)!==m||O(_)!==m),L=()=>{C(h,m),C(_,m)},R=W(!1),z=()=>{C(R,!O(R))},B=e=>{switch(e.type){case`call_cats_adventure`:C(h,`adventure`),C(_,`adventure`);break;case`call_cats_home`:C(h,`home`),C(_,`home`);break;case`cat_go_adventure`:e.name===l?C(h,`adventure`):e.name===`Ben`&&C(_,`adventure`);break;case`cat_go_home`:e.name===l?C(h,`home`):e.name===`Ben`&&C(_,`home`);break;case`cat_be_or_do`:{let t=e.position===`home`?O(N):O(F);if(t.length>1)C(E,!O(E));else for(let e of t)D.add(e.name);break}}},[U,ee]=je({fallback:(e,t)=>{let n=window.getComputedStyle(e),r=n.transform===`none`?``:n.transform;return{duration:1500,easing:it,css:e=>`
					transform: ${r} scale(${e});
					opacity: ${e}
				`}}});var te=wt(),ne=V(te);n(ne,()=>O(s),(e,t)=>{t(e,{scoped:!0,children:(e,t)=>{q(e,{children:(e,t)=>{var n=wt(),r=V(n);J(r,{text:`Full example`}),Q(M(r,2),{entries:e=>{var t=wt(),n=V(t),r=e=>{ge(e,{run:L,content:`Reset`,icon:`↻`})};d(n,e=>{O(I)&&e(r)}),pt(M(n,2),{toggle_about_dialog:z}),v(e,t)},children:(e,t)=>{var n=Ot(),r=V(n),a=A(r),o=A(a);Q(o,{entries:e=>{_t(e,{act:B,get home_cats(){return O(N)},get adventure_cats(){return O(F)}})},children:(e,t)=>{var n=Et(),r=M(A(n),2);P(r,29,()=>O(N),({name:e,icon:t,position:n})=>e,(e,t)=>{let n=()=>O(t).name,r=()=>O(t).icon,a=()=>O(t).position;var o=Tt(),s=A(o);let c;Q(A(s),{entries:e=>{dt(e,{act:B,get name(){return n()},get icon(){return r()},get position(){return a()}})},children:(e,t)=>{St(e,{get name(){return n()},get icon(){return r()}})},$$slots:{entries:!0,default:!0}}),f(s),f(o),H(e=>c=w(s,1,`svelte-177dlvm`,null,c,{shaking:e}),[()=>D.has(n())]),S(`animationend`,s,()=>D.delete(n())),i(1,o,()=>ee,()=>({key:n()})),i(2,o,()=>U,()=>({key:n()})),g(o,()=>at,null),v(e,o)}),f(r),f(n),v(e,n)},$$slots:{entries:!0,default:!0}}),Q(M(o,2),{entries:e=>{bt(e,{act:B,get home_cats(){return O(N)},get adventure_cats(){return O(F)}})},children:(e,t)=>{var n=Dt(),r=M(A(n),2);P(r,29,()=>O(F),({name:e,icon:t,position:n})=>e,(e,t)=>{let n=()=>O(t).name,r=()=>O(t).icon,a=()=>O(t).position;var o=Tt(),s=A(o);let c;Q(A(s),{entries:e=>{dt(e,{act:B,get name(){return n()},get icon(){return r()},get position(){return a()}})},children:(e,t)=>{St(e,{get name(){return n()},get icon(){return r()}})},$$slots:{entries:!0,default:!0}}),f(s),f(o),H(e=>c=w(s,1,`svelte-177dlvm`,null,c,{shaking:e}),[()=>D.has(n())]),S(`animationend`,s,()=>D.delete(n())),i(1,o,()=>ee,()=>({key:n()})),i(2,o,()=>U,()=>({key:n()})),g(o,()=>at,null),v(e,o)}),f(r),f(n),v(e,n)},$$slots:{entries:!0,default:!0}}),f(a),f(r);var s=M(r,2),l=A(s);De(l,{summary:e=>{u();var t=c(`View example source`);v(e,t)},children:(e,t)=>{G(e,{get content(){return Ct}})},$$slots:{summary:!0,default:!0}}),f(s),v(e,n)},$$slots:{entries:!0,default:!0}}),v(e,n)},$$slots:{default:!0}})},$$slots:{default:!0}})});var re=M(ne,2),ie=e=>{Re(e,{onclose:()=>C(R,!1),children:(e,t)=>{ze(e,{children:(e,t)=>{var n=kt(),r=M(V(n),4),i=M(A(r),2);Me(i,{path:`fuzdev/fuz_ui`}),f(r);var a=M(r,4),o=M(A(a),2);Ie(o,{});var s=M(o,4);Le(s,{}),f(a),v(e,n)},$$slots:{default:!0}})},$$slots:{default:!0}})};d(re,e=>{O(R)&&e(ie)}),v(e,te),r()}var jt=o(`<!> <!> <!>`,1),Mt=o(`<div class="panel p_md"><p>Try opening the contextmenu on this panel with rightclick or tap-and-hold.</p> <!> <div><code> </code></div> <div><code> </code></div> <div><code> </code></div> <aside class="mt_lg">The <code>scoped</code> prop is only needed when mounting a contextmenu inside a specific
					element instead of the entire page.</aside></div>`),Nt=o(`<!> <!>`,1);function Pt(i,a){p(a,!0);let o=$.get(),s=t(()=>o.component),l=t(()=>o.name),d=W(!1),m=W(!1),h=W(!1);var g=y(),_=V(g);n(_,()=>O(s),(n,r)=>{r(n,{scoped:!0,children:(n,r)=>{q(n,{children:(n,r)=>{var i=Nt(),a=V(i);J(a,{text:`Basic usage`}),Q(M(a,2),{entries:e=>{var t=jt(),n=V(t);X(n,{run:()=>void C(d,!O(d)),children:(e,t)=>{u();var n=c(`Hello world`);v(e,n)},$$slots:{default:!0}});var r=M(n,2);X(r,{run:()=>void C(m,!O(m)),icon:e=>{u();var t=c(`🌞`);v(e,t)},children:(e,t)=>{u();var n=c(`Hello with an optional icon snippet`);v(e,n)},$$slots:{icon:!0,default:!0}});var i=M(r,2);X(i,{run:()=>void C(h,!O(h)),icon:`🌚`,children:(e,t)=>{u();var n=c(`Hello with an optional icon string`);v(e,n)},$$slots:{default:!0}}),v(e,t)},children:(n,r)=>{var i=Mt(),a=M(A(i),2);{let e=t(()=>`<${O(l)} scoped>
  <Contextmenu>
    {#snippet entries()}
      <ContextmenuEntry run={() => (greeted = !greeted)}>
        Hello world <!-- ${O(d)} -->
      </ContextmenuEntry>
      <ContextmenuEntry run={() => (greeted_icon_snippet = !greeted_icon_snippet)}>
        {#snippet icon()}🌞{/snippet}
        Hello with an optional icon snippet <!-- ${O(m)} -->
      </ContextmenuEntry>
      <ContextmenuEntry run={() => (greeted_icon_string = !greeted_icon_string)} icon="🌚">
        Hello with an optional icon string <!-- ${O(h)} -->
      </ContextmenuEntry>
    {/snippet}
    ...markup with the above contextmenu behavior...
  </Contextmenu>
  ...markup with only default contextmenu behavior...
</${O(l)}>
...markup without contextmenu behavior...`);G(a,{get content(){return O(e)}})}var o=M(a,2),s=A(o);let c;var p=L(s);f(o);var g=M(o,2),_=A(g);let y;var b=L(_);f(g);var x=M(g,2),S=A(x);let C;var T=L(S);f(x),u(2),f(i),H(()=>{c=w(s,1,``,null,c,{color_g_50:O(d)}),e(p,`greeted = ${O(d)??``}`),y=w(_,1,``,null,y,{color_e_50:O(m)}),e(b,`greeted_icon_snippet = ${O(m)??``}`),C=w(S,1,``,null,C,{color_d_50:O(h)}),e(T,`greeted_icon_string = ${O(h)??``}`)}),v(n,i)},$$slots:{entries:!0,default:!0}}),v(n,i)},$$slots:{default:!0}})},$$slots:{default:!0}})}),v(i,g),r()}var Ft=new Set([`$$slots`,`$$events`,`$$legacy`,`glyph`,`size`]),It=o(`<span> </span>`);function Lt(n,i){p(i,!0);let a=R(i,Ft),o=t(()=>i.size??`var(--font_size, 1em)`);var s=It();B(s,()=>({...a,class:`glyph inline-block text-align:center line-height:1 white-space:nowrap font-weight:400 ${i.class??``}`,[k]:{width:O(o),height:O(o),"min-width":O(o),"min-height":O(o),"font-size":i.size??`var(--font_size, inherit)`}}));var c=L(s,!0);H(()=>e(c,i.glyph)),v(n,s),r()}var Rt=o(`<span class="color_f_50">option f</span>`),zt=o(`<span class="color_g_50">option g</span>`),Bt=o(`<span class="color_j_50">option j</span>`),Vt=o(`<!> <!> <!> <!>`,1),Ht=o(`<li class="negative_60">Error: <code> </code></li>`),Ut=o(`<div class="flex"><div class="box"><button type="button"><!></button> <div class="row"><button type="button"><!></button> <button type="button"><!></button> <button type="button"><!></button></div> <button type="button"><!></button></div></div>`),Wt=o(`<div class="panel p_md"><p class="mb_md">The <code> </code> prop <code>contextmenu</code> accepts a custom <code>ContextmenuState</code> instance, allowing you to observe its reactive state and
					control it programmatically.</p> <!> <!> <p class="mb_md">Try opening the contextmenu on this panel, then use the navigation buttons below to cycle
					through entries -- just like the arrow keys. The color entries return <code></code> to keep the menu open after activation, allowing
					you to select multiple colors using the activate button (↵).</p> <div><p>Reactive state:</p> <ul><li><code>contextmenu.opened</code> === <code> </code></li> <li><code>contextmenu.x</code> === <code> </code></li> <!></ul></div> <!></div>`),Gt=o(`<!> <!>`,1);function Kt(a,o){p(o,!0);let s=$.get(),l=t(()=>s.component),m=t(()=>s.name),h=new fe,g=W(void 0),_=t(()=>O(g)?`color_${O(g)}_50`:void 0),b=t(()=>O(g)?`palette_${O(g)}`:void 0);var x=y(),T=V(x);n(T,()=>O(l),(n,r)=>{r(n,{get contextmenu(){return h},scoped:!0,children:(n,r)=>{q(n,{children:(n,r)=>{var a=Gt(),o=V(a);J(o,{text:`Custom instance`}),Q(M(o,2),{entries:e=>{lt(e,{icon:`🎨`,menu:e=>{var t=Vt(),n=V(t);X(n,{run:()=>(C(g,`f`),{ok:!0,close:!1}),children:(e,t)=>{var n=Rt();v(e,n)},$$slots:{default:!0}});var r=M(n,2);X(r,{run:()=>(C(g,`g`),{ok:!0,close:!1}),children:(e,t)=>{var n=zt();v(e,n)},$$slots:{default:!0}});var i=M(r,2);X(i,{run:()=>(C(g,`j`),{ok:!0,close:!1}),children:(e,t)=>{var n=Bt();v(e,n)},$$slots:{default:!0}});var a=M(i,2);X(a,{run:()=>(h.close(),{ok:!0}),children:(e,t)=>{u();var n=c(`close contextmenu`);v(e,n)},$$slots:{default:!0}}),v(e,t)},children:(e,t)=>{u();var n=c(`select color`);v(e,n)},$$slots:{menu:!0,default:!0}})},children:(n,r)=>{var a=Wt(),o=A(a),s=M(A(o)),c=L(s,!0);u(5),f(o);var l=M(o,2);G(l,{lang:`ts`,dangerous_raw_html:`<span class="token_keyword">const</span> contextmenu <span class="token_operator">=</span> <span class="token_keyword">new</span> <span class="token_class_name">ContextmenuState</span><span class="token_punctuation">();</span>`});var p=M(l,2);{let e=t(()=>`<${O(m)} {contextmenu} scoped>...</${O(m)}>`);G(p,{get content(){return O(e)}})}var g=M(p,2),y=M(A(g));y.textContent=`{ok: true, close: false}`,u(),f(g);var x=M(g,2),C=M(A(x),2),T=A(C),E=M(A(T),2),D=L(E,!0);f(T);var k=M(T,2),j=M(A(k),2),N=L(j);f(k);var P=M(k,2),F=t=>{var n=Ht(),r=M(A(n)),i=L(r,!0);f(n),H(()=>e(i,h.error)),v(t,n)};d(P,e=>{h.error&&e(F)}),f(C),f(x);var I=M(x,2),R=e=>{var t=Ut(),n=A(t),r=A(n);Lt(A(r),{glyph:`↑`}),f(r);var a=M(r,2),o=A(a);Lt(A(o),{glyph:`←`}),f(o);var s=M(o,2);Lt(A(s),{glyph:`↵`}),f(s);var c=M(s,2);Lt(A(c),{glyph:`→`}),f(c),f(a);var l=M(a,2);Lt(A(l),{glyph:`↓`}),f(l),f(n),f(t),H(()=>{w(r,1,`border-bottom-left-radius:0 border-bottom-right-radius:0 ${O(b)??``}`),r.disabled=!h.can_select_sibling,w(o,1,`border-bottom-right-radius:0 border-top-right-radius:0 ${O(b)??``}`),o.disabled=!h.can_collapse,w(s,1,`border-radius:0 ${O(b)??``}`),s.disabled=!h.can_activate,w(c,1,`border-bottom-left-radius:0 border-top-left-radius:0 ${O(b)??``}`),c.disabled=!h.can_expand,w(l,1,`border-top-left-radius:0 border-top-right-radius:0 ${O(b)??``}`),l.disabled=!h.can_select_sibling}),S(`mousedown`,r,e=>{Z(e),h.select_previous()},!0),S(`mousedown`,o,e=>{Z(e),h.collapse_selected()},!0),S(`mousedown`,s,async e=>{Z(e),await h.activate_selected()},!0),S(`mousedown`,c,e=>{Z(e),h.expand_selected()},!0),S(`mousedown`,l,e=>{Z(e),h.select_next()},!0),i(3,t,()=>Ae),v(e,t)};d(I,e=>{h.opened&&e(R)}),f(a),H(()=>{e(c,O(m)),w(x,1,`mb_md ${O(_)??``}`),e(D,h.opened),e(N,`${h.x??``} && contextmenu.y === ${h.y??``}`)}),v(n,a)},$$slots:{entries:!0,default:!0}}),v(n,a)},$$slots:{default:!0}})},$$slots:{default:!0}})}),v(a,x),r()}var qt=o(`<div><div class="mb_lg"><p>When the Fuz contextmenu opens and the user has selected text, the menu includes a <code>copy text</code> entry.</p> <p>Try <button type="button">selecting text</button> and then opening the contextmenu on it.</p></div> <label class="svelte-1abzq1c"><input type="text" placeholder="paste text here?"/></label> <p>Opening the contextmenu on an <code>input</code> or <code>textarea</code> opens the
					browser's default contextmenu.</p> <label class="svelte-1abzq1c"><textarea placeholder="paste text here?"></textarea></label> <p><!> likewise has your browser's
					default contextmenu behavior.</p> <p><code>contenteditable</code></p> <blockquote contenteditable=""></blockquote> <p><code>contenteditable="plaintext-only"</code></p> <blockquote contenteditable="plaintext-only"></blockquote> <aside>Note that if there are no actions found (like the toggle here) the system contextmenu
					opens instead, bypassing the Fuz contextmenu, as demonstrated in the default behaviors.</aside></div>`),Jt=o(`<div><!></div> <!>`,1);function Yt(e,i){p(i,!0);let a=$.get(),o=t(()=>a.component),s=new fe,l=W(!1),d=W(void 0),m=()=>{let e=window.getSelection();if(!e||!O(d))return;let t=document.createRange();t.selectNodeContents(O(d)),e.removeAllRanges(),e.addRange(t)},h=W(``),g=t(()=>O(h)===`If a contextmenu is triggered on selected text, it includes a 'copy text' entry.  Try selecting text and then opening the contextmenu on it.`||O(h)===`If a contextmenu is triggered on selected text, it includes a 'copy text' entry.


Try selecting text and then opening the contextmenu on it.`||O(h)===`If a contextmenu is triggered on selected text, it includes a 'copy text' entry.

Try selecting text and then opening the contextmenu on it.`);var x=y(),S=V(x);n(S,()=>O(o),(e,t)=>{t(e,{get contextmenu(){return s},scoped:!0,children:(e,t)=>{q(e,{children:(e,t)=>{var n=Jt(),r=V(n);let i;var a=A(r);J(a,{text:`Select text`}),f(r),Q(M(r,2),{entries:e=>{X(e,{run:()=>void C(l,!O(l)),children:(e,t)=>{u();var n=c(`Toggle something`);v(e,n)},$$slots:{default:!0}})},children:(e,t)=>{var n=qt();let r;var i=A(n),a=M(A(i),2),o=M(A(a));let s;u(),f(a),f(i),z(i,e=>C(d,e),()=>O(d));var c=M(i,2),p=A(c);I(p),f(c);var y=M(c,2);let x;var S=M(y,2),T=A(S);_(T),f(S);var E=M(S,2),D=A(E);K(D,{path:`Web/HTML/Global_attributes/contenteditable`}),u(),f(E);var k=M(E,4),j=M(k,4);u(2),f(n),H(()=>{r=w(n,1,`panel p_md`,null,r,{color_g_50:O(g)}),s=w(o,1,``,null,s,{palette_a:O(l)}),x=w(y,1,``,null,x,{color_g_50:O(g)})}),b(`click`,o,m),ee(p,()=>O(h),e=>C(h,e)),ee(T,()=>O(h),e=>C(h,e)),N(`innerText`,k,()=>O(h),e=>C(h,e)),N(`innerText`,j,()=>O(h),e=>C(h,e)),v(e,n)},$$slots:{entries:!0,default:!0}}),H(()=>i=w(r,1,``,null,i,{color_d_50:O(g)})),v(e,n)},$$slots:{default:!0}})},$$slots:{default:!0}})}),v(e,x),r()}x([`click`]);var Xt=o(`<div class="panel p_md mb_lg"><p>Try <button type="button">selecting some text</button> and opening the contextmenu in this panel.</p> <p>Try opening the contextmenu on <a>this link</a>.</p></div>`),Zt=o(`<li>custom "some custom entry" entry</li>`),Qt=o(`<li>"copy text" entry when text is selected</li>`),$t=o(`<li>link entry when clicking on a link</li>`),en=o(`<p><strong>Expected:</strong> the Fuz contextmenu will open and show:</p> <ul><!> <!> <!></ul>`,1),tn=o(`<p><strong>Expected:</strong> no behaviors defined. The system contextmenu will show, bypassing
			the Fuz contextmenu.</p>`),nn=o(`<!> <p>Check the boxes below to disable automatic <code>a</code> link detection and <code>copy text</code> detection, and see how the contextmenu behaves.</p> <!> <fieldset><label class="row"><input type="checkbox"/> <span>disable automatic link entries, <code></code></span></label> <label class="row"><input type="checkbox"/> <span>disable automatic copy text entries, <code></code></span></label></fieldset> <!> <p>When no behaviors are defined, the system contextmenu is shown instead.</p> <div class="mb_md"><label class="row"><input type="checkbox"/> include a custom entry, which
			ensures the Fuz contextmenu is used</label></div> <!>`,1);function rn(e,i){p(i,!0);let a=e=>{var t=Xt(),n=A(t),r=M(A(n));let i;u(),f(n),z(n,e=>C(S,e),()=>O(S));var a=M(n,2),o=M(A(a));u(),f(a),f(t),H(e=>{i=w(r,1,``,null,i,{palette_h:O(x)}),j(o,`href`,e)},[()=>oe(`/`)]),b(`click`,r,E),v(e,t)},o=$.get(),s=t(()=>o.component),l=t(()=>o.name),m=new fe,h=W(!1),g=W(!1),_=W(!0),x=W(!1),S=W(void 0),E=()=>{let e=window.getSelection();if(!e||!O(S))return;let t=document.createRange();t.selectNodeContents(O(S)),e.removeAllRanges(),e.addRange(t)};q(e,{children:(e,r)=>{var i=nn(),o=V(i);J(o,{text:`Disable default behaviors`});var p=M(o,4);{let e=t(()=>`<${O(l)}${O(h)?` link_entry={null}`:``}${O(g)?` text_entry={null}`:``}>`);G(p,{get content(){return O(e)}})}var b=M(p,2),S=A(b),w=A(S);I(w);var E=M(w,2),D=M(A(E));D.textContent=`link_entry={null}`,f(E),f(S);var k=M(S,2),j=A(k);I(j);var N=M(j,2),P=M(A(N));P.textContent=`text_entry={null}`,f(N),f(k),f(b);var F=M(b,2);{let e=t(()=>O(h)?null:void 0),r=t(()=>O(g)?null:void 0);n(F,()=>O(s),(t,n)=>{n(t,{get contextmenu(){return m},scoped:!0,get link_entry(){return O(e)},get text_entry(){return O(r)},children:(e,t)=>{var n=y(),r=V(n),i=e=>{Q(e,{entries:e=>{X(e,{icon:`>`,run:()=>void C(x,!O(x)),children:(e,t)=>{u();var n=c(`some custom entry`);v(e,n)},$$slots:{default:!0}})},children:(e,t)=>{a(e)},$$slots:{entries:!0,default:!0}})},o=e=>{a(e)};d(r,e=>{O(_)?e(i):e(o,-1)}),v(e,n)},$$slots:{default:!0}})})}var L=M(F,4),R=A(L),z=A(R);I(z),u(),f(R),f(L);var B=M(L,2),H=e=>{var t=en(),n=M(V(t),2),r=A(n),i=e=>{var t=Zt();v(e,t)};d(r,e=>{O(_)&&e(i)});var a=M(r,2),o=e=>{var t=Qt();v(e,t)};d(a,e=>{O(g)||e(o)});var s=M(a,2),c=e=>{var t=$t();v(e,t)};d(s,e=>{O(h)||e(c)}),f(n),v(e,t)},U=e=>{var t=tn();v(e,t)};d(B,e=>{O(_)||!O(h)||!O(g)?e(H):e(U,-1)}),T(w,()=>O(h),e=>C(h,e)),T(j,()=>O(g),e=>C(g,e)),T(z,()=>O(_),e=>C(_,e)),v(e,i)},$$slots:{default:!0}}),r()}x([`click`]);var an=o(`<!> <div class="panel p_md"><!> <p>Opening the contextmenu on <a href="https://ui.fuz.dev/">a link like this one</a> has
				special behavior by default. To accesss your browser's normal contextmenu, open the
				contextmenu on the link inside the contextmenu itself or hold <code>Shift</code>.</p> <p>Although disruptive to default browser behavior, this allows links to have contextmenu
				behaviors, and it allows you to open the contextmenu anywhere to access all contextual
				behaviors.</p> <aside>Notice that opening the contextmenu on anything here except the link passes through to the
				browser's default contextmenu, because we didn't include any behaviors.</aside></div>`,1);function on(e,i){p(i,!0);let a=$.get(),o=t(()=>a.component),s=t(()=>a.name);var c=y(),l=V(c);n(l,()=>O(o),(e,n)=>{n(e,{scoped:!0,children:(e,n)=>{q(e,{children:(e,n)=>{var r=an(),i=V(r);J(i,{text:`Default behaviors`});var a=M(i,2),o=A(a);{let e=t(()=>`<${O(s)} scoped>
  ...<a href="https://ui.fuz.dev/">
    a link like this one
  </a>...
</${O(s)}>`);G(o,{get content(){return O(e)}})}u(6),f(a),v(e,r)},$$slots:{default:!0}})},$$slots:{default:!0}})}),v(e,c),r()}var sn=o(`<!> <!> <!> <!> <!> <!> <!> <!> <section><aside><p>todo: demonstrate using <code>contextmenu_attachment</code> to avoid the wrapper element</p></aside> <aside><p>todo: for mobile, probably change to a drawer-from-bottom design</p></aside></section>`,1);function cn(e,t){p(t,!0);let n=ae(`Contextmenu`);$.set(),ie(e,{get tome(){return n},children:(e,t)=>{var n=sn(),r=V(n);Ze(r,{});var i=M(r,2);Pt(i,{});var a=M(i,2);on(a,{});var o=M(a,2);Yt(o,{});var s=M(o,2);rn(s,{});var c=M(s,2);Kt(c,{});var l=M(c,2);At(l,{}),nt(M(l,2),{}),u(2),v(e,n)},$$slots:{default:!0}}),r()}export{cn as t};