var dt=globalThis,ht=dt.ShadowRoot&&(dt.ShadyCSS===void 0||dt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ft=Symbol(),fe=new WeakMap,Z=class{constructor(i,t,e){if(this._$cssResult$=!0,e!==Ft)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=t}get styleSheet(){let i=this.o,t=this.t;if(ht&&i===void 0){let e=t!==void 0&&t.length===1;e&&(i=fe.get(t)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),e&&fe.set(t,i))}return i}toString(){return this.cssText}},ge=s=>new Z(typeof s=="string"?s:s+"",void 0,Ft),v=(s,...i)=>{let t=s.length===1?s[0]:i.reduce((e,a,n)=>e+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+s[n+1],s[0]);return new Z(t,s,Ft)},me=(s,i)=>{if(ht)s.adoptedStyleSheets=i.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of i){let e=document.createElement("style"),a=dt.litNonce;a!==void 0&&e.setAttribute("nonce",a),e.textContent=t.cssText,s.appendChild(e)}},It=ht?s=>s:s=>s instanceof CSSStyleSheet?(i=>{let t="";for(let e of i.cssRules)t+=e.cssText;return ge(t)})(s):s;var{is:qi,defineProperty:Oi,getOwnPropertyDescriptor:Bi,getOwnPropertyNames:Vi,getOwnPropertySymbols:Ni,getPrototypeOf:Hi}=Object,ut=globalThis,ve=ut.trustedTypes,ji=ve?ve.emptyScript:"",Wi=ut.reactiveElementPolyfillSupport,Q=(s,i)=>s,tt={toAttribute(s,i){switch(i){case Boolean:s=s?ji:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,i){let t=s;switch(i){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},ft=(s,i)=>!qi(s,i),we={attribute:!0,type:String,converter:tt,reflect:!1,useDefault:!1,hasChanged:ft};Symbol.metadata??=Symbol("metadata"),ut.litPropertyMetadata??=new WeakMap;var E=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,t=we){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(i,t),!t.noAccessor){let e=Symbol(),a=this.getPropertyDescriptor(i,e,t);a!==void 0&&Oi(this.prototype,i,a)}}static getPropertyDescriptor(i,t,e){let{get:a,set:n}=Bi(this.prototype,i)??{get(){return this[t]},set(o){this[t]=o}};return{get:a,set(o){let r=a?.call(this);n?.call(this,o),this.requestUpdate(i,r,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??we}static _$Ei(){if(this.hasOwnProperty(Q("elementProperties")))return;let i=Hi(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(Q("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Q("properties"))){let t=this.properties,e=[...Vi(t),...Ni(t)];for(let a of e)this.createProperty(a,t[a])}let i=this[Symbol.metadata];if(i!==null){let t=litPropertyMetadata.get(i);if(t!==void 0)for(let[e,a]of t)this.elementProperties.set(e,a)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let a=this._$Eu(t,e);a!==void 0&&this._$Eh.set(a,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let t=[];if(Array.isArray(i)){let e=new Set(i.flat(1/0).reverse());for(let a of e)t.unshift(It(a))}else i!==void 0&&t.push(It(i));return t}static _$Eu(i,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(i.set(e,this[e]),delete this[e]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return me(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,t,e){this._$AK(i,e)}_$ET(i,t){let e=this.constructor.elementProperties.get(i),a=this.constructor._$Eu(i,e);if(a!==void 0&&e.reflect===!0){let n=(e.converter?.toAttribute!==void 0?e.converter:tt).toAttribute(t,e.type);this._$Em=i,n==null?this.removeAttribute(a):this.setAttribute(a,n),this._$Em=null}}_$AK(i,t){let e=this.constructor,a=e._$Eh.get(i);if(a!==void 0&&this._$Em!==a){let n=e.getPropertyOptions(a),o=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:tt;this._$Em=a;let r=o.fromAttribute(t,n.type);this[a]=r??this._$Ej?.get(a)??r,this._$Em=null}}requestUpdate(i,t,e,a=!1,n){if(i!==void 0){let o=this.constructor;if(a===!1&&(n=this[i]),e??=o.getPropertyOptions(i),!((e.hasChanged??ft)(n,t)||e.useDefault&&e.reflect&&n===this._$Ej?.get(i)&&!this.hasAttribute(o._$Eu(i,e))))return;this.C(i,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,t,{useDefault:e,reflect:a,wrapped:n},o){e&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,o??t??this[i]),n!==!0||o!==void 0)||(this._$AL.has(i)||(this.hasUpdated||e||(t=void 0),this._$AL.set(i,t)),a===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[a,n]of this._$Ep)this[a]=n;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[a,n]of e){let{wrapped:o}=n,r=this[a];o!==!0||this._$AL.has(a)||r===void 0||this.C(a,void 0,n,r)}}let i=!1,t=this._$AL;try{i=this.shouldUpdate(t),i?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw i=!1,this._$EM(),e}i&&this._$AE(t)}willUpdate(i){}_$AE(i){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(i){}firstUpdated(i){}};E.elementStyles=[],E.shadowRootOptions={mode:"open"},E[Q("elementProperties")]=new Map,E[Q("finalized")]=new Map,Wi?.({ReactiveElement:E}),(ut.reactiveElementVersions??=[]).push("2.1.2");var Ut=globalThis,be=s=>s,gt=Ut.trustedTypes,ye=gt?gt.createPolicy("lit-html",{createHTML:s=>s}):void 0,qt="$lit$",P=`lit$${Math.random().toFixed(9).slice(2)}$`,Ot="?"+P,Xi=`<${Ot}>`,T=document,it=()=>T.createComment(""),at=s=>s===null||typeof s!="object"&&typeof s!="function",Bt=Array.isArray,Le=s=>Bt(s)||typeof s?.[Symbol.iterator]=="function",Tt=`[ 	
\f\r]`,et=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ce=/-->/g,xe=/>/g,F=RegExp(`>|${Tt}(?:([^\\s"'>=/]+)(${Tt}*=${Tt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),$e=/'/g,Se=/"/g,ke=/^(?:script|style|textarea|title)$/i,Vt=s=>(i,...t)=>({_$litType$:s,strings:i,values:t}),l=Vt(1),Ee=Vt(2),Pe=Vt(3),D=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),Ae=new WeakMap,I=T.createTreeWalker(T,129);function De(s,i){if(!Bt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return ye!==void 0?ye.createHTML(i):i}var _e=(s,i)=>{let t=s.length-1,e=[],a,n=i===2?"<svg>":i===3?"<math>":"",o=et;for(let r=0;r<t;r++){let c=s[r],p,h,f=-1,C=0;for(;C<c.length&&(o.lastIndex=C,h=o.exec(c),h!==null);)C=o.lastIndex,o===et?h[1]==="!--"?o=Ce:h[1]!==void 0?o=xe:h[2]!==void 0?(ke.test(h[2])&&(a=RegExp("</"+h[2],"g")),o=F):h[3]!==void 0&&(o=F):o===F?h[0]===">"?(o=a??et,f=-1):h[1]===void 0?f=-2:(f=o.lastIndex-h[2].length,p=h[1],o=h[3]===void 0?F:h[3]==='"'?Se:$e):o===Se||o===$e?o=F:o===Ce||o===xe?o=et:(o=F,a=void 0);let k=o===F&&s[r+1].startsWith("/>")?" ":"";n+=o===et?c+Xi:f>=0?(e.push(p),c.slice(0,f)+qt+c.slice(f)+P+k):c+P+(f===-2?r:k)}return[De(s,n+(s[t]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),e]},st=class s{constructor({strings:i,_$litType$:t},e){let a;this.parts=[];let n=0,o=0,r=i.length-1,c=this.parts,[p,h]=_e(i,t);if(this.el=s.createElement(p,e),I.currentNode=this.el.content,t===2||t===3){let f=this.el.content.firstChild;f.replaceWith(...f.childNodes)}for(;(a=I.nextNode())!==null&&c.length<r;){if(a.nodeType===1){if(a.hasAttributes())for(let f of a.getAttributeNames())if(f.endsWith(qt)){let C=h[o++],k=a.getAttribute(f).split(P),x=/([.?@])?(.*)/.exec(C);c.push({type:1,index:n,name:x[2],strings:k,ctor:x[1]==="."?vt:x[1]==="?"?wt:x[1]==="@"?bt:q}),a.removeAttribute(f)}else f.startsWith(P)&&(c.push({type:6,index:n}),a.removeAttribute(f));if(ke.test(a.tagName)){let f=a.textContent.split(P),C=f.length-1;if(C>0){a.textContent=gt?gt.emptyScript:"";for(let k=0;k<C;k++)a.append(f[k],it()),I.nextNode(),c.push({type:2,index:++n});a.append(f[C],it())}}}else if(a.nodeType===8)if(a.data===Ot)c.push({type:2,index:n});else{let f=-1;for(;(f=a.data.indexOf(P,f+1))!==-1;)c.push({type:7,index:n}),f+=P.length-1}n++}}static createElement(i,t){let e=T.createElement("template");return e.innerHTML=i,e}};function U(s,i,t=s,e){if(i===D)return i;let a=e!==void 0?t._$Co?.[e]:t._$Cl,n=at(i)?void 0:i._$litDirective$;return a?.constructor!==n&&(a?._$AO?.(!1),n===void 0?a=void 0:(a=new n(s),a._$AT(s,t,e)),e!==void 0?(t._$Co??=[])[e]=a:t._$Cl=a),a!==void 0&&(i=U(s,a._$AS(s,i.values),a,e)),i}var mt=class{constructor(i,t){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:t},parts:e}=this._$AD,a=(i?.creationScope??T).importNode(t,!0);I.currentNode=a;let n=I.nextNode(),o=0,r=0,c=e[0];for(;c!==void 0;){if(o===c.index){let p;c.type===2?p=new V(n,n.nextSibling,this,i):c.type===1?p=new c.ctor(n,c.name,c.strings,this,i):c.type===6&&(p=new yt(n,this,i)),this._$AV.push(p),c=e[++r]}o!==c?.index&&(n=I.nextNode(),o++)}return I.currentNode=T,a}p(i){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(i,e,t),t+=e.strings.length-2):e._$AI(i[t])),t++}},V=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,t,e,a){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=i,this._$AB=t,this._$AM=e,this.options=a,this._$Cv=a?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,t=this._$AM;return t!==void 0&&i?.nodeType===11&&(i=t.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,t=this){i=U(this,i,t),at(i)?i===d||i==null||i===""?(this._$AH!==d&&this._$AR(),this._$AH=d):i!==this._$AH&&i!==D&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):Le(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==d&&at(this._$AH)?this._$AA.nextSibling.data=i:this.T(T.createTextNode(i)),this._$AH=i}$(i){let{values:t,_$litType$:e}=i,a=typeof e=="number"?this._$AC(i):(e.el===void 0&&(e.el=st.createElement(De(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===a)this._$AH.p(t);else{let n=new mt(a,this),o=n.u(this.options);n.p(t),this.T(o),this._$AH=n}}_$AC(i){let t=Ae.get(i.strings);return t===void 0&&Ae.set(i.strings,t=new st(i)),t}k(i){Bt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,a=0;for(let n of i)a===t.length?t.push(e=new s(this.O(it()),this.O(it()),this,this.options)):e=t[a],e._$AI(n),a++;a<t.length&&(this._$AR(e&&e._$AB.nextSibling,a),t.length=a)}_$AR(i=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);i!==this._$AB;){let e=be(i).nextSibling;be(i).remove(),i=e}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,t,e,a,n){this.type=1,this._$AH=d,this._$AN=void 0,this.element=i,this.name=t,this._$AM=a,this.options=n,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=d}_$AI(i,t=this,e,a){let n=this.strings,o=!1;if(n===void 0)i=U(this,i,t,0),o=!at(i)||i!==this._$AH&&i!==D,o&&(this._$AH=i);else{let r=i,c,p;for(i=n[0],c=0;c<n.length-1;c++)p=U(this,r[e+c],t,c),p===D&&(p=this._$AH[c]),o||=!at(p)||p!==this._$AH[c],p===d?i=d:i!==d&&(i+=(p??"")+n[c+1]),this._$AH[c]=p}o&&!a&&this.j(i)}j(i){i===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},vt=class extends q{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===d?void 0:i}},wt=class extends q{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==d)}},bt=class extends q{constructor(i,t,e,a,n){super(i,t,e,a,n),this.type=5}_$AI(i,t=this){if((i=U(this,i,t,0)??d)===D)return;let e=this._$AH,a=i===d&&e!==d||i.capture!==e.capture||i.once!==e.once||i.passive!==e.passive,n=i!==d&&(e===d||a);a&&this.element.removeEventListener(this.name,this,e),n&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},yt=class{constructor(i,t,e){this.element=i,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(i){U(this,i)}},ze={M:qt,P,A:Ot,C:1,L:_e,R:mt,D:Le,V:U,I:V,H:q,N:wt,U:bt,B:vt,F:yt},Yi=Ut.litHtmlPolyfillSupport;Yi?.(st,V),(Ut.litHtmlVersions??=[]).push("3.3.3");var N=(s,i,t)=>{let e=t?.renderBefore??i,a=e._$litPart$;if(a===void 0){let n=t?.renderBefore??null;e._$litPart$=a=new V(i.insertBefore(it(),n),n,void 0,t??{})}return a._$AI(s),a};var Nt=globalThis,b=class extends E{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=N(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return D}};b._$litElement$=!0,b.finalized=!0,Nt.litElementHydrateSupport?.({LitElement:b});var Ki=Nt.litElementPolyfillSupport;Ki?.({LitElement:b});(Nt.litElementVersions??=[]).push("4.2.2");var Re={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ct=s=>(...i)=>({_$litDirective$:s,values:i}),H=class{constructor(i){}get _$AU(){return this._$AM._$AU}_$AT(i,t,e){this._$Ct=i,this._$AM=t,this._$Ci=e}_$AS(i,t){return this.update(i,t)}update(i,t){return this.render(...t)}};var{I:es}=ze;var Me=(s,i)=>i===void 0?s?._$litType$!==void 0:s?._$litType$===i;var Ji={},Fe=(s,i=Ji)=>s._$AH=i;var Ie=Ct(class extends H{constructor(){super(...arguments),this.key=d}render(s,i){return this.key=s,i}update(s,[i,t]){return i!==this.key&&(Fe(s),this.key=i),t}});var nt=class extends Error{constructor(t,e,a){super(t);this.deviceCode=e;this.outcomeUnknown=a}},Gi="Restart outcome is unknown. Check the device before trying again.",Zi="Application action outcome is unknown. Check the application before trying again.",xt="Installation outcome is unknown. Check applications before trying again.",Qi="Policy change outcome is unknown. Check the policy before trying again.",Te="License change outcome is unknown. Check the application before trying again.",$t=class{constructor(i){this.onStatus=i;this.socket=null;this.connected=!1;this.token="";this.nextId=0;this.pending=new Map}connect(i){this.disconnect(),this.onStatus("connecting"),this.openSocket(i)}openSocket(i){this.token=i;let t=new WebSocket(`ws://${location.host}/api/websocket`);this.socket=t,t.onopen=()=>{this.socket===t&&t.send(JSON.stringify({token:i}))},t.onmessage=e=>{if(this.socket!==t)return;let a=JSON.parse(e.data);if(a.type==="ready"){this.connected=!0,this.onStatus("connected");return}if(a.id===void 0)return;let n=this.pending.get(a.id);if(n){if(a.type==="discovery/device"){a.device&&n.onDiscovered?.(a.device);return}if(a.type==="discovery/warning"){a.message&&n.onWarning?.(a.message);return}clearTimeout(n.timer),this.pending.delete(a.id),a.error?n.reject(new Error(a.error.message)):n.resolve(a.result)}},t.onclose=e=>{if(this.socket===t){if(this.disconnect(),e.code===1008){this.onStatus("denied");return}this.onStatus("reconnecting"),this.reconnectTimer=setTimeout(()=>this.openSocket(i),2e3)}}}disconnect(){clearTimeout(this.reconnectTimer);let i=this.socket;this.socket=null,this.connected=!1,this.token="",i?.close();for(let t of this.pending.values())clearTimeout(t.timer),t.reject(new Error(t.unknownMessage??"Connection lost. Try again once reconnected."));this.pending.clear()}async installApplication(i,t){return this.uploadFile("/api/application-upload",i,t,{"X-Axis-Filename":encodeURIComponent(t.name)},xt)}async uploadLicense(i,t,e){return this.uploadFile("/api/application-license",i,e,{"X-Axis-Package":encodeURIComponent(t.name),"X-Axis-Version":encodeURIComponent(t.version),"X-Axis-Status":encodeURIComponent(t.status),"X-Axis-License-Status":encodeURIComponent(t.license_status)},Te)}async updateApplication(i,t,e){return this.requestWrite("/api/application-update",{"Content-Type":"application/json"},JSON.stringify({device:i,filename:e.package.filename,digest:e.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:e.warnings,confirmed:!0}),xt)}async replaceApplication(i,t,e,a){if(!e.replacement)throw new Error("Installation review is unavailable.");return this.requestWrite("/api/application-replace",{"Content-Type":"application/json"},JSON.stringify({device:i,filename:e.package.filename,digest:e.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:e.warnings,install_warnings:e.replacement.warnings,remove:a,confirmed:!0}),xt)}async installCatalogApplication(i,t){return this.requestWrite("/api/application-catalog-install",{"Content-Type":"application/json"},JSON.stringify({device:i,filename:t.package.filename,digest:t.package.digest,warnings:t.warnings,confirmed:!0}),xt)}async uploadFile(i,t,e,a,n){return this.requestWrite(i,{"X-Axis-Device":encodeURIComponent(t),...a,"X-Axis-Confirmed":"true","Content-Type":"application/octet-stream"},e,n)}async requestWrite(i,t,e,a){if(!this.connected||!this.token)throw new Error("Not connected.");let n;try{n=await fetch(i,{method:"POST",redirect:"error",headers:{"X-Axis-Token":this.token,...t},body:e})}catch{throw new Error(a)}let o;try{o=await n.json()}catch{throw new Error(a)}if(!n.ok){let r=o?.error?.message;throw new nt(typeof r=="string"?r:a,typeof o.error?.device_code=="number"?o.error.device_code:null,o.error?.outcome_unknown===!0)}if(o?.result!==null)throw new Error(a)}callWS(i,t,e,a){let n=this.socket;if(n?.readyState!==WebSocket.OPEN||!this.connected)return Promise.reject(new Error("Not connected."));let o=++this.nextId,r=i==="device/restart"?Gi:i==="device/application-action"?Zi:i==="device/application-policy-set"?Qi:i==="device/application-license-remove"?Te:void 0;return new Promise((c,p)=>{let h=setTimeout(()=>{this.pending.delete(o),p(new Error(r??"Request timed out."))},65e3);this.pending.set(o,{resolve:f=>c(f),reject:p,timer:h,onDiscovered:e,onWarning:a,unknownMessage:r}),n.send(JSON.stringify({id:o,type:i,...t}))})}};var Ue=s=>s.callWS("devices/list",{}),qe=(s,i,t)=>s.callWS("devices/discover",{stream:!0},i,t),Oe=(s,i)=>s.callWS("devices/save",i),Be=(s,i)=>s.callWS("device/settings",{device:i}),Ve=(s,i,t)=>s.callWS("device/configure",{device:i,...t}),Ne=(s,i)=>s.callWS("device/health",{device:i}),He=(s,i)=>s.callWS("device/architecture",{device:i}),je=(s,i)=>s.callWS("device/apis",{device:i}),We=(s,i)=>s.callWS("device/interfaces",{device:i}),Xe=(s,i,t)=>s.callWS("device/read",{device:i,name:t}),Ye=(s,i)=>s.callWS("device/restart",{device:i,confirmed:!0}),Ht=(s,i)=>s.callWS("device/applications",{device:i}),Ke=(s,i)=>s.callWS("device/application-support",{device:i}),Je=(s,i)=>s.callWS("device/acap-updates",{device:i}),Ge=(s,i)=>s.callWS("device/acap-install-candidates",{device:i}),Ze=(s,i,t)=>s.installCatalogApplication(i,t),Qe=(s,i,t,e)=>s.updateApplication(i,t,e),ti=(s,i)=>s.callWS("device/application-sdks",{device:i}),ei=(s,i)=>s.callWS("device/application-policy",{device:i}),ii=(s,i,t,e)=>s.callWS("device/application-policy-set",{device:i,previous:t,value:e,confirmed:!0}),ai=(s,i,t)=>s.callWS("device/application-license-remove",{device:i,package:t.name,version:t.version,status:t.status,license_status:t.license_status,confirmed:!0}),si=(s,i,t,e)=>s.uploadLicense(i,t,e),ni=(s,i,t)=>s.installApplication(i,t),oi=(s,i,t,e)=>s.callWS("device/application-action",{device:i,action:e,package:t.name,version:t.version,status:t.status,confirmed:!0});function j(s){return s.alias.trim()||s.discovery?.name.trim()||s.model.trim()||s.serial}var ta=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;function jt(s){let i=ta.exec(s);if(!i||i[0]!==s)return null;let t=i[4]?.split(".")??[];return t.some(e=>/^0\d+$/.test(e))?null:{numbers:i.slice(1,4).map(BigInt),prerelease:t}}function ri(s){return jt(s)!==null}function Wt(s,i){let t=jt(s),e=jt(i);if(!t||!e)return t?-1:e?1:0;for(let a=0;a<3;a++)if(t.numbers[a]!==e.numbers[a])return t.numbers[a]>e.numbers[a]?-1:1;if(!t.prerelease.length||!e.prerelease.length)return t.prerelease.length?1:e.prerelease.length?-1:0;for(let a=0;a<Math.min(t.prerelease.length,e.prerelease.length);a++){let n=t.prerelease[a],o=e.prerelease[a];if(n===o)continue;let r=/^\d+$/.test(n),c=/^\d+$/.test(o);return r!==c?r?1:-1:r?BigInt(n)>BigInt(o)?-1:1:n>o?-1:1}return e.prerelease.length-t.prerelease.length}var ea=v`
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
`,li=document.createElement("style");li.textContent=ea.cssText;document.head.append(li);var W=v`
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
`;var z=s=>(i,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(s,i)}):customElements.define(s,i)};var ia={attribute:!0,type:String,converter:tt,reflect:!1,hasChanged:ft},aa=(s=ia,i,t)=>{let{kind:e,metadata:a}=t,n=globalThis.litPropertyMetadata.get(a);if(n===void 0&&globalThis.litPropertyMetadata.set(a,n=new Map),e==="setter"&&((s=Object.create(s)).wrapped=!0),n.set(t.name,s),e==="accessor"){let{name:o}=t;return{set(r){let c=i.get.call(this);i.set.call(this,r),this.requestUpdate(o,c,s,!0,r)},init(r){return r!==void 0&&this.C(o,void 0,s,r),r}}}if(e==="setter"){let{name:o}=t;return function(r){let c=this[o];i.call(this,r),this.requestUpdate(o,c,s,!0,r)}}throw Error("Unsupported decorator location: "+e)};function u(s){return(i,t)=>typeof t=="object"?aa(s,i,t):((e,a,n)=>{let o=a.hasOwnProperty(n);return a.constructor.createProperty(n,e),o?Object.getOwnPropertyDescriptor(a,n):void 0})(s,i,t)}function ot(s){return u({...s,state:!0,attribute:!1})}var O=(s,i,t)=>(t.configurable=!0,t.enumerable=!0,Reflect.decorate&&typeof i!="object"&&Object.defineProperty(s,i,t),t);function Xt(s,i){return(t,e,a)=>{let n=o=>o.renderRoot?.querySelector(s)??null;if(i){let{get:o,set:r}=typeof e=="object"?t:a??(()=>{let c=Symbol();return{get(){return this[c]},set(p){this[c]=p}}})();return O(t,e,{get(){let c=o.call(this);return c===void 0&&(c=n(this),(c!==null||this.hasUpdated)&&r.call(this,c)),c}})}return O(t,e,{get(){return n(this)}})}}var rt=Ct(class extends H{constructor(s){if(super(s),s.type!==Re.ATTRIBUTE||s.name!=="class"||s.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(s){return" "+Object.keys(s).filter(i=>s[i]).join(" ")+" "}update(s,[i]){if(this.st===void 0){this.st=new Set,s.strings!==void 0&&(this.nt=new Set(s.strings.join(" ").split(/\s/).filter(e=>e!=="")));for(let e in i)i[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(i)}let t=s.element.classList;for(let e of this.st)e in i||(t.remove(e),this.st.delete(e));for(let e in i){let a=!!i[e];a===this.st.has(e)||this.nt?.has(e)||(a?(t.add(e),this.st.add(e)):(t.remove(e),this.st.delete(e)))}return D}});var A=s=>s??d;var pi=Symbol.for(""),sa=s=>{if(s?.r===pi)return s?._$litStatic$};var Yt=(s,...i)=>({_$litStatic$:i.reduce((t,e,a)=>t+(n=>{if(n._$litStatic$!==void 0)return n._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${n}. Use 'unsafeStatic' to pass non-literal values, but
            take care to ensure page security.`)})(e)+s[a+1],s[0]),r:pi}),ci=new Map,Kt=s=>(i,...t)=>{let e=t.length,a,n,o=[],r=[],c,p=0,h=!1;for(;p<e;){for(c=i[p];p<e&&(n=t[p],(a=sa(n))!==void 0);)c+=a+i[++p],h=!0;p!==e&&r.push(n),o.push(c),p++}if(p===e&&o.push(i[e]),h){let f=o.join("$$lit$$");(i=ci.get(f))===void 0&&(o.raw=o,ci.set(f,i=o)),t=r}return s(i,...t)},St=Kt(l),tn=Kt(Ee),en=Kt(Pe);var X=class extends Event{constructor(){super("wa-invalid",{bubbles:!0,cancelable:!1,composed:!0})}};var di={small:"s",medium:"m",large:"l"};var hi=new Set;function ui(s,i){i in di&&!hi.has(`${s}:${i}`)&&(hi.add(`${s}:${i}`),console.warn(`[${s}] size="${i}" is deprecated. Use size="${di[i]}" instead. The long-form value will be removed in the next major version.`))}var Y=class{constructor(i,...t){this.slotNames=[],this.handleSlotChange=e=>{let a=e.target;(this.slotNames.includes("[default]")&&!a.name||a.name&&this.slotNames.includes(a.name))&&this.host.requestUpdate()},(this.host=i).addController(this),this.slotNames=t}hasDefaultSlot(){return this.host.childNodes?[...this.host.childNodes].some(i=>{if(i.nodeType===Node.TEXT_NODE&&i.textContent.trim()!=="")return!0;if(i.nodeType===Node.ELEMENT_NODE){let t=i;if(t.tagName.toLowerCase()==="wa-visually-hidden")return!1;if(!t.hasAttribute("slot"))return!0}return!1}):!1}hasNamedSlot(i){return this.host.querySelector?.(`:scope > [slot="${i}"]`)!==null}test(i,t){return t&&this.host.didSSR&&!this.host.hasUpdated?!!this.host[t]:i==="[default]"?this.hasDefaultSlot():this.hasNamedSlot(i)}hostConnected(){let i=this.host.shadowRoot;i&&"addEventListener"in i&&i.addEventListener("slotchange",this.handleSlotChange)}hostDisconnected(){let i=this.host.shadowRoot;i&&"removeEventListener"in i&&i.removeEventListener("slotchange",this.handleSlotChange)}};var fi=()=>({checkValidity(s){let i=s.input,t={message:"",isValid:!0,invalidKeys:[]};if(!i)return t;let e=!0;if("checkValidity"in i&&(e=i.checkValidity()),e)return t;if(t.isValid=!1,"validationMessage"in i&&(t.message=i.validationMessage),!("validity"in i))return t.invalidKeys.push("customError"),t;for(let a in i.validity){if(a==="valid")continue;let n=a;i.validity[n]&&t.invalidKeys.push(n)}return t}});function R(s,i){let t={waitUntilFirstUpdate:!1,...i};return(e,a)=>{let{update:n}=e,o=Array.isArray(s)?s:[s];e.update=function(r){o.forEach(c=>{let p=c;if(r.has(p)){let h=r.get(p),f=this[p];h!==f&&(!t.waitUntilFirstUpdate||this.hasUpdated)&&this[a](h,f)}}),n.call(this,r)}}}var gi=()=>({observedAttributes:["custom-error"],checkValidity(s){let i={message:"",isValid:!0,invalidKeys:[]};return s.customError&&(i.message=s.customError,i.isValid=!1,i.invalidKeys=["customError"]),i}});var mi=v`:host {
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
`;var At=class extends Set{constructor(i,t=null){super(),this._existing=null,this._el=i,this._existing=t}add(i){super.add(i);let t=this._existing;if(t)try{t.add(i)}catch{t.add(`--${i}`)}else this._el.setAttribute(`state-${i}`,"");return this}delete(i){super.delete(i);let t=this._existing;return t?(t.delete(i),t.delete(`--${i}`)):this._el.removeAttribute(`state-${i}`),!0}has(i){return super.has(i)}clear(){for(let i of this)this.delete(i)}};if(typeof CSSStyleSheet<"u"){let s=CSSStyleSheet.prototype.replaceSync;Object.defineProperty(CSSStyleSheet.prototype,"replaceSync",{value:function(i){i=i.replace(/:state\(([^)]+)\)/g,":is(:state($1), :--$1, [state-$1])"),s.call(this,i)}})}var na=Object.defineProperty,oa=Object.getOwnPropertyDescriptor,wi=s=>{throw TypeError(s)},Jt=(s,i,t,e)=>{for(var a=e>1?void 0:e?oa(i,t):i,n=s.length-1,o;n>=0;n--)(o=s[n])&&(a=(e?o(i,t,a):o(a))||a);return e&&a&&na(i,t,a),a},bi=(s,i,t)=>i.has(s)||wi("Cannot "+t),ra=(s,i,t)=>(bi(s,i,"read from private field"),t?t.call(s):i.get(s)),la=(s,i,t)=>i.has(s)?wi("Cannot add the same private member more than once"):i instanceof WeakSet?i.add(s):i.set(s,t),ca=(s,i,t,e)=>(bi(s,i,"write to private field"),e?e.call(s,t):i.set(s,t),t),pa=/;\s+$/;function da(s){return s.replace(/[A-Z]/g,i=>`-${i.toLowerCase()}`)}function vi(s){let{property:i,value:t,element:e}=s;if(t){let a=e.getAttribute("style")||"";a&&(a.match(pa)||(a+=";"),a+=" ");let n=`${i}: ${t}`;return a.includes(n)?void 0:`${a}${n};`}return null}var Lt,S=class extends b{constructor(){super(),la(this,Lt,!1),this.initialReflectedProperties=new Map,this.didSSR=!!this.shadowRoot,this.customStates={set:(t,e)=>{if(this.internals?.states)try{e?this.internals.states.add(t):this.internals.states.delete(t)}catch(a){if(String(a).includes("must start with '--'"))console.error("Your browser implements an outdated version of CustomStateSet. Consider using a polyfill");else throw a}},has:t=>{if(!this.internals?.states)return!1;try{return this.internals.states.has(t)}catch{return!1}}};try{this.internals=this.attachInternals()}catch{console.error("Element internals are not supported in your browser. Consider using a polyfill")}this.customStates.set("wa-defined",!0);let i=this.constructor;for(let[t,e]of i.elementProperties)e.default==="inherit"&&e.initial!==void 0&&typeof t=="string"&&this.customStates.set(`initial-${t}-${e.initial}`,!0)}static get styles(){let i=Array.isArray(this.css)?this.css:this.css?[this.css]:[];return[mi,...i]}attachInternals(){let i=super.attachInternals();return Object.defineProperty(i,"states",{value:new At(this,i.states)}),i}connectedCallback(){super.connectedCallback(),this.didSSR||this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `)),this.didSSR&&this.updateComplete.then(()=>{this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `))})}attributeChangedCallback(i,t,e){ra(this,Lt)||(this.constructor.elementProperties.forEach((a,n)=>{a.reflect&&this[n]!=null&&this.initialReflectedProperties.set(n,this[n])}),ca(this,Lt,!0)),super.attributeChangedCallback(i,t,e)}willUpdate(i){super.willUpdate(i),this.initialReflectedProperties.forEach((t,e)=>{i.has(e)&&this[e]==null&&(this[e]=t)})}firstUpdated(i){super.firstUpdated(i),this.didSSR&&this.shadowRoot?.querySelectorAll("slot").forEach(t=>{t.dispatchEvent(new Event("slotchange",{bubbles:!0,composed:!1,cancelable:!1}))})}update(i){try{super.update(i)}catch(t){if(this.didSSR&&!this.hasUpdated){let e=new Event("lit-hydration-error",{bubbles:!0,composed:!0,cancelable:!1});e.error=t,this.dispatchEvent(e)}throw t}}setStyle(i,t){if(!this.style){let e=vi({property:da(i),value:t,element:this});e&&this.setAttribute("style",e);return}this.style[i]=t}setStyleProperty(i,t){if(!this.style){let e=vi({property:i,value:t,element:this});e&&this.setAttribute("style",e);return}this.style.setProperty(i,t)}relayNativeEvent(i,t){i.stopImmediatePropagation(),this.dispatchEvent(new i.constructor(i.type,{...i,...t}))}};Lt=new WeakMap;Jt([u()],S.prototype,"dir",2);Jt([u()],S.prototype,"lang",2);Jt([u({type:Boolean,reflect:!0,attribute:"did-ssr"})],S.prototype,"didSSR",2);var ha=Object.defineProperty,ua=Object.getOwnPropertyDescriptor,K=(s,i,t,e)=>{for(var a=e>1?void 0:e?ua(i,t):i,n=s.length-1,o;n>=0;n--)(o=s[n])&&(a=(e?o(i,t,a):o(a))||a);return e&&a&&ha(i,t,a),a},L=class extends S{constructor(){super(),this.name=null,this.disabled=!1,this.required=!1,this.assumeInteractionOn=["input"],this.validators=[],this.valueHasChanged=!1,this.hasInteracted=!1,this.customError=null,this.emittedEvents=[],this.emitInvalid=i=>{i.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new X))},this.handleInteraction=i=>{let t=this.emittedEvents;t.includes(i.type)||t.push(i.type),t.length===this.assumeInteractionOn?.length&&(this.hasInteracted=!0)},"addEventListener"in this&&this.addEventListener("invalid",this.emitInvalid)}static get validators(){return[gi()]}static get observedAttributes(){let i=new Set(super.observedAttributes||[]);for(let t of this.validators)if(t.observedAttributes)for(let e of t.observedAttributes)i.add(e);return[...i]}connectedCallback(){super.connectedCallback(),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.updateValidity()}):this.updateValidity(),this.assumeInteractionOn.forEach(i=>{this.addEventListener?.(i,this.handleInteraction)})}firstUpdated(...i){super.firstUpdated(...i),this.updateValidity()}willUpdate(i){if(!!1&&i.has("customError")&&(this.customError||(this.customError=null),this.setCustomValidity(this.customError||"")),i.has("value")||i.has("disabled")||i.has("defaultValue")){let t=this.value;this.updateFormValue(t)}i.has("disabled")&&(this.customStates.set("disabled",this.disabled),(this.hasAttribute("disabled")||!!1&&!this.matches(":disabled"))&&this.toggleAttribute("disabled",this.disabled)),super.willUpdate(i),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>this.updateValidity()):this.updateValidity()}updateFormValue(i){if(Array.isArray(i)){if(this.name){let t=new FormData;for(let e of i)t.append(this.name,e);this.setValue(t,t)}}else this.setValue(i,i)}get labels(){return this.internals.labels}getForm(){return this.internals.form}set form(i){i?this.setAttribute("form",i):this.removeAttribute("form")}get form(){return this.internals.form}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}get validationTarget(){return this.input||void 0}setValidity(...i){let t=i[0],e=i[1],a=i[2];a||(a=this.validationTarget),this.internals.setValidity(t,e,a||void 0),this.requestUpdate("validity"),this.setCustomStates()}setCustomStates(){let i=!!this.required,t=this.internals.validity.valid,e=this.hasInteracted;this.customStates.set("required",i),this.customStates.set("optional",!i),this.customStates.set("invalid",!t),this.customStates.set("valid",t),this.customStates.set("user-invalid",!t&&e),this.customStates.set("user-valid",t&&e)}setCustomValidity(i){if(!i){this.customError=null,this.setValidity({});return}this.customError=i,this.setValidity({customError:!0},i,this.validationTarget)}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.updateValidity()}formDisabledCallback(i){this.disabled=i,this.updateValidity()}formStateRestoreCallback(i,t){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.value=i,t==="restore"&&this.resetValidity(),this.updateValidity()}):(this.value=i,t==="restore"&&this.resetValidity(),this.updateValidity())}setValue(...i){let[t,e]=i;this.internals.setFormValue(t,e)}get allValidators(){let i=this.constructor.validators||[],t=this.validators||[];return[...i,...t]}resetValidity(){this.setCustomValidity(""),this.setValidity({})}updateValidity(){if(this.disabled||this.hasAttribute("disabled")||!this.willValidate){this.resetValidity();return}let i=this.allValidators;if(!i?.length)return;let t={customError:!!this.customError},e=this.validationTarget||this.input||void 0,a="";for(let n of i){let{isValid:o,message:r,invalidKeys:c}=n.checkValidity(this);o||(a||(a=r),c?.length>=0&&c.forEach(p=>t[p]=!0))}a||(a=this.validationMessage),this.setValidity(t,a,e)}};L.formAssociated=!0;K([u({reflect:!0})],L.prototype,"name",2);K([u({type:Boolean})],L.prototype,"disabled",2);K([u({state:!0,attribute:!1})],L.prototype,"valueHasChanged",2);K([u({state:!0,attribute:!1})],L.prototype,"hasInteracted",2);K([u({attribute:"custom-error",reflect:!0})],L.prototype,"customError",2);K([u({attribute:!1,state:!0,type:Object})],L.prototype,"validity",1);var kt=v`:host([size="xs"]) {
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
`;var yi=v`:where(:root),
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
`;var Gt=new Set,J=new Map,_,Zt="ltr",Qt="en",Ci=typeof MutationObserver<"u"&&typeof document<"u"&&typeof document.documentElement<"u";if(Ci){let s=new MutationObserver(xi);Zt=document.documentElement.dir||"ltr",Qt=document.documentElement.lang||navigator.language,s.observe(document.documentElement,{attributes:!0,attributeFilter:["dir","lang"]})}function ct(...s){s.map(i=>{let t=i.$code.toLowerCase();J.has(t)?J.set(t,Object.assign(Object.assign({},J.get(t)),i)):J.set(t,i),_||(_=i)}),xi()}function xi(){Ci&&(Zt=document.documentElement.dir||"ltr",Qt=document.documentElement.lang||navigator.language),[...Gt.keys()].map(s=>{typeof s.requestUpdate=="function"&&s.requestUpdate()})}var Et=class{constructor(i){this.host=i,this.host.addController(this)}hostConnected(){Gt.add(this.host)}hostDisconnected(){Gt.delete(this.host)}dir(){return`${this.host.dir||Zt}`.toLowerCase()}lang(){let i=`${this.host.lang||Qt}`.toLowerCase().replace(/_/g,"-");try{return new Intl.Locale(i),i}catch{return _?_.$code.toLowerCase():"en"}}getTranslationData(i){var t,e;let a;try{a=new Intl.Locale(i.replace(/_/g,"-"))}catch{return{locale:void 0,language:"",region:"",primary:void 0,secondary:void 0}}let n=a.language.toLowerCase(),o=(e=(t=a.region)===null||t===void 0?void 0:t.toLowerCase())!==null&&e!==void 0?e:"",r=J.get(`${n}-${o}`),c=J.get(n);return{locale:a,language:n,region:o,primary:r,secondary:c}}exists(i,t){var e;let{primary:a,secondary:n}=this.getTranslationData((e=t.lang)!==null&&e!==void 0?e:this.lang());return t=Object.assign({includeFallback:!1},t),!!(a&&a[i]||n&&n[i]||t.includeFallback&&_&&_[i])}term(i,...t){let{primary:e,secondary:a}=this.getTranslationData(this.lang()),n;if(e&&e[i])n=e[i];else if(a&&a[i])n=a[i];else if(_&&_[i])n=_[i];else return console.error(`No translation found for: ${String(i)}`),String(i);return typeof n=="function"?n(...t):n}date(i,t){return i=new Date(i),new Intl.DateTimeFormat(this.lang(),t).format(i)}number(i,t){return i=Number(i),isNaN(i)?"":new Intl.NumberFormat(this.lang(),t).format(i)}relativeTime(i,t,e){return new Intl.RelativeTimeFormat(this.lang(),e).format(i,t)}};var $i={$code:"en",$name:"English",$dir:"ltr",allTagsRemoved:"All tags removed",am:"AM",autosizeColumn:"Autosize column",captions:"Captions",carousel:"Carousel",chooseDate:"Choose date",chooseDecade:"Choose decade",chooseMonth:"Choose month",chooseTime:"Choose time",chooseYear:"Choose year",clearEntry:"Clear entry",clearFilter:"Clear filter",clearSort:"Clear sort",close:"Close",closeCalendar:"Close calendar",closeTimeInput:"Close time picker",collapseRow:"Collapse row",columnMenu:"Column options",columnMovedToPosition:(s,i,t)=>`${s} moved to position ${i} of ${t}`,columns:"Columns",compactPageXOfY:(s,i)=>`${s} of ${i}`,completed:"Completed",copied:"Copied",copy:"Copy",createOption:s=>`Create "${s}"`,currentlyPlaying:"currently playing",currentValue:"Current value",date:"Date",datePickerKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the calendar.",day:"Day",dayPeriod:"AM/PM",decrement:"Decrement",deselectAllRows:"Deselect all rows",disabled:"Disabled",dropFileHere:"Drop file here or click to browse",dropFilesHere:"Drop files here or click to browse",empty:"Empty",endDate:"End date",enterFullscreen:"Enter fullscreen",error:"Error",exitFullscreen:"Exit fullscreen",expandRow:"Expand row",filterByColumn:s=>`Filter by ${s}`,filterFrom:"From",filterMax:"Max",filterMin:"Min",filterTo:"To",firstPage:"First page",goToSlide:(s,i)=>`Go to slide ${s} of ${i}`,hideColumn:"Hide column",hidePassword:"Hide password",hour:"Hour",incompleteDate:"Enter a valid date.",increment:"Increment",jumpBackwardX:s=>`Jump back ${s} pages`,jumpForwardX:s=>`Jump forward ${s} pages`,lastPage:"Last page",loading:"Loading",locked:"Locked",minute:"Minute",month:"Month",moreOptions:"More Options",mute:"Mute",nextDecade:"Next decade",nextMonth:"Next month",nextPage:"Next page",nextSlide:"Next slide",nextVideo:"Next Video",nextYear:"Next year",noData:"No data",noOptions:"No options",noResults:"No matching results",notCompleted:"Not completed",now:"Now",numCharacters:s=>s===1?"1 character":`${s} characters`,numCharactersRemaining:s=>s===1?"1 character remaining":`${s} characters remaining`,numOptionsAvailable:s=>s===0?"No options available":s===1?"1 option available":`${s} options available`,numOptionsSelected:s=>s===0?"No options selected":s===1?"1 option selected":`${s} options selected`,numRowsCopied:s=>s===1?"1 row copied":`${s} rows copied`,numRowsSelected:s=>s===1?"1 row selected":`${s} rows selected`,optionPosition:(s,i,t)=>`${s}, ${i} of ${t}`,optionsLoadError:"Options could not be loaded",pageXOfY:(s,i)=>`Page ${s} of ${i}`,pagination:"Pagination",pause:"Pause",pauseAnimation:"Pause animation",pictureInPicture:"Picture in picture",pinLeft:"Pin left",pinRight:"Pin right",play:"Play",playAnimation:"Play animation",playbackSpeed:"Playback speed",playlist:"Playlist",pm:"PM",previousDecade:"Previous decade",previousMonth:"Previous month",previousPage:"Previous page",previousSlide:"Previous slide",previousVideo:"Previous video",previousYear:"Previous year",progress:"Progress",rangeTooLong:s=>s===1?"Select a range no longer than 1 day":`Select a range no longer than ${s} days`,rangeTooShort:s=>s===1?"Select a range at least 1 day long":`Select a range at least ${s} days long`,readonly:"Read-only",remove:"Remove",resetColumns:"Reset columns",resize:"Resize",resizeColumn:"Resize column",rowsPerPage:"Rows per page",scrollableRegion:"Scrollable region",scrollToEnd:"Scroll to end",scrollToStart:"Scroll to start",search:"Search",second:"Second",seek:"Seek",seekProgress:(s,i)=>`${s} of ${i}`,selectAColorFromTheScreen:"Select a color from the screen",selectAllRows:"Select all rows",selected:"Selected",selectedDateLabel:s=>`Selected: ${s}`,selectedRangeLabel:s=>`Selected range: ${s}`,selectGroup:"Select group",selectionCleared:"Selection cleared",selectRow:"Select row",showingNofMRows:(s,i)=>`Showing ${s} of ${i} rows`,showingXtoYofZ:(s,i,t)=>`${s}\u2013${i} of ${t}`,showPassword:"Show password",slideNum:s=>`Slide ${s}`,sortAscending:"Sort ascending",sortColumn:"Sort column",sortDescending:"Sort descending",startDate:"Start date",steps:"Steps",stepXOfY:(s,i)=>`Step ${s} of ${i}`,tagAdded:s=>`${s} added`,tagAlreadyAdded:s=>`${s} is already added`,tagInputKeyboardHelp:"Press Backspace or Delete to remove this tag.",tagRemoved:s=>`${s} removed`,time:"Time",timeInputKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the time picker.",today:"Today",toggleColorFormat:"Toggle color format",tooFewTags:s=>s===1?"Add at least 1 tag":`Add at least ${s} tags`,tooManyTags:s=>s===1?"Add no more than 1 tag":`Add no more than ${s} tags`,unmute:"Unmute",unpin:"Unpin",unpinColumn:"Unpin column",videoPlayer:"Video player",volume:"Volume",year:"Year",zoomIn:"Zoom in",zoomOut:"Zoom out"};ct($i);var Si=$i;var G=class extends Et{lang(){return this.host.didSSR&&!this.host.hasUpdated?this.host.lang||"en":super.lang()}};ct(Si);var Pt=class extends Event{constructor(){super("wa-error",{bubbles:!0,cancelable:!1,composed:!0})}};var Dt=class extends Event{constructor(){super("wa-load",{bubbles:!0,cancelable:!1,composed:!0})}};var Ai=v`:host {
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
`;var fa="",te="";function Li(){return fa.replace(/\/$/,"")}function ga(s){te=s}function ki(){if(!te){let s=document.querySelector("[data-fa-kit-code]");s&&ga(s.getAttribute("data-fa-kit-code")||"")}return te}var Ei="7.3.0";function ma(s,i,t){let e="solid";return i==="chisel"&&(e="chisel-regular"),i==="etch"&&(e="etch-solid"),i==="graphite"&&(e="graphite-thin"),i==="jelly"&&(e="jelly-regular",t==="duo-regular"&&(e="jelly-duo-regular"),t==="fill-regular"&&(e="jelly-fill-regular")),i==="jelly-duo"&&(e="jelly-duo-regular"),i==="jelly-fill"&&(e="jelly-fill-regular"),i==="notdog"&&(t==="solid"&&(e="notdog-solid"),t==="duo-solid"&&(e="notdog-duo-solid")),i==="notdog-duo"&&(e="notdog-duo-solid"),i==="slab"&&((t==="solid"||t==="regular")&&(e="slab-regular"),t==="press-regular"&&(e="slab-press-regular")),i==="slab-press"&&(e="slab-press-regular"),i==="slab-duo"&&(e="slab-duo-regular"),i==="slab-press-duo"&&(e="slab-press-duo-regular"),i==="thumbprint"&&(e="thumbprint-light"),i==="utility"&&(e="utility-semibold"),i==="utility-duo"&&(e="utility-duo-semibold"),i==="utility-fill"&&(e="utility-fill-semibold"),i==="whiteboard"&&(e="whiteboard-semibold"),i==="mosaic"&&(e="mosaic-solid"),i==="pixel"&&(e="pixel-regular"),i==="vellum"&&(e="vellum-solid"),i==="classic"&&(t==="thin"&&(e="thin"),t==="light"&&(e="light"),t==="regular"&&(e="regular"),t==="solid"&&(e="solid")),i==="duotone"&&(t==="thin"&&(e="duotone-thin"),t==="light"&&(e="duotone-light"),t==="regular"&&(e="duotone-regular"),t==="solid"&&(e="duotone")),i==="sharp"&&(t==="thin"&&(e="sharp-thin"),t==="light"&&(e="sharp-light"),t==="regular"&&(e="sharp-regular"),t==="solid"&&(e="sharp-solid")),i==="sharp-duotone"&&(t==="thin"&&(e="sharp-duotone-thin"),t==="light"&&(e="sharp-duotone-light"),t==="regular"&&(e="sharp-duotone-regular"),t==="solid"&&(e="sharp-duotone-solid")),i==="brands"&&(e="brands"),e}function va(s,i,t){let e=ma(s,i,t),a=Li();if(a)return`${a}/${e}/${s}.svg`;let n=ki();return n.length>0?`https://ka-p.fontawesome.com/releases/v${Ei}/svgs/${e}/${s}.svg?token=${encodeURIComponent(n)}`:`https://ka-f.fontawesome.com/releases/v${Ei}/svgs/${e}/${s}.svg`}var wa={name:"default",resolver:(s,i="classic",t="solid")=>va(s,i,t),mutator:(s,i)=>{if(s.hasAttribute("fill")||s.setAttribute("fill","currentColor"),i?.family&&!s.hasAttribute("data-duotone-initialized")){let{family:t,variant:e}=i;if(t==="duotone"||t==="sharp-duotone"||t==="notdog-duo"||t==="notdog"&&e==="duo-solid"||t==="jelly-duo"||t==="jelly"&&e==="duo-regular"||t==="utility-duo"||t==="slab-duo"||t==="slab-press-duo"||t==="thumbprint"){let a=[...s.querySelectorAll("path")],n=a.find(r=>!r.hasAttribute("opacity")),o=a.find(r=>r.hasAttribute("opacity"));if(!n||!o)return;if(n.setAttribute("data-duotone-primary",""),o.setAttribute("data-duotone-secondary",""),i.swapOpacity&&n&&o){let r=o.getAttribute("opacity")||"0.4";n.style.setProperty("--path-opacity",r),o.style.setProperty("--path-opacity","1")}s.setAttribute("data-duotone-initialized","")}}}},Pi=wa;function ba(s){return`data:image/svg+xml,${encodeURIComponent(s)}`}var ee={solid:{"arrow-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/></svg>',"arrow-up":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"/></svg>',backward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M236.3 107.1C247.9 96 265 92.9 279.7 99.2C294.4 105.5 304 120 304 136L304 272.3L476.3 107.2C487.9 96 505 92.9 519.7 99.2C534.4 105.5 544 120 544 136L544 504C544 520 534.4 534.5 519.7 540.8C505 547.1 487.9 544 476.3 532.9L304 367.7L304 504C304 520 294.4 534.5 279.7 540.8C265 547.1 247.9 544 236.3 532.9L44.3 348.9C36.5 341.3 32 330.9 32 320C32 309.1 36.5 298.7 44.3 291.1L236.3 107.1z"/></svg>',"backward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M491 100.8C478.1 93.8 462.3 94.5 450 102.6L192 272.1L192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 512C128 529.7 142.3 544 160 544C177.7 544 192 529.7 192 512L192 367.9L450 537.5C462.3 545.6 478 546.3 491 539.3C504 532.3 512 518.8 512 504.1L512 136.1C512 121.4 503.9 107.9 491 100.9z"/></svg>',bars:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>',"angles-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M77.3 256 214.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256zm192 0L406.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L269.3 256z"/></svg>',"angles-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.7 256 297.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L434.7 256zm-192 0L105.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256z"/></svg>',check:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"/></svg>',"chevron-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>',"chevron-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>',"chevron-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>',circle:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"/></svg>',"closed-captioning":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 192C64 156.7 92.7 128 128 128L512 128C547.3 128 576 156.7 576 192L576 448C576 483.3 547.3 512 512 512L128 512C92.7 512 64 483.3 64 448L64 192zM216 272L248 272C252.4 272 256 275.6 256 280C256 293.3 266.7 304 280 304C293.3 304 304 293.3 304 280C304 249.1 278.9 224 248 224L216 224C185.1 224 160 249.1 160 280L160 360C160 390.9 185.1 416 216 416L248 416C278.9 416 304 390.9 304 360C304 346.7 293.3 336 280 336C266.7 336 256 346.7 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 280C208 275.6 211.6 272 216 272zM384 280C384 275.6 387.6 272 392 272L424 272C428.4 272 432 275.6 432 280C432 293.3 442.7 304 456 304C469.3 304 480 293.3 480 280C480 249.1 454.9 224 424 224L392 224C361.1 224 336 249.1 336 280L336 360C336 390.9 361.1 416 392 416L424 416C454.9 416 480 390.9 480 360C480 346.7 469.3 336 456 336C442.7 336 432 346.7 432 360C432 364.4 428.4 368 424 368L392 368C387.6 368 384 364.4 384 360L384 280z"/></svg>',"closed-captioning-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M39 39.1C48.4 29.7 63.6 29.7 72.9 39.1L161.8 128L512 128C547.3 128 576 156.7 576 192L576 448C576 473.5 561.1 495.4 539.6 505.8L601 567.1C610.4 576.5 610.4 591.7 601 601C591.6 610.3 576.4 610.4 567.1 601L39 73.1C29.7 63.7 29.7 48.5 39 39.1zM384 350.1L384 279.9C384 275.5 387.6 271.9 392 271.9L424 271.9C428.4 271.9 432 275.5 432 279.9C432 293.2 442.7 303.9 456 303.9C469.3 303.9 480 293.2 480 279.9C480 249 454.9 223.9 424 223.9L392 223.9C361.1 223.9 336 249 336 279.9L336 302.1L384 350.1zM445.5 411.6C465.7 403.2 480 383.2 480 359.9C480 346.6 469.3 335.9 456 335.9C442.7 335.9 432 346.6 432 359.9C432 364.3 428.4 367.9 424 367.9L401.8 367.9L445.5 411.6zM162.3 264.1C160.8 269.1 160 274.5 160 280L160 360C160 390.9 185.1 416 216 416L248 416C266.1 416 282.1 407.5 292.4 394.2L410.2 512L128 512C92.7 512 64 483.3 64 448L64 192C64 184.2 65.4 176.7 68 169.8L162.3 264.1zM256.1 357.9C256 358.6 256 359.3 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 309.8L256.1 357.9z"/></svg>',compress:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/></svg>',ellipsis:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320zM264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320zM488 264C518.9 264 544 289.1 544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264z"/></svg>',"ellipsis-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>',expand:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/></svg>',eyedropper:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M341.6 29.2l-101.6 101.6-9.4-9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-9.4-9.4 101.6-101.6c39-39 39-102.2 0-141.1s-102.2-39-141.1 0zM55.4 323.3c-15 15-23.4 35.4-23.4 56.6l0 42.4-26.6 39.9c-8.5 12.7-6.8 29.6 4 40.4s27.7 12.5 40.4 4l39.9-26.6 42.4 0c21.2 0 41.6-8.4 56.6-23.4l109.4-109.4-45.3-45.3-109.4 109.4c-3 3-7.1 4.7-11.3 4.7l-36.1 0 0-36.1c0-4.2 1.7-8.3 4.7-11.3l109.4-109.4-45.3-45.3-109.4 109.4z"/></svg>',filter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 64C19.1 64 7.4 71.8 2.4 83.8S.2 109.5 9.4 118.6L192 301.3 192 416c0 8.5 3.4 16.6 9.4 22.6l64 64c9.2 9.2 22.9 11.9 34.9 6.9S320 492.9 320 480l0-178.7 182.6-182.6c9.2-9.2 11.9-22.9 6.9-34.9S492.9 64 480 64L32 64z"/></svg>',forward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M403.7 107.1C392.1 96 375 92.9 360.3 99.2C345.6 105.5 336 120 336 136L336 272.3L163.7 107.2C152.1 96 135 92.9 120.3 99.2C105.6 105.5 96 120 96 136L96 504C96 520 105.6 534.5 120.3 540.8C135 547.1 152.1 544 163.7 532.9L336 367.7L336 504C336 520 345.6 534.5 360.3 540.8C375 547.1 392.1 544 403.7 532.9L595.7 348.9C603.6 341.4 608 330.9 608 320C608 309.1 603.5 298.7 595.7 291.1L403.7 107.1z"/></svg>',file:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 234.5C512 217.5 505.3 201.2 493.3 189.2L386.7 82.7C374.7 70.7 358.5 64 341.5 64L192 64zM453.5 240L360 240C346.7 240 336 229.3 336 216L336 122.5L453.5 240z"/></svg>',"file-audio":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM389.8 307.7C380.7 301.4 368.3 303.6 362 312.7C355.7 321.8 357.9 334.2 367 340.5C390.9 357.2 406.4 384.8 406.4 416C406.4 447.2 390.8 474.9 367 491.5C357.9 497.8 355.7 510.3 362 519.3C368.3 528.3 380.8 530.6 389.8 524.3C423.9 500.5 446.4 460.8 446.4 416C446.4 371.2 424 331.5 389.8 307.7zM208 376C199.2 376 192 383.2 192 392L192 440C192 448.8 199.2 456 208 456L232 456L259.2 490C262.2 493.8 266.8 496 271.7 496L272 496C280.8 496 288 488.8 288 480L288 352C288 343.2 280.8 336 272 336L271.7 336C266.8 336 262.2 338.2 259.2 342L232 376L208 376zM336 448.2C336 458.9 346.5 466.4 354.9 459.8C367.8 449.5 376 433.7 376 416C376 398.3 367.8 382.5 354.9 372.2C346.5 365.5 336 373.1 336 383.8L336 448.3z"/></svg>',"file-code":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM282.2 359.6C290.8 349.5 289.7 334.4 279.6 325.8C269.5 317.2 254.4 318.3 245.8 328.4L197.8 384.4C190.1 393.4 190.1 406.6 197.8 415.6L245.8 471.6C254.4 481.7 269.6 482.8 279.6 474.2C289.6 465.6 290.8 450.4 282.2 440.4L247.6 400L282.2 359.6zM394.2 328.4C385.6 318.3 370.4 317.2 360.4 325.8C350.4 334.4 349.2 349.6 357.8 359.6L392.4 400L357.8 440.4C349.2 450.5 350.3 465.6 360.4 474.2C370.5 482.8 385.6 481.7 394.2 471.6L442.2 415.6C449.9 406.6 449.9 393.4 442.2 384.4L394.2 328.4z"/></svg>',"file-excel":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM292 330.7C284.6 319.7 269.7 316.7 258.7 324C247.7 331.3 244.7 346.3 252 357.3L291.2 416L252 474.7C244.6 485.7 247.6 500.6 258.7 508C269.8 515.4 284.6 512.4 292 501.3L320 459.3L348 501.3C355.4 512.3 370.3 515.3 381.3 508C392.3 500.7 395.3 485.7 388 474.7L348.8 416L388 357.3C395.4 346.3 392.4 331.4 381.3 324C370.2 316.6 355.4 319.6 348 330.7L320 372.7L292 330.7z"/></svg>',"file-image":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM256 320C256 302.3 241.7 288 224 288C206.3 288 192 302.3 192 320C192 337.7 206.3 352 224 352C241.7 352 256 337.7 256 320zM220.6 512L419.4 512C435.2 512 448 499.2 448 483.4C448 476.1 445.2 469 440.1 463.7L343.3 361.9C337.3 355.6 328.9 352 320.1 352L319.8 352C311 352 302.7 355.6 296.6 361.9L199.9 463.7C194.8 469 192 476.1 192 483.4C192 499.2 204.8 512 220.6 512z"/></svg>',"file-pdf":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/></svg>',"file-powerpoint":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM280 320C266.7 320 256 330.7 256 344L256 488C256 501.3 266.7 512 280 512C293.3 512 304 501.3 304 488L304 464L328 464C367.8 464 400 431.8 400 392C400 352.2 367.8 320 328 320L280 320zM328 416L304 416L304 368L328 368C341.3 368 352 378.7 352 392C352 405.3 341.3 416 328 416z"/></svg>',"file-video":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM208 368L208 464C208 481.7 222.3 496 240 496L336 496C353.7 496 368 481.7 368 464L368 440L403 475C406.2 478.2 410.5 480 415 480C424.4 480 432 472.4 432 463L432 368.9C432 359.5 424.4 351.9 415 351.9C410.5 351.9 406.2 353.7 403 356.9L368 391.9L368 367.9C368 350.2 353.7 335.9 336 335.9L240 335.9C222.3 335.9 208 350.2 208 367.9z"/></svg>',"file-word":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM263.4 338.8C260.5 325.9 247.7 317.7 234.8 320.6C221.9 323.5 213.7 336.3 216.6 349.2L248.6 493.2C250.9 503.7 260 511.4 270.8 512C281.6 512.6 291.4 505.9 294.8 495.6L320 419.9L345.2 495.6C348.6 505.8 358.4 512.5 369.2 512C380 511.5 389.1 503.8 391.4 493.2L423.4 349.2C426.3 336.3 418.1 323.4 405.2 320.6C392.3 317.8 379.4 325.9 376.6 338.8L363.4 398.2L342.8 336.4C339.5 326.6 330.4 320 320 320C309.6 320 300.5 326.6 297.2 336.4L276.6 398.2L263.4 338.8z"/></svg>',"file-zipper":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM192 136C192 149.3 202.7 160 216 160L264 160C277.3 160 288 149.3 288 136C288 122.7 277.3 112 264 112L216 112C202.7 112 192 122.7 192 136zM192 232C192 245.3 202.7 256 216 256L264 256C277.3 256 288 245.3 288 232C288 218.7 277.3 208 264 208L216 208C202.7 208 192 218.7 192 232zM256 304L224 304C206.3 304 192 318.3 192 336L192 384C192 410.5 213.5 432 240 432C266.5 432 288 410.5 288 384L288 336C288 318.3 273.7 304 256 304zM240 368C248.8 368 256 375.2 256 384C256 392.8 248.8 400 240 400C231.2 400 224 392.8 224 384C224 375.2 231.2 368 240 368z"/></svg>',"forward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z"/></svg>',gauge:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm320 96c0-26.9-16.5-49.9-40-59.3L280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 172.7c-23.5 9.5-40 32.5-40 59.3 0 35.3 28.7 64 64 64s64-28.7 64-64zM144 176a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm-16 80a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM400 144a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"/></svg>',gear:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>',"grip-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M128 40c0-22.1-17.9-40-40-40L40 0C17.9 0 0 17.9 0 40L0 88c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM0 424l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 40c0-22.1-17.9-40-40-40L232 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM192 232l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 424c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>',indeterminate:'<svg part="indeterminate-icon" class="icon" viewBox="0 0 16 16"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round"><g stroke="currentColor" stroke-width="2"><g transform="translate(2.285714 6.857143)"><path d="M10.2857143,1.14285714 L1.14285714,1.14285714"/></g></g></g></svg>',"magnifying-glass":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>',minus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"/></svg>',pause:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"/></svg>',"picture-in-picture":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 32c35.3 0 64 28.7 64 64l0 112-64 0 0-112-384 0 0 320 144 0 0 64-144 0-6.5-.3c-30.1-3.1-54.1-27-57.1-57.1L0 416 0 96C0 62.9 25.2 35.6 57.5 32.3L64 32 448 32zm16 224c26.5 0 48 21.5 48 48l0 128c0 26.5-21.5 48-48 48l-160 0c-26.5 0-48-21.5-48-48l0-128c0-26.5 21.5-48 48-48l160 0z"/></svg>',play:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"/></svg>',"play-circle":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zM188.3 147.1c-7.6 4.2-12.3 12.3-12.3 20.9l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88c-7.4-4.5-16.7-4.7-24.3-.5z"/></svg>',plus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M309.5-18.9c-4.1-8-12.4-13.1-21.4-13.1s-17.3 5.1-21.4 13.1L193.1 125.3 33.2 150.7c-8.9 1.4-16.3 7.7-19.1 16.3s-.5 18 5.8 24.4l114.4 114.5-25.2 159.9c-1.4 8.9 2.3 17.9 9.6 23.2s16.9 6.1 25 2L288.1 417.6 432.4 491c8 4.1 17.7 3.3 25-2s11-14.2 9.6-23.2L441.7 305.9 556.1 191.4c6.4-6.4 8.6-15.8 5.8-24.4s-10.1-14.9-19.1-16.3L383 125.3 309.5-18.9z"/></svg>',"table-columns":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 128 0 0-256-128 0zm320 0l-128 0 0 256 128 0 0-256z"/></svg>',thumbtack:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"/></svg>',"up-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M406.6 502.6l96-96c9.2-9.2 11.9-22.9 6.9-34.9S492.9 352 480 352l-64 0 0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 320-64 0c-12.9 0-24.6 7.8-29.6 19.8s-2.2 25.7 6.9 34.9l96 96c12.5 12.5 32.8 12.5 45.3 0zM150.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-9.2 9.2-11.9 22.9-6.9 34.9S19.1 160 32 160l64 0 0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320 64 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-96-96z"/></svg>',upload:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>',user:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"/></svg>',volume:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM441.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C443.3 170.7 464 210.9 464 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-low":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',xmark:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>'},regular:{calendar:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M216 64C229.3 64 240 74.7 240 88L240 128L400 128L400 88C400 74.7 410.7 64 424 64C437.3 64 448 74.7 448 88L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 88C192 74.7 202.7 64 216 64zM216 176L160 176C151.2 176 144 183.2 144 192L144 240L496 240L496 192C496 183.2 488.8 176 480 176L216 176zM144 288L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 288L144 288z"/></svg>',"circle-question":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256-80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',"circle-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM167 167c-9.4 9.4-9.4 24.6 0 33.9l55 55-55 55c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l55-55 55 55c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-55-55 55-55c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-55 55-55-55c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',clock:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z"/></svg>',copy:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l133.5 0c4.2 0 8.3 1.7 11.3 4.7l58.5 58.5c3 3 4.7 7.1 4.7 11.3L400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-197.5c0-17-6.7-33.3-18.7-45.3L370.7 18.7C358.7 6.7 342.5 0 325.5 0L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-48 0 0 16c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l16 0 0-48-16 0z"/></svg>',eye:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288 80C222.8 80 169.2 109.6 128.1 147.7 89.6 183.5 63 226 49.4 256 63 286 89.6 328.5 128.1 364.3 169.2 402.4 222.8 432 288 432s118.8-29.6 159.9-67.7C486.4 328.5 513 286 526.6 256 513 226 486.4 183.5 447.9 147.7 406.8 109.6 353.2 80 288 80zM95.4 112.6C142.5 68.8 207.2 32 288 32s145.5 36.8 192.6 80.6c46.8 43.5 78.1 95.4 93 131.1 3.3 7.9 3.3 16.7 0 24.6-14.9 35.7-46.2 87.7-93 131.1-47.1 43.7-111.8 80.6-192.6 80.6S142.5 443.2 95.4 399.4c-46.8-43.5-78.1-95.4-93-131.1-3.3-7.9-3.3-16.7 0-24.6 14.9-35.7 46.2-87.7 93-131.1zM288 336c44.2 0 80-35.8 80-80 0-29.6-16.1-55.5-40-69.3-1.4 59.7-49.6 107.9-109.3 109.3 13.8 23.9 39.7 40 69.3 40zm-79.6-88.4c2.5 .3 5 .4 7.6 .4 35.3 0 64-28.7 64-64 0-2.6-.2-5.1-.4-7.6-37.4 3.9-67.2 33.7-71.1 71.1zm45.6-115c10.8-3 22.2-4.5 33.9-4.5 8.8 0 17.5 .9 25.8 2.6 .3 .1 .5 .1 .8 .2 57.9 12.2 101.4 63.7 101.4 125.2 0 70.7-57.3 128-128 128-61.6 0-113-43.5-125.2-101.4-1.8-8.6-2.8-17.5-2.8-26.6 0-11 1.4-21.8 4-32 .2-.7 .3-1.3 .5-1.9 11.9-43.4 46.1-77.6 89.5-89.5z"/></svg>',"eye-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM176.9 111.1c32.1-18.9 69.2-31.1 111.1-31.1 65.2 0 118.8 29.6 159.9 67.7 38.5 35.7 65.1 78.3 78.6 108.3-13.6 30-40.2 72.5-78.6 108.3-3.1 2.8-6.2 5.6-9.4 8.4L393.8 328c14-20.5 22.2-45.3 22.2-72 0-70.7-57.3-128-128-128-26.7 0-51.5 8.2-72 22.2l-39.1-39.1zm182 182l-108-108c11.1-5.8 23.7-9.1 37.1-9.1 44.2 0 80 35.8 80 80 0 13.4-3.3 26-9.1 37.1zM103.4 173.2l-34-34c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6L352.2 422c-20 6.4-41.4 10-64.2 10-65.2 0-118.8-29.6-159.9-67.7-38.5-35.7-65.1-78.3-78.6-108.3 10.4-23.1 28.6-53.6 54-82.8z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"/></svg>'}},ya={name:"system",resolver:(s,i="classic",t="solid")=>{let a=ee[t][s]??ee.regular[s]??ee.regular["circle-question"];return a?ba(a):""},mutator:s=>{s.hasAttribute("fill")||s.setAttribute("fill","currentColor")}},Di=ya;var Ca="classic",xa=[Pi,Di],_i=new Set;function zi(s){_i.add(s)}function Ri(s){_i.delete(s)}function _t(s){return xa.find(i=>i.name===s)}function Mi(){return Ca}var $a=Object.defineProperty,Sa=Object.getOwnPropertyDescriptor,y=(s,i,t,e)=>{for(var a=e>1?void 0:e?Sa(i,t):i,n=s.length-1,o;n>=0;n--)(o=s[n])&&(a=(e?o(i,t,a):o(a))||a);return e&&a&&$a(i,t,a),a},pt=Symbol(),zt=Symbol(),ie,ae=new Map,w=class extends S{constructor(){super(...arguments),this.svg=null,this.autoWidth=!1,this.swapOpacity=!1,this.label="",this.library="default",this.rotate=0,this.resolveIcon=async(s,i)=>{let t;if(i?.spriteSheet){this.hasUpdated||await this.updateComplete,this.svg=l`<svg part="svg">
        <use part="use" href="${s}"></use>
      </svg>`,await this.updateComplete;let e=this.shadowRoot.querySelector("[part='svg']");return typeof i.mutator=="function"&&i.mutator(e,this),this.svg}try{if(t=await fetch(s,{mode:"cors"}),!t.ok)return t.status===410?pt:zt}catch{return zt}try{let e=document.createElement("div");e.innerHTML=await t.text();let a=e.firstElementChild;if(a?.tagName?.toLowerCase()!=="svg")return pt;ie||(ie=new DOMParser);let o=ie.parseFromString(a.outerHTML,"text/html").body.querySelector("svg");return o?(o.part.add("svg"),document.adoptNode(o)):pt}catch{return pt}}}connectedCallback(){super.connectedCallback(),zi(this)}firstUpdated(s){super.firstUpdated(s),this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`),this.setIcon()}disconnectedCallback(){super.disconnectedCallback(),Ri(this)}async getIconSource(){let s=_t(this.library),i=this.family||Mi();if(this.name&&s){let t=this.canvas==="auto"||this.autoWidth,e;try{e=await s.resolver(this.name,i,this.variant,t)}catch{e=void 0}return{url:e,fromLibrary:!0}}return{url:this.src,fromLibrary:!1}}handleLabelChange(){typeof this.label=="string"&&this.label.length>0?(this.setAttribute("role","img"),this.setAttribute("aria-label",this.label),this.removeAttribute("aria-hidden")):(this.removeAttribute("role"),this.removeAttribute("aria-label"),this.setAttribute("aria-hidden","true"))}async setIcon(){let{url:s,fromLibrary:i}=await this.getIconSource(),t=i?_t(this.library):void 0;if(!s){this.svg=null;return}let e=ae.get(s);e||(e=this.resolveIcon(s,t),ae.set(s,e));let a=await e;a===zt&&ae.delete(s);let n=await this.getIconSource();if(s===n.url){if(Me(a)){this.svg=a;return}switch(a){case zt:case pt:this.svg=null,this.dispatchEvent(new Pt);break;default:this.svg=a.cloneNode(!0),t?.mutator?.(this.svg,this),this.dispatchEvent(new Dt)}}}willUpdate(s){return this.style||this.setStyleProperty("--rotate-angle",`${this.rotate}deg`),super.willUpdate(s)}updated(s){super.updated(s);let i=_t(this.library);this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`);let t=this.shadowRoot?.querySelector("svg");t&&i?.mutator?.(t,this)}render(){return this.hasUpdated?this.svg:l`<svg part="svg" width="16" height="16" viewBox="0 0 16 16"></svg>`}};w.css=Ai;y([ot()],w.prototype,"svg",2);y([u({reflect:!0})],w.prototype,"name",2);y([u({reflect:!0})],w.prototype,"family",2);y([u({reflect:!0})],w.prototype,"variant",2);y([u({reflect:!0})],w.prototype,"canvas",2);y([u({attribute:"auto-width",type:Boolean,reflect:!0})],w.prototype,"autoWidth",2);y([u({attribute:"swap-opacity",type:Boolean,reflect:!0})],w.prototype,"swapOpacity",2);y([u()],w.prototype,"src",2);y([u()],w.prototype,"label",2);y([u({reflect:!0})],w.prototype,"library",2);y([u({type:Number,reflect:!0})],w.prototype,"rotate",2);y([u({type:String,reflect:!0})],w.prototype,"flip",2);y([u({type:String,reflect:!0})],w.prototype,"animation",2);y([R("label")],w.prototype,"handleLabelChange",1);y([R(["family","name","library","variant","src","autoWidth","canvas","swapOpacity"],{waitUntilFirstUpdate:!0})],w.prototype,"setIcon",1);w=y([z("wa-icon")],w);var Fi=v`:host {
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
`;var Aa=Object.defineProperty,La=Object.getOwnPropertyDescriptor,ka=(s,i,t,e)=>{for(var a=e>1?void 0:e?La(i,t):i,n=s.length-1,o;n>=0;n--)(o=s[n])&&(a=(e?o(i,t,a):o(a))||a);return e&&a&&Aa(i,t,a),a},se=class extends S{constructor(){super(...arguments),this.localize=new G(this)}render(){return l`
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
    `}};se.css=Fi;se=ka([z("wa-spinner")],se);var Ii=v`@layer wa-component {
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
`;var Ea=Object.defineProperty,Pa=Object.getOwnPropertyDescriptor,m=(s,i,t,e)=>{for(var a=e>1?void 0:e?Pa(i,t):i,n=s.length-1,o;n>=0;n--)(o=s[n])&&(a=(e?o(i,t,a):o(a))||a);return e&&a&&Ea(i,t,a),a},g=class extends L{constructor(){super(...arguments),this.assumeInteractionOn=["click"],this.hasSlotController=new Y(this,"[default]","start","end"),this.localize=new G(this),this.invalid=!1,this.isIconButton=!1,this.title="",this.accessibleLabel="",this.ariaLabel=null,this.variant="neutral",this.appearance="accent",this.size="m",this.withCaret=!1,this.withStart=!1,this.withEnd=!1,this.disabled=!1,this.loading=!1,this.pill=!1,this.type="button",this.iconTag="wa-icon"}static get validators(){return[...super.validators,fi()]}handleSizeChange(){ui(this.localName,this.size)}constructLightDOMButton(){let s=document.createElement("button");for(let i of this.attributes)i.name!=="style"&&s.setAttribute(i.name,i.value);return s.type=this.type,s.style.position="absolute !important",s.style.width="0 !important",s.style.height="0 !important",s.style.clipPath="inset(50%) !important",s.style.overflow="hidden !important",s.style.whiteSpace="nowrap !important",this.name&&(s.name=this.name),s.value=this.value||"",s}handleClick(s){if(this.disabled||this.loading){s.preventDefault(),s.stopImmediatePropagation();return}if(this.type!=="submit"&&this.type!=="reset"||!this.getForm())return;let t=this.constructLightDOMButton();this.parentElement?.append(t),t.click(),t.remove()}handleInvalid(){this.dispatchEvent(new X)}handleLabelSlotChange(){let s=this.labelSlot.assignedNodes({flatten:!0}),i=!1,t=!1,e=!1,a=!1,n=this.iconTag==="wa-icon";[...s].forEach(o=>{if(o.nodeType===Node.ELEMENT_NODE){let r=o;o.localName===this.iconTag&&(t=!0,i||(i=o.hasAttribute(n?"label":"aria-label"))),r.localName==="wa-icon"?(t=!0,i||(i=r.label!==void 0)):a=!0}else o.nodeType===Node.TEXT_NODE&&(o.textContent?.trim()||"").length>0&&(e=!0)}),this.isIconButton=t&&!e&&!a,this.customStates.set("icon-button",this.isIconButton),this.isIconButton&&!i&&!this.accessibleLabel&&!this.ariaLabel&&console.warn(`Icon buttons must have a label for screen readers. Add <${this.iconTag} ${n?"label":"aria-label"}="..."> to remove this warning.`,this)}isButton(){return!this.href}isLink(){return!!this.href}handleDisabledChange(){this.customStates.set("disabled",this.disabled),this.updateValidity()}handleHrefChange(){this.customStates.set("link",this.isLink())}handleLoadingChange(){this.customStates.set("loading",this.loading)}setValue(...s){}click(){this.button.click()}focus(s){this.button.focus(s)}blur(){this.button.blur()}render(){let s=this.isLink(),i=s?Yt`a`:Yt`button`;return St`
      <${i}
        part="base button"
        class=${rt({button:!0,caret:this.withCaret,disabled:this.disabled,loading:this.loading,rtl:this.localize.dir()==="rtl","has-label":this.hasSlotController.test("[default]"),"has-start":this.hasSlotController.test("start","withStart"),"has-end":this.hasSlotController.test("end","withEnd"),"is-icon-button":this.isIconButton})}
        ?disabled=${A(s?void 0:this.disabled)}
        type=${A(s?void 0:this.type)}
        title=${this.title}
        name=${A(s?void 0:this.name)}
        value=${A(s?void 0:this.value)}
        href=${A(s?this.href:void 0)}
        target=${A(s?this.target:void 0)}
        download=${A(s?this.download:void 0)}
        rel=${A(s&&this.rel?this.rel:void 0)}
        role=${A(s?void 0:"button")}
        aria-disabled=${A(s&&this.disabled?"true":void 0)}
        aria-label=${A(this.accessibleLabel||this.ariaLabel||void 0)}
        aria-busy=${this.loading?"true":"false"}
        tabindex=${this.disabled?"-1":"0"}
        @invalid=${this.isButton()?this.handleInvalid:null}
        @click=${this.handleClick}
      >
        <slot name="start" part="start" class="start"></slot>
        <slot part="label" class="label" @slotchange=${this.handleLabelSlotChange}></slot>
        <slot name="end" part="end" class="end"></slot>
        ${this.withCaret?St`
                <wa-icon part="caret" class="caret" library="system" name="chevron-down" variant="solid"></wa-icon>
              `:""}
        ${this.loading?St`<wa-spinner part="spinner"></wa-spinner>`:""}
      </${i}>
    `}};g.shadowRootOptions={...L.shadowRootOptions,delegatesFocus:!0};g.css=[Ii,yi,kt];m([Xt(".button")],g.prototype,"button",2);m([Xt("slot:not([name])")],g.prototype,"labelSlot",2);m([ot()],g.prototype,"invalid",2);m([ot()],g.prototype,"isIconButton",2);m([u()],g.prototype,"title",2);m([u({attribute:"accessible-label"})],g.prototype,"accessibleLabel",2);m([u({attribute:"aria-label"})],g.prototype,"ariaLabel",2);m([u({reflect:!0})],g.prototype,"variant",2);m([u({reflect:!0})],g.prototype,"appearance",2);m([u({reflect:!0})],g.prototype,"size",2);m([R("size")],g.prototype,"handleSizeChange",1);m([u({attribute:"with-caret",type:Boolean,reflect:!0})],g.prototype,"withCaret",2);m([u({attribute:"with-start",type:Boolean})],g.prototype,"withStart",2);m([u({attribute:"with-end",type:Boolean})],g.prototype,"withEnd",2);m([u({type:Boolean})],g.prototype,"disabled",2);m([u({type:Boolean,reflect:!0})],g.prototype,"loading",2);m([u({type:Boolean,reflect:!0})],g.prototype,"pill",2);m([u()],g.prototype,"type",2);m([u({reflect:!0})],g.prototype,"name",2);m([u({reflect:!0})],g.prototype,"value",2);m([u({reflect:!0})],g.prototype,"href",2);m([u()],g.prototype,"target",2);m([u()],g.prototype,"rel",2);m([u()],g.prototype,"download",2);m([u({attribute:"formaction"})],g.prototype,"formAction",2);m([u({attribute:"formenctype"})],g.prototype,"formEnctype",2);m([u({attribute:"formmethod"})],g.prototype,"formMethod",2);m([u({attribute:"formnovalidate",type:Boolean})],g.prototype,"formNoValidate",2);m([u({attribute:"formtarget"})],g.prototype,"formTarget",2);m([u()],g.prototype,"iconTag",2);m([R("disabled",{waitUntilFirstUpdate:!0})],g.prototype,"handleDisabledChange",1);m([R("href")],g.prototype,"handleHrefChange",1);m([R("loading",{waitUntilFirstUpdate:!0})],g.prototype,"handleLoadingChange",1);g=m([z("wa-button")],g);g.disableWarning?.("change-in-update");var ne=class extends g{constructor(){super(...arguments);this.appearance="outlined";this.expanded=void 0;this.pressed=void 0;this.busy=!1}static{this.properties={expanded:{type:Boolean},pressed:{type:Boolean},busy:{type:Boolean,reflect:!0}}}updated(t){super.updated(t),this.expanded===void 0?this.button.removeAttribute("aria-expanded"):this.button.setAttribute("aria-expanded",String(this.expanded)),this.pressed===void 0?this.button.removeAttribute("aria-pressed"):this.button.setAttribute("aria-pressed",String(this.pressed)),this.busy?this.button.setAttribute("aria-busy","true"):this.button.removeAttribute("aria-busy")}render(){return l`
      ${super.render()}
      ${this.busy?l`<svg class="busy-outline" aria-hidden="true">
              <rect pathLength="100"></rect>
            </svg>`:d}
    `}static get styles(){return[g.styles,v`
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
      `]}};customElements.define("axis-button",ne);var Rt=v`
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
`,oe=class extends HTMLElement{constructor(){super(...arguments);this.rows=[];this.listLabel="";this.eventHost=null}set eventContext(t){this.eventHost=t,this.renderList()}set items(t){this.rows=t,this.renderList()}set label(t){this.listLabel=t,this.renderList()}connectedCallback(){this.renderList()}renderList(){!this.isConnected||!this.eventHost||N(l`<ul class="button-list" role="list" aria-label=${this.listLabel}>
        ${this.rows}
      </ul>`,this,{host:this.eventHost})}};customElements.define("axis-button-list",oe);var Ti=v`:host {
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
`;var Da=Object.defineProperty,_a=Object.getOwnPropertyDescriptor,M=(s,i,t,e)=>{for(var a=e>1?void 0:e?_a(i,t):i,n=s.length-1,o;n>=0;n--)(o=s[n])&&(a=(e?o(i,t,a):o(a))||a);return e&&a&&Da(i,t,a),a},$=class extends S{constructor(){super(...arguments),this.hasSlotController=new Y(this,"footer","header","media","header-actions","footer-actions","actions"),this.appearance="outlined",this.withHeader=!1,this.withMedia=!1,this.withFooter=!1,this.withHeaderActions=!1,this.withFooterActions=!1,this.orientation="vertical"}willUpdate(s){this.withHeader=this.hasSlotController.test("header","withHeader"),this.withMedia=this.hasSlotController.test("media","withMedia"),this.withFooter=this.hasSlotController.test("footer","withFooter"),super.willUpdate(s)}render(){if(this.orientation==="horizontal")return l`
        <slot name="media" part="media" class="media"></slot>
        <div part="body" class="body"><slot></slot></div>
        <slot name="actions" part="actions" class="actions"></slot>
      `;let s=this.hasSlotController.test("header-actions","withHeaderActions"),i=this.hasSlotController.test("footer-actions","withFooterActions");return l`
      <slot name="media" part="media" class="media"></slot>

      <div
        part="header"
        class=${rt({header:!0,"has-actions":s})}
      >
        <slot name="header"></slot>
        <slot name="header-actions"></slot>
      </div>

      <div part="body" class="body"><slot></slot></div>

      <div
        part="footer"
        class=${rt({footer:!0,"has-actions":i})}
      >
        <slot name="footer"></slot>
        <slot name="footer-actions"></slot>
      </div>
    `}};$.css=[kt,Ti];M([u({reflect:!0})],$.prototype,"appearance",2);M([u({attribute:"with-header",type:Boolean,reflect:!0})],$.prototype,"withHeader",2);M([u({attribute:"with-media",type:Boolean,reflect:!0})],$.prototype,"withMedia",2);M([u({attribute:"with-footer",type:Boolean,reflect:!0})],$.prototype,"withFooter",2);M([u({attribute:"with-header-actions",type:Boolean,reflect:!0})],$.prototype,"withHeaderActions",2);M([u({attribute:"with-footer-actions",type:Boolean,reflect:!0})],$.prototype,"withFooterActions",2);M([u({reflect:!0})],$.prototype,"orientation",2);$=M([z("wa-card")],$);$.disableWarning?.("change-in-update");var re=class extends ${static get styles(){return[$.styles,v`
        :host {
          --spacing: var(--axis-space-4);
          --wa-panel-border-radius: var(--axis-radius-card);
          --wa-panel-border-width: var(--axis-border-width);
          --wa-panel-border-style: solid;
          --wa-shadow-s: none;
          min-inline-size: 0;
        }
      `]}};customElements.define("axis-card",re);var le=class extends b{constructor(){super(...arguments);this.device=null;this.health=null;this.loading=!1}static{this.properties={device:{attribute:!1},health:{attribute:!1},loading:{type:Boolean}}}static{this.styles=W}render(){if(!this.device)return d;let t=this.health?.serial===this.device.serial;return l`
      <axis-card>
        <h3>Device health</h3>
        ${!this.loading&&!this.health?l`<p>No live health data available. Check the connection and select Health again to retry.</p>`:d}
        ${this.health?l`
                ${t?d:l`<p class="warning">Warning: the connected device serial does not match the saved target.</p>`}
                <dl>
                  ${t?l`<dt>Serial</dt>
                          <dd>${this.health.serial}</dd>`:l`<dt>Saved serial</dt>
                          <dd>${this.device.serial}</dd>
                          <dt>Reported serial</dt>
                          <dd>${this.health.serial}</dd>`}
                  <dt>Product</dt>
                  <dd>${this.health.product}</dd>
                  <dt>Model</dt>
                  <dd>${this.health.model}</dd>
                  <dt>Firmware</dt>
                  <dd>${this.health.firmware_version}</dd>
                  <dt>Read at</dt>
                  <dd>${this.health.observed_at}</dd>
                </dl>
              `:d}
      </axis-card>
    `}};customElements.define("axis-device-health",le);var ce=class extends HTMLElement{constructor(){super(...arguments);this.titleText="";this.body=d;this.kind="";this.disabled=!1;this.isCovered=!1;this.preventFileDrops=!1;this.controls=d;this.header=d;this.bodyClass="";this.focusClose=!1;this.eventHost=null;this.requestClose=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new Event("axis-close"))};this.requestCancel=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new CustomEvent("axis-cancel",{detail:t}))};this.preventDrop=t=>{this.preventFileDrops&&t.preventDefault()}}set eventContext(t){this.eventHost=t,this.renderDialog()}set heading(t){this.titleText=t,this.renderDialog()}set content(t){this.body=t,this.renderDialog()}set dialogClass(t){this.kind=t,this.renderDialog()}set closeDisabled(t){this.disabled=t,this.renderDialog()}set covered(t){this.isCovered=t,this.renderDialog()}set preventDrops(t){this.preventFileDrops=t,this.renderDialog()}set extraControls(t){this.controls=t,this.renderDialog()}set extraHeader(t){this.header=t,this.renderDialog()}set contentClass(t){this.bodyClass=t,this.renderDialog()}set autofocusClose(t){this.focusClose=t,this.renderDialog()}connectedCallback(){this.renderDialog()}syncOpen(t){let e=this.querySelector("dialog");e&&(t&&!e.open?e.showModal():!t&&e.open&&e.close())}renderDialog(){!this.isConnected||!this.eventHost||N(l`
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
      `,this,{host:this.eventHost})}};customElements.define("axis-dialog",ce);function B(s){let i=s?.trim().toLowerCase().replace(/\*+$/,"").replace(/[:-]/g,"");return i&&/^[0-9a-f]{12}$/.test(i)?i:void 0}function Ui(s,i,t,e,a=!1){let n=[s?i:"",t,e].filter(Boolean).join(" \u2014 ");return l`
    <span class="device-info">
      <span class="device-heading">
        <span class="device-name">${s||i}</span>
        ${a?l`<span class="warning">Discovered</span>`:d}
      </span>
      ${n?l`<span class="device-meta">${n}</span>`:d}
    </span>
  `}function za(s,i){let t=B(s.macaddress);return i.some(e=>e.serial===s.serial||t!==void 0&&(t===B(e.serial)||t===B(e.discovery?.macaddress)))}var pe=class extends b{constructor(){super(...arguments);this.devices=[];this.discovery=null;this.selected="";this.connected=!1;this.warning=""}static{this.properties={devices:{attribute:!1},discovery:{attribute:!1},selected:{},connected:{type:Boolean},warning:{}}}static{this.styles=[W,Rt,v`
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
    `]}render(){let t=this.discovery,e=t?.devices??[],a=e.filter(p=>!za(p,this.devices)),n=t?.status==="scanning",o=t?.status==="error",r=n?"Discovering devices\u2026":o?"Retry discovery \xB7 Failed":t?.status==="complete"?`Discover devices \xB7 ${a.length?`${a.length} new`:"No new devices"}`:"Discover devices",c=o?t.message:t?.status==="complete"&&!a.length?e.length?"All discovered devices are already saved.":"No Axis devices found.":t?r:"";return l`
      <axis-card>
        ${this.devices.length||a.length?l`
                <axis-button-list
                  .eventContext=${this}
                  .label=${"Devices"}
                  .items=${[...this.devices.map(p=>l`
                        <li>
                          <axis-button
                            variant=${p.serial===this.selected?"brand":"neutral"}
                            appearance=${p.serial===this.selected?"accent":"outlined"}
                            .pressed=${p.serial===this.selected}
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-select",{detail:p.serial}))}
                          >
                            ${Ui(j(p),p.host,p.discovery?.macaddress||B(p.serial)?.match(/../g)?.join(":"))}
                          </axis-button>
                        </li>
                      `),...a.map(p=>l`
                        <li>
                          <axis-button
                            class="discovered"
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-register",{detail:p}))}
                          >
                            ${Ui(p.name,p.host,p.macaddress,p.model,!0)}
                          </axis-button>
                        </li>
                      `)]}
                ></axis-button-list>
              `:d}
        <div class="scan-control">
          <axis-button
            class=${o?"failed":""}
            .busy=${n}
            ?disabled=${!this.connected}
            aria-disabled=${n?"true":"false"}
            title=${o?t.message:""}
            @click=${()=>{this.connected&&!n&&this.dispatchEvent(new Event("axis-scan"))}}
            >${r}</axis-button
          >
          <span class="scan-status" role="status">${c}</span>
        </div>
        ${this.warning?l`<p class="warning" role="status">${this.warning}</p>`:d}
        ${this.devices.length===0?l`<p>No saved devices. Use Discover devices to find devices on the local network.</p>`:""}
      </axis-card>
    `}};customElements.define("axis-device-list",pe);var de=class extends b{constructor(){super(...arguments);this.state="unavailable";this.refreshedAt=null}static{this.properties={state:{reflect:!0},refreshedAt:{attribute:!1}}}static{this.styles=v`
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
  `}updated(){this.refreshedAt===null?this.removeAttribute("title"):this.title=`Last refreshed: ${new Date(this.refreshedAt).toLocaleString()}`}};customElements.define("axis-view-status",de);var Ra=["Health","Applications","APIs","Interfaces"],Ma={connecting:"Connecting to Axis\u2026",connected:"Connected to Axis",reconnecting:"Reconnecting to Axis\u2026",denied:"Access link rejected","link-required":"Access link required"},he=s=>s==="https"?443:80;function Fa(s,i){let t=Number(s.get("port")),e=String(s.get("web_proto")??"");return i?.web_proto===e&&i.port===t?t:t===he(e)?0:t}function Mt(s,i){let t=e=>String(s.get(e)??"");return{host:t("host"),port:Fa(s,i),username:t("username"),password:t("password"),web_proto:t("web_proto"),verify_ssl:s.has("verify_ssl")}}function Ia(s){try{let i=new URL(s);if((i.protocol==="https:"||i.protocol==="http:")&&!i.username&&!i.password)return i}catch{return null}return null}var ue=class extends b{constructor(){super(...arguments);this.status="connecting";this.devices=[];this.discovery=null;this.selected="";this.deviceView="Health";this.viewData={};this.healthStatuses=new Map;this.apiStatuses=new Map;this.interfaceStatuses=new Map;this.interfaceResultStatuses=new Map;this.applicationStatuses=new Map;this.capabilities=new Map;this.selectedInterface=null;this.error="";this.loading=null;this.registration=null;this.saving=!1;this.saveError="";this.settings=null;this.settingsPending=!1;this.settingsError="";this.connectionEdited=!1;this.connectionTest=null;this.serverSettingsOpen=!1;this.serverSettings=null;this.serverPending=!1;this.serverError="";this.serverAutomatic=!0;this.serverSelection=[];this.acapFolder="";this.folderBrowserOpen=!1;this.folderBrowser=null;this.folderBrowserPending=!1;this.folderBrowserError="";this.folderBrowserRequest=0;this.acapCatalog=null;this.acapCatalogError="";this.discoveryWarning="";this.restartConfirming=!1;this.restartPending=!1;this.restartMessage="";this.restartFailed=!1;this.applicationsOpen=!1;this.applicationSupported=null;this.applicationSupportError="";this.applicationSupportRequest=0;this.applicationSupportPending=null;this.applications=null;this.applicationContextSerial="";this.applicationRefreshRequest=0;this.applicationListRequest=0;this.applicationViews=new Map;this.applicationsStale=!1;this.applicationListError="";this.selectedApplication=null;this.applicationLoading=!1;this.applicationPending=!1;this.applicationConfirmation=null;this.applicationUpdates=[];this.applicationUpdatesError="";this.applicationUpdatesLoading=!1;this.applicationUpdatesStale=!1;this.updateApp=null;this.expandedUpdates=!1;this.updateConfirmation=null;this.updateRecovery=null;this.updatesRequest=0;this.installationOpen=!1;this.installationFile=null;this.installationError="";this.installationDragging=!1;this.installCandidates=null;this.installCandidatesLoading=!1;this.installCandidatesError="";this.installAppsExpanded=!1;this.installExpandedApp="";this.installCandidatesExpanded=!1;this.installCandidate=null;this.installDetail=null;this.installCandidatesRequest=0;this.applicationMessage="";this.applicationResult=null;this.applicationFailed=!1;this.applicationArchitecture="";this.applicationSdks="";this.applicationPolicy=null;this.applicationPolicyStale=!1;this.policyConfirmation=null;this.applicationPolicyError="";this.licenseSelection=null;this.licenseOpen=!1;this.licenseAppName="";this.licenseFile=null;this.licenseError="";this.licenseDragging=!1;this.architectureRequest=0;this.applicationInfoRequest=0;this.applicationPolicyRequest=0;this.operation=0;this.refreshId=0;this.backdropPressed=!1;this.portDrafts=new WeakMap;this.connection=new $t(t=>this.connectionChanged(t));this.preventInstallationDrop=t=>{(this.installationOpen||this.licenseOpen)&&t.preventDefault()};this.openAccessLink=()=>{let t=location.hash.slice(1)||sessionStorage.getItem("axis-token")||"";if(location.hash&&(sessionStorage.setItem("axis-token",t),history.replaceState(null,"",location.pathname)),!t){this.connection.disconnect(),this.status="link-required",this.error="Open the private URL printed when the server starts.";return}this.connection.connect(t)};this.alignDeviceDialog=()=>{let t=this.renderRoot.querySelector("dialog"),e=this.renderRoot.querySelector("axis-device-list");if(t&&e){let a=e.getBoundingClientRect().top+window.scrollY;t.style.setProperty("--axis-dialog-top",`${a}px`)}}}static{this.properties={status:{state:!0},devices:{state:!0},discovery:{state:!0},selected:{state:!0},deviceView:{state:!0},viewData:{state:!0},selectedInterface:{state:!0},error:{state:!0},loading:{state:!0},registration:{state:!0},saving:{state:!0},saveError:{state:!0},settings:{state:!0},settingsPending:{state:!0},settingsError:{state:!0},connectionEdited:{state:!0},connectionTest:{state:!0},serverSettingsOpen:{state:!0},serverSettings:{state:!0},serverPending:{state:!0},serverError:{state:!0},serverAutomatic:{state:!0},serverSelection:{state:!0},acapFolder:{state:!0},folderBrowserOpen:{state:!0},folderBrowser:{state:!0},folderBrowserPending:{state:!0},folderBrowserError:{state:!0},acapCatalog:{state:!0},acapCatalogError:{state:!0},discoveryWarning:{state:!0},restartConfirming:{state:!0},restartPending:{state:!0},restartMessage:{state:!0},restartFailed:{state:!0},applicationsOpen:{state:!0},applicationSupported:{state:!0},applicationSupportError:{state:!0},applications:{state:!0},applicationsStale:{state:!0},applicationListError:{state:!0},selectedApplication:{state:!0},applicationLoading:{state:!0},applicationPending:{state:!0},applicationConfirmation:{state:!0},applicationUpdates:{state:!0},applicationUpdatesError:{state:!0},applicationUpdatesLoading:{state:!0},applicationUpdatesStale:{state:!0},updateApp:{state:!0},expandedUpdates:{state:!0},updateConfirmation:{state:!0},updateRecovery:{state:!0},installationOpen:{state:!0},installationFile:{state:!0},installationError:{state:!0},installationDragging:{state:!0},installCandidates:{state:!0},installCandidatesLoading:{state:!0},installCandidatesError:{state:!0},installAppsExpanded:{state:!0},installExpandedApp:{state:!0},installCandidatesExpanded:{state:!0},installCandidate:{state:!0},installDetail:{state:!0},applicationMessage:{state:!0},applicationResult:{state:!0},applicationFailed:{state:!0},applicationArchitecture:{state:!0},applicationSdks:{state:!0},applicationPolicy:{state:!0},applicationPolicyStale:{state:!0},policyConfirmation:{state:!0},applicationPolicyError:{state:!0},licenseSelection:{state:!0},licenseOpen:{state:!0},licenseAppName:{state:!0},licenseFile:{state:!0},licenseError:{state:!0},licenseDragging:{state:!0}}}static{this.styles=[W,Rt,v`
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
        margin-block-end: var(--axis-space-4);
      }
      .app-heading h1 {
        margin-block-end: 0;
      }
      .connection-heading {
        display: inline-block;
        min-inline-size: 0;
        max-inline-size: 100%;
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
      .installation-selection {
        box-sizing: border-box;
        inline-size: 100%;
        padding: var(--axis-space-3);
        border: var(--axis-border-width) solid var(--axis-color-border);
        border-radius: var(--axis-radius-control);
        background: var(--axis-color-surface-muted);
        text-align: start;
      }
      .installation-selection p + p {
        margin-block-start: var(--axis-space-2);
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
      .server-settings-trigger:not(:disabled) {
        cursor: pointer;
      }
      .dialog-controls button:not(:disabled):hover,
      .server-settings-trigger:not(:disabled):hover {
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
    `]}connectedCallback(){super.connectedCallback(),window.addEventListener("hashchange",this.openAccessLink),window.addEventListener("resize",this.alignDeviceDialog),window.addEventListener("dragover",this.preventInstallationDrop),window.addEventListener("drop",this.preventInstallationDrop),this.openAccessLink()}disconnectedCallback(){window.removeEventListener("hashchange",this.openAccessLink),window.removeEventListener("resize",this.alignDeviceDialog),window.removeEventListener("dragover",this.preventInstallationDrop),window.removeEventListener("drop",this.preventInstallationDrop),this.connection.disconnect(),super.disconnectedCallback()}updated(){let t=this.renderRoot.querySelector("dialog");if(!t)return;let e=this.serverSettingsOpen||this.registration!==null||this.selected!=="";this.toggleAttribute("modal-open",e),e?(this.alignDeviceDialog(),t.open||t.showModal()):t.open&&(t.close(),this.shadowRoot?.activeElement||this.renderRoot.querySelector("h1")?.focus());let a=this.renderRoot.querySelector(".installation-dialog");a&&(this.installationOpen&&!a.open?a.showModal():!this.installationOpen&&a.open&&a.close()),this.renderRoot.querySelector("axis-dialog.package-detail")?.syncOpen(!!(this.installDetail&&this.installationOpen));let n=this.renderRoot.querySelector(".application-dialog");n&&(this.selectedApplication&&!n.open?n.showModal():!this.selectedApplication&&n.open&&n.close());let o=this.renderRoot.querySelector(".update-dialog");o&&(this.updateApp&&!o.open?o.showModal():!this.updateApp&&o.open&&o.close());let r=this.renderRoot.querySelector(".license-dialog");r&&(this.licenseOpen&&!r.open?r.showModal():!this.licenseOpen&&r.open&&r.close())}dismissDevice(t){if(t?.preventDefault(),this.saving||this.settingsPending||this.serverPending||this.restartPending||this.applicationPending)return;let e=this.serverSettingsOpen;++this.operation,++this.applicationRefreshRequest,++this.applicationListRequest,this.healthStatuses.delete(this.selected),this.capabilities.get(this.selected)?.apis||this.apiStatuses.delete(this.selected),this.capabilities.get(this.selected)?.interfaces||this.interfaceStatuses.delete(this.selected),this.applicationViews.has(this.selected)?this.stopApplicationRefresh(this.selected):this.applicationStatuses.delete(this.selected),this.interfaceResultStatuses.clear(),this.registration=null,this.serverSettingsOpen=!1,this.settings=null,this.connectionTest=null,this.selected="",this.viewData={},this.selectedInterface=null,this.loading=null,this.applicationLoading=!1,this.error="",this.restartConfirming=!1,this.restartMessage="",this.applicationsOpen=!1,this.resetApplicationSupport(),this.applications=null,this.applicationContextSerial="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication=null,this.clearApplicationUpdates(),++this.architectureRequest,++this.applicationInfoRequest,++this.applicationPolicyRequest,this.applicationArchitecture="",this.applicationSdks="",this.applicationPolicy=null,this.licenseSelection=null,this.licenseOpen=!1,this.licenseAppName="",this.licenseFile=null,this.licenseError="",this.licenseDragging=!1,this.applicationConfirmation=null,this.installationOpen=!1,this.installationFile=null,this.installationError="",this.installationDragging=!1,this.applicationMessage="",e&&this.updateComplete.then(()=>this.renderRoot.querySelector(".server-settings-trigger")?.focus())}connectionChanged(t){if(this.status===t&&t==="reconnecting")return;let e=this.status==="reconnecting"&&t==="connected";if(this.status=t,this.error=t==="denied"?"Open the private URL printed by the running server.":"",t==="connected"){if(this.refreshDevices(e),this.scanLocalNetwork(),this.applicationsOpen&&this.selected){let a=this.selected,n=++this.applicationRefreshRequest;this.beginApplicationRefresh(a);let o=this.ensureApplicationSupport(a),r=this.applicationSupportRequest;o.then(()=>{if(!(r!==this.applicationSupportRequest||n!==this.applicationRefreshRequest)&&(this.finishApplicationSupport(a),!(this.selected!==a||this.applicationSupported!==!0))){if(this.applicationPending){this.stopApplicationRefresh(a);return}this.loadApplicationInfo(a),this.updateRecovery?this.refreshUpdateRecovery(a):this.loadApplications(a),this.installationOpen&&(this.loadArchitecture(a),this.loadApplicationSdks(a),this.loadInstallCandidates(a))}})}return}++this.operation,++this.applicationRefreshRequest,++this.applicationListRequest,++this.refreshId;for(let a of this.healthStatuses.values())a.stale=!0;for(let a of this.apiStatuses.values())a.stale=!0;for(let a of this.interfaceStatuses.values())a.stale=!0;for(let a of this.interfaceResultStatuses.values())a.stale=!0;for(let a of this.applicationStatuses.keys())this.staleApplicationRefresh(a);if(this.capabilities.clear(),t==="reconnecting")for(let a of this.applicationViews.values())a.applicationsStale=!0,a.policyStale=!0,a.updatesStale=!0;else this.applicationViews.clear(),this.applicationStatuses.clear();this.applicationsStale=this.applications!==null,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0,this.resetApplicationSupport(),this.discovery&&(this.discovery={status:"interrupted",devices:this.discovery.devices}),this.registration=null,this.serverSettingsOpen=!1,this.serverPending=!1,this.settings=null,this.connectionTest=null,this.settingsPending=!1,this.saving=!1,this.saveError="",t!=="reconnecting"&&(this.viewData={},this.healthStatuses.clear(),this.apiStatuses.clear(),this.interfaceStatuses.clear(),this.interfaceResultStatuses.clear(),this.selectedInterface=null),this.loading=null,this.applicationLoading=!1,this.applicationConfirmation=null,this.policyConfirmation=null,++this.architectureRequest,++this.applicationInfoRequest,++this.applicationPolicyRequest,this.updateRecovery?(this.applicationsStale=!0,this.updateRecovery={...this.updateRecovery,status:"unavailable",confirming:!1}):(!this.applicationPending||!this.updateConfirmation)&&this.clearApplicationUpdates(!0),++this.installCandidatesRequest,this.installDetail=null,this.installCandidatesLoading=!1,this.installCandidate=null,this.installationOpen&&(this.installCandidatesError="Connection lost. Reconnect to check catalog packages.")}async refreshDevices(t=!1){let e=++this.refreshId;try{let a=await Ue(this.connection);if(this.refreshId!==e)return;this.devices=a;for(let n of this.capabilities.keys())a.some(o=>o.serial===n)||this.capabilities.delete(n);for(let n of this.applicationViews.keys())a.some(o=>o.serial===n)||this.applicationViews.delete(n);for(let n of this.applicationStatuses.keys())a.some(o=>o.serial===n)||this.applicationStatuses.delete(n);for(let n of this.healthStatuses.keys())a.some(o=>o.serial===n)||this.healthStatuses.delete(n);for(let n of this.apiStatuses.keys())a.some(o=>o.serial===n)||this.apiStatuses.delete(n);for(let n of this.interfaceStatuses.keys())a.some(o=>o.serial===n)||this.interfaceStatuses.delete(n);this.error="",this.selected&&this.devices.some(n=>n.serial===this.selected)?!this.applicationPending&&!this.applicationsOpen&&(t&&this.deviceView==="Interfaces"&&this.selectedInterface!==null?await this.showInterface(this.selected,this.selectedInterface,!0):await this.showDeviceView(this.selected,this.deviceView,t&&(this.deviceView==="Health"||this.deviceView==="APIs"||this.deviceView==="Interfaces"&&this.selectedInterface===null))):this.applicationPending||(++this.operation,this.selected="",this.viewData={},this.interfaceResultStatuses.clear(),this.selectedInterface=null,this.loading=null)}catch(a){this.refreshId===e&&(this.error=a.message)}}async scanLocalNetwork(){if(this.status!=="connected"||this.saving||this.discovery?.status==="scanning")return;this.registration=null;let t={status:"scanning",devices:this.discovery?.devices??[]};this.discovery=t,this.discoveryWarning="";try{let e=await qe(this.connection,a=>{if(this.discovery!==t)return;let n=new Map(t.devices.map(o=>[o.host,o]));n.set(a.host,a),t={status:"scanning",devices:[...n.values()]},this.discovery=t},a=>{this.discovery===t&&(this.discoveryWarning=a)});if(this.discovery===t){let a=new Map(e.map(o=>[o.host,o])),n=t.devices.flatMap(({host:o})=>{let r=a.get(o);return a.delete(o),r?[r]:[]});this.discovery={status:"complete",devices:[...n,...a.values()]}}}catch(e){this.discovery===t&&(this.discovery={status:"error",devices:t.devices,message:e.message})}}openRegistration(t){this.connectionTest=null,this.registration=t,this.saveError="",this.selected="",++this.operation}registrationBlock(t){if(this.discovery?.status==="scanning")return"Wait for discovery to finish before testing the connection.";let e=B(t.macaddress)??t.macaddress;return this.discovery?.status==="complete"&&this.discovery.devices.some(n=>n.host===t.host&&(B(n.macaddress)??n.macaddress)===e)?"":"This device was not confirmed. Close this form and run discovery again."}async submitRegistration(t){t.preventDefault();let e=t.currentTarget,a=this.registration;if(!(e instanceof HTMLFormElement)||!a||this.registrationBlock(a)||this.saving||this.connectionTest?.pending)return;let n=new FormData(e),o=Mt(n);if(!this.connectionVerified(o))return;let r=e.querySelector('input[name="password"]');r&&(r.value=""),this.connectionTest=null,this.saving=!0,this.saveError="";try{let c=await Oe(this.connection,{...o,host:a.host,alias:String(n.get("alias")??"")});if(this.registration!==a)return;this.registration=null,this.saving=!1,this.selected=c,this.deviceView="Health";let p=this.renderRoot.querySelector(".dialog-content");p&&(p.scrollTop=0),await this.refreshDevices()}catch(c){this.registration===a&&(this.saveError=c.message)}finally{this.registration===a&&(this.saving=!1)}}renderRegistration(t){let e=this.registrationBlock(t);return Ie(t.host,l`
        <axis-card>
          <h3>Save discovered device</h3>
          <p>
            ${e&&this.discovery?.status!=="scanning"?e:"Enter the device credentials to read its identity and save it locally."}
          </p>
          ${this.renderSettingsForm(t,e)}
        </axis-card>
      `)}async showDeviceView(t,e,a=!1){if(!this.applicationPending){if(e==="Applications")return this.openApplications(t,a);if(this.applicationsOpen&&this.closeApplications(!1),this.deviceView!==e){let n=this.renderRoot.querySelector(".dialog-content");n&&(n.scrollTop=0)}if(this.selected=t,this.deviceView=e,!a&&(e==="Health"&&this.viewData.health||e==="APIs"&&(this.viewData.apis||this.apiStatuses.get(t)?.error)||e==="Interfaces"&&(this.viewData.interfaces||this.interfaceStatuses.get(t)?.error))){this.useCachedView();return}return e==="Health"?this.browse(()=>Ne(this.connection,t),n=>{let o=this.viewData.health,r=n.firmware_version.trim(),c=n.serial===t&&!!r&&!["unknown","<unknown>","none","n/a"].includes(r.toLowerCase()),p=this.capabilities.get(t);(!c||p&&p.firmware!==n.firmware_version||o&&(o.serial!==n.serial||o.firmware_version!==n.firmware_version))&&(this.capabilities.delete(t),this.applicationViews.delete(t),this.applicationStatuses.delete(t),this.applicationContextSerial===t&&(this.applicationContextSerial="",++this.applicationRefreshRequest,++this.applicationListRequest,++this.applicationPolicyRequest,++this.updatesRequest,this.applicationLoading=!1,this.applicationUpdatesLoading=!1),p=void 0,this.viewData.apis||this.apiStatuses.delete(t),this.viewData.interfaces||this.interfaceStatuses.delete(t),this.resetApplicationSupport()),(!c||o&&(o.serial!==n.serial||o.firmware_version!==n.firmware_version))&&(this.viewData={},this.apiStatuses.delete(t),this.interfaceStatuses.delete(t),this.interfaceResultStatuses.clear(),this.selectedInterface=null,this.resetApplicationSupport()),c&&!p&&(p={firmware:n.firmware_version},this.capabilities.set(t,p)),p?.applicationSupported!==void 0?this.applicationSupported=p.applicationSupported:p&&this.applicationSupported!==null&&(p.applicationSupported=this.applicationSupported),this.viewData={...this.viewData,health:n,...!this.viewData.apis&&p?.apis?{apis:p.apis}:{},...!this.viewData.interfaces&&p?.interfaces?{interfaces:p.interfaces}:{}},this.healthStatuses.set(t,{refreshedAt:Date.now(),stale:!1,error:""}),this.applicationSupported===null&&this.ensureApplicationSupport(t)},"view",n=>{this.healthStatuses.set(t,{refreshedAt:this.healthStatuses.get(t)?.refreshedAt??null,stale:!0,error:n.message})}):e==="APIs"?this.browse(()=>je(this.connection,t),n=>{this.viewData={...this.viewData,apis:n},this.apiStatuses.set(t,{refreshedAt:Date.now(),stale:!1,error:""});let o=this.capabilities.get(t);o&&this.viewData.health?.serial===t&&this.viewData.health.firmware_version===o.firmware?o.apis=n:o&&delete o.apis},"view",n=>{this.apiStatuses.set(t,{refreshedAt:this.apiStatuses.get(t)?.refreshedAt??null,stale:!0,error:n.message})}):this.browse(()=>We(this.connection,t),n=>{let o=new Set(n.filter(p=>p.supported&&p.name!=="applications").map(p=>p.name)),r=new Map(this.viewData.interfaceResults);for(let p of r.keys())o.has(p)||r.delete(p);for(let p of this.interfaceResultStatuses.keys())o.has(p)||this.interfaceResultStatuses.delete(p);this.viewData={...this.viewData,interfaces:n,interfaceResults:r},this.interfaceStatuses.set(t,{refreshedAt:Date.now(),stale:!1,error:""});let c=this.capabilities.get(t);c&&this.viewData.health?.serial===t&&this.viewData.health.firmware_version===c.firmware?c.interfaces=n:c&&delete c.interfaces,a&&(this.selectedInterface=null)},"view",n=>{this.interfaceStatuses.set(t,{refreshedAt:this.interfaceStatuses.get(t)?.refreshedAt??null,stale:!0,error:n.message})})}}async showInterface(t,e,a=!1){if(e==="applications"){let o=this.openApplications(t);return this.updateComplete.then(()=>this.renderRoot.querySelector(".device-views axis-button.active")?.focus()),o}let n=a||this.selectedInterface===e;if(this.selectedInterface=e,!n&&(this.viewData.interfaceResults?.has(e)||this.interfaceResultStatuses.get(e)?.error)){this.useCachedView();return}return this.browse(()=>Xe(this.connection,t,e),o=>{let r=new Map(this.viewData.interfaceResults);r.set(e,o),this.viewData={...this.viewData,interfaceResults:r},this.interfaceResultStatuses.set(e,{refreshedAt:Date.now(),stale:!1,error:""})},"interface",o=>{this.interfaceResultStatuses.set(e,{refreshedAt:this.interfaceResultStatuses.get(e)?.refreshedAt??null,stale:!0,error:o.message})})}resetApplicationSupport(){++this.applicationSupportRequest,this.applicationSupportPending=null,this.applicationSupported=null,this.applicationSupportError=""}async ensureApplicationSupport(t){if(this.applicationSupported!==null)return;if(this.applicationSupportPending?.serial===t)return this.applicationSupportPending.promise;let e=++this.applicationSupportRequest;this.applicationSupportError="";let a=Ke(this.connection,t).then(({apis:n,supported:o})=>{if(e!==this.applicationSupportRequest||this.selected!==t)return;this.applicationSupported=o;let r=n!==null&&!this.viewData.apis&&!this.apiStatuses.has(t)&&!(this.deviceView==="APIs"&&this.loading==="view");n&&r&&(this.apiStatuses.set(t,{refreshedAt:Date.now(),stale:!1,error:""}),this.viewData={...this.viewData,apis:n});let c=this.capabilities.get(t);c&&this.viewData.health?.serial===t&&this.viewData.health.firmware_version===c.firmware&&(c.applicationSupported=o,n&&r&&!c.apis&&(c.apis=n))},n=>{e===this.applicationSupportRequest&&this.selected===t&&(this.applicationSupportError=n.message)}).finally(()=>{e===this.applicationSupportRequest&&(this.applicationSupportPending=null,this.requestUpdate())});return this.applicationSupportPending={serial:t,promise:a},a}applicationStatus(t){let e=this.applicationStatuses.get(t);return e?Object.values(e.parts).includes("pending")?"fetching":e.parts.support==="fresh"&&(e.supported===!1||Object.values(e.parts).every(a=>a==="fresh"))?"fresh":e.hasData?"cached":"unavailable":"unavailable"}setApplicationPart(t,e,a,n=!1){let o=this.applicationStatuses.get(t);if(!o)return;let r=this.applicationStatus(t);o.parts[e]=a,o.hasData||=n,r!=="fresh"&&this.applicationStatus(t)==="fresh"&&(o.refreshedAt=Date.now()),this.requestUpdate()}beginApplicationRefresh(t){let e=this.applicationStatuses.get(t);this.applicationStatuses.set(t,{parts:{support:"pending",list:"pending",policy:"pending",updates:"pending"},supported:e?.supported??null,hasData:e?.hasData??this.applications!==null,refreshedAt:e?.refreshedAt??null}),this.requestUpdate()}finishApplicationSupport(t){let e=this.applicationStatuses.get(t);!e||this.selected!==t||(e.supported=this.applicationSupported,this.applicationSupported!==!0&&(e.parts.list="stale",e.parts.policy="stale",e.parts.updates="stale"),this.setApplicationPart(t,"support",this.applicationSupported===null?"failed":"fresh",this.applicationSupported===!1))}staleApplicationRefresh(t){let e=this.applicationStatuses.get(t);if(e){for(let a of Object.keys(e.parts))(e.parts[a]==="fresh"||e.parts[a]==="pending")&&(e.parts[a]="stale");this.requestUpdate()}}stopApplicationRefresh(t){let e=this.applicationStatuses.get(t);if(e){for(let a of Object.keys(e.parts))e.parts[a]==="pending"&&(e.parts[a]="stale");this.requestUpdate()}}async openApplications(t,e=!1){if(this.applicationPending)return;if(++this.operation,this.loading=null,this.applicationsOpen=!0,this.restartConfirming=!1,this.applicationContextSerial!==t){let n=this.applicationViews.get(t);this.applicationContextSerial=t,this.applications=n?.applications??null,this.applicationUpdates=n?.updates??[],this.applicationUpdatesError=n?.updatesError??"",this.applicationUpdatesStale=n?.updatesStale??!1,this.applicationPolicy=n?.policy??null,this.applicationPolicyError=n?.policyError??"",this.applicationPolicyStale=n?.policyStale??!1,this.applicationsStale=n?.applicationsStale??!1,this.applicationListError=n?.listError??"";let o=this.applicationStatuses.get(t);o?.parts.support==="fresh"&&(this.applicationSupported=o.supported)}if(this.selectedApplication=null,this.error="",this.applicationMessage="",this.applicationConfirmation=null,this.policyConfirmation=null,this.installationOpen=!1,this.installationFile=null,this.installationError="",!e&&this.applicationStatuses.has(t))return;let a=++this.applicationRefreshRequest;++this.applicationListRequest,++this.applicationPolicyRequest,++this.updatesRequest,this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.beginApplicationRefresh(t),e&&this.applicationSupported!==!0&&this.resetApplicationSupport(),await this.ensureApplicationSupport(t),!(this.applicationRefreshRequest!==a||this.selected!==t)&&(this.finishApplicationSupport(t),this.applicationSupported===!0&&(this.loadApplicationInfo(t),await this.loadApplications(t)))}invalidateDeviceViews(t){this.applicationResult=null,this.applicationViews.delete(t),++this.applicationRefreshRequest,++this.applicationListRequest,++this.applicationPolicyRequest,++this.updatesRequest,this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.staleApplicationRefresh(t),this.capabilities.delete(t),this.healthStatuses.delete(t),this.apiStatuses.delete(t),this.interfaceStatuses.delete(t),this.interfaceResultStatuses.clear(),this.viewData={},this.selectedInterface=null}async loadApplications(t){let e=++this.applicationListRequest,a=this.applicationPending;++this.updatesRequest,this.applicationUpdatesLoading=!1,this.setApplicationPart(t,"list","pending"),this.setApplicationPart(t,"updates","pending"),this.applicationLoading=!0;try{let n=await Ht(this.connection,t);if(this.applicationListRequest===e&&this.selected===t&&(!this.applicationPending||a))return this.applications=n,this.applicationViews.set(t,{applications:n,applicationsStale:!1,listError:"",updates:this.applicationUpdates,updatesError:this.applicationUpdatesError,updatesStale:this.applicationUpdatesStale,policy:this.applicationPolicy,policyError:this.applicationPolicyError,policyStale:this.applicationPolicyStale}),this.applicationsStale=!1,this.applicationListError="",this.selectedApplication&&(this.selectedApplication=n.find(o=>o.name===this.selectedApplication?.name)??null),this.setApplicationPart(t,"list","fresh",!0),this.loadAcapUpdates(t),n}catch(n){if(this.applicationListRequest===e&&this.selected===t&&(!this.applicationPending||a)){this.applicationsStale=this.applications!==null,this.applicationListError=n.message;let o=this.applicationViews.get(t);o&&(o.applicationsStale=this.applicationsStale,o.listError=this.applicationListError),this.selectedApplication=null,this.setApplicationPart(t,"list","failed"),this.setApplicationPart(t,"updates","stale")}}finally{this.applicationListRequest===e&&(this.applicationLoading=!1)}return null}async verifyApplicationWrite(t,e,a,n=[]){this.applicationFailed=!1,this.applicationMessage="Upload accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(t.serial);let o=await this.loadApplications(t.serial);if(!o)return;let r=a?o.find(c=>c.name===a.package.name):null;if(a){if(!r||r.version!==a.package.version){this.applicationFailed=!0,this.applicationMessage=`Upload accepted, but the requested version could not be verified. ${r?`The device reports ${r.nice_name||r.name} ${r.version||"unknown version"} \u2014 ${r.status||"Unknown"}.`:"The device does not report this application installed."} Refresh and review device state before trying again.`;return}this.applicationResult=r,this.applicationMessage=`${e} ${r.nice_name||r.name} ${r.version} \u2014 ${r.status||"Unknown"}.`}else{let c=o.filter(p=>!n.some(h=>h.name===p.name&&h.version===p.version));this.applicationResult=c.length===1?c[0]:null,this.applicationMessage=c.length?`Upload accepted. Device now reports: ${c.map(p=>`${p.nice_name||p.name} ${p.version||"unknown version"} \u2014 ${p.status||"Unknown"}`).join("; ")}.`:"Upload accepted. Application list refreshed; verify the uploaded package's version and status below."}}clearApplicationUpdates(t=!1){++this.updatesRequest,t||(this.applicationUpdates=[],this.applicationUpdatesError="",this.applicationUpdatesStale=!1),this.applicationUpdatesLoading=!1,this.updateApp=null,this.expandedUpdates=!1,this.updateConfirmation=null,this.updateRecovery=null}async loadAcapUpdates(t){let e=++this.updatesRequest;this.setApplicationPart(t,"updates","pending"),this.applicationUpdatesLoading=!0;try{let a=await this.connection.callWS("acap/catalog",{});if(a.error)throw new Error(a.error);let n=a.folder&&a.packages.length?await Je(this.connection,t):[];if(e===this.updatesRequest&&this.selected===t){let o=n.map(c=>({...c,candidates:[...c.candidates].sort((p,h)=>Wt(p.package.version,h.package.version))}));this.applicationUpdates=o,this.applicationUpdatesStale=!1;let r=this.applicationViews.get(t);r&&(r.updates=o,r.updatesError="",r.updatesStale=!1),this.applicationUpdatesError="",this.setApplicationPart(t,"updates","fresh",!0)}}catch(a){if(e===this.updatesRequest&&this.selected===t){let n=this.applicationViews.get(t);this.applicationUpdatesError=a.message,this.applicationUpdatesStale=!0,n&&(n.updatesError=this.applicationUpdatesError,n.updatesStale=!0),this.setApplicationPart(t,"updates","failed")}}finally{e===this.updatesRequest&&(this.applicationUpdatesLoading=!1)}}async loadArchitecture(t){let e=++this.architectureRequest;this.applicationArchitecture="Loading\u2026";try{let a=await He(this.connection,t);e===this.architectureRequest&&this.applicationsOpen&&(this.applicationArchitecture=a)}catch(a){e===this.architectureRequest&&this.applicationsOpen&&(this.applicationArchitecture=`Unavailable: ${a.message}`)}}async loadApplicationInfo(t){let e=++this.applicationPolicyRequest;this.setApplicationPart(t,"policy","pending"),this.applicationPolicy===null&&(this.applicationPolicyError="Loading\u2026");try{let a=await ei(this.connection,t);if(e===this.applicationPolicyRequest&&this.selected===t){a!==this.applicationPolicy&&(this.policyConfirmation=null),this.applicationPolicy=a,this.applicationPolicyStale=!1;let n=this.applicationViews.get(t);n&&(n.policy=a,n.policyError="",n.policyStale=!1),this.applicationPolicyError="",this.setApplicationPart(t,"policy","fresh",!0)}}catch(a){if(e===this.applicationPolicyRequest&&this.selected===t){this.applicationPolicyStale=!0,this.policyConfirmation=null,this.applicationPolicyError=`Unavailable: ${a.message}`;let n=this.applicationViews.get(t);n&&(n.policyError=this.applicationPolicyError,n.policyStale=!0),this.setApplicationPart(t,"policy","failed")}}}async loadApplicationSdks(t){let e=++this.applicationInfoRequest;this.applicationSdks="Loading\u2026";try{let a=await ti(this.connection,t);e===this.applicationInfoRequest&&this.installationOpen&&(this.applicationSdks=a.length?a.join(", "):"None reported")}catch(a){e===this.applicationInfoRequest&&this.installationOpen&&(this.applicationSdks=`Unavailable: ${a.message}`)}}async applyPolicy(t){let e=this.policyConfirmation;if(!(e===null||this.applicationPolicy!==e||this.applicationPolicyStale||this.applicationsStale||this.applicationSupported!==!0||this.applicationPending||this.status!=="connected")){++this.applicationPolicyRequest,this.setApplicationPart(t.serial,"policy","stale"),this.applicationPending=!0,this.policyConfirmation=null;try{await ii(this.connection,t.serial,e,!e),this.applicationPolicy=!e,this.applicationPolicyStale=!1,this.applicationPolicyError="",this.setApplicationPart(t.serial,"policy","fresh",!0)}catch(a){this.applicationPolicy=null,this.applicationPolicyStale=!0,this.applicationPolicyError=a.message,this.setApplicationPart(t.serial,"policy","failed")}finally{let a=this.applicationViews.get(t.serial);a&&(a.policy=this.applicationPolicy,a.policyError=this.applicationPolicyError,a.policyStale=this.applicationPolicyStale),this.applicationPending=!1}}}async applyLicense(t){let e=this.licenseSelection;if(!(!e||this.licenseAppName!==e.name||!this.applications?.includes(e)||this.applicationPending||this.status!=="connected")){this.applicationPending=!0,this.applicationMessage="",this.licenseError="";try{await ai(this.connection,t.serial,e),this.licenseSelection=null,this.licenseOpen=!1,this.licenseAppName="",this.licenseFile=null,this.applicationFailed=!1,this.applicationMessage="License change accepted.",this.invalidateDeviceViews(t.serial),await this.loadApplications(t.serial)}catch(a){this.licenseSelection=null,this.licenseAppName="",this.licenseFile=null,this.licenseError=a.message,this.applicationFailed=!0,this.applicationMessage=a.message,this.applications=null,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1,this.licenseOpen||this.updateComplete.then(()=>this.renderRoot.querySelector(".license-trigger")?.focus())}}}closeLicense(t){t?.preventDefault(),t?.stopPropagation(),!this.applicationPending&&(this.licenseOpen=!1,this.licenseSelection=null,this.licenseAppName="",this.licenseFile=null,this.licenseError="",this.licenseDragging=!1,this.updateComplete.then(()=>this.renderRoot.querySelector(".license-trigger")?.focus()))}selectLicenseFile(t){if(!t||t.length===0||this.applicationPending)return;if(this.licenseFile=null,this.licenseError="",t.length!==1){this.licenseError="Choose one license file.";return}let e=t[0];if(!e.size||e.size>1024*1024){this.licenseError="Choose a non-empty license file up to 1 MiB.";return}this.licenseFile=e}async uploadLicense(t){let e=this.licenseFile,a=this.applications?.find(n=>n.name===this.licenseAppName);if(!(!e||!a||this.licenseSelection||this.applicationPending||this.status!=="connected")){this.applicationPending=!0,this.applicationMessage="",this.licenseError="";try{await si(this.connection,t.serial,a,e),this.licenseOpen=!1,this.licenseFile=null,this.licenseAppName="",this.applicationFailed=!1,this.applicationMessage="License change accepted.",this.invalidateDeviceViews(t.serial),await this.loadApplications(t.serial)}catch(n){this.licenseFile=null,this.licenseAppName="",this.licenseError=n.message,this.applicationFailed=!0,this.applicationMessage=n.message,this.applications=null,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1,this.licenseOpen||this.updateComplete.then(()=>this.renderRoot.querySelector(".license-trigger")?.focus())}}}closeApplications(t=!0){this.applicationPending||(++this.operation,this.applicationsOpen=!1,this.updateApp=null,this.expandedUpdates=!1,this.updateConfirmation=null,this.updateRecovery=null,++this.architectureRequest,++this.applicationInfoRequest,this.applicationArchitecture="",this.applicationSdks="",this.licenseSelection=null,this.licenseOpen=!1,this.licenseAppName="",this.licenseFile=null,this.licenseError="",this.licenseDragging=!1,this.selectedApplication=null,this.applicationConfirmation=null,this.installationOpen=!1,this.installationFile=null,this.installationError="",this.installationDragging=!1,this.applicationMessage="",t&&(this.updateComplete.then(()=>(this.renderRoot.querySelector(".application-trigger")??this.renderRoot.querySelector(".device-views axis-button.active"))?.focus()),this.selected&&this.status==="connected"&&this.showDeviceView(this.selected,this.deviceView)))}async applyApplicationAction(t,e=this.applicationConfirmation){if(!(!e||!this.applications?.includes(e.app)||this.applicationsStale||this.applicationSupported!==!0||this.status!=="connected"||this.selected!==t.serial||this.applicationPending)){this.applicationPending=!0,this.applicationFailed=!1,this.applicationMessage=`${{start:"Starting",stop:"Stopping",restart:"Restarting",remove:"Uninstalling"}[e.action]} ${e.app.nice_name||e.app.name}\u2026`;try{await oi(this.connection,t.serial,e.app,e.action),this.applicationConfirmation=null,this.applicationFailed=!1,this.applicationMessage="Application action accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(t.serial);let a=await this.loadApplications(t.serial);if(a){let n=a.find(c=>c.name===e.app.name),o=e.action==="stop"?"Stopped":"Running",r=e.action==="remove"?!n:n?.status===o&&n.version===e.app.version&&n.vendor===e.app.vendor;this.applicationFailed=!r,this.applicationMessage=e.action==="remove"&&r?`Uninstalled ${e.app.nice_name||e.app.name}.`:`${r?"Device reports":"Action accepted, but the expected state was not observed:"} ${n?`${n.nice_name||n.name} ${n.version||"unknown version"} \u2014 ${n.status||"Unknown"}.`:"The application is not reported installed."}`}}catch(a){this.applicationConfirmation=null,this.applicationFailed=!0,this.applicationMessage=a.message,this.applicationsStale=!0,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1}}}async applyApplicationUpdate(t){let e=this.updateConfirmation;if(!(!e||!this.applications?.includes(e.app)||this.applicationsStale||this.applicationSupported!==!0||this.applicationUpdatesLoading||this.applicationUpdatesStale||this.applicationUpdatesError||!this.applicationUpdates.some(a=>a.name===e.app.name&&a.version===e.app.version&&a.status===e.app.status&&a.candidates.includes(e.candidate))||this.applicationPending||this.status!=="connected")){this.applicationPending=!0,this.applicationMessage="";try{await Qe(this.connection,t.serial,e.app,e.candidate),this.updateConfirmation=null,this.updateApp=null,await this.verifyApplicationWrite(t,"Updated",e.candidate)}catch(a){this.updateConfirmation=null,this.applicationsStale=!0,this.updateRecovery={...e,message:a.message,eligible:a instanceof nt&&a.deviceCode===27,status:this.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1}this.updateRecovery&&await this.refreshUpdateRecovery(t.serial)}}async refreshUpdateRecovery(t){if(!this.updateRecovery||this.status!=="connected")return;this.applicationsStale=!0;let e=this.updateRecovery={...this.updateRecovery,status:"checking",confirming:!1,refreshError:""},a=++this.operation;this.applicationLoading=!0;try{let n=await Ht(this.connection,t);if(this.operation!==a||this.updateRecovery!==e)return;let o=n.find(r=>r.name===e.app.name);this.applications=n,this.applicationsStale=!1,this.updateRecovery={...e,status:o?o.version===e.app.version&&o.status===e.app.status&&o.vendor===e.app.vendor?"installed":"changed":"missing"}}catch(n){this.operation===a&&this.updateRecovery===e&&(this.updateRecovery={...e,status:"unavailable",refreshError:n.message})}finally{this.operation===a&&(this.applicationLoading=!1)}}async applyApplicationReplacement(t){let e=this.updateRecovery;if(!(!e||!e.confirming||!e.eligible||!e.candidate.replacement||!["installed","missing"].includes(e.status)||this.applicationPending||this.status!=="connected"||this.applicationsStale)){this.applicationPending=!0;try{await this.connection.replaceApplication(t.serial,e.app,e.candidate,e.status==="installed"),this.updateRecovery=null,this.updateApp=null,await this.verifyApplicationWrite(t,"Installed",e.candidate)}catch(a){this.updateRecovery={...e,message:a.message,status:this.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applicationsStale=!0,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1}this.updateRecovery&&await this.refreshUpdateRecovery(t.serial)}}closeUpdateDialog(t){if(t?.preventDefault(),t?.stopPropagation(),!this.applicationPending){if(t?.type==="cancel"&&this.updateConfirmation){this.backToUpdateVersions();return}this.updateRecovery&&!this.applicationsStale&&!this.applications?.some(e=>e.name===this.updateRecovery?.app.name)?this.selectedApplication=null:this.updateRecovery&&!this.applicationsStale&&(this.selectedApplication=this.applications?.find(e=>e.name===this.updateRecovery?.app.name)??null),this.updateRecovery=null,this.updateApp=null,this.updateConfirmation=null,this.expandedUpdates=!1}}backToUpdateVersions(){let t=this.updateConfirmation?.candidate.package.filename;this.updateConfirmation=null,this.updateComplete.then(()=>Array.from(this.renderRoot.querySelectorAll(".update-dialog axis-button[data-package-file]")).find(e=>e.getAttribute("data-package-file")===t)?.focus())}async loadInstallCandidates(t){this.installDetail=null;let e=++this.installCandidatesRequest;this.installCandidatesLoading=!0,this.installCandidates=null,this.installCandidatesError="",this.installCandidate=null;try{let a=await this.connection.callWS("acap/catalog",{});if(a.error)throw new Error(a.error);let n=a.folder&&a.packages.length?await Ge(this.connection,t):[];e===this.installCandidatesRequest&&this.installationOpen&&this.selected===t&&(this.installCandidates=[...n].sort((o,r)=>Wt(o.package.version,r.package.version)),a.errors.length&&(this.installCandidatesError="Some packages could not be inspected. Check Server settings."))}catch(a){e===this.installCandidatesRequest&&this.installationOpen&&(this.installCandidatesError=a.message)}finally{e===this.installCandidatesRequest&&(this.installCandidatesLoading=!1)}}openInstallation(t){this.applicationMessage="",this.installationError="",this.installationOpen=!0,this.installAppsExpanded=!1,this.installExpandedApp="",this.installCandidatesExpanded=!1,this.loadArchitecture(t),this.loadApplicationSdks(t),this.loadInstallCandidates(t)}closeInstallation(t){t?.preventDefault(),t?.stopPropagation(),!this.applicationPending&&(this.installDetail=null,++this.architectureRequest,++this.applicationInfoRequest,this.installationOpen=!1,this.installationFile=null,++this.installCandidatesRequest,this.installCandidates=null,this.installCandidatesLoading=!1,this.installCandidatesError="",this.installCandidate=null,this.installationError="",this.installationDragging=!1,this.updateComplete.then(()=>this.renderRoot.querySelector(".installation-trigger")?.focus()))}selectInstallationFile(t){if(!t||t.length===0||this.applicationPending)return;if(this.installationFile=null,this.installCandidate=null,this.installationError="",t.length!==1){this.installationError="Choose one application package.";return}let e=t[0];if(!e.name.toLowerCase().endsWith(".eap")||e.size===0||e.size>1024*1024*1024){this.installationError="Choose a non-empty .eap file up to 1024 MB (1 GiB).";return}this.installationFile=e}async applyInstallation(t){let e=this.installationFile,a=this.installCandidate,n=this.applications??[];if(!(!e&&!a||this.applicationPending||this.status!=="connected")){this.applicationPending=!0,this.applicationMessage="",this.installationError="";try{a?await Ze(this.connection,t.serial,a):e&&await ni(this.connection,t.serial,e),this.installationOpen=!1,this.installationFile=null,this.installCandidate=null,++this.installCandidatesRequest,await this.verifyApplicationWrite(t,"Installed",a,n)}catch(o){this.installationFile=null,this.installCandidate=null,this.applicationFailed=!0,this.applicationMessage=o.message,this.installationError=o.message,this.applications=null,this.invalidateDeviceViews(t.serial)}finally{this.applicationPending=!1,this.installationOpen||this.updateComplete.then(()=>this.renderRoot.querySelector(".installation-trigger")?.focus())}}}applicationUrl(t,e){let a=e.configuration_page;if(!a||a.includes("\\")||!/^\/?local\//.test(a))return null;try{let n=t.port?`:${t.port}`:"",o=new URL(`${t.web_proto}://${t.host}${n}`);if(o.protocol!=="http:"&&o.protocol!=="https:"||o.username||o.password)return null;let r=new URL(a.startsWith("/")?a:`/${a}`,o);return r.origin===o.origin&&r.pathname.startsWith("/local/")?r.href:null}catch{return null}}renderApplications(t,e){if(this.applicationSupported===!1||this.applicationSupported===null&&this.applications===null&&this.applicationPolicy===null)return l`<axis-card>
        <h3>Installed applications</h3>
        ${this.applicationSupportError?l`<p role="alert">${this.applicationSupportError}</p>`:this.applicationSupported===!1?l`<p>Applications are not supported by this device.</p>`:l`<p role="status">Checking application support…</p>`}
        ${this.applicationSupportError||this.applicationSupported===!1?l`<axis-button
                ?disabled=${!e||this.applicationSupportPending!==null}
                @click=${()=>this.openApplications(t.serial,!0)}
                >Retry support check</axis-button
              >`:d}
      </axis-card>`;let a=!e||this.applicationsStale||this.applicationLoading&&this.applications===null||this.applicationPending||this.policyConfirmation!==null||this.applicationConfirmation!==null||this.updateApp!==null||this.updateConfirmation!==null||this.licenseSelection!==null||this.installationOpen||this.licenseOpen||this.applicationSupported!==!0,n=this.applicationResult,o=n&&this.applications?.find(r=>r.name===n.name&&r.version===n.version&&r.vendor===n.vendor&&r.status==="Stopped");return l`
      <axis-card>
        ${this.applicationSupported!==!0?l`<p role=${this.applicationSupportError?"alert":"status"}>
                  ${this.applicationSupportError||"Application support must be checked before making changes."}
                </p>
                <axis-button
                  ?disabled=${!e||this.applicationSupportPending!==null}
                  @click=${()=>this.openApplications(t.serial,!0)}
                  >Retry support check</axis-button
                >`:d}
        <div class="application-heading">
          <h3>Installed applications</h3>
          <div class="actions">
            <axis-button
              class="installation-trigger"
              variant="brand"
              ?disabled=${a}
              @click=${()=>this.openInstallation(t.serial)}
              >Install application</axis-button
            >
            <axis-button
              class="license-trigger"
              ?disabled=${a||!this.applications?.length}
              @click=${()=>{this.applicationMessage="",this.licenseError="",this.licenseOpen=!0}}
              >Manage licenses</axis-button
            >
          </div>
        </div>
        <div>
          <label class="policy-toggle">
            <input
              type="checkbox"
              role="switch"
              .checked=${this.applicationPolicy===!0}
              ?disabled=${a||this.applicationPolicy===null||this.applicationPolicyStale}
              @change=${r=>{let c=r.currentTarget;c.checked=this.applicationPolicy===!0,this.policyConfirmation=this.applicationPolicy}}
            />
            Allow unsigned applications (AllowUnsigned)
          </label>
          ${this.policyConfirmation!==null?l`
                  <p>
                    ${this.policyConfirmation?"Disallow unsigned applications on this device?":"Allow unsigned applications on this device? This weakens application security."}
                  </p>
                  <div class="actions">
                    <axis-button
                      variant=${this.policyConfirmation?"brand":"danger"}
                      ?disabled=${!e||this.applicationsStale||this.applicationPending||this.applicationPolicy===null||this.applicationPolicyStale}
                      @click=${()=>this.applyPolicy(t)}
                      >Confirm policy change</axis-button
                    >
                    <axis-button
                      @click=${()=>this.policyConfirmation=null}
                      >Cancel policy change</axis-button
                    >
                  </div>
                `:d}
          ${this.applicationPolicy===null||this.applicationPolicyStale?l`<p role="status">
                    Policy:
                    ${this.applicationPolicyError||"Refresh required."}
                  </p>
                  <axis-button
                    ?disabled=${!e||this.applicationSupported!==!0||this.applicationPending||this.installationOpen||this.licenseOpen}
                    @click=${()=>this.loadApplicationInfo(t.serial)}
                    >Refresh application information</axis-button
                  >`:d}
        </div>
        ${this.applicationMessage?l`<p
                  role=${this.applicationFailed||this.applicationListError?"alert":"status"}
                >
                  ${this.applicationMessage}
                  ${this.applicationListError?`Refresh failed: ${this.applicationListError}`:d}
                </p>
                ${!this.applicationFailed&&o?l`<axis-button
                        .busy=${this.applicationPending}
                        ?disabled=${a}
                        @click=${()=>{this.selectedApplication=o,this.applyApplicationAction(t,{app:o,action:"start"})}}
                        >Start ${o.nice_name||o.name}</axis-button
                      >`:d}`:d}
        ${this.applicationsStale||this.applicationListError||this.applicationFailed&&this.applications!==null?l`${this.applicationListError&&!this.applicationMessage?l`<p role="alert">${this.applicationListError}</p>`:d}
                ${this.applicationsStale?l`<p role="status">Application list may be out of date.</p>`:d}
                <axis-button
                  ?disabled=${!e||this.applicationSupported!==!0||this.applicationLoading||this.applicationPending||this.updateApp!==null}
                  @click=${()=>this.loadApplications(t.serial)}
                  >Refresh applications</axis-button
                >`:d}
        ${this.applications?.length===0?l`<p>No applications installed.</p>`:d}
        ${this.applicationUpdatesError||this.applicationUpdatesStale?l`${this.applicationUpdatesError?l`<p role="alert">
                        Update check failed: ${this.applicationUpdatesError}
                      </p>`:l`<p role="status">
                        Update information may be out of date.
                      </p>`}
                <axis-button
                  ?disabled=${!e||this.applicationSupported!==!0||this.applicationUpdatesLoading||this.applicationPending}
                  @click=${()=>this.loadAcapUpdates(t.serial)}
                  >Retry update check</axis-button
                >`:d}
        <axis-button-list
          .eventContext=${this}
          .label=${"Applications"}
          .items=${this.applications?.slice().sort((r,c)=>(r.nice_name||r.name).localeCompare(c.nice_name||c.name,void 0,{numeric:!0})).map(r=>{let p=this.applicationUpdates.find(f=>f.name===r.name&&f.version===r.version&&f.status===r.status)?.candidates.find(f=>!f.downgrade&&f.warnings.length===0),h=p?.findings.some(f=>f.kind==="not_checked");return l`
                  <li>
                    <axis-button
                      ?disabled=${a}
                      @click=${()=>{this.applicationMessage="",this.selectedApplication=r}}
                    >
                      <span class="application-info">
                        <span>${r.nice_name||r.name}</span>
                        <span class="application-meta">
                          ${r.status||"Unknown"} — Version
                          ${r.version||"Unknown"} — Signature:
                          ${r.signature_status||"Unknown"}
                        </span>
                        ${p?l`<span class="application-meta ${h?"update-warning":"application-update"}">${h?"Update candidate":"Update available"}: ${p.package.version}${h?" \u2014 verification incomplete":""}</span>`:d}
                      </span>
                    </axis-button>
                  </li>
                `})??[]}
        ></axis-button-list>
      </axis-card>
    `}closeApplicationDialog(t){t?.preventDefault(),t?.stopPropagation(),!this.applicationPending&&(this.selectedApplication=null,this.applicationConfirmation=null)}renderApplicationDialog(t,e){let a=this.selectedApplication,n=this.applicationConfirmation,o=this.applicationUpdates.find(h=>h.name===a?.name&&h.version===a.version&&h.status===a.status),r=!e||this.applicationsStale||this.applicationSupported!==!0||this.applicationLoading&&this.applications===null||this.applicationPending||this.updateApp!==null,c=a?this.applicationUrl(t,a):null,p=a?.status==="Running"&&!r;return l`
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"application-dialog"}
        .heading=${a?.nice_name||a?.name||""}
        .closeDisabled=${this.applicationPending}
        .covered=${this.updateApp!==null}
        @axis-close=${this.closeApplicationDialog}
        @axis-cancel=${h=>this.closeApplicationDialog(h.detail)}
        .content=${l`
          ${a?l`
                  <span class="application-status" data-status=${a.status}
                    >${a.status}</span
                  >
                  ${this.applicationMessage?l`<p role=${this.applicationFailed?"alert":"status"}>${this.applicationMessage}</p>`:d}
                  ${this.applicationsStale?l`<p role="status">
                            Application details may be out of date.
                          </p>
                          <axis-button
                            ?disabled=${!e||this.applicationLoading||this.applicationPending||this.updateApp!==null}
                            @click=${()=>this.loadApplications(t.serial)}
                            >Refresh applications</axis-button
                          >`:d}
                  ${this.applicationSupportError?l`<p role="alert">${this.applicationSupportError} Close this dialog to retry the support check.</p>`:this.applicationSupported===!1?l`<p role="alert">Applications are not supported by this device. Close this dialog to retry the support check.</p>`:d}
                  <dl>
                    <dt>Package</dt>
                    <dd>${a.name}</dd>
                    <dt>Version</dt>
                    <dd>${a.version||"Unknown"}</dd>
                    <dt>Vendor</dt>
                    <dd>${a.vendor||"Unknown"}</dd>
                    <dt>License</dt>
                    <dd>${a.license_status}</dd>
                    ${a.bundled?l`<dt>Bundled</dt>
                            <dd>${a.bundled}</dd>`:d}
                    ${a.signature_status?l`<dt>Signature</dt>
                            <dd>${a.signature_status}</dd>`:d}
                    ${a.resources?.length?l`<dt>Resources</dt>
                            <dd>
                              ${a.resources.map(h=>`${h.name||"Unknown"}: ${h.used||"Unknown"}`).join(", ")}
                            </dd>`:d}
                    ${a.compatible_os_versions?.length?l`<dt>Compatible OS versions</dt>
                            <dd>
                              ${a.compatible_os_versions.map(h=>`${h.Min||"Any"} \u2013 ${h.Max||"Any"}`).join(", ")}
                            </dd>`:d}
                    ${a.application_id?l`<dt>Application ID</dt>
                            <dd>${a.application_id}</dd>`:d}
                    ${a.license_expiration_date?l`<dt>License expires</dt>
                            <dd>${a.license_expiration_date}</dd>`:d}
                  </dl>
                  ${o?l`<axis-button
                          ?disabled=${r||this.applicationUpdatesLoading||this.applicationUpdatesStale||!!this.applicationUpdatesError}
                          @click=${()=>{this.applicationMessage="",this.updateApp=a,this.expandedUpdates=!1}}
                          >View versions
                          (${o.candidates.length})</axis-button
                        >`:d}
                  ${n?.app===a?l` <p>
                            ${n.action==="remove"?`Uninstall ${a.nice_name||a.name} and remove its data?`:`${n.action==="start"?"Start":n.action==="restart"?"Restart":"Stop"} ${a.nice_name||a.name}?`}
                          </p>
                          <div class="actions">
                            <axis-button
                              variant=${n.action==="remove"?"danger":"brand"}
                              .busy=${this.applicationPending}
                              ?disabled=${r}
                              @click=${()=>this.applyApplicationAction(t)}
                              >Confirm
                              ${n.action==="remove"?"uninstall":n.action}</axis-button
                            >
                            <axis-button
                              ?disabled=${this.applicationPending}
                              @click=${()=>this.applicationConfirmation=null}
                              >Cancel</axis-button
                            >
                          </div>`:l` <div class="actions">
                          ${a.status==="Running"||a.status==="Stopped"?l`<axis-button
                                  .busy=${this.applicationPending}
                                  ?disabled=${r}
                                  @click=${()=>{this.applicationMessage="",this.applyApplicationAction(t,{app:a,action:a.status==="Running"?"stop":"start"})}}
                                  >${a.status==="Running"?"Stop":"Start"}</axis-button
                                >`:d}
                          ${a.status==="Running"?l`<axis-button
                                  ?disabled=${r}
                                  @click=${()=>{this.applicationMessage="",this.applicationConfirmation={app:a,action:"restart"}}}
                                  >Restart</axis-button
                                >`:d}
                          ${c?l`<axis-button
                                  href=${p?c:d}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  ?disabled=${!p}
                                  >Open configuration</axis-button
                                >`:a.configuration_page?l`<span
                                    >Configuration link unavailable</span
                                  >`:d}
                          <axis-button
                            variant="danger"
                            ?disabled=${r}
                            @click=${()=>{this.applicationMessage="",this.applicationConfirmation={app:a,action:"remove"}}}
                            >Uninstall</axis-button
                          >
                        </div>`}
                `:d}
        `}
      ></axis-dialog>
    `}renderAcapFindings(t){let e={incompatible:"Incompatible",unknown:"Unknown",not_checked:"Not checked",review:"Review"};return t.findings.map(a=>l`<p class=${a.kind==="not_checked"?"":"update-warning"}>
          ${e[a.kind]}: ${a.message}
        </p>`)}renderAcapCandidates(t,e,a,n,o,r,c){return l`
      <axis-button-list
        .eventContext=${this}
        .label=${"Package versions"}
        .items=${(e?t:t.slice(0,5)).map(p=>l`<li>
              <axis-button
                data-package-file=${p.package.filename}
                ?disabled=${a}
                .pressed=${n==="install"?p===c:void 0}
                @click=${()=>o(p)}
              >
                <span class="application-info">
                  <span>Version ${p.package.version||"Unknown"}</span>
                  <span class="application-meta"
                    >${p.package.vendor||"Unknown vendor"} —
                    Signature:
                    ${p.package.signature==="present_unverified"?"present, not verified":p.package.signature==="not_detected"?"not detected":"unknown"}</span
                  >
                  ${p===c?l`<span class="application-meta">Selected</span>`:d}
                  ${this.renderCandidateBadges(p,p===t[0])}
                </span>
              </axis-button>
            </li>`)}
      ></axis-button-list>
      ${t.length>5?l`<axis-button ?disabled=${a} .expanded=${e} @click=${r}>${e?"Show fewer versions":`Show ${t.length-5} more ${t.length===6?"version":"versions"}`}</axis-button>`:d}
    `}closeInstallDetail(t){t?.preventDefault(),t?.stopPropagation(),this.installDetail=null}renderCandidateBadges(t,e=!1){let a=t.findings.some(o=>o.kind==="incompatible"),n=t.findings.some(o=>o.kind==="unknown");return l`
      ${e&&ri(t.package.version)?l`<span class="application-meta">Newest</span>`:d}
      ${t.downgrade?l`<span class="application-meta update-warning">Downgrade</span>`:d}
      ${a?l`<span class="application-meta update-warning">Declared incompatibility</span>`:d}
      ${n?l`<span class="application-meta update-warning">Verification incomplete</span>`:d}
      ${t.warnings.length&&!a&&!n&&!t.downgrade?l`<span class="application-meta update-warning">Review needed</span>`:d}
    `}renderPackageDetails(t){let e=t.package;return l`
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
          ${e.os_ranges?.length?e.os_ranges.map(([a,n])=>`${a||"?"}\u2013${n||"?"}`).join(", "):"Unknown"}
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
    `}renderInstallDetail(t){let e=this.installDetail,a=e?.package;return l`<axis-dialog
      .eventContext=${this}
      class="package-detail"
      .dialogClass=${"package-dialog"}
      .heading=${`${a?.friendly_name||a?.name||"Package"} \u2014 ${a?.version||"Unknown version"}`}
      @axis-close=${this.closeInstallDetail}
      @axis-cancel=${n=>this.closeInstallDetail(n.detail)}
      .content=${e&&a?l`
              ${this.renderPackageDetails(e)}
              <axis-button
                variant="brand"
                ?disabled=${!t||this.applicationPending||!this.installCandidates?.includes(e)}
                @click=${()=>{this.installCandidate=e,this.installationFile=null,this.installationError="",this.installDetail=null,this.updateComplete.then(()=>this.renderRoot.querySelector(".installation-selection")?.focus())}}
                >Select package</axis-button
              >
            `:d}
    ></axis-dialog>`}renderUpdateDialog(t,e){let a=this.updateApp,n=this.updateConfirmation,o=this.updateRecovery,r=this.applicationUpdates.find(c=>c.name===a?.name&&c.version===a.version&&c.status===a.status);return l`
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"update-dialog"}
        .heading=${`Application versions: ${a?.nice_name||a?.name||""}`}
        .closeDisabled=${this.applicationPending}
        @axis-close=${this.closeUpdateDialog}
        @axis-cancel=${c=>this.closeUpdateDialog(c.detail)}
        .content=${l`
          ${o?l`
                  <p role="alert">${o.message}</p>
                  <p>
                    Package: ${o.candidate.package.filename}
                    (${o.candidate.package.version||"unknown version"})
                  </p>
                  ${o.status==="checking"?l`<p role="status">
                          Checking installed applications…
                        </p>`:o.status==="unavailable"?l`<p role="alert">
                              Could not check installed
                              applications${o.refreshError?`: ${o.refreshError}`:"."}
                            </p>
                            <axis-button
                              ?disabled=${!e||this.applicationPending}
                              @click=${()=>this.refreshUpdateRecovery(t.serial)}
                              >Check applications</axis-button
                            >`:o.status==="changed"?l`<p role="alert">
                              The application changed. Close this dialog and
                              review its current state before continuing.
                            </p>`:o.status==="missing"?l`<p>
                                The application is no longer installed.
                              </p>`:l`<p>The application is still installed.</p>`}
                  ${o.eligible&&o.candidate.replacement&&(o.status==="installed"||o.status==="missing")?o.confirming?l` <p>
                              ${o.status==="installed"?`Remove ${o.app.nice_name||o.app.name} ${o.app.version||"unknown version"} and install ${o.candidate.package.version||"unknown version"}? Removal deletes the application's data and settings. The new installation may fail.`:`Install ${o.candidate.package.version||"unknown version"}? The device will make the final compatibility and signature checks.`}
                            </p>
                            ${this.renderAcapFindings({...o.candidate,...o.candidate.replacement})}
                            <div class="actions">
                              <axis-button
                                variant=${o.status==="installed"?"danger":"brand"}
                                .busy=${this.applicationPending}
                                ?disabled=${!e||this.applicationPending}
                                @click=${()=>this.applyApplicationReplacement(t)}
                                >Confirm
                                ${o.status==="installed"?"remove and install":"install"}</axis-button
                              >
                              <axis-button
                                ?disabled=${this.applicationPending}
                                @click=${()=>this.updateRecovery={...o,confirming:!1}}
                                >Cancel</axis-button
                              >
                            </div>`:l` <p>
                              ${o.status==="installed"?"The device rejected this upgrade because the vendor IDs differ. Removing the existing application allows you to try installing this package instead.":"You can install the reviewed package now that the application is absent."}
                            </p>
                            <axis-button
                              variant=${o.status==="installed"?"danger":"brand"}
                              ?disabled=${!e||this.applicationPending}
                              @click=${()=>this.updateRecovery={...o,confirming:!0}}
                              >${o.status==="installed"?"Remove and install":"Install"}</axis-button
                            >`:d}
                `:n&&a?l`
                    ${this.renderPackageDetails(n.candidate)}
                    <p>
                      Change ${a.nice_name||a.name} from
                      ${a.version||"unknown version"} to
                      ${n.candidate.package.version||"unknown version"}
                      using ${n.candidate.package.filename}? An
                      interrupted or failed upgrade can remove both versions.
                      Signature status:
                      ${n.candidate.package.signature==="present_unverified"?"present, not verified":n.candidate.package.signature==="not_detected"?"not detected":"unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${n.candidate.warnings.length?l`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:d}
                    <div class="actions">
                      <axis-button
                        variant="brand"
                        .busy=${this.applicationPending}
                        ?disabled=${!e||this.applicationPending||this.applicationUpdatesLoading||this.applicationUpdatesStale||!!this.applicationUpdatesError}
                        @click=${()=>this.applyApplicationUpdate(t)}
                        >Confirm
                        ${n.candidate.downgrade?"downgrade":"update"}</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applicationPending}
                        @click=${()=>this.backToUpdateVersions()}
                        >Back to versions</axis-button
                      >
                    </div>
                  `:r&&a?this.renderAcapCandidates(r.candidates,this.expandedUpdates,!e||this.applicationPending||this.applicationUpdatesLoading||this.applicationUpdatesStale||!!this.applicationUpdatesError,"update",c=>this.updateConfirmation={app:a,candidate:c},()=>this.expandedUpdates=!this.expandedUpdates):l`<p>
                      Versions are no longer available. Close and refresh the
                      application list.
                    </p>`}
        `}
      ></axis-dialog>
    `}renderInstallationDialog(t,e){let a=new Map;for(let o of this.installCandidates??[]){let r=o.package.name,c=a.get(r);c?c.push(o):a.set(r,[o])}let n=[...a.entries()].sort(([,o],[,r])=>(o[0].package.friendly_name||o[0].package.name).localeCompare(r[0].package.friendly_name||r[0].package.name,void 0,{numeric:!0}));return l`
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"installation-dialog"}
        .heading=${"Install application"}
        .closeDisabled=${this.applicationPending}
        .covered=${!!(this.installDetail&&this.installationOpen)}
        .preventDrops=${!0}
        @axis-close=${this.closeInstallation}
        @axis-cancel=${o=>this.closeInstallation(o.detail)}
        .content=${l`
          <p>
            Choose a server package or upload an .eap file up to 1024 MB (1
            GiB). Administrator credentials are required.
          </p>
          <details>
            <summary>Device requirements</summary>
            <p>Hardware architecture: ${this.applicationArchitecture}</p>
            <p>Supported SDKs: ${this.applicationSdks}</p>
            <p>
              Unsigned applications:
              ${this.applicationPolicy===null?this.applicationPolicyError:this.applicationPolicy?"Allowed":"Not allowed"}
            </p>
            <p>
              Signed packages may temporarily require approximately twice their
              size in available device RAM during installation.
            </p>
          </details>
          <h3>Available server packages</h3>
          ${this.installCandidatesLoading?l`<p role="status">Checking server packages…</p>`:d}
          ${this.installCandidatesError?l`<p class="error" role="alert">${this.installCandidatesError}</p>`:d}
          ${this.installCandidates?.length===0?l`<p>No new applications found in the server catalog.</p>`:d}
          <axis-button-list
            .eventContext=${this}
            .label=${"Suggested applications"}
            .items=${(this.installAppsExpanded?n:n.slice(0,5)).map(([o,r])=>{let c=r[0],p=c.package.friendly_name||o,h=p===o?o:`${p} (${o})`;return l`
                  <li>
                    <axis-button
                      ?disabled=${!e||this.applicationPending}
                      .expanded=${this.installExpandedApp===o}
                      variant=${this.installExpandedApp===o?"brand":"neutral"}
                      @click=${()=>{this.installExpandedApp=this.installExpandedApp===o?"":o,this.installCandidatesExpanded=!1}}
                    >
                      <span class="application-info">
                        <span>${h}</span>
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
                    ${this.installExpandedApp===o?l`<section
                            class="install-versions"
                            aria-label=${`Versions of ${h}`}
                          >
                            <p>Choose a version of ${p}</p>
                            ${this.renderAcapCandidates(r,this.installCandidatesExpanded,!e||this.applicationPending,"install",f=>{this.installDetail=f},()=>this.installCandidatesExpanded=!this.installCandidatesExpanded,this.installCandidate)}
                          </section>`:d}
                  </li>
                `})}
          ></axis-button-list>
          ${n.length>5?l`
                  <div class="actions">
                    <axis-button
                      ?disabled=${!e||this.applicationPending}
                      @click=${()=>this.installAppsExpanded=!this.installAppsExpanded}
                      >${this.installAppsExpanded?"Show fewer applications":`Show ${n.length-5} more ${n.length===6?"application":"applications"}`}</axis-button
                    >
                  </div>
                `:d}
          <h3>Choose a package file</h3>
          <div
            class="installation-drop"
            role="region"
            aria-label="Application package drop area"
            ?data-dragging=${this.installationDragging}
            @dragover=${o=>{o.preventDefault(),!(!e||this.applicationPending)&&o.dataTransfer?.types.includes("Files")&&(o.dataTransfer.dropEffect="copy",this.installationDragging=!0)}}
            @dragleave=${o=>{(!(o.relatedTarget instanceof Node)||!o.currentTarget.contains(o.relatedTarget))&&(this.installationDragging=!1)}}
            @drop=${o=>{if(o.preventDefault(),this.installationDragging=!1,!(!e||this.applicationPending)){if(!o.dataTransfer?.files.length){this.installationFile=null,this.installCandidate=null,this.installationError="Drop one application package.";return}this.selectInstallationFile(o.dataTransfer.files)}}}
          >
            <p>Drag and drop an application package here</p>
            <span>or</span>
            <axis-button
              class="choose-file"
              ?disabled=${!e||this.applicationPending}
              .expanded=${this.installAppsExpanded}
              @click=${()=>this.renderRoot.querySelector(".installation-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="installation-file"
              type="file"
              accept=".eap"
              hidden
              ?disabled=${!e||this.applicationPending}
              @change=${o=>{let r=o.target;this.selectInstallationFile(r.files),r.value=""}}
            />
          </div>
          <section
            class="installation-selection"
            aria-label="Selected application"
            tabindex="-1"
          >
            <h3>Selected application</h3>
            ${this.installCandidate||this.installationFile?l`
                    <p>New applications are not started automatically.</p>
                    ${this.installationFile?l`<p>A matching application may be upgraded or downgraded. If an upgrade fails or is interrupted, both versions may be removed. A running application restarts after an upgrade.</p>`:d}
                  `:d}
            <p role="status">
              ${this.installCandidate?l`<strong>Selected server package:</strong>
                      ${this.installCandidate.package.friendly_name||this.installCandidate.package.name},
                      ${this.installCandidate.package.version||"unknown version"}
                      (${this.installCandidate.package.filename})`:this.installationFile?l`<strong>Selected:</strong>
                        ${this.installationFile.name}`:"No application package selected."}
            </p>
            ${this.installCandidate||this.installationFile?l`
                    <p>
                      Source:
                      ${this.installCandidate?"Server catalog":"Uploaded file"}
                    </p>
                    ${this.installationFile?l`<p>Package metadata and compatibility have not been checked locally. The device validates the uploaded package.</p>`:d}
                    <axis-button
                      ?disabled=${!e||this.applicationPending}
                      @click=${()=>{let o=this.installCandidate?.package.filename;this.installCandidate=null,this.installationFile=null,this.installationError="",this.updateComplete.then(()=>{(Array.from(this.renderRoot.querySelectorAll(".installation-dialog axis-button[data-package-file]")).find(c=>c.getAttribute("data-package-file")===o)??this.renderRoot.querySelector(".installation-dialog .choose-file"))?.focus()})}}
                      >Change selection</axis-button
                    >
                  `:d}
            ${this.installCandidate?l`
                    <p>
                      Signature:
                      ${this.installCandidate.package.signature==="present_unverified"?"present, not verified":this.installCandidate.package.signature==="not_detected"?"not detected":"unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${this.renderAcapFindings(this.installCandidate)}
                    ${this.installCandidate.warnings.length?l`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:d}
                  `:d}
          </section>
          ${this.installationError?l`<p class="error" role="alert">
                  ${this.installationError}
                </p>`:d}
          ${this.applicationPending?l`<p role="status">Uploading and installing application…</p>`:d}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applicationPending}
              ?disabled=${!e||this.applicationPending||this.installationFile===null&&this.installCandidate===null}
              @click=${()=>this.applyInstallation(t)}
              >Confirm installation</axis-button
            >
            <axis-button
              ?disabled=${this.applicationPending}
              @click=${this.closeInstallation}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `}renderLicenseDialog(t,e){let a=this.applications?.find(n=>n.name===this.licenseAppName);return l`
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"license-dialog"}
        .heading=${"Manage licenses"}
        .closeDisabled=${this.applicationPending}
        .preventDrops=${!0}
        @axis-close=${this.closeLicense}
        @axis-cancel=${n=>this.closeLicense(n.detail)}
        .content=${l`
          <p>
            Choose an application and a license file up to 1 MiB. Administrator
            credentials are required. Uploading a license may replace an
            existing key.
          </p>
          <label>
            Application
            <select
              aria-label="Application"
              .value=${this.licenseAppName}
              ?disabled=${!e||this.applicationPending}
              @change=${n=>{this.licenseAppName=n.currentTarget.value,this.licenseSelection=null}}
            >
              <option value="">Select an application</option>
              ${this.applications?.map(n=>l`<option value=${n.name}>${n.nice_name||n.name} (${n.name})</option>`)}
            </select>
          </label>
          ${a?l`<p>License status: ${a.license_status}</p>`:d}
          ${a&&(a.license_status==="Valid"||a.license_status==="Invalid")?this.licenseSelection===a?l`<p>
                      Remove the license for ${a.nice_name||a.name}?
                    </p>
                    <div class="actions">
                      <axis-button
                        variant="danger"
                        .busy=${this.applicationPending}
                        ?disabled=${!e||this.applicationPending}
                        @click=${()=>this.applyLicense(t)}
                        >Confirm license removal</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applicationPending}
                        @click=${()=>this.licenseSelection=null}
                        >Cancel removal</axis-button
                      >
                    </div>`:l`<axis-button
                    variant="danger"
                    ?disabled=${!e||this.applicationPending}
                    @click=${()=>this.licenseSelection=a}
                    >Remove license</axis-button
                  >`:d}
          <div
            class="installation-drop"
            role="region"
            aria-label="License file drop area"
            ?data-dragging=${this.licenseDragging}
            @dragover=${n=>{n.preventDefault(),!(!e||this.applicationPending||this.licenseSelection)&&n.dataTransfer?.types.includes("Files")&&(n.dataTransfer.dropEffect="copy",this.licenseDragging=!0)}}
            @dragleave=${n=>{(!(n.relatedTarget instanceof Node)||!n.currentTarget.contains(n.relatedTarget))&&(this.licenseDragging=!1)}}
            @drop=${n=>{if(n.preventDefault(),this.licenseDragging=!1,!(!e||this.applicationPending||this.licenseSelection)){if(!n.dataTransfer?.files.length){this.licenseFile=null,this.licenseError="Drop one license file.";return}this.selectLicenseFile(n.dataTransfer.files)}}}
          >
            <p>Drag and drop a license file here</p>
            <span>or</span>
            <axis-button
              ?disabled=${!e||this.applicationPending||this.licenseSelection!==null}
              @click=${()=>this.renderRoot.querySelector(".license-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="license-file"
              type="file"
              accept=".xml"
              hidden
              ?disabled=${!e||this.applicationPending||this.licenseSelection!==null}
              @change=${n=>{let o=n.target;this.selectLicenseFile(o.files),o.value=""}}
            />
            ${this.licenseFile?l`<p>Selected: ${this.licenseFile.name}</p>`:d}
          </div>
          ${this.licenseError?l`<p class="error" role="alert">${this.licenseError}</p>`:d}
          ${this.applicationPending?l`<p role="status">${this.licenseSelection?"Removing license\u2026":"Uploading license file\u2026"}</p>`:d}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applicationPending}
              ?disabled=${!e||this.applicationPending||this.licenseSelection!==null||!this.licenseAppName||this.licenseFile===null}
              @click=${()=>this.uploadLicense(t)}
              >Confirm license upload</axis-button
            >
            <axis-button
              ?disabled=${this.applicationPending}
              @click=${this.closeLicense}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `}async restart(t){if(!(this.restartPending||!this.restartConfirming)){this.restartPending=!0,this.restartMessage="",++this.operation,this.loading=null;try{await Ye(this.connection,t.serial),this.restartMessage="Restart requested.",this.restartFailed=!1}catch(e){this.restartMessage=e.message,this.restartFailed=!0}finally{this.invalidateDeviceViews(t.serial),this.selectedInterface=null,this.restartConfirming=!1,this.restartPending=!1}}}useCachedView(){++this.operation,this.loading=null,this.error=""}async browse(t,e,a="view",n){let o=++this.operation;this.loading=a,this.error="";try{let r=await t();if(this.operation!==o)return;e(r)}catch(r){this.operation===o&&(n?n(r):this.error=r.message)}finally{this.operation===o&&(this.loading=null)}}renderSavedView(t,e){if(this.deviceView==="Health"){let h=this.healthStatuses.get(t.serial)?.error;return l`
        ${h?l`<p class="error" role="alert">${h}</p>
                <axis-button
                  ?disabled=${!e||this.loading==="view"}
                  @click=${()=>this.showDeviceView(t.serial,"Health",!0)}
                  >Retry health</axis-button
                >`:d}
        <axis-device-health
          .device=${t}
          .health=${this.viewData.health??null}
          .loading=${this.loading==="view"}
        ></axis-device-health>
      `}let{apis:a,interfaces:n,interfaceResults:o}=this.viewData,r=this.selectedInterface,c=this.deviceView==="Interfaces"&&r!==null?this.interfaceResultStatuses.get(r)?.error:void 0,p=this.deviceView==="APIs"?a:this.selectedInterface===null?n:o?.get(this.selectedInterface);return l`
      <axis-card>
        <h3>${this.deviceView}</h3>
        ${this.deviceView==="APIs"&&this.apiStatuses.get(t.serial)?.error?l`<p class="error" role="alert">
                  ${this.apiStatuses.get(t.serial)?.error}
                </p>
                <axis-button
                  ?disabled=${!e||this.loading==="view"}
                  @click=${()=>this.showDeviceView(t.serial,"APIs",!0)}
                  >Retry APIs</axis-button
                >`:d}
        ${this.deviceView==="APIs"&&a?.length===0?l`<p>No APIs reported by the device.</p>`:d}
        ${this.deviceView==="Interfaces"&&this.interfaceStatuses.get(t.serial)?.error?l`<p class="error" role="alert">
                  ${this.interfaceStatuses.get(t.serial)?.error}
                </p>
                <axis-button
                  ?disabled=${!e||this.loading==="view"||this.restartPending}
                  @click=${()=>this.showDeviceView(t.serial,"Interfaces",!0)}
                  >Retry interfaces</axis-button
                >`:d}
        ${this.deviceView==="Interfaces"&&n?.length===0?l`<p>No interfaces reported by the device.</p>`:d}
        ${this.deviceView==="Interfaces"?l`
                ${this.restartConfirming?l`<p>
                          Restart ${j(t)} (${t.serial})?
                        </p>
                        <div class="actions">
                          <axis-button
                            variant="brand"
                            .busy=${this.restartPending}
                            ?disabled=${this.restartPending||!e}
                            @click=${()=>this.restart(t)}
                            >Confirm restart</axis-button
                          >
                          <axis-button
                            ?disabled=${this.restartPending}
                            @click=${()=>this.restartConfirming=!1}
                            >Cancel</axis-button
                          >
                        </div>`:l`<axis-button
                        ?disabled=${!e||this.restartPending}
                        @click=${()=>{this.restartMessage="",this.restartConfirming=!0}}
                        >Restart device</axis-button
                      >`}
                ${this.restartMessage?l`<p role=${this.restartFailed?"alert":"status"}>
                        ${this.restartMessage}
                      </p>`:d}
              `:d}
        ${this.deviceView==="Interfaces"&&n?.length?l`<div class="actions">
                ${n.map(h=>l`
                    <axis-button
                      class=${h.name==="applications"?"application-trigger":""}
                      .pressed=${this.selectedInterface===h.name}
                      .busy=${this.loading==="interface"&&this.selectedInterface===h.name}
                      ?disabled=${!e||!h.supported||this.restartPending}
                      @click=${()=>this.showInterface(t.serial,h.name)}
                    >
                      ${h.name==="applications"?h.name:l`<span class="view-label"
                              >${h.name}<axis-view-status
                                aria-hidden="true"
                                .state=${this.interfaceResultStatus(h.name)}
                                .refreshedAt=${this.interfaceResultStatuses.get(h.name)?.refreshedAt??null}
                              ></axis-view-status
                            ></span>`}
                    </axis-button>
                  `)}
              </div>`:d}
        ${c&&r!==null?l`<p class="error" role="alert">${c}</p>
                <axis-button
                  ?disabled=${!e||this.loading==="interface"||this.restartPending}
                  @click=${()=>this.showInterface(t.serial,r,!0)}
                  >Retry ${r}</axis-button
                >`:d}
        ${this.deviceView==="APIs"&&a?.some(h=>h.doc_link)?l`
                <section aria-label="API documentation">
                  <h4>API documentation</h4>
                  <ul>
                    ${a.filter(h=>h.doc_link).map(h=>{let f=Ia(h.doc_link);return l`<li>
                          ${f?l`<a
                                  href=${f.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  >${h.name||h.id} — ${f.host}</a
                                >`:l`${h.name||h.id}: documentation link
                                unavailable`}
                        </li>`})}
                  </ul>
                </section>
              `:d}
        ${p!==void 0?l`<pre>${JSON.stringify(p,null,2)}</pre>`:d}
      </axis-card>
    `}async openSettings(t){this.connectionTest=null,this.connectionEdited=!1;let e={serial:t};this.settingsError="",this.settings=e;try{let a=await Be(this.connection,t);if(this.settings!==e)return;this.settings={serial:t,value:a},await this.updateComplete,this.renderRoot.querySelector(".settings-form input")?.focus()}catch(a){this.settings===e&&(this.settingsError=a.message)}}async closeSettings(){this.settings=null,this.connectionTest=null,await this.updateComplete,this.renderRoot.querySelector(".settings-trigger")?.focus()}async submitSettings(t){t.preventDefault();let e=this.settings,a=t.currentTarget;if(!e?.value||this.settingsPending||this.connectionTest?.pending||!(a instanceof HTMLFormElement))return;let n=new FormData(a),o=Mt(n,e.value.device);if(!(this.needsConnectionTest(o,e.value)&&!this.connectionVerified(o))){this.settingsError="",this.settingsPending=!0;try{let r=await Ve(this.connection,e.serial,{...o,alias:String(n.get("alias")??"")});if(this.settings!==e)return;this.devices=this.devices.map(c=>c.serial===e.serial?r.device:c),this.settingsPending=!1,this.closeSettings(),r.connection_changed&&(this.invalidateDeviceViews(e.serial),this.applicationStatuses.delete(e.serial),this.applicationContextSerial="",this.resetApplicationSupport(),this.selectedInterface=null,this.showDeviceView(e.serial,this.applicationsOpen?"Applications":this.deviceView,!0))}catch(r){this.settings===e&&(this.settingsError=r.message)}finally{this.settings===e&&(this.settingsPending=!1)}}}renderSettings(){let t=this.settings?.value;return l`
      <axis-card>
        <h3>Device settings</h3>
        <p>These settings affect how Axis connects, not the device itself.</p>
        ${!t&&this.settingsError?l`<p class="error" role="alert">${this.settingsError}</p>`:d}
        ${t?this.renderSettingsForm(t):this.settingsError?l`<button type="button" @click=${this.closeSettings}>
                  Back
                </button>`:l`<p role="status">Loading settings…</p>`}
      </axis-card>
    `}async testConnection(t){let e=t.currentTarget,a=e instanceof HTMLElement?e.closest("form"):null;if(!a||this.connectionTest?.pending||!a.reportValidity())return;let n=this.registration,o=this.settings?.value?.device;if(!n&&!o||n&&this.registrationBlock(n))return;let r=Mt(new FormData(a),o),c={pending:!0};this.connectionTest=c,this.settingsError="",this.saveError="";try{let p=o?await this.connection.callWS("device/test-connection",{...r,device:o.serial}):await this.connection.callWS("devices/test-connection",r);this.connectionTest===c&&(this.connectionTest={pending:!1,draft:r,message:`Connection successful (serial: ${p}).`})}catch(p){this.connectionTest===c&&(this.connectionTest={pending:!1,failed:!0,message:p.message})}}connectionVerified(t){let e=this.connectionTest?.draft;return e!==void 0&&JSON.stringify(e)===JSON.stringify(t)}needsConnectionTest(t,e){let{device:a,username:n}=e;return t.host.trim()!==a.host||t.port!==a.port||t.web_proto!==a.web_proto||t.verify_ssl!==a.verify_ssl||t.username.trim()!==n||t.password!==""}updateConnectionTest(t){if(this.connectionTest?.pending||!(t.target instanceof HTMLInputElement||t.target instanceof HTMLSelectElement)||t.target.name==="alias"||!(t.currentTarget instanceof HTMLFormElement)||t.type==="input"&&t.target instanceof HTMLSelectElement)return;this.connectionTest=null,this.saveError="",this.settingsError="";let e=this.settings?.value;e&&(this.connectionEdited=this.needsConnectionTest(Mt(new FormData(t.currentTarget),e.device),e))}switchPortProtocol(t,e){let a=t.currentTarget;if(!(a instanceof HTMLSelectElement))return;let n=a.form?.elements.namedItem("port");if(!(n instanceof HTMLInputElement))return;let o=this.portDrafts.get(a)??{protocol:e,ports:new Map};o.ports.set(o.protocol,n.value),o.protocol=a.value,n.value=o.ports.get(o.protocol)??String(he(o.protocol)),this.portDrafts.set(a,o)}renderSettingsForm(t,e=""){let a=!("device"in t),n=a?this.saving:this.settingsPending,o=this.connectionTest?.pending??!1,r=a?"Save device":"Save settings",c=this.connectionTest,p=(a||this.connectionEdited)&&!c?.draft,h=a?this.saveError:this.settingsError,f=a?t.name.trim()||t.host:j({...t.device,alias:""}),C=a?"https":t.device.web_proto,k=(a?0:t.device.port)||he(C);return l`
      <form
        class="settings-form"
        method="post"
        @submit=${a?this.submitRegistration:this.submitSettings}
        @input=${this.updateConnectionTest}
        @change=${this.updateConnectionTest}
        @keydown=${x=>{x.key!=="Enter"||x.isComposing||!(x.target instanceof HTMLInputElement)||x.target.type==="checkbox"||(x.preventDefault(),!n&&!o&&!e&&!p&&x.currentTarget instanceof HTMLFormElement&&x.currentTarget.requestSubmit())}}
      >
        <fieldset ?disabled=${n||o}>
          <legend>General</legend>
          <label>
            Alias
            <input
              name="alias"
              .value=${a?"":t.device.alias}
              placeholder=${f}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${n||o}>
          <legend>Connection</legend>
          <label>
            Address
            <input
              name="host"
              .value=${a?t.host:t.device.host}
              ?readonly=${a}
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
              .value=${String(k)}
              required
            />
          </label>
          <label>
            Username
            <input
              name="username"
              autocomplete="username"
              .value=${a?"":t.username}
              required
            />
          </label>
          <label>
            ${a?"Password":"New password"}
            <input
              name="password"
              type="password"
              autocomplete=${a?"current-password":"new-password"}
              placeholder=${a?d:"Keep current password"}
              ?required=${a}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${n||o}>
          <legend>Advanced</legend>
          <label>
            Protocol
            <select
              name="web_proto"
              @change=${x=>this.switchPortProtocol(x,C)}
            >
              <option value="https" ?selected=${C==="https"}>
                HTTPS
              </option>
              <option value="http" ?selected=${C==="http"}>
                HTTP
              </option>
            </select>
          </label>
          <label class="certificate">
            <input
              name="verify_ssl"
              type="checkbox"
              .checked=${!a&&t.device.verify_ssl}
            />
            Verify HTTPS certificates
          </label>
          ${a?l`<small class="warning">
                  Turning verification off allows self-signed certificates but
                  skips certificate checks. HTTP is not encrypted. Verify the
                  address and only continue if you trust the device and network.
                </small>`:l`<small>
                  Use HTTPS with certificate verification when possible. HTTP is
                  not encrypted.
                </small>`}
        </fieldset>
        <div class="actions">
          <axis-button
            type="submit"
            variant=${h?"danger":"brand"}
            .busy=${n}
            ?disabled=${n||o||p||!!e}
            title=${e||h||(p?"Test the connection before saving.":"")}
          >
            ${r}
          </axis-button>
          <axis-button
            type="button"
            variant=${c?.failed?"danger":c?.draft?"success":"neutral"}
            .busy=${o}
            ?disabled=${n||o||!!e}
            title=${e||c?.message||""}
            @click=${this.testConnection}
          >
            Test connection
          </axis-button>
          <axis-button
            type="button"
            ?disabled=${n}
            @click=${a?this.dismissDevice:this.closeSettings}
          >
            Cancel
          </axis-button>
        </div>
        <div class="form-status" role="status">
          ${e||(c?.draft?c.message:"")}
        </div>
        <div class="form-status" role="alert">
          ${h||(c?.failed?c.message:"")}
        </div>
      </form>
    `}async openServerSettings(){this.serverSettingsOpen=!0,this.closeFolderBrowser(),this.serverSettings=null,this.acapCatalog=null,this.acapCatalogError="",this.serverError="",this.serverPending=!0;try{let t=await this.connection.callWS("server/settings",{});if(!this.serverSettingsOpen)return;this.serverSettings=t,this.acapFolder=t.acap_folder??"",this.serverAutomatic=t.selected===null,this.serverSelection=t.selected??t.interfaces.filter(e=>e.up&&e.addresses.length).map(e=>e.name),t.acap_folder&&this.loadAcapCatalog()}catch(t){this.serverSettingsOpen&&(this.serverError=t.message)}finally{this.serverPending=!1}}closeFolderBrowser(){++this.folderBrowserRequest,this.folderBrowserOpen=!1,this.folderBrowser=null,this.folderBrowserPending=!1,this.folderBrowserError=""}async browseFolders(t){let e=++this.folderBrowserRequest;this.folderBrowserOpen=!0,this.folderBrowserPending=!0,this.folderBrowserError="";try{let a=await this.connection.callWS("server/browse-folders",{path:t});e===this.folderBrowserRequest&&this.serverSettingsOpen&&(this.folderBrowser=a)}catch(a){e===this.folderBrowserRequest&&this.serverSettingsOpen&&(this.folderBrowserError=a.message)}finally{e===this.folderBrowserRequest&&(this.folderBrowserPending=!1)}}async loadAcapCatalog(t=!1){this.acapCatalogError="";try{let e=await this.connection.callWS(t?"acap/scan":"acap/catalog",{});this.serverSettingsOpen&&(this.acapCatalog=e,this.acapCatalogError=e.error)}catch(e){this.serverSettingsOpen&&(this.acapCatalogError=e.message)}}async saveServerSettings(t){if(t.preventDefault(),!this.folderBrowserOpen){if(!this.serverAutomatic&&!this.serverSelection.length){this.serverError="Select at least one interface, or use automatic discovery.";return}this.serverPending=!0,this.serverError="";try{await this.connection.callWS("server/configure",{interfaces:this.serverAutomatic?null:this.serverSelection,acap_folder:this.acapFolder.trim()||null}),this.serverPending=!1,this.dismissDevice()}catch(e){this.serverSettingsOpen&&(this.serverError=e.message)}finally{this.serverPending=!1}}}renderServerSettings(){let t=this.serverSettings;return l`
      <axis-card>
        <h3>Discovery network interfaces</h3>
        <p>Changes apply to the next web discovery scan.</p>
        ${this.serverError?l`<p class="error" role="alert">${this.serverError}</p>`:d}
        ${t?l`
                <form @submit=${this.saveServerSettings}>
                  <fieldset
                    class="server-interfaces"
                    ?disabled=${this.serverPending}
                  >
                    <label>
                      <input
                        type="radio"
                        name="mode"
                        .checked=${this.serverAutomatic}
                        @change=${()=>this.serverAutomatic=!0}
                      />
                      Use all interfaces automatically
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="mode"
                        .checked=${!this.serverAutomatic}
                        @change=${()=>this.serverAutomatic=!1}
                      />
                      Use selected interfaces
                    </label>
                    ${t.interfaces.map(e=>l`
                        <label>
                          <input
                            type="checkbox"
                            .checked=${this.serverSelection.includes(e.name)}
                            ?disabled=${this.serverAutomatic}
                            @change=${a=>{let n=a.target.checked;this.serverSelection=n?[...this.serverSelection,e.name]:this.serverSelection.filter(o=>o!==e.name)}}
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
                  <h3>ACAP package folder</h3>
                  <p>
                    Browse or enter an absolute folder path on the server.
                    Packages are scanned automatically; updates always require
                    confirmation.
                  </p>
                  <label>
                    Server folder
                    <input
                      type="text"
                      .value=${this.acapFolder}
                      ?disabled=${this.serverPending}
                      @input=${e=>{this.acapFolder=e.currentTarget.value}}
                    />
                  </label>
                  <axis-button
                    type="button"
                    ?disabled=${this.serverPending||this.folderBrowserOpen}
                    @click=${()=>this.browseFolders(this.acapFolder.trim()||null)}
                    >Browse folders</axis-button
                  >
                  ${this.folderBrowserOpen?l`
                          <section
                            class="folder-browser"
                            aria-label="Browse server folders"
                          >
                            <h4>Browse server folders</h4>
                            ${this.folderBrowser?l`<p>Current folder: ${this.folderBrowser.path}</p>`:d}
                            ${this.folderBrowserPending?l`<p role="status">Loading folders…</p>`:d}
                            ${this.folderBrowserError?l`<p class="error" role="alert">${this.folderBrowserError}</p>`:d}
                            <div class="actions">
                              <axis-button
                                type="button"
                                ?disabled=${this.folderBrowserPending}
                                @click=${()=>this.browseFolders(null)}
                                >Home</axis-button
                              >
                              <axis-button
                                type="button"
                                ?disabled=${this.folderBrowserPending||!this.folderBrowser?.parent}
                                @click=${()=>this.folderBrowser?.parent&&this.browseFolders(this.folderBrowser.parent)}
                                >Parent folder</axis-button
                              >
                            </div>
                            <div class="folder-list">
                              ${this.folderBrowser?.directories.map(e=>l`
                                  <axis-button
                                    type="button"
                                    ?disabled=${this.folderBrowserPending}
                                    @click=${()=>this.browseFolders(e.path)}
                                    >Open ${e.name}</axis-button
                                  >
                                `)}
                            </div>
                            ${this.folderBrowser&&!this.folderBrowserPending&&!this.folderBrowser.directories.length?l`<p>No subfolders.</p>`:d}
                            <div class="actions">
                              <axis-button
                                type="button"
                                variant="brand"
                                ?disabled=${this.folderBrowserPending||!this.folderBrowser}
                                @click=${()=>{this.folderBrowser&&(this.acapFolder=this.folderBrowser.path),this.closeFolderBrowser()}}
                                >Select this folder</axis-button
                              >
                              <axis-button
                                type="button"
                                @click=${this.closeFolderBrowser}
                                >Cancel browsing</axis-button
                              >
                            </div>
                          </section>
                        `:d}
                  ${t.acap_folder?l`
                          <p>Catalog for ${t.acap_folder}</p>
                          <axis-button
                            type="button"
                            ?disabled=${this.serverPending}
                            @click=${()=>this.loadAcapCatalog(!0)}
                            >Scan ACAP folder</axis-button
                          >
                          ${this.acapCatalogError?l`<p role="alert">${this.acapCatalogError}</p>`:d}
                          ${this.acapCatalog?.errors.map(e=>l`<p role="alert">${e.filename}: ${e.message}</p>`)}
                          ${this.acapCatalog?l`<p>
                                    ${this.acapCatalog.packages.length} packages
                                    found.
                                  </p>
                                  ${this.acapCatalog.packages.map(e=>l`<p>
                                        ${e.friendly_name||e.name||e.filename}
                                        (${e.name||"Unknown"}), version
                                        ${e.version||"Unknown"},
                                        architecture
                                        ${e.architecture||"Unknown"},
                                        vendor ${e.vendor||"Unknown"},
                                        vendor ID
                                        ${e.vendor_id||"Unknown"}, SDK
                                        ${e.sdk||"Unknown"}, size
                                        ${e.size} bytes, AXIS OS
                                        ${e.os_ranges.length?e.os_ranges.map(([a,n])=>`${a||"?"}\u2013${n||"?"}`).join(", "):"Unknown"},
                                        signature
                                        ${e.signature==="present_unverified"?"present, not verified":e.signature==="not_detected"?"not detected":"unknown"}.
                                        The device must verify the signature,
                                        vendor ID, and other installation
                                        requirements.
                                      </p>`)}`:d}
                        `:d}
                  <div class="actions">
                    <axis-button
                      type="submit"
                      variant="brand"
                      .busy=${this.serverPending}
                      ?disabled=${this.serverPending||this.folderBrowserOpen}
                      >Save settings</axis-button
                    >
                    <axis-button
                      type="button"
                      ?disabled=${this.serverPending}
                      @click=${this.dismissDevice}
                      >Cancel</axis-button
                    >
                  </div>
                </form>
              `:d}
      </axis-card>
    `}renderConnectionStatus(t){return l`
      <span class="connection-status" data-state=${this.status}>
        <span role="status">${t}</span>
      </span>
    `}viewStatuses(t){return t==="Health"?this.healthStatuses:t==="APIs"?this.apiStatuses:this.interfaceStatuses}interfaceResultStatus(t){if(this.deviceView==="Interfaces"&&!this.applicationsOpen&&this.selectedInterface===t&&this.loading==="interface")return"fetching";if(!this.viewData.interfaceResults?.has(t))return"unavailable";let e=this.interfaceResultStatuses.get(t);return e&&!e.stale?"fresh":"cached"}viewStatus(t,e){if(this.deviceView===t&&!this.applicationsOpen&&this.loading==="view")return"fetching";if(!(t==="Health"?this.viewData.health:t==="APIs"?this.viewData.apis:this.viewData.interfaces))return"unavailable";let n=this.viewStatuses(t).get(e);return n&&!n.stale?"fresh":"cached"}render(){let t=this.devices.find(r=>r.serial===this.selected),e=this.status==="connected",a=Ma[this.status],n=this.serverSettingsOpen||this.registration!==null||this.selected!=="",o=this.error?l`<p class="error" role="alert">${this.error}</p>`:d;return l`
      <main>
        <header class="app-heading">
          <div class="connection-heading" title=${a}>
            <h1 tabindex="-1">Axis devices</h1>
            ${this.renderConnectionStatus(a)}
          </div>
          <button
            type="button"
            class="server-settings-trigger"
            ?disabled=${!e||this.saving}
            @click=${this.openServerSettings}
          >
            Server settings
          </button>
        </header>
        ${n?d:o}
        <axis-device-list
          .devices=${this.devices}
          .discovery=${this.discovery}
          .selected=${this.selected}
          .connected=${e&&!this.saving}
          .warning=${this.discoveryWarning}
          @axis-scan=${this.scanLocalNetwork}
          @axis-select=${r=>{this.registration=null,this.showDeviceView(r.detail,"Health")}}
          @axis-register=${r=>this.openRegistration(r.detail)}
        >
        </axis-device-list>
      </main>
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"device-dialog"}
        .heading=${this.serverSettingsOpen?"Server settings":this.registration?this.registration.name.trim()||this.registration.host:t?j(t):"Device details"}
        .covered=${!!(this.installationOpen||this.selectedApplication||this.updateApp||this.licenseOpen)}
        .closeDisabled=${this.saving||this.settingsPending||this.serverPending||this.restartPending||this.applicationPending}
        .autofocusClose=${!0}
        .contentClass=${"panels"}
        @axis-close=${this.dismissDevice}
        @pointerdown=${r=>{let c=r.target;if(this.backdropPressed=!1,c instanceof HTMLDialogElement){let p=c.getBoundingClientRect();this.backdropPressed=r.clientX<p.left||r.clientX>=p.right||r.clientY<p.top||r.clientY>=p.bottom}}}
        @pointercancel=${()=>{this.backdropPressed=!1}}
        @click=${r=>{let c=r.target;if(this.backdropPressed&&c instanceof HTMLDialogElement){let p=c.getBoundingClientRect();(r.clientX<p.left||r.clientX>=p.right||r.clientY<p.top||r.clientY>=p.bottom)&&this.dismissDevice(r)}this.backdropPressed=!1}}
        @axis-cancel=${r=>{let c=r.detail;if(this.settings){c.preventDefault(),this.settingsPending||this.closeSettings();return}if(this.applicationsOpen){c.preventDefault(),this.closeApplications();return}this.dismissDevice(c)}}
        .extraControls=${t?l`<button
                type="button"
                class="settings-trigger"
                aria-pressed=${String(this.settings!==null)}
                ?disabled=${!e||this.settingsPending||this.restartPending||this.applicationPending}
                @click=${()=>this.settings?this.closeSettings():this.openSettings(t.serial)}
              >
                Settings
              </button>`:d}
        .extraHeader=${t?l`<nav class="actions device-views" aria-label="Device views">
                ${Ra.map(r=>l`
                    <axis-button
                      class=${!this.settings&&(r==="Applications"?this.applicationsOpen:!this.applicationsOpen&&this.deviceView===r)?"active":""}
                      variant="neutral"
                      .pressed=${!this.settings&&(r==="Applications"?this.applicationsOpen:!this.applicationsOpen&&this.deviceView===r)}
                      .busy=${r==="Applications"?this.applicationsOpen&&this.applications===null&&(this.applicationLoading||this.applicationSupportPending!==null):this.loading==="view"&&this.deviceView===r}
                      ?disabled=${!e||this.settingsPending||this.restartPending||this.applicationPending}
                      @click=${()=>{let c=!this.settings&&(r==="Applications"?this.applicationsOpen:!this.applicationsOpen&&this.deviceView===r);this.settings=null,this.connectionTest=null,this.restartConfirming=!1,this.showDeviceView(t.serial,r,c)}}
                      >${l`<span class="view-label"
                        >${r}<axis-view-status
                          aria-hidden="true"
                          .state=${r==="Applications"?this.applicationStatus(t.serial):this.viewStatus(r,t.serial)}
                          .refreshedAt=${r==="Applications"?this.applicationStatuses.get(t.serial)?.refreshedAt??null:this.viewStatuses(r).get(t.serial)?.refreshedAt??null}
                        ></axis-view-status
                      ></span>`}</axis-button
                    >
                  `)}
              </nav>`:d}
        .content=${l`
          ${n?o:d}
          ${this.serverSettingsOpen?this.renderServerSettings():d}
          ${this.registration?this.renderRegistration(this.registration):d}
          ${this.settings?this.renderSettings():t&&this.applicationsOpen?this.renderApplications(t,e):t?this.renderSavedView(t,e):d}
        `}
      ></axis-dialog>
      ${t&&this.applicationsOpen?this.renderInstallationDialog(t,e):d}
      ${t&&this.applicationsOpen?this.renderInstallDetail(e):d}
      ${t&&this.applicationsOpen?this.renderApplicationDialog(t,e):d}
      ${t&&this.applicationsOpen?this.renderUpdateDialog(t,e):d}
      ${t&&this.applicationsOpen?this.renderLicenseDialog(t,e):d}
    `}};customElements.define("axis-app",ue);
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
