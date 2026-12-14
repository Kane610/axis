var Pe=globalThis,De=Pe.ShadowRoot&&(Pe.ShadyCSS===void 0||Pe.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,bt=Symbol(),si=new WeakMap,he=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==bt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(De&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=si.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&si.set(t,e))}return e}toString(){return this.cssText}},ni=a=>new he(typeof a=="string"?a:a+"",void 0,bt),x=(a,...e)=>{let t=a.length===1?a[0]:e.reduce((i,s,n)=>i+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+a[n+1],a[0]);return new he(t,a,bt)},ri=(a,e)=>{if(De)a.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=Pe.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,a.appendChild(i)}},yt=De?a=>a:a=>a instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return ni(t)})(a):a;var{is:as,defineProperty:ss,getOwnPropertyDescriptor:ns,getOwnPropertyNames:rs,getOwnPropertySymbols:os,getPrototypeOf:ls}=Object,Re=globalThis,oi=Re.trustedTypes,cs=oi?oi.emptyScript:"",ds=Re.reactiveElementPolyfillSupport,ue=(a,e)=>a,ge={toAttribute(a,e){switch(e){case Boolean:a=a?cs:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,e){let t=a;switch(e){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},Fe=(a,e)=>!as(a,e),li={attribute:!0,type:String,converter:ge,reflect:!1,useDefault:!1,hasChanged:Fe};Symbol.metadata??=Symbol("metadata"),Re.litPropertyMetadata??=new WeakMap;var U=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=li){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&ss(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){let{get:s,set:n}=ns(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:s,set(r){let l=s?.call(this);n?.call(this,r),this.requestUpdate(e,l,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??li}static _$Ei(){if(this.hasOwnProperty(ue("elementProperties")))return;let e=ls(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ue("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ue("properties"))){let t=this.properties,i=[...rs(t),...os(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(yt(s))}else e!==void 0&&t.push(yt(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ri(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:ge).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let n=i.getPropertyOptions(s),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:ge;this._$Em=s;let l=r.fromAttribute(t,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(e,t,i,s=!1,n){if(e!==void 0){let r=this.constructor;if(s===!1&&(n=this[e]),i??=r.getPropertyOptions(e),!((i.hasChanged??Fe)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:n},r){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),n!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,n]of i){let{wrapped:r}=n,l=this[s];r!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};U.elementStyles=[],U.shadowRootOptions={mode:"open"},U[ue("elementProperties")]=new Map,U[ue("finalized")]=new Map,ds?.({ReactiveElement:U}),(Re.reactiveElementVersions??=[]).push("2.1.2");var Ct=globalThis,ci=a=>a,Me=Ct.trustedTypes,di=Me?Me.createPolicy("lit-html",{createHTML:a=>a}):void 0,xt="$lit$",q=`lit$${Math.random().toFixed(9).slice(2)}$`,St="?"+q,ps=`<${St}>`,X=document,me=()=>X.createComment(""),ve=a=>a===null||typeof a!="object"&&typeof a!="function",At=Array.isArray,mi=a=>At(a)||typeof a?.[Symbol.iterator]=="function",$t=`[ 	
\f\r]`,fe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,pi=/-->/g,hi=/>/g,K=RegExp(`>|${$t}(?:([^\\s"'>=/]+)(${$t}*=${$t}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ui=/'/g,gi=/"/g,vi=/^(?:script|style|textarea|title)$/i,kt=a=>(e,...t)=>({_$litType$:a,strings:e,values:t}),o=kt(1),wi=kt(2),bi=kt(3),z=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),fi=new WeakMap,G=X.createTreeWalker(X,129);function yi(a,e){if(!At(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return di!==void 0?di.createHTML(e):e}var $i=(a,e)=>{let t=a.length-1,i=[],s,n=e===2?"<svg>":e===3?"<math>":"",r=fe;for(let l=0;l<t;l++){let d=a[l],c,g,u=-1,m=0;for(;m<d.length&&(r.lastIndex=m,g=r.exec(d),g!==null);)m=r.lastIndex,r===fe?g[1]==="!--"?r=pi:g[1]!==void 0?r=hi:g[2]!==void 0?(vi.test(g[2])&&(s=RegExp("</"+g[2],"g")),r=K):g[3]!==void 0&&(r=K):r===K?g[0]===">"?(r=s??fe,u=-1):g[1]===void 0?u=-2:(u=r.lastIndex-g[2].length,c=g[1],r=g[3]===void 0?K:g[3]==='"'?gi:ui):r===gi||r===ui?r=K:r===pi||r===hi?r=fe:(r=K,s=void 0);let f=r===K&&a[l+1].startsWith("/>")?" ":"";n+=r===fe?d+ps:u>=0?(i.push(c),d.slice(0,u)+xt+d.slice(u)+q+f):d+q+(u===-2?l:f)}return[yi(a,n+(a[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},we=class a{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let n=0,r=0,l=e.length-1,d=this.parts,[c,g]=$i(e,t);if(this.el=a.createElement(c,i),G.currentNode=this.el.content,t===2||t===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=G.nextNode())!==null&&d.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(xt)){let m=g[r++],f=s.getAttribute(u).split(q),h=/([.?@])?(.*)/.exec(m);d.push({type:1,index:n,name:h[2],strings:f,ctor:h[1]==="."?Te:h[1]==="?"?ze:h[1]==="@"?Ue:J}),s.removeAttribute(u)}else u.startsWith(q)&&(d.push({type:6,index:n}),s.removeAttribute(u));if(vi.test(s.tagName)){let u=s.textContent.split(q),m=u.length-1;if(m>0){s.textContent=Me?Me.emptyScript:"";for(let f=0;f<m;f++)s.append(u[f],me()),G.nextNode(),d.push({type:2,index:++n});s.append(u[m],me())}}}else if(s.nodeType===8)if(s.data===St)d.push({type:2,index:n});else{let u=-1;for(;(u=s.data.indexOf(q,u+1))!==-1;)d.push({type:7,index:n}),u+=q.length-1}n++}}static createElement(e,t){let i=X.createElement("template");return i.innerHTML=e,i}};function Y(a,e,t=a,i){if(e===z)return e;let s=i!==void 0?t._$Co?.[i]:t._$Cl,n=ve(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(a),s._$AT(a,t,i)),i!==void 0?(t._$Co??=[])[i]=s:t._$Cl=s),s!==void 0&&(e=Y(a,s._$AS(a,e.values),s,i)),e}var Ie=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??X).importNode(t,!0);G.currentNode=s;let n=G.nextNode(),r=0,l=0,d=i[0];for(;d!==void 0;){if(r===d.index){let c;d.type===2?c=new te(n,n.nextSibling,this,e):d.type===1?c=new d.ctor(n,d.name,d.strings,this,e):d.type===6&&(c=new qe(n,this,e)),this._$AV.push(c),d=i[++l]}r!==d?.index&&(n=G.nextNode(),r++)}return G.currentNode=X,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},te=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Y(this,e,t),ve(e)?e===p||e==null||e===""?(this._$AH!==p&&this._$AR(),this._$AH=p):e!==this._$AH&&e!==z&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):mi(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==p&&ve(this._$AH)?this._$AA.nextSibling.data=e:this.T(X.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=we.createElement(yi(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new Ie(s,this),r=n.u(this.options);n.p(t),this.T(r),this._$AH=n}}_$AC(e){let t=fi.get(e.strings);return t===void 0&&fi.set(e.strings,t=new we(e)),t}k(e){At(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let n of e)s===t.length?t.push(i=new a(this.O(me()),this.O(me()),this,this.options)):i=t[s],i._$AI(n),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=ci(e).nextSibling;ci(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},J=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(e,t=this,i,s){let n=this.strings,r=!1;if(n===void 0)e=Y(this,e,t,0),r=!ve(e)||e!==this._$AH&&e!==z,r&&(this._$AH=e);else{let l=e,d,c;for(e=n[0],d=0;d<n.length-1;d++)c=Y(this,l[i+d],t,d),c===z&&(c=this._$AH[d]),r||=!ve(c)||c!==this._$AH[d],c===p?e=p:e!==p&&(e+=(c??"")+n[d+1]),this._$AH[d]=c}r&&!s&&this.j(e)}j(e){e===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},Te=class extends J{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===p?void 0:e}},ze=class extends J{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==p)}},Ue=class extends J{constructor(e,t,i,s,n){super(e,t,i,s,n),this.type=5}_$AI(e,t=this){if((e=Y(this,e,t,0)??p)===z)return;let i=this._$AH,s=e===p&&i!==p||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,n=e!==p&&(i===p||s);s&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},qe=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){Y(this,e)}},Ci={M:xt,P:q,A:St,C:1,L:$i,R:Ie,D:mi,V:Y,I:te,H:J,N:ze,U:Ue,B:Te,F:qe},hs=Ct.litHtmlPolyfillSupport;hs?.(we,te),(Ct.litHtmlVersions??=[]).push("3.3.3");var ie=(a,e,t)=>{let i=t?.renderBefore??e,s=i._$litPart$;if(s===void 0){let n=t?.renderBefore??null;i._$litPart$=s=new te(e.insertBefore(me(),n),n,void 0,t??{})}return s._$AI(a),s};var _t=globalThis,L=class extends U{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=ie(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return z}};L._$litElement$=!0,L.finalized=!0,_t.litElementHydrateSupport?.({LitElement:L});var us=_t.litElementPolyfillSupport;us?.({LitElement:L});(_t.litElementVersions??=[]).push("4.2.2");var Oe={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ae=a=>(...e)=>({_$litDirective$:a,values:e}),V=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var{I:gs}=Ci,xi=a=>a;var Ai=(a,e)=>e===void 0?a?._$litType$!==void 0:a?._$litType$===e;var Si=()=>document.createComment(""),se=(a,e,t)=>{let i=a._$AA.parentNode,s=e===void 0?a._$AB:e._$AA;if(t===void 0){let n=i.insertBefore(Si(),s),r=i.insertBefore(Si(),s);t=new gs(n,r,a,a.options)}else{let n=t._$AB.nextSibling,r=t._$AM,l=r!==a;if(l){let d;t._$AQ?.(a),t._$AM=a,t._$AP!==void 0&&(d=a._$AU)!==r._$AU&&t._$AP(d)}if(n!==s||l){let d=t._$AA;for(;d!==n;){let c=xi(d).nextSibling;xi(i).insertBefore(d,s),d=c}}}return t},N=(a,e,t=a)=>(a._$AI(e,t),a),fs={},Ve=(a,e=fs)=>a._$AH=e,ki=a=>a._$AH,Ne=a=>{a._$AR(),a._$AA.remove()};var _i=ae(class extends V{constructor(){super(...arguments),this.key=p}render(a,e){return this.key=a,e}update(a,[e,t]){return e!==this.key&&(Ve(a),this.key=e),t}});var Ei=(a,e,t)=>{let i=new Map;for(let s=e;s<=t;s++)i.set(a[s],s);return i},Li=ae(class extends V{constructor(a){if(super(a),a.type!==Oe.CHILD)throw Error("repeat() can only be used in text expressions")}dt(a,e,t){let i;t===void 0?t=e:e!==void 0&&(i=e);let s=[],n=[],r=0;for(let l of a)s[r]=i?i(l,r):r,n[r]=t(l,r),r++;return{values:n,keys:s}}render(a,e,t){return this.dt(a,e,t).values}update(a,[e,t,i]){let s=ki(a),{values:n,keys:r}=this.dt(e,t,i);if(!Array.isArray(s))return this.ut=r,n;let l=this.ut??=[],d=[],c,g,u=0,m=s.length-1,f=0,h=n.length-1;for(;u<=m&&f<=h;)if(s[u]===null)u++;else if(s[m]===null)m--;else if(l[u]===r[f])d[f]=N(s[u],n[f]),u++,f++;else if(l[m]===r[h])d[h]=N(s[m],n[h]),m--,h--;else if(l[u]===r[h])d[h]=N(s[u],n[h]),se(a,d[h+1],s[u]),u++,h--;else if(l[m]===r[f])d[f]=N(s[m],n[f]),se(a,s[u],s[m]),m--,f++;else if(c===void 0&&(c=Ei(r,f,h),g=Ei(l,u,m)),c.has(l[u]))if(c.has(l[m])){let w=g.get(r[f]),$=w!==void 0?s[w]:null;if($===null){let A=se(a,s[u]);N(A,n[f]),d[f]=A}else d[f]=N($,n[f]),se(a,s[u],$),s[w]=null;f++}else Ne(s[m]),m--;else Ne(s[u]),u++;for(;f<=h;){let w=se(a,d[h+1]);N(w,n[f]),d[f++]=w}for(;u<=m;){let w=s[u++];w!==null&&Ne(w)}return this.ut=r,Ve(a,d),z}});var be=class extends Error{constructor(t,i,s){super(t);this.deviceCode=i;this.outcomeUnknown=s}},ms="Restart outcome is unknown. Check the device before trying again.",Et="Firmware operation outcome is unknown. Check the device before trying again.",vs="Application action outcome is unknown. Check the application before trying again.",Be="Installation outcome is unknown. Check applications before trying again.",ws="Policy change outcome is unknown. Check the policy before trying again.",Pi="License change outcome is unknown. Check the application before trying again.",bs="PIR sensitivity change outcome is unknown. Refresh before trying again.",He=class{constructor(e,t=()=>{},i=()=>{}){this.onStatus=e;this.onIdentityUpdated=t;this.onFirmwareUpdates=i;this.socket=null;this.connected=!1;this.token="";this.nextId=0;this.pending=new Map;this.eventStream=null}connect(e){this.disconnect(),this.onStatus("connecting"),this.openSocket(e)}openSocket(e){this.token=e;let t=new WebSocket(`ws://${location.host}/api/websocket`);this.socket=t,t.onopen=()=>{this.socket===t&&t.send(JSON.stringify({token:e}))},t.onmessage=i=>{if(this.socket!==t)return;let s=JSON.parse(i.data);if(s.type==="ready"){this.connected=!0,this.onStatus("connected");return}if(s.type==="device/identity-updated"){this.onIdentityUpdated();return}if(s.type==="firmware/updates-changed"){this.onFirmwareUpdates(s.result);return}if(s.id===void 0)return;if(s.id===this.eventStream?.id){if(s.type==="events/event")this.eventStream.onEvent(s.result);else if(s.type==="events/ready")this.eventStream.onReady();else if(s.type==="events/reconnecting")this.eventStream.onReconnecting?.();else if(s.type==="events/transport")(s.result==="websocket"||s.result==="rtsp")&&this.eventStream.onTransport?.(s.result);else if(s.type==="events/dropped")typeof s.result=="number"&&this.eventStream.onDropped?.(s.result);else if(s.error){let r=this.eventStream;this.eventStream=null,r.onError(s.error.message)}return}let n=this.pending.get(s.id);if(n){if(s.type==="discovery/device"){s.device&&n.onDiscovered?.(s.device);return}if(s.type==="discovery/warning"){s.message&&n.onWarning?.(s.message);return}clearTimeout(n.timer),this.pending.delete(s.id),s.error?n.reject(new Error(s.error.message)):(s.cache_warning&&n.onWarning?.(s.cache_warning),n.resolve(s.result))}},t.onclose=i=>{if(this.socket===t){if(this.disconnect(),i.code===1008){this.onStatus("denied");return}this.onStatus("reconnecting"),this.reconnectTimer=setTimeout(()=>this.openSocket(e),2e3)}}}disconnect(){clearTimeout(this.reconnectTimer);let e=this.socket;this.socket=null,this.connected=!1,this.eventStream=null,this.token="",e?.close();for(let t of this.pending.values())clearTimeout(t.timer),t.reject(new Error(t.unknownMessage??"Connection lost. Try again once reconnected."));this.pending.clear()}startEvents(e,t){this.stopEvents();let i=this.socket;if(i?.readyState!==WebSocket.OPEN||!this.connected){t.onError("Not connected.");return}let s=++this.nextId;this.eventStream={...t,id:s},i.send(JSON.stringify({id:s,type:"device/events-start",device:e}))}stopEvents(){let e=this.eventStream;this.eventStream=null,e&&this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"device/events-stop",stream:e.id}))}async installApplication(e,t){return this.uploadFile("/api/application-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name)},Be)}async upgradeFirmware(e,t,i){return this.uploadFile("/api/firmware-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name),"X-Axis-Firmware-Options":encodeURIComponent(JSON.stringify(i))},Et)}async upgradeCatalogFirmware(e,t,i){return this.requestWrite("/api/firmware-catalog-upgrade",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.filename,digest:t.digest,options:i,confirmed:!0}),Et)}async uploadLicense(e,t,i){return this.uploadFile("/api/application-license",e,i,{"X-Axis-Package":encodeURIComponent(t.name),"X-Axis-Version":encodeURIComponent(t.version),"X-Axis-Status":encodeURIComponent(t.status),"X-Axis-License-Status":encodeURIComponent(t.license_status)},Pi)}async updateApplication(e,t,i){return this.requestWrite("/api/application-update",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,confirmed:!0}),Be)}async replaceApplication(e,t,i,s){if(!i.replacement)throw new Error("Installation review is unavailable.");return this.requestWrite("/api/application-replace",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,install_warnings:i.replacement.warnings,remove:s,confirmed:!0}),Be)}async installCatalogApplication(e,t){return this.requestWrite("/api/application-catalog-install",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.package.filename,digest:t.package.digest,warnings:t.warnings,confirmed:!0}),Be)}async uploadFile(e,t,i,s,n){return this.requestWrite(e,{"X-Axis-Device":encodeURIComponent(t),...s,"X-Axis-Confirmed":"true","Content-Type":"application/octet-stream"},i,n)}async requestWrite(e,t,i,s){if(!this.connected||!this.token)throw new Error("Not connected.");let n;try{n=await fetch(e,{method:"POST",redirect:"error",headers:{"X-Axis-Token":this.token,...t},body:i})}catch{throw new Error(s)}let r;try{r=await n.json()}catch{throw new Error(s)}if(!n.ok){let l=r?.error?.message;throw new be(typeof l=="string"?l:s,typeof r.error?.device_code=="number"?r.error.device_code:null,r.error?.outcome_unknown===!0)}if(r?.result!==null)throw new Error(s)}callWS(e,t,i,s){let n=this.socket;if(n?.readyState!==WebSocket.OPEN||!this.connected)return Promise.reject(new Error("Not connected."));let r=++this.nextId,l=e==="device/restart"?ms:e==="device/firmware-action"?Et:e==="device/mdnssd-setting"?"mDNS-SD change outcome is unknown. Refresh before trying again.":e==="device/mdnssd-discover"?"mDNS-SD discovery outcome is unknown. Check the device before retrying.":e==="device/pir-sensitivity-set"?bs:e==="device/port-configuration-set"?"Port configuration outcome is unknown. Refresh before trying again.":e==="device/port-state-set"?"Output change outcome is unknown. Refresh before trying again.":e==="device/managed-port-set"?"I/O port change outcome is unknown. Refresh before trying again.":e==="device/application-action"?vs:e==="device/application-policy-set"?ws:e==="device/application-license-remove"?Pi:void 0;return new Promise((d,c)=>{let g=setTimeout(()=>{this.pending.delete(r),c(new Error(l??"Request timed out."))},65e3);this.pending.set(r,{resolve:u=>d(u),reject:c,timer:g,onDiscovered:i,onWarning:s,unknownMessage:l}),n.send(JSON.stringify({id:r,type:e,...t}))})}};var Di=a=>a.callWS("devices/list",{}),Ri=(a,e,t)=>a.callWS("devices/discover",{stream:!0},e,t),Fi=(a,e)=>a.callWS("devices/save",e),Mi=(a,e)=>a.callWS("device/settings",{device:e}),Ii=(a,e,t)=>a.callWS("device/configure",{device:e,...t}),Ti=(a,e,t)=>a.callWS("device/health",{device:e},void 0,t),zi=(a,e,t)=>a.callWS("device/cache",{device:e},void 0,t),Ui=(a,e)=>a.callWS("device/architecture",{device:e}),qi=(a,e,t)=>a.callWS("device/apis",{device:e},void 0,t),Oi=(a,e,t)=>a.callWS("device/interfaces",{device:e},void 0,t),Vi=(a,e,t)=>a.callWS("device/read",{device:e,name:t}),Ni=(a,e,t,i,s)=>a.callWS("device/configuration-resource",{device:e,api_id:t,version:i,resource:s}),Bi=(a,e,t,i)=>a.callWS("device/mdnssd-discover",{device:e,services:t,scan_seconds:i,confirmed:!0}),Hi=(a,e)=>a.callWS("device/restart",{device:e,confirmed:!0}),ji=(a,e)=>a.callWS("device/firmware",{device:e}),Wi=(a,e,t,i,s)=>a.callWS("device/firmware-action",{device:e,action:t,previous:i,mode:s,confirmed:!0}),Ki=(a,e,t,i,s)=>a.callWS("device/pir-sensitivity-set",{device:e,sensor_id:t,previous:i,sensitivity:s,confirmed:!0}),Gi=(a,e,t,i,s)=>a.callWS("device/mdnssd-setting",{device:e,field:t,previous:i,value:s,confirmed:!0}),Xi=(a,e,t,i,s,n)=>a.callWS("device/port-configuration-set",{device:e,port_id:t,previous:i,configurable:s,settings:n,confirmed:!0}),Lt=(a,e,t,i,s)=>a.callWS("device/managed-port-set",{device:e,port_id:t,previous:i,settings:s,confirmed:!0}),Yi=(a,e)=>a.callWS("device/port-states",{device:e}),Ji=(a,e,t,i)=>a.callWS("device/port-state-set",{device:e,port_id:t,previous:i,active:!i,confirmed:!0}),Pt=(a,e,t)=>a.callWS("device/applications",{device:e},void 0,t),Zi=(a,e)=>a.callWS("device/application-support",{device:e}),Qi=(a,e,t)=>a.callWS("device/acap-updates",{device:e},void 0,t),ea=(a,e)=>a.callWS("device/acap-install-candidates",{device:e}),ta=(a,e,t)=>a.installCatalogApplication(e,t),ia=(a,e,t,i)=>a.updateApplication(e,t,i),aa=(a,e)=>a.callWS("device/application-sdks",{device:e}),sa=(a,e,t)=>a.callWS("device/application-policy",{device:e},void 0,t),na=(a,e,t,i)=>a.callWS("device/application-policy-set",{device:e,previous:t,value:i,confirmed:!0}),ra=(a,e,t)=>a.callWS("device/application-license-remove",{device:e,package:t.name,version:t.version,status:t.status,license_status:t.license_status,confirmed:!0}),oa=(a,e,t,i)=>a.uploadLicense(e,t,i),la=(a,e,t)=>a.installApplication(e,t),ca=(a,e,t,i)=>a.callWS("device/application-action",{device:e,action:i,package:t.name,version:t.version,status:t.status,confirmed:!0});var je=class{constructor(e,t,i){this.host=e;this.connection=t;this.cacheCleared=i;this.state={open:!1,group:null,settings:null,pending:!1,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,automatic:!0,firmwareDaily:!1,selection:[],folder:"",folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:"",catalog:null,catalogError:"",firmwareCatalog:null,firmwareCatalogError:""};this.settingsRequest=0;this.folderBrowserRequest=0;this.catalogRequest=0;this.firmwareCatalogRequest=0;this.open=async()=>{let e=++this.settingsRequest;++this.catalogRequest,this.closeFolderBrowser(),this.update({open:!0,group:null,settings:null,catalog:null,catalogError:"",error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,pending:!0});try{let t=await this.connection.callWS("server/settings",{});if(e!==this.settingsRequest||!this.state.open)return;this.update({settings:t,...this.draft(t)}),t.acap_folder&&this.loadAcapCatalog()}catch(t){e===this.settingsRequest&&this.state.open&&this.update({error:t.message})}finally{e===this.settingsRequest&&this.update({pending:!1})}};this.openServerSettingsGroup=e=>{let{settings:t,pending:i}=this.state;!t||i||this.update({group:e,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,...this.draft(t),folder:e==="Firmware images"?t.firmware_folder??"":t.acap_folder??""})};this.closeServerSettingsGroup=()=>{if(this.state.pending)return;let e=this.state.group;this.update({group:null,error:""}),this.closeFolderBrowser(),this.host.updateComplete.then(()=>[...this.host.renderRoot.querySelectorAll(".server-setting-trigger")].find(t=>t.textContent?.trim()===e)?.focus())};this.closeFolderBrowser=()=>{++this.folderBrowserRequest,this.update({folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:""})};this.browseFolders=async e=>{let t=++this.folderBrowserRequest;this.update({folderBrowserOpen:!0,folderBrowserPending:!0,folderBrowserError:""});try{let i=await this.connection.callWS("server/browse-folders",{path:e});t===this.folderBrowserRequest&&this.state.open&&this.update({folderBrowser:i})}catch(i){t===this.folderBrowserRequest&&this.state.open&&this.update({folderBrowserError:i.message})}finally{t===this.folderBrowserRequest&&this.update({folderBrowserPending:!1})}};this.loadAcapCatalog=async(e=!1)=>{let t=++this.catalogRequest;this.update({catalogError:""});try{let i=await this.connection.callWS(e?"acap/scan":"acap/catalog",{});t===this.catalogRequest&&this.state.open&&this.update({catalog:i,catalogError:i.error})}catch(i){t===this.catalogRequest&&this.state.open&&this.update({catalogError:i.message})}};this.loadFirmwareCatalog=async(e=!1)=>{let t=++this.firmwareCatalogRequest;this.update({firmwareCatalogError:""});try{let i=await this.connection.callWS(e?"firmware/scan":"firmware/catalog",{});t===this.firmwareCatalogRequest&&this.update({firmwareCatalog:i,firmwareCatalogError:i.error})}catch(i){t===this.firmwareCatalogRequest&&this.update({firmwareCatalog:null,firmwareCatalogError:i.message})}};this.saveServerSettings=async e=>{e.preventDefault();let{group:t,settings:i,pending:s,folderBrowserOpen:n}=this.state;if(s||n||!i||t!=="Discovery network interfaces"&&t!=="ACAP packages"&&t!=="Firmware images"&&t!=="Online firmware checks")return;if(t==="Discovery network interfaces"&&!this.state.automatic&&!this.state.selection.length){this.update({error:"Select at least one interface, or use automatic discovery."});return}let r=++this.settingsRequest;t==="ACAP packages"&&++this.catalogRequest,this.update({pending:!0,error:""});try{let l=await this.connection.callWS("server/configure",{...t==="Discovery network interfaces"?{interfaces:this.state.automatic?null:this.state.selection}:t==="Online firmware checks"?{firmware_daily:this.state.firmwareDaily}:t==="ACAP packages"?{acap_folder:this.state.folder.trim()||null}:{firmware_folder:this.state.folder.trim()||null}});if(r!==this.settingsRequest||!this.state.open)return;this.update({settings:l,pending:!1}),this.closeServerSettingsGroup(),t==="ACAP packages"&&this.loadAcapCatalog(),t==="Firmware images"&&(this.clearFirmwareCatalog(),this.loadFirmwareCatalog())}catch(l){r===this.settingsRequest&&this.state.open&&this.update({error:l.message})}finally{r===this.settingsRequest&&this.update({pending:!1})}};this.clearCachedData=async()=>{if(!this.state.cacheClearConfirming||this.state.pending)return;let e=++this.settingsRequest;this.update({pending:!0,error:"",cacheClearSucceeded:!1});try{await this.connection.callWS("server/cache-clear",{confirmed:!0}),this.cacheCleared(),e===this.settingsRequest&&this.state.open&&this.update({cacheClearConfirming:!1,cacheClearSucceeded:!0})}catch(t){e===this.settingsRequest&&this.state.open&&this.update({error:t.message})}finally{e===this.settingsRequest&&this.update({pending:!1})}}}update(e){Object.assign(this.state,e),this.host.requestUpdate()}close(){++this.settingsRequest,++this.catalogRequest,this.closeFolderBrowser(),this.update({open:!1,group:null,pending:!1})}syncDialog(){this.host.renderRoot.querySelector("axis-dialog.server-settings-group")?.syncOpen(this.state.open&&this.state.group!==null)}draft(e){return{firmwareDaily:e.firmware_daily??!1,folder:e.acap_folder??"",automatic:e.selected===null,selection:e.selected??e.interfaces.filter(t=>t.up&&t.addresses.length).map(t=>t.name)}}clearFirmwareCatalog(){++this.firmwareCatalogRequest,this.update({firmwareCatalog:null,firmwareCatalogError:""})}};function M(a){return a.alias.trim()||a.discovery?.name.trim()||a.model.trim()||a.serial}var We=class{constructor(e,t,i){this.connection=e;this.change=t;this.downloaded=i;this.result=null;this.error="";this.pending=!1;this.connected=!1;this.generation=0;this.load=()=>this.request(()=>this.connection.callWS("firmware/online",{}));this.check=e=>this.request(()=>this.connection.callWS("firmware/check-online",e?{device:e}:{}));this.download=(e,t)=>this.request(()=>this.connection.callWS("firmware/download",{device:e,version:t}))}connectionChanged(e){this.connected=e,++this.generation,clearTimeout(this.timer),this.pending=!1,e&&this.load()}dispose(){this.connectionChanged(!1)}clear(){this.result=null,this.error="",this.connectionChanged(this.connected),this.change()}async request(e){if(!this.connected||this.pending)return;let t=this.generation;clearTimeout(this.timer),this.pending=!0,this.error="",this.change();try{let i=await e();if(t===this.generation){let s=Object.entries(i.devices).some(([n,r])=>r.download?.stage==="downloaded"&&(this.result?.folder!==i.folder||this.result?.devices[n]?.download?.stage!=="downloaded"||this.result?.devices[n]?.download?.filename!==r.download.filename));this.result=i,s&&await this.downloaded?.()}}catch(i){t===this.generation&&(this.error=i.message)}finally{t===this.generation&&(this.pending=!1,this.connected&&(this.timer=setTimeout(()=>{this.load()},!this.error&&(this.result?.checking||Object.values(this.result?.devices??{}).some(i=>i.download?.stage==="queued"||i.download?.stage==="downloading"))?1e3:6e4)),this.change())}}};var ne=new Set(["updated","awaiting_commit","failed","unknown","skipped"]);function da(a){return a.filter(e=>e.comparison==="newer").map(e=>e.image).sort((e,t)=>{let i=e.version.split(".").map(BigInt),s=t.version.split(".").map(BigInt);for(let n=0;n<Math.max(i.length,s.length);n++){let r=(s[n]??0n)-(i[n]??0n);if(r)return r>0n?1:-1}return e.filename.localeCompare(t.filename)})[0]??null}var Ke=class{constructor(e,t){this.host=e;this.connection=t;this.open=!1;this.connected=!1;this.showAll=!1;this.mode="sequential";this.limit="2";this.pending=!1;this.error="";this.progressError="";this.review=null;this.reviewConcurrency=1;this.progress=null;this.choices=new Map;this.generation=0;this.clockOffset=0;this.uncertain=!1;this.progressRead=null;this.revision=-1;this.selection=!1;this.acknowledged="";this.back=()=>{this.running||(this.acknowledged=this.batchKey,this.selection=!0,this.error="",this.refresh(),this.change())};this.show=async()=>{this.open=!0,this.uncertain=!0,this.error="",this.change(),await this.refresh()};this.close=()=>{this.pending||(this.open=!1,this.review=null,this.change(),this.host.focusTrigger())};this.refresh=async()=>{if(!(!this.connected||this.pending)){await Promise.all([this.host.refreshCatalog(),this.loadProgress(),this.online.load()]);for(let e of this.host.devices())if(!this.choices.has(e.serial)){let t=da(this.matches(e.serial));this.choices.set(e.serial,{image:t,included:t!==null})}this.change()}};this.progressChanged=e=>{this.connected&&(this.accept(e),this.schedule())};this.loadProgress=()=>{if(!this.connected)return Promise.resolve();if(this.progressRead)return this.progressRead;let e=this.readProgress().finally(()=>{this.progressRead=null});return this.progressRead=e,e};this.readProgress=async()=>{if(!this.connected)return;let e=this.generation,t=this.revision;clearTimeout(this.timer);try{let i=await this.connection.callWS("firmware/updates",{});e===this.generation&&this.accept(i)}catch(i){e===this.generation&&t===this.revision&&(this.progressError=i.message,this.uncertain=!0)}finally{this.schedule(),this.change()}};this.prepare=async(e=this.selected)=>{if(this.locked||!e.length)return;let t=this.mode==="sequential"?1:this.limit==="all"?e.length:Number(this.limit);if(!Number.isInteger(t)||t<1){this.error="Choose a positive whole number of parallel updates.",this.change();return}let i=this.generation;this.pending=!0,this.error="",this.change();try{let s=[];for(let n of e){let r=this.image(n);if(!r)throw new Error("Firmware selection changed. Refresh updates.");let l=await this.connection.callWS("device/firmware",{device:n});if(i!==this.generation)return;if(l.status.is_committed===!1)throw new Error(`Commit the active firmware on ${this.name(n)} before upgrading.`);let d={active_firmware_version:l.status.active_firmware_version,active_firmware_part:l.status.active_firmware_part,inactive_firmware_version:l.status.inactive_firmware_version,is_committed:l.status.is_committed,pending_commit:l.status.pending_commit,last_upgrade_at:l.status.last_upgrade_at};s.push({device:n,filename:r.filename,digest:r.digest,previous:d})}this.review=s,this.reviewConcurrency=Math.min(t,s.length)}catch(s){i===this.generation&&(this.error=s.message)}finally{this.pending=!1,this.change()}};this.confirm=async()=>{if(!this.review||this.locked)return;let e=++this.generation;this.pending=!0,this.error="",this.change();try{let t=await this.connection.callWS("firmware/updates-start",{devices:this.review,concurrency:this.reviewConcurrency,confirmed:!0});if(e!==this.generation)return;this.accept(t),this.review=null}catch(t){if(e!==this.generation)return;this.error=`${t.message} Refresh progress before submitting again; the server may have received the batch.`,this.uncertain=!0,this.review=null}finally{this.pending=!1,this.loadProgress(),this.change()}};this.skip=async e=>{if(!this.connected||this.pending)return;let t=++this.generation;this.pending=!0,this.error="",this.change();try{let i=await this.connection.callWS("firmware/updates-skip",{job:e});t===this.generation&&this.accept(i)}catch(i){t===this.generation&&(this.error=i.message)}finally{this.pending=!1,this.change()}};this.recheck=async()=>{if(!this.connected||this.pending||this.running||this.uncertain)return;this.pending=!0,this.error="";let e=++this.generation;try{let t=await this.connection.callWS("firmware/updates-recheck",{});e===this.generation&&this.accept(t)}catch(t){e===this.generation&&(this.error=t.message,this.uncertain=!0)}finally{this.pending=!1,this.schedule(),this.change()}};this.online=new We(t,()=>this.change(),()=>this.host.refreshCatalog())}get batchKey(){return this.progress?.jobs.map(e=>e.id).join(",")??""}get batchView(){return!!this.batchKey&&(this.running||!this.selection)}get finished(){return this.progress?.jobs.filter(e=>ne.has(e.stage)).length??0}get indicator(){if(!this.connected||this.uncertain)return"unavailable";if(this.running)return"running";let e=this.progress?.jobs??[];if(!e.length||this.acknowledged===this.batchKey)return"idle";let t=e.filter(i=>i.stage!=="skipped");return t.length?t.every(i=>i.stage==="updated")?"completed":t.every(i=>i.stage==="failed")?"failed":"attention":"skipped"}get progressLabel(){let e=this.progress?.jobs.length??0;return this.indicator==="running"?`Updates: ${this.finished} of ${e} finished`:`Updates: ${this.indicator==="idle"?"no unacknowledged results":this.indicator==="unavailable"?"status unavailable":this.indicator==="attention"?"attention needed":this.indicator}`}get canRecheck(){return this.progress?.jobs.some(e=>e.stage==="unknown"||e.stage==="awaiting_commit")??!1}get duration(){let e=this.progress?.jobs??[],t=e.flatMap(s=>s.started_at===null?[]:[s.started_at]),i=e.flatMap(s=>s.finished_at===null?[]:[s.finished_at]);return t.length&&i.length?this.formatElapsed(Math.max(...i)-Math.min(...t)):"00:00"}count(e){return this.progress?.jobs.filter(t=>t.stage===e).length??0}registered(e){return this.host.devices().find(t=>t.serial===e)}get devices(){return this.host.devices().filter(e=>this.showAll||this.online.result?.devices[e.serial]?.comparison==="newer"||this.matches(e.serial).some(t=>t.comparison==="newer"))}get catalog(){return this.host.catalog()}get running(){return this.progress?.jobs.some(e=>!ne.has(e.stage)||e.started_at!==null&&e.finished_at===null)??!1}get locked(){return!this.connected||this.pending||this.running||this.uncertain||this.progress===null}get selected(){return this.host.devices().filter(e=>this.choices.get(e.serial)?.included&&this.image(e.serial)!==null).map(e=>e.serial)}matches(e){return this.catalog?.matches[e]??[]}image(e){let t=this.choices.get(e)?.image;return this.matches(e).find(i=>i.image.filename===t?.filename&&i.image.digest===t.digest)?.image??null}name(e){let t=this.host.devices().find(i=>i.serial===e);return t?M(t):e}elapsed(e){return e.started_at===null?"Not started":this.formatElapsed((e.finished_at??Date.now()+this.clockOffset)-e.started_at)}formatElapsed(e){let t=Math.max(0,Math.floor(e/1e3));return`${Math.floor(t/60).toString().padStart(2,"0")}:${(t%60).toString().padStart(2,"0")}`}change(){this.host.requestUpdate()}connectionChanged(e){this.online.connectionChanged(e),this.connected=e,this.uncertain=!0,++this.generation,clearTimeout(this.timer),this.review=null,this.revision=-1,e&&this.refresh(),this.change()}dispose(){this.online.dispose(),this.open=!1,this.connected=!1,++this.generation,clearTimeout(this.timer)}accept(e){if(e.revision<this.revision)return;let t=this.running,i=this.batchKey;this.progress=e,this.revision=e.revision,i!==this.batchKey&&(this.selection=!1,this.acknowledged=""),this.clockOffset=e.server_time-Date.now(),this.progressError="",this.uncertain=!1,t&&!this.running&&this.host.refreshCatalog(),this.change()}schedule(){clearTimeout(this.timer),this.connected&&(this.open||this.running||this.uncertain)&&(this.timer=setTimeout(()=>{this.loadProgress()},1e3))}select(e,t){let i=this.matches(e).find(s=>s.image.filename===t)?.image??null;this.choices.set(e,{image:i,included:i!==null}),this.change()}include(e,t){let i=this.choices.get(e);i&&(i.included=t),this.change()}selectEligible(e){for(let t of this.host.devices()){let i=da(this.matches(t.serial));e?this.choices.set(t.serial,{image:i,included:i!==null}):this.include(t.serial,!1)}this.change()}};var ys=x`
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
`,pa=document.createElement("style");pa.textContent=ys.cssText;document.head.append(pa);var re=x`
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
`;var B=a=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(a,e)}):customElements.define(a,e)};var $s={attribute:!0,type:String,converter:ge,reflect:!1,hasChanged:Fe},Cs=(a=$s,e,t)=>{let{kind:i,metadata:s}=t,n=globalThis.litPropertyMetadata.get(s);if(n===void 0&&globalThis.litPropertyMetadata.set(s,n=new Map),i==="setter"&&((a=Object.create(a)).wrapped=!0),n.set(t.name,a),i==="accessor"){let{name:r}=t;return{set(l){let d=e.get.call(this);e.set.call(this,l),this.requestUpdate(r,d,a,!0,l)},init(l){return l!==void 0&&this.C(r,void 0,a,l),l}}}if(i==="setter"){let{name:r}=t;return function(l){let d=this[r];e.call(this,l),this.requestUpdate(r,d,a,!0,l)}}throw Error("Unsupported decorator location: "+i)};function v(a){return(e,t)=>typeof t=="object"?Cs(a,e,t):((i,s,n)=>{let r=s.hasOwnProperty(n);return s.constructor.createProperty(n,i),r?Object.getOwnPropertyDescriptor(s,n):void 0})(a,e,t)}function ye(a){return v({...a,state:!0,attribute:!1})}var Z=(a,e,t)=>(t.configurable=!0,t.enumerable=!0,Reflect.decorate&&typeof e!="object"&&Object.defineProperty(a,e,t),t);function Dt(a,e){return(t,i,s)=>{let n=r=>r.renderRoot?.querySelector(a)??null;if(e){let{get:r,set:l}=typeof i=="object"?t:s??(()=>{let d=Symbol();return{get(){return this[d]},set(c){this[d]=c}}})();return Z(t,i,{get(){let d=r.call(this);return d===void 0&&(d=n(this),(d!==null||this.hasUpdated)&&l.call(this,d)),d}})}return Z(t,i,{get(){return n(this)}})}}var $e=ae(class extends V{constructor(a){if(super(a),a.type!==Oe.ATTRIBUTE||a.name!=="class"||a.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(a){return" "+Object.keys(a).filter(e=>a[e]).join(" ")+" "}update(a,[e]){if(this.st===void 0){this.st=new Set,a.strings!==void 0&&(this.nt=new Set(a.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in e)e[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(e)}let t=a.element.classList;for(let i of this.st)i in e||(t.remove(i),this.st.delete(i));for(let i in e){let s=!!e[i];s===this.st.has(i)||this.nt?.has(i)||(s?(t.add(i),this.st.add(i)):(t.remove(i),this.st.delete(i)))}return z}});var I=a=>a??p;var ua=Symbol.for(""),xs=a=>{if(a?.r===ua)return a?._$litStatic$};var Rt=(a,...e)=>({_$litStatic$:e.reduce((t,i,s)=>t+(n=>{if(n._$litStatic$!==void 0)return n._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${n}. Use 'unsafeStatic' to pass non-literal values, but
            take care to ensure page security.`)})(i)+a[s+1],a[0]),r:ua}),ha=new Map,Ft=a=>(e,...t)=>{let i=t.length,s,n,r=[],l=[],d,c=0,g=!1;for(;c<i;){for(d=e[c];c<i&&(n=t[c],(s=xs(n))!==void 0);)d+=s+e[++c],g=!0;c!==i&&l.push(n),r.push(d),c++}if(c===i&&r.push(e[i]),g){let u=r.join("$$lit$$");(e=ha.get(u))===void 0&&(r.raw=r,ha.set(u,e=r)),t=l}return a(e,...t)},Ge=Ft(o),jr=Ft(wi),Wr=Ft(bi);var oe=class extends Event{constructor(){super("wa-invalid",{bubbles:!0,cancelable:!1,composed:!0})}};var ga={small:"s",medium:"m",large:"l"};var fa=new Set;function ma(a,e){e in ga&&!fa.has(`${a}:${e}`)&&(fa.add(`${a}:${e}`),console.warn(`[${a}] size="${e}" is deprecated. Use size="${ga[e]}" instead. The long-form value will be removed in the next major version.`))}var le=class{constructor(e,...t){this.slotNames=[],this.handleSlotChange=i=>{let s=i.target;(this.slotNames.includes("[default]")&&!s.name||s.name&&this.slotNames.includes(s.name))&&this.host.requestUpdate()},(this.host=e).addController(this),this.slotNames=t}hasDefaultSlot(){return this.host.childNodes?[...this.host.childNodes].some(e=>{if(e.nodeType===Node.TEXT_NODE&&e.textContent.trim()!=="")return!0;if(e.nodeType===Node.ELEMENT_NODE){let t=e;if(t.tagName.toLowerCase()==="wa-visually-hidden")return!1;if(!t.hasAttribute("slot"))return!0}return!1}):!1}hasNamedSlot(e){return this.host.querySelector?.(`:scope > [slot="${e}"]`)!==null}test(e,t){return t&&this.host.didSSR&&!this.host.hasUpdated?!!this.host[t]:e==="[default]"?this.hasDefaultSlot():this.hasNamedSlot(e)}hostConnected(){let e=this.host.shadowRoot;e&&"addEventListener"in e&&e.addEventListener("slotchange",this.handleSlotChange)}hostDisconnected(){let e=this.host.shadowRoot;e&&"removeEventListener"in e&&e.removeEventListener("slotchange",this.handleSlotChange)}};var va=()=>({checkValidity(a){let e=a.input,t={message:"",isValid:!0,invalidKeys:[]};if(!e)return t;let i=!0;if("checkValidity"in e&&(i=e.checkValidity()),i)return t;if(t.isValid=!1,"validationMessage"in e&&(t.message=e.validationMessage),!("validity"in e))return t.invalidKeys.push("customError"),t;for(let s in e.validity){if(s==="valid")continue;let n=s;e.validity[n]&&t.invalidKeys.push(n)}return t}});function H(a,e){let t={waitUntilFirstUpdate:!1,...e};return(i,s)=>{let{update:n}=i,r=Array.isArray(a)?a:[a];i.update=function(l){r.forEach(d=>{let c=d;if(l.has(c)){let g=l.get(c),u=this[c];g!==u&&(!t.waitUntilFirstUpdate||this.hasUpdated)&&this[s](g,u)}}),n.call(this,l)}}}var wa=()=>({observedAttributes:["custom-error"],checkValidity(a){let e={message:"",isValid:!0,invalidKeys:[]};return a.customError&&(e.message=a.customError,e.isValid=!1,e.invalidKeys=["customError"]),e}});var ba=x`:host {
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
`;var Xe=class extends Set{constructor(e,t=null){super(),this._existing=null,this._el=e,this._existing=t}add(e){super.add(e);let t=this._existing;if(t)try{t.add(e)}catch{t.add(`--${e}`)}else this._el.setAttribute(`state-${e}`,"");return this}delete(e){super.delete(e);let t=this._existing;return t?(t.delete(e),t.delete(`--${e}`)):this._el.removeAttribute(`state-${e}`),!0}has(e){return super.has(e)}clear(){for(let e of this)this.delete(e)}};if(typeof CSSStyleSheet<"u"){let a=CSSStyleSheet.prototype.replaceSync;Object.defineProperty(CSSStyleSheet.prototype,"replaceSync",{value:function(e){e=e.replace(/:state\(([^)]+)\)/g,":is(:state($1), :--$1, [state-$1])"),a.call(this,e)}})}var Ss=Object.defineProperty,As=Object.getOwnPropertyDescriptor,$a=a=>{throw TypeError(a)},Mt=(a,e,t,i)=>{for(var s=i>1?void 0:i?As(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Ss(e,t,s),s},Ca=(a,e,t)=>e.has(a)||$a("Cannot "+t),ks=(a,e,t)=>(Ca(a,e,"read from private field"),t?t.call(a):e.get(a)),_s=(a,e,t)=>e.has(a)?$a("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(a):e.set(a,t),Es=(a,e,t,i)=>(Ca(a,e,"write to private field"),i?i.call(a,t):e.set(a,t),t),Ls=/;\s+$/;function Ps(a){return a.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}function ya(a){let{property:e,value:t,element:i}=a;if(t){let s=i.getAttribute("style")||"";s&&(s.match(Ls)||(s+=";"),s+=" ");let n=`${e}: ${t}`;return s.includes(n)?void 0:`${s}${n};`}return null}var Ye,F=class extends L{constructor(){super(),_s(this,Ye,!1),this.initialReflectedProperties=new Map,this.didSSR=!!this.shadowRoot,this.customStates={set:(t,i)=>{if(this.internals?.states)try{i?this.internals.states.add(t):this.internals.states.delete(t)}catch(s){if(String(s).includes("must start with '--'"))console.error("Your browser implements an outdated version of CustomStateSet. Consider using a polyfill");else throw s}},has:t=>{if(!this.internals?.states)return!1;try{return this.internals.states.has(t)}catch{return!1}}};try{this.internals=this.attachInternals()}catch{console.error("Element internals are not supported in your browser. Consider using a polyfill")}this.customStates.set("wa-defined",!0);let e=this.constructor;for(let[t,i]of e.elementProperties)i.default==="inherit"&&i.initial!==void 0&&typeof t=="string"&&this.customStates.set(`initial-${t}-${i.initial}`,!0)}static get styles(){let e=Array.isArray(this.css)?this.css:this.css?[this.css]:[];return[ba,...e]}attachInternals(){let e=super.attachInternals();return Object.defineProperty(e,"states",{value:new Xe(this,e.states)}),e}connectedCallback(){super.connectedCallback(),this.didSSR||this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `)),this.didSSR&&this.updateComplete.then(()=>{this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `))})}attributeChangedCallback(e,t,i){ks(this,Ye)||(this.constructor.elementProperties.forEach((s,n)=>{s.reflect&&this[n]!=null&&this.initialReflectedProperties.set(n,this[n])}),Es(this,Ye,!0)),super.attributeChangedCallback(e,t,i)}willUpdate(e){super.willUpdate(e),this.initialReflectedProperties.forEach((t,i)=>{e.has(i)&&this[i]==null&&(this[i]=t)})}firstUpdated(e){super.firstUpdated(e),this.didSSR&&this.shadowRoot?.querySelectorAll("slot").forEach(t=>{t.dispatchEvent(new Event("slotchange",{bubbles:!0,composed:!1,cancelable:!1}))})}update(e){try{super.update(e)}catch(t){if(this.didSSR&&!this.hasUpdated){let i=new Event("lit-hydration-error",{bubbles:!0,composed:!0,cancelable:!1});i.error=t,this.dispatchEvent(i)}throw t}}setStyle(e,t){if(!this.style){let i=ya({property:Ps(e),value:t,element:this});i&&this.setAttribute("style",i);return}this.style[e]=t}setStyleProperty(e,t){if(!this.style){let i=ya({property:e,value:t,element:this});i&&this.setAttribute("style",i);return}this.style.setProperty(e,t)}relayNativeEvent(e,t){e.stopImmediatePropagation(),this.dispatchEvent(new e.constructor(e.type,{...e,...t}))}};Ye=new WeakMap;Mt([v()],F.prototype,"dir",2);Mt([v()],F.prototype,"lang",2);Mt([v({type:Boolean,reflect:!0,attribute:"did-ssr"})],F.prototype,"didSSR",2);var Ds=Object.defineProperty,Rs=Object.getOwnPropertyDescriptor,ce=(a,e,t,i)=>{for(var s=i>1?void 0:i?Rs(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Ds(e,t,s),s},T=class extends F{constructor(){super(),this.name=null,this.disabled=!1,this.required=!1,this.assumeInteractionOn=["input"],this.validators=[],this.valueHasChanged=!1,this.hasInteracted=!1,this.customError=null,this.emittedEvents=[],this.emitInvalid=e=>{e.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new oe))},this.handleInteraction=e=>{let t=this.emittedEvents;t.includes(e.type)||t.push(e.type),t.length===this.assumeInteractionOn?.length&&(this.hasInteracted=!0)},"addEventListener"in this&&this.addEventListener("invalid",this.emitInvalid)}static get validators(){return[wa()]}static get observedAttributes(){let e=new Set(super.observedAttributes||[]);for(let t of this.validators)if(t.observedAttributes)for(let i of t.observedAttributes)e.add(i);return[...e]}connectedCallback(){super.connectedCallback(),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.updateValidity()}):this.updateValidity(),this.assumeInteractionOn.forEach(e=>{this.addEventListener?.(e,this.handleInteraction)})}firstUpdated(...e){super.firstUpdated(...e),this.updateValidity()}willUpdate(e){if(!!1&&e.has("customError")&&(this.customError||(this.customError=null),this.setCustomValidity(this.customError||"")),e.has("value")||e.has("disabled")||e.has("defaultValue")){let t=this.value;this.updateFormValue(t)}e.has("disabled")&&(this.customStates.set("disabled",this.disabled),(this.hasAttribute("disabled")||!!1&&!this.matches(":disabled"))&&this.toggleAttribute("disabled",this.disabled)),super.willUpdate(e),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>this.updateValidity()):this.updateValidity()}updateFormValue(e){if(Array.isArray(e)){if(this.name){let t=new FormData;for(let i of e)t.append(this.name,i);this.setValue(t,t)}}else this.setValue(e,e)}get labels(){return this.internals.labels}getForm(){return this.internals.form}set form(e){e?this.setAttribute("form",e):this.removeAttribute("form")}get form(){return this.internals.form}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}get validationTarget(){return this.input||void 0}setValidity(...e){let t=e[0],i=e[1],s=e[2];s||(s=this.validationTarget),this.internals.setValidity(t,i,s||void 0),this.requestUpdate("validity"),this.setCustomStates()}setCustomStates(){let e=!!this.required,t=this.internals.validity.valid,i=this.hasInteracted;this.customStates.set("required",e),this.customStates.set("optional",!e),this.customStates.set("invalid",!t),this.customStates.set("valid",t),this.customStates.set("user-invalid",!t&&i),this.customStates.set("user-valid",t&&i)}setCustomValidity(e){if(!e){this.customError=null,this.setValidity({});return}this.customError=e,this.setValidity({customError:!0},e,this.validationTarget)}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.updateValidity()}formDisabledCallback(e){this.disabled=e,this.updateValidity()}formStateRestoreCallback(e,t){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity()}):(this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity())}setValue(...e){let[t,i]=e;this.internals.setFormValue(t,i)}get allValidators(){let e=this.constructor.validators||[],t=this.validators||[];return[...e,...t]}resetValidity(){this.setCustomValidity(""),this.setValidity({})}updateValidity(){if(this.disabled||this.hasAttribute("disabled")||!this.willValidate){this.resetValidity();return}let e=this.allValidators;if(!e?.length)return;let t={customError:!!this.customError},i=this.validationTarget||this.input||void 0,s="";for(let n of e){let{isValid:r,message:l,invalidKeys:d}=n.checkValidity(this);r||(s||(s=l),d?.length>=0&&d.forEach(c=>t[c]=!0))}s||(s=this.validationMessage),this.setValidity(t,s,i)}};T.formAssociated=!0;ce([v({reflect:!0})],T.prototype,"name",2);ce([v({type:Boolean})],T.prototype,"disabled",2);ce([v({state:!0,attribute:!1})],T.prototype,"valueHasChanged",2);ce([v({state:!0,attribute:!1})],T.prototype,"hasInteracted",2);ce([v({attribute:"custom-error",reflect:!0})],T.prototype,"customError",2);ce([v({attribute:!1,state:!0,type:Object})],T.prototype,"validity",1);var Je=x`:host([size="xs"]) {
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
`;var xa=x`:where(:root),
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
`;var It=new Set,de=new Map,O,Tt="ltr",zt="en",Sa=typeof MutationObserver<"u"&&typeof document<"u"&&typeof document.documentElement<"u";if(Sa){let a=new MutationObserver(Aa);Tt=document.documentElement.dir||"ltr",zt=document.documentElement.lang||navigator.language,a.observe(document.documentElement,{attributes:!0,attributeFilter:["dir","lang"]})}function xe(...a){a.map(e=>{let t=e.$code.toLowerCase();de.has(t)?de.set(t,Object.assign(Object.assign({},de.get(t)),e)):de.set(t,e),O||(O=e)}),Aa()}function Aa(){Sa&&(Tt=document.documentElement.dir||"ltr",zt=document.documentElement.lang||navigator.language),[...It.keys()].map(a=>{typeof a.requestUpdate=="function"&&a.requestUpdate()})}var Ze=class{constructor(e){this.host=e,this.host.addController(this)}hostConnected(){It.add(this.host)}hostDisconnected(){It.delete(this.host)}dir(){return`${this.host.dir||Tt}`.toLowerCase()}lang(){let e=`${this.host.lang||zt}`.toLowerCase().replace(/_/g,"-");try{return new Intl.Locale(e),e}catch{return O?O.$code.toLowerCase():"en"}}getTranslationData(e){var t,i;let s;try{s=new Intl.Locale(e.replace(/_/g,"-"))}catch{return{locale:void 0,language:"",region:"",primary:void 0,secondary:void 0}}let n=s.language.toLowerCase(),r=(i=(t=s.region)===null||t===void 0?void 0:t.toLowerCase())!==null&&i!==void 0?i:"",l=de.get(`${n}-${r}`),d=de.get(n);return{locale:s,language:n,region:r,primary:l,secondary:d}}exists(e,t){var i;let{primary:s,secondary:n}=this.getTranslationData((i=t.lang)!==null&&i!==void 0?i:this.lang());return t=Object.assign({includeFallback:!1},t),!!(s&&s[e]||n&&n[e]||t.includeFallback&&O&&O[e])}term(e,...t){let{primary:i,secondary:s}=this.getTranslationData(this.lang()),n;if(i&&i[e])n=i[e];else if(s&&s[e])n=s[e];else if(O&&O[e])n=O[e];else return console.error(`No translation found for: ${String(e)}`),String(e);return typeof n=="function"?n(...t):n}date(e,t){return e=new Date(e),new Intl.DateTimeFormat(this.lang(),t).format(e)}number(e,t){return e=Number(e),isNaN(e)?"":new Intl.NumberFormat(this.lang(),t).format(e)}relativeTime(e,t,i){return new Intl.RelativeTimeFormat(this.lang(),i).format(e,t)}};var ka={$code:"en",$name:"English",$dir:"ltr",allTagsRemoved:"All tags removed",am:"AM",autosizeColumn:"Autosize column",captions:"Captions",carousel:"Carousel",chooseDate:"Choose date",chooseDecade:"Choose decade",chooseMonth:"Choose month",chooseTime:"Choose time",chooseYear:"Choose year",clearEntry:"Clear entry",clearFilter:"Clear filter",clearSort:"Clear sort",close:"Close",closeCalendar:"Close calendar",closeTimeInput:"Close time picker",collapseRow:"Collapse row",columnMenu:"Column options",columnMovedToPosition:(a,e,t)=>`${a} moved to position ${e} of ${t}`,columns:"Columns",compactPageXOfY:(a,e)=>`${a} of ${e}`,completed:"Completed",copied:"Copied",copy:"Copy",createOption:a=>`Create "${a}"`,currentlyPlaying:"currently playing",currentValue:"Current value",date:"Date",datePickerKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the calendar.",day:"Day",dayPeriod:"AM/PM",decrement:"Decrement",deselectAllRows:"Deselect all rows",disabled:"Disabled",dropFileHere:"Drop file here or click to browse",dropFilesHere:"Drop files here or click to browse",empty:"Empty",endDate:"End date",enterFullscreen:"Enter fullscreen",error:"Error",exitFullscreen:"Exit fullscreen",expandRow:"Expand row",filterByColumn:a=>`Filter by ${a}`,filterFrom:"From",filterMax:"Max",filterMin:"Min",filterTo:"To",firstPage:"First page",goToSlide:(a,e)=>`Go to slide ${a} of ${e}`,hideColumn:"Hide column",hidePassword:"Hide password",hour:"Hour",incompleteDate:"Enter a valid date.",increment:"Increment",jumpBackwardX:a=>`Jump back ${a} pages`,jumpForwardX:a=>`Jump forward ${a} pages`,lastPage:"Last page",loading:"Loading",locked:"Locked",minute:"Minute",month:"Month",moreOptions:"More Options",mute:"Mute",nextDecade:"Next decade",nextMonth:"Next month",nextPage:"Next page",nextSlide:"Next slide",nextVideo:"Next Video",nextYear:"Next year",noData:"No data",noOptions:"No options",noResults:"No matching results",notCompleted:"Not completed",now:"Now",numCharacters:a=>a===1?"1 character":`${a} characters`,numCharactersRemaining:a=>a===1?"1 character remaining":`${a} characters remaining`,numOptionsAvailable:a=>a===0?"No options available":a===1?"1 option available":`${a} options available`,numOptionsSelected:a=>a===0?"No options selected":a===1?"1 option selected":`${a} options selected`,numRowsCopied:a=>a===1?"1 row copied":`${a} rows copied`,numRowsSelected:a=>a===1?"1 row selected":`${a} rows selected`,optionPosition:(a,e,t)=>`${a}, ${e} of ${t}`,optionsLoadError:"Options could not be loaded",pageXOfY:(a,e)=>`Page ${a} of ${e}`,pagination:"Pagination",pause:"Pause",pauseAnimation:"Pause animation",pictureInPicture:"Picture in picture",pinLeft:"Pin left",pinRight:"Pin right",play:"Play",playAnimation:"Play animation",playbackSpeed:"Playback speed",playlist:"Playlist",pm:"PM",previousDecade:"Previous decade",previousMonth:"Previous month",previousPage:"Previous page",previousSlide:"Previous slide",previousVideo:"Previous video",previousYear:"Previous year",progress:"Progress",rangeTooLong:a=>a===1?"Select a range no longer than 1 day":`Select a range no longer than ${a} days`,rangeTooShort:a=>a===1?"Select a range at least 1 day long":`Select a range at least ${a} days long`,readonly:"Read-only",remove:"Remove",resetColumns:"Reset columns",resize:"Resize",resizeColumn:"Resize column",rowsPerPage:"Rows per page",scrollableRegion:"Scrollable region",scrollToEnd:"Scroll to end",scrollToStart:"Scroll to start",search:"Search",second:"Second",seek:"Seek",seekProgress:(a,e)=>`${a} of ${e}`,selectAColorFromTheScreen:"Select a color from the screen",selectAllRows:"Select all rows",selected:"Selected",selectedDateLabel:a=>`Selected: ${a}`,selectedRangeLabel:a=>`Selected range: ${a}`,selectGroup:"Select group",selectionCleared:"Selection cleared",selectRow:"Select row",showingNofMRows:(a,e)=>`Showing ${a} of ${e} rows`,showingXtoYofZ:(a,e,t)=>`${a}\u2013${e} of ${t}`,showPassword:"Show password",slideNum:a=>`Slide ${a}`,sortAscending:"Sort ascending",sortColumn:"Sort column",sortDescending:"Sort descending",startDate:"Start date",steps:"Steps",stepXOfY:(a,e)=>`Step ${a} of ${e}`,tagAdded:a=>`${a} added`,tagAlreadyAdded:a=>`${a} is already added`,tagInputKeyboardHelp:"Press Backspace or Delete to remove this tag.",tagRemoved:a=>`${a} removed`,time:"Time",timeInputKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the time picker.",today:"Today",toggleColorFormat:"Toggle color format",tooFewTags:a=>a===1?"Add at least 1 tag":`Add at least ${a} tags`,tooManyTags:a=>a===1?"Add no more than 1 tag":`Add no more than ${a} tags`,unmute:"Unmute",unpin:"Unpin",unpinColumn:"Unpin column",videoPlayer:"Video player",volume:"Volume",year:"Year",zoomIn:"Zoom in",zoomOut:"Zoom out"};xe(ka);var _a=ka;var pe=class extends Ze{lang(){return this.host.didSSR&&!this.host.hasUpdated?this.host.lang||"en":super.lang()}};xe(_a);var Qe=class extends Event{constructor(){super("wa-error",{bubbles:!0,cancelable:!1,composed:!0})}};var et=class extends Event{constructor(){super("wa-load",{bubbles:!0,cancelable:!1,composed:!0})}};var Ea=x`:host {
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
`;var Fs="",Ut="";function La(){return Fs.replace(/\/$/,"")}function Ms(a){Ut=a}function Pa(){if(!Ut){let a=document.querySelector("[data-fa-kit-code]");a&&Ms(a.getAttribute("data-fa-kit-code")||"")}return Ut}var Da="7.3.0";function Is(a,e,t){let i="solid";return e==="chisel"&&(i="chisel-regular"),e==="etch"&&(i="etch-solid"),e==="graphite"&&(i="graphite-thin"),e==="jelly"&&(i="jelly-regular",t==="duo-regular"&&(i="jelly-duo-regular"),t==="fill-regular"&&(i="jelly-fill-regular")),e==="jelly-duo"&&(i="jelly-duo-regular"),e==="jelly-fill"&&(i="jelly-fill-regular"),e==="notdog"&&(t==="solid"&&(i="notdog-solid"),t==="duo-solid"&&(i="notdog-duo-solid")),e==="notdog-duo"&&(i="notdog-duo-solid"),e==="slab"&&((t==="solid"||t==="regular")&&(i="slab-regular"),t==="press-regular"&&(i="slab-press-regular")),e==="slab-press"&&(i="slab-press-regular"),e==="slab-duo"&&(i="slab-duo-regular"),e==="slab-press-duo"&&(i="slab-press-duo-regular"),e==="thumbprint"&&(i="thumbprint-light"),e==="utility"&&(i="utility-semibold"),e==="utility-duo"&&(i="utility-duo-semibold"),e==="utility-fill"&&(i="utility-fill-semibold"),e==="whiteboard"&&(i="whiteboard-semibold"),e==="mosaic"&&(i="mosaic-solid"),e==="pixel"&&(i="pixel-regular"),e==="vellum"&&(i="vellum-solid"),e==="classic"&&(t==="thin"&&(i="thin"),t==="light"&&(i="light"),t==="regular"&&(i="regular"),t==="solid"&&(i="solid")),e==="duotone"&&(t==="thin"&&(i="duotone-thin"),t==="light"&&(i="duotone-light"),t==="regular"&&(i="duotone-regular"),t==="solid"&&(i="duotone")),e==="sharp"&&(t==="thin"&&(i="sharp-thin"),t==="light"&&(i="sharp-light"),t==="regular"&&(i="sharp-regular"),t==="solid"&&(i="sharp-solid")),e==="sharp-duotone"&&(t==="thin"&&(i="sharp-duotone-thin"),t==="light"&&(i="sharp-duotone-light"),t==="regular"&&(i="sharp-duotone-regular"),t==="solid"&&(i="sharp-duotone-solid")),e==="brands"&&(i="brands"),i}function Ts(a,e,t){let i=Is(a,e,t),s=La();if(s)return`${s}/${i}/${a}.svg`;let n=Pa();return n.length>0?`https://ka-p.fontawesome.com/releases/v${Da}/svgs/${i}/${a}.svg?token=${encodeURIComponent(n)}`:`https://ka-f.fontawesome.com/releases/v${Da}/svgs/${i}/${a}.svg`}var zs={name:"default",resolver:(a,e="classic",t="solid")=>Ts(a,e,t),mutator:(a,e)=>{if(a.hasAttribute("fill")||a.setAttribute("fill","currentColor"),e?.family&&!a.hasAttribute("data-duotone-initialized")){let{family:t,variant:i}=e;if(t==="duotone"||t==="sharp-duotone"||t==="notdog-duo"||t==="notdog"&&i==="duo-solid"||t==="jelly-duo"||t==="jelly"&&i==="duo-regular"||t==="utility-duo"||t==="slab-duo"||t==="slab-press-duo"||t==="thumbprint"){let s=[...a.querySelectorAll("path")],n=s.find(l=>!l.hasAttribute("opacity")),r=s.find(l=>l.hasAttribute("opacity"));if(!n||!r)return;if(n.setAttribute("data-duotone-primary",""),r.setAttribute("data-duotone-secondary",""),e.swapOpacity&&n&&r){let l=r.getAttribute("opacity")||"0.4";n.style.setProperty("--path-opacity",l),r.style.setProperty("--path-opacity","1")}a.setAttribute("data-duotone-initialized","")}}}},Ra=zs;function Us(a){return`data:image/svg+xml,${encodeURIComponent(a)}`}var qt={solid:{"arrow-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/></svg>',"arrow-up":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"/></svg>',backward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M236.3 107.1C247.9 96 265 92.9 279.7 99.2C294.4 105.5 304 120 304 136L304 272.3L476.3 107.2C487.9 96 505 92.9 519.7 99.2C534.4 105.5 544 120 544 136L544 504C544 520 534.4 534.5 519.7 540.8C505 547.1 487.9 544 476.3 532.9L304 367.7L304 504C304 520 294.4 534.5 279.7 540.8C265 547.1 247.9 544 236.3 532.9L44.3 348.9C36.5 341.3 32 330.9 32 320C32 309.1 36.5 298.7 44.3 291.1L236.3 107.1z"/></svg>',"backward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M491 100.8C478.1 93.8 462.3 94.5 450 102.6L192 272.1L192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 512C128 529.7 142.3 544 160 544C177.7 544 192 529.7 192 512L192 367.9L450 537.5C462.3 545.6 478 546.3 491 539.3C504 532.3 512 518.8 512 504.1L512 136.1C512 121.4 503.9 107.9 491 100.9z"/></svg>',bars:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>',"angles-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M77.3 256 214.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256zm192 0L406.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L269.3 256z"/></svg>',"angles-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.7 256 297.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L434.7 256zm-192 0L105.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256z"/></svg>',check:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"/></svg>',"chevron-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>',"chevron-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>',"chevron-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>',circle:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"/></svg>',"closed-captioning":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 192C64 156.7 92.7 128 128 128L512 128C547.3 128 576 156.7 576 192L576 448C576 483.3 547.3 512 512 512L128 512C92.7 512 64 483.3 64 448L64 192zM216 272L248 272C252.4 272 256 275.6 256 280C256 293.3 266.7 304 280 304C293.3 304 304 293.3 304 280C304 249.1 278.9 224 248 224L216 224C185.1 224 160 249.1 160 280L160 360C160 390.9 185.1 416 216 416L248 416C278.9 416 304 390.9 304 360C304 346.7 293.3 336 280 336C266.7 336 256 346.7 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 280C208 275.6 211.6 272 216 272zM384 280C384 275.6 387.6 272 392 272L424 272C428.4 272 432 275.6 432 280C432 293.3 442.7 304 456 304C469.3 304 480 293.3 480 280C480 249.1 454.9 224 424 224L392 224C361.1 224 336 249.1 336 280L336 360C336 390.9 361.1 416 392 416L424 416C454.9 416 480 390.9 480 360C480 346.7 469.3 336 456 336C442.7 336 432 346.7 432 360C432 364.4 428.4 368 424 368L392 368C387.6 368 384 364.4 384 360L384 280z"/></svg>',"closed-captioning-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M39 39.1C48.4 29.7 63.6 29.7 72.9 39.1L161.8 128L512 128C547.3 128 576 156.7 576 192L576 448C576 473.5 561.1 495.4 539.6 505.8L601 567.1C610.4 576.5 610.4 591.7 601 601C591.6 610.3 576.4 610.4 567.1 601L39 73.1C29.7 63.7 29.7 48.5 39 39.1zM384 350.1L384 279.9C384 275.5 387.6 271.9 392 271.9L424 271.9C428.4 271.9 432 275.5 432 279.9C432 293.2 442.7 303.9 456 303.9C469.3 303.9 480 293.2 480 279.9C480 249 454.9 223.9 424 223.9L392 223.9C361.1 223.9 336 249 336 279.9L336 302.1L384 350.1zM445.5 411.6C465.7 403.2 480 383.2 480 359.9C480 346.6 469.3 335.9 456 335.9C442.7 335.9 432 346.6 432 359.9C432 364.3 428.4 367.9 424 367.9L401.8 367.9L445.5 411.6zM162.3 264.1C160.8 269.1 160 274.5 160 280L160 360C160 390.9 185.1 416 216 416L248 416C266.1 416 282.1 407.5 292.4 394.2L410.2 512L128 512C92.7 512 64 483.3 64 448L64 192C64 184.2 65.4 176.7 68 169.8L162.3 264.1zM256.1 357.9C256 358.6 256 359.3 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 309.8L256.1 357.9z"/></svg>',compress:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/></svg>',ellipsis:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320zM264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320zM488 264C518.9 264 544 289.1 544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264z"/></svg>',"ellipsis-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>',expand:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/></svg>',eyedropper:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M341.6 29.2l-101.6 101.6-9.4-9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-9.4-9.4 101.6-101.6c39-39 39-102.2 0-141.1s-102.2-39-141.1 0zM55.4 323.3c-15 15-23.4 35.4-23.4 56.6l0 42.4-26.6 39.9c-8.5 12.7-6.8 29.6 4 40.4s27.7 12.5 40.4 4l39.9-26.6 42.4 0c21.2 0 41.6-8.4 56.6-23.4l109.4-109.4-45.3-45.3-109.4 109.4c-3 3-7.1 4.7-11.3 4.7l-36.1 0 0-36.1c0-4.2 1.7-8.3 4.7-11.3l109.4-109.4-45.3-45.3-109.4 109.4z"/></svg>',filter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 64C19.1 64 7.4 71.8 2.4 83.8S.2 109.5 9.4 118.6L192 301.3 192 416c0 8.5 3.4 16.6 9.4 22.6l64 64c9.2 9.2 22.9 11.9 34.9 6.9S320 492.9 320 480l0-178.7 182.6-182.6c9.2-9.2 11.9-22.9 6.9-34.9S492.9 64 480 64L32 64z"/></svg>',forward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M403.7 107.1C392.1 96 375 92.9 360.3 99.2C345.6 105.5 336 120 336 136L336 272.3L163.7 107.2C152.1 96 135 92.9 120.3 99.2C105.6 105.5 96 120 96 136L96 504C96 520 105.6 534.5 120.3 540.8C135 547.1 152.1 544 163.7 532.9L336 367.7L336 504C336 520 345.6 534.5 360.3 540.8C375 547.1 392.1 544 403.7 532.9L595.7 348.9C603.6 341.4 608 330.9 608 320C608 309.1 603.5 298.7 595.7 291.1L403.7 107.1z"/></svg>',file:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 234.5C512 217.5 505.3 201.2 493.3 189.2L386.7 82.7C374.7 70.7 358.5 64 341.5 64L192 64zM453.5 240L360 240C346.7 240 336 229.3 336 216L336 122.5L453.5 240z"/></svg>',"file-audio":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM389.8 307.7C380.7 301.4 368.3 303.6 362 312.7C355.7 321.8 357.9 334.2 367 340.5C390.9 357.2 406.4 384.8 406.4 416C406.4 447.2 390.8 474.9 367 491.5C357.9 497.8 355.7 510.3 362 519.3C368.3 528.3 380.8 530.6 389.8 524.3C423.9 500.5 446.4 460.8 446.4 416C446.4 371.2 424 331.5 389.8 307.7zM208 376C199.2 376 192 383.2 192 392L192 440C192 448.8 199.2 456 208 456L232 456L259.2 490C262.2 493.8 266.8 496 271.7 496L272 496C280.8 496 288 488.8 288 480L288 352C288 343.2 280.8 336 272 336L271.7 336C266.8 336 262.2 338.2 259.2 342L232 376L208 376zM336 448.2C336 458.9 346.5 466.4 354.9 459.8C367.8 449.5 376 433.7 376 416C376 398.3 367.8 382.5 354.9 372.2C346.5 365.5 336 373.1 336 383.8L336 448.3z"/></svg>',"file-code":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM282.2 359.6C290.8 349.5 289.7 334.4 279.6 325.8C269.5 317.2 254.4 318.3 245.8 328.4L197.8 384.4C190.1 393.4 190.1 406.6 197.8 415.6L245.8 471.6C254.4 481.7 269.6 482.8 279.6 474.2C289.6 465.6 290.8 450.4 282.2 440.4L247.6 400L282.2 359.6zM394.2 328.4C385.6 318.3 370.4 317.2 360.4 325.8C350.4 334.4 349.2 349.6 357.8 359.6L392.4 400L357.8 440.4C349.2 450.5 350.3 465.6 360.4 474.2C370.5 482.8 385.6 481.7 394.2 471.6L442.2 415.6C449.9 406.6 449.9 393.4 442.2 384.4L394.2 328.4z"/></svg>',"file-excel":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM292 330.7C284.6 319.7 269.7 316.7 258.7 324C247.7 331.3 244.7 346.3 252 357.3L291.2 416L252 474.7C244.6 485.7 247.6 500.6 258.7 508C269.8 515.4 284.6 512.4 292 501.3L320 459.3L348 501.3C355.4 512.3 370.3 515.3 381.3 508C392.3 500.7 395.3 485.7 388 474.7L348.8 416L388 357.3C395.4 346.3 392.4 331.4 381.3 324C370.2 316.6 355.4 319.6 348 330.7L320 372.7L292 330.7z"/></svg>',"file-image":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM256 320C256 302.3 241.7 288 224 288C206.3 288 192 302.3 192 320C192 337.7 206.3 352 224 352C241.7 352 256 337.7 256 320zM220.6 512L419.4 512C435.2 512 448 499.2 448 483.4C448 476.1 445.2 469 440.1 463.7L343.3 361.9C337.3 355.6 328.9 352 320.1 352L319.8 352C311 352 302.7 355.6 296.6 361.9L199.9 463.7C194.8 469 192 476.1 192 483.4C192 499.2 204.8 512 220.6 512z"/></svg>',"file-pdf":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/></svg>',"file-powerpoint":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM280 320C266.7 320 256 330.7 256 344L256 488C256 501.3 266.7 512 280 512C293.3 512 304 501.3 304 488L304 464L328 464C367.8 464 400 431.8 400 392C400 352.2 367.8 320 328 320L280 320zM328 416L304 416L304 368L328 368C341.3 368 352 378.7 352 392C352 405.3 341.3 416 328 416z"/></svg>',"file-video":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM208 368L208 464C208 481.7 222.3 496 240 496L336 496C353.7 496 368 481.7 368 464L368 440L403 475C406.2 478.2 410.5 480 415 480C424.4 480 432 472.4 432 463L432 368.9C432 359.5 424.4 351.9 415 351.9C410.5 351.9 406.2 353.7 403 356.9L368 391.9L368 367.9C368 350.2 353.7 335.9 336 335.9L240 335.9C222.3 335.9 208 350.2 208 367.9z"/></svg>',"file-word":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM263.4 338.8C260.5 325.9 247.7 317.7 234.8 320.6C221.9 323.5 213.7 336.3 216.6 349.2L248.6 493.2C250.9 503.7 260 511.4 270.8 512C281.6 512.6 291.4 505.9 294.8 495.6L320 419.9L345.2 495.6C348.6 505.8 358.4 512.5 369.2 512C380 511.5 389.1 503.8 391.4 493.2L423.4 349.2C426.3 336.3 418.1 323.4 405.2 320.6C392.3 317.8 379.4 325.9 376.6 338.8L363.4 398.2L342.8 336.4C339.5 326.6 330.4 320 320 320C309.6 320 300.5 326.6 297.2 336.4L276.6 398.2L263.4 338.8z"/></svg>',"file-zipper":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM192 136C192 149.3 202.7 160 216 160L264 160C277.3 160 288 149.3 288 136C288 122.7 277.3 112 264 112L216 112C202.7 112 192 122.7 192 136zM192 232C192 245.3 202.7 256 216 256L264 256C277.3 256 288 245.3 288 232C288 218.7 277.3 208 264 208L216 208C202.7 208 192 218.7 192 232zM256 304L224 304C206.3 304 192 318.3 192 336L192 384C192 410.5 213.5 432 240 432C266.5 432 288 410.5 288 384L288 336C288 318.3 273.7 304 256 304zM240 368C248.8 368 256 375.2 256 384C256 392.8 248.8 400 240 400C231.2 400 224 392.8 224 384C224 375.2 231.2 368 240 368z"/></svg>',"forward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z"/></svg>',gauge:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm320 96c0-26.9-16.5-49.9-40-59.3L280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 172.7c-23.5 9.5-40 32.5-40 59.3 0 35.3 28.7 64 64 64s64-28.7 64-64zM144 176a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm-16 80a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM400 144a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"/></svg>',gear:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>',"grip-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M128 40c0-22.1-17.9-40-40-40L40 0C17.9 0 0 17.9 0 40L0 88c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM0 424l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 40c0-22.1-17.9-40-40-40L232 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM192 232l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 424c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>',indeterminate:'<svg part="indeterminate-icon" class="icon" viewBox="0 0 16 16"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round"><g stroke="currentColor" stroke-width="2"><g transform="translate(2.285714 6.857143)"><path d="M10.2857143,1.14285714 L1.14285714,1.14285714"/></g></g></g></svg>',"magnifying-glass":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>',minus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"/></svg>',pause:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"/></svg>',"picture-in-picture":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 32c35.3 0 64 28.7 64 64l0 112-64 0 0-112-384 0 0 320 144 0 0 64-144 0-6.5-.3c-30.1-3.1-54.1-27-57.1-57.1L0 416 0 96C0 62.9 25.2 35.6 57.5 32.3L64 32 448 32zm16 224c26.5 0 48 21.5 48 48l0 128c0 26.5-21.5 48-48 48l-160 0c-26.5 0-48-21.5-48-48l0-128c0-26.5 21.5-48 48-48l160 0z"/></svg>',play:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"/></svg>',"play-circle":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zM188.3 147.1c-7.6 4.2-12.3 12.3-12.3 20.9l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88c-7.4-4.5-16.7-4.7-24.3-.5z"/></svg>',plus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M309.5-18.9c-4.1-8-12.4-13.1-21.4-13.1s-17.3 5.1-21.4 13.1L193.1 125.3 33.2 150.7c-8.9 1.4-16.3 7.7-19.1 16.3s-.5 18 5.8 24.4l114.4 114.5-25.2 159.9c-1.4 8.9 2.3 17.9 9.6 23.2s16.9 6.1 25 2L288.1 417.6 432.4 491c8 4.1 17.7 3.3 25-2s11-14.2 9.6-23.2L441.7 305.9 556.1 191.4c6.4-6.4 8.6-15.8 5.8-24.4s-10.1-14.9-19.1-16.3L383 125.3 309.5-18.9z"/></svg>',"table-columns":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 128 0 0-256-128 0zm320 0l-128 0 0 256 128 0 0-256z"/></svg>',thumbtack:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"/></svg>',"up-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M406.6 502.6l96-96c9.2-9.2 11.9-22.9 6.9-34.9S492.9 352 480 352l-64 0 0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 320-64 0c-12.9 0-24.6 7.8-29.6 19.8s-2.2 25.7 6.9 34.9l96 96c12.5 12.5 32.8 12.5 45.3 0zM150.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-9.2 9.2-11.9 22.9-6.9 34.9S19.1 160 32 160l64 0 0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320 64 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-96-96z"/></svg>',upload:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>',user:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"/></svg>',volume:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM441.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C443.3 170.7 464 210.9 464 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-low":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',xmark:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>'},regular:{calendar:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M216 64C229.3 64 240 74.7 240 88L240 128L400 128L400 88C400 74.7 410.7 64 424 64C437.3 64 448 74.7 448 88L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 88C192 74.7 202.7 64 216 64zM216 176L160 176C151.2 176 144 183.2 144 192L144 240L496 240L496 192C496 183.2 488.8 176 480 176L216 176zM144 288L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 288L144 288z"/></svg>',"circle-question":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256-80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',"circle-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM167 167c-9.4 9.4-9.4 24.6 0 33.9l55 55-55 55c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l55-55 55 55c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-55-55 55-55c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-55 55-55-55c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',clock:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z"/></svg>',copy:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l133.5 0c4.2 0 8.3 1.7 11.3 4.7l58.5 58.5c3 3 4.7 7.1 4.7 11.3L400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-197.5c0-17-6.7-33.3-18.7-45.3L370.7 18.7C358.7 6.7 342.5 0 325.5 0L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-48 0 0 16c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l16 0 0-48-16 0z"/></svg>',eye:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288 80C222.8 80 169.2 109.6 128.1 147.7 89.6 183.5 63 226 49.4 256 63 286 89.6 328.5 128.1 364.3 169.2 402.4 222.8 432 288 432s118.8-29.6 159.9-67.7C486.4 328.5 513 286 526.6 256 513 226 486.4 183.5 447.9 147.7 406.8 109.6 353.2 80 288 80zM95.4 112.6C142.5 68.8 207.2 32 288 32s145.5 36.8 192.6 80.6c46.8 43.5 78.1 95.4 93 131.1 3.3 7.9 3.3 16.7 0 24.6-14.9 35.7-46.2 87.7-93 131.1-47.1 43.7-111.8 80.6-192.6 80.6S142.5 443.2 95.4 399.4c-46.8-43.5-78.1-95.4-93-131.1-3.3-7.9-3.3-16.7 0-24.6 14.9-35.7 46.2-87.7 93-131.1zM288 336c44.2 0 80-35.8 80-80 0-29.6-16.1-55.5-40-69.3-1.4 59.7-49.6 107.9-109.3 109.3 13.8 23.9 39.7 40 69.3 40zm-79.6-88.4c2.5 .3 5 .4 7.6 .4 35.3 0 64-28.7 64-64 0-2.6-.2-5.1-.4-7.6-37.4 3.9-67.2 33.7-71.1 71.1zm45.6-115c10.8-3 22.2-4.5 33.9-4.5 8.8 0 17.5 .9 25.8 2.6 .3 .1 .5 .1 .8 .2 57.9 12.2 101.4 63.7 101.4 125.2 0 70.7-57.3 128-128 128-61.6 0-113-43.5-125.2-101.4-1.8-8.6-2.8-17.5-2.8-26.6 0-11 1.4-21.8 4-32 .2-.7 .3-1.3 .5-1.9 11.9-43.4 46.1-77.6 89.5-89.5z"/></svg>',"eye-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM176.9 111.1c32.1-18.9 69.2-31.1 111.1-31.1 65.2 0 118.8 29.6 159.9 67.7 38.5 35.7 65.1 78.3 78.6 108.3-13.6 30-40.2 72.5-78.6 108.3-3.1 2.8-6.2 5.6-9.4 8.4L393.8 328c14-20.5 22.2-45.3 22.2-72 0-70.7-57.3-128-128-128-26.7 0-51.5 8.2-72 22.2l-39.1-39.1zm182 182l-108-108c11.1-5.8 23.7-9.1 37.1-9.1 44.2 0 80 35.8 80 80 0 13.4-3.3 26-9.1 37.1zM103.4 173.2l-34-34c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6L352.2 422c-20 6.4-41.4 10-64.2 10-65.2 0-118.8-29.6-159.9-67.7-38.5-35.7-65.1-78.3-78.6-108.3 10.4-23.1 28.6-53.6 54-82.8z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"/></svg>'}},qs={name:"system",resolver:(a,e="classic",t="solid")=>{let s=qt[t][a]??qt.regular[a]??qt.regular["circle-question"];return s?Us(s):""},mutator:a=>{a.hasAttribute("fill")||a.setAttribute("fill","currentColor")}},Fa=qs;var Os="classic",Vs=[Ra,Fa],Ma=new Set;function Ia(a){Ma.add(a)}function Ta(a){Ma.delete(a)}function tt(a){return Vs.find(e=>e.name===a)}function za(){return Os}var Ns=Object.defineProperty,Bs=Object.getOwnPropertyDescriptor,P=(a,e,t,i)=>{for(var s=i>1?void 0:i?Bs(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Ns(e,t,s),s},Se=Symbol(),it=Symbol(),Ot,Vt=new Map,E=class extends F{constructor(){super(...arguments),this.svg=null,this.autoWidth=!1,this.swapOpacity=!1,this.label="",this.library="default",this.rotate=0,this.resolveIcon=async(a,e)=>{let t;if(e?.spriteSheet){this.hasUpdated||await this.updateComplete,this.svg=o`<svg part="svg">
        <use part="use" href="${a}"></use>
      </svg>`,await this.updateComplete;let i=this.shadowRoot.querySelector("[part='svg']");return typeof e.mutator=="function"&&e.mutator(i,this),this.svg}try{if(t=await fetch(a,{mode:"cors"}),!t.ok)return t.status===410?Se:it}catch{return it}try{let i=document.createElement("div");i.innerHTML=await t.text();let s=i.firstElementChild;if(s?.tagName?.toLowerCase()!=="svg")return Se;Ot||(Ot=new DOMParser);let r=Ot.parseFromString(s.outerHTML,"text/html").body.querySelector("svg");return r?(r.part.add("svg"),document.adoptNode(r)):Se}catch{return Se}}}connectedCallback(){super.connectedCallback(),Ia(this)}firstUpdated(a){super.firstUpdated(a),this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`),this.setIcon()}disconnectedCallback(){super.disconnectedCallback(),Ta(this)}async getIconSource(){let a=tt(this.library),e=this.family||za();if(this.name&&a){let t=this.canvas==="auto"||this.autoWidth,i;try{i=await a.resolver(this.name,e,this.variant,t)}catch{i=void 0}return{url:i,fromLibrary:!0}}return{url:this.src,fromLibrary:!1}}handleLabelChange(){typeof this.label=="string"&&this.label.length>0?(this.setAttribute("role","img"),this.setAttribute("aria-label",this.label),this.removeAttribute("aria-hidden")):(this.removeAttribute("role"),this.removeAttribute("aria-label"),this.setAttribute("aria-hidden","true"))}async setIcon(){let{url:a,fromLibrary:e}=await this.getIconSource(),t=e?tt(this.library):void 0;if(!a){this.svg=null;return}let i=Vt.get(a);i||(i=this.resolveIcon(a,t),Vt.set(a,i));let s=await i;s===it&&Vt.delete(a);let n=await this.getIconSource();if(a===n.url){if(Ai(s)){this.svg=s;return}switch(s){case it:case Se:this.svg=null,this.dispatchEvent(new Qe);break;default:this.svg=s.cloneNode(!0),t?.mutator?.(this.svg,this),this.dispatchEvent(new et)}}}willUpdate(a){return this.style||this.setStyleProperty("--rotate-angle",`${this.rotate}deg`),super.willUpdate(a)}updated(a){super.updated(a);let e=tt(this.library);this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`);let t=this.shadowRoot?.querySelector("svg");t&&e?.mutator?.(t,this)}render(){return this.hasUpdated?this.svg:o`<svg part="svg" width="16" height="16" viewBox="0 0 16 16"></svg>`}};E.css=Ea;P([ye()],E.prototype,"svg",2);P([v({reflect:!0})],E.prototype,"name",2);P([v({reflect:!0})],E.prototype,"family",2);P([v({reflect:!0})],E.prototype,"variant",2);P([v({reflect:!0})],E.prototype,"canvas",2);P([v({attribute:"auto-width",type:Boolean,reflect:!0})],E.prototype,"autoWidth",2);P([v({attribute:"swap-opacity",type:Boolean,reflect:!0})],E.prototype,"swapOpacity",2);P([v()],E.prototype,"src",2);P([v()],E.prototype,"label",2);P([v({reflect:!0})],E.prototype,"library",2);P([v({type:Number,reflect:!0})],E.prototype,"rotate",2);P([v({type:String,reflect:!0})],E.prototype,"flip",2);P([v({type:String,reflect:!0})],E.prototype,"animation",2);P([H("label")],E.prototype,"handleLabelChange",1);P([H(["family","name","library","variant","src","autoWidth","canvas","swapOpacity"],{waitUntilFirstUpdate:!0})],E.prototype,"setIcon",1);E=P([B("wa-icon")],E);var Ua=x`:host {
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
`;var Hs=Object.defineProperty,js=Object.getOwnPropertyDescriptor,Ws=(a,e,t,i)=>{for(var s=i>1?void 0:i?js(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Hs(e,t,s),s},Nt=class extends F{constructor(){super(...arguments),this.localize=new pe(this)}render(){return o`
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
    `}};Nt.css=Ua;Nt=Ws([B("wa-spinner")],Nt);var qa=x`@layer wa-component {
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
`;var Ks=Object.defineProperty,Gs=Object.getOwnPropertyDescriptor,S=(a,e,t,i)=>{for(var s=i>1?void 0:i?Gs(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Ks(e,t,s),s},y=class extends T{constructor(){super(...arguments),this.assumeInteractionOn=["click"],this.hasSlotController=new le(this,"[default]","start","end"),this.localize=new pe(this),this.invalid=!1,this.isIconButton=!1,this.title="",this.accessibleLabel="",this.ariaLabel=null,this.variant="neutral",this.appearance="accent",this.size="m",this.withCaret=!1,this.withStart=!1,this.withEnd=!1,this.disabled=!1,this.loading=!1,this.pill=!1,this.type="button",this.iconTag="wa-icon"}static get validators(){return[...super.validators,va()]}handleSizeChange(){ma(this.localName,this.size)}constructLightDOMButton(){let a=document.createElement("button");for(let e of this.attributes)e.name!=="style"&&a.setAttribute(e.name,e.value);return a.type=this.type,a.style.position="absolute !important",a.style.width="0 !important",a.style.height="0 !important",a.style.clipPath="inset(50%) !important",a.style.overflow="hidden !important",a.style.whiteSpace="nowrap !important",this.name&&(a.name=this.name),a.value=this.value||"",a}handleClick(a){if(this.disabled||this.loading){a.preventDefault(),a.stopImmediatePropagation();return}if(this.type!=="submit"&&this.type!=="reset"||!this.getForm())return;let t=this.constructLightDOMButton();this.parentElement?.append(t),t.click(),t.remove()}handleInvalid(){this.dispatchEvent(new oe)}handleLabelSlotChange(){let a=this.labelSlot.assignedNodes({flatten:!0}),e=!1,t=!1,i=!1,s=!1,n=this.iconTag==="wa-icon";[...a].forEach(r=>{if(r.nodeType===Node.ELEMENT_NODE){let l=r;r.localName===this.iconTag&&(t=!0,e||(e=r.hasAttribute(n?"label":"aria-label"))),l.localName==="wa-icon"?(t=!0,e||(e=l.label!==void 0)):s=!0}else r.nodeType===Node.TEXT_NODE&&(r.textContent?.trim()||"").length>0&&(i=!0)}),this.isIconButton=t&&!i&&!s,this.customStates.set("icon-button",this.isIconButton),this.isIconButton&&!e&&!this.accessibleLabel&&!this.ariaLabel&&console.warn(`Icon buttons must have a label for screen readers. Add <${this.iconTag} ${n?"label":"aria-label"}="..."> to remove this warning.`,this)}isButton(){return!this.href}isLink(){return!!this.href}handleDisabledChange(){this.customStates.set("disabled",this.disabled),this.updateValidity()}handleHrefChange(){this.customStates.set("link",this.isLink())}handleLoadingChange(){this.customStates.set("loading",this.loading)}setValue(...a){}click(){this.button.click()}focus(a){this.button.focus(a)}blur(){this.button.blur()}render(){let a=this.isLink(),e=a?Rt`a`:Rt`button`;return Ge`
      <${e}
        part="base button"
        class=${$e({button:!0,caret:this.withCaret,disabled:this.disabled,loading:this.loading,rtl:this.localize.dir()==="rtl","has-label":this.hasSlotController.test("[default]"),"has-start":this.hasSlotController.test("start","withStart"),"has-end":this.hasSlotController.test("end","withEnd"),"is-icon-button":this.isIconButton})}
        ?disabled=${I(a?void 0:this.disabled)}
        type=${I(a?void 0:this.type)}
        title=${this.title}
        name=${I(a?void 0:this.name)}
        value=${I(a?void 0:this.value)}
        href=${I(a?this.href:void 0)}
        target=${I(a?this.target:void 0)}
        download=${I(a?this.download:void 0)}
        rel=${I(a&&this.rel?this.rel:void 0)}
        role=${I(a?void 0:"button")}
        aria-disabled=${I(a&&this.disabled?"true":void 0)}
        aria-label=${I(this.accessibleLabel||this.ariaLabel||void 0)}
        aria-busy=${this.loading?"true":"false"}
        tabindex=${this.disabled?"-1":"0"}
        @invalid=${this.isButton()?this.handleInvalid:null}
        @click=${this.handleClick}
      >
        <slot name="start" part="start" class="start"></slot>
        <slot part="label" class="label" @slotchange=${this.handleLabelSlotChange}></slot>
        <slot name="end" part="end" class="end"></slot>
        ${this.withCaret?Ge`
                <wa-icon part="caret" class="caret" library="system" name="chevron-down" variant="solid"></wa-icon>
              `:""}
        ${this.loading?Ge`<wa-spinner part="spinner"></wa-spinner>`:""}
      </${e}>
    `}};y.shadowRootOptions={...T.shadowRootOptions,delegatesFocus:!0};y.css=[qa,xa,Je];S([Dt(".button")],y.prototype,"button",2);S([Dt("slot:not([name])")],y.prototype,"labelSlot",2);S([ye()],y.prototype,"invalid",2);S([ye()],y.prototype,"isIconButton",2);S([v()],y.prototype,"title",2);S([v({attribute:"accessible-label"})],y.prototype,"accessibleLabel",2);S([v({attribute:"aria-label"})],y.prototype,"ariaLabel",2);S([v({reflect:!0})],y.prototype,"variant",2);S([v({reflect:!0})],y.prototype,"appearance",2);S([v({reflect:!0})],y.prototype,"size",2);S([H("size")],y.prototype,"handleSizeChange",1);S([v({attribute:"with-caret",type:Boolean,reflect:!0})],y.prototype,"withCaret",2);S([v({attribute:"with-start",type:Boolean})],y.prototype,"withStart",2);S([v({attribute:"with-end",type:Boolean})],y.prototype,"withEnd",2);S([v({type:Boolean})],y.prototype,"disabled",2);S([v({type:Boolean,reflect:!0})],y.prototype,"loading",2);S([v({type:Boolean,reflect:!0})],y.prototype,"pill",2);S([v()],y.prototype,"type",2);S([v({reflect:!0})],y.prototype,"name",2);S([v({reflect:!0})],y.prototype,"value",2);S([v({reflect:!0})],y.prototype,"href",2);S([v()],y.prototype,"target",2);S([v()],y.prototype,"rel",2);S([v()],y.prototype,"download",2);S([v({attribute:"formaction"})],y.prototype,"formAction",2);S([v({attribute:"formenctype"})],y.prototype,"formEnctype",2);S([v({attribute:"formmethod"})],y.prototype,"formMethod",2);S([v({attribute:"formnovalidate",type:Boolean})],y.prototype,"formNoValidate",2);S([v({attribute:"formtarget"})],y.prototype,"formTarget",2);S([v()],y.prototype,"iconTag",2);S([H("disabled",{waitUntilFirstUpdate:!0})],y.prototype,"handleDisabledChange",1);S([H("href")],y.prototype,"handleHrefChange",1);S([H("loading",{waitUntilFirstUpdate:!0})],y.prototype,"handleLoadingChange",1);y=S([B("wa-button")],y);y.disableWarning?.("change-in-update");var Bt=class extends y{constructor(){super(...arguments);this.appearance="outlined";this.expanded=void 0;this.pressed=void 0;this.busy=!1}static{this.properties={expanded:{type:Boolean},pressed:{type:Boolean},busy:{type:Boolean,reflect:!0}}}updated(t){super.updated(t),this.expanded===void 0?this.button.removeAttribute("aria-expanded"):this.button.setAttribute("aria-expanded",String(this.expanded)),this.pressed===void 0?this.button.removeAttribute("aria-pressed"):this.button.setAttribute("aria-pressed",String(this.pressed)),this.busy?this.button.setAttribute("aria-busy","true"):this.button.removeAttribute("aria-busy")}render(){return o`
      ${super.render()}
      ${this.busy?o`<svg class="busy-outline" aria-hidden="true">
              <rect pathLength="100"></rect>
            </svg>`:p}
    `}static get styles(){return[y.styles,x`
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
      `]}};customElements.define("axis-button",Bt);function _(a,e){return[...a].sort((t,i)=>e(t).localeCompare(e(i),void 0,{numeric:!0}))}var at=x`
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
`,Ht=class extends HTMLElement{constructor(){super(...arguments);this.rows=[];this.listLabel="";this.eventHost=null}set eventContext(t){this.eventHost=t,this.renderList()}set items(t){this.rows=t,this.renderList()}set label(t){this.listLabel=t,this.renderList()}connectedCallback(){this.renderList()}renderList(){!this.isConnected||!this.eventHost||ie(o`<ul class="button-list" role="list" aria-label=${this.listLabel}>
        ${this.rows}
      </ul>`,this,{host:this.eventHost})}};customElements.define("axis-button-list",Ht);var Oa=x`:host {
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
`;var Xs=Object.defineProperty,Ys=Object.getOwnPropertyDescriptor,j=(a,e,t,i)=>{for(var s=i>1?void 0:i?Ys(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Xs(e,t,s),s},R=class extends F{constructor(){super(...arguments),this.hasSlotController=new le(this,"footer","header","media","header-actions","footer-actions","actions"),this.appearance="outlined",this.withHeader=!1,this.withMedia=!1,this.withFooter=!1,this.withHeaderActions=!1,this.withFooterActions=!1,this.orientation="vertical"}willUpdate(a){this.withHeader=this.hasSlotController.test("header","withHeader"),this.withMedia=this.hasSlotController.test("media","withMedia"),this.withFooter=this.hasSlotController.test("footer","withFooter"),super.willUpdate(a)}render(){if(this.orientation==="horizontal")return o`
        <slot name="media" part="media" class="media"></slot>
        <div part="body" class="body"><slot></slot></div>
        <slot name="actions" part="actions" class="actions"></slot>
      `;let a=this.hasSlotController.test("header-actions","withHeaderActions"),e=this.hasSlotController.test("footer-actions","withFooterActions");return o`
      <slot name="media" part="media" class="media"></slot>

      <div
        part="header"
        class=${$e({header:!0,"has-actions":a})}
      >
        <slot name="header"></slot>
        <slot name="header-actions"></slot>
      </div>

      <div part="body" class="body"><slot></slot></div>

      <div
        part="footer"
        class=${$e({footer:!0,"has-actions":e})}
      >
        <slot name="footer"></slot>
        <slot name="footer-actions"></slot>
      </div>
    `}};R.css=[Je,Oa];j([v({reflect:!0})],R.prototype,"appearance",2);j([v({attribute:"with-header",type:Boolean,reflect:!0})],R.prototype,"withHeader",2);j([v({attribute:"with-media",type:Boolean,reflect:!0})],R.prototype,"withMedia",2);j([v({attribute:"with-footer",type:Boolean,reflect:!0})],R.prototype,"withFooter",2);j([v({attribute:"with-header-actions",type:Boolean,reflect:!0})],R.prototype,"withHeaderActions",2);j([v({attribute:"with-footer-actions",type:Boolean,reflect:!0})],R.prototype,"withFooterActions",2);j([v({reflect:!0})],R.prototype,"orientation",2);R=j([B("wa-card")],R);R.disableWarning?.("change-in-update");var jt=class extends R{static get styles(){return[R.styles,x`
        :host {
          --spacing: var(--axis-space-4);
          --wa-panel-border-radius: var(--axis-radius-card);
          --wa-panel-border-width: var(--axis-border-width);
          --wa-panel-border-style: solid;
          --wa-shadow-s: none;
          min-inline-size: 0;
        }
      `]}};customElements.define("axis-card",jt);function Q(a){let e=a?.trim().toLowerCase().replace(/\*+$/,"").replace(/[:-]/g,"");return e&&/^[0-9a-f]{12}$/.test(e)?e:void 0}function Va(a,e,t,i=!1){return o`
    <span class="device-info">
      <span class="device-heading">
        <span class="device-name">${a||e}</span>
        ${i?o`<span class="warning">Discovered</span>`:p}
      </span>
      ${t?o`<span class="device-meta">${t}</span>`:p}
    </span>
  `}function st(a,e){let t=a.discovery?.macaddress||Q(a.serial)?.match(/../g)?.join(":")||a.serial;return[a.host,t,e||a.discovery?.firmware].filter(Boolean).join(" - ")}function Js(a,e){let t=Q(a.macaddress);return e.some(i=>i.serial===a.serial||t!==void 0&&(t===Q(i.serial)||t===Q(i.discovery?.macaddress)))}var Wt=class extends L{constructor(){super(...arguments);this.devices=[];this.discovery=null;this.selected="";this.connected=!1;this.warning="";this.firmwareCatalog=null;this.firmwareCatalogError=""}static{this.properties={devices:{attribute:!1},discovery:{attribute:!1},selected:{},connected:{type:Boolean},warning:{},firmwareCatalog:{attribute:!1},firmwareCatalogError:{}}}static{this.styles=[re,at,x`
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
    `]}render(){let t=this.discovery,i=t?.devices??[],s=i.filter(c=>!Js(c,this.devices)),n=t?.status==="scanning",r=t?.status==="error",l=n?"Discovering devices\u2026":r?"Retry discovery \xB7 Failed":t?.status==="complete"?`Discover devices \xB7 ${s.length?`${s.length} new`:"No new devices"}`:"Discover devices",d=r?t.message:t?.status==="complete"&&!s.length?i.length?"All discovered devices are already saved.":"No Axis devices found.":t?l:"";return o`
      <axis-card>
        ${this.devices.length||s.length?o`
                <axis-button-list
                  .eventContext=${this}
                  .label=${"Devices"}
                  .items=${[..._(this.devices,M).map(c=>{let g=this.firmwareCatalog?.devices[c.serial];return o`
                        <li>
                          <axis-button
                            variant=${c.serial===this.selected?"brand":"neutral"}
                            appearance=${c.serial===this.selected?"accent":"outlined"}
                            .pressed=${c.serial===this.selected}
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-select",{detail:c.serial}))}
                          >
                            ${Va(M(c),c.host,st(c,g?.firmware_version))}
                          </axis-button>
                        </li>
                      `}),..._(s,c=>c.name||c.host).map(c=>o`
                        <li>
                          <axis-button
                            class="discovered"
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-register",{detail:c}))}
                          >
                            ${Va(c.name,c.host,[c.name?c.host:"",c.macaddress,c.model].filter(Boolean).join(" \u2014 "),!0)}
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
            title=${r?t.message:""}
            @click=${()=>{this.connected&&!n&&this.dispatchEvent(new Event("axis-scan"))}}
            >${l}</axis-button
          >
          <span class="scan-status" role="status">${d}</span>
        </div>
        ${this.warning?o`<p class="warning" role="status">${this.warning}</p>`:p}
        ${this.firmwareCatalogError?o`<p class="warning" role="alert">Firmware catalog: ${this.firmwareCatalogError}</p>`:p}
        ${this.devices.length===0?o`<p>No saved devices. Use Discover devices to find devices on the local network.</p>`:""}
      </axis-card>
    `}};customElements.define("axis-device-list",Wt);function nt(a,e,t){let i=a.result?.devices[e],s=i?.download,n=s?.stage==="queued"||s?.stage==="downloading";return o`<section aria-label="Online firmware">
    <p>
      Latest published: ${i?.version||"Not checked"}
      ${i?.version&&i.comparison==="newer"?" \xB7 Newer available online":i?.version&&i.comparison==="not_newer"?" \xB7 No newer release":""}
    </p>
    ${i?.checked_at!=null?o`<p>Last checked: ${new Date(i.checked_at*1e3).toLocaleString()}${i.error?" (stale)":""}</p>`:p}
    ${i?.error?o`<p role="alert">${i.error}</p>`:p}
    ${a.error||a.result?.error?o`<p role="alert">${a.error||a.result?.error}</p>`:p}
    <axis-button
      ?disabled=${!t||a.pending||a.result?.checking}
      @click=${()=>a.check(e)}
      >Check online</axis-button
    >
    ${i?.url?o`<a href=${i.url} target="_blank" rel="noopener noreferrer">Open release folder</a>`:p}
    ${i?.comparison==="newer"&&i.version?o`
            <axis-button
              ?disabled=${!t||a.pending||!a.result?.folder||n}
              @click=${()=>a.download(e,i.version)}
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
  </section>`}var Na={queued:"Queued",checking:"Checking device",uploading:"Uploading firmware",waiting:"Waiting for device",responding:"Device responding",verifying:"Verifying firmware",updated:"Updated",awaiting_commit:"Awaiting commit",failed:"Update failed",unknown:"Could not verify",skipped:"Skipped"};function Kt(a){return o`<span
    class="firmware-state"
    data-state=${a}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d=${a==="completed"?"m5 12 4 4 10-10":a==="failed"?"m7 7 10 10M17 7 7 17":a==="attention"||a==="unavailable"?"M12 6v7m0 4h.01":a==="skipped"?"M6 12h12":""}></path>
    </svg>
  </span>`}var Ba=x`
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
`;function Zs(a){let e=a.progress?.jobs??[];return o`
    <p role="status">${a.finished} of ${e.length} finished</p>
    ${e.map(t=>{let i=a.registered(t.device),s=ne.has(t.stage)?t.stage==="updated"?"completed":t.stage==="failed"?"failed":t.stage==="skipped"?"skipped":"attention":t.stage==="queued"?"idle":"running";return o`<section
        class="firmware-update-row"
        aria-label=${a.name(t.device)}
      >
        <h3>${a.name(t.device)}</h3>
        <p>
          ${i?st(i,t.stage==="updated"||t.stage==="awaiting_commit"?t.version:t.previous_version??void 0):t.device}
        </p>
        <p>
          ${t.previous_version??"Unknown version"} →
          ${t.version||"Unknown version"}
        </p>
        <div class="firmware-update-progress" role="status">
          ${Kt(s)}
          <span>${Na[t.stage]}</span>
          <span
            class="firmware-update-timer"
            role="timer"
            aria-live="off"
            aria-label="Elapsed execution time"
            >${!ne.has(t.stage)&&t.started_at!==null?a.elapsed(t):p}</span
          >
        </div>
        ${t.stage==="queued"?o`<axis-button
                ?disabled=${!a.connected||a.pending}
                @click=${()=>a.skip(t.id)}
                >Exclude queued ${a.name(t.device)}</axis-button
              >`:p}
        <details>
          <summary>Details</summary>
          <p>${t.filename}</p>
          ${t.message?o`<p>${t.message}</p>`:p}
          ${t.upload_message?o`<p>${t.upload_message}</p>`:p}
          ${t.responded_at!==null?o`<p>Last response: ${new Date(t.responded_at).toLocaleTimeString()}</p>`:p}
          ${t.started_at!==null&&ne.has(t.stage)?o`<p>Elapsed time: ${a.elapsed(t)}</p>`:p}
        </details>
      </section>`})}
    ${a.running?e.some(t=>t.stage==="queued")?o`<axis-button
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
              ${["updated","awaiting_commit","failed","unknown","skipped"].filter(t=>a.count(t)).map(t=>`${a.count(t)} ${Na[t].toLowerCase()}`).join(" \xB7 ")}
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
  `}function Qs(a){return o`<section aria-label="Review firmware updates">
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
      ${a.review?.map(e=>o`<li>${a.name(e.device)} (${e.device}): ${e.previous.active_firmware_version} → ${e.filename}</li>`)}
    </ul>
    <axis-button ?disabled=${a.locked} @click=${a.confirm}
      >Confirm updates (${a.review?.length})</axis-button
    >
    <axis-button
      ?disabled=${a.pending}
      @click=${()=>{a.review=null,a.change()}}
      >Back to selection</axis-button
    >
  </section>`}function en(a){let e=a.locked,t=Object.values(a.online.result?.devices??{}).filter(i=>i.error).length;return o`
    <p>
      Update registered devices from the server firmware folder. Administrator
      credentials are required.
    </p>
    ${a.catalog?.error?o`<p class="error" role="alert">${a.catalog.error}</p>`:p}
    ${a.catalog?.folder?p:o`<p>Configure a firmware folder in Server settings to find available images.</p>`}
    ${t?o`<p role="alert">Online checks failed for ${t} device${t===1?"":"s"}. Enable Show all devices for details.</p>`:p}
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
        ?disabled=${e}
        @click=${()=>a.selectEligible(!0)}
        >Select all eligible</axis-button
      >
      <axis-button
        ?disabled=${e}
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
          ?disabled=${e}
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
                  ?disabled=${e}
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
                        ?disabled=${e}
                        @input=${i=>{a.limit=i.target.value,a.change()}}
                    /></label>`:p}
            `:p}
      <axis-button
        ?disabled=${e||!a.selected.length}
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
                ${st(i,a.catalog?.devices[s]?.firmware_version)}
              </p>
              ${nt(a.online,s,a.connected)}
              <div class="firmware-update-controls">
                <label
                  ><input
                    type="checkbox"
                    aria-label=${`Include ${a.name(s)}`}
                    .checked=${a.choices.get(s)?.included??!1}
                    ?disabled=${e||!n}
                    @change=${r=>a.include(s,r.target.checked)}
                  />Include in selected updates</label
                >
                <label
                  >Firmware for ${a.name(s)}
                  <select
                    .value=${n?.filename??""}
                    ?disabled=${e||!a.matches(s).length}
                    @change=${r=>a.select(s,r.target.value)}
                  >
                    <option value="">Choose firmware</option>
                    ${a.matches(s).map(r=>o`<option value=${r.image.filename}>${r.image.filename} — ${r.image.version||"unknown version"} (${r.comparison==="newer"?"newer":"comparison unknown"})</option>`)}
                  </select>
                </label>
                <axis-button
                  ?disabled=${e||!n}
                  @click=${()=>a.prepare([s])}
                  >Update ${a.name(s)}</axis-button
                >
              </div>
              ${a.matches(s).length?p:o`<p>No matching local firmware image is available.</p>`}
            </section>`}):o`<p>
            No devices with newer firmware available. Enable Show all devices to
            inspect other registered devices.
          </p>`}
  `}function Ha(a,e){return o`<axis-dialog
    class="firmware-updates"
    .eventContext=${e}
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
            ${a.batchView?Zs(a):a.review?Qs(a):en(a)}
          `:p}
  ></axis-dialog>`}var tn=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;function Gt(a){let e=tn.exec(a);if(!e||e[0]!==a)return null;let t=e[4]?.split(".")??[];return t.some(i=>/^0\d+$/.test(i))?null:{numbers:e.slice(1,4).map(BigInt),prerelease:t}}function ja(a){return Gt(a)!==null}function Xt(a,e){let t=Gt(a),i=Gt(e);if(!t||!i)return t?-1:i?1:0;for(let s=0;s<3;s++)if(t.numbers[s]!==i.numbers[s])return t.numbers[s]>i.numbers[s]?-1:1;if(!t.prerelease.length||!i.prerelease.length)return t.prerelease.length?1:i.prerelease.length?-1:0;for(let s=0;s<Math.min(t.prerelease.length,i.prerelease.length);s++){let n=t.prerelease[s],r=i.prerelease[s];if(n===r)continue;let l=/^\d+$/.test(n),d=/^\d+$/.test(r);return l!==d?l?1:-1:l?BigInt(n)>BigInt(r)?-1:1:n>r?-1:1}return i.prerelease.length-t.prerelease.length}function an(){return{refreshRequest:0,listRequest:0,policyRequest:0,updatesRequest:0,supported:null,supportError:"",supportRequest:0,supportPending:null,applications:null,applicationsStale:!1,listError:"",updates:[],updatesError:"",updatesLoading:!1,updatesStale:!1,policy:null,policyStale:!1,policyError:""}}var rt=class{constructor(e){this.host=e;this.records=new Map;this.applicationsOpen=!1;this.applicationContextSerial="";this.selectedApplication=null;this.applicationLoading=!1;this.applicationPending=!1;this.applicationConfirmation=null;this.updateApp=null;this.expandedUpdates=!1;this.updateConfirmation=null;this.updateRecovery=null;this.installationOpen=!1;this.installationFile=null;this.installationError="";this.installationDragging=!1;this.installCandidates=null;this.installCandidatesLoading=!1;this.installCandidatesError="";this.installAppsExpanded=!1;this.installExpandedApp="";this.installCandidatesExpanded=!1;this.installCandidate=null;this.installDetail=null;this.installCandidatesRequest=0;this.applicationMessage="";this.applicationResult=null;this.applicationFailed=!1;this.applicationArchitecture="";this.applicationSdks="";this.policyConfirmation=null;this.licenseSelection=null;this.licenseOpen=!1;this.licenseAppName="";this.licenseFile=null;this.licenseError="";this.licenseDragging=!1;this.architectureRequest=0;this.applicationInfoRequest=0;this.recoveryRequest=0;for(let t of["applicationsOpen","selectedApplication","applicationLoading","applicationPending","applicationConfirmation","updateApp","expandedUpdates","updateConfirmation","updateRecovery","installationOpen","installationFile","installationError","installationDragging","installCandidates","installCandidatesLoading","installCandidatesError","installAppsExpanded","installExpandedApp","installCandidatesExpanded","installCandidate","installDetail","applicationMessage","applicationResult","applicationFailed","applicationArchitecture","applicationSdks","policyConfirmation","licenseSelection","licenseOpen","licenseAppName","licenseFile","licenseError","licenseDragging"])this.observeState(t)}observeState(e){let t=this[e];Object.defineProperty(this,e,{configurable:!0,enumerable:!0,get:()=>t,set:i=>{Object.is(t,i)||(t=i,this.host.requestUpdate())}})}record(e=this.host.state.selected){let t=this.records.get(e);return t||(t=an(),this.records.set(e,t)),t}get applicationSupported(){return this.record().supported}set applicationSupported(e){this.record().supported=e,this.host.requestUpdate()}get applicationSupportError(){return this.record().supportError}set applicationSupportError(e){this.record().supportError=e,this.host.requestUpdate()}get applicationSupportPending(){return this.record().supportPending}set applicationSupportPending(e){this.record().supportPending=e,this.host.requestUpdate()}get applications(){return this.record().applications}set applications(e){this.record().applications=e,this.host.requestUpdate()}get applicationsStale(){return this.record().applicationsStale}set applicationsStale(e){this.record().applicationsStale=e,this.host.requestUpdate()}get applicationListError(){return this.record().listError}set applicationListError(e){this.record().listError=e,this.host.requestUpdate()}get applicationUpdates(){return this.record().updates}set applicationUpdates(e){this.record().updates=e,this.host.requestUpdate()}get applicationUpdatesError(){return this.record().updatesError}set applicationUpdatesError(e){this.record().updatesError=e,this.host.requestUpdate()}get applicationUpdatesLoading(){return this.record().updatesLoading}set applicationUpdatesLoading(e){this.record().updatesLoading=e,this.host.requestUpdate()}get applicationUpdatesStale(){return this.record().updatesStale}set applicationUpdatesStale(e){this.record().updatesStale=e,this.host.requestUpdate()}get applicationPolicy(){return this.record().policy}set applicationPolicy(e){this.record().policy=e,this.host.requestUpdate()}get applicationPolicyStale(){return this.record().policyStale}set applicationPolicyStale(e){this.record().policyStale=e,this.host.requestUpdate()}get applicationPolicyError(){return this.record().policyError}set applicationPolicyError(e){this.record().policyError=e,this.host.requestUpdate()}summary(e){return this.record(e).cachedSummary}savedUpdates(e){return this.record(e).cachedUpdates}refresh(e){return this.records.get(e)?.refresh}clearCachedApplicationViews(e){let t=this.record(e);t.cachedSummary=void 0,t.cachedUpdates=void 0}preventsFileDrop(){return this.installationOpen||this.licenseOpen}markStale(e){this.staleApplicationRefresh(e);let t=this.record(e);(t.applications||t.cachedSummary)&&(t.applicationsStale=!0),t.policy!==null&&(t.policyStale=!0),(t.updates.length||t.cachedUpdates)&&(t.updatesStale=!0),this.host.capabilities.delete(e),this.host.state.selected===e&&(this.applicationsStale=this.applications!==null||t.cachedSummary!==void 0,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0),this.host.requestUpdate()}refreshActive(e){if(!(this.host.state.selected!==e||!this.applicationsOpen)){if(this.updateRecovery){this.refreshUpdateRecovery(e);return}this.refreshApplications(e)}}forget(e){this.clearCachedApplicationViews(e),this.host.capabilities.delete(e);let t=this.record(e);this.applicationContextSerial===e&&(this.applicationContextSerial="",++t.refreshRequest,++t.listRequest,++t.policyRequest,++t.updatesRequest,++this.recoveryRequest,this.applicationLoading=!1,this.applicationUpdatesLoading=!1),this.records.delete(e),this.host.requestUpdate()}prune(e){for(let t of this.records.keys())e.has(t)||this.records.delete(t);this.host.requestUpdate()}hydrate(e,t,i){if(!i)return;let s=this.record(e),n=this.applicationContextSerial===e,r=s.refresh,l=[];if(t.applications&&!s.applications&&(s.cachedSummary=t.applications.data,n&&(s.applicationsStale=!0),l.push({part:"list",refreshedAt:t.applications.refreshed_at})),t.policy&&s.policy===null&&(s.policy=t.policy.data,s.policyStale=!0,l.push({part:"policy",refreshedAt:t.policy.refreshed_at})),t.updates&&!s.updates.length&&r?.parts.updates!=="fresh"&&(s.cachedUpdates=t.updates.data,n&&(s.updatesStale=!0),l.push({part:"updates",refreshedAt:t.updates.refreshed_at})),l.length){let d={...r?.parts??{support:"missing",list:"missing",policy:"missing",updates:"missing"}};for(let{part:c}of l)d[c]==="missing"&&(d[c]="stale");s.refresh={parts:d,hasData:!0,refreshedAt:r?.refreshedAt??Math.min(...l.map(({refreshedAt:c})=>c)),persisted:!Object.values(d).includes("pending")}}this.host.requestUpdate()}dismiss(){if(this.applicationPending)return;let e=this.host.state.selected;++this.recoveryRequest,e&&this.clearCachedApplicationViews(e);let t=this.records.has(e),i=this.record(e);++i.refreshRequest,++i.listRequest,++i.policyRequest,++i.updatesRequest,t?this.stopApplicationRefresh(e):i.refresh=void 0,this.applicationLoading=!1,this.applicationsOpen=!1,this.resetApplicationSupport(),this.applications=null,this.applicationContextSerial="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication=null,this.clearApplicationUpdates(),++this.architectureRequest,++this.applicationInfoRequest,this.applicationArchitecture="",this.applicationSdks="",this.applicationPolicy=null,this.licenseSelection=null,this.licenseOpen=!1,this.licenseAppName="",this.licenseFile=null,this.licenseError="",this.licenseDragging=!1,this.applicationConfirmation=null,this.installationOpen=!1,this.installationFile=null,this.installationError="",this.installationDragging=!1,this.applicationMessage="",this.host.requestUpdate()}disconnect(e){++this.recoveryRequest;for(let[t,i]of this.records)++i.refreshRequest,++i.listRequest,++i.policyRequest,++i.updatesRequest,i.refresh&&this.staleApplicationRefresh(t);if(e==="reconnecting")for(let t of this.records.values())t.applicationsStale=!0,t.policyStale=!0,t.updatesStale=!0;else for(let t of this.records.values())t.refresh=void 0;this.applicationsStale=this.applications!==null,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0,this.resetApplicationSupport(),this.applicationLoading=!1,this.applicationConfirmation=null,this.policyConfirmation=null,++this.architectureRequest,++this.applicationInfoRequest,this.updateRecovery?(this.applicationsStale=!0,this.updateRecovery={...this.updateRecovery,status:"unavailable",confirming:!1}):(!this.applicationPending||!this.updateConfirmation)&&this.clearApplicationUpdates(!0),++this.installCandidatesRequest,this.installDetail=null,this.installCandidatesLoading=!1,this.installCandidate=null,this.installationOpen&&(this.installCandidatesError="Connection lost. Reconnect to check catalog packages."),this.host.requestUpdate()}reconnect(){if(!this.applicationsOpen||!this.host.state.selected)return;let e=this.host.state.selected,t=this.record(e),i=++t.refreshRequest;this.beginApplicationRefresh(e);let s=this.ensureApplicationSupport(e),n=this.record(e).supportRequest;s.then(()=>{if(!(n!==this.record(e).supportRequest||i!==t.refreshRequest)&&(this.finishApplicationSupport(e),!(this.host.state.selected!==e||this.applicationSupported!==!0))){if(this.applicationPending){this.stopApplicationRefresh(e);return}this.loadApplicationInfo(e),this.updateRecovery?this.refreshUpdateRecovery(e):this.loadApplications(e),this.installationOpen&&(this.loadArchitecture(e),this.loadApplicationSdks(e),this.loadInstallCandidates(e))}})}resetApplicationSupport(e=this.host.state.selected){let t=this.record(e);++t.supportRequest,t.supportPending=null,t.supported=null,t.supportError="",this.host.requestUpdate()}async ensureApplicationSupport(e){let t=this.record(e);if(t.supported!==null)return;if(t.supportPending?.serial===e)return t.supportPending.promise;let i=++t.supportRequest;t.supportError="";let s=Zi(this.host.connection,e).then(({apis:n,supported:r})=>{if(i!==t.supportRequest||this.host.state.selected!==e)return;t.supported=r;let l=n!==null&&!this.host.deviceViews.data(e).apis&&!this.host.deviceViews.refresh(e,"APIs")&&!(this.host.state.deviceView==="APIs"&&this.host.state.loading==="view");n&&l&&(this.host.deviceViews.setRefresh(e,"APIs",{refreshedAt:Date.now(),stale:!1,error:""}),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),apis:n}))},n=>{i===t.supportRequest&&this.host.state.selected===e&&(t.supportError=n.message)}).finally(()=>{i===t.supportRequest&&(t.supportPending=null,this.host.requestUpdate())});return t.supportPending={serial:e,promise:s},s}applicationStatus(e){let t=this.record(e).refresh;return t?Object.values(t.parts).includes("pending")?"fetching":t.parts.support==="fresh"&&(this.record(e).supported===!1||Object.values(t.parts).every(i=>i==="fresh"))?"fresh":t.hasData?"cached":"unavailable":"unavailable"}setApplicationPart(e,t,i,s=!1){let n=this.record(e).refresh;if(!n)return;let r=this.applicationStatus(e);n.parts[t]=i,(i==="pending"||i==="fresh")&&(n.persisted=!1),n.hasData||=s,r!=="fresh"&&this.applicationStatus(e)==="fresh"&&(n.refreshedAt=Date.now()),this.host.requestUpdate()}beginApplicationRefresh(e){let t=this.record(e),i=t.refresh;t.refresh={parts:{support:"pending",list:"pending",policy:"pending",updates:"pending"},hasData:i?.hasData??(t.applications!==null||t.cachedSummary!==void 0||t.policy!==null||t.cachedUpdates!==void 0),refreshedAt:i?.refreshedAt??null,persisted:!1},this.host.requestUpdate()}finishApplicationSupport(e){let t=this.record(e).refresh;if(!t||this.host.state.selected!==e)return;let i=this.record(e).supported;i!==!0&&(t.parts.list="stale",t.parts.policy="stale",t.parts.updates="stale"),this.setApplicationPart(e,"support",i===null?"failed":"fresh",i===!1)}staleApplicationRefresh(e){let t=this.record(e).refresh;if(t){for(let i of Object.keys(t.parts))(t.parts[i]==="fresh"||t.parts[i]==="pending")&&(t.parts[i]="stale");this.host.requestUpdate()}}stopApplicationRefresh(e){let t=this.record(e).refresh;if(t){for(let i of Object.keys(t.parts))t.parts[i]==="pending"&&(t.parts[i]="stale");this.host.requestUpdate()}}async openApplications(e,t=!1){if(this.applicationPending)return;this.host.loadDeviceCache(e),++this.recoveryRequest,this.host.state.loading=null,this.applicationsOpen=!0,this.host.clearRestartConfirmation(),this.applicationContextSerial!==e&&(this.applicationContextSerial=e),this.selectedApplication=null,this.host.state.error="",this.applicationMessage="",this.applicationConfirmation=null,this.policyConfirmation=null,this.installationOpen=!1,this.installationFile=null,this.installationError="";let i=this.record(e).refresh;if(!t&&i&&!i.persisted)return;i?.persisted&&(i.persisted=!1);let s=this.record(e),n=++s.refreshRequest;++s.listRequest,++s.policyRequest,++s.updatesRequest,this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.beginApplicationRefresh(e),t&&this.applicationSupported!==!0&&this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(s.refreshRequest!==n||this.host.state.selected!==e)&&(this.finishApplicationSupport(e),this.applicationSupported===!0&&(this.loadApplicationInfo(e),await this.loadApplications(e)))}async refreshApplications(e){if(this.applicationPending||this.host.state.selected!==e||!this.applicationsOpen)return;let t=this.record(e),i=++t.refreshRequest;if(++t.listRequest,++t.policyRequest,++t.updatesRequest,this.applicationConfirmation=null,this.policyConfirmation=null,this.updateConfirmation=null,this.applicationLoading=!0,this.applicationUpdatesLoading=!1,this.staleApplicationRefresh(e),this.beginApplicationRefresh(e),this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(t.refreshRequest!==i||this.host.state.selected!==e)){if(this.finishApplicationSupport(e),this.applicationSupported!==!0){this.applicationLoading=!1;return}this.loadApplicationInfo(e),await this.loadApplications(e)}}invalidateDeviceViews(e,t=!1){let i=this.record(e);this.host.broadcastCacheMessage({type:"device-changed",serial:e}),this.applicationResult=null,this.host.deviceViews.clearData(e),this.clearCachedApplicationViews(e),++i.refreshRequest,++i.listRequest,++i.policyRequest,++i.updatesRequest,this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.staleApplicationRefresh(e),this.host.capabilities.delete(e),this.host.state.selected===e&&!t&&this.host.setSelectedInterface(null)}invalidateDeviceReadData(e,t){this.host.deviceViews.clearData(e,!0,t)}async loadApplications(e){let t=this.record(e),i=++t.listRequest,s=this.applicationPending;++t.updatesRequest,this.applicationUpdatesLoading=!1,this.setApplicationPart(e,"list","pending"),this.setApplicationPart(e,"updates","pending"),this.applicationLoading=!0;try{let n=await this.host.deviceViews.readCached(e,"Applications",r=>Pt(this.host.connection,e,r),"list");if(t.listRequest===i&&this.host.state.selected===e&&(!this.applicationPending||s)){let r=this.record(e);return r.applications=n,r.cachedSummary=void 0,r.applicationsStale=!1,r.listError="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication&&(this.selectedApplication=n.find(l=>l.name===this.selectedApplication?.name)??null),this.setApplicationPart(e,"list","fresh",!0),this.loadAcapUpdates(e),n}}catch(n){if(t.listRequest===i&&this.host.state.selected===e&&(!this.applicationPending||s)){let r=this.record(e);r.applicationsStale=r.applications!==null||r.cachedSummary!==void 0,r.listError=n.message,this.selectedApplication=null,this.setApplicationPart(e,"list","failed"),this.setApplicationPart(e,"updates","stale")}}finally{t.listRequest===i&&(this.applicationLoading=!1)}return null}async verifyApplicationWrite(e,t,i,s=[]){this.applicationFailed=!1,this.applicationMessage="Upload accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let n=await this.loadApplications(e.serial);if(!n)return;let r=i?n.find(l=>l.name===i.package.name):null;if(i){if(!r||r.version!==i.package.version){this.applicationFailed=!0,this.applicationMessage=`Upload accepted, but the requested version could not be verified. ${r?`The device reports ${r.nice_name||r.name} ${r.version||"unknown version"} \u2014 ${r.status||"Unknown"}.`:"The device does not report this application installed."} Refresh and review device state before trying again.`;return}this.applicationResult=r,this.applicationMessage=`${t} ${r.nice_name||r.name} ${r.version} \u2014 ${r.status||"Unknown"}.`}else{let l=n.filter(d=>!s.some(c=>c.name===d.name&&c.version===d.version));this.applicationResult=l.length===1?l[0]:null,this.applicationMessage=l.length?`Upload accepted. Device now reports: ${l.map(d=>`${d.nice_name||d.name} ${d.version||"unknown version"} \u2014 ${d.status||"Unknown"}`).join("; ")}.`:"Upload accepted. Application list refreshed; verify the uploaded package's version and status below."}}clearApplicationUpdates(e=!1){++this.record().updatesRequest,e||(this.applicationUpdates=[],this.applicationUpdatesError="",this.applicationUpdatesStale=!1),this.applicationUpdatesLoading=!1,this.updateApp=null,this.expandedUpdates=!1,this.updateConfirmation=null,this.updateRecovery=null}async loadAcapUpdates(e){let t=this.record(e),i=++t.updatesRequest;this.setApplicationPart(e,"updates","pending"),this.applicationUpdatesLoading=!0;try{let s=await this.host.connection.callWS("acap/catalog",{});if(s.error)throw new Error(s.error);let n=s.folder&&s.packages.length?await this.host.deviceViews.readCached(e,"Applications",r=>Qi(this.host.connection,e,r),"updates"):[];if(i===t.updatesRequest&&this.host.state.selected===e){let r=n.map(l=>({...l,candidates:[...l.candidates].sort((d,c)=>Xt(d.package.version,c.package.version))}));t.updates=r,t.cachedUpdates=void 0,t.updatesStale=!1,t.updatesError="",this.setApplicationPart(e,"updates","fresh",!0)}}catch(s){i===t.updatesRequest&&this.host.state.selected===e&&(t.updatesError=s.message,t.updatesStale=!0,this.setApplicationPart(e,"updates","failed"))}finally{i===t.updatesRequest&&(this.applicationUpdatesLoading=!1)}}async loadArchitecture(e){let t=++this.architectureRequest;this.applicationArchitecture="Loading\u2026";try{let i=await Ui(this.host.connection,e);t===this.architectureRequest&&this.applicationsOpen&&(this.applicationArchitecture=i)}catch(i){t===this.architectureRequest&&this.applicationsOpen&&(this.applicationArchitecture=`Unavailable: ${i.message}`)}}async loadApplicationInfo(e){let t=this.record(e),i=++t.policyRequest;this.setApplicationPart(e,"policy","pending"),this.applicationPolicy===null&&(this.applicationPolicyError="Loading\u2026");try{let s=await this.host.deviceViews.readCached(e,"Applications",n=>sa(this.host.connection,e,n),"policy");if(i===t.policyRequest&&this.host.state.selected===e){let n=this.record(e);s!==n.policy&&(this.policyConfirmation=null),n.policy=s,n.policyStale=!1,n.policyError="",this.setApplicationPart(e,"policy","fresh",!0)}}catch(s){if(i===t.policyRequest&&this.host.state.selected===e){let n=this.record(e);n.policyStale=!0,this.policyConfirmation=null,n.policyError=`Unavailable: ${s.message}`,this.setApplicationPart(e,"policy","failed")}}}async loadApplicationSdks(e){let t=++this.applicationInfoRequest;this.applicationSdks="Loading\u2026";try{let i=await aa(this.host.connection,e);t===this.applicationInfoRequest&&this.installationOpen&&(this.applicationSdks=i.length?i.join(", "):"None reported")}catch(i){t===this.applicationInfoRequest&&this.installationOpen&&(this.applicationSdks=`Unavailable: ${i.message}`)}}async applyPolicy(e){let t=this.policyConfirmation;if(!(t===null||this.applicationPolicy!==t||this.applicationPolicyStale||this.applicationsStale||this.applicationSupported!==!0||this.applicationPending||this.host.state.status!=="connected")){++this.record(e.serial).policyRequest,this.setApplicationPart(e.serial,"policy","stale"),this.applicationPending=!0,this.policyConfirmation=null;try{await na(this.host.connection,e.serial,t,!t),this.applicationPolicy=!t,this.applicationPolicyStale=!1,this.applicationPolicyError="",this.setApplicationPart(e.serial,"policy","fresh",!0)}catch(i){this.applicationPolicy=null,this.applicationPolicyStale=!0,this.applicationPolicyError=i.message,this.setApplicationPart(e.serial,"policy","failed")}finally{this.host.broadcastCacheMessage({type:"device-changed",serial:e.serial}),this.applicationPending=!1}}}async applyLicense(e){let t=this.licenseSelection;if(!(!t||this.licenseAppName!==t.name||!this.applications?.includes(t)||this.applicationPending||this.host.state.status!=="connected")){this.applicationPending=!0,this.applicationMessage="",this.licenseError="";try{await ra(this.host.connection,e.serial,t),this.licenseSelection=null,this.licenseOpen=!1,this.licenseAppName="",this.licenseFile=null,this.applicationFailed=!1,this.applicationMessage="License change accepted.",this.invalidateDeviceViews(e.serial),await this.loadApplications(e.serial)}catch(i){this.licenseSelection=null,this.licenseAppName="",this.licenseFile=null,this.licenseError=i.message,this.applicationFailed=!0,this.applicationMessage=i.message,this.applications=null,this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1,this.licenseOpen||this.host.updateComplete().then(()=>this.host.root().querySelector(".license-trigger")?.focus())}}}closeLicense(e){e?.preventDefault(),e?.stopPropagation(),!this.applicationPending&&(this.licenseOpen=!1,this.licenseSelection=null,this.licenseAppName="",this.licenseFile=null,this.licenseError="",this.licenseDragging=!1,this.host.updateComplete().then(()=>this.host.root().querySelector(".license-trigger")?.focus()))}selectLicenseFile(e){if(!e||e.length===0||this.applicationPending)return;if(this.licenseFile=null,this.licenseError="",e.length!==1){this.licenseError="Choose one license file.";return}let t=e[0];if(!t.size||t.size>1024*1024){this.licenseError="Choose a non-empty license file up to 1 MiB.";return}this.licenseFile=t}async uploadLicense(e){let t=this.licenseFile,i=this.applications?.find(s=>s.name===this.licenseAppName);if(!(!t||!i||this.licenseSelection||this.applicationPending||this.host.state.status!=="connected")){this.applicationPending=!0,this.applicationMessage="",this.licenseError="";try{await oa(this.host.connection,e.serial,i,t),this.licenseOpen=!1,this.licenseFile=null,this.licenseAppName="",this.applicationFailed=!1,this.applicationMessage="License change accepted.",this.invalidateDeviceViews(e.serial),await this.loadApplications(e.serial)}catch(s){this.licenseFile=null,this.licenseAppName="",this.licenseError=s.message,this.applicationFailed=!0,this.applicationMessage=s.message,this.applications=null,this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1,this.licenseOpen||this.host.updateComplete().then(()=>this.host.root().querySelector(".license-trigger")?.focus())}}}closeApplications(e=!0){this.applicationPending||(++this.recoveryRequest,this.applicationsOpen=!1,this.updateApp=null,this.expandedUpdates=!1,this.updateConfirmation=null,this.updateRecovery=null,++this.architectureRequest,++this.applicationInfoRequest,this.applicationArchitecture="",this.applicationSdks="",this.licenseSelection=null,this.licenseOpen=!1,this.licenseAppName="",this.licenseFile=null,this.licenseError="",this.licenseDragging=!1,this.selectedApplication=null,this.applicationConfirmation=null,this.installationOpen=!1,this.installationFile=null,this.installationError="",this.installationDragging=!1,this.applicationMessage="",e&&(this.host.updateComplete().then(()=>(this.host.root().querySelector(".application-trigger")??this.host.root().querySelector(".device-views axis-button.active"))?.focus()),this.host.state.selected&&this.host.state.status==="connected"&&this.host.showDeviceView(this.host.state.selected,this.host.state.deviceView)))}async applyApplicationAction(e,t=this.applicationConfirmation){if(!(!t||!this.applications?.includes(t.app)||this.applicationsStale||this.applicationSupported!==!0||this.host.state.status!=="connected"||this.host.state.selected!==e.serial||this.applicationPending)){this.applicationPending=!0,this.applicationFailed=!1,this.applicationMessage=`${{start:"Starting",stop:"Stopping",restart:"Restarting",remove:"Uninstalling"}[t.action]} ${t.app.nice_name||t.app.name}\u2026`;try{await ca(this.host.connection,e.serial,t.app,t.action),this.applicationConfirmation=null,this.applicationFailed=!1,this.applicationMessage="Application action accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let i=await this.loadApplications(e.serial);if(i){let s=i.find(l=>l.name===t.app.name),n=t.action==="stop"?"Stopped":"Running",r=t.action==="remove"?!s:s?.status===n&&s.version===t.app.version&&s.vendor===t.app.vendor;this.applicationFailed=!r,this.applicationMessage=t.action==="remove"&&r?`Uninstalled ${t.app.nice_name||t.app.name}.`:`${r?"Device reports":"Action accepted, but the expected state was not observed:"} ${s?`${s.nice_name||s.name} ${s.version||"unknown version"} \u2014 ${s.status||"Unknown"}.`:"The application is not reported installed."}`}}catch(i){this.applicationConfirmation=null,this.applicationFailed=!0,this.applicationMessage=i.message,this.applicationsStale=!0,this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1}}}async applyApplicationUpdate(e){let t=this.updateConfirmation;if(!(!t||!this.applications?.includes(t.app)||this.applicationsStale||this.applicationSupported!==!0||this.applicationUpdatesLoading||this.applicationUpdatesStale||this.applicationUpdatesError||!this.applicationUpdates.some(i=>i.name===t.app.name&&i.version===t.app.version&&i.status===t.app.status&&i.candidates.includes(t.candidate))||this.applicationPending||this.host.state.status!=="connected")){this.applicationPending=!0,this.applicationMessage="";try{await ia(this.host.connection,e.serial,t.app,t.candidate),this.updateConfirmation=null,this.updateApp=null,await this.verifyApplicationWrite(e,"Updated",t.candidate)}catch(i){this.updateConfirmation=null,this.applicationsStale=!0,this.updateRecovery={...t,message:i.message,eligible:i instanceof be&&i.deviceCode===27,status:this.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1}this.updateRecovery&&await this.refreshUpdateRecovery(e.serial)}}async refreshUpdateRecovery(e){if(!this.updateRecovery||this.host.state.status!=="connected")return;this.applicationsStale=!0;let t=this.updateRecovery={...this.updateRecovery,status:"checking",confirming:!1,refreshError:""},i=++this.recoveryRequest;this.applicationLoading=!0;try{let s=await Pt(this.host.connection,e);if(i!==this.recoveryRequest||this.updateRecovery!==t)return;let n=s.find(r=>r.name===t.app.name);this.applications=s,this.applicationsStale=!1,this.updateRecovery={...t,status:n?n.version===t.app.version&&n.status===t.app.status&&n.vendor===t.app.vendor?"installed":"changed":"missing"}}catch(s){i===this.recoveryRequest&&this.updateRecovery===t&&(this.updateRecovery={...t,status:"unavailable",refreshError:s.message})}finally{i===this.recoveryRequest&&(this.applicationLoading=!1)}}async applyApplicationReplacement(e){let t=this.updateRecovery;if(!(!t||!t.confirming||!t.eligible||!t.candidate.replacement||!["installed","missing"].includes(t.status)||this.applicationPending||this.host.state.status!=="connected"||this.applicationsStale)){this.applicationPending=!0;try{await this.host.connection.replaceApplication(e.serial,t.app,t.candidate,t.status==="installed"),this.updateRecovery=null,this.updateApp=null,await this.verifyApplicationWrite(e,"Installed",t.candidate)}catch(i){this.updateRecovery={...t,message:i.message,status:this.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applicationsStale=!0,this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1}this.updateRecovery&&await this.refreshUpdateRecovery(e.serial)}}closeUpdateDialog(e){if(e?.preventDefault(),e?.stopPropagation(),!this.applicationPending){if(e?.type==="cancel"&&this.updateConfirmation){this.backToUpdateVersions();return}this.updateRecovery&&!this.applicationsStale&&!this.applications?.some(t=>t.name===this.updateRecovery?.app.name)?this.selectedApplication=null:this.updateRecovery&&!this.applicationsStale&&(this.selectedApplication=this.applications?.find(t=>t.name===this.updateRecovery?.app.name)??null),this.updateRecovery=null,this.updateApp=null,this.updateConfirmation=null,this.expandedUpdates=!1}}backToUpdateVersions(){let e=this.updateConfirmation?.candidate.package.filename;this.updateConfirmation=null,this.host.updateComplete().then(()=>Array.from(this.host.root().querySelectorAll(".update-dialog axis-button[data-package-file]")).find(t=>t.getAttribute("data-package-file")===e)?.focus())}async loadInstallCandidates(e){this.installDetail=null;let t=++this.installCandidatesRequest;this.installCandidatesLoading=!0,this.installCandidates=null,this.installCandidatesError="",this.installCandidate=null;try{let i=await this.host.connection.callWS("acap/catalog",{});if(i.error)throw new Error(i.error);let s=i.folder&&i.packages.length?await ea(this.host.connection,e):[];t===this.installCandidatesRequest&&this.installationOpen&&this.host.state.selected===e&&(this.installCandidates=[...s].sort((n,r)=>Xt(n.package.version,r.package.version)),i.errors.length&&(this.installCandidatesError="Some packages could not be inspected. Check Server settings."))}catch(i){t===this.installCandidatesRequest&&this.installationOpen&&(this.installCandidatesError=i.message)}finally{t===this.installCandidatesRequest&&(this.installCandidatesLoading=!1)}}openInstallation(e){this.applicationMessage="",this.installationError="",this.installationOpen=!0,this.installAppsExpanded=!1,this.installExpandedApp="",this.installCandidatesExpanded=!1,this.loadArchitecture(e),this.loadApplicationSdks(e),this.loadInstallCandidates(e)}closeInstallation(e){e?.preventDefault(),e?.stopPropagation(),!this.applicationPending&&(this.installDetail=null,++this.architectureRequest,++this.applicationInfoRequest,this.installationOpen=!1,this.installationFile=null,++this.installCandidatesRequest,this.installCandidates=null,this.installCandidatesLoading=!1,this.installCandidatesError="",this.installCandidate=null,this.installationError="",this.installationDragging=!1,this.host.updateComplete().then(()=>this.host.root().querySelector(".installation-trigger")?.focus()))}selectInstallationFile(e){if(!e||e.length===0||this.applicationPending)return;if(this.installationFile=null,this.installCandidate=null,this.installationError="",e.length!==1){this.installationError="Choose one application package.";return}let t=e[0];if(!t.name.toLowerCase().endsWith(".eap")||t.size===0||t.size>1024*1024*1024){this.installationError="Choose a non-empty .eap file up to 1024 MB (1 GiB).";return}this.installationFile=t}async applyInstallation(e){let t=this.installationFile,i=this.installCandidate,s=this.applications??[];if(!(!t&&!i||this.applicationPending||this.host.state.status!=="connected")){this.applicationPending=!0,this.applicationMessage="",this.installationError="";try{i?await ta(this.host.connection,e.serial,i):t&&await la(this.host.connection,e.serial,t),this.installationOpen=!1,this.installationFile=null,this.installCandidate=null,++this.installCandidatesRequest,await this.verifyApplicationWrite(e,"Installed",i,s)}catch(n){this.installationFile=null,this.installCandidate=null,this.applicationFailed=!0,this.applicationMessage=n.message,this.installationError=n.message,this.applications=null,this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1,this.installationOpen||this.host.updateComplete().then(()=>this.host.root().querySelector(".installation-trigger")?.focus())}}}};var Wa=x`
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
`,ot=class{constructor(e,t){this.applications=e;this.host=t}syncDialogs(){let e=this.host.root(),t=(i,s)=>{let n=e.querySelector(i);n&&(s&&!n.open?n.showModal():!s&&n.open&&n.close())};t(".installation-dialog",this.applications.installationOpen),e.querySelector("axis-dialog.package-detail")?.syncOpen(!!(this.applications.installDetail&&this.applications.installationOpen)),t(".application-dialog",this.applications.selectedApplication!==null),t(".update-dialog",this.applications.updateApp!==null),t(".license-dialog",this.applications.licenseOpen)}renderDialogs(e,t){return o`
      ${this.renderInstallationDialog(e,t)}
      ${this.renderInstallDetail(t)}
      ${this.renderApplicationDialog(e,t)}
      ${this.renderUpdateDialog(e,t)}
      ${this.renderLicenseDialog(e,t)}
    `}applicationUrl(e,t){let i=t.configuration_page;if(!i||i.includes("\\")||!/^\/?local\//.test(i))return null;try{let s=e.port?`:${e.port}`:"",n=new URL(`${e.web_proto}://${e.host}${s}`);if(n.protocol!=="http:"&&n.protocol!=="https:"||n.username||n.password)return null;let r=new URL(i.startsWith("/")?i:`/${i}`,n);return r.origin===n.origin&&r.pathname.startsWith("/local/")?r.href:null}catch{return null}}renderApplications(e,t){let i=this.applications.summary(e.serial),s=this.applications.savedUpdates(e.serial);if(this.applications.applicationSupported===!1||this.applications.applicationSupported===null&&this.applications.applications===null&&this.applications.applicationPolicy===null&&i===void 0)return o`<axis-card>
        <h3>Installed applications</h3>
        ${this.applications.applicationSupportError?o`<p role="alert">
                ${this.applications.applicationSupportError}
              </p>`:this.applications.applicationSupported===!1?o`<p>Applications are not supported by this device.</p>`:o`<p role="status">Checking application support…</p>`}
        ${this.applications.applicationSupportError||this.applications.applicationSupported===!1?o`<axis-button
                ?disabled=${!t||this.applications.applicationSupportPending!==null}
                @click=${()=>this.applications.openApplications(e.serial,!0)}
                >Retry support check</axis-button
              >`:p}
      </axis-card>`;let n=!t||this.applications.applicationsStale||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.policyConfirmation!==null||this.applications.applicationConfirmation!==null||this.applications.updateApp!==null||this.applications.updateConfirmation!==null||this.applications.licenseSelection!==null||this.applications.installationOpen||this.applications.licenseOpen||this.applications.applicationSupported!==!0,r=this.applications.applicationResult,l=r&&this.applications.applications?.find(c=>c.name===r.name&&c.version===r.version&&c.vendor===r.vendor&&c.status==="Stopped"),d=this.applications.applications?_(this.applications.applications,c=>c.nice_name||c.name).map(c=>{let u=this.applications.applicationUpdates.find(h=>h.name===c.name&&h.version===c.version&&h.status===c.status)?.candidates.find(h=>!h.downgrade&&h.warnings.length===0),m=u?.findings.some(h=>h.kind==="not_checked"),f=s?.find(h=>h.name===c.name&&h.version===c.version&&h.status===c.status);return o`
            <li>
              <axis-button
                ?disabled=${n}
                @click=${()=>{this.applications.applicationMessage="",this.applications.selectedApplication=c}}
              >
                <span class="application-info">
                  <span>${c.nice_name||c.name}</span>
                  <span class="application-meta">
                    ${c.status||"Unknown"} — Version
                    ${c.version||"Unknown"} — Signature:
                    ${c.signature_status||"Unknown"}
                  </span>
                  ${u?o`<span
                          class="application-meta ${m?"update-warning":"application-update"}"
                          >${m?"Update candidate":"Update available"}:
                          ${u.package.version}${m?" \u2014 verification incomplete":""}</span
                        >`:f?.candidate_versions.length?o`<span class="application-meta update-warning"
                            >Saved update candidates:
                            ${f.candidate_versions.join(", ")} —
                            refresh to review</span
                          >`:p}
                </span>
              </axis-button>
            </li>
          `}):_(i??[],c=>c.nice_name||c.name).map(c=>{let g=s?.find(u=>u.name===c.name&&u.version===c.version&&u.status===c.status);return o`
            <li>
              <axis-button disabled>
                <span class="application-info">
                  <span>${c.nice_name||c.name}</span>
                  <span class="application-meta">
                    ${c.status||"Unknown"} — Version
                    ${c.version||"Unknown"} — Signature:
                    ${c.signature_status||"Unknown"}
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
                  ?disabled=${!t||this.applications.applicationSupportPending!==null}
                  @click=${()=>this.applications.openApplications(e.serial,!0)}
                  >Retry support check</axis-button
                >`:p}
        <div class="application-heading">
          <h3>Installed applications</h3>
          <div class="actions">
            <axis-button
              class="installation-trigger"
              variant="brand"
              ?disabled=${n}
              @click=${()=>this.applications.openInstallation(e.serial)}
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
              @change=${c=>{let g=c.currentTarget;g.checked=this.applications.applicationPolicy===!0,this.applications.policyConfirmation=this.applications.applicationPolicy}}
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
                      ?disabled=${!t||this.applications.applicationsStale||this.applications.applicationPending||this.applications.applicationPolicy===null||this.applications.applicationPolicyStale}
                      @click=${()=>this.applications.applyPolicy(e)}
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
                    ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationPending||this.applications.installationOpen||this.applications.licenseOpen}
                    @click=${()=>this.applications.loadApplicationInfo(e.serial)}
                    >Refresh application information</axis-button
                  >`:p}
        </div>
        ${this.applications.applicationMessage?o`<p
                  role=${this.applications.applicationFailed||this.applications.applicationListError?"alert":"status"}
                >
                  ${this.applications.applicationMessage}
                  ${this.applications.applicationListError?`Refresh failed: ${this.applications.applicationListError}`:p}
                </p>
                ${!this.applications.applicationFailed&&l?o`<axis-button
                        .busy=${this.applications.applicationPending}
                        ?disabled=${n}
                        @click=${()=>{this.applications.selectedApplication=l,this.applications.applyApplicationAction(e,{app:l,action:"start"})}}
                        >Start ${l.nice_name||l.name}</axis-button
                      >`:p}`:p}
        ${this.applications.applicationsStale||this.applications.applicationListError||this.applications.applicationFailed&&this.applications.applications!==null?o`${this.applications.applicationListError&&!this.applications.applicationMessage?o`<p role="alert">${this.applications.applicationListError}</p>`:p}
                ${this.applications.applicationsStale?o`<p role="status">Application list may be out of date.</p>`:p}
                <axis-button
                  ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updateApp!==null}
                  @click=${()=>this.applications.loadApplications(e.serial)}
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
                  ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationUpdatesLoading||this.applications.applicationPending}
                  @click=${()=>this.applications.loadAcapUpdates(e.serial)}
                  >Retry update check</axis-button
                >`:p}
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Applications"}
          .items=${d}
        ></axis-button-list>
      </axis-card>
    `}closeApplicationDialog(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.applications.selectedApplication=null,this.applications.applicationConfirmation=null)}renderApplicationDialog(e,t){let i=this.applications.selectedApplication,s=this.applications.applicationConfirmation,n=this.applications.applicationUpdates.find(c=>c.name===i?.name&&c.version===i.version&&c.status===i.status),r=!t||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.updateApp!==null,l=i?this.applicationUrl(e,i):null,d=i?.status==="Running"&&!r;return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"application-dialog"}
        .heading=${i?.nice_name||i?.name||""}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${this.applications.updateApp!==null}
        @axis-close=${this.closeApplicationDialog.bind(this)}
        @axis-cancel=${c=>this.closeApplicationDialog(c.detail)}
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
                            ?disabled=${!t||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updateApp!==null}
                            @click=${()=>this.applications.loadApplications(e.serial)}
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
                              ${i.resources.map(c=>`${c.name||"Unknown"}: ${c.used||"Unknown"}`).join(", ")}
                            </dd>`:p}
                    ${i.compatible_os_versions?.length?o`<dt>Compatible OS versions</dt>
                            <dd>
                              ${i.compatible_os_versions.map(c=>`${c.Min||"Any"} \u2013 ${c.Max||"Any"}`).join(", ")}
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
                              @click=${()=>this.applications.applyApplicationAction(e)}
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
                                  @click=${()=>{this.applications.applicationMessage="",this.applications.applyApplicationAction(e,{app:i,action:i.status==="Running"?"stop":"start"})}}
                                  >${i.status==="Running"?"Stop":"Start"}</axis-button
                                >`:p}
                          ${i.status==="Running"?o`<axis-button
                                  ?disabled=${r}
                                  @click=${()=>{this.applications.applicationMessage="",this.applications.applicationConfirmation={app:i,action:"restart"}}}
                                  >Restart</axis-button
                                >`:p}
                          ${l?o`<axis-button
                                  href=${d?l:p}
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
    `}renderAcapFindings(e){let t={incompatible:"Incompatible",unknown:"Unknown",not_checked:"Not checked",review:"Review"};return e.findings.map(i=>o`<p class=${i.kind==="not_checked"?"":"update-warning"}>
          ${t[i.kind]}: ${i.message}
        </p>`)}renderAcapCandidates(e,t,i,s,n,r,l){return o`
      <axis-button-list
        .eventContext=${this.host.eventContext}
        .label=${"Package versions"}
        .items=${(t?e:e.slice(0,5)).map(d=>o`<li>
              <axis-button
                data-package-file=${d.package.filename}
                ?disabled=${i}
                .pressed=${s==="install"?d===l:void 0}
                @click=${()=>n(d)}
              >
                <span class="application-info">
                  <span>Version ${d.package.version||"Unknown"}</span>
                  <span class="application-meta"
                    >${d.package.vendor||"Unknown vendor"} —
                    Signature:
                    ${d.package.signature==="present_unverified"?"present, not verified":d.package.signature==="not_detected"?"not detected":"unknown"}</span
                  >
                  ${d===l?o`<span class="application-meta">Selected</span>`:p}
                  ${this.renderCandidateBadges(d,d===e[0])}
                </span>
              </axis-button>
            </li>`)}
      ></axis-button-list>
      ${e.length>5?o`<axis-button ?disabled=${i} .expanded=${t} @click=${r}>${t?"Show fewer versions":`Show ${e.length-5} more ${e.length===6?"version":"versions"}`}</axis-button>`:p}
    `}closeInstallDetail(e){e?.preventDefault(),e?.stopPropagation(),this.applications.installDetail=null}renderCandidateBadges(e,t=!1){let i=e.findings.some(n=>n.kind==="incompatible"),s=e.findings.some(n=>n.kind==="unknown");return o`
      ${t&&ja(e.package.version)?o`<span class="application-meta">Newest</span>`:p}
      ${e.downgrade?o`<span class="application-meta update-warning">Downgrade</span>`:p}
      ${i?o`<span class="application-meta update-warning">Declared incompatibility</span>`:p}
      ${s?o`<span class="application-meta update-warning">Verification incomplete</span>`:p}
      ${e.warnings.length&&!i&&!s&&!e.downgrade?o`<span class="application-meta update-warning">Review needed</span>`:p}
    `}renderPackageDetails(e){let t=e.package;return o`
      <dl>
        <dt>Application</dt>
        <dd>${t.friendly_name||t.name||"Unknown"}</dd>
        <dt>Version</dt>
        <dd>${t.version||"Unknown"}</dd>
        <dt>Source</dt>
        <dd>Server catalog</dd>
        <dt>Vendor</dt>
        <dd>${t.vendor||"Unknown"}</dd>
        <dt>Signature</dt>
        <dd>
          ${t.signature==="present_unverified"?"Present, not verified":t.signature==="not_detected"?"Not detected":"Unknown"}
        </dd>
        <dt>Compatible AXIS OS</dt>
        <dd>
          ${t.os_ranges?.length?t.os_ranges.map(([i,s])=>`${i||"?"}\u2013${s||"?"}`).join(", "):"Unknown"}
        </dd>
      </dl>
      ${this.renderAcapFindings(e)}
      <details>
        <summary>Technical details</summary>
        <dl>
          <dt>File</dt>
          <dd>${t.filename}</dd>
          <dt>Vendor ID</dt>
          <dd>${t.vendor_id||"Unknown"}</dd>
          <dt>Architecture</dt>
          <dd>${t.architecture||"Unknown"}</dd>
          <dt>SDK</dt>
          <dd>${t.sdk||"Unknown"}</dd>
          <dt>Size</dt>
          <dd>
            ${t.size===void 0?"Unknown":`${t.size} bytes`}
          </dd>
        </dl>
      </details>
    `}renderInstallDetail(e){let t=this.applications.installDetail,i=t?.package;return o`<axis-dialog
      .eventContext=${this.host.eventContext}
      class="package-detail"
      .dialogClass=${"package-dialog"}
      .heading=${`${i?.friendly_name||i?.name||"Package"} \u2014 ${i?.version||"Unknown version"}`}
      @axis-close=${this.closeInstallDetail.bind(this)}
      @axis-cancel=${s=>this.closeInstallDetail(s.detail)}
      .content=${t&&i?o`
              ${this.renderPackageDetails(t)}
              <axis-button
                variant="brand"
                ?disabled=${!e||this.applications.applicationPending||!this.applications.installCandidates?.includes(t)}
                @click=${()=>{this.applications.installCandidate=t,this.applications.installationFile=null,this.applications.installationError="",this.applications.installDetail=null,this.host.updateComplete().then(()=>this.host.root().querySelector(".installation-selection")?.focus())}}
                >Select package</axis-button
              >
            `:p}
    ></axis-dialog>`}renderUpdateDialog(e,t){let i=this.applications.updateApp,s=this.applications.updateConfirmation,n=this.applications.updateRecovery,r=this.applications.applicationUpdates.find(l=>l.name===i?.name&&l.version===i.version&&l.status===i.status);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"update-dialog"}
        .heading=${`Application versions: ${i?.nice_name||i?.name||""}`}
        .closeDisabled=${this.applications.applicationPending}
        @axis-close=${this.applications.closeUpdateDialog.bind(this.applications)}
        @axis-cancel=${l=>this.applications.closeUpdateDialog(l.detail)}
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
                              ?disabled=${!t||this.applications.applicationPending}
                              @click=${()=>this.applications.refreshUpdateRecovery(e.serial)}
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
                                ?disabled=${!t||this.applications.applicationPending}
                                @click=${()=>this.applications.applyApplicationReplacement(e)}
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
                              ?disabled=${!t||this.applications.applicationPending}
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
                        ?disabled=${!t||this.applications.applicationPending||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                        @click=${()=>this.applications.applyApplicationUpdate(e)}
                        >Confirm
                        ${s.candidate.downgrade?"downgrade":"update"}</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${()=>this.applications.backToUpdateVersions()}
                        >Back to versions</axis-button
                      >
                    </div>
                  `:r&&i?this.renderAcapCandidates(r.candidates,this.applications.expandedUpdates,!t||this.applications.applicationPending||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError,"update",l=>this.applications.updateConfirmation={app:i,candidate:l},()=>this.applications.expandedUpdates=!this.applications.expandedUpdates):o`<p>
                      Versions are no longer available. Close and refresh the
                      application list.
                    </p>`}
        `}
      ></axis-dialog>
    `}renderInstallationDialog(e,t){let i=new Map;for(let n of this.applications.installCandidates??[]){let r=n.package.name,l=i.get(r);l?l.push(n):i.set(r,[n])}let s=_([...i.entries()],([,n])=>n[0].package.friendly_name||n[0].package.name);return o`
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
            .items=${(this.applications.installAppsExpanded?s:s.slice(0,5)).map(([n,r])=>{let l=r[0],d=l.package.friendly_name||n,c=d===n?n:`${d} (${n})`;return o`
                <li>
                  <axis-button
                    ?disabled=${!t||this.applications.applicationPending}
                    .expanded=${this.applications.installExpandedApp===n}
                    variant=${this.applications.installExpandedApp===n?"brand":"neutral"}
                    @click=${()=>{this.applications.installExpandedApp=this.applications.installExpandedApp===n?"":n,this.applications.installCandidatesExpanded=!1}}
                  >
                    <span class="application-info">
                      <span>${c}</span>
                      <span class="application-meta">
                        ${l.package.vendor||"Unknown vendor"} —
                        Version ${l.package.version||"Unknown"} —
                        Signature:
                        ${l.package.signature==="present_unverified"?"present, not verified":l.package.signature==="not_detected"?"not detected":"unknown"}
                      </span>
                      <span class="application-meta">
                        ${r.length}
                        ${r.length===1?"version":"versions"}
                        available
                      </span>
                      ${this.renderCandidateBadges(l)}
                    </span>
                  </axis-button>
                  ${this.applications.installExpandedApp===n?o`<section
                          class="install-versions"
                          aria-label=${`Versions of ${c}`}
                        >
                          <p>Choose a version of ${d}</p>
                          ${this.renderAcapCandidates(r,this.applications.installCandidatesExpanded,!t||this.applications.applicationPending,"install",g=>{this.applications.installDetail=g},()=>this.applications.installCandidatesExpanded=!this.applications.installCandidatesExpanded,this.applications.installCandidate)}
                        </section>`:p}
                </li>
              `})}
          ></axis-button-list>
          ${s.length>5?o`
                  <div class="actions">
                    <axis-button
                      ?disabled=${!t||this.applications.applicationPending}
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
            @dragover=${n=>{n.preventDefault(),!(!t||this.applications.applicationPending)&&n.dataTransfer?.types.includes("Files")&&(n.dataTransfer.dropEffect="copy",this.applications.installationDragging=!0)}}
            @dragleave=${n=>{(!(n.relatedTarget instanceof Node)||!n.currentTarget.contains(n.relatedTarget))&&(this.applications.installationDragging=!1)}}
            @drop=${n=>{if(n.preventDefault(),this.applications.installationDragging=!1,!(!t||this.applications.applicationPending)){if(!n.dataTransfer?.files.length){this.applications.installationFile=null,this.applications.installCandidate=null,this.applications.installationError="Drop one application package.";return}this.applications.selectInstallationFile(n.dataTransfer.files)}}}
          >
            <p>Drag and drop an application package here</p>
            <span>or</span>
            <axis-button
              class="choose-file"
              ?disabled=${!t||this.applications.applicationPending}
              .expanded=${this.applications.installAppsExpanded}
              @click=${()=>this.host.root().querySelector(".installation-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="installation-file"
              type="file"
              accept=".eap"
              hidden
              ?disabled=${!t||this.applications.applicationPending}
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
                      ?disabled=${!t||this.applications.applicationPending}
                      @click=${()=>{let n=this.applications.installCandidate?.package.filename;this.applications.installCandidate=null,this.applications.installationFile=null,this.applications.installationError="",this.host.updateComplete().then(()=>{(Array.from(this.host.root().querySelectorAll(".installation-dialog axis-button[data-package-file]")).find(l=>l.getAttribute("data-package-file")===n)??this.host.root().querySelector(".installation-dialog .choose-file"))?.focus()})}}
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
              ?disabled=${!t||this.applications.applicationPending||this.applications.installationFile===null&&this.applications.installCandidate===null}
              @click=${()=>this.applications.applyInstallation(e)}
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
    `}renderLicenseDialog(e,t){let i=this.applications.applications?.find(s=>s.name===this.applications.licenseAppName);return o`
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
              ?disabled=${!t||this.applications.applicationPending}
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
                        ?disabled=${!t||this.applications.applicationPending}
                        @click=${()=>this.applications.applyLicense(e)}
                        >Confirm license removal</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${()=>this.applications.licenseSelection=null}
                        >Cancel removal</axis-button
                      >
                    </div>`:o`<axis-button
                    variant="danger"
                    ?disabled=${!t||this.applications.applicationPending}
                    @click=${()=>this.applications.licenseSelection=i}
                    >Remove license</axis-button
                  >`:p}
          <div
            class="installation-drop"
            role="region"
            aria-label="License file drop area"
            ?data-dragging=${this.applications.licenseDragging}
            @dragover=${s=>{s.preventDefault(),!(!t||this.applications.applicationPending||this.applications.licenseSelection)&&s.dataTransfer?.types.includes("Files")&&(s.dataTransfer.dropEffect="copy",this.applications.licenseDragging=!0)}}
            @dragleave=${s=>{(!(s.relatedTarget instanceof Node)||!s.currentTarget.contains(s.relatedTarget))&&(this.applications.licenseDragging=!1)}}
            @drop=${s=>{if(s.preventDefault(),this.applications.licenseDragging=!1,!(!t||this.applications.applicationPending||this.applications.licenseSelection)){if(!s.dataTransfer?.files.length){this.applications.licenseFile=null,this.applications.licenseError="Drop one license file.";return}this.applications.selectLicenseFile(s.dataTransfer.files)}}}
          >
            <p>Drag and drop a license file here</p>
            <span>or</span>
            <axis-button
              ?disabled=${!t||this.applications.applicationPending||this.applications.licenseSelection!==null}
              @click=${()=>this.host.root().querySelector(".license-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="license-file"
              type="file"
              accept=".xml"
              hidden
              ?disabled=${!t||this.applications.applicationPending||this.applications.licenseSelection!==null}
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
              ?disabled=${!t||this.applications.applicationPending||this.applications.licenseSelection!==null||!this.applications.licenseAppName||this.applications.licenseFile===null}
              @click=${()=>this.applications.uploadLicense(e)}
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
    `}};function Ka(a){return o`
    <axis-dialog
      class="server-settings-group"
      .eventContext=${a}
      .dialogClass=${"server-settings-group-dialog"}
      .heading=${a.state.group??"Server settings"}
      .closeDisabled=${a.state.pending}
      @axis-close=${a.closeServerSettingsGroup}
      @axis-cancel=${a.closeServerSettingsGroup}
      .content=${a.state.group?sn(a):p}
    ></axis-dialog>
  `}function Ga(a){return o`
    ${a.state.error&&!a.state.group?o`<p role="alert">${a.state.error}</p>`:p}
    ${a.state.pending&&!a.state.settings?o`<p role="status">Loading server settings…</p>`:p}
    <axis-button-list
      .eventContext=${a}
      .label=${"Server settings"}
      .items=${_(["Discovery network interfaces","ACAP packages","Firmware images","Online firmware checks","Saved device-view data"],e=>e).map(e=>o`
          <li>
            <axis-button
              class="server-setting-trigger"
              ?disabled=${!a.state.settings||a.state.pending}
              @click=${()=>a.openServerSettingsGroup(e)}
              >${e}</axis-button
            >
          </li>
        `)}
    ></axis-button-list>
  `}function sn(a){let e=a.state.settings;return o`
    <axis-card>
      ${a.state.error?o`<p class="error" role="alert">${a.state.error}</p>`:p}
      ${e?o`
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
                            @change=${t=>a.update({firmwareDaily:t.target.checked})}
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
                          ${e.interfaces.map(t=>o`
                              <label>
                                <input
                                  type="checkbox"
                                  .checked=${a.state.selection.includes(t.name)}
                                  ?disabled=${a.state.automatic}
                                  @change=${i=>{let s=i.target.checked;a.update({selection:s?[...a.state.selection,t.name]:a.state.selection.filter(n=>n!==t.name)})}}
                                />
                                <span>
                                  ${t.label}${t.label!==t.name?` (${t.name})`:""}
                                  <span class="server-interface-detail">
                                    —
                                    ${t.up===!1?"Down":t.up===null?"Unavailable":t.addresses.join(", ")||"No IPv4 address"}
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
                            @input=${t=>{a.update({folder:t.currentTarget.value})}}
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
                                    ${_(a.state.folderBrowser?.directories??[],t=>t.name).map(t=>o`
                                        <axis-button
                                          type="button"
                                          ?disabled=${a.state.folderBrowserPending}
                                          @click=${()=>a.browseFolders(t.path)}
                                          >Open ${t.name}</axis-button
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
                        ${a.state.group==="ACAP packages"&&e.acap_folder?o`
                                <p>Catalog for ${e.acap_folder}</p>
                                <axis-button
                                  type="button"
                                  ?disabled=${a.state.pending}
                                  @click=${()=>a.loadAcapCatalog(!0)}
                                  >Scan ACAP folder</axis-button
                                >
                                ${a.state.catalogError?o`<p role="alert">${a.state.catalogError}</p>`:p}
                                ${a.state.catalog?.errors.map(t=>o`<p role="alert">${t.filename}: ${t.message}</p>`)}
                                ${a.state.catalog?o`<p>
                                          ${a.state.catalog.packages.length}
                                          packages found.
                                        </p>
                                        ${a.state.catalog.packages.map(t=>o`<p>
                                              ${t.friendly_name||t.name||t.filename}
                                              (${t.name||"Unknown"}),
                                              version
                                              ${t.version||"Unknown"},
                                              architecture
                                              ${t.architecture||"Unknown"},
                                              vendor
                                              ${t.vendor||"Unknown"},
                                              vendor ID
                                              ${t.vendor_id||"Unknown"},
                                              SDK ${t.sdk||"Unknown"}, size
                                              ${t.size} bytes, AXIS OS
                                              ${t.os_ranges.length?t.os_ranges.map(([i,s])=>`${i||"?"}\u2013${s||"?"}`).join(", "):"Unknown"},
                                              signature
                                              ${t.signature==="present_unverified"?"present, not verified":t.signature==="not_detected"?"not detected":"unknown"}.
                                              The device must verify the
                                              signature, vendor ID, and other
                                              installation requirements.
                                            </p>`)}`:p}
                              `:p}
                        ${a.state.group==="Firmware images"&&e.firmware_folder?o`
                                <p>Catalog for ${e.firmware_folder}</p>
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
                                ${a.state.firmwareCatalog?.errors.map(t=>o`<p role="alert">${t.filename}: ${t.message}</p>`)}
                                ${a.state.firmwareCatalog?o`<p>
                                          ${a.state.firmwareCatalog.images.length}
                                          images found.
                                        </p>
                                        ${a.state.firmwareCatalog.images.map(t=>o`<p>${t.filename} — version ${t.version||"Unknown"}; metadata source: ${t.source}. Signature not verified.</p>`)} `:p}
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
  `}function ct(a){return a==="applications"?"Applications":a==="api_discovery"?"APIs":a==="basic_device_info"?"Health":null}function ee(a){return a==="mdnssd"?"mDNS-SD":a==="basic-device-info"?"Basic Device Info":a.split(/[-_.]+/).filter(Boolean).map(e=>e.charAt(0).toUpperCase()+e.slice(1)).join(" ")||a}function dt(a,e){if(a==="basic_device_info")return{title:"Basic Device Info",description:"Device information",source:"CGI"};if(a==="device_configuration.basic_device_info")return{title:"Basic Device Info configuration",description:"Anonymous access (read-only)",source:"Device Configuration"};if(a==="device_configuration.mdnssd")return{title:"mDNS-SD",source:"Device Configuration"};if(a==="device_configuration")return{title:"Device Configuration APIs"};if(e||a.startsWith("device_configuration.")){let t=e||a.slice(21);return{title:ee(t)||a,source:"Device Configuration"}}return{title:a}}function Ae(a){if(!a||typeof a!="object"||!("status"in a)||!("versions"in a)||!Array.isArray(a.versions)||!a.versions.every(t=>typeof t=="string")||!a.status||typeof a.status!="object")return!1;let e=a.status;return typeof e.active_firmware_version=="string"&&(e.active_firmware_part===null||typeof e.active_firmware_part=="string")&&["inactive_firmware_version","pending_commit","last_upgrade_at"].every(t=>e[t]===null||typeof e[t]=="string")&&(e.is_committed===null||typeof e.is_committed=="boolean")&&(e.time_to_rollback===null||typeof e.time_to_rollback=="number")}function Yt(a){if(!a||typeof a!="object"||!("0"in a))return null;let e=a[0];return!e||typeof e!="object"||!("enabled"in e)||!("friendly_name"in e)||typeof e.enabled!="boolean"||typeof e.friendly_name!="string"?null:{enabled:e.enabled,friendly_name:e.friendly_name}}function ke(a){return String(Number(a.toFixed(2)))}var _e=[{key:"direction",label:"Direction",options:["input","output"]},{key:"usage",label:"Usage"},{key:"input_name",label:"Input name"},{key:"input_trigger",label:"Input trigger condition",options:["open","closed"]},{key:"output_name",label:"Output name"},{key:"output_active",label:"Active output condition",options:["open","closed"]},{key:"output_button",label:"Output button",options:["none","pulse","actinact"]},{key:"output_delay_time",label:"Output delay (seconds)",integer:!0},{key:"output_mode",label:"Output mode",options:["monostable","bistable"]},{key:"output_pulse_time",label:"Output pulse time",integer:!0}],Jt=[{key:"name",label:"Name"},{key:"usage",label:"Usage"},{key:"direction",label:"Direction",options:["input","output"]},{key:"normal_state",label:"Normal circuit state",options:["open","closed"]}];function pt(a){return Object.fromEntries(Object.entries(a.values).filter(([e,t])=>t!==a.previous[e]))}function Zt(a){return Object.entries(pt(a)).every(([e,t])=>{let i=(a.managedPrevious?Jt:_e).find(s=>s.key===e);return!!i&&Object.hasOwn(a.previous,e)&&(a.configurable||e!=="direction"&&(a.managedPrevious||e!=="usage"))&&(!i.options||i.options.includes(t))&&(!("integer"in i)||!i.integer||/^-?\d+$/.test(t))})}var lt=class{constructor(e,t,i,s=()=>[]){this.connection=e;this.views=t;this.host=i;this.firmwareMatches=s;this.portActionGeneration=0;this.firmwareActionGeneration=0;this.configurationResourceGeneration=0;this.mdnsScanGeneration=0;this.state={selected:null,detailsOpen:!1,eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,showDiscoveryApis:!0,showConfigurationApis:!0,configurationSearch:"",configurationRaw:!1,configurationApiRaw:!1,configurationResource:null,restartConfirming:!1,restartPending:!1,restartMessage:"",restartFailed:!1,mdnsEdit:null,mdnsPending:!1,mdnsMessage:"",mdnsFailed:!1,mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanPending:!1,mdnsScanSerial:null,mdnsScanError:"",mdnsScanResults:null,pirEdit:null,pirPending:!1,pirMessage:"",pirFailed:!1,portEdit:null,portPending:!1,portMessage:"",portFailed:!1,firmwarePending:!1,firmwareConfirm:null,firmwareMessage:"",firmwareFailed:!1,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default"};this.openFirmwareUpgrade=()=>{this.update({firmwareUpgradeOpen:!0,firmwareConfirm:null,firmwareMessage:"",firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDragging:!1})};this.closeFirmwareUpgrade=()=>{this.state.firmwarePending||(this.update({firmwareUpgradeOpen:!1,firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareDragging:!1}),this.host.updateComplete().then(()=>this.host.root().querySelector(".firmware-upgrade-trigger")?.focus()))};this.openEvent=e=>{this.update({eventTopic:e})};this.closeEvent=()=>{let e=this.state.eventTopic;this.update({eventTopic:null}),this.host.updateComplete().then(()=>{let t=this.host.root();(Array.from(t.querySelectorAll("axis-button[data-event-topic]")).find(s=>s.dataset.eventTopic===e)??t.querySelector("axis-dialog.interface-details axis-button"))?.focus()})};this.openConfigurationApi=e=>{this.configurationResourceGeneration++,this.update({configurationApi:e,configurationApiRaw:!1,configurationResource:null})};this.openConfigurationApiFromPage=e=>{this.openConfigurationApi(e),this.update({configurationApiPage:!0})};this.closeConfigurationApi=()=>{let e=this.state.configurationApi,t=this.state.configurationApiPage;this.configurationResourceGeneration++,this.update({configurationApi:null,configurationApiPage:!1,configurationApiRaw:!1,configurationResource:null}),this.host.updateComplete().then(()=>{let i=this.host.root();(Array.from(i.querySelectorAll("axis-button[data-configuration-api]")).find(n=>n.dataset.configurationApi===e)??i.querySelector(t?".api-source-filters input":"axis-dialog.interface-details axis-button"))?.focus()})};this.show=async(e,t,i=!1)=>{let s=ct(t);if(s){let l=s==="Applications"?this.host.openApplications(e):this.host.showView(e,s,i);return this.host.updateComplete().then(()=>this.host.root().querySelector(".device-views axis-button.active")?.focus()),l}let n=i||this.state.detailsOpen&&this.state.selected===t;this.host.state.selected=e,this.host.state.deviceView=this.host.state.deviceView==="APIs"?"APIs":"Interfaces",this.update({selected:t,detailsOpen:!0});let r=this.readKey(t);if(!(!n&&this.views.pending(e,r))){if(!n&&(this.views.data(e).interfaceResults?.has(t)||this.views.resultRefresh(e,t)?.error)){this.host.state.error="";return}this.host.state.error="",await this.read(e,t)}};this.cancelMdns=()=>{let e=this.state.mdnsEdit,t=e&&e.values.enabled!==e.previous.enabled?"enabled":"friendly_name";this.update({mdnsEdit:null,mdnsMessage:""}),this.host.updateComplete().then(()=>this.host.root().querySelector(`[data-mdns-field="${t}"]`)?.focus())};this.close=()=>{let e=this.state.selected;this.hide(),this.host.updateComplete().then(()=>Array.from(this.host.root().querySelectorAll("axis-button[data-interface]")).find(t=>t.dataset.interface===e)?.focus())};this.restart=async e=>{if(!(this.state.restartPending||!this.state.restartConfirming)){this.update({restartPending:!0,restartMessage:""}),this.host.state.loading=null;try{await Hi(this.connection,e.serial),this.update({restartMessage:"Restart requested.",restartFailed:!1})}catch(t){this.update({restartMessage:t.message,restartFailed:!0})}finally{this.host.invalidate(e.serial),this.update({selected:null,restartConfirming:!1,restartPending:!1})}}};this.firmwareWrite=async e=>{let t=this.state.firmwareConfirm,i=this.views.data(e).interfaceResults?.get("firmware_management");if(!t||this.state.firmwarePending||!Ae(i)||t==="upgrade"&&i.status.is_committed===!1||this.views.resultStatus(e,"firmware_management")!=="fresh")return;let s={active_firmware_version:i.status.active_firmware_version,active_firmware_part:i.status.active_firmware_part,inactive_firmware_version:i.status.inactive_firmware_version,is_committed:i.status.is_committed,pending_commit:i.status.pending_commit,last_upgrade_at:i.status.last_upgrade_at},n=this.state.firmwareFile,r=this.state.firmwareImage,l=this.firmwareActionGeneration;if(t==="upgrade"&&(!r&&(!n||!n.name.toLowerCase().endsWith(".bin")||!n.size||n.size>1024*1024*1024)||!/^(default|never|[0-9]+)$/.test(this.state.firmwareRollback))){this.update({firmwareFileError:"Choose a non-empty .bin file up to 1 GiB and a valid rollback value."});return}this.update({firmwarePending:!0,firmwareMessage:""});try{if(t==="upgrade"&&(n||r)){let d={previous:s,factory_default_mode:this.state.firmwareMode,auto_commit:this.state.firmwareCommit,auto_rollback:this.state.firmwareRollback};r?await this.connection.upgradeCatalogFirmware(e,r,d):n&&await this.connection.upgradeFirmware(e,n,d)}else t!=="upgrade"&&await Wi(this.connection,e,t,s,this.state.firmwareMode==="hard"?"hard":"soft");l===this.firmwareActionGeneration&&this.update({firmwareMessage:"Firmware operation requested. Check the device status after it reconnects.",firmwareFailed:!1})}catch(d){l===this.firmwareActionGeneration&&this.update({firmwareMessage:d.message,firmwareFailed:!0})}finally{this.host.invalidate(e,!0),this.views.invalidateResult(e,"firmware_management"),this.update({firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwarePending:!1,firmwareUpgradeOpen:!1,firmwareDragging:!1}),await this.read(e,"firmware_management"),t==="upgrade"&&this.host.updateComplete().then(()=>this.host.root().querySelector(".firmware-upgrade-trigger")?.focus())}}}update(e){(e.detailsOpen===!1||"selected"in e&&e.selected!==this.state.selected)&&(this.state.eventTopic=null,this.state.eventSearch="",this.state.configurationApi=null,this.state.configurationApiPage=!1,this.state.configurationSearch="",this.state.configurationRaw=!1,this.state.configurationApiRaw=!1,this.state.configurationResource=null,this.configurationResourceGeneration++,this.state.mdnsEdit=null,this.state.mdnsMessage="",this.state.mdnsScanServices="",this.state.mdnsScanSeconds="5",this.state.mdnsScanConfirming=!1,this.state.mdnsScanError="",this.state.mdnsScanResults=null,this.mdnsScanGeneration++,this.state.pirEdit=null,this.state.pirMessage="",this.state.portEdit=null,this.state.portMessage="",this.state.firmwareConfirm=null,this.state.firmwareFile=null,this.state.firmwareImage=null,this.state.firmwareFileError="",this.state.firmwareUpgradeOpen=!1,this.state.firmwareDragging=!1,this.state.firmwareMessage="",this.firmwareActionGeneration++,this.portActionGeneration++),Object.assign(this.state,e),this.host.syncLoading(),this.host.requestUpdate()}readKey(e){return`interface:${e}`}hide(){this.update({detailsOpen:!1})}reset(){this.update({selected:null,detailsOpen:!1,restartConfirming:!1,restartMessage:""})}syncDialog(e){let t=!!(e&&this.state.detailsOpen&&this.state.selected&&(this.host.state.deviceView==="Interfaces"||this.host.state.deviceView==="APIs"));this.host.root().querySelector("axis-dialog.interface-details")?.syncOpen(t),this.host.root().querySelector("axis-dialog.event-instance-details")?.syncOpen(t&&this.state.selected==="event_instances"&&this.state.eventTopic!==null),this.host.root().querySelector("axis-dialog.configuration-api-details")?.syncOpen(!!(e&&this.state.configurationApi!==null&&(t&&this.state.selected==="device_configuration"||this.host.state.deviceView==="APIs"&&this.state.configurationApiPage))),this.host.root().querySelector("axis-dialog.firmware-upgrade")?.syncOpen(t&&this.state.selected==="firmware_management"&&this.state.firmwareUpgradeOpen)}selectFirmwareFile(e){if(!e||e.length===0||this.state.firmwarePending)return;let t=e[0];if(e.length!==1||!t.name.toLowerCase().endsWith(".bin")||t.size===0||t.size>1024*1024*1024){this.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Choose one non-empty .bin file up to 1024 MB (1 GiB)."});return}this.update({firmwareFile:t,firmwareImage:null,firmwareFileError:""})}refreshConfigurationCatalog(e){return this.read(e,"device_configuration")}async readConfigurationResource(e,t,i,s){let n=++this.configurationResourceGeneration;this.update({configurationResource:{kind:s,pending:!0}});try{let r=await Ni(this.connection,e,t,i,s);n===this.configurationResourceGeneration&&this.update({configurationResource:{kind:s,pending:!1,result:r}})}catch(r){n===this.configurationResourceGeneration&&this.update({configurationResource:{kind:s,pending:!1,error:r.message}})}}async read(e,t){let i,s="";await this.views.read(e,this.readKey(t),async()=>{let n=t==="firmware_management"?await ji(this.connection,e):await Vi(this.connection,e,t);if(t==="port_cgi"&&n!==null&&typeof n=="object"&&!Array.isArray(n)&&Object.values(n).some(r=>r!==null&&typeof r=="object"&&"direction"in r&&r.direction==="output"))try{let r=await Yi(this.connection,e);if(r===null||typeof r!="object"||Array.isArray(r)||Object.values(r).some(l=>typeof l!="boolean"))throw new Error("Invalid output state response.");i=r}catch(r){s=r.message}else t==="port_cgi"&&(i={});return n},n=>{let r=new Map(this.views.data(e).interfaceResults);r.set(t,n),this.views.setData(e,{...this.views.data(e),interfaceResults:r,...t==="port_cgi"?{portStates:i,portStateError:s}:{}})},()=>this.host.exists(e))}changeMdns(e,t,i){let s=this.state.mdnsEdit?.serial===e?this.state.mdnsEdit:null,n=s?.previous??{...t},r={...s?.values??n,[i.field]:i.value};this.update({mdnsEdit:r.enabled===n.enabled&&r.friendly_name===n.friendly_name?null:{serial:e,previous:n,values:r,conflict:!1},mdnsMessage:""})}async saveMdns(e){let t=this.state.mdnsEdit,i="device_configuration.mdnssd";if(!(!t||t.conflict||t.values[e]===t.previous[e]||this.state.mdnsPending)){if(this.views.resultStatus(t.serial,i)!=="fresh"){this.update({mdnsMessage:"Refresh mDNS-SD settings before saving.",mdnsFailed:!0});return}this.update({mdnsPending:!0,mdnsMessage:""});try{await Gi(this.connection,t.serial,e,t.previous,t.values[e]),this.state.mdnsEdit===t&&this.update({mdnsMessage:"mDNS-SD change accepted.",mdnsFailed:!1})}catch(s){this.state.mdnsEdit===t&&this.update({mdnsMessage:s.message,mdnsFailed:!0})}finally{if(this.views.invalidateResult(t.serial,i),await this.read(t.serial,i),this.state.mdnsEdit===t){let s=e==="enabled"?"friendly_name":"enabled",n=t.values[s]!==t.previous[s],r=Yt(this.views.data(t.serial).interfaceResults?.get(i));n?r&&this.views.resultStatus(t.serial,i)==="fresh"&&r[s]===t.previous[s]?this.update({mdnsEdit:{serial:t.serial,previous:{...r},values:{...r,[s]:t.values[s]},conflict:!1}}):this.update({mdnsEdit:{...t,values:r?{...r,[s]:t.values[s]}:t.values,conflict:!0},mdnsMessage:`${this.state.mdnsFailed?`${this.state.mdnsMessage} `:""}Another unsaved change needs review. Discard it and review the current settings before editing again.`,mdnsFailed:!0}):this.update({mdnsEdit:null})}this.update({mdnsPending:!1})}}}async scanMdns(e){let t=Number(this.state.mdnsScanSeconds);if(this.state.mdnsScanPending||!this.state.mdnsScanConfirming||!/^\d+$/.test(this.state.mdnsScanSeconds)||!Number.isInteger(t)||t<1||t>15)return;let i=this.state.mdnsScanServices.split(",").map(n=>n.trim()).filter(Boolean),s=++this.mdnsScanGeneration;this.update({mdnsScanPending:!0,mdnsScanSerial:e,mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null});try{let n=await Bi(this.connection,e,i,t);s===this.mdnsScanGeneration&&this.update({mdnsScanResults:n})}catch(n){s===this.mdnsScanGeneration&&this.update({mdnsScanError:n.message})}finally{this.update({mdnsScanPending:!1,mdnsScanSerial:null})}}editPir(e,t,i){this.update({pirEdit:{serial:e,id:t,previous:i,value:ke(i)},pirMessage:""}),this.host.updateComplete().then(()=>this.host.root().querySelector("[data-pir-slider]")?.focus())}cancelPir(){let e=this.state.pirEdit?.id;this.update({pirEdit:null,pirMessage:""}),this.host.updateComplete().then(()=>Array.from(this.host.root().querySelectorAll("[data-pir-edit]")).find(t=>t.dataset.pirEdit===e)?.focus())}changePir(e,t=!1){this.state.pirEdit&&(this.state.pirEdit.value=e,this.update({pirMessage:t?"Sensitivity rounded to two decimal places.":"",pirFailed:!1}))}async savePir(){let e=this.state.pirEdit;if(!e||this.state.pirPending)return;let t=Number(e.value);if(!e.value.trim()||!Number.isFinite(t)||t<0||t>1){this.update({pirMessage:"Enter a sensitivity from 0 to 1.",pirFailed:!0});return}if(this.views.resultStatus(e.serial,"pir_sensor_configuration")!=="fresh"){this.update({pirMessage:"Refresh the sensor before saving.",pirFailed:!0});return}this.update({pirPending:!0,pirMessage:""});try{await Ki(this.connection,e.serial,Number(e.id),e.previous,t),this.state.pirEdit===e&&this.update({pirEdit:null,pirMessage:"Sensitivity change accepted. The device may round the value.",pirFailed:!1})}catch(i){this.state.pirEdit===e&&this.update({pirEdit:null,pirMessage:i.message,pirFailed:!0})}finally{this.views.invalidateResult(e.serial,"pir_sensor_configuration"),await this.read(e.serial,"pir_sensor_configuration"),this.update({pirPending:!1})}}editPort(e,t,i,s,n){this.update({portEdit:{serial:e,id:t,configurable:i,previous:{...s},values:{...s},managedPrevious:n},portMessage:""}),this.host.updateComplete().then(()=>this.host.root().querySelector("[data-port-field]")?.focus())}cancelPort(){let e=this.state.portEdit?.id;this.update({portEdit:null,portMessage:""}),this.host.updateComplete().then(()=>Array.from(this.host.root().querySelectorAll("[data-port-edit]")).find(t=>t.dataset.portEdit===e)?.focus())}changePort(e,t){this.state.portEdit&&(this.state.portEdit.values[e]=t,this.update({portMessage:"",portFailed:!1}))}async savePort(){let e=this.state.portEdit;if(!e||this.state.portPending)return;let t=pt(e);if(!Object.keys(t).length||!Zt(e)){this.update({portMessage:"Enter valid port settings.",portFailed:!0});return}let i=e.managedPrevious?"io_port_management":"port_cgi";if(this.views.resultStatus(e.serial,i)!=="fresh"){this.update({portMessage:"Refresh the port before saving.",portFailed:!0});return}this.update({portPending:!0,portMessage:""});try{e.managedPrevious?await Lt(this.connection,e.serial,e.id,e.managedPrevious,t):await Xi(this.connection,e.serial,e.id,e.previous,e.configurable,t),this.state.portEdit===e&&this.update({portEdit:null,portMessage:"Port configuration change accepted.",portFailed:!1})}catch(s){this.state.portEdit===e&&this.update({portEdit:null,portMessage:s.message,portFailed:!0})}finally{this.views.invalidateResult(e.serial,i),await this.read(e.serial,i),this.update({portPending:!1})}}async togglePort(e,t,i){if(this.state.portPending||this.state.portEdit||this.views.resultStatus(e,"port_cgi")!=="fresh"||this.views.data(e).portStates?.[t]!==i)return;let s=++this.portActionGeneration;this.update({portPending:!0,portMessage:""});try{await Ji(this.connection,e,t,i),this.portActionGeneration===s&&this.update({portMessage:"Output change accepted.",portFailed:!1})}catch(n){this.portActionGeneration===s&&this.update({portMessage:n.message,portFailed:!0})}finally{this.views.invalidateResult(e,"port_cgi"),await this.read(e,"port_cgi"),this.update({portPending:!1})}}async toggleManagedPort(e,t,i){if(this.state.portPending||this.state.portEdit||this.views.resultStatus(e,"io_port_management")!=="fresh"||i.readonly||i.direction!=="output"||!["open","closed"].includes(i.state)||!["open","closed"].includes(i.normal_state))return;let s=++this.portActionGeneration;this.update({portPending:!0,portMessage:""});try{await Lt(this.connection,e,t,i,{state:i.state==="open"?"closed":"open"}),this.portActionGeneration===s&&this.update({portMessage:"Output change accepted.",portFailed:!1})}catch(n){this.portActionGeneration===s&&this.update({portMessage:n.message,portFailed:!0})}finally{this.views.invalidateResult(e,"io_port_management"),await this.read(e,"io_port_management"),this.update({portPending:!1})}}};function nn(a){if(a&&typeof a=="object"&&!Array.isArray(a)){if("topic_base"in a&&typeof a.topic_base=="string"&&a.topic_base&&a.topic_base!=="unknown")return a.topic_base;if("topic"in a&&typeof a.topic=="string"&&a.topic)return a.topic}return"Unknown topic"}var Xa=1e3,rn=a=>typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>a()):setTimeout(a,16),ht=class{constructor(e,t,i=rn){this.connection=e;this.changed=t;this.schedule=i;this.open=!1;this.serial="";this.state="connecting";this.error="";this.entries=[];this.groups=new Set;this.selection=null;this.received=!1;this.transport=null;this.fellBack=!1;this.dropped=0;this.active=!1;this.sequence=0;this.frameRequested=!1}get events(){return this.entries.map(e=>e.event)}newestFirst(e){let t=[];for(let i=this.entries.length-1;i>=0;i--){let s=this.entries[i];(e===null||s.group===e)&&t.push(s)}return t}add(e){let t=nn(e);this.entries.push({sequence:this.sequence++,group:t,text:JSON.stringify(e,null,2),event:e}),this.entries.length>Xa&&this.entries.splice(0,this.entries.length-Xa),this.groups.add(t),this.received=!0,!this.frameRequested&&(this.frameRequested=!0,this.schedule(()=>{this.frameRequested=!1,this.changed()}))}show(e){if(this.open&&this.serial===e){this.active||this.start();return}this.close(),this.open=!0,this.serial=e,this.start()}start(){this.open&&(this.state="connecting",this.error="",this.received=!1,this.transport=null,this.fellBack=!1,this.dropped=0,this.active=!0,this.changed(),this.connection.startEvents(this.serial,{onEvent:e=>this.add(e),onReady:()=>{this.state="live",this.changed()},onError:e=>{this.active=!1,this.state="error",this.error=e,this.changed()},onReconnecting:()=>{this.state="connecting",this.received=!1,this.fellBack=!0,this.changed()},onTransport:e=>{this.transport=e,this.changed()},onDropped:e=>{this.dropped=e,this.changed()}}))}droppedMessage(){if(!this.dropped)return"";let e=this.dropped.toLocaleString("en-US"),t=this.dropped===1?"event was":"events were";return`${e} ${t} dropped because events arrived faster than they could be shown.`}status(){if(this.state==="error")return this.error;let e=this.transport==="websocket"?" via WebSocket":this.transport==="rtsp"?this.fellBack?" via RTSP (WebSocket failed)":" via RTSP":"";return this.state==="connecting"?`Connecting to event stream${e}\u2026`:`Live events${e} (latest 1,000)`}select(e){this.selection={topic:e},this.changed()}closeSelection(){this.selection=null,this.changed()}suspend(){this.connection.stopEvents(),this.active=!1,this.received=!1,this.open&&(this.state="connecting",this.changed())}close(){let e=this.open;this.connection.stopEvents(),this.open=!1,this.active=!1,this.serial="",this.entries=[],this.groups.clear(),this.selection=null,this.error="",this.received=!1,e&&this.changed()}};function Ee(a){return a==="Health"?"Device information":a}var ut=class{constructor(e){this.changed=e;this.devices=new Map}state(e){let t=this.devices.get(e);return t||(t={data:{},views:{},results:new Map,reads:new Map,cacheGeneration:0,cacheLoaded:!1,warnings:new Map,warningEpoch:0,warningGenerations:new Map},this.devices.set(e,t)),t}data(e){return this.state(e).data}setData(e,t){this.state(e).data=t,this.changed()}refresh(e,t){return this.state(e).views[t]}setRefresh(e,t,i){this.state(e).views[t]=i,this.changed()}resultRefresh(e,t){return this.state(e).results.get(t)}invalidateResult(e,t){let i=this.state(e),s=`interface:${t}`,n=i.reads.get(s);n&&i.reads.set(s,{generation:n.generation+1,pending:!1});let r=i.results.get(t);r&&(r.stale=!0),this.changed()}retainResults(e,t){let i=this.state(e);for(let s of i.results.keys())t.has(s)||i.results.delete(s);for(let[s,n]of i.reads)s.startsWith("interface:")&&!t.has(s.slice(10))&&i.reads.set(s,{generation:n.generation+1,pending:!1})}pending(e,t){return this.state(e).reads.get(t)?.pending??!1}status(e,t){if(this.pending(e,`view:${t}`))return"fetching";let i=this.state(e);return(t==="Health"?i.data.health:t==="APIs"?i.data.apis:i.data.interfaces)===void 0?"unavailable":i.views[t]&&!i.views[t].stale?"fresh":"cached"}resultStatus(e,t){if(this.pending(e,`interface:${t}`))return"fetching";let i=this.state(e);if(!i.data.interfaceResults?.has(t))return"unavailable";let s=i.results.get(t);return s&&!s.stale?"fresh":"cached"}async read(e,t,i,s,n){let r=this.state(e),l=(r.reads.get(t)?.generation??0)+1;r.reads.set(t,{generation:l,pending:!0}),this.changed();let d=()=>this.devices.get(e)===r&&r.reads.get(t)?.generation===l&&n(),c=t.startsWith("view:")?t.slice(5):void 0,g=t.startsWith("interface:")?t.slice(10):void 0,u=()=>c?r.views[c]:g===void 0?void 0:r.results.get(g),m=f=>{c?r.views[c]=f:g!==void 0&&r.results.set(g,f)};try{let f=await i();d()&&(s(f),m({refreshedAt:Date.now(),stale:!1,error:"",persisted:!1}))}catch(f){d()&&m({refreshedAt:u()?.refreshedAt??null,stale:!0,error:f.message,persisted:!1})}finally{this.devices.get(e)===r&&r.reads.get(t)?.generation===l&&(r.reads.set(t,{generation:l,pending:!1}),this.changed())}}cancel(e,t){for(let[i,s]of this.devices)if(!(e!==void 0&&i!==e)){for(let[n,r]of s.reads)if(n!==t&&(s.reads.set(n,{generation:r.generation+1,pending:!1}),n.startsWith("view:"))){let l=n.slice(5);s.warningGenerations.set(l,(s.warningGenerations.get(l)??0)+1)}}this.changed()}markStale(e){this.cancel(e);for(let[t,i]of this.devices)if(!(e!==void 0&&t!==e)){for(let s of Object.values(i.views))s.stale=!0;for(let s of i.results.values())s.stale=!0;i.withheld=void 0}this.changed()}clearData(e,t=!1,i){this.cancel(e,i),this.invalidateCache(e);let s=this.state(e);s.data={},s.withheld=void 0,s.views=t&&s.views.Health?{Health:s.views.Health}:{},s.results.clear(),this.changed()}dismiss(e,t){this.cancel(e),this.invalidateCache(e);let i=this.state(e);i.withheld=t?{apis:i.data.apis??i.withheld?.apis,interfaces:i.data.interfaces??i.withheld?.interfaces,apiRefresh:i.data.apis===void 0?i.withheld?.apiRefresh:i.views.APIs,interfaceRefresh:i.data.interfaces===void 0?i.withheld?.interfaceRefresh:i.views.Interfaces}:void 0,i.data={},i.views={},i.results.clear(),this.changed()}restoreCapabilities(e){let t=this.state(e),i=t.withheld;i&&(t.data.apis===void 0&&i.apis!==void 0&&(t.data.apis=i.apis,t.views.APIs=i.apiRefresh),t.data.interfaces===void 0&&i.interfaces!==void 0&&(t.data.interfaces=i.interfaces,t.views.Interfaces=i.interfaceRefresh),t.withheld=void 0,this.changed())}remove(e){this.devices.delete(e),this.changed()}clear(){this.devices.clear(),this.changed()}retain(e){for(let t of this.devices.keys())e.has(t)||this.devices.delete(t)}invalidateCache(e){let t=this.state(e);++t.cacheGeneration,t.cacheLoad=void 0,t.cacheLoaded=!1,t.warnings.clear(),++t.warningEpoch,t.warningGenerations.clear(),this.changed()}warnings(e,t){return[...this.state(e).warnings.entries()].filter(([i])=>i==="cache"||i===t||i.startsWith(`${t}:`)).map(([,i])=>i)}async readCached(e,t,i,s=""){let n=this.state(e),r=s?`${t}:${s}`:t,l=(n.warningGenerations.get(r)??0)+1,d=n.warningEpoch;n.warningGenerations.set(r,l);let c=()=>this.devices.get(e)===n&&n.warningEpoch===d&&n.warningGenerations.get(r)===l,g=!1,u=await i(m=>{g=!0,c()&&(n.warnings.set(r,m),this.changed())});return!g&&c()&&(n.warnings.delete(r),this.changed()),u}loadCache(e,t,i,s){let n=this.state(e);if(n.cacheLoaded)return Promise.resolve();if(n.cacheLoad)return n.cacheLoad;let r=++n.cacheGeneration,l=()=>this.devices.get(e)===n&&n.cacheGeneration===r&&s(),d=!1,c=t(g=>{d=!0,l()&&(n.warnings.set("cache",g),this.changed())}).then(({views:g})=>{l()&&(n.cacheLoaded=!0,d||n.warnings.delete("cache"),i(g),this.changed())}).catch(g=>{l()&&(n.warnings.set("cache",`Saved view data is unavailable: ${g.message}`),this.changed())}).finally(()=>{l()&&(n.cacheLoad=void 0)});return n.cacheLoad=c,c}hydrate(e,t){let i=this.state(e.serial),s=i.data,n=t.health?.data,r=!s.health||!n||n.serial===e.serial&&n.firmware_version===s.health.firmware_version;return t.health&&!s.health&&(s.health={...t.health.data,target:e},i.views.Health={refreshedAt:t.health.refreshed_at,stale:!0,error:i.views.Health?.error??"",persisted:!0}),r&&t.apis&&!s.apis&&(s.apis=t.apis.data,i.views.APIs={refreshedAt:t.apis.refreshed_at,stale:!0,error:i.views.APIs?.error??"",persisted:!0}),r&&t.interfaces&&!s.interfaces&&(s.interfaces=t.interfaces.data,i.views.Interfaces={refreshedAt:t.interfaces.refreshed_at,stale:!0,error:i.views.Interfaces?.error??"",persisted:!0}),this.changed(),r}};var Ya=[{key:"admin",label:"Administrator",type:"boolean"},{key:"operator",label:"Operator",type:"boolean"},{key:"viewer",label:"Viewer",type:"boolean"},{key:"ptz",label:"PTZ access",type:"boolean"}],Ja={io_port_management:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"state",label:"Circuit state",type:"string"},{key:"normal_state",label:"Normal circuit state",type:"string"},{key:"usage",label:"Usage",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"},{key:"readonly",label:"Read-only",type:"boolean"}]},light_control:{label:"Lights",singular:"Light",empty:"No lights reported.",fields:[{key:"light_type",label:"Type",type:"string"},{key:"enabled",label:"Enabled",type:"boolean"},{key:"light_state",label:"Light state",type:"boolean",onOff:!0},{key:"number_of_leds",label:"Number of LEDs",type:"number"},{key:"automatic_intensity_mode",label:"Automatic intensity",type:"boolean"},{key:"automatic_angle_of_illumination_mode",label:"Automatic illumination angle",type:"boolean"},{key:"synchronize_day_night_mode",label:"Synchronize with day/night mode",type:"boolean"},{key:"error",label:"Error reported",type:"boolean"},{key:"error_info",label:"Error details",type:"string"}]},pir_sensor_configuration:{label:"PIR sensors",singular:"Sensor",empty:"No PIR sensors reported.",fields:[{key:"sensitivity",label:"Sensitivity",type:"number"},{key:"configurable",label:"Sensitivity configurable",type:"boolean"}]},port_cgi:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"input_trigger",label:"Input trigger condition",type:"string"},{key:"output_active",label:"Active output condition",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"}]},users:{label:"Users",singular:"User",empty:"No users reported.",idAsTitle:!0,fields:Ya},user_groups:{label:"Current account",singular:"User",empty:"No current account reported.",idAsTitle:!0,keyIsNotId:!0,fields:Ya}};function Le(a){return a!==null&&typeof a=="object"&&!Array.isArray(a)}function Za(a,e){return a==null||a===""?"Not reported":typeof a=="boolean"?e.onOff?a?"On":"Off":a?"Yes":"No":String(a)}function Qa(a,e,t,i){let s=Object.hasOwn(Ja,a)?Ja[a]:void 0;if(!s)return null;if(!Le(e))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;let n=[],r={id:"string"};s.named&&(r.name="string");for(let{key:d,type:c}of s.fields)r[d]=c;for(let[d,c]of Object.entries(e)){if(!Le(c)||typeof c.id!="string"||!s.keyIsNotId&&c.id!==d||Object.entries(c).some(([g,u])=>g==="port_settings"&&a==="port_cgi"?!Le(u)||Object.values(u).some(m=>typeof m!="string"):!Object.hasOwn(r,g)||u!==null&&(typeof u!==r[g]||typeof u=="number"&&!Number.isFinite(u))))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;n.push([d,c])}if(!n.length)return o`<p>${s.empty}</p>`;let l=(d,c)=>s.idAsTitle&&typeof c.id=="string"&&c.id?c.id:s.named&&typeof c.name=="string"&&c.name?c.name:`${s.singular} ${d}`;return o`
    <h3>${s.label}</h3>
    <ul class="interface-item-list" role="list" aria-label=${s.label}>
      ${_(n,([d,c])=>l(d,c)).map(([d,c])=>{let g=c.sensitivity,u=o`<dl>
            ${s.idAsTitle?null:o`<dt>ID</dt>
                    <dd>${d}</dd>`}
            ${s.fields.map(f=>o`
                <dt>${f.label}</dt>
                <dd>
                  ${a==="pir_sensor_configuration"&&f.key==="sensitivity"&&typeof g=="number"?ke(g):Za(c[f.key],f)}
                </dd>
              `)}
            ${a==="port_cgi"&&Le(c.port_settings)?_e.filter(f=>!["direction","input_trigger","output_active"].includes(f.key)&&Object.hasOwn(c.port_settings,f.key)).map(f=>o`<dt>${f.label}</dt>
                          <dd>
                            ${Za(c.port_settings[f.key],{...f,type:"string"})}
                          </dd>`):null}
          </dl>`,m=a==="io_port_management"&&typeof c.direction=="string"&&typeof c.name=="string"&&typeof c.normal_state=="string"&&typeof c.state=="string"&&typeof c.usage=="string"&&typeof c.configurable=="boolean"&&typeof c.readonly=="boolean"?{direction:c.direction,name:c.name,normal_state:c.normal_state,state:c.state,usage:c.usage,configurable:c.configurable,readonly:c.readonly}:void 0;if(i&&(m||a==="port_cgi"&&typeof c.configurable=="boolean"&&(c.port_settings===void 0||Le(c.port_settings))&&Object.entries(c.port_settings??{}).every(([f,h])=>_e.some(w=>w.key===f)&&typeof h=="string")&&/^(0|[1-9]\d*)$/.test(d))){let f=m?{name:m.name,usage:m.usage,direction:m.direction,normal_state:m.normal_state}:c.port_settings??{},h=(m?Jt:_e).filter(({key:C})=>Object.hasOwn(f,C)&&(m||c.configurable||C!=="direction"&&C!=="usage")),w=c.direction==="output",$=m?["open","closed"].includes(m.state)&&["open","closed"].includes(m.normal_state)?m.state!==m.normal_state:void 0:i.states?.[d],A=i.enabled&&!m?.readonly;if(!h.length&&!w)return o`<li>
                <h4>${l(d,c)}</h4>
                ${u}
              </li>`;let b=i.edit?.id===d?i.edit:null,k=b?Zt(b):!0;return o`<li class="pir-item">
              <div class="pir-values">
                <div class="pir-header">
                  <h4>${l(d,c)}</h4>
                  <div class="port-actions">
                    ${w?o`<label class="port-toggle">
                            <input
                              type="checkbox"
                              role="switch"
                              .checked=${$===!0}
                              ?disabled=${!A||!!i.edit||typeof $!="boolean"}
                              @change=${C=>{let D=C.currentTarget,wt=$;D.checked=wt===!0,typeof wt=="boolean"&&(m?i.toggleManaged(d,m):i.toggle(d,wt))}}
                            />
                            ${typeof $=="boolean"?"Output active":"Output state unavailable"}
                          </label>`:null}
                    ${!b&&h.length?o`<axis-button
                            data-port-edit=${d}
                            ?disabled=${!A||!!i.edit}
                            @click=${()=>i.start(d,c.configurable===!0,f,m)}
                            >Edit configuration</axis-button
                          >`:null}
                  </div>
                </div>
                ${u}
              </div>
              ${b?o`<section
                      class="pir-controls"
                      aria-label=${`Port ${d} configuration controls`}
                    >
                      <h4>Configure port</h4>
                      ${m?o`<p>Changing direction or normal circuit state cancels a running sequence. Changing an output's normal state may also change its circuit.</p>`:null}
                      ${h.map(C=>C.options?o`<label
                              >${C.label}
                              <select
                                data-port-field
                                ?disabled=${!A||m&&C.key==="direction"&&!m.configurable}
                                @change=${D=>i.change(C.key,D.target.value)}
                              >
                                ${C.options.includes(b.values[C.key])?null:o`<option
                                        value=${b.values[C.key]}
                                        selected
                                      >
                                        ${b.values[C.key]}
                                      </option>`}
                                ${C.options.map(D=>o`<option value=${D} ?selected=${D===b.values[C.key]}>${D}</option>`)}
                              </select>
                            </label>`:o`<label
                              >${C.label}
                              <input
                                data-port-field
                                type="text"
                                inputmode=${"integer"in C&&C.integer?"numeric":"text"}
                                .value=${b.values[C.key]}
                                ?disabled=${!A}
                                aria-invalid=${"integer"in C&&C.integer&&!/^-?\d+$/.test(b.values[C.key])}
                                @input=${D=>i.change(C.key,D.target.value)}
                              />
                            </label>`)}
                      ${k?null:o`<p class="error" role="alert">Enter valid port settings.</p>`}
                      <div class="pir-actions">
                        <axis-button
                          ?disabled=${!A||!k||!Object.keys(pt(b)).length}
                          @click=${i.save}
                          >Save configuration</axis-button
                        >
                        <axis-button ?disabled=${!A} @click=${i.cancel}
                          >Cancel</axis-button
                        >
                      </div>
                    </section>`:null}
            </li>`}if(a==="pir_sensor_configuration"&&t&&c.configurable===!0&&typeof g=="number"&&g>=0&&g<=1&&Number.isSafeInteger(Number(d))&&String(Number(d))===d){let f=t.edit?.id===d?t.edit:null,h=Number(f?.value),w=!!f?.value.trim()&&Number.isFinite(h)&&h>=0&&h<=1;return o`<li class="pir-item">
              <div class="pir-values">
                <div class="pir-header">
                  <h4>${l(d,c)}</h4>
                  ${f?null:o`<axis-button
                          data-pir-edit=${d}
                          ?disabled=${!t.enabled||!!t.edit}
                          @click=${()=>t.start(d,g)}
                          >Edit sensitivity</axis-button
                        >`}
                </div>
                ${u}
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
                          ?disabled=${!t.enabled}
                          @input=${$=>t.change($.target.value)}
                        />
                      </label>
                      <label class="pir-control-value">
                        Value
                        <input
                          type="text"
                          inputmode="decimal"
                          .value=${f.value}
                          ?disabled=${!t.enabled}
                          aria-invalid=${!w}
                          @input=${$=>{let A=$.target,b=/^[+-]?\d*\.\d{3,}(?:e[+-]?\d+)?$/i.test(A.value)&&Number.isFinite(Number(A.value));b&&(A.value=ke(Number(A.value))),t.change(A.value,b)}}
                        />
                      </label>
                      ${w?null:o`<p class="error" role="alert">Enter a sensitivity from 0 to 1.</p>`}
                      <div class="pir-actions">
                        <axis-button
                          ?disabled=${!t.enabled||!w||h===Number(ke(f.previous))}
                          @click=${t.save}
                          >Save sensitivity</axis-button
                        >
                        <axis-button
                          ?disabled=${!t.enabled}
                          @click=${t.cancel}
                          >Cancel</axis-button
                        >
                      </div>
                    </section>`:null}
            </li>`}return o`<li>
            <h4>${l(d,c)}</h4>
            ${u}
          </li>`})}
    </ul>
  `}var is=x`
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
`;function W(a){let e=a.indexOf("tnsaxis:"),t=a.indexOf("tns1:"),i=r=>r.replace(/\b(?:tnsaxis|tns1):/g,"").replace(/([A-Z]+)([A-Z][a-z])/g,"$1 $2").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/\//g," ").replace(/\s+/g," ").trim(),s=i(e>=0?a.slice(e+8):t>=0?a.slice(t+5):a),n=e>=0&&t>=0?i(a.slice(t+5,e>t?e:void 0)):"";return{title:s||a,subtitle:n}}function on(a,e,t,i,s,n){if(!a||typeof a!="object"||Array.isArray(a))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;let r=Object.entries(a);if(!r.length)return o`<p>No event instances reported.</p>`;let l=s.trim().toLocaleLowerCase(),d=r.filter(([c,g])=>{let{title:u,subtitle:m}=W(c),f=es(g);return[c,u,m,f].some(h=>h.toLocaleLowerCase().includes(l))});return o`
    <p>Select a topic to see its event definition.</p>
    <label class="event-search">
      Search events
      <input
        type="search"
        .value=${s}
        @input=${c=>n(c.target.value)}
      />
    </label>
    ${d.length===0?o`<p>No matching event topics.</p>`:p}
    <axis-button-list
      .eventContext=${i}
      .label=${"Event topics"}
      .items=${_(d,([c])=>W(c).title).map(([c,g])=>{let{title:u,subtitle:m}=W(c),f=es(g);return o`<li>
          <axis-button
            data-event-topic=${c}
            .pressed=${t===c}
            @click=${()=>e(c)}
            ><span class="application-info">
              <span>${u}</span>
              ${m?o`<span class="application-meta">${m}</span>`:p}
              ${f?o`<span class="application-meta">${f}</span>`:p}
            </span></axis-button
          >
        </li>`})}
    ></axis-button-list>
  `}function gt(a){return!!a&&typeof a=="object"&&!Array.isArray(a)&&"api_id"in a&&typeof a.api_id=="string"&&"major_version"in a&&typeof a.major_version=="string"}function ln(a,e,t,i,s,n,r,l){let d=a&&typeof a=="object"&&!Array.isArray(a)?a:null,c=d?Object.entries(d):[],g=c.flatMap(([f,h])=>gt(h)?[{id:f,api:h}]:[]),u=i.trim().toLocaleLowerCase(),m=g.filter(({api:f})=>[f.api_id,ee(f.api_id),f.major_version,f.version,f.state].some(h=>typeof h=="string"&&h.toLocaleLowerCase().includes(u)));return o`
    <p>Select an API to see its discovery details.</p>
    ${g.length?o`<label class="configuration-search">
            Search APIs
            <input
              type="search"
              .value=${i}
              @input=${f=>r(f.target.value)}
            />
          </label>`:p}
    ${!d||g.length!==c.length?o`<p>
            Some API data could not be displayed; inspect the raw data.
          </p>`:p}
    ${d&&!c.length?o`<p>No Device Configuration APIs reported.</p>`:p}
    ${g.length&&!m.length?o`<p>No matching APIs.</p>`:p}
    ${m.length?o`<axis-button-list
            .eventContext=${l}
            .label=${"Device Configuration APIs"}
            .items=${_(m,({api:f})=>ee(f.api_id)).map(({id:f,api:h})=>o`<li>
                  <axis-button
                    data-configuration-api=${f}
                    .pressed=${e===f}
                    @click=${()=>s(f)}
                  >
                    <span class="application-info">
                      <span>${ee(h.api_id)}</span>
                      <span class="application-meta">
                        ${h.major_version}${typeof h.version=="string"&&h.version?` \xB7 ${h.version}`:""}${typeof h.state=="string"&&h.state?` \xB7 ${h.state}`:""}
                      </span>
                    </span>
                  </axis-button>
                </li>`)}
          ></axis-button-list>`:p}
    <div class="actions">
      <axis-button .expanded=${t} @click=${n}
        >${t?"Hide raw data":"Show raw data"}</axis-button
      >
    </div>
    ${t?o`<p>Raw library result; sensitive fields may be omitted.</p>
            <pre>${JSON.stringify(a,null,2)}</pre>`:p}
  `}function cn(a,e,t,i,s,n){let r=[["API ID","api_id"],["Major version","major_version"],["Version","version"],["State","state"],["REST API","rest_api","rest_api"],["Documentation","doc","doc"],["Model","model","model"],["OpenAPI","rest_openapi","rest_openapi"]];return o`
    <p>
      Discovery details from the last catalog read. Fetching checks the device's
      current advertised paths.
    </p>
    <dl>
      ${r.map(([l,d,c])=>o`<dt>${l}</dt>
            <dd>
              ${typeof a[d]=="string"&&a[d]?a[d]:"Not reported"}
              ${c&&typeof a[d]=="string"&&a[d]?o`<div>
                      <axis-button
                        ?disabled=${!i}
                        .busy=${s?.pending&&s.kind===c}
                        @click=${()=>n(c)}
                        >Fetch ${l}</axis-button
                      >
                    </div>`:p}
            </dd>`)}
    </dl>
    ${s?o`<section aria-label="Fetched resource">
            <h3>${r.find(([,,l])=>l===s.kind)?.[0]}</h3>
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
      <axis-button .expanded=${e} @click=${t}
        >${e?"Hide raw data":"Show raw data"}</axis-button
      >
    </div>
    ${e?o`<p>Raw library result; sensitive fields may be omitted.</p>
            <pre>${JSON.stringify(a,null,2)}</pre>`:p}
  `}function es(a){return a&&typeof a=="object"&&"name"in a&&typeof a.name=="string"?a.name:""}function ts(a,e){return e==null?o`<section>
      <h3>${a}</h3>
      <p>Not reported.</p>
    </section>`:typeof e!="object"||!("items"in e)||!Array.isArray(e.items)?o`<section>
      <h3>${a}</h3>
      <p>Unexpected format; see the raw event definition.</p>
    </section>`:e.items.length?o`
    <section>
      <h3>${a}</h3>
      <ul class="event-items">
        ${e.items.map(t=>{if(!t||typeof t!="object"||Array.isArray(t))return o`<li>
              Unexpected item format; see the raw event definition.
            </li>`;let i=Object.fromEntries(Object.entries(t)),s=r=>typeof r=="string"&&r?r:"Not reported",n=i.values;return o`<li>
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
    </section>`}function dn(a){if(!a||typeof a!="object"||Array.isArray(a))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;let e=Object.fromEntries(Object.entries(a)),t=s=>typeof s=="string"&&s?s:"Not reported",i=s=>typeof s=="boolean"?s?"Yes":"No":"Not reported";return o`
    <div class="event-badges" aria-label="Event status">
      <span class="event-badge">Available: ${i(e.is_available)}</span>
      <span class="event-badge">Stateful: ${i(e.stateful)}</span>
      <span class="event-badge">Stateless: ${i(e.stateless)}</span>
    </div>
    <dl>
      <dt>Name</dt>
      <dd>${t(e.name)}</dd>
      <dt>Topic</dt>
      <dd>${t(e.topic)}</dd>
      <dt>Topic filter</dt>
      <dd>${t(e.topic_filter)}</dd>
      <dt>Application data</dt>
      <dd>${i(e.is_application_data)}</dd>
    </dl>
    ${ts("Sources",e.source)}
    ${ts("Data",e.data)}
    <details>
      <summary>Raw event definition</summary>
      <pre>${JSON.stringify(a,null,2)}</pre>
    </details>
  `}function pn(a){if(!a||typeof a!="object"||Array.isArray(a))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;let e=Object.entries(a);if(e.some(([n,r])=>{let l=n.startsWith("Sensor.");if(!l&&!/^(Heater|Fan)\./.test(n)||!r||typeof r!="object"||Array.isArray(r))return!0;let d=l?{id:"string",name:"string",celsius:"number",fahrenheit:"number"}:{id:"string",status:"string",status_raw:"string",intensity:"number",time_until_stop:"number"};return Object.entries(r).some(([c,g])=>!Object.hasOwn(d,c)||g!==null&&typeof g!==d[c])}))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;if(!e.length)return o`<p>No temperature devices reported.</p>`;let t=[["Sensor","Sensors"],["Heater","Heaters"],["Fan","Fans"]],i=n=>typeof n=="string"&&n?n:"Not reported",s=(n,r)=>typeof n=="number"&&Number.isFinite(n)?`${n} ${r}`:"Not reported";return o`${t.map(([n,r])=>{let l=_(e.filter(([d])=>d.startsWith(`${n}.`)),([d,c])=>n==="Sensor"&&c&&typeof c=="object"&&"name"in c&&typeof c.name=="string"&&c.name?c.name:d);return l.length?o`
      <section>
        <h3>${r}</h3>
        <ul class="interface-item-list" role="list" aria-label=${r}>
          ${l.map(([d,c])=>{let g=c;return o`<li>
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
    `:p})}`}function hn(a){try{let e=new URL(a);if((e.protocol==="https:"||e.protocol==="http:")&&!e.username&&!e.password)return e}catch{return null}return null}var ft=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i}renderMdnsSd(e,t,i){let s=Yt(i);if(!s)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let n=this.interfaces.state,r=n.mdnsEdit?.serial===e.serial?n.mdnsEdit:null,l=r&&!n.mdnsPending&&(s.enabled!==r.previous.enabled||s.friendly_name!==r.previous.friendly_name),d=t&&!n.mdnsPending&&!n.mdnsScanPending&&!n.mdnsScanConfirming&&!r?.conflict&&!l&&this.views.resultStatus(e.serial,"device_configuration.mdnssd")==="fresh",c=Number(n.mdnsScanSeconds),g=/^\d+$/.test(n.mdnsScanSeconds)&&c>=1&&c<=15;return o`
      <p>
        Settings from the last interface read. Changes are not sent until saved.
      </p>
      <label>
        <input
          type="checkbox"
          data-mdns-field="enabled"
          .checked=${r&&r.values.enabled!==r.previous.enabled?r.values.enabled:s.enabled}
          ?disabled=${!d}
          @change=${u=>this.interfaces.changeMdns(e.serial,s,{field:"enabled",value:u.target.checked})}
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
          @input=${u=>this.interfaces.changeMdns(e.serial,s,{field:"friendly_name",value:u.target.value})}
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
      ${l&&!r?.conflict?o`<p class="error" role="alert">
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
            @input=${u=>this.interfaces.update({mdnsScanServices:u.target.value})}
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
            @input=${u=>this.interfaces.update({mdnsScanSeconds:u.target.value})}
          />
        </label>
        ${g?p:o`<p>Enter a whole number from 1 to 15 seconds.</p>`}
        ${n.mdnsScanConfirming?o`<p>
                  Confirm a ${c}-second scan for
                  ${n.mdnsScanServices.trim()||"an empty service list"}.
                </p>
                <div class="actions">
                  <axis-button
                    ?disabled=${!t||n.mdnsScanPending}
                    @click=${()=>this.interfaces.scanMdns(e.serial)}
                    >Confirm scan</axis-button
                  >
                  <axis-button
                    @click=${()=>this.interfaces.update({mdnsScanConfirming:!1})}
                    >Cancel scan</axis-button
                  >
                </div>`:o`<axis-button
                ?disabled=${!t||n.mdnsPending||n.mdnsScanPending||!!r||!g}
                @click=${()=>this.interfaces.update({mdnsScanConfirming:!0,mdnsScanError:""})}
                >Review scan</axis-button
              >`}
        ${n.mdnsScanPending?o`<p role="status">
                ${n.mdnsScanSerial===e.serial?"The device is scanning\u2026":"A scan on another device is still running\u2026"}
              </p>`:p}
        ${n.mdnsScanError?o`<p class="error" role="alert">${n.mdnsScanError}</p>`:p}
        ${n.mdnsScanResults?n.mdnsScanResults.length?o`<ul>
                  ${n.mdnsScanResults.map(u=>o`<li>
                        <h4>
                          ${u.friendly_name||u.hostname||"Unnamed device"}
                        </h4>
                        <dl>
                          <dt>Friendly name</dt>
                          <dd>${u.friendly_name}</dd>
                          <dt>Hostname</dt>
                          <dd>${u.hostname}</dd>
                          <dt>Interface</dt>
                          <dd>${u.interface}</dd>
                          <dt>IPv4 addresses</dt>
                          <dd>${u.ipv4_address.join(", ")||"None"}</dd>
                          <dt>IPv6 addresses</dt>
                          <dd>${u.ipv6_address.join(", ")||"None"}</dd>
                        </dl>
                        <h5>Services</h5>
                        ${u.device_services.length?o`<ul>
                                ${u.device_services.map(m=>o`<li>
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
    `}renderFirmware(e,t,i){if(!Ae(i))return o`<p class="error" role="alert">
        Invalid firmware status response.
      </p>`;let s=this.interfaces.state,n=i.status,r=n.active_firmware_part===null,l=t&&!s.firmwarePending&&this.views.resultStatus(e.serial,"firmware_management")==="fresh",d=(c,g,u)=>o`<axis-button
        ?disabled=${!l||!u}
        @click=${()=>this.interfaces.update({firmwareConfirm:g,firmwareMessage:""})}
        >${c}</axis-button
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
      ${nt(this.host.online,e.serial,t)}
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
        ?disabled=${!l||n.is_committed===!1}
        @click=${this.interfaces.openFirmwareUpgrade}
        >Upgrade firmware</axis-button
      >
      ${n.is_committed===!1?o`<p>Commit the active firmware before upgrading.</p>`:p}
      ${s.firmwareConfirm&&s.firmwareConfirm!=="upgrade"?o`
              <p role="alert">
                Confirm ${s.firmwareConfirm.replace("_"," ")} for
                ${M(e)} (${e.serial}).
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
                        @change=${c=>this.interfaces.update({firmwareMode:c.currentTarget.value==="hard"?"hard":"soft"})}
                      >
                        <option value="soft">Soft</option>
                        <option value="hard">Hard</option>
                      </select></label
                    >`:p}
              <axis-button
                variant="brand"
                .busy=${s.firmwarePending}
                ?disabled=${!l}
                @click=${()=>this.interfaces.firmwareWrite(e.serial)}
                >Confirm</axis-button
              >
              <axis-button
                ?disabled=${s.firmwarePending}
                @click=${()=>this.interfaces.update({firmwareConfirm:null})}
                >Cancel</axis-button
              >
            `:p}
    `}renderFirmwareUpgrade(e,t){let i=this.interfaces.state,s=this.views.data(e.serial).interfaceResults?.get("firmware_management"),n=Ae(s)&&s.status.active_firmware_part===null,r=t&&!i.firmwarePending&&Ae(s)&&s.status.is_committed!==!1&&this.views.resultStatus(e.serial,"firmware_management")==="fresh";return o`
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
            (1 GiB) for ${M(e)} (${e.serial}). Administrator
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
          ${this.interfaces.firmwareMatches(e.serial).length?this.interfaces.firmwareMatches(e.serial).map(({image:l,reason:d,comparison:c})=>o`
                      <axis-button
                        ?disabled=${!r}
                        @click=${()=>this.interfaces.update({firmwareImage:l,firmwareFile:null,firmwareFileError:""})}
                        >Select ${l.filename} —
                        ${l.version||"unknown version"} (${d} hint;
                        ${c==="newer"?"newer than last known":"version comparison unknown"})</axis-button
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
            @dragover=${l=>{l.preventDefault(),r&&l.dataTransfer?.types.includes("Files")&&(l.dataTransfer.dropEffect="copy",this.interfaces.update({firmwareDragging:!0}))}}
            @dragleave=${l=>{(!(l.relatedTarget instanceof Node)||!l.currentTarget.contains(l.relatedTarget))&&this.interfaces.update({firmwareDragging:!1})}}
            @drop=${l=>{if(l.preventDefault(),this.interfaces.update({firmwareDragging:!1}),!!r){if(!l.dataTransfer?.files.length){this.interfaces.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Drop one firmware file."});return}this.interfaces.selectFirmwareFile(l.dataTransfer.files)}}}
          >
            <p>Drag and drop a firmware file here</p>
            <span>or</span>
            <axis-button
              class="firmware-choose-file"
              ?disabled=${!r}
              @click=${l=>l.currentTarget.closest("axis-dialog")?.querySelector(".firmware-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="firmware-file"
              type="file"
              accept=".bin"
              hidden
              ?disabled=${!r}
              @change=${l=>{let d=l.currentTarget;this.interfaces.selectFirmwareFile(d.files),d.value=""}}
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
              @change=${l=>{let d=l.currentTarget.value;(d==="none"||d==="soft"||d==="hard")&&this.interfaces.update({firmwareMode:d})}}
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
                      @change=${l=>{let d=l.currentTarget.value;(d==="default"||d==="never"||d==="boot"||d==="started")&&this.interfaces.update({firmwareCommit:d})}}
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
                      @input=${l=>this.interfaces.update({firmwareRollback:l.currentTarget.value,firmwareFileError:""})}
                    />
                  </label>`}
          ${i.firmwareFileError?o`<p class="error" role="alert">${i.firmwareFileError}</p>`:p}
          ${i.firmwarePending?o`<p role="status">Uploading firmware and requesting upgrade…</p>`:p}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${i.firmwarePending}
              ?disabled=${!r||!i.firmwareFile&&!i.firmwareImage}
              @click=${()=>{this.interfaces.update({firmwareConfirm:"upgrade"}),this.interfaces.firmwareWrite(e.serial)}}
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
    `}renderInterfaceDialog(e,t){let i=this.interfaces.state.selected,s=this.views.data(e.serial).interfaces?.find(b=>b.name===i),n=i?dt(i,s?.configuration_api_id).title:"",r=i?this.views.pending(e.serial,this.interfaces.readKey(i)):!1,l=i?this.views.resultRefresh(e.serial,i)?.error:"",d=this.views.data(e.serial).interfaceResults,c=this.interfaces.state.eventTopic,g=d?.get("event_instances"),u=c!==null&&g!==null&&typeof g=="object"&&!Array.isArray(g)&&Object.hasOwn(g,c),m=u?Object.entries(g).find(([b])=>b===c)?.[1]:void 0,f=c!==null?W(c):null,h=this.interfaces.state.configurationApi,w=d?.get("device_configuration"),$=h!==null&&w&&typeof w=="object"&&!Array.isArray(w)?Object.entries(w).find(([b])=>b===h)?.[1]:void 0,A=gt($)?$:null;return o`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${i?`Interface: ${n}`:"Interface details"}
        .covered=${c!==null&&i==="event_instances"||h!==null&&i==="device_configuration"||this.interfaces.state.firmwareUpgradeOpen&&i==="firmware_management"}
        .autofocusClose=${!0}
        .closeDisabled=${this.interfaces.state.firmwarePending}
        @axis-close=${this.interfaces.close}
        @axis-cancel=${this.interfaces.close}
        .extraControls=${o`
          <axis-button
            .busy=${r}
            ?disabled=${!t||r||!i||this.interfaces.state.mdnsPending||this.interfaces.state.mdnsScanPending||this.interfaces.state.pirPending||this.interfaces.state.portPending||this.interfaces.state.firmwarePending}
            @click=${()=>i&&this.interfaces.show(e.serial,i,!0)}
            >Refresh interface</axis-button
          >
        `}
        .content=${o`
          <p>
            ${i==="firmware_management"?"Read and manage the device firmware.":i==="event_instances"?"Read-only event definitions, not live events.":i==="device_configuration.mdnssd"?"View and configure mDNS-SD settings.":i==="pir_sensor_configuration"?"View and configure PIR sensor sensitivity.":i==="port_cgi"||i==="io_port_management"?"Configure I/O ports and control outputs. Output state is shown as last read; refresh to check for external changes.":"Read-only device interface data."}
          </p>
          ${i==="device_configuration.mdnssd"&&this.interfaces.state.mdnsMessage?o`<p
                  class=${this.interfaces.state.mdnsFailed?"error":""}
                  role=${this.interfaces.state.mdnsFailed?"alert":"status"}
                >
                  ${this.interfaces.state.mdnsMessage}
                </p>`:p}
          ${i==="firmware_management"&&this.interfaces.state.firmwareMessage?o`<p
                  class=${this.interfaces.state.firmwareFailed?"error":""}
                  role=${this.interfaces.state.firmwareFailed?"alert":"status"}
                >
                  ${this.interfaces.state.firmwareMessage}
                </p>`:p}
          ${i==="pir_sensor_configuration"&&this.interfaces.state.pirMessage?o`<p
                  class=${this.interfaces.state.pirFailed?"error":""}
                  role=${this.interfaces.state.pirFailed?"alert":"status"}
                >
                  ${this.interfaces.state.pirMessage}
                </p>`:p}
          ${i==="port_cgi"&&this.views.data(e.serial).portStateError?o`<p class="error" role="alert">
                  Could not read output states:
                  ${this.views.data(e.serial).portStateError}
                </p>`:p}
          ${(i==="port_cgi"||i==="io_port_management")&&this.interfaces.state.portMessage?o`<p
                  class=${this.interfaces.state.portFailed?"error":""}
                  role=${this.interfaces.state.portFailed?"alert":"status"}
                >
                  ${this.interfaces.state.portMessage}
                </p>`:p}
          ${r&&!(i&&d?.has(i))?o`<p role="status">Reading interface…</p>`:p}
          ${l?o`<p class="error" role="alert">${l}</p>
                  <axis-button
                    ?disabled=${!t||r}
                    @click=${()=>i&&this.interfaces.show(e.serial,i,!0)}
                    >Retry ${n}</axis-button
                  >`:p}
          ${i==="device_configuration"&&d?.has(i)?ln(d.get(i),h,this.interfaces.state.configurationRaw,this.interfaces.state.configurationSearch,this.interfaces.openConfigurationApi,()=>this.interfaces.update({configurationRaw:!this.interfaces.state.configurationRaw}),b=>this.interfaces.update({configurationSearch:b}),this.host.eventContext):p}
          ${i&&i!=="device_configuration"&&d?.has(i)?i==="firmware_management"?this.renderFirmware(e,t,d.get(i)):i==="device_configuration.mdnssd"?this.renderMdnsSd(e,t,d.get(i)):i==="temperature_control"?pn(d.get(i)):i==="event_instances"?on(d.get(i),this.interfaces.openEvent,c,this.host.eventContext,this.interfaces.state.eventSearch,b=>this.interfaces.update({eventSearch:b})):Qa(i,d.get(i),i==="pir_sensor_configuration"?{enabled:t&&!r&&!this.interfaces.state.pirPending&&this.views.resultStatus(e.serial,i)==="fresh",edit:this.interfaces.state.pirEdit?.serial===e.serial?this.interfaces.state.pirEdit:null,start:(b,k)=>this.interfaces.editPir(e.serial,b,k),change:(b,k)=>this.interfaces.changePir(b,k),save:()=>{this.interfaces.savePir()},cancel:()=>this.interfaces.cancelPir()}:void 0,i==="port_cgi"||i==="io_port_management"?{states:this.views.data(e.serial).portStates,enabled:t&&!r&&!this.interfaces.state.portPending&&this.views.resultStatus(e.serial,i)==="fresh",edit:this.interfaces.state.portEdit?.serial===e.serial?this.interfaces.state.portEdit:null,start:(b,k,C,D)=>this.interfaces.editPort(e.serial,b,k,C,D),change:(b,k)=>this.interfaces.changePort(b,k),save:()=>{this.interfaces.savePort()},cancel:()=>this.interfaces.cancelPort(),toggle:(b,k)=>{this.interfaces.togglePort(e.serial,b,k)},toggleManaged:(b,k)=>{this.interfaces.toggleManagedPort(e.serial,b,k)}}:void 0)??o`<pre>
${JSON.stringify(d.get(i),null,2)}</pre>`:p}
        `}
      ></axis-dialog>
      <axis-dialog
        class="configuration-api-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"configuration-api-details-dialog"}
        .heading=${A?`API: ${ee(A.api_id)} (${A.major_version})`:"API details"}
        .autofocusClose=${!0}
        @axis-close=${this.interfaces.closeConfigurationApi}
        @axis-cancel=${this.interfaces.closeConfigurationApi}
        .content=${A?cn(A,this.interfaces.state.configurationApiRaw,()=>this.interfaces.update({configurationApiRaw:!this.interfaces.state.configurationApiRaw}),t,this.interfaces.state.configurationResource,b=>{this.interfaces.readConfigurationResource(e.serial,A.api_id,A.major_version,b)}):o`<p>This API is no longer reported.</p>`}
      ></axis-dialog>
      ${this.renderFirmwareUpgrade(e,t)}
      <axis-dialog
        class="event-instance-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-instance-details-dialog"}
        .heading=${f?`Event: ${f.title}`:"Event details"}
        .extraHeader=${f?.subtitle?o`<p class="application-meta">${f.subtitle}</p>`:p}
        .autofocusClose=${!0}
        @axis-close=${this.interfaces.closeEvent}
        @axis-cancel=${this.interfaces.closeEvent}
        .content=${u?o`<p>Read-only event definition, not a live event.</p>
                ${dn(m)}`:o`<p>This event is no longer reported.</p>`}
      ></axis-dialog>
    `}renderSavedView(e,t){if(this.host.state.deviceView==="Health"){let h=this.views.refresh(e.serial,"Health")?.error;return o`
        ${h?o`<p class="error" role="alert">${h}</p>
                <axis-button
                  ?disabled=${!t||this.host.state.loading==="view"}
                  @click=${()=>this.host.showView(e.serial,"Health",!0)}
                  >Retry device information</axis-button
                >`:p}
        <axis-device-health
          .device=${e}
          .health=${this.views.data(e.serial).health??null}
          .loading=${this.host.state.loading==="view"}
        ></axis-device-health>
      `}let{apis:i,interfaces:s}=this.views.data(e.serial),n=i?.some(h=>h.id==="device-config"),r=this.views.data(e.serial).interfaceResults?.get("device_configuration"),l=n&&r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r):[],d=this.views.resultRefresh(e.serial,"device_configuration")?.error,c=[...this.interfaces.state.showDiscoveryApis?(i??[]).map(h=>({source:"discovery",name:h.name||h.id,api:h})):[],...this.interfaces.state.showConfigurationApis?l.flatMap(([h,w])=>gt(w)?[{source:"configuration",name:ee(w.api_id),id:h,api:w}]:[]):[]],g=_(s??[],h=>dt(h.name,h.configuration_api_id).title),u=g.filter(h=>h.supported||h.availability==="unknown"||h.name==="firmware_management"),m=g.filter(h=>!h.supported&&h.availability!=="unknown"&&h.name!=="firmware_management"),f=h=>{let w=dt(h.name,h.configuration_api_id),$=ct(h.name),A=h.availability==="unknown",b=A?h.discovery_error==="authentication"?"Availability unknown; authentication required":h.discovery_error==="permission"?"Availability unknown; discovery permission denied":"Availability unknown":h.supported?"Supported":"Unsupported",k=[h.name==="firmware_management"&&!h.supported?"Legacy upgrades available; modern firmware controls are not advertised.":w.source?[w.description,w.source,h.api_version?`v${h.api_version}`:"",b,`API: ${h.configuration_api_id||h.api_id||"Not reported"}`].filter(Boolean).join(" \xB7 "):`${b} \u2014 API: ${h.api_id||"Not reported"} \u2014 Version ${h.api_version||"Unknown"}`,`${h.initialized?"Initialized":"Not initialized"} \u2014 ${h.items??"Unknown"} items \u2014 ${A?"Advertisement unknown":h.listed?"Advertised":"Not advertised"}`,`${$?`Opens ${Ee($)}`:h.name==="firmware_management"?"Opens firmware upgrades":h.name==="io_port_management"?"Opens port controls":h.name==="device_configuration.mdnssd"?"Opens mDNS-SD settings":"Opens read-only details"} \u2014 ${h.probe_attempted?h.probe_succeeded?"Probe succeeded":"Probe failed":"Not probed"}`];return o`<li>
        <axis-button
          data-interface=${h.name}
          aria-label=${w.title}
          title=${k.join(". ")}
          class=${h.name==="applications"?"application-trigger":h.name==="api_discovery"?"api-trigger":""}
          .pressed=${this.interfaces.state.selected===h.name}
          .busy=${this.views.pending(e.serial,this.interfaces.readKey(h.name))}
          ?disabled=${!t||!h.supported&&!A&&h.name!=="firmware_management"||this.interfaces.state.restartPending}
          @click=${()=>this.interfaces.show(e.serial,h.name)}
        >
          <span class="application-info">
            <span class="view-label">
              ${w.title}
              ${$?p:o`<axis-view-status
                      aria-hidden="true"
                      .state=${this.views.resultStatus(e.serial,h.name)}
                      .refreshedAt=${this.views.resultRefresh(e.serial,h.name)?.refreshedAt??null}
                    ></axis-view-status>`}
            </span>
            ${k.map(C=>o`<span class="application-meta">${C}</span>`)}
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
                      @change=${h=>this.interfaces.update({showDiscoveryApis:h.target.checked})}
                    />
                    API Discovery</label
                  >
                  <label
                    ><input
                      type="checkbox"
                      .checked=${this.interfaces.state.showConfigurationApis}
                      @change=${h=>this.interfaces.update({showConfigurationApis:h.target.checked})}
                    />
                    Device Configuration</label
                  >
                </div>
              </div>`:o`<h3>${this.host.state.deviceView}</h3>`}
        ${this.host.state.deviceView==="APIs"&&this.views.refresh(e.serial,"APIs")?.error?o`<p class="error" role="alert">
                  ${this.views.refresh(e.serial,"APIs")?.error}
                </p>
                <axis-button
                  ?disabled=${!t||this.host.state.loading==="view"}
                  @click=${()=>this.host.showView(e.serial,"APIs",!0)}
                  >Retry APIs</axis-button
                >`:p}
        ${this.host.state.deviceView==="APIs"&&i?.length===0?o`<p>No APIs reported by the device.</p>`:p}
        ${this.host.state.deviceView==="APIs"&&!this.interfaces.state.showDiscoveryApis&&!this.interfaces.state.showConfigurationApis?o`<p>Enable a source to see its APIs.</p>`:p}
        ${this.host.state.deviceView==="APIs"&&n&&d?o`<p class="error" role="alert">
                  Device Configuration discovery failed: ${d}
                </p>
                <axis-button
                  ?disabled=${!t||this.views.pending(e.serial,this.interfaces.readKey("device_configuration"))}
                  @click=${()=>this.interfaces.refreshConfigurationCatalog(e.serial)}
                  >Retry Device Configuration</axis-button
                >`:p}
        ${this.host.state.deviceView==="APIs"&&n&&this.views.pending(e.serial,this.interfaces.readKey("device_configuration"))?o`<p role="status">Reading Device Configuration APIs…</p>`:p}
        ${this.host.state.deviceView==="APIs"&&n&&r!==void 0&&(!r||typeof r!="object"||Array.isArray(r)||l.some(([,h])=>!gt(h)))?o`<p>
                Some Device Configuration API data could not be displayed. Open
                Device Configuration APIs in Interfaces to inspect the raw data.
              </p>`:p}
        ${this.host.state.deviceView==="Interfaces"&&this.views.refresh(e.serial,"Interfaces")?.error?o`<p class="error" role="alert">
                  ${this.views.refresh(e.serial,"Interfaces")?.error}
                </p>
                <axis-button
                  ?disabled=${!t||this.host.state.loading==="view"||this.interfaces.state.restartPending}
                  @click=${()=>this.host.showView(e.serial,"Interfaces",!0)}
                  >Retry interfaces</axis-button
                >`:p}
        ${this.host.state.deviceView==="Interfaces"&&s?.length===0?o`<p>No interfaces reported by the device.</p>`:p}
        ${this.host.state.deviceView==="Interfaces"?o`
                ${this.interfaces.state.restartConfirming?o`<p>
                          Restart ${M(e)} (${e.serial})?
                        </p>
                        <div class="actions">
                          <axis-button
                            variant="brand"
                            .busy=${this.interfaces.state.restartPending}
                            ?disabled=${this.interfaces.state.restartPending||!t}
                            @click=${()=>this.interfaces.restart(e)}
                            >Confirm restart</axis-button
                          >
                          <axis-button
                            ?disabled=${this.interfaces.state.restartPending}
                            @click=${()=>this.interfaces.update({restartConfirming:!1})}
                            >Cancel</axis-button
                          >
                        </div>`:o`<axis-button
                        ?disabled=${!t||this.interfaces.state.restartPending}
                        @click=${()=>{this.interfaces.update({restartMessage:""}),this.interfaces.update({restartConfirming:!0})}}
                        >Restart device</axis-button
                      >`}
                ${this.interfaces.state.restartMessage?o`<p
                        role=${this.interfaces.state.restartFailed?"alert":"status"}
                      >
                        ${this.interfaces.state.restartMessage}
                      </p>`:p}
              `:p}
        ${this.host.state.deviceView==="Interfaces"&&u.length?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"Interfaces"}
                .items=${u.map(f)}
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
                .items=${_(c,h=>h.name).map(h=>{if(h.source==="configuration"){let{api:C,id:D}=h;return o`<li>
                      <axis-button
                        data-configuration-api=${D}
                        @click=${()=>this.interfaces.openConfigurationApiFromPage(D)}
                      >
                        <span class="application-info">
                          <span>${h.name}</span>
                          <span class="application-meta">
                            Device Configuration · ID: ${C.api_id} — Version
                            ${typeof C.version=="string"&&C.version?C.version:C.major_version}
                            — Status:
                            ${typeof C.state=="string"&&C.state?C.state:"Unknown"}
                          </span>
                          <span class="application-meta"
                            >Opens discovery details</span
                          >
                        </span>
                      </axis-button>
                    </li>`}let{api:w}=h,$=w.interface_name||(w.id?s?.find(C=>C.api_id===w.id&&C.supported)?.name:void 0),A=$?ct($):null,b=hn(w.doc_link),k=$?A?`Opens ${Ee(A)}`:$==="io_port_management"?`Opens port controls: ${$}`:`Opens read-only details: ${$}`:b?w.doc_link:"Documentation unavailable";return o`<li>
                    <axis-button
                      data-interface=${$??p}
                      aria-label=${$?w.name||w.id:p}
                      title=${$?k:p}
                      href=${!$&&b?b.href:p}
                      target=${!$&&b?"_blank":p}
                      rel=${!$&&b?"noopener noreferrer":p}
                      .busy=${!!($&&this.views.pending(e.serial,this.interfaces.readKey($)))}
                      ?disabled=${$?!t||this.interfaces.state.restartPending:!b}
                      @click=${()=>$&&this.interfaces.show(e.serial,$)}
                    >
                      <span class="application-info">
                        <span class="view-label">
                          ${w.name||w.id}
                          ${$&&!A?o`<axis-view-status
                                  aria-hidden="true"
                                  .state=${this.views.resultStatus(e.serial,$)}
                                  .refreshedAt=${this.views.resultRefresh(e.serial,$)?.refreshedAt??null}
                                ></axis-view-status>`:p}
                        </span>
                        <span class="application-meta">
                          API Discovery · ID: ${w.id} — Version
                          ${w.version||"Unknown"} — Status:
                          ${w.status||"Unknown"}
                        </span>
                        <span class="application-meta"> ${k} </span>
                      </span>
                    </axis-button>
                  </li>`})}
              ></axis-button-list>`:p}
      </axis-card>
    `}};var un=[["architecture","Architecture"],["brand","Brand"],["build_date","Build date"],["hardware_id","Hardware ID"],["product_short_name","Product short name"],["product_type","Product type"],["product_variant","Product variant"],["soc","SoC"],["soc_serial_number","SoC serial number"],["web_url","Web URL"]],Qt=class extends L{constructor(){super(...arguments);this.device=null;this.health=null;this.loading=!1}static{this.properties={device:{attribute:!1},health:{attribute:!1},loading:{type:Boolean}}}static{this.styles=re}render(){if(!this.device)return p;let t=this.health?.serial===this.device.serial,i=this.health?.device_information;return o`
      <axis-card>
        <h3>Device information</h3>
        ${!this.loading&&!this.health?o`<p>No live device information available. Check the connection and select Device information again to retry.</p>`:p}
        ${this.health?o`
                ${t?p:o`<p class="warning">Warning: the connected device serial does not match the saved target.</p>`}
                <dl>
                  ${t?o`<dt>Serial</dt>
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
                  ${i?un.map(([s,n])=>o`
                            <dt>${n}</dt>
                            <dd>${i[s]||"Not reported"}</dd>
                          `):p}
                  <dt>Read at</dt>
                  <dd>${this.health.observed_at}</dd>
                </dl>
              `:p}
      </axis-card>
    `}};customElements.define("axis-device-health",Qt);var ei=class extends HTMLElement{constructor(){super(...arguments);this.titleText="";this.body=p;this.kind="";this.disabled=!1;this.isCovered=!1;this.preventFileDrops=!1;this.controls=p;this.header=p;this.bodyClass="";this.focusClose=!1;this.eventHost=null;this.requestClose=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new Event("axis-close"))};this.requestCancel=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new CustomEvent("axis-cancel",{detail:t}))};this.preventDrop=t=>{this.preventFileDrops&&t.preventDefault()}}set eventContext(t){this.eventHost=t,this.renderDialog()}set heading(t){this.titleText=t,this.renderDialog()}set content(t){this.body=t,this.renderDialog()}set dialogClass(t){this.kind=t,this.renderDialog()}set closeDisabled(t){this.disabled=t,this.renderDialog()}set covered(t){this.isCovered=t,this.renderDialog()}set preventDrops(t){this.preventFileDrops=t,this.renderDialog()}set extraControls(t){this.controls=t,this.renderDialog()}set extraHeader(t){this.header=t,this.renderDialog()}set contentClass(t){this.bodyClass=t,this.renderDialog()}set autofocusClose(t){this.focusClose=t,this.renderDialog()}connectedCallback(){this.renderDialog()}syncOpen(t){let i=this.querySelector("dialog");i&&(t&&!i.open?i.showModal():!t&&i.open&&i.close())}renderDialog(){!this.isConnected||!this.eventHost||ie(o`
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
      `,this,{host:this.eventHost})}};customElements.define("axis-dialog",ei);var ti=class extends L{constructor(){super(...arguments);this.state="unavailable";this.refreshedAt=null}static{this.properties={state:{reflect:!0},refreshedAt:{attribute:!1}}}static{this.styles=x`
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
  `}updated(){this.refreshedAt===null?this.removeAttribute("title"):this.title=`Last refreshed: ${new Date(this.refreshedAt).toLocaleString()}`}};customElements.define("axis-view-status",ti);var mt=class{constructor(e){this.changed=e}#e="connecting";#t="";#i="Health";#a=null;#s="";get status(){return this.#e}set status(e){e!==this.#e&&(this.#e=e,this.changed())}get selected(){return this.#t}set selected(e){e!==this.#t&&(this.#t=e,this.changed())}get deviceView(){return this.#i}set deviceView(e){e!==this.#i&&(this.#i=e,this.changed())}get loading(){return this.#a}set loading(e){e!==this.#a&&(this.#a=e,this.changed())}get error(){return this.#s}set error(e){e!==this.#s&&(this.#s=e,this.changed())}};var gn=["Health","Applications","APIs","Interfaces","Events"],fn={connecting:"Connecting to Axis\u2026",connected:"Connected to Axis",reconnecting:"Reconnecting to Axis\u2026",denied:"Access link rejected","link-required":"Access link required"},ii=a=>a==="https"?443:80;function mn(a,e){let t=Number(a.get("port")),i=String(a.get("web_proto")??"");return e?.web_proto===i&&e.port===t?t:t===ii(i)?0:t}function vt(a,e){let t=i=>String(a.get(i)??"");return{host:t("host"),port:mn(a,e),username:t("username"),password:t("password"),web_proto:t("web_proto"),verify_ssl:a.has("verify_ssl")}}function vn(a){return!a||typeof a!="object"||!("type"in a)?!1:a.type==="cache-cleared"?!0:(a.type==="device-changed"||a.type==="device-removed")&&"serial"in a&&typeof a.serial=="string"&&a.serial.length>0}var ai=class extends L{constructor(){super(...arguments);this.state=new mt(()=>this.requestUpdate());this.devices=[];this.discovery=null;this.deviceViews=new ut(()=>{this.syncDeviceReadLoading(),this.requestUpdate()});this.capabilities=new Map;this.registration=null;this.saving=!1;this.saveError="";this.settings=null;this.settingsPending=!1;this.settingsError="";this.connectionEdited=!1;this.connectionTest=null;this.discoveryWarning="";this.refreshId=0;this.backdropPressed=!1;this.portDrafts=new WeakMap;this.cacheChannel=null;this.connection=new He(t=>this.connectionChanged(t),()=>{clearTimeout(this.identityUpdateTimer),this.identityUpdateTimer=setTimeout(()=>{this.serverSettings.loadFirmwareCatalog(),this.firmwareUpdates.online.load()},150)},t=>this.firmwareUpdates.progressChanged(t));this.events=new ht(this.connection,()=>this.requestUpdate());this.serverSettings=new je(this,this.connection,()=>{this.firmwareUpdates.online.clear(),this.broadcastCacheMessage({type:"cache-cleared"}),this.serverSettings.loadFirmwareCatalog()});this.firmwareUpdates=new Ke({requestUpdate:()=>this.requestUpdate(),devices:()=>this.devices,catalog:()=>this.serverSettings.state.firmwareCatalog,refreshCatalog:()=>this.serverSettings.loadFirmwareCatalog(),focusTrigger:()=>{this.updateComplete.then(()=>this.renderRoot.querySelector(".updates-trigger")?.focus())}},this.connection);this.applications=new rt({connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,state:this.state,root:()=>this.renderRoot,selectedInterface:()=>this.interfaces.state.selected,setSelectedInterface:t=>{this.interfaces.update({selected:t})},requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,clearRestartConfirmation:()=>{this.interfaces.update({restartConfirming:!1})},broadcastCacheMessage:t=>this.broadcastCacheMessage(t),loadDeviceCache:t=>this.loadDeviceCache(t),showDeviceView:(t,i,s)=>this.showDeviceView(t,i,s)});this.applicationsView=new ot(this.applications,{root:()=>this.renderRoot,eventContext:this,updateComplete:()=>this.updateComplete});this.interfaces=new lt(this.connection,this.deviceViews,{state:this.state,exists:t=>this.devices.some(i=>i.serial===t),requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,syncLoading:()=>this.syncDeviceReadLoading(),openApplications:t=>this.applications.openApplications(t),showView:(t,i,s)=>this.showDeviceView(t,i,s),invalidate:(t,i)=>this.applications.invalidateDeviceViews(t,i)},t=>this.serverSettings.state.firmwareCatalog?.matches[t]??[]);this.deviceViewsView=new ft(this.deviceViews,this.interfaces,{online:this.firmwareUpdates.online,state:this.state,showView:(t,i,s)=>this.showDeviceView(t,i,s),eventContext:this});this.preventInstallationDrop=t=>{this.applications.preventsFileDrop()&&t.preventDefault()};this.openAccessLink=()=>{let t=location.hash.slice(1)||sessionStorage.getItem("axis-token")||"";if(location.hash&&(sessionStorage.setItem("axis-token",t),history.replaceState(null,"",location.pathname)),!t){this.connection.disconnect(),this.state.status="link-required",this.state.error="Open the private URL printed when the server starts.";return}this.connection.connect(t)};this.receiveCacheMessage=t=>{let i=t.data;if(vn(i)){if(i.type==="cache-cleared"){this.firmwareUpdates.online.clear(),this.serverSettings.loadFirmwareCatalog();for(let s of this.devices)this.deviceViews.invalidateCache(s.serial),this.markDeviceViewsStale(s.serial);this.state.selected&&this.refreshActiveDeviceView(this.state.selected);return}if(i.type==="device-removed"){this.forgetRemovedDevice(i.serial);return}this.devices.some(s=>s.serial===i.serial)&&(this.serverSettings.loadFirmwareCatalog(),this.deviceViews.invalidateCache(i.serial),this.markDeviceViewsStale(i.serial),this.refreshActiveDeviceView(i.serial))}};this.alignDeviceDialog=()=>{let t=this.renderRoot.querySelector("dialog"),i=this.renderRoot.querySelector("axis-device-list");if(t&&i){let s=i.getBoundingClientRect().top+window.scrollY;t.style.setProperty("--axis-dialog-top",`${s}px`)}}}static{this.properties={devices:{state:!0},discovery:{state:!0},registration:{state:!0},saving:{state:!0},saveError:{state:!0},settings:{state:!0},settingsPending:{state:!0},settingsError:{state:!0},connectionEdited:{state:!0},connectionTest:{state:!0},discoveryWarning:{state:!0}}}static{this.styles=[re,at,Wa,is,Ba,x`
      .live-events {
        padding-inline-start: var(--axis-space-6);
      }
      .live-events li {
        /* Skip layout and paint for rows outside the visible log. */
        content-visibility: auto;
        contain-intrinsic-size: auto 12rem;
      }
      .live-events pre {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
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
    `]}connectedCallback(){super.connectedCallback(),window.addEventListener("hashchange",this.openAccessLink),window.addEventListener("resize",this.alignDeviceDialog),window.addEventListener("dragover",this.preventInstallationDrop),window.addEventListener("drop",this.preventInstallationDrop),typeof BroadcastChannel<"u"&&(this.cacheChannel=new BroadcastChannel("axis-device-view-cache"),this.cacheChannel.addEventListener("message",this.receiveCacheMessage)),this.openAccessLink()}disconnectedCallback(){this.events.close(),this.firmwareUpdates.dispose(),window.removeEventListener("hashchange",this.openAccessLink),window.removeEventListener("resize",this.alignDeviceDialog),window.removeEventListener("dragover",this.preventInstallationDrop),window.removeEventListener("drop",this.preventInstallationDrop),this.cacheChannel?.removeEventListener("message",this.receiveCacheMessage),this.cacheChannel?.close(),this.cacheChannel=null,this.connection.disconnect(),super.disconnectedCallback()}broadcastCacheMessage(t){this.cacheChannel?.postMessage(t)}markDeviceViewsStale(t){this.deviceViews.markStale(t),this.applications.markStale(t),this.requestUpdate()}refreshActiveDeviceView(t){this.state.selected!==t||this.state.status!=="connected"||this.serverSettings.state.open||this.registration||this.applications.applicationPending||this.events.open||(this.applications.applicationsOpen?this.applications.refreshActive(t):this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?this.interfaces.show(t,this.interfaces.state.selected,!0):this.showDeviceView(t,this.state.deviceView,!0))}forgetRemovedDevice(t){this.devices=this.devices.filter(i=>i.serial!==t),this.state.selected===t&&this.dismissDevice(),this.applications.forget(t),this.deviceViews.remove(t),this.requestUpdate()}updated(){let t=this.renderRoot.querySelector("dialog");if(!t)return;let i=this.serverSettings.state.open||this.registration!==null||this.state.selected!=="";this.toggleAttribute("modal-open",i||this.firmwareUpdates.open),i?(this.alignDeviceDialog(),t.open||t.showModal()):t.open&&(t.close(),this.shadowRoot?.activeElement||this.renderRoot.querySelector("h1")?.focus()),this.interfaces.syncDialog(!this.settings&&!this.applications.applicationsOpen),this.serverSettings.syncDialog(),this.applicationsView.syncDialogs(),this.renderRoot.querySelector("axis-dialog.event-log")?.syncOpen(this.events.open&&!this.settings&&this.events.selection!==null),this.renderRoot.querySelector("axis-dialog.firmware-updates")?.syncOpen(this.firmwareUpdates.open)}dismissDevice(t){if(t?.preventDefault(),this.saving||this.settingsPending||this.serverSettings.state.pending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending)return;let i=this.serverSettings.state.open;this.events.close();let s=this.state.selected;s&&this.deviceViews.dismiss(s,this.capabilities.has(s)),this.applications.dismiss(),this.registration=null,this.serverSettings.close(),this.settings=null,this.connectionTest=null,this.state.selected="",this.interfaces.reset(),this.state.loading=null,this.state.error="",i&&this.updateComplete.then(()=>this.renderRoot.querySelector(".server-settings-trigger")?.focus())}connectionChanged(t){if(this.state.status===t&&t==="reconnecting")return;let i=this.state.status==="reconnecting"&&t==="connected";if(this.state.status=t,this.firmwareUpdates.connectionChanged(t==="connected"),this.state.error=t==="denied"?"Open the private URL printed by the running server.":"",t==="connected"){this.events.open&&this.events.start(),this.refreshDevices(i),this.scanLocalNetwork(),this.applications.reconnect();return}this.events.suspend(),this.applications.disconnect(t),clearTimeout(this.identityUpdateTimer),this.serverSettings.clearFirmwareCatalog(),++this.refreshId,this.deviceViews.markStale(),this.capabilities.clear(),this.discovery&&(this.discovery={status:"interrupted",devices:this.discovery.devices}),this.registration=null,this.serverSettings.close(),this.settings=null,this.connectionTest=null,this.settingsPending=!1,this.saving=!1,this.saveError="",t!=="reconnecting"&&(this.deviceViews.clear(),this.interfaces.update({selected:null})),this.state.loading=null}async refreshDevices(t=!1){let i=++this.refreshId;try{let s=await Di(this.connection);if(this.refreshId!==i)return;for(let n of this.devices.filter(r=>!s.some(l=>l.serial===r.serial)))this.broadcastCacheMessage({type:"device-removed",serial:n.serial});this.devices=s,this.serverSettings.loadFirmwareCatalog();for(let n of this.capabilities.keys())s.some(r=>r.serial===n)||this.capabilities.delete(n);this.deviceViews.retain(new Set(s.map(n=>n.serial))),this.applications.prune(new Set(s.map(n=>n.serial))),this.state.error="",this.state.selected&&this.devices.some(n=>n.serial===this.state.selected)?!this.events.open&&!this.applications.applicationPending&&!this.applications.applicationsOpen&&(t&&this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?await this.interfaces.show(this.state.selected,this.interfaces.state.selected,!0):await this.showDeviceView(this.state.selected,this.state.deviceView,t&&(this.state.deviceView==="Health"||this.state.deviceView==="APIs"||this.state.deviceView==="Interfaces"&&!this.interfaces.state.detailsOpen))):this.applications.applicationPending||(this.events.close(),this.state.selected="",this.interfaces.update({selected:null}),this.state.loading=null)}catch(s){this.refreshId===i&&(this.state.error=s.message)}}async scanLocalNetwork(){if(this.state.status!=="connected"||this.saving||this.discovery?.status==="scanning")return;this.registration=null;let t={status:"scanning",devices:this.discovery?.devices??[]};this.discovery=t,this.discoveryWarning="";try{let i=await Ri(this.connection,s=>{if(this.discovery!==t)return;let n=new Map(t.devices.map(r=>[r.host,r]));n.set(s.host,s),t={status:"scanning",devices:[...n.values()]},this.discovery=t},s=>{this.discovery===t&&(this.discoveryWarning=s)});if(this.discovery===t){let s=new Map(i.map(r=>[r.host,r])),n=t.devices.flatMap(({host:r})=>{let l=s.get(r);return s.delete(r),l?[l]:[]});this.discovery={status:"complete",devices:[...n,...s.values()]}}}catch(i){this.discovery===t&&(this.discovery={status:"error",devices:t.devices,message:i.message})}}openRegistration(t){this.events.close(),this.connectionTest=null,this.registration=t,this.saveError="",this.state.selected=""}registrationBlock(t){if(this.discovery?.status==="scanning")return"Wait for discovery to finish before testing the connection.";let i=Q(t.macaddress)??t.macaddress;return this.discovery?.status==="complete"&&this.discovery.devices.some(n=>n.host===t.host&&(Q(n.macaddress)??n.macaddress)===i)?"":"This device was not confirmed. Close this form and run discovery again."}async submitRegistration(t){t.preventDefault();let i=t.currentTarget,s=this.registration;if(!(i instanceof HTMLFormElement)||!s||this.registrationBlock(s)||this.saving||this.connectionTest?.pending)return;let n=new FormData(i),r=vt(n);if(!this.connectionVerified(r))return;let l=i.querySelector('input[name="password"]');l&&(l.value=""),this.connectionTest=null,this.saving=!0,this.saveError="";try{let d=await Fi(this.connection,{...r,host:s.host,alias:String(n.get("alias")??"")});if(this.registration!==s)return;this.registration=null,this.saving=!1,this.state.selected=d,this.state.deviceView="Health";let c=this.renderRoot.querySelector(".dialog-content");c&&(c.scrollTop=0),await this.refreshDevices()}catch(d){this.registration===s&&(this.saveError=d.message)}finally{this.registration===s&&(this.saving=!1)}}renderRegistration(t){let i=this.registrationBlock(t);return _i(t.host,o`
        <axis-card>
          <h3>Save discovered device</h3>
          <p>
            ${i&&this.discovery?.status!=="scanning"?i:"Enter the device credentials to read its identity and save it locally."}
          </p>
          ${this.renderSettingsForm(t,i)}
        </axis-card>
      `)}deviceViewKey(t){return`view:${t}`}loadDeviceCache(t){return this.deviceViews.loadCache(t,i=>zi(this.connection,t,i),i=>this.hydrateDeviceViews(t,i),()=>this.devices.some(i=>i.serial===t))}hydrateDeviceViews(t,i){let s=this.devices.find(r=>r.serial===t);if(!s)return;let n=this.deviceViews.hydrate(s,i);this.applications.hydrate(t,i,n)}syncDeviceReadLoading(){if(this.events.open){this.state.loading=null;return}let t=this.deviceViewKey(this.state.deviceView),i=!this.interfaces.state.detailsOpen||this.interfaces.state.selected===null?null:this.interfaces.readKey(this.interfaces.state.selected),s=this.deviceViews.pending(this.state.selected,t)?t:i&&this.deviceViews.pending(this.state.selected,i)?i:null;this.state.loading=s===null?null:s===t?"view":"interface"}async browseDeviceRead(t,i,s,n){return this.state.error="",this.deviceViews.read(t,i,s,n,()=>this.devices.some(r=>r.serial===t))}async showDeviceView(t,i,s=!1){if(this.applications.applicationPending)return;if(this.interfaces.hide(),i==="Events"){this.applications.applicationsOpen&&this.applications.closeApplications(!1),this.state.selected=t,this.state.error="",this.state.loading=null,this.events.show(t),this.requestUpdate();return}if(this.events.close(),i==="Applications")return this.applications.openApplications(t,s);if(this.applications.applicationsOpen&&this.applications.closeApplications(!1),this.state.selected!==t&&(this.state.selected=t,this.interfaces.update({selected:null})),this.state.deviceView!==i){let c=this.renderRoot.querySelector(".dialog-content");c&&(c.scrollTop=0)}this.state.selected=t,this.state.deviceView=i,this.loadDeviceCache(t);let n=this.deviceViewKey(i);if(this.syncDeviceReadLoading(),!s&&this.deviceViews.pending(t,n)){this.syncDeviceReadLoading();return}let r=this.deviceViews.refresh(t,i),l=this.deviceViews.data(t),d=i==="Health"?!!l.health:i==="APIs"?!!l.apis:!!l.interfaces;if(!s&&r?.error){r.persisted=!1,this.useCachedView();return}if(!s&&d&&!r?.persisted){i==="APIs"&&l.apis?.some(c=>c.id==="device-config")&&!l.interfaceResults?.has("device_configuration")&&!this.deviceViews.pending(t,"interface:device_configuration")&&!this.deviceViews.resultRefresh(t,"device_configuration")?.error&&this.interfaces.refreshConfigurationCatalog(t),this.useCachedView();return}return!s&&d&&r?.persisted&&(r.persisted=!1),i==="Health"?this.browseDeviceRead(t,n,()=>this.deviceViews.readCached(t,"Health",c=>Ti(this.connection,t,c)),c=>{let u=this.deviceViews.data(t).health,m=c.firmware_version.trim(),f=c.serial===t&&!!m&&!["unknown","<unknown>","none","n/a"].includes(m.toLowerCase()),h=this.capabilities.get(t),w=!f||h&&h.firmware!==c.firmware_version||u&&(u.serial!==c.serial||u.product!==c.product||u.model!==c.model||u.firmware_version!==c.firmware_version);w&&(f&&u&&(u.serial!==c.serial||u.product!==c.product||u.model!==c.model||u.firmware_version!==c.firmware_version)&&this.broadcastCacheMessage({type:"device-changed",serial:t}),this.applications.invalidateDeviceReadData(t,n),this.capabilities.delete(t),this.applications.forget(t),h=void 0,this.state.selected===t&&this.interfaces.update({selected:null})),f&&!h&&(h={firmware:c.firmware_version},this.capabilities.set(t,h)),f&&!w&&h?.firmware===c.firmware_version&&this.deviceViews.restoreCapabilities(t),this.deviceViews.setData(t,{...this.deviceViews.data(t),health:c}),this.serverSettings.loadFirmwareCatalog(),this.state.selected===t&&this.applications.applicationSupported===null&&this.applications.ensureApplicationSupport(t)}):i==="APIs"?this.browseDeviceRead(t,n,()=>this.deviceViews.readCached(t,"APIs",c=>qi(this.connection,t,c)),c=>{this.deviceViews.setData(t,{...this.deviceViews.data(t),apis:c}),c.some(g=>g.id==="device-config")?this.interfaces.refreshConfigurationCatalog(t):this.deviceViews.invalidateResult(t,"device_configuration")}):this.browseDeviceRead(t,n,()=>this.deviceViews.readCached(t,"Interfaces",c=>Oi(this.connection,t,c)),c=>{let g=new Set(c.filter(m=>m.supported&&m.name!=="applications").map(m=>m.name)),u=new Map(this.deviceViews.data(t).interfaceResults);for(let m of u.keys())g.has(m)||u.delete(m);this.deviceViews.retainResults(t,g),this.deviceViews.setData(t,{...this.deviceViews.data(t),interfaces:c,interfaceResults:u}),s&&this.state.selected===t&&this.state.deviceView==="Interfaces"&&this.interfaces.update({selected:null})})}useCachedView(){this.state.error="",this.syncDeviceReadLoading()}async openSettings(t){this.events.selection&&this.events.closeSelection(),this.events.suspend(),this.connectionTest=null,this.connectionEdited=!1;let i={serial:t};this.settingsError="",this.settings=i;try{let s=await Mi(this.connection,t);if(this.settings!==i)return;this.settings={serial:t,value:s},await this.updateComplete,this.renderRoot.querySelector(".settings-form input")?.focus()}catch(s){this.settings===i&&(this.settingsError=s.message)}}async closeSettings(){this.settings=null,this.connectionTest=null,this.events.open&&this.state.status==="connected"&&this.events.start(),await this.updateComplete,this.renderRoot.querySelector(".settings-trigger")?.focus()}async submitSettings(t){t.preventDefault();let i=this.settings,s=t.currentTarget;if(!i?.value||this.settingsPending||this.connectionTest?.pending||!(s instanceof HTMLFormElement))return;let n=new FormData(s),r=vt(n,i.value.device);if(!(this.needsConnectionTest(r,i.value)&&!this.connectionVerified(r))){this.settingsError="",this.settingsPending=!0;try{let l=await Ii(this.connection,i.serial,{...r,alias:String(n.get("alias")??"")});if(this.settings!==i)return;this.devices=this.devices.map(d=>d.serial===i.serial?l.device:d),this.settingsPending=!1,this.closeSettings(),l.connection_changed&&(this.applications.invalidateDeviceViews(i.serial),this.applications.forget(i.serial),this.interfaces.update({selected:null}),this.events.open?this.events.start():this.showDeviceView(i.serial,this.applications.applicationsOpen?"Applications":this.state.deviceView,!0))}catch(l){this.settings===i&&(this.settingsError=l.message)}finally{this.settings===i&&(this.settingsPending=!1)}}}renderSettings(){let t=this.settings?.value;return o`
      <axis-card>
        <h3>Device settings</h3>
        <p>These settings affect how Axis connects, not the device itself.</p>
        ${!t&&this.settingsError?o`<p class="error" role="alert">${this.settingsError}</p>`:p}
        ${t?this.renderSettingsForm(t):this.settingsError?o`<button type="button" @click=${this.closeSettings}>
                  Back
                </button>`:o`<p role="status">Loading settings…</p>`}
      </axis-card>
    `}async testConnection(t){let i=t.currentTarget,s=i instanceof HTMLElement?i.closest("form"):null;if(!s||this.connectionTest?.pending||!s.reportValidity())return;let n=this.registration,r=this.settings?.value?.device;if(!n&&!r||n&&this.registrationBlock(n))return;let l=vt(new FormData(s),r),d={pending:!0};this.connectionTest=d,this.settingsError="",this.saveError="";try{let c=r?await this.connection.callWS("device/test-connection",{...l,device:r.serial}):await this.connection.callWS("devices/test-connection",l);this.connectionTest===d&&(this.connectionTest={pending:!1,draft:l,message:`Connection successful (serial: ${c}).`})}catch(c){this.connectionTest===d&&(this.connectionTest={pending:!1,failed:!0,message:c.message})}}connectionVerified(t){let i=this.connectionTest?.draft;return i!==void 0&&JSON.stringify(i)===JSON.stringify(t)}needsConnectionTest(t,i){let{device:s,username:n}=i;return t.host.trim()!==s.host||t.port!==s.port||t.web_proto!==s.web_proto||t.verify_ssl!==s.verify_ssl||t.username.trim()!==n||t.password!==""}updateConnectionTest(t){if(this.connectionTest?.pending||!(t.target instanceof HTMLInputElement||t.target instanceof HTMLSelectElement)||t.target.name==="alias"||!(t.currentTarget instanceof HTMLFormElement)||t.type==="input"&&t.target instanceof HTMLSelectElement)return;this.connectionTest=null,this.saveError="",this.settingsError="";let i=this.settings?.value;i&&(this.connectionEdited=this.needsConnectionTest(vt(new FormData(t.currentTarget),i.device),i))}switchPortProtocol(t,i){let s=t.currentTarget;if(!(s instanceof HTMLSelectElement))return;let n=s.form?.elements.namedItem("port");if(!(n instanceof HTMLInputElement))return;let r=this.portDrafts.get(s)??{protocol:i,ports:new Map};r.ports.set(r.protocol,n.value),r.protocol=s.value,n.value=r.ports.get(r.protocol)??String(ii(r.protocol)),this.portDrafts.set(s,r)}renderSettingsForm(t,i=""){let s=!("device"in t),n=s?this.saving:this.settingsPending,r=this.connectionTest?.pending??!1,l=s?"Save device":"Save settings",d=this.connectionTest,c=(s||this.connectionEdited)&&!d?.draft,g=s?this.saveError:this.settingsError,u=s?t.name.trim()||t.host:M({...t.device,alias:""}),m=s?"https":t.device.web_proto,f=(s?0:t.device.port)||ii(m);return o`
      <form
        class="settings-form"
        method="post"
        @submit=${s?this.submitRegistration:this.submitSettings}
        @input=${this.updateConnectionTest}
        @change=${this.updateConnectionTest}
        @keydown=${h=>{h.key!=="Enter"||h.isComposing||!(h.target instanceof HTMLInputElement)||h.target.type==="checkbox"||(h.preventDefault(),!n&&!r&&!i&&!c&&h.currentTarget instanceof HTMLFormElement&&h.currentTarget.requestSubmit())}}
      >
        <fieldset ?disabled=${n||r}>
          <legend>General</legend>
          <label>
            Alias
            <input
              name="alias"
              .value=${s?"":t.device.alias}
              placeholder=${u}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${n||r}>
          <legend>Connection</legend>
          <label>
            Address
            <input
              name="host"
              .value=${s?t.host:t.device.host}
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
              .value=${s?"":t.username}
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
              @change=${h=>this.switchPortProtocol(h,m)}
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
              .checked=${!s&&t.device.verify_ssl}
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
            ?disabled=${n||r||c||!!i}
            title=${i||g||(c?"Test the connection before saving.":"")}
          >
            ${l}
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
    `}renderConnectionStatus(t){return o`
      <span class="connection-status" data-state=${this.state.status}>
        <span role="status">${t}</span>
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
            </li>`,..._([...this.events.groups],t=>W(t).title).map(t=>{let{title:i,subtitle:s}=W(t);return o`<li>
                <axis-button
                  data-live-event-topic=${t}
                  @click=${()=>this.events.select(t)}
                >
                  <span class="application-info"
                    ><span>${i}</span
                    >${s?o`<span class="application-meta">${s}</span>`:p}</span
                  >
                </axis-button>
              </li>`})]}
        ></axis-button-list>
      </section>
    `}closeEventLog(){let t=this.events.selection;this.events.closeSelection(),t&&this.updateComplete.then(()=>{t.topic===null?this.renderRoot.querySelector("[data-event-all]")?.focus():[...this.renderRoot.querySelectorAll("[data-live-event-topic]")].find(i=>i.dataset.liveEventTopic===t.topic)?.focus()})}renderEventLog(){let i=this.events.selection?.topic??null,s=this.events.newestFirst(i);return o`
      <axis-dialog
        class="event-log"
        .eventContext=${this}
        .dialogClass=${"event-log-dialog"}
        .heading=${i===null?"All events":W(i).title}
        .autofocusClose=${!0}
        @axis-close=${this.closeEventLog}
        @axis-cancel=${this.closeEventLog}
        .content=${o`
          <p>
            Showing the latest 1,000 events received while this view is open.
          </p>
          ${s.length===0?o`<p>No events in the current history.</p>`:p}
          <ol class="live-events">
            ${Li(s,n=>n.sequence,n=>o`<li><pre>${n.text}</pre></li>`)}
          </ol>
        `}
      ></axis-dialog>
    `}renderCacheWarnings(t){if(this.events.open)return p;let i=this.applications.applicationsOpen?"Applications":this.state.deviceView,s=this.deviceViews.warnings(t,i);return s.length?s.map(n=>o`<p class="cache-warning" role="status">${n}</p>`):p}viewStatus(t,i){return this.deviceViews.status(i,t)}render(){let t=this.devices.find(l=>l.serial===this.state.selected),i=this.state.status==="connected",s=fn[this.state.status],n=this.serverSettings.state.open||this.registration!==null||this.state.selected!=="",r=this.state.error?o`<p class="error" role="alert">${this.state.error}</p>`:p;return o`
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
            ${Kt(this.firmwareUpdates.indicator)} Updates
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
          @axis-select=${l=>{this.registration=null,this.showDeviceView(l.detail,"Health")}}
          @axis-register=${l=>this.openRegistration(l.detail)}
        >
        </axis-device-list>
      </main>
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"device-dialog"}
        .heading=${this.serverSettings.state.open?"Server settings":this.registration?this.registration.name.trim()||this.registration.host:t?M(t):"Device details"}
        .covered=${!!(this.events.open&&!this.settings&&this.events.selection||this.interfaces.state.detailsOpen&&this.interfaces.state.selected||this.serverSettings.state.group||this.applications.installationOpen||this.applications.selectedApplication||this.applications.updateApp||this.applications.licenseOpen)}
        .closeDisabled=${this.saving||this.settingsPending||this.serverSettings.state.pending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending}
        .autofocusClose=${!0}
        .contentClass=${"panels"}
        @axis-close=${this.dismissDevice}
        @pointerdown=${l=>{let d=l.target;if(this.backdropPressed=!1,d instanceof HTMLDialogElement){let c=d.getBoundingClientRect();this.backdropPressed=l.clientX<c.left||l.clientX>=c.right||l.clientY<c.top||l.clientY>=c.bottom}}}
        @pointercancel=${()=>{this.backdropPressed=!1}}
        @click=${l=>{let d=l.target;if(this.backdropPressed&&d instanceof HTMLDialogElement){let c=d.getBoundingClientRect();(l.clientX<c.left||l.clientX>=c.right||l.clientY<c.top||l.clientY>=c.bottom)&&this.dismissDevice(l)}this.backdropPressed=!1}}
        @axis-cancel=${l=>{let d=l.detail;if(this.settings){d.preventDefault(),this.settingsPending||this.closeSettings();return}if(this.applications.applicationsOpen){d.preventDefault(),this.applications.closeApplications();return}this.dismissDevice(d)}}
        .extraControls=${t?o`<button
                type="button"
                class="settings-trigger"
                aria-pressed=${String(this.settings!==null)}
                ?disabled=${!i||this.settingsPending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending}
                @click=${()=>this.settings?this.closeSettings():this.openSettings(t.serial)}
              >
                Settings
              </button>`:p}
        .extraHeader=${t?o`<nav class="actions device-views" aria-label="Device views">
                ${gn.map(l=>o`
                    <axis-button
                      class=${!this.settings&&(l==="Events"?this.events.open:l==="Applications"?!this.events.open&&this.applications.applicationsOpen:!this.events.open&&!this.applications.applicationsOpen&&this.state.deviceView===l)?"active":""}
                      variant="neutral"
                      .pressed=${!this.settings&&(l==="Events"?this.events.open:l==="Applications"?!this.events.open&&this.applications.applicationsOpen:!this.events.open&&!this.applications.applicationsOpen&&this.state.deviceView===l)}
                      .busy=${l==="Events"?this.events.open&&this.events.state==="connecting":l==="Applications"?this.applications.applicationStatus(t.serial)==="fetching":this.deviceViews.pending(t.serial,this.deviceViewKey(l))}
                      ?disabled=${!i||this.settingsPending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending}
                      @click=${()=>{let d=!this.settings&&(l==="Events"?this.events.open:l==="Applications"?this.applications.applicationsOpen:!this.events.open&&!this.applications.applicationsOpen&&this.state.deviceView===l);this.settings=null,this.connectionTest=null,this.interfaces.update({restartConfirming:!1}),this.showDeviceView(t.serial,l,d)}}
                      >${o`<span class="view-label"
                        >${Ee(l)}<axis-view-status
                          aria-hidden="true"
                          .state=${l==="Events"?this.events.open&&this.events.state==="live"&&this.events.received?"fresh":"cached":l==="Applications"?this.applications.applicationStatus(t.serial):this.viewStatus(l,t.serial)}
                          .refreshedAt=${l==="Events"?null:l==="Applications"?this.applications.refresh(t.serial)?.refreshedAt??null:this.deviceViews.refresh(t.serial,l)?.refreshedAt??null}
                        ></axis-view-status
                      ></span>`}</axis-button
                    >
                  `)}
              </nav>`:p}
        .content=${o`
          ${n?r:p}
          ${t&&!this.settings?this.renderCacheWarnings(t.serial):p}
          ${this.serverSettings.state.open?Ga(this.serverSettings):p}
          ${this.registration?this.renderRegistration(this.registration):p}
          ${this.settings?this.renderSettings():t&&this.events.open?this.renderEvents():t&&this.applications.applicationsOpen?this.applicationsView.renderApplications(t,i):t?this.deviceViewsView.renderSavedView(t,i):p}
        `}
      ></axis-dialog>
      ${t?this.deviceViewsView.renderInterfaceDialog(t,i):p}
      ${t&&this.events.open?this.renderEventLog():p}
      ${Ka(this.serverSettings)}
      ${Ha(this.firmwareUpdates,this)}
      ${t&&this.applications.applicationsOpen?this.applicationsView.renderDialogs(t,i):p}
    `}};customElements.define("axis-app",ai);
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
