var Me=globalThis,Ie=Me.ShadowRoot&&(Me.ShadyCSS===void 0||Me.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,kt=Symbol(),ui=new WeakMap,fe=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==kt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(Ie&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=ui.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&ui.set(e,t))}return t}toString(){return this.cssText}},hi=a=>new fe(typeof a=="string"?a:a+"",void 0,kt),C=(a,...t)=>{let e=a.length===1?a[0]:t.reduce((i,s,n)=>i+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+a[n+1],a[0]);return new fe(e,a,kt)},gi=(a,t)=>{if(Ie)a.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=Me.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,a.appendChild(i)}},_t=Ie?a=>a:a=>a instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return hi(e)})(a):a;var{is:hs,defineProperty:gs,getOwnPropertyDescriptor:fs,getOwnPropertyNames:ms,getOwnPropertySymbols:vs,getPrototypeOf:ws}=Object,Te=globalThis,fi=Te.trustedTypes,bs=fi?fi.emptyScript:"",ys=Te.reactiveElementPolyfillSupport,me=(a,t)=>a,ve={toAttribute(a,t){switch(t){case Boolean:a=a?bs:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,t){let e=a;switch(t){case Boolean:e=a!==null;break;case Number:e=a===null?null:Number(a);break;case Object:case Array:try{e=JSON.parse(a)}catch{e=null}}return e}},ze=(a,t)=>!hs(a,t),mi={attribute:!0,type:String,converter:ve,reflect:!1,useDefault:!1,hasChanged:ze};Symbol.metadata??=Symbol("metadata"),Te.litPropertyMetadata??=new WeakMap;var O=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=mi){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&gs(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){let{get:s,set:n}=fs(this.prototype,t)??{get(){return this[e]},set(r){this[e]=r}};return{get:s,set(r){let c=s?.call(this);n?.call(this,r),this.requestUpdate(t,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??mi}static _$Ei(){if(this.hasOwnProperty(me("elementProperties")))return;let t=ws(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(me("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(me("properties"))){let e=this.properties,i=[...ms(e),...vs(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift(_t(s))}else t!==void 0&&e.push(_t(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return gi(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:ve).toAttribute(e,i.type);this._$Em=t,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(t,e){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let n=i.getPropertyOptions(s),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:ve;this._$Em=s;let c=r.fromAttribute(e,n.type);this[s]=c??this._$Ej?.get(s)??c,this._$Em=null}}requestUpdate(t,e,i,s=!1,n){if(t!==void 0){let r=this.constructor;if(s===!1&&(n=this[t]),i??=r.getPropertyOptions(t),!((i.hasChanged??ze)(n,e)||i.useDefault&&i.reflect&&n===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:n},r){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),n!==!0||r!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,n]of i){let{wrapped:r}=n,c=this[s];r!==!0||this._$AL.has(s)||c===void 0||this.C(s,void 0,n,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};O.elementStyles=[],O.shadowRootOptions={mode:"open"},O[me("elementProperties")]=new Map,O[me("finalized")]=new Map,ys?.({ReactiveElement:O}),(Te.reactiveElementVersions??=[]).push("2.1.2");var Lt=globalThis,vi=a=>a,Ue=Lt.trustedTypes,wi=Ue?Ue.createPolicy("lit-html",{createHTML:a=>a}):void 0,Pt="$lit$",V=`lit$${Math.random().toFixed(9).slice(2)}$`,Dt="?"+V,$s=`<${Dt}>`,J=document,be=()=>J.createComment(""),ye=a=>a===null||typeof a!="object"&&typeof a!="function",Rt=Array.isArray,Si=a=>Rt(a)||typeof a?.[Symbol.iterator]=="function",Et=`[ 	
\f\r]`,we=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,bi=/-->/g,yi=/>/g,X=RegExp(`>|${Et}(?:([^\\s"'>=/]+)(${Et}*=${Et}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),$i=/'/g,Ci=/"/g,Ai=/^(?:script|style|textarea|title)$/i,Ft=a=>(t,...e)=>({_$litType$:a,strings:t,values:e}),o=Ft(1),ki=Ft(2),_i=Ft(3),q=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),xi=new WeakMap,Y=J.createTreeWalker(J,129);function Ei(a,t){if(!Rt(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return wi!==void 0?wi.createHTML(t):t}var Li=(a,t)=>{let e=a.length-1,i=[],s,n=t===2?"<svg>":t===3?"<math>":"",r=we;for(let c=0;c<e;c++){let d=a[c],l,g,h=-1,m=0;for(;m<d.length&&(r.lastIndex=m,g=r.exec(d),g!==null);)m=r.lastIndex,r===we?g[1]==="!--"?r=bi:g[1]!==void 0?r=yi:g[2]!==void 0?(Ai.test(g[2])&&(s=RegExp("</"+g[2],"g")),r=X):g[3]!==void 0&&(r=X):r===X?g[0]===">"?(r=s??we,h=-1):g[1]===void 0?h=-2:(h=r.lastIndex-g[2].length,l=g[1],r=g[3]===void 0?X:g[3]==='"'?Ci:$i):r===Ci||r===$i?r=X:r===bi||r===yi?r=we:(r=X,s=void 0);let f=r===X&&a[c+1].startsWith("/>")?" ":"";n+=r===we?d+$s:h>=0?(i.push(l),d.slice(0,h)+Pt+d.slice(h)+V+f):d+V+(h===-2?c:f)}return[Ei(a,n+(a[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},$e=class a{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let n=0,r=0,c=t.length-1,d=this.parts,[l,g]=Li(t,e);if(this.el=a.createElement(l,i),Y.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=Y.nextNode())!==null&&d.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(Pt)){let m=g[r++],f=s.getAttribute(h).split(V),u=/([.?@])?(.*)/.exec(m);d.push({type:1,index:n,name:u[2],strings:f,ctor:u[1]==="."?Oe:u[1]==="?"?Ve:u[1]==="@"?Ne:Q}),s.removeAttribute(h)}else h.startsWith(V)&&(d.push({type:6,index:n}),s.removeAttribute(h));if(Ai.test(s.tagName)){let h=s.textContent.split(V),m=h.length-1;if(m>0){s.textContent=Ue?Ue.emptyScript:"";for(let f=0;f<m;f++)s.append(h[f],be()),Y.nextNode(),d.push({type:2,index:++n});s.append(h[m],be())}}}else if(s.nodeType===8)if(s.data===Dt)d.push({type:2,index:n});else{let h=-1;for(;(h=s.data.indexOf(V,h+1))!==-1;)d.push({type:7,index:n}),h+=V.length-1}n++}}static createElement(t,e){let i=J.createElement("template");return i.innerHTML=t,i}};function Z(a,t,e=a,i){if(t===q)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,n=ye(t)?void 0:t._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(a),s._$AT(a,e,i)),i!==void 0?(e._$Co??=[])[i]=s:e._$Cl=s),s!==void 0&&(t=Z(a,s._$AS(a,t.values),s,i)),t}var qe=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??J).importNode(e,!0);Y.currentNode=s;let n=Y.nextNode(),r=0,c=0,d=i[0];for(;d!==void 0;){if(r===d.index){let l;d.type===2?l=new se(n,n.nextSibling,this,t):d.type===1?l=new d.ctor(n,d.name,d.strings,this,t):d.type===6&&(l=new Be(n,this,t)),this._$AV.push(l),d=i[++c]}r!==d?.index&&(n=Y.nextNode(),r++)}return Y.currentNode=J,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},se=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Z(this,t,e),ye(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==q&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Si(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&ye(this._$AH)?this._$AA.nextSibling.data=t:this.T(J.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=$e.createElement(Ei(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let n=new qe(s,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(t){let e=xi.get(t.strings);return e===void 0&&xi.set(t.strings,e=new $e(t)),e}k(t){Rt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let n of t)s===e.length?e.push(i=new a(this.O(be()),this.O(be()),this,this.options)):i=e[s],i._$AI(n),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=vi(t).nextSibling;vi(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(t,e=this,i,s){let n=this.strings,r=!1;if(n===void 0)t=Z(this,t,e,0),r=!ye(t)||t!==this._$AH&&t!==q,r&&(this._$AH=t);else{let c=t,d,l;for(t=n[0],d=0;d<n.length-1;d++)l=Z(this,c[i+d],e,d),l===q&&(l=this._$AH[d]),r||=!ye(l)||l!==this._$AH[d],l===p?t=p:t!==p&&(t+=(l??"")+n[d+1]),this._$AH[d]=l}r&&!s&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Oe=class extends Q{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},Ve=class extends Q{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},Ne=class extends Q{constructor(t,e,i,s,n){super(t,e,i,s,n),this.type=5}_$AI(t,e=this){if((t=Z(this,t,e,0)??p)===q)return;let i=this._$AH,s=t===p&&i!==p||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,n=t!==p&&(i===p||s);s&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Be=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){Z(this,t)}},Pi={M:Pt,P:V,A:Dt,C:1,L:Li,R:qe,D:Si,V:Z,I:se,H:Q,N:Ve,U:Ne,B:Oe,F:Be},Cs=Lt.litHtmlPolyfillSupport;Cs?.($e,se),(Lt.litHtmlVersions??=[]).push("3.3.3");var ne=(a,t,e)=>{let i=e?.renderBefore??t,s=i._$litPart$;if(s===void 0){let n=e?.renderBefore??null;i._$litPart$=s=new se(t.insertBefore(be(),n),n,void 0,e??{})}return s._$AI(a),s};var Mt=globalThis,L=class extends O{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=ne(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return q}};L._$litElement$=!0,L.finalized=!0,Mt.litElementHydrateSupport?.({LitElement:L});var xs=Mt.litElementPolyfillSupport;xs?.({LitElement:L});(Mt.litElementVersions??=[]).push("4.2.2");var He={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},re=a=>(...t)=>({_$litDirective$:a,values:t}),H=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:Ss}=Pi,Di=a=>a;var Fi=(a,t)=>t===void 0?a?._$litType$!==void 0:a?._$litType$===t;var Ri=()=>document.createComment(""),oe=(a,t,e)=>{let i=a._$AA.parentNode,s=t===void 0?a._$AB:t._$AA;if(e===void 0){let n=i.insertBefore(Ri(),s),r=i.insertBefore(Ri(),s);e=new Ss(n,r,a,a.options)}else{let n=e._$AB.nextSibling,r=e._$AM,c=r!==a;if(c){let d;e._$AQ?.(a),e._$AM=a,e._$AP!==void 0&&(d=a._$AU)!==r._$AU&&e._$AP(d)}if(n!==s||c){let d=e._$AA;for(;d!==n;){let l=Di(d).nextSibling;Di(i).insertBefore(d,s),d=l}}}return e},j=(a,t,e=a)=>(a._$AI(t,e),a),As={},je=(a,t=As)=>a._$AH=t,Mi=a=>a._$AH,We=a=>{a._$AR(),a._$AA.remove()};var Ii=re(class extends H{constructor(){super(...arguments),this.key=p}render(a,t){return this.key=a,t}update(a,[t,e]){return t!==this.key&&(je(a),this.key=t),e}});var Ti=(a,t,e)=>{let i=new Map;for(let s=t;s<=e;s++)i.set(a[s],s);return i},It=re(class extends H{constructor(a){if(super(a),a.type!==He.CHILD)throw Error("repeat() can only be used in text expressions")}dt(a,t,e){let i;e===void 0?e=t:t!==void 0&&(i=t);let s=[],n=[],r=0;for(let c of a)s[r]=i?i(c,r):r,n[r]=e(c,r),r++;return{values:n,keys:s}}render(a,t,e){return this.dt(a,t,e).values}update(a,[t,e,i]){let s=Mi(a),{values:n,keys:r}=this.dt(t,e,i);if(!Array.isArray(s))return this.ut=r,n;let c=this.ut??=[],d=[],l,g,h=0,m=s.length-1,f=0,u=n.length-1;for(;h<=m&&f<=u;)if(s[h]===null)h++;else if(s[m]===null)m--;else if(c[h]===r[f])d[f]=j(s[h],n[f]),h++,f++;else if(c[m]===r[u])d[u]=j(s[m],n[u]),m--,u--;else if(c[h]===r[u])d[u]=j(s[h],n[u]),oe(a,d[u+1],s[h]),h++,u--;else if(c[m]===r[f])d[f]=j(s[m],n[f]),oe(a,s[h],s[m]),m--,f++;else if(l===void 0&&(l=Ti(r,f,u),g=Ti(c,h,m)),l.has(c[h]))if(l.has(c[m])){let w=g.get(r[f]),y=w!==void 0?s[w]:null;if(y===null){let S=oe(a,s[h]);j(S,n[f]),d[f]=S}else d[f]=j(y,n[f]),oe(a,s[h],y),s[w]=null;f++}else We(s[m]),m--;else We(s[h]),h++;for(;f<=u;){let w=oe(a,d[u+1]);j(w,n[f]),d[f++]=w}for(;h<=m;){let w=s[h++];w!==null&&We(w)}return this.ut=r,je(a,d),q}});function M(a,t,e){a.then(()=>{let i=t();(Array.from(i.querySelectorAll(e.selector)).find(n=>n.getAttribute(e.attribute)===e.value)??(e.fallback?i.querySelector(e.fallback):null))?.focus()})}var Ce=class extends Error{constructor(e,i,s){super(e);this.deviceCode=i;this.outcomeUnknown=s}},ks="Restart outcome is unknown. Check the device before trying again.",Tt="Firmware operation outcome is unknown. Check the device before trying again.",_s="Application action outcome is unknown. Check the application before trying again.",Ke="Installation outcome is unknown. Check applications before trying again.",Es="Policy change outcome is unknown. Check the policy before trying again.",zi="License change outcome is unknown. Check the application before trying again.",Ls="PIR sensitivity change outcome is unknown. Refresh before trying again.";function Ps(a){return!a||typeof a!="object"||!("type"in a)?!1:a.type==="cache-cleared"?!0:(a.type==="device-changed"||a.type==="device-removed")&&"serial"in a&&typeof a.serial=="string"&&a.serial.length>0}var Ge=class{constructor(t,e=()=>{},i=()=>{},s=()=>{}){this.onStatus=t;this.onIdentityUpdated=e;this.onFirmwareUpdates=i;this.onCacheChanged=s;this.socket=null;this.connected=!1;this.token="";this.nextId=0;this.pending=new Map;this.eventStream=null}connect(t){this.disconnect(),this.onStatus("connecting"),this.openSocket(t)}openSocket(t){this.token=t;let e=location.protocol==="https:"?"wss":"ws",i=new WebSocket(`${e}://${location.host}/api/websocket`);this.socket=i,i.onopen=()=>{this.socket===i&&i.send(JSON.stringify({token:t}))},i.onmessage=s=>{if(this.socket!==i)return;let n=JSON.parse(s.data);if(n.type==="ready"){this.connected=!0,this.onStatus("connected");return}if(n.type==="device/identity-updated"){this.onIdentityUpdated();return}if(n.type==="firmware/updates-changed"){this.onFirmwareUpdates(n.result);return}if(n.type==="cache/changed"){Ps(n.result)&&this.onCacheChanged(n.result);return}if(n.id===void 0)return;if(n.id===this.eventStream?.id){if(n.type==="events/event")this.eventStream.onEvent(n.result);else if(n.type==="events/ready")this.eventStream.onReady();else if(n.type==="events/reconnecting")this.eventStream.onReconnecting?.();else if(n.type==="events/transport")(n.result==="websocket"||n.result==="rtsp")&&this.eventStream.onTransport?.(n.result);else if(n.type==="events/dropped")typeof n.result=="number"&&this.eventStream.onDropped?.(n.result);else if(n.error){let c=this.eventStream;this.eventStream=null,c.onError(n.error.message)}return}let r=this.pending.get(n.id);if(r){if(n.type==="discovery/device"){n.device&&r.onDiscovered?.(n.device);return}if(n.type==="discovery/warning"){n.message&&r.onWarning?.(n.message);return}clearTimeout(r.timer),this.pending.delete(n.id),n.error?r.reject(new Error(n.error.message)):(n.cache_warning&&r.onWarning?.(n.cache_warning),r.resolve(n.result))}},i.onclose=s=>{if(this.socket===i){if(this.disconnect(),s.code===1008){this.onStatus("denied");return}this.onStatus("reconnecting"),this.reconnectTimer=setTimeout(()=>this.openSocket(t),2e3)}}}disconnect(){clearTimeout(this.reconnectTimer);let t=this.socket;this.socket=null,this.connected=!1,this.eventStream=null,this.token="",t?.close();for(let e of this.pending.values())clearTimeout(e.timer),e.reject(new Error(e.unknownMessage??"Connection lost. Try again once reconnected."));this.pending.clear()}startEvents(t,e){this.stopEvents();let i=this.socket;if(i?.readyState!==WebSocket.OPEN||!this.connected){e.onError("Not connected.");return}let s=++this.nextId;this.eventStream={...e,id:s},i.send(JSON.stringify({id:s,type:"device/events-start",device:t}))}stopEvents(){let t=this.eventStream;this.eventStream=null,t&&this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"device/events-stop",stream:t.id}))}notifyCache(t){this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"cache/notify",change:t}))}async installApplication(t,e){return this.uploadFile("/api/application-upload",t,e,{"X-Axis-Filename":encodeURIComponent(e.name)},Ke)}async upgradeFirmware(t,e,i){return this.uploadFile("/api/firmware-upload",t,e,{"X-Axis-Filename":encodeURIComponent(e.name),"X-Axis-Firmware-Options":encodeURIComponent(JSON.stringify(i))},Tt)}async upgradeCatalogFirmware(t,e,i){return this.requestWrite("/api/firmware-catalog-upgrade",{"Content-Type":"application/json"},JSON.stringify({device:t,filename:e.filename,digest:e.digest,options:i,confirmed:!0}),Tt)}async uploadLicense(t,e,i){return this.uploadFile("/api/application-license",t,i,{"X-Axis-Package":encodeURIComponent(e.name),"X-Axis-Version":encodeURIComponent(e.version),"X-Axis-Status":encodeURIComponent(e.status),"X-Axis-License-Status":encodeURIComponent(e.license_status)},zi)}async updateApplication(t,e,i){return this.requestWrite("/api/application-update",{"Content-Type":"application/json"},JSON.stringify({device:t,filename:i.package.filename,digest:i.package.digest,version:e.version,status:e.status,vendor:e.vendor,warnings:i.warnings,confirmed:!0}),Ke)}async replaceApplication(t,e,i,s){if(!i.replacement)throw new Error("Installation review is unavailable.");return this.requestWrite("/api/application-replace",{"Content-Type":"application/json"},JSON.stringify({device:t,filename:i.package.filename,digest:i.package.digest,version:e.version,status:e.status,vendor:e.vendor,warnings:i.warnings,install_warnings:i.replacement.warnings,remove:s,confirmed:!0}),Ke)}async installCatalogApplication(t,e){return this.requestWrite("/api/application-catalog-install",{"Content-Type":"application/json"},JSON.stringify({device:t,filename:e.package.filename,digest:e.package.digest,warnings:e.warnings,confirmed:!0}),Ke)}async uploadFile(t,e,i,s,n){return this.requestWrite(t,{"X-Axis-Device":encodeURIComponent(e),...s,"X-Axis-Confirmed":"true","Content-Type":"application/octet-stream"},i,n)}async requestWrite(t,e,i,s){if(!this.connected||!this.token)throw new Error("Not connected.");let n;try{n=await fetch(t,{method:"POST",redirect:"error",headers:{"X-Axis-Token":this.token,...e},body:i})}catch{throw new Error(s)}let r;try{r=await n.json()}catch{throw new Error(s)}if(!n.ok){let c=r?.error?.message;throw new Ce(typeof c=="string"?c:s,typeof r.error?.device_code=="number"?r.error.device_code:null,r.error?.outcome_unknown===!0)}if(r?.result!==null)throw new Error(s)}callWS(t,e,i,s){let n=this.socket;if(n?.readyState!==WebSocket.OPEN||!this.connected)return Promise.reject(new Error("Not connected."));let r=++this.nextId,c=t==="device/restart"?ks:t==="device/firmware-action"?Tt:t==="device/mdnssd-setting"?"mDNS-SD change outcome is unknown. Refresh before trying again.":t==="device/mdnssd-discover"?"mDNS-SD discovery outcome is unknown. Check the device before retrying.":t==="device/pir-sensitivity-set"?Ls:t==="device/port-configuration-set"?"Port configuration outcome is unknown. Refresh before trying again.":t==="device/port-state-set"?"Output change outcome is unknown. Refresh before trying again.":t==="device/managed-port-set"?"I/O port change outcome is unknown. Refresh before trying again.":t==="device/application-action"?_s:t==="device/application-policy-set"?Es:t==="device/application-license-remove"?zi:void 0;return new Promise((d,l)=>{let g=setTimeout(()=>{this.pending.delete(r),l(new Error(c??"Request timed out."))},65e3);this.pending.set(r,{resolve:h=>d(h),reject:l,timer:g,onDiscovered:i,onWarning:s,unknownMessage:c}),n.send(JSON.stringify({id:r,type:t,...e}))})}};var Ui=a=>a.callWS("devices/list",{}),qi=(a,t,e)=>a.callWS("devices/discover",{stream:!0},t,e),Oi=(a,t)=>a.callWS("devices/save",t),Vi=(a,t)=>a.callWS("device/settings",{device:t}),Ni=(a,t,e)=>a.callWS("device/configure",{device:t,...e}),Bi=(a,t,e)=>a.callWS("device/health",{device:t},void 0,e),Hi=(a,t,e)=>a.callWS("device/cache",{device:t},void 0,e),ji=(a,t)=>a.callWS("device/architecture",{device:t}),Wi=(a,t,e)=>a.callWS("device/apis",{device:t},void 0,e),Ki=(a,t,e)=>a.callWS("device/interfaces",{device:t},void 0,e),Gi=(a,t,e)=>a.callWS("device/read",{device:t,name:e}),Xi=(a,t,e,i,s)=>a.callWS("device/configuration-resource",{device:t,api_id:e,version:i,resource:s}),Yi=(a,t,e,i)=>a.callWS("device/mdnssd-discover",{device:t,services:e,scan_seconds:i,confirmed:!0}),Ji=(a,t)=>a.callWS("device/restart",{device:t,confirmed:!0}),Zi=(a,t)=>a.callWS("device/firmware",{device:t}),Qi=(a,t,e,i,s)=>a.callWS("device/firmware-action",{device:t,action:e,previous:i,mode:s,confirmed:!0}),ea=(a,t,e,i,s)=>a.callWS("device/pir-sensitivity-set",{device:t,sensor_id:e,previous:i,sensitivity:s,confirmed:!0}),ta=(a,t,e,i,s)=>a.callWS("device/mdnssd-setting",{device:t,field:e,previous:i,value:s,confirmed:!0}),ia=(a,t,e,i,s,n)=>a.callWS("device/port-configuration-set",{device:t,port_id:e,previous:i,configurable:s,settings:n,confirmed:!0}),zt=(a,t,e,i,s)=>a.callWS("device/managed-port-set",{device:t,port_id:e,previous:i,settings:s,confirmed:!0}),aa=(a,t)=>a.callWS("device/port-states",{device:t}),sa=(a,t,e,i)=>a.callWS("device/port-state-set",{device:t,port_id:e,previous:i,active:!i,confirmed:!0}),Ut=(a,t,e)=>a.callWS("device/applications",{device:t},void 0,e),na=(a,t)=>a.callWS("device/application-support",{device:t}),ra=(a,t,e)=>a.callWS("device/acap-updates",{device:t},void 0,e),oa=(a,t)=>a.callWS("device/acap-install-candidates",{device:t}),la=(a,t,e)=>a.installCatalogApplication(t,e),ca=(a,t,e,i)=>a.updateApplication(t,e,i),da=(a,t)=>a.callWS("device/application-sdks",{device:t}),pa=(a,t,e)=>a.callWS("device/application-policy",{device:t},void 0,e),ua=(a,t,e,i)=>a.callWS("device/application-policy-set",{device:t,previous:e,value:i,confirmed:!0}),ha=(a,t,e)=>a.callWS("device/application-license-remove",{device:t,package:e.name,version:e.version,status:e.status,license_status:e.license_status,confirmed:!0}),ga=(a,t,e,i)=>a.uploadLicense(t,e,i),fa=(a,t,e)=>a.installApplication(t,e),ma=(a,t,e,i)=>a.callWS("device/application-action",{device:t,action:i,package:e.name,version:e.version,status:e.status,confirmed:!0});var Xe=class{constructor(t,e,i){this.host=t;this.connection=e;this.cacheCleared=i;this.state={open:!1,group:null,settings:null,pending:!1,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,automatic:!0,firmwareDaily:!1,selection:[],folder:"",folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:"",catalog:null,catalogError:"",firmwareCatalog:null,firmwareCatalogError:""};this.settingsRequest=0;this.folderBrowserRequest=0;this.catalogRequest=0;this.firmwareCatalogRequest=0;this.open=async()=>{let t=++this.settingsRequest;++this.catalogRequest,this.closeFolderBrowser(),this.update({open:!0,group:null,settings:null,catalog:null,catalogError:"",error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,pending:!0});try{let e=await this.connection.callWS("server/settings",{});if(t!==this.settingsRequest||!this.state.open)return;this.update({settings:e,...this.draft(e)}),e.acap_folder&&this.loadAcapCatalog()}catch(e){t===this.settingsRequest&&this.state.open&&this.update({error:e.message})}finally{t===this.settingsRequest&&this.update({pending:!1})}};this.openServerSettingsGroup=t=>{let{settings:e,pending:i}=this.state;!e||i||this.update({group:t,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,...this.draft(e),folder:t==="Firmware images"?e.firmware_folder??"":e.acap_folder??""})};this.closeServerSettingsGroup=()=>{if(this.state.pending)return;let t=this.state.group;this.update({group:null,error:""}),this.closeFolderBrowser(),this.host.updateComplete.then(()=>[...this.host.renderRoot.querySelectorAll(".server-setting-trigger")].find(e=>e.textContent?.trim()===t)?.focus())};this.closeFolderBrowser=()=>{++this.folderBrowserRequest,this.update({folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:""})};this.browseFolders=async t=>{let e=++this.folderBrowserRequest;this.update({folderBrowserOpen:!0,folderBrowserPending:!0,folderBrowserError:""});try{let i=await this.connection.callWS("server/browse-folders",{path:t});e===this.folderBrowserRequest&&this.state.open&&this.update({folderBrowser:i})}catch(i){e===this.folderBrowserRequest&&this.state.open&&this.update({folderBrowserError:i.message})}finally{e===this.folderBrowserRequest&&this.update({folderBrowserPending:!1})}};this.loadAcapCatalog=async(t=!1)=>{let e=++this.catalogRequest;this.update({catalogError:""});try{let i=await this.connection.callWS(t?"acap/scan":"acap/catalog",{});e===this.catalogRequest&&this.state.open&&this.update({catalog:i,catalogError:i.error})}catch(i){e===this.catalogRequest&&this.state.open&&this.update({catalogError:i.message})}};this.loadFirmwareCatalog=async(t=!1)=>{let e=++this.firmwareCatalogRequest;this.update({firmwareCatalogError:""});try{let i=await this.connection.callWS(t?"firmware/scan":"firmware/catalog",{});e===this.firmwareCatalogRequest&&this.update({firmwareCatalog:i,firmwareCatalogError:i.error})}catch(i){e===this.firmwareCatalogRequest&&this.update({firmwareCatalog:null,firmwareCatalogError:i.message})}};this.saveServerSettings=async t=>{t.preventDefault();let{group:e,settings:i,pending:s,folderBrowserOpen:n}=this.state;if(s||n||!i||e!=="Discovery network interfaces"&&e!=="ACAP packages"&&e!=="Firmware images"&&e!=="Online firmware checks")return;if(e==="Discovery network interfaces"&&!this.state.automatic&&!this.state.selection.length){this.update({error:"Select at least one interface, or use automatic discovery."});return}let r=++this.settingsRequest;e==="ACAP packages"&&++this.catalogRequest,this.update({pending:!0,error:""});try{let c=await this.connection.callWS("server/configure",{...e==="Discovery network interfaces"?{interfaces:this.state.automatic?null:this.state.selection}:e==="Online firmware checks"?{firmware_daily:this.state.firmwareDaily}:e==="ACAP packages"?{acap_folder:this.state.folder.trim()||null}:{firmware_folder:this.state.folder.trim()||null}});if(r!==this.settingsRequest||!this.state.open)return;this.update({settings:c,pending:!1}),this.closeServerSettingsGroup(),e==="ACAP packages"&&this.loadAcapCatalog(),e==="Firmware images"&&(this.clearFirmwareCatalog(),this.loadFirmwareCatalog())}catch(c){r===this.settingsRequest&&this.state.open&&this.update({error:c.message})}finally{r===this.settingsRequest&&this.update({pending:!1})}};this.clearCachedData=async()=>{if(!this.state.cacheClearConfirming||this.state.pending)return;let t=++this.settingsRequest;this.update({pending:!0,error:"",cacheClearSucceeded:!1});try{await this.connection.callWS("server/cache-clear",{confirmed:!0}),this.cacheCleared(),t===this.settingsRequest&&this.state.open&&this.update({cacheClearConfirming:!1,cacheClearSucceeded:!0})}catch(e){t===this.settingsRequest&&this.state.open&&this.update({error:e.message})}finally{t===this.settingsRequest&&this.update({pending:!1})}}}update(t){Object.assign(this.state,t),this.host.requestUpdate()}close(){++this.settingsRequest,++this.catalogRequest,this.closeFolderBrowser(),this.update({open:!1,group:null,pending:!1})}syncDialog(){this.host.renderRoot.querySelector("axis-dialog.server-settings-group")?.syncOpen(this.state.open&&this.state.group!==null)}draft(t){return{firmwareDaily:t.firmware_daily??!1,folder:t.acap_folder??"",automatic:t.selected===null,selection:t.selected??t.interfaces.filter(e=>e.up&&e.addresses.length).map(e=>e.name)}}clearFirmwareCatalog(){++this.firmwareCatalogRequest,this.update({firmwareCatalog:null,firmwareCatalogError:""})}};function I(a){return a.alias.trim()||a.discovery?.name.trim()||a.model.trim()||a.serial}var Ye=class{constructor(t,e,i){this.connection=t;this.change=e;this.downloaded=i;this.result=null;this.error="";this.pending=!1;this.connected=!1;this.generation=0;this.load=()=>this.request(()=>this.connection.callWS("firmware/online",{}));this.check=t=>this.request(()=>this.connection.callWS("firmware/check-online",t?{device:t}:{}));this.download=(t,e)=>this.request(()=>this.connection.callWS("firmware/download",{device:t,version:e}))}connectionChanged(t){this.connected=t,++this.generation,clearTimeout(this.timer),this.pending=!1,t&&this.load()}dispose(){this.connectionChanged(!1)}clear(){this.result=null,this.error="",this.connectionChanged(this.connected),this.change()}async request(t){if(!this.connected||this.pending)return;let e=this.generation;clearTimeout(this.timer),this.pending=!0,this.error="",this.change();try{let i=await t();if(e===this.generation){let s=Object.entries(i.devices).some(([n,r])=>r.download?.stage==="downloaded"&&(this.result?.folder!==i.folder||this.result?.devices[n]?.download?.stage!=="downloaded"||this.result?.devices[n]?.download?.filename!==r.download.filename));this.result=i,s&&await this.downloaded?.()}}catch(i){e===this.generation&&(this.error=i.message)}finally{e===this.generation&&(this.pending=!1,this.connected&&(this.timer=setTimeout(()=>{this.load()},!this.error&&(this.result?.checking||Object.values(this.result?.devices??{}).some(i=>i.download?.stage==="queued"||i.download?.stage==="downloading"))?1e3:6e4)),this.change())}}};var le=new Set(["updated","awaiting_commit","failed","unknown","skipped"]);function va(a){return a.filter(t=>t.comparison==="newer").map(t=>t.image).sort((t,e)=>{let i=t.version.split(".").map(BigInt),s=e.version.split(".").map(BigInt);for(let n=0;n<Math.max(i.length,s.length);n++){let r=(s[n]??0n)-(i[n]??0n);if(r)return r>0n?1:-1}return t.filename.localeCompare(e.filename)})[0]??null}var Je=class{constructor(t,e){this.host=t;this.connection=e;this.open=!1;this.connected=!1;this.showAll=!1;this.mode="sequential";this.limit="2";this.pending=!1;this.error="";this.progressError="";this.review=null;this.reviewConcurrency=1;this.progress=null;this.choices=new Map;this.generation=0;this.clockOffset=0;this.uncertain=!1;this.progressRead=null;this.revision=-1;this.selection=!1;this.acknowledged="";this.back=()=>{this.running||(this.acknowledged=this.batchKey,this.selection=!0,this.error="",this.refresh(),this.change())};this.show=async()=>{this.open=!0,this.uncertain=!0,this.error="",this.change(),await this.refresh()};this.close=()=>{this.pending||(this.open=!1,this.review=null,this.change(),this.host.focusTrigger())};this.refresh=async()=>{if(!(!this.connected||this.pending)){await Promise.all([this.host.refreshCatalog(),this.loadProgress(),this.online.load()]);for(let t of this.host.devices())if(!this.choices.has(t.serial)){let e=va(this.matches(t.serial));this.choices.set(t.serial,{image:e,included:e!==null})}this.change()}};this.progressChanged=t=>{this.connected&&(this.accept(t),this.schedule())};this.loadProgress=()=>{if(!this.connected)return Promise.resolve();if(this.progressRead)return this.progressRead;let t=this.readProgress().finally(()=>{this.progressRead=null});return this.progressRead=t,t};this.readProgress=async()=>{if(!this.connected)return;let t=this.generation,e=this.revision;clearTimeout(this.timer);try{let i=await this.connection.callWS("firmware/updates",{});t===this.generation&&this.accept(i)}catch(i){t===this.generation&&e===this.revision&&(this.progressError=i.message,this.uncertain=!0)}finally{this.schedule(),this.change()}};this.prepare=async(t=this.selected)=>{if(this.locked||!t.length)return;let e=this.mode==="sequential"?1:this.limit==="all"?t.length:Number(this.limit);if(!Number.isInteger(e)||e<1){this.error="Choose a positive whole number of parallel updates.",this.change();return}let i=this.generation;this.pending=!0,this.error="",this.change();try{let s=[];for(let n of t){let r=this.image(n);if(!r)throw new Error("Firmware selection changed. Refresh updates.");let c=await this.connection.callWS("device/firmware",{device:n});if(i!==this.generation)return;if(c.status.is_committed===!1)throw new Error(`Commit the active firmware on ${this.name(n)} before upgrading.`);let d={active_firmware_version:c.status.active_firmware_version,active_firmware_part:c.status.active_firmware_part,inactive_firmware_version:c.status.inactive_firmware_version,is_committed:c.status.is_committed,pending_commit:c.status.pending_commit,last_upgrade_at:c.status.last_upgrade_at};s.push({device:n,filename:r.filename,digest:r.digest,previous:d})}this.review=s,this.reviewConcurrency=Math.min(e,s.length)}catch(s){i===this.generation&&(this.error=s.message)}finally{this.pending=!1,this.change()}};this.confirm=async()=>{if(!this.review||this.locked)return;let t=++this.generation;this.pending=!0,this.error="",this.change();try{let e=await this.connection.callWS("firmware/updates-start",{devices:this.review,concurrency:this.reviewConcurrency,confirmed:!0});if(t!==this.generation)return;this.accept(e),this.review=null}catch(e){if(t!==this.generation)return;this.error=`${e.message} Refresh progress before submitting again; the server may have received the batch.`,this.uncertain=!0,this.review=null}finally{this.pending=!1,this.loadProgress(),this.change()}};this.skip=async t=>{if(!this.connected||this.pending)return;let e=++this.generation;this.pending=!0,this.error="",this.change();try{let i=await this.connection.callWS("firmware/updates-skip",{job:t});e===this.generation&&this.accept(i)}catch(i){e===this.generation&&(this.error=i.message)}finally{this.pending=!1,this.change()}};this.recheck=async()=>{if(!this.connected||this.pending||this.running||this.uncertain)return;this.pending=!0,this.error="";let t=++this.generation;try{let e=await this.connection.callWS("firmware/updates-recheck",{});t===this.generation&&this.accept(e)}catch(e){t===this.generation&&(this.error=e.message,this.uncertain=!0)}finally{this.pending=!1,this.schedule(),this.change()}};this.online=new Ye(e,()=>this.change(),()=>this.host.refreshCatalog())}get batchKey(){return this.progress?.jobs.map(t=>t.id).join(",")??""}get batchView(){return!!this.batchKey&&(this.running||!this.selection)}get finished(){return this.progress?.jobs.filter(t=>le.has(t.stage)).length??0}get indicator(){if(!this.connected||this.uncertain)return"unavailable";if(this.running)return"running";let t=this.progress?.jobs??[];if(!t.length||this.acknowledged===this.batchKey)return"idle";let e=t.filter(i=>i.stage!=="skipped");return e.length?e.every(i=>i.stage==="updated")?"completed":e.every(i=>i.stage==="failed")?"failed":"attention":"skipped"}get progressLabel(){let t=this.progress?.jobs.length??0;return this.indicator==="running"?`Updates: ${this.finished} of ${t} finished`:`Updates: ${this.indicator==="idle"?"no unacknowledged results":this.indicator==="unavailable"?"status unavailable":this.indicator==="attention"?"attention needed":this.indicator}`}get canRecheck(){return this.progress?.jobs.some(t=>t.stage==="unknown"||t.stage==="awaiting_commit")??!1}get duration(){let t=this.progress?.jobs??[],e=t.flatMap(s=>s.started_at===null?[]:[s.started_at]),i=t.flatMap(s=>s.finished_at===null?[]:[s.finished_at]);return e.length&&i.length?this.formatElapsed(Math.max(...i)-Math.min(...e)):"00:00"}count(t){return this.progress?.jobs.filter(e=>e.stage===t).length??0}registered(t){return this.host.devices().find(e=>e.serial===t)}get devices(){return this.host.devices().filter(t=>this.showAll||this.online.result?.devices[t.serial]?.comparison==="newer"||this.matches(t.serial).some(e=>e.comparison==="newer"))}get catalog(){return this.host.catalog()}get running(){return this.progress?.jobs.some(t=>!le.has(t.stage)||t.started_at!==null&&t.finished_at===null)??!1}get locked(){return!this.connected||this.pending||this.running||this.uncertain||this.progress===null}get selected(){return this.host.devices().filter(t=>this.choices.get(t.serial)?.included&&this.image(t.serial)!==null).map(t=>t.serial)}matches(t){return this.catalog?.matches[t]??[]}image(t){let e=this.choices.get(t)?.image;return this.matches(t).find(i=>i.image.filename===e?.filename&&i.image.digest===e.digest)?.image??null}name(t){let e=this.host.devices().find(i=>i.serial===t);return e?I(e):t}elapsed(t){return t.started_at===null?"Not started":this.formatElapsed((t.finished_at??Date.now()+this.clockOffset)-t.started_at)}formatElapsed(t){let e=Math.max(0,Math.floor(t/1e3));return`${Math.floor(e/60).toString().padStart(2,"0")}:${(e%60).toString().padStart(2,"0")}`}change(){this.host.requestUpdate()}connectionChanged(t){this.online.connectionChanged(t),this.connected=t,this.uncertain=!0,++this.generation,clearTimeout(this.timer),this.review=null,this.revision=-1,t&&this.refresh(),this.change()}dispose(){this.online.dispose(),this.open=!1,this.connected=!1,++this.generation,clearTimeout(this.timer)}accept(t){if(t.revision<this.revision)return;let e=this.running,i=this.batchKey;this.progress=t,this.revision=t.revision,i!==this.batchKey&&(this.selection=!1,this.acknowledged=""),this.clockOffset=t.server_time-Date.now(),this.progressError="",this.uncertain=!1,e&&!this.running&&this.host.refreshCatalog(),this.change()}schedule(){clearTimeout(this.timer),this.connected&&(this.open||this.running||this.uncertain)&&(this.timer=setTimeout(()=>{this.loadProgress()},1e3))}select(t,e){let i=this.matches(t).find(s=>s.image.filename===e)?.image??null;this.choices.set(t,{image:i,included:i!==null}),this.change()}include(t,e){let i=this.choices.get(t);i&&(i.included=e),this.change()}selectEligible(t){for(let e of this.host.devices()){let i=va(this.matches(e.serial));t?this.choices.set(e.serial,{image:i,included:i!==null}):this.include(e.serial,!1)}this.change()}};var Ds=C`
  :root {
    color-scheme: light dark;
    --axis-color-background: light-dark(#f5f7fa, #11151c);
    --axis-color-surface: light-dark(#ffffff, #1d2430);
    --axis-color-surface-muted: light-dark(#eaf0f6, #293342);
    --axis-color-text: light-dark(#202630, #edf2f8);
    --axis-color-border: light-dark(#bac5d2, #58677b);
    --axis-color-primary: light-dark(#005e9e, #8bcbff);
    --axis-color-on-primary: light-dark(#ffffff, #072c48);
    --axis-color-danger: light-dark(#a00000, #ffb4ab);
    --axis-color-success: light-dark(#006b3c, #85d9a8);
    --axis-color-warning: light-dark(#805000, #ffd08a);
    --axis-font-family: system-ui, sans-serif;
    --axis-font-size: 1rem;
    --axis-font-weight-medium: 600;
    --axis-line-height: 1.5;
    --axis-space-1: 0.25rem;
    --axis-space-2: 0.5rem;
    --axis-space-3: 0.75rem;
    --axis-space-4: 1rem;
    --axis-space-6: 1.5rem;
    --axis-radius-control: 0.5rem;
    --axis-radius-card: 0.75rem;
    --axis-border-width: 1px;
    --axis-control-height: 2.75rem;
    --axis-content-width: 62.5rem;
    --axis-focus-ring: 2px solid var(--axis-color-primary);

    --wa-font-family-body: var(--axis-font-family);
    --wa-font-size-m: var(--axis-font-size);
    --wa-color-text-normal: var(--axis-color-text);
    --wa-color-surface-default: var(--axis-color-surface);
    --wa-color-surface-border: var(--axis-color-border);
    --wa-color-neutral-fill-loud: var(--axis-color-text);
    --wa-color-neutral-on-loud: var(--axis-color-surface);
    --wa-color-neutral-fill-normal: var(--axis-color-surface-muted);
    --wa-color-neutral-on-normal: var(--axis-color-text);
    --wa-color-neutral-fill-quiet: var(--axis-color-surface-muted);
    --wa-color-neutral-on-quiet: var(--axis-color-text);
    --wa-color-neutral-border-normal: var(--axis-color-border);
    --wa-color-neutral-border-quiet: var(--axis-color-border);
    --wa-color-neutral-border-loud: var(--axis-color-border);
    --wa-color-brand-fill-loud: var(--axis-color-primary);
    --wa-color-brand-on-loud: var(--axis-color-on-primary);
    --wa-color-brand-fill-normal: var(--axis-color-surface-muted);
    --wa-color-brand-on-normal: var(--axis-color-primary);
    --wa-color-brand-fill-quiet: var(--axis-color-surface-muted);
    --wa-color-brand-on-quiet: var(--axis-color-primary);
    --wa-color-brand-border-normal: var(--axis-color-primary);
    --wa-color-brand-border-quiet: var(--axis-color-border);
    --wa-color-brand-border-loud: var(--axis-color-primary);
    --wa-color-success-fill-quiet: var(--axis-color-surface-muted);
    --wa-color-success-on-quiet: var(--axis-color-success);
    --wa-color-success-border-loud: var(--axis-color-success);
    --wa-color-danger-fill-quiet: var(--axis-color-surface-muted);
    --wa-color-danger-on-quiet: var(--axis-color-danger);
    --wa-color-danger-border-loud: var(--axis-color-danger);
    --wa-color-mix-hover: var(--axis-color-border) 20%;
    --wa-color-mix-active: var(--axis-color-border) 30%;
    --wa-focus-ring: var(--axis-focus-ring);
    --wa-focus-ring-offset: var(--axis-space-1);

    font-family: var(--axis-font-family);
    font-size: var(--axis-font-size);
    line-height: var(--axis-line-height);
    color: var(--axis-color-text);
    background: var(--axis-color-background);
  }

  body {
    margin: 0;
  }

  html:has(axis-app[modal-open]) {
    overflow-y: hidden;
  }
`,wa=document.createElement("style");wa.textContent=Ds.cssText;document.head.append(wa);var ce=C`
  :host {
    display: block;
    min-inline-size: 0;
  }
  h2 {
    margin-block: 0 var(--axis-space-4);
    overflow-wrap: anywhere;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-2);
    margin-block-start: var(--axis-space-2);
  }
  .warning {
    color: var(--axis-color-warning);
    font-weight: var(--axis-font-weight-medium);
  }
  dl {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: var(--axis-space-2) var(--axis-space-4);
  }
  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
  pre {
    overflow-x: auto;
    overflow-y: hidden;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    background: var(--axis-color-surface-muted);
    padding: var(--axis-space-4);
    border-radius: var(--axis-radius-control);
  }
`;var W=a=>(t,e)=>{e!==void 0?e.addInitializer(()=>{customElements.define(a,t)}):customElements.define(a,t)};var Rs={attribute:!0,type:String,converter:ve,reflect:!1,hasChanged:ze},Fs=(a=Rs,t,e)=>{let{kind:i,metadata:s}=e,n=globalThis.litPropertyMetadata.get(s);if(n===void 0&&globalThis.litPropertyMetadata.set(s,n=new Map),i==="setter"&&((a=Object.create(a)).wrapped=!0),n.set(e.name,a),i==="accessor"){let{name:r}=e;return{set(c){let d=t.get.call(this);t.set.call(this,c),this.requestUpdate(r,d,a,!0,c)},init(c){return c!==void 0&&this.C(r,void 0,a,c),c}}}if(i==="setter"){let{name:r}=e;return function(c){let d=this[r];t.call(this,c),this.requestUpdate(r,d,a,!0,c)}}throw Error("Unsupported decorator location: "+i)};function v(a){return(t,e)=>typeof e=="object"?Fs(a,t,e):((i,s,n)=>{let r=s.hasOwnProperty(n);return s.constructor.createProperty(n,i),r?Object.getOwnPropertyDescriptor(s,n):void 0})(a,t,e)}function xe(a){return v({...a,state:!0,attribute:!1})}var ee=(a,t,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(a,t,e),e);function qt(a,t){return(e,i,s)=>{let n=r=>r.renderRoot?.querySelector(a)??null;if(t){let{get:r,set:c}=typeof i=="object"?e:s??(()=>{let d=Symbol();return{get(){return this[d]},set(l){this[d]=l}}})();return ee(e,i,{get(){let d=r.call(this);return d===void 0&&(d=n(this),(d!==null||this.hasUpdated)&&c.call(this,d)),d}})}return ee(e,i,{get(){return n(this)}})}}var Se=re(class extends H{constructor(a){if(super(a),a.type!==He.ATTRIBUTE||a.name!=="class"||a.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(a){return" "+Object.keys(a).filter(t=>a[t]).join(" ")+" "}update(a,[t]){if(this.st===void 0){this.st=new Set,a.strings!==void 0&&(this.nt=new Set(a.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in t)t[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(t)}let e=a.element.classList;for(let i of this.st)i in t||(e.remove(i),this.st.delete(i));for(let i in t){let s=!!t[i];s===this.st.has(i)||this.nt?.has(i)||(s?(e.add(i),this.st.add(i)):(e.remove(i),this.st.delete(i)))}return q}});var T=a=>a??p;var ya=Symbol.for(""),Ms=a=>{if(a?.r===ya)return a?._$litStatic$};var Ot=(a,...t)=>({_$litStatic$:t.reduce((e,i,s)=>e+(n=>{if(n._$litStatic$!==void 0)return n._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${n}. Use 'unsafeStatic' to pass non-literal values, but
            take care to ensure page security.`)})(i)+a[s+1],a[0]),r:ya}),ba=new Map,Vt=a=>(t,...e)=>{let i=e.length,s,n,r=[],c=[],d,l=0,g=!1;for(;l<i;){for(d=t[l];l<i&&(n=e[l],(s=Ms(n))!==void 0);)d+=s+t[++l],g=!0;l!==i&&c.push(n),r.push(d),l++}if(l===i&&r.push(t[i]),g){let h=r.join("$$lit$$");(t=ba.get(h))===void 0&&(r.raw=r,ba.set(h,t=r)),e=c}return a(t,...e)},Ze=Vt(o),so=Vt(ki),no=Vt(_i);var de=class extends Event{constructor(){super("wa-invalid",{bubbles:!0,cancelable:!1,composed:!0})}};var $a={small:"s",medium:"m",large:"l"};var Ca=new Set;function xa(a,t){t in $a&&!Ca.has(`${a}:${t}`)&&(Ca.add(`${a}:${t}`),console.warn(`[${a}] size="${t}" is deprecated. Use size="${$a[t]}" instead. The long-form value will be removed in the next major version.`))}var pe=class{constructor(t,...e){this.slotNames=[],this.handleSlotChange=i=>{let s=i.target;(this.slotNames.includes("[default]")&&!s.name||s.name&&this.slotNames.includes(s.name))&&this.host.requestUpdate()},(this.host=t).addController(this),this.slotNames=e}hasDefaultSlot(){return this.host.childNodes?[...this.host.childNodes].some(t=>{if(t.nodeType===Node.TEXT_NODE&&t.textContent.trim()!=="")return!0;if(t.nodeType===Node.ELEMENT_NODE){let e=t;if(e.tagName.toLowerCase()==="wa-visually-hidden")return!1;if(!e.hasAttribute("slot"))return!0}return!1}):!1}hasNamedSlot(t){return this.host.querySelector?.(`:scope > [slot="${t}"]`)!==null}test(t,e){return e&&this.host.didSSR&&!this.host.hasUpdated?!!this.host[e]:t==="[default]"?this.hasDefaultSlot():this.hasNamedSlot(t)}hostConnected(){let t=this.host.shadowRoot;t&&"addEventListener"in t&&t.addEventListener("slotchange",this.handleSlotChange)}hostDisconnected(){let t=this.host.shadowRoot;t&&"removeEventListener"in t&&t.removeEventListener("slotchange",this.handleSlotChange)}};var Sa=()=>({checkValidity(a){let t=a.input,e={message:"",isValid:!0,invalidKeys:[]};if(!t)return e;let i=!0;if("checkValidity"in t&&(i=t.checkValidity()),i)return e;if(e.isValid=!1,"validationMessage"in t&&(e.message=t.validationMessage),!("validity"in t))return e.invalidKeys.push("customError"),e;for(let s in t.validity){if(s==="valid")continue;let n=s;t.validity[n]&&e.invalidKeys.push(n)}return e}});function K(a,t){let e={waitUntilFirstUpdate:!1,...t};return(i,s)=>{let{update:n}=i,r=Array.isArray(a)?a:[a];i.update=function(c){r.forEach(d=>{let l=d;if(c.has(l)){let g=c.get(l),h=this[l];g!==h&&(!e.waitUntilFirstUpdate||this.hasUpdated)&&this[s](g,h)}}),n.call(this,c)}}}var Aa=()=>({observedAttributes:["custom-error"],checkValidity(a){let t={message:"",isValid:!0,invalidKeys:[]};return a.customError&&(t.message=a.customError,t.isValid=!1,t.invalidKeys=["customError"]),t}});var ka=C`:host {
  box-sizing: border-box;
}
:host *,
:host *::before,
:host *::after {
  box-sizing: inherit;
}
[hidden],
:host([hidden]) {
  display: none !important;
}
`;var Qe=class extends Set{constructor(t,e=null){super(),this._existing=null,this._el=t,this._existing=e}add(t){super.add(t);let e=this._existing;if(e)try{e.add(t)}catch{e.add(`--${t}`)}else this._el.setAttribute(`state-${t}`,"");return this}delete(t){super.delete(t);let e=this._existing;return e?(e.delete(t),e.delete(`--${t}`)):this._el.removeAttribute(`state-${t}`),!0}has(t){return super.has(t)}clear(){for(let t of this)this.delete(t)}};if(typeof CSSStyleSheet<"u"){let a=CSSStyleSheet.prototype.replaceSync;Object.defineProperty(CSSStyleSheet.prototype,"replaceSync",{value:function(t){t=t.replace(/:state\(([^)]+)\)/g,":is(:state($1), :--$1, [state-$1])"),a.call(this,t)}})}var Is=Object.defineProperty,Ts=Object.getOwnPropertyDescriptor,Ea=a=>{throw TypeError(a)},Nt=(a,t,e,i)=>{for(var s=i>1?void 0:i?Ts(t,e):t,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(t,e,s):r(s))||s);return i&&s&&Is(t,e,s),s},La=(a,t,e)=>t.has(a)||Ea("Cannot "+e),zs=(a,t,e)=>(La(a,t,"read from private field"),e?e.call(a):t.get(a)),Us=(a,t,e)=>t.has(a)?Ea("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(a):t.set(a,e),qs=(a,t,e,i)=>(La(a,t,"write to private field"),i?i.call(a,e):t.set(a,e),e),Os=/;\s+$/;function Vs(a){return a.replace(/[A-Z]/g,t=>`-${t.toLowerCase()}`)}function _a(a){let{property:t,value:e,element:i}=a;if(e){let s=i.getAttribute("style")||"";s&&(s.match(Os)||(s+=";"),s+=" ");let n=`${t}: ${e}`;return s.includes(n)?void 0:`${s}${n};`}return null}var et,R=class extends L{constructor(){super(),Us(this,et,!1),this.initialReflectedProperties=new Map,this.didSSR=!!this.shadowRoot,this.customStates={set:(e,i)=>{if(this.internals?.states)try{i?this.internals.states.add(e):this.internals.states.delete(e)}catch(s){if(String(s).includes("must start with '--'"))console.error("Your browser implements an outdated version of CustomStateSet. Consider using a polyfill");else throw s}},has:e=>{if(!this.internals?.states)return!1;try{return this.internals.states.has(e)}catch{return!1}}};try{this.internals=this.attachInternals()}catch{console.error("Element internals are not supported in your browser. Consider using a polyfill")}this.customStates.set("wa-defined",!0);let t=this.constructor;for(let[e,i]of t.elementProperties)i.default==="inherit"&&i.initial!==void 0&&typeof e=="string"&&this.customStates.set(`initial-${e}-${i.initial}`,!0)}static get styles(){let t=Array.isArray(this.css)?this.css:this.css?[this.css]:[];return[ka,...t]}attachInternals(){let t=super.attachInternals();return Object.defineProperty(t,"states",{value:new Qe(this,t.states)}),t}connectedCallback(){super.connectedCallback(),this.didSSR||this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `)),this.didSSR&&this.updateComplete.then(()=>{this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `))})}attributeChangedCallback(t,e,i){zs(this,et)||(this.constructor.elementProperties.forEach((s,n)=>{s.reflect&&this[n]!=null&&this.initialReflectedProperties.set(n,this[n])}),qs(this,et,!0)),super.attributeChangedCallback(t,e,i)}willUpdate(t){super.willUpdate(t),this.initialReflectedProperties.forEach((e,i)=>{t.has(i)&&this[i]==null&&(this[i]=e)})}firstUpdated(t){super.firstUpdated(t),this.didSSR&&this.shadowRoot?.querySelectorAll("slot").forEach(e=>{e.dispatchEvent(new Event("slotchange",{bubbles:!0,composed:!1,cancelable:!1}))})}update(t){try{super.update(t)}catch(e){if(this.didSSR&&!this.hasUpdated){let i=new Event("lit-hydration-error",{bubbles:!0,composed:!0,cancelable:!1});i.error=e,this.dispatchEvent(i)}throw e}}setStyle(t,e){if(!this.style){let i=_a({property:Vs(t),value:e,element:this});i&&this.setAttribute("style",i);return}this.style[t]=e}setStyleProperty(t,e){if(!this.style){let i=_a({property:t,value:e,element:this});i&&this.setAttribute("style",i);return}this.style.setProperty(t,e)}relayNativeEvent(t,e){t.stopImmediatePropagation(),this.dispatchEvent(new t.constructor(t.type,{...t,...e}))}};et=new WeakMap;Nt([v()],R.prototype,"dir",2);Nt([v()],R.prototype,"lang",2);Nt([v({type:Boolean,reflect:!0,attribute:"did-ssr"})],R.prototype,"didSSR",2);var Ns=Object.defineProperty,Bs=Object.getOwnPropertyDescriptor,ue=(a,t,e,i)=>{for(var s=i>1?void 0:i?Bs(t,e):t,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(t,e,s):r(s))||s);return i&&s&&Ns(t,e,s),s},z=class extends R{constructor(){super(),this.name=null,this.disabled=!1,this.required=!1,this.assumeInteractionOn=["input"],this.validators=[],this.valueHasChanged=!1,this.hasInteracted=!1,this.customError=null,this.emittedEvents=[],this.emitInvalid=t=>{t.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new de))},this.handleInteraction=t=>{let e=this.emittedEvents;e.includes(t.type)||e.push(t.type),e.length===this.assumeInteractionOn?.length&&(this.hasInteracted=!0)},"addEventListener"in this&&this.addEventListener("invalid",this.emitInvalid)}static get validators(){return[Aa()]}static get observedAttributes(){let t=new Set(super.observedAttributes||[]);for(let e of this.validators)if(e.observedAttributes)for(let i of e.observedAttributes)t.add(i);return[...t]}connectedCallback(){super.connectedCallback(),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.updateValidity()}):this.updateValidity(),this.assumeInteractionOn.forEach(t=>{this.addEventListener?.(t,this.handleInteraction)})}firstUpdated(...t){super.firstUpdated(...t),this.updateValidity()}willUpdate(t){if(!!1&&t.has("customError")&&(this.customError||(this.customError=null),this.setCustomValidity(this.customError||"")),t.has("value")||t.has("disabled")||t.has("defaultValue")){let e=this.value;this.updateFormValue(e)}t.has("disabled")&&(this.customStates.set("disabled",this.disabled),(this.hasAttribute("disabled")||!!1&&!this.matches(":disabled"))&&this.toggleAttribute("disabled",this.disabled)),super.willUpdate(t),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>this.updateValidity()):this.updateValidity()}updateFormValue(t){if(Array.isArray(t)){if(this.name){let e=new FormData;for(let i of t)e.append(this.name,i);this.setValue(e,e)}}else this.setValue(t,t)}get labels(){return this.internals.labels}getForm(){return this.internals.form}set form(t){t?this.setAttribute("form",t):this.removeAttribute("form")}get form(){return this.internals.form}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}get validationTarget(){return this.input||void 0}setValidity(...t){let e=t[0],i=t[1],s=t[2];s||(s=this.validationTarget),this.internals.setValidity(e,i,s||void 0),this.requestUpdate("validity"),this.setCustomStates()}setCustomStates(){let t=!!this.required,e=this.internals.validity.valid,i=this.hasInteracted;this.customStates.set("required",t),this.customStates.set("optional",!t),this.customStates.set("invalid",!e),this.customStates.set("valid",e),this.customStates.set("user-invalid",!e&&i),this.customStates.set("user-valid",e&&i)}setCustomValidity(t){if(!t){this.customError=null,this.setValidity({});return}this.customError=t,this.setValidity({customError:!0},t,this.validationTarget)}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.updateValidity()}formDisabledCallback(t){this.disabled=t,this.updateValidity()}formStateRestoreCallback(t,e){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.value=t,e==="restore"&&this.resetValidity(),this.updateValidity()}):(this.value=t,e==="restore"&&this.resetValidity(),this.updateValidity())}setValue(...t){let[e,i]=t;this.internals.setFormValue(e,i)}get allValidators(){let t=this.constructor.validators||[],e=this.validators||[];return[...t,...e]}resetValidity(){this.setCustomValidity(""),this.setValidity({})}updateValidity(){if(this.disabled||this.hasAttribute("disabled")||!this.willValidate){this.resetValidity();return}let t=this.allValidators;if(!t?.length)return;let e={customError:!!this.customError},i=this.validationTarget||this.input||void 0,s="";for(let n of t){let{isValid:r,message:c,invalidKeys:d}=n.checkValidity(this);r||(s||(s=c),d?.length>=0&&d.forEach(l=>e[l]=!0))}s||(s=this.validationMessage),this.setValidity(e,s,i)}};z.formAssociated=!0;ue([v({reflect:!0})],z.prototype,"name",2);ue([v({type:Boolean})],z.prototype,"disabled",2);ue([v({state:!0,attribute:!1})],z.prototype,"valueHasChanged",2);ue([v({state:!0,attribute:!1})],z.prototype,"hasInteracted",2);ue([v({attribute:"custom-error",reflect:!0})],z.prototype,"customError",2);ue([v({attribute:!1,state:!0,type:Object})],z.prototype,"validity",1);var tt=C`:host([size="xs"]) {
  font-size: var(--wa-font-size-xs);
}
:host([size="s"]),
:host([size="small"]) {
  font-size: var(--wa-font-size-s);
}
:host([size="m"]),
:host([size="medium"]) {
  font-size: var(--wa-font-size-m);
}
:host([size="l"]),
:host([size="large"]) {
  font-size: var(--wa-font-size-l);
}
:host([size="xl"]) {
  font-size: var(--wa-font-size-xl);
}
`;var Pa=C`:where(:root),
.wa-neutral,
:host([variant="neutral"]) {
  --wa-color-fill-loud: var(--wa-color-neutral-fill-loud);
  --wa-color-fill-normal: var(--wa-color-neutral-fill-normal);
  --wa-color-fill-quiet: var(--wa-color-neutral-fill-quiet);
  --wa-color-border-loud: var(--wa-color-neutral-border-loud);
  --wa-color-border-normal: var(--wa-color-neutral-border-normal);
  --wa-color-border-quiet: var(--wa-color-neutral-border-quiet);
  --wa-color-on-loud: var(--wa-color-neutral-on-loud);
  --wa-color-on-normal: var(--wa-color-neutral-on-normal);
  --wa-color-on-quiet: var(--wa-color-neutral-on-quiet);
}
.wa-brand,
:host([variant="brand"]) {
  --wa-color-fill-loud: var(--wa-color-brand-fill-loud);
  --wa-color-fill-normal: var(--wa-color-brand-fill-normal);
  --wa-color-fill-quiet: var(--wa-color-brand-fill-quiet);
  --wa-color-border-loud: var(--wa-color-brand-border-loud);
  --wa-color-border-normal: var(--wa-color-brand-border-normal);
  --wa-color-border-quiet: var(--wa-color-brand-border-quiet);
  --wa-color-on-loud: var(--wa-color-brand-on-loud);
  --wa-color-on-normal: var(--wa-color-brand-on-normal);
  --wa-color-on-quiet: var(--wa-color-brand-on-quiet);
}
.wa-success,
:host([variant="success"]) {
  --wa-color-fill-loud: var(--wa-color-success-fill-loud);
  --wa-color-fill-normal: var(--wa-color-success-fill-normal);
  --wa-color-fill-quiet: var(--wa-color-success-fill-quiet);
  --wa-color-border-loud: var(--wa-color-success-border-loud);
  --wa-color-border-normal: var(--wa-color-success-border-normal);
  --wa-color-border-quiet: var(--wa-color-success-border-quiet);
  --wa-color-on-loud: var(--wa-color-success-on-loud);
  --wa-color-on-normal: var(--wa-color-success-on-normal);
  --wa-color-on-quiet: var(--wa-color-success-on-quiet);
}
.wa-warning,
:host([variant="warning"]) {
  --wa-color-fill-loud: var(--wa-color-warning-fill-loud);
  --wa-color-fill-normal: var(--wa-color-warning-fill-normal);
  --wa-color-fill-quiet: var(--wa-color-warning-fill-quiet);
  --wa-color-border-loud: var(--wa-color-warning-border-loud);
  --wa-color-border-normal: var(--wa-color-warning-border-normal);
  --wa-color-border-quiet: var(--wa-color-warning-border-quiet);
  --wa-color-on-loud: var(--wa-color-warning-on-loud);
  --wa-color-on-normal: var(--wa-color-warning-on-normal);
  --wa-color-on-quiet: var(--wa-color-warning-on-quiet);
}
.wa-danger,
:host([variant="danger"]) {
  --wa-color-fill-loud: var(--wa-color-danger-fill-loud);
  --wa-color-fill-normal: var(--wa-color-danger-fill-normal);
  --wa-color-fill-quiet: var(--wa-color-danger-fill-quiet);
  --wa-color-border-loud: var(--wa-color-danger-border-loud);
  --wa-color-border-normal: var(--wa-color-danger-border-normal);
  --wa-color-border-quiet: var(--wa-color-danger-border-quiet);
  --wa-color-on-loud: var(--wa-color-danger-on-loud);
  --wa-color-on-normal: var(--wa-color-danger-on-normal);
  --wa-color-on-quiet: var(--wa-color-danger-on-quiet);
}
`;var Bt=new Set,he=new Map,N,Ht="ltr",jt="en",Da=typeof MutationObserver<"u"&&typeof document<"u"&&typeof document.documentElement<"u";if(Da){let a=new MutationObserver(Ra);Ht=document.documentElement.dir||"ltr",jt=document.documentElement.lang||navigator.language,a.observe(document.documentElement,{attributes:!0,attributeFilter:["dir","lang"]})}function ke(...a){a.map(t=>{let e=t.$code.toLowerCase();he.has(e)?he.set(e,Object.assign(Object.assign({},he.get(e)),t)):he.set(e,t),N||(N=t)}),Ra()}function Ra(){Da&&(Ht=document.documentElement.dir||"ltr",jt=document.documentElement.lang||navigator.language),[...Bt.keys()].map(a=>{typeof a.requestUpdate=="function"&&a.requestUpdate()})}var it=class{constructor(t){this.host=t,this.host.addController(this)}hostConnected(){Bt.add(this.host)}hostDisconnected(){Bt.delete(this.host)}dir(){return`${this.host.dir||Ht}`.toLowerCase()}lang(){let t=`${this.host.lang||jt}`.toLowerCase().replace(/_/g,"-");try{return new Intl.Locale(t),t}catch{return N?N.$code.toLowerCase():"en"}}getTranslationData(t){var e,i;let s;try{s=new Intl.Locale(t.replace(/_/g,"-"))}catch{return{locale:void 0,language:"",region:"",primary:void 0,secondary:void 0}}let n=s.language.toLowerCase(),r=(i=(e=s.region)===null||e===void 0?void 0:e.toLowerCase())!==null&&i!==void 0?i:"",c=he.get(`${n}-${r}`),d=he.get(n);return{locale:s,language:n,region:r,primary:c,secondary:d}}exists(t,e){var i;let{primary:s,secondary:n}=this.getTranslationData((i=e.lang)!==null&&i!==void 0?i:this.lang());return e=Object.assign({includeFallback:!1},e),!!(s&&s[t]||n&&n[t]||e.includeFallback&&N&&N[t])}term(t,...e){let{primary:i,secondary:s}=this.getTranslationData(this.lang()),n;if(i&&i[t])n=i[t];else if(s&&s[t])n=s[t];else if(N&&N[t])n=N[t];else return console.error(`No translation found for: ${String(t)}`),String(t);return typeof n=="function"?n(...e):n}date(t,e){return t=new Date(t),new Intl.DateTimeFormat(this.lang(),e).format(t)}number(t,e){return t=Number(t),isNaN(t)?"":new Intl.NumberFormat(this.lang(),e).format(t)}relativeTime(t,e,i){return new Intl.RelativeTimeFormat(this.lang(),i).format(t,e)}};var Fa={$code:"en",$name:"English",$dir:"ltr",allTagsRemoved:"All tags removed",am:"AM",autosizeColumn:"Autosize column",captions:"Captions",carousel:"Carousel",chooseDate:"Choose date",chooseDecade:"Choose decade",chooseMonth:"Choose month",chooseTime:"Choose time",chooseYear:"Choose year",clearEntry:"Clear entry",clearFilter:"Clear filter",clearSort:"Clear sort",close:"Close",closeCalendar:"Close calendar",closeTimeInput:"Close time picker",collapseRow:"Collapse row",columnMenu:"Column options",columnMovedToPosition:(a,t,e)=>`${a} moved to position ${t} of ${e}`,columns:"Columns",compactPageXOfY:(a,t)=>`${a} of ${t}`,completed:"Completed",copied:"Copied",copy:"Copy",createOption:a=>`Create "${a}"`,currentlyPlaying:"currently playing",currentValue:"Current value",date:"Date",datePickerKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the calendar.",day:"Day",dayPeriod:"AM/PM",decrement:"Decrement",deselectAllRows:"Deselect all rows",disabled:"Disabled",dropFileHere:"Drop file here or click to browse",dropFilesHere:"Drop files here or click to browse",empty:"Empty",endDate:"End date",enterFullscreen:"Enter fullscreen",error:"Error",exitFullscreen:"Exit fullscreen",expandRow:"Expand row",filterByColumn:a=>`Filter by ${a}`,filterFrom:"From",filterMax:"Max",filterMin:"Min",filterTo:"To",firstPage:"First page",goToSlide:(a,t)=>`Go to slide ${a} of ${t}`,hideColumn:"Hide column",hidePassword:"Hide password",hour:"Hour",incompleteDate:"Enter a valid date.",increment:"Increment",jumpBackwardX:a=>`Jump back ${a} pages`,jumpForwardX:a=>`Jump forward ${a} pages`,lastPage:"Last page",loading:"Loading",locked:"Locked",minute:"Minute",month:"Month",moreOptions:"More Options",mute:"Mute",nextDecade:"Next decade",nextMonth:"Next month",nextPage:"Next page",nextSlide:"Next slide",nextVideo:"Next Video",nextYear:"Next year",noData:"No data",noOptions:"No options",noResults:"No matching results",notCompleted:"Not completed",now:"Now",numCharacters:a=>a===1?"1 character":`${a} characters`,numCharactersRemaining:a=>a===1?"1 character remaining":`${a} characters remaining`,numOptionsAvailable:a=>a===0?"No options available":a===1?"1 option available":`${a} options available`,numOptionsSelected:a=>a===0?"No options selected":a===1?"1 option selected":`${a} options selected`,numRowsCopied:a=>a===1?"1 row copied":`${a} rows copied`,numRowsSelected:a=>a===1?"1 row selected":`${a} rows selected`,optionPosition:(a,t,e)=>`${a}, ${t} of ${e}`,optionsLoadError:"Options could not be loaded",pageXOfY:(a,t)=>`Page ${a} of ${t}`,pagination:"Pagination",pause:"Pause",pauseAnimation:"Pause animation",pictureInPicture:"Picture in picture",pinLeft:"Pin left",pinRight:"Pin right",play:"Play",playAnimation:"Play animation",playbackSpeed:"Playback speed",playlist:"Playlist",pm:"PM",previousDecade:"Previous decade",previousMonth:"Previous month",previousPage:"Previous page",previousSlide:"Previous slide",previousVideo:"Previous video",previousYear:"Previous year",progress:"Progress",rangeTooLong:a=>a===1?"Select a range no longer than 1 day":`Select a range no longer than ${a} days`,rangeTooShort:a=>a===1?"Select a range at least 1 day long":`Select a range at least ${a} days long`,readonly:"Read-only",remove:"Remove",resetColumns:"Reset columns",resize:"Resize",resizeColumn:"Resize column",rowsPerPage:"Rows per page",scrollableRegion:"Scrollable region",scrollToEnd:"Scroll to end",scrollToStart:"Scroll to start",search:"Search",second:"Second",seek:"Seek",seekProgress:(a,t)=>`${a} of ${t}`,selectAColorFromTheScreen:"Select a color from the screen",selectAllRows:"Select all rows",selected:"Selected",selectedDateLabel:a=>`Selected: ${a}`,selectedRangeLabel:a=>`Selected range: ${a}`,selectGroup:"Select group",selectionCleared:"Selection cleared",selectRow:"Select row",showingNofMRows:(a,t)=>`Showing ${a} of ${t} rows`,showingXtoYofZ:(a,t,e)=>`${a}\u2013${t} of ${e}`,showPassword:"Show password",slideNum:a=>`Slide ${a}`,sortAscending:"Sort ascending",sortColumn:"Sort column",sortDescending:"Sort descending",startDate:"Start date",steps:"Steps",stepXOfY:(a,t)=>`Step ${a} of ${t}`,tagAdded:a=>`${a} added`,tagAlreadyAdded:a=>`${a} is already added`,tagInputKeyboardHelp:"Press Backspace or Delete to remove this tag.",tagRemoved:a=>`${a} removed`,time:"Time",timeInputKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the time picker.",today:"Today",toggleColorFormat:"Toggle color format",tooFewTags:a=>a===1?"Add at least 1 tag":`Add at least ${a} tags`,tooManyTags:a=>a===1?"Add no more than 1 tag":`Add no more than ${a} tags`,unmute:"Unmute",unpin:"Unpin",unpinColumn:"Unpin column",videoPlayer:"Video player",volume:"Volume",year:"Year",zoomIn:"Zoom in",zoomOut:"Zoom out"};ke(Fa);var Ma=Fa;var ge=class extends it{lang(){return this.host.didSSR&&!this.host.hasUpdated?this.host.lang||"en":super.lang()}};ke(Ma);var at=class extends Event{constructor(){super("wa-error",{bubbles:!0,cancelable:!1,composed:!0})}};var st=class extends Event{constructor(){super("wa-load",{bubbles:!0,cancelable:!1,composed:!0})}};var Ia=C`:host {
  --primary-color: currentColor;
  --primary-opacity: 1;
  --secondary-color: currentColor;
  --secondary-opacity: 0.4;
  --rotate-angle: 0deg;
  box-sizing: content-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  vertical-align: -0.125em;
}
:host(:not([canvas])),
:host([canvas="fixed"]) {
  width: 1.25em;
  height: 1em;
  min-width: 1.25em;
  min-height: 1em;
}
:host([canvas="auto"]),
:host([auto-width]:not([canvas])) {
  width: auto;
  height: 1em;
}
:host([canvas="square"]) {
  width: 1.25em;
  height: 1.25em;
  min-width: 1.25em;
  min-height: 1.25em;
}
:host([canvas="roomy"]) {
  width: 1.5em;
  height: 1.5em;
  min-width: 1.5em;
  min-height: 1.5em;
}
svg {
  height: 1em;
  overflow: visible;
  width: auto;
}
svg path[data-duotone-primary] {
  color: var(--primary-color);
  opacity: var(--path-opacity, var(--primary-opacity));
}
svg path[data-duotone-secondary] {
  color: var(--secondary-color);
  opacity: var(--path-opacity, var(--secondary-opacity));
}
:host([rotate]) {
  transform: rotate(var(--rotate-angle, 0deg));
}
:host([flip="x"]) {
  transform: scaleX(-1);
}
:host([flip="y"]) {
  transform: scaleY(-1);
}
:host([flip="both"]) {
  transform: scale(-1, -1);
}
:host([rotate][flip="x"]) {
  transform: rotate(var(--rotate-angle, 0deg)) scaleX(-1);
}
:host([rotate][flip="y"]) {
  transform: rotate(var(--rotate-angle, 0deg)) scaleY(-1);
}
:host([rotate][flip="both"]) {
  transform: rotate(var(--rotate-angle, 0deg)) scale(-1, -1);
}
:host([animation="beat"]) {
  animation-name: beat;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 1s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-in-out);
}
:host([animation="bounce"]) {
  animation-name: bounce;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 1s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, cubic-bezier(0.28, 0.84, 0.42, 1));
}
:host([animation="fade"]) {
  animation-name: fade;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 1s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-in-out);
}
:host([animation="beat-fade"]) {
  animation-name: beat-fade;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 1s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-in-out);
}
:host([animation="flip"]) {
  animation-name: flip;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 1.5s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-in-out);
}
:host([animation="flip-360"]) {
  animation-name: flip-360;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 1s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-in-out);
}
:host([animation="shake"]) {
  animation-name: shake;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 0.75s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-in-out);
}
:host([animation="spin"]) {
  animation-name: spin;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 2s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, linear);
}
:host([animation="spin-pulse"]) {
  animation-name: spin;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 1s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, steps(8));
}
:host([animation="spin-reverse"]) {
  animation-name: spin;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, reverse);
  animation-duration: var(--animation-duration, 2s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, linear);
}
:host([animation="spin-snap"]) {
  animation-name: spin-snap;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 3s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, linear);
}
:host([animation="spin-snap-4"]) {
  animation-name: spin-snap-4;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 2.4s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, linear);
}
:host([animation="spin-snap-8"]) {
  animation-name: spin-snap-8;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 4s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, linear);
}
:host([animation="buzz"]) {
  animation-name: buzz;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 0.6s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, linear);
}
:host([animation="wag"]) {
  animation-name: wag;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 0.9s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-out);
  transform-origin: bottom center;
}
:host([animation="float"]) {
  animation-name: float;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 3s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-in-out);
  will-change: transform;
}
:host([animation="swing"]) {
  animation-name: swing;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 1.2s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-out);
  transform-origin: top center;
}
:host([animation="jello"]) {
  animation-name: jello;
  animation-delay: var(--animation-delay, 0s);
  animation-direction: var(--animation-direction, normal);
  animation-duration: var(--animation-duration, 0.9s);
  animation-iteration-count: var(--animation-iteration-count, infinite);
  animation-timing-function: var(--animation-timing, ease-out);
}
@media (prefers-reduced-motion: reduce) {
  :host([animation="beat"]),
  :host([animation="bounce"]),
  :host([animation="fade"]),
  :host([animation="beat-fade"]),
  :host([animation="flip"]),
  :host([animation="flip-360"]),
  :host([animation="shake"]),
  :host([animation="spin"]),
  :host([animation="spin-pulse"]),
  :host([animation="spin-reverse"]),
  :host([animation="spin-snap"]),
  :host([animation="spin-snap-4"]),
  :host([animation="spin-snap-8"]),
  :host([animation="buzz"]),
  :host([animation="wag"]),
  :host([animation="float"]),
  :host([animation="swing"]),
  :host([animation="jello"]) {
    animation: none !important;
    transition: none !important;
  }
}
@keyframes beat {
  0% {
    transform: scale(1);
  }
  25% {
    transform: scale(calc(1.25 * var(--beat-scale, 1.25)));
  }
  45% {
    transform: scale(calc(1.22 * var(--beat-scale, 1.22)));
  }
  65% {
    transform: scale(calc(1.25 * var(--beat-scale, 1.25)));
  }
  90% {
    transform: scale(1);
  }
}
@keyframes bounce {
  0% {
    transform: scale(1, 1) translateY(0);
    animation-timing-function: var(--animation-timing);
  }
  14% {
    transform: scale(var(--bounce-start-scale-x, 1.06), var(--bounce-start-scale-y, 0.94)) translateY(var(--bounce-anticipation, 3px));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  32% {
    transform: scale(var(--bounce-jump-scale-x, 0.94), var(--bounce-jump-scale-y, 1.12)) translateY(calc(-1 * var(--bounce-height, 0.5em)));
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  52% {
    transform: scale(1, 1) translateY(calc(-1 * var(--bounce-height, 0.5em) * 1.1));
    animation-timing-function: cubic-bezier(0.5, 0, 1, 0.5);
  }
  70% {
    transform: scale(var(--bounce-land-scale-x, 1.06), var(--bounce-land-scale-y, 0.92)) translateY(0);
    animation-timing-function: cubic-bezier(0.33, 0.33, 0.66, 1);
  }
  85% {
    transform: scale(0.98, 1.04) translateY(calc(-2px * var(--bounce-rebound, 1)));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
  }
  100% {
    transform: scale(1, 1) translateY(0);
  }
}
@keyframes fade {
  0% {
    opacity: 1;
    transform: scale(1);
    animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
  }
  40% {
    opacity: var(--fade-opacity, 0.4);
    transform: scale(0.98);
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes beat-fade {
  0% {
    opacity: var(--beat-fade-opacity, 0.4);
    transform: scale(1);
    animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
  }
  25% {
    opacity: calc(var(--beat-fade-opacity, 0.4) + 0.4);
    transform: scale(var(--beat-fade-scale, 1.28));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  45% {
    opacity: 1;
    transform: scale(var(--beat-fade-scale, 1.25));
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  65% {
    opacity: calc(var(--beat-fade-opacity, 0.4) + 0.4);
    transform: scale(var(--beat-fade-scale, 1.28));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  100% {
    opacity: var(--beat-fade-opacity, 0.4);
    transform: scale(1);
  }
}
@keyframes flip {
  0% {
    transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
  }
  8% {
    transform: perspective(2em) scale(var(--flip-anticipation-scale, 0.95)) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  35% {
    transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * 0.6));
    animation-timing-function: linear;
  }
  65% {
    transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * 0.5));
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  92% {
    transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * var(--flip-overshoot, 1.04)));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
  }
  100% {
    transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), var(--flip-angle, -360deg));
  }
}
@keyframes flip-360 {
  0% {
    transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.4, 1);
  }
  8% {
    transform: perspective(2em) scale(var(--flip-anticipation-scale, 0.95)) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), 0deg);
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  50% {
    transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * 0.6));
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  80% {
    transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), calc(var(--flip-angle, -360deg) * var(--flip-overshoot, 1.04)));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
  }
  100% {
    transform: perspective(2em) scale(1) rotate3d(var(--flip-x, 0), var(--flip-y, 1), var(--flip-z, 0), var(--flip-angle, -360deg));
  }
}
@keyframes shake {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
  }
  8% {
    transform: rotate(35deg) translateX(1px);
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  20% {
    transform: rotate(-22deg) translateX(-1px);
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  35% {
    transform: rotate(15deg) translateX(1px);
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  50% {
    transform: rotate(-9deg);
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  65% {
    transform: rotate(5deg);
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  78% {
    transform: rotate(-3deg);
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  90% {
    transform: rotate(1deg);
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  100% {
    transform: rotate(0deg);
  }
}
@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes spin-snap {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  12% {
    transform: rotate(60deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  16.67% {
    transform: rotate(60deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  28.67% {
    transform: rotate(120deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  33.33% {
    transform: rotate(120deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  45.33% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  50% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  62% {
    transform: rotate(240deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  66.67% {
    transform: rotate(240deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  78.67% {
    transform: rotate(300deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  83.33% {
    transform: rotate(300deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  95.33% {
    transform: rotate(360deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes spin-snap-4 {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  15% {
    transform: rotate(90deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  25% {
    transform: rotate(90deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  40% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  50% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  65% {
    transform: rotate(270deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  75% {
    transform: rotate(270deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  90% {
    transform: rotate(360deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes spin-snap-8 {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  9% {
    transform: rotate(45deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  12.5% {
    transform: rotate(45deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  21.5% {
    transform: rotate(90deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  25% {
    transform: rotate(90deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  34% {
    transform: rotate(135deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  37.5% {
    transform: rotate(135deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  46.5% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  50% {
    transform: rotate(180deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  59% {
    transform: rotate(225deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  62.5% {
    transform: rotate(225deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  71.5% {
    transform: rotate(270deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  75% {
    transform: rotate(270deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  84% {
    transform: rotate(315deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  87.5% {
    transform: rotate(315deg);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  96.5% {
    transform: rotate(360deg);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes buzz {
  0% {
    transform: translateX(0) rotate(0deg);
    animation-timing-function: cubic-bezier(0.1, 0, 0.9, 1);
  }
  5% {
    transform: translateX(var(--buzz-distance, 4px)) rotate(0.5deg);
  }
  10% {
    transform: translateX(calc(-1 * var(--buzz-distance, 4px))) rotate(-0.5deg);
  }
  15% {
    transform: translateX(var(--buzz-distance, 4px)) rotate(0.3deg);
  }
  20% {
    transform: translateX(calc(-1 * var(--buzz-distance, 4px))) rotate(-0.3deg);
  }
  25% {
    transform: translateX(calc(var(--buzz-distance, 4px) * 0.7)) rotate(0.2deg);
  }
  30% {
    transform: translateX(calc(-1 * var(--buzz-distance, 4px) * 0.7)) rotate(-0.2deg);
  }
  35% {
    transform: translateX(calc(var(--buzz-distance, 4px) * 0.4)) rotate(0.1deg);
  }
  40% {
    transform: translateX(0) rotate(0deg);
  }
  100% {
    transform: translateX(0) rotate(0deg);
  }
}
@keyframes wag {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
  }
  12% {
    transform: rotate(var(--wag-angle, 12deg));
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  24% {
    transform: rotate(2deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
  }
  36% {
    transform: rotate(calc(var(--wag-angle, 12deg) * 0.85));
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  48% {
    transform: rotate(1deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.6, 1);
  }
  58% {
    transform: rotate(calc(var(--wag-angle, 12deg) * 0.6));
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  68% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(0deg);
  }
}
@keyframes float {
  0% {
    transform: translateY(0) translateX(0) rotate(0deg) scale(var(--float-squash-x, 1.02), var(--float-squash-y, 0.98));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  15% {
    transform: translateY(calc(-0.4 * var(--float-height, 6px))) translateX(var(--float-drift, 1px)) rotate(var(--float-tilt, 1deg)) scale(1, 1);
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  35% {
    transform: translateY(calc(-1 * var(--float-height, 6px))) translateX(0) rotate(0deg) scale(var(--float-stretch-x, 0.98), var(--float-stretch-y, 1.03));
    animation-timing-function: cubic-bezier(0.5, 0, 0.5, 0);
  }
  50% {
    transform: translateY(calc(-0.92 * var(--float-height, 6px))) translateX(calc(-0.5 * var(--float-drift, 1px))) rotate(calc(-0.5 * var(--float-tilt, 1deg))) scale(0.995, 1.01);
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 0.33);
  }
  70% {
    transform: translateY(calc(-0.3 * var(--float-height, 6px))) translateX(calc(-1 * var(--float-drift, 1px))) rotate(calc(-1 * var(--float-tilt, 1deg))) scale(1, 1);
    animation-timing-function: cubic-bezier(0.33, 0.66, 0.66, 1);
  }
  90% {
    transform: translateY(calc(0.05 * var(--float-height, 6px))) translateX(0) rotate(0deg) scale(var(--float-squash-x, 1.02), var(--float-squash-y, 0.98));
    animation-timing-function: cubic-bezier(0.33, 0, 0.66, 1);
  }
  100% {
    transform: translateY(0) translateX(0) rotate(0deg) scale(var(--float-squash-x, 1.02), var(--float-squash-y, 0.98));
  }
}
@keyframes swing {
  0% {
    transform: rotate(0deg);
    animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
  }
  8% {
    transform: rotate(var(--swing-angle, 22deg));
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  18% {
    transform: rotate(calc(-1 * var(--swing-angle, 22deg) * 0.85));
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  28% {
    transform: rotate(calc(var(--swing-angle, 22deg) * 0.65));
    animation-timing-function: cubic-bezier(0.35, 0, 0.65, 1);
  }
  38% {
    transform: rotate(calc(-1 * var(--swing-angle, 22deg) * 0.45));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  48% {
    transform: rotate(calc(var(--swing-angle, 22deg) * 0.25));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  56% {
    transform: rotate(calc(-1 * var(--swing-angle, 22deg) * 0.1));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  64% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(0deg);
  }
}
@keyframes jello {
  0% {
    transform: scale(1, 1);
    animation-timing-function: cubic-bezier(0.2, 0, 0.8, 1);
  }
  12% {
    transform: scale(var(--jello-scale-x, 1.15), calc(2 - var(--jello-scale-x, 1.15)));
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  24% {
    transform: scale(calc(2 - var(--jello-scale-y, 1.12)), var(--jello-scale-y, 1.12));
    animation-timing-function: cubic-bezier(0.3, 0, 0.7, 1);
  }
  36% {
    transform: scale(calc(1 + (var(--jello-scale-x, 1.15) - 1) * 0.5), calc(2 - (1 + (var(--jello-scale-x, 1.15) - 1) * 0.5)));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  48% {
    transform: scale(calc(2 - (1 + (var(--jello-scale-y, 1.12) - 1) * 0.3)), calc(1 + (var(--jello-scale-y, 1.12) - 1) * 0.3));
    animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
  }
  58% {
    transform: scale(1.02, 0.98);
    animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }
  68% {
    transform: scale(1, 1);
  }
  100% {
    transform: scale(1, 1);
  }
}
`;var Hs="",Wt="";function Ta(){return Hs.replace(/\/$/,"")}function js(a){Wt=a}function za(){if(!Wt){let a=document.querySelector("[data-fa-kit-code]");a&&js(a.getAttribute("data-fa-kit-code")||"")}return Wt}var Ua="7.3.0";function Ws(a,t,e){let i="solid";return t==="chisel"&&(i="chisel-regular"),t==="etch"&&(i="etch-solid"),t==="graphite"&&(i="graphite-thin"),t==="jelly"&&(i="jelly-regular",e==="duo-regular"&&(i="jelly-duo-regular"),e==="fill-regular"&&(i="jelly-fill-regular")),t==="jelly-duo"&&(i="jelly-duo-regular"),t==="jelly-fill"&&(i="jelly-fill-regular"),t==="notdog"&&(e==="solid"&&(i="notdog-solid"),e==="duo-solid"&&(i="notdog-duo-solid")),t==="notdog-duo"&&(i="notdog-duo-solid"),t==="slab"&&((e==="solid"||e==="regular")&&(i="slab-regular"),e==="press-regular"&&(i="slab-press-regular")),t==="slab-press"&&(i="slab-press-regular"),t==="slab-duo"&&(i="slab-duo-regular"),t==="slab-press-duo"&&(i="slab-press-duo-regular"),t==="thumbprint"&&(i="thumbprint-light"),t==="utility"&&(i="utility-semibold"),t==="utility-duo"&&(i="utility-duo-semibold"),t==="utility-fill"&&(i="utility-fill-semibold"),t==="whiteboard"&&(i="whiteboard-semibold"),t==="mosaic"&&(i="mosaic-solid"),t==="pixel"&&(i="pixel-regular"),t==="vellum"&&(i="vellum-solid"),t==="classic"&&(e==="thin"&&(i="thin"),e==="light"&&(i="light"),e==="regular"&&(i="regular"),e==="solid"&&(i="solid")),t==="duotone"&&(e==="thin"&&(i="duotone-thin"),e==="light"&&(i="duotone-light"),e==="regular"&&(i="duotone-regular"),e==="solid"&&(i="duotone")),t==="sharp"&&(e==="thin"&&(i="sharp-thin"),e==="light"&&(i="sharp-light"),e==="regular"&&(i="sharp-regular"),e==="solid"&&(i="sharp-solid")),t==="sharp-duotone"&&(e==="thin"&&(i="sharp-duotone-thin"),e==="light"&&(i="sharp-duotone-light"),e==="regular"&&(i="sharp-duotone-regular"),e==="solid"&&(i="sharp-duotone-solid")),t==="brands"&&(i="brands"),i}function Ks(a,t,e){let i=Ws(a,t,e),s=Ta();if(s)return`${s}/${i}/${a}.svg`;let n=za();return n.length>0?`https://ka-p.fontawesome.com/releases/v${Ua}/svgs/${i}/${a}.svg?token=${encodeURIComponent(n)}`:`https://ka-f.fontawesome.com/releases/v${Ua}/svgs/${i}/${a}.svg`}var Gs={name:"default",resolver:(a,t="classic",e="solid")=>Ks(a,t,e),mutator:(a,t)=>{if(a.hasAttribute("fill")||a.setAttribute("fill","currentColor"),t?.family&&!a.hasAttribute("data-duotone-initialized")){let{family:e,variant:i}=t;if(e==="duotone"||e==="sharp-duotone"||e==="notdog-duo"||e==="notdog"&&i==="duo-solid"||e==="jelly-duo"||e==="jelly"&&i==="duo-regular"||e==="utility-duo"||e==="slab-duo"||e==="slab-press-duo"||e==="thumbprint"){let s=[...a.querySelectorAll("path")],n=s.find(c=>!c.hasAttribute("opacity")),r=s.find(c=>c.hasAttribute("opacity"));if(!n||!r)return;if(n.setAttribute("data-duotone-primary",""),r.setAttribute("data-duotone-secondary",""),t.swapOpacity&&n&&r){let c=r.getAttribute("opacity")||"0.4";n.style.setProperty("--path-opacity",c),r.style.setProperty("--path-opacity","1")}a.setAttribute("data-duotone-initialized","")}}}},qa=Gs;function Xs(a){return`data:image/svg+xml,${encodeURIComponent(a)}`}var Kt={solid:{"arrow-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/></svg>',"arrow-up":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"/></svg>',backward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M236.3 107.1C247.9 96 265 92.9 279.7 99.2C294.4 105.5 304 120 304 136L304 272.3L476.3 107.2C487.9 96 505 92.9 519.7 99.2C534.4 105.5 544 120 544 136L544 504C544 520 534.4 534.5 519.7 540.8C505 547.1 487.9 544 476.3 532.9L304 367.7L304 504C304 520 294.4 534.5 279.7 540.8C265 547.1 247.9 544 236.3 532.9L44.3 348.9C36.5 341.3 32 330.9 32 320C32 309.1 36.5 298.7 44.3 291.1L236.3 107.1z"/></svg>',"backward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M491 100.8C478.1 93.8 462.3 94.5 450 102.6L192 272.1L192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 512C128 529.7 142.3 544 160 544C177.7 544 192 529.7 192 512L192 367.9L450 537.5C462.3 545.6 478 546.3 491 539.3C504 532.3 512 518.8 512 504.1L512 136.1C512 121.4 503.9 107.9 491 100.9z"/></svg>',bars:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>',"angles-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M77.3 256 214.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256zm192 0L406.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L269.3 256z"/></svg>',"angles-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.7 256 297.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L434.7 256zm-192 0L105.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256z"/></svg>',check:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"/></svg>',"chevron-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>',"chevron-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>',"chevron-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>',circle:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"/></svg>',"closed-captioning":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 192C64 156.7 92.7 128 128 128L512 128C547.3 128 576 156.7 576 192L576 448C576 483.3 547.3 512 512 512L128 512C92.7 512 64 483.3 64 448L64 192zM216 272L248 272C252.4 272 256 275.6 256 280C256 293.3 266.7 304 280 304C293.3 304 304 293.3 304 280C304 249.1 278.9 224 248 224L216 224C185.1 224 160 249.1 160 280L160 360C160 390.9 185.1 416 216 416L248 416C278.9 416 304 390.9 304 360C304 346.7 293.3 336 280 336C266.7 336 256 346.7 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 280C208 275.6 211.6 272 216 272zM384 280C384 275.6 387.6 272 392 272L424 272C428.4 272 432 275.6 432 280C432 293.3 442.7 304 456 304C469.3 304 480 293.3 480 280C480 249.1 454.9 224 424 224L392 224C361.1 224 336 249.1 336 280L336 360C336 390.9 361.1 416 392 416L424 416C454.9 416 480 390.9 480 360C480 346.7 469.3 336 456 336C442.7 336 432 346.7 432 360C432 364.4 428.4 368 424 368L392 368C387.6 368 384 364.4 384 360L384 280z"/></svg>',"closed-captioning-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M39 39.1C48.4 29.7 63.6 29.7 72.9 39.1L161.8 128L512 128C547.3 128 576 156.7 576 192L576 448C576 473.5 561.1 495.4 539.6 505.8L601 567.1C610.4 576.5 610.4 591.7 601 601C591.6 610.3 576.4 610.4 567.1 601L39 73.1C29.7 63.7 29.7 48.5 39 39.1zM384 350.1L384 279.9C384 275.5 387.6 271.9 392 271.9L424 271.9C428.4 271.9 432 275.5 432 279.9C432 293.2 442.7 303.9 456 303.9C469.3 303.9 480 293.2 480 279.9C480 249 454.9 223.9 424 223.9L392 223.9C361.1 223.9 336 249 336 279.9L336 302.1L384 350.1zM445.5 411.6C465.7 403.2 480 383.2 480 359.9C480 346.6 469.3 335.9 456 335.9C442.7 335.9 432 346.6 432 359.9C432 364.3 428.4 367.9 424 367.9L401.8 367.9L445.5 411.6zM162.3 264.1C160.8 269.1 160 274.5 160 280L160 360C160 390.9 185.1 416 216 416L248 416C266.1 416 282.1 407.5 292.4 394.2L410.2 512L128 512C92.7 512 64 483.3 64 448L64 192C64 184.2 65.4 176.7 68 169.8L162.3 264.1zM256.1 357.9C256 358.6 256 359.3 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 309.8L256.1 357.9z"/></svg>',compress:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/></svg>',ellipsis:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320zM264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320zM488 264C518.9 264 544 289.1 544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264z"/></svg>',"ellipsis-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>',expand:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/></svg>',eyedropper:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M341.6 29.2l-101.6 101.6-9.4-9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-9.4-9.4 101.6-101.6c39-39 39-102.2 0-141.1s-102.2-39-141.1 0zM55.4 323.3c-15 15-23.4 35.4-23.4 56.6l0 42.4-26.6 39.9c-8.5 12.7-6.8 29.6 4 40.4s27.7 12.5 40.4 4l39.9-26.6 42.4 0c21.2 0 41.6-8.4 56.6-23.4l109.4-109.4-45.3-45.3-109.4 109.4c-3 3-7.1 4.7-11.3 4.7l-36.1 0 0-36.1c0-4.2 1.7-8.3 4.7-11.3l109.4-109.4-45.3-45.3-109.4 109.4z"/></svg>',filter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 64C19.1 64 7.4 71.8 2.4 83.8S.2 109.5 9.4 118.6L192 301.3 192 416c0 8.5 3.4 16.6 9.4 22.6l64 64c9.2 9.2 22.9 11.9 34.9 6.9S320 492.9 320 480l0-178.7 182.6-182.6c9.2-9.2 11.9-22.9 6.9-34.9S492.9 64 480 64L32 64z"/></svg>',forward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M403.7 107.1C392.1 96 375 92.9 360.3 99.2C345.6 105.5 336 120 336 136L336 272.3L163.7 107.2C152.1 96 135 92.9 120.3 99.2C105.6 105.5 96 120 96 136L96 504C96 520 105.6 534.5 120.3 540.8C135 547.1 152.1 544 163.7 532.9L336 367.7L336 504C336 520 345.6 534.5 360.3 540.8C375 547.1 392.1 544 403.7 532.9L595.7 348.9C603.6 341.4 608 330.9 608 320C608 309.1 603.5 298.7 595.7 291.1L403.7 107.1z"/></svg>',file:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 234.5C512 217.5 505.3 201.2 493.3 189.2L386.7 82.7C374.7 70.7 358.5 64 341.5 64L192 64zM453.5 240L360 240C346.7 240 336 229.3 336 216L336 122.5L453.5 240z"/></svg>',"file-audio":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM389.8 307.7C380.7 301.4 368.3 303.6 362 312.7C355.7 321.8 357.9 334.2 367 340.5C390.9 357.2 406.4 384.8 406.4 416C406.4 447.2 390.8 474.9 367 491.5C357.9 497.8 355.7 510.3 362 519.3C368.3 528.3 380.8 530.6 389.8 524.3C423.9 500.5 446.4 460.8 446.4 416C446.4 371.2 424 331.5 389.8 307.7zM208 376C199.2 376 192 383.2 192 392L192 440C192 448.8 199.2 456 208 456L232 456L259.2 490C262.2 493.8 266.8 496 271.7 496L272 496C280.8 496 288 488.8 288 480L288 352C288 343.2 280.8 336 272 336L271.7 336C266.8 336 262.2 338.2 259.2 342L232 376L208 376zM336 448.2C336 458.9 346.5 466.4 354.9 459.8C367.8 449.5 376 433.7 376 416C376 398.3 367.8 382.5 354.9 372.2C346.5 365.5 336 373.1 336 383.8L336 448.3z"/></svg>',"file-code":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM282.2 359.6C290.8 349.5 289.7 334.4 279.6 325.8C269.5 317.2 254.4 318.3 245.8 328.4L197.8 384.4C190.1 393.4 190.1 406.6 197.8 415.6L245.8 471.6C254.4 481.7 269.6 482.8 279.6 474.2C289.6 465.6 290.8 450.4 282.2 440.4L247.6 400L282.2 359.6zM394.2 328.4C385.6 318.3 370.4 317.2 360.4 325.8C350.4 334.4 349.2 349.6 357.8 359.6L392.4 400L357.8 440.4C349.2 450.5 350.3 465.6 360.4 474.2C370.5 482.8 385.6 481.7 394.2 471.6L442.2 415.6C449.9 406.6 449.9 393.4 442.2 384.4L394.2 328.4z"/></svg>',"file-excel":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM292 330.7C284.6 319.7 269.7 316.7 258.7 324C247.7 331.3 244.7 346.3 252 357.3L291.2 416L252 474.7C244.6 485.7 247.6 500.6 258.7 508C269.8 515.4 284.6 512.4 292 501.3L320 459.3L348 501.3C355.4 512.3 370.3 515.3 381.3 508C392.3 500.7 395.3 485.7 388 474.7L348.8 416L388 357.3C395.4 346.3 392.4 331.4 381.3 324C370.2 316.6 355.4 319.6 348 330.7L320 372.7L292 330.7z"/></svg>',"file-image":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM256 320C256 302.3 241.7 288 224 288C206.3 288 192 302.3 192 320C192 337.7 206.3 352 224 352C241.7 352 256 337.7 256 320zM220.6 512L419.4 512C435.2 512 448 499.2 448 483.4C448 476.1 445.2 469 440.1 463.7L343.3 361.9C337.3 355.6 328.9 352 320.1 352L319.8 352C311 352 302.7 355.6 296.6 361.9L199.9 463.7C194.8 469 192 476.1 192 483.4C192 499.2 204.8 512 220.6 512z"/></svg>',"file-pdf":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/></svg>',"file-powerpoint":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM280 320C266.7 320 256 330.7 256 344L256 488C256 501.3 266.7 512 280 512C293.3 512 304 501.3 304 488L304 464L328 464C367.8 464 400 431.8 400 392C400 352.2 367.8 320 328 320L280 320zM328 416L304 416L304 368L328 368C341.3 368 352 378.7 352 392C352 405.3 341.3 416 328 416z"/></svg>',"file-video":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM208 368L208 464C208 481.7 222.3 496 240 496L336 496C353.7 496 368 481.7 368 464L368 440L403 475C406.2 478.2 410.5 480 415 480C424.4 480 432 472.4 432 463L432 368.9C432 359.5 424.4 351.9 415 351.9C410.5 351.9 406.2 353.7 403 356.9L368 391.9L368 367.9C368 350.2 353.7 335.9 336 335.9L240 335.9C222.3 335.9 208 350.2 208 367.9z"/></svg>',"file-word":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM263.4 338.8C260.5 325.9 247.7 317.7 234.8 320.6C221.9 323.5 213.7 336.3 216.6 349.2L248.6 493.2C250.9 503.7 260 511.4 270.8 512C281.6 512.6 291.4 505.9 294.8 495.6L320 419.9L345.2 495.6C348.6 505.8 358.4 512.5 369.2 512C380 511.5 389.1 503.8 391.4 493.2L423.4 349.2C426.3 336.3 418.1 323.4 405.2 320.6C392.3 317.8 379.4 325.9 376.6 338.8L363.4 398.2L342.8 336.4C339.5 326.6 330.4 320 320 320C309.6 320 300.5 326.6 297.2 336.4L276.6 398.2L263.4 338.8z"/></svg>',"file-zipper":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM192 136C192 149.3 202.7 160 216 160L264 160C277.3 160 288 149.3 288 136C288 122.7 277.3 112 264 112L216 112C202.7 112 192 122.7 192 136zM192 232C192 245.3 202.7 256 216 256L264 256C277.3 256 288 245.3 288 232C288 218.7 277.3 208 264 208L216 208C202.7 208 192 218.7 192 232zM256 304L224 304C206.3 304 192 318.3 192 336L192 384C192 410.5 213.5 432 240 432C266.5 432 288 410.5 288 384L288 336C288 318.3 273.7 304 256 304zM240 368C248.8 368 256 375.2 256 384C256 392.8 248.8 400 240 400C231.2 400 224 392.8 224 384C224 375.2 231.2 368 240 368z"/></svg>',"forward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z"/></svg>',gauge:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm320 96c0-26.9-16.5-49.9-40-59.3L280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 172.7c-23.5 9.5-40 32.5-40 59.3 0 35.3 28.7 64 64 64s64-28.7 64-64zM144 176a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm-16 80a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM400 144a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"/></svg>',gear:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>',"grip-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M128 40c0-22.1-17.9-40-40-40L40 0C17.9 0 0 17.9 0 40L0 88c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM0 424l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 40c0-22.1-17.9-40-40-40L232 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM192 232l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 424c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>',indeterminate:'<svg part="indeterminate-icon" class="icon" viewBox="0 0 16 16"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round"><g stroke="currentColor" stroke-width="2"><g transform="translate(2.285714 6.857143)"><path d="M10.2857143,1.14285714 L1.14285714,1.14285714"/></g></g></g></svg>',"magnifying-glass":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>',minus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"/></svg>',pause:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"/></svg>',"picture-in-picture":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 32c35.3 0 64 28.7 64 64l0 112-64 0 0-112-384 0 0 320 144 0 0 64-144 0-6.5-.3c-30.1-3.1-54.1-27-57.1-57.1L0 416 0 96C0 62.9 25.2 35.6 57.5 32.3L64 32 448 32zm16 224c26.5 0 48 21.5 48 48l0 128c0 26.5-21.5 48-48 48l-160 0c-26.5 0-48-21.5-48-48l0-128c0-26.5 21.5-48 48-48l160 0z"/></svg>',play:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"/></svg>',"play-circle":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zM188.3 147.1c-7.6 4.2-12.3 12.3-12.3 20.9l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88c-7.4-4.5-16.7-4.7-24.3-.5z"/></svg>',plus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M309.5-18.9c-4.1-8-12.4-13.1-21.4-13.1s-17.3 5.1-21.4 13.1L193.1 125.3 33.2 150.7c-8.9 1.4-16.3 7.7-19.1 16.3s-.5 18 5.8 24.4l114.4 114.5-25.2 159.9c-1.4 8.9 2.3 17.9 9.6 23.2s16.9 6.1 25 2L288.1 417.6 432.4 491c8 4.1 17.7 3.3 25-2s11-14.2 9.6-23.2L441.7 305.9 556.1 191.4c6.4-6.4 8.6-15.8 5.8-24.4s-10.1-14.9-19.1-16.3L383 125.3 309.5-18.9z"/></svg>',"table-columns":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 128 0 0-256-128 0zm320 0l-128 0 0 256 128 0 0-256z"/></svg>',thumbtack:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"/></svg>',"up-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M406.6 502.6l96-96c9.2-9.2 11.9-22.9 6.9-34.9S492.9 352 480 352l-64 0 0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 320-64 0c-12.9 0-24.6 7.8-29.6 19.8s-2.2 25.7 6.9 34.9l96 96c12.5 12.5 32.8 12.5 45.3 0zM150.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-9.2 9.2-11.9 22.9-6.9 34.9S19.1 160 32 160l64 0 0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320 64 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-96-96z"/></svg>',upload:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>',user:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"/></svg>',volume:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM441.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C443.3 170.7 464 210.9 464 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-low":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',xmark:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>'},regular:{calendar:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M216 64C229.3 64 240 74.7 240 88L240 128L400 128L400 88C400 74.7 410.7 64 424 64C437.3 64 448 74.7 448 88L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 88C192 74.7 202.7 64 216 64zM216 176L160 176C151.2 176 144 183.2 144 192L144 240L496 240L496 192C496 183.2 488.8 176 480 176L216 176zM144 288L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 288L144 288z"/></svg>',"circle-question":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256-80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',"circle-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM167 167c-9.4 9.4-9.4 24.6 0 33.9l55 55-55 55c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l55-55 55 55c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-55-55 55-55c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-55 55-55-55c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',clock:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z"/></svg>',copy:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l133.5 0c4.2 0 8.3 1.7 11.3 4.7l58.5 58.5c3 3 4.7 7.1 4.7 11.3L400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-197.5c0-17-6.7-33.3-18.7-45.3L370.7 18.7C358.7 6.7 342.5 0 325.5 0L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-48 0 0 16c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l16 0 0-48-16 0z"/></svg>',eye:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288 80C222.8 80 169.2 109.6 128.1 147.7 89.6 183.5 63 226 49.4 256 63 286 89.6 328.5 128.1 364.3 169.2 402.4 222.8 432 288 432s118.8-29.6 159.9-67.7C486.4 328.5 513 286 526.6 256 513 226 486.4 183.5 447.9 147.7 406.8 109.6 353.2 80 288 80zM95.4 112.6C142.5 68.8 207.2 32 288 32s145.5 36.8 192.6 80.6c46.8 43.5 78.1 95.4 93 131.1 3.3 7.9 3.3 16.7 0 24.6-14.9 35.7-46.2 87.7-93 131.1-47.1 43.7-111.8 80.6-192.6 80.6S142.5 443.2 95.4 399.4c-46.8-43.5-78.1-95.4-93-131.1-3.3-7.9-3.3-16.7 0-24.6 14.9-35.7 46.2-87.7 93-131.1zM288 336c44.2 0 80-35.8 80-80 0-29.6-16.1-55.5-40-69.3-1.4 59.7-49.6 107.9-109.3 109.3 13.8 23.9 39.7 40 69.3 40zm-79.6-88.4c2.5 .3 5 .4 7.6 .4 35.3 0 64-28.7 64-64 0-2.6-.2-5.1-.4-7.6-37.4 3.9-67.2 33.7-71.1 71.1zm45.6-115c10.8-3 22.2-4.5 33.9-4.5 8.8 0 17.5 .9 25.8 2.6 .3 .1 .5 .1 .8 .2 57.9 12.2 101.4 63.7 101.4 125.2 0 70.7-57.3 128-128 128-61.6 0-113-43.5-125.2-101.4-1.8-8.6-2.8-17.5-2.8-26.6 0-11 1.4-21.8 4-32 .2-.7 .3-1.3 .5-1.9 11.9-43.4 46.1-77.6 89.5-89.5z"/></svg>',"eye-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM176.9 111.1c32.1-18.9 69.2-31.1 111.1-31.1 65.2 0 118.8 29.6 159.9 67.7 38.5 35.7 65.1 78.3 78.6 108.3-13.6 30-40.2 72.5-78.6 108.3-3.1 2.8-6.2 5.6-9.4 8.4L393.8 328c14-20.5 22.2-45.3 22.2-72 0-70.7-57.3-128-128-128-26.7 0-51.5 8.2-72 22.2l-39.1-39.1zm182 182l-108-108c11.1-5.8 23.7-9.1 37.1-9.1 44.2 0 80 35.8 80 80 0 13.4-3.3 26-9.1 37.1zM103.4 173.2l-34-34c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6L352.2 422c-20 6.4-41.4 10-64.2 10-65.2 0-118.8-29.6-159.9-67.7-38.5-35.7-65.1-78.3-78.6-108.3 10.4-23.1 28.6-53.6 54-82.8z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"/></svg>'}},Ys={name:"system",resolver:(a,t="classic",e="solid")=>{let s=Kt[e][a]??Kt.regular[a]??Kt.regular["circle-question"];return s?Xs(s):""},mutator:a=>{a.hasAttribute("fill")||a.setAttribute("fill","currentColor")}},Oa=Ys;var Js="classic",Zs=[qa,Oa],Va=new Set;function Na(a){Va.add(a)}function Ba(a){Va.delete(a)}function nt(a){return Zs.find(t=>t.name===a)}function Ha(){return Js}var Qs=Object.defineProperty,en=Object.getOwnPropertyDescriptor,P=(a,t,e,i)=>{for(var s=i>1?void 0:i?en(t,e):t,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(t,e,s):r(s))||s);return i&&s&&Qs(t,e,s),s},_e=Symbol(),rt=Symbol(),Gt,Xt=new Map,_=class extends R{constructor(){super(...arguments),this.svg=null,this.autoWidth=!1,this.swapOpacity=!1,this.label="",this.library="default",this.rotate=0,this.resolveIcon=async(a,t)=>{let e;if(t?.spriteSheet){this.hasUpdated||await this.updateComplete,this.svg=o`<svg part="svg">
        <use part="use" href="${a}"></use>
      </svg>`,await this.updateComplete;let i=this.shadowRoot.querySelector("[part='svg']");return typeof t.mutator=="function"&&t.mutator(i,this),this.svg}try{if(e=await fetch(a,{mode:"cors"}),!e.ok)return e.status===410?_e:rt}catch{return rt}try{let i=document.createElement("div");i.innerHTML=await e.text();let s=i.firstElementChild;if(s?.tagName?.toLowerCase()!=="svg")return _e;Gt||(Gt=new DOMParser);let r=Gt.parseFromString(s.outerHTML,"text/html").body.querySelector("svg");return r?(r.part.add("svg"),document.adoptNode(r)):_e}catch{return _e}}}connectedCallback(){super.connectedCallback(),Na(this)}firstUpdated(a){super.firstUpdated(a),this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`),this.setIcon()}disconnectedCallback(){super.disconnectedCallback(),Ba(this)}async getIconSource(){let a=nt(this.library),t=this.family||Ha();if(this.name&&a){let e=this.canvas==="auto"||this.autoWidth,i;try{i=await a.resolver(this.name,t,this.variant,e)}catch{i=void 0}return{url:i,fromLibrary:!0}}return{url:this.src,fromLibrary:!1}}handleLabelChange(){typeof this.label=="string"&&this.label.length>0?(this.setAttribute("role","img"),this.setAttribute("aria-label",this.label),this.removeAttribute("aria-hidden")):(this.removeAttribute("role"),this.removeAttribute("aria-label"),this.setAttribute("aria-hidden","true"))}async setIcon(){let{url:a,fromLibrary:t}=await this.getIconSource(),e=t?nt(this.library):void 0;if(!a){this.svg=null;return}let i=Xt.get(a);i||(i=this.resolveIcon(a,e),Xt.set(a,i));let s=await i;s===rt&&Xt.delete(a);let n=await this.getIconSource();if(a===n.url){if(Fi(s)){this.svg=s;return}switch(s){case rt:case _e:this.svg=null,this.dispatchEvent(new at);break;default:this.svg=s.cloneNode(!0),e?.mutator?.(this.svg,this),this.dispatchEvent(new st)}}}willUpdate(a){return this.style||this.setStyleProperty("--rotate-angle",`${this.rotate}deg`),super.willUpdate(a)}updated(a){super.updated(a);let t=nt(this.library);this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`);let e=this.shadowRoot?.querySelector("svg");e&&t?.mutator?.(e,this)}render(){return this.hasUpdated?this.svg:o`<svg part="svg" width="16" height="16" viewBox="0 0 16 16"></svg>`}};_.css=Ia;P([xe()],_.prototype,"svg",2);P([v({reflect:!0})],_.prototype,"name",2);P([v({reflect:!0})],_.prototype,"family",2);P([v({reflect:!0})],_.prototype,"variant",2);P([v({reflect:!0})],_.prototype,"canvas",2);P([v({attribute:"auto-width",type:Boolean,reflect:!0})],_.prototype,"autoWidth",2);P([v({attribute:"swap-opacity",type:Boolean,reflect:!0})],_.prototype,"swapOpacity",2);P([v()],_.prototype,"src",2);P([v()],_.prototype,"label",2);P([v({reflect:!0})],_.prototype,"library",2);P([v({type:Number,reflect:!0})],_.prototype,"rotate",2);P([v({type:String,reflect:!0})],_.prototype,"flip",2);P([v({type:String,reflect:!0})],_.prototype,"animation",2);P([K("label")],_.prototype,"handleLabelChange",1);P([K(["family","name","library","variant","src","autoWidth","canvas","swapOpacity"],{waitUntilFirstUpdate:!0})],_.prototype,"setIcon",1);_=P([W("wa-icon")],_);var ja=C`:host {
  --track-width: 2px;
  --track-color: var(--wa-color-neutral-fill-normal);
  --indicator-color: var(--wa-color-brand-fill-loud);
  --speed: 2s;
  --size: 1em;
  flex: none;
  display: inline-flex;
  width: var(--size);
  height: var(--size);
}
svg {
  width: 100%;
  height: 100%;
  aspect-ratio: 1;
  animation: spin var(--speed) linear infinite;
}
.track,
.indicator {
  --radius: calc(var(--size) / 2 - var(--track-width) / 2);
  --circumference: calc(var(--radius) * 2 * 3.141592654);
  cx: calc(var(--size) / 2);
  cy: calc(var(--size) / 2);
  r: var(--radius);
  fill: none;
  stroke-width: var(--track-width);
}
.track {
  stroke: var(--track-color);
}
.indicator {
  stroke: var(--indicator-color);
  stroke-linecap: round;
  stroke-dasharray: calc(0.597 * var(--circumference)), calc(0.796 * var(--circumference));
  stroke-dashoffset: calc(-0.04 * var(--circumference));
  animation: dash 1.5s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  svg,
  .indicator {
    animation: none;
  }
}
@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes dash {
  0% {
    stroke-dasharray: calc(0.008 * var(--circumference)), calc(1.194 * var(--circumference));
    stroke-dashoffset: 0;
  }
  50% {
    stroke-dasharray: calc(0.716 * var(--circumference)), calc(1.194 * var(--circumference));
    stroke-dashoffset: calc(-0.278 * var(--circumference));
  }
  100% {
    stroke-dasharray: calc(0.716 * var(--circumference)), calc(1.194 * var(--circumference));
    stroke-dashoffset: calc(-0.987 * var(--circumference));
  }
}
`;var tn=Object.defineProperty,an=Object.getOwnPropertyDescriptor,sn=(a,t,e,i)=>{for(var s=i>1?void 0:i?an(t,e):t,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(t,e,s):r(s))||s);return i&&s&&tn(t,e,s),s},Yt=class extends R{constructor(){super(...arguments),this.localize=new ge(this)}render(){return o`
      <svg
        part="base spinner"
        role="progressbar"
        aria-label=${this.localize.term("loading")}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle class="track" />
        <circle class="indicator" />
      </svg>
    `}};Yt.css=ja;Yt=sn([W("wa-spinner")],Yt);var Wa=C`@layer wa-component {
  :host {
    display: inline-block;
  }
  :host:has(wa-badge) {
    position: relative;
  }
  :host(:has(wa-badge)) {
    position: relative;
  }
}
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  user-select: none;
  -webkit-user-select: none;
  white-space: nowrap;
  vertical-align: middle;
  transition-property:
    background,
    border,
    box-shadow,
    color,
    opacity,
    transform;
  transition-duration: var(--wa-transition-fast);
  transition-timing-function: var(--wa-transition-easing);
  transform-origin: center;
  cursor: pointer;
  padding: 0 var(--wa-form-control-padding-inline);
  font-family: inherit;
  font-size: inherit;
  font-weight: var(--wa-font-weight-action);
  height: var(--wa-form-control-height);
  width: 100%;
  background-color: var(--wa-color-fill-loud, var(--wa-color-neutral-fill-loud));
  border-color: transparent;
  color: var(--wa-color-on-loud, var(--wa-color-neutral-on-loud));
  border-start-start-radius: var(--_button-start-start-radius, var(--wa-form-control-border-radius));
  border-start-end-radius: var(--_button-start-end-radius, var(--wa-form-control-border-radius));
  border-end-start-radius: var(--_button-end-start-radius, var(--wa-form-control-border-radius));
  border-end-end-radius: var(--_button-end-end-radius, var(--wa-form-control-border-radius));
  border-style: var(--wa-form-control-border-style);
  border-width: var(--wa-form-control-border-width);
}
@media (hover: hover) {
  .button:not(.disabled):not(.loading):hover {
    transform: var(--wa-button-transform-hover);
  }
}
.button:not(.disabled):not(.loading):active {
  transform: var(--wa-button-transform-active);
}
@media (prefers-reduced-motion: reduce) {
  .button:not(.disabled):not(.loading):hover,
  .button:not(.disabled):not(.loading):active {
    transform: none;
  }
}
:host([appearance="plain"]) {
  margin-inline-start: var(--_button-horizontal-indent);
  margin-block-start: var(--_button-vertical-indent);
}
:host([appearance="plain"]) .button {
  color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
  background-color: transparent;
  border-color: transparent;
}
@media (hover: hover) {
  :host([appearance="plain"]) .button:not(.disabled):not(.loading):hover {
    color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
    background-color: var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet));
  }
}
:host([appearance="plain"]) .button:not(.disabled):not(.loading):active {
  color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
  background-color: color-mix(in oklab, var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet)), var(--wa-color-mix-active));
}
:host([appearance="outlined"]) {
  margin-inline-start: var(--_button-horizontal-indent-outlined);
  margin-block-start: var(--_button-vertical-indent-outlined);
}
:host([appearance="outlined"]) .button {
  color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
  background-color: transparent;
  border-color: var(--wa-color-border-loud, var(--wa-color-neutral-border-loud));
}
@media (hover: hover) {
  :host([appearance="outlined"]) .button:not(.disabled):not(.loading):hover {
    color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
    background-color: var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet));
  }
}
:host([appearance="outlined"]) .button:not(.disabled):not(.loading):active {
  color: var(--wa-color-on-quiet, var(--wa-color-neutral-on-quiet));
  background-color: color-mix(in oklab, var(--wa-color-fill-quiet, var(--wa-color-neutral-fill-quiet)), var(--wa-color-mix-active));
}
:host([appearance="filled"]) {
  margin-inline-start: var(--_button-horizontal-indent);
  margin-block-start: var(--_button-vertical-indent);
}
:host([appearance="filled"]) .button {
  color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
  background-color: var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal));
  border-color: transparent;
}
@media (hover: hover) {
  :host([appearance="filled"]) .button:not(.disabled):not(.loading):hover {
    color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
    background-color: color-mix(in oklab, var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal)), var(--wa-color-mix-hover));
  }
}
:host([appearance="filled"]) .button:not(.disabled):not(.loading):active {
  color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
  background-color: color-mix(in oklab, var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal)), var(--wa-color-mix-active));
}
:host([appearance="filled-outlined"]) {
  margin-inline-start: var(--_button-horizontal-indent-outlined);
  margin-block-start: var(--_button-vertical-indent-outlined);
}
:host([appearance="filled-outlined"]) .button {
  color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
  background-color: var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal));
  border-color: var(--wa-color-border-normal, var(--wa-color-neutral-border-normal));
}
@media (hover: hover) {
  :host([appearance="filled-outlined"]) .button:not(.disabled):not(.loading):hover {
    color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
    background-color: color-mix(in oklab, var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal)), var(--wa-color-mix-hover));
  }
}
:host([appearance="filled-outlined"]) .button:not(.disabled):not(.loading):active {
  color: var(--wa-color-on-normal, var(--wa-color-neutral-on-normal));
  background-color: color-mix(in oklab, var(--wa-color-fill-normal, var(--wa-color-neutral-fill-normal)), var(--wa-color-mix-active));
}
:host([appearance="accent"]) {
  margin-inline-start: var(--_button-horizontal-indent);
  margin-block-start: var(--_button-vertical-indent);
}
:host([appearance="accent"]) .button {
  color: var(--wa-color-on-loud, var(--wa-color-neutral-on-loud));
  background-color: var(--wa-color-fill-loud, var(--wa-color-neutral-fill-loud));
  border-color: transparent;
}
@media (hover: hover) {
  :host([appearance="accent"]) .button:not(.disabled):not(.loading):hover {
    background-color: color-mix(in oklab, var(--wa-color-fill-loud, var(--wa-color-neutral-fill-loud)), var(--wa-color-mix-hover));
  }
}
:host([appearance="accent"]) .button:not(.disabled):not(.loading):active {
  background-color: color-mix(in oklab, var(--wa-color-fill-loud, var(--wa-color-neutral-fill-loud)), var(--wa-color-mix-active));
}
.button:focus {
  outline: none;
}
.button:focus-visible {
  outline: var(--wa-focus-ring);
  outline-offset: var(--wa-focus-ring-offset);
}
:host([disabled]) {
  opacity: 0.5;
  cursor: not-allowed;
}
:host([disabled]) .button {
  pointer-events: none;
}
.button::-moz-focus-inner {
  border: 0;
}
.button.is-icon-button {
  outline-offset: 2px;
  width: var(--wa-form-control-height);
  aspect-ratio: 1;
}
.button.is-icon-button.caret {
  width: auto;
  aspect-ratio: auto;
  min-width: var(--wa-form-control-height);
}
:host([pill]) .button {
  border-start-start-radius: var(--_button-start-start-radius, var(--wa-border-radius-pill));
  border-start-end-radius: var(--_button-start-end-radius, var(--wa-border-radius-pill));
  border-end-start-radius: var(--_button-end-start-radius, var(--wa-border-radius-pill));
  border-end-end-radius: var(--_button-end-end-radius, var(--wa-border-radius-pill));
}
.start,
.end {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  pointer-events: none;
}
.label {
  display: inline-block;
}
.is-icon-button .label {
  display: flex;
  justify-content: center;
}
.label::slotted(wa-icon) {
  align-self: center;
}
wa-icon[part=caret] {
  display: flex;
  align-self: center;
  align-items: center;
}
wa-icon[part=caret]::part(svg) {
  width: 0.875em;
  height: 0.875em;
}
.button:has(wa-icon[part=caret]) .end {
  display: none;
}
.loading {
  position: relative;
  cursor: wait;
}
.loading .start,
.loading .label,
.loading .end,
.loading .caret {
  opacity: 0;
  pointer-events: none;
}
.loading wa-spinner {
  --indicator-color: currentColor;
  --track-color: color-mix(in oklab, currentColor, transparent 90%);
  position: absolute;
  font-size: 1em;
  height: 1em;
  width: 1em;
  top: calc(50% - 0.5em);
  left: calc(50% - 0.5em);
}
.button ::slotted(wa-badge) {
  border-color: var(--wa-color-surface-default);
  position: absolute;
  inset-block-start: 0;
  inset-inline-end: 0;
  translate: 50% -50%;
  pointer-events: none;
}
:host(:dir(rtl)) ::slotted(wa-badge) {
  translate: -50% -50%;
}
slot[name=start]::slotted(*) {
  margin-inline-end: 0.75em;
}
slot[name=end]::slotted(*),
.button:not(.visually-hidden-label) [part=caret] {
  margin-inline-start: 0.75em;
}
`;var nn=Object.defineProperty,rn=Object.getOwnPropertyDescriptor,x=(a,t,e,i)=>{for(var s=i>1?void 0:i?rn(t,e):t,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(t,e,s):r(s))||s);return i&&s&&nn(t,e,s),s},b=class extends z{constructor(){super(...arguments),this.assumeInteractionOn=["click"],this.hasSlotController=new pe(this,"[default]","start","end"),this.localize=new ge(this),this.invalid=!1,this.isIconButton=!1,this.title="",this.accessibleLabel="",this.ariaLabel=null,this.variant="neutral",this.appearance="accent",this.size="m",this.withCaret=!1,this.withStart=!1,this.withEnd=!1,this.disabled=!1,this.loading=!1,this.pill=!1,this.type="button",this.iconTag="wa-icon"}static get validators(){return[...super.validators,Sa()]}handleSizeChange(){xa(this.localName,this.size)}constructLightDOMButton(){let a=document.createElement("button");for(let t of this.attributes)t.name!=="style"&&a.setAttribute(t.name,t.value);return a.type=this.type,a.style.position="absolute !important",a.style.width="0 !important",a.style.height="0 !important",a.style.clipPath="inset(50%) !important",a.style.overflow="hidden !important",a.style.whiteSpace="nowrap !important",this.name&&(a.name=this.name),a.value=this.value||"",a}handleClick(a){if(this.disabled||this.loading){a.preventDefault(),a.stopImmediatePropagation();return}if(this.type!=="submit"&&this.type!=="reset"||!this.getForm())return;let e=this.constructLightDOMButton();this.parentElement?.append(e),e.click(),e.remove()}handleInvalid(){this.dispatchEvent(new de)}handleLabelSlotChange(){let a=this.labelSlot.assignedNodes({flatten:!0}),t=!1,e=!1,i=!1,s=!1,n=this.iconTag==="wa-icon";[...a].forEach(r=>{if(r.nodeType===Node.ELEMENT_NODE){let c=r;r.localName===this.iconTag&&(e=!0,t||(t=r.hasAttribute(n?"label":"aria-label"))),c.localName==="wa-icon"?(e=!0,t||(t=c.label!==void 0)):s=!0}else r.nodeType===Node.TEXT_NODE&&(r.textContent?.trim()||"").length>0&&(i=!0)}),this.isIconButton=e&&!i&&!s,this.customStates.set("icon-button",this.isIconButton),this.isIconButton&&!t&&!this.accessibleLabel&&!this.ariaLabel&&console.warn(`Icon buttons must have a label for screen readers. Add <${this.iconTag} ${n?"label":"aria-label"}="..."> to remove this warning.`,this)}isButton(){return!this.href}isLink(){return!!this.href}handleDisabledChange(){this.customStates.set("disabled",this.disabled),this.updateValidity()}handleHrefChange(){this.customStates.set("link",this.isLink())}handleLoadingChange(){this.customStates.set("loading",this.loading)}setValue(...a){}click(){this.button.click()}focus(a){this.button.focus(a)}blur(){this.button.blur()}render(){let a=this.isLink(),t=a?Ot`a`:Ot`button`;return Ze`
      <${t}
        part="base button"
        class=${Se({button:!0,caret:this.withCaret,disabled:this.disabled,loading:this.loading,rtl:this.localize.dir()==="rtl","has-label":this.hasSlotController.test("[default]"),"has-start":this.hasSlotController.test("start","withStart"),"has-end":this.hasSlotController.test("end","withEnd"),"is-icon-button":this.isIconButton})}
        ?disabled=${T(a?void 0:this.disabled)}
        type=${T(a?void 0:this.type)}
        title=${this.title}
        name=${T(a?void 0:this.name)}
        value=${T(a?void 0:this.value)}
        href=${T(a?this.href:void 0)}
        target=${T(a?this.target:void 0)}
        download=${T(a?this.download:void 0)}
        rel=${T(a&&this.rel?this.rel:void 0)}
        role=${T(a?void 0:"button")}
        aria-disabled=${T(a&&this.disabled?"true":void 0)}
        aria-label=${T(this.accessibleLabel||this.ariaLabel||void 0)}
        aria-busy=${this.loading?"true":"false"}
        tabindex=${this.disabled?"-1":"0"}
        @invalid=${this.isButton()?this.handleInvalid:null}
        @click=${this.handleClick}
      >
        <slot name="start" part="start" class="start"></slot>
        <slot part="label" class="label" @slotchange=${this.handleLabelSlotChange}></slot>
        <slot name="end" part="end" class="end"></slot>
        ${this.withCaret?Ze`
                <wa-icon part="caret" class="caret" library="system" name="chevron-down" variant="solid"></wa-icon>
              `:""}
        ${this.loading?Ze`<wa-spinner part="spinner"></wa-spinner>`:""}
      </${t}>
    `}};b.shadowRootOptions={...z.shadowRootOptions,delegatesFocus:!0};b.css=[Wa,Pa,tt];x([qt(".button")],b.prototype,"button",2);x([qt("slot:not([name])")],b.prototype,"labelSlot",2);x([xe()],b.prototype,"invalid",2);x([xe()],b.prototype,"isIconButton",2);x([v()],b.prototype,"title",2);x([v({attribute:"accessible-label"})],b.prototype,"accessibleLabel",2);x([v({attribute:"aria-label"})],b.prototype,"ariaLabel",2);x([v({reflect:!0})],b.prototype,"variant",2);x([v({reflect:!0})],b.prototype,"appearance",2);x([v({reflect:!0})],b.prototype,"size",2);x([K("size")],b.prototype,"handleSizeChange",1);x([v({attribute:"with-caret",type:Boolean,reflect:!0})],b.prototype,"withCaret",2);x([v({attribute:"with-start",type:Boolean})],b.prototype,"withStart",2);x([v({attribute:"with-end",type:Boolean})],b.prototype,"withEnd",2);x([v({type:Boolean})],b.prototype,"disabled",2);x([v({type:Boolean,reflect:!0})],b.prototype,"loading",2);x([v({type:Boolean,reflect:!0})],b.prototype,"pill",2);x([v()],b.prototype,"type",2);x([v({reflect:!0})],b.prototype,"name",2);x([v({reflect:!0})],b.prototype,"value",2);x([v({reflect:!0})],b.prototype,"href",2);x([v()],b.prototype,"target",2);x([v()],b.prototype,"rel",2);x([v()],b.prototype,"download",2);x([v({attribute:"formaction"})],b.prototype,"formAction",2);x([v({attribute:"formenctype"})],b.prototype,"formEnctype",2);x([v({attribute:"formmethod"})],b.prototype,"formMethod",2);x([v({attribute:"formnovalidate",type:Boolean})],b.prototype,"formNoValidate",2);x([v({attribute:"formtarget"})],b.prototype,"formTarget",2);x([v()],b.prototype,"iconTag",2);x([K("disabled",{waitUntilFirstUpdate:!0})],b.prototype,"handleDisabledChange",1);x([K("href")],b.prototype,"handleHrefChange",1);x([K("loading",{waitUntilFirstUpdate:!0})],b.prototype,"handleLoadingChange",1);b=x([W("wa-button")],b);b.disableWarning?.("change-in-update");var Jt=class extends b{constructor(){super(...arguments);this.appearance="outlined";this.expanded=void 0;this.pressed=void 0;this.busy=!1}static{this.properties={expanded:{type:Boolean},pressed:{type:Boolean},busy:{type:Boolean,reflect:!0}}}updated(e){super.updated(e),this.expanded===void 0?this.button.removeAttribute("aria-expanded"):this.button.setAttribute("aria-expanded",String(this.expanded)),this.pressed===void 0?this.button.removeAttribute("aria-pressed"):this.button.setAttribute("aria-pressed",String(this.pressed)),this.busy?this.button.setAttribute("aria-busy","true"):this.button.removeAttribute("aria-busy")}render(){return o`
      ${super.render()}
      ${this.busy?o`<svg class="busy-outline" aria-hidden="true">
              <rect pathLength="100"></rect>
            </svg>`:p}
    `}static get styles(){return[b.styles,C`
        :host {
          position: relative;
          --wa-form-control-height: var(--axis-control-height);
          --wa-form-control-padding-inline: var(--axis-space-3);
          --wa-form-control-border-radius: var(--axis-radius-control);
          --wa-form-control-border-width: var(--axis-border-width);
          --wa-form-control-border-style: solid;
          --wa-font-weight-action: var(--axis-font-weight-medium);
          --wa-button-transform-hover: none;
          --wa-button-transform-active: none;
        }
        .button {
          min-block-size: var(--axis-control-height);
          block-size: auto;
          padding-block: var(--axis-space-2);
          white-space: normal;
          overflow-wrap: anywhere;
        }
        :host([busy]) .button {
          border-color: transparent;
        }
        .busy-outline {
          position: absolute;
          inset: 0;
          inline-size: 100%;
          block-size: 100%;
          pointer-events: none;
        }
        .busy-outline rect {
          x: 1px;
          y: 1px;
          width: calc(100% - 2px);
          height: calc(100% - 2px);
          rx: var(--axis-radius-control);
          fill: none;
          stroke: var(--axis-color-primary);
          stroke-width: 2px;
          stroke-dasharray: 3 2;
          animation: busy-dashes 650ms linear infinite;
        }
        @keyframes busy-dashes {
          to {
            stroke-dashoffset: -5;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .busy-outline rect {
            animation: none;
          }
        }
      `]}};customElements.define("axis-button",Jt);function k(a,t){return[...a].sort((e,i)=>t(e).localeCompare(t(i),void 0,{numeric:!0}))}var ot=C`
  .button-list {
    display: grid;
    gap: var(--axis-space-2);
    list-style: none;
    margin-block: var(--axis-space-2) 0;
    padding: 0;
  }
  .button-list li {
    min-inline-size: 0;
  }
  .button-list axis-button {
    display: block;
    inline-size: 100%;
  }
  .button-list axis-button::part(base) {
    justify-content: flex-start;
    text-align: start;
  }
`,Zt=class extends HTMLElement{constructor(){super(...arguments);this.rows=[];this.listLabel="";this.eventHost=null}set eventContext(e){this.eventHost=e,this.renderList()}set items(e){this.rows=e,this.renderList()}set label(e){this.listLabel=e,this.renderList()}connectedCallback(){this.renderList()}renderList(){!this.isConnected||!this.eventHost||ne(o`<ul class="button-list" role="list" aria-label=${this.listLabel}>
        ${this.rows}
      </ul>`,this,{host:this.eventHost})}};customElements.define("axis-button-list",Zt);var Ka=C`:host {
  --spacing: var(--wa-space-l);
  --inner-border-radius: calc(var(--wa-panel-border-radius) - var(--wa-panel-border-width));
  display: flex;
  flex-direction: column;
  background-color: var(--wa-color-surface-default);
  border-color: var(--wa-color-surface-border);
  border-radius: var(--wa-panel-border-radius);
  border-style: var(--wa-panel-border-style);
  box-shadow: var(--wa-shadow-s);
  border-width: var(--wa-panel-border-width);
  color: var(--wa-color-text-normal);
}
:host([appearance="plain"]) {
  background-color: transparent;
  border-color: transparent;
  box-shadow: none;
}
:host([appearance="outlined"]) {
  background-color: var(--wa-color-surface-default);
  border-color: var(--wa-color-surface-border);
}
:host([appearance="filled"]) {
  background-color: var(--wa-color-neutral-fill-quiet);
  border-color: transparent;
}
:host([appearance="filled-outlined"]) {
  background-color: var(--wa-color-neutral-fill-quiet);
  border-color: var(--wa-color-surface-border);
}
:host([appearance="accent"]) {
  color: var(--wa-color-neutral-on-loud);
  background-color: var(--wa-color-neutral-fill-loud);
  border-color: transparent;
}
.media,
:host(:not([with-media])) .header,
:host(:not([with-media], [with-header])) .body {
  border-start-start-radius: var(--inner-border-radius);
  border-start-end-radius: var(--inner-border-radius);
}
:host(:not([with-footer])) .body,
.footer {
  border-end-start-radius: var(--inner-border-radius);
  border-end-end-radius: var(--inner-border-radius);
}
.media {
  display: flex;
  overflow: hidden;
}
.media::slotted(*) {
  display: block;
  width: 100%;
  border-radius: 0 !important;
}
:host([appearance="plain"]) .media {
  border-radius: var(--inner-border-radius);
}
:host([appearance="plain"]) .media::slotted(*) {
  border-radius: inherit !important;
}
.header {
  display: block;
  border-block-end-style: inherit;
  border-block-end-color: var(--wa-color-surface-border);
  border-block-end-width: var(--wa-panel-border-width);
  padding: calc(var(--spacing) / 2) var(--spacing);
}
.body {
  display: block;
  padding: var(--spacing);
}
.footer {
  display: block;
  border-block-start-style: inherit;
  border-block-start-color: var(--wa-color-surface-border);
  border-block-start-width: var(--wa-panel-border-width);
  padding: var(--spacing);
}
.has-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
:host(:not([with-header])) .header,
:host(:not([with-footer])) .footer,
:host(:not([with-media])) .media {
  display: none;
}
:host([orientation="horizontal"]) {
  flex-direction: row;
}
:host([orientation="horizontal"]) .media {
  border-start-start-radius: var(--inner-border-radius);
  border-end-start-radius: var(--inner-border-radius);
  border-start-end-radius: 0;
}
:host([orientation="horizontal"]) .media::slotted(*) {
  block-size: 100%;
  inline-size: 100%;
  object-fit: cover;
}
:host([orientation="horizontal"]) .body slot::slotted(*) {
  display: block;
  height: 100%;
  margin: 0;
}
:host([orientation="horizontal"]) slot[name=actions]::slotted(*) {
  display: flex;
  align-items: center;
  padding: var(--spacing);
}
`;var on=Object.defineProperty,ln=Object.getOwnPropertyDescriptor,G=(a,t,e,i)=>{for(var s=i>1?void 0:i?ln(t,e):t,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(t,e,s):r(s))||s);return i&&s&&on(t,e,s),s},D=class extends R{constructor(){super(...arguments),this.hasSlotController=new pe(this,"footer","header","media","header-actions","footer-actions","actions"),this.appearance="outlined",this.withHeader=!1,this.withMedia=!1,this.withFooter=!1,this.withHeaderActions=!1,this.withFooterActions=!1,this.orientation="vertical"}willUpdate(a){this.withHeader=this.hasSlotController.test("header","withHeader"),this.withMedia=this.hasSlotController.test("media","withMedia"),this.withFooter=this.hasSlotController.test("footer","withFooter"),super.willUpdate(a)}render(){if(this.orientation==="horizontal")return o`
        <slot name="media" part="media" class="media"></slot>
        <div part="body" class="body"><slot></slot></div>
        <slot name="actions" part="actions" class="actions"></slot>
      `;let a=this.hasSlotController.test("header-actions","withHeaderActions"),t=this.hasSlotController.test("footer-actions","withFooterActions");return o`
      <slot name="media" part="media" class="media"></slot>

      <div
        part="header"
        class=${Se({header:!0,"has-actions":a})}
      >
        <slot name="header"></slot>
        <slot name="header-actions"></slot>
      </div>

      <div part="body" class="body"><slot></slot></div>

      <div
        part="footer"
        class=${Se({footer:!0,"has-actions":t})}
      >
        <slot name="footer"></slot>
        <slot name="footer-actions"></slot>
      </div>
    `}};D.css=[tt,Ka];G([v({reflect:!0})],D.prototype,"appearance",2);G([v({attribute:"with-header",type:Boolean,reflect:!0})],D.prototype,"withHeader",2);G([v({attribute:"with-media",type:Boolean,reflect:!0})],D.prototype,"withMedia",2);G([v({attribute:"with-footer",type:Boolean,reflect:!0})],D.prototype,"withFooter",2);G([v({attribute:"with-header-actions",type:Boolean,reflect:!0})],D.prototype,"withHeaderActions",2);G([v({attribute:"with-footer-actions",type:Boolean,reflect:!0})],D.prototype,"withFooterActions",2);G([v({reflect:!0})],D.prototype,"orientation",2);D=G([W("wa-card")],D);D.disableWarning?.("change-in-update");var Qt=class extends D{static get styles(){return[D.styles,C`
        :host {
          --spacing: var(--axis-space-4);
          --wa-panel-border-radius: var(--axis-radius-card);
          --wa-panel-border-width: var(--axis-border-width);
          --wa-panel-border-style: solid;
          --wa-shadow-s: none;
          min-inline-size: 0;
        }
      `]}};customElements.define("axis-card",Qt);function te(a){let t=a?.trim().toLowerCase().replace(/\*+$/,"").replace(/[:-]/g,"");return t&&/^[0-9a-f]{12}$/.test(t)?t:void 0}function Ga(a,t,e,i=!1){return o`
    <span class="device-info">
      <span class="device-heading">
        <span class="device-name">${a||t}</span>
        ${i?o`<span class="warning">Discovered</span>`:p}
      </span>
      ${e?o`<span class="device-meta">${e}</span>`:p}
    </span>
  `}function lt(a,t){let e=a.discovery?.macaddress||te(a.serial)?.match(/../g)?.join(":")||a.serial;return[a.host,e,t||a.discovery?.firmware].filter(Boolean).join(" - ")}function cn(a,t){let e=te(a.macaddress);return t.some(i=>i.serial===a.serial||e!==void 0&&(e===te(i.serial)||e===te(i.discovery?.macaddress)))}var ei=class extends L{constructor(){super(...arguments);this.devices=[];this.discovery=null;this.selected="";this.connected=!1;this.warning="";this.firmwareCatalog=null;this.firmwareCatalogError=""}static{this.properties={devices:{attribute:!1},discovery:{attribute:!1},selected:{},connected:{type:Boolean},warning:{},firmwareCatalog:{attribute:!1},firmwareCatalogError:{}}}static{this.styles=[ce,ot,C`
      .device-info {
        display: grid;
        gap: var(--axis-space-1);
        min-inline-size: 0;
      }
      .device-heading {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--axis-space-2);
      }
      .device-meta {
        font-size: 0.875rem;
        font-weight: 400;
        opacity: 0.9;
      }
      .device-heading .warning {
        font-size: 0.75rem;
      }
      .discovered {
        --wa-color-neutral-border-quiet: var(--axis-color-warning);
      }
      .discovered::part(base) {
        border-color: var(--axis-color-warning);
      }
      .scan-control {
        position: relative;
        display: flex;
        justify-content: flex-end;
        margin-block-start: var(--axis-space-2);
      }
      .scan-control .failed::part(base) {
        border-color: var(--axis-color-danger);
      }
      .scan-status {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `]}render(){let e=this.discovery,i=e?.devices??[],s=i.filter(l=>!cn(l,this.devices)),n=e?.status==="scanning",r=e?.status==="error",c=n?"Discovering devices\u2026":r?"Retry discovery \xB7 Failed":e?.status==="complete"?`Discover devices \xB7 ${s.length?`${s.length} new`:"No new devices"}`:"Discover devices",d=r?e.message:e?.status==="complete"&&!s.length?i.length?"All discovered devices are already saved.":"No Axis devices found.":e?c:"";return o`
      <axis-card>
        ${this.devices.length||s.length?o`
                <axis-button-list
                  .eventContext=${this}
                  .label=${"Devices"}
                  .items=${[...k(this.devices,I).map(l=>{let g=this.firmwareCatalog?.devices[l.serial];return o`
                        <li>
                          <axis-button
                            variant=${l.serial===this.selected?"brand":"neutral"}
                            appearance=${l.serial===this.selected?"accent":"outlined"}
                            .pressed=${l.serial===this.selected}
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-select",{detail:l.serial}))}
                          >
                            ${Ga(I(l),l.host,lt(l,g?.firmware_version))}
                          </axis-button>
                        </li>
                      `}),...k(s,l=>l.name||l.host).map(l=>o`
                        <li>
                          <axis-button
                            class="discovered"
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-register",{detail:l}))}
                          >
                            ${Ga(l.name,l.host,[l.name?l.host:"",l.macaddress,l.model].filter(Boolean).join(" \u2014 "),!0)}
                          </axis-button>
                        </li>
                      `)]}
                ></axis-button-list>
              `:p}
        <div class="scan-control">
          <axis-button
            class=${r?"failed":""}
            .busy=${n}
            ?disabled=${!this.connected}
            aria-disabled=${n?"true":"false"}
            title=${r?e.message:""}
            @click=${()=>{this.connected&&!n&&this.dispatchEvent(new Event("axis-scan"))}}
            >${c}</axis-button
          >
          <span class="scan-status" role="status">${d}</span>
        </div>
        ${this.warning?o`<p class="warning" role="status">${this.warning}</p>`:p}
        ${this.firmwareCatalogError?o`<p class="warning" role="alert">Firmware catalog: ${this.firmwareCatalogError}</p>`:p}
        ${this.devices.length===0?o`<p>No saved devices. Use Discover devices to find devices on the local network.</p>`:""}
      </axis-card>
    `}};customElements.define("axis-device-list",ei);function ct(a,t,e){let i=a.result?.devices[t],s=i?.download,n=s?.stage==="queued"||s?.stage==="downloading";return o`<section aria-label="Online firmware">
    <p>
      Latest published: ${i?.version||"Not checked"}
      ${i?.version&&i.comparison==="newer"?" \xB7 Newer available online":i?.version&&i.comparison==="not_newer"?" \xB7 No newer release":""}
    </p>
    ${i?.checked_at!=null?o`<p>Last checked: ${new Date(i.checked_at*1e3).toLocaleString()}${i.error?" (stale)":""}</p>`:p}
    ${i?.error?o`<p role="alert">${i.error}</p>`:p}
    ${a.error||a.result?.error?o`<p role="alert">${a.error||a.result?.error}</p>`:p}
    <axis-button
      ?disabled=${!e||a.pending||a.result?.checking}
      @click=${()=>a.check(t)}
      >Check online</axis-button
    >
    ${i?.url?o`<a href=${i.url} target="_blank" rel="noopener noreferrer">Open release folder</a>`:p}
    ${i?.comparison==="newer"&&i.version?o`
            <axis-button
              ?disabled=${!e||a.pending||!a.result?.folder||n}
              @click=${()=>a.download(t,i.version)}
              >${s?.stage==="failed"?"Retry download":"Download firmware"}</axis-button
            >
            ${a.result?.folder?p:o`<p>Choose a firmware folder in Server settings to download.</p>`}
          `:p}
    ${n?o`<p role="status">
              ${s.stage==="queued"?"Download queued":"Downloading firmware"}
              · ${Math.floor(s.received/1048576)}
              MB${s.total?` / ${Math.ceil(s.total/1048576)} MB`:""}
            </p>
            <progress
              aria-label="Firmware download"
              value=${s.total?s.received:p}
              max=${s.total||1}
            ></progress>`:p}
    ${s?.stage==="downloaded"?o`<p role="status">Downloaded · ${s.filename}</p>`:p}
    ${s?.error?o`<p role="alert">${s.error}</p>`:p}
    ${a.result?.checking?o`<p role="status">Checking online…</p>`:p}
  </section>`}var Xa={queued:"Queued",checking:"Checking device",uploading:"Uploading firmware",waiting:"Waiting for device",responding:"Device responding",verifying:"Verifying firmware",updated:"Updated",awaiting_commit:"Awaiting commit",failed:"Update failed",unknown:"Could not verify",skipped:"Skipped"};function ti(a){return o`<span
    class="firmware-state"
    data-state=${a}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d=${a==="completed"?"m5 12 4 4 10-10":a==="failed"?"m7 7 10 10M17 7 7 17":a==="attention"||a==="unavailable"?"M12 6v7m0 4h.01":a==="skipped"?"M6 12h12":""}></path>
    </svg>
  </span>`}var Ya=C`
  .firmware-updates-dialog {
    width: min(64rem, calc(100vw - 2rem));
  }
  .firmware-update-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: end;
  }
  .firmware-update-row {
    padding: 1rem 0;
    border-top: 1px solid var(--axis-color-border);
    min-width: 0;
  }
  .firmware-update-row h3 {
    margin: 0 0 0.5rem;
  }
  .firmware-update-row label {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
  }
  .firmware-update-row select {
    max-width: 100%;
    min-width: 0;
  }
  .firmware-update-row p,
  .firmware-update-row details {
    overflow-wrap: anywhere;
  }
  .firmware-update-progress {
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr) 6ch;
    gap: 0.5rem;
    align-items: center;
  }
  .firmware-update-timer {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .firmware-state {
    display: inline-flex;
    width: 1.25rem;
    height: 1.25rem;
    flex: 0 0 1.25rem;
    vertical-align: middle;
  }
  .firmware-state svg {
    width: 100%;
    height: 100%;
  }
  .firmware-state[data-state="running"] svg {
    stroke-dasharray: 30 12;
    animation: firmware-spin 1.2s linear infinite;
  }
  .firmware-state[data-state="completed"] {
    color: var(--axis-color-success);
  }
  .firmware-state[data-state="failed"] {
    color: var(--axis-color-danger);
  }
  .firmware-state[data-state="attention"],
  .firmware-state[data-state="unavailable"] {
    color: var(--axis-color-warning);
  }
  .firmware-update-summary {
    border-top: 1px solid var(--axis-color-border);
    padding-top: 1rem;
  }
  @keyframes firmware-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .firmware-state[data-state="running"] svg {
      animation: none;
    }
  }
`;function dn(a){let t=a.progress?.jobs??[];return o`
    <p role="status">${a.finished} of ${t.length} finished</p>
    ${t.map(e=>{let i=a.registered(e.device),s=le.has(e.stage)?e.stage==="updated"?"completed":e.stage==="failed"?"failed":e.stage==="skipped"?"skipped":"attention":e.stage==="queued"?"idle":"running";return o`<section
        class="firmware-update-row"
        aria-label=${a.name(e.device)}
      >
        <h3>${a.name(e.device)}</h3>
        <p>
          ${i?lt(i,e.stage==="updated"||e.stage==="awaiting_commit"?e.version:e.previous_version??void 0):e.device}
        </p>
        <p>
          ${e.previous_version??"Unknown version"} →
          ${e.version||"Unknown version"}
        </p>
        <div class="firmware-update-progress" role="status">
          ${ti(s)}
          <span>${Xa[e.stage]}</span>
          <span
            class="firmware-update-timer"
            role="timer"
            aria-live="off"
            aria-label="Elapsed execution time"
            >${!le.has(e.stage)&&e.started_at!==null?a.elapsed(e):p}</span
          >
        </div>
        ${e.stage==="queued"?o`<axis-button
                ?disabled=${!a.connected||a.pending}
                @click=${()=>a.skip(e.id)}
                >Exclude queued ${a.name(e.device)}</axis-button
              >`:p}
        <details>
          <summary>Details</summary>
          <p>${e.filename}</p>
          ${e.message?o`<p>${e.message}</p>`:p}
          ${e.upload_message?o`<p>${e.upload_message}</p>`:p}
          ${e.responded_at!==null?o`<p>Last response: ${new Date(e.responded_at).toLocaleTimeString()}</p>`:p}
          ${e.started_at!==null&&le.has(e.stage)?o`<p>Elapsed time: ${a.elapsed(e)}</p>`:p}
        </details>
      </section>`})}
    ${a.running?t.some(e=>e.stage==="queued")?o`<axis-button
              ?disabled=${!a.connected||a.pending}
              @click=${()=>a.skip(null)}
              >Stop remaining queue</axis-button
            >`:p:o`<section
            class="firmware-update-summary"
            aria-label="Update summary"
          >
            <h3>
              ${a.count("failed")||a.canRecheck?"Updates finished \u2014 attention needed":a.count("updated")?"Updates complete":"Updates finished"}
            </h3>
            <p>
              ${["updated","awaiting_commit","failed","unknown","skipped"].filter(e=>a.count(e)).map(e=>`${a.count(e)} ${Xa[e].toLowerCase()}`).join(" \xB7 ")}
            </p>
            <p>Total elapsed time: ${a.duration}</p>
            ${a.canRecheck?o`<axis-button
                    ?disabled=${!a.connected||a.pending||a.progressError!==""}
                    @click=${a.recheck}
                    >Check unresolved devices</axis-button
                  >`:p}
            <axis-button
              ?disabled=${!a.connected||a.pending}
              @click=${a.back}
              >Back to available updates</axis-button
            >
          </section>`}
    <p>
      Updates continue when you close this window. Keep the local server
      running.
    </p>
  `}function pn(a){return o`<section aria-label="Review firmware updates">
    <h3>Confirm firmware updates</h3>
    <p role="alert">
      Devices reboot and may become unavailable. Modern upgrades remove previous
      firmware even if the upgrade fails. No factory reset is requested;
      automatic commit and rollback use device defaults where supported.
    </p>
    ${a.reviewConcurrency>1?o`<p role="alert">
            Up to ${a.reviewConcurrency} devices will update
            simultaneously and may all become unavailable together.
          </p>`:o`<p>Devices will update sequentially, one at a time.</p>`}
    <p>
      Compatibility and signatures are not verified; each device validates its
      image.
    </p>
    <ul>
      ${a.review?.map(t=>o`<li>${a.name(t.device)} (${t.device}): ${t.previous.active_firmware_version} → ${t.filename}</li>`)}
    </ul>
    <axis-button ?disabled=${a.locked} @click=${a.confirm}
      >Confirm updates (${a.review?.length})</axis-button
    >
    <axis-button
      ?disabled=${a.pending}
      @click=${()=>{a.review=null,a.change()}}
      >Back to selection</axis-button
    >
  </section>`}function un(a){let t=a.locked,e=Object.values(a.online.result?.devices??{}).filter(i=>i.error).length;return o`
    <p>
      Update registered devices from the server firmware folder. Administrator
      credentials are required.
    </p>
    ${a.catalog?.error?o`<p class="error" role="alert">${a.catalog.error}</p>`:p}
    ${a.catalog?.folder?p:o`<p>Configure a firmware folder in Server settings to find available images.</p>`}
    ${e?o`<p role="alert">Online checks failed for ${e} device${e===1?"":"s"}. Enable Show all devices for details.</p>`:p}
    <div class="firmware-update-controls">
      <label
        ><input
          type="checkbox"
          .checked=${a.showAll}
          @change=${i=>{a.showAll=i.target.checked,a.change()}}
        />Show all devices</label
      >
      <axis-button
        ?disabled=${!a.connected||a.pending}
        @click=${a.refresh}
        >Refresh updates</axis-button
      >
      <axis-button
        ?disabled=${!a.connected||a.online.pending||a.online.result?.checking}
        @click=${()=>a.online.check()}
        >Check online</axis-button
      >
      ${a.online.result?.checking?o`<p role="status">Checking online…</p>`:p}
      ${a.online.error||a.online.result?.error?o`<p role="alert">${a.online.error||a.online.result?.error}</p>`:p}
      <axis-button
        ?disabled=${t}
        @click=${()=>a.selectEligible(!0)}
        >Select all eligible</axis-button
      >
      <axis-button
        ?disabled=${t}
        @click=${()=>a.selectEligible(!1)}
        >Clear selection</axis-button
      >
    </div>
    <div class="firmware-update-controls">
      <label
        >Update mode
        <select
          aria-label="Update mode"
          .value=${a.mode}
          ?disabled=${t}
          @change=${i=>{a.mode=i.target.value==="parallel"?"parallel":"sequential",a.change()}}
        >
          <option value="sequential">Sequential</option>
          <option value="parallel">Parallel</option>
        </select>
      </label>
      ${a.mode==="parallel"?o`
              <label
                ><input
                  type="checkbox"
                  .checked=${a.limit==="all"}
                  ?disabled=${t}
                  @change=${i=>{a.limit=i.target.checked?"all":"2",a.change()}}
                />All selected devices at once</label
              >
              ${a.limit!=="all"?o`<label
                      >Maximum simultaneous updates
                      <input
                        type="number"
                        min="1"
                        max="1000"
                        .value=${a.limit}
                        ?disabled=${t}
                        @input=${i=>{a.limit=i.target.value,a.change()}}
                    /></label>`:p}
            `:p}
      <axis-button
        ?disabled=${t||!a.selected.length}
        @click=${()=>a.prepare()}
        >Update selected (${a.selected.length})</axis-button
      >
    </div>
    ${a.devices.length?a.devices.map(i=>{let s=i.serial,n=a.image(s);return o`<section
              class="firmware-update-row"
              aria-label=${a.name(s)}
            >
              <h3>${a.name(s)}</h3>
              <p>
                ${lt(i,a.catalog?.devices[s]?.firmware_version)}
              </p>
              ${ct(a.online,s,a.connected)}
              <div class="firmware-update-controls">
                <label
                  ><input
                    type="checkbox"
                    aria-label=${`Include ${a.name(s)}`}
                    .checked=${a.choices.get(s)?.included??!1}
                    ?disabled=${t||!n}
                    @change=${r=>a.include(s,r.target.checked)}
                  />Include in selected updates</label
                >
                <label
                  >Firmware for ${a.name(s)}
                  <select
                    .value=${n?.filename??""}
                    ?disabled=${t||!a.matches(s).length}
                    @change=${r=>a.select(s,r.target.value)}
                  >
                    <option value="">Choose firmware</option>
                    ${a.matches(s).map(r=>o`<option value=${r.image.filename}>${r.image.filename} — ${r.image.version||"unknown version"} (${r.comparison==="newer"?"newer":"comparison unknown"})</option>`)}
                  </select>
                </label>
                <axis-button
                  ?disabled=${t||!n}
                  @click=${()=>a.prepare([s])}
                  >Update ${a.name(s)}</axis-button
                >
              </div>
              ${a.matches(s).length?p:o`<p>No matching local firmware image is available.</p>`}
            </section>`}):o`<p>
            No devices with newer firmware available. Enable Show all devices to
            inspect other registered devices.
          </p>`}
  `}function Ja(a,t){return o`<axis-dialog
    class="firmware-updates"
    .eventContext=${t}
    .dialogClass=${"firmware-updates-dialog"}
    .heading=${"Updates"}
    .closeDisabled=${a.pending}
    @axis-close=${a.close}
    @axis-cancel=${a.close}
    .content=${a.open?o`
            ${a.connected?p:o`<p role="alert">Disconnected. Progress may be out of date; reconnect to check the server.</p>`}
            ${a.error?o`<p class="error" role="alert">${a.error}</p>`:p}
            ${a.progressError?o`<p class="error" role="alert">Could not refresh update progress: ${a.progressError}</p>`:p}
            ${a.pending?o`<p role="status">Preparing request…</p>`:p}
            ${a.batchView?dn(a):a.review?pn(a):un(a)}
          `:p}
  ></axis-dialog>`}var hn=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;function ii(a){let t=hn.exec(a);if(!t||t[0]!==a)return null;let e=t[4]?.split(".")??[];return e.some(i=>/^0\d+$/.test(i))?null:{numbers:t.slice(1,4).map(BigInt),prerelease:e}}function Za(a){return ii(a)!==null}function ai(a,t){let e=ii(a),i=ii(t);if(!e||!i)return e?-1:i?1:0;for(let s=0;s<3;s++)if(e.numbers[s]!==i.numbers[s])return e.numbers[s]>i.numbers[s]?-1:1;if(!e.prerelease.length||!i.prerelease.length)return e.prerelease.length?1:i.prerelease.length?-1:0;for(let s=0;s<Math.min(e.prerelease.length,i.prerelease.length);s++){let n=e.prerelease[s],r=i.prerelease[s];if(n===r)continue;let c=/^\d+$/.test(n),d=/^\d+$/.test(r);return c!==d?c?1:-1:c?BigInt(n)>BigInt(r)?-1:1:n>r?-1:1}return i.prerelease.length-e.prerelease.length}function gn(){return{refreshRequest:0,listRequest:0,policyRequest:0,updatesRequest:0,supported:null,supportError:"",supportRequest:0,supportPending:null,applications:null,applicationsStale:!1,listError:"",updates:[],updatesError:"",updatesLoading:!1,updatesStale:!1,policy:null,policyStale:!1,policyError:""}}var dt=class{constructor(t){this.host=t;this.records=new Map;this.applicationsOpen=!1;this.applicationContextSerial="";this.selectedApplication=null;this.applicationLoading=!1;this.applicationPending=!1;this.applicationConfirmation=null;this.updateApp=null;this.expandedUpdates=!1;this.updateConfirmation=null;this.updateRecovery=null;this.installationOpen=!1;this.installationFile=null;this.installationError="";this.installationDragging=!1;this.installCandidates=null;this.installCandidatesLoading=!1;this.installCandidatesError="";this.installAppsExpanded=!1;this.installExpandedApp="";this.installCandidatesExpanded=!1;this.installCandidate=null;this.installDetail=null;this.installCandidatesRequest=0;this.applicationMessage="";this.applicationResult=null;this.applicationFailed=!1;this.applicationArchitecture="";this.applicationSdks="";this.policyConfirmation=null;this.licenseSelection=null;this.licenseOpen=!1;this.licenseAppName="";this.licenseFile=null;this.licenseError="";this.licenseDragging=!1;this.architectureRequest=0;this.applicationInfoRequest=0;this.recoveryRequest=0;for(let e of["applicationsOpen","selectedApplication","applicationLoading","applicationPending","applicationConfirmation","updateApp","expandedUpdates","updateConfirmation","updateRecovery","installationOpen","installationFile","installationError","installationDragging","installCandidates","installCandidatesLoading","installCandidatesError","installAppsExpanded","installExpandedApp","installCandidatesExpanded","installCandidate","installDetail","applicationMessage","applicationResult","applicationFailed","applicationArchitecture","applicationSdks","policyConfirmation","licenseSelection","licenseOpen","licenseAppName","licenseFile","licenseError","licenseDragging"])this.observeState(e)}observeState(t){let e=this[t];Object.defineProperty(this,t,{configurable:!0,enumerable:!0,get:()=>e,set:i=>{Object.is(e,i)||(e=i,this.host.requestUpdate())}})}record(t=this.host.state.selected){let e=this.records.get(t);return e||(e=gn(),this.records.set(t,e)),e}get applicationSupported(){return this.record().supported}set applicationSupported(t){this.record().supported=t,this.host.requestUpdate()}get applicationSupportError(){return this.record().supportError}set applicationSupportError(t){this.record().supportError=t,this.host.requestUpdate()}get applicationSupportPending(){return this.record().supportPending}set applicationSupportPending(t){this.record().supportPending=t,this.host.requestUpdate()}get applications(){return this.record().applications}set applications(t){this.record().applications=t,this.host.requestUpdate()}get applicationsStale(){return this.record().applicationsStale}set applicationsStale(t){this.record().applicationsStale=t,this.host.requestUpdate()}get applicationListError(){return this.record().listError}set applicationListError(t){this.record().listError=t,this.host.requestUpdate()}get applicationUpdates(){return this.record().updates}set applicationUpdates(t){this.record().updates=t,this.host.requestUpdate()}get applicationUpdatesError(){return this.record().updatesError}set applicationUpdatesError(t){this.record().updatesError=t,this.host.requestUpdate()}get applicationUpdatesLoading(){return this.record().updatesLoading}set applicationUpdatesLoading(t){this.record().updatesLoading=t,this.host.requestUpdate()}get applicationUpdatesStale(){return this.record().updatesStale}set applicationUpdatesStale(t){this.record().updatesStale=t,this.host.requestUpdate()}get applicationPolicy(){return this.record().policy}set applicationPolicy(t){this.record().policy=t,this.host.requestUpdate()}get applicationPolicyStale(){return this.record().policyStale}set applicationPolicyStale(t){this.record().policyStale=t,this.host.requestUpdate()}get applicationPolicyError(){return this.record().policyError}set applicationPolicyError(t){this.record().policyError=t,this.host.requestUpdate()}summary(t){return this.record(t).cachedSummary}savedUpdates(t){return this.record(t).cachedUpdates}refresh(t){return this.records.get(t)?.refresh}clearCachedApplicationViews(t){let e=this.record(t);e.cachedSummary=void 0,e.cachedUpdates=void 0}preventsFileDrop(){return this.installationOpen||this.licenseOpen}markStale(t){this.staleApplicationRefresh(t);let e=this.record(t);(e.applications||e.cachedSummary)&&(e.applicationsStale=!0),e.policy!==null&&(e.policyStale=!0),(e.updates.length||e.cachedUpdates)&&(e.updatesStale=!0),this.host.capabilities.delete(t),this.host.state.selected===t&&(this.applicationsStale=this.applications!==null||e.cachedSummary!==void 0,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0),this.host.requestUpdate()}refreshActive(t){if(!(this.host.state.selected!==t||!this.applicationsOpen)){if(this.updateRecovery){this.refreshUpdateRecovery(t);return}this.refreshApplications(t)}}forget(t){this.clearCachedApplicationViews(t),this.host.capabilities.delete(t);let e=this.record(t);this.applicationContextSerial===t&&(this.applicationContextSerial="",++e.refreshRequest,++e.listRequest,++e.policyRequest,++e.updatesRequest,++this.recoveryRequest,this.applicationLoading=!1,this.applicationUpdatesLoading=!1),this.records.delete(t),this.host.requestUpdate()}prune(t){for(let e of this.records.keys())t.has(e)||this.records.delete(e);this.host.requestUpdate()}hydrate(t,e,i){if(!i)return;let s=this.record(t),n=this.applicationContextSerial===t,r=s.refresh,c=[];if(e.applications&&!s.applications&&(s.cachedSummary=e.applications.data,n&&(s.applicationsStale=!0),c.push({part:"list",refreshedAt:e.applications.refreshed_at})),e.policy&&s.policy===null&&(s.policy=e.policy.data,s.policyStale=!0,c.push({part:"policy",refreshedAt:e.policy.refreshed_at})),e.updates&&!s.updates.length&&r?.parts.updates!=="fresh"&&(s.cachedUpdates=e.updates.data,n&&(s.updatesStale=!0),c.push({part:"updates",refreshedAt:e.updates.refreshed_at})),c.length){let d={...r?.parts??{support:"missing",list:"missing",policy:"missing",updates:"missing"}};for(let{part:l}of c)d[l]==="missing"&&(d[l]="stale");s.refresh={parts:d,hasData:!0,refreshedAt:r?.refreshedAt??Math.min(...c.map(({refreshedAt:l})=>l)),persisted:!Object.values(d).includes("pending")}}this.host.requestUpdate()}dismiss(){if(this.applicationPending)return;let t=this.host.state.selected;++this.recoveryRequest,t&&this.clearCachedApplicationViews(t);let e=this.records.has(t),i=this.record(t);++i.refreshRequest,++i.listRequest,++i.policyRequest,++i.updatesRequest,e?this.stopApplicationRefresh(t):i.refresh=void 0,this.applicationLoading=!1,this.applicationsOpen=!1,this.resetApplicationSupport(),this.applications=null,this.applicationContextSerial="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication=null,this.clearApplicationUpdates(),++this.architectureRequest,++this.applicationInfoRequest,this.applicationArchitecture="",this.applicationSdks="",this.applicationPolicy=null,this.licenseSelection=null,this.licenseOpen=!1,this.licenseAppName="",this.licenseFile=null,this.licenseError="",this.licenseDragging=!1,this.applicationConfirmation=null,this.installationOpen=!1,this.installationFile=null,this.installationError="",this.installationDragging=!1,this.applicationMessage="",this.host.requestUpdate()}disconnect(t){++this.recoveryRequest;for(let[e,i]of this.records)++i.refreshRequest,++i.listRequest,++i.policyRequest,++i.updatesRequest,i.refresh&&this.staleApplicationRefresh(e);if(t==="reconnecting")for(let e of this.records.values())e.applicationsStale=!0,e.policyStale=!0,e.updatesStale=!0;else for(let e of this.records.values())e.refresh=void 0;this.applicationsStale=this.applications!==null,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0,this.resetApplicationSupport(),this.applicationLoading=!1,this.applicationConfirmation=null,this.policyConfirmation=null,++this.architectureRequest,++this.applicationInfoRequest,this.updateRecovery?(this.applicationsStale=!0,this.updateRecovery={...this.updateRecovery,status:"unavailable",confirming:!1}):(!this.applicationPending||!this.updateConfirmation)&&this.clearApplicationUpdates(!0),++this.installCandidatesRequest,this.installDetail=null,this.installCandidatesLoading=!1,this.installCandidate=null,this.installationOpen&&(this.installCandidatesError="Connection lost. Reconnect to check catalog packages."),this.host.requestUpdate()}reconnect(){if(!this.applicationsOpen||!this.host.state.selected)return;let t=this.host.state.selected,e=this.record(t),i=++e.refreshRequest;this.beginApplicationRefresh(t);let s=this.ensureApplicationSupport(t),n=this.record(t).supportRequest;s.then(()=>{if(!(n!==this.record(t).supportRequest||i!==e.refreshRequest)&&(this.finishApplicationSupport(t),!(this.host.state.selected!==t||this.applicationSupported!==!0))){if(this.applicationPending){this.stopApplicationRefresh(t);return}this.loadApplicationInfo(t),this.updateRecovery?this.refreshUpdateRecovery(t):this.loadApplications(t),this.installationOpen&&(this.loadArchitecture(t),this.loadApplicationSdks(t),this.loadInstallCandidates(t))}})}resetApplicationSupport(t=this.host.state.selected){let e=this.record(t);++e.supportRequest,e.supportPending=null,e.supported=null,e.supportError="",this.host.requestUpdate()}async ensureApplicationSupport(t){let e=this.record(t);if(e.supported!==null)return;if(e.supportPending?.serial===t)return e.supportPending.promise;let i=++e.supportRequest;e.supportError="";let s=na(this.host.connection,t).then(({apis:n,supported:r})=>{if(i!==e.supportRequest||this.host.state.selected!==t)return;e.supported=r;let c=n!==null&&!this.host.deviceViews.data(t).apis&&!this.host.deviceViews.refresh(t,"APIs")&&!(this.host.state.deviceView==="APIs"&&this.host.state.loading==="view");n&&c&&(this.host.deviceViews.setRefresh(t,"APIs",{refreshedAt:Date.now(),stale:!1,error:""}),this.host.deviceViews.setData(t,{...this.host.deviceViews.data(t),apis:n}))},n=>{i===e.supportRequest&&this.host.state.selected===t&&(e.supportError=n.message)}).finally(()=>{i===e.supportRequest&&(e.supportPending=null,this.host.requestUpdate())});return e.supportPending={serial:t,promise:s},s}applicationStatus(t){let e=this.record(t).refresh;return e?Object.values(e.parts).includes("pending")?"fetching":e.parts.support==="fresh"&&(this.record(t).supported===!1||Object.values(e.parts).every(i=>i==="fresh"))?"fresh":e.hasData?"cached":"unavailable":"unavailable"}setApplicationPart(t,e,i,s=!1){let n=this.record(t).refresh;if(!n)return;let r=this.applicationStatus(t);n.parts[e]=i,(i==="pending"||i==="fresh")&&(n.persisted=!1),n.hasData||=s,r!=="fresh"&&this.applicationStatus(t)==="fresh"&&(n.refreshedAt=Date.now()),this.host.requestUpdate()}beginApplicationRefresh(t){let e=this.record(t),i=e.refresh;e.refresh={parts:{support:"pending",list:"pending",policy:"pending",updates:"pending"},hasData:i?.hasData??(e.applications!==null||e.cachedSummary!==void 0||e.policy!==null||e.cachedUpdates!==void 0),refreshedAt:i?.refreshedAt??null,persisted:!1},this.host.requestUpdate()}finishApplicationSupport(t){let e=this.record(t).refresh;if(!e||this.host.state.selected!==t)return;let i=this.record(t).supported;i!==!0&&(e.parts.list="stale",e.parts.policy="stale",e.parts.updates="stale"),this.setApplicationPart(t,"support",i===null?"failed":"fresh",i===!1)}staleApplicationRefresh(t){let e=this.record(t).refresh;if(e){for(let i of Object.keys(e.parts))(e.parts[i]==="fresh"||e.parts[i]==="pending")&&(e.parts[i]="stale");this.host.requestUpdate()}}stopApplicationRefresh(t){let e=this.record(t).refresh;if(e){for(let i of Object.keys(e.parts))e.parts[i]==="pending"&&(e.parts[i]="stale");this.host.requestUpdate()}}async openApplications(t,e=!1){if(this.applicationPending)return;this.host.loadDeviceCache(t),++this.recoveryRequest,this.host.state.loading=null,this.applicationsOpen=!0,this.host.clearRestartConfirmation(),this.applicationContextSerial!==t&&(this.applicationContextSerial=t),this.selectedApplication=null,this.host.state.error="",this.applicationMessage="",this.applicationConfirmation=null,this.policyConfirmation=null,this.installationOpen=!1,this.installationFile=null,this.installationError="";let i=this.record(t).refresh;if(!e&&i&&!i.persisted)return;i?.persisted&&(i.persisted=!1);let s=this.record(t),n=++s.refreshRequest;++s.listRequest,++s.policyRequest,++s.updatesRequest,this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.beginApplicationRefresh(t),e&&this.applicationSupported!==!0&&this.resetApplicationSupport(),await this.ensureApplicationSupport(t),!(s.refreshRequest!==n||this.host.state.selected!==t)&&(this.finishApplicationSupport(t),this.applicationSupported===!0&&(this.loadApplicationInfo(t),await this.loadApplications(t)))}async refreshApplications(t){if(this.applicationPending||this.host.state.selected!==t||!this.applicationsOpen)return;let e=this.record(t),i=++e.refreshRequest;if(++e.listRequest,++e.policyRequest,++e.updatesRequest,this.applicationConfirmation=null,this.policyConfirmation=null,this.updateConfirmation=null,this.applicationLoading=!0,this.applicationUpdatesLoading=!1,this.staleApplicationRefresh(t),this.beginApplicationRefresh(t),this.resetApplicationSupport(),await this.ensureApplicationSupport(t),!(e.refreshRequest!==i||this.host.state.selected!==t)){if(this.finishApplicationSupport(t),this.applicationSupported!==!0){this.applicationLoading=!1;return}this.loadApplicationInfo(t),await this.loadApplications(t)}}invalidateDeviceViews(t,e=!1){let i=this.record(t);this.host.broadcastCacheMessage({type:"device-changed",serial:t}),this.applicationResult=null,this.host.deviceViews.clearData(t),this.clearCachedApplicationViews(t),++i.refreshRequest,++i.listRequest,++i.policyRequest,++i.updatesRequest,this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.staleApplicationRefresh(t),this.host.capabilities.delete(t),this.host.state.selected===t&&!e&&this.host.setSelectedInterface(null)}invalidateDeviceReadData(t,e){this.host.deviceViews.clearData(t,!0,e)}async loadApplications(t){let e=this.record(t),i=++e.listRequest,s=this.applicationPending;++e.updatesRequest,this.applicationUpdatesLoading=!1,this.setApplicationPart(t,"list","pending"),this.setApplicationPart(t,"updates","pending"),this.applicationLoading=!0;try{let n=await this.host.deviceViews.readCached(t,"Applications",r=>Ut(this.host.connection,t,r),"list");if(e.listRequest===i&&this.host.state.selected===t&&(!this.applicationPending||s)){let r=this.record(t);return r.applications=n,r.cachedSummary=void 0,r.applicationsStale=!1,r.listError="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication&&(this.selectedApplication=n.find(c=>c.name===this.selectedApplication?.name)??null),this.setApplicationPart(t,"list","fresh",!0),this.loadAcapUpdates(t),n}}catch(n){if(e.listRequest===i&&this.host.state.selected===t&&(!this.applicationPending||s)){let r=this.record(t);r.applicationsStale=r.applications!==null||r.cachedSummary!==void 0,r.listError=n.message,this.selectedApplication=null,this.setApplicationPart(t,"list","failed"),this.setApplicationPart(t,"updates","stale")}}finally{e.listRequest===i&&(this.applicationLoading=!1)}return null}async verifyApplicationWrite(t,e,i,s=[]){this.applicationFailed=!1,this.applicationMessage="Upload accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(t.serial);let n=await this.loadApplications(t.serial);if(!n)return;let r=i?n.find(c=>c.name===i.package.name):null;if(i){if(!r||r.version!==i.package.version){this.applicationFailed=!0,this.applicationMessage=`Upload accepted, but the requested version could not be verified. ${r?`The device reports ${r.nice_name||r.name} ${r.version||"unknown version"} \u2014 ${r.status||"Unknown"}.`:"The device does not report this application installed."} Refresh and review device state before trying again.`;return}this.applicationResult=r,this.applicationMessage=`${e} ${r.nice_name||r.name} ${r.version} \u2014 ${r.status||"Unknown"}.`}else{let c=n.filter(d=>!s.some(l=>l.name===d.name&&l.version===d.version));this.applicationResult=c.length===1?c[0]:null,this.applicationMessage=c.length?`Upload accepted. Device now reports: ${c.map(d=>`${d.nice_name||d.name} ${d.version||"unknown version"} \u2014 ${d.status||"Unknown"}`).join("; ")}.`:"Upload accepted. Application list refreshed; verify the uploaded package's version and status below."}}clearApplicationUpdates(t=!1){++this.record().updatesRequest,t||(this.applicationUpdates=[],this.applicationUpdatesError="",this.applicationUpdatesStale=!1),this.applicationUpdatesLoading=!1,this.updateApp=null,this.expandedUpdates=!1,this.updateConfirmation=null,this.updateRecovery=null}async loadAcapUpdates(t){let e=this.record(t),i=++e.updatesRequest;this.setApplicationPart(t,"updates","pending"),this.applicationUpdatesLoading=!0;try{let s=await this.host.connection.callWS("acap/catalog",{});if(s.error)throw new Error(s.error);let n=s.folder&&s.packages.length?await this.host.deviceViews.readCached(t,"Applications",r=>ra(this.host.connection,t,r),"updates"):[];if(i===e.updatesRequest&&this.host.state.selected===t){let r=n.map(c=>({...c,candidates:[...c.candidates].sort((d,l)=>ai(d.package.version,l.package.version))}));e.updates=r,e.cachedUpdates=void 0,e.updatesStale=!1,e.updatesError="",this.setApplicationPart(t,"updates","fresh",!0)}}catch(s){i===e.updatesRequest&&this.host.state.selected===t&&(e.updatesError=s.message,e.updatesStale=!0,this.setApplicationPart(t,"updates","failed"))}finally{i===e.updatesRequest&&(this.applicationUpdatesLoading=!1)}}async loadArchitecture(t){let e=++this.architectureRequest;this.applicationArchitecture="Loading\u2026";try{let i=await ji(this.host.connection,t);e===this.architectureRequest&&this.applicationsOpen&&(this.applicationArchitecture=i)}catch(i){e===this.architectureRequest&&this.applicationsOpen&&(this.applicationArchitecture=`Unavailable: ${i.message}`)}}async loadApplicationInfo(t){let e=this.record(t),i=++e.policyRequest;this.setApplicationPart(t,"policy","pending"),this.applicationPolicy===null&&(this.applicationPolicyError="Loading\u2026");try{let s=await this.host.deviceViews.readCached(t,"Applications",n=>pa(this.host.connection,t,n),"policy");if(i===e.policyRequest&&this.host.state.selected===t){let n=this.record(t);s!==n.policy&&(this.policyConfirmation=null),n.policy=s,n.policyStale=!1,n.policyError="",this.setApplicationPart(t,"policy","fresh",!0)}}catch(s){if(i===e.policyRequest&&this.host.state.selected===t){let n=this.record(t);n.policyStale=!0,this.policyConfirmation=null,n.policyError=`Unavailable: ${s.message}`,this.setApplicationPart(t,"policy","failed")}}}async loadApplicationSdks(t){let e=++this.applicationInfoRequest;this.applicationSdks="Loading\u2026";try{let i=await da(this.host.connection,t);e===this.applicationInfoRequest&&this.installationOpen&&(this.applicationSdks=i.length?i.join(", "):"None reported")}catch(i){e===this.applicationInfoRequest&&this.installationOpen&&(this.applicationSdks=`Unavailable: ${i.message}`)}}async applyPolicy(t){let e=this.policyConfirmation;if(!(e===null||this.applicationPolicy!==e||this.applicationPolicyStale||this.applicationsStale||this.applicationSupported!==!0||this.applicationPending||this.host.state.status!=="connected")){++this.record(t.serial).policyRequest,this.setApplicationPart(t.serial,"policy","stale"),this.applicationPending=!0,this.policyConfirmation=null;try{await ua(this.host.connection,t.serial,e,!e),this.applicationPolicy=!e,this.applicationPolicyStale=!1,this.applicationPolicyError="",this.setApplicationPart(t.serial,"policy","fresh",!0)}catch(i){this.applicationPolicy=null,this.applicationPolicyStale=!0,this.applicationPolicyError=i.message,this.setApplicationPart(t.serial,"policy","failed")}finally{this.host.broadcastCacheMessage({type:"device-changed",serial:t.serial}),this.applicationPending=!1}}}async applyLicense(t){let e=this.licenseSelection;if(!(!e||this.licenseAppName!==e.name||!this.applications?.includes(e)||this.applicationPending||this.host.state.status!=="connected")){this.applicationPending=!0,this.applicationMessage="",this.licenseError="";try{await ha(this.host.connection,t.serial,e),this.licenseSelection=null,this.licenseOpen=!1,this.licenseAppName="",this.licenseFile=null,this.applicationFailed=!1,this.applicationMessage="License change accepted.",this.invalidateDeviceViews(t.serial),await this.loadApplications(t.serial)}catch(i){this.licenseSelection=null,this.licenseAppName="",this.licenseFile=null,this.licenseError=i.message,this.applicationFailed=!0,this.applicationMessage=i.message,this.applications=null,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1,this.licenseOpen||this.host.updateComplete().then(()=>this.host.root().querySelector(".license-trigger")?.focus())}}}closeLicense(t){t?.preventDefault(),t?.stopPropagation(),!this.applicationPending&&(this.licenseOpen=!1,this.licenseSelection=null,this.licenseAppName="",this.licenseFile=null,this.licenseError="",this.licenseDragging=!1,this.host.updateComplete().then(()=>this.host.root().querySelector(".license-trigger")?.focus()))}selectLicenseFile(t){if(!t||t.length===0||this.applicationPending)return;if(this.licenseFile=null,this.licenseError="",t.length!==1){this.licenseError="Choose one license file.";return}let e=t[0];if(!e.size||e.size>1024*1024){this.licenseError="Choose a non-empty license file up to 1 MiB.";return}this.licenseFile=e}async uploadLicense(t){let e=this.licenseFile,i=this.applications?.find(s=>s.name===this.licenseAppName);if(!(!e||!i||this.licenseSelection||this.applicationPending||this.host.state.status!=="connected")){this.applicationPending=!0,this.applicationMessage="",this.licenseError="";try{await ga(this.host.connection,t.serial,i,e),this.licenseOpen=!1,this.licenseFile=null,this.licenseAppName="",this.applicationFailed=!1,this.applicationMessage="License change accepted.",this.invalidateDeviceViews(t.serial),await this.loadApplications(t.serial)}catch(s){this.licenseFile=null,this.licenseAppName="",this.licenseError=s.message,this.applicationFailed=!0,this.applicationMessage=s.message,this.applications=null,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1,this.licenseOpen||this.host.updateComplete().then(()=>this.host.root().querySelector(".license-trigger")?.focus())}}}closeApplications(t=!0){this.applicationPending||(++this.recoveryRequest,this.applicationsOpen=!1,this.updateApp=null,this.expandedUpdates=!1,this.updateConfirmation=null,this.updateRecovery=null,++this.architectureRequest,++this.applicationInfoRequest,this.applicationArchitecture="",this.applicationSdks="",this.licenseSelection=null,this.licenseOpen=!1,this.licenseAppName="",this.licenseFile=null,this.licenseError="",this.licenseDragging=!1,this.selectedApplication=null,this.applicationConfirmation=null,this.installationOpen=!1,this.installationFile=null,this.installationError="",this.installationDragging=!1,this.applicationMessage="",t&&(this.host.updateComplete().then(()=>(this.host.root().querySelector(".application-trigger")??this.host.root().querySelector(".device-views axis-button.active"))?.focus()),this.host.state.selected&&this.host.state.status==="connected"&&this.host.showDeviceView(this.host.state.selected,this.host.state.deviceView)))}async applyApplicationAction(t,e=this.applicationConfirmation){if(!(!e||!this.applications?.includes(e.app)||this.applicationsStale||this.applicationSupported!==!0||this.host.state.status!=="connected"||this.host.state.selected!==t.serial||this.applicationPending)){this.applicationPending=!0,this.applicationFailed=!1,this.applicationMessage=`${{start:"Starting",stop:"Stopping",restart:"Restarting",remove:"Uninstalling"}[e.action]} ${e.app.nice_name||e.app.name}\u2026`;try{await ma(this.host.connection,t.serial,e.app,e.action),this.applicationConfirmation=null,this.applicationFailed=!1,this.applicationMessage="Application action accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(t.serial);let i=await this.loadApplications(t.serial);if(i){let s=i.find(c=>c.name===e.app.name),n=e.action==="stop"?"Stopped":"Running",r=e.action==="remove"?!s:s?.status===n&&s.version===e.app.version&&s.vendor===e.app.vendor;this.applicationFailed=!r,this.applicationMessage=e.action==="remove"&&r?`Uninstalled ${e.app.nice_name||e.app.name}.`:`${r?"Device reports":"Action accepted, but the expected state was not observed:"} ${s?`${s.nice_name||s.name} ${s.version||"unknown version"} \u2014 ${s.status||"Unknown"}.`:"The application is not reported installed."}`}}catch(i){this.applicationConfirmation=null,this.applicationFailed=!0,this.applicationMessage=i.message,this.applicationsStale=!0,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1}}}async applyApplicationUpdate(t){let e=this.updateConfirmation;if(!(!e||!this.applications?.includes(e.app)||this.applicationsStale||this.applicationSupported!==!0||this.applicationUpdatesLoading||this.applicationUpdatesStale||this.applicationUpdatesError||!this.applicationUpdates.some(i=>i.name===e.app.name&&i.version===e.app.version&&i.status===e.app.status&&i.candidates.includes(e.candidate))||this.applicationPending||this.host.state.status!=="connected")){this.applicationPending=!0,this.applicationMessage="";try{await ca(this.host.connection,t.serial,e.app,e.candidate),this.updateConfirmation=null,this.updateApp=null,await this.verifyApplicationWrite(t,"Updated",e.candidate)}catch(i){this.updateConfirmation=null,this.applicationsStale=!0,this.updateRecovery={...e,message:i.message,eligible:i instanceof Ce&&i.deviceCode===27,status:this.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1}this.updateRecovery&&await this.refreshUpdateRecovery(t.serial)}}async refreshUpdateRecovery(t){if(!this.updateRecovery||this.host.state.status!=="connected")return;this.applicationsStale=!0;let e=this.updateRecovery={...this.updateRecovery,status:"checking",confirming:!1,refreshError:""},i=++this.recoveryRequest;this.applicationLoading=!0;try{let s=await Ut(this.host.connection,t);if(i!==this.recoveryRequest||this.updateRecovery!==e)return;let n=s.find(r=>r.name===e.app.name);this.applications=s,this.applicationsStale=!1,this.updateRecovery={...e,status:n?n.version===e.app.version&&n.status===e.app.status&&n.vendor===e.app.vendor?"installed":"changed":"missing"}}catch(s){i===this.recoveryRequest&&this.updateRecovery===e&&(this.updateRecovery={...e,status:"unavailable",refreshError:s.message})}finally{i===this.recoveryRequest&&(this.applicationLoading=!1)}}async applyApplicationReplacement(t){let e=this.updateRecovery;if(!(!e||!e.confirming||!e.eligible||!e.candidate.replacement||!["installed","missing"].includes(e.status)||this.applicationPending||this.host.state.status!=="connected"||this.applicationsStale)){this.applicationPending=!0;try{await this.host.connection.replaceApplication(t.serial,e.app,e.candidate,e.status==="installed"),this.updateRecovery=null,this.updateApp=null,await this.verifyApplicationWrite(t,"Installed",e.candidate)}catch(i){this.updateRecovery={...e,message:i.message,status:this.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applicationsStale=!0,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1}this.updateRecovery&&await this.refreshUpdateRecovery(t.serial)}}closeUpdateDialog(t){if(t?.preventDefault(),t?.stopPropagation(),!this.applicationPending){if(t?.type==="cancel"&&this.updateConfirmation){this.backToUpdateVersions();return}this.updateRecovery&&!this.applicationsStale&&!this.applications?.some(e=>e.name===this.updateRecovery?.app.name)?this.selectedApplication=null:this.updateRecovery&&!this.applicationsStale&&(this.selectedApplication=this.applications?.find(e=>e.name===this.updateRecovery?.app.name)??null),this.updateRecovery=null,this.updateApp=null,this.updateConfirmation=null,this.expandedUpdates=!1}}backToUpdateVersions(){let t=this.updateConfirmation?.candidate.package.filename;this.updateConfirmation=null,M(this.host.updateComplete(),()=>this.host.root(),{selector:".update-dialog axis-button[data-package-file]",attribute:"data-package-file",value:t})}async loadInstallCandidates(t){this.installDetail=null;let e=++this.installCandidatesRequest;this.installCandidatesLoading=!0,this.installCandidates=null,this.installCandidatesError="",this.installCandidate=null;try{let i=await this.host.connection.callWS("acap/catalog",{});if(i.error)throw new Error(i.error);let s=i.folder&&i.packages.length?await oa(this.host.connection,t):[];e===this.installCandidatesRequest&&this.installationOpen&&this.host.state.selected===t&&(this.installCandidates=[...s].sort((n,r)=>ai(n.package.version,r.package.version)),i.errors.length&&(this.installCandidatesError="Some packages could not be inspected. Check Server settings."))}catch(i){e===this.installCandidatesRequest&&this.installationOpen&&(this.installCandidatesError=i.message)}finally{e===this.installCandidatesRequest&&(this.installCandidatesLoading=!1)}}openInstallation(t){this.applicationMessage="",this.installationError="",this.installationOpen=!0,this.installAppsExpanded=!1,this.installExpandedApp="",this.installCandidatesExpanded=!1,this.loadArchitecture(t),this.loadApplicationSdks(t),this.loadInstallCandidates(t)}closeInstallation(t){t?.preventDefault(),t?.stopPropagation(),!this.applicationPending&&(this.installDetail=null,++this.architectureRequest,++this.applicationInfoRequest,this.installationOpen=!1,this.installationFile=null,++this.installCandidatesRequest,this.installCandidates=null,this.installCandidatesLoading=!1,this.installCandidatesError="",this.installCandidate=null,this.installationError="",this.installationDragging=!1,this.host.updateComplete().then(()=>this.host.root().querySelector(".installation-trigger")?.focus()))}selectInstallationFile(t){if(!t||t.length===0||this.applicationPending)return;if(this.installationFile=null,this.installCandidate=null,this.installationError="",t.length!==1){this.installationError="Choose one application package.";return}let e=t[0];if(!e.name.toLowerCase().endsWith(".eap")||e.size===0||e.size>1024*1024*1024){this.installationError="Choose a non-empty .eap file up to 1024 MB (1 GiB).";return}this.installationFile=e}async applyInstallation(t){let e=this.installationFile,i=this.installCandidate,s=this.applications??[];if(!(!e&&!i||this.applicationPending||this.host.state.status!=="connected")){this.applicationPending=!0,this.applicationMessage="",this.installationError="";try{i?await la(this.host.connection,t.serial,i):e&&await fa(this.host.connection,t.serial,e),this.installationOpen=!1,this.installationFile=null,this.installCandidate=null,++this.installCandidatesRequest,await this.verifyApplicationWrite(t,"Installed",i,s)}catch(n){this.installationFile=null,this.installCandidate=null,this.applicationFailed=!0,this.applicationMessage=n.message,this.installationError=n.message,this.applications=null,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1,this.installationOpen||this.host.updateComplete().then(()=>this.host.root().querySelector(".installation-trigger")?.focus())}}}};var Qa=C`
  .license-dialog select {
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  .installation-drop {
    display: grid;
    justify-items: center;
    gap: var(--axis-space-3);
    padding: var(--axis-space-4);
    border: 2px dashed var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-surface);
    text-align: center;
  }
  .installation-drop[data-dragging] {
    border-color: var(--axis-color-primary);
    background: var(--axis-color-surface-muted);
  }
  .installation-drop p {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .installation-selection,
  .firmware-selection {
    box-sizing: border-box;
    inline-size: 100%;
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    text-align: start;
  }
  .installation-selection p + p,
  .firmware-selection p + p {
    margin-block-start: var(--axis-space-2);
  }
  .application-info {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .install-versions {
    margin-block-start: var(--axis-space-2);
    margin-inline-start: var(--axis-space-3);
    padding-inline-start: var(--axis-space-3);
    border-inline-start: 2px solid var(--axis-color-primary);
  }
  .application-meta {
    font-size: 0.875rem;
    font-weight: 400;
    opacity: 0.9;
  }
  .application-update {
    color: var(--axis-color-success);
  }
  .application-heading {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--axis-space-3);
  }
  .application-heading h4 {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .policy-toggle {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .policy-toggle input {
    appearance: none;
    box-sizing: border-box;
    inline-size: 2.75rem;
    block-size: 1.5rem;
    border: 1px solid var(--axis-color-border);
    border-radius: 1rem;
    background: var(--axis-color-surface-muted);
    cursor: pointer;
  }
  .policy-toggle input::before {
    content: "";
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    margin: 0.1875rem;
    border-radius: 50%;
    background: var(--axis-color-text);
  }
  .policy-toggle input:checked {
    background: var(--axis-color-primary);
  }
  .policy-toggle input:checked::before {
    transform: translateX(1.25rem);
    background: var(--axis-color-on-primary);
  }
  .policy-toggle input:focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
  .policy-toggle input:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .application-status {
    font-weight: var(--axis-font-weight-medium);
    color: var(--axis-color-warning);
  }
  .application-status[data-status="Running"] {
    color: var(--axis-color-success);
  }
  .update-warning {
    color: var(--axis-color-warning);
  }
  .application-dialog dl {
    margin-block: var(--axis-space-2);
  }
`,pt=class{constructor(t,e){this.applications=t;this.host=e}syncDialogs(){let t=this.host.root(),e=(i,s)=>{let n=t.querySelector(i);n&&(s&&!n.open?n.showModal():!s&&n.open&&n.close())};e(".installation-dialog",this.applications.installationOpen),t.querySelector("axis-dialog.package-detail")?.syncOpen(!!(this.applications.installDetail&&this.applications.installationOpen)),e(".application-dialog",this.applications.selectedApplication!==null),e(".update-dialog",this.applications.updateApp!==null),e(".license-dialog",this.applications.licenseOpen)}renderDialogs(t,e){return o`
      ${this.renderInstallationDialog(t,e)}
      ${this.renderInstallDetail(e)}
      ${this.renderApplicationDialog(t,e)}
      ${this.renderUpdateDialog(t,e)}
      ${this.renderLicenseDialog(t,e)}
    `}applicationUrl(t,e){let i=e.configuration_page;if(!i||i.includes("\\")||!/^\/?local\//.test(i))return null;try{let s=t.port?`:${t.port}`:"",n=new URL(`${t.web_proto}://${t.host}${s}`);if(n.protocol!=="http:"&&n.protocol!=="https:"||n.username||n.password)return null;let r=new URL(i.startsWith("/")?i:`/${i}`,n);return r.origin===n.origin&&r.pathname.startsWith("/local/")?r.href:null}catch{return null}}renderApplications(t,e){let i=this.applications.summary(t.serial),s=this.applications.savedUpdates(t.serial);if(this.applications.applicationSupported===!1||this.applications.applicationSupported===null&&this.applications.applications===null&&this.applications.applicationPolicy===null&&i===void 0)return o`<axis-card>
        <h3>Installed applications</h3>
        ${this.applications.applicationSupportError?o`<p role="alert">
                ${this.applications.applicationSupportError}
              </p>`:this.applications.applicationSupported===!1?o`<p>Applications are not supported by this device.</p>`:o`<p role="status">Checking application support…</p>`}
        ${this.applications.applicationSupportError||this.applications.applicationSupported===!1?o`<axis-button
                ?disabled=${!e||this.applications.applicationSupportPending!==null}
                @click=${()=>this.applications.openApplications(t.serial,!0)}
                >Retry support check</axis-button
              >`:p}
      </axis-card>`;let n=!e||this.applications.applicationsStale||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.policyConfirmation!==null||this.applications.applicationConfirmation!==null||this.applications.updateApp!==null||this.applications.updateConfirmation!==null||this.applications.licenseSelection!==null||this.applications.installationOpen||this.applications.licenseOpen||this.applications.applicationSupported!==!0,r=this.applications.applicationResult,c=r&&this.applications.applications?.find(l=>l.name===r.name&&l.version===r.version&&l.vendor===r.vendor&&l.status==="Stopped"),d=this.applications.applications?k(this.applications.applications,l=>l.nice_name||l.name).map(l=>{let h=this.applications.applicationUpdates.find(u=>u.name===l.name&&u.version===l.version&&u.status===l.status)?.candidates.find(u=>!u.downgrade&&u.warnings.length===0),m=h?.findings.some(u=>u.kind==="not_checked"),f=s?.find(u=>u.name===l.name&&u.version===l.version&&u.status===l.status);return o`
            <li>
              <axis-button
                ?disabled=${n}
                @click=${()=>{this.applications.applicationMessage="",this.applications.selectedApplication=l}}
              >
                <span class="application-info">
                  <span>${l.nice_name||l.name}</span>
                  <span class="application-meta">
                    ${l.status||"Unknown"} — Version
                    ${l.version||"Unknown"} — Signature:
                    ${l.signature_status||"Unknown"}
                  </span>
                  ${h?o`<span
                          class="application-meta ${m?"update-warning":"application-update"}"
                          >${m?"Update candidate":"Update available"}:
                          ${h.package.version}${m?" \u2014 verification incomplete":""}</span
                        >`:f?.candidate_versions.length?o`<span class="application-meta update-warning"
                            >Saved update candidates:
                            ${f.candidate_versions.join(", ")} —
                            refresh to review</span
                          >`:p}
                </span>
              </axis-button>
            </li>
          `}):k(i??[],l=>l.nice_name||l.name).map(l=>{let g=s?.find(h=>h.name===l.name&&h.version===l.version&&h.status===l.status);return o`
            <li>
              <axis-button disabled>
                <span class="application-info">
                  <span>${l.nice_name||l.name}</span>
                  <span class="application-meta">
                    ${l.status||"Unknown"} — Version
                    ${l.version||"Unknown"} — Signature:
                    ${l.signature_status||"Unknown"}
                  </span>
                  ${g?.candidate_versions.length?o`<span class="application-meta update-warning"
                          >Saved update candidates:
                          ${g.candidate_versions.join(", ")} — refresh to
                          review</span
                        >`:p}
                </span>
              </axis-button>
            </li>
          `});return o`
      <axis-card>
        ${this.applications.applicationSupported!==!0?o`<p
                  role=${this.applications.applicationSupportError?"alert":"status"}
                >
                  ${this.applications.applicationSupportError||"Application support must be checked before making changes."}
                </p>
                <axis-button
                  ?disabled=${!e||this.applications.applicationSupportPending!==null}
                  @click=${()=>this.applications.openApplications(t.serial,!0)}
                  >Retry support check</axis-button
                >`:p}
        <div class="application-heading">
          <h3>Installed applications</h3>
          <div class="actions">
            <axis-button
              class="installation-trigger"
              variant="brand"
              ?disabled=${n}
              @click=${()=>this.applications.openInstallation(t.serial)}
              >Install application</axis-button
            >
            <axis-button
              class="license-trigger"
              ?disabled=${n||!this.applications.applications?.length}
              @click=${()=>{this.applications.applicationMessage="",this.applications.licenseError="",this.applications.licenseOpen=!0}}
              >Manage licenses</axis-button
            >
          </div>
        </div>
        ${!this.applications.applications&&i!==void 0?o`<p role="status">
                ${i?.length?"Saved application summary. Details and actions require a live refresh.":"Saved summary reports no installed applications. Refresh to confirm current state."}
              </p>`:p}
        <div>
          <label class="policy-toggle">
            <input
              type="checkbox"
              role="switch"
              .checked=${this.applications.applicationPolicy===!0}
              ?disabled=${n||this.applications.applicationPolicy===null||this.applications.applicationPolicyStale}
              @change=${l=>{let g=l.currentTarget;g.checked=this.applications.applicationPolicy===!0,this.applications.policyConfirmation=this.applications.applicationPolicy}}
            />
            Allow unsigned applications (AllowUnsigned)
          </label>
          ${this.applications.policyConfirmation!==null?o`
                  <p>
                    ${this.applications.policyConfirmation?"Disallow unsigned applications on this device?":"Allow unsigned applications on this device? This weakens application security."}
                  </p>
                  <div class="actions">
                    <axis-button
                      variant=${this.applications.policyConfirmation?"brand":"danger"}
                      ?disabled=${!e||this.applications.applicationsStale||this.applications.applicationPending||this.applications.applicationPolicy===null||this.applications.applicationPolicyStale}
                      @click=${()=>this.applications.applyPolicy(t)}
                      >Confirm policy change</axis-button
                    >
                    <axis-button
                      @click=${()=>this.applications.policyConfirmation=null}
                      >Cancel policy change</axis-button
                    >
                  </div>
                `:p}
          ${this.applications.applicationPolicy===null||this.applications.applicationPolicyStale?o`<p role="status">
                    Policy:
                    ${this.applications.applicationPolicyError||"Refresh required."}
                  </p>
                  <axis-button
                    ?disabled=${!e||this.applications.applicationSupported!==!0||this.applications.applicationPending||this.applications.installationOpen||this.applications.licenseOpen}
                    @click=${()=>this.applications.loadApplicationInfo(t.serial)}
                    >Refresh application information</axis-button
                  >`:p}
        </div>
        ${this.applications.applicationMessage?o`<p
                  role=${this.applications.applicationFailed||this.applications.applicationListError?"alert":"status"}
                >
                  ${this.applications.applicationMessage}
                  ${this.applications.applicationListError?`Refresh failed: ${this.applications.applicationListError}`:p}
                </p>
                ${!this.applications.applicationFailed&&c?o`<axis-button
                        .busy=${this.applications.applicationPending}
                        ?disabled=${n}
                        @click=${()=>{this.applications.selectedApplication=c,this.applications.applyApplicationAction(t,{app:c,action:"start"})}}
                        >Start ${c.nice_name||c.name}</axis-button
                      >`:p}`:p}
        ${this.applications.applicationsStale||this.applications.applicationListError||this.applications.applicationFailed&&this.applications.applications!==null?o`${this.applications.applicationListError&&!this.applications.applicationMessage?o`<p role="alert">${this.applications.applicationListError}</p>`:p}
                ${this.applications.applicationsStale?o`<p role="status">Application list may be out of date.</p>`:p}
                <axis-button
                  ?disabled=${!e||this.applications.applicationSupported!==!0||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updateApp!==null}
                  @click=${()=>this.applications.loadApplications(t.serial)}
                  >Refresh applications</axis-button
                >`:p}
        ${this.applications.applications?.length===0?o`<p>No applications installed.</p>`:p}
        ${this.applications.applicationUpdatesError||this.applications.applicationUpdatesStale?o`${this.applications.applicationUpdatesError?o`<p role="alert">
                        Update check failed:
                        ${this.applications.applicationUpdatesError}
                      </p>`:o`<p role="status">
                        Update information may be out of date.
                      </p>`}
                <axis-button
                  ?disabled=${!e||this.applications.applicationSupported!==!0||this.applications.applicationUpdatesLoading||this.applications.applicationPending}
                  @click=${()=>this.applications.loadAcapUpdates(t.serial)}
                  >Retry update check</axis-button
                >`:p}
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Applications"}
          .items=${d}
        ></axis-button-list>
      </axis-card>
    `}closeApplicationDialog(t){t?.preventDefault(),t?.stopPropagation(),!this.applications.applicationPending&&(this.applications.selectedApplication=null,this.applications.applicationConfirmation=null)}renderApplicationDialog(t,e){let i=this.applications.selectedApplication,s=this.applications.applicationConfirmation,n=this.applications.applicationUpdates.find(l=>l.name===i?.name&&l.version===i.version&&l.status===i.status),r=!e||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.updateApp!==null,c=i?this.applicationUrl(t,i):null,d=i?.status==="Running"&&!r;return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"application-dialog"}
        .heading=${i?.nice_name||i?.name||""}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${this.applications.updateApp!==null}
        @axis-close=${this.closeApplicationDialog.bind(this)}
        @axis-cancel=${l=>this.closeApplicationDialog(l.detail)}
        .content=${o`
          ${i?o`
                  <span class="application-status" data-status=${i.status}
                    >${i.status}</span
                  >
                  ${this.applications.applicationMessage?o`<p role=${this.applications.applicationFailed?"alert":"status"}>${this.applications.applicationMessage}</p>`:p}
                  ${this.applications.applicationsStale?o`<p role="status">
                            Application details may be out of date.
                          </p>
                          <axis-button
                            ?disabled=${!e||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updateApp!==null}
                            @click=${()=>this.applications.loadApplications(t.serial)}
                            >Refresh applications</axis-button
                          >`:p}
                  ${this.applications.applicationSupportError?o`<p role="alert">${this.applications.applicationSupportError} Close this dialog to retry the support check.</p>`:this.applications.applicationSupported===!1?o`<p role="alert">Applications are not supported by this device. Close this dialog to retry the support check.</p>`:p}
                  <dl>
                    <dt>Package</dt>
                    <dd>${i.name}</dd>
                    <dt>Version</dt>
                    <dd>${i.version||"Unknown"}</dd>
                    <dt>Vendor</dt>
                    <dd>${i.vendor||"Unknown"}</dd>
                    <dt>License</dt>
                    <dd>${i.license_status}</dd>
                    ${i.bundled?o`<dt>Bundled</dt>
                            <dd>${i.bundled}</dd>`:p}
                    ${i.signature_status?o`<dt>Signature</dt>
                            <dd>${i.signature_status}</dd>`:p}
                    ${i.resources?.length?o`<dt>Resources</dt>
                            <dd>
                              ${i.resources.map(l=>`${l.name||"Unknown"}: ${l.used||"Unknown"}`).join(", ")}
                            </dd>`:p}
                    ${i.compatible_os_versions?.length?o`<dt>Compatible OS versions</dt>
                            <dd>
                              ${i.compatible_os_versions.map(l=>`${l.Min||"Any"} \u2013 ${l.Max||"Any"}`).join(", ")}
                            </dd>`:p}
                    ${i.application_id?o`<dt>Application ID</dt>
                            <dd>${i.application_id}</dd>`:p}
                    ${i.license_expiration_date?o`<dt>License expires</dt>
                            <dd>${i.license_expiration_date}</dd>`:p}
                  </dl>
                  ${n?o`<axis-button
                          ?disabled=${r||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                          @click=${()=>{this.applications.applicationMessage="",this.applications.updateApp=i,this.applications.expandedUpdates=!1}}
                          >View versions
                          (${n.candidates.length})</axis-button
                        >`:p}
                  ${s?.app===i?o` <p>
                            ${s.action==="remove"?`Uninstall ${i.nice_name||i.name} and remove its data?`:`${s.action==="start"?"Start":s.action==="restart"?"Restart":"Stop"} ${i.nice_name||i.name}?`}
                          </p>
                          <div class="actions">
                            <axis-button
                              variant=${s.action==="remove"?"danger":"brand"}
                              .busy=${this.applications.applicationPending}
                              ?disabled=${r}
                              @click=${()=>this.applications.applyApplicationAction(t)}
                              >Confirm
                              ${s.action==="remove"?"uninstall":s.action}</axis-button
                            >
                            <axis-button
                              ?disabled=${this.applications.applicationPending}
                              @click=${()=>this.applications.applicationConfirmation=null}
                              >Cancel</axis-button
                            >
                          </div>`:o` <div class="actions">
                          ${i.status==="Running"||i.status==="Stopped"?o`<axis-button
                                  .busy=${this.applications.applicationPending}
                                  ?disabled=${r}
                                  @click=${()=>{this.applications.applicationMessage="",this.applications.applyApplicationAction(t,{app:i,action:i.status==="Running"?"stop":"start"})}}
                                  >${i.status==="Running"?"Stop":"Start"}</axis-button
                                >`:p}
                          ${i.status==="Running"?o`<axis-button
                                  ?disabled=${r}
                                  @click=${()=>{this.applications.applicationMessage="",this.applications.applicationConfirmation={app:i,action:"restart"}}}
                                  >Restart</axis-button
                                >`:p}
                          ${c?o`<axis-button
                                  href=${d?c:p}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  ?disabled=${!d}
                                  >Open configuration</axis-button
                                >`:i.configuration_page?o`<span
                                    >Configuration link unavailable</span
                                  >`:p}
                          <axis-button
                            variant="danger"
                            ?disabled=${r}
                            @click=${()=>{this.applications.applicationMessage="",this.applications.applicationConfirmation={app:i,action:"remove"}}}
                            >Uninstall</axis-button
                          >
                        </div>`}
                `:p}
        `}
      ></axis-dialog>
    `}renderAcapFindings(t){let e={incompatible:"Incompatible",unknown:"Unknown",not_checked:"Not checked",review:"Review"};return t.findings.map(i=>o`<p class=${i.kind==="not_checked"?"":"update-warning"}>
          ${e[i.kind]}: ${i.message}
        </p>`)}renderAcapCandidates(t,e,i,s,n,r,c){return o`
      <axis-button-list
        .eventContext=${this.host.eventContext}
        .label=${"Package versions"}
        .items=${(e?t:t.slice(0,5)).map(d=>o`<li>
              <axis-button
                data-package-file=${d.package.filename}
                ?disabled=${i}
                .pressed=${s==="install"?d===c:void 0}
                @click=${()=>n(d)}
              >
                <span class="application-info">
                  <span>Version ${d.package.version||"Unknown"}</span>
                  <span class="application-meta"
                    >${d.package.vendor||"Unknown vendor"} —
                    Signature:
                    ${d.package.signature==="present_unverified"?"present, not verified":d.package.signature==="not_detected"?"not detected":"unknown"}</span
                  >
                  ${d===c?o`<span class="application-meta">Selected</span>`:p}
                  ${this.renderCandidateBadges(d,d===t[0])}
                </span>
              </axis-button>
            </li>`)}
      ></axis-button-list>
      ${t.length>5?o`<axis-button ?disabled=${i} .expanded=${e} @click=${r}>${e?"Show fewer versions":`Show ${t.length-5} more ${t.length===6?"version":"versions"}`}</axis-button>`:p}
    `}closeInstallDetail(t){t?.preventDefault(),t?.stopPropagation(),this.applications.installDetail=null}renderCandidateBadges(t,e=!1){let i=t.findings.some(n=>n.kind==="incompatible"),s=t.findings.some(n=>n.kind==="unknown");return o`
      ${e&&Za(t.package.version)?o`<span class="application-meta">Newest</span>`:p}
      ${t.downgrade?o`<span class="application-meta update-warning">Downgrade</span>`:p}
      ${i?o`<span class="application-meta update-warning">Declared incompatibility</span>`:p}
      ${s?o`<span class="application-meta update-warning">Verification incomplete</span>`:p}
      ${t.warnings.length&&!i&&!s&&!t.downgrade?o`<span class="application-meta update-warning">Review needed</span>`:p}
    `}renderPackageDetails(t){let e=t.package;return o`
      <dl>
        <dt>Application</dt>
        <dd>${e.friendly_name||e.name||"Unknown"}</dd>
        <dt>Version</dt>
        <dd>${e.version||"Unknown"}</dd>
        <dt>Source</dt>
        <dd>Server catalog</dd>
        <dt>Vendor</dt>
        <dd>${e.vendor||"Unknown"}</dd>
        <dt>Signature</dt>
        <dd>
          ${e.signature==="present_unverified"?"Present, not verified":e.signature==="not_detected"?"Not detected":"Unknown"}
        </dd>
        <dt>Compatible AXIS OS</dt>
        <dd>
          ${e.os_ranges?.length?e.os_ranges.map(([i,s])=>`${i||"?"}\u2013${s||"?"}`).join(", "):"Unknown"}
        </dd>
      </dl>
      ${this.renderAcapFindings(t)}
      <details>
        <summary>Technical details</summary>
        <dl>
          <dt>File</dt>
          <dd>${e.filename}</dd>
          <dt>Vendor ID</dt>
          <dd>${e.vendor_id||"Unknown"}</dd>
          <dt>Architecture</dt>
          <dd>${e.architecture||"Unknown"}</dd>
          <dt>SDK</dt>
          <dd>${e.sdk||"Unknown"}</dd>
          <dt>Size</dt>
          <dd>
            ${e.size===void 0?"Unknown":`${e.size} bytes`}
          </dd>
        </dl>
      </details>
    `}renderInstallDetail(t){let e=this.applications.installDetail,i=e?.package;return o`<axis-dialog
      .eventContext=${this.host.eventContext}
      class="package-detail"
      .dialogClass=${"package-dialog"}
      .heading=${`${i?.friendly_name||i?.name||"Package"} \u2014 ${i?.version||"Unknown version"}`}
      @axis-close=${this.closeInstallDetail.bind(this)}
      @axis-cancel=${s=>this.closeInstallDetail(s.detail)}
      .content=${e&&i?o`
              ${this.renderPackageDetails(e)}
              <axis-button
                variant="brand"
                ?disabled=${!t||this.applications.applicationPending||!this.applications.installCandidates?.includes(e)}
                @click=${()=>{this.applications.installCandidate=e,this.applications.installationFile=null,this.applications.installationError="",this.applications.installDetail=null,this.host.updateComplete().then(()=>this.host.root().querySelector(".installation-selection")?.focus())}}
                >Select package</axis-button
              >
            `:p}
    ></axis-dialog>`}renderUpdateDialog(t,e){let i=this.applications.updateApp,s=this.applications.updateConfirmation,n=this.applications.updateRecovery,r=this.applications.applicationUpdates.find(c=>c.name===i?.name&&c.version===i.version&&c.status===i.status);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"update-dialog"}
        .heading=${`Application versions: ${i?.nice_name||i?.name||""}`}
        .closeDisabled=${this.applications.applicationPending}
        @axis-close=${this.applications.closeUpdateDialog.bind(this.applications)}
        @axis-cancel=${c=>this.applications.closeUpdateDialog(c.detail)}
        .content=${o`
          ${n?o`
                  <p role="alert">${n.message}</p>
                  <p>
                    Package: ${n.candidate.package.filename}
                    (${n.candidate.package.version||"unknown version"})
                  </p>
                  ${n.status==="checking"?o`<p role="status">
                          Checking installed applications…
                        </p>`:n.status==="unavailable"?o`<p role="alert">
                              Could not check installed
                              applications${n.refreshError?`: ${n.refreshError}`:"."}
                            </p>
                            <axis-button
                              ?disabled=${!e||this.applications.applicationPending}
                              @click=${()=>this.applications.refreshUpdateRecovery(t.serial)}
                              >Check applications</axis-button
                            >`:n.status==="changed"?o`<p role="alert">
                              The application changed. Close this dialog and
                              review its current state before continuing.
                            </p>`:n.status==="missing"?o`<p>
                                The application is no longer installed.
                              </p>`:o`<p>The application is still installed.</p>`}
                  ${n.eligible&&n.candidate.replacement&&(n.status==="installed"||n.status==="missing")?n.confirming?o` <p>
                              ${n.status==="installed"?`Remove ${n.app.nice_name||n.app.name} ${n.app.version||"unknown version"} and install ${n.candidate.package.version||"unknown version"}? Removal deletes the application's data and settings. The new installation may fail.`:`Install ${n.candidate.package.version||"unknown version"}? The device will make the final compatibility and signature checks.`}
                            </p>
                            ${this.renderAcapFindings({...n.candidate,...n.candidate.replacement})}
                            <div class="actions">
                              <axis-button
                                variant=${n.status==="installed"?"danger":"brand"}
                                .busy=${this.applications.applicationPending}
                                ?disabled=${!e||this.applications.applicationPending}
                                @click=${()=>this.applications.applyApplicationReplacement(t)}
                                >Confirm
                                ${n.status==="installed"?"remove and install":"install"}</axis-button
                              >
                              <axis-button
                                ?disabled=${this.applications.applicationPending}
                                @click=${()=>this.applications.updateRecovery={...n,confirming:!1}}
                                >Cancel</axis-button
                              >
                            </div>`:o` <p>
                              ${n.status==="installed"?"The device rejected this upgrade because the vendor IDs differ. Removing the existing application allows you to try installing this package instead.":"You can install the reviewed package now that the application is absent."}
                            </p>
                            <axis-button
                              variant=${n.status==="installed"?"danger":"brand"}
                              ?disabled=${!e||this.applications.applicationPending}
                              @click=${()=>this.applications.updateRecovery={...n,confirming:!0}}
                              >${n.status==="installed"?"Remove and install":"Install"}</axis-button
                            >`:p}
                `:s&&i?o`
                    ${this.renderPackageDetails(s.candidate)}
                    <p>
                      Change ${i.nice_name||i.name} from
                      ${i.version||"unknown version"} to
                      ${s.candidate.package.version||"unknown version"}
                      using ${s.candidate.package.filename}? An
                      interrupted or failed upgrade can remove both versions.
                      Signature status:
                      ${s.candidate.package.signature==="present_unverified"?"present, not verified":s.candidate.package.signature==="not_detected"?"not detected":"unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${s.candidate.warnings.length?o`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:p}
                    <div class="actions">
                      <axis-button
                        variant="brand"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!e||this.applications.applicationPending||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                        @click=${()=>this.applications.applyApplicationUpdate(t)}
                        >Confirm
                        ${s.candidate.downgrade?"downgrade":"update"}</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${()=>this.applications.backToUpdateVersions()}
                        >Back to versions</axis-button
                      >
                    </div>
                  `:r&&i?this.renderAcapCandidates(r.candidates,this.applications.expandedUpdates,!e||this.applications.applicationPending||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError,"update",c=>this.applications.updateConfirmation={app:i,candidate:c},()=>this.applications.expandedUpdates=!this.applications.expandedUpdates):o`<p>
                      Versions are no longer available. Close and refresh the
                      application list.
                    </p>`}
        `}
      ></axis-dialog>
    `}renderInstallationDialog(t,e){let i=new Map;for(let n of this.applications.installCandidates??[]){let r=n.package.name,c=i.get(r);c?c.push(n):i.set(r,[n])}let s=k([...i.entries()],([,n])=>n[0].package.friendly_name||n[0].package.name);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"installation-dialog"}
        .heading=${"Install application"}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${!!(this.applications.installDetail&&this.applications.installationOpen)}
        .preventDrops=${!0}
        @axis-close=${this.applications.closeInstallation.bind(this.applications)}
        @axis-cancel=${n=>this.applications.closeInstallation(n.detail)}
        .content=${o`
          <p>
            Choose a server package or upload an .eap file up to 1024 MB (1
            GiB). Administrator credentials are required.
          </p>
          <details>
            <summary>Device requirements</summary>
            <p>
              Hardware architecture:
              ${this.applications.applicationArchitecture}
            </p>
            <p>Supported SDKs: ${this.applications.applicationSdks}</p>
            <p>
              Unsigned applications:
              ${this.applications.applicationPolicy===null?this.applications.applicationPolicyError:this.applications.applicationPolicy?"Allowed":"Not allowed"}
            </p>
            <p>
              Signed packages may temporarily require approximately twice their
              size in available device RAM during installation.
            </p>
          </details>
          <h3>Available server packages</h3>
          ${this.applications.installCandidatesLoading?o`<p role="status">Checking server packages…</p>`:p}
          ${this.applications.installCandidatesError?o`<p class="error" role="alert">${this.applications.installCandidatesError}</p>`:p}
          ${this.applications.installCandidates?.length===0?o`<p>No new applications found in the server catalog.</p>`:p}
          <axis-button-list
            .eventContext=${this.host.eventContext}
            .label=${"Suggested applications"}
            .items=${(this.applications.installAppsExpanded?s:s.slice(0,5)).map(([n,r])=>{let c=r[0],d=c.package.friendly_name||n,l=d===n?n:`${d} (${n})`;return o`
                <li>
                  <axis-button
                    ?disabled=${!e||this.applications.applicationPending}
                    .expanded=${this.applications.installExpandedApp===n}
                    variant=${this.applications.installExpandedApp===n?"brand":"neutral"}
                    @click=${()=>{this.applications.installExpandedApp=this.applications.installExpandedApp===n?"":n,this.applications.installCandidatesExpanded=!1}}
                  >
                    <span class="application-info">
                      <span>${l}</span>
                      <span class="application-meta">
                        ${c.package.vendor||"Unknown vendor"} —
                        Version ${c.package.version||"Unknown"} —
                        Signature:
                        ${c.package.signature==="present_unverified"?"present, not verified":c.package.signature==="not_detected"?"not detected":"unknown"}
                      </span>
                      <span class="application-meta">
                        ${r.length}
                        ${r.length===1?"version":"versions"}
                        available
                      </span>
                      ${this.renderCandidateBadges(c)}
                    </span>
                  </axis-button>
                  ${this.applications.installExpandedApp===n?o`<section
                          class="install-versions"
                          aria-label=${`Versions of ${l}`}
                        >
                          <p>Choose a version of ${d}</p>
                          ${this.renderAcapCandidates(r,this.applications.installCandidatesExpanded,!e||this.applications.applicationPending,"install",g=>{this.applications.installDetail=g},()=>this.applications.installCandidatesExpanded=!this.applications.installCandidatesExpanded,this.applications.installCandidate)}
                        </section>`:p}
                </li>
              `})}
          ></axis-button-list>
          ${s.length>5?o`
                  <div class="actions">
                    <axis-button
                      ?disabled=${!e||this.applications.applicationPending}
                      @click=${()=>this.applications.installAppsExpanded=!this.applications.installAppsExpanded}
                      >${this.applications.installAppsExpanded?"Show fewer applications":`Show ${s.length-5} more ${s.length===6?"application":"applications"}`}</axis-button
                    >
                  </div>
                `:p}
          <h3>Choose a package file</h3>
          <div
            class="installation-drop"
            role="region"
            aria-label="Application package drop area"
            ?data-dragging=${this.applications.installationDragging}
            @dragover=${n=>{n.preventDefault(),!(!e||this.applications.applicationPending)&&n.dataTransfer?.types.includes("Files")&&(n.dataTransfer.dropEffect="copy",this.applications.installationDragging=!0)}}
            @dragleave=${n=>{(!(n.relatedTarget instanceof Node)||!n.currentTarget.contains(n.relatedTarget))&&(this.applications.installationDragging=!1)}}
            @drop=${n=>{if(n.preventDefault(),this.applications.installationDragging=!1,!(!e||this.applications.applicationPending)){if(!n.dataTransfer?.files.length){this.applications.installationFile=null,this.applications.installCandidate=null,this.applications.installationError="Drop one application package.";return}this.applications.selectInstallationFile(n.dataTransfer.files)}}}
          >
            <p>Drag and drop an application package here</p>
            <span>or</span>
            <axis-button
              class="choose-file"
              ?disabled=${!e||this.applications.applicationPending}
              .expanded=${this.applications.installAppsExpanded}
              @click=${()=>this.host.root().querySelector(".installation-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="installation-file"
              type="file"
              accept=".eap"
              hidden
              ?disabled=${!e||this.applications.applicationPending}
              @change=${n=>{let r=n.target;this.applications.selectInstallationFile(r.files),r.value=""}}
            />
          </div>
          <section
            class="installation-selection"
            aria-label="Selected application"
            tabindex="-1"
          >
            <h3>Selected application</h3>
            ${this.applications.installCandidate||this.applications.installationFile?o`
                    <p>New applications are not started automatically.</p>
                    ${this.applications.installationFile?o`<p>A matching application may be upgraded or downgraded. If an upgrade fails or is interrupted, both versions may be removed. A running application restarts after an upgrade.</p>`:p}
                  `:p}
            <p role="status">
              ${this.applications.installCandidate?o`<strong>Selected server package:</strong>
                      ${this.applications.installCandidate.package.friendly_name||this.applications.installCandidate.package.name},
                      ${this.applications.installCandidate.package.version||"unknown version"}
                      (${this.applications.installCandidate.package.filename})`:this.applications.installationFile?o`<strong>Selected:</strong>
                        ${this.applications.installationFile.name}`:"No application package selected."}
            </p>
            ${this.applications.installCandidate||this.applications.installationFile?o`
                    <p>
                      Source:
                      ${this.applications.installCandidate?"Server catalog":"Uploaded file"}
                    </p>
                    ${this.applications.installationFile?o`<p>Package metadata and compatibility have not been checked locally. The device validates the uploaded package.</p>`:p}
                    <axis-button
                      ?disabled=${!e||this.applications.applicationPending}
                      @click=${()=>{let n=this.applications.installCandidate?.package.filename;this.applications.installCandidate=null,this.applications.installationFile=null,this.applications.installationError="",M(this.host.updateComplete(),()=>this.host.root(),{selector:".installation-dialog axis-button[data-package-file]",attribute:"data-package-file",value:n,fallback:".installation-dialog .choose-file"})}}
                      >Change selection</axis-button
                    >
                  `:p}
            ${this.applications.installCandidate?o`
                    <p>
                      Signature:
                      ${this.applications.installCandidate.package.signature==="present_unverified"?"present, not verified":this.applications.installCandidate.package.signature==="not_detected"?"not detected":"unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${this.renderAcapFindings(this.applications.installCandidate)}
                    ${this.applications.installCandidate.warnings.length?o`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:p}
                  `:p}
          </section>
          ${this.applications.installationError?o`<p class="error" role="alert">
                  ${this.applications.installationError}
                </p>`:p}
          ${this.applications.applicationPending?o`<p role="status">Uploading and installing application…</p>`:p}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applications.applicationPending}
              ?disabled=${!e||this.applications.applicationPending||this.applications.installationFile===null&&this.applications.installCandidate===null}
              @click=${()=>this.applications.applyInstallation(t)}
              >Confirm installation</axis-button
            >
            <axis-button
              ?disabled=${this.applications.applicationPending}
              @click=${this.applications.closeInstallation.bind(this.applications)}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `}renderLicenseDialog(t,e){let i=this.applications.applications?.find(s=>s.name===this.applications.licenseAppName);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"license-dialog"}
        .heading=${"Manage licenses"}
        .closeDisabled=${this.applications.applicationPending}
        .preventDrops=${!0}
        @axis-close=${this.applications.closeLicense.bind(this.applications)}
        @axis-cancel=${s=>this.applications.closeLicense(s.detail)}
        .content=${o`
          <p>
            Choose an application and a license file up to 1 MiB. Administrator
            credentials are required. Uploading a license may replace an
            existing key.
          </p>
          <label>
            Application
            <select
              aria-label="Application"
              .value=${this.applications.licenseAppName}
              ?disabled=${!e||this.applications.applicationPending}
              @change=${s=>{this.applications.licenseAppName=s.currentTarget.value,this.applications.licenseSelection=null}}
            >
              <option value="">Select an application</option>
              ${this.applications.applications?.map(s=>o`<option value=${s.name}>${s.nice_name||s.name} (${s.name})</option>`)}
            </select>
          </label>
          ${i?o`<p>License status: ${i.license_status}</p>`:p}
          ${i&&(i.license_status==="Valid"||i.license_status==="Invalid")?this.applications.licenseSelection===i?o`<p>
                      Remove the license for ${i.nice_name||i.name}?
                    </p>
                    <div class="actions">
                      <axis-button
                        variant="danger"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!e||this.applications.applicationPending}
                        @click=${()=>this.applications.applyLicense(t)}
                        >Confirm license removal</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${()=>this.applications.licenseSelection=null}
                        >Cancel removal</axis-button
                      >
                    </div>`:o`<axis-button
                    variant="danger"
                    ?disabled=${!e||this.applications.applicationPending}
                    @click=${()=>this.applications.licenseSelection=i}
                    >Remove license</axis-button
                  >`:p}
          <div
            class="installation-drop"
            role="region"
            aria-label="License file drop area"
            ?data-dragging=${this.applications.licenseDragging}
            @dragover=${s=>{s.preventDefault(),!(!e||this.applications.applicationPending||this.applications.licenseSelection)&&s.dataTransfer?.types.includes("Files")&&(s.dataTransfer.dropEffect="copy",this.applications.licenseDragging=!0)}}
            @dragleave=${s=>{(!(s.relatedTarget instanceof Node)||!s.currentTarget.contains(s.relatedTarget))&&(this.applications.licenseDragging=!1)}}
            @drop=${s=>{if(s.preventDefault(),this.applications.licenseDragging=!1,!(!e||this.applications.applicationPending||this.applications.licenseSelection)){if(!s.dataTransfer?.files.length){this.applications.licenseFile=null,this.applications.licenseError="Drop one license file.";return}this.applications.selectLicenseFile(s.dataTransfer.files)}}}
          >
            <p>Drag and drop a license file here</p>
            <span>or</span>
            <axis-button
              ?disabled=${!e||this.applications.applicationPending||this.applications.licenseSelection!==null}
              @click=${()=>this.host.root().querySelector(".license-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="license-file"
              type="file"
              accept=".xml"
              hidden
              ?disabled=${!e||this.applications.applicationPending||this.applications.licenseSelection!==null}
              @change=${s=>{let n=s.target;this.applications.selectLicenseFile(n.files),n.value=""}}
            />
            ${this.applications.licenseFile?o`<p>Selected: ${this.applications.licenseFile.name}</p>`:p}
          </div>
          ${this.applications.licenseError?o`<p class="error" role="alert">${this.applications.licenseError}</p>`:p}
          ${this.applications.applicationPending?o`<p role="status">${this.applications.licenseSelection?"Removing license\u2026":"Uploading license file\u2026"}</p>`:p}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applications.applicationPending}
              ?disabled=${!e||this.applications.applicationPending||this.applications.licenseSelection!==null||!this.applications.licenseAppName||this.applications.licenseFile===null}
              @click=${()=>this.applications.uploadLicense(t)}
              >Confirm license upload</axis-button
            >
            <axis-button
              ?disabled=${this.applications.applicationPending}
              @click=${this.applications.closeLicense.bind(this.applications)}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `}};function es(a){return o`
    <axis-dialog
      class="server-settings-group"
      .eventContext=${a}
      .dialogClass=${"server-settings-group-dialog"}
      .heading=${a.state.group??"Server settings"}
      .closeDisabled=${a.state.pending}
      @axis-close=${a.closeServerSettingsGroup}
      @axis-cancel=${a.closeServerSettingsGroup}
      .content=${a.state.group?fn(a):p}
    ></axis-dialog>
  `}function ts(a){return o`
    ${a.state.error&&!a.state.group?o`<p role="alert">${a.state.error}</p>`:p}
    ${a.state.pending&&!a.state.settings?o`<p role="status">Loading server settings…</p>`:p}
    <axis-button-list
      .eventContext=${a}
      .label=${"Server settings"}
      .items=${k(["Discovery network interfaces","ACAP packages","Firmware images","Online firmware checks","Saved device-view data"],t=>t).map(t=>o`
          <li>
            <axis-button
              class="server-setting-trigger"
              ?disabled=${!a.state.settings||a.state.pending}
              @click=${()=>a.openServerSettingsGroup(t)}
              >${t}</axis-button
            >
          </li>
        `)}
    ></axis-button-list>
  `}function fn(a){let t=a.state.settings;return o`
    <axis-card>
      ${a.state.error?o`<p class="error" role="alert">${a.state.error}</p>`:p}
      ${t?o`
              <form @submit=${a.saveServerSettings}>
                ${a.state.group==="Online firmware checks"?o`
                        <p>
                          Look for published firmware on the public Axis
                          repositories. Images are not downloaded or installed.
                        </p>
                        <label
                          ><input
                            type="checkbox"
                            .checked=${a.state.firmwareDaily}
                            ?disabled=${a.state.pending}
                            @change=${e=>a.update({firmwareDaily:e.target.checked})}
                          />Check automatically once daily</label
                        >
                      `:p}
                ${a.state.group==="Discovery network interfaces"?o`
                        <p>Changes apply to the next web discovery scan.</p>
                        <fieldset
                          class="server-interfaces"
                          ?disabled=${a.state.pending}
                        >
                          <label>
                            <input
                              type="radio"
                              name="mode"
                              .checked=${a.state.automatic}
                              @change=${()=>a.update({automatic:!0})}
                            />
                            Use all interfaces automatically
                          </label>
                          <label>
                            <input
                              type="radio"
                              name="mode"
                              .checked=${!a.state.automatic}
                              @change=${()=>a.update({automatic:!1})}
                            />
                            Use selected interfaces
                          </label>
                          ${t.interfaces.map(e=>o`
                              <label>
                                <input
                                  type="checkbox"
                                  .checked=${a.state.selection.includes(e.name)}
                                  ?disabled=${a.state.automatic}
                                  @change=${i=>{let s=i.target.checked;a.update({selection:s?[...a.state.selection,e.name]:a.state.selection.filter(n=>n!==e.name)})}}
                                />
                                <span>
                                  ${e.label}${e.label!==e.name?` (${e.name})`:""}
                                  <span class="server-interface-detail">
                                    —
                                    ${e.up===!1?"Down":e.up===null?"Unavailable":e.addresses.join(", ")||"No IPv4 address"}
                                  </span>
                                </span>
                              </label>
                            `)}
                        </fieldset>
                      `:p}
                ${a.state.group==="ACAP packages"||a.state.group==="Firmware images"?o`
                        <h3>
                          ${a.state.group==="ACAP packages"?"ACAP package folder":"Firmware image folder"}
                        </h3>
                        <p>
                          Browse or enter an absolute folder path on the server.
                          Files are scanned automatically; updates always
                          require confirmation.
                        </p>
                        <label>
                          Server folder
                          <input
                            type="text"
                            .value=${a.state.folder}
                            ?disabled=${a.state.pending}
                            @input=${e=>{a.update({folder:e.currentTarget.value})}}
                          />
                        </label>
                        <axis-button
                          type="button"
                          ?disabled=${a.state.pending||a.state.folderBrowserOpen}
                          @click=${()=>a.browseFolders(a.state.folder.trim()||null)}
                          >Browse folders</axis-button
                        >
                        ${a.state.folderBrowserOpen?o`
                                <section
                                  class="folder-browser"
                                  aria-label="Browse server folders"
                                >
                                  <h4>Browse server folders</h4>
                                  ${a.state.folderBrowser?o`<p>Current folder: ${a.state.folderBrowser.path}</p>`:p}
                                  ${a.state.folderBrowserPending?o`<p role="status">Loading folders…</p>`:p}
                                  ${a.state.folderBrowserError?o`<p class="error" role="alert">${a.state.folderBrowserError}</p>`:p}
                                  <div class="actions">
                                    <axis-button
                                      type="button"
                                      ?disabled=${a.state.folderBrowserPending}
                                      @click=${()=>a.browseFolders(null)}
                                      >Home</axis-button
                                    >
                                    <axis-button
                                      type="button"
                                      ?disabled=${a.state.folderBrowserPending||!a.state.folderBrowser?.parent}
                                      @click=${()=>a.state.folderBrowser?.parent&&a.browseFolders(a.state.folderBrowser.parent)}
                                      >Parent folder</axis-button
                                    >
                                  </div>
                                  <div class="folder-list">
                                    ${k(a.state.folderBrowser?.directories??[],e=>e.name).map(e=>o`
                                        <axis-button
                                          type="button"
                                          ?disabled=${a.state.folderBrowserPending}
                                          @click=${()=>a.browseFolders(e.path)}
                                          >Open ${e.name}</axis-button
                                        >
                                      `)}
                                  </div>
                                  ${a.state.folderBrowser&&!a.state.folderBrowserPending&&!a.state.folderBrowser.directories.length?o`<p>No subfolders.</p>`:p}
                                  <div class="actions">
                                    <axis-button
                                      type="button"
                                      variant="brand"
                                      ?disabled=${a.state.folderBrowserPending||!a.state.folderBrowser}
                                      @click=${()=>{a.state.folderBrowser&&a.update({folder:a.state.folderBrowser.path}),a.closeFolderBrowser()}}
                                      >Select this folder</axis-button
                                    >
                                    <axis-button
                                      type="button"
                                      @click=${a.closeFolderBrowser}
                                      >Cancel browsing</axis-button
                                    >
                                  </div>
                                </section>
                              `:p}
                        ${a.state.group==="ACAP packages"&&t.acap_folder?o`
                                <p>Catalog for ${t.acap_folder}</p>
                                <axis-button
                                  type="button"
                                  ?disabled=${a.state.pending}
                                  @click=${()=>a.loadAcapCatalog(!0)}
                                  >Scan ACAP folder</axis-button
                                >
                                ${a.state.catalogError?o`<p role="alert">${a.state.catalogError}</p>`:p}
                                ${a.state.catalog?.errors.map(e=>o`<p role="alert">${e.filename}: ${e.message}</p>`)}
                                ${a.state.catalog?o`<p>
                                          ${a.state.catalog.packages.length}
                                          packages found.
                                        </p>
                                        ${a.state.catalog.packages.map(e=>o`<p>
                                              ${e.friendly_name||e.name||e.filename}
                                              (${e.name||"Unknown"}),
                                              version
                                              ${e.version||"Unknown"},
                                              architecture
                                              ${e.architecture||"Unknown"},
                                              vendor
                                              ${e.vendor||"Unknown"},
                                              vendor ID
                                              ${e.vendor_id||"Unknown"},
                                              SDK ${e.sdk||"Unknown"}, size
                                              ${e.size} bytes, AXIS OS
                                              ${e.os_ranges.length?e.os_ranges.map(([i,s])=>`${i||"?"}\u2013${s||"?"}`).join(", "):"Unknown"},
                                              signature
                                              ${e.signature==="present_unverified"?"present, not verified":e.signature==="not_detected"?"not detected":"unknown"}.
                                              The device must verify the
                                              signature, vendor ID, and other
                                              installation requirements.
                                            </p>`)}`:p}
                              `:p}
                        ${a.state.group==="Firmware images"&&t.firmware_folder?o`
                                <p>Catalog for ${t.firmware_folder}</p>
                                <p>
                                  Matches and image metadata are unverified. The
                                  device must validate the firmware.
                                </p>
                                <axis-button
                                  type="button"
                                  ?disabled=${a.state.pending}
                                  @click=${()=>a.loadFirmwareCatalog(!0)}
                                  >Scan firmware folder</axis-button
                                >
                                ${a.state.firmwareCatalogError?o`<p role="alert">${a.state.firmwareCatalogError}</p>`:p}
                                ${a.state.firmwareCatalog?.errors.map(e=>o`<p role="alert">${e.filename}: ${e.message}</p>`)}
                                ${a.state.firmwareCatalog?o`<p>
                                          ${a.state.firmwareCatalog.images.length}
                                          images found.
                                        </p>
                                        ${a.state.firmwareCatalog.images.map(e=>o`<p>${e.filename} — version ${e.version||"Unknown"}; metadata source: ${e.source}. Signature not verified.</p>`)} `:p}
                              `:p}
                      `:p}
                ${a.state.group==="Saved device-view data"?o`
                        <p>
                          Clear persisted view data for all devices. This does
                          not remove saved devices, credentials, or ACAP package
                          files. Views already open may keep their in-memory
                          content.
                        </p>
                        ${a.state.cacheClearSucceeded?o`<p role="status">
                                Saved device-view data has been cleared.
                              </p>`:p}
                        ${a.state.cacheClearConfirming?o`
                                <p role="status">
                                  Clear all saved device-view data? This cannot
                                  be undone.
                                </p>
                                <div class="actions">
                                  <axis-button
                                    type="button"
                                    variant="danger"
                                    .busy=${a.state.pending}
                                    ?disabled=${a.state.pending}
                                    @click=${a.clearCachedData}
                                    >Confirm clear cached data</axis-button
                                  >
                                  <axis-button
                                    type="button"
                                    ?disabled=${a.state.pending}
                                    @click=${()=>a.update({cacheClearConfirming:!1})}
                                    >Keep cached data</axis-button
                                  >
                                </div>
                              `:o`
                                <axis-button
                                  type="button"
                                  variant="danger"
                                  ?disabled=${a.state.pending}
                                  @click=${()=>{a.update({cacheClearSucceeded:!1}),a.update({error:""}),a.update({cacheClearConfirming:!0})}}
                                  >Clear cached data</axis-button
                                >
                              `}
                      `:p}
                <div class="actions">
                  ${a.state.group!=="Saved device-view data"?o`
                          <axis-button
                            type="submit"
                            variant="brand"
                            .busy=${a.state.pending}
                            ?disabled=${a.state.pending||a.state.folderBrowserOpen}
                            >Save settings</axis-button
                          >
                        `:p}
                  <axis-button
                    type="button"
                    ?disabled=${a.state.pending}
                    @click=${a.closeServerSettingsGroup}
                    >${a.state.group==="Saved device-view data"?"Done":"Cancel"}</axis-button
                  >
                </div>
              </form>
            `:p}
    </axis-card>
  `}function ht(a){return a==="applications"?"Applications":a==="api_discovery"?"APIs":a==="basic_device_info"?"Health":null}function ie(a){return a==="mdnssd"?"mDNS-SD":a==="basic-device-info"?"Basic Device Info":a.split(/[-_.]+/).filter(Boolean).map(t=>t.charAt(0).toUpperCase()+t.slice(1)).join(" ")||a}function gt(a,t){if(a==="basic_device_info")return{title:"Basic Device Info",description:"Device information",source:"CGI"};if(a==="device_configuration.basic_device_info")return{title:"Basic Device Info configuration",description:"Anonymous access (read-only)",source:"Device Configuration"};if(a==="device_configuration.mdnssd")return{title:"mDNS-SD",source:"Device Configuration"};if(a==="device_configuration")return{title:"Device Configuration APIs"};if(t||a.startsWith("device_configuration.")){let e=t||a.slice(21);return{title:ie(e)||a,source:"Device Configuration"}}return{title:a}}function Ee(a){if(!a||typeof a!="object"||!("status"in a)||!("versions"in a)||!Array.isArray(a.versions)||!a.versions.every(e=>typeof e=="string")||!a.status||typeof a.status!="object")return!1;let t=a.status;return typeof t.active_firmware_version=="string"&&(t.active_firmware_part===null||typeof t.active_firmware_part=="string")&&["inactive_firmware_version","pending_commit","last_upgrade_at"].every(e=>t[e]===null||typeof t[e]=="string")&&(t.is_committed===null||typeof t.is_committed=="boolean")&&(t.time_to_rollback===null||typeof t.time_to_rollback=="number")}function si(a){if(!a||typeof a!="object"||!("0"in a))return null;let t=a[0];return!t||typeof t!="object"||!("enabled"in t)||!("friendly_name"in t)||typeof t.enabled!="boolean"||typeof t.friendly_name!="string"?null:{enabled:t.enabled,friendly_name:t.friendly_name}}function Le(a){return String(Number(a.toFixed(2)))}var Pe=[{key:"direction",label:"Direction",options:["input","output"]},{key:"usage",label:"Usage"},{key:"input_name",label:"Input name"},{key:"input_trigger",label:"Input trigger condition",options:["open","closed"]},{key:"output_name",label:"Output name"},{key:"output_active",label:"Active output condition",options:["open","closed"]},{key:"output_button",label:"Output button",options:["none","pulse","actinact"]},{key:"output_delay_time",label:"Output delay (seconds)",integer:!0},{key:"output_mode",label:"Output mode",options:["monostable","bistable"]},{key:"output_pulse_time",label:"Output pulse time",integer:!0}],ni=[{key:"name",label:"Name"},{key:"usage",label:"Usage"},{key:"direction",label:"Direction",options:["input","output"]},{key:"normal_state",label:"Normal circuit state",options:["open","closed"]}];function ft(a){return Object.fromEntries(Object.entries(a.values).filter(([t,e])=>e!==a.previous[t]))}function ri(a){return Object.entries(ft(a)).every(([t,e])=>{let i=(a.managedPrevious?ni:Pe).find(s=>s.key===t);return!!i&&Object.hasOwn(a.previous,t)&&(a.configurable||t!=="direction"&&(a.managedPrevious||t!=="usage"))&&(!i.options||i.options.includes(e))&&(!("integer"in i)||!i.integer||/^-?\d+$/.test(e))})}var ut=class{constructor(t,e,i,s=()=>[]){this.connection=t;this.views=e;this.host=i;this.firmwareMatches=s;this.portActionGeneration=0;this.firmwareActionGeneration=0;this.configurationResourceGeneration=0;this.mdnsScanGeneration=0;this.state={selected:null,detailsOpen:!1,eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,showDiscoveryApis:!0,showConfigurationApis:!0,configurationSearch:"",configurationRaw:!1,configurationApiRaw:!1,configurationResource:null,restartConfirming:!1,restartPending:!1,restartMessage:"",restartFailed:!1,mdnsEdit:null,mdnsPending:!1,mdnsMessage:"",mdnsFailed:!1,mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanPending:!1,mdnsScanSerial:null,mdnsScanError:"",mdnsScanResults:null,pirEdit:null,pirPending:!1,pirMessage:"",pirFailed:!1,portEdit:null,portPending:!1,portMessage:"",portFailed:!1,firmwarePending:!1,firmwareConfirm:null,firmwareMessage:"",firmwareFailed:!1,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default"};this.openFirmwareUpgrade=()=>{this.update({firmwareUpgradeOpen:!0,firmwareConfirm:null,firmwareMessage:"",firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDragging:!1})};this.closeFirmwareUpgrade=()=>{this.state.firmwarePending||(this.update({firmwareUpgradeOpen:!1,firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareDragging:!1}),this.host.updateComplete().then(()=>this.host.root().querySelector(".firmware-upgrade-trigger")?.focus()))};this.openEvent=t=>{this.update({eventTopic:t})};this.closeEvent=()=>{let t=this.state.eventTopic;this.update({eventTopic:null}),M(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-event-topic]",attribute:"data-event-topic",value:t,fallback:"axis-dialog.interface-details axis-button"})};this.openConfigurationApi=t=>{this.configurationResourceGeneration++,this.update({configurationApi:t,configurationApiRaw:!1,configurationResource:null})};this.openConfigurationApiFromPage=t=>{this.openConfigurationApi(t),this.update({configurationApiPage:!0})};this.closeConfigurationApi=()=>{let t=this.state.configurationApi,e=this.state.configurationApiPage;this.configurationResourceGeneration++,this.update({configurationApi:null,configurationApiPage:!1,configurationApiRaw:!1,configurationResource:null}),M(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-configuration-api]",attribute:"data-configuration-api",value:t,fallback:e?".api-source-filters input":"axis-dialog.interface-details axis-button"})};this.show=async(t,e,i=!1)=>{let s=ht(e);if(s){let c=s==="Applications"?this.host.openApplications(t):this.host.showView(t,s,i);return this.host.updateComplete().then(()=>this.host.root().querySelector(".device-views axis-button.active")?.focus()),c}let n=i||this.state.detailsOpen&&this.state.selected===e;this.host.state.selected=t,this.host.state.deviceView=this.host.state.deviceView==="APIs"?"APIs":"Interfaces",this.update({selected:e,detailsOpen:!0});let r=this.readKey(e);if(!(!n&&this.views.pending(t,r))){if(!n&&(this.views.data(t).interfaceResults?.has(e)||this.views.resultRefresh(t,e)?.error)){this.host.state.error="";return}this.host.state.error="",await this.read(t,e)}};this.cancelMdns=()=>{let t=this.state.mdnsEdit,e=t&&t.values.enabled!==t.previous.enabled?"enabled":"friendly_name";this.update({mdnsEdit:null,mdnsMessage:""}),this.host.updateComplete().then(()=>this.host.root().querySelector(`[data-mdns-field="${e}"]`)?.focus())};this.close=()=>{let t=this.state.selected;this.hide(),M(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-interface]",attribute:"data-interface",value:t})};this.restart=async t=>{if(!(this.state.restartPending||!this.state.restartConfirming)){this.update({restartPending:!0,restartMessage:""}),this.host.state.loading=null;try{await Ji(this.connection,t.serial),this.update({restartMessage:"Restart requested.",restartFailed:!1})}catch(e){this.update({restartMessage:e.message,restartFailed:!0})}finally{this.host.invalidate(t.serial),this.update({selected:null,restartConfirming:!1,restartPending:!1})}}};this.firmwareWrite=async t=>{let e=this.state.firmwareConfirm,i=this.views.data(t).interfaceResults?.get("firmware_management");if(!e||this.state.firmwarePending||!Ee(i)||e==="upgrade"&&i.status.is_committed===!1||this.views.resultStatus(t,"firmware_management")!=="fresh")return;let s={active_firmware_version:i.status.active_firmware_version,active_firmware_part:i.status.active_firmware_part,inactive_firmware_version:i.status.inactive_firmware_version,is_committed:i.status.is_committed,pending_commit:i.status.pending_commit,last_upgrade_at:i.status.last_upgrade_at},n=this.state.firmwareFile,r=this.state.firmwareImage,c=this.firmwareActionGeneration;if(e==="upgrade"&&(!r&&(!n||!n.name.toLowerCase().endsWith(".bin")||!n.size||n.size>1024*1024*1024)||!/^(default|never|[0-9]+)$/.test(this.state.firmwareRollback))){this.update({firmwareFileError:"Choose a non-empty .bin file up to 1 GiB and a valid rollback value."});return}this.update({firmwarePending:!0,firmwareMessage:""});try{if(e==="upgrade"&&(n||r)){let d={previous:s,factory_default_mode:this.state.firmwareMode,auto_commit:this.state.firmwareCommit,auto_rollback:this.state.firmwareRollback};r?await this.connection.upgradeCatalogFirmware(t,r,d):n&&await this.connection.upgradeFirmware(t,n,d)}else e!=="upgrade"&&await Qi(this.connection,t,e,s,this.state.firmwareMode==="hard"?"hard":"soft");c===this.firmwareActionGeneration&&this.update({firmwareMessage:"Firmware operation requested. Check the device status after it reconnects.",firmwareFailed:!1})}catch(d){c===this.firmwareActionGeneration&&this.update({firmwareMessage:d.message,firmwareFailed:!0})}finally{this.host.invalidate(t,!0),this.views.invalidateResult(t,"firmware_management"),this.update({firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwarePending:!1,firmwareUpgradeOpen:!1,firmwareDragging:!1}),await this.read(t,"firmware_management"),e==="upgrade"&&this.host.updateComplete().then(()=>this.host.root().querySelector(".firmware-upgrade-trigger")?.focus())}}}update(t){(t.detailsOpen===!1||"selected"in t&&t.selected!==this.state.selected)&&(this.state.eventTopic=null,this.state.eventSearch="",this.state.configurationApi=null,this.state.configurationApiPage=!1,this.state.configurationSearch="",this.state.configurationRaw=!1,this.state.configurationApiRaw=!1,this.state.configurationResource=null,this.configurationResourceGeneration++,this.state.mdnsEdit=null,this.state.mdnsMessage="",this.state.mdnsScanServices="",this.state.mdnsScanSeconds="5",this.state.mdnsScanConfirming=!1,this.state.mdnsScanError="",this.state.mdnsScanResults=null,this.mdnsScanGeneration++,this.state.pirEdit=null,this.state.pirMessage="",this.state.portEdit=null,this.state.portMessage="",this.state.firmwareConfirm=null,this.state.firmwareFile=null,this.state.firmwareImage=null,this.state.firmwareFileError="",this.state.firmwareUpgradeOpen=!1,this.state.firmwareDragging=!1,this.state.firmwareMessage="",this.firmwareActionGeneration++,this.portActionGeneration++),Object.assign(this.state,t),this.host.syncLoading(),this.host.requestUpdate()}readKey(t){return`interface:${t}`}hide(){this.update({detailsOpen:!1})}reset(){this.update({selected:null,detailsOpen:!1,restartConfirming:!1,restartMessage:""})}syncDialog(t){let e=!!(t&&this.state.detailsOpen&&this.state.selected&&(this.host.state.deviceView==="Interfaces"||this.host.state.deviceView==="APIs"));this.host.root().querySelector("axis-dialog.interface-details")?.syncOpen(e),this.host.root().querySelector("axis-dialog.event-instance-details")?.syncOpen(e&&this.state.selected==="event_instances"&&this.state.eventTopic!==null),this.host.root().querySelector("axis-dialog.configuration-api-details")?.syncOpen(!!(t&&this.state.configurationApi!==null&&(e&&this.state.selected==="device_configuration"||this.host.state.deviceView==="APIs"&&this.state.configurationApiPage))),this.host.root().querySelector("axis-dialog.firmware-upgrade")?.syncOpen(e&&this.state.selected==="firmware_management"&&this.state.firmwareUpgradeOpen)}selectFirmwareFile(t){if(!t||t.length===0||this.state.firmwarePending)return;let e=t[0];if(t.length!==1||!e.name.toLowerCase().endsWith(".bin")||e.size===0||e.size>1024*1024*1024){this.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Choose one non-empty .bin file up to 1024 MB (1 GiB)."});return}this.update({firmwareFile:e,firmwareImage:null,firmwareFileError:""})}refreshConfigurationCatalog(t){return this.read(t,"device_configuration")}async readConfigurationResource(t,e,i,s){let n=++this.configurationResourceGeneration;this.update({configurationResource:{kind:s,pending:!0}});try{let r=await Xi(this.connection,t,e,i,s);n===this.configurationResourceGeneration&&this.update({configurationResource:{kind:s,pending:!1,result:r}})}catch(r){n===this.configurationResourceGeneration&&this.update({configurationResource:{kind:s,pending:!1,error:r.message}})}}async read(t,e){let i,s="";await this.views.read(t,this.readKey(e),async()=>{let n=e==="firmware_management"?await Zi(this.connection,t):await Gi(this.connection,t,e);if(e==="port_cgi"&&n!==null&&typeof n=="object"&&!Array.isArray(n)&&Object.values(n).some(r=>r!==null&&typeof r=="object"&&"direction"in r&&r.direction==="output"))try{let r=await aa(this.connection,t);if(r===null||typeof r!="object"||Array.isArray(r)||Object.values(r).some(c=>typeof c!="boolean"))throw new Error("Invalid output state response.");i=r}catch(r){s=r.message}else e==="port_cgi"&&(i={});return n},n=>{let r=new Map(this.views.data(t).interfaceResults);r.set(e,n),this.views.setData(t,{...this.views.data(t),interfaceResults:r,...e==="port_cgi"?{portStates:i,portStateError:s}:{}})},()=>this.host.exists(t))}changeMdns(t,e,i){let s=this.state.mdnsEdit?.serial===t?this.state.mdnsEdit:null,n=s?.previous??{...e},r={...s?.values??n,[i.field]:i.value};this.update({mdnsEdit:r.enabled===n.enabled&&r.friendly_name===n.friendly_name?null:{serial:t,previous:n,values:r,conflict:!1},mdnsMessage:""})}async saveMdns(t){let e=this.state.mdnsEdit,i="device_configuration.mdnssd";if(!(!e||e.conflict||e.values[t]===e.previous[t]||this.state.mdnsPending)){if(this.views.resultStatus(e.serial,i)!=="fresh"){this.update({mdnsMessage:"Refresh mDNS-SD settings before saving.",mdnsFailed:!0});return}this.update({mdnsPending:!0,mdnsMessage:""});try{await ta(this.connection,e.serial,t,e.previous,e.values[t]),this.state.mdnsEdit===e&&this.update({mdnsMessage:"mDNS-SD change accepted.",mdnsFailed:!1})}catch(s){this.state.mdnsEdit===e&&this.update({mdnsMessage:s.message,mdnsFailed:!0})}finally{if(this.views.invalidateResult(e.serial,i),await this.read(e.serial,i),this.state.mdnsEdit===e){let s=t==="enabled"?"friendly_name":"enabled",n=e.values[s]!==e.previous[s],r=si(this.views.data(e.serial).interfaceResults?.get(i));n?r&&this.views.resultStatus(e.serial,i)==="fresh"&&r[s]===e.previous[s]?this.update({mdnsEdit:{serial:e.serial,previous:{...r},values:{...r,[s]:e.values[s]},conflict:!1}}):this.update({mdnsEdit:{...e,values:r?{...r,[s]:e.values[s]}:e.values,conflict:!0},mdnsMessage:`${this.state.mdnsFailed?`${this.state.mdnsMessage} `:""}Another unsaved change needs review. Discard it and review the current settings before editing again.`,mdnsFailed:!0}):this.update({mdnsEdit:null})}this.update({mdnsPending:!1})}}}async scanMdns(t){let e=Number(this.state.mdnsScanSeconds);if(this.state.mdnsScanPending||!this.state.mdnsScanConfirming||!/^\d+$/.test(this.state.mdnsScanSeconds)||!Number.isInteger(e)||e<1||e>15)return;let i=this.state.mdnsScanServices.split(",").map(n=>n.trim()).filter(Boolean),s=++this.mdnsScanGeneration;this.update({mdnsScanPending:!0,mdnsScanSerial:t,mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null});try{let n=await Yi(this.connection,t,i,e);s===this.mdnsScanGeneration&&this.update({mdnsScanResults:n})}catch(n){s===this.mdnsScanGeneration&&this.update({mdnsScanError:n.message})}finally{this.update({mdnsScanPending:!1,mdnsScanSerial:null})}}editPir(t,e,i){this.update({pirEdit:{serial:t,id:e,previous:i,value:Le(i)},pirMessage:""}),this.host.updateComplete().then(()=>this.host.root().querySelector("[data-pir-slider]")?.focus())}cancelPir(){let t=this.state.pirEdit?.id;this.update({pirEdit:null,pirMessage:""}),M(this.host.updateComplete(),()=>this.host.root(),{selector:"[data-pir-edit]",attribute:"data-pir-edit",value:t})}changePir(t,e=!1){this.state.pirEdit&&(this.state.pirEdit.value=t,this.update({pirMessage:e?"Sensitivity rounded to two decimal places.":"",pirFailed:!1}))}async savePir(){let t=this.state.pirEdit;if(!t||this.state.pirPending)return;let e=Number(t.value);if(!t.value.trim()||!Number.isFinite(e)||e<0||e>1){this.update({pirMessage:"Enter a sensitivity from 0 to 1.",pirFailed:!0});return}if(this.views.resultStatus(t.serial,"pir_sensor_configuration")!=="fresh"){this.update({pirMessage:"Refresh the sensor before saving.",pirFailed:!0});return}this.update({pirPending:!0,pirMessage:""});try{await ea(this.connection,t.serial,Number(t.id),t.previous,e),this.state.pirEdit===t&&this.update({pirEdit:null,pirMessage:"Sensitivity change accepted. The device may round the value.",pirFailed:!1})}catch(i){this.state.pirEdit===t&&this.update({pirEdit:null,pirMessage:i.message,pirFailed:!0})}finally{this.views.invalidateResult(t.serial,"pir_sensor_configuration"),await this.read(t.serial,"pir_sensor_configuration"),this.update({pirPending:!1})}}editPort(t,e,i,s,n){this.update({portEdit:{serial:t,id:e,configurable:i,previous:{...s},values:{...s},managedPrevious:n},portMessage:""}),this.host.updateComplete().then(()=>this.host.root().querySelector("[data-port-field]")?.focus())}cancelPort(){let t=this.state.portEdit?.id;this.update({portEdit:null,portMessage:""}),M(this.host.updateComplete(),()=>this.host.root(),{selector:"[data-port-edit]",attribute:"data-port-edit",value:t})}changePort(t,e){this.state.portEdit&&(this.state.portEdit.values[t]=e,this.update({portMessage:"",portFailed:!1}))}async savePort(){let t=this.state.portEdit;if(!t||this.state.portPending)return;let e=ft(t);if(!Object.keys(e).length||!ri(t)){this.update({portMessage:"Enter valid port settings.",portFailed:!0});return}let i=t.managedPrevious?"io_port_management":"port_cgi";if(this.views.resultStatus(t.serial,i)!=="fresh"){this.update({portMessage:"Refresh the port before saving.",portFailed:!0});return}this.update({portPending:!0,portMessage:""});try{t.managedPrevious?await zt(this.connection,t.serial,t.id,t.managedPrevious,e):await ia(this.connection,t.serial,t.id,t.previous,t.configurable,e),this.state.portEdit===t&&this.update({portEdit:null,portMessage:"Port configuration change accepted.",portFailed:!1})}catch(s){this.state.portEdit===t&&this.update({portEdit:null,portMessage:s.message,portFailed:!0})}finally{this.views.invalidateResult(t.serial,i),await this.read(t.serial,i),this.update({portPending:!1})}}async togglePort(t,e,i){if(this.state.portPending||this.state.portEdit||this.views.resultStatus(t,"port_cgi")!=="fresh"||this.views.data(t).portStates?.[e]!==i)return;let s=++this.portActionGeneration;this.update({portPending:!0,portMessage:""});try{await sa(this.connection,t,e,i),this.portActionGeneration===s&&this.update({portMessage:"Output change accepted.",portFailed:!1})}catch(n){this.portActionGeneration===s&&this.update({portMessage:n.message,portFailed:!0})}finally{this.views.invalidateResult(t,"port_cgi"),await this.read(t,"port_cgi"),this.update({portPending:!1})}}async toggleManagedPort(t,e,i){if(this.state.portPending||this.state.portEdit||this.views.resultStatus(t,"io_port_management")!=="fresh"||i.readonly||i.direction!=="output"||!["open","closed"].includes(i.state)||!["open","closed"].includes(i.normal_state))return;let s=++this.portActionGeneration;this.update({portPending:!0,portMessage:""});try{await zt(this.connection,t,e,i,{state:i.state==="open"?"closed":"open"}),this.portActionGeneration===s&&this.update({portMessage:"Output change accepted.",portFailed:!1})}catch(n){this.portActionGeneration===s&&this.update({portMessage:n.message,portFailed:!0})}finally{this.views.invalidateResult(t,"io_port_management"),await this.read(t,"io_port_management"),this.update({portPending:!1})}}};function mn(a){if(a&&typeof a=="object"&&!Array.isArray(a)){if("topic_base"in a&&typeof a.topic_base=="string"&&a.topic_base&&a.topic_base!=="unknown")return a.topic_base;if("topic"in a&&typeof a.topic=="string"&&a.topic)return a.topic}return"Unknown topic"}var is=1e3;function U(a,t){return a&&typeof a=="object"&&!Array.isArray(a)?a[t]:void 0}function ae(a){return typeof a=="string"||typeof a=="number"?String(a):""}function as(a){return a.charAt(0).toLocaleUpperCase()+a.slice(1)}function vn(a){let t=ae(U(a,"source")),e=ae(U(a,"id"));return e?`${t?as(t):"Source"} ${e}`:t?as(t):"No source"}function wn(a){let t=U(a,"library"),e=U(t,"support");if(e==="unsupported")return{support:e,reading:"Not supported by the library"};if(e==="filtered")return{support:e,reading:"Filtered by the library"};if(e!=="supported")return{support:"",reading:""};let i=U(t,"active");if(typeof i!="boolean")return{support:e,reading:"Library reading hidden"};let s=U(t,"rule")==="topic"?"topic mapping":"from value";return{support:e,reading:`Library: ${i?"active":"inactive"} (${s})`}}function ss(a){switch(a){case"supported":return"Supported: the library passes these events to subscribers whose topic filters match, such as the Home Assistant integration.";case"unsupported":return"Not supported: the library does not recognise this topic and drops its events, so integrations never receive them.";case"filtered":return"Filtered: the library recognises this topic but drops its events on purpose.";default:return""}}var mt=(a,t=2)=>String(a).padStart(t,"0");function De(a){let t=new Date(a);return`${mt(t.getHours())}:${mt(t.getMinutes())}:${mt(t.getSeconds())}.${mt(t.getMilliseconds(),3)}`}var bn=a=>typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>a()):setTimeout(a,16),vt=class{constructor(t,e,i=bn){this.connection=t;this.changed=e;this.schedule=i;this.open=!1;this.serial="";this.state="connecting";this.error="";this.entries=[];this.groups=new Set;this.sources=new Map;this.selection=null;this.received=!1;this.transport=null;this.fellBack=!1;this.dropped=0;this.active=!1;this.sequence=0;this.frameRequested=!1}get events(){return this.entries.map(t=>t.event)}newestFirst(t){let e=[];for(let i=this.entries.length-1;i>=0;i--){let s=this.entries[i];(t===null||s.group===t)&&e.push(s)}return e}groupSources(t){return[...this.sources.get(t)??[]]}groupStatus(t){let e=new Set([...this.sources.get(t)?.values()??[]].map(i=>i.latest.support));return e.size===1&&e.has("unsupported")?"Not supported by the library":e.size===1&&e.has("filtered")?"Filtered by the library":e.has("unsupported")||e.has("filtered")?"Some sources are not delivered by the library":""}selectedSource(){let{topic:t=null,source:e=null}=this.selection??{},i=t===null?void 0:this.sources.get(t);if(!i?.size)return null;let s=e===null?void 0:i.get(e);return e!==null&&s?[e,s]:i.entries().next().value??null}sourceHistory(t,e){return this.newestFirst(t).filter(i=>i.source===e)}add(t){let e=mn(t),i=`${ae(U(t,"topic"))}\0${ae(U(t,"id"))}`,s=U(t,"received_at"),n={sequence:this.sequence++,group:e,source:i,sourceLabel:vn(t),topic:ae(U(t,"topic")),received:typeof s=="number"?s:Date.now(),state:ae(U(t,"state")),operation:ae(U(t,"operation")),...wn(t),text:JSON.stringify(t,null,2),event:t};this.entries.push(n),this.entries.length>is&&this.entries.splice(0,this.entries.length-is),this.groups.add(e);let r=this.sources.get(e);r||(r=new Map,this.sources.set(e,r));let c=r.get(i);c?(c.latest=n,c.count++):r.set(i,{latest:n,count:1}),this.received=!0,!this.frameRequested&&(this.frameRequested=!0,this.schedule(()=>{this.frameRequested=!1,this.changed()}))}show(t){if(this.open&&this.serial===t){this.active||this.start();return}this.close(),this.open=!0,this.serial=t,this.start()}start(){this.open&&(this.state="connecting",this.error="",this.received=!1,this.transport=null,this.fellBack=!1,this.dropped=0,this.active=!0,this.changed(),this.connection.startEvents(this.serial,{onEvent:t=>this.add(t),onReady:()=>{this.state="live",this.changed()},onError:t=>{this.active=!1,this.state="error",this.error=t,this.changed()},onReconnecting:()=>{this.state="connecting",this.received=!1,this.fellBack=!0,this.changed()},onTransport:t=>{this.transport=t,this.changed()},onDropped:t=>{this.dropped=t,this.changed()}}))}droppedMessage(){if(!this.dropped)return"";let t=this.dropped.toLocaleString("en-US"),e=this.dropped===1?"event was":"events were";return`${t} ${e} dropped because events arrived faster than they could be shown.`}status(){if(this.state==="error")return this.error;let t=this.transport==="websocket"?" via WebSocket":this.transport==="rtsp"?this.fellBack?" via RTSP (WebSocket failed)":" via RTSP":"";return this.state==="connecting"?`Connecting to event stream${t}\u2026`:`Live events${t} (latest 1,000)`}select(t){this.selection={topic:t,source:null},this.changed()}selectSource(t){this.selection&&(this.selection={...this.selection,source:t},this.changed())}closeSelection(){this.selection=null,this.changed()}suspend(){this.connection.stopEvents(),this.active=!1,this.received=!1,this.open&&(this.state="connecting",this.changed())}close(){let t=this.open;this.connection.stopEvents(),this.open=!1,this.active=!1,this.serial="",this.entries=[],this.groups.clear(),this.sources.clear(),this.selection=null,this.error="",this.received=!1,t&&this.changed()}};function Re(a){return a==="Health"?"Device information":a}var wt=class{constructor(t){this.changed=t;this.devices=new Map}state(t){let e=this.devices.get(t);return e||(e={data:{},views:{},results:new Map,reads:new Map,cacheGeneration:0,cacheLoaded:!1,warnings:new Map,warningEpoch:0,warningGenerations:new Map},this.devices.set(t,e)),e}data(t){return this.state(t).data}setData(t,e){this.state(t).data=e,this.changed()}refresh(t,e){return this.state(t).views[e]}setRefresh(t,e,i){this.state(t).views[e]=i,this.changed()}resultRefresh(t,e){return this.state(t).results.get(e)}invalidateResult(t,e){let i=this.state(t),s=`interface:${e}`,n=i.reads.get(s);n&&i.reads.set(s,{generation:n.generation+1,pending:!1});let r=i.results.get(e);r&&(r.stale=!0),this.changed()}retainResults(t,e){let i=this.state(t);for(let s of i.results.keys())e.has(s)||i.results.delete(s);for(let[s,n]of i.reads)s.startsWith("interface:")&&!e.has(s.slice(10))&&i.reads.set(s,{generation:n.generation+1,pending:!1})}pending(t,e){return this.state(t).reads.get(e)?.pending??!1}status(t,e){if(this.pending(t,`view:${e}`))return"fetching";let i=this.state(t);return(e==="Health"?i.data.health:e==="APIs"?i.data.apis:i.data.interfaces)===void 0?"unavailable":i.views[e]&&!i.views[e].stale?"fresh":"cached"}resultStatus(t,e){if(this.pending(t,`interface:${e}`))return"fetching";let i=this.state(t);if(!i.data.interfaceResults?.has(e))return"unavailable";let s=i.results.get(e);return s&&!s.stale?"fresh":"cached"}async read(t,e,i,s,n){let r=this.state(t),c=(r.reads.get(e)?.generation??0)+1;r.reads.set(e,{generation:c,pending:!0}),this.changed();let d=()=>this.devices.get(t)===r&&r.reads.get(e)?.generation===c&&n(),l=e.startsWith("view:")?e.slice(5):void 0,g=e.startsWith("interface:")?e.slice(10):void 0,h=()=>l?r.views[l]:g===void 0?void 0:r.results.get(g),m=f=>{l?r.views[l]=f:g!==void 0&&r.results.set(g,f)};try{let f=await i();d()&&(s(f),m({refreshedAt:Date.now(),stale:!1,error:"",persisted:!1}))}catch(f){d()&&m({refreshedAt:h()?.refreshedAt??null,stale:!0,error:f.message,persisted:!1})}finally{this.devices.get(t)===r&&r.reads.get(e)?.generation===c&&(r.reads.set(e,{generation:c,pending:!1}),this.changed())}}cancel(t,e){for(let[i,s]of this.devices)if(!(t!==void 0&&i!==t)){for(let[n,r]of s.reads)if(n!==e&&(s.reads.set(n,{generation:r.generation+1,pending:!1}),n.startsWith("view:"))){let c=n.slice(5);s.warningGenerations.set(c,(s.warningGenerations.get(c)??0)+1)}}this.changed()}markStale(t){this.cancel(t);for(let[e,i]of this.devices)if(!(t!==void 0&&e!==t)){for(let s of Object.values(i.views))s.stale=!0;for(let s of i.results.values())s.stale=!0;i.withheld=void 0}this.changed()}clearData(t,e=!1,i){this.cancel(t,i),this.invalidateCache(t);let s=this.state(t);s.data={},s.withheld=void 0,s.views=e&&s.views.Health?{Health:s.views.Health}:{},s.results.clear(),this.changed()}dismiss(t,e){this.cancel(t),this.invalidateCache(t);let i=this.state(t);i.withheld=e?{apis:i.data.apis??i.withheld?.apis,interfaces:i.data.interfaces??i.withheld?.interfaces,apiRefresh:i.data.apis===void 0?i.withheld?.apiRefresh:i.views.APIs,interfaceRefresh:i.data.interfaces===void 0?i.withheld?.interfaceRefresh:i.views.Interfaces}:void 0,i.data={},i.views={},i.results.clear(),this.changed()}restoreCapabilities(t){let e=this.state(t),i=e.withheld;i&&(e.data.apis===void 0&&i.apis!==void 0&&(e.data.apis=i.apis,e.views.APIs=i.apiRefresh),e.data.interfaces===void 0&&i.interfaces!==void 0&&(e.data.interfaces=i.interfaces,e.views.Interfaces=i.interfaceRefresh),e.withheld=void 0,this.changed())}remove(t){this.devices.delete(t),this.changed()}clear(){this.devices.clear(),this.changed()}retain(t){for(let e of this.devices.keys())t.has(e)||this.devices.delete(e)}invalidateCache(t){let e=this.state(t);++e.cacheGeneration,e.cacheLoad=void 0,e.cacheLoaded=!1,e.warnings.clear(),++e.warningEpoch,e.warningGenerations.clear(),this.changed()}warnings(t,e){return[...this.state(t).warnings.entries()].filter(([i])=>i==="cache"||i===e||i.startsWith(`${e}:`)).map(([,i])=>i)}async readCached(t,e,i,s=""){let n=this.state(t),r=s?`${e}:${s}`:e,c=(n.warningGenerations.get(r)??0)+1,d=n.warningEpoch;n.warningGenerations.set(r,c);let l=()=>this.devices.get(t)===n&&n.warningEpoch===d&&n.warningGenerations.get(r)===c,g=!1,h=await i(m=>{g=!0,l()&&(n.warnings.set(r,m),this.changed())});return!g&&l()&&(n.warnings.delete(r),this.changed()),h}loadCache(t,e,i,s){let n=this.state(t);if(n.cacheLoaded)return Promise.resolve();if(n.cacheLoad)return n.cacheLoad;let r=++n.cacheGeneration,c=()=>this.devices.get(t)===n&&n.cacheGeneration===r&&s(),d=!1,l=e(g=>{d=!0,c()&&(n.warnings.set("cache",g),this.changed())}).then(({views:g})=>{c()&&(n.cacheLoaded=!0,d||n.warnings.delete("cache"),i(g),this.changed())}).catch(g=>{c()&&(n.warnings.set("cache",`Saved view data is unavailable: ${g.message}`),this.changed())}).finally(()=>{c()&&(n.cacheLoad=void 0)});return n.cacheLoad=l,l}hydrate(t,e){let i=this.state(t.serial),s=i.data,n=e.health?.data,r=!s.health||!n||n.serial===t.serial&&n.firmware_version===s.health.firmware_version;return e.health&&!s.health&&(s.health={...e.health.data,target:t},i.views.Health={refreshedAt:e.health.refreshed_at,stale:!0,error:i.views.Health?.error??"",persisted:!0}),r&&e.apis&&!s.apis&&(s.apis=e.apis.data,i.views.APIs={refreshedAt:e.apis.refreshed_at,stale:!0,error:i.views.APIs?.error??"",persisted:!0}),r&&e.interfaces&&!s.interfaces&&(s.interfaces=e.interfaces.data,i.views.Interfaces={refreshedAt:e.interfaces.refreshed_at,stale:!0,error:i.views.Interfaces?.error??"",persisted:!0}),this.changed(),r}};var ns=[{key:"admin",label:"Administrator",type:"boolean"},{key:"operator",label:"Operator",type:"boolean"},{key:"viewer",label:"Viewer",type:"boolean"},{key:"ptz",label:"PTZ access",type:"boolean"}],rs={io_port_management:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"state",label:"Circuit state",type:"string"},{key:"normal_state",label:"Normal circuit state",type:"string"},{key:"usage",label:"Usage",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"},{key:"readonly",label:"Read-only",type:"boolean"}]},light_control:{label:"Lights",singular:"Light",empty:"No lights reported.",fields:[{key:"light_type",label:"Type",type:"string"},{key:"enabled",label:"Enabled",type:"boolean"},{key:"light_state",label:"Light state",type:"boolean",onOff:!0},{key:"number_of_leds",label:"Number of LEDs",type:"number"},{key:"automatic_intensity_mode",label:"Automatic intensity",type:"boolean"},{key:"automatic_angle_of_illumination_mode",label:"Automatic illumination angle",type:"boolean"},{key:"synchronize_day_night_mode",label:"Synchronize with day/night mode",type:"boolean"},{key:"error",label:"Error reported",type:"boolean"},{key:"error_info",label:"Error details",type:"string"}]},pir_sensor_configuration:{label:"PIR sensors",singular:"Sensor",empty:"No PIR sensors reported.",fields:[{key:"sensitivity",label:"Sensitivity",type:"number"},{key:"configurable",label:"Sensitivity configurable",type:"boolean"}]},port_cgi:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"input_trigger",label:"Input trigger condition",type:"string"},{key:"output_active",label:"Active output condition",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"}]},users:{label:"Users",singular:"User",empty:"No users reported.",idAsTitle:!0,fields:ns},user_groups:{label:"Current account",singular:"User",empty:"No current account reported.",idAsTitle:!0,keyIsNotId:!0,fields:ns}};function Fe(a){return a!==null&&typeof a=="object"&&!Array.isArray(a)}function os(a,t){return a==null||a===""?"Not reported":typeof a=="boolean"?t.onOff?a?"On":"Off":a?"Yes":"No":String(a)}function ls(a,t,e,i){let s=Object.hasOwn(rs,a)?rs[a]:void 0;if(!s)return null;if(!Fe(t))return o`<pre>${JSON.stringify(t,null,2)}</pre>`;let n=[],r={id:"string"};s.named&&(r.name="string");for(let{key:d,type:l}of s.fields)r[d]=l;for(let[d,l]of Object.entries(t)){if(!Fe(l)||typeof l.id!="string"||!s.keyIsNotId&&l.id!==d||Object.entries(l).some(([g,h])=>g==="port_settings"&&a==="port_cgi"?!Fe(h)||Object.values(h).some(m=>typeof m!="string"):!Object.hasOwn(r,g)||h!==null&&(typeof h!==r[g]||typeof h=="number"&&!Number.isFinite(h))))return o`<pre>${JSON.stringify(t,null,2)}</pre>`;n.push([d,l])}if(!n.length)return o`<p>${s.empty}</p>`;let c=(d,l)=>s.idAsTitle&&typeof l.id=="string"&&l.id?l.id:s.named&&typeof l.name=="string"&&l.name?l.name:`${s.singular} ${d}`;return o`
    <h3>${s.label}</h3>
    <ul class="interface-item-list" role="list" aria-label=${s.label}>
      ${k(n,([d,l])=>c(d,l)).map(([d,l])=>{let g=l.sensitivity,h=o`<dl>
            ${s.idAsTitle?null:o`<dt>ID</dt>
                    <dd>${d}</dd>`}
            ${s.fields.map(f=>o`
                <dt>${f.label}</dt>
                <dd>
                  ${a==="pir_sensor_configuration"&&f.key==="sensitivity"&&typeof g=="number"?Le(g):os(l[f.key],f)}
                </dd>
              `)}
            ${a==="port_cgi"&&Fe(l.port_settings)?Pe.filter(f=>!["direction","input_trigger","output_active"].includes(f.key)&&Object.hasOwn(l.port_settings,f.key)).map(f=>o`<dt>${f.label}</dt>
                          <dd>
                            ${os(l.port_settings[f.key],{...f,type:"string"})}
                          </dd>`):null}
          </dl>`,m=a==="io_port_management"&&typeof l.direction=="string"&&typeof l.name=="string"&&typeof l.normal_state=="string"&&typeof l.state=="string"&&typeof l.usage=="string"&&typeof l.configurable=="boolean"&&typeof l.readonly=="boolean"?{direction:l.direction,name:l.name,normal_state:l.normal_state,state:l.state,usage:l.usage,configurable:l.configurable,readonly:l.readonly}:void 0;if(i&&(m||a==="port_cgi"&&typeof l.configurable=="boolean"&&(l.port_settings===void 0||Fe(l.port_settings))&&Object.entries(l.port_settings??{}).every(([f,u])=>Pe.some(w=>w.key===f)&&typeof u=="string")&&/^(0|[1-9]\d*)$/.test(d))){let f=m?{name:m.name,usage:m.usage,direction:m.direction,normal_state:m.normal_state}:l.port_settings??{},u=(m?ni:Pe).filter(({key:$})=>Object.hasOwn(f,$)&&(m||l.configurable||$!=="direction"&&$!=="usage")),w=l.direction==="output",y=m?["open","closed"].includes(m.state)&&["open","closed"].includes(m.normal_state)?m.state!==m.normal_state:void 0:i.states?.[d],S=i.enabled&&!m?.readonly;if(!u.length&&!w)return o`<li>
                <h4>${c(d,l)}</h4>
                ${h}
              </li>`;let A=i.edit?.id===d?i.edit:null,E=A?ri(A):!0;return o`<li class="pir-item">
              <div class="pir-values">
                <div class="pir-header">
                  <h4>${c(d,l)}</h4>
                  <div class="port-actions">
                    ${w?o`<label class="port-toggle">
                            <input
                              type="checkbox"
                              role="switch"
                              .checked=${y===!0}
                              ?disabled=${!S||!!i.edit||typeof y!="boolean"}
                              @change=${$=>{let F=$.currentTarget,At=y;F.checked=At===!0,typeof At=="boolean"&&(m?i.toggleManaged(d,m):i.toggle(d,At))}}
                            />
                            ${typeof y=="boolean"?"Output active":"Output state unavailable"}
                          </label>`:null}
                    ${!A&&u.length?o`<axis-button
                            data-port-edit=${d}
                            ?disabled=${!S||!!i.edit}
                            @click=${()=>i.start(d,l.configurable===!0,f,m)}
                            >Edit configuration</axis-button
                          >`:null}
                  </div>
                </div>
                ${h}
              </div>
              ${A?o`<section
                      class="pir-controls"
                      aria-label=${`Port ${d} configuration controls`}
                    >
                      <h4>Configure port</h4>
                      ${m?o`<p>Changing direction or normal circuit state cancels a running sequence. Changing an output's normal state may also change its circuit.</p>`:null}
                      ${u.map($=>$.options?o`<label
                              >${$.label}
                              <select
                                data-port-field
                                ?disabled=${!S||m&&$.key==="direction"&&!m.configurable}
                                @change=${F=>i.change($.key,F.target.value)}
                              >
                                ${$.options.includes(A.values[$.key])?null:o`<option
                                        value=${A.values[$.key]}
                                        selected
                                      >
                                        ${A.values[$.key]}
                                      </option>`}
                                ${$.options.map(F=>o`<option value=${F} ?selected=${F===A.values[$.key]}>${F}</option>`)}
                              </select>
                            </label>`:o`<label
                              >${$.label}
                              <input
                                data-port-field
                                type="text"
                                inputmode=${"integer"in $&&$.integer?"numeric":"text"}
                                .value=${A.values[$.key]}
                                ?disabled=${!S}
                                aria-invalid=${"integer"in $&&$.integer&&!/^-?\d+$/.test(A.values[$.key])}
                                @input=${F=>i.change($.key,F.target.value)}
                              />
                            </label>`)}
                      ${E?null:o`<p class="error" role="alert">Enter valid port settings.</p>`}
                      <div class="pir-actions">
                        <axis-button
                          ?disabled=${!S||!E||!Object.keys(ft(A)).length}
                          @click=${i.save}
                          >Save configuration</axis-button
                        >
                        <axis-button ?disabled=${!S} @click=${i.cancel}
                          >Cancel</axis-button
                        >
                      </div>
                    </section>`:null}
            </li>`}if(a==="pir_sensor_configuration"&&e&&l.configurable===!0&&typeof g=="number"&&g>=0&&g<=1&&Number.isSafeInteger(Number(d))&&String(Number(d))===d){let f=e.edit?.id===d?e.edit:null,u=Number(f?.value),w=!!f?.value.trim()&&Number.isFinite(u)&&u>=0&&u<=1;return o`<li class="pir-item">
              <div class="pir-values">
                <div class="pir-header">
                  <h4>${c(d,l)}</h4>
                  ${f?null:o`<axis-button
                          data-pir-edit=${d}
                          ?disabled=${!e.enabled||!!e.edit}
                          @click=${()=>e.start(d,g)}
                          >Edit sensitivity</axis-button
                        >`}
                </div>
                ${h}
              </div>
              ${f?o`<section
                      class="pir-controls"
                      aria-label=${`Sensor ${d} sensitivity controls`}
                    >
                      <h4>Configure sensitivity</h4>
                      <label>
                        New sensitivity
                        <input
                          type="range"
                          data-pir-slider
                          min="0"
                          max="1"
                          step="0.01"
                          aria-label=${`Sensor ${d} sensitivity`}
                          .value=${w?f.value:String(f.previous)}
                          ?disabled=${!e.enabled}
                          @input=${y=>e.change(y.target.value)}
                        />
                      </label>
                      <label class="pir-control-value">
                        Value
                        <input
                          type="text"
                          inputmode="decimal"
                          .value=${f.value}
                          ?disabled=${!e.enabled}
                          aria-invalid=${!w}
                          @input=${y=>{let S=y.target,A=/^[+-]?\d*\.\d{3,}(?:e[+-]?\d+)?$/i.test(S.value)&&Number.isFinite(Number(S.value));A&&(S.value=Le(Number(S.value))),e.change(S.value,A)}}
                        />
                      </label>
                      ${w?null:o`<p class="error" role="alert">Enter a sensitivity from 0 to 1.</p>`}
                      <div class="pir-actions">
                        <axis-button
                          ?disabled=${!e.enabled||!w||u===Number(Le(f.previous))}
                          @click=${e.save}
                          >Save sensitivity</axis-button
                        >
                        <axis-button
                          ?disabled=${!e.enabled}
                          @click=${e.cancel}
                          >Cancel</axis-button
                        >
                      </div>
                    </section>`:null}
            </li>`}return o`<li>
            <h4>${c(d,l)}</h4>
            ${h}
          </li>`})}
    </ul>
  `}var ps=C`
  .event-search,
  .configuration-search {
    display: grid;
    gap: var(--axis-space-1);
    margin-block: var(--axis-space-3);
  }
  .event-search input,
  .configuration-search input {
    box-sizing: border-box;
    inline-size: 100%;
  }
  .event-badges {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-2);
  }
  .event-badge {
    padding: var(--axis-space-1) var(--axis-space-2);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    font-size: 0.875rem;
  }
  .event-items {
    padding-inline-start: var(--axis-space-6);
  }
  .event-items > li + li {
    margin-block-start: var(--axis-space-3);
  }
  .event-items dl {
    margin-block: var(--axis-space-1) 0;
  }
  .interface-item-list {
    display: grid;
    gap: var(--axis-space-2);
    list-style: none;
    margin: 0 0 var(--axis-space-4);
    padding: 0;
  }
  .interface-item-list li {
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    overflow-wrap: anywhere;
  }
  .interface-item-list h4 {
    margin: 0;
  }
  .interface-item-list dl {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    margin-block: var(--axis-space-2) 0;
  }
  .interface-item-list .pir-item {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: var(--axis-space-2);
    padding: 0;
    border: 0;
    background: none;
  }
  .pir-values,
  .pir-controls {
    min-inline-size: 0;
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
  }
  .pir-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .port-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .port-toggle {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .port-toggle input {
    appearance: none;
    box-sizing: border-box;
    inline-size: 2.75rem;
    block-size: 1.5rem;
    border: 1px solid var(--axis-color-border);
    border-radius: 1rem;
    background: var(--axis-color-surface-muted);
    cursor: pointer;
  }
  .port-toggle input::before {
    content: "";
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    margin: 0.1875rem;
    border-radius: 50%;
    background: var(--axis-color-text);
  }
  .port-toggle input:checked {
    background: var(--axis-color-primary);
  }
  .port-toggle input:checked::before {
    transform: translateX(1.25rem);
    background: var(--axis-color-on-primary);
  }
  .port-toggle input:focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
  .port-toggle input:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .pir-controls {
    display: grid;
    align-content: start;
    gap: var(--axis-space-2);
  }
  .pir-controls p {
    margin: 0;
  }
  .pir-controls label {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .pir-controls input:not([type="range"]),
  .pir-controls select {
    box-sizing: border-box;
    max-inline-size: 100%;
    min-inline-size: 0;
  }
  .pir-controls input[type="range"] {
    box-sizing: border-box;
    inline-size: 100%;
    min-inline-size: 0;
    padding: 0;
    border: 0;
    background: transparent;
    accent-color: var(--axis-color-primary);
  }
  .pir-control-value input {
    box-sizing: border-box;
    inline-size: min(100%, 10rem);
  }
  .pir-controls input:focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
  .pir-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-2);
  }
  .unsupported-interfaces {
    margin-block-start: var(--axis-space-3);
  }
  .api-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--axis-space-2);
  }
  .api-source-filters {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-3);
  }
  .api-source-filters label {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-1);
  }
`;function B(a){let t=a.indexOf("tnsaxis:"),e=a.indexOf("tns1:"),i=r=>r.replace(/\b(?:tnsaxis|tns1):/g,"").replace(/([A-Z]+)([A-Z][a-z])/g,"$1 $2").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/\//g," ").replace(/\s+/g," ").trim(),s=i(t>=0?a.slice(t+8):e>=0?a.slice(e+5):a),n=t>=0&&e>=0?i(a.slice(e+5,t>e?t:void 0)):"";return{title:s||a,subtitle:n}}function yn(a,t,e,i,s,n){if(!a||typeof a!="object"||Array.isArray(a))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;let r=Object.entries(a);if(!r.length)return o`<p>No event instances reported.</p>`;let c=s.trim().toLocaleLowerCase(),d=r.filter(([l,g])=>{let{title:h,subtitle:m}=B(l),f=cs(g);return[l,h,m,f].some(u=>u.toLocaleLowerCase().includes(c))});return o`
    <p>Select a topic to see its event definition.</p>
    <label class="event-search">
      Search events
      <input
        type="search"
        .value=${s}
        @input=${l=>n(l.target.value)}
      />
    </label>
    ${d.length===0?o`<p>No matching event topics.</p>`:p}
    <axis-button-list
      .eventContext=${i}
      .label=${"Event topics"}
      .items=${k(d,([l])=>B(l).title).map(([l,g])=>{let{title:h,subtitle:m}=B(l),f=cs(g);return o`<li>
          <axis-button
            data-event-topic=${l}
            .pressed=${e===l}
            @click=${()=>t(l)}
            ><span class="application-info">
              <span>${h}</span>
              ${m?o`<span class="application-meta">${m}</span>`:p}
              ${f?o`<span class="application-meta">${f}</span>`:p}
            </span></axis-button
          >
        </li>`})}
    ></axis-button-list>
  `}function $t(a){return!!a&&typeof a=="object"&&!Array.isArray(a)&&"api_id"in a&&typeof a.api_id=="string"&&"major_version"in a&&typeof a.major_version=="string"}function $n(a,t,e,i,s,n,r,c){let d=a&&typeof a=="object"&&!Array.isArray(a)?a:null,l=d?Object.entries(d):[],g=l.flatMap(([f,u])=>$t(u)?[{id:f,api:u}]:[]),h=i.trim().toLocaleLowerCase(),m=g.filter(({api:f})=>[f.api_id,ie(f.api_id),f.major_version,f.version,f.state].some(u=>typeof u=="string"&&u.toLocaleLowerCase().includes(h)));return o`
    <p>Select an API to see its discovery details.</p>
    ${g.length?o`<label class="configuration-search">
            Search APIs
            <input
              type="search"
              .value=${i}
              @input=${f=>r(f.target.value)}
            />
          </label>`:p}
    ${!d||g.length!==l.length?o`<p>
            Some API data could not be displayed; inspect the raw data.
          </p>`:p}
    ${d&&!l.length?o`<p>No Device Configuration APIs reported.</p>`:p}
    ${g.length&&!m.length?o`<p>No matching APIs.</p>`:p}
    ${m.length?o`<axis-button-list
            .eventContext=${c}
            .label=${"Device Configuration APIs"}
            .items=${k(m,({api:f})=>ie(f.api_id)).map(({id:f,api:u})=>o`<li>
                  <axis-button
                    data-configuration-api=${f}
                    .pressed=${t===f}
                    @click=${()=>s(f)}
                  >
                    <span class="application-info">
                      <span>${ie(u.api_id)}</span>
                      <span class="application-meta">
                        ${u.major_version}${typeof u.version=="string"&&u.version?` \xB7 ${u.version}`:""}${typeof u.state=="string"&&u.state?` \xB7 ${u.state}`:""}
                      </span>
                    </span>
                  </axis-button>
                </li>`)}
          ></axis-button-list>`:p}
    <div class="actions">
      <axis-button .expanded=${e} @click=${n}
        >${e?"Hide raw data":"Show raw data"}</axis-button
      >
    </div>
    ${e?o`<p>Raw library result; sensitive fields may be omitted.</p>
            <pre>${JSON.stringify(a,null,2)}</pre>`:p}
  `}function Cn(a,t,e,i,s,n){let r=[["API ID","api_id"],["Major version","major_version"],["Version","version"],["State","state"],["REST API","rest_api","rest_api"],["Documentation","doc","doc"],["Model","model","model"],["OpenAPI","rest_openapi","rest_openapi"]];return o`
    <p>
      Discovery details from the last catalog read. Fetching checks the device's
      current advertised paths.
    </p>
    <dl>
      ${r.map(([c,d,l])=>o`<dt>${c}</dt>
            <dd>
              ${typeof a[d]=="string"&&a[d]?a[d]:"Not reported"}
              ${l&&typeof a[d]=="string"&&a[d]?o`<div>
                      <axis-button
                        ?disabled=${!i}
                        .busy=${s?.pending&&s.kind===l}
                        @click=${()=>n(l)}
                        >Fetch ${c}</axis-button
                      >
                    </div>`:p}
            </dd>`)}
    </dl>
    ${s?o`<section aria-label="Fetched resource">
            <h3>${r.find(([,,c])=>c===s.kind)?.[0]}</h3>
            ${s.pending?o`<p role="status">Reading from device…</p>`:s.error?o`<p class="error" role="alert">${s.error}</p>`:o`
                      ${s.kind==="rest_api"?o`<p>
                              Last fetched REST data; sensitive fields may be
                              omitted.
                            </p>`:p}
                      <pre>
${typeof s.result=="string"?s.result:JSON.stringify(s.result,null,2)}</pre>
                    `}
          </section>`:p}
    <div class="actions">
      <axis-button .expanded=${t} @click=${e}
        >${t?"Hide raw data":"Show raw data"}</axis-button
      >
    </div>
    ${t?o`<p>Raw library result; sensitive fields may be omitted.</p>
            <pre>${JSON.stringify(a,null,2)}</pre>`:p}
  `}function cs(a){return a&&typeof a=="object"&&"name"in a&&typeof a.name=="string"?a.name:""}function ds(a,t){return t==null?o`<section>
      <h3>${a}</h3>
      <p>Not reported.</p>
    </section>`:typeof t!="object"||!("items"in t)||!Array.isArray(t.items)?o`<section>
      <h3>${a}</h3>
      <p>Unexpected format; see the raw event definition.</p>
    </section>`:t.items.length?o`
    <section>
      <h3>${a}</h3>
      <ul class="event-items">
        ${t.items.map(e=>{if(!e||typeof e!="object"||Array.isArray(e))return o`<li>
              Unexpected item format; see the raw event definition.
            </li>`;let i=Object.fromEntries(Object.entries(e)),s=r=>typeof r=="string"&&r?r:"Not reported",n=i.values;return o`<li>
            <strong>${s(i.nice_name||i.name)}</strong>
            <dl>
              <dt>Name</dt>
              <dd>${s(i.name)}</dd>
              <dt>Type</dt>
              <dd>${s(i.value_type)}</dd>
              <dt>Values</dt>
              <dd>
                ${Array.isArray(n)&&n.every(r=>typeof r=="string")?n.length?o`<ul>
                          ${n.map(r=>o`<li>${r}</li>`)}
                        </ul>`:"None reported":n==null?"Not reported":"Unexpected format; see the raw event definition."}
              </dd>
              <dt>Property state</dt>
              <dd>
                ${typeof i.is_property_state=="boolean"?i.is_property_state?"Yes":"No":"Not reported"}
              </dd>
            </dl>
          </li>`})}
      </ul>
    </section>
  `:o`<section>
      <h3>${a}</h3>
      <p>None reported.</p>
    </section>`}function xn(a){if(!a||typeof a!="object"||Array.isArray(a))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;let t=Object.fromEntries(Object.entries(a)),e=s=>typeof s=="string"&&s?s:"Not reported",i=s=>typeof s=="boolean"?s?"Yes":"No":"Not reported";return o`
    <div class="event-badges" aria-label="Event status">
      <span class="event-badge">Available: ${i(t.is_available)}</span>
      <span class="event-badge">Stateful: ${i(t.stateful)}</span>
      <span class="event-badge">Stateless: ${i(t.stateless)}</span>
    </div>
    <dl>
      <dt>Name</dt>
      <dd>${e(t.name)}</dd>
      <dt>Topic</dt>
      <dd>${e(t.topic)}</dd>
      <dt>Topic filter</dt>
      <dd>${e(t.topic_filter)}</dd>
      <dt>Application data</dt>
      <dd>${i(t.is_application_data)}</dd>
    </dl>
    ${ds("Sources",t.source)}
    ${ds("Data",t.data)}
    <details>
      <summary>Raw event definition</summary>
      <pre>${JSON.stringify(a,null,2)}</pre>
    </details>
  `}function Sn(a){if(!a||typeof a!="object"||Array.isArray(a))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;let t=Object.entries(a);if(t.some(([n,r])=>{let c=n.startsWith("Sensor.");if(!c&&!/^(Heater|Fan)\./.test(n)||!r||typeof r!="object"||Array.isArray(r))return!0;let d=c?{id:"string",name:"string",celsius:"number",fahrenheit:"number"}:{id:"string",status:"string",status_raw:"string",intensity:"number",time_until_stop:"number"};return Object.entries(r).some(([l,g])=>!Object.hasOwn(d,l)||g!==null&&typeof g!==d[l])}))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;if(!t.length)return o`<p>No temperature devices reported.</p>`;let e=[["Sensor","Sensors"],["Heater","Heaters"],["Fan","Fans"]],i=n=>typeof n=="string"&&n?n:"Not reported",s=(n,r)=>typeof n=="number"&&Number.isFinite(n)?`${n} ${r}`:"Not reported";return o`${e.map(([n,r])=>{let c=k(t.filter(([d])=>d.startsWith(`${n}.`)),([d,l])=>n==="Sensor"&&l&&typeof l=="object"&&"name"in l&&typeof l.name=="string"&&l.name?l.name:d);return c.length?o`
      <section>
        <h3>${r}</h3>
        <ul class="interface-item-list" role="list" aria-label=${r}>
          ${c.map(([d,l])=>{let g=l;return o`<li>
              <h4>
                ${n==="Sensor"&&g.name?i(g.name):d}
              </h4>
              <dl>
                ${n==="Sensor"?o`
                        <dt>ID</dt>
                        <dd>${d}</dd>
                        <dt>Celsius</dt>
                        <dd>${s(g.celsius,"\xB0C")}</dd>
                        <dt>Fahrenheit</dt>
                        <dd>${s(g.fahrenheit,"\xB0F")}</dd>
                      `:o`
                        <dt>Status</dt>
                        <dd>${i(g.status_raw||g.status)}</dd>
                        <dt>Time until stop after manual activation</dt>
                        <dd>${s(g.time_until_stop,"seconds")}</dd>
                      `}
              </dl>
            </li>`})}
        </ul>
      </section>
    `:p})}`}function An(a){try{let t=new URL(a);if((t.protocol==="https:"||t.protocol==="http:")&&!t.username&&!t.password)return t}catch{return null}return null}var bt={description:"Read-only device interface data.",opens:"Opens read-only details"};function yt(a,t){return a?o`<p
        class=${t?"error":""}
        role=${t?"alert":"status"}
      >
        ${a}
      </p>`:p}var Ct=class{constructor(t,e,i){this.views=t;this.interfaces=e;this.host=i;this.renderItems=({name:t,result:e},i={})=>ls(t,e,i.pir,i.ports)??o`<pre>${JSON.stringify(e,null,2)}</pre>`;this.portDefinition={description:"Configure I/O ports and control outputs. Output state is shown as last read; refresh to check for external changes.",opens:"Opens read-only details",notices:()=>yt(this.interfaces.state.portMessage,this.interfaces.state.portFailed),render:t=>this.renderItems(t,{ports:this.portControls(t)})};this.definitions={device_configuration:{...bt,covered:()=>this.interfaces.state.configurationApi!==null,render:({result:t})=>$n(t,this.interfaces.state.configurationApi,this.interfaces.state.configurationRaw,this.interfaces.state.configurationSearch,this.interfaces.openConfigurationApi,()=>this.interfaces.update({configurationRaw:!this.interfaces.state.configurationRaw}),e=>this.interfaces.update({configurationSearch:e}),this.host.eventContext)},"device_configuration.mdnssd":{description:"View and configure mDNS-SD settings.",opens:"Opens mDNS-SD settings",notices:()=>yt(this.interfaces.state.mdnsMessage,this.interfaces.state.mdnsFailed),render:({device:t,connected:e,result:i})=>this.renderMdnsSd(t,e,i)},event_instances:{description:"Read-only event definitions, not live events.",opens:"Opens read-only details",covered:()=>this.interfaces.state.eventTopic!==null,render:({result:t})=>yn(t,this.interfaces.openEvent,this.interfaces.state.eventTopic,this.host.eventContext,this.interfaces.state.eventSearch,e=>this.interfaces.update({eventSearch:e}))},firmware_management:{description:"Read and manage the device firmware.",opens:"Opens firmware upgrades",notices:()=>yt(this.interfaces.state.firmwareMessage,this.interfaces.state.firmwareFailed),covered:()=>this.interfaces.state.firmwareUpgradeOpen,render:({device:t,connected:e,result:i})=>this.renderFirmware(t,e,i)},io_port_management:{...this.portDefinition,opens:"Opens port controls"},pir_sensor_configuration:{description:"View and configure PIR sensor sensitivity.",opens:"Opens read-only details",notices:()=>yt(this.interfaces.state.pirMessage,this.interfaces.state.pirFailed),render:t=>this.renderItems(t,{pir:{enabled:this.editable(t,this.interfaces.state.pirPending),edit:this.interfaces.state.pirEdit?.serial===t.device.serial?this.interfaces.state.pirEdit:null,start:(e,i)=>this.interfaces.editPir(t.device.serial,e,i),change:(e,i)=>this.interfaces.changePir(e,i),save:()=>{this.interfaces.savePir()},cancel:()=>this.interfaces.cancelPir()}})},port_cgi:{...this.portDefinition,notices:t=>{let e=this.views.data(t.serial).portStateError;return o`${e?o`<p class="error" role="alert">
                Could not read output states: ${e}
              </p>`:p}${this.portDefinition.notices?.(t)}`}},temperature_control:{...bt,render:({result:t})=>Sn(t)}}}renderMdnsSd(t,e,i){let s=si(i);if(!s)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let n=this.interfaces.state,r=n.mdnsEdit?.serial===t.serial?n.mdnsEdit:null,c=r&&!n.mdnsPending&&(s.enabled!==r.previous.enabled||s.friendly_name!==r.previous.friendly_name),d=e&&!n.mdnsPending&&!n.mdnsScanPending&&!n.mdnsScanConfirming&&!r?.conflict&&!c&&this.views.resultStatus(t.serial,"device_configuration.mdnssd")==="fresh",l=Number(n.mdnsScanSeconds),g=/^\d+$/.test(n.mdnsScanSeconds)&&l>=1&&l<=15;return o`
      <p>
        Settings from the last interface read. Changes are not sent until saved.
      </p>
      <label>
        <input
          type="checkbox"
          data-mdns-field="enabled"
          .checked=${r&&r.values.enabled!==r.previous.enabled?r.values.enabled:s.enabled}
          ?disabled=${!d}
          @change=${h=>this.interfaces.changeMdns(t.serial,s,{field:"enabled",value:h.target.checked})}
        />
        Enable mDNS-SD
      </label>
      ${r&&r.values.enabled!==r.previous.enabled?o` ${r.values.enabled?p:o`<p>Disabling mDNS-SD may make this device harder to discover on the network.</p>`}
              <axis-button
                ?disabled=${!d}
                @click=${()=>this.interfaces.saveMdns("enabled")}
                >Save enabled state</axis-button
              >`:p}
      <label>
        Friendly name
        <input
          type="text"
          data-mdns-field="friendly_name"
          .value=${r&&r.values.friendly_name!==r.previous.friendly_name?r.values.friendly_name:s.friendly_name}
          ?disabled=${!d}
          @input=${h=>this.interfaces.changeMdns(t.serial,s,{field:"friendly_name",value:h.target.value})}
        />
      </label>
      ${r&&r.values.friendly_name!==r.previous.friendly_name?o`<axis-button
              ?disabled=${!d}
              @click=${()=>this.interfaces.saveMdns("friendly_name")}
              >Save friendly name</axis-button
            >`:p}
      ${r?o`<axis-button
              ?disabled=${n.mdnsPending}
              @click=${this.interfaces.cancelMdns}
              >Discard changes</axis-button
            >`:p}
      ${c&&!r?.conflict?o`<p class="error" role="alert">
              Settings changed since editing. Discard changes and review the
              latest values before trying again.
            </p>`:p}
      <section aria-label="mDNS-SD discovery">
        <h3>Discover network services</h3>
        <p>
          The device will scan its network; this does not change its settings.
        </p>
        <label>
          Service types (comma-separated)
          <input
            type="text"
            placeholder="_axis-video._tcp"
            .value=${n.mdnsScanServices}
            ?disabled=${n.mdnsScanPending||n.mdnsScanConfirming}
            @input=${h=>this.interfaces.update({mdnsScanServices:h.target.value})}
          />
        </label>
        <p>Leave blank to send an empty service list to the device.</p>
        <label>
          Scan duration (seconds)
          <input
            type="number"
            min="1"
            max="15"
            step="1"
            .value=${n.mdnsScanSeconds}
            ?disabled=${n.mdnsScanPending||n.mdnsScanConfirming}
            @input=${h=>this.interfaces.update({mdnsScanSeconds:h.target.value})}
          />
        </label>
        ${g?p:o`<p>Enter a whole number from 1 to 15 seconds.</p>`}
        ${n.mdnsScanConfirming?o`<p>
                  Confirm a ${l}-second scan for
                  ${n.mdnsScanServices.trim()||"an empty service list"}.
                </p>
                <div class="actions">
                  <axis-button
                    ?disabled=${!e||n.mdnsScanPending}
                    @click=${()=>this.interfaces.scanMdns(t.serial)}
                    >Confirm scan</axis-button
                  >
                  <axis-button
                    @click=${()=>this.interfaces.update({mdnsScanConfirming:!1})}
                    >Cancel scan</axis-button
                  >
                </div>`:o`<axis-button
                ?disabled=${!e||n.mdnsPending||n.mdnsScanPending||!!r||!g}
                @click=${()=>this.interfaces.update({mdnsScanConfirming:!0,mdnsScanError:""})}
                >Review scan</axis-button
              >`}
        ${n.mdnsScanPending?o`<p role="status">
                ${n.mdnsScanSerial===t.serial?"The device is scanning\u2026":"A scan on another device is still running\u2026"}
              </p>`:p}
        ${n.mdnsScanError?o`<p class="error" role="alert">${n.mdnsScanError}</p>`:p}
        ${n.mdnsScanResults?n.mdnsScanResults.length?o`<ul>
                  ${n.mdnsScanResults.map(h=>o`<li>
                        <h4>
                          ${h.friendly_name||h.hostname||"Unnamed device"}
                        </h4>
                        <dl>
                          <dt>Friendly name</dt>
                          <dd>${h.friendly_name}</dd>
                          <dt>Hostname</dt>
                          <dd>${h.hostname}</dd>
                          <dt>Interface</dt>
                          <dd>${h.interface}</dd>
                          <dt>IPv4 addresses</dt>
                          <dd>${h.ipv4_address.join(", ")||"None"}</dd>
                          <dt>IPv6 addresses</dt>
                          <dd>${h.ipv6_address.join(", ")||"None"}</dd>
                        </dl>
                        <h5>Services</h5>
                        ${h.device_services.length?o`<ul>
                                ${h.device_services.map(m=>o`<li>
                                      <dl>
                                        <dt>Name</dt>
                                        <dd>${m.name}</dd>
                                        <dt>Port</dt>
                                        <dd>${m.port}</dd>
                                        <dt>TXT</dt>
                                        <dd>${m.txt}</dd>
                                      </dl>
                                    </li>`)}
                              </ul>`:o`<p>No services reported.</p>`}
                      </li>`)}
                </ul>`:o`<p>No devices found.</p>`:p}
      </section>
    `}renderFirmware(t,e,i){if(!Ee(i))return o`<p class="error" role="alert">
        Invalid firmware status response.
      </p>`;let s=this.interfaces.state,n=i.status,r=n.active_firmware_part===null,c=e&&!s.firmwarePending&&this.views.resultStatus(t.serial,"firmware_management")==="fresh",d=(l,g,h)=>o`<axis-button
        ?disabled=${!c||!h}
        @click=${()=>this.interfaces.update({firmwareConfirm:g,firmwareMessage:""})}
        >${l}</axis-button
      >`;return o`
      <dl>
        <dt>Active firmware</dt>
        <dd>${n.active_firmware_version}</dd>
        ${r?p:o`
                <dt>Active part</dt>
                <dd>${n.active_firmware_part}</dd>
                <dt>Previous firmware</dt>
                <dd>${n.inactive_firmware_version??"Not reported"}</dd>
                <dt>Committed</dt>
                <dd>
                  ${n.is_committed===null?"Not reported":n.is_committed?"Yes":"No"}
                </dd>
                <dt>Pending commit</dt>
                <dd>${n.pending_commit??"Not reported"}</dd>
                <dt>Rollback time at last read</dt>
                <dd>
                  ${n.time_to_rollback===null?"Not reported":`${n.time_to_rollback} seconds`}
                </dd>
                <dt>Last upgrade</dt>
                <dd>${n.last_upgrade_at??"Not reported"}</dd>
                <dt>Supported API versions</dt>
                <dd>${i.versions.join(", ")||"None reported"}</dd>
              `}
      </dl>
      ${ct(this.host.online,t.serial,e)}
      <p>
        Firmware actions require administrator access. Refresh status before
        making changes.
      </p>
      ${r?p:o`<div class="actions">
              ${d("Commit firmware","commit",n.is_committed===!1)}
              ${d("Rollback firmware","rollback",n.inactive_firmware_version!==null)}
              ${d("Purge previous firmware","purge",n.inactive_firmware_version!==null&&n.is_committed===!0)}
              ${d("Stop automatic rollback","stop_auto",n.time_to_rollback!==null)}
              ${d("Factory default","factory_default",!0)}
            </div>`}
      <axis-button
        class="firmware-upgrade-trigger"
        ?disabled=${!c||n.is_committed===!1}
        @click=${this.interfaces.openFirmwareUpgrade}
        >Upgrade firmware</axis-button
      >
      ${n.is_committed===!1?o`<p>Commit the active firmware before upgrading.</p>`:p}
      ${s.firmwareConfirm&&s.firmwareConfirm!=="upgrade"?o`
              <p role="alert">
                Confirm ${s.firmwareConfirm.replace("_"," ")} for
                ${I(t)} (${t.serial}).
                ${s.firmwareConfirm==="rollback"?"The device reboots and restores the previous configuration; application data is not rolled back.":""}
                ${s.firmwareConfirm==="purge"?"The previous firmware is removed and rollback will no longer be possible.":""}
                ${s.firmwareConfirm==="stop_auto"?"Stopping the timer does not commit the firmware.":""}
                ${s.firmwareConfirm==="factory_default"?"The device reboots and removes or resets applications. Hard reset also resets the network address.":""}
              </p>
              ${s.firmwareConfirm==="factory_default"?o`<label
                      >Reset mode
                      <select
                        .value=${s.firmwareMode==="hard"?"hard":"soft"}
                        ?disabled=${s.firmwarePending}
                        @change=${l=>this.interfaces.update({firmwareMode:l.currentTarget.value==="hard"?"hard":"soft"})}
                      >
                        <option value="soft">Soft</option>
                        <option value="hard">Hard</option>
                      </select></label
                    >`:p}
              <axis-button
                variant="brand"
                .busy=${s.firmwarePending}
                ?disabled=${!c}
                @click=${()=>this.interfaces.firmwareWrite(t.serial)}
                >Confirm</axis-button
              >
              <axis-button
                ?disabled=${s.firmwarePending}
                @click=${()=>this.interfaces.update({firmwareConfirm:null})}
                >Cancel</axis-button
              >
            `:p}
    `}renderFirmwareUpgrade(t,e){let i=this.interfaces.state,s=this.views.data(t.serial).interfaceResults?.get("firmware_management"),n=Ee(s)&&s.status.active_firmware_part===null,r=e&&!i.firmwarePending&&Ee(s)&&s.status.is_committed!==!1&&this.views.resultStatus(t.serial,"firmware_management")==="fresh";return o`
      <axis-dialog
        class="firmware-upgrade"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"firmware-upgrade-dialog"}
        .heading=${"Upgrade firmware"}
        .closeDisabled=${i.firmwarePending}
        .preventDrops=${!0}
        @axis-close=${this.interfaces.closeFirmwareUpgrade}
        @axis-cancel=${this.interfaces.closeFirmwareUpgrade}
        .content=${o`
          <p>
            Choose a server image or upload a firmware .bin file up to 1024 MB
            (1 GiB) for ${I(t)} (${t.serial}). Administrator
            credentials are required.
          </p>
          <p role="alert">
            ${n?"The device reboots after upgrading. A hard reset also resets network settings and applications.":o`Starting an upgrade removes the previous firmware even if
                  the upgrade fails. The device reboots. Downgrades require a
                  hard factory default. Soft and hard resets remove or reset
                  applications; a hard reset also resets network settings.`}
          </p>
          ${!r&&!i.firmwarePending?o`<p class="error" role="alert">Firmware status is not fresh, the device is disconnected, or the active firmware needs to be committed. Close this dialog and refresh the interface before upgrading.</p>`:p}
          <h3>Suggested server images</h3>
          <p>
            These suggestions use saved device information and unverified image
            metadata. Signatures and compatibility are not verified; the device
            must validate the image.
          </p>
          ${this.interfaces.firmwareMatches(t.serial).length?this.interfaces.firmwareMatches(t.serial).map(({image:c,reason:d,comparison:l})=>o`
                      <axis-button
                        ?disabled=${!r}
                        @click=${()=>this.interfaces.update({firmwareImage:c,firmwareFile:null,firmwareFileError:""})}
                        >Select ${c.filename} —
                        ${c.version||"unknown version"} (${d} hint;
                        ${l==="newer"?"newer than last known":"version comparison unknown"})</axis-button
                      >
                    `):o`<p>
                  No unverified suggestions available. Configure or scan a
                  firmware folder in server settings.
                </p>`}
          <h3>Choose a firmware file</h3>
          <div
            class="installation-drop"
            role="region"
            aria-label="Firmware file drop area"
            ?data-dragging=${i.firmwareDragging}
            @dragover=${c=>{c.preventDefault(),r&&c.dataTransfer?.types.includes("Files")&&(c.dataTransfer.dropEffect="copy",this.interfaces.update({firmwareDragging:!0}))}}
            @dragleave=${c=>{(!(c.relatedTarget instanceof Node)||!c.currentTarget.contains(c.relatedTarget))&&this.interfaces.update({firmwareDragging:!1})}}
            @drop=${c=>{if(c.preventDefault(),this.interfaces.update({firmwareDragging:!1}),!!r){if(!c.dataTransfer?.files.length){this.interfaces.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Drop one firmware file."});return}this.interfaces.selectFirmwareFile(c.dataTransfer.files)}}}
          >
            <p>Drag and drop a firmware file here</p>
            <span>or</span>
            <axis-button
              class="firmware-choose-file"
              ?disabled=${!r}
              @click=${c=>c.currentTarget.closest("axis-dialog")?.querySelector(".firmware-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="firmware-file"
              type="file"
              accept=".bin"
              hidden
              ?disabled=${!r}
              @change=${c=>{let d=c.currentTarget;this.interfaces.selectFirmwareFile(d.files),d.value=""}}
            />
          </div>
          <section class="firmware-selection" aria-label="Selected firmware">
            <h3>Selected firmware</h3>
            <p role="status">
              ${i.firmwareImage?o`<strong>Selected:</strong> ${i.firmwareImage.filename} — ${i.firmwareImage.version||"unknown version"}`:i.firmwareFile?o`<strong>Selected:</strong> ${i.firmwareFile.name}`:"No firmware file selected."}
            </p>
            ${i.firmwareFile||i.firmwareImage?o`<p>
                      Source:
                      ${i.firmwareImage?"Server folder; match and signature are unverified.":"Uploaded file."}
                      The device checks the firmware file and compatibility.
                    </p>
                    <axis-button
                      ?disabled=${!r}
                      @click=${()=>this.interfaces.update({firmwareFile:null,firmwareImage:null,firmwareFileError:""})}
                      >Change selection</axis-button
                    >`:p}
          </section>
          <h3>Upgrade options</h3>
          <label
            >Factory default mode
            <select
              ?disabled=${!r}
              .value=${i.firmwareMode}
              @change=${c=>{let d=c.currentTarget.value;(d==="none"||d==="soft"||d==="hard")&&this.interfaces.update({firmwareMode:d})}}
            >
              <option value="none">Preserve settings</option>
              <option value="soft" ?disabled=${n}>Soft reset</option>
              <option value="hard">Hard reset</option>
            </select>
          </label>
          ${n?p:o`<label
                    >Automatic commit
                    <select
                      ?disabled=${!r}
                      .value=${i.firmwareCommit}
                      @change=${c=>{let d=c.currentTarget.value;(d==="default"||d==="never"||d==="boot"||d==="started")&&this.interfaces.update({firmwareCommit:d})}}
                    >
                      <option value="default">Default</option>
                      <option value="never">Never</option>
                      <option value="boot">On boot</option>
                      <option value="started">After startup</option>
                    </select>
                  </label>
                  <label
                    >Automatic rollback (default, never, or minutes)
                    <input
                      type="text"
                      .value=${i.firmwareRollback}
                      ?disabled=${!r}
                      @input=${c=>this.interfaces.update({firmwareRollback:c.currentTarget.value,firmwareFileError:""})}
                    />
                  </label>`}
          ${i.firmwareFileError?o`<p class="error" role="alert">${i.firmwareFileError}</p>`:p}
          ${i.firmwarePending?o`<p role="status">Uploading firmware and requesting upgrade…</p>`:p}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${i.firmwarePending}
              ?disabled=${!r||!i.firmwareFile&&!i.firmwareImage}
              @click=${()=>{this.interfaces.update({firmwareConfirm:"upgrade"}),this.interfaces.firmwareWrite(t.serial)}}
              >Confirm upgrade</axis-button
            >
            <axis-button
              ?disabled=${i.firmwarePending}
              @click=${this.interfaces.closeFirmwareUpgrade}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `}definition(t){return Object.hasOwn(this.definitions,t)?this.definitions[t]:bt}editable({device:t,connected:e,pending:i,name:s},n){return e&&!i&&!n&&this.views.resultStatus(t.serial,s)==="fresh"}portControls(t){let{device:e}=t;return{states:this.views.data(e.serial).portStates,enabled:this.editable(t,this.interfaces.state.portPending),edit:this.interfaces.state.portEdit?.serial===e.serial?this.interfaces.state.portEdit:null,start:(i,s,n,r)=>this.interfaces.editPort(e.serial,i,s,n,r),change:(i,s)=>this.interfaces.changePort(i,s),save:()=>{this.interfaces.savePort()},cancel:()=>this.interfaces.cancelPort(),toggle:(i,s)=>{this.interfaces.togglePort(e.serial,i,s)},toggleManaged:(i,s)=>{this.interfaces.toggleManagedPort(e.serial,i,s)}}}renderInterfaceDialog(t,e){let i=this.interfaces.state.selected,s=this.views.data(t.serial).interfaces?.find(E=>E.name===i),n=i?gt(i,s?.configuration_api_id).title:"",r=i?this.views.pending(t.serial,this.interfaces.readKey(i)):!1,c=i?this.views.resultRefresh(t.serial,i)?.error:"",d=this.views.data(t.serial).interfaceResults,l=this.interfaces.state.eventTopic,g=d?.get("event_instances"),h=l!==null&&g!==null&&typeof g=="object"&&!Array.isArray(g)&&Object.hasOwn(g,l),m=h?Object.entries(g).find(([E])=>E===l)?.[1]:void 0,f=l!==null?B(l):null,u=this.interfaces.state.configurationApi,w=d?.get("device_configuration"),y=u!==null&&w&&typeof w=="object"&&!Array.isArray(w)?Object.entries(w).find(([E])=>E===u)?.[1]:void 0,S=$t(y)?y:null,A=i?this.definition(i):bt;return o`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${i?`Interface: ${n}`:"Interface details"}
        .covered=${A.covered?.()??!1}
        .autofocusClose=${!0}
        .closeDisabled=${this.interfaces.state.firmwarePending}
        @axis-close=${this.interfaces.close}
        @axis-cancel=${this.interfaces.close}
        .extraControls=${o`
          <axis-button
            .busy=${r}
            ?disabled=${!e||r||!i||this.interfaces.state.mdnsPending||this.interfaces.state.mdnsScanPending||this.interfaces.state.pirPending||this.interfaces.state.portPending||this.interfaces.state.firmwarePending}
            @click=${()=>i&&this.interfaces.show(t.serial,i,!0)}
            >Refresh interface</axis-button
          >
        `}
        .content=${o`
          <p>${A.description}</p>
          ${A.notices?.(t)??p}
          ${r&&!(i&&d?.has(i))?o`<p role="status">Reading interface…</p>`:p}
          ${c?o`<p class="error" role="alert">${c}</p>
                  <axis-button
                    ?disabled=${!e||r}
                    @click=${()=>i&&this.interfaces.show(t.serial,i,!0)}
                    >Retry ${n}</axis-button
                  >`:p}
          ${i&&d?.has(i)?(A.render??this.renderItems)({device:t,connected:e,pending:r,name:i,result:d.get(i)}):p}
        `}
      ></axis-dialog>
      <axis-dialog
        class="configuration-api-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"configuration-api-details-dialog"}
        .heading=${S?`API: ${ie(S.api_id)} (${S.major_version})`:"API details"}
        .autofocusClose=${!0}
        @axis-close=${this.interfaces.closeConfigurationApi}
        @axis-cancel=${this.interfaces.closeConfigurationApi}
        .content=${S?Cn(S,this.interfaces.state.configurationApiRaw,()=>this.interfaces.update({configurationApiRaw:!this.interfaces.state.configurationApiRaw}),e,this.interfaces.state.configurationResource,E=>{this.interfaces.readConfigurationResource(t.serial,S.api_id,S.major_version,E)}):o`<p>This API is no longer reported.</p>`}
      ></axis-dialog>
      ${this.renderFirmwareUpgrade(t,e)}
      <axis-dialog
        class="event-instance-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-instance-details-dialog"}
        .heading=${f?`Event: ${f.title}`:"Event details"}
        .extraHeader=${f?.subtitle?o`<p class="application-meta">${f.subtitle}</p>`:p}
        .autofocusClose=${!0}
        @axis-close=${this.interfaces.closeEvent}
        @axis-cancel=${this.interfaces.closeEvent}
        .content=${h?o`<p>Read-only event definition, not a live event.</p>
                ${xn(m)}`:o`<p>This event is no longer reported.</p>`}
      ></axis-dialog>
    `}renderSavedView(t,e){if(this.host.state.deviceView==="Health"){let u=this.views.refresh(t.serial,"Health")?.error;return o`
        ${u?o`<p class="error" role="alert">${u}</p>
                <axis-button
                  ?disabled=${!e||this.host.state.loading==="view"}
                  @click=${()=>this.host.showView(t.serial,"Health",!0)}
                  >Retry device information</axis-button
                >`:p}
        <axis-device-health
          .device=${t}
          .health=${this.views.data(t.serial).health??null}
          .loading=${this.host.state.loading==="view"}
        ></axis-device-health>
      `}let{apis:i,interfaces:s}=this.views.data(t.serial),n=i?.some(u=>u.id==="device-config"),r=this.views.data(t.serial).interfaceResults?.get("device_configuration"),c=n&&r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r):[],d=this.views.resultRefresh(t.serial,"device_configuration")?.error,l=[...this.interfaces.state.showDiscoveryApis?(i??[]).map(u=>({source:"discovery",name:u.name||u.id,api:u})):[],...this.interfaces.state.showConfigurationApis?c.flatMap(([u,w])=>$t(w)?[{source:"configuration",name:ie(w.api_id),id:u,api:w}]:[]):[]],g=k(s??[],u=>gt(u.name,u.configuration_api_id).title),h=g.filter(u=>u.supported||u.availability==="unknown"||u.name==="firmware_management"),m=g.filter(u=>!u.supported&&u.availability!=="unknown"&&u.name!=="firmware_management"),f=u=>{let w=gt(u.name,u.configuration_api_id),y=ht(u.name),S=u.availability==="unknown",A=S?u.discovery_error==="authentication"?"Availability unknown; authentication required":u.discovery_error==="permission"?"Availability unknown; discovery permission denied":"Availability unknown":u.supported?"Supported":"Unsupported",E=[u.name==="firmware_management"&&!u.supported?"Legacy upgrades available; modern firmware controls are not advertised.":w.source?[w.description,w.source,u.api_version?`v${u.api_version}`:"",A,`API: ${u.configuration_api_id||u.api_id||"Not reported"}`].filter(Boolean).join(" \xB7 "):`${A} \u2014 API: ${u.api_id||"Not reported"} \u2014 Version ${u.api_version||"Unknown"}`,`${u.initialized?"Initialized":"Not initialized"} \u2014 ${u.items??"Unknown"} items \u2014 ${S?"Advertisement unknown":u.listed?"Advertised":"Not advertised"}`,`${y?`Opens ${Re(y)}`:this.definition(u.name).opens} \u2014 ${u.probe_attempted?u.probe_succeeded?"Probe succeeded":"Probe failed":"Not probed"}`];return o`<li>
        <axis-button
          data-interface=${u.name}
          aria-label=${w.title}
          title=${E.join(". ")}
          class=${u.name==="applications"?"application-trigger":u.name==="api_discovery"?"api-trigger":""}
          .pressed=${this.interfaces.state.selected===u.name}
          .busy=${this.views.pending(t.serial,this.interfaces.readKey(u.name))}
          ?disabled=${!e||!u.supported&&!S&&u.name!=="firmware_management"||this.interfaces.state.restartPending}
          @click=${()=>this.interfaces.show(t.serial,u.name)}
        >
          <span class="application-info">
            <span class="view-label">
              ${w.title}
              ${y?p:o`<axis-view-status
                      aria-hidden="true"
                      .state=${this.views.resultStatus(t.serial,u.name)}
                      .refreshedAt=${this.views.resultRefresh(t.serial,u.name)?.refreshedAt??null}
                    ></axis-view-status>`}
            </span>
            ${E.map($=>o`<span class="application-meta">${$}</span>`)}
          </span>
        </axis-button>
      </li>`};return o`
      <axis-card>
        ${this.host.state.deviceView==="APIs"?o`<div class="api-heading">
                <h3>APIs</h3>
                <div
                  class="api-source-filters"
                  role="group"
                  aria-label="API sources"
                >
                  <label
                    ><input
                      type="checkbox"
                      .checked=${this.interfaces.state.showDiscoveryApis}
                      @change=${u=>this.interfaces.update({showDiscoveryApis:u.target.checked})}
                    />
                    API Discovery</label
                  >
                  <label
                    ><input
                      type="checkbox"
                      .checked=${this.interfaces.state.showConfigurationApis}
                      @change=${u=>this.interfaces.update({showConfigurationApis:u.target.checked})}
                    />
                    Device Configuration</label
                  >
                </div>
              </div>`:o`<h3>${this.host.state.deviceView}</h3>`}
        ${this.host.state.deviceView==="APIs"&&this.views.refresh(t.serial,"APIs")?.error?o`<p class="error" role="alert">
                  ${this.views.refresh(t.serial,"APIs")?.error}
                </p>
                <axis-button
                  ?disabled=${!e||this.host.state.loading==="view"}
                  @click=${()=>this.host.showView(t.serial,"APIs",!0)}
                  >Retry APIs</axis-button
                >`:p}
        ${this.host.state.deviceView==="APIs"&&i?.length===0?o`<p>No APIs reported by the device.</p>`:p}
        ${this.host.state.deviceView==="APIs"&&!this.interfaces.state.showDiscoveryApis&&!this.interfaces.state.showConfigurationApis?o`<p>Enable a source to see its APIs.</p>`:p}
        ${this.host.state.deviceView==="APIs"&&n&&d?o`<p class="error" role="alert">
                  Device Configuration discovery failed: ${d}
                </p>
                <axis-button
                  ?disabled=${!e||this.views.pending(t.serial,this.interfaces.readKey("device_configuration"))}
                  @click=${()=>this.interfaces.refreshConfigurationCatalog(t.serial)}
                  >Retry Device Configuration</axis-button
                >`:p}
        ${this.host.state.deviceView==="APIs"&&n&&this.views.pending(t.serial,this.interfaces.readKey("device_configuration"))?o`<p role="status">Reading Device Configuration APIs…</p>`:p}
        ${this.host.state.deviceView==="APIs"&&n&&r!==void 0&&(!r||typeof r!="object"||Array.isArray(r)||c.some(([,u])=>!$t(u)))?o`<p>
                Some Device Configuration API data could not be displayed. Open
                Device Configuration APIs in Interfaces to inspect the raw data.
              </p>`:p}
        ${this.host.state.deviceView==="Interfaces"&&this.views.refresh(t.serial,"Interfaces")?.error?o`<p class="error" role="alert">
                  ${this.views.refresh(t.serial,"Interfaces")?.error}
                </p>
                <axis-button
                  ?disabled=${!e||this.host.state.loading==="view"||this.interfaces.state.restartPending}
                  @click=${()=>this.host.showView(t.serial,"Interfaces",!0)}
                  >Retry interfaces</axis-button
                >`:p}
        ${this.host.state.deviceView==="Interfaces"&&s?.length===0?o`<p>No interfaces reported by the device.</p>`:p}
        ${this.host.state.deviceView==="Interfaces"?o`
                ${this.interfaces.state.restartConfirming?o`<p>
                          Restart ${I(t)} (${t.serial})?
                        </p>
                        <div class="actions">
                          <axis-button
                            variant="brand"
                            .busy=${this.interfaces.state.restartPending}
                            ?disabled=${this.interfaces.state.restartPending||!e}
                            @click=${()=>this.interfaces.restart(t)}
                            >Confirm restart</axis-button
                          >
                          <axis-button
                            ?disabled=${this.interfaces.state.restartPending}
                            @click=${()=>this.interfaces.update({restartConfirming:!1})}
                            >Cancel</axis-button
                          >
                        </div>`:o`<axis-button
                        ?disabled=${!e||this.interfaces.state.restartPending}
                        @click=${()=>{this.interfaces.update({restartMessage:""}),this.interfaces.update({restartConfirming:!0})}}
                        >Restart device</axis-button
                      >`}
                ${this.interfaces.state.restartMessage?o`<p
                        role=${this.interfaces.state.restartFailed?"alert":"status"}
                      >
                        ${this.interfaces.state.restartMessage}
                      </p>`:p}
              `:p}
        ${this.host.state.deviceView==="Interfaces"&&h.length?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"Interfaces"}
                .items=${h.map(f)}
              ></axis-button-list>`:p}
        ${this.host.state.deviceView==="Interfaces"&&m.length?o`<details class="unsupported-interfaces">
                <summary>
                  Unsupported interfaces (${m.length})
                </summary>
                <axis-button-list
                  .eventContext=${this.host.eventContext}
                  .label=${"Unsupported interfaces"}
                  .items=${m.map(f)}
                ></axis-button-list>
              </details>`:p}
        ${this.host.state.deviceView==="APIs"&&i?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"APIs"}
                .items=${k(l,u=>u.name).map(u=>{if(u.source==="configuration"){let{api:$,id:F}=u;return o`<li>
                      <axis-button
                        data-configuration-api=${F}
                        @click=${()=>this.interfaces.openConfigurationApiFromPage(F)}
                      >
                        <span class="application-info">
                          <span>${u.name}</span>
                          <span class="application-meta">
                            Device Configuration · ID: ${$.api_id} — Version
                            ${typeof $.version=="string"&&$.version?$.version:$.major_version}
                            — Status:
                            ${typeof $.state=="string"&&$.state?$.state:"Unknown"}
                          </span>
                          <span class="application-meta"
                            >Opens discovery details</span
                          >
                        </span>
                      </axis-button>
                    </li>`}let{api:w}=u,y=w.interface_name||(w.id?s?.find($=>$.api_id===w.id&&$.supported)?.name:void 0),S=y?ht(y):null,A=An(w.doc_link),E=y?S?`Opens ${Re(S)}`:y==="io_port_management"?`Opens port controls: ${y}`:`Opens read-only details: ${y}`:A?w.doc_link:"Documentation unavailable";return o`<li>
                    <axis-button
                      data-interface=${y??p}
                      aria-label=${y?w.name||w.id:p}
                      title=${y?E:p}
                      href=${!y&&A?A.href:p}
                      target=${!y&&A?"_blank":p}
                      rel=${!y&&A?"noopener noreferrer":p}
                      .busy=${!!(y&&this.views.pending(t.serial,this.interfaces.readKey(y)))}
                      ?disabled=${y?!e||this.interfaces.state.restartPending:!A}
                      @click=${()=>y&&this.interfaces.show(t.serial,y)}
                    >
                      <span class="application-info">
                        <span class="view-label">
                          ${w.name||w.id}
                          ${y&&!S?o`<axis-view-status
                                  aria-hidden="true"
                                  .state=${this.views.resultStatus(t.serial,y)}
                                  .refreshedAt=${this.views.resultRefresh(t.serial,y)?.refreshedAt??null}
                                ></axis-view-status>`:p}
                        </span>
                        <span class="application-meta">
                          API Discovery · ID: ${w.id} — Version
                          ${w.version||"Unknown"} — Status:
                          ${w.status||"Unknown"}
                        </span>
                        <span class="application-meta"> ${E} </span>
                      </span>
                    </axis-button>
                  </li>`})}
              ></axis-button-list>`:p}
      </axis-card>
    `}};var kn=[["architecture","Architecture"],["brand","Brand"],["build_date","Build date"],["hardware_id","Hardware ID"],["product_short_name","Product short name"],["product_type","Product type"],["product_variant","Product variant"],["soc","SoC"],["soc_serial_number","SoC serial number"],["web_url","Web URL"]],oi=class extends L{constructor(){super(...arguments);this.device=null;this.health=null;this.loading=!1}static{this.properties={device:{attribute:!1},health:{attribute:!1},loading:{type:Boolean}}}static{this.styles=ce}render(){if(!this.device)return p;let e=this.health?.serial===this.device.serial,i=this.health?.device_information;return o`
      <axis-card>
        <h3>Device information</h3>
        ${!this.loading&&!this.health?o`<p>No live device information available. Check the connection and select Device information again to retry.</p>`:p}
        ${this.health?o`
                ${e?p:o`<p class="warning">Warning: the connected device serial does not match the saved target.</p>`}
                <dl>
                  ${e?o`<dt>Serial</dt>
                          <dd>${this.health.serial||"Not reported"}</dd>`:o`<dt>Saved serial</dt>
                          <dd>${this.device.serial}</dd>
                          <dt>Reported serial</dt>
                          <dd>${this.health.serial||"Not reported"}</dd>`}
                  <dt>Product</dt>
                  <dd>${this.health.product||"Not reported"}</dd>
                  <dt>Model</dt>
                  <dd>${this.health.model||"Not reported"}</dd>
                  <dt>Firmware</dt>
                  <dd>${this.health.firmware_version||"Not reported"}</dd>
                  ${i?kn.map(([s,n])=>o`
                            <dt>${n}</dt>
                            <dd>${i[s]||"Not reported"}</dd>
                          `):p}
                  <dt>Read at</dt>
                  <dd>${this.health.observed_at}</dd>
                </dl>
              `:p}
      </axis-card>
    `}};customElements.define("axis-device-health",oi);var li=class extends HTMLElement{constructor(){super(...arguments);this.titleText="";this.body=p;this.kind="";this.disabled=!1;this.isCovered=!1;this.preventFileDrops=!1;this.controls=p;this.header=p;this.bodyClass="";this.focusClose=!1;this.eventHost=null;this.requestClose=e=>{e.preventDefault(),e.stopPropagation(),this.dispatchEvent(new Event("axis-close"))};this.requestCancel=e=>{e.preventDefault(),e.stopPropagation(),this.dispatchEvent(new CustomEvent("axis-cancel",{detail:e}))};this.preventDrop=e=>{this.preventFileDrops&&e.preventDefault()}}set eventContext(e){this.eventHost=e,this.renderDialog()}set heading(e){this.titleText=e,this.renderDialog()}set content(e){this.body=e,this.renderDialog()}set dialogClass(e){this.kind=e,this.renderDialog()}set closeDisabled(e){this.disabled=e,this.renderDialog()}set covered(e){this.isCovered=e,this.renderDialog()}set preventDrops(e){this.preventFileDrops=e,this.renderDialog()}set extraControls(e){this.controls=e,this.renderDialog()}set extraHeader(e){this.header=e,this.renderDialog()}set contentClass(e){this.bodyClass=e,this.renderDialog()}set autofocusClose(e){this.focusClose=e,this.renderDialog()}connectedCallback(){this.renderDialog()}syncOpen(e){let i=this.querySelector("dialog");i&&(e&&!i.open?i.showModal():!e&&i.open&&i.close())}renderDialog(){!this.isConnected||!this.eventHost||ne(o`
        <dialog
          class="axis-dialog ${this.kind}"
          aria-labelledby=${`${this.kind||"axis-dialog"}-title`}
          ?data-covered=${this.isCovered}
          @cancel=${this.requestCancel}
          @dragover=${this.preventDrop}
          @drop=${this.preventDrop}
        >
          <div class="dialog-header">
            <header class="dialog-heading">
              <h2 id=${`${this.kind||"axis-dialog"}-title`}>
                ${this.titleText}
              </h2>
              <div class="dialog-controls">
                ${this.controls}
                <button
                  type="button"
                  ?autofocus=${this.focusClose}
                  ?disabled=${this.disabled}
                  @click=${this.requestClose}
                >
                  Close
                </button>
              </div>
            </header>
            ${this.header}
          </div>
          <div class="dialog-content ${this.bodyClass}">${this.body}</div>
        </dialog>
      `,this,{host:this.eventHost})}};customElements.define("axis-dialog",li);var ci=class extends L{constructor(){super(...arguments);this.state="unavailable";this.refreshedAt=null}static{this.properties={state:{reflect:!0},refreshedAt:{attribute:!1}}}static{this.styles=C`
    :host {
      display: block;
      block-size: 3px;
      border-radius: var(--axis-radius-control);
      background: var(--axis-color-danger);
    }
    :host([state="cached"]),
    :host([state="fetching"]) {
      background: var(--axis-color-warning);
    }
    :host([state="fetching"]) {
      animation: pulse 1.6s ease-in-out infinite alternate;
    }
    :host([state="fresh"]) {
      background: var(--axis-color-success);
    }
    @keyframes pulse {
      to {
        opacity: 0.55;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host([state="fetching"]) {
        animation: none;
      }
    }
  `}updated(){this.refreshedAt===null?this.removeAttribute("title"):this.title=`Last refreshed: ${new Date(this.refreshedAt).toLocaleString()}`}};customElements.define("axis-view-status",ci);var xt=class{constructor(t){this.changed=t}#e="connecting";#t="";#i="Health";#a=null;#s="";get status(){return this.#e}set status(t){t!==this.#e&&(this.#e=t,this.changed())}get selected(){return this.#t}set selected(t){t!==this.#t&&(this.#t=t,this.changed())}get deviceView(){return this.#i}set deviceView(t){t!==this.#i&&(this.#i=t,this.changed())}get loading(){return this.#a}set loading(t){t!==this.#a&&(this.#a=t,this.changed())}get error(){return this.#s}set error(t){t!==this.#s&&(this.#s=t,this.changed())}};var _n=["Health","Applications","APIs","Interfaces","Events"];function us(a,t){let e=a.getBoundingClientRect();return t.clientX<e.left||t.clientX>=e.right||t.clientY<e.top||t.clientY>=e.bottom}var En={connecting:"Connecting to Axis\u2026",connected:"Connected to Axis",reconnecting:"Reconnecting to Axis\u2026",denied:"Access link rejected","link-required":"Access link required"},di=a=>a==="https"?443:80;function Ln(a,t){let e=Number(a.get("port")),i=String(a.get("web_proto")??"");return t?.web_proto===i&&t.port===e?e:e===di(i)?0:e}function St(a,t){let e=i=>String(a.get(i)??"");return{host:e("host"),port:Ln(a,t),username:e("username"),password:e("password"),web_proto:e("web_proto"),verify_ssl:a.has("verify_ssl")}}var pi=class extends L{constructor(){super(...arguments);this.state=new xt(()=>this.requestUpdate());this.devices=[];this.discovery=null;this.deviceViews=new wt(()=>{this.syncDeviceReadLoading(),this.requestUpdate()});this.capabilities=new Map;this.registration=null;this.saving=!1;this.saveError="";this.settings=null;this.settingsPending=!1;this.settingsError="";this.connectionEdited=!1;this.connectionTest=null;this.discoveryWarning="";this.refreshId=0;this.backdropPressed=!1;this.portDrafts=new WeakMap;this.connection=new Ge(e=>this.connectionChanged(e),()=>{clearTimeout(this.identityUpdateTimer),this.identityUpdateTimer=setTimeout(()=>{this.serverSettings.loadFirmwareCatalog(),this.firmwareUpdates.online.load()},150)},e=>this.firmwareUpdates.progressChanged(e),e=>this.receiveCacheChange(e));this.events=new vt(this.connection,()=>this.requestUpdate());this.serverSettings=new Xe(this,this.connection,()=>{this.firmwareUpdates.online.clear(),this.broadcastCacheMessage({type:"cache-cleared"}),this.serverSettings.loadFirmwareCatalog()});this.firmwareUpdates=new Je({requestUpdate:()=>this.requestUpdate(),devices:()=>this.devices,catalog:()=>this.serverSettings.state.firmwareCatalog,refreshCatalog:()=>this.serverSettings.loadFirmwareCatalog(),focusTrigger:()=>{this.updateComplete.then(()=>this.renderRoot.querySelector(".updates-trigger")?.focus())}},this.connection);this.applications=new dt({connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,state:this.state,root:()=>this.renderRoot,selectedInterface:()=>this.interfaces.state.selected,setSelectedInterface:e=>{this.interfaces.update({selected:e})},requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,clearRestartConfirmation:()=>{this.interfaces.update({restartConfirming:!1})},broadcastCacheMessage:e=>this.broadcastCacheMessage(e),loadDeviceCache:e=>this.loadDeviceCache(e),showDeviceView:(e,i,s)=>this.showDeviceView(e,i,s)});this.applicationsView=new pt(this.applications,{root:()=>this.renderRoot,eventContext:this,updateComplete:()=>this.updateComplete});this.interfaces=new ut(this.connection,this.deviceViews,{state:this.state,exists:e=>this.devices.some(i=>i.serial===e),requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,syncLoading:()=>this.syncDeviceReadLoading(),openApplications:e=>this.applications.openApplications(e),showView:(e,i,s)=>this.showDeviceView(e,i,s),invalidate:(e,i)=>this.applications.invalidateDeviceViews(e,i)},e=>this.serverSettings.state.firmwareCatalog?.matches[e]??[]);this.deviceViewsView=new Ct(this.deviceViews,this.interfaces,{online:this.firmwareUpdates.online,state:this.state,showView:(e,i,s)=>this.showDeviceView(e,i,s),eventContext:this});this.preventInstallationDrop=e=>{this.applications.preventsFileDrop()&&e.preventDefault()};this.openAccessLink=()=>{let e=location.hash.slice(1)||sessionStorage.getItem("axis-token")||"";if(location.hash&&(sessionStorage.setItem("axis-token",e),history.replaceState(null,"",location.pathname)),!e){this.connection.disconnect(),this.state.status="link-required",this.state.error="Open the private URL printed when the server starts.";return}this.connection.connect(e)};this.alignDeviceDialog=()=>{let e=this.renderRoot.querySelector("dialog"),i=this.renderRoot.querySelector("axis-device-list");if(e&&i){let s=i.getBoundingClientRect().top+window.scrollY;e.style.setProperty("--axis-dialog-top",`${s}px`)}}}static{this.properties={devices:{state:!0},discovery:{state:!0},registration:{state:!0},saving:{state:!0},saveError:{state:!0},settings:{state:!0},settingsPending:{state:!0},settingsError:{state:!0},connectionEdited:{state:!0},connectionTest:{state:!0},discoveryWarning:{state:!0}}}static{this.styles=[ce,ot,Qa,ps,Ya,C`
      .live-events {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .live-events li {
        /* Skip layout and paint for rows outside the visible log. */
        content-visibility: auto;
        contain-intrinsic-size: auto 2rem;
        border-block-end: 1px solid var(--axis-color-border);
      }
      .live-events summary {
        cursor: pointer;
        padding-block: var(--axis-space-1);
        overflow-wrap: anywhere;
      }
      .live-events time,
      .event-raw time {
        font-variant-numeric: tabular-nums;
      }
      .live-events pre,
      .event-raw pre {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        margin-block: var(--axis-space-1) var(--axis-space-2);
      }
      .event-sources .button-list {
        grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
      }
      .event-unsupported {
        color: var(--axis-color-warning);
      }
      main {
        max-inline-size: var(--axis-content-width);
        margin-inline: auto;
        padding: var(--axis-space-6);
      }
      header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: baseline;
        gap: var(--axis-space-4);
      }
      .app-heading {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--axis-space-2);
        margin-block-end: var(--axis-space-4);
      }
      .app-heading h1 {
        margin-block-end: 0;
      }
      .connection-heading {
        display: inline-block;
        min-inline-size: 0;
        max-inline-size: 100%;
        margin-inline-end: auto;
      }
      .connection-status {
        display: block;
        block-size: 3px;
        margin-block-start: var(--axis-space-1);
        border-radius: var(--axis-radius-control);
        background-color: var(--axis-color-danger);
      }
      .connection-status[data-state="connected"] {
        background-color: var(--axis-color-success);
      }
      .connection-status:is(
        [data-state="connecting"],
        [data-state="reconnecting"]
      ) {
        background-color: light-dark(#a94c00, #ffd08a);
        animation: connection-pulse 1.6s ease-in-out infinite alternate;
      }
      @keyframes connection-pulse {
        to {
          opacity: 0.55;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .connection-status:is(
          [data-state="connecting"],
          [data-state="reconnecting"]
        ) {
          animation: none;
        }
      }
      .panels {
        display: grid;
        gap: var(--axis-space-4);
      }
      dialog {
        box-sizing: border-box;
        inline-size: min(
          var(--axis-content-width),
          calc(100% - var(--axis-space-4))
        );
        max-inline-size: none;
        inset-block: var(--axis-dialog-top) auto;
        margin-block: 0;
        max-block-size: calc(
          100dvh - var(--axis-dialog-top) - var(--axis-space-2)
        );
        padding: 0;
        border: var(--axis-border-width) solid var(--axis-color-border);
        border-radius: var(--axis-radius-card);
        background: var(--axis-color-background);
        color: var(--axis-color-text);
        overflow: hidden;
      }
      dialog[open] {
        display: grid;
        grid-template-rows: auto minmax(0, 1fr);
      }
      dialog::backdrop {
        background: rgb(0 0 0 / 55%);
      }
      dialog.installation-dialog,
      dialog.application-dialog,
      dialog.update-dialog,
      dialog.axis-dialog:not(.device-dialog),
      dialog.license-dialog {
        inline-size: min(36rem, calc(100% - var(--axis-space-4)));
        inset: 0;
        margin: auto;
        max-block-size: calc(100dvh - var(--axis-space-4));
      }
      .folder-browser {
        margin-block: var(--axis-space-3);
        padding: var(--axis-space-3);
        border: var(--axis-border-width) solid var(--axis-color-border);
        border-radius: var(--axis-radius-card);
      }
      .folder-browser p {
        overflow-wrap: anywhere;
      }
      .folder-list {
        display: grid;
        justify-items: start;
        gap: var(--axis-space-1);
      }
      .dialog-header {
        padding: var(--axis-space-4);
        border-block-end: var(--axis-border-width) solid
          var(--axis-color-border);
      }
      .dialog-heading {
        flex-wrap: nowrap;
        align-items: start;
      }
      .dialog-header h2 {
        margin: 0;
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      .dialog-controls {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: var(--axis-space-2);
      }
      .dialog-controls button:not(:disabled),
      .server-settings-trigger:not(:disabled),
      .updates-trigger:not(:disabled) {
        cursor: pointer;
      }
      .updates-trigger {
        display: inline-flex;
        align-items: center;
        gap: var(--axis-space-2);
      }
      .dialog-controls button:not(:disabled):hover,
      .server-settings-trigger:not(:disabled):hover,
      .updates-trigger:not(:disabled):hover {
        background: var(--axis-color-surface-muted);
      }
      .server-interfaces label {
        display: flex;
        align-items: baseline;
        gap: var(--axis-space-2);
      }
      .server-interface-detail {
        font-size: 0.875rem;
        font-weight: 400;
      }
      .device-views axis-button::part(base) {
        border-color: transparent;
        background: transparent;
      }
      .device-views axis-button.active::part(base) {
        border-color: var(--axis-color-border);
        background: var(--axis-color-surface-muted);
        color: var(--axis-color-primary);
      }
      .view-label {
        position: relative;
        display: inline-block;
      }
      .view-label axis-view-status {
        position: absolute;
        inset-block-start: 100%;
        inset-inline: 0;
      }
      .settings-form input::placeholder {
        color: color-mix(
          in srgb,
          var(--axis-color-text) 70%,
          var(--axis-color-surface)
        );
        opacity: 1;
      }
      .settings-form fieldset + fieldset {
        margin-block-start: var(--axis-space-4);
      }
      .settings-form legend {
        font-weight: var(--axis-font-weight-medium);
        margin-block-end: var(--axis-space-2);
      }
      .dialog-content {
        overflow: auto;
        overscroll-behavior: contain;
        padding: var(--axis-space-4);
      }
      dialog[data-covered] > .dialog-content {
        overflow: hidden;
      }
      .error {
        color: var(--axis-color-danger);
      }
      .cache-warning {
        color: var(--axis-color-warning);
      }
      fieldset {
        display: grid;
        gap: var(--axis-space-3);
        border: 0;
        padding: 0;
        margin: 0;
        min-inline-size: 0;
      }
      label {
        display: grid;
        gap: var(--axis-space-1);
        max-inline-size: 28rem;
      }
      .certificate {
        display: block;
      }
      input,
      select,
      button {
        font: inherit;
        color: inherit;
      }
      input:not([type="checkbox"]),
      select,
      button {
        min-block-size: var(--axis-control-height);
        padding-inline: var(--axis-space-3);
        border: var(--axis-border-width) solid var(--axis-color-border);
        border-radius: var(--axis-radius-control);
        background: var(--axis-color-surface);
      }
      .form-status,
      .connection-status [role="status"] {
        position: absolute;
        clip-path: inset(50%);
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        white-space: nowrap;
      }
    `]}connectedCallback(){super.connectedCallback(),window.addEventListener("hashchange",this.openAccessLink),window.addEventListener("resize",this.alignDeviceDialog),window.addEventListener("dragover",this.preventInstallationDrop),window.addEventListener("drop",this.preventInstallationDrop),this.openAccessLink()}disconnectedCallback(){this.events.close(),this.firmwareUpdates.dispose(),window.removeEventListener("hashchange",this.openAccessLink),window.removeEventListener("resize",this.alignDeviceDialog),window.removeEventListener("dragover",this.preventInstallationDrop),window.removeEventListener("drop",this.preventInstallationDrop),this.connection.disconnect(),super.disconnectedCallback()}receiveCacheChange(e){if(e.type==="cache-cleared"){this.firmwareUpdates.online.clear(),this.serverSettings.loadFirmwareCatalog();for(let i of this.devices)this.deviceViews.invalidateCache(i.serial),this.markDeviceViewsStale(i.serial);this.state.selected&&this.refreshActiveDeviceView(this.state.selected);return}if(e.type==="device-removed"){this.forgetRemovedDevice(e.serial);return}this.devices.some(i=>i.serial===e.serial)&&(this.serverSettings.loadFirmwareCatalog(),this.deviceViews.invalidateCache(e.serial),this.markDeviceViewsStale(e.serial),this.refreshActiveDeviceView(e.serial))}broadcastCacheMessage(e){this.connection.notifyCache(e)}markDeviceViewsStale(e){this.deviceViews.markStale(e),this.applications.markStale(e),this.requestUpdate()}refreshActiveDeviceView(e){this.state.selected!==e||this.state.status!=="connected"||this.serverSettings.state.open||this.registration||this.applications.applicationPending||this.events.open||(this.applications.applicationsOpen?this.applications.refreshActive(e):this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?this.interfaces.show(e,this.interfaces.state.selected,!0):this.showDeviceView(e,this.state.deviceView,!0))}forgetRemovedDevice(e){this.devices=this.devices.filter(i=>i.serial!==e),this.state.selected===e&&this.dismissDevice(),this.applications.forget(e),this.deviceViews.remove(e),this.requestUpdate()}updated(){let e=this.renderRoot.querySelector("dialog");if(!e)return;let i=this.serverSettings.state.open||this.registration!==null||this.state.selected!=="";this.toggleAttribute("modal-open",i||this.firmwareUpdates.open),i?(this.alignDeviceDialog(),e.open||e.showModal()):e.open&&(e.close(),this.shadowRoot?.activeElement||this.renderRoot.querySelector("h1")?.focus()),this.interfaces.syncDialog(!this.settings&&!this.applications.applicationsOpen),this.serverSettings.syncDialog(),this.applicationsView.syncDialogs(),this.renderRoot.querySelector("axis-dialog.event-log")?.syncOpen(this.events.open&&!this.settings&&this.events.selection!==null),this.renderRoot.querySelector("axis-dialog.firmware-updates")?.syncOpen(this.firmwareUpdates.open)}dismissDevice(e){if(e?.preventDefault(),this.saving||this.settingsPending||this.serverSettings.state.pending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending)return;let i=this.serverSettings.state.open;this.events.close();let s=this.state.selected;s&&this.deviceViews.dismiss(s,this.capabilities.has(s)),this.applications.dismiss(),this.registration=null,this.serverSettings.close(),this.settings=null,this.connectionTest=null,this.state.selected="",this.interfaces.reset(),this.state.loading=null,this.state.error="",i&&this.updateComplete.then(()=>this.renderRoot.querySelector(".server-settings-trigger")?.focus())}connectionChanged(e){if(this.state.status===e&&e==="reconnecting")return;let i=this.state.status==="reconnecting"&&e==="connected";if(this.state.status=e,this.firmwareUpdates.connectionChanged(e==="connected"),this.state.error=e==="denied"?"Open the private URL printed by the running server.":"",e==="connected"){this.events.open&&this.events.start(),this.refreshDevices(i),this.scanLocalNetwork(),this.applications.reconnect();return}this.events.suspend(),this.applications.disconnect(e),clearTimeout(this.identityUpdateTimer),this.serverSettings.clearFirmwareCatalog(),++this.refreshId,this.deviceViews.markStale(),this.capabilities.clear(),this.discovery&&(this.discovery={status:"interrupted",devices:this.discovery.devices}),this.registration=null,this.serverSettings.close(),this.settings=null,this.connectionTest=null,this.settingsPending=!1,this.saving=!1,this.saveError="",e!=="reconnecting"&&(this.deviceViews.clear(),this.interfaces.update({selected:null})),this.state.loading=null}async refreshDevices(e=!1){let i=++this.refreshId;try{let s=await Ui(this.connection);if(this.refreshId!==i)return;for(let n of this.devices.filter(r=>!s.some(c=>c.serial===r.serial)))this.broadcastCacheMessage({type:"device-removed",serial:n.serial});this.devices=s,this.serverSettings.loadFirmwareCatalog();for(let n of this.capabilities.keys())s.some(r=>r.serial===n)||this.capabilities.delete(n);this.deviceViews.retain(new Set(s.map(n=>n.serial))),this.applications.prune(new Set(s.map(n=>n.serial))),this.state.error="",this.state.selected&&this.devices.some(n=>n.serial===this.state.selected)?!this.events.open&&!this.applications.applicationPending&&!this.applications.applicationsOpen&&(e&&this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?await this.interfaces.show(this.state.selected,this.interfaces.state.selected,!0):await this.showDeviceView(this.state.selected,this.state.deviceView,e&&(this.state.deviceView==="Health"||this.state.deviceView==="APIs"||this.state.deviceView==="Interfaces"&&!this.interfaces.state.detailsOpen))):this.applications.applicationPending||(this.events.close(),this.state.selected="",this.interfaces.update({selected:null}),this.state.loading=null)}catch(s){this.refreshId===i&&(this.state.error=s.message)}}async scanLocalNetwork(){if(this.state.status!=="connected"||this.saving||this.discovery?.status==="scanning")return;this.registration=null;let e={status:"scanning",devices:this.discovery?.devices??[]};this.discovery=e,this.discoveryWarning="";try{let i=await qi(this.connection,s=>{if(this.discovery!==e)return;let n=new Map(e.devices.map(r=>[r.host,r]));n.set(s.host,s),e={status:"scanning",devices:[...n.values()]},this.discovery=e},s=>{this.discovery===e&&(this.discoveryWarning=s)});if(this.discovery===e){let s=new Map(i.map(r=>[r.host,r])),n=e.devices.flatMap(({host:r})=>{let c=s.get(r);return s.delete(r),c?[c]:[]});this.discovery={status:"complete",devices:[...n,...s.values()]}}}catch(i){this.discovery===e&&(this.discovery={status:"error",devices:e.devices,message:i.message})}}openRegistration(e){this.events.close(),this.connectionTest=null,this.registration=e,this.saveError="",this.state.selected=""}registrationBlock(e){if(this.discovery?.status==="scanning")return"Wait for discovery to finish before testing the connection.";let i=te(e.macaddress)??e.macaddress;return this.discovery?.status==="complete"&&this.discovery.devices.some(n=>n.host===e.host&&(te(n.macaddress)??n.macaddress)===i)?"":"This device was not confirmed. Close this form and run discovery again."}async submitRegistration(e){e.preventDefault();let i=e.currentTarget,s=this.registration;if(!(i instanceof HTMLFormElement)||!s||this.registrationBlock(s)||this.saving||this.connectionTest?.pending)return;let n=new FormData(i),r=St(n);if(!this.connectionVerified(r))return;let c=i.querySelector('input[name="password"]');c&&(c.value=""),this.connectionTest=null,this.saving=!0,this.saveError="";try{let d=await Oi(this.connection,{...r,host:s.host,alias:String(n.get("alias")??"")});if(this.registration!==s)return;this.registration=null,this.saving=!1,this.state.selected=d,this.state.deviceView="Health";let l=this.renderRoot.querySelector(".dialog-content");l&&(l.scrollTop=0),await this.refreshDevices()}catch(d){this.registration===s&&(this.saveError=d.message)}finally{this.registration===s&&(this.saving=!1)}}renderRegistration(e){let i=this.registrationBlock(e);return Ii(e.host,o`
        <axis-card>
          <h3>Save discovered device</h3>
          <p>
            ${i&&this.discovery?.status!=="scanning"?i:"Enter the device credentials to read its identity and save it locally."}
          </p>
          ${this.renderSettingsForm(e,i)}
        </axis-card>
      `)}deviceViewKey(e){return`view:${e}`}loadDeviceCache(e){return this.deviceViews.loadCache(e,i=>Hi(this.connection,e,i),i=>this.hydrateDeviceViews(e,i),()=>this.devices.some(i=>i.serial===e))}hydrateDeviceViews(e,i){let s=this.devices.find(r=>r.serial===e);if(!s)return;let n=this.deviceViews.hydrate(s,i);this.applications.hydrate(e,i,n)}syncDeviceReadLoading(){if(this.events.open){this.state.loading=null;return}let e=this.deviceViewKey(this.state.deviceView),i=!this.interfaces.state.detailsOpen||this.interfaces.state.selected===null?null:this.interfaces.readKey(this.interfaces.state.selected),s=this.deviceViews.pending(this.state.selected,e)?e:i&&this.deviceViews.pending(this.state.selected,i)?i:null;this.state.loading=s===null?null:s===e?"view":"interface"}async browseDeviceRead(e,i,s,n){return this.state.error="",this.deviceViews.read(e,i,s,n,()=>this.devices.some(r=>r.serial===e))}async showDeviceView(e,i,s=!1){if(this.applications.applicationPending)return;if(this.interfaces.hide(),i==="Events"){this.applications.applicationsOpen&&this.applications.closeApplications(!1),this.state.selected=e,this.state.error="",this.state.loading=null,this.events.show(e),this.requestUpdate();return}if(this.events.close(),i==="Applications")return this.applications.openApplications(e,s);if(this.applications.applicationsOpen&&this.applications.closeApplications(!1),this.state.selected!==e&&(this.state.selected=e,this.interfaces.update({selected:null})),this.state.deviceView!==i){let l=this.renderRoot.querySelector(".dialog-content");l&&(l.scrollTop=0)}this.state.selected=e,this.state.deviceView=i,this.loadDeviceCache(e);let n=this.deviceViewKey(i);if(this.syncDeviceReadLoading(),!s&&this.deviceViews.pending(e,n)){this.syncDeviceReadLoading();return}let r=this.deviceViews.refresh(e,i),c=this.deviceViews.data(e),d=i==="Health"?!!c.health:i==="APIs"?!!c.apis:!!c.interfaces;if(!s&&r?.error){r.persisted=!1,this.useCachedView();return}if(!s&&d&&!r?.persisted){i==="APIs"&&c.apis?.some(l=>l.id==="device-config")&&!c.interfaceResults?.has("device_configuration")&&!this.deviceViews.pending(e,"interface:device_configuration")&&!this.deviceViews.resultRefresh(e,"device_configuration")?.error&&this.interfaces.refreshConfigurationCatalog(e),this.useCachedView();return}return!s&&d&&r?.persisted&&(r.persisted=!1),i==="Health"?this.browseDeviceRead(e,n,()=>this.deviceViews.readCached(e,"Health",l=>Bi(this.connection,e,l)),l=>{let h=this.deviceViews.data(e).health,m=l.firmware_version.trim(),f=l.serial===e&&!!m&&!["unknown","<unknown>","none","n/a"].includes(m.toLowerCase()),u=this.capabilities.get(e),w=!f||u&&u.firmware!==l.firmware_version||h&&(h.serial!==l.serial||h.product!==l.product||h.model!==l.model||h.firmware_version!==l.firmware_version);w&&(f&&h&&(h.serial!==l.serial||h.product!==l.product||h.model!==l.model||h.firmware_version!==l.firmware_version)&&this.broadcastCacheMessage({type:"device-changed",serial:e}),this.applications.invalidateDeviceReadData(e,n),this.capabilities.delete(e),this.applications.forget(e),u=void 0,this.state.selected===e&&this.interfaces.update({selected:null})),f&&!u&&(u={firmware:l.firmware_version},this.capabilities.set(e,u)),f&&!w&&u?.firmware===l.firmware_version&&this.deviceViews.restoreCapabilities(e),this.deviceViews.setData(e,{...this.deviceViews.data(e),health:l}),this.serverSettings.loadFirmwareCatalog(),this.state.selected===e&&this.applications.applicationSupported===null&&this.applications.ensureApplicationSupport(e)}):i==="APIs"?this.browseDeviceRead(e,n,()=>this.deviceViews.readCached(e,"APIs",l=>Wi(this.connection,e,l)),l=>{this.deviceViews.setData(e,{...this.deviceViews.data(e),apis:l}),l.some(g=>g.id==="device-config")?this.interfaces.refreshConfigurationCatalog(e):this.deviceViews.invalidateResult(e,"device_configuration")}):this.browseDeviceRead(e,n,()=>this.deviceViews.readCached(e,"Interfaces",l=>Ki(this.connection,e,l)),l=>{let g=new Set(l.filter(m=>m.supported&&m.name!=="applications").map(m=>m.name)),h=new Map(this.deviceViews.data(e).interfaceResults);for(let m of h.keys())g.has(m)||h.delete(m);this.deviceViews.retainResults(e,g),this.deviceViews.setData(e,{...this.deviceViews.data(e),interfaces:l,interfaceResults:h}),s&&this.state.selected===e&&this.state.deviceView==="Interfaces"&&this.interfaces.update({selected:null})})}useCachedView(){this.state.error="",this.syncDeviceReadLoading()}async openSettings(e){this.events.selection&&this.events.closeSelection(),this.events.suspend(),this.connectionTest=null,this.connectionEdited=!1;let i={serial:e};this.settingsError="",this.settings=i;try{let s=await Vi(this.connection,e);if(this.settings!==i)return;this.settings={serial:e,value:s},await this.updateComplete,this.renderRoot.querySelector(".settings-form input")?.focus()}catch(s){this.settings===i&&(this.settingsError=s.message)}}async closeSettings(){this.settings=null,this.connectionTest=null,this.events.open&&this.state.status==="connected"&&this.events.start(),await this.updateComplete,this.renderRoot.querySelector(".settings-trigger")?.focus()}async submitSettings(e){e.preventDefault();let i=this.settings,s=e.currentTarget;if(!i?.value||this.settingsPending||this.connectionTest?.pending||!(s instanceof HTMLFormElement))return;let n=new FormData(s),r=St(n,i.value.device);if(!(this.needsConnectionTest(r,i.value)&&!this.connectionVerified(r))){this.settingsError="",this.settingsPending=!0;try{let c=await Ni(this.connection,i.serial,{...r,alias:String(n.get("alias")??"")});if(this.settings!==i)return;this.devices=this.devices.map(d=>d.serial===i.serial?c.device:d),this.settingsPending=!1,this.closeSettings(),c.connection_changed&&(this.applications.invalidateDeviceViews(i.serial),this.applications.forget(i.serial),this.interfaces.update({selected:null}),this.events.open?this.events.start():this.showDeviceView(i.serial,this.applications.applicationsOpen?"Applications":this.state.deviceView,!0))}catch(c){this.settings===i&&(this.settingsError=c.message)}finally{this.settings===i&&(this.settingsPending=!1)}}}renderSettings(){let e=this.settings?.value;return o`
      <axis-card>
        <h3>Device settings</h3>
        <p>These settings affect how Axis connects, not the device itself.</p>
        ${!e&&this.settingsError?o`<p class="error" role="alert">${this.settingsError}</p>`:p}
        ${e?this.renderSettingsForm(e):this.settingsError?o`<button type="button" @click=${this.closeSettings}>
                  Back
                </button>`:o`<p role="status">Loading settings…</p>`}
      </axis-card>
    `}async testConnection(e){let i=e.currentTarget,s=i instanceof HTMLElement?i.closest("form"):null;if(!s||this.connectionTest?.pending||!s.reportValidity())return;let n=this.registration,r=this.settings?.value?.device;if(!n&&!r||n&&this.registrationBlock(n))return;let c=St(new FormData(s),r),d={pending:!0};this.connectionTest=d,this.settingsError="",this.saveError="";try{let l=r?await this.connection.callWS("device/test-connection",{...c,device:r.serial}):await this.connection.callWS("devices/test-connection",c);this.connectionTest===d&&(this.connectionTest={pending:!1,draft:c,message:`Connection successful (serial: ${l}).`})}catch(l){this.connectionTest===d&&(this.connectionTest={pending:!1,failed:!0,message:l.message})}}connectionVerified(e){let i=this.connectionTest?.draft;return i!==void 0&&JSON.stringify(i)===JSON.stringify(e)}needsConnectionTest(e,i){let{device:s,username:n}=i;return e.host.trim()!==s.host||e.port!==s.port||e.web_proto!==s.web_proto||e.verify_ssl!==s.verify_ssl||e.username.trim()!==n||e.password!==""}updateConnectionTest(e){if(this.connectionTest?.pending||!(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)||e.target.name==="alias"||!(e.currentTarget instanceof HTMLFormElement)||e.type==="input"&&e.target instanceof HTMLSelectElement)return;this.connectionTest=null,this.saveError="",this.settingsError="";let i=this.settings?.value;i&&(this.connectionEdited=this.needsConnectionTest(St(new FormData(e.currentTarget),i.device),i))}switchPortProtocol(e,i){let s=e.currentTarget;if(!(s instanceof HTMLSelectElement))return;let n=s.form?.elements.namedItem("port");if(!(n instanceof HTMLInputElement))return;let r=this.portDrafts.get(s)??{protocol:i,ports:new Map};r.ports.set(r.protocol,n.value),r.protocol=s.value,n.value=r.ports.get(r.protocol)??String(di(r.protocol)),this.portDrafts.set(s,r)}renderSettingsForm(e,i=""){let s=!("device"in e),n=s?this.saving:this.settingsPending,r=this.connectionTest?.pending??!1,c=s?"Save device":"Save settings",d=this.connectionTest,l=(s||this.connectionEdited)&&!d?.draft,g=s?this.saveError:this.settingsError,h=s?e.name.trim()||e.host:I({...e.device,alias:""}),m=s?"https":e.device.web_proto,f=(s?0:e.device.port)||di(m);return o`
      <form
        class="settings-form"
        method="post"
        @submit=${s?this.submitRegistration:this.submitSettings}
        @input=${this.updateConnectionTest}
        @change=${this.updateConnectionTest}
        @keydown=${u=>{u.key!=="Enter"||u.isComposing||!(u.target instanceof HTMLInputElement)||u.target.type==="checkbox"||(u.preventDefault(),!n&&!r&&!i&&!l&&u.currentTarget instanceof HTMLFormElement&&u.currentTarget.requestSubmit())}}
      >
        <fieldset ?disabled=${n||r}>
          <legend>General</legend>
          <label>
            Alias
            <input
              name="alias"
              .value=${s?"":e.device.alias}
              placeholder=${h}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${n||r}>
          <legend>Connection</legend>
          <label>
            Address
            <input
              name="host"
              .value=${s?e.host:e.device.host}
              ?readonly=${s}
              required
            />
          </label>
          <label>
            Port
            <input
              name="port"
              type="number"
              min="1"
              max="65535"
              .value=${String(f)}
              required
            />
          </label>
          <label>
            Username
            <input
              name="username"
              autocomplete="username"
              .value=${s?"":e.username}
              required
            />
          </label>
          <label>
            ${s?"Password":"New password"}
            <input
              name="password"
              type="password"
              autocomplete=${s?"current-password":"new-password"}
              placeholder=${s?p:"Keep current password"}
              ?required=${s}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${n||r}>
          <legend>Advanced</legend>
          <label>
            Protocol
            <select
              name="web_proto"
              @change=${u=>this.switchPortProtocol(u,m)}
            >
              <option value="https" ?selected=${m==="https"}>
                HTTPS
              </option>
              <option value="http" ?selected=${m==="http"}>
                HTTP
              </option>
            </select>
          </label>
          <label class="certificate">
            <input
              name="verify_ssl"
              type="checkbox"
              .checked=${!s&&e.device.verify_ssl}
            />
            Verify HTTPS certificates
          </label>
          ${s?o`<small class="warning">
                  Turning verification off allows self-signed certificates but
                  skips certificate checks. HTTP is not encrypted. Verify the
                  address and only continue if you trust the device and network.
                </small>`:o`<small>
                  Use HTTPS with certificate verification when possible. HTTP is
                  not encrypted.
                </small>`}
        </fieldset>
        <div class="actions">
          <axis-button
            type="submit"
            variant=${g?"danger":"brand"}
            .busy=${n}
            ?disabled=${n||r||l||!!i}
            title=${i||g||(l?"Test the connection before saving.":"")}
          >
            ${c}
          </axis-button>
          <axis-button
            type="button"
            variant=${d?.failed?"danger":d?.draft?"success":"neutral"}
            .busy=${r}
            ?disabled=${n||r||!!i}
            title=${i||d?.message||""}
            @click=${this.testConnection}
          >
            Test connection
          </axis-button>
          <axis-button
            type="button"
            ?disabled=${n}
            @click=${s?this.dismissDevice:this.closeSettings}
          >
            Cancel
          </axis-button>
        </div>
        <div class="form-status" role="status">
          ${i||(d?.draft?d.message:"")}
        </div>
        <div class="form-status" role="alert">
          ${g||(d?.failed?d.message:"")}
        </div>
      </form>
    `}renderConnectionStatus(e){return o`
      <span class="connection-status" data-state=${this.state.status}>
        <span role="status">${e}</span>
      </span>
    `}renderEvents(){return o`
      <section aria-label="Live events">
        <h2>Events</h2>
        <p role=${this.events.state==="error"?"alert":"status"}>
          ${this.events.status()}
        </p>
        ${this.events.state==="error"?o`<axis-button
                data-event-retry
                ?disabled=${this.state.status!=="connected"}
                @click=${()=>this.events.start()}
                >Retry</axis-button
              >`:p}
        ${this.events.dropped?o`<p class="events-dropped">
                ${this.events.droppedMessage()}
              </p>`:p}
        ${this.events.state==="live"&&!this.events.entries.length?o`<p>Waiting for events.</p>`:p}
        <axis-button-list
          .eventContext=${this}
          .label=${"Event topics"}
          .items=${[o`<li>
              <axis-button
                data-event-all
                @click=${()=>this.events.select(null)}
                >View all events</axis-button
              >
            </li>`,...k([...this.events.groups],e=>B(e).title).map(e=>{let{title:i,subtitle:s}=B(e),n=this.events.groupSources(e),r=n.reduce((l,[,{latest:g}])=>!l||g.sequence>l.sequence?g:l,null),c=n.reduce((l,[,g])=>l+g.count,0),d=this.events.groupStatus(e);return o`<li>
                <axis-button
                  data-live-event-topic=${e}
                  @click=${()=>this.events.select(e)}
                >
                  <span class="application-info"
                    ><span>${i}</span
                    >${s?o`<span class="application-meta">${s}</span>`:p}${r?o`<span class="application-meta"
                            >${c.toLocaleString("en-US")}
                            ${c===1?"event":"events"}, last at
                            ${De(r.received)}</span
                          >`:p}${d?o`<span class="application-meta event-unsupported"
                            >${d}</span
                          >`:p}</span
                  >
                </axis-button>
              </li>`})]}
        ></axis-button-list>
      </section>
    `}closeEventLog(){let e=this.events.selection;this.events.closeSelection(),e&&M(this.updateComplete,()=>this.renderRoot,{selector:"[data-live-event-topic]",attribute:"data-live-event-topic",value:e.topic,fallback:e.topic===null?"[data-event-all]":void 0})}renderEventRow(e,i){let s=[i?B(e.group).title:"",e.sourceLabel,e.state?`state "${e.state}"`:"",e.operation,e.reading].filter(Boolean);return o`<li>
      <details>
        <summary>
          <time>${De(e.received)}</time> ${s.join(" \xB7 ")}
        </summary>
        <pre>${e.text}</pre>
      </details>
    </li>`}renderEventLog(){let i=this.events.selection?.topic??null;return o`
      <axis-dialog
        class="event-log"
        .eventContext=${this}
        .dialogClass=${"event-log-dialog"}
        .heading=${i===null?"All events":B(i).title}
        .autofocusClose=${!0}
        @axis-close=${this.closeEventLog}
        @axis-cancel=${this.closeEventLog}
        .content=${i===null?this.renderAllEvents():this.renderTopicEvents(i)}
      ></axis-dialog>
    `}renderAllEvents(){let e=this.events.newestFirst(null);return o`
      <p>
        Showing the latest 1,000 events received while this view is open. Select
        an event to see its raw data.
      </p>
      ${e.length===0?o`<p>No events in the current history.</p>`:p}
      <ol class="live-events">
        ${It(e,i=>i.sequence,i=>this.renderEventRow(i,!0))}
      </ol>
    `}renderTopicEvents(e){let i=this.events.groupSources(e),s=this.events.selectedSource();if(!s)return o`<p>No events in the current history.</p>`;let[n,{latest:r,count:c}]=s,d=this.events.sourceHistory(e,n).filter(h=>h.sequence!==r.sequence),l=c-1-d.length,g=ss(r.support);return o`
      <div class="event-sources">
        <axis-button-list
          .eventContext=${this}
          .label=${"Event sources"}
          .items=${i.map(([h,{latest:m,count:f}])=>o`<li>
                <axis-button
                  data-event-source=${m.sourceLabel}
                  variant=${h===n?"brand":"neutral"}
                  appearance=${h===n?"accent":"outlined"}
                  .pressed=${h===n}
                  @click=${()=>this.events.selectSource(h)}
                  ><span class="application-info">
                    <span>${m.sourceLabel}</span>
                    ${m.reading?o`<span class="application-meta">${m.reading}</span>`:p}
                    <span class="application-meta"
                      >${[m.state?`state "${m.state}"`:"",m.operation].filter(Boolean).join(" \xB7 ")}</span
                    >
                    <span class="application-meta"
                      >${De(m.received)} ·
                      ${f.toLocaleString("en-US")}
                      ${f===1?"event":"events"}</span
                    >
                  </span></axis-button
                >
              </li>`)}
        ></axis-button-list>
      </div>
      ${g?o`<p class="event-support">${g}</p>`:p}
      <p>Topic: <code>${r.topic||e}</code></p>
      <section class="event-raw" aria-label="Latest event">
        <h3>Latest event from ${r.sourceLabel}</h3>
        <p>Received at <time>${De(r.received)}</time></p>
        <pre>${r.text}</pre>
      </section>
      ${d.length||l?o`<section aria-label="Earlier events">
              <h3>Earlier events from ${r.sourceLabel}</h3>
              ${l?o`<p class="events-evicted">
                      ${l.toLocaleString("en-US")} earlier
                      ${l===1?"event is":"events are"} no longer in
                      the 1,000-event history.
                    </p>`:p}
              <ol class="live-events">
                ${It(d,h=>h.sequence,h=>this.renderEventRow(h,!1))}
              </ol>
            </section>`:p}
    `}renderCacheWarnings(e){if(this.events.open)return p;let i=this.applications.applicationsOpen?"Applications":this.state.deviceView,s=this.deviceViews.warnings(e,i);return s.length?s.map(n=>o`<p class="cache-warning" role="status">${n}</p>`):p}viewStatus(e,i){return this.deviceViews.status(i,e)}get deviceWritePending(){return this.settingsPending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending}get deviceDialogCovered(){return!!(this.events.open&&!this.settings&&this.events.selection||this.interfaces.state.detailsOpen&&this.interfaces.state.selected||this.serverSettings.state.group||this.applications.installationOpen||this.applications.selectedApplication||this.applications.updateApp||this.applications.licenseOpen)}viewOpen(e){return this.settings?!1:e==="Events"?this.events.open:this.events.open?!1:e==="Applications"?this.applications.applicationsOpen:!this.applications.applicationsOpen&&this.state.deviceView===e}refreshOnSelect(e){return this.settings?!1:e==="Events"?this.events.open:e==="Applications"?this.applications.applicationsOpen:!this.events.open&&!this.applications.applicationsOpen&&this.state.deviceView===e}viewBusy(e,i){return e==="Events"?this.events.open&&this.events.state==="connecting":e==="Applications"?this.applications.applicationStatus(i)==="fetching":this.deviceViews.pending(i,this.deviceViewKey(e))}navigationStatus(e,i){return e==="Events"?this.events.open&&this.events.state==="live"&&this.events.received?"fresh":"cached":e==="Applications"?this.applications.applicationStatus(i):this.viewStatus(e,i)}navigationRefreshedAt(e,i){return e==="Events"?null:e==="Applications"?this.applications.refresh(i)?.refreshedAt??null:this.deviceViews.refresh(i,e)?.refreshedAt??null}render(){let e=this.devices.find(c=>c.serial===this.state.selected),i=this.state.status==="connected",s=En[this.state.status],n=this.serverSettings.state.open||this.registration!==null||this.state.selected!=="",r=this.state.error?o`<p class="error" role="alert">${this.state.error}</p>`:p;return o`
      <main>
        <header class="app-heading">
          <div class="connection-heading" title=${s}>
            <h1 tabindex="-1">Axis devices</h1>
            ${this.renderConnectionStatus(s)}
          </div>
          <button
            type="button"
            class="updates-trigger"
            aria-label="Updates"
            aria-description=${this.firmwareUpdates.progressLabel}
            title=${this.firmwareUpdates.progressLabel}
            ?disabled=${!i||this.saving}
            @click=${this.firmwareUpdates.show}
          >
            ${ti(this.firmwareUpdates.indicator)} Updates
          </button>
          <button
            type="button"
            class="server-settings-trigger"
            ?disabled=${!i||this.saving}
            @click=${()=>{this.events.close(),this.serverSettings.open()}}
          >
            Server settings
          </button>
        </header>
        ${n?p:r}
        <axis-device-list
          .devices=${this.devices}
          .discovery=${this.discovery}
          .selected=${this.state.selected}
          .connected=${i&&!this.saving}
          .warning=${this.discoveryWarning}
          .firmwareCatalog=${this.serverSettings.state.firmwareCatalog}
          .firmwareCatalogError=${this.serverSettings.state.firmwareCatalogError}
          @axis-scan=${this.scanLocalNetwork}
          @axis-select=${c=>{this.registration=null,this.showDeviceView(c.detail,"Health")}}
          @axis-register=${c=>this.openRegistration(c.detail)}
        >
        </axis-device-list>
      </main>
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"device-dialog"}
        .heading=${this.serverSettings.state.open?"Server settings":this.registration?this.registration.name.trim()||this.registration.host:e?I(e):"Device details"}
        .covered=${this.deviceDialogCovered}
        .closeDisabled=${this.saving||this.serverSettings.state.pending||this.deviceWritePending}
        .autofocusClose=${!0}
        .contentClass=${"panels"}
        @axis-close=${this.dismissDevice}
        @pointerdown=${c=>{let d=c.target;this.backdropPressed=!1,d instanceof HTMLDialogElement&&(this.backdropPressed=us(d,c))}}
        @pointercancel=${()=>{this.backdropPressed=!1}}
        @click=${c=>{let d=c.target;this.backdropPressed&&d instanceof HTMLDialogElement&&us(d,c)&&this.dismissDevice(c),this.backdropPressed=!1}}
        @axis-cancel=${c=>{let d=c.detail;if(this.settings){d.preventDefault(),this.settingsPending||this.closeSettings();return}if(this.applications.applicationsOpen){d.preventDefault(),this.applications.closeApplications();return}this.dismissDevice(d)}}
        .extraControls=${e?o`<button
                type="button"
                class="settings-trigger"
                aria-pressed=${String(this.settings!==null)}
                ?disabled=${!i||this.deviceWritePending}
                @click=${()=>this.settings?this.closeSettings():this.openSettings(e.serial)}
              >
                Settings
              </button>`:p}
        .extraHeader=${e?o`<nav class="actions device-views" aria-label="Device views">
                ${_n.map(c=>o`
                    <axis-button
                      class=${this.viewOpen(c)?"active":""}
                      variant="neutral"
                      .pressed=${this.viewOpen(c)}
                      .busy=${this.viewBusy(c,e.serial)}
                      ?disabled=${!i||this.deviceWritePending}
                      @click=${()=>{let d=this.refreshOnSelect(c);this.settings=null,this.connectionTest=null,this.interfaces.update({restartConfirming:!1}),this.showDeviceView(e.serial,c,d)}}
                      >${o`<span class="view-label"
                        >${Re(c)}<axis-view-status
                          aria-hidden="true"
                          .state=${this.navigationStatus(c,e.serial)}
                          .refreshedAt=${this.navigationRefreshedAt(c,e.serial)}
                        ></axis-view-status
                      ></span>`}</axis-button
                    >
                  `)}
              </nav>`:p}
        .content=${o`
          ${n?r:p}
          ${e&&!this.settings?this.renderCacheWarnings(e.serial):p}
          ${this.serverSettings.state.open?ts(this.serverSettings):p}
          ${this.registration?this.renderRegistration(this.registration):p}
          ${this.settings?this.renderSettings():e&&this.events.open?this.renderEvents():e&&this.applications.applicationsOpen?this.applicationsView.renderApplications(e,i):e?this.deviceViewsView.renderSavedView(e,i):p}
        `}
      ></axis-dialog>
      ${e?this.deviceViewsView.renderInterfaceDialog(e,i):p}
      ${e&&this.events.open?this.renderEventLog():p}
      ${es(this.serverSettings)}
      ${Ja(this.firmwareUpdates,this)}
      ${e&&this.applications.applicationsOpen?this.applicationsView.renderDialogs(e,i):p}
    `}};customElements.define("axis-app",pi);
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
lit-html/directive.js:
lit-html/directives/repeat.js:
@lit/reactive-element/decorators/custom-element.js:
@lit/reactive-element/decorators/property.js:
@lit/reactive-element/decorators/state.js:
@lit/reactive-element/decorators/event-options.js:
@lit/reactive-element/decorators/base.js:
@lit/reactive-element/decorators/query.js:
@lit/reactive-element/decorators/query-all.js:
@lit/reactive-element/decorators/query-async.js:
@lit/reactive-element/decorators/query-assigned-nodes.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive-helpers.js:
lit-html/static.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/keyed.js:
@lit/reactive-element/decorators/query-assigned-elements.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/class-map.js:
lit-html/directives/if-defined.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@home-assistant/webawesome/dist/events/invalid.js:
@home-assistant/webawesome/dist/internal/size.js:
@home-assistant/webawesome/dist/internal/slot.js:
@home-assistant/webawesome/dist/internal/validators/mirror-validator.js:
@home-assistant/webawesome/dist/internal/watch.js:
@home-assistant/webawesome/dist/internal/validators/custom-error-validator.js:
@home-assistant/webawesome/dist/styles/component/host.styles.js:
@home-assistant/webawesome/dist/utilities/polyfills/stateset.js:
@home-assistant/webawesome/dist/internal/webawesome-element.js:
@home-assistant/webawesome/dist/internal/webawesome-form-associated-element.js:
@home-assistant/webawesome/dist/styles/component/size.styles.js:
@home-assistant/webawesome/dist/styles/component/variants.styles.js:
@home-assistant/webawesome/dist/translations/en.js:
@home-assistant/webawesome/dist/utilities/localize.js:
@home-assistant/webawesome/dist/events/error.js:
@home-assistant/webawesome/dist/events/load.js:
@home-assistant/webawesome/dist/components/icon/icon.styles.js:
@home-assistant/webawesome/dist/utilities/base-path.js:
@home-assistant/webawesome/dist/components/icon/library.default.js:
@home-assistant/webawesome/dist/components/icon/library.system.js:
@home-assistant/webawesome/dist/components/icon/library.js:
@home-assistant/webawesome/dist/components/icon/icon.js:
@home-assistant/webawesome/dist/components/spinner/spinner.styles.js:
@home-assistant/webawesome/dist/components/spinner/spinner.js:
@home-assistant/webawesome/dist/components/button/button.styles.js:
@home-assistant/webawesome/dist/components/button/button.js:
@home-assistant/webawesome/dist/components/card/card.styles.js:
@home-assistant/webawesome/dist/components/card/card.js:
  (*! Copyright 2026 Fonticons, Inc. - https://webawesome.com/license *)
*/
