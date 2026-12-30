var bt=globalThis,yt=bt.ShadowRoot&&(bt.ShadyCSS===void 0||bt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Bi=Symbol(),Bn=new WeakMap,Je=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==Bi)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(yt&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=Bn.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&Bn.set(t,e))}return e}toString(){return this.cssText}},Hn=n=>new Je(typeof n=="string"?n:n+"",void 0,Bi),C=(n,...e)=>{let t=n.length===1?n[0]:e.reduce((i,s,a)=>i+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+n[a+1],n[0]);return new Je(t,n,Bi)},jn=(n,e)=>{if(yt)n.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=bt.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,n.appendChild(i)}},Hi=yt?n=>n:n=>n instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return Hn(t)})(n):n;var{is:Or,defineProperty:Ur,getOwnPropertyDescriptor:qr,getOwnPropertyNames:Nr,getOwnPropertySymbols:zr,getPrototypeOf:Vr}=Object,$t=globalThis,Wn=$t.trustedTypes,Br=Wn?Wn.emptyScript:"",Hr=$t.reactiveElementPolyfillSupport,Ye=(n,e)=>n,Xe={toAttribute(n,e){switch(e){case Boolean:n=n?Br:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,e){let t=n;switch(e){case Boolean:t=n!==null;break;case Number:t=n===null?null:Number(n);break;case Object:case Array:try{t=JSON.parse(n)}catch{t=null}}return t}},xt=(n,e)=>!Or(n,e),Kn={attribute:!0,type:String,converter:Xe,reflect:!1,useDefault:!1,hasChanged:xt};Symbol.metadata??=Symbol("metadata"),$t.litPropertyMetadata??=new WeakMap;var re=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Kn){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&Ur(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){let{get:s,set:a}=qr(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:s,set(r){let c=s?.call(this);a?.call(this,r),this.requestUpdate(e,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Kn}static _$Ei(){if(this.hasOwnProperty(Ye("elementProperties")))return;let e=Vr(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(Ye("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ye("properties"))){let t=this.properties,i=[...Nr(t),...zr(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(Hi(s))}else e!==void 0&&t.push(Hi(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return jn(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let a=(i.converter?.toAttribute!==void 0?i.converter:Xe).toAttribute(t,i.type);this._$Em=e,a==null?this.removeAttribute(s):this.setAttribute(s,a),this._$Em=null}}_$AK(e,t){let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let a=i.getPropertyOptions(s),r=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:Xe;this._$Em=s;let c=r.fromAttribute(t,a.type);this[s]=c??this._$Ej?.get(s)??c,this._$Em=null}}requestUpdate(e,t,i,s=!1,a){if(e!==void 0){let r=this.constructor;if(s===!1&&(a=this[e]),i??=r.getPropertyOptions(e),!((i.hasChanged??xt)(a,t)||i.useDefault&&i.reflect&&a===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:a},r){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),a!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,a]of this._$Ep)this[s]=a;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,a]of i){let{wrapped:r}=a,c=this[s];r!==!0||this._$AL.has(s)||c===void 0||this.C(s,void 0,a,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};re.elementStyles=[],re.shadowRootOptions={mode:"open"},re[Ye("elementProperties")]=new Map,re[Ye("finalized")]=new Map,Hr?.({ReactiveElement:re}),($t.reactiveElementVersions??=[]).push("2.1.2");var Wi=globalThis,Gn=n=>n,Ct=Wi.trustedTypes,Jn=Ct?Ct.createPolicy("lit-html",{createHTML:n=>n}):void 0,Ki="$lit$",oe=`lit$${Math.random().toFixed(9).slice(2)}$`,Gi="?"+oe,jr=`<${Gi}>`,ke=document,Qe=()=>ke.createComment(""),et=n=>n===null||typeof n!="object"&&typeof n!="function",Ji=Array.isArray,ts=n=>Ji(n)||typeof n?.[Symbol.iterator]=="function",ji=`[ 	
\f\r]`,Ze=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Yn=/-->/g,Xn=/>/g,Ce=RegExp(`>|${ji}(?:([^\\s"'>=/]+)(${ji}*=${ji}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Zn=/'/g,Qn=/"/g,is=/^(?:script|style|textarea|title)$/i,Yi=n=>(e,...t)=>({_$litType$:n,strings:e,values:t}),o=Yi(1),ns=Yi(2),ss=Yi(3),U=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),es=new WeakMap,Se=ke.createTreeWalker(ke,129);function as(n,e){if(!Ji(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return Jn!==void 0?Jn.createHTML(e):e}var rs=(n,e)=>{let t=n.length-1,i=[],s,a=e===2?"<svg>":e===3?"<math>":"",r=Ze;for(let c=0;c<t;c++){let l=n[c],p,u,h=-1,g=0;for(;g<l.length&&(r.lastIndex=g,u=r.exec(l),u!==null);)g=r.lastIndex,r===Ze?u[1]==="!--"?r=Yn:u[1]!==void 0?r=Xn:u[2]!==void 0?(is.test(u[2])&&(s=RegExp("</"+u[2],"g")),r=Ce):u[3]!==void 0&&(r=Ce):r===Ce?u[0]===">"?(r=s??Ze,h=-1):u[1]===void 0?h=-2:(h=r.lastIndex-u[2].length,p=u[1],r=u[3]===void 0?Ce:u[3]==='"'?Qn:Zn):r===Qn||r===Zn?r=Ce:r===Yn||r===Xn?r=Ze:(r=Ce,s=void 0);let f=r===Ce&&n[c+1].startsWith("/>")?" ":"";a+=r===Ze?l+jr:h>=0?(i.push(p),l.slice(0,h)+Ki+l.slice(h)+oe+f):l+oe+(h===-2?c:f)}return[as(n,a+(n[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},tt=class n{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let a=0,r=0,c=e.length-1,l=this.parts,[p,u]=rs(e,t);if(this.el=n.createElement(p,i),Se.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=Se.nextNode())!==null&&l.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(Ki)){let g=u[r++],f=s.getAttribute(h).split(oe),w=/([.?@])?(.*)/.exec(g);l.push({type:1,index:a,name:w[2],strings:f,ctor:w[1]==="."?kt:w[1]==="?"?At:w[1]==="@"?_t:_e}),s.removeAttribute(h)}else h.startsWith(oe)&&(l.push({type:6,index:a}),s.removeAttribute(h));if(is.test(s.tagName)){let h=s.textContent.split(oe),g=h.length-1;if(g>0){s.textContent=Ct?Ct.emptyScript:"";for(let f=0;f<g;f++)s.append(h[f],Qe()),Se.nextNode(),l.push({type:2,index:++a});s.append(h[g],Qe())}}}else if(s.nodeType===8)if(s.data===Gi)l.push({type:2,index:a});else{let h=-1;for(;(h=s.data.indexOf(oe,h+1))!==-1;)l.push({type:7,index:a}),h+=oe.length-1}a++}}static createElement(e,t){let i=ke.createElement("template");return i.innerHTML=e,i}};function Ae(n,e,t=n,i){if(e===U)return e;let s=i!==void 0?t._$Co?.[i]:t._$Cl,a=et(e)?void 0:e._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),a===void 0?s=void 0:(s=new a(n),s._$AT(n,t,i)),i!==void 0?(t._$Co??=[])[i]=s:t._$Cl=s),s!==void 0&&(e=Ae(n,s._$AS(n,e.values),s,i)),e}var St=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??ke).importNode(t,!0);Se.currentNode=s;let a=Se.nextNode(),r=0,c=0,l=i[0];for(;l!==void 0;){if(r===l.index){let p;l.type===2?p=new Me(a,a.nextSibling,this,e):l.type===1?p=new l.ctor(a,l.name,l.strings,this,e):l.type===6&&(p=new Pt(a,this,e)),this._$AV.push(p),l=i[++c]}r!==l?.index&&(a=Se.nextNode(),r++)}return Se.currentNode=ke,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},Me=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Ae(this,e,t),et(e)?e===d||e==null||e===""?(this._$AH!==d&&this._$AR(),this._$AH=d):e!==this._$AH&&e!==U&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):ts(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==d&&et(this._$AH)?this._$AA.nextSibling.data=e:this.T(ke.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=tt.createElement(as(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{let a=new St(s,this),r=a.u(this.options);a.p(t),this.T(r),this._$AH=a}}_$AC(e){let t=es.get(e.strings);return t===void 0&&es.set(e.strings,t=new tt(e)),t}k(e){Ji(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let a of e)s===t.length?t.push(i=new n(this.O(Qe()),this.O(Qe()),this,this.options)):i=t[s],i._$AI(a),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=Gn(e).nextSibling;Gn(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},_e=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,a){this.type=1,this._$AH=d,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=a,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=d}_$AI(e,t=this,i,s){let a=this.strings,r=!1;if(a===void 0)e=Ae(this,e,t,0),r=!et(e)||e!==this._$AH&&e!==U,r&&(this._$AH=e);else{let c=e,l,p;for(e=a[0],l=0;l<a.length-1;l++)p=Ae(this,c[i+l],t,l),p===U&&(p=this._$AH[l]),r||=!et(p)||p!==this._$AH[l],p===d?e=d:e!==d&&(e+=(p??"")+a[l+1]),this._$AH[l]=p}r&&!s&&this.j(e)}j(e){e===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},kt=class extends _e{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===d?void 0:e}},At=class extends _e{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==d)}},_t=class extends _e{constructor(e,t,i,s,a){super(e,t,i,s,a),this.type=5}_$AI(e,t=this){if((e=Ae(this,e,t,0)??d)===U)return;let i=this._$AH,s=e===d&&i!==d||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,a=e!==d&&(i===d||s);s&&this.element.removeEventListener(this.name,this,i),a&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Pt=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){Ae(this,e)}},os={M:Ki,P:oe,A:Gi,C:1,L:rs,R:St,D:ts,V:Ae,I:Me,H:_e,N:At,U:_t,B:kt,F:Pt},Wr=Wi.litHtmlPolyfillSupport;Wr?.(tt,Me),(Wi.litHtmlVersions??=[]).push("3.3.3");var Ie=(n,e,t)=>{let i=t?.renderBefore??e,s=i._$litPart$;if(s===void 0){let a=t?.renderBefore??null;i._$litPart$=s=new Me(e.insertBefore(Qe(),a),a,void 0,t??{})}return s._$AI(n),s};var Xi=globalThis,q=class extends re{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ie(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return U}};q._$litElement$=!0,q.finalized=!0,Xi.litElementHydrateSupport?.({LitElement:q});var Kr=Xi.litElementPolyfillSupport;Kr?.({LitElement:q});(Xi.litElementVersions??=[]).push("4.2.2");var it=class extends Error{constructor(t,i,s){super(t);this.deviceCode=i;this.outcomeUnknown=s}},Gr="Restart outcome is unknown. Check the device before trying again.",Zi="Firmware operation outcome is unknown. Check the device before trying again.",Jr="Application action outcome is unknown. Check the application before trying again.",Et="Installation outcome is unknown. Check applications before trying again.",Yr="Policy change outcome is unknown. Check the policy before trying again.",ls="License change outcome is unknown. Check the application before trying again.",Xr="PIR sensitivity change outcome is unknown. Refresh before trying again.";function Zr(n){return!n||typeof n!="object"||!("type"in n)?!1:n.type==="cache-cleared"?!0:(n.type==="device-changed"||n.type==="device-removed")&&"serial"in n&&typeof n.serial=="string"&&n.serial.length>0}var Dt=class{constructor(e,t=()=>{},i=()=>{},s=()=>{}){this.onStatus=e;this.onIdentityUpdated=t;this.onUpdates=i;this.onCacheChanged=s;this.socket=null;this.connected=!1;this.token="";this.nextId=0;this.pending=new Map;this.eventStream=null}connect(e){this.disconnect(),this.onStatus("connecting"),this.openSocket(e)}openSocket(e){this.token=e;let t=location.protocol==="https:"?"wss":"ws",i=new WebSocket(`${t}://${location.host}/api/websocket`);this.socket=i,i.onopen=()=>{this.socket===i&&i.send(JSON.stringify({token:e}))},i.onmessage=s=>{if(this.socket!==i)return;let a=JSON.parse(s.data);if(a.type==="ready"){if(this.build&&a.build&&a.build!==this.build){location.reload();return}this.build??=a.build,this.connected=!0,this.onStatus("connected");return}if(a.type==="device/identity-updated"){this.onIdentityUpdated();return}if(a.type==="updates/changed"){this.onUpdates(a.result);return}if(a.type==="cache/changed"){Zr(a.result)&&this.onCacheChanged(a.result);return}if(a.id===void 0)return;if(a.id===this.eventStream?.id){if(a.type==="events/event")this.eventStream.onEvent(a.result);else if(a.type==="events/ready")this.eventStream.onReady();else if(a.type==="events/reconnecting")this.eventStream.onReconnecting?.();else if(a.type==="events/transport")(a.result==="websocket"||a.result==="rtsp")&&this.eventStream.onTransport?.(a.result);else if(a.type==="events/dropped")typeof a.result=="number"&&this.eventStream.onDropped?.(a.result);else if(a.error){let c=this.eventStream;this.eventStream=null,c.onError(a.error.message)}return}let r=this.pending.get(a.id);if(r){if(a.type==="discovery/device"){a.device&&r.onDiscovered?.(a.device);return}if(a.type==="discovery/warning"){a.message&&r.onWarning?.(a.message);return}clearTimeout(r.timer),this.pending.delete(a.id),a.error?r.reject(new Error(a.error.message)):(a.cache_warning&&r.onWarning?.(a.cache_warning),r.resolve(a.result))}},i.onclose=s=>{if(this.socket===i){if(this.disconnect(),s.code===1008){this.onStatus("denied");return}this.onStatus("reconnecting"),this.reconnectTimer=setTimeout(()=>this.openSocket(e),2e3)}}}disconnect(){clearTimeout(this.reconnectTimer);let e=this.socket;this.socket=null,this.connected=!1,this.eventStream=null,this.token="",e?.close();for(let t of this.pending.values())clearTimeout(t.timer),t.reject(new Error(t.unknownMessage??"Connection lost. Try again once reconnected."));this.pending.clear()}startEvents(e,t,i){this.stopEvents();let s=this.socket;if(s?.readyState!==WebSocket.OPEN||!this.connected){t.onError("Not connected.");return}let a=++this.nextId;this.eventStream={...t,id:a},s.send(JSON.stringify({id:a,type:"device/events-start",device:e,...i}))}stopEvents(){let e=this.eventStream;this.eventStream=null,e&&this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"device/events-stop",stream:e.id}))}notifyCache(e){this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"cache/notify",change:e}))}async installApplication(e,t){return this.uploadFile("/api/application-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name)},Et)}async upgradeFirmware(e,t,i){return this.uploadFile("/api/firmware-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name),"X-Axis-Firmware-Options":encodeURIComponent(JSON.stringify(i))},Zi)}async upgradeCatalogFirmware(e,t,i){return this.requestWrite("/api/firmware-catalog-upgrade",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.filename,digest:t.digest,options:i,confirmed:!0}),Zi)}async uploadLicense(e,t,i){return this.uploadFile("/api/application-license",e,i,{"X-Axis-Package":encodeURIComponent(t.name),"X-Axis-Version":encodeURIComponent(t.version),"X-Axis-Status":encodeURIComponent(t.status),"X-Axis-License-Status":encodeURIComponent(t.license_status)},ls)}async updateApplication(e,t,i){return this.requestWrite("/api/application-update",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,confirmed:!0}),Et)}async replaceApplication(e,t,i,s){if(!i.replacement)throw new Error("Installation review is unavailable.");return this.requestWrite("/api/application-replace",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,install_warnings:i.replacement.warnings,remove:s,confirmed:!0}),Et)}async installCatalogApplication(e,t){return this.requestWrite("/api/application-catalog-install",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.package.filename,digest:t.package.digest,warnings:t.warnings,confirmed:!0}),Et)}async uploadFile(e,t,i,s,a){return this.requestWrite(e,{"X-Axis-Device":encodeURIComponent(t),...s,"X-Axis-Confirmed":"true","Content-Type":"application/octet-stream"},i,a)}async requestWrite(e,t,i,s){if(!this.connected||!this.token)throw new Error("Not connected.");let a;try{a=await fetch(e,{method:"POST",redirect:"error",headers:{"X-Axis-Token":this.token,...t},body:i})}catch{throw new Error(s)}let r;try{r=await a.json()}catch{throw new Error(s)}if(!a.ok){let c=r?.error?.message;throw new it(typeof c=="string"?c:s,typeof r.error?.device_code=="number"?r.error.device_code:null,r.error?.outcome_unknown===!0)}if(r?.result!==null)throw new Error(s)}callWS(e,t,i,s){let a=this.socket;if(a?.readyState!==WebSocket.OPEN||!this.connected)return Promise.reject(new Error("Not connected."));let r=++this.nextId,c=e==="device/restart"?Gr:e==="device/firmware-action"?Zi:e==="device/mdnssd-setting"?"mDNS-SD change outcome is unknown. Refresh before trying again.":e==="device/mdnssd-discover"?"mDNS-SD discovery outcome is unknown. Check the device before retrying.":e==="device/pir-sensitivity-set"?Xr:e==="device/port-configuration-set"?"Port configuration outcome is unknown. Refresh before trying again.":e==="device/port-state-set"?"Output change outcome is unknown. Refresh before trying again.":e==="device/managed-port-set"?"I/O port change outcome is unknown. Refresh before trying again.":e==="device/application-action"?Jr:e==="device/application-policy-set"?Yr:e==="device/application-license-remove"?ls:e==="device/siren-start"?"Start outcome is unknown. Refresh the siren status before trying again.":e==="device/siren-stop"?"Stop outcome is unknown. Refresh the siren status before trying again.":e==="device/siren-config"?"Siren and light change outcome is unknown. Refresh the configuration before trying again.":e==="device/method-change"?"The outcome of the change is unknown. Refresh before trying again.":void 0;return new Promise((l,p)=>{let u=setTimeout(()=>{this.pending.delete(r),p(new Error(c??"Request timed out."))},65e3);this.pending.set(r,{resolve:h=>l(h),reject:p,timer:u,onDiscovered:i,onWarning:s,unknownMessage:c}),a.send(JSON.stringify({id:r,type:e,...t}))})}};var cs=(n,e)=>n.callWS("device/requests",{device:e}),ds=(n,e)=>n.callWS("device/requests-clear",{device:e}),ps=n=>n.callWS("devices/list",{}),us=(n,e,t)=>n.callWS("devices/discover",{stream:!0},e,t),hs=(n,e)=>n.callWS("devices/save",e),fs=(n,e)=>n.callWS("device/settings",{device:e}),ms=(n,e,t)=>n.callWS("device/configure",{device:e,...t}),gs=(n,e,t)=>n.callWS("device/health",{device:e},void 0,t),vs=(n,e,t)=>n.callWS("device/cache",{device:e},void 0,t),ws=(n,e)=>n.callWS("device/architecture",{device:e}),bs=(n,e,t)=>n.callWS("device/apis",{device:e},void 0,t),ys=(n,e,t)=>n.callWS("device/interfaces",{device:e},void 0,t),$s=(n,e,t)=>n.callWS("device/read",{device:e,name:t}),xs=(n,e)=>n.callWS("interface/methods",{interface:e}),Qi=(n,e,t,i)=>i?n.callWS("device/method-change",{device:e,...t,confirmed:!0}):n.callWS("device/method-read",{device:e,...t}),Cs=(n,e,t)=>n.callWS("device/probe",{device:e,...t}),Ss=(n,e,t,i,s)=>n.callWS("device/configuration-resource",{device:e,api_id:t,version:i,resource:s}),ks=(n,e,t,i)=>n.callWS("device/mdnssd-discover",{device:e,services:t,scan_seconds:i,confirmed:!0}),en=(n,e,t)=>n.callWS("device/siren-start",{device:e,...t,confirmed:!0}),As=(n,e,t)=>n.callWS("device/siren-stop",{device:e,...t,confirmed:!0}),_s=(n,e,t)=>n.callWS("device/siren-config",{device:e,...t,confirmed:!0}),Ps=(n,e)=>n.callWS("device/restart",{device:e,confirmed:!0}),Es=(n,e)=>n.callWS("device/firmware",{device:e}),Ds=(n,e,t,i,s)=>n.callWS("device/firmware-action",{device:e,action:t,previous:i,mode:s,confirmed:!0}),Ls=(n,e,t,i,s)=>n.callWS("device/pir-sensitivity-set",{device:e,sensor_id:t,previous:i,sensitivity:s,confirmed:!0}),Rs=(n,e,t,i,s)=>n.callWS("device/mdnssd-setting",{device:e,field:t,previous:i,value:s,confirmed:!0}),Fs=(n,e,t,i,s,a)=>n.callWS("device/port-configuration-set",{device:e,port_id:t,previous:i,configurable:s,settings:a,confirmed:!0}),tn=(n,e,t,i,s)=>n.callWS("device/managed-port-set",{device:e,port_id:t,previous:i,settings:s,confirmed:!0}),Ms=(n,e)=>n.callWS("device/port-states",{device:e}),Is=(n,e,t,i)=>n.callWS("device/port-state-set",{device:e,port_id:t,previous:i,active:!i,confirmed:!0}),Lt=(n,e,t)=>n.callWS("device/applications",{device:e},void 0,t),Ts=(n,e)=>n.callWS("device/application-support",{device:e}),Os=(n,e,t)=>n.callWS("device/acap-updates",{device:e},void 0,t),Us=(n,e)=>n.callWS("device/acap-install-candidates",{device:e}),qs=(n,e,t)=>n.installCatalogApplication(e,t),Ns=(n,e,t,i)=>n.updateApplication(e,t,i),zs=(n,e)=>n.callWS("device/application-sdks",{device:e}),Vs=(n,e,t)=>n.callWS("device/application-policy",{device:e},void 0,t),Bs=(n,e,t,i)=>n.callWS("device/application-policy-set",{device:e,previous:t,value:i,confirmed:!0}),Hs=(n,e,t)=>n.callWS("device/application-license-remove",{device:e,package:t.name,version:t.version,status:t.status,license_status:t.license_status,confirmed:!0}),js=(n,e,t,i)=>n.uploadLicense(e,t,i),Ws=(n,e,t)=>n.installApplication(e,t),Ks=(n,e,t,i)=>n.callWS("device/application-action",{device:e,action:i,package:t.name,version:t.version,status:t.status,confirmed:!0});function S(n,e,t){for(let i of e){let s=n[i];Object.defineProperty(n,i,{configurable:!0,enumerable:!0,get:()=>s,set:a=>{Object.is(s,a)||(s=a,t())}})}}var x=class{constructor(){this.generation=0}start(){let e=++this.generation;return()=>e===this.generation}watch(){let e=this.generation;return()=>e===this.generation}cancel(){this.generation++}},nt=class{constructor(){this.requests=new Map}start(e){let t=this.requests.get(e);return t||(t=new x,this.requests.set(e,t)),t.start()}cancel(e){this.requests.get(e)?.cancel()}cancelAll(){for(let e of this.requests.values())e.cancel()}keys(){return this.requests.keys()}};var Rt=class{constructor(e,t,i){this.host=e;this.connection=t;this.cacheCleared=i;this.state={open:!1,group:null,settings:null,loading:!1,pending:!1,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,automatic:!0,firmwareDaily:!1,selection:[],folder:"",folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:"",catalog:null,catalogError:"",firmwareCatalog:null,firmwareCatalogError:""};this.settingsRequest=new x;this.folderBrowserRequest=new x;this.catalogRequest=new x;this.firmwareCatalogRequest=new x;this.open=async()=>{let e=this.settingsRequest.start();this.catalogRequest.cancel(),this.closeFolderBrowser(),this.update({open:!0,group:null,settings:null,catalog:null,catalogError:"",error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,loading:!0,pending:!1});try{let t=await this.connection.callWS("server/settings",{});if(!e()||!this.state.open)return;this.update({settings:t,...this.draft(t)}),t.acap_folder&&this.loadAcapCatalog()}catch(t){e()&&this.state.open&&this.update({error:t.message})}finally{e()&&this.update({loading:!1})}};this.openServerSettingsGroup=e=>{let{settings:t,pending:i}=this.state;!t||i||this.update({group:e,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,...this.draft(t),folder:e==="Firmware images"?t.firmware_folder??"":t.acap_folder??""})};this.closeServerSettingsGroup=()=>{if(this.state.pending)return;let e=this.state.group;this.update({group:null,error:""}),this.closeFolderBrowser(),this.host.updateComplete.then(()=>[...this.host.renderRoot.querySelectorAll(".server-setting-trigger")].find(t=>t.textContent?.trim()===e)?.focus())};this.closeFolderBrowser=()=>{this.folderBrowserRequest.cancel(),this.update({folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:""})};this.browseFolders=async e=>{let t=this.folderBrowserRequest.start();this.update({folderBrowserOpen:!0,folderBrowserPending:!0,folderBrowserError:""});try{let i=await this.connection.callWS("server/browse-folders",{path:e});t()&&this.state.open&&this.update({folderBrowser:i})}catch(i){t()&&this.state.open&&this.update({folderBrowserError:i.message})}finally{t()&&this.update({folderBrowserPending:!1})}};this.loadAcapCatalog=async(e=!1)=>{let t=this.catalogRequest.start();this.update({catalogError:""});try{let i=await this.connection.callWS(e?"acap/scan":"acap/catalog",{});t()&&this.state.open&&this.update({catalog:i,catalogError:i.error})}catch(i){t()&&this.state.open&&this.update({catalogError:i.message})}};this.loadFirmwareCatalog=async(e=!1)=>{let t=this.firmwareCatalogRequest.start();this.update({firmwareCatalogError:""});try{let i=await this.connection.callWS(e?"firmware/scan":"firmware/catalog",{});t()&&this.update({firmwareCatalog:i,firmwareCatalogError:i.error})}catch(i){t()&&this.update({firmwareCatalog:null,firmwareCatalogError:i.message})}};this.saveServerSettings=async e=>{e.preventDefault();let{group:t,settings:i,pending:s,folderBrowserOpen:a}=this.state;if(s||a||!i||t!=="Discovery network interfaces"&&t!=="ACAP packages"&&t!=="Firmware images"&&t!=="Online firmware checks")return;if(t==="Discovery network interfaces"&&!this.state.automatic&&!this.state.selection.length){this.update({error:"Select at least one interface, or use automatic discovery."});return}let r=this.settingsRequest.start();t==="ACAP packages"&&this.catalogRequest.cancel(),this.update({pending:!0,error:""});try{let c=await this.connection.callWS("server/configure",{...t==="Discovery network interfaces"?{interfaces:this.state.automatic?null:this.state.selection}:t==="Online firmware checks"?{firmware_daily:this.state.firmwareDaily}:t==="ACAP packages"?{acap_folder:this.state.folder.trim()||null}:{firmware_folder:this.state.folder.trim()||null}});if(!r()||!this.state.open)return;this.update({settings:c,pending:!1}),this.closeServerSettingsGroup(),t==="ACAP packages"&&this.loadAcapCatalog(),t==="Firmware images"&&(this.clearFirmwareCatalog(),this.loadFirmwareCatalog())}catch(c){r()&&this.state.open&&this.update({error:c.message})}finally{r()&&this.update({pending:!1})}};this.clearCachedData=async()=>{if(!this.state.cacheClearConfirming||this.state.pending)return;let e=this.settingsRequest.start();this.update({pending:!0,error:"",cacheClearSucceeded:!1});try{await this.connection.callWS("server/cache-clear",{confirmed:!0}),this.cacheCleared(),e()&&this.state.open&&this.update({cacheClearConfirming:!1,cacheClearSucceeded:!0})}catch(t){e()&&this.state.open&&this.update({error:t.message})}finally{e()&&this.update({pending:!1})}};S(this,["state"],()=>e.requestUpdate())}update(e){this.state={...this.state,...e}}close(){this.settingsRequest.cancel(),this.catalogRequest.cancel(),this.closeFolderBrowser(),this.update({open:!1,group:null,loading:!1,pending:!1})}syncDialog(){this.host.renderRoot.querySelector("axis-dialog.server-settings-group")?.syncOpen(this.state.open&&this.state.group!==null)}draft(e){return{firmwareDaily:e.firmware_daily??!1,folder:e.acap_folder??"",automatic:e.selected===null,selection:e.selected??e.interfaces.filter(t=>t.up&&t.addresses.length).map(t=>t.name)}}clearFirmwareCatalog(){this.firmwareCatalogRequest.cancel(),this.update({firmwareCatalog:null,firmwareCatalogError:""})}};var Ft=class{constructor(e){this.host=e;this.state=null;this.warning="";this.scan=async()=>{if(!this.host.canScan()||this.state?.status==="scanning")return;this.host.clearRegistration();let e={status:"scanning",devices:this.state?.devices??[]};this.state=e,this.warning="";try{let t=await us(this.host.connection,i=>{if(this.state!==e)return;let s=new Map(e.devices.map(a=>[a.host,a]));s.set(i.host,i),e={status:"scanning",devices:[...s.values()]},this.state=e},i=>{this.state===e&&(this.warning=i)});if(this.state===e){let i=new Map(t.map(a=>[a.host,a])),s=e.devices.flatMap(({host:a})=>{let r=i.get(a);return i.delete(a),r?[r]:[]});this.state={status:"complete",devices:[...s,...i.values()]}}}catch(t){this.state===e&&(this.state={status:"error",devices:e.devices,message:t.message})}};S(this,["state","warning"],()=>e.requestUpdate())}interrupt(){this.state&&(this.state={status:"interrupted",devices:this.state.devices})}};var Mt=class{constructor(e,t,i){this.connection=e;this.downloaded=i;this.result=null;this.error="";this.pending=!1;this.releasesDevice=null;this.releases=null;this.releasesModel="";this.releasesInstalled=[];this.toggledTracks=new Set;this.listingError="";this.releasesTrigger=null;this.connected=!1;this.latest=new x;this.listing=new x;this.load=()=>this.request(()=>this.connection.callWS("firmware/online",{}));this.check=e=>this.request(()=>this.connection.callWS("firmware/check-online",e?{device:e}:{}));this.download=(e,t)=>this.request(()=>this.connection.callWS("firmware/download",{device:e,version:t}),!0);this.openReleases=async(e,t,i,s=null)=>{if(this.resetReleases(),!this.connected)return;this.releasesDevice=e,this.releasesModel=t,this.releasesInstalled=i.filter(Boolean),this.releasesTrigger=s;let a=this.listing.start();try{let r=await this.connection.callWS("firmware/releases",{device:e});a()&&(this.releases=r)}catch(r){a()&&(this.listingError=r.message)}};this.closeReleases=()=>{let e=this.releasesTrigger;this.resetReleases(),e?.focus()};S(this,["result","error","pending","releasesDevice","releases","releasesModel","releasesInstalled","toggledTracks","listingError"],t)}connectionChanged(e){this.connected=e,this.latest.cancel(),e||this.resetReleases(),clearTimeout(this.timer),this.pending=!1,e&&this.load()}clear(){this.result=null,this.error="",this.resetReleases(),this.connectionChanged(this.connected)}job(e,t){return this.result?.devices[e]?.downloads.find(i=>i.version===t)??null}get isConnected(){return this.connected}toggleTrack(e){let t=new Set(this.toggledTracks);t.delete(e)||t.add(e),this.toggledTracks=t}resetReleases(){this.listing.cancel(),this.releasesDevice=null,this.releases=null,this.releasesModel="",this.releasesInstalled=[],this.toggledTracks=new Set,this.releasesTrigger=null,this.listingError=""}async request(e,t=!1){if(!this.connected||this.pending&&!t)return;let i=this.latest.start();clearTimeout(this.timer),this.pending=!0,this.error="";try{let s=await e();if(i()){let a=Object.entries(s.devices).some(([r,c])=>c.downloads.some(l=>l.stage==="downloaded"&&(this.result?.folder!==s.folder||this.job(r,l.version)?.filename!==l.filename||this.job(r,l.version)?.stage!=="downloaded")));this.result=s,a&&await this.downloaded?.()}}catch(s){i()&&(this.error=s.message)}finally{i()&&(this.pending=!1,this.connected&&(this.timer=setTimeout(()=>{this.load()},!this.error&&(this.result?.checking||Object.values(this.result?.devices??{}).some(s=>s.downloads.some(a=>a.stage==="queued"||a.stage==="downloading")))?1e3:6e4)))}}};function Gs(n){return/^\d+(\.\d+)*$/.test(n)?n.split(".").map(BigInt):null}function le(n,e){let t=Gs(n),i=Gs(e);if(!t||!i)return t?-1:i?1:n.localeCompare(e,void 0,{numeric:!0});for(let s=0;s<Math.max(t.length,i.length);s++){let a=(i[s]??0n)-(t[s]??0n);if(a)return a>0n?1:-1}return 0}function Js(n){return n.split(".").slice(0,2).join(".")}function Ys(n){return n.filter(e=>e.comparison==="newer").map(e=>e.image).sort((e,t)=>le(e.version,t.version)||e.filename.localeCompare(t.filename))[0]??null}function Qr(n){return n.replace(/^AXIS /,"").replaceAll("_"," ").toLowerCase().split(/\s+/).filter(Boolean).join(" ")}var It=class{constructor(e,t,i){this.connection=e;this.updates=t;this.host=i;this.showAll=!1;this.review=null;this.reviewedFrom="selected";this.choices=new Map;this.park=async(e,t)=>{if(this.updates.connected){this.updates.error="";try{await this.connection.callWS("firmware/park",{device:e,version:t?this.newestKnown(e):""}),t&&this.include(e,!1),await this.host.refreshCatalog()}catch(i){this.updates.error=i.message}}};this.refresh=async()=>{await Promise.all([this.host.refreshCatalog(),this.online.load()]);let e=this.updates.devices().filter(t=>!this.choices.has(t.serial));if(e.length){let t=new Map(this.choices);for(let i of e){let s=Ys(this.matches(i.serial));t.set(i.serial,{image:s,included:s!==null&&!this.isParked(i.serial)})}this.choices=t}};this.prepare=async e=>{this.review=null,this.reviewedFrom=e?.[0]??"selected";let t=await this.updates.prepare(e??this.selected,async i=>[await this.readDevice(i)]);t&&(this.review=t)};this.confirm=async()=>{if(!this.review)return;let{updates:e,concurrency:t}=this.review;await this.updates.start(()=>this.connection.callWS("updates/start-firmware",{updates:e,concurrency:t,confirmed:!0}))};t.add("firmware",this),this.online=new Mt(e,()=>i.requestUpdate(),()=>this.host.refreshCatalog()),S(this,["showAll","review","choices"],()=>i.requestUpdate())}connectionChanged(e){this.online.connectionChanged(e)}clearReview(){this.review=null}get devices(){return this.updates.devices().filter(({serial:e})=>(this.showAll||this.needsAttention(e))&&this.finds(e))}finds(e){return this.updates.finds(e,this.model(e))}newestKnown(e){let t=this.online.result?.devices[e];return[...t?.comparison==="newer"?[t.version]:[],...this.matches(e).filter(i=>i.comparison==="newer").map(i=>i.image.version)].sort(le)[0]??""}parked(e){return this.catalog?.devices[e]?.parked??""}needsAttention(e){let t=this.newestKnown(e),i=this.parked(e);return t!==""&&(!i||le(t,i)<0)}isParked(e){return this.parked(e)!==""&&!this.needsAttention(e)}get parkedCount(){return this.updates.devices().filter(e=>this.isParked(e.serial)).length}get groups(){let e=new Map;for(let i of this.devices){let s=this.model(i.serial),a=Qr(s),r=e.get(a);r?r.devices.push(i):e.set(a,{model:s,devices:[i]})}let t=e.get("");return e.delete(""),t?[...e.values(),t]:[...e.values()]}model(e){let t=this.updates.registered(e);return this.online.result?.devices[e]?.model||this.catalog?.devices[e]?.model||t?.model||t?.discovery?.model||""}installed(e){return this.catalog?.devices[e]?.firmware_version||this.online.result?.devices[e]?.installed||this.updates.registered(e)?.discovery?.firmware||""}get catalog(){return this.host.catalog()}get selected(){return this.updates.devices().map(e=>e.serial).filter(e=>this.choices.get(e)?.included&&this.image(e)!==null&&this.finds(e))}matches(e){return(this.catalog?.matches[e]??[]).filter(t=>t.comparison!=="older").sort((t,i)=>le(t.image.version,i.image.version))}unavailable(e){if(this.catalog?.matches[e]?.length)return"No newer image in folder";let t=(this.catalog?.devices[e]?.model||this.model(e)).trim().toLowerCase(),i=this.catalog?.devices[e]?.hardware_id??"",s=(this.catalog?.images??[]).flatMap(a=>a.products).filter(a=>t&&a.model.toLowerCase()===t).map(a=>a.hardware_id);return s.length&&i?`Folder image is for hardware ${[...new Set(s)].join(", ")}, not ${i}`:"No image in folder"}image(e){let t=this.choices.get(e)?.image;return this.matches(e).find(i=>i.image.filename===t?.filename&&i.image.digest===t.digest)?.image??null}select(e,t){let i=this.matches(e).find(s=>s.image.filename===t)?.image??null;this.choices=new Map(this.choices).set(e,{image:i,included:i!==null})}include(e,t){let i=this.choices.get(e);i&&(this.choices=new Map(this.choices).set(e,{...i,included:t}))}selectEligible(e){let t=new Map(this.choices);for(let i of this.updates.devices()){if(!this.finds(i.serial))continue;let s=Ys(this.matches(i.serial)),a=t.get(i.serial);e?t.set(i.serial,{image:s,included:s!==null&&!this.isParked(i.serial)}):a&&t.set(i.serial,{...a,included:!1})}this.choices=t}async readDevice(e){let t=this.image(e);if(!t)throw new Error("Firmware selection changed. Refresh updates.");let{status:i}=await this.connection.callWS("device/firmware",{device:e});if(i.is_committed===!1)throw new Error("Commit the active firmware before upgrading.");return{device:e,filename:t.filename,digest:t.digest,previous:{active_firmware_version:i.active_firmware_version,active_firmware_part:i.active_firmware_part,inactive_firmware_version:i.inactive_firmware_version,is_committed:i.is_committed,pending_commit:i.pending_commit,last_upgrade_at:i.last_upgrade_at}}}};var me=n=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(n,e)}):customElements.define(n,e)};var eo={attribute:!0,type:String,converter:Xe,reflect:!1,hasChanged:xt},to=(n=eo,e,t)=>{let{kind:i,metadata:s}=t,a=globalThis.litPropertyMetadata.get(s);if(a===void 0&&globalThis.litPropertyMetadata.set(s,a=new Map),i==="setter"&&((n=Object.create(n)).wrapped=!0),a.set(t.name,n),i==="accessor"){let{name:r}=t;return{set(c){let l=e.get.call(this);e.set.call(this,c),this.requestUpdate(r,l,n,!0,c)},init(c){return c!==void 0&&this.C(r,void 0,n,c),c}}}if(i==="setter"){let{name:r}=t;return function(c){let l=this[r];e.call(this,c),this.requestUpdate(r,l,n,!0,c)}}throw Error("Unsupported decorator location: "+i)};function b(n){return(e,t)=>typeof t=="object"?to(n,e,t):((i,s,a)=>{let r=s.hasOwnProperty(a);return s.constructor.createProperty(a,i),r?Object.getOwnPropertyDescriptor(s,a):void 0})(n,e,t)}function st(n){return b({...n,state:!0,attribute:!1})}var Pe=(n,e,t)=>(t.configurable=!0,t.enumerable=!0,Reflect.decorate&&typeof e!="object"&&Object.defineProperty(n,e,t),t);function nn(n,e){return(t,i,s)=>{let a=r=>r.renderRoot?.querySelector(n)??null;if(e){let{get:r,set:c}=typeof i=="object"?t:s??(()=>{let l=Symbol();return{get(){return this[l]},set(p){this[l]=p}}})();return Pe(t,i,{get(){let l=r.call(this);return l===void 0&&(l=a(this),(l!==null||this.hasUpdated)&&c.call(this,l)),l}})}return Pe(t,i,{get(){return a(this)}})}}var Z={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ge=n=>(...e)=>({_$litDirective$:n,values:e}),ie=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var at=ge(class extends ie{constructor(n){if(super(n),n.type!==Z.ATTRIBUTE||n.name!=="class"||n.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(n){return" "+Object.keys(n).filter(e=>n[e]).join(" ")+" "}update(n,[e]){if(this.st===void 0){this.st=new Set,n.strings!==void 0&&(this.nt=new Set(n.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in e)e[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(e)}let t=n.element.classList;for(let i of this.st)i in e||(t.remove(i),this.st.delete(i));for(let i in e){let s=!!e[i];s===this.st.has(i)||this.nt?.has(i)||(s?(t.add(i),this.st.add(i)):(t.remove(i),this.st.delete(i)))}return U}});var G=n=>n??d;var Zs=Symbol.for(""),io=n=>{if(n?.r===Zs)return n?._$litStatic$};var sn=(n,...e)=>({_$litStatic$:e.reduce((t,i,s)=>t+(a=>{if(a._$litStatic$!==void 0)return a._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${a}. Use 'unsafeStatic' to pass non-literal values, but
            take care to ensure page security.`)})(i)+n[s+1],n[0]),r:Zs}),Xs=new Map,an=n=>(e,...t)=>{let i=t.length,s,a,r=[],c=[],l,p=0,u=!1;for(;p<i;){for(l=e[p];p<i&&(a=t[p],(s=io(a))!==void 0);)l+=s+e[++p],u=!0;p!==i&&c.push(a),r.push(l),p++}if(p===i&&r.push(e[i]),u){let h=r.join("$$lit$$");(e=Xs.get(h))===void 0&&(r.raw=r,Xs.set(h,e=r)),t=c}return n(e,...t)},Tt=an(o),ld=an(ns),cd=an(ss);var Te=class extends Event{constructor(){super("wa-invalid",{bubbles:!0,cancelable:!1,composed:!0})}};var Qs={small:"s",medium:"m",large:"l"};var ea=new Set;function ta(n,e){e in Qs&&!ea.has(`${n}:${e}`)&&(ea.add(`${n}:${e}`),console.warn(`[${n}] size="${e}" is deprecated. Use size="${Qs[e]}" instead. The long-form value will be removed in the next major version.`))}var Oe=class{constructor(e,...t){this.slotNames=[],this.handleSlotChange=i=>{let s=i.target;(this.slotNames.includes("[default]")&&!s.name||s.name&&this.slotNames.includes(s.name))&&this.host.requestUpdate()},(this.host=e).addController(this),this.slotNames=t}hasDefaultSlot(){return this.host.childNodes?[...this.host.childNodes].some(e=>{if(e.nodeType===Node.TEXT_NODE&&e.textContent.trim()!=="")return!0;if(e.nodeType===Node.ELEMENT_NODE){let t=e;if(t.tagName.toLowerCase()==="wa-visually-hidden")return!1;if(!t.hasAttribute("slot"))return!0}return!1}):!1}hasNamedSlot(e){return this.host.querySelector?.(`:scope > [slot="${e}"]`)!==null}test(e,t){return t&&this.host.didSSR&&!this.host.hasUpdated?!!this.host[t]:e==="[default]"?this.hasDefaultSlot():this.hasNamedSlot(e)}hostConnected(){let e=this.host.shadowRoot;e&&"addEventListener"in e&&e.addEventListener("slotchange",this.handleSlotChange)}hostDisconnected(){let e=this.host.shadowRoot;e&&"removeEventListener"in e&&e.removeEventListener("slotchange",this.handleSlotChange)}};var ia=()=>({checkValidity(n){let e=n.input,t={message:"",isValid:!0,invalidKeys:[]};if(!e)return t;let i=!0;if("checkValidity"in e&&(i=e.checkValidity()),i)return t;if(t.isValid=!1,"validationMessage"in e&&(t.message=e.validationMessage),!("validity"in e))return t.invalidKeys.push("customError"),t;for(let s in e.validity){if(s==="valid")continue;let a=s;e.validity[a]&&t.invalidKeys.push(a)}return t}});function ve(n,e){let t={waitUntilFirstUpdate:!1,...e};return(i,s)=>{let{update:a}=i,r=Array.isArray(n)?n:[n];i.update=function(c){r.forEach(l=>{let p=l;if(c.has(p)){let u=c.get(p),h=this[p];u!==h&&(!t.waitUntilFirstUpdate||this.hasUpdated)&&this[s](u,h)}}),a.call(this,c)}}}var na=()=>({observedAttributes:["custom-error"],checkValidity(n){let e={message:"",isValid:!0,invalidKeys:[]};return n.customError&&(e.message=n.customError,e.isValid=!1,e.invalidKeys=["customError"]),e}});var sa=C`:host {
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
`;var Ot=class extends Set{constructor(e,t=null){super(),this._existing=null,this._el=e,this._existing=t}add(e){super.add(e);let t=this._existing;if(t)try{t.add(e)}catch{t.add(`--${e}`)}else this._el.setAttribute(`state-${e}`,"");return this}delete(e){super.delete(e);let t=this._existing;return t?(t.delete(e),t.delete(`--${e}`)):this._el.removeAttribute(`state-${e}`),!0}has(e){return super.has(e)}clear(){for(let e of this)this.delete(e)}};if(typeof CSSStyleSheet<"u"){let n=CSSStyleSheet.prototype.replaceSync;Object.defineProperty(CSSStyleSheet.prototype,"replaceSync",{value:function(e){e=e.replace(/:state\(([^)]+)\)/g,":is(:state($1), :--$1, [state-$1])"),n.call(this,e)}})}var no=Object.defineProperty,so=Object.getOwnPropertyDescriptor,ra=n=>{throw TypeError(n)},rn=(n,e,t,i)=>{for(var s=i>1?void 0:i?so(e,t):e,a=n.length-1,r;a>=0;a--)(r=n[a])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&no(e,t,s),s},oa=(n,e,t)=>e.has(n)||ra("Cannot "+t),ao=(n,e,t)=>(oa(n,e,"read from private field"),t?t.call(n):e.get(n)),ro=(n,e,t)=>e.has(n)?ra("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(n):e.set(n,t),oo=(n,e,t,i)=>(oa(n,e,"write to private field"),i?i.call(n,t):e.set(n,t),t),lo=/;\s+$/;function co(n){return n.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}function aa(n){let{property:e,value:t,element:i}=n;if(t){let s=i.getAttribute("style")||"";s&&(s.match(lo)||(s+=";"),s+=" ");let a=`${e}: ${t}`;return s.includes(a)?void 0:`${s}${a};`}return null}var Ut,H=class extends q{constructor(){super(),ro(this,Ut,!1),this.initialReflectedProperties=new Map,this.didSSR=!!this.shadowRoot,this.customStates={set:(t,i)=>{if(this.internals?.states)try{i?this.internals.states.add(t):this.internals.states.delete(t)}catch(s){if(String(s).includes("must start with '--'"))console.error("Your browser implements an outdated version of CustomStateSet. Consider using a polyfill");else throw s}},has:t=>{if(!this.internals?.states)return!1;try{return this.internals.states.has(t)}catch{return!1}}};try{this.internals=this.attachInternals()}catch{console.error("Element internals are not supported in your browser. Consider using a polyfill")}this.customStates.set("wa-defined",!0);let e=this.constructor;for(let[t,i]of e.elementProperties)i.default==="inherit"&&i.initial!==void 0&&typeof t=="string"&&this.customStates.set(`initial-${t}-${i.initial}`,!0)}static get styles(){let e=Array.isArray(this.css)?this.css:this.css?[this.css]:[];return[sa,...e]}attachInternals(){let e=super.attachInternals();return Object.defineProperty(e,"states",{value:new Ot(this,e.states)}),e}connectedCallback(){super.connectedCallback(),this.didSSR||this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `)),this.didSSR&&this.updateComplete.then(()=>{this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `))})}attributeChangedCallback(e,t,i){ao(this,Ut)||(this.constructor.elementProperties.forEach((s,a)=>{s.reflect&&this[a]!=null&&this.initialReflectedProperties.set(a,this[a])}),oo(this,Ut,!0)),super.attributeChangedCallback(e,t,i)}willUpdate(e){super.willUpdate(e),this.initialReflectedProperties.forEach((t,i)=>{e.has(i)&&this[i]==null&&(this[i]=t)})}firstUpdated(e){super.firstUpdated(e),this.didSSR&&this.shadowRoot?.querySelectorAll("slot").forEach(t=>{t.dispatchEvent(new Event("slotchange",{bubbles:!0,composed:!1,cancelable:!1}))})}update(e){try{super.update(e)}catch(t){if(this.didSSR&&!this.hasUpdated){let i=new Event("lit-hydration-error",{bubbles:!0,composed:!0,cancelable:!1});i.error=t,this.dispatchEvent(i)}throw t}}setStyle(e,t){if(!this.style){let i=aa({property:co(e),value:t,element:this});i&&this.setAttribute("style",i);return}this.style[e]=t}setStyleProperty(e,t){if(!this.style){let i=aa({property:e,value:t,element:this});i&&this.setAttribute("style",i);return}this.style.setProperty(e,t)}relayNativeEvent(e,t){e.stopImmediatePropagation(),this.dispatchEvent(new e.constructor(e.type,{...e,...t}))}};Ut=new WeakMap;rn([b()],H.prototype,"dir",2);rn([b()],H.prototype,"lang",2);rn([b({type:Boolean,reflect:!0,attribute:"did-ssr"})],H.prototype,"didSSR",2);var po=Object.defineProperty,uo=Object.getOwnPropertyDescriptor,Ue=(n,e,t,i)=>{for(var s=i>1?void 0:i?uo(e,t):e,a=n.length-1,r;a>=0;a--)(r=n[a])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&po(e,t,s),s},J=class extends H{constructor(){super(),this.name=null,this.disabled=!1,this.required=!1,this.assumeInteractionOn=["input"],this.validators=[],this.valueHasChanged=!1,this.hasInteracted=!1,this.customError=null,this.emittedEvents=[],this.emitInvalid=e=>{e.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new Te))},this.handleInteraction=e=>{let t=this.emittedEvents;t.includes(e.type)||t.push(e.type),t.length===this.assumeInteractionOn?.length&&(this.hasInteracted=!0)},"addEventListener"in this&&this.addEventListener("invalid",this.emitInvalid)}static get validators(){return[na()]}static get observedAttributes(){let e=new Set(super.observedAttributes||[]);for(let t of this.validators)if(t.observedAttributes)for(let i of t.observedAttributes)e.add(i);return[...e]}connectedCallback(){super.connectedCallback(),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.updateValidity()}):this.updateValidity(),this.assumeInteractionOn.forEach(e=>{this.addEventListener?.(e,this.handleInteraction)})}firstUpdated(...e){super.firstUpdated(...e),this.updateValidity()}willUpdate(e){if(!!1&&e.has("customError")&&(this.customError||(this.customError=null),this.setCustomValidity(this.customError||"")),e.has("value")||e.has("disabled")||e.has("defaultValue")){let t=this.value;this.updateFormValue(t)}e.has("disabled")&&(this.customStates.set("disabled",this.disabled),(this.hasAttribute("disabled")||!!1&&!this.matches(":disabled"))&&this.toggleAttribute("disabled",this.disabled)),super.willUpdate(e),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>this.updateValidity()):this.updateValidity()}updateFormValue(e){if(Array.isArray(e)){if(this.name){let t=new FormData;for(let i of e)t.append(this.name,i);this.setValue(t,t)}}else this.setValue(e,e)}get labels(){return this.internals.labels}getForm(){return this.internals.form}set form(e){e?this.setAttribute("form",e):this.removeAttribute("form")}get form(){return this.internals.form}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}get validationTarget(){return this.input||void 0}setValidity(...e){let t=e[0],i=e[1],s=e[2];s||(s=this.validationTarget),this.internals.setValidity(t,i,s||void 0),this.requestUpdate("validity"),this.setCustomStates()}setCustomStates(){let e=!!this.required,t=this.internals.validity.valid,i=this.hasInteracted;this.customStates.set("required",e),this.customStates.set("optional",!e),this.customStates.set("invalid",!t),this.customStates.set("valid",t),this.customStates.set("user-invalid",!t&&i),this.customStates.set("user-valid",t&&i)}setCustomValidity(e){if(!e){this.customError=null,this.setValidity({});return}this.customError=e,this.setValidity({customError:!0},e,this.validationTarget)}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.updateValidity()}formDisabledCallback(e){this.disabled=e,this.updateValidity()}formStateRestoreCallback(e,t){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity()}):(this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity())}setValue(...e){let[t,i]=e;this.internals.setFormValue(t,i)}get allValidators(){let e=this.constructor.validators||[],t=this.validators||[];return[...e,...t]}resetValidity(){this.setCustomValidity(""),this.setValidity({})}updateValidity(){if(this.disabled||this.hasAttribute("disabled")||!this.willValidate){this.resetValidity();return}let e=this.allValidators;if(!e?.length)return;let t={customError:!!this.customError},i=this.validationTarget||this.input||void 0,s="";for(let a of e){let{isValid:r,message:c,invalidKeys:l}=a.checkValidity(this);r||(s||(s=c),l?.length>=0&&l.forEach(p=>t[p]=!0))}s||(s=this.validationMessage),this.setValidity(t,s,i)}};J.formAssociated=!0;Ue([b({reflect:!0})],J.prototype,"name",2);Ue([b({type:Boolean})],J.prototype,"disabled",2);Ue([b({state:!0,attribute:!1})],J.prototype,"valueHasChanged",2);Ue([b({state:!0,attribute:!1})],J.prototype,"hasInteracted",2);Ue([b({attribute:"custom-error",reflect:!0})],J.prototype,"customError",2);Ue([b({attribute:!1,state:!0,type:Object})],J.prototype,"validity",1);var qt=C`:host([size="xs"]) {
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
`;var la=C`:where(:root),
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
`;var on=new Set,qe=new Map,ce,ln="ltr",cn="en",ca=typeof MutationObserver<"u"&&typeof document<"u"&&typeof document.documentElement<"u";if(ca){let n=new MutationObserver(da);ln=document.documentElement.dir||"ltr",cn=document.documentElement.lang||navigator.language,n.observe(document.documentElement,{attributes:!0,attributeFilter:["dir","lang"]})}function ot(...n){n.map(e=>{let t=e.$code.toLowerCase();qe.has(t)?qe.set(t,Object.assign(Object.assign({},qe.get(t)),e)):qe.set(t,e),ce||(ce=e)}),da()}function da(){ca&&(ln=document.documentElement.dir||"ltr",cn=document.documentElement.lang||navigator.language),[...on.keys()].map(n=>{typeof n.requestUpdate=="function"&&n.requestUpdate()})}var Nt=class{constructor(e){this.host=e,this.host.addController(this)}hostConnected(){on.add(this.host)}hostDisconnected(){on.delete(this.host)}dir(){return`${this.host.dir||ln}`.toLowerCase()}lang(){let e=`${this.host.lang||cn}`.toLowerCase().replace(/_/g,"-");try{return new Intl.Locale(e),e}catch{return ce?ce.$code.toLowerCase():"en"}}getTranslationData(e){var t,i;let s;try{s=new Intl.Locale(e.replace(/_/g,"-"))}catch{return{locale:void 0,language:"",region:"",primary:void 0,secondary:void 0}}let a=s.language.toLowerCase(),r=(i=(t=s.region)===null||t===void 0?void 0:t.toLowerCase())!==null&&i!==void 0?i:"",c=qe.get(`${a}-${r}`),l=qe.get(a);return{locale:s,language:a,region:r,primary:c,secondary:l}}exists(e,t){var i;let{primary:s,secondary:a}=this.getTranslationData((i=t.lang)!==null&&i!==void 0?i:this.lang());return t=Object.assign({includeFallback:!1},t),!!(s&&s[e]||a&&a[e]||t.includeFallback&&ce&&ce[e])}term(e,...t){let{primary:i,secondary:s}=this.getTranslationData(this.lang()),a;if(i&&i[e])a=i[e];else if(s&&s[e])a=s[e];else if(ce&&ce[e])a=ce[e];else return console.error(`No translation found for: ${String(e)}`),String(e);return typeof a=="function"?a(...t):a}date(e,t){return e=new Date(e),new Intl.DateTimeFormat(this.lang(),t).format(e)}number(e,t){return e=Number(e),isNaN(e)?"":new Intl.NumberFormat(this.lang(),t).format(e)}relativeTime(e,t,i){return new Intl.RelativeTimeFormat(this.lang(),i).format(e,t)}};var pa={$code:"en",$name:"English",$dir:"ltr",allTagsRemoved:"All tags removed",am:"AM",autosizeColumn:"Autosize column",captions:"Captions",carousel:"Carousel",chooseDate:"Choose date",chooseDecade:"Choose decade",chooseMonth:"Choose month",chooseTime:"Choose time",chooseYear:"Choose year",clearEntry:"Clear entry",clearFilter:"Clear filter",clearSort:"Clear sort",close:"Close",closeCalendar:"Close calendar",closeTimeInput:"Close time picker",collapseRow:"Collapse row",columnMenu:"Column options",columnMovedToPosition:(n,e,t)=>`${n} moved to position ${e} of ${t}`,columns:"Columns",compactPageXOfY:(n,e)=>`${n} of ${e}`,completed:"Completed",copied:"Copied",copy:"Copy",createOption:n=>`Create "${n}"`,currentlyPlaying:"currently playing",currentValue:"Current value",date:"Date",datePickerKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the calendar.",day:"Day",dayPeriod:"AM/PM",decrement:"Decrement",deselectAllRows:"Deselect all rows",disabled:"Disabled",dropFileHere:"Drop file here or click to browse",dropFilesHere:"Drop files here or click to browse",empty:"Empty",endDate:"End date",enterFullscreen:"Enter fullscreen",error:"Error",exitFullscreen:"Exit fullscreen",expandRow:"Expand row",filterByColumn:n=>`Filter by ${n}`,filterFrom:"From",filterMax:"Max",filterMin:"Min",filterTo:"To",firstPage:"First page",goToSlide:(n,e)=>`Go to slide ${n} of ${e}`,hideColumn:"Hide column",hidePassword:"Hide password",hour:"Hour",incompleteDate:"Enter a valid date.",increment:"Increment",jumpBackwardX:n=>`Jump back ${n} pages`,jumpForwardX:n=>`Jump forward ${n} pages`,lastPage:"Last page",loading:"Loading",locked:"Locked",minute:"Minute",month:"Month",moreOptions:"More Options",mute:"Mute",nextDecade:"Next decade",nextMonth:"Next month",nextPage:"Next page",nextSlide:"Next slide",nextVideo:"Next Video",nextYear:"Next year",noData:"No data",noOptions:"No options",noResults:"No matching results",notCompleted:"Not completed",now:"Now",numCharacters:n=>n===1?"1 character":`${n} characters`,numCharactersRemaining:n=>n===1?"1 character remaining":`${n} characters remaining`,numOptionsAvailable:n=>n===0?"No options available":n===1?"1 option available":`${n} options available`,numOptionsSelected:n=>n===0?"No options selected":n===1?"1 option selected":`${n} options selected`,numRowsCopied:n=>n===1?"1 row copied":`${n} rows copied`,numRowsSelected:n=>n===1?"1 row selected":`${n} rows selected`,optionPosition:(n,e,t)=>`${n}, ${e} of ${t}`,optionsLoadError:"Options could not be loaded",pageXOfY:(n,e)=>`Page ${n} of ${e}`,pagination:"Pagination",pause:"Pause",pauseAnimation:"Pause animation",pictureInPicture:"Picture in picture",pinLeft:"Pin left",pinRight:"Pin right",play:"Play",playAnimation:"Play animation",playbackSpeed:"Playback speed",playlist:"Playlist",pm:"PM",previousDecade:"Previous decade",previousMonth:"Previous month",previousPage:"Previous page",previousSlide:"Previous slide",previousVideo:"Previous video",previousYear:"Previous year",progress:"Progress",rangeTooLong:n=>n===1?"Select a range no longer than 1 day":`Select a range no longer than ${n} days`,rangeTooShort:n=>n===1?"Select a range at least 1 day long":`Select a range at least ${n} days long`,readonly:"Read-only",remove:"Remove",resetColumns:"Reset columns",resize:"Resize",resizeColumn:"Resize column",rowsPerPage:"Rows per page",scrollableRegion:"Scrollable region",scrollToEnd:"Scroll to end",scrollToStart:"Scroll to start",search:"Search",second:"Second",seek:"Seek",seekProgress:(n,e)=>`${n} of ${e}`,selectAColorFromTheScreen:"Select a color from the screen",selectAllRows:"Select all rows",selected:"Selected",selectedDateLabel:n=>`Selected: ${n}`,selectedRangeLabel:n=>`Selected range: ${n}`,selectGroup:"Select group",selectionCleared:"Selection cleared",selectRow:"Select row",showingNofMRows:(n,e)=>`Showing ${n} of ${e} rows`,showingXtoYofZ:(n,e,t)=>`${n}\u2013${e} of ${t}`,showPassword:"Show password",slideNum:n=>`Slide ${n}`,sortAscending:"Sort ascending",sortColumn:"Sort column",sortDescending:"Sort descending",startDate:"Start date",steps:"Steps",stepXOfY:(n,e)=>`Step ${n} of ${e}`,tagAdded:n=>`${n} added`,tagAlreadyAdded:n=>`${n} is already added`,tagInputKeyboardHelp:"Press Backspace or Delete to remove this tag.",tagRemoved:n=>`${n} removed`,time:"Time",timeInputKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the time picker.",today:"Today",toggleColorFormat:"Toggle color format",tooFewTags:n=>n===1?"Add at least 1 tag":`Add at least ${n} tags`,tooManyTags:n=>n===1?"Add no more than 1 tag":`Add no more than ${n} tags`,unmute:"Unmute",unpin:"Unpin",unpinColumn:"Unpin column",videoPlayer:"Video player",volume:"Volume",year:"Year",zoomIn:"Zoom in",zoomOut:"Zoom out"};ot(pa);var ua=pa;var Ne=class extends Nt{lang(){return this.host.didSSR&&!this.host.hasUpdated?this.host.lang||"en":super.lang()}};ot(ua);var{I:ho}=os,ha=n=>n;var ma=(n,e)=>e===void 0?n?._$litType$!==void 0:n?._$litType$===e;var ga=n=>n.strings===void 0,fa=()=>document.createComment(""),ze=(n,e,t)=>{let i=n._$AA.parentNode,s=e===void 0?n._$AB:e._$AA;if(t===void 0){let a=i.insertBefore(fa(),s),r=i.insertBefore(fa(),s);t=new ho(a,r,n,n.options)}else{let a=t._$AB.nextSibling,r=t._$AM,c=r!==n;if(c){let l;t._$AQ?.(n),t._$AM=n,t._$AP!==void 0&&(l=n._$AU)!==r._$AU&&t._$AP(l)}if(a!==s||c){let l=t._$AA;for(;l!==a;){let p=ha(l).nextSibling;ha(i).insertBefore(l,s),l=p}}}return t},we=(n,e,t=n)=>(n._$AI(e,t),n),fo={},Ve=(n,e=fo)=>n._$AH=e,va=n=>n._$AH,zt=n=>{n._$AR(),n._$AA.remove()};var Vt=class extends Event{constructor(){super("wa-error",{bubbles:!0,cancelable:!1,composed:!0})}};var Bt=class extends Event{constructor(){super("wa-load",{bubbles:!0,cancelable:!1,composed:!0})}};var wa=C`:host {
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
`;var mo="",dn="";function ba(){return mo.replace(/\/$/,"")}function go(n){dn=n}function ya(){if(!dn){let n=document.querySelector("[data-fa-kit-code]");n&&go(n.getAttribute("data-fa-kit-code")||"")}return dn}var $a="7.3.0";function vo(n,e,t){let i="solid";return e==="chisel"&&(i="chisel-regular"),e==="etch"&&(i="etch-solid"),e==="graphite"&&(i="graphite-thin"),e==="jelly"&&(i="jelly-regular",t==="duo-regular"&&(i="jelly-duo-regular"),t==="fill-regular"&&(i="jelly-fill-regular")),e==="jelly-duo"&&(i="jelly-duo-regular"),e==="jelly-fill"&&(i="jelly-fill-regular"),e==="notdog"&&(t==="solid"&&(i="notdog-solid"),t==="duo-solid"&&(i="notdog-duo-solid")),e==="notdog-duo"&&(i="notdog-duo-solid"),e==="slab"&&((t==="solid"||t==="regular")&&(i="slab-regular"),t==="press-regular"&&(i="slab-press-regular")),e==="slab-press"&&(i="slab-press-regular"),e==="slab-duo"&&(i="slab-duo-regular"),e==="slab-press-duo"&&(i="slab-press-duo-regular"),e==="thumbprint"&&(i="thumbprint-light"),e==="utility"&&(i="utility-semibold"),e==="utility-duo"&&(i="utility-duo-semibold"),e==="utility-fill"&&(i="utility-fill-semibold"),e==="whiteboard"&&(i="whiteboard-semibold"),e==="mosaic"&&(i="mosaic-solid"),e==="pixel"&&(i="pixel-regular"),e==="vellum"&&(i="vellum-solid"),e==="classic"&&(t==="thin"&&(i="thin"),t==="light"&&(i="light"),t==="regular"&&(i="regular"),t==="solid"&&(i="solid")),e==="duotone"&&(t==="thin"&&(i="duotone-thin"),t==="light"&&(i="duotone-light"),t==="regular"&&(i="duotone-regular"),t==="solid"&&(i="duotone")),e==="sharp"&&(t==="thin"&&(i="sharp-thin"),t==="light"&&(i="sharp-light"),t==="regular"&&(i="sharp-regular"),t==="solid"&&(i="sharp-solid")),e==="sharp-duotone"&&(t==="thin"&&(i="sharp-duotone-thin"),t==="light"&&(i="sharp-duotone-light"),t==="regular"&&(i="sharp-duotone-regular"),t==="solid"&&(i="sharp-duotone-solid")),e==="brands"&&(i="brands"),i}function wo(n,e,t){let i=vo(n,e,t),s=ba();if(s)return`${s}/${i}/${n}.svg`;let a=ya();return a.length>0?`https://ka-p.fontawesome.com/releases/v${$a}/svgs/${i}/${n}.svg?token=${encodeURIComponent(a)}`:`https://ka-f.fontawesome.com/releases/v${$a}/svgs/${i}/${n}.svg`}var bo={name:"default",resolver:(n,e="classic",t="solid")=>wo(n,e,t),mutator:(n,e)=>{if(n.hasAttribute("fill")||n.setAttribute("fill","currentColor"),e?.family&&!n.hasAttribute("data-duotone-initialized")){let{family:t,variant:i}=e;if(t==="duotone"||t==="sharp-duotone"||t==="notdog-duo"||t==="notdog"&&i==="duo-solid"||t==="jelly-duo"||t==="jelly"&&i==="duo-regular"||t==="utility-duo"||t==="slab-duo"||t==="slab-press-duo"||t==="thumbprint"){let s=[...n.querySelectorAll("path")],a=s.find(c=>!c.hasAttribute("opacity")),r=s.find(c=>c.hasAttribute("opacity"));if(!a||!r)return;if(a.setAttribute("data-duotone-primary",""),r.setAttribute("data-duotone-secondary",""),e.swapOpacity&&a&&r){let c=r.getAttribute("opacity")||"0.4";a.style.setProperty("--path-opacity",c),r.style.setProperty("--path-opacity","1")}n.setAttribute("data-duotone-initialized","")}}}},xa=bo;function yo(n){return`data:image/svg+xml,${encodeURIComponent(n)}`}var pn={solid:{"arrow-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/></svg>',"arrow-up":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"/></svg>',backward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M236.3 107.1C247.9 96 265 92.9 279.7 99.2C294.4 105.5 304 120 304 136L304 272.3L476.3 107.2C487.9 96 505 92.9 519.7 99.2C534.4 105.5 544 120 544 136L544 504C544 520 534.4 534.5 519.7 540.8C505 547.1 487.9 544 476.3 532.9L304 367.7L304 504C304 520 294.4 534.5 279.7 540.8C265 547.1 247.9 544 236.3 532.9L44.3 348.9C36.5 341.3 32 330.9 32 320C32 309.1 36.5 298.7 44.3 291.1L236.3 107.1z"/></svg>',"backward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M491 100.8C478.1 93.8 462.3 94.5 450 102.6L192 272.1L192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 512C128 529.7 142.3 544 160 544C177.7 544 192 529.7 192 512L192 367.9L450 537.5C462.3 545.6 478 546.3 491 539.3C504 532.3 512 518.8 512 504.1L512 136.1C512 121.4 503.9 107.9 491 100.9z"/></svg>',bars:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>',"angles-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M77.3 256 214.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256zm192 0L406.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L269.3 256z"/></svg>',"angles-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.7 256 297.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L434.7 256zm-192 0L105.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256z"/></svg>',check:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"/></svg>',"chevron-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>',"chevron-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>',"chevron-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>',circle:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"/></svg>',"closed-captioning":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 192C64 156.7 92.7 128 128 128L512 128C547.3 128 576 156.7 576 192L576 448C576 483.3 547.3 512 512 512L128 512C92.7 512 64 483.3 64 448L64 192zM216 272L248 272C252.4 272 256 275.6 256 280C256 293.3 266.7 304 280 304C293.3 304 304 293.3 304 280C304 249.1 278.9 224 248 224L216 224C185.1 224 160 249.1 160 280L160 360C160 390.9 185.1 416 216 416L248 416C278.9 416 304 390.9 304 360C304 346.7 293.3 336 280 336C266.7 336 256 346.7 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 280C208 275.6 211.6 272 216 272zM384 280C384 275.6 387.6 272 392 272L424 272C428.4 272 432 275.6 432 280C432 293.3 442.7 304 456 304C469.3 304 480 293.3 480 280C480 249.1 454.9 224 424 224L392 224C361.1 224 336 249.1 336 280L336 360C336 390.9 361.1 416 392 416L424 416C454.9 416 480 390.9 480 360C480 346.7 469.3 336 456 336C442.7 336 432 346.7 432 360C432 364.4 428.4 368 424 368L392 368C387.6 368 384 364.4 384 360L384 280z"/></svg>',"closed-captioning-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M39 39.1C48.4 29.7 63.6 29.7 72.9 39.1L161.8 128L512 128C547.3 128 576 156.7 576 192L576 448C576 473.5 561.1 495.4 539.6 505.8L601 567.1C610.4 576.5 610.4 591.7 601 601C591.6 610.3 576.4 610.4 567.1 601L39 73.1C29.7 63.7 29.7 48.5 39 39.1zM384 350.1L384 279.9C384 275.5 387.6 271.9 392 271.9L424 271.9C428.4 271.9 432 275.5 432 279.9C432 293.2 442.7 303.9 456 303.9C469.3 303.9 480 293.2 480 279.9C480 249 454.9 223.9 424 223.9L392 223.9C361.1 223.9 336 249 336 279.9L336 302.1L384 350.1zM445.5 411.6C465.7 403.2 480 383.2 480 359.9C480 346.6 469.3 335.9 456 335.9C442.7 335.9 432 346.6 432 359.9C432 364.3 428.4 367.9 424 367.9L401.8 367.9L445.5 411.6zM162.3 264.1C160.8 269.1 160 274.5 160 280L160 360C160 390.9 185.1 416 216 416L248 416C266.1 416 282.1 407.5 292.4 394.2L410.2 512L128 512C92.7 512 64 483.3 64 448L64 192C64 184.2 65.4 176.7 68 169.8L162.3 264.1zM256.1 357.9C256 358.6 256 359.3 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 309.8L256.1 357.9z"/></svg>',compress:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/></svg>',ellipsis:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320zM264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320zM488 264C518.9 264 544 289.1 544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264z"/></svg>',"ellipsis-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>',expand:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/></svg>',eyedropper:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M341.6 29.2l-101.6 101.6-9.4-9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-9.4-9.4 101.6-101.6c39-39 39-102.2 0-141.1s-102.2-39-141.1 0zM55.4 323.3c-15 15-23.4 35.4-23.4 56.6l0 42.4-26.6 39.9c-8.5 12.7-6.8 29.6 4 40.4s27.7 12.5 40.4 4l39.9-26.6 42.4 0c21.2 0 41.6-8.4 56.6-23.4l109.4-109.4-45.3-45.3-109.4 109.4c-3 3-7.1 4.7-11.3 4.7l-36.1 0 0-36.1c0-4.2 1.7-8.3 4.7-11.3l109.4-109.4-45.3-45.3-109.4 109.4z"/></svg>',filter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 64C19.1 64 7.4 71.8 2.4 83.8S.2 109.5 9.4 118.6L192 301.3 192 416c0 8.5 3.4 16.6 9.4 22.6l64 64c9.2 9.2 22.9 11.9 34.9 6.9S320 492.9 320 480l0-178.7 182.6-182.6c9.2-9.2 11.9-22.9 6.9-34.9S492.9 64 480 64L32 64z"/></svg>',forward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M403.7 107.1C392.1 96 375 92.9 360.3 99.2C345.6 105.5 336 120 336 136L336 272.3L163.7 107.2C152.1 96 135 92.9 120.3 99.2C105.6 105.5 96 120 96 136L96 504C96 520 105.6 534.5 120.3 540.8C135 547.1 152.1 544 163.7 532.9L336 367.7L336 504C336 520 345.6 534.5 360.3 540.8C375 547.1 392.1 544 403.7 532.9L595.7 348.9C603.6 341.4 608 330.9 608 320C608 309.1 603.5 298.7 595.7 291.1L403.7 107.1z"/></svg>',file:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 234.5C512 217.5 505.3 201.2 493.3 189.2L386.7 82.7C374.7 70.7 358.5 64 341.5 64L192 64zM453.5 240L360 240C346.7 240 336 229.3 336 216L336 122.5L453.5 240z"/></svg>',"file-audio":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM389.8 307.7C380.7 301.4 368.3 303.6 362 312.7C355.7 321.8 357.9 334.2 367 340.5C390.9 357.2 406.4 384.8 406.4 416C406.4 447.2 390.8 474.9 367 491.5C357.9 497.8 355.7 510.3 362 519.3C368.3 528.3 380.8 530.6 389.8 524.3C423.9 500.5 446.4 460.8 446.4 416C446.4 371.2 424 331.5 389.8 307.7zM208 376C199.2 376 192 383.2 192 392L192 440C192 448.8 199.2 456 208 456L232 456L259.2 490C262.2 493.8 266.8 496 271.7 496L272 496C280.8 496 288 488.8 288 480L288 352C288 343.2 280.8 336 272 336L271.7 336C266.8 336 262.2 338.2 259.2 342L232 376L208 376zM336 448.2C336 458.9 346.5 466.4 354.9 459.8C367.8 449.5 376 433.7 376 416C376 398.3 367.8 382.5 354.9 372.2C346.5 365.5 336 373.1 336 383.8L336 448.3z"/></svg>',"file-code":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM282.2 359.6C290.8 349.5 289.7 334.4 279.6 325.8C269.5 317.2 254.4 318.3 245.8 328.4L197.8 384.4C190.1 393.4 190.1 406.6 197.8 415.6L245.8 471.6C254.4 481.7 269.6 482.8 279.6 474.2C289.6 465.6 290.8 450.4 282.2 440.4L247.6 400L282.2 359.6zM394.2 328.4C385.6 318.3 370.4 317.2 360.4 325.8C350.4 334.4 349.2 349.6 357.8 359.6L392.4 400L357.8 440.4C349.2 450.5 350.3 465.6 360.4 474.2C370.5 482.8 385.6 481.7 394.2 471.6L442.2 415.6C449.9 406.6 449.9 393.4 442.2 384.4L394.2 328.4z"/></svg>',"file-excel":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM292 330.7C284.6 319.7 269.7 316.7 258.7 324C247.7 331.3 244.7 346.3 252 357.3L291.2 416L252 474.7C244.6 485.7 247.6 500.6 258.7 508C269.8 515.4 284.6 512.4 292 501.3L320 459.3L348 501.3C355.4 512.3 370.3 515.3 381.3 508C392.3 500.7 395.3 485.7 388 474.7L348.8 416L388 357.3C395.4 346.3 392.4 331.4 381.3 324C370.2 316.6 355.4 319.6 348 330.7L320 372.7L292 330.7z"/></svg>',"file-image":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM256 320C256 302.3 241.7 288 224 288C206.3 288 192 302.3 192 320C192 337.7 206.3 352 224 352C241.7 352 256 337.7 256 320zM220.6 512L419.4 512C435.2 512 448 499.2 448 483.4C448 476.1 445.2 469 440.1 463.7L343.3 361.9C337.3 355.6 328.9 352 320.1 352L319.8 352C311 352 302.7 355.6 296.6 361.9L199.9 463.7C194.8 469 192 476.1 192 483.4C192 499.2 204.8 512 220.6 512z"/></svg>',"file-pdf":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/></svg>',"file-powerpoint":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM280 320C266.7 320 256 330.7 256 344L256 488C256 501.3 266.7 512 280 512C293.3 512 304 501.3 304 488L304 464L328 464C367.8 464 400 431.8 400 392C400 352.2 367.8 320 328 320L280 320zM328 416L304 416L304 368L328 368C341.3 368 352 378.7 352 392C352 405.3 341.3 416 328 416z"/></svg>',"file-video":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM208 368L208 464C208 481.7 222.3 496 240 496L336 496C353.7 496 368 481.7 368 464L368 440L403 475C406.2 478.2 410.5 480 415 480C424.4 480 432 472.4 432 463L432 368.9C432 359.5 424.4 351.9 415 351.9C410.5 351.9 406.2 353.7 403 356.9L368 391.9L368 367.9C368 350.2 353.7 335.9 336 335.9L240 335.9C222.3 335.9 208 350.2 208 367.9z"/></svg>',"file-word":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM263.4 338.8C260.5 325.9 247.7 317.7 234.8 320.6C221.9 323.5 213.7 336.3 216.6 349.2L248.6 493.2C250.9 503.7 260 511.4 270.8 512C281.6 512.6 291.4 505.9 294.8 495.6L320 419.9L345.2 495.6C348.6 505.8 358.4 512.5 369.2 512C380 511.5 389.1 503.8 391.4 493.2L423.4 349.2C426.3 336.3 418.1 323.4 405.2 320.6C392.3 317.8 379.4 325.9 376.6 338.8L363.4 398.2L342.8 336.4C339.5 326.6 330.4 320 320 320C309.6 320 300.5 326.6 297.2 336.4L276.6 398.2L263.4 338.8z"/></svg>',"file-zipper":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM192 136C192 149.3 202.7 160 216 160L264 160C277.3 160 288 149.3 288 136C288 122.7 277.3 112 264 112L216 112C202.7 112 192 122.7 192 136zM192 232C192 245.3 202.7 256 216 256L264 256C277.3 256 288 245.3 288 232C288 218.7 277.3 208 264 208L216 208C202.7 208 192 218.7 192 232zM256 304L224 304C206.3 304 192 318.3 192 336L192 384C192 410.5 213.5 432 240 432C266.5 432 288 410.5 288 384L288 336C288 318.3 273.7 304 256 304zM240 368C248.8 368 256 375.2 256 384C256 392.8 248.8 400 240 400C231.2 400 224 392.8 224 384C224 375.2 231.2 368 240 368z"/></svg>',"forward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z"/></svg>',gauge:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm320 96c0-26.9-16.5-49.9-40-59.3L280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 172.7c-23.5 9.5-40 32.5-40 59.3 0 35.3 28.7 64 64 64s64-28.7 64-64zM144 176a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm-16 80a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM400 144a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"/></svg>',gear:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>',"grip-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M128 40c0-22.1-17.9-40-40-40L40 0C17.9 0 0 17.9 0 40L0 88c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM0 424l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 40c0-22.1-17.9-40-40-40L232 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM192 232l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 424c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>',indeterminate:'<svg part="indeterminate-icon" class="icon" viewBox="0 0 16 16"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round"><g stroke="currentColor" stroke-width="2"><g transform="translate(2.285714 6.857143)"><path d="M10.2857143,1.14285714 L1.14285714,1.14285714"/></g></g></g></svg>',"magnifying-glass":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>',minus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"/></svg>',pause:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"/></svg>',"picture-in-picture":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 32c35.3 0 64 28.7 64 64l0 112-64 0 0-112-384 0 0 320 144 0 0 64-144 0-6.5-.3c-30.1-3.1-54.1-27-57.1-57.1L0 416 0 96C0 62.9 25.2 35.6 57.5 32.3L64 32 448 32zm16 224c26.5 0 48 21.5 48 48l0 128c0 26.5-21.5 48-48 48l-160 0c-26.5 0-48-21.5-48-48l0-128c0-26.5 21.5-48 48-48l160 0z"/></svg>',play:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"/></svg>',"play-circle":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zM188.3 147.1c-7.6 4.2-12.3 12.3-12.3 20.9l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88c-7.4-4.5-16.7-4.7-24.3-.5z"/></svg>',plus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M309.5-18.9c-4.1-8-12.4-13.1-21.4-13.1s-17.3 5.1-21.4 13.1L193.1 125.3 33.2 150.7c-8.9 1.4-16.3 7.7-19.1 16.3s-.5 18 5.8 24.4l114.4 114.5-25.2 159.9c-1.4 8.9 2.3 17.9 9.6 23.2s16.9 6.1 25 2L288.1 417.6 432.4 491c8 4.1 17.7 3.3 25-2s11-14.2 9.6-23.2L441.7 305.9 556.1 191.4c6.4-6.4 8.6-15.8 5.8-24.4s-10.1-14.9-19.1-16.3L383 125.3 309.5-18.9z"/></svg>',"table-columns":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 128 0 0-256-128 0zm320 0l-128 0 0 256 128 0 0-256z"/></svg>',thumbtack:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"/></svg>',"up-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M406.6 502.6l96-96c9.2-9.2 11.9-22.9 6.9-34.9S492.9 352 480 352l-64 0 0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 320-64 0c-12.9 0-24.6 7.8-29.6 19.8s-2.2 25.7 6.9 34.9l96 96c12.5 12.5 32.8 12.5 45.3 0zM150.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-9.2 9.2-11.9 22.9-6.9 34.9S19.1 160 32 160l64 0 0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320 64 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-96-96z"/></svg>',upload:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>',user:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"/></svg>',volume:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM441.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C443.3 170.7 464 210.9 464 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-low":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',xmark:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>'},regular:{calendar:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M216 64C229.3 64 240 74.7 240 88L240 128L400 128L400 88C400 74.7 410.7 64 424 64C437.3 64 448 74.7 448 88L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 88C192 74.7 202.7 64 216 64zM216 176L160 176C151.2 176 144 183.2 144 192L144 240L496 240L496 192C496 183.2 488.8 176 480 176L216 176zM144 288L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 288L144 288z"/></svg>',"circle-question":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256-80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',"circle-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM167 167c-9.4 9.4-9.4 24.6 0 33.9l55 55-55 55c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l55-55 55 55c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-55-55 55-55c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-55 55-55-55c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',clock:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z"/></svg>',copy:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l133.5 0c4.2 0 8.3 1.7 11.3 4.7l58.5 58.5c3 3 4.7 7.1 4.7 11.3L400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-197.5c0-17-6.7-33.3-18.7-45.3L370.7 18.7C358.7 6.7 342.5 0 325.5 0L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-48 0 0 16c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l16 0 0-48-16 0z"/></svg>',eye:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288 80C222.8 80 169.2 109.6 128.1 147.7 89.6 183.5 63 226 49.4 256 63 286 89.6 328.5 128.1 364.3 169.2 402.4 222.8 432 288 432s118.8-29.6 159.9-67.7C486.4 328.5 513 286 526.6 256 513 226 486.4 183.5 447.9 147.7 406.8 109.6 353.2 80 288 80zM95.4 112.6C142.5 68.8 207.2 32 288 32s145.5 36.8 192.6 80.6c46.8 43.5 78.1 95.4 93 131.1 3.3 7.9 3.3 16.7 0 24.6-14.9 35.7-46.2 87.7-93 131.1-47.1 43.7-111.8 80.6-192.6 80.6S142.5 443.2 95.4 399.4c-46.8-43.5-78.1-95.4-93-131.1-3.3-7.9-3.3-16.7 0-24.6 14.9-35.7 46.2-87.7 93-131.1zM288 336c44.2 0 80-35.8 80-80 0-29.6-16.1-55.5-40-69.3-1.4 59.7-49.6 107.9-109.3 109.3 13.8 23.9 39.7 40 69.3 40zm-79.6-88.4c2.5 .3 5 .4 7.6 .4 35.3 0 64-28.7 64-64 0-2.6-.2-5.1-.4-7.6-37.4 3.9-67.2 33.7-71.1 71.1zm45.6-115c10.8-3 22.2-4.5 33.9-4.5 8.8 0 17.5 .9 25.8 2.6 .3 .1 .5 .1 .8 .2 57.9 12.2 101.4 63.7 101.4 125.2 0 70.7-57.3 128-128 128-61.6 0-113-43.5-125.2-101.4-1.8-8.6-2.8-17.5-2.8-26.6 0-11 1.4-21.8 4-32 .2-.7 .3-1.3 .5-1.9 11.9-43.4 46.1-77.6 89.5-89.5z"/></svg>',"eye-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM176.9 111.1c32.1-18.9 69.2-31.1 111.1-31.1 65.2 0 118.8 29.6 159.9 67.7 38.5 35.7 65.1 78.3 78.6 108.3-13.6 30-40.2 72.5-78.6 108.3-3.1 2.8-6.2 5.6-9.4 8.4L393.8 328c14-20.5 22.2-45.3 22.2-72 0-70.7-57.3-128-128-128-26.7 0-51.5 8.2-72 22.2l-39.1-39.1zm182 182l-108-108c11.1-5.8 23.7-9.1 37.1-9.1 44.2 0 80 35.8 80 80 0 13.4-3.3 26-9.1 37.1zM103.4 173.2l-34-34c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6L352.2 422c-20 6.4-41.4 10-64.2 10-65.2 0-118.8-29.6-159.9-67.7-38.5-35.7-65.1-78.3-78.6-108.3 10.4-23.1 28.6-53.6 54-82.8z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"/></svg>'}},$o={name:"system",resolver:(n,e="classic",t="solid")=>{let s=pn[t][n]??pn.regular[n]??pn.regular["circle-question"];return s?yo(s):""},mutator:n=>{n.hasAttribute("fill")||n.setAttribute("fill","currentColor")}},Ca=$o;var xo="classic",Co=[xa,Ca],Sa=new Set;function ka(n){Sa.add(n)}function Aa(n){Sa.delete(n)}function Ht(n){return Co.find(e=>e.name===n)}function _a(){return xo}var So=Object.defineProperty,ko=Object.getOwnPropertyDescriptor,N=(n,e,t,i)=>{for(var s=i>1?void 0:i?ko(e,t):e,a=n.length-1,r;a>=0;a--)(r=n[a])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&So(e,t,s),s},lt=Symbol(),jt=Symbol(),un,hn=new Map,O=class extends H{constructor(){super(...arguments),this.svg=null,this.autoWidth=!1,this.swapOpacity=!1,this.label="",this.library="default",this.rotate=0,this.resolveIcon=async(n,e)=>{let t;if(e?.spriteSheet){this.hasUpdated||await this.updateComplete,this.svg=o`<svg part="svg">
        <use part="use" href="${n}"></use>
      </svg>`,await this.updateComplete;let i=this.shadowRoot.querySelector("[part='svg']");return typeof e.mutator=="function"&&e.mutator(i,this),this.svg}try{if(t=await fetch(n,{mode:"cors"}),!t.ok)return t.status===410?lt:jt}catch{return jt}try{let i=document.createElement("div");i.innerHTML=await t.text();let s=i.firstElementChild;if(s?.tagName?.toLowerCase()!=="svg")return lt;un||(un=new DOMParser);let r=un.parseFromString(s.outerHTML,"text/html").body.querySelector("svg");return r?(r.part.add("svg"),document.adoptNode(r)):lt}catch{return lt}}}connectedCallback(){super.connectedCallback(),ka(this)}firstUpdated(n){super.firstUpdated(n),this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`),this.setIcon()}disconnectedCallback(){super.disconnectedCallback(),Aa(this)}async getIconSource(){let n=Ht(this.library),e=this.family||_a();if(this.name&&n){let t=this.canvas==="auto"||this.autoWidth,i;try{i=await n.resolver(this.name,e,this.variant,t)}catch{i=void 0}return{url:i,fromLibrary:!0}}return{url:this.src,fromLibrary:!1}}handleLabelChange(){typeof this.label=="string"&&this.label.length>0?(this.setAttribute("role","img"),this.setAttribute("aria-label",this.label),this.removeAttribute("aria-hidden")):(this.removeAttribute("role"),this.removeAttribute("aria-label"),this.setAttribute("aria-hidden","true"))}async setIcon(){let{url:n,fromLibrary:e}=await this.getIconSource(),t=e?Ht(this.library):void 0;if(!n){this.svg=null;return}let i=hn.get(n);i||(i=this.resolveIcon(n,t),hn.set(n,i));let s=await i;s===jt&&hn.delete(n);let a=await this.getIconSource();if(n===a.url){if(ma(s)){this.svg=s;return}switch(s){case jt:case lt:this.svg=null,this.dispatchEvent(new Vt);break;default:this.svg=s.cloneNode(!0),t?.mutator?.(this.svg,this),this.dispatchEvent(new Bt)}}}willUpdate(n){return this.style||this.setStyleProperty("--rotate-angle",`${this.rotate}deg`),super.willUpdate(n)}updated(n){super.updated(n);let e=Ht(this.library);this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`);let t=this.shadowRoot?.querySelector("svg");t&&e?.mutator?.(t,this)}render(){return this.hasUpdated?this.svg:o`<svg part="svg" width="16" height="16" viewBox="0 0 16 16"></svg>`}};O.css=wa;N([st()],O.prototype,"svg",2);N([b({reflect:!0})],O.prototype,"name",2);N([b({reflect:!0})],O.prototype,"family",2);N([b({reflect:!0})],O.prototype,"variant",2);N([b({reflect:!0})],O.prototype,"canvas",2);N([b({attribute:"auto-width",type:Boolean,reflect:!0})],O.prototype,"autoWidth",2);N([b({attribute:"swap-opacity",type:Boolean,reflect:!0})],O.prototype,"swapOpacity",2);N([b()],O.prototype,"src",2);N([b()],O.prototype,"label",2);N([b({reflect:!0})],O.prototype,"library",2);N([b({type:Number,reflect:!0})],O.prototype,"rotate",2);N([b({type:String,reflect:!0})],O.prototype,"flip",2);N([b({type:String,reflect:!0})],O.prototype,"animation",2);N([ve("label")],O.prototype,"handleLabelChange",1);N([ve(["family","name","library","variant","src","autoWidth","canvas","swapOpacity"],{waitUntilFirstUpdate:!0})],O.prototype,"setIcon",1);O=N([me("wa-icon")],O);var Pa=C`:host {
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
`;var Ao=Object.defineProperty,_o=Object.getOwnPropertyDescriptor,Po=(n,e,t,i)=>{for(var s=i>1?void 0:i?_o(e,t):e,a=n.length-1,r;a>=0;a--)(r=n[a])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Ao(e,t,s),s},fn=class extends H{constructor(){super(...arguments),this.localize=new Ne(this)}render(){return o`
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
    `}};fn.css=Pa;fn=Po([me("wa-spinner")],fn);var Ea=C`@layer wa-component {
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
`;var Eo=Object.defineProperty,Do=Object.getOwnPropertyDescriptor,P=(n,e,t,i)=>{for(var s=i>1?void 0:i?Do(e,t):e,a=n.length-1,r;a>=0;a--)(r=n[a])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Eo(e,t,s),s},k=class extends J{constructor(){super(...arguments),this.assumeInteractionOn=["click"],this.hasSlotController=new Oe(this,"[default]","start","end"),this.localize=new Ne(this),this.invalid=!1,this.isIconButton=!1,this.title="",this.accessibleLabel="",this.ariaLabel=null,this.variant="neutral",this.appearance="accent",this.size="m",this.withCaret=!1,this.withStart=!1,this.withEnd=!1,this.disabled=!1,this.loading=!1,this.pill=!1,this.type="button",this.iconTag="wa-icon"}static get validators(){return[...super.validators,ia()]}handleSizeChange(){ta(this.localName,this.size)}constructLightDOMButton(){let n=document.createElement("button");for(let e of this.attributes)e.name!=="style"&&n.setAttribute(e.name,e.value);return n.type=this.type,n.style.position="absolute !important",n.style.width="0 !important",n.style.height="0 !important",n.style.clipPath="inset(50%) !important",n.style.overflow="hidden !important",n.style.whiteSpace="nowrap !important",this.name&&(n.name=this.name),n.value=this.value||"",n}handleClick(n){if(this.disabled||this.loading){n.preventDefault(),n.stopImmediatePropagation();return}if(this.type!=="submit"&&this.type!=="reset"||!this.getForm())return;let t=this.constructLightDOMButton();this.parentElement?.append(t),t.click(),t.remove()}handleInvalid(){this.dispatchEvent(new Te)}handleLabelSlotChange(){let n=this.labelSlot.assignedNodes({flatten:!0}),e=!1,t=!1,i=!1,s=!1,a=this.iconTag==="wa-icon";[...n].forEach(r=>{if(r.nodeType===Node.ELEMENT_NODE){let c=r;r.localName===this.iconTag&&(t=!0,e||(e=r.hasAttribute(a?"label":"aria-label"))),c.localName==="wa-icon"?(t=!0,e||(e=c.label!==void 0)):s=!0}else r.nodeType===Node.TEXT_NODE&&(r.textContent?.trim()||"").length>0&&(i=!0)}),this.isIconButton=t&&!i&&!s,this.customStates.set("icon-button",this.isIconButton),this.isIconButton&&!e&&!this.accessibleLabel&&!this.ariaLabel&&console.warn(`Icon buttons must have a label for screen readers. Add <${this.iconTag} ${a?"label":"aria-label"}="..."> to remove this warning.`,this)}isButton(){return!this.href}isLink(){return!!this.href}handleDisabledChange(){this.customStates.set("disabled",this.disabled),this.updateValidity()}handleHrefChange(){this.customStates.set("link",this.isLink())}handleLoadingChange(){this.customStates.set("loading",this.loading)}setValue(...n){}click(){this.button.click()}focus(n){this.button.focus(n)}blur(){this.button.blur()}render(){let n=this.isLink(),e=n?sn`a`:sn`button`;return Tt`
      <${e}
        part="base button"
        class=${at({button:!0,caret:this.withCaret,disabled:this.disabled,loading:this.loading,rtl:this.localize.dir()==="rtl","has-label":this.hasSlotController.test("[default]"),"has-start":this.hasSlotController.test("start","withStart"),"has-end":this.hasSlotController.test("end","withEnd"),"is-icon-button":this.isIconButton})}
        ?disabled=${G(n?void 0:this.disabled)}
        type=${G(n?void 0:this.type)}
        title=${this.title}
        name=${G(n?void 0:this.name)}
        value=${G(n?void 0:this.value)}
        href=${G(n?this.href:void 0)}
        target=${G(n?this.target:void 0)}
        download=${G(n?this.download:void 0)}
        rel=${G(n&&this.rel?this.rel:void 0)}
        role=${G(n?void 0:"button")}
        aria-disabled=${G(n&&this.disabled?"true":void 0)}
        aria-label=${G(this.accessibleLabel||this.ariaLabel||void 0)}
        aria-busy=${this.loading?"true":"false"}
        tabindex=${this.disabled?"-1":"0"}
        @invalid=${this.isButton()?this.handleInvalid:null}
        @click=${this.handleClick}
      >
        <slot name="start" part="start" class="start"></slot>
        <slot part="label" class="label" @slotchange=${this.handleLabelSlotChange}></slot>
        <slot name="end" part="end" class="end"></slot>
        ${this.withCaret?Tt`
                <wa-icon part="caret" class="caret" library="system" name="chevron-down" variant="solid"></wa-icon>
              `:""}
        ${this.loading?Tt`<wa-spinner part="spinner"></wa-spinner>`:""}
      </${e}>
    `}};k.shadowRootOptions={...J.shadowRootOptions,delegatesFocus:!0};k.css=[Ea,la,qt];P([nn(".button")],k.prototype,"button",2);P([nn("slot:not([name])")],k.prototype,"labelSlot",2);P([st()],k.prototype,"invalid",2);P([st()],k.prototype,"isIconButton",2);P([b()],k.prototype,"title",2);P([b({attribute:"accessible-label"})],k.prototype,"accessibleLabel",2);P([b({attribute:"aria-label"})],k.prototype,"ariaLabel",2);P([b({reflect:!0})],k.prototype,"variant",2);P([b({reflect:!0})],k.prototype,"appearance",2);P([b({reflect:!0})],k.prototype,"size",2);P([ve("size")],k.prototype,"handleSizeChange",1);P([b({attribute:"with-caret",type:Boolean,reflect:!0})],k.prototype,"withCaret",2);P([b({attribute:"with-start",type:Boolean})],k.prototype,"withStart",2);P([b({attribute:"with-end",type:Boolean})],k.prototype,"withEnd",2);P([b({type:Boolean})],k.prototype,"disabled",2);P([b({type:Boolean,reflect:!0})],k.prototype,"loading",2);P([b({type:Boolean,reflect:!0})],k.prototype,"pill",2);P([b()],k.prototype,"type",2);P([b({reflect:!0})],k.prototype,"name",2);P([b({reflect:!0})],k.prototype,"value",2);P([b({reflect:!0})],k.prototype,"href",2);P([b()],k.prototype,"target",2);P([b()],k.prototype,"rel",2);P([b()],k.prototype,"download",2);P([b({attribute:"formaction"})],k.prototype,"formAction",2);P([b({attribute:"formenctype"})],k.prototype,"formEnctype",2);P([b({attribute:"formmethod"})],k.prototype,"formMethod",2);P([b({attribute:"formnovalidate",type:Boolean})],k.prototype,"formNoValidate",2);P([b({attribute:"formtarget"})],k.prototype,"formTarget",2);P([b()],k.prototype,"iconTag",2);P([ve("disabled",{waitUntilFirstUpdate:!0})],k.prototype,"handleDisabledChange",1);P([ve("href")],k.prototype,"handleHrefChange",1);P([ve("loading",{waitUntilFirstUpdate:!0})],k.prototype,"handleLoadingChange",1);k=P([me("wa-button")],k);k.disableWarning?.("change-in-update");var mn=class extends k{constructor(){super(...arguments);this.appearance="outlined";this.expanded=void 0;this.pressed=void 0;this.busy=!1}static{this.properties={expanded:{type:Boolean,reflect:!0},pressed:{type:Boolean,reflect:!0},busy:{type:Boolean,reflect:!0}}}updated(t){super.updated(t),this.expanded===void 0?this.button.removeAttribute("aria-expanded"):this.button.setAttribute("aria-expanded",String(this.expanded)),this.pressed===void 0?this.button.removeAttribute("aria-pressed"):this.button.setAttribute("aria-pressed",String(this.pressed)),this.busy?this.button.setAttribute("aria-busy","true"):this.button.removeAttribute("aria-busy")}render(){return o`
      ${super.render()}
      ${this.busy?o`<svg class="busy-outline" aria-hidden="true">
              <rect pathLength="100"></rect>
            </svg>`:d}
    `}static get styles(){return[k.styles,C`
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
          /* Links and buttons get the same height. */
          line-height: normal;
          white-space: normal;
          overflow-wrap: anywhere;
        }
        /* Set through the properties Web Awesome reads, so hover keeps them. */
        :host(:is([pressed], [expanded])) .button {
          --wa-color-on-quiet: var(--axis-color-primary);
          --wa-color-border-loud: var(--axis-color-primary);
          background: var(--axis-color-surface-muted);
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
      `]}};customElements.define("axis-button",mn);function m(n,e){return e?o`<p class=${n} role=${n==="error"?"alert":"status"}>
    ${e}
  </p>`:d}var Da=o`<svg
  class="warning-mark"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M12 3 2 21h20zM12 10v5m0 3h.01"></path>
</svg>`;function V(n){return n.error?o`${m("error",n.error)}
    <div class="actions">
      <axis-button ?disabled=${n.disabled} @click=${n.onRetry}
        >${n.retry}</axis-button
      >
    </div>`:d}function be(n){if(n==null||n==="")return"";let e=new Date(n);return Number.isNaN(e.getTime())?String(n):e.toLocaleString()}function E(...n){return n.filter(Boolean).join(" \xB7 ")}function ne(n){return n==="present_unverified"?"present, not verified":n==="not_detected"?"not detected":"unknown"}function La(n,e,t=new Date){let i=n.join(" ").toLowerCase(),s=c=>String(c).padStart(2,"0"),a=[t.getFullYear(),t.getMonth()+1,t.getDate()],r=[t.getHours(),t.getMinutes(),t.getSeconds()];return`${[...i.match(/[\p{L}\p{M}\p{N}]+/gu)??[],`${a.map(s).join("-")}T${r.map(s).join("-")}`].join("-")}.${e}`}function Wt(n){return n.charAt(0).toUpperCase()+n.slice(1)}function Ra(n,e,t,i,s){let a=n.result?.devices[e],r=a?.comparison==="newer"&&a.version!=="";return o`<section aria-label="Online firmware">
    <p class="meta">
      Latest published:
      ${a?.version||"Not checked"}${r?" \xB7 Newer available online":a?.version&&a.comparison==="not_newer"?" \xB7 No newer release":""}
    </p>
    <div class="actions">
      <axis-button
        ?disabled=${!s||n.pending||n.result?.checking}
        @click=${()=>n.check(e)}
        >Check online</axis-button
      >
      ${vn(n,e,t,[i],s)}
      ${r?Kt(n,e,a.version,s):d}
    </div>
    ${m("error",gn(a))}
    ${m("error",n.error||n.result?.error)}
    ${r&&n.result&&!n.result.folder?o`<p>Choose a firmware folder in Server settings to download.</p>`:d}
    ${m("status",n.result?.checking&&"Checking online\u2026")}
  </section>`}function Kt(n,e,t,i){let s=n.job(e,t);if(s&&(s.stage==="queued"||s.stage==="downloading")){let a=Math.floor(s.received/1048576),r=s.total?Math.ceil(s.total/1048576):null;return o`<span class="download-progress">
      <progress
        aria-label="Downloading ${t}"
        value=${s.stage==="downloading"&&s.total?s.received:d}
        max=${s.total||1}
      ></progress>
      <span class="meta" role="status"
        >${s.stage==="queued"?"Queued":r?`${a} / ${r} MB \xB7 ${Math.floor(s.received/s.total*100)}%`:`${a} MB`}</span
      >
    </span>`}return s?.stage==="downloaded"?o`<span class="badge" data-kind="success" role="status"
      >Downloaded</span
    >`:o`${s?.stage==="failed"?o`<span class="meta error" role="alert">${s.error||"Download failed"}</span>`:d}
    <axis-button
      aria-label="${s?.stage==="failed"?"Retry":"Download"} ${t}"
      ?disabled=${!i||!n.result?.folder}
      @click=${()=>n.download(e,t)}
      >${s?.stage==="failed"?"Retry":"Download"}</axis-button
    >`}function gn(n){return n?.error?n.checked_at==null?n.error:`${n.error} Last checked ${be(n.checked_at*1e3)}.`:""}function vn(n,e,t,i,s){return o`<axis-button
    class="published-releases-trigger"
    ?disabled=${!s}
    @click=${a=>n.openReleases(e,t,i,a.currentTarget)}
    >Published releases</axis-button
  >`}function Fa(n,e){let t=n.releasesDevice,i=t?n.releases:null,s=n.isConnected,a=[...i?.releases??[]].sort((u,h)=>le(u.version,h.version)),r=new Set(n.releasesInstalled),c=a[0]?.version,l=new Map;for(let u of a){let h=Js(u.version);l.set(h,[...l.get(h)??[],u])}let p=(u,h=d)=>o`<div
      class="release-row"
      data-installed=${r.has(u.version)?u.version===c?"latest":"behind":d}
    >
      <span class="row-text">
        <span
          >${u.version}
          ${r.has(u.version)?o`<span
                  class="badge"
                  data-kind=${u.version===c?"success":"warning"}
                  >Installed</span
                >`:d}</span
        >
        <span class="meta"
          >${u.published}${u.version===c?" \xB7 Latest":""}</span
        >
      </span>
      ${h}
      ${t?Kt(n,t,u.version,s):d}
    </div>`;return o`<axis-dialog
    class="published-releases"
    .eventContext=${e}
    .dialogClass=${"published-releases-dialog"}
    .heading=${"Published releases"}
    .subheading=${i?.model||n.releasesModel}
    @axis-close=${n.closeReleases}
    @axis-cancel=${n.closeReleases}
    .content=${t?o`
            ${m("error",n.listingError)}
            ${m("status",!i&&!n.listingError&&"Listing releases\u2026")}
            ${m("error",i?.error)}
            ${i&&!i.error&&!a.length?o`<p>No releases are published for ${i.model}.</p>`:d}
            ${i&&!n.result?.folder?o`<p>Choose a firmware folder in Server settings to download.</p>`:d}
            ${i?.url?o`<p class="meta">
                    The latest release of each track is shown first. Source:
                    <a
                      href=${i.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      >Release folder</a
                    >
                  </p>`:d}
            ${l.size?o`<ul class="release-list" aria-label="Release tracks">
                    ${[...l].map(([u,[h,...g]])=>{let w=g.some(D=>r.has(D.version))!==n.toggledTracks.has(u),_=g.length?o`<axis-button
                            class="release-toggle"
                            .expanded=${w}
                            aria-label="${w?"Hide":"Show"} ${g.length} older ${u} ${g.length===1?"release":"releases"}"
                            @click=${()=>n.toggleTrack(u)}
                            ><span aria-hidden="true"
                              >${w?"\u25BE":"\u25B8"}</span
                            >
                            ${g.length} older</axis-button
                          >`:d;return o`<li class="release-track">
                        ${p(h,_)}
                        ${w?o`<ul
                                class="release-older"
                                aria-label="Older ${u} releases"
                              >
                                ${g.map(D=>o`<li>${p(D)}</li>`)}
                              </ul>`:d}
                      </li>`})}
                  </ul>`:d}
          `:d}
  ></axis-dialog>`}var Lo=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/,Ro=/^(\d+\.\d+)-(\d+)$/;function wn(n){let e=n.replace(Ro,"$1.$2"),t=Lo.exec(e);if(!t||t[0]!==e)return null;let i=t[4]?.split(".")??[];return i.some(s=>/^0\d+$/.test(s))?null:{numbers:t.slice(1,4).map(BigInt),prerelease:i}}function Gt(n){return wn(n)!==null}function Ma(n,e){return n===e||Gt(n)&&Gt(e)&&Ee(n,e)===0}function Ee(n,e){let t=wn(n),i=wn(e);if(!t||!i)return t?-1:i?1:0;for(let s=0;s<3;s++)if(t.numbers[s]!==i.numbers[s])return t.numbers[s]>i.numbers[s]?-1:1;if(!t.prerelease.length||!i.prerelease.length)return t.prerelease.length?1:i.prerelease.length?-1:0;for(let s=0;s<Math.min(t.prerelease.length,i.prerelease.length);s++){let a=t.prerelease[s],r=i.prerelease[s];if(a===r)continue;let c=/^\d+$/.test(a),l=/^\d+$/.test(r);return c!==l?c?1:-1:c?BigInt(a)>BigInt(r)?-1:1:a>r?-1:1}return i.prerelease.length-t.prerelease.length}var Fo=1e3;function Jt({version:n,vendor:e}){return`${n} ${e}`}function bn(n,e){let t=e.some(i=>i!==n&&i.version===n.version);return E(n.version,(t||n.caution)&&n.vendor)}function de(n){return`${n.device}/${n.name}`}var Yt=class{constructor(e,t,i){this.connection=e;this.updates=t;this.result=null;this.error="";this.chosenAll=null;this.selectsRows=!0;this.chosen=new Map;this.files=new Map;this.replace=!1;this.review=null;this.reviewedFrom="selected";this.latest=new x;this.shown=!1;this.checked=!1;this.opened="";this.hasDefault=e=>e.choices.some(t=>!t.caution);this.prepare=async e=>{this.review=null,this.reviewedFrom=e?de(e):"selected",this.replace=!1;let t=e?[e]:this.selected,i=await this.updates.prepare([...new Set(t.map(s=>s.device))],(s,a)=>this.ask(s,t.filter(r=>r.device===s),a));i&&(this.review=i)};this.confirm=async()=>{if(!this.review)return;let{updates:e,concurrency:t}=this.review;await this.updates.start(()=>this.connection.callWS("updates/start-applications",{updates:e.map(({selection:i})=>i),concurrency:t,replace:this.replace,confirmed:!0}))};this.refresh=()=>{if(!this.shown)return;let{opened:e}=this;this.opened="",this.checked?this.updates.registered(e)?this.check(e):this.load():this.check()};this.load=()=>this.request(()=>this.connection.callWS("applications/overview",{}));this.check=e=>this.request(async()=>{let t=await this.connection.callWS("applications/check",e?{device:e}:{});return e||(this.checked=!0),t});t.add("application",this),S(this,["result","error","chosenAll","selectsRows","chosen","files","replace","review"],i)}get showAll(){return this.chosenAll??!this.result?.folder}get found(){return(this.result?.applications??[]).filter(e=>this.updates.finds(e.device,e.nice_name,e.name))}get groups(){let e=new Map;for(let t of this.found){if(!this.showAll&&!t.choices.length)continue;let i=e.get(t.name);i?i.rows.push(t):e.set(t.name,{name:t.name,title:t.nice_name||t.name,rows:[t]})}return[...e.values()]}packageFor(e){let t=this.files.get(de(e));return e.choices.find(i=>i.filename===t)??e.choices.find(i=>!i.caution)??null}choose(e,t){this.files=new Map(this.files).set(de(e),t),this.include(e,!0)}groupChoices(e){let t=e.rows.filter(a=>a.choices.length),i=new Map;for(let a of t.flatMap(r=>r.choices)){let r=Jt(a);i.get(r)?.caution||i.set(r,a)}if(t.length<2||i.size<2&&t.every(this.hasDefault))return[];let s=[...i.values()].sort((a,r)=>Ee(a.version,r.version)||+(a.caution!=="")-+(r.caution!==""));return s.map(a=>({value:Jt(a),label:bn(a,s)}))}groupChoice(e){let t=e.rows.filter(i=>i.choices.length).map(i=>this.packageFor(i)).map(i=>i?Jt(i):"");return t.every(i=>i===t[0])?t[0]:""}chooseForAll(e,t){for(let i of e.rows){let s=i.choices.find(a=>Jt(a)===t);s&&this.choose(i,s.filename)}}get selected(){return this.found.filter(e=>this.included(e))}included(e){return this.packageFor(e)!==null&&(this.chosen.get(de(e))??this.selectsRows)}include(e,t){this.chosen=new Map(this.chosen).set(de(e),t)}selectAll(e){if(!this.updates.search.trim()){this.selectsRows=e,this.chosen=new Map,e&&(this.files=new Map);return}let t=new Map(this.files),i=new Map(this.chosen);for(let s of this.found)e&&t.delete(de(s)),i.set(de(s),e);this.files=t,this.chosen=i}get others(){let{applications:e=[],devices:t={}}=this.result??{},i=new Set(e.map(s=>s.device));return this.updates.devices().flatMap(s=>{let a=t[s.serial];if(a?.error)return[{device:s,text:a.error,failed:a.supported}];if(i.has(s.serial))return[];let r=a?.read_at?"No applications are installed.":"Not read yet.";return[{device:s,text:r,failed:!1}]})}get oldestRead(){let e=Object.values(this.result?.devices??{}).flatMap(({read_at:t})=>t===null?[]:[t]);return e.length?Math.min(...e):null}show(e){e!==this.shown&&(this.shown=e,e?this.refresh():this.stop())}connectionChanged(e){e||this.stop()}clearReview(){this.review=null}title(e){return`${e.nice_name||e.name} on ${this.updates.name(e.device)}`}async ask(e,t,i){let s=await this.connection.callWS("device/acap-updates",{device:e});return t.flatMap(a=>{let r=this.packageFor(a),c=s.find(f=>f.name===a.name),l=c?.choices.some(({filename:f})=>f===r?.filename)&&c.candidates.find(f=>f.package.filename===r?.filename);if(!c||!l)return i(this.title(a),[`Version ${r?.version} is no longer an update for it.`,c?.reason].filter(Boolean).join(" ")),[];let{findings:p,warnings:u,package:h,replacement:g}=l;return{title:this.title(a),selection:{device:e,filename:h.filename,digest:h.digest,version:c.version,status:c.status,vendor:c.vendor,warnings:u,install_warnings:g?.warnings??[]},version:h.version,findings:p,installFindings:g?.findings??[]}})}leaveFor(e){this.opened=e}async request(e){if(!this.updates.connected)return;clearTimeout(this.timer);let t=this.latest.start();try{let i=await e();if(!t())return;this.result=i,this.error="",i.remaining&&(this.timer=setTimeout(()=>{this.load()},Fo))}catch(i){t()&&(this.error=i.message)}}stop(){clearTimeout(this.timer),this.latest.cancel()}};var yn=class extends HTMLElement{constructor(){super(...arguments);this.confirms="";this.root=null}connectedCallback(){this.root=this.getRootNode(),this.focus()}disconnectedCallback(){let{root:t,confirms:i}=this;requestAnimationFrame(()=>{let s=t?.activeElement;!t||s&&!(s instanceof HTMLDialogElement)||t.querySelector(`[data-confirms="${CSS.escape(i)}"]`)?.focus()})}};customElements.define("axis-confirmation",yn);function I(n){let e=n.details??d,t=`${n.id.replaceAll(/\W+/g,"-")}-details`;return o`<axis-confirmation
    class="group"
    role="group"
    tabindex="-1"
    aria-label=${n.question}
    aria-describedby=${e===d?d:t}
    .confirms=${n.id}
  >
    <p>${n.question}</p>
    ${e===d?d:o`<div class="stack" id=${t}>${e}</div>`}
    <div class="actions">
      <axis-button
        variant=${n.variant??"brand"}
        .busy=${n.busy??!1}
        ?disabled=${n.disabled||n.busy}
        @click=${n.onConfirm}
        >${n.confirm}</axis-button
      >
      <axis-button
        data-cancel
        ?disabled=${n.busy}
        @click=${n.onCancel}
        >${n.cancel??"Cancel"}</axis-button
      >
    </div>
  </axis-confirmation>`}var Ia=ge(class extends ie{constructor(n){if(super(n),n.type!==Z.PROPERTY&&n.type!==Z.ATTRIBUTE&&n.type!==Z.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!ga(n))throw Error("`live` bindings can only contain a single expression")}render(n){return n}update(n,[e]){if(e===U||e===d)return e;let t=n.element,i=n.name;if(n.type===Z.PROPERTY){if(e===t[i])return U}else if(n.type===Z.BOOLEAN_ATTRIBUTE){if(!!e===t.hasAttribute(i))return U}else if(n.type===Z.ATTRIBUTE&&t.getAttribute(i)===e+"")return U;return Ve(n),e}});var Ta=(n,e,t)=>{let i=new Map;for(let s=e;s<=t;s++)i.set(n[s],s);return i},pe=ge(class extends ie{constructor(n){if(super(n),n.type!==Z.CHILD)throw Error("repeat() can only be used in text expressions")}dt(n,e,t){let i;t===void 0?t=e:e!==void 0&&(i=e);let s=[],a=[],r=0;for(let c of n)s[r]=i?i(c,r):r,a[r]=t(c,r),r++;return{values:a,keys:s}}render(n,e,t){return this.dt(n,e,t).values}update(n,[e,t,i]){let s=va(n),{values:a,keys:r}=this.dt(e,t,i);if(!Array.isArray(s))return this.ut=r,a;let c=this.ut??=[],l=[],p,u,h=0,g=s.length-1,f=0,w=a.length-1;for(;h<=g&&f<=w;)if(s[h]===null)h++;else if(s[g]===null)g--;else if(c[h]===r[f])l[f]=we(s[h],a[f]),h++,f++;else if(c[g]===r[w])l[w]=we(s[g],a[w]),g--,w--;else if(c[h]===r[w])l[w]=we(s[h],a[w]),ze(n,l[w+1],s[h]),h++,w--;else if(c[g]===r[f])l[f]=we(s[g],a[f]),ze(n,s[h],s[g]),g--,f++;else if(p===void 0&&(p=Ta(r,f,w),u=Ta(c,h,g)),p.has(c[h]))if(p.has(c[g])){let _=u.get(r[f]),D=_!==void 0?s[_]:null;if(D===null){let y=ze(n,s[h]);we(y,a[f]),l[f]=y}else l[f]=we(D,a[f]),ze(n,s[h],D),s[_]=null;f++}else zt(s[g]),g--;else zt(s[h]),h++;for(;f<=w;){let _=ze(n,l[w+1]);we(_,a[f]),l[f++]=_}for(;h<=g;){let _=s[h++];_!==null&&zt(_)}return this.ut=r,Ve(n,l),U}});function L(n){let{value:e,options:t}=n,i={value:e,label:n.placeholder??e,disabled:!0},s=t.some(a=>a.value===e);return o`<select
    aria-label=${n.label??d}
    ?disabled=${n.disabled}
    @change=${a=>n.onChange(a.target.value)}
  >
    ${pe(s?t:[i,...t],a=>a.value,a=>o`<option
          value=${a.value}
          ?disabled=${a.disabled}
          ?hidden=${a===i}
          .selected=${Ia(a.value===e)}
        >
          ${a.label}
        </option>`)}
  </select>`}function ue(n){return n.map(e=>({value:e,label:e}))}function F(n){return n.alias.trim()||n.discovery?.name.trim()||n.model.trim()||n.serial}function se(n){let e=n?.trim().toLowerCase().replace(/\*+$/,"").replace(/[:-]/g,"");return e&&/^[0-9a-f]{12}$/.test(e)?e:void 0}function Oa(n,...e){let[t,...i]=e.map(s=>s?.trim()??"");return[t===n?"":t,...i].filter(Boolean).join(" \xB7 ")}function Xt(n,e,t){let i=n.discovery?.macaddress||se(n.serial)?.match(/../g)?.join(":")||n.serial;return Oa(F(n),t||n.model||n.discovery?.model,e||n.discovery?.firmware,n.host,i)}function De(n){return[n.host,n.discovery?.macaddress||se(n.serial)?.match(/../g)?.join(":")||n.serial].filter(Boolean).join(" \xB7 ")}function $n(n){return Oa(n.name||n.host,n.model,n.firmware,n.name?n.host:"",n.macaddress)}var xn={incompatible:"Incompatible",unknown:"Unknown",not_checked:"Not checked",review:"Review"},Zt=class{constructor(e){this.host=e}renderAcapFindings(e){return e.findings.map(t=>o`<p class=${t.kind==="not_checked"?"":"warning"}>
          ${xn[t.kind]}: ${t.message}
        </p>`)}renderAcapCandidates(e,t,i,s,a,r,c){return o`
      <axis-button-list
        .eventContext=${this.host.eventContext}
        .label=${"Package versions"}
        .items=${(t?e:e.slice(0,5)).map(l=>o`<li>
              <axis-button
                data-package-file=${l.package.filename}
                ?disabled=${i}
                .pressed=${s==="install"?l===c:void 0}
                @click=${()=>a(l)}
              >
                <span class="row-text">
                  <span>Version ${l.package.version||"Unknown"}</span>
                  <span class="meta"
                    >${E(l.package.vendor||"Unknown vendor",`Signature ${ne(l.package.signature)}`)}</span
                  >
                  ${l===c?o`<span class="meta">Selected</span>`:d}
                  ${this.renderCandidateBadges(l,l===e[0])}
                </span>
              </axis-button>
            </li>`)}
      ></axis-button-list>
      ${e.length>5?o`<div class="actions">
              <axis-button
                ?disabled=${i}
                .expanded=${t}
                @click=${r}
                >${t?"Show fewer versions":`Show ${e.length-5} more ${e.length===6?"version":"versions"}`}</axis-button
              >
            </div>`:d}
    `}renderCandidateBadges(e,t=!1){let i=e.findings.some(a=>a.kind==="incompatible"),s=e.findings.some(a=>a.kind==="unknown");return o`
      ${t&&Gt(e.package.version)?o`<span class="meta">Newest</span>`:d}
      ${e.downgrade?o`<span class="meta warning">Downgrade</span>`:d}
      ${i?o`<span class="meta warning">Declared incompatibility</span>`:d}
      ${s?o`<span class="meta warning">Verification incomplete</span>`:d}
      ${e.warnings.length&&!i&&!s&&!e.downgrade?o`<span class="meta warning">Review needed</span>`:d}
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
        <dd>${Wt(ne(t.signature))}</dd>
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
    `}};function Y(n){return o`<label>
    ${n.label}
    <input
      type="search"
      .value=${n.value}
      @input=${e=>n.onSearch(e.target.value)}
    />
  </label>`}function j(n,...e){let t=n.trim().toLocaleLowerCase();return!t||e.some(i=>typeof i=="string"&&i.toLocaleLowerCase().includes(t))}var Ua={mode:"sequential",limit:"2"},Mo=4;function Cn({names:n,reason:e}){return`${n.join(", ")}: ${e}`}var Be=new Set(["updated","awaiting_commit","failed","unknown","skipped"]),Qt=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.part="firmware";this.connected=!1;this.search="";this.paces={firmware:Ua,application:Ua};this.pending=!1;this.reading=!1;this.error="";this.progressError="";this.progress=null;this.clockOffset=0;this.uncertain=!1;this.polledAt=0;this.selection=!1;this.acknowledged="";this.parts=new Map;this.latest=new x;this.reviews=new x;this.progressRead=null;this.revision=-1;this.show=async()=>{this.open=!0,this.part=this.batchPart??this.part,this.uncertain=!0,this.error="",this.search="",await this.refresh()};this.close=()=>{this.pending||(this.open=!1,this.clearReviews(),this.host.focusTrigger())};this.back=()=>{this.running||(this.acknowledged=this.batchKey,this.selection=!0,this.error="",this.clearReviews(),this.refresh())};this.refresh=async()=>{!this.connected||this.pending||this.reading||await Promise.all([this.loadProgress(),...[...this.parts.values()].map(e=>e.refresh())])};this.skip=async e=>{if(!this.connected||this.pending)return;let t=this.latest.start();this.pending=!0,this.error="";try{let i=await this.connection.callWS("updates/skip",{job:e});t()&&this.accept(i)}catch(i){t()&&(this.error=i.message)}finally{this.pending=!1}};this.recheck=async()=>{if(!this.connected||this.pending||this.running||this.uncertain)return;this.pending=!0,this.error="";let e=this.latest.start();try{let t=await this.connection.callWS("updates/recheck",{});e()&&this.accept(t)}catch(t){e()&&(this.error=t.message,this.uncertain=!0)}finally{this.pending=!1,this.schedule()}};this.progressChanged=e=>{this.connected&&(this.accept(e),this.schedule())};this.loadProgress=()=>{if(!this.connected)return Promise.resolve();if(this.progressRead)return this.progressRead;let e=this.readProgress().finally(()=>{this.progressRead=null});return this.progressRead=e,e};this.readProgress=async()=>{if(!this.connected)return;let e=this.latest.watch(),t=this.revision;clearTimeout(this.timer);try{let i=await this.connection.callWS("updates/progress",{});e()&&this.accept(i)}catch(i){e()&&t===this.revision&&(this.progressError=i.message,this.uncertain=!0)}finally{this.polledAt=Date.now(),this.schedule()}};S(this,["open","part","connected","search","paces","pending","reading","error","progressError","progress","clockOffset","uncertain","polledAt","selection","acknowledged"],()=>t.requestUpdate())}add(e,t){this.parts.set(e,t)}get batchKey(){return this.progress?.jobs.map(e=>e.id).join(",")??""}get batchKind(){return this.progress?.jobs[0]?.kind}get batchPart(){return this.running||!this.selection?this.batchKind:void 0}get batchView(){return this.batchPart===this.part}get finished(){return this.progress?.jobs.filter(e=>Be.has(e.stage)).length??0}get indicator(){if(!this.connected||this.uncertain)return"unavailable";if(this.running)return"running";let e=this.progress?.jobs??[];if(!e.length||this.acknowledged===this.batchKey)return"idle";let t=e.filter(i=>i.stage!=="skipped");return t.length?t.every(i=>i.stage==="updated")?"completed":t.every(i=>i.stage==="failed")?"failed":"attention":"skipped"}get progressLabel(){let e=this.progress?.jobs.length??0;return this.indicator==="running"?`Updates: ${this.finished} of ${e} finished`:`Updates: ${this.indicator==="idle"?"no unacknowledged results":this.indicator==="unavailable"?"status unavailable":this.indicator==="attention"?"attention needed":this.indicator}`}get canRecheck(){return this.progress?.jobs.some(e=>e.stage==="unknown"||e.stage==="awaiting_commit")??!1}get running(){return this.progress?.jobs.some(e=>!Be.has(e.stage)||e.started_at!==null&&e.finished_at===null)??!1}get locked(){return!this.connected||this.pending||this.reading||this.running||this.uncertain||this.progress===null}get duration(){let e=this.progress?.jobs??[],t=e.flatMap(s=>s.started_at===null?[]:[s.started_at]),i=e.flatMap(s=>s.finished_at===null?[]:[s.finished_at]);return t.length&&i.length?this.formatElapsed(Math.max(...i)-Math.min(...t)):"00:00"}count(e){return this.progress?.jobs.filter(t=>t.stage===e).length??0}devices(){return this.host.devices()}registered(e){return this.devices().find(t=>t.serial===e)}name(e){let t=this.registered(e);return t?F(t):e}finds(e,...t){let i=this.registered(e);return j(this.search,...t,this.name(e),i&&De(i),e)}elapsed(e){return e.started_at===null?"Not started":this.formatElapsed((e.finished_at??Date.now()+this.clockOffset)-e.started_at)}formatElapsed(e){let t=Math.max(0,Math.floor(e/1e3));return`${Math.floor(t/60).toString().padStart(2,"0")}:${(t%60).toString().padStart(2,"0")}`}choose(e){e!==this.part&&(this.search="",this.cancelReading()),this.part=e,this.error=""}get pace(){return this.paces[this.part]}setPace(e){this.paces={...this.paces,[this.part]:{...this.pace,...e}}}clearReviews(){this.cancelReading();for(let e of this.parts.values())e.clearReview()}cancelReading(){this.reviews.cancel(),this.reading=!1}connectionChanged(e){for(let t of this.parts.values())t.connectionChanged(e);this.clearReviews(),this.connected=e,this.uncertain=!0,this.latest.cancel(),clearTimeout(this.timer),this.revision=-1,e&&this.refresh()}dispose(){for(let e of this.parts.values())e.connectionChanged(!1);this.clearReviews(),this.open=!1,this.connected=!1,this.latest.cancel(),clearTimeout(this.timer)}async prepare(e,t){if(this.locked||!e.length)return null;let{mode:i,limit:s}=this.pace,a=i==="sequential"?1:s==="all"?e.length:Number(s);if(!Number.isInteger(a)||a<1)return this.error="Choose a positive whole number of parallel updates.",null;let r=this.reviews.start();this.reading=!0,this.error="";let c=e.map(g=>({device:g,updates:[],problems:[]})),l=c.values(),p=async()=>{for(let g of l){if(!r())return;let{device:f,problems:w}=g;try{g.updates=await t(f,(_,D)=>w.push({name:_,reason:D}))}catch(_){let D=_.message;w.push({name:this.name(f),reason:D})}}};if(await Promise.all(Array.from({length:Mo},p)),!r())return null;this.reading=!1;let u=[];for(let{name:g,reason:f}of c.flatMap(({problems:w})=>w)){let w=u.find(_=>_.reason===f);w?w.names.push(g):u.push({names:[g],reason:f})}let h=c.filter(({updates:g})=>g.length);return h.length?{updates:h.flatMap(({updates:g})=>g),leftOut:u,concurrency:Math.min(a,h.length)}:(this.error=u.map(Cn).join(" "),null)}async start(e){if(this.locked)return;let t=this.latest.start();this.pending=!0,this.error="";try{let i=await e();t()&&this.accept(i)}catch(i){if(!t())return;this.error=`${i.message} Refresh progress before submitting again; the server may have received the batch.`,this.uncertain=!0}finally{this.clearReviews(),this.pending=!1,this.loadProgress()}}accept(e){if(e.revision<this.revision)return;let t=this.running,i=this.batchKey;this.progress=e,this.revision=e.revision,i!==this.batchKey&&(this.selection=!1,this.acknowledged=""),this.clockOffset=e.server_time-Date.now(),this.progressError="",this.uncertain=!1,t&&!this.running&&this.batchKind&&this.parts.get(this.batchKind)?.refresh()}schedule(){clearTimeout(this.timer),this.connected&&(this.open||this.running||this.uncertain)&&(this.timer=setTimeout(()=>{this.loadProgress()},1e3))}};var qa={queued:"Queued",checking:"Checking device",uploading:"Uploading firmware",removing:"Removing old application",waiting:"Waiting for device",responding:"Device responding",verifying:"Verifying firmware",updated:"Updated",awaiting_commit:"Awaiting commit",failed:"Update failed",unknown:"Could not verify",skipped:"Skipped"},Io={uploading:"Uploading package",verifying:"Checking version"},Na=C`
  .update-progress {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) 6ch;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .update-timer {
    font-variant-numeric: tabular-nums;
    text-align: end;
  }
  .update-state {
    display: inline-flex;
    flex: none;
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  .update-state svg {
    inline-size: 100%;
    block-size: 100%;
  }
  .update-state[data-state="running"] svg {
    stroke-dasharray: 30 12;
    animation: update-spin 1.2s linear infinite;
  }
  .update-state[data-state="completed"] {
    color: var(--axis-color-success);
  }
  .update-state[data-state="failed"] {
    color: var(--axis-color-danger);
  }
  .update-state:is([data-state="attention"], [data-state="unavailable"]) {
    color: var(--axis-color-warning);
  }
  .update-bulk-bar {
    position: sticky;
    inset-block-end: 0;
  }
  @media (max-width: 40rem) {
    .update-bulk-bar {
      position: static;
    }
  }
  .update-bulk-limit {
    inline-size: 5rem;
  }
  @keyframes update-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .update-state[data-state="running"] svg {
      animation: none;
    }
  }
`;function Le(n){return o`<span class="update-state" data-state=${n} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d=${n==="completed"?"m5 12 4 4 10-10":n==="failed"?"m7 7 10 10M17 7 7 17":n==="attention"||n==="unavailable"?"M12 6v7m0 4h.01":n==="skipped"?"M6 12h12":""}></path>
    </svg>
  </span>`}function ei(n,e,t){return!t&&!n.search?d:Y({label:e,value:n.search,onSearch:i=>{n.search=i}})}function ti(n,{count:e,selectAll:t,update:i}){let s=n.locked;return o`<div class="group update-bulk-bar">
    <div class="split">
      <span>${e} selected</span>
      <div class="actions">
        <axis-button ?disabled=${s} @click=${()=>t(!0)}
          >Select all eligible</axis-button
        >
        <axis-button
          ?disabled=${s||!e}
          @click=${()=>t(!1)}
          >Clear selection</axis-button
        >
      </div>
    </div>
    <div class="actions">
      ${L({label:"Update mode",value:n.pace.mode,options:[{value:"sequential",label:"One at a time"},{value:"parallel",label:"In parallel"}],disabled:s,onChange:a=>n.setPace({mode:a})})}
      ${n.pace.mode==="parallel"?To(n):d}
      <axis-button
        data-confirms="selected"
        variant="brand"
        ?disabled=${s||!e}
        @click=${i}
        >Update selected (${e})</axis-button
      >
    </div>
  </div>`}function To(n){let e=n.locked,{limit:t}=n.pace;return o`${L({label:"Simultaneous updates",value:t==="all"?"all":"limit",options:[{value:"limit",label:"At most\u2026"},{value:"all",label:"All at once"}],disabled:e,onChange:i=>n.setPace({limit:i==="all"?"all":"2"})})}
  ${t!=="all"?o`<input
          class="update-bulk-limit"
          type="number"
          min="1"
          max="1000"
          aria-label="Maximum simultaneous updates"
          .value=${t}
          ?disabled=${e}
          @input=${i=>n.setPace({limit:i.target.value})}
        />`:d}`}function ii({leftOut:n}){return n.map(e=>o`<p class="warning">Left out ${Cn(e)}</p>`)}function za(n){let e={firmware:"Firmware is",application:"Applications are"};return m("status",n.running&&!n.batchView&&n.batchKind&&`${e[n.batchKind]} being updated. Other updates can start when that is finished.`)}function Oo(n){return n.stage==="queued"?Le("idle"):Be.has(n.stage)?n.stage==="updated"?Le("completed"):n.stage==="failed"||n.stage==="skipped"?Le(n.stage):Le("attention"):Le("running")}function Uo(n){return n.kind==="application"&&Io[n.stage]||qa[n.stage]}function qo(n,e,t){let i=Be.has(e.stage),s=e.stage==="failed"||e.stage==="unknown"||i&&e.removed,a=[e.upload_message,e.message].filter(Boolean),r=n.name(e.device),c=e.name?`${e.name} on ${r}`:r;return o`<section class="group" aria-label=${c}>
    <h3>${c}</h3>
    <p class="meta">${t(e)}</p>
    <p>
      ${e.previous_version??"Unknown version"} →
      ${e.version||"Unknown version"}
    </p>
    <div class="update-progress" role="status">
      ${Oo(e)}
      <span>${Uo(e)}</span>
      <span
        class="update-timer"
        role="timer"
        aria-live="off"
        aria-label="Elapsed execution time"
        >${!i&&e.started_at!==null?n.elapsed(e):d}</span
      >
    </div>
    ${s?m(e.stage==="failed"?"error":"warning",a.join(" ")):d}
    ${e.stage==="queued"?o`<div class="actions">
            <axis-button
              aria-label=${`Exclude queued ${c}`}
              ?disabled=${!n.connected||n.pending}
              @click=${()=>n.skip(e.id)}
              >Exclude</axis-button
            >
          </div>`:d}
    <details>
      <summary>Details</summary>
      <p>${e.filename}</p>
      ${s?d:a.map(l=>o`<p>${l}</p>`)}
      ${e.responded_at!==null?o`<p>Last response: ${new Date(e.responded_at).toLocaleTimeString()}</p>`:d}
      ${e.started_at!==null&&i?o`<p>Elapsed time: ${n.elapsed(e)}</p>`:d}
    </details>
  </section>`}function No(n){let e=[...Be].filter(t=>n.count(t));return o`<section class="group" aria-label="Update summary">
    <h3>
      ${n.count("failed")||n.canRecheck?"Updates finished; attention needed":n.count("updated")?"Updates complete":"Updates finished"}
    </h3>
    <p>
      ${e.map(t=>`${n.count(t)} ${qa[t].toLowerCase()}`).join(" \xB7 ")}
    </p>
    <p>Total elapsed time: ${n.duration}</p>
    <div class="actions">
      ${n.canRecheck?o`<axis-button
              ?disabled=${!n.connected||n.pending||n.progressError!==""}
              @click=${n.recheck}
              >Check unresolved devices</axis-button
            >`:d}
      <axis-button
        ?disabled=${!n.connected||n.pending}
        @click=${n.back}
        >Back to available updates</axis-button
      >
    </div>
  </section>`}function Va(n,e){let t=n.progress?.jobs??[];return o`
    ${m("status",`${n.finished} of ${t.length} finished`)}
    ${t.map(i=>qo(n,i,e))}
    ${n.running?t.some(i=>i.stage==="queued")?o`<div class="actions">
              <axis-button
                ?disabled=${!n.connected||n.pending}
                @click=${()=>n.skip(null)}
                >Stop remaining queue</axis-button
              >
            </div>`:d:No(n)}
    <p>
      Updates continue when you close this window. Keep the local server
      running.
    </p>
  `}var Ba=C`
  .other-device {
    grid-template-columns: minmax(0, 1fr) auto;
  }
`;function Ha(n,e,t){return o`<axis-button
    aria-label=${`Open ${e}`}
    ?disabled=${!n.updates.connected}
    @click=${t}
    >Open</axis-button
  >`}function zo(n,e,t){let i=n.updates.registered(e.device),s=n.updates.name(e.device),a=n.title(e),r=n.packageFor(e),c=n.updates.locked||!r,l=r?.caution||e.reason,p=e.choices.some(u=>u.caution===l);return o`<li class="update-device" aria-label=${a}>
    <input
      type="checkbox"
      aria-label=${`Include ${a}`}
      .checked=${n.included(e)}
      ?disabled=${c}
      @change=${u=>n.include(e,u.target.checked)}
    />
    <span class="row-text">
      <span>${s}</span>
      <span class="meta"
        >${E(i&&De(i),e.status)}</span
      >
    </span>
    ${l?o`<span class=${`update-note meta${p?" warning":""}`}>${p?Da:d} ${l}</span>`:d}
    <span class="update-target">
      <span class="update-installed"
        >${e.version||"Unknown version"}${e.choices.length?" \u2192":d}</span
      >
      ${e.choices.length?L({label:`Version of ${a}`,value:r?.filename??"",placeholder:"Choose a version",options:e.choices.map(u=>({value:u.filename,label:bn(u,e.choices)})),disabled:n.updates.locked,onChange:u=>n.choose(e,u)}):d}
    </span>
    <span class="actions">
      ${Ha(n,a,()=>t(e.device,e.name))}
      <axis-button
        data-confirms=${de(e)}
        aria-label=${`Update ${a}`}
        ?disabled=${c}
        @click=${()=>n.prepare(e)}
        >Update</axis-button
      >
    </span>
  </li>`}function Vo(n,e){let t=n.groupChoices(e);return t.length?o`<label>
    Version for all
    ${L({value:n.groupChoice(e),placeholder:"Choose a version",options:t,disabled:n.updates.locked,onChange:i=>n.chooseForAll(e,i)})}
  </label>`:d}function Bo(n,e,t){let i=n.result?.packages[e.name],s=i?`${i} in ACAP folder`:n.result?.folder&&"not in ACAP folder";return o`<section class="group" aria-label=${e.title}>
    <div class="split">
      <div class="row-text">
        <h3>${e.title}</h3>
        <p class="meta">
          ${E(e.name!==e.title&&e.name,s)}
        </p>
      </div>
      ${Vo(n,e)}
    </div>
    <ul class="update-devices" aria-label="Devices">
      ${e.rows.map(a=>zo(n,a,t))}
    </ul>
  </section>`}function Ho(n,e,t){return e.length?o`<section class="group" aria-label="Other devices">
    <h3>Other devices</h3>
    <ul class="update-devices" aria-label="Devices">
      ${e.map(({device:i,text:s,failed:a})=>o`<li
            class="update-device other-device"
            aria-label=${F(i)}
          >
            <span class="row-text">
              <span>${F(i)}</span>
              <span class="meta">${De(i)}</span>
              ${a?m("error",s):o`<span class="meta">${s}</span>`}
            </span>
            <span class="actions">
              ${Ha(n,F(i),()=>t(i.serial))}
            </span>
          </li>`)}
    </ul>
  </section>`:d}function jo(n,e){let t=new Map;for(let{title:i,findings:s,installFindings:a}of n)for(let{kind:r,message:c}of e?[...s,...a]:s){if(r==="not_checked")continue;let l=t.get(c);l?l.titles.add(i):t.set(c,{label:xn[r],titles:new Set([i])})}return[...t].map(([i,{label:s,titles:a}])=>{let r=n.length===1?"":` for ${a.size===n.length?"all of them":[...a].join(", ")}`;return o`<p class="warning">${s}${r}: ${i}</p>`})}function Wo(n,e){let{updates:t}=n,i=e.updates.length,s=new Set(e.updates.map(({selection:a})=>a.device)).size;return I({id:n.reviewedFrom,question:`Update ${i} ${i===1?"application":"applications"} on ${s} ${s===1?"device":"devices"}?`,details:o`<p>
        An interrupted or failed update can remove both versions of an
        application. The devices make the final vendor ID and signature checks.
      </p>
      ${s>1?o`<p>
              ${e.concurrency>1?`Up to ${e.concurrency} devices are updated at the same time.`:"The devices are updated one at a time."}
            </p>`:d}
      <ul>
        ${e.updates.map(({title:a,selection:r,version:c})=>o`<li>${a}: ${r.version||"Unknown version"} → ${c}</li>`)}
      </ul>
      ${jo(e.updates,n.replace)}
      ${ii(e)}
      <label>
        <input
          type="checkbox"
          .checked=${n.replace}
          ?disabled=${t.pending}
          @change=${a=>{n.replace=a.target.checked}}
        />
        Remove the old application first if the vendor differs
      </label>
      <p class="meta">
        Devices refuse a package with another vendor ID. Only then is the old
        application removed, with its data and settings.
      </p>`,confirm:`Confirm updates (${i})`,variant:n.replace?"danger":"brand",cancel:"Back to selection",busy:t.pending,disabled:t.locked,onConfirm:()=>{n.confirm()},onCancel:()=>n.clearReview()})}function ja(n,e){if(n.review)return Wo(n,n.review);let{groups:t,result:i,showAll:s,updates:a}=n,{connected:r}=a,c=V({error:n.error,retry:"Retry applications",disabled:!r,onRetry:n.refresh});if(!i)return n.error?c:m("status",r&&"Reading applications\u2026");let{remaining:l}=i,p=n.others.filter(f=>f.failed).length,u=s&&!l?n.others.filter(({device:f})=>a.finds(f.serial)):[],h=a.search.trim()!=="",g=n.oldestRead;return o`
    <div class="split">
      <div class="actions" role="group" aria-label="Show">
        <axis-button
          .pressed=${!s}
          @click=${()=>{n.chosenAll=!1}}
          >Needs attention</axis-button
        >
        <axis-button
          .pressed=${s}
          @click=${()=>{n.chosenAll=!0}}
          >All applications</axis-button
        >
      </div>
      <div class="actions">
        <axis-button
          .busy=${l>0}
          ?disabled=${!r||l>0}
          @click=${()=>n.check()}
          >Check devices</axis-button
        >
      </div>
    </div>
    ${ei(a,"Search applications and devices",t.length+u.length>0)}
    ${c} ${m("error",i.error)}
    ${m("status",l>0&&`Reading devices\u2026 ${l} left.`)}
    ${i.folder?d:o`<p>Configure an ACAP folder in Server settings to find newer packages.</p>`}
    ${m("error",p>0&&!s&&`Could not read ${p} device${p===1?"":"s"}. Show All applications for details.`)}
    ${t.map(f=>Bo(n,f,e))}
    ${t.length||l||h&&u.length?d:o`<p>
            ${h?"No matching applications or devices.":s?"No applications have been read from the devices.":"No application has a newer package that suits its devices. Show All applications to see what is installed."}
          </p>`}
    ${Ho(n,u,e)}
    ${g===null?d:o`<p class="meta">Read from the devices ${be(g)} or later.</p>`}
    ${ti(a,{count:n.selected.length,selectAll:f=>n.selectAll(f),update:()=>{n.prepare()}})}
  `}var Sn=class extends HTMLElement{constructor(){super(...arguments);this.titleText="";this.subtitleText="";this.body=d;this.kind="";this.disabled=!1;this.isCovered=!1;this.preventFileDrops=!1;this.controls=d;this.header=d;this.eventHost=null;this.requestClose=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new Event("axis-close"))};this.requestCancel=t=>{if(t.target!==t.currentTarget)return;t.preventDefault(),t.stopPropagation();let i=this.querySelector("axis-confirmation [data-cancel]:not([disabled])");i?i.click():this.dispatchEvent(new CustomEvent("axis-cancel",{detail:t}))};this.preventDrop=t=>{this.preventFileDrops&&t.preventDefault()}}set eventContext(t){this.eventHost=t,this.renderDialog()}set heading(t){this.titleText=t,this.renderDialog()}set subheading(t){this.subtitleText=t,this.renderDialog()}set content(t){this.body=t,this.renderDialog()}set dialogClass(t){this.kind=t,this.renderDialog()}set closeDisabled(t){this.disabled=t,this.renderDialog()}set covered(t){this.isCovered=t,this.renderDialog()}set preventDrops(t){this.preventFileDrops=t,this.renderDialog()}set extraControls(t){this.controls=t,this.renderDialog()}set extraHeader(t){this.header=t,this.renderDialog()}connectedCallback(){this.renderDialog()}syncOpen(t){let i=this.querySelector("dialog");i&&(t&&!i.open?i.showModal():!t&&i.open&&i.close())}renderDialog(){!this.isConnected||!this.eventHost||Ie(o`
        <dialog
          class="axis-dialog ${this.kind}"
          aria-labelledby=${`${this.kind||"axis-dialog"}-title`}
          aria-describedby=${this.subtitleText?`${this.kind||"axis-dialog"}-subtitle`:d}
          ?data-covered=${this.isCovered}
          @cancel=${this.requestCancel}
          @dragover=${this.preventDrop}
          @drop=${this.preventDrop}
        >
          <div class="dialog-header">
            <header class="dialog-heading">
              <div class="dialog-title">
                <h2 id=${`${this.kind||"axis-dialog"}-title`}>
                  ${this.titleText}
                </h2>
                ${this.subtitleText?o`<p class="meta" id=${`${this.kind||"axis-dialog"}-subtitle`}>${this.subtitleText}</p>`:d}
              </div>
              <div class="dialog-controls">
                ${this.controls}
                <axis-button
                  autofocus
                  ?disabled=${this.disabled}
                  @click=${this.requestClose}
                  >Close</axis-button
                >
              </div>
            </header>
            ${this.header}
          </div>
          <div class="dialog-content">${this.body}</div>
        </dialog>
      `,this,{host:this.eventHost})}};customElements.define("axis-dialog",Sn);function Ko(n,e){let{updates:t}=n,i=e.updates.length;return I({id:n.reviewedFrom,question:`Update the firmware of ${i} ${i===1?"device":"devices"}?`,details:o`<p>
        Devices reboot and may become unavailable. Modern upgrades remove
        previous firmware even if the upgrade fails. No factory reset is
        requested; automatic commit and rollback use device defaults where
        supported.
      </p>
      ${e.concurrency>1?o`<p class="warning">
              Up to ${e.concurrency} devices will update simultaneously and
              may all become unavailable together.
            </p>`:o`<p>Devices will update sequentially, one at a time.</p>`}
      <p>
        Compatibility and signatures are not verified; each device validates its
        image.
      </p>
      <ul>
        ${e.updates.map(s=>o`<li>${t.name(s.device)} (${s.device}): ${s.previous.active_firmware_version} → ${s.filename}</li>`)}
      </ul>
      ${ii(e)}`,confirm:`Confirm updates (${i})`,cancel:"Back to selection",busy:t.pending,disabled:t.locked,onConfirm:()=>{n.confirm()},onCancel:()=>{n.review=null}})}function Go(n,e){let{online:t,updates:i}=n,s=e.devices[0].serial,a=t.result?.devices[s],r=a?.version??"",c=r!==""&&e.devices.some(u=>(n.catalog?.matches[u.serial]??[]).some(h=>h.image.version===r)),l=e.devices.some(u=>t.result?.devices[u.serial]?.comparison==="newer"),p=e.devices.length;return o`<section
    class="group"
    aria-label=${e.model||"Unknown model"}
  >
    <div class="split">
      <div class="row-text">
        <h3>${e.model||"Unknown model"}</h3>
        <p class="meta">
          ${p}
          ${p===1?"device":"devices"}${e.model?r?` \xB7 latest published ${r}${c?" \xB7 in firmware folder":""}`:a?.checked_at==null?" \xB7 not checked online":"":" \xB7 online checks need the model"}
        </p>
        ${m("error",gn(a))}
      </div>
      <div class="actions">
        ${e.model&&r&&l&&!c?Kt(t,s,r,i.connected):d}
        ${e.model?vn(t,s,e.model,e.devices.map(u=>n.installed(u.serial)),i.connected):d}
      </div>
    </div>
    <ul class="update-devices" aria-label="Devices">
      ${e.devices.map(u=>Jo(n,u))}
    </ul>
  </section>`}function Jo(n,e){let{updates:t}=n,i=e.serial,s=t.name(i),a=n.image(i),r=n.matches(i),c=t.locked,l=E(n.isParked(i)&&`Parked until newer than ${n.parked(i)}`,!r.length&&n.unavailable(i));return o`<li class="update-device" aria-label=${s}>
    <input
      type="checkbox"
      aria-label=${`Include ${s}`}
      .checked=${n.choices.get(i)?.included??!1}
      ?disabled=${c||!a}
      @change=${p=>n.include(i,p.target.checked)}
    />
    <span class="row-text">
      <span>${s}</span>
      <span class="meta">${De(e)}</span>
    </span>
    ${l?o`<span class="update-note meta">${l}</span>`:d}
    <span class="update-target">
      <span class="update-installed"
        >${n.installed(i)||"Unknown"}${r.length?" \u2192":d}</span
      >
      ${r.length?L({label:`Firmware for ${s}`,value:a?.filename??"",placeholder:"Choose an image",options:r.map(p=>({value:p.image.filename,label:p.image.version||p.image.filename})),disabled:c,onChange:p=>n.select(i,p)}):d}
    </span>
    <span class="actions">
      ${n.isParked(i)?o`<axis-button
              aria-label=${`Unpark ${s}`}
              ?disabled=${c||!t.connected}
              @click=${()=>n.park(i,!1)}
              >Unpark</axis-button
            >`:n.needsAttention(i)?o`<axis-button
                aria-label=${`Park ${s} until newer firmware`}
                ?disabled=${c||!t.connected}
                @click=${()=>n.park(i,!0)}
                >Park</axis-button
              >`:d}
      <axis-button
        data-confirms=${i}
        aria-label=${`Update ${s}`}
        ?disabled=${c||!a}
        @click=${()=>n.prepare([i])}
        >Update</axis-button
      >
    </span>
  </li>`}function Yo(n){let{updates:e}=n,t=Object.values(n.online.result?.devices??{}).filter(s=>s.error).length,{groups:i}=n;return o`
    <div class="split">
      <div class="actions" role="group" aria-label="Show">
        <axis-button
          .pressed=${!n.showAll}
          @click=${()=>{n.showAll=!1}}
          >Needs attention</axis-button
        >
        <axis-button
          .pressed=${n.showAll}
          @click=${()=>{n.showAll=!0}}
          >All devices</axis-button
        >
      </div>
      <div class="actions">
        <axis-button
          ?disabled=${!e.connected||e.pending||e.reading}
          @click=${e.refresh}
          >Refresh</axis-button
        >
        <axis-button
          ?disabled=${!e.connected||n.online.pending||n.online.result?.checking}
          @click=${()=>n.online.check()}
          >Check online</axis-button
        >
      </div>
    </div>
    ${ei(e,"Search devices",i.length>0)}
    ${m("status",n.online.result?.checking&&"Checking online\u2026")}
    ${m("error",n.online.error||n.online.result?.error)}
    ${m("error",n.catalog?.error)}
    ${!n.catalog?.folder||n.online.result&&!n.online.result.folder?o`<p>Configure a firmware folder in Server settings to find and download images.</p>`:d}
    ${!n.showAll&&n.parkedCount?o`<p class="meta">${n.parkedCount} parked ${n.parkedCount===1?"device is":"devices are"} hidden until newer firmware is known. Show All devices to unpark.</p>`:d}
    ${m("error",t>0&&!n.showAll&&`Online checks failed for ${t} device${t===1?"":"s"}. Show All devices for details.`)}
    ${i.length?i.map(s=>Go(n,s)):o`<p>
            ${e.search.trim()?"No matching devices.":"No devices need attention. Show All devices to see every registered device."}
          </p>`}
    ${ti(e,{count:n.selected.length,selectAll:s=>n.selectEligible(s),update:()=>{n.prepare()}})}
  `}function Wa(n){return n.review?Ko(n,n.review):Yo(n)}var Xo=[{part:"firmware",label:"Firmware"},{part:"application",label:"Applications"}],Ka=C`
  /* Updates compares devices in rows, so it is wider than other dialogs. */
  .updates-dialog {
    --axis-dialog-width: 48rem;
  }
  .update-devices {
    list-style: none;
    padding: 0;
  }
  /*
   * One device: a checkbox, what it is, its version and the one to install, and
   * what to do with it. The actions and the choice have a fixed width, so they
   * stand in columns. A note about the choice has a line of its own.
   */
  .update-device {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto 12rem;
    align-items: center;
    gap: var(--axis-space-2) var(--axis-space-3);
    padding-block: var(--axis-space-2);
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .update-device > .actions {
    justify-content: end;
  }
  /*
   * The choice keeps its place in a row that has none. A long version takes
   * more lines, so that the device's name keeps its room.
   */
  .update-target {
    display: grid;
    grid-template-columns: fit-content(10rem) 12rem;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .update-note {
    grid-area: 2 / 2 / auto / -1;
  }
  @media (max-width: 40rem) {
    .update-device {
      grid-template-columns: auto minmax(0, 1fr);
    }
    .update-device > :is(.update-target, .update-note, .actions) {
      grid-area: auto / 2;
    }
    .update-device > .actions {
      justify-content: start;
    }
    .update-target {
      grid-template-columns: fit-content(50%) minmax(0, 1fr);
    }
  }
`;function Zo(n,e){let t=n.updates.registered(e.device);if(!t)return e.device;let i=e.kind!=="firmware"?n.installed(e.device):e.stage==="updated"||e.stage==="awaiting_commit"?e.version:e.previous_version;return Xt(t,i??void 0,n.catalog?.devices[e.device]?.model)}function Qo({updates:n,firmware:e,overview:t,open:i}){return o`
    ${m("warning",!n.connected&&"Disconnected. This may be out of date; reconnect to check the server.")}
    ${m("error",n.error)}
    ${m("error",n.progressError&&`Could not refresh update progress: ${n.progressError}`)}
    ${m("status",n.pending&&"Sending to the server\u2026")}
    ${m("status",n.reading&&"Reading the devices before the update\u2026")}
    ${za(n)}
    ${n.batchView?Va(n,s=>Zo(e,s)):n.part==="application"?ja(t,i):Wa(e)}
  `}function Ga(n){let{updates:e,host:t,covered:i}=n;return o`<axis-dialog
    class="updates"
    .eventContext=${t}
    .dialogClass=${"updates-dialog"}
    .heading=${"Updates"}
    .covered=${i}
    .closeDisabled=${e.pending}
    @axis-close=${e.close}
    @axis-cancel=${e.close}
    .extraHeader=${o`<nav class="actions view-tabs" aria-label="Software">
      ${Xo.map(({part:s,label:a})=>o`<axis-button
            class=${e.part===s?"active":""}
            variant="neutral"
            .pressed=${e.part===s}
            @click=${()=>e.choose(s)}
            >${a}</axis-button
          >`)}
    </nav>`}
    .content=${e.open?Qo(n):d}
  ></axis-dialog>`}function A(n,e,t,{onlyIfLost:i=!1}={}){n.then(()=>{let s=e();if(i&&s.querySelector(":focus-within"))return;if(typeof t=="string"){s.querySelector(t)?.focus();return}(Array.from(s.querySelectorAll(t.selector)).find(r=>r.getAttribute(t.attribute)===t.value)??(t.fallback?s.querySelector(t.fallback):null))?.focus()})}var ni=class{constructor(e){this.applications=e;this.open=!1;this.file=null;this.error="";this.dragging=!1;this.candidates=null;this.candidatesLoading=!1;this.candidatesError="";this.appsExpanded=!1;this.expandedApp="";this.candidatesExpanded=!1;this.candidate=null;this.detail=null;this.candidatesRequest=new x;this.architecture="";this.sdks="";this.architectureRequest=new x;S(this,["open","file","error","dragging","candidates","candidatesLoading","candidatesError","appsExpanded","expandedApp","candidatesExpanded","candidate","detail","architecture","sdks"],()=>e.host.requestUpdate())}async loadArchitecture(e){let t=this.architectureRequest.start();this.architecture="Loading\u2026";try{let i=await ws(this.applications.host.connection,e);t()&&this.applications.applicationsOpen&&(this.architecture=i)}catch(i){t()&&this.applications.applicationsOpen&&(this.architecture=`Unavailable: ${i.message}`)}}async loadSdks(e){let t=this.applications.applicationInfoRequest.start();this.sdks="Loading\u2026";try{let i=await zs(this.applications.host.connection,e);t()&&this.open&&(this.sdks=i.length?i.join(", "):"None reported")}catch(i){t()&&this.open&&(this.sdks=`Unavailable: ${i.message}`)}}async loadCandidates(e){this.detail=null;let t=this.candidatesRequest.start();this.candidatesLoading=!0,this.candidates=null,this.candidatesError="",this.candidate=null;try{let i=await this.applications.host.connection.callWS("acap/catalog",{});if(i.error)throw new Error(i.error);let s=i.folder&&i.packages.length?await Us(this.applications.host.connection,e):[];t()&&this.open&&this.applications.host.state.selected===e&&(this.candidates=[...s].sort((a,r)=>Ee(a.package.version,r.package.version)),i.errors.length&&(this.candidatesError="Some packages could not be inspected. Check Server settings."))}catch(i){t()&&this.open&&(this.candidatesError=i.message)}finally{t()&&(this.candidatesLoading=!1)}}show(e){this.applications.applicationMessage="",this.error="",this.open=!0,this.appsExpanded=!1,this.expandedApp="",this.candidatesExpanded=!1,this.loadArchitecture(e),this.loadSdks(e),this.loadCandidates(e)}close(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.detail=null,this.architectureRequest.cancel(),this.applications.applicationInfoRequest.cancel(),this.open=!1,this.file=null,this.candidatesRequest.cancel(),this.candidates=null,this.candidatesLoading=!1,this.candidatesError="",this.candidate=null,this.error="",this.dragging=!1,A(this.applications.host.updateComplete(),()=>this.applications.host.root(),".installation-trigger"))}selectFile(e){if(!e||e.length===0||this.applications.applicationPending)return;if(this.file=null,this.candidate=null,this.error="",e.length!==1){this.error="Choose one application package.";return}let t=e[0];if(!t.name.toLowerCase().endsWith(".eap")||t.size===0||t.size>1024*1024*1024){this.error="Choose a non-empty .eap file up to 1 GiB.";return}this.file=t}async apply(e){let t=this.file,i=this.candidate,s=this.applications.applications??[];if(!(!t&&!i||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{i?await qs(this.applications.host.connection,e.serial,i):t&&await Ws(this.applications.host.connection,e.serial,t),this.open=!1,this.file=null,this.candidate=null,this.candidatesRequest.cancel(),await this.applications.verifyApplicationWrite(e,"Installed",i,s)}catch(a){this.file=null,this.candidate=null,this.applications.applicationFailed=!0,this.applications.applicationMessage=a.message,this.error=a.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||A(this.applications.host.updateComplete(),()=>this.applications.host.root(),".installation-trigger")}}}};var si=class{constructor(e){this.applications=e;this.selection=null;this.open=!1;this.appName="";this.file=null;this.error="";this.dragging=!1;S(this,["selection","open","appName","file","error","dragging"],()=>e.host.requestUpdate())}async apply(e){let t=this.selection;if(!(!t||this.appName!==t.name||!this.applications.applications?.includes(t)||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{await Hs(this.applications.host.connection,e.serial,t),this.selection=null,this.open=!1,this.appName="",this.file=null,this.applications.applicationFailed=!1,this.applications.applicationMessage="License change accepted.",this.applications.invalidateDeviceViews(e.serial),await this.applications.loadApplications(e.serial)}catch(i){this.selection=null,this.appName="",this.file=null,this.error=i.message,this.applications.applicationFailed=!0,this.applications.applicationMessage=i.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||A(this.applications.host.updateComplete(),()=>this.applications.host.root(),".license-trigger")}}}close(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.open=!1,this.selection=null,this.appName="",this.file=null,this.error="",this.dragging=!1,A(this.applications.host.updateComplete(),()=>this.applications.host.root(),".license-trigger"))}selectFile(e){if(!e||e.length===0||this.applications.applicationPending)return;if(this.file=null,this.error="",e.length!==1){this.error="Choose one license file.";return}let t=e[0];if(!t.size||t.size>1024*1024){this.error="Choose a non-empty license file up to 1 MiB.";return}this.file=t}async upload(e){let t=this.file,i=this.applications.applications?.find(s=>s.name===this.appName);if(!(!t||!i||this.selection||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{await js(this.applications.host.connection,e.serial,i,t),this.open=!1,this.file=null,this.appName="",this.applications.applicationFailed=!1,this.applications.applicationMessage="License change accepted.",this.applications.invalidateDeviceViews(e.serial),await this.applications.loadApplications(e.serial)}catch(s){this.file=null,this.appName="",this.error=s.message,this.applications.applicationFailed=!0,this.applications.applicationMessage=s.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||A(this.applications.host.updateComplete(),()=>this.applications.host.root(),".license-trigger")}}}};var ai=class{constructor(e){this.applications=e;this.app=null;this.expanded=!1;this.confirmation=null;this.recovery=null;this.recoveryRequest=new x;S(this,["app","expanded","confirmation","recovery"],()=>e.host.requestUpdate())}async apply(e){let t=this.confirmation;if(!(!t||!this.applications.applications?.includes(t.app)||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||this.applications.applicationUpdatesError||!this.applications.applicationUpdates.some(i=>i.name===t.app.name&&i.version===t.app.version&&i.status===t.app.status&&i.candidates.includes(t.candidate))||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="";try{await Ns(this.applications.host.connection,e.serial,t.app,t.candidate),this.confirmation=null,this.app=null,await this.applications.verifyApplicationWrite(e,"Updated",t.candidate)}catch(i){this.confirmation=null,this.applications.applicationsStale=!0,this.recovery={...t,message:i.message,eligible:i instanceof it&&i.deviceCode===27,status:this.applications.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1}this.recovery&&await this.refreshRecovery(e.serial)}}async refreshRecovery(e){if(!this.recovery||this.applications.host.state.status!=="connected")return;this.applications.applicationsStale=!0;let t=this.recovery={...this.recovery,status:"checking",confirming:!1,refreshError:""},i=this.recoveryRequest.start();this.applications.applicationLoading=!0;try{let s=await Lt(this.applications.host.connection,e);if(!i()||this.recovery!==t)return;let a=s.find(r=>r.name===t.app.name);this.applications.applications=s,this.applications.applicationsStale=!1,this.recovery={...t,status:a?a.version===t.app.version&&a.status===t.app.status&&a.vendor===t.app.vendor?"installed":"changed":"missing"}}catch(s){i()&&this.recovery===t&&(this.recovery={...t,status:"unavailable",refreshError:s.message})}finally{i()&&(this.applications.applicationLoading=!1)}}async applyReplacement(e){let t=this.recovery;if(!(!t||!t.confirming||!t.eligible||!t.candidate.replacement||!["installed","missing"].includes(t.status)||this.applications.applicationPending||this.applications.host.state.status!=="connected"||this.applications.applicationsStale)){this.applications.applicationPending=!0;try{await this.applications.host.connection.replaceApplication(e.serial,t.app,t.candidate,t.status==="installed"),this.recovery=null,this.app=null,await this.applications.verifyApplicationWrite(e,"Installed",t.candidate)}catch(i){this.recovery={...t,message:i.message,status:this.applications.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applications.applicationsStale=!0,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1}this.recovery&&await this.refreshRecovery(e.serial)}}close(e){if(e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending){if(e?.type==="cancel"&&this.confirmation){this.backToVersions();return}this.recovery&&!this.applications.applicationsStale&&!this.applications.applications?.some(t=>t.name===this.recovery?.app.name)?this.applications.selectedApplication=null:this.recovery&&!this.applications.applicationsStale&&(this.applications.selectedApplication=this.applications.applications?.find(t=>t.name===this.recovery?.app.name)??null),this.recovery=null,this.app=null,this.confirmation=null,this.expanded=!1,A(this.applications.host.updateComplete(),()=>this.applications.host.root(),".versions-trigger")}}backToVersions(){let e=this.confirmation?.candidate.package.filename;this.confirmation=null,A(this.applications.host.updateComplete(),()=>this.applications.host.root(),{selector:".update-dialog axis-button[data-package-file]",attribute:"data-package-file",value:e})}};function Re(n){n.refreshRequest.cancel(),n.listRequest.cancel(),n.policyRequest.cancel(),n.updatesRequest.cancel()}function el(){return{refreshRequest:new x,listRequest:new x,policyRequest:new x,updatesRequest:new x,supported:null,supportError:"",supportRequest:new x,supportPending:null,applications:null,applicationsStale:!1,listError:"",updates:[],updatesError:"",updatesLoading:!1,updatesStale:!1,policy:null,policyStale:!1,policyError:""}}var tl=["refresh","supported","supportError","supportPending","cachedSummary","cachedUpdates","applications","applicationsStale","listError","updates","updatesError","updatesLoading","updatesStale","policy","policyStale","policyError"];function kn(n,e){return n?Object.values(n.parts).includes("pending")?"fetching":Object.values(n.parts).includes("failed")?"error":n.parts.support==="fresh"&&(e===!1||Object.values(n.parts).every(t=>t==="fresh"))?"fresh":n.hasData?"cached":"none":"none"}var ri=class{constructor(e){this.changed=e;this.byDevice=new Map;S(this,["byDevice"],e)}record(e){let t=this.byDevice.get(e);return t||(t=el(),S(t,tl,this.changed),this.byDevice.set(e,t)),t}get(e){return this.byDevice.get(e)}has(e){return this.byDevice.has(e)}delete(e){if(!this.byDevice.has(e))return;let t=new Map(this.byDevice);t.delete(e),this.byDevice=t}retain(e){[...this.byDevice.keys()].every(t=>e.has(t))||(this.byDevice=new Map([...this.byDevice].filter(([t])=>e.has(t))))}values(){return this.byDevice.values()}[Symbol.iterator](){return this.byDevice.entries()}hydrate(e,t,i){let s=this.record(e),a=s.refresh,r=[];if(t.applications&&!s.applications&&(s.cachedSummary=t.applications.data,i&&(s.applicationsStale=!0),r.push({part:"list",refreshedAt:t.applications.refreshed_at})),t.policy&&s.policy===null&&(s.policy=t.policy.data,s.policyStale=!0,r.push({part:"policy",refreshedAt:t.policy.refreshed_at})),t.updates&&!s.updates.length&&a?.parts.updates!=="fresh"&&(s.cachedUpdates=t.updates.data,i&&(s.updatesStale=!0),r.push({part:"updates",refreshedAt:t.updates.refreshed_at})),r.length){let c={...a?.parts??{support:"missing",list:"missing",policy:"missing",updates:"missing"}};for(let{part:l}of r)c[l]==="missing"&&(c[l]="stale");s.refresh={parts:c,hasData:!0,refreshedAt:a?.refreshedAt??Math.min(...r.map(({refreshedAt:l})=>l)),persisted:!Object.values(c).includes("pending")}}}status(e){let t=this.record(e);return kn(t.refresh,t.supported)}setPart(e,t,i,s=!1){let a=this.record(e),r=a.refresh;if(!r)return;let c={...r,parts:{...r.parts,[t]:i},hasData:r.hasData||s};(i==="pending"||i==="fresh")&&(c.persisted=!1),kn(r,a.supported)!=="fresh"&&kn(c,a.supported)==="fresh"&&(c.refreshedAt=Date.now()),a.refresh=c}begin(e){let t=this.record(e),i=t.refresh;t.refresh={parts:{support:"pending",list:"pending",policy:"pending",updates:"pending"},hasData:i?.hasData??(t.applications!==null||t.cachedSummary!==void 0||t.policy!==null||t.cachedUpdates!==void 0),refreshedAt:i?.refreshedAt??null,persisted:!1}}stale(e){this.replaceParts(e,t=>t==="fresh"||t==="pending"?"stale":t)}stop(e){this.replaceParts(e,t=>t==="pending"?"stale":t)}staleParts(e,t){this.replaceParts(e,(i,s)=>t.includes(s)?"stale":i)}clearPersisted(e){let t=this.record(e);t.refresh?.persisted&&(t.refresh={...t.refresh,persisted:!1})}replaceParts(e,t){let i=this.record(e),s=i.refresh;if(!s)return;let a={...s.parts};for(let r of Object.keys(a))a[r]=t(a[r],r);i.refresh={...s,parts:a}}};var oi=class{constructor(e){this.host=e;this.records=new ri(()=>this.host.requestUpdate());this.applicationsOpen=!1;this.applicationContextSerial="";this.selectedApplication=null;this.applicationLoading=!1;this.applicationPending=!1;this.applicationConfirmation=null;this.applicationMessage="";this.applicationResult=null;this.applicationFailed=!1;this.policyConfirmation=null;this.applicationInfoRequest=new x;this.license=new si(this);this.updates=new ai(this);this.installation=new ni(this);S(this,["applicationsOpen","selectedApplication","applicationLoading","applicationPending","applicationConfirmation","applicationMessage","applicationResult","applicationFailed","policyConfirmation"],()=>this.host.requestUpdate())}record(e=this.host.state.selected){return this.records.record(e)}applicationStatus(e){return this.records.status(e)}get applicationSupported(){return this.record().supported}set applicationSupported(e){this.record().supported=e}get applicationSupportError(){return this.record().supportError}set applicationSupportError(e){this.record().supportError=e}get applicationSupportPending(){return this.record().supportPending}set applicationSupportPending(e){this.record().supportPending=e}get applications(){return this.record().applications}set applications(e){this.record().applications=e}get applicationsStale(){return this.record().applicationsStale}set applicationsStale(e){this.record().applicationsStale=e}get applicationListError(){return this.record().listError}set applicationListError(e){this.record().listError=e}get applicationUpdates(){return this.record().updates}set applicationUpdates(e){this.record().updates=e}get applicationUpdatesError(){return this.record().updatesError}set applicationUpdatesError(e){this.record().updatesError=e}get applicationUpdatesLoading(){return this.record().updatesLoading}set applicationUpdatesLoading(e){this.record().updatesLoading=e}get applicationUpdatesStale(){return this.record().updatesStale}set applicationUpdatesStale(e){this.record().updatesStale=e}get applicationPolicy(){return this.record().policy}set applicationPolicy(e){this.record().policy=e}get applicationPolicyStale(){return this.record().policyStale}set applicationPolicyStale(e){this.record().policyStale=e}get applicationPolicyError(){return this.record().policyError}set applicationPolicyError(e){this.record().policyError=e}summary(e){return this.record(e).cachedSummary}savedUpdates(e){return this.record(e).cachedUpdates}refresh(e){return this.records.get(e)?.refresh}clearCachedApplicationViews(e){let t=this.record(e);t.cachedSummary=void 0,t.cachedUpdates=void 0}preventsFileDrop(){return this.installation.open||this.license.open}markStale(e){this.records.stale(e);let t=this.record(e);(t.applications||t.cachedSummary)&&(t.applicationsStale=!0),t.policy!==null&&(t.policyStale=!0),(t.updates.length||t.cachedUpdates)&&(t.updatesStale=!0),this.host.capabilities.delete(e),this.host.state.selected===e&&(this.applicationsStale=this.applications!==null||t.cachedSummary!==void 0,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0)}refreshActive(e){if(!(this.host.state.selected!==e||!this.applicationsOpen)){if(this.updates.recovery){this.updates.refreshRecovery(e);return}this.refreshApplications(e)}}forget(e){this.clearCachedApplicationViews(e),this.host.capabilities.delete(e);let t=this.record(e);this.applicationContextSerial===e&&(this.applicationContextSerial="",Re(t),this.updates.recoveryRequest.cancel(),this.applicationLoading=!1,this.applicationUpdatesLoading=!1),this.records.delete(e)}prune(e){this.records.retain(e)}hydrate(e,t,i){i&&this.records.hydrate(e,t,this.applicationContextSerial===e)}dismiss(){if(this.applicationPending)return;let e=this.host.state.selected;this.updates.recoveryRequest.cancel(),e&&this.clearCachedApplicationViews(e);let t=this.records.has(e),i=this.record(e);Re(i),t?this.records.stop(e):i.refresh=void 0,this.applicationLoading=!1,this.applicationsOpen=!1,this.resetApplicationSupport(),this.applications=null,this.applicationContextSerial="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication=null,this.clearApplicationUpdates(),this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.installation.architecture="",this.installation.sdks="",this.applicationPolicy=null,this.license.selection=null,this.license.open=!1,this.license.appName="",this.license.file=null,this.license.error="",this.license.dragging=!1,this.applicationConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="",this.installation.dragging=!1,this.applicationMessage=""}disconnect(e){this.updates.recoveryRequest.cancel();for(let[t,i]of this.records)Re(i),i.refresh&&this.records.stale(t);if(e==="reconnecting")for(let t of this.records.values())t.applicationsStale=!0,t.policyStale=!0,t.updatesStale=!0;else for(let t of this.records.values())t.refresh=void 0;this.applicationsStale=this.applications!==null,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0,this.resetApplicationSupport(),this.applicationLoading=!1,this.applicationConfirmation=null,this.policyConfirmation=null,this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.updates.recovery?(this.applicationsStale=!0,this.updates.recovery={...this.updates.recovery,status:"unavailable",confirming:!1}):(!this.applicationPending||!this.updates.confirmation)&&this.clearApplicationUpdates(!0),this.installation.candidatesRequest.cancel(),this.installation.detail=null,this.installation.candidatesLoading=!1,this.installation.candidate=null,this.installation.open&&(this.installation.candidatesError="Connection lost. Reconnect to check catalog packages.")}reconnect(){if(!this.applicationsOpen||!this.host.state.selected)return;let e=this.host.state.selected,i=this.record(e).refreshRequest.start();this.records.begin(e);let s=this.ensureApplicationSupport(e),a=this.record(e).supportRequest.watch();s.then(()=>{if(!(!a()||!i())&&(this.finishApplicationSupport(e),!(this.host.state.selected!==e||this.applicationSupported!==!0))){if(this.applicationPending){this.records.stop(e);return}this.loadApplicationInfo(e),this.updates.recovery?this.updates.refreshRecovery(e):this.loadApplications(e),this.installation.open&&(this.installation.loadArchitecture(e),this.installation.loadSdks(e),this.installation.loadCandidates(e))}})}resetApplicationSupport(e=this.host.state.selected){let t=this.record(e);t.supportRequest.cancel(),t.supportPending=null,t.supported=null,t.supportError=""}async ensureApplicationSupport(e){let t=this.record(e);if(t.supported!==null)return;if(t.supportPending?.serial===e)return t.supportPending.promise;let i=t.supportRequest.start();t.supportError="";let s=Ts(this.host.connection,e).then(({apis:a,supported:r})=>{if(!i()||this.host.state.selected!==e)return;t.supported=r;let c=a!==null&&!this.host.deviceViews.data(e).apis&&!this.host.deviceViews.refresh(e,"APIs")&&!(this.host.state.deviceView==="APIs"&&this.host.state.loading==="view");a&&c&&(this.host.deviceViews.setRefresh(e,"APIs",{refreshedAt:Date.now(),stale:!1,error:""}),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),apis:a}))},a=>{i()&&this.host.state.selected===e&&(t.supportError=a.message)}).finally(()=>{i()&&(t.supportPending=null)});return t.supportPending={serial:e,promise:s},s}finishApplicationSupport(e){if(!this.record(e).refresh||this.host.state.selected!==e)return;let i=this.record(e).supported;i!==!0&&this.records.staleParts(e,["list","policy","updates"]),this.records.setPart(e,"support",i===null?"failed":"fresh",i===!1)}async openApplications(e,t=!1){if(this.applicationPending)return;this.host.loadDeviceCache(e),this.updates.recoveryRequest.cancel(),this.host.state.loading=null,this.applicationsOpen=!0,this.host.clearRestartConfirmation(),this.applicationContextSerial!==e&&(this.applicationContextSerial=e),this.selectedApplication=null,this.host.state.error="",this.applicationMessage="",this.applicationConfirmation=null,this.policyConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="";let i=this.record(e).refresh;if(!t&&i&&!i.persisted)return;this.records.clearPersisted(e);let s=this.record(e);Re(s);let a=s.refreshRequest.start();this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.records.begin(e),t&&this.applicationSupported!==!0&&this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(!a()||this.host.state.selected!==e)&&(this.finishApplicationSupport(e),this.applicationSupported===!0&&(this.loadApplicationInfo(e),await this.loadApplications(e)))}async openApplication(e,t){await this.openApplications(e),this.host.state.selected===e&&this.applicationsOpen&&!this.selectedApplication&&(this.selectedApplication=this.applications?.find(i=>i.name===t)??null)}async refreshApplications(e){if(this.applicationPending||this.host.state.selected!==e||!this.applicationsOpen)return;let t=this.record(e);Re(t);let i=t.refreshRequest.start();if(this.applicationConfirmation=null,this.policyConfirmation=null,this.updates.confirmation=null,this.applicationLoading=!0,this.applicationUpdatesLoading=!1,this.records.stale(e),this.records.begin(e),this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(!i()||this.host.state.selected!==e)){if(this.finishApplicationSupport(e),this.applicationSupported!==!0){this.applicationLoading=!1;return}this.loadApplicationInfo(e),await this.loadApplications(e)}}invalidateDeviceViews(e,t=!1){let i=this.record(e);this.host.broadcastCacheMessage({type:"device-changed",serial:e}),this.applicationResult=null,this.host.deviceViews.clearData(e),this.clearCachedApplicationViews(e),Re(i),this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.records.stale(e),this.host.capabilities.delete(e),this.host.state.selected===e&&!t&&this.host.setSelectedInterface(null)}invalidateDeviceReadData(e,t){this.host.deviceViews.clearData(e,!0,t)}async loadApplications(e){let t=this.record(e),i=t.listRequest.start(),s=this.applicationPending;t.updatesRequest.cancel(),this.applicationUpdatesLoading=!1,this.records.setPart(e,"list","pending"),this.records.setPart(e,"updates","pending"),this.applicationLoading=!0;try{let a=await this.host.deviceViews.readCached(e,"Applications",r=>Lt(this.host.connection,e,r),"list");if(i()&&this.host.state.selected===e&&(!this.applicationPending||s)){let r=this.record(e);return r.applications=a,r.cachedSummary=void 0,r.applicationsStale=!1,r.listError="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication&&(this.selectedApplication=a.find(c=>c.name===this.selectedApplication?.name)??null),this.records.setPart(e,"list","fresh",!0),this.loadAcapUpdates(e),a}}catch(a){if(i()&&this.host.state.selected===e&&(!this.applicationPending||s)){let r=this.record(e);r.applicationsStale=r.applications!==null||r.cachedSummary!==void 0,r.listError=a.message,this.selectedApplication=null,this.records.setPart(e,"list","failed"),this.records.setPart(e,"updates","stale")}}finally{i()&&(this.applicationLoading=!1)}return null}async verifyApplicationWrite(e,t,i,s=[]){this.applicationFailed=!1,this.applicationMessage="Upload accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let a=await this.loadApplications(e.serial);if(!a)return;let r=i?a.find(c=>c.name===i.package.name):null;if(i){if(!r||!Ma(r.version,i.package.version)){this.applicationFailed=!0,this.applicationMessage=`Upload accepted, but the requested version could not be verified. ${r?`The device reports ${r.nice_name||r.name} ${r.version||"unknown version"} \u2014 ${r.status||"Unknown"}.`:"The device does not report this application installed."} Refresh and review device state before trying again.`;return}this.applicationResult=r,this.applicationMessage=`${t} ${r.nice_name||r.name} ${r.version} \u2014 ${r.status||"Unknown"}.`}else{let c=a.filter(l=>!s.some(p=>p.name===l.name&&p.version===l.version));this.applicationResult=c.length===1?c[0]:null,this.applicationMessage=c.length?`Upload accepted. Device now reports: ${c.map(l=>`${l.nice_name||l.name} ${l.version||"unknown version"} \u2014 ${l.status||"Unknown"}`).join("; ")}.`:"Upload accepted. Application list refreshed; verify the uploaded package's version and status below."}}clearApplicationUpdates(e=!1){this.record().updatesRequest.cancel(),e||(this.applicationUpdates=[],this.applicationUpdatesError="",this.applicationUpdatesStale=!1),this.applicationUpdatesLoading=!1,this.updates.app=null,this.updates.expanded=!1,this.updates.confirmation=null,this.updates.recovery=null}async loadAcapUpdates(e){let t=this.record(e),i=t.updatesRequest.start();this.records.setPart(e,"updates","pending"),this.applicationUpdatesLoading=!0;try{let s=await this.host.connection.callWS("acap/catalog",{});if(s.error)throw new Error(s.error);let a=s.folder&&s.packages.length?await this.host.deviceViews.readCached(e,"Applications",r=>Os(this.host.connection,e,r),"updates"):[];if(i()&&this.host.state.selected===e){let r=a.map(c=>({...c,candidates:[...c.candidates].sort((l,p)=>Ee(l.package.version,p.package.version))}));t.updates=r,t.cachedUpdates=void 0,t.updatesStale=!1,t.updatesError="",this.records.setPart(e,"updates","fresh",!0)}}catch(s){i()&&this.host.state.selected===e&&(t.updatesError=s.message,t.updatesStale=!0,this.records.setPart(e,"updates","failed"))}finally{i()&&(this.applicationUpdatesLoading=!1)}}async loadApplicationInfo(e){let i=this.record(e).policyRequest.start();this.records.setPart(e,"policy","pending"),this.applicationPolicy===null&&(this.applicationPolicyError="Loading\u2026");try{let s=await this.host.deviceViews.readCached(e,"Applications",a=>Vs(this.host.connection,e,a),"policy");if(i()&&this.host.state.selected===e){let a=this.record(e);s!==a.policy&&(this.policyConfirmation=null),a.policy=s,a.policyStale=!1,a.policyError="",this.records.setPart(e,"policy","fresh",!0)}}catch(s){if(i()&&this.host.state.selected===e){let a=this.record(e);a.policyStale=!0,this.policyConfirmation=null,a.policyError=`Unavailable: ${s.message}`,this.records.setPart(e,"policy","failed")}}}async applyPolicy(e){let t=this.policyConfirmation;if(!(t===null||this.applicationPolicy!==t||this.applicationPolicyStale||this.applicationsStale||this.applicationSupported!==!0||this.applicationPending||this.host.state.status!=="connected")){this.record(e.serial).policyRequest.cancel(),this.records.setPart(e.serial,"policy","stale"),this.applicationPending=!0,this.policyConfirmation=null;try{await Bs(this.host.connection,e.serial,t,!t),this.applicationPolicy=!t,this.applicationPolicyStale=!1,this.applicationPolicyError="",this.records.setPart(e.serial,"policy","fresh",!0)}catch(i){this.applicationPolicy=null,this.applicationPolicyStale=!0,this.applicationPolicyError=i.message,this.records.setPart(e.serial,"policy","failed")}finally{this.host.broadcastCacheMessage({type:"device-changed",serial:e.serial}),this.applicationPending=!1}}}closeApplications(){this.applicationPending||(this.updates.recoveryRequest.cancel(),this.applicationsOpen=!1,this.updates.app=null,this.updates.expanded=!1,this.updates.confirmation=null,this.updates.recovery=null,this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.installation.architecture="",this.installation.sdks="",this.license.selection=null,this.license.open=!1,this.license.appName="",this.license.file=null,this.license.error="",this.license.dragging=!1,this.selectedApplication=null,this.applicationConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="",this.installation.dragging=!1,this.applicationMessage="")}async applyApplicationAction(e,t=this.applicationConfirmation){if(!(!t||!this.applications?.includes(t.app)||this.applicationsStale||this.applicationSupported!==!0||this.host.state.status!=="connected"||this.host.state.selected!==e.serial||this.applicationPending)){this.applicationPending=!0,this.applicationFailed=!1,this.applicationMessage=`${{start:"Starting",stop:"Stopping",restart:"Restarting",remove:"Uninstalling"}[t.action]} ${t.app.nice_name||t.app.name}\u2026`;try{await Ks(this.host.connection,e.serial,t.app,t.action),this.applicationConfirmation=null,this.applicationFailed=!1,this.applicationMessage="Application action accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let i=await this.loadApplications(e.serial);if(i){let s=i.find(c=>c.name===t.app.name),a=t.action==="stop"?"Stopped":"Running",r=t.action==="remove"?!s:s?.status===a&&s.version===t.app.version&&s.vendor===t.app.vendor;this.applicationFailed=!r,this.applicationMessage=t.action==="remove"&&r?`Uninstalled ${t.app.nice_name||t.app.name}.`:`${r?"Device reports":"Action accepted, but the expected state was not observed:"} ${s?`${s.nice_name||s.name} ${s.version||"unknown version"} \u2014 ${s.status||"Unknown"}.`:"The application is not reported installed."}`}}catch(i){this.applicationConfirmation=null,this.applicationFailed=!0,this.applicationMessage=i.message,this.applicationsStale=!0,this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1}}}};function M(n,e){return[...n].sort((t,i)=>e(t).localeCompare(e(i),void 0,{numeric:!0}))}var li=C`
  axis-button-list {
    display: block;
  }
  .button-list {
    display: grid;
    gap: var(--axis-space-2);
    list-style: none;
    margin: 0;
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
`,An=class extends HTMLElement{constructor(){super(...arguments);this.rows=[];this.listLabel="";this.eventHost=null}set eventContext(t){this.eventHost=t,this.renderList()}set items(t){this.rows=t,this.renderList()}set label(t){this.listLabel=t,this.renderList()}connectedCallback(){this.renderList()}renderList(){!this.isConnected||!this.eventHost||Ie(o`<ul class="button-list" role="list" aria-label=${this.listLabel}>
        ${this.rows}
      </ul>`,this,{host:this.eventHost})}};customElements.define("axis-button-list",An);function ct(n){if(!n||typeof n!="object"||!("status"in n)||!("versions"in n)||!Array.isArray(n.versions)||!n.versions.every(t=>typeof t=="string")||!n.status||typeof n.status!="object")return!1;let e=n.status;return typeof e.active_firmware_version=="string"&&(e.active_firmware_part===null||typeof e.active_firmware_part=="string")&&["inactive_firmware_version","pending_commit","last_upgrade_at"].every(t=>e[t]===null||typeof e[t]=="string")&&(e.is_committed===null||typeof e.is_committed=="boolean")&&(e.time_to_rollback===null||typeof e.time_to_rollback=="number")}var ci=class{constructor(e){this.context=e;this.firmwareActionRequest=new x;this.start=async(e,t)=>{let i="firmware_management",{host:s}=this.context;if(await s.showView(e,"Interfaces"),s.state.selected!==e||s.state.deviceView!=="Interfaces")return;await this.context.show(e,i,!0);let{state:a,views:r}=this.context,c=r.data(e).interfaceResults?.get(i);s.state.selected!==e||!a.detailsOpen||a.selected!==i||r.resultStatus(e,i)!=="fresh"||!ct(c)||(t==="upgrade"?c.status.is_committed!==!1&&this.openUpgrade():c.status.active_firmware_part===null?this.context.update({firmwareMessage:"Factory default needs the firmware management API, which this device does not offer.",firmwareFailed:!0}):this.context.update({firmwareConfirm:t,firmwareMessage:""}))};this.openUpgrade=()=>{this.context.update({firmwareUpgradeOpen:!0,firmwareConfirm:null,firmwareMessage:"",firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDowngrade:!1,firmwareOptionsOpen:!1,firmwareDragging:!1})};this.chooseImage=e=>{if(this.context.state.firmwarePending)return;let t=e.comparison==="older";this.context.update({firmwareImage:e.image,firmwareFile:null,firmwareFileError:"",firmwareDowngrade:t,...t?{firmwareMode:"hard"}:this.context.state.firmwareDowngrade?{firmwareMode:"none"}:{}})};this.closeUpgrade=()=>{this.context.state.firmwarePending||(this.context.update({firmwareUpgradeOpen:!1,firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareDragging:!1}),A(this.context.host.updateComplete(),()=>this.context.host.root(),".firmware-upgrade-trigger"))};this.write=async e=>{let t=this.context.state.firmwareConfirm,i=this.context.views.data(e).interfaceResults?.get("firmware_management");if(!t||this.context.state.firmwarePending||!ct(i)||t==="upgrade"&&i.status.is_committed===!1||this.context.views.resultStatus(e,"firmware_management")!=="fresh")return;let s={active_firmware_version:i.status.active_firmware_version,active_firmware_part:i.status.active_firmware_part,inactive_firmware_version:i.status.inactive_firmware_version,is_committed:i.status.is_committed,pending_commit:i.status.pending_commit,last_upgrade_at:i.status.last_upgrade_at},a=this.context.state.firmwareFile,r=this.context.state.firmwareImage,c=this.firmwareActionRequest.watch();if(t==="upgrade"&&(!r&&(!a||!a.name.toLowerCase().endsWith(".bin")||!a.size||a.size>1024*1024*1024)||!/^(default|never|[0-9]+)$/.test(this.context.state.firmwareRollback))){this.context.update({firmwareFileError:"Choose a non-empty .bin file up to 1 GiB and a valid rollback value."});return}this.context.update({firmwarePending:!0,firmwareMessage:""});try{if(t==="upgrade"&&(a||r)){let l={previous:s,factory_default_mode:this.context.state.firmwareMode,auto_commit:this.context.state.firmwareCommit,auto_rollback:this.context.state.firmwareRollback};r?await this.context.connection.upgradeCatalogFirmware(e,r,l):a&&await this.context.connection.upgradeFirmware(e,a,l)}else t!=="upgrade"&&await Ds(this.context.connection,e,t,s,this.context.state.firmwareMode==="hard"?"hard":"soft");c()&&this.context.update({firmwareMessage:"Firmware operation requested. Check the device status after it reconnects.",firmwareFailed:!1})}catch(l){c()&&this.context.update({firmwareMessage:l.message,firmwareFailed:!0})}finally{this.context.host.invalidate(e,!0),this.context.views.invalidateResult(e,"firmware_management"),this.context.update({firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwarePending:!1,firmwareUpgradeOpen:!1,firmwareDragging:!1}),await this.context.read(e,"firmware_management"),t==="upgrade"&&A(this.context.host.updateComplete(),()=>this.context.host.root(),".firmware-upgrade-trigger")}}}discard(){return this.firmwareActionRequest.cancel(),{firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMessage:""}}selectFile(e){if(!e||e.length===0||this.context.state.firmwarePending)return;let t=e[0];if(e.length!==1||!t.name.toLowerCase().endsWith(".bin")||t.size===0||t.size>1024*1024*1024){this.context.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Choose one non-empty .bin file up to 1 GiB."});return}this.context.update({firmwareFile:t,firmwareImage:null,firmwareFileError:"",firmwareDowngrade:!1,...this.context.state.firmwareDowngrade?{firmwareMode:"none"}:{}})}};var il="[redacted]",nl=200;function sl(n,e){return e==null?"":n==="texts"&&Array.isArray(e)?e.join(", "):n==="json"?JSON.stringify(e,null,2):String(e)}function Ja(n,e){let t={};for(let{name:i,kind:s}of n.values){let[,...a]=i.split(".");if(!a.length&&!Array.isArray(e))continue;let r=a.reduce((c,l)=>c&&typeof c=="object"?c[l]:void 0,e);t[i]=sl(s,r)}return t}var di=class{constructor(e){this.context=e;this.known={};this.search="";this.method=null;this.typed={};this.current=null;this.several={};this.chosen="";this.reading=!1;this.readError="";this.confirming=!1;this.running=!1;this.error="";this.reply=null;this.following="";this.followed=[];this.sequence=0;this.request=new x;this.currentRequest=new x;this.open=(e,t)=>{this.reset(),this.method=t,t.current&&this.readCurrent(e)};this.close=()=>{if(this.writing)return;let e=this.method?.name;this.reset(),A(this.context.host.updateComplete(),this.context.host.root,{selector:"axis-button[data-interface-method]",attribute:"data-interface-method",value:e,fallback:"axis-dialog.interface-details axis-button"})};this.choose=e=>{this.chosen=e,this.typed={},this.confirming=!1,this.showCurrent()};this.submit=e=>{this.running||!this.method||(this.error="",this.reply=null,this.method.kind==="change"?this.confirming=!0:this.method.kind==="follow"?this.follow(e):this.call(e))};this.stop=()=>{this.following&&this.context.connection.stopEvents(),this.following=""};S(this,["known","search","method","typed","current","several","chosen","reading","readError","confirming","running","error","reply","following","followed"],()=>e.host.requestUpdate())}get writing(){return this.running&&this.method?.kind==="change"}async describe(e){if(!this.known[e])try{let t=await xs(this.context.connection,e);this.known={...this.known,[e]:t}}catch{}}reset(){this.request.cancel(),this.currentRequest.cancel(),this.stop(),this.method=null,this.typed={},this.current=null,this.several={},this.chosen="",this.reading=!1,this.readError="",this.confirming=!1,this.running=!1,this.error="",this.reply=null,this.followed=[]}hidden(e){return this.current?.[e]===il}text(e){return this.typed[e]??(this.hidden(e)?"":this.current?.[e]??"")}type(e,t){this.typed={...this.typed,[e]:t},this.confirming=!1}showCurrent(){let{method:e,several:t,chosen:i}=this;this.current=e&&Object.hasOwn(t,i)?Ja(e,t[i]):null}get values(){let{typed:e,method:t,chosen:i}=this,s=t?.chosen_by&&i?{[t.chosen_by]:i}:{},a=Object.entries(e).filter(([r,c])=>c!==(this.hidden(r)?"":this.current?.[r]??""));return{...s,...Object.fromEntries(a)}}async call(e){let{method:t}=this,i=this.context.state.selected;if(!t||!i||this.running)return;let s=this.request.start(),a=t.kind==="change";this.confirming=!1,this.running=!0;try{let r=await Qi(this.context.connection,e,{interface:i,method:t.name,values:this.values},a);s()&&(this.reply={value:r},t.current&&(this.typed={}))}catch(r){s()&&(this.error=r.message)}finally{s()&&(this.running=!1)}a&&(this.context.read(e,i),s()&&t.current&&await this.readCurrent(e))}async readCurrent(e){let{method:t}=this,i=this.context.state.selected;if(!t?.current||!i)return;let s=this.currentRequest.start();this.reading=!0,this.readError="";try{let a=await Qi(this.context.connection,e,{interface:i,method:t.current,values:{}},!1);if(!s())return;t.chosen_by?(this.several=a??{},this.showCurrent()):this.current=Ja(t,a)}catch(a){s()&&(this.readError=a.message)}finally{s()&&(this.reading=!1)}}follow(e){let{method:t}=this,i=this.context.state.selected;!t||!i||(this.followed=[],this.following="connecting",this.context.connection.startEvents(e,{onReady:()=>{this.following="live"},onEvent:s=>{this.followed=[{sequence:++this.sequence,received:Date.now(),item:s},...this.followed].slice(0,nl)},onError:s=>{this.following="",this.error=s}},{interface:i,method:t.name,values:this.values}))}interrupted(){this.following&&(this.following="",this.error="Connection lost. Follow again once reconnected.")}};function _n(n){if(!n||typeof n!="object"||!("0"in n))return null;let e=n[0];return!e||typeof e!="object"||!("enabled"in e)||!("friendly_name"in e)||typeof e.enabled!="boolean"||typeof e.friendly_name!="string"?null:{enabled:e.enabled,friendly_name:e.friendly_name}}var pi=class{constructor(e){this.context=e;this.mdnsScanRequest=new x;this.cancel=()=>{let e=this.context.state.mdnsEdit,t=e&&e.values.enabled!==e.previous.enabled?"enabled":"friendly_name";this.context.update({mdnsEdit:null,mdnsMessage:""}),A(this.context.host.updateComplete(),()=>this.context.host.root(),`[data-mdns-field="${t}"]`)}}discard(){return this.mdnsScanRequest.cancel(),{mdnsEdit:null,mdnsMessage:"",mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null}}change(e,t,i){let s=this.context.state.mdnsEdit?.serial===e?this.context.state.mdnsEdit:null,a=s?.previous??{...t},r={...s?.values??a,[i.field]:i.value};this.context.update({mdnsEdit:r.enabled===a.enabled&&r.friendly_name===a.friendly_name?null:{serial:e,previous:a,values:r,conflict:!1},mdnsMessage:""})}async save(e){let t=this.context.state.mdnsEdit,i="device_configuration.mdnssd";if(!(!t||t.conflict||t.values[e]===t.previous[e]||this.context.state.mdnsPending)){if(this.context.views.resultStatus(t.serial,i)!=="fresh"){this.context.update({mdnsMessage:"Refresh mDNS-SD settings before saving.",mdnsFailed:!0});return}this.context.update({mdnsPending:!0,mdnsMessage:""});try{await Rs(this.context.connection,t.serial,e,t.previous,t.values[e]),this.context.state.mdnsEdit===t&&this.context.update({mdnsMessage:"mDNS-SD change accepted.",mdnsFailed:!1})}catch(s){this.context.state.mdnsEdit===t&&this.context.update({mdnsMessage:s.message,mdnsFailed:!0})}finally{if(this.context.views.invalidateResult(t.serial,i),await this.context.read(t.serial,i),this.context.state.mdnsEdit===t){let s=e==="enabled"?"friendly_name":"enabled",a=t.values[s]!==t.previous[s],r=_n(this.context.views.data(t.serial).interfaceResults?.get(i));a?r&&this.context.views.resultStatus(t.serial,i)==="fresh"&&r[s]===t.previous[s]?this.context.update({mdnsEdit:{serial:t.serial,previous:{...r},values:{...r,[s]:t.values[s]},conflict:!1}}):this.context.update({mdnsEdit:{...t,values:r?{...r,[s]:t.values[s]}:t.values,conflict:!0},mdnsMessage:`${this.context.state.mdnsFailed?`${this.context.state.mdnsMessage} `:""}Another unsaved change needs review. Discard it and review the current settings before editing again.`,mdnsFailed:!0}):this.context.update({mdnsEdit:null})}this.context.update({mdnsPending:!1}),A(this.context.host.updateComplete(),()=>this.context.host.root(),`[data-mdns-field="${e}"]`,{onlyIfLost:!0})}}}async scan(e){let t=Number(this.context.state.mdnsScanSeconds);if(this.context.state.mdnsScanPending||!this.context.state.mdnsScanConfirming||!/^\d+$/.test(this.context.state.mdnsScanSeconds)||!Number.isInteger(t)||t<1||t>15)return;let i=this.context.state.mdnsScanServices.split(",").map(a=>a.trim()).filter(Boolean),s=this.mdnsScanRequest.start();this.context.update({mdnsScanPending:!0,mdnsScanSerial:e,mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null});try{let a=await ks(this.context.connection,e,i,t);s()&&this.context.update({mdnsScanResults:a})}catch(a){s()&&this.context.update({mdnsScanError:a.message})}finally{this.context.update({mdnsScanPending:!1,mdnsScanSerial:null})}}};function dt(n){return String(Number(n.toFixed(2)))}var ui=class{constructor(e){this.context=e}discard(){return{pirEdit:null,pirMessage:""}}edit(e,t,i){this.context.update({pirEdit:{serial:e,id:t,previous:i,value:dt(i)},pirMessage:""}),A(this.context.host.updateComplete(),()=>this.context.host.root(),"[data-pir-slider]")}cancel(){let e=this.context.state.pirEdit?.id;this.context.update({pirEdit:null,pirMessage:""}),this.focusEdit(e)}focusEdit(e,t=!1){A(this.context.host.updateComplete(),()=>this.context.host.root(),{selector:"[data-pir-edit]",attribute:"data-pir-edit",value:e},{onlyIfLost:t})}change(e,t=!1){let i=this.context.state.pirEdit;i&&this.context.update({pirEdit:{...i,value:e},pirMessage:t?"Sensitivity rounded to two decimal places.":"",pirFailed:!1})}async save(){let e=this.context.state.pirEdit;if(!e||this.context.state.pirPending)return;let t=Number(e.value);if(!e.value.trim()||!Number.isFinite(t)||t<0||t>1){this.context.update({pirMessage:"Enter a sensitivity from 0 to 1.",pirFailed:!0});return}if(this.context.views.resultStatus(e.serial,"pir_sensor_configuration")!=="fresh"){this.context.update({pirMessage:"Refresh the sensor before saving.",pirFailed:!0});return}this.context.update({pirPending:!0,pirMessage:""});try{await Ls(this.context.connection,e.serial,Number(e.id),e.previous,t),this.context.state.pirEdit===e&&this.context.update({pirEdit:null,pirMessage:"Sensitivity change accepted. The device may round the value.",pirFailed:!1})}catch(i){this.context.state.pirEdit===e&&this.context.update({pirEdit:null,pirMessage:i.message,pirFailed:!0})}finally{this.context.views.invalidateResult(e.serial,"pir_sensor_configuration"),await this.context.read(e.serial,"pir_sensor_configuration"),this.context.update({pirPending:!1}),this.focusEdit(e.id,!0)}}};var Pn="siren_and_light",Dn={pattern:"",intensity:"",duration:"",priority:""},Q=n=>!!n&&typeof n=="object"&&!Array.isArray(n),pt=n=>typeof n=="number"&&Number.isFinite(n)?n:null,al=n=>Array.isArray(n)?n.filter(e=>pt(e)!==null):[];function En(n){return Q(n)?{possible:al(n.possible),default:pt(n.default)}:{possible:[],default:null}}function Ya(n){if(!Q(n)||!Q(n.capabilities)||!Q(n.profiles)||!Array.isArray(n.status))return null;let{capabilities:e}=n,t=String(e.poe_class??""),i=Q(e.patterns)?e.patterns:{},s=(Array.isArray(i.siren)?i.siren:[]).filter(Q).filter(c=>typeof c.name=="string").map(c=>{let l=Q(c.intensity)?En(c.intensity[t]):En(null),p=En(c.priority);return{name:c.name,intensities:l.possible,defaultIntensity:l.default,priorities:p.possible,defaultPriority:p.default}}),a=Object.entries(n.profiles).filter(([,c])=>Q(c)).map(([c,l])=>{let p=l;return{name:c,description:typeof p.description=="string"?p.description:"",functions:Q(p.signals)?Object.keys(p.signals):[]}}),r=n.status.filter(Q).flatMap(c=>{let l=Q(c.signal)?c.signal:{};return typeof c.function!="string"||typeof c.id!="number"&&typeof c.id!="string"||typeof l.pattern!="string"?[]:[{function:c.function,id:c.id,pattern:l.pattern,intensity:pt(l.intensity),priority:pt(l.priority),durationLeft:pt(c.duration_left),profile:typeof c.profile=="string"?c.profile:null}]});return{patterns:s,profiles:a,status:r}}function rl(n){return n.pattern?n.duration.trim()&&!/^\d+$/.test(n.duration.trim())?"Enter the duration as whole seconds, or leave it empty.":{pattern:n.pattern,...n.intensity?{intensity:Number(n.intensity)}:{},...n.duration.trim()?{duration:Number(n.duration.trim())}:{},...n.priority?{priority:Number(n.priority)}:{}}:"Choose a pattern."}var hi=class{constructor(e){this.context=e;this.start=e=>{let t=rl(this.context.state.sirenDraft);return typeof t=="string"?(this.context.update({sirenMessage:t,sirenFailed:!0}),Promise.resolve()):this.write(e,"Started",()=>en(this.context.connection,e,t))};this.startProfile=(e,t)=>this.write(e,`Started profile ${t}`,()=>en(this.context.connection,e,{profile:t}));this.stop=(e,t,i)=>this.write(e,i,()=>As(this.context.connection,e,t))}discard(){return{sirenDraft:Dn,sirenMessage:"",sirenFailed:!1}}change(e,t){let i={...this.context.state.sirenDraft,[e]:t};e==="pattern"&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenDraft:i,sirenMessage:"",sirenFailed:!1})}async write(e,t,i){if(!this.context.state.sirenPending){if(this.context.views.resultStatus(e,Pn)!=="fresh"){this.context.update({sirenMessage:"Refresh the status before starting or stopping.",sirenFailed:!0});return}this.context.update({sirenPending:!0,sirenMessage:""});try{await i(),this.context.update({sirenMessage:`${t}.`,sirenFailed:!1})}catch(s){this.context.update({sirenMessage:s.message,sirenFailed:!0})}finally{this.context.views.invalidateResult(e,Pn),await this.context.read(e,Pn),this.context.update({sirenPending:!1})}}}};var Ln="device_configuration.siren_and_light",mi={name:"",description:"",resumeOnStartup:!1},ut={profile:"",function:"",pattern:"",intensity:"",priority:""},Rn={function:"",pattern:"",intensity:"",priority:"",duration:""},ee=n=>!!n&&typeof n=="object"&&!Array.isArray(n),ye=n=>typeof n=="number"&&Number.isFinite(n)?n:null,Xa=n=>Array.isArray(n)?n.filter(e=>ye(e)!==null):[],he=n=>typeof n=="string"?n:null,fi=n=>ee(n)?Object.values(n).filter(ee):[];function ol(n,e){let t=e&&Array.isArray(n.intensities_limited);return{name:n.name,intensities:Xa(t?n.intensities_limited:n.intensities),defaultIntensity:ye(t?n.default_intensity_limited:n.default_intensity),priorities:Xa(n.priorities),defaultPriority:ye(n.default_priority)}}function ll(n){let e=he(n.id),t=he(n.pattern);return e===null||t===null?[]:[{id:e,pattern:t,beamShape:he(n.beam_shape),intensity:ye(n.intensity),priority:ye(n.priority),durationLeft:ye(n.duration_left),profile:he(n.profile)}]}function Za(n){let e=ee(n)?n[0]:null;if(!ee(e)||!ee(e.functions)||!ee(e.profiles))return null;let t=fi(e.functions).filter(a=>typeof a.name=="string").map(a=>{let r=![void 0,null,"FULL"].includes(a.power_mode),c=ee(a.beam_shape)?a.beam_shape:null;return{name:a.name,functionClass:he(a.function_class)??"",limitedPower:r,healthCheck:a.health_check_supported===!0,beamShape:c?{current:he(c.default),shapes:Array.isArray(c.shapes)?c.shapes.filter(l=>typeof l=="string"):[]}:null,patterns:fi(a.patterns).filter(l=>typeof l.name=="string").map(l=>ol(l,r)),tasks:fi(a.tasks).flatMap(ll)}}),i=fi(e.profiles).filter(a=>typeof a.name=="string").map(a=>({name:a.name,description:he(a.description)??"",functions:Object.entries(ee(a.functions)?a.functions:{}).map(([r,c])=>{let l=ee(c)?c:{};return{function:r,pattern:he(l.pattern)??"",intensity:ye(l.intensity),priority:ye(l.priority),beamShape:he(l.beam_shape_override)}}),resumeOnStartup:a.resume_on_startup===!0})),s=ee(e.maintenance_mode)?e.maintenance_mode:{};return{functions:t,profiles:i,maintenance:{supported:s.supported===!0,running:s.running===!0}}}function cl(n){if(!n.function||!n.pattern)return"Choose a function and pattern.";let e=n.duration.trim();if(e&&!/^[1-9]\d*$/.test(e))return"Enter the duration as whole seconds, or leave it empty.";let t={...n.intensity?{intensity:Number(n.intensity)}:{},...n.priority?{priority:Number(n.priority)}:{},...e?{duration:{unit:"SECONDS",value:Number(e)}}:{}};return{action:"start-pattern",function:n.function,pattern:n.pattern,...Object.keys(t).length?{settings:t}:{}}}function dl(n){let e=n.name.trim();if(!e)return"Enter a profile name.";let t=n.description.trim();return{action:"add-profile",profile:e,...t?{description:t}:{},resume_on_startup:n.resumeOnStartup}}function pl(n){if(!n.function||!n.pattern)return"Choose a function and pattern.";let e={...n.intensity?{intensity:Number(n.intensity)}:{},...n.priority?{priority:Number(n.priority)}:{}};return{action:"add-profile-function",profile:n.profile,function:n.function,pattern:n.pattern,...Object.keys(e).length?{settings:e}:{}}}function ul(n,e){return ee(e)&&"healthy"in e?e.healthy?`${n}: healthy.`:`${n}: the function reports a problem.`:`${n}.`}var gi=class{constructor(e){this.context=e;this.addProfile=async e=>{let t=this.context.state.sirenConfigProfileDraft,i=dl(t);if(typeof i=="string"){this.context.update({sirenConfigMessage:i,sirenConfigFailed:!0});return}await this.send(e,i,`Added profile ${t.name.trim()}`),this.context.state.sirenConfigFailed||this.context.update({sirenConfigProfileDraft:mi})};this.addProfileFunction=async e=>{let t=this.context.state.sirenConfigFunctionDraft,i=pl(t);if(typeof i=="string"){this.context.update({sirenConfigMessage:i,sirenConfigFailed:!0});return}await this.send(e,i,`Added ${t.function} to profile ${t.profile}`),this.context.state.sirenConfigFailed||this.context.update({sirenConfigFunctionDraft:ut})};this.start=e=>{let t=cl(this.context.state.sirenConfigDraft);return typeof t=="string"?(this.context.update({sirenConfigMessage:t,sirenConfigFailed:!0}),Promise.resolve()):this.send(e,t,"Started")};this.send=async(e,t,i)=>{if(!this.context.state.sirenConfigPending){if(this.context.views.resultStatus(e,Ln)!=="fresh"){this.context.update({sirenConfigMessage:"Refresh the configuration before changing it.",sirenConfigFailed:!0});return}this.context.update({sirenConfigPending:!0,sirenConfigMessage:""});try{let s=await _s(this.context.connection,e,t);this.context.update({sirenConfigMessage:ul(i,s),sirenConfigFailed:!1})}catch(s){this.context.update({sirenConfigMessage:s.message,sirenConfigFailed:!0})}finally{this.context.views.invalidateResult(e,Ln),await this.context.read(e,Ln),this.context.update({sirenConfigPending:!1,sirenConfigSetting:null,sirenConfigRemoving:null})}}}}discard(){return{sirenConfigDraft:Rn,sirenConfigSetting:null,sirenConfigProfileDraft:mi,sirenConfigFunctionDraft:ut,sirenConfigRemoving:null,sirenConfigMessage:"",sirenConfigFailed:!1}}change(e,t){let i={...this.context.state.sirenConfigDraft,[e]:t};e==="function"&&Object.assign(i,{pattern:""}),(e==="function"||e==="pattern")&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenConfigDraft:i,sirenConfigMessage:"",sirenConfigFailed:!1})}edit(e,t){this.context.update({sirenConfigSetting:{key:e,value:t},sirenConfigMessage:"",sirenConfigFailed:!1})}value(e,t){let i=this.context.state.sirenConfigSetting;return i?.key===e?i.value:t}changeProfile(e,t){this.context.update({sirenConfigProfileDraft:{...this.context.state.sirenConfigProfileDraft,[e]:t},sirenConfigMessage:"",sirenConfigFailed:!1})}openFunctionForm(e){this.context.update({sirenConfigFunctionDraft:{...ut,profile:e},sirenConfigMessage:"",sirenConfigFailed:!1})}changeFunction(e,t){let i={...this.context.state.sirenConfigFunctionDraft,[e]:t};e==="function"&&Object.assign(i,{pattern:""}),(e==="function"||e==="pattern")&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenConfigFunctionDraft:i,sirenConfigMessage:"",sirenConfigFailed:!1})}confirmRemove(e){this.context.update({sirenConfigRemoving:e,sirenConfigMessage:"",sirenConfigFailed:!1})}};var ht=[{key:"direction",label:"Direction",options:["input","output"]},{key:"usage",label:"Usage"},{key:"input_name",label:"Input name"},{key:"input_trigger",label:"Input trigger condition",options:["open","closed"]},{key:"output_name",label:"Output name"},{key:"output_active",label:"Active output condition",options:["open","closed"]},{key:"output_button",label:"Output button",options:["none","pulse","actinact"]},{key:"output_delay_time",label:"Output delay (seconds)",integer:!0},{key:"output_mode",label:"Output mode",options:["monostable","bistable"]},{key:"output_pulse_time",label:"Output pulse time",integer:!0}],Fn=[{key:"name",label:"Name"},{key:"usage",label:"Usage"},{key:"direction",label:"Direction",options:["input","output"]},{key:"normal_state",label:"Normal circuit state",options:["open","closed"]}];function wi(n){return Object.fromEntries(Object.entries(n.values).filter(([e,t])=>t!==n.previous[e]))}function Mn(n){return Object.entries(wi(n)).every(([e,t])=>{let i=(n.managedPrevious?Fn:ht).find(s=>s.key===e);return!!i&&Object.hasOwn(n.previous,e)&&(n.configurable||e!=="direction"&&(n.managedPrevious||e!=="usage"))&&(!i.options||i.options.includes(t))&&(!("integer"in i)||!i.integer||/^-?\d+$/.test(t))})}var vi=class{constructor(e){this.context=e;this.portActionRequest=new x}discard(){return this.portActionRequest.cancel(),{portEdit:null,portMessage:""}}edit(e,t,i,s,a){this.context.update({portEdit:{serial:e,id:t,configurable:i,previous:{...s},values:{...s},managedPrevious:a},portMessage:""}),A(this.context.host.updateComplete(),()=>this.context.host.root(),"[data-port-form] :is(select, input)")}cancel(){let e=this.context.state.portEdit?.id;this.context.update({portEdit:null,portMessage:""}),this.focusEdit(e)}focusEdit(e,t=!1){A(this.context.host.updateComplete(),()=>this.context.host.root(),{selector:"[data-port-edit]",attribute:"data-port-edit",value:e},{onlyIfLost:t})}change(e,t){let i=this.context.state.portEdit;i&&this.context.update({portEdit:{...i,values:{...i.values,[e]:t}},portMessage:"",portFailed:!1})}async save(){let e=this.context.state.portEdit;if(!e||this.context.state.portPending)return;let t=wi(e);if(!Object.keys(t).length||!Mn(e)){this.context.update({portMessage:"Enter valid port settings.",portFailed:!0});return}let i=e.managedPrevious?"io_port_management":"port_cgi";if(this.context.views.resultStatus(e.serial,i)!=="fresh"){this.context.update({portMessage:"Refresh the port before saving.",portFailed:!0});return}this.context.update({portPending:!0,portMessage:""});try{e.managedPrevious?await tn(this.context.connection,e.serial,e.id,e.managedPrevious,t):await Fs(this.context.connection,e.serial,e.id,e.previous,e.configurable,t),this.context.state.portEdit===e&&this.context.update({portEdit:null,portMessage:"Port configuration change accepted.",portFailed:!1})}catch(s){this.context.state.portEdit===e&&this.context.update({portEdit:null,portMessage:s.message,portFailed:!0})}finally{this.context.views.invalidateResult(e.serial,i),await this.context.read(e.serial,i),this.context.update({portPending:!1}),this.focusEdit(e.id,!0)}}async toggle(e,t,i){if(this.context.state.portPending||this.context.state.portEdit||this.context.views.resultStatus(e,"port_cgi")!=="fresh"||this.context.views.data(e).portStates?.[t]!==i)return;let s=this.portActionRequest.start();this.context.update({portPending:!0,portMessage:""});try{await Is(this.context.connection,e,t,i),s()&&this.context.update({portMessage:"Output change accepted.",portFailed:!1})}catch(a){s()&&this.context.update({portMessage:a.message,portFailed:!0})}finally{this.context.views.invalidateResult(e,"port_cgi"),await this.context.read(e,"port_cgi"),this.context.update({portPending:!1})}}async toggleManaged(e,t,i){if(this.context.state.portPending||this.context.state.portEdit||this.context.views.resultStatus(e,"io_port_management")!=="fresh"||i.readonly||i.direction!=="output"||!["open","closed"].includes(i.state)||!["open","closed"].includes(i.normal_state))return;let s=this.portActionRequest.start();this.context.update({portPending:!0,portMessage:""});try{await tn(this.context.connection,e,t,i,{state:i.state==="open"?"closed":"open"}),s()&&this.context.update({portMessage:"Output change accepted.",portFailed:!1})}catch(a){s()&&this.context.update({portMessage:a.message,portFailed:!0})}finally{this.context.views.invalidateResult(e,"io_port_management"),await this.context.read(e,"io_port_management"),this.context.update({portPending:!1})}}};function yi(n){return n==="applications"?"Applications":n==="api_discovery"?"APIs":n==="basic_device_info"?"Health":null}function $e(n){return n==="mdnssd"?"mDNS-SD":n.split(/[-_.]+/).filter(Boolean).map(e=>e==="and"?e:Wt(e)).join(" ")||n}function He(n,e){if(n==="basic_device_info")return{title:"Basic Device Info",description:"Device information",source:"CGI"};if(n==="device_configuration.basic_device_info")return{title:"Basic Device Info configuration",description:"Anonymous access (read-only)",source:"Device Configuration"};if(n==="device_configuration.mdnssd")return{title:"mDNS-SD",source:"Device Configuration"};if(n==="device_configuration.siren_and_light")return{title:"Siren and light configuration",source:"Device Configuration"};if(n==="device_configuration")return{title:"Device Configuration APIs"};if(e||n.startsWith("device_configuration.")){let t=e||n.slice(21);return{title:$e(t)||n,source:"Device Configuration"}}return{title:n}}function Qa(n){let e=He(n.name,n.configuration_api_id),t=n.configuration_api_id||n.api_id,i=n.api_version?`v${n.api_version}`:"";return[e.description,e.source,[t,i].filter(Boolean).join(" ")].filter(Boolean).join(" \xB7 ")}function er(n){let e=He(n.name,n.configuration_api_id),t=n.configuration_api_id||n.api_id,i=n.api_version?`v${n.api_version}`:"",s=t?[t,i].filter(Boolean).join(" "):["No API reported",i].filter(Boolean).join(" \xB7 "),a=n.items===null||n.items===void 0?"items unknown":`${n.items} ${n.items===1?"item":"items"}`,r=n.name==="firmware_management"&&!n.supported?"Legacy upgrades available; modern firmware controls are not advertised.":[e.description,e.source,s,a].filter(Boolean).join(" \xB7 "),c=n.availability==="unknown",l=[];return c&&l.push({state:"unknown",text:n.discovery_error==="authentication"?"Availability unknown; authentication required":n.discovery_error==="permission"?"Availability unknown; discovery permission denied":"Availability unknown"}),l.push(n.initialized?{state:"yes",text:"Initialized"}:{state:"no",text:"Not initialized"},c?{state:"unknown",text:"Advertisement unknown"}:n.listed?{state:"yes",text:"Advertised"}:{state:"no",text:"Not advertised"},n.probe_attempted?n.probe_succeeded?{state:"yes",text:"Probe succeeded"}:{state:"failed",text:"Probe failed"}:{state:"no",text:"Not probed"}),{identity:r,facts:l}}var bi=class{constructor(e,t,i,s=()=>[]){this.connection=e;this.views=t;this.host=i;this.firmwareMatches=s;this.configurationResourceRequest=new x;this.state={selected:null,detailsOpen:!1,eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,showDiscoveryApis:!0,showConfigurationApis:!0,apiSearch:"",interfaceSearch:"",configurationSearch:"",configurationResource:null,restartConfirming:!1,restartPending:!1,restartMessage:"",restartFailed:!1,mdnsEdit:null,mdnsPending:!1,mdnsMessage:"",mdnsFailed:!1,mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanPending:!1,mdnsScanSerial:null,mdnsScanError:"",mdnsScanResults:null,pirEdit:null,pirPending:!1,pirMessage:"",pirFailed:!1,portEdit:null,portPending:!1,portMessage:"",portFailed:!1,sirenDraft:Dn,sirenPending:!1,sirenMessage:"",sirenFailed:!1,sirenConfigDraft:Rn,sirenConfigSetting:null,sirenConfigProfileDraft:mi,sirenConfigFunctionDraft:ut,sirenConfigRemoving:null,sirenConfigPending:!1,sirenConfigMessage:"",sirenConfigFailed:!1,firmwarePending:!1,firmwareConfirm:null,firmwareMessage:"",firmwareFailed:!1,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDowngrade:!1,firmwareOptionsOpen:!1};this.openEvent=e=>{this.update({eventTopic:e})};this.closeEvent=()=>{let e=this.state.eventTopic;this.update({eventTopic:null}),A(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-event-topic]",attribute:"data-event-topic",value:e,fallback:"axis-dialog.interface-details axis-button"})};this.openConfigurationApi=e=>{this.configurationResourceRequest.cancel(),this.update({configurationApi:e,configurationResource:null})};this.openConfigurationApiFromPage=e=>{this.openConfigurationApi(e),this.update({configurationApiPage:!0})};this.closeConfigurationApi=()=>{let e=this.state.configurationApi,t=this.state.configurationApiPage;this.configurationResourceRequest.cancel(),this.update({configurationApi:null,configurationApiPage:!1,configurationResource:null}),A(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-configuration-api]",attribute:"data-configuration-api",value:e,fallback:t?".api-source-filters input":"axis-dialog.interface-details axis-button"})};this.show=async(e,t,i=!1)=>{let s=yi(t);if(s){let c=s==="Applications"?this.host.openApplications(e):this.host.showView(e,s,i);return A(this.host.updateComplete(),()=>this.host.root(),".device-dialog .view-tabs axis-button.active"),c}let a=i||this.state.detailsOpen&&this.state.selected===t;this.host.state.selected=e,this.host.state.deviceView=this.host.state.deviceView==="APIs"?"APIs":"Interfaces",this.update({selected:t,detailsOpen:!0}),this.methods.describe(t);let r=this.readKey(t);if(!(!a&&this.views.pending(e,r))){if(!a&&(this.views.data(e).interfaceResults?.has(t)||this.views.resultRefresh(e,t)?.error)){this.host.state.error="";return}this.host.state.error="",await this.read(e,t)}};this.close=()=>{let e=this.state.selected;this.hide(),A(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-interface]",attribute:"data-interface",value:e})};this.restart=async e=>{if(!(this.state.restartPending||!this.state.restartConfirming)){this.update({restartPending:!0,restartMessage:""}),this.host.state.loading=null;try{await Ps(this.connection,e.serial),this.update({restartMessage:"Restart requested.",restartFailed:!1})}catch(t){this.update({restartMessage:t.message,restartFailed:!0})}finally{this.host.invalidate(e.serial),this.update({selected:null,restartConfirming:!1,restartPending:!1})}}};S(this,["state"],()=>i.requestUpdate()),this.mdns=new pi(this),this.pir=new ui(this),this.ports=new vi(this),this.siren=new hi(this),this.sirenConfig=new gi(this),this.firmware=new ci(this),this.methods=new di(this)}update(e){let t={};(e.detailsOpen===!1||"selected"in e&&e.selected!==this.state.selected)&&(this.configurationResourceRequest.cancel(),this.methods.reset(),this.methods.search="",t={eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,configurationSearch:"",configurationResource:null,...this.mdns.discard(),...this.pir.discard(),...this.ports.discard(),...this.siren.discard(),...this.sirenConfig.discard(),...this.firmware.discard()}),this.state={...this.state,...t,...e},this.host.syncLoading()}readKey(e){return`interface:${e}`}hide(){this.update({detailsOpen:!1})}reset(){this.update({selected:null,detailsOpen:!1,restartConfirming:!1,restartMessage:"",apiSearch:"",interfaceSearch:""})}syncDialog(e){let t=!!(e&&this.state.detailsOpen&&this.state.selected&&(this.host.state.deviceView==="Interfaces"||this.host.state.deviceView==="APIs"));this.host.root().querySelector("axis-dialog.interface-details")?.syncOpen(t),this.host.root().querySelector("axis-dialog.interface-method")?.syncOpen(t&&this.methods.method!==null),this.host.root().querySelector("axis-dialog.event-instance-details")?.syncOpen(t&&this.state.selected==="event_instances"&&this.state.eventTopic!==null),this.host.root().querySelector("axis-dialog.configuration-api-details")?.syncOpen(!!(e&&this.state.configurationApi!==null&&(t&&this.state.selected==="device_configuration"||this.host.state.deviceView==="APIs"&&this.state.configurationApiPage))),this.host.root().querySelector("axis-dialog.firmware-upgrade")?.syncOpen(t&&this.state.selected==="firmware_management"&&this.state.firmwareUpgradeOpen)}refreshConfigurationCatalog(e){return this.read(e,"device_configuration")}async readConfigurationResource(e,t,i,s){let a=this.configurationResourceRequest.start();this.update({configurationResource:{kind:s,pending:!0}});try{let r=await Ss(this.connection,e,t,i,s);a()&&this.update({configurationResource:{kind:s,pending:!1,result:r}})}catch(r){a()&&this.update({configurationResource:{kind:s,pending:!1,error:r.message}})}}async read(e,t){let i,s="";await this.views.read(e,this.readKey(t),async()=>{let a=t==="firmware_management"?await Es(this.connection,e):await $s(this.connection,e,t);if(t==="port_cgi"&&a!==null&&typeof a=="object"&&!Array.isArray(a)&&Object.values(a).some(r=>r!==null&&typeof r=="object"&&"direction"in r&&r.direction==="output"))try{let r=await Ms(this.connection,e);if(r===null||typeof r!="object"||Array.isArray(r)||Object.values(r).some(c=>typeof c!="boolean"))throw new Error("Invalid output state response.");i=r}catch(r){s=r.message}else t==="port_cgi"&&(i={});return a},a=>{let r=new Map(this.views.data(e).interfaceResults);r.set(t,a),this.views.setData(e,{...this.views.data(e),interfaceResults:r,...t==="port_cgi"?{portStates:i,portStateError:s}:{}})},()=>this.host.exists(e))}};function te(n){let e=n.indexOf("tnsaxis:"),t=n.indexOf("tns1:"),i=r=>r.replace(/\b(?:tnsaxis|tns1):/g,"").replace(/([A-Z]+)([A-Z][a-z])/g,"$1 $2").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/\//g," ").replace(/\s+/g," ").trim(),s=i(e>=0?n.slice(e+8):t>=0?n.slice(t+5):n),a=e>=0&&t>=0?i(n.slice(t+5,e>t?e:void 0)):"";return{title:s||n,subtitle:a}}function nr(n,e,t,i,s,a){if(!n||typeof n!="object"||Array.isArray(n))return o`<pre>${JSON.stringify(n,null,2)}</pre>`;let r=Object.entries(n);if(!r.length)return o`<p>No event instances reported.</p>`;let c=r.filter(([l,p])=>{let{title:u,subtitle:h}=te(l);return j(s,l,u,h,tr(p))});return o`
    <p>Select a topic to see its event definition.</p>
    ${Y({label:"Search events",value:s,onSearch:a})}
    ${c.length===0?o`<p>No matching event topics.</p>`:d}
    <axis-button-list
      .eventContext=${i}
      .label=${"Event topics"}
      .items=${M(c,([l])=>te(l).title).map(([l,p])=>{let{title:u,subtitle:h}=te(l),g=tr(p);return o`<li>
          <axis-button
            data-event-topic=${l}
            .pressed=${t===l}
            @click=${()=>e(l)}
            ><span class="row-text">
              <span>${u}</span>
              ${h?o`<span class="meta">${h}</span>`:d}
              ${g?o`<span class="meta">${g}</span>`:d}
            </span></axis-button
          >
        </li>`})}
    ></axis-button-list>
  `}function ft(n){return!!n&&typeof n=="object"&&!Array.isArray(n)&&"api_id"in n&&typeof n.api_id=="string"&&"major_version"in n&&typeof n.major_version=="string"}function sr(n,e,t,i,s,a){let r=n&&typeof n=="object"&&!Array.isArray(n)?n:null,c=r?Object.entries(r):[],l=c.flatMap(([u,h])=>ft(h)?[{id:u,api:h}]:[]),p=l.filter(({api:u})=>j(t,u.api_id,$e(u.api_id),u.major_version,u.version,u.state));return o`
    <p>Select an API to see its discovery details.</p>
    ${l.length?Y({label:"Search APIs",value:t,onSearch:s}):d}
    ${!r||l.length!==c.length?o`<p>
            Some API data could not be displayed; inspect the raw data.
          </p>`:d}
    ${r&&!c.length?o`<p>No Device Configuration APIs reported.</p>`:d}
    ${l.length&&!p.length?o`<p>No matching APIs.</p>`:d}
    ${p.length?o`<axis-button-list
            .eventContext=${a}
            .label=${"Device Configuration APIs"}
            .items=${M(p,({api:u})=>$e(u.api_id)).map(({id:u,api:h})=>o`<li>
                  <axis-button
                    data-configuration-api=${u}
                    .pressed=${e===u}
                    @click=${()=>i(u)}
                  >
                    <span class="row-text">
                      <span>${$e(h.api_id)}</span>
                      <span class="meta">
                        ${h.major_version}${typeof h.version=="string"&&h.version?` \xB7 ${h.version}`:""}${typeof h.state=="string"&&h.state?` \xB7 ${h.state}`:""}
                      </span>
                    </span>
                  </axis-button>
                </li>`)}
          ></axis-button-list>`:d}
    <details>
      <summary>Raw data</summary>
      <p>Raw library result; sensitive fields may be omitted.</p>
      <pre>${JSON.stringify(n,null,2)}</pre>
    </details>
  `}function ar(n,e,t,i){let s=[["API ID","api_id"],["Major version","major_version"],["Version","version"],["State","state"],["REST API","rest_api","rest_api"],["Documentation","doc","doc"],["Model","model","model"],["OpenAPI","rest_openapi","rest_openapi"]];return o`
    <p>
      Discovery details from the last catalog read. Fetching checks the device's
      current advertised paths.
    </p>
    <dl>
      ${s.map(([a,r,c])=>o`<dt>${a}</dt>
            <dd>
              ${typeof n[r]=="string"&&n[r]?n[r]:"Not reported"}
              ${c&&typeof n[r]=="string"&&n[r]?o`<div>
                      <axis-button
                        ?disabled=${!e}
                        .busy=${t?.pending&&t.kind===c}
                        @click=${()=>i(c)}
                        >Fetch ${a}</axis-button
                      >
                    </div>`:d}
            </dd>`)}
    </dl>
    ${t?o`<section aria-label="Fetched resource">
            <h3>${s.find(([,,a])=>a===t.kind)?.[0]}</h3>
            ${t.pending?m("status","Reading from device\u2026"):t.error?m("error",t.error):o`
                      ${t.kind==="rest_api"?o`<p>
                              Last fetched REST data; sensitive fields may be
                              omitted.
                            </p>`:d}
                      <pre>
${typeof t.result=="string"?t.result:JSON.stringify(t.result,null,2)}</pre>
                    `}
          </section>`:d}
    <details>
      <summary>Raw data</summary>
      <p>Raw library result; sensitive fields may be omitted.</p>
      <pre>${JSON.stringify(n,null,2)}</pre>
    </details>
  `}function tr(n){return n&&typeof n=="object"&&"name"in n&&typeof n.name=="string"?n.name:""}function hl(n,e){let t=n&&typeof n=="object"?n[e]:"";return typeof t=="string"?t:""}function ir(n,e){return e==null?o`<section>
      <h3>${n}</h3>
      <p>Not reported.</p>
    </section>`:typeof e!="object"||!("items"in e)||!Array.isArray(e.items)?o`<section>
      <h3>${n}</h3>
      <p>Unexpected format; see Raw data.</p>
    </section>`:e.items.length?o`
    <section>
      <h3>${n}</h3>
      <ul class="group-list" role="list" aria-label=${n}>
        ${e.items.map(t=>{if(!t||typeof t!="object"||Array.isArray(t))return o`<li class="group">
              Unexpected item format; see Raw data.
            </li>`;let i=Object.fromEntries(Object.entries(t)),s=r=>typeof r=="string"&&r?r:"Not reported",a=i.values;return o`<li class="group">
            <h4>${s(i.nice_name||i.name)}</h4>
            <dl>
              <dt>Name</dt>
              <dd>${s(i.name)}</dd>
              <dt>Type</dt>
              <dd>${s(i.value_type)}</dd>
              <dt>Values</dt>
              <dd>
                ${Array.isArray(a)&&a.every(r=>typeof r=="string")?a.length?o`<ul>
                          ${a.map(r=>o`<li>${E(r,hl(i.value_names,r))}</li>`)}
                        </ul>`:"None reported":a==null?"Not reported":"Unexpected format; see Raw data."}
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
      <h3>${n}</h3>
      <p>None reported.</p>
    </section>`}function rr(n){if(!n||typeof n!="object"||Array.isArray(n))return o`<pre>${JSON.stringify(n,null,2)}</pre>`;let e=Object.fromEntries(Object.entries(n)),t=s=>typeof s=="string"&&s?s:"Not reported",i=s=>typeof s=="boolean"?s?"Yes":"No":"Not reported";return o`
    <dl>
      <dt>Name</dt>
      <dd>${t(e.name)}</dd>
      <dt>Topic</dt>
      <dd>${t(e.topic)}</dd>
      <dt>Topic filter</dt>
      <dd>${t(e.topic_filter)}</dd>
      <dt>Application data</dt>
      <dd>${i(e.is_application_data)}</dd>
      <dt>Available</dt>
      <dd>${i(e.is_available)}</dd>
      <dt>Stateful</dt>
      <dd>${i(e.stateful)}</dd>
      <dt>Stateless</dt>
      <dd>${i(e.stateless)}</dd>
    </dl>
    ${ir("Sources",e.source)}
    ${ir("Data",e.data)}
    <details>
      <summary>Raw data</summary>
      <pre>${JSON.stringify(n,null,2)}</pre>
    </details>
  `}function or(n){if(!n||typeof n!="object"||Array.isArray(n))return o`<pre>${JSON.stringify(n,null,2)}</pre>`;let e=Object.entries(n);if(e.some(([a,r])=>{let c=a.startsWith("Sensor.");if(!c&&!/^(Heater|Fan)\./.test(a)||!r||typeof r!="object"||Array.isArray(r))return!0;let l=c?{id:"string",name:"string",celsius:"number",fahrenheit:"number"}:{id:"string",status:"string",status_raw:"string",intensity:"number",time_until_stop:"number"};return Object.entries(r).some(([p,u])=>!Object.hasOwn(l,p)||u!==null&&typeof u!==l[p])}))return o`<pre>${JSON.stringify(n,null,2)}</pre>`;if(!e.length)return o`<p>No temperature devices reported.</p>`;let t=[["Sensor","Sensors"],["Heater","Heaters"],["Fan","Fans"]],i=a=>typeof a=="string"&&a?a:"Not reported",s=(a,r)=>typeof a=="number"&&Number.isFinite(a)?`${a} ${r}`:"Not reported";return o`${t.map(([a,r])=>{let c=M(e.filter(([l])=>l.startsWith(`${a}.`)),([l,p])=>a==="Sensor"&&p&&typeof p=="object"&&"name"in p&&typeof p.name=="string"&&p.name?p.name:l);return c.length?o`
      <section>
        <h3>${r}</h3>
        <ul class="group-list" role="list" aria-label=${r}>
          ${c.map(([l,p])=>{let u=p;return o`<li class="group">
              <h4>
                ${a==="Sensor"&&u.name?i(u.name):l}
              </h4>
              <dl>
                ${a==="Sensor"?o`
                        <dt>ID</dt>
                        <dd>${l}</dd>
                        <dt>Celsius</dt>
                        <dd>${s(u.celsius,"\xB0C")}</dd>
                        <dt>Fahrenheit</dt>
                        <dd>${s(u.fahrenheit,"\xB0F")}</dd>
                      `:o`
                        <dt>Status</dt>
                        <dd>${i(u.status_raw||u.status)}</dd>
                        <dt>Time until stop after manual activation</dt>
                        <dd>${s(u.time_until_stop,"seconds")}</dd>
                      `}
              </dl>
            </li>`})}
        </ul>
      </section>
    `:d})}`}function lr(n){try{let e=new URL(n);if((e.protocol==="https:"||e.protocol==="http:")&&!e.username&&!e.password)return e}catch{return null}return null}function ae(n,e){return m(e?"error":"status",n)}function je(n){return o`<div
    class="group split drop"
    role="region"
    aria-label=${n.label}
    ?data-dragging=${n.dragging}
    ?data-selected=${n.selected}
    @dragover=${e=>{e.preventDefault(),!(n.disabled||!e.dataTransfer?.types.includes("Files"))&&(e.dataTransfer.dropEffect="copy",n.onDragging(!0))}}
    @dragleave=${e=>{let t=e.currentTarget;(!(e.relatedTarget instanceof Node)||!t.contains(e.relatedTarget))&&n.onDragging(!1)}}
    @drop=${e=>{e.preventDefault(),n.onDragging(!1),!n.disabled&&(e.dataTransfer?.files.length?n.onFiles(e.dataTransfer.files):n.onOther())}}
  >
    <span class="row-text">
      <span>${n.title}</span>
      <span class="meta">${n.hint}</span>
    </span>
    <axis-button
      class="choose-file"
      ?disabled=${n.disabled}
      @click=${e=>e.currentTarget.closest(".drop")?.querySelector("input")?.click()}
      >Choose file</axis-button
    >
    <input
      type="file"
      accept=${n.accept}
      hidden
      ?disabled=${n.disabled}
      @change=${e=>{let t=e.currentTarget;n.onFiles(t.files),t.value=""}}
    />
  </div>`}var $i=class{constructor(e,t,i){this.applications=e;this.host=t;this.candidates=i}render(e,t){let i=new Map;for(let a of this.applications.installation.candidates??[]){let r=a.package.name,c=i.get(r);c?c.push(a):i.set(r,[a])}let s=M([...i.entries()],([,a])=>a[0].package.friendly_name||a[0].package.name);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"installation-dialog"}
        .heading=${"Install application"}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${!!(this.applications.installation.detail&&this.applications.installation.open)}
        .preventDrops=${!0}
        @axis-close=${this.applications.installation.close.bind(this.applications.installation)}
        @axis-cancel=${a=>this.applications.installation.close(a.detail)}
        .content=${o`
          <p>
            Choose a server package or upload an .eap file up to 1 GiB.
            Administrator credentials are required.
          </p>
          <details>
            <summary>Device requirements</summary>
            <p>
              Hardware architecture:
              ${this.applications.installation.architecture}
            </p>
            <p>Supported SDKs: ${this.applications.installation.sdks}</p>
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
          ${m("status",this.applications.installation.candidatesLoading&&"Checking server packages\u2026")}
          ${m("error",this.applications.installation.candidatesError)}
          ${this.applications.installation.candidates?.length===0?o`<p>No new applications found in the server catalog.</p>`:d}
          <axis-button-list
            .eventContext=${this.host.eventContext}
            .label=${"Suggested applications"}
            .items=${(this.applications.installation.appsExpanded?s:s.slice(0,5)).map(([a,r])=>{let c=r[0],l=c.package.friendly_name||a,p=l===a?a:`${l} (${a})`;return o`
                <li class="stack">
                  <axis-button
                    ?disabled=${!t||this.applications.applicationPending}
                    .expanded=${this.applications.installation.expandedApp===a}
                    @click=${()=>{this.applications.installation.expandedApp=this.applications.installation.expandedApp===a?"":a,this.applications.installation.candidatesExpanded=!1}}
                  >
                    <span class="row-text">
                      <span>${p}</span>
                      <span class="meta">
                        ${E(c.package.vendor||"Unknown vendor",`Version ${c.package.version||"unknown"}`,`Signature ${ne(c.package.signature)}`)}
                      </span>
                      <span class="meta">
                        ${r.length}
                        ${r.length===1?"version":"versions"}
                        available
                      </span>
                      ${this.candidates.renderCandidateBadges(c)}
                    </span>
                  </axis-button>
                  ${this.applications.installation.expandedApp===a?o`<section
                          class="install-versions"
                          aria-label=${`Versions of ${p}`}
                        >
                          <p>Choose a version of ${l}</p>
                          ${this.candidates.renderAcapCandidates(r,this.applications.installation.candidatesExpanded,!t||this.applications.applicationPending,"install",u=>{this.applications.installation.detail=u},()=>this.applications.installation.candidatesExpanded=!this.applications.installation.candidatesExpanded,this.applications.installation.candidate)}
                        </section>`:d}
                </li>
              `})}
          ></axis-button-list>
          ${s.length>5?o`
                  <div class="actions">
                    <axis-button
                      ?disabled=${!t||this.applications.applicationPending}
                      .expanded=${this.applications.installation.appsExpanded}
                      @click=${()=>this.applications.installation.appsExpanded=!this.applications.installation.appsExpanded}
                      >${this.applications.installation.appsExpanded?"Show fewer applications":`Show ${s.length-5} more ${s.length===6?"application":"applications"}`}</axis-button
                    >
                  </div>
                `:d}
          <h3>Choose a package file</h3>
          ${je({label:"Application package drop area",title:this.applications.installation.file?.name??"Upload an .eap file",hint:"Drop a file here or choose one \xB7 up to 1 GiB",accept:".eap",disabled:!t||this.applications.applicationPending,dragging:this.applications.installation.dragging,selected:this.applications.installation.file!==null,onDragging:a=>{this.applications.installation.dragging=a},onFiles:a=>this.applications.installation.selectFile(a),onOther:()=>{this.applications.installation.file=null,this.applications.installation.candidate=null,this.applications.installation.error="Drop one application package."}})}
          <section
            class="group installation-selection"
            aria-label="Selected application"
            tabindex="-1"
          >
            <h3>Selected application</h3>
            ${this.applications.installation.candidate||this.applications.installation.file?o`
                    <p>New applications are not started automatically.</p>
                    ${this.applications.installation.file?o`<p>A matching application may be upgraded or downgraded. If an upgrade fails or is interrupted, both versions may be removed. A running application restarts after an upgrade.</p>`:d}
                  `:d}
            ${m("status",this.applications.installation.candidate?o`<strong>Selected server package:</strong>
                    ${this.applications.installation.candidate.package.friendly_name||this.applications.installation.candidate.package.name},
                    ${this.applications.installation.candidate.package.version||"unknown version"}
                    (${this.applications.installation.candidate.package.filename})`:this.applications.installation.file?o`<strong>Selected:</strong>
                      ${this.applications.installation.file.name}`:"No application package selected.")}
            ${this.applications.installation.candidate||this.applications.installation.file?o`
                    <p>
                      Source:
                      ${this.applications.installation.candidate?"Server catalog":"Uploaded file"}
                    </p>
                    ${this.applications.installation.file?o`<p>Package metadata and compatibility have not been checked locally. The device validates the uploaded package.</p>`:d}
                    <div class="actions">
                      <axis-button
                        ?disabled=${!t||this.applications.applicationPending}
                        @click=${()=>{let a=this.applications.installation.candidate?.package.filename;this.applications.installation.candidate=null,this.applications.installation.file=null,this.applications.installation.error="",A(this.host.updateComplete(),()=>this.host.root(),{selector:".installation-dialog axis-button[data-package-file]",attribute:"data-package-file",value:a,fallback:".installation-dialog .choose-file"})}}
                        >Change selection</axis-button
                      >
                    </div>
                  `:d}
            ${this.applications.installation.candidate?o`
                    <p>
                      Signature:
                      ${ne(this.applications.installation.candidate.package.signature)}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${this.candidates.renderAcapFindings(this.applications.installation.candidate)}
                    ${this.applications.installation.candidate.warnings.length?o`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:d}
                  `:d}
          </section>
          ${m("error",this.applications.installation.error)}
          ${m("status",this.applications.applicationPending&&"Uploading and installing application\u2026")}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applications.applicationPending}
              ?disabled=${!t||this.applications.applicationPending||this.applications.installation.file===null&&this.applications.installation.candidate===null}
              @click=${()=>this.applications.installation.apply(e)}
              >Confirm installation</axis-button
            >
            <axis-button
              ?disabled=${this.applications.applicationPending}
              @click=${this.applications.installation.close.bind(this.applications.installation)}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `}closeInstallDetail(e){e?.preventDefault(),e?.stopPropagation(),this.applications.installation.detail=null}renderDetail(e){let t=this.applications.installation.detail,i=t?.package;return o`<axis-dialog
      .eventContext=${this.host.eventContext}
      class="package-detail"
      .dialogClass=${"package-dialog"}
      .heading=${i?.friendly_name||i?.name||"Package"}
      .subheading=${E("Package",i?.version&&`version ${i.version}`)}
      @axis-close=${this.closeInstallDetail.bind(this)}
      @axis-cancel=${s=>this.closeInstallDetail(s.detail)}
      .content=${t&&i?o`
              ${this.candidates.renderPackageDetails(t)}
              <div class="actions">
                <axis-button
                  variant="brand"
                  ?disabled=${!e||this.applications.applicationPending||!this.applications.installation.candidates?.includes(t)}
                  @click=${()=>{this.applications.installation.candidate=t,this.applications.installation.file=null,this.applications.installation.error="",this.applications.installation.detail=null,A(this.host.updateComplete(),()=>this.host.root(),".installation-selection")}}
                  >Select package</axis-button
                >
              </div>
            `:d}
    ></axis-dialog>`}};var xi=class{constructor(e,t){this.applications=e;this.host=t}render(e,t){let i=this.applications.applications?.find(s=>s.name===this.applications.license.appName);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"license-dialog"}
        .heading=${"Manage licenses"}
        .closeDisabled=${this.applications.applicationPending}
        .preventDrops=${!0}
        @axis-close=${this.applications.license.close.bind(this.applications.license)}
        @axis-cancel=${s=>this.applications.license.close(s.detail)}
        .content=${o`
          <p>
            Choose an application and a license file up to 1 MiB. Administrator
            credentials are required. Uploading a license may replace an
            existing key.
          </p>
          <label>
            Application
            ${L({value:this.applications.license.appName,placeholder:"Select an application",options:(this.applications.applications??[]).map(s=>({value:s.name,label:`${s.nice_name||s.name} (${s.name})`})),disabled:!t||this.applications.applicationPending,onChange:s=>{this.applications.license.appName=s,this.applications.license.selection=null}})}
          </label>
          ${i?o`<p>License status: ${i.license_status}</p>`:d}
          ${i&&(i.license_status==="Valid"||i.license_status==="Invalid")?o`<div class="actions">
                    <axis-button
                      data-confirms="license"
                      variant="danger"
                      ?disabled=${!t||this.applications.applicationPending||this.applications.license.selection===i}
                      @click=${()=>this.applications.license.selection=i}
                      >Remove license</axis-button
                    >
                  </div>
                  ${this.applications.license.selection===i?I({id:"license",question:`Remove the license for ${i.nice_name||i.name}?`,confirm:"Confirm license removal",variant:"danger",busy:this.applications.applicationPending,disabled:!t,onConfirm:()=>{this.applications.license.apply(e)},onCancel:()=>this.applications.license.selection=null}):d}`:d}
          ${je({label:"License file drop area",title:this.applications.license.file?.name??"Upload an .xml file",hint:"Drop a file here or choose one \xB7 up to 1 MiB",accept:".xml",disabled:!t||this.applications.applicationPending||this.applications.license.selection!==null,dragging:this.applications.license.dragging,selected:this.applications.license.file!==null,onDragging:s=>{this.applications.license.dragging=s},onFiles:s=>this.applications.license.selectFile(s),onOther:()=>{this.applications.license.file=null,this.applications.license.error="Drop one license file."}})}
          ${m("error",this.applications.license.error)}
          ${m("status",this.applications.applicationPending&&(this.applications.license.selection?"Removing license\u2026":"Uploading license file\u2026"))}
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${this.applications.applicationPending}
              ?disabled=${!t||this.applications.applicationPending||this.applications.license.selection!==null||!this.applications.license.appName||this.applications.license.file===null}
              @click=${()=>this.applications.license.upload(e)}
              >Confirm license upload</axis-button
            >
            <axis-button
              ?disabled=${this.applications.applicationPending}
              @click=${this.applications.license.close.bind(this.applications.license)}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `}};var Ci=class{constructor(e,t,i){this.applications=e;this.host=t;this.candidates=i}render(e,t){let i=this.applications.updates.app,s=this.applications.updates.confirmation,a=this.applications.updates.recovery,r=this.applications.applicationUpdates.find(c=>c.name===i?.name&&c.version===i.version&&c.status===i.status);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"update-dialog"}
        .heading=${"Application versions"}
        .subheading=${E(i?.nice_name||i?.name,i?.version&&`installed ${i.version}`)}
        .closeDisabled=${this.applications.applicationPending}
        @axis-close=${this.applications.updates.close.bind(this.applications.updates)}
        @axis-cancel=${c=>this.applications.updates.close(c.detail)}
        .content=${o`
          ${a?o`
                  ${m("error",a.message)}
                  <p>
                    Package: ${a.candidate.package.filename}
                    (${a.candidate.package.version||"unknown version"})
                  </p>
                  ${a.status==="checking"?m("status","Checking installed applications\u2026"):a.status==="unavailable"?V({error:`Could not check installed applications${a.refreshError?`: ${a.refreshError}`:"."}`,retry:"Check applications",disabled:!t||this.applications.applicationPending,onRetry:()=>{this.applications.updates.refreshRecovery(e.serial)}}):a.status==="changed"?m("error","The application changed. Close this dialog and review its current state before continuing."):a.status==="missing"?o`<p>
                                The application is no longer installed.
                              </p>`:o`<p>The application is still installed.</p>`}
                  ${a.eligible&&a.candidate.replacement&&(a.status==="installed"||a.status==="missing")?o`<p>
                            ${a.status==="installed"?"The device rejected this upgrade because the vendor IDs differ. Removing the existing application allows you to try installing this package instead.":"You can install the reviewed package now that the application is absent."}
                          </p>
                          <div class="actions">
                            <axis-button
                              data-confirms="replacement"
                              variant=${a.status==="installed"?"danger":"brand"}
                              ?disabled=${!t||this.applications.applicationPending||a.confirming}
                              @click=${()=>this.applications.updates.recovery={...a,confirming:!0}}
                              >${a.status==="installed"?"Remove and install":"Install"}</axis-button
                            >
                          </div>
                          ${a.confirming?I({id:"replacement",question:a.status==="installed"?`Remove ${a.app.nice_name||a.app.name} ${a.app.version||"unknown version"} and install ${a.candidate.package.version||"unknown version"}?`:`Install ${a.candidate.package.version||"unknown version"}?`,details:o`<p>
                                      ${a.status==="installed"?"Removal deletes the application's data and settings. The new installation may fail.":"The device will make the final compatibility and signature checks."}
                                    </p>
                                    ${this.candidates.renderAcapFindings({...a.candidate,...a.candidate.replacement})}`,confirm:`Confirm ${a.status==="installed"?"remove and install":"install"}`,variant:a.status==="installed"?"danger":"brand",busy:this.applications.applicationPending,disabled:!t,onConfirm:()=>{this.applications.updates.applyReplacement(e)},onCancel:()=>this.applications.updates.recovery={...a,confirming:!1}}):d}`:d}
                `:s&&i?o`
                    ${this.candidates.renderPackageDetails(s.candidate)}
                    <p>
                      Change ${i.nice_name||i.name} from
                      ${i.version||"unknown version"} to
                      ${s.candidate.package.version||"unknown version"}
                      using ${s.candidate.package.filename}? An
                      interrupted or failed upgrade can remove both versions.
                      Signature status:
                      ${ne(s.candidate.package.signature)}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${s.candidate.warnings.length?o`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:d}
                    <div class="actions">
                      <axis-button
                        variant="brand"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!t||this.applications.applicationPending||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                        @click=${()=>this.applications.updates.apply(e)}
                        >Confirm
                        ${s.candidate.downgrade?"downgrade":"update"}</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${()=>this.applications.updates.backToVersions()}
                        >Back to versions</axis-button
                      >
                    </div>
                  `:r&&i?this.candidates.renderAcapCandidates(r.candidates,this.applications.updates.expanded,!t||this.applications.applicationPending||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError,"update",c=>this.applications.updates.confirmation={app:i,candidate:c},()=>this.applications.updates.expanded=!this.applications.updates.expanded):o`<p>
                      Versions are no longer available. Close and refresh the
                      application list.
                    </p>`}
        `}
      ></axis-dialog>
    `}};var Si=class{constructor(e,t){this.applications=e;this.host=t;this.candidates=new Zt(t),this.installation=new $i(e,t,this.candidates),this.updates=new Ci(e,t,this.candidates),this.license=new xi(e,t)}syncDialogs(){let e=this.host.root(),t=(i,s)=>{let a=e.querySelector(i);a&&(s&&!a.open?a.showModal():!s&&a.open&&a.close())};t(".installation-dialog",this.applications.installation.open),e.querySelector("axis-dialog.package-detail")?.syncOpen(!!(this.applications.installation.detail&&this.applications.installation.open)),t(".application-dialog",this.applications.selectedApplication!==null),t(".update-dialog",this.applications.updates.app!==null),t(".license-dialog",this.applications.license.open)}renderDialogs(e,t){return o`
      ${this.installation.render(e,t)}
      ${this.installation.renderDetail(t)}
      ${this.renderApplicationDialog(e,t)}
      ${this.updates.render(e,t)}
      ${this.license.render(e,t)}
    `}applicationUrl(e,t){let i=t.configuration_page;if(!i||i.includes("\\")||!/^\/?local\//.test(i))return null;try{let s=e.port?`:${e.port}`:"",a=new URL(`${e.web_proto}://${e.host}${s}`);if(a.protocol!=="http:"&&a.protocol!=="https:"||a.username||a.password)return null;let r=new URL(i.startsWith("/")?i:`/${i}`,a);return r.origin===a.origin&&r.pathname.startsWith("/local/")?r.href:null}catch{return null}}renderApplications(e,t){let i=this.applications.summary(e.serial),s=this.applications.savedUpdates(e.serial);if(this.applications.applicationSupported===!1||this.applications.applicationSupported===null&&this.applications.applications===null&&this.applications.applicationPolicy===null&&i===void 0)return o`<axis-card>
        <h3>Installed applications</h3>
        ${this.applications.applicationSupportError?m("error",this.applications.applicationSupportError):this.applications.applicationSupported===!1?o`<p>Applications are not supported by this device.</p>`:m("status","Checking application support\u2026")}
        ${this.applications.applicationSupportError||this.applications.applicationSupported===!1?o`<axis-button
                ?disabled=${!t||this.applications.applicationSupportPending!==null}
                @click=${()=>this.applications.openApplications(e.serial,!0)}
                >Retry support check</axis-button
              >`:d}
      </axis-card>`;let a=!t||this.applications.applicationsStale||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.policyConfirmation!==null||this.applications.applicationConfirmation!==null||this.applications.updates.app!==null||this.applications.updates.confirmation!==null||this.applications.license.selection!==null||this.applications.installation.open||this.applications.license.open||this.applications.applicationSupported!==!0,r=this.applications.applicationResult,c=r&&this.applications.applications?.find(p=>p.name===r.name&&p.version===r.version&&p.vendor===r.vendor&&p.status==="Stopped"),l=this.applications.applications?M(this.applications.applications,p=>p.nice_name||p.name).map(p=>{let h=this.applications.applicationUpdates.find(w=>w.name===p.name&&w.version===p.version&&w.status===p.status)?.candidates.find(w=>!w.downgrade&&w.warnings.length===0),g=h?.findings.some(w=>w.kind==="not_checked"),f=s?.find(w=>w.name===p.name&&w.version===p.version&&w.status===p.status);return o`
            <li>
              <axis-button
                data-application=${p.name}
                ?disabled=${a}
                @click=${()=>{this.applications.applicationMessage="",this.applications.selectedApplication=p}}
              >
                <span class="row-text">
                  <span>${p.nice_name||p.name}</span>
                  <span class="meta">
                    ${E(p.status||"Status unknown",`Version ${p.version||"unknown"}`,`Signature ${(p.signature_status||"unknown").toLowerCase()}`)}
                  </span>
                  ${h?o`<span
                          class="meta ${g?"warning":"success"}"
                          >${g?"Update candidate":"Update available"}:
                          ${h.package.version}${g?" \xB7 verification incomplete":""}</span
                        >`:f?.candidate_versions.length?o`<span class="meta warning"
                            >Saved update candidates:
                            ${f.candidate_versions.join(", ")} ·
                            refresh to review</span
                          >`:d}
                </span>
              </axis-button>
            </li>
          `}):M(i??[],p=>p.nice_name||p.name).map(p=>{let u=s?.find(h=>h.name===p.name&&h.version===p.version&&h.status===p.status);return o`
            <li>
              <axis-button disabled>
                <span class="row-text">
                  <span>${p.nice_name||p.name}</span>
                  <span class="meta">
                    ${E(p.status||"Status unknown",`Version ${p.version||"unknown"}`,`Signature ${(p.signature_status||"unknown").toLowerCase()}`)}
                  </span>
                  ${u?.candidate_versions.length?o`<span class="meta warning"
                          >Saved update candidates:
                          ${u.candidate_versions.join(", ")} · refresh to
                          review</span
                        >`:d}
                </span>
              </axis-button>
            </li>
          `});return o`
      <axis-card>
        ${this.applications.applicationSupported!==!0?o`${this.applications.applicationSupportError?m("error",this.applications.applicationSupportError):m("status","Application support must be checked before making changes.")}
                <div class="actions">
                  <axis-button
                    ?disabled=${!t||this.applications.applicationSupportPending!==null}
                    @click=${()=>this.applications.openApplications(e.serial,!0)}
                    >Retry support check</axis-button
                  >
                </div>`:d}
        <div class="split">
          <h3>Installed applications</h3>
          <div class="actions">
            <axis-button
              class="installation-trigger"
              variant="brand"
              ?disabled=${a}
              @click=${()=>this.applications.installation.show(e.serial)}
              >Install application</axis-button
            >
            <axis-button
              class="license-trigger"
              ?disabled=${a||!this.applications.applications?.length}
              @click=${()=>{this.applications.applicationMessage="",this.applications.license.error="",this.applications.license.open=!0}}
              >Manage licenses</axis-button
            >
          </div>
        </div>
        ${!this.applications.applications&&i!==void 0?m("status",i?.length?"Saved application summary. Details and actions require a live refresh.":"Saved summary reports no installed applications. Refresh to confirm current state."):d}
        <div class="stack">
          <label>
            <input
              type="checkbox"
              role="switch"
              data-confirms="policy"
              .checked=${this.applications.applicationPolicy===!0}
              ?disabled=${a||this.applications.applicationPolicy===null||this.applications.applicationPolicyStale}
              @change=${p=>{let u=p.currentTarget;u.checked=this.applications.applicationPolicy===!0,this.applications.policyConfirmation=this.applications.applicationPolicy}}
            />
            Allow unsigned applications (AllowUnsigned)
          </label>
          ${this.applications.policyConfirmation!==null?I({id:"policy",question:this.applications.policyConfirmation?"Disallow unsigned applications on this device?":"Allow unsigned applications on this device?",details:this.applications.policyConfirmation?d:o`<p>This weakens application security.</p>`,confirm:"Confirm policy change",variant:this.applications.policyConfirmation?"brand":"danger",disabled:!t||this.applications.applicationsStale||this.applications.applicationPending||this.applications.applicationPolicy===null||this.applications.applicationPolicyStale,onConfirm:()=>{this.applications.applyPolicy(e)},onCancel:()=>this.applications.policyConfirmation=null}):d}
          ${this.applications.applicationPolicy===null||this.applications.applicationPolicyStale?o`${m(this.applications.applicationPolicyError?"error":"status",`Policy: ${this.applications.applicationPolicyError||"Refresh required."}`)}
                  <div class="actions">
                    <axis-button
                      ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationPending||this.applications.installation.open||this.applications.license.open}
                      @click=${()=>this.applications.loadApplicationInfo(e.serial)}
                      >Refresh application information</axis-button
                    >
                  </div>`:d}
        </div>
        ${this.applications.applicationMessage?o`${m(this.applications.applicationFailed||this.applications.applicationListError?"error":"status",o`${this.applications.applicationMessage}
                ${this.applications.applicationListError?`Refresh failed: ${this.applications.applicationListError}`:d}`)}
              ${!this.applications.applicationFailed&&c?o`<div class="actions">
                      <axis-button
                        .busy=${this.applications.applicationPending}
                        ?disabled=${a}
                        @click=${()=>{this.applications.selectedApplication=c,this.applications.applyApplicationAction(e,{app:c,action:"start"})}}
                        >Start ${c.nice_name||c.name}</axis-button
                      >
                    </div>`:d}`:d}
        ${this.applications.applicationsStale||this.applications.applicationListError||this.applications.applicationFailed?o`${this.applications.applicationListError&&!this.applications.applicationMessage?m("error",this.applications.applicationListError):d}
                ${m("status",this.applications.applicationsStale&&"Application list may be out of date.")}
                <div class="actions">
                  <axis-button
                    ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updates.app!==null}
                    @click=${()=>this.applications.loadApplications(e.serial)}
                    >Refresh applications</axis-button
                  >
                </div>`:d}
        ${this.applications.applications?.length===0?o`<p>No applications installed.</p>`:d}
        ${this.applications.applicationUpdatesError||this.applications.applicationUpdatesStale?o`${this.applications.applicationUpdatesError?m("error",`Update check failed: ${this.applications.applicationUpdatesError}`):m("status","Update information may be out of date.")}
                <div class="actions">
                  <axis-button
                    ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationUpdatesLoading||this.applications.applicationPending}
                    @click=${()=>this.applications.loadAcapUpdates(e.serial)}
                    >Retry update check</axis-button
                  >
                </div>`:d}
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Applications"}
          .items=${l}
        ></axis-button-list>
      </axis-card>
    `}closeApplicationDialog(e){if(e?.preventDefault(),e?.stopPropagation(),this.applications.applicationPending)return;let t=this.applications.selectedApplication?.name;this.applications.selectedApplication=null,this.applications.applicationConfirmation=null,A(this.host.updateComplete(),()=>this.host.root(),{selector:"[data-application]",attribute:"data-application",value:t})}renderApplicationDialog(e,t){let i=this.applications.selectedApplication,s=this.applications.applicationConfirmation,a=i&&s?.app===i?s:null,r=this.applications.applicationUpdates.find(u=>u.name===i?.name&&u.version===i.version&&u.status===i.status),c=!t||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.updates.app!==null,l=i?this.applicationUrl(e,i):null,p=i?.status==="Running"&&!c;return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"application-dialog"}
        .heading=${i?.nice_name||i?.name||""}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${this.applications.updates.app!==null}
        @axis-close=${this.closeApplicationDialog.bind(this)}
        @axis-cancel=${u=>this.closeApplicationDialog(u.detail)}
        .content=${o`
          ${i?o`
                  <p
                    class="badge"
                    data-kind=${i.status==="Running"?"success":"warning"}
                  >
                    ${i.status}
                  </p>
                  ${this.applications.applicationMessage?o`${ae(this.applications.applicationMessage,this.applications.applicationFailed)}`:d}
                  ${this.applications.applicationsStale?o`${m("status","Application details may be out of date.")}
                          <div class="actions">
                            <axis-button
                              ?disabled=${!t||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updates.app!==null}
                              @click=${()=>this.applications.loadApplications(e.serial)}
                              >Refresh applications</axis-button
                            >
                          </div>`:d}
                  ${m("error",this.applications.applicationSupportError?`${this.applications.applicationSupportError} Close this dialog to retry the support check.`:this.applications.applicationSupported===!1&&"Applications are not supported by this device. Close this dialog to retry the support check.")}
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
                            <dd>${i.bundled}</dd>`:d}
                    ${i.signature_status?o`<dt>Signature</dt>
                            <dd>${i.signature_status}</dd>`:d}
                    ${i.resources?.length?o`<dt>Resources</dt>
                            <dd>
                              ${i.resources.map(u=>`${u.name||"Unknown"}: ${u.used||"Unknown"}`).join(", ")}
                            </dd>`:d}
                    ${i.compatible_os_versions?.length?o`<dt>Compatible OS versions</dt>
                            <dd>
                              ${i.compatible_os_versions.map(u=>`${u.Min||"Any"} \u2013 ${u.Max||"Any"}`).join(", ")}
                            </dd>`:d}
                    ${i.application_id?o`<dt>Application ID</dt>
                            <dd>${i.application_id}</dd>`:d}
                    ${i.license_expiration_date?o`<dt>License expires</dt>
                            <dd>${i.license_expiration_date}</dd>`:d}
                  </dl>
                  <div class="actions">
                    ${i.status==="Running"||i.status==="Stopped"?o`<axis-button
                            .busy=${this.applications.applicationPending&&!a}
                            ?disabled=${c||a!==null}
                            @click=${()=>{this.applications.applicationMessage="",this.applications.applyApplicationAction(e,{app:i,action:i.status==="Running"?"stop":"start"})}}
                            >${i.status==="Running"?"Stop":"Start"}</axis-button
                          >`:d}
                    ${i.status==="Running"?o`<axis-button
                            data-confirms="application-restart"
                            ?disabled=${c||a!==null}
                            @click=${()=>{this.applications.applicationMessage="",this.applications.applicationConfirmation={app:i,action:"restart"}}}
                            >Restart</axis-button
                          >`:d}
                    ${l?o`<axis-button
                            href=${p?l:d}
                            target="_blank"
                            rel="noopener noreferrer"
                            ?disabled=${!p}
                            >Open configuration</axis-button
                          >`:i.configuration_page?o`<span>Configuration link unavailable</span>`:d}
                    ${r?o`<axis-button
                            class="versions-trigger"
                            ?disabled=${c||a!==null||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                            @click=${()=>{this.applications.applicationMessage="",this.applications.updates.app=i,this.applications.updates.expanded=!1}}
                            >View versions
                            (${r.candidates.length})</axis-button
                          >`:d}
                    <axis-button
                      data-confirms="application-remove"
                      variant="danger"
                      ?disabled=${c||a!==null}
                      @click=${()=>{this.applications.applicationMessage="",this.applications.applicationConfirmation={app:i,action:"remove"}}}
                      >Uninstall</axis-button
                    >
                  </div>
                  ${a?I({id:`application-${a.action}`,question:a.action==="remove"?`Uninstall ${i.nice_name||i.name} and remove its data?`:`Restart ${i.nice_name||i.name}?`,confirm:a.action==="remove"?"Confirm uninstall":"Confirm restart",variant:a.action==="remove"?"danger":"brand",busy:this.applications.applicationPending,disabled:c,onConfirm:()=>{this.applications.applyApplicationAction(e)},onCancel:()=>this.applications.applicationConfirmation=null}):d}
                `:d}
        `}
      ></axis-dialog>
    `}};var cr=C`
  .install-versions {
    padding-inline-start: var(--axis-space-3);
    border-inline-start: 2px solid var(--axis-color-primary);
  }
`;function z(n){let{target:e,currentTarget:t}=n;n.key!=="Enter"||n.isComposing||!(e instanceof HTMLInputElement)||["checkbox","radio"].includes(e.type)||!(t instanceof HTMLFormElement)||(n.preventDefault(),t.querySelector('axis-button[type="submit"]:not([disabled])')&&t.requestSubmit())}function dr(n){return o`
    <axis-dialog
      class="server-settings-group"
      .eventContext=${n}
      .dialogClass=${"server-settings-group-dialog"}
      .heading=${n.state.group??"Server settings"}
      .closeDisabled=${n.state.pending}
      @axis-close=${n.closeServerSettingsGroup}
      @axis-cancel=${n.closeServerSettingsGroup}
      .content=${n.state.group?fl(n):d}
    ></axis-dialog>
  `}function pr(n){return o`
    ${m("error",!n.state.group&&n.state.error)}
    ${m("status",n.state.loading&&"Reading server settings\u2026")}
    <axis-button-list
      .eventContext=${n}
      .label=${"Server settings"}
      .items=${M(["Discovery network interfaces","ACAP packages","Firmware images","Online firmware checks","Saved device-view data"],e=>e).map(e=>o`
          <li>
            <axis-button
              class="server-setting-trigger"
              ?disabled=${!n.state.settings||n.state.pending}
              @click=${()=>n.openServerSettingsGroup(e)}
              >${e}</axis-button
            >
          </li>
        `)}
    ></axis-button-list>
  `}function fl(n){let e=n.state.settings;return o`
    ${m("error",n.state.error)}
    ${e?o`
            <form
              @submit=${n.saveServerSettings}
              @keydown=${z}
            >
              ${n.state.group==="Online firmware checks"?o`
                      <p>
                        Look for published firmware on the public Axis
                        repositories. Images are not downloaded or installed.
                      </p>
                      <label
                        ><input
                          type="checkbox"
                          .checked=${n.state.firmwareDaily}
                          ?disabled=${n.state.pending}
                          @change=${t=>n.update({firmwareDaily:t.target.checked})}
                        />Check automatically once daily</label
                      >
                    `:d}
              ${n.state.group==="Discovery network interfaces"?o`
                      <p>Changes apply to the next web discovery scan.</p>
                      <fieldset ?disabled=${n.state.pending}>
                        <label>
                          <input
                            type="radio"
                            name="mode"
                            .checked=${n.state.automatic}
                            @change=${()=>n.update({automatic:!0})}
                          />
                          Use all interfaces automatically
                        </label>
                        <label>
                          <input
                            type="radio"
                            name="mode"
                            .checked=${!n.state.automatic}
                            @change=${()=>n.update({automatic:!1})}
                          />
                          Use selected interfaces
                        </label>
                        ${e.interfaces.map(t=>o`
                            <label>
                              <input
                                type="checkbox"
                                .checked=${n.state.selection.includes(t.name)}
                                ?disabled=${n.state.automatic}
                                @change=${i=>{let s=i.target.checked;n.update({selection:s?[...n.state.selection,t.name]:n.state.selection.filter(a=>a!==t.name)})}}
                              />
                              <span>
                                ${t.label}${t.label!==t.name?` (${t.name})`:""}
                                <span class="meta">
                                  ·
                                  ${t.up===!1?"Down":t.up===null?"Unavailable":t.addresses.join(", ")||"No IPv4 address"}
                                </span>
                              </span>
                            </label>
                          `)}
                      </fieldset>
                    `:d}
              ${n.state.group==="ACAP packages"||n.state.group==="Firmware images"?o`
                      <h3>
                        ${n.state.group==="ACAP packages"?"ACAP package folder":"Firmware image folder"}
                      </h3>
                      <p>
                        Browse or enter an absolute folder path on the server.
                        Files are scanned automatically; updates always require
                        confirmation.
                      </p>
                      <div class="field-action">
                        <label>
                          Server folder
                          <input
                            type="text"
                            .value=${n.state.folder}
                            ?disabled=${n.state.pending}
                            @input=${t=>{n.update({folder:t.currentTarget.value})}}
                          />
                        </label>
                        <axis-button
                          type="button"
                          ?disabled=${n.state.pending||n.state.folderBrowserOpen}
                          @click=${()=>n.browseFolders(n.state.folder.trim()||null)}
                          >Browse folders</axis-button
                        >
                      </div>
                      ${n.state.folderBrowserOpen?o`
                              <section
                                class="group"
                                aria-label="Browse server folders"
                              >
                                <h4>Browse server folders</h4>
                                ${n.state.folderBrowser?o`<p>Current folder: ${n.state.folderBrowser.path}</p>`:d}
                                ${m("status",n.state.folderBrowserPending&&"Reading folders\u2026")}
                                ${m("error",n.state.folderBrowserError)}
                                <div class="actions">
                                  <axis-button
                                    type="button"
                                    ?disabled=${n.state.folderBrowserPending}
                                    @click=${()=>n.browseFolders(null)}
                                    >Home</axis-button
                                  >
                                  <axis-button
                                    type="button"
                                    ?disabled=${n.state.folderBrowserPending||!n.state.folderBrowser?.parent}
                                    @click=${()=>n.state.folderBrowser?.parent&&n.browseFolders(n.state.folderBrowser.parent)}
                                    >Parent folder</axis-button
                                  >
                                </div>
                                <axis-button-list
                                  .eventContext=${n}
                                  .label=${"Folders"}
                                  .items=${M(n.state.folderBrowser?.directories??[],t=>t.name).map(t=>o`<li>
                                        <axis-button
                                          type="button"
                                          ?disabled=${n.state.folderBrowserPending}
                                          @click=${()=>n.browseFolders(t.path)}
                                          >Open ${t.name}</axis-button
                                        >
                                      </li>`)}
                                ></axis-button-list>
                                ${n.state.folderBrowser&&!n.state.folderBrowserPending&&!n.state.folderBrowser.directories.length?o`<p>No subfolders.</p>`:d}
                                <div class="actions">
                                  <axis-button
                                    type="button"
                                    ?disabled=${n.state.folderBrowserPending||!n.state.folderBrowser}
                                    @click=${()=>{n.state.folderBrowser&&n.update({folder:n.state.folderBrowser.path}),n.closeFolderBrowser()}}
                                    >Select this folder</axis-button
                                  >
                                  <axis-button
                                    type="button"
                                    @click=${n.closeFolderBrowser}
                                    >Cancel browsing</axis-button
                                  >
                                </div>
                              </section>
                            `:d}
                      ${n.state.group==="ACAP packages"&&e.acap_folder?o`
                              <p>Catalog for ${e.acap_folder}</p>
                              <div class="actions">
                                <axis-button
                                  type="button"
                                  ?disabled=${n.state.pending}
                                  @click=${()=>n.loadAcapCatalog(!0)}
                                  >Scan ACAP folder</axis-button
                                >
                              </div>
                              ${m("error",n.state.catalogError)}
                              ${n.state.catalog?.errors.map(t=>m("error",`${t.filename}: ${t.message}`))}
                              ${n.state.catalog?o`<p>
                                        ${n.state.catalog.packages.length}
                                        ${n.state.catalog.packages.length===1?"package":"packages"}
                                        found.
                                      </p>
                                      <ul
                                        class="group-list"
                                        role="list"
                                        aria-label="Packages"
                                      >
                                        ${n.state.catalog.packages.map(t=>o`<li class="group row-text">
                                              <span
                                                >${t.friendly_name||t.name||t.filename}</span
                                              >
                                              <span class="meta"
                                                >${E(`Version ${t.version||"unknown"}`,t.name,t.vendor,t.vendor_id&&`vendor ID ${t.vendor_id}`)}</span
                                              >
                                              <span class="meta"
                                                >${E(t.architecture,t.sdk&&`SDK ${t.sdk}`,t.os_ranges.length>0&&`AXIS OS ${t.os_ranges.map(([i,s])=>`${i||"?"}\u2013${s||"?"}`).join(", ")}`,`${t.size} bytes`,`signature ${ne(t.signature)}`)}</span
                                              >
                                            </li>`)}
                                      </ul>
                                      <p class="meta">
                                        The device verifies the signature,
                                        vendor ID and other requirements.
                                      </p>`:d}
                            `:d}
                      ${n.state.group==="Firmware images"&&e.firmware_folder?o`
                              <p>Catalog for ${e.firmware_folder}</p>
                              <p>
                                Matches and image metadata are unverified. The
                                device must validate the firmware.
                              </p>
                              <div class="actions">
                                <axis-button
                                  type="button"
                                  ?disabled=${n.state.pending}
                                  @click=${()=>n.loadFirmwareCatalog(!0)}
                                  >Scan firmware folder</axis-button
                                >
                              </div>
                              ${m("error",n.state.firmwareCatalogError)}
                              ${n.state.firmwareCatalog?.errors.map(t=>m("error",`${t.filename}: ${t.message}`))}
                              ${n.state.firmwareCatalog?o`<p>
                                        ${n.state.firmwareCatalog.images.length}
                                        ${n.state.firmwareCatalog.images.length===1?"image":"images"}
                                        found.
                                      </p>
                                      <ul
                                        class="group-list"
                                        role="list"
                                        aria-label="Images"
                                      >
                                        ${n.state.firmwareCatalog.images.map(t=>o`<li class="group row-text">
                                              <span>${t.filename}</span>
                                              <span class="meta"
                                                >${E(`Version ${t.version||"unknown"}`,`metadata from ${t.source}`,"signature not verified")}</span
                                              >
                                            </li>`)}
                                      </ul>`:d}
                            `:d}
                    `:d}
              ${n.state.group==="Saved device-view data"?o`
                      <p>
                        Clear persisted view data for all devices. This does not
                        remove saved devices, credentials, or ACAP package
                        files. Views already open may keep their in-memory
                        content.
                      </p>
                      ${m("status",n.state.cacheClearSucceeded&&"Saved device-view data has been cleared.")}
                      <div class="actions">
                        <axis-button
                          data-confirms="cache"
                          type="button"
                          variant="danger"
                          ?disabled=${n.state.pending||n.state.cacheClearConfirming}
                          @click=${()=>n.update({cacheClearSucceeded:!1,error:"",cacheClearConfirming:!0})}
                          >Clear cached data</axis-button
                        >
                      </div>
                      ${n.state.cacheClearConfirming?I({id:"cache",question:"Clear all saved device-view data?",details:o`<p>This cannot be undone.</p>`,confirm:"Confirm clear cached data",variant:"danger",busy:n.state.pending,onConfirm:()=>{n.clearCachedData()},onCancel:()=>n.update({cacheClearConfirming:!1})}):d}
                    `:d}
              ${n.state.group!=="Saved device-view data"?o`<div class="actions">
                      <axis-button
                        type="submit"
                        variant="brand"
                        .busy=${n.state.pending}
                        ?disabled=${n.state.pending||n.state.folderBrowserOpen}
                        >Save settings</axis-button
                      >
                      <axis-button
                        type="button"
                        ?disabled=${n.state.pending}
                        @click=${n.closeServerSettingsGroup}
                        >Cancel</axis-button
                      >
                    </div>`:d}
            </form>
          `:d}
  `}function ml(n){if(!n.trim())return{};try{let e=JSON.parse(n);if(e&&typeof e=="object"&&!Array.isArray(e))return{params:e}}catch{}return"Parameters must be a JSON object, such as {}."}var ki=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.path="";this.method="getSupportedVersions";this.apiVersion="1.0";this.params="";this.pending=!1;this.error="";this.reply=null;this.request=new x;this.show=()=>{this.open=!0,this.error=""};this.close=e=>{e?.preventDefault(),this.reset(),A(this.host.updateComplete(),()=>this.host.root(),".api-probe-trigger")};S(this,["open","path","method","apiVersion","params","pending","error","reply"],()=>t.requestUpdate())}reset(){this.request.cancel(),this.open=!1,this.pending=!1,this.error="",this.reply=null}async send(e){let t=ml(this.params);if(typeof t=="string"){this.error=t;return}let i=this.request.start();this.pending=!0,this.error="",this.reply=null;try{let s=await Cs(this.connection,e,{path:this.path.trim(),method:this.method.trim(),api_version:this.apiVersion.trim(),...t});i()&&(this.reply={value:s})}catch(s){i()&&(this.error=s.message)}finally{i()&&(this.pending=!1)}}};function ur(n,e,t,i){let s=a=>r=>{n[a]=r.currentTarget.value};return o`
    <axis-dialog
      class="api-probe"
      .eventContext=${i}
      .dialogClass=${"api-probe-dialog"}
      .heading=${"Probe an API"}
      @axis-close=${n.close}
      @axis-cancel=${a=>n.close(a.detail)}
      .content=${o`
        <p>
          Send one read to a VAPIX JSON API on this device with its saved login,
          and see the reply as the device sends it. Only methods whose names
          start with get are sent, so a probe never changes the device.
        </p>
        <form
          @submit=${a=>{a.preventDefault(),n.pending||n.send(e.serial)}}
          @keydown=${z}
        >
          <fieldset ?disabled=${!t}>
            <label
              >Path
              <input
                name="path"
                required
                placeholder="/axis-cgi/example.cgi"
                autocomplete="off"
                spellcheck="false"
                .value=${n.path}
                @input=${s("path")}
            /></label>
            <label
              >Method
              <input
                name="method"
                required
                autocomplete="off"
                spellcheck="false"
                .value=${n.method}
                @input=${s("method")}
            /></label>
            <label
              >API version
              <input
                name="api-version"
                required
                autocomplete="off"
                .value=${n.apiVersion}
                @input=${s("apiVersion")}
            /></label>
            <label
              >Parameters (optional JSON object)
              <textarea
                name="params"
                rows="3"
                spellcheck="false"
                placeholder="{}"
                .value=${n.params}
                @input=${s("params")}
              ></textarea>
            </label>
            <div class="actions">
              <axis-button
                type="submit"
                variant="brand"
                .busy=${n.pending}
                ?disabled=${!t||n.pending}
                >Send read</axis-button
              >
            </div>
          </fieldset>
        </form>
        ${m("status",n.pending&&"Waiting for the device\u2026")}
        ${m("error",n.error)}
        ${n.reply?o`<h3>Reply</h3>
                <pre>${JSON.stringify(n.reply.value,null,2)}</pre>`:d}
      `}
    ></axis-dialog>
  `}function gl(n){if(n&&typeof n=="object"&&!Array.isArray(n)){if("topic_base"in n&&typeof n.topic_base=="string"&&n.topic_base&&n.topic_base!=="unknown")return n.topic_base;if("topic"in n&&typeof n.topic=="string"&&n.topic)return n.topic}return"Unknown topic"}var vl=1e3;function X(n,e){return n&&typeof n=="object"&&!Array.isArray(n)?n[e]:void 0}function Fe(n){return typeof n=="string"||typeof n=="number"?String(n):""}function hr(n){return n.charAt(0).toLocaleUpperCase()+n.slice(1)}function wl(n){let e=Fe(X(n,"source")),t=Fe(X(n,"id"));return t?`${e?hr(e):"Source"} ${t}`:e?hr(e):"No source"}function bl(n){let e=X(n,"library"),t=X(e,"support");if(t==="unsupported")return{support:t,reading:"Not supported by the library"};if(t==="filtered")return{support:t,reading:"Filtered by the library"};if(t!=="supported")return{support:"",reading:""};let i=X(e,"active");if(typeof i!="boolean")return{support:t,reading:"Library reading hidden"};let s=X(e,"rule")==="topic"?"topic mapping":"from value";return{support:t,reading:`Library: ${i?"active":"inactive"} (${s})`}}function fr(n){switch(n){case"supported":return"Supported: the library passes these events to subscribers whose topic filters match, such as the Home Assistant integration.";case"unsupported":return"Not supported: the library does not recognise this topic and drops its events, so integrations never receive them.";case"filtered":return"Filtered: the library recognises this topic but drops its events on purpose.";default:return""}}var Ai=(n,e=2)=>String(n).padStart(e,"0");function fe(n){let e=new Date(n);return`${Ai(e.getHours())}:${Ai(e.getMinutes())}:${Ai(e.getSeconds())}.${Ai(e.getMilliseconds(),3)}`}var yl=n=>typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>n()):setTimeout(n,16),_i=class{constructor(e,t,i=yl){this.connection=e;this.changed=t;this.schedule=i;this.open=!1;this.serial="";this.state="connecting";this.error="";this.entries=[];this.groups=new Set;this.sources=new Map;this.selection=null;this.received=!1;this.transport=null;this.fellBack=!1;this.dropped=0;this.active=!1;this.sequence=0;this.frameRequested=!1;S(this,["open","serial","state","error","selection","transport","fellBack","dropped"],t),S(this,["entries","groups","sources","received"],()=>this.renderNextFrame())}get events(){return this.entries.map(e=>e.event)}newestFirst(e){let t=[];for(let i=this.entries.length-1;i>=0;i--){let s=this.entries[i];(e===null||s.group===e)&&t.push(s)}return t}groupSources(e){return[...this.sources.get(e)??[]]}groupStatus(e){let t=new Set([...this.sources.get(e)?.values()??[]].map(i=>i.latest.support));return t.size===1&&t.has("unsupported")?"Not supported by the library":t.size===1&&t.has("filtered")?"Filtered by the library":t.has("unsupported")||t.has("filtered")?"Some sources are not delivered by the library":""}selectedSource(){let{topic:e=null,source:t=null}=this.selection??{},i=e===null?void 0:this.sources.get(e);if(!i?.size)return null;let s=t===null?void 0:i.get(t);return t!==null&&s?[t,s]:i.entries().next().value??null}sourceHistory(e,t){return this.newestFirst(e).filter(i=>i.source===t)}file(e){let t=e===null?[...this.sources.values()].flatMap(a=>[...a.values()]):this.groupSources(e).map(([,a])=>a);return`[
${[...new Set([...t.map(({latest:a})=>a),...this.newestFirst(e)])].sort((a,r)=>a.sequence-r.sequence).map(({event:a})=>JSON.stringify(a)).join(`,
`)}
]
`}add(e){let t=gl(e),i=`${Fe(X(e,"topic"))}\0${Fe(X(e,"id"))}`,s=X(e,"received_at"),a={sequence:this.sequence++,group:t,source:i,sourceLabel:wl(e),topic:Fe(X(e,"topic")),received:typeof s=="number"?s:Date.now(),state:Fe(X(e,"state")),operation:Fe(X(e,"operation")),...bl(e),text:JSON.stringify(e,null,2),event:e},r=this.entries.length+1-vl;this.entries=[...r>0?this.entries.slice(r):this.entries,a],this.groups.has(t)||(this.groups=new Set(this.groups).add(t));let c=new Map(this.sources.get(t)),l=c.get(i)?.count??0;c.set(i,{latest:a,count:l+1}),this.sources=new Map(this.sources).set(t,c),this.received=!0}renderNextFrame(){this.frameRequested||(this.frameRequested=!0,this.schedule(()=>{this.frameRequested=!1,this.changed()}))}show(e){if(this.open&&this.serial===e){this.active||this.start();return}this.close(),this.open=!0,this.serial=e,this.start()}start(){this.open&&(this.state="connecting",this.error="",this.received=!1,this.transport=null,this.fellBack=!1,this.dropped=0,this.active=!0,this.connection.startEvents(this.serial,{onEvent:e=>this.add(e),onReady:()=>{this.state="live"},onError:e=>{this.active=!1,this.state="error",this.error=e},onReconnecting:()=>{this.state="connecting",this.received=!1,this.fellBack=!0},onTransport:e=>{this.transport=e},onDropped:e=>{this.dropped=e}}))}droppedMessage(){if(!this.dropped)return"";let e=this.dropped.toLocaleString("en-US"),t=this.dropped===1?"event was":"events were";return`${e} ${t} dropped because events arrived faster than they could be shown.`}status(){if(this.state==="error")return this.error;let e=this.transport==="websocket"?" via WebSocket":this.transport==="rtsp"?this.fellBack?" via RTSP (WebSocket failed)":" via RTSP":"";return this.state==="connecting"?`Connecting to event stream${e}\u2026`:`Live events${e}`}select(e){this.selection={topic:e,source:null}}selectSource(e){this.selection&&(this.selection={...this.selection,source:e})}closeSelection(){this.selection=null}suspend(){this.connection.stopEvents(),this.active=!1,this.received=!1,this.open&&(this.state="connecting")}close(){this.connection.stopEvents(),this.open=!1,this.active=!1,this.serial="",this.entries.length&&(this.entries=[]),this.groups.size&&(this.groups=new Set),this.sources.size&&(this.sources=new Map),this.selection=null,this.error="",this.received=!1}};var $l=2e3,Pi=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.serial="";this.entries=[];this.error="";this.request=new x;this.shown=!0;S(this,["open","serial","entries","error"],()=>t.requestUpdate())}toggle(e,t){e!==this.serial&&this.reset(),this.serial=e,this.open=t,t?this.load():this.stop()}resume(){this.open&&this.serial&&this.shown&&this.load()}show(e){e!==this.shown&&(this.shown=e,e?this.resume():this.stop())}reset(){this.stop(),this.open=!1,this.serial="",this.entries=[],this.error=""}async clear(){let e=this.serial;if(!e||!this.host.connected())return;let t=this.request.start();try{await ds(this.connection,e),t()&&(this.entries=[],this.error="")}catch(i){t()&&(this.error=i.message)}finally{t()&&this.schedule()}}async load(){this.stop();let e=this.serial;if(!this.host.connected())return;let t=this.request.start();try{let i=await cs(this.connection,e);t()&&(this.entries=i.slice().reverse(),this.error="")}catch(i){t()&&(this.error=i.message)}finally{t()&&this.schedule()}}schedule(){clearTimeout(this.timer),this.open&&this.host.connected()&&(this.timer=setTimeout(()=>{this.load()},$l))}stop(){clearTimeout(this.timer),this.timer=void 0,this.request.cancel()}};function xl(n){return n.status===null?n.error:`HTTP ${n.status}`}function Cl(n){return n.status===null||n.status>=400}function Sl(n){let e=o`<time>${fe(n.started_at*1e3)}</time>
    <code>${n.method} ${n.path}</code> ·
    <span class=${Cl(n)?"error":""}
      >${xl(n)}</span
    >
    · ${n.duration_ms} ms`;return o`<li>
    ${n.body||n.response?o`<details>
            <summary>${e}</summary>
            ${n.body?o`<p>Sent</p>
                    <pre>${n.body}</pre>`:d}
            ${n.response?o`<p>Received</p>
                    <pre>${n.response}</pre>`:d}
          </details>`:o`<div>${e}</div>`}
  </li>`}function mr(n,e,t){let i=n.open&&n.serial===e,s=i?n.entries:[];return o`<details
    class="device-requests"
    ?open=${i}
    @toggle=${a=>{let r=a.currentTarget;r.open!==i&&n.toggle(e,r.open)}}
  >
    <summary>Device requests</summary>
    <p>
      The latest requests this server sent to the device, newest first.
      Passwords and tokens are redacted.
    </p>
    ${m("error",i&&n.error)}
    ${i&&!s.length&&!n.error?o`<p>No requests recorded yet.</p>`:d}
    <ol class="log">
      ${pe(s,a=>`${a.started_at}:${a.method}:${a.path}`,Sl)}
    </ol>
    <div class="actions">
      <axis-button
        ?disabled=${!t||!s.length}
        @click=${()=>{n.clear()}}
        >Clear requests</axis-button
      >
    </div>
  </details>`}var gr=C`
  .device-requests {
    padding-block-start: var(--axis-space-3);
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .device-requests > summary {
    font-weight: var(--axis-font-weight-medium);
  }
`;var Ei=class{constructor(e){this.host=e}key(e){return`view:${e}`}loadCache(e){return this.host.deviceViews.loadCache(e,t=>vs(this.host.connection,e,t),t=>this.hydrate(e,t),()=>this.host.devices().some(t=>t.serial===e))}hydrate(e,t){let i=this.host.devices().find(a=>a.serial===e);if(!i)return;let s=this.host.deviceViews.hydrate(i,t);this.host.applications.hydrate(e,t,s)}syncLoading(){if(this.host.events.open){this.host.state.loading=null;return}let e=this.key(this.host.state.deviceView),t=!this.host.interfaces.state.detailsOpen||this.host.interfaces.state.selected===null?null:this.host.interfaces.readKey(this.host.interfaces.state.selected),i=this.host.deviceViews.pending(this.host.state.selected,e)?e:t&&this.host.deviceViews.pending(this.host.state.selected,t)?t:null;this.host.state.loading=i===null?null:i===e?"view":"interface"}async read(e,t,i,s){return this.host.state.error="",this.host.deviceViews.read(e,t,i,s,()=>this.host.devices().some(a=>a.serial===e))}async show(e,t,i=!1){if(this.host.applications.applicationPending)return;if(this.host.interfaces.hide(),t==="Events"){this.host.applications.applicationsOpen&&this.host.applications.closeApplications(),this.host.state.selected=e,this.host.state.error="",this.host.state.loading=null,this.host.events.show(e);return}if(this.host.events.close(),t==="Applications")return this.host.applications.openApplications(e,i);if(this.host.applications.applicationsOpen&&this.host.applications.closeApplications(),this.host.state.selected!==e&&(this.host.state.selected=e,this.host.interfaces.update({selected:null})),this.host.state.deviceView!==t){let l=this.host.root().querySelector(".dialog-content");l&&(l.scrollTop=0)}this.host.state.selected=e,this.host.state.deviceView=t,this.loadCache(e);let s=this.key(t);if(this.syncLoading(),!i&&this.host.deviceViews.pending(e,s)){this.syncLoading();return}let a=this.host.deviceViews.refresh(e,t),r=this.host.deviceViews.data(e),c=t==="Health"?!!r.health:t==="APIs"?!!r.apis:!!r.interfaces;if(!i&&a?.error){this.host.deviceViews.clearPersisted(e,t),this.useCached();return}if(!i&&c&&!a?.persisted){t==="APIs"&&r.apis?.some(l=>l.id==="device-config")&&!r.interfaceResults?.has("device_configuration")&&!this.host.deviceViews.pending(e,"interface:device_configuration")&&!this.host.deviceViews.resultRefresh(e,"device_configuration")?.error&&this.host.interfaces.refreshConfigurationCatalog(e),this.useCached();return}return!i&&c&&a?.persisted&&this.host.deviceViews.clearPersisted(e,t),t==="Health"?this.read(e,s,()=>this.host.deviceViews.readCached(e,"Health",l=>gs(this.host.connection,e,l)),l=>{let u=this.host.deviceViews.data(e).health,h=l.firmware_version.trim(),g=l.serial===e&&!!h&&!["unknown","<unknown>","none","n/a"].includes(h.toLowerCase()),f=this.host.capabilities.get(e),w=!g||f&&f.firmware!==l.firmware_version||u&&(u.serial!==l.serial||u.product!==l.product||u.model!==l.model||u.firmware_version!==l.firmware_version);w&&(g&&u&&(u.serial!==l.serial||u.product!==l.product||u.model!==l.model||u.firmware_version!==l.firmware_version)&&this.host.broadcastCacheMessage({type:"device-changed",serial:e}),this.host.applications.invalidateDeviceReadData(e,s),this.host.capabilities.delete(e),this.host.applications.forget(e),f=void 0,this.host.state.selected===e&&this.host.interfaces.update({selected:null})),g&&!f&&(f={firmware:l.firmware_version},this.host.capabilities.set(e,f)),g&&!w&&f?.firmware===l.firmware_version&&this.host.deviceViews.restoreCapabilities(e),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),health:l}),this.host.serverSettings.loadFirmwareCatalog(),this.host.state.selected===e&&this.host.applications.applicationSupported===null&&this.host.applications.ensureApplicationSupport(e)}):t==="APIs"?this.read(e,s,()=>this.host.deviceViews.readCached(e,"APIs",l=>bs(this.host.connection,e,l)),l=>{this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),apis:l}),l.some(p=>p.id==="device-config")?this.host.interfaces.refreshConfigurationCatalog(e):this.host.deviceViews.invalidateResult(e,"device_configuration")}):this.read(e,s,()=>this.host.deviceViews.readCached(e,"Interfaces",l=>ys(this.host.connection,e,l)),l=>{let p=new Set(l.filter(h=>h.supported&&h.name!=="applications").map(h=>h.name)),u=new Map(this.host.deviceViews.data(e).interfaceResults);for(let h of u.keys())p.has(h)||u.delete(h);this.host.deviceViews.retainResults(e,p),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),interfaces:l,interfaceResults:u}),i&&this.host.state.selected===e&&this.host.state.deviceView==="Interfaces"&&this.host.interfaces.update({selected:null})})}useCached(){this.host.state.error="",this.syncLoading()}};function vt(n){return n==="Health"?"Device information":n}var kl=["data","views","withheld","results","pendingReads","warnings"];function In(n,e,t){n.views={...n.views,[e]:t}}function vr(n,e,t){n.results=new Map(n.results).set(e,t)}function mt(n,e,t){if(n.pendingReads.has(e)===t)return;let i=new Set(n.pendingReads);t?i.add(e):i.delete(e),n.pendingReads=i}function gt(n,e,t){if(n.warnings.get(e)===t)return;let i=new Map(n.warnings);t===void 0?i.delete(e):i.set(e,t),n.warnings=i}var Di=class{constructor(e){this.changed=e;this.devices=new Map;S(this,["devices"],e)}state(e){let t=this.devices.get(e);return t||(t={data:{},views:{},results:new Map,reads:new nt,pendingReads:new Set,cacheRequest:new x,cacheLoaded:!1,warnings:new Map,warningRequests:new nt},S(t,kl,this.changed),this.devices.set(e,t)),t}data(e){return this.state(e).data}setData(e,t){this.state(e).data=t}refresh(e,t){return this.state(e).views[t]}setRefresh(e,t,i){In(this.state(e),t,i)}clearPersisted(e,t){let i=this.state(e).views[t];i?.persisted&&In(this.state(e),t,{...i,persisted:!1})}resultRefresh(e,t){return this.state(e).results.get(t)}invalidateResult(e,t){let i=this.state(e),s=`interface:${t}`;i.reads.cancel(s),mt(i,s,!1);let a=i.results.get(t);a&&vr(i,t,{...a,stale:!0})}retainResults(e,t){let i=this.state(e);[...i.results.keys()].some(s=>!t.has(s))&&(i.results=new Map([...i.results].filter(([s])=>t.has(s))));for(let s of i.reads.keys())s.startsWith("interface:")&&!t.has(s.slice(10))&&(i.reads.cancel(s),mt(i,s,!1))}pending(e,t){return this.state(e).pendingReads.has(t)}status(e,t){if(this.pending(e,`view:${t}`))return"fetching";let i=this.state(e),s=t==="Health"?i.data.health:t==="APIs"?i.data.apis:i.data.interfaces,a=i.views[t];return a?.error?"error":s===void 0?"none":a&&!a.stale?"fresh":"cached"}resultStatus(e,t){if(this.pending(e,`interface:${t}`))return"fetching";let i=this.state(e),s=i.results.get(t);return s?.error?"error":i.data.interfaceResults?.has(t)?s&&!s.stale?"fresh":"cached":"none"}async read(e,t,i,s,a){let r=this.state(e),c=r.reads.start(t);mt(r,t,!0);let l=()=>this.devices.get(e)===r&&c()&&a(),p=t.startsWith("view:")?t.slice(5):void 0,u=t.startsWith("interface:")?t.slice(10):void 0,h=()=>p?r.views[p]:u===void 0?void 0:r.results.get(u),g=f=>{p?In(r,p,f):u!==void 0&&vr(r,u,f)};try{let f=await i();l()&&(s(f),g({refreshedAt:Date.now(),stale:!1,error:"",persisted:!1}))}catch(f){l()&&g({refreshedAt:h()?.refreshedAt??null,stale:!0,error:f.message,persisted:!1})}finally{this.devices.get(e)===r&&c()&&mt(r,t,!1)}}cancel(e,t){for(let[i,s]of this.devices)if(!(e!==void 0&&i!==e))for(let a of s.reads.keys())a!==t&&(s.reads.cancel(a),mt(s,a,!1),a.startsWith("view:")&&s.warningRequests.cancel(a.slice(5)))}markStale(e){this.cancel(e);for(let[t,i]of this.devices)e!==void 0&&t!==e||(i.views=Object.fromEntries(Object.entries(i.views).map(([s,a])=>[s,{...a,stale:!0}])),i.results=new Map([...i.results].map(([s,a])=>[s,{...a,stale:!0}])),i.withheld=void 0)}clearData(e,t=!1,i){this.cancel(e,i),this.invalidateCache(e);let s=this.state(e);s.data={},s.withheld=void 0,s.views=t&&s.views.Health?{Health:s.views.Health}:{},s.results=new Map}dismiss(e,t){this.cancel(e),this.invalidateCache(e);let i=this.state(e);i.withheld=t?{apis:i.data.apis??i.withheld?.apis,interfaces:i.data.interfaces??i.withheld?.interfaces,apiRefresh:i.data.apis===void 0?i.withheld?.apiRefresh:i.views.APIs,interfaceRefresh:i.data.interfaces===void 0?i.withheld?.interfaceRefresh:i.views.Interfaces}:void 0,i.data={},i.views={},i.results=new Map}restoreCapabilities(e){let t=this.state(e),i=t.withheld;if(!i)return;let s={...t.data},a={...t.views};s.apis===void 0&&i.apis!==void 0&&(s.apis=i.apis,i.apiRefresh&&(a.APIs=i.apiRefresh)),s.interfaces===void 0&&i.interfaces!==void 0&&(s.interfaces=i.interfaces,i.interfaceRefresh&&(a.Interfaces=i.interfaceRefresh)),t.data=s,t.views=a,t.withheld=void 0}remove(e){if(!this.devices.has(e))return;let t=new Map(this.devices);t.delete(e),this.devices=t}clear(){this.devices=new Map}retain(e){[...this.devices.keys()].some(t=>!e.has(t))&&(this.devices=new Map([...this.devices].filter(([t])=>e.has(t))))}invalidateCache(e){let t=this.state(e);t.cacheRequest.cancel(),t.cacheLoad=void 0,t.cacheLoaded=!1,t.warnings.size&&(t.warnings=new Map),t.warningRequests.cancelAll()}warnings(e,t){return[...this.state(e).warnings.entries()].filter(([i])=>i==="cache"||i===t||i.startsWith(`${t}:`)).map(([,i])=>i)}async readCached(e,t,i,s=""){let a=this.state(e),r=s?`${t}:${s}`:t,c=a.warningRequests.start(r),l=()=>this.devices.get(e)===a&&c(),p=!1,u=await i(h=>{p=!0,l()&&gt(a,r,h)});return!p&&l()&&gt(a,r,void 0),u}loadCache(e,t,i,s){let a=this.state(e);if(a.cacheLoaded)return Promise.resolve();if(a.cacheLoad)return a.cacheLoad;let r=a.cacheRequest.start(),c=()=>this.devices.get(e)===a&&r()&&s(),l=!1,p=t(u=>{l=!0,c()&&gt(a,"cache",u)}).then(({views:u})=>{c()&&(a.cacheLoaded=!0,l||gt(a,"cache",void 0),i(u))}).catch(u=>{c()&&gt(a,"cache",`Saved view data is unavailable: ${u.message}`)}).finally(()=>{c()&&(a.cacheLoad=void 0)});return a.cacheLoad=p,p}hydrate(e,t){let i=this.state(e.serial),s={...i.data},a={...i.views},r=t.health?.data,c=!s.health||!r||r.serial===e.serial&&r.firmware_version===s.health.firmware_version;return t.health&&!s.health&&(s.health={...t.health.data,target:e},a.Health={refreshedAt:t.health.refreshed_at,stale:!0,error:a.Health?.error??"",persisted:!0}),c&&t.apis&&!s.apis&&(s.apis=t.apis.data,a.APIs={refreshedAt:t.apis.refreshed_at,stale:!0,error:a.APIs?.error??"",persisted:!0}),c&&t.interfaces&&!s.interfaces&&(s.interfaces=t.interfaces.data,a.Interfaces={refreshedAt:t.interfaces.refreshed_at,stale:!0,error:a.Interfaces?.error??"",persisted:!0}),i.data=s,i.views=a,c}};var wr=[{key:"admin",label:"Administrator",type:"boolean"},{key:"operator",label:"Operator",type:"boolean"},{key:"viewer",label:"Viewer",type:"boolean"},{key:"ptz",label:"PTZ access",type:"boolean"}],br={io_port_management:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"state",label:"Circuit state",type:"string"},{key:"normal_state",label:"Normal circuit state",type:"string"},{key:"usage",label:"Usage",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"},{key:"readonly",label:"Read-only",type:"boolean"}]},light_control:{label:"Lights",singular:"Light",empty:"No lights reported.",fields:[{key:"light_type",label:"Type",type:"string"},{key:"enabled",label:"Enabled",type:"boolean"},{key:"light_state",label:"Light state",type:"boolean",onOff:!0},{key:"number_of_leds",label:"Number of LEDs",type:"number"},{key:"automatic_intensity_mode",label:"Automatic intensity",type:"boolean"},{key:"automatic_angle_of_illumination_mode",label:"Automatic illumination angle",type:"boolean"},{key:"synchronize_day_night_mode",label:"Synchronize with day/night mode",type:"boolean"},{key:"error",label:"Error reported",type:"boolean"},{key:"error_info",label:"Error details",type:"string"}]},pir_sensor_configuration:{label:"PIR sensors",singular:"Sensor",empty:"No PIR sensors reported.",fields:[{key:"sensitivity",label:"Sensitivity",type:"number"},{key:"configurable",label:"Sensitivity configurable",type:"boolean"}]},port_cgi:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"input_trigger",label:"Input trigger condition",type:"string"},{key:"output_active",label:"Active output condition",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"}]},users:{label:"Users",singular:"User",empty:"No users reported.",idAsTitle:!0,fields:wr},user_groups:{label:"Current account",singular:"User",empty:"No current account reported.",idAsTitle:!0,keyIsNotId:!0,fields:wr}};function wt(n){return n!==null&&typeof n=="object"&&!Array.isArray(n)}function yr(n,e){return n==null||n===""?"Not reported":typeof n=="boolean"?e.onOff?n?"On":"Off":n?"Yes":"No":String(n)}function $r(n,e,t,i){let s=Object.hasOwn(br,n)?br[n]:void 0;if(!s)return null;if(!wt(e))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;let a=[],r={id:"string"};s.named&&(r.name="string");for(let{key:l,type:p}of s.fields)r[l]=p;for(let[l,p]of Object.entries(e)){if(!wt(p)||typeof p.id!="string"||!s.keyIsNotId&&p.id!==l||Object.entries(p).some(([u,h])=>u==="port_settings"&&n==="port_cgi"?!wt(h)||Object.values(h).some(g=>typeof g!="string"):!Object.hasOwn(r,u)||h!==null&&(typeof h!==r[u]||typeof h=="number"&&!Number.isFinite(h))))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;a.push([l,p])}if(!a.length)return o`<p>${s.empty}</p>`;let c=(l,p)=>s.idAsTitle&&typeof p.id=="string"&&p.id?p.id:s.named&&typeof p.name=="string"&&p.name?p.name:`${s.singular} ${l}`;return o`
    <h3>${s.label}</h3>
    <ul class="group-list" role="list" aria-label=${s.label}>
      ${M(a,([l,p])=>c(l,p)).map(([l,p])=>{let u=p.sensitivity,h=o`<dl>
            ${s.idAsTitle?null:o`<dt>ID</dt>
                    <dd>${l}</dd>`}
            ${s.fields.map(f=>o`
                <dt>${f.label}</dt>
                <dd>
                  ${n==="pir_sensor_configuration"&&f.key==="sensitivity"&&typeof u=="number"?dt(u):yr(p[f.key],f)}
                </dd>
              `)}
            ${n==="port_cgi"&&wt(p.port_settings)?ht.filter(f=>!["direction","input_trigger","output_active"].includes(f.key)&&Object.hasOwn(p.port_settings,f.key)).map(f=>o`<dt>${f.label}</dt>
                          <dd>
                            ${yr(p.port_settings[f.key],{...f,type:"string"})}
                          </dd>`):null}
          </dl>`,g=n==="io_port_management"&&typeof p.direction=="string"&&typeof p.name=="string"&&typeof p.normal_state=="string"&&typeof p.state=="string"&&typeof p.usage=="string"&&typeof p.configurable=="boolean"&&typeof p.readonly=="boolean"?{direction:p.direction,name:p.name,normal_state:p.normal_state,state:p.state,usage:p.usage,configurable:p.configurable,readonly:p.readonly}:void 0;if(i&&(g||n==="port_cgi"&&typeof p.configurable=="boolean"&&(p.port_settings===void 0||wt(p.port_settings))&&Object.entries(p.port_settings??{}).every(([f,w])=>ht.some(_=>_.key===f)&&typeof w=="string")&&/^(0|[1-9]\d*)$/.test(l))){let f=g?{name:g.name,usage:g.usage,direction:g.direction,normal_state:g.normal_state}:p.port_settings??{},w=(g?Fn:ht).filter(({key:$})=>Object.hasOwn(f,$)&&(g||p.configurable||$!=="direction"&&$!=="usage")),_=p.direction==="output",D=g?["open","closed"].includes(g.state)&&["open","closed"].includes(g.normal_state)?g.state!==g.normal_state:void 0:i.states?.[l],y=i.enabled&&!g?.readonly;if(!w.length&&!_)return o`<li class="group">
                <h4>${c(l,p)}</h4>
                ${h}
              </li>`;let v=i.edit?.id===l?i.edit:null,R=v?Mn(v):!0;return o`<li class="edit-pair">
              <div class="group">
                <div class="split">
                  <h4>${c(l,p)}</h4>
                  <div class="actions">
                    ${_?o`<label>
                            <input
                              type="checkbox"
                              role="switch"
                              .checked=${D===!0}
                              ?disabled=${!y||!!i.edit||typeof D!="boolean"}
                              @change=${$=>{let T=$.currentTarget,W=D;T.checked=W===!0,typeof W=="boolean"&&(g?i.toggleManaged(l,g):i.toggle(l,W))}}
                            />
                            ${typeof D=="boolean"?"Output active":"Output state unavailable"}
                          </label>`:null}
                    ${!v&&w.length?o`<axis-button
                            data-port-edit=${l}
                            ?disabled=${!y||!!i.edit}
                            @click=${()=>i.start(l,p.configurable===!0,f,g)}
                            >Edit configuration</axis-button
                          >`:null}
                  </div>
                </div>
                ${h}
              </div>
              ${v?o`<section
                      class="group"
                      aria-label=${`Port ${l} configuration controls`}
                    >
                      <form
                        data-port-form
                        @submit=${$=>{$.preventDefault(),i.save()}}
                        @keydown=${z}
                      >
                        <h4>Configure port</h4>
                        ${g?o`<p>Changing direction or normal circuit state cancels a running sequence. Changing an output's normal state may also change its circuit.</p>`:null}
                        ${w.map($=>$.options?o`<label
                                >${$.label}
                                ${L({value:v.values[$.key],options:ue($.options),disabled:!y||g&&$.key==="direction"&&!g.configurable,onChange:T=>i.change($.key,T)})}
                              </label>`:o`<label
                                >${$.label}
                                <input
                                  type="text"
                                  inputmode=${"integer"in $&&$.integer?"numeric":"text"}
                                  .value=${v.values[$.key]}
                                  ?disabled=${!y}
                                  aria-invalid=${"integer"in $&&$.integer&&!/^-?\d+$/.test(v.values[$.key])}
                                  @input=${T=>i.change($.key,T.target.value)}
                                />
                              </label>`)}
                        ${m("error",!R&&"Enter valid port settings.")}
                        <div class="actions">
                          <axis-button
                            type="submit"
                            variant="brand"
                            ?disabled=${!y||!R||!Object.keys(wi(v)).length}
                            >Save configuration</axis-button
                          >
                          <axis-button
                            type="button"
                            ?disabled=${!y}
                            @click=${i.cancel}
                            >Cancel</axis-button
                          >
                        </div>
                      </form>
                    </section>`:null}
            </li>`}if(n==="pir_sensor_configuration"&&t&&p.configurable===!0&&typeof u=="number"&&u>=0&&u<=1&&Number.isSafeInteger(Number(l))&&String(Number(l))===l){let f=t.edit?.id===l?t.edit:null,w=Number(f?.value),_=!!f?.value.trim()&&Number.isFinite(w)&&w>=0&&w<=1;return o`<li class="edit-pair">
              <div class="group">
                <div class="split">
                  <h4>${c(l,p)}</h4>
                  ${f?null:o`<axis-button
                          data-pir-edit=${l}
                          ?disabled=${!t.enabled||!!t.edit}
                          @click=${()=>t.start(l,u)}
                          >Edit sensitivity</axis-button
                        >`}
                </div>
                ${h}
              </div>
              ${f?o`<section
                      class="group"
                      aria-label=${`Sensor ${l} sensitivity controls`}
                    >
                      <form
                        @submit=${D=>{D.preventDefault(),t.save()}}
                        @keydown=${z}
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
                            aria-label=${`Sensor ${l} sensitivity`}
                            .value=${_?f.value:String(f.previous)}
                            ?disabled=${!t.enabled}
                            @input=${D=>t.change(D.target.value)}
                          />
                        </label>
                        <label>
                          Value
                          <input
                            type="text"
                            inputmode="decimal"
                            .value=${f.value}
                            ?disabled=${!t.enabled}
                            aria-invalid=${!_}
                            @input=${D=>{let y=D.target,v=/^[+-]?\d*\.\d{3,}(?:e[+-]?\d+)?$/i.test(y.value)&&Number.isFinite(Number(y.value));v&&(y.value=dt(Number(y.value))),t.change(y.value,v)}}
                          />
                        </label>
                        ${m("error",!_&&"Enter a sensitivity from 0 to 1.")}
                        <div class="actions">
                          <axis-button
                            type="submit"
                            variant="brand"
                            ?disabled=${!t.enabled||!_||w===Number(dt(f.previous))}
                            >Save sensitivity</axis-button
                          >
                          <axis-button
                            type="button"
                            ?disabled=${!t.enabled}
                            @click=${t.cancel}
                            >Cancel</axis-button
                          >
                        </div>
                      </form>
                    </section>`:null}
            </li>`}return o`<li class="group">
            <h4>${c(l,p)}</h4>
            ${h}
          </li>`})}
    </ul>
  `}var xr={read:"Only reads the device",change:"Changes the device",follow:"Follows the device"},Cr=n=>n.slice(n.lastIndexOf(".")+1),Al=n=>n.slice(0,-Cr(n).length-1);function Sr(n,e,t,i,s){let a=e.filter(r=>j(n.search,r.name,r.description));return o`<section>
    <h3>Methods</h3>
    ${Y({label:"Search methods",value:n.search,onSearch:r=>{n.search=r}})}
    ${a.length?d:o`<p>No matching methods.</p>`}
    <axis-button-list
      .eventContext=${s}
      .label=${"Methods"}
      .items=${M(a,r=>r.name).map(r=>o`<li>
            <axis-button
              data-interface-method=${r.name}
              ?disabled=${!i}
              @click=${()=>n.open(t.serial,r)}
              ><span class="row-text">
                <span>${r.name}</span>
                <span class="meta">${r.description.split(`
`)[0]}</span>
                ${r.kind==="read"?d:o`<span class="meta">${xr[r.kind]}</span>`}
              </span></axis-button
            >
          </li>`)}
    ></axis-button-list>
  </section>`}function kr(n,e,t,i,s){let{method:a}=n;return o`<axis-dialog
    class="interface-method"
    .eventContext=${s}
    .dialogClass=${"interface-method-dialog"}
    .heading=${a?.name??"Method"}
    .subheading=${a?E(e,xr[a.kind]):""}
    .closeDisabled=${n.writing}
    @axis-close=${n.close}
    @axis-cancel=${n.close}
    .content=${a?_l(n,a,t,i):d}
  ></axis-dialog>`}function _l(n,e,t,i){let{serial:s}=t,a=e.kind==="follow";return o`
    <div class="stack">
      ${e.description.split(`

`).map(r=>o`<p>${r}</p>`)}
    </div>
    ${m("status",n.reading&&!n.current&&"Reading what the device has now\u2026")}
    ${V({error:n.readError,retry:`Retry ${e.current}`,disabled:!i||n.reading,onRetry:()=>{n.readCurrent(s)}})}
    <form
      novalidate
      aria-label=${e.name}
      @submit=${r=>{r.preventDefault(),n.submit(s)}}
      @keydown=${z}
    >
      ${e.values.length?o`<fieldset ?disabled=${!i||n.running}>
              ${e.chosen_by?Pl(n):d}
              ${["",...Object.keys(e.objects)].map(r=>El(n,e,r))}
            </fieldset>`:d}
      ${m("error",n.error)}
      <div class="actions">
        <axis-button
          type="submit"
          variant="brand"
          data-confirms="method"
          .busy=${n.running||n.following==="connecting"}
          ?disabled=${!i||n.running||n.confirming||n.following!==""}
          >${a?"Follow":"Call method"}</axis-button
        >
        ${a?o`<axis-button
                ?disabled=${!n.following}
                @click=${n.stop}
                >Stop</axis-button
              >`:d}
      </div>
    </form>
    ${n.confirming?I({id:"method",question:`Call ${e.name} on ${F(t)} (${s})?`,details:Ll(n,e),confirm:"Confirm call",disabled:!i,onConfirm:()=>{n.call(s)},onCancel:()=>{n.confirming=!1}}):d}
    ${n.reply?Rl(n.reply.value):d}
    ${a?Fl(n):d}
  `}function Pl(n){return o`<label>
    Start from
    ${L({value:n.chosen,options:[{value:"",label:"A new one"},...Object.entries(n.several).map(([e,t])=>({value:e,label:E(e,t.name)}))],onChange:n.choose})}
  </label>`}function El(n,e,t){let i=e.values.filter(({name:r})=>Al(r)===t);if(!i.length)return d;let s=i.map(r=>Dl(n,e,r));if(!t)return s;let a=e.required.includes(t)||t===Object.keys(e.objects)[0]&&e.values.every(({name:r})=>r.includes("."));return o`<details class="group" ?open=${a}>
    <summary>${t.slice(t.indexOf(".")+1)}</summary>
    <p>${e.objects[t]}</p>
    ${s}
  </details>`}function Dl(n,e,t){let{name:i,kind:s,choices:a}=t,r=n.text(i),c=n.current?.[i]==="",l=[t.description,s==="texts"&&a.length>0&&`Separate several with commas. Such as ${a.join(", ")}.`,e.required.includes(i)&&"Required."].filter(Boolean).join(" "),p=n.hidden(i)?"The device keeps the one it has":c?"Not reported":d,u=f=>n.type(i,f.currentTarget.value),h=s==="text"?a:[],g=`method-${i.replaceAll(".","-")}`;return o`<label>
    <span>${Cr(i)}</span>
    ${l?o`<span class="meta">${l}</span>`:d}
    ${s==="flag"?L({value:r,options:[...n.current?.[i]?[]:[{value:"",label:c?"Not reported":"Not set"}],...a.map(f=>({value:f,label:f}))],onChange:f=>n.type(i,f)}):s==="json"?o`<textarea
              rows=${Math.min(12,Math.max(3,r.split(`
`).length))}
              spellcheck="false"
              placeholder=${p}
              .value=${r}
              @input=${u}
            ></textarea>`:o`<input
              type=${s==="password"?"password":"text"}
              autocomplete="off"
              spellcheck="false"
              list=${h.length?g:d}
              placeholder=${p}
              .value=${r}
              @input=${u}
            />`}
    ${h.length?o`<datalist id=${g}>
            ${h.map(f=>o`<option value=${f}></option>`)}
          </datalist>`:d}
  </label>`}function Ll(n,e){let t=Object.entries(n.values);if(!t.length)return o`<p>No values are sent with it.</p>`;let i=new Set(e.values.filter(({kind:s})=>s==="password").map(({name:s})=>s));return o`<dl>
    ${t.map(([s,a])=>o`<dt>${s}</dt>
          <dd>
            ${i.has(s)?"a new password":[n.current?.[s],a||"empty"].filter(Boolean).join(" \u2192 ")}
          </dd>`)}
  </dl>`}function Rl(n){return n===null?m("status","Done. The device accepted the call."):o`<section>
        <h3>Result</h3>
        <pre>${JSON.stringify(n,null,2)}</pre>
      </section>`}function Ar(n){if(!n||typeof n!="object")return String(n);let e=Object.entries(n);for(let[i,s]of e)if((i==="topic"||i==="method")&&typeof s=="string")return s;let t=e.find(([,i])=>i&&typeof i=="object");return t?Ar(t[1]):"Item"}function Fl(n){return o`${m("status",n.following==="live"&&"Following. What happens shows here, newest first.")}
    <ol class="log">
      ${pe(n.followed,e=>e.sequence,e=>o`<li>
            <details>
              <summary>
                <time>${fe(e.received)}</time>
                ${Ar(e.item)}
              </summary>
              <pre>${JSON.stringify(e.item,null,2)}</pre>
            </details>
          </li>`)}
    </ol>`}var Li=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i}renderFirmware(e,t,i){if(!ct(i))return m("error","Invalid firmware status response.");let s=this.interfaces.state,a=i.status,r=a.active_firmware_part===null,c=t&&!s.firmwarePending&&this.views.resultStatus(e.serial,"firmware_management")==="fresh",l=a.inactive_firmware_version,p=s.firmwareConfirm,u=(f,w,_,D)=>o`<div class="split">
          <span class="row-text">
            <span>${D}</span>
            <span class="meta">firmware_management · ${_}</span>
          </span>
          <axis-button
            data-confirms=${w}
            variant=${w==="purge"||w==="factory_default"?"danger":"neutral"}
            ?disabled=${!c||p!==null}
            @click=${()=>this.interfaces.update({firmwareConfirm:w,firmwareMessage:""})}
            >${f}</axis-button
          >
        </div>
        ${p===w?this.renderConfirm(e,c,f):d}`,h=[["Previous firmware",l??""],["Last upgrade",be(a.last_upgrade_at)],["Pending commit",a.pending_commit??""]].filter(f=>f[1]!==""),g=!r&&a.is_committed===!1;return o`
      <section class="group" aria-label="Firmware status">
        <div class="actions">
          <h3>Running ${a.active_firmware_version}</h3>
          ${r?o`<span class="meta">Legacy firmware upgrade</span>`:a.is_committed===!0?o`<span class="badge" data-kind="success">Committed</span>`:a.is_committed===!1?o`<span class="badge" data-kind="warning"
                      >Not
                      committed${a.time_to_rollback!==null?` \xB7 rolls back in ${a.time_to_rollback} s`:""}</span
                    >`:d}
        </div>
        ${h.length?o`<dl>
                ${h.map(([f,w])=>o`<dt>${f}</dt>
                      <dd>${w}</dd>`)}
              </dl>`:d}
        ${r?d:o`<details>
                <summary>Details</summary>
                <dl>
                  <dt>Active part</dt>
                  <dd>${a.active_firmware_part}</dd>
                  <dt>Committed</dt>
                  <dd>
                    ${a.is_committed===null?"Not reported":a.is_committed?"Yes":"No"}
                  </dd>
                  <dt>Rollback time at last read</dt>
                  <dd>
                    ${a.time_to_rollback===null?"Not reported":`${a.time_to_rollback} seconds`}
                  </dd>
                  <dt>Supported API versions</dt>
                  <dd>${i.versions.join(", ")||"None reported"}</dd>
                </dl>
              </details>`}
        ${Ra(this.host.online,e.serial,this.host.online.result?.devices[e.serial]?.model||e.model,a.active_firmware_version,t)}
      </section>
      <p class="meta">
        Firmware actions require administrator access. Refresh status before
        making changes.
      </p>
      ${g?o`<section class="group" aria-label="Commit">
              <h3>Commit</h3>
              ${u("Commit firmware","commit","commit",`Keep ${a.active_firmware_version} as the running firmware.`)}
              ${a.time_to_rollback!==null?u("Stop automatic rollback","stop_auto","stopAuto","Stop the rollback timer without committing."):d}
            </section>`:d}
      <section class="group" aria-label="Upgrade">
        <h3>Upgrade</h3>
        <div class="split">
          <span class="row-text">
            <span
              >${a.is_committed===!1?"Commit the active firmware before upgrading.":"Install an image from the firmware folder or a file."}</span
            >
            <span class="meta"
              >${r?"firmwareupgrade.cgi":"firmware_management \xB7 upgrade"}</span
            >
          </span>
          <axis-button
            class="firmware-upgrade-trigger"
            variant="brand"
            ?disabled=${!c||a.is_committed===!1}
            @click=${this.interfaces.firmware.openUpgrade}
            >Upgrade firmware</axis-button
          >
        </div>
      </section>
      ${!r&&l!==null?o`<section class="group" aria-label="Roll back">
              <h3>Roll back</h3>
              ${u(`Roll back to ${l}`,"rollback","rollback","Restart into the previous firmware and its configuration.")}
            </section>`:d}
      ${r?d:o`<section
              class="group"
              data-tone="danger"
              aria-label="Danger zone"
            >
              <h3>Danger zone</h3>
              ${l!==null&&a.is_committed===!0?u("Purge previous firmware","purge","purge",`Remove ${l}; rolling back is no longer possible.`):d}
              ${u("Factory default","factory_default","factoryDefault","Reset settings and applications. A hard reset also resets the network address.")}
            </section>`}
    `}renderConfirm(e,t,i){let s=this.interfaces.state,a=s.firmwareConfirm;if(!a)return d;let r={upgrade:"",commit:"",rollback:"The device reboots and restores the previous configuration; application data is not rolled back.",purge:"The previous firmware is removed and rollback will no longer be possible.",stop_auto:"Stopping the timer does not commit the firmware.",factory_default:"The device reboots and removes or resets applications. Hard reset also resets the network address."}[a];return I({id:a,question:`${i} on ${F(e)} (${e.serial})?`,details:r?o`<p>${r}</p>
            ${a==="factory_default"?o`<label
                    >Reset mode
                    ${L({value:s.firmwareMode==="hard"?"hard":"soft",options:[{value:"soft",label:"Soft"},{value:"hard",label:"Hard"}],disabled:s.firmwarePending,onChange:c=>this.interfaces.update({firmwareMode:c})})}</label
                  >`:d}`:d,confirm:`Confirm ${a.replace("_"," ").replace("stop auto","stop")}`,variant:a==="factory_default"||a==="purge"?"danger":"brand",busy:s.firmwarePending,disabled:!t,onConfirm:()=>{this.interfaces.firmware.write(e.serial)},onCancel:()=>this.interfaces.update({firmwareConfirm:null})})}renderFirmwareUpgrade(e,t){let i=this.interfaces.state,s=this.interfaces.firmware,a=this.views.data(e.serial).interfaceResults?.get("firmware_management"),r=ct(a)?a.status:null,c=r?.active_firmware_part===null,l=t&&!i.firmwarePending&&r!==null&&r.is_committed!==!1&&this.views.resultStatus(e.serial,"firmware_management")==="fresh",p=[...this.interfaces.firmwareMatches(e.serial)].sort((y,v)=>le(y.image.version,v.image.version)),u=i.firmwareImage?p.find(y=>y.image.filename===i.firmwareImage?.filename)??null:null,h=i.firmwareImage?i.firmwareImage.version||i.firmwareImage.filename:i.firmwareFile?.name??"",g=["default","never"].includes(i.firmwareRollback)?i.firmwareRollback:"minutes",f={none:"Keep settings",soft:"Soft factory default",hard:"Hard factory default"}[i.firmwareMode],w={default:"commit by device default",never:"commit manually",boot:"commit on boot",started:"commit after startup"}[i.firmwareCommit],_=g==="default"?"default rollback":g==="never"?"no automatic rollback":`roll back after ${i.firmwareRollback||"?"} minutes`,D=y=>y==="newer"?o`<span class="badge" data-kind="success">Newer</span>`:y==="older"?o`<span class="badge" data-kind="warning"
              >Older · downgrade</span
            >`:o`<span class="badge">Version unknown</span>`;return o`
      <axis-dialog
        class="firmware-upgrade"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"firmware-upgrade-dialog"}
        .heading=${`Upgrade ${F(e)}`}
        .subheading=${E(e.model,e.serial,r&&`running ${r.active_firmware_version}`)}
        .closeDisabled=${i.firmwarePending}
        .preventDrops=${!0}
        @axis-close=${s.closeUpgrade}
        @axis-cancel=${s.closeUpgrade}
        .content=${o`
          ${m("error",!l&&!i.firmwarePending&&"Firmware status is not fresh, the device is disconnected, or the active firmware needs to be committed. Close this dialog and refresh the interface before upgrading.")}
          <fieldset ?disabled=${!l}>
            <legend><h3>1 · Choose an image</h3></legend>
            ${p.map(y=>o`<label
                  class="group choice"
                  ?data-selected=${y===u}
                >
                  <input
                    type="radio"
                    name="firmware-image"
                    .checked=${y===u}
                    @change=${()=>s.chooseImage(y)}
                  />
                  <span class="row-text">
                    <span>${y.image.version||"Unknown version"}</span>
                    <span class="meta"
                      >${y.image.filename} · server folder</span
                    >
                  </span>
                  ${D(y.comparison)}
                </label>`)}
            ${p.length?d:o`<p>No images for this model are in the firmware folder. Download one from Published releases, or upload a file.</p>`}
            ${je({label:"Firmware file drop area",title:i.firmwareFile?`Upload ${i.firmwareFile.name}`:"Upload a .bin file",hint:"Drop a file here or choose one \xB7 up to 1 GiB",accept:".bin",disabled:!l,dragging:i.firmwareDragging,selected:i.firmwareFile!==null,onDragging:y=>this.interfaces.update({firmwareDragging:y}),onFiles:y=>s.selectFile(y),onOther:()=>this.interfaces.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Drop one firmware file."})})}
            <p class="meta">
              Images are matched by model and image metadata. The device checks
              signatures and compatibility.
            </p>
          </fieldset>
          ${h?o`<section
                  class="group"
                  aria-labelledby="firmware-summary-heading"
                >
                  <h3 id="firmware-summary-heading">2 · What will happen</h3>
                  <p>
                    ${r?.active_firmware_version??"Unknown"} → ${h}
                  </p>
                  <ul>
                    <li>
                      The device reboots and is unreachable for a few minutes.
                    </li>
                    ${!c&&r?.inactive_firmware_version?o`<li>The previous firmware (${r.inactive_firmware_version}) is removed, even if the upgrade fails.</li>`:d}
                    ${i.firmwareDowngrade&&i.firmwareMode!=="hard"?o`<li class="warning">Keeping settings is not supported when downgrading; a hard factory default is recommended.</li>`:d}
                    <li>
                      ${i.firmwareMode==="none"?"Settings are kept.":i.firmwareMode==="soft"?"Settings are reset except the network address; applications are removed or reset.":"All settings are reset, including the network address; applications are removed."}
                    </li>
                  </ul>
                </section>`:d}
          <section aria-label="Upgrade options">
            <div class="split">
              <div class="row-text">
                <h3>${h?"3 \xB7 Options":"Options"}</h3>
                <p class="meta">
                  ${c?f:`${f} \xB7 ${w} \xB7 ${_}`}
                </p>
              </div>
              <axis-button
                .expanded=${i.firmwareOptionsOpen}
                @click=${()=>this.interfaces.update({firmwareOptionsOpen:!i.firmwareOptionsOpen})}
                >${i.firmwareOptionsOpen?"Hide options":"Show options"}</axis-button
              >
            </div>
            ${i.firmwareOptionsOpen?o`<div class="group stack">
                    <label
                      >Settings
                      ${L({value:i.firmwareMode,options:[{value:"none",label:"Keep settings"},{value:"soft",label:"Soft factory default",disabled:c},{value:"hard",label:"Hard factory default"}],disabled:!l,onChange:y=>this.interfaces.update({firmwareMode:y})})}</label
                    >
                    ${c?d:o`<label
                              >Commit
                              ${L({value:i.firmwareCommit,options:[{value:"default",label:"Device default"},{value:"never",label:"Manually"},{value:"boot",label:"On boot"},{value:"started",label:"After startup"}],disabled:!l,onChange:y=>this.interfaces.update({firmwareCommit:y})})}</label
                            >
                            <div class="field-action">
                              <label
                                >Automatic rollback
                                ${L({value:g,options:[{value:"default",label:"Device default"},{value:"never",label:"Never"},{value:"minutes",label:"After minutes"}],disabled:!l,onChange:y=>this.interfaces.update({firmwareRollback:y==="minutes"?"":y,firmwareFileError:""})})}</label
                              >
                              ${g==="minutes"?o`<label
                                      >Rollback after minutes
                                      <input
                                        type="number"
                                        min="1"
                                        inputmode="numeric"
                                        .value=${i.firmwareRollback}
                                        ?disabled=${!l}
                                        @input=${y=>this.interfaces.update({firmwareRollback:y.currentTarget.value,firmwareFileError:""})}
                                    /></label>`:d}
                            </div>`}
                  </div>`:d}
          </section>
          ${m("error",i.firmwareFileError)}
          ${m("status",i.firmwarePending&&"Uploading firmware and requesting upgrade\u2026")}
          <p class="meta">firmware_management · upgrade</p>
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${i.firmwarePending}
              ?disabled=${!l||!h}
              @click=${()=>{this.interfaces.update({firmwareConfirm:"upgrade"}),s.write(e.serial)}}
              >${i.firmwareImage?`${i.firmwareDowngrade?"Downgrade":"Upgrade"} to ${h}`:i.firmwareFile?"Upgrade with file":"Choose an image"}</axis-button
            >
            <axis-button
              ?disabled=${i.firmwarePending}
              @click=${s.closeUpgrade}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `}};var Ri=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i}renderMdnsSd(e,t,i){let s=_n(i);if(!s)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let a=this.interfaces.state,r=a.mdnsEdit?.serial===e.serial?a.mdnsEdit:null,c=r&&!a.mdnsPending&&(s.enabled!==r.previous.enabled||s.friendly_name!==r.previous.friendly_name),l=t&&!a.mdnsPending&&!a.mdnsScanPending&&!a.mdnsScanConfirming&&!r?.conflict&&!c&&this.views.resultStatus(e.serial,"device_configuration.mdnssd")==="fresh",p=Number(a.mdnsScanSeconds),u=/^\d+$/.test(a.mdnsScanSeconds)&&p>=1&&p<=15;return o`
      <p>
        Settings from the last interface read. Changes are not sent until saved.
      </p>
      <label>
        <input
          type="checkbox"
          data-mdns-field="enabled"
          .checked=${r&&r.values.enabled!==r.previous.enabled?r.values.enabled:s.enabled}
          ?disabled=${!l}
          @change=${h=>this.interfaces.mdns.change(e.serial,s,{field:"enabled",value:h.target.checked})}
        />
        Enable mDNS-SD
      </label>
      ${r&&r.values.enabled!==r.previous.enabled?o` ${r.values.enabled?d:o`<p>Disabling mDNS-SD may make this device harder to discover on the network.</p>`}
              <div class="actions">
                <axis-button
                  variant="brand"
                  ?disabled=${!l}
                  @click=${()=>this.interfaces.mdns.save("enabled")}
                  >Save enabled state</axis-button
                >
              </div>`:d}
      <form
        @submit=${h=>{h.preventDefault(),this.interfaces.mdns.save("friendly_name")}}
        @keydown=${z}
      >
        <div class="field-action">
          <label>
            Friendly name
            <input
              type="text"
              data-mdns-field="friendly_name"
              .value=${r&&r.values.friendly_name!==r.previous.friendly_name?r.values.friendly_name:s.friendly_name}
              ?disabled=${!l}
              @input=${h=>this.interfaces.mdns.change(e.serial,s,{field:"friendly_name",value:h.target.value})}
            />
          </label>
          ${r&&r.values.friendly_name!==r.previous.friendly_name?o`<axis-button
                  type="submit"
                  variant="brand"
                  ?disabled=${!l}
                  >Save friendly name</axis-button
                >`:d}
        </div>
      </form>
      ${r?o`<div class="actions">
              <axis-button
                ?disabled=${a.mdnsPending}
                @click=${this.interfaces.mdns.cancel}
                >Discard changes</axis-button
              >
            </div>`:d}
      ${c&&!r?.conflict?m("error","Settings changed since editing. Discard changes and review the latest values before trying again."):d}
      <section aria-label="mDNS-SD discovery">
        <h3>Discover network services</h3>
        <p>
          The device will scan its network; this does not change its settings.
        </p>
        <form
          @submit=${h=>{h.preventDefault(),this.interfaces.update({mdnsScanConfirming:!0,mdnsScanError:""})}}
          @keydown=${z}
        >
          <label>
            Service types (comma-separated)
            <input
              type="text"
              placeholder="_axis-video._tcp"
              .value=${a.mdnsScanServices}
              ?disabled=${a.mdnsScanPending||a.mdnsScanConfirming}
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
              .value=${a.mdnsScanSeconds}
              ?disabled=${a.mdnsScanPending||a.mdnsScanConfirming}
              @input=${h=>this.interfaces.update({mdnsScanSeconds:h.target.value})}
            />
          </label>
          ${m("error",!u&&"Enter a whole number from 1 to 15 seconds.")}
          <div class="actions">
            <axis-button
              type="submit"
              data-confirms="mdns-scan"
              ?disabled=${!t||a.mdnsPending||a.mdnsScanPending||a.mdnsScanConfirming||!!r||!u}
              >Review scan</axis-button
            >
          </div>
        </form>
        ${a.mdnsScanConfirming?I({id:"mdns-scan",question:`Scan for ${p} seconds for ${a.mdnsScanServices.trim()||"an empty service list"}?`,confirm:"Confirm scan",disabled:!t||a.mdnsScanPending,onConfirm:()=>{this.interfaces.mdns.scan(e.serial)},onCancel:()=>this.interfaces.update({mdnsScanConfirming:!1})}):d}
        ${m("status",a.mdnsScanPending&&(a.mdnsScanSerial===e.serial?"The device is scanning\u2026":"A scan on another device is still running\u2026"))}
        ${m("error",a.mdnsScanError)}
        ${a.mdnsScanResults?a.mdnsScanResults.length?o`<ul class="group-list" role="list">
                  ${a.mdnsScanResults.map(h=>o`<li class="group">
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
                        ${h.device_services.length?o`<ul class="group-list" role="list">
                                ${h.device_services.map(g=>o`<li class="group">
                                      <dl>
                                        <dt>Name</dt>
                                        <dd>${g.name}</dd>
                                        <dt>Port</dt>
                                        <dd>${g.port}</dd>
                                        <dt>TXT</dt>
                                        <dd>${g.txt}</dd>
                                      </dl>
                                    </li>`)}
                              </ul>`:o`<p>No services reported.</p>`}
                      </li>`)}
                </ul>`:o`<p>No devices found.</p>`:d}
      </section>
    `}};function Tn(n,e){let t=n.find(s=>s.name===e.function),i=t?.patterns.find(s=>s.name===e.pattern);return{chosen:t,pattern:i}}var Fi=class{constructor(e){this.interfaces=e}renderSirenConfiguration(e,t,i){let s=Za(i);if(!s)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let a=this.interfaces.sirenConfig,r=s.functions.flatMap(c=>c.tasks.map(l=>({function:c,task:l})));return o`
      <h3>Running now</h3>
      <p>As of the last read; Refresh reads it again.</p>
      ${r.length?o`<ul class="group-list" role="list" aria-label="Running now">
              ${r.map(({function:c,task:l})=>this.task(e,t,c,l))}
            </ul>`:o`<p>Nothing is running.</p>`}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          @click=${()=>{a.send(e.serial,{action:"stop",stop_all:!0},"Stopped every task")}}
          >Stop all</axis-button
        >
      </div>
      ${this.startForm(e,t,s.functions)}
      <h3>Functions</h3>
      <ul class="group-list" role="list" aria-label="Functions">
        ${s.functions.map(c=>this.function(e,t,c))}
      </ul>
      ${s.maintenance.supported?o`<h3>Maintenance mode</h3>
              <p>
                ${s.maintenance.running?"Maintenance mode is on.":"Maintenance mode is off."}
              </p>
              <div class="actions">
                <axis-button
                  ?disabled=${!t}
                  @click=${()=>{a.send(e.serial,{action:"maintenance",running:!s.maintenance.running},s.maintenance.running?"Stopped maintenance mode":"Started maintenance mode")}}
                  >${s.maintenance.running?"Stop maintenance mode":"Start maintenance mode"}</axis-button
                >
              </div>`:d}
      <h3>Profiles</h3>
      ${s.profiles.length?o`<ul class="group-list" role="list" aria-label="Profiles">
              ${s.profiles.map(c=>this.profile(e,t,c,s.functions))}
            </ul>`:o`<p>No profiles are stored on the device.</p>`}
      ${this.profileForm(e,t)}
    `}setting(e,t,i){let s=this.interfaces.sirenConfig,a=s.value(i.key,i.current),r=i.current===""||i.options.some(([c])=>c===i.current)?i.options:[[i.current,i.current],...i.options];return o`<div class="field-action">
      <label
        >${i.label}
        ${L({value:a,options:[...i.empty!==void 0||i.current===""?[{value:"",label:i.empty??"Not reported"}]:[],...r.map(([c,l])=>({value:c,label:l}))],disabled:!t,onChange:c=>s.edit(i.key,c)})}
      </label>
      <axis-button
        ?disabled=${!t||a===i.current||a===""&&i.empty===void 0}
        aria-label=${`Change ${i.label.toLowerCase()} of ${i.target}`}
        @click=${()=>{s.send(e.serial,i.change(a),`Changed ${i.label.toLowerCase()} of ${i.target}`)}}
        >Change</axis-button
      >
    </div>`}task(e,t,i,s){let a=i.name,r=`${a} task ${s.id}`,l=i.patterns.find(p=>p.name===s.pattern)?.intensities??[];return o`<li class="group">
      <h4>${s.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${a}</dd>
        <dt>Task ID</dt>
        <dd>${s.id}</dd>
        <dt>Intensity</dt>
        <dd>${s.intensity??"Not reported"}</dd>
        <dt>Priority</dt>
        <dd>${s.priority??"Not reported"}</dd>
        <dt>Left</dt>
        <dd>${s.durationLeft??"Not reported"}</dd>
        <dt>Profile</dt>
        <dd>${s.profile??"None"}</dd>
      </dl>
      ${l.length?this.setting(e,t,{key:`task:${a}:${s.id}:intensity`,label:"Intensity",target:r,current:s.intensity===null?"":String(s.intensity),options:l.map(p=>[String(p),String(p)]),change:p=>({action:"change-task",function:a,task_id:s.id,setting:"intensity",value:Number(p)})}):d}
      ${i.beamShape?.shapes.length?this.setting(e,t,{key:`task:${a}:${s.id}:beam`,label:"Beam shape",target:r,current:s.beamShape??"",options:i.beamShape.shapes.map(p=>[p,p]),change:p=>({action:"change-task",function:a,task_id:s.id,setting:"beam_shape",value:p})}):d}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          aria-label=${`Stop ${r}`}
          @click=${()=>{this.interfaces.sirenConfig.send(e.serial,{action:"stop",function:a,task_id:s.id},`Stopped ${r}`)}}
          >Stop</axis-button
        >
      </div>
    </li>`}function(e,t,i){let s=this.interfaces.sirenConfig;return o`<li class="group">
      <h4>${i.name}</h4>
      <dl>
        <dt>Kind</dt>
        <dd>${i.functionClass||"Not reported"}</dd>
        <dt>Power</dt>
        <dd>${i.limitedPower?"Limited; fewer intensities":"Full"}</dd>
        <dt>Patterns</dt>
        <dd>${i.patterns.length}</dd>
      </dl>
      ${i.beamShape?.shapes.length?this.setting(e,t,{key:`beam:${i.name}`,label:"Default beam shape",target:i.name,current:i.beamShape.current??"",options:i.beamShape.shapes.map(a=>[a,a]),change:a=>({action:"set-default-beam-shape",function:i.name,beam_shape:a})}):d}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          aria-label=${`Stop all on ${i.name}`}
          @click=${()=>{s.send(e.serial,{action:"stop",function:i.name},`Stopped ${i.name}`)}}
          >Stop</axis-button
        >
        ${i.healthCheck?o`<axis-button
                ?disabled=${!t}
                aria-label=${`Run the health check of ${i.name}`}
                title="The check may sound or light up the function."
                @click=${()=>{s.send(e.serial,{action:"health-check",function:i.name},`${i.name} health check`)}}
                >Health check</axis-button
              >`:d}
      </div>
    </li>`}remove(e,t,i){let s=this.interfaces.sirenConfig;return o`<axis-button
      data-confirms=${t}
      variant="danger"
      ?disabled=${!e||this.interfaces.state.sirenConfigRemoving===t}
      aria-label=${`Remove ${i}`}
      @click=${()=>s.confirmRemove(t)}
      >Remove</axis-button
    >`}removing(e,t,i,s,a){let r=this.interfaces.sirenConfig;return this.interfaces.state.sirenConfigRemoving!==i?d:I({id:i,question:`Remove ${s} from the device?`,confirm:"Confirm removal",variant:"danger",disabled:!t,onConfirm:()=>{r.send(e.serial,a,`Removed ${s}`)},onCancel:()=>r.confirmRemove(null)})}profile(e,t,i,s){let a=this.interfaces.sirenConfig,r=this.interfaces.state.sirenConfigFunctionDraft.profile===i.name,c=s.filter(l=>l.patterns.length&&!i.functions.some(p=>p.function===l.name));return o`<li class="group">
      <h4>${i.name}</h4>
      <dl>
        <dt>Description</dt>
        <dd>${i.description||"Not reported"}</dd>
        <dt>Starts with the device</dt>
        <dd>${i.resumeOnStartup?"Yes":"No"}</dd>
      </dl>
      ${i.functions.length?o`<ul
              class="group-list"
              role="list"
              aria-label=${`Functions in ${i.name}`}
            >
              ${i.functions.map(l=>this.profileFunction(e,t,i.name,l,s))}
            </ul>`:o`<p>The profile uses no functions yet.</p>`}
      ${r?this.functionForm(e,t,i.name,c):d}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          aria-label=${`Start profile ${i.name}`}
          @click=${()=>{a.send(e.serial,{action:"start-profile",profile:i.name},`Started profile ${i.name}`)}}
          >Start</axis-button
        >
        <axis-button
          ?disabled=${!t}
          aria-label=${`Stop profile ${i.name}`}
          @click=${()=>{a.send(e.serial,{action:"stop",profile:i.name},`Stopped profile ${i.name}`)}}
          >Stop</axis-button
        >
        ${c.length?o`<axis-button
                ?disabled=${!t}
                ?expanded=${r}
                aria-label=${`Add a function to ${i.name}`}
                @click=${()=>a.openFunctionForm(r?"":i.name)}
                >Add function</axis-button
              >`:d}
        ${this.remove(t,`profile:${i.name}`,`profile ${i.name}`)}
      </div>
      ${this.removing(e,t,`profile:${i.name}`,`profile ${i.name}`,{action:"remove-profile",profile:i.name})}
    </li>`}profileFunction(e,t,i,s,a){let r=a.find(p=>p.name===s.function),c=r?.patterns.find(p=>p.name===s.pattern)?.intensities??[],l=`${s.function} in ${i}`;return o`<li class="group">
      <h5>${s.function}: ${s.pattern||"Not reported"}</h5>
      <dl>
        <dt>Priority</dt>
        <dd>${s.priority??"Pattern default"}</dd>
      </dl>
      ${c.length?this.setting(e,t,{key:`profile:${i}:${s.function}:intensity`,label:"Intensity",target:l,current:s.intensity===null?"":String(s.intensity),options:c.map(p=>[String(p),String(p)]),change:p=>({action:"change-profile-function",profile:i,function:s.function,setting:"intensity",value:Number(p)})}):d}
      ${r?.beamShape?.shapes.length?this.setting(e,t,{key:`profile:${i}:${s.function}:beam`,label:"Beam shape",target:l,current:s.beamShape??"",empty:"The light's default",options:r.beamShape.shapes.map(p=>[p,p]),change:p=>({action:"change-profile-function",profile:i,function:s.function,setting:"beam_shape_override",value:p||null})}):d}
      <div class="actions">
        ${this.remove(t,`function:${i}:${s.function}`,`${s.function} from profile ${i}`)}
      </div>
      ${this.removing(e,t,`function:${i}:${s.function}`,`${s.function} from profile ${i}`,{action:"remove-profile-function",profile:i,function:s.function})}
    </li>`}functionForm(e,t,i,s){let a=this.interfaces.state.sirenConfigFunctionDraft,r=this.interfaces.sirenConfig;return o`<div
      class="stack"
      role="group"
      aria-label=${`Add a function to ${i}`}
    >
      ${this.patternFields(t,s,a,(c,l)=>r.changeFunction(c,l))}
      <div class="actions">
        <axis-button
          variant="brand"
          ?disabled=${!t||!Tn(s,a).pattern}
          @click=${()=>{r.addProfileFunction(e.serial)}}
          >Add</axis-button
        >
        <axis-button @click=${()=>r.openFunctionForm("")}
          >Cancel</axis-button
        >
      </div>
    </div>`}profileForm(e,t){let i=this.interfaces.state.sirenConfigProfileDraft,s=this.interfaces.sirenConfig;return o`<h3>Add a profile</h3>
      <div role="group" aria-label="Add a profile">
        <form
          @submit=${a=>{a.preventDefault(),s.addProfile(e.serial)}}
          @keydown=${z}
        >
          <label
            >Name
            <input
              .value=${i.name}
              maxlength="50"
              ?disabled=${!t}
              @input=${a=>s.changeProfile("name",a.currentTarget.value)}
            />
          </label>
          <label
            >Description (optional)
            <input
              .value=${i.description}
              maxlength="250"
              ?disabled=${!t}
              @input=${a=>s.changeProfile("description",a.currentTarget.value)}
            />
          </label>
          <label
            ><input
              type="checkbox"
              .checked=${i.resumeOnStartup}
              ?disabled=${!t}
              @change=${a=>s.changeProfile("resumeOnStartup",a.currentTarget.checked)}
            />
            Start the profile again when the device starts</label
          >
          <p>A new profile is empty; add its functions afterwards.</p>
          <div class="actions">
            <axis-button
              type="submit"
              variant="brand"
              ?disabled=${!t||!i.name.trim()}
              >Add profile</axis-button
            >
          </div>
        </form>
      </div>`}patternFields(e,t,i,s){let{chosen:a,pattern:r}=Tn(t,i),c=(l=[],p=null)=>[{value:"",label:p===null?"Default":`Default (${p})`},...ue(l.map(String))];return o`<label
        >Function
        ${L({value:i.function,placeholder:"Choose a function",options:ue(t.map(l=>l.name)),disabled:!e,onChange:l=>s("function",l)})}
      </label>
      <label
        >Pattern
        ${L({value:i.pattern,placeholder:"Choose a pattern",options:ue((a?.patterns??[]).map(l=>l.name)),disabled:!e||!a,onChange:l=>s("pattern",l)})}
      </label>
      <label
        >Intensity
        ${L({value:i.intensity,options:c(r?.intensities,r?.defaultIntensity),disabled:!e||!r?.intensities.length,onChange:l=>s("intensity",l)})}
      </label>
      <label
        >Priority
        ${L({value:i.priority,options:c(r?.priorities,r?.defaultPriority),disabled:!e||!r?.priorities.length,onChange:l=>s("priority",l)})}
      </label>`}startForm(e,t,i){let s=i.filter(c=>c.patterns.length);if(!s.length)return d;let a=this.interfaces.state.sirenConfigDraft,r=this.interfaces.sirenConfig;return o`
      <h3>Start a pattern</h3>
      <div class="stack" role="group" aria-label="Start a pattern">
        ${this.patternFields(t,s,a,(c,l)=>r.change(c,l))}
        <label
          >Duration in seconds (empty uses the default)
          <input
            type="number"
            min="1"
            step="1"
            inputmode="numeric"
            .value=${a.duration}
            ?disabled=${!t}
            @input=${c=>r.change("duration",c.currentTarget.value)}
          />
        </label>
        <p>
          Intensity levels are those the function offers at its current power.
        </p>
        <div class="actions">
          <axis-button
            variant="brand"
            ?disabled=${!t||!Tn(s,a).pattern}
            @click=${()=>{r.start(e.serial)}}
            >Start</axis-button
          >
        </div>
      </div>
    `}};var Ml={light:"Light",siren:"Siren"},On=n=>Ml[n]??n,Mi=class{constructor(e){this.interfaces=e}renderSirenAndLight(e,t,i){let s=Ya(i);if(!s)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let a=this.interfaces.siren;return o`
      <h3>Running now</h3>
      <p>As of the last read; Refresh reads it again.</p>
      ${s.status.length?o`<ul class="group-list" role="list" aria-label="Running now">
              ${s.status.map(r=>this.operation(e,t,r))}
            </ul>`:o`<p>Nothing is running.</p>`}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          @click=${()=>{a.stop(e.serial,{all:!0},"Stopped every siren and light")}}
          >Stop all</axis-button
        >
      </div>
      ${this.startForm(e,t,s.patterns)}
      <h3>Profiles</h3>
      ${s.profiles.length?o`<ul class="group-list" role="list" aria-label="Profiles">
              ${s.profiles.map(r=>o`<li class="group">
                    <h4>${r.name}</h4>
                    <dl>
                      <dt>Description</dt>
                      <dd>${r.description||"Not reported"}</dd>
                      <dt>Uses</dt>
                      <dd>
                        ${r.functions.map(On).join(", ")||"Not reported"}
                      </dd>
                    </dl>
                    <div class="actions">
                      <axis-button
                        ?disabled=${!t}
                        aria-label=${`Start profile ${r.name}`}
                        @click=${()=>{a.startProfile(e.serial,r.name)}}
                        >Start</axis-button
                      >
                      <axis-button
                        ?disabled=${!t}
                        aria-label=${`Stop profile ${r.name}`}
                        @click=${()=>{a.stop(e.serial,{profile:r.name},`Stopped profile ${r.name}`)}}
                        >Stop</axis-button
                      >
                    </div>
                  </li>`)}
            </ul>`:o`<p>No profiles are stored on the device.</p>`}
    `}operation(e,t,i){let s=`${On(i.function)} ${i.id}`,a=i.function==="light"?{light_id:i.id}:i.function==="siren"?{siren_id:i.id}:null;return o`<li class="group">
      <h4>${i.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${On(i.function)}</dd>
        <dt>Operation ID</dt>
        <dd>${i.id}</dd>
        <dt>Intensity</dt>
        <dd>${i.intensity??"Not reported"}</dd>
        <dt>Priority</dt>
        <dd>${i.priority??"Not reported"}</dd>
        <dt>Seconds left</dt>
        <dd>${i.durationLeft??"Not reported"}</dd>
        <dt>Profile</dt>
        <dd>${i.profile??"None"}</dd>
      </dl>
      ${a?o`<div class="actions">
              <axis-button
                ?disabled=${!t}
                aria-label=${`Stop ${s}`}
                @click=${()=>{this.interfaces.siren.stop(e.serial,a,`Stopped ${s}`)}}
                >Stop</axis-button
              >
            </div>`:d}
    </li>`}startForm(e,t,i){if(!i.length)return d;let a=this.interfaces.state.sirenDraft,r=this.interfaces.siren,c=i.find(p=>p.name===a.pattern),l=(p=[],u=null)=>[{value:"",label:u===null?"Device default":`Device default (${u})`},...ue(p.map(String))];return o`
      <h3>Sound the siren</h3>
      <div class="stack" role="group" aria-label="Sound the siren">
        <label
          >Pattern
          ${L({value:a.pattern,placeholder:"Choose a pattern",options:ue(i.map(p=>p.name)),disabled:!t,onChange:p=>r.change("pattern",p)})}
        </label>
        <label
          >Intensity
          ${L({value:a.intensity,options:l(c?.intensities,c?.defaultIntensity),disabled:!t||!c?.intensities.length,onChange:p=>r.change("intensity",p)})}
        </label>
        <label
          >Priority
          ${L({value:a.priority,options:l(c?.priorities,c?.defaultPriority),disabled:!t||!c?.priorities.length,onChange:p=>r.change("priority",p)})}
        </label>
        <label
          >Duration in seconds (empty sounds until stopped)
          <input
            type="number"
            min="0"
            step="1"
            inputmode="numeric"
            .value=${a.duration}
            ?disabled=${!t}
            @input=${p=>r.change("duration",p.currentTarget.value)}
          />
        </label>
        <p>
          A start replaces a running siren with the same priority. Intensity
          levels are those the device offers at its current power.
        </p>
        <div class="actions">
          <axis-button
            variant="brand"
            ?disabled=${!t||!c}
            @click=${()=>{r.start(e.serial)}}
            >Start</axis-button
          >
        </div>
      </div>
    `}};var Il={yes:"\u2713",no:"\u2013",failed:"\u2717",unknown:"?"},We={description:"Read-only device interface data.",opens:"Opens read-only details"},Ii=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i;this.mdnsSd=new Ri(this.views,this.interfaces,this.host);this.siren=new Mi(this.interfaces);this.sirenConfig=new Fi(this.interfaces);this.firmware=new Li(this.views,this.interfaces,this.host);this.renderItems=({name:e,result:t},i={})=>$r(e,t,i.pir,i.ports)??o`<pre>${JSON.stringify(t,null,2)}</pre>`;this.portDefinition={description:"Configure I/O ports and control outputs. Output state is shown as last read; refresh to check for external changes.",opens:"Opens port controls",notices:()=>ae(this.interfaces.state.portMessage,this.interfaces.state.portFailed),render:e=>this.renderItems(e,{ports:this.portControls(e)})};this.definitions={device_configuration:{...We,covered:()=>this.interfaces.state.configurationApi!==null,render:({result:e})=>sr(e,this.interfaces.state.configurationApi,this.interfaces.state.configurationSearch,this.interfaces.openConfigurationApi,t=>this.interfaces.update({configurationSearch:t}),this.host.eventContext)},"device_configuration.mdnssd":{description:"View and configure mDNS-SD settings.",opens:"Opens mDNS-SD settings",notices:()=>ae(this.interfaces.state.mdnsMessage,this.interfaces.state.mdnsFailed),render:({device:e,connected:t,result:i})=>this.mdnsSd.renderMdnsSd(e,t,i)},"device_configuration.siren_and_light":{description:"See what the sirens and lights are doing, start or stop them, and run health checks.",opens:"Opens siren and light controls",notices:()=>ae(this.interfaces.state.sirenConfigMessage,this.interfaces.state.sirenConfigFailed),render:e=>this.sirenConfig.renderSirenConfiguration(e.device,this.editable(e,this.interfaces.state.sirenConfigPending),e.result)},event_instances:{description:"Read-only event definitions, not live events.",opens:"Opens read-only details",covered:()=>this.interfaces.state.eventTopic!==null,render:({result:e})=>nr(e,this.interfaces.openEvent,this.interfaces.state.eventTopic,this.host.eventContext,this.interfaces.state.eventSearch,t=>this.interfaces.update({eventSearch:t}))},firmware_management:{description:"Read and manage the device firmware.",opens:"Opens firmware upgrades",notices:()=>ae(this.interfaces.state.firmwareMessage,this.interfaces.state.firmwareFailed),covered:()=>this.interfaces.state.firmwareUpgradeOpen,render:({device:e,connected:t,result:i})=>this.firmware.renderFirmware(e,t,i)},call_service:{description:"Make and end calls, and set up SIP accounts and tones, with its methods.",opens:"Opens methods"},intercom:{description:"Read, change and follow the intercom with its methods.",opens:"Opens methods"},io_port_management:this.portDefinition,pir_sensor_configuration:{description:"View and configure PIR sensor sensitivity.",opens:"Opens PIR sensor settings",notices:()=>ae(this.interfaces.state.pirMessage,this.interfaces.state.pirFailed),render:e=>this.renderItems(e,{pir:{enabled:this.editable(e,this.interfaces.state.pirPending),edit:this.interfaces.state.pirEdit?.serial===e.device.serial?this.interfaces.state.pirEdit:null,start:(t,i)=>this.interfaces.pir.edit(e.device.serial,t,i),change:(t,i)=>this.interfaces.pir.change(t,i),save:()=>{this.interfaces.pir.save()},cancel:()=>this.interfaces.pir.cancel()}})},port_cgi:{...this.portDefinition,notices:e=>{let t=this.views.data(e.serial).portStateError;return o`${m("error",t&&`Could not read output states: ${t}`)}${this.portDefinition.notices?.(e)}`}},siren_and_light:{description:"See what the sirens and lights are doing, and start or stop them.",opens:"Opens siren and light controls",notices:()=>ae(this.interfaces.state.sirenMessage,this.interfaces.state.sirenFailed),render:e=>this.siren.renderSirenAndLight(e.device,this.editable(e,this.interfaces.state.sirenPending),e.result)},temperature_control:{...We,render:({result:e})=>or(e)}}}definition(e){return Object.hasOwn(this.definitions,e)?this.definitions[e]:We}editable({device:e,connected:t,pending:i,name:s},a){return t&&!i&&!a&&this.views.resultStatus(e.serial,s)==="fresh"}portControls(e){let{device:t}=e;return{states:this.views.data(t.serial).portStates,enabled:this.editable(e,this.interfaces.state.portPending),edit:this.interfaces.state.portEdit?.serial===t.serial?this.interfaces.state.portEdit:null,start:(i,s,a,r)=>this.interfaces.ports.edit(t.serial,i,s,a,r),change:(i,s)=>this.interfaces.ports.change(i,s),save:()=>{this.interfaces.ports.save()},cancel:()=>this.interfaces.ports.cancel(),toggle:(i,s)=>{this.interfaces.ports.toggle(t.serial,i,s)},toggleManaged:(i,s)=>{this.interfaces.ports.toggleManaged(t.serial,i,s)}}}renderInterfaceDialog(e,t){let i=this.interfaces.state.selected,s=this.views.data(e.serial).interfaces?.find(T=>T.name===i),a=i?He(i,s?.configuration_api_id).title:"",r=i?this.views.pending(e.serial,this.interfaces.readKey(i)):!1,c=i?this.views.resultRefresh(e.serial,i)?.error:"",l=this.views.data(e.serial).interfaceResults,p=this.interfaces.state.eventTopic,u=l?.get("event_instances"),h=p!==null&&u!==null&&typeof u=="object"&&!Array.isArray(u)&&Object.hasOwn(u,p),g=h?Object.entries(u).find(([T])=>T===p)?.[1]:void 0,f=p!==null?te(p):null,w=this.interfaces.state.configurationApi,_=l?.get("device_configuration"),D=w!==null&&_&&typeof _=="object"&&!Array.isArray(_)?Object.entries(_).find(([T])=>T===w)?.[1]:void 0,y=ft(D)?D:null,v=i?this.definition(i):We,R=i&&this.interfaces.methods.known[i]||[],$=i&&l?.has(i)?(v.render??this.renderItems)({device:e,connected:t,pending:r,name:i,result:l.get(i)}):d;return o`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${a||"Interface details"}
        .subheading=${i?E("Interface",s&&Qa(s)):""}
        .covered=${(v.covered?.()??!1)||this.interfaces.methods.method!==null}
        .closeDisabled=${this.interfaces.state.firmwarePending}
        @axis-close=${this.interfaces.close}
        @axis-cancel=${this.interfaces.close}
        .extraControls=${o`
          <axis-button
            .busy=${r}
            ?disabled=${!t||r||!i||this.interfaces.state.mdnsPending||this.interfaces.state.mdnsScanPending||this.interfaces.state.pirPending||this.interfaces.state.portPending||this.interfaces.state.sirenPending||this.interfaces.state.sirenConfigPending||this.interfaces.state.firmwarePending}
            @click=${()=>i&&this.interfaces.show(e.serial,i,!0)}
            >Refresh</axis-button
          >
        `}
        .content=${o`
          <p>${v.description}</p>
          ${v.notices?.(e)??d}
          ${m("status",r&&!(i&&l?.has(i))&&"Reading interface\u2026")}
          ${V({error:c,retry:`Retry ${a}`,disabled:!t||r,onRetry:()=>i&&void this.interfaces.show(e.serial,i,!0)})}
          ${R.length?Sr(this.interfaces.methods,R,e,t,this.host.eventContext):d}
          ${R.length&&$!==d?o`<details>
                  <summary>Raw data</summary>
                  ${$}
                </details>`:$}
        `}
      ></axis-dialog>
      ${kr(this.interfaces.methods,a,e,t,this.host.eventContext)}
      <axis-dialog
        class="configuration-api-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"configuration-api-details-dialog"}
        .heading=${y?$e(y.api_id):"API details"}
        .subheading=${y?E("Device Configuration API",`${y.api_id} ${y.major_version}`):""}
        @axis-close=${this.interfaces.closeConfigurationApi}
        @axis-cancel=${this.interfaces.closeConfigurationApi}
        .content=${y?ar(y,t,this.interfaces.state.configurationResource,T=>{this.interfaces.readConfigurationResource(e.serial,y.api_id,y.major_version,T)}):o`<p>This API is no longer reported.</p>`}
      ></axis-dialog>
      ${this.firmware.renderFirmwareUpgrade(e,t)}
      <axis-dialog
        class="event-instance-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-instance-details-dialog"}
        .heading=${f?.title??"Event details"}
        .subheading=${f?E("Event definition",f.subtitle):""}
        @axis-close=${this.interfaces.closeEvent}
        @axis-cancel=${this.interfaces.closeEvent}
        .content=${h?o`<p>Read-only event definition, not a live event.</p>
                ${rr(g)}`:o`<p>This event is no longer reported.</p>`}
      ></axis-dialog>
    `}renderDeviceActions(e,t){let i=this.interfaces.state,s=!t||i.restartPending||i.firmwarePending;return o`<axis-card>
      <h3>Device actions</h3>
      <div class="actions">
        <axis-button
          data-confirms="restart"
          ?disabled=${s||i.restartConfirming}
          @click=${()=>this.interfaces.update({restartMessage:"",restartConfirming:!0})}
          >Restart device</axis-button
        >
        <axis-button
          ?disabled=${s||i.restartConfirming}
          @click=${()=>{this.interfaces.firmware.start(e.serial,"upgrade")}}
          >Upgrade firmware…</axis-button
        >
        <axis-button
          variant="danger"
          ?disabled=${s||i.restartConfirming}
          @click=${()=>{this.interfaces.firmware.start(e.serial,"factory_default")}}
          >Factory default…</axis-button
        >
      </div>
      ${i.restartConfirming?I({id:"restart",question:`Restart ${F(e)} (${e.serial})?`,confirm:"Confirm restart",busy:i.restartPending,disabled:!t,onConfirm:()=>{this.interfaces.restart(e)},onCancel:()=>this.interfaces.update({restartConfirming:!1})}):d}
      ${ae(i.restartMessage,i.restartFailed)}
    </axis-card>`}renderSavedView(e,t){if(this.host.state.deviceView==="Health"){let v=this.views.refresh(e.serial,"Health")?.error,R=this.views.data(e.serial).health??null;return o`
        <axis-card>
          <h3>Device information</h3>
          ${V({error:v,retry:"Retry device information",disabled:!t||this.host.state.loading==="view",onRetry:()=>{this.host.showView(e.serial,"Health",!0)}})}
          ${v&&!R?d:o`<axis-device-health
                  .device=${e}
                  .health=${R}
                  .loading=${this.host.state.loading==="view"}
                ></axis-device-health>`}
        </axis-card>
        ${this.renderDeviceActions(e,t)}
      `}let{apis:i,interfaces:s}=this.views.data(e.serial),a=i?.some(v=>v.id==="device-config"),r=this.views.data(e.serial).interfaceResults?.get("device_configuration"),c=a&&r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r):[],l=this.views.resultRefresh(e.serial,"device_configuration")?.error,p=[...this.interfaces.state.showDiscoveryApis?(i??[]).map(v=>({source:"discovery",name:v.name||v.id,id:v.id,api:v,implementation:v.interface_name||(v.id?s?.find(R=>R.api_id===v.id&&R.supported)?.name:void 0)})):[],...this.interfaces.state.showConfigurationApis?c.flatMap(([v,R])=>ft(R)?[{source:"configuration",name:$e(R.api_id),id:v,api:R}]:[]):[]],{apiSearch:u,interfaceSearch:h}=this.interfaces.state,g=p.filter(v=>j(u,v.name,v.id,v.source==="discovery"&&v.implementation)),f=v=>He(v.name,v.configuration_api_id).title,w=M((s??[]).filter(v=>j(h,f(v),v.name,v.api_id,v.configuration_api_id)),f),_=w.filter(v=>v.supported||v.availability==="unknown"||v.name==="firmware_management"),D=w.filter(v=>!v.supported&&v.availability!=="unknown"&&v.name!=="firmware_management"),y=v=>{let R=He(v.name,v.configuration_api_id),$=yi(v.name),T=v.availability==="unknown",{identity:W,facts:Vi}=er(v),K=$?`Opens ${vt($)}`:this.definition(v.name).opens;return o`<li>
        <axis-button
          data-interface=${v.name}
          title=${K===We.opens?K:d}
          class=${v.name==="applications"?"application-trigger":v.name==="api_discovery"?"api-trigger":""}
          .pressed=${this.interfaces.state.selected===v.name}
          .busy=${this.views.pending(e.serial,this.interfaces.readKey(v.name))}
          ?disabled=${!t||!v.supported&&!T&&v.name!=="firmware_management"||this.interfaces.state.restartPending}
          @click=${()=>this.interfaces.show(e.serial,v.name)}
        >
          <span class="row-text">
            <span class="view-label">
              ${R.title}
              ${$?d:o`<axis-view-status
                      aria-hidden="true"
                      .state=${this.views.resultStatus(e.serial,v.name)}
                      .refreshedAt=${this.views.resultRefresh(e.serial,v.name)?.refreshedAt??null}
                    ></axis-view-status>`}
            </span>
            <span class="meta">${W}</span>
            <span class="meta"
              >${Vi.map((Ge,Tr)=>o`${Tr?" \xB7 ":""}<span aria-hidden="true"
                      >${Il[Ge.state]}</span
                    >
                    ${Ge.text}`)}</span
            >
            ${K===We.opens?d:o`<span class="meta">${K}</span>`}
          </span>
        </axis-button>
      </li>`};return o`
      <axis-card>
        ${this.host.state.deviceView==="APIs"?o`<div class="split">
                <h3>APIs</h3>
                <div
                  class="actions api-source-filters"
                  role="group"
                  aria-label="API sources"
                >
                  <label
                    ><input
                      type="checkbox"
                      .checked=${this.interfaces.state.showDiscoveryApis}
                      @change=${v=>this.interfaces.update({showDiscoveryApis:v.target.checked})}
                    />
                    API Discovery</label
                  >
                  <label
                    ><input
                      type="checkbox"
                      .checked=${this.interfaces.state.showConfigurationApis}
                      @change=${v=>this.interfaces.update({showConfigurationApis:v.target.checked})}
                    />
                    Device Configuration</label
                  >
                </div>
                <axis-button
                  class="api-probe-trigger"
                  ?disabled=${!t}
                  @click=${()=>this.host.openApiProbe()}
                  >Probe an API…</axis-button
                >
              </div>`:o`<h3>${this.host.state.deviceView}</h3>`}
        ${V({error:this.host.state.deviceView==="APIs"?this.views.refresh(e.serial,"APIs")?.error:"",retry:"Retry APIs",disabled:!t||this.host.state.loading==="view",onRetry:()=>{this.host.showView(e.serial,"APIs",!0)}})}
        ${this.host.state.deviceView==="APIs"&&i?.length===0?o`<p>No APIs reported by the device.</p>`:d}
        ${this.host.state.deviceView==="APIs"&&!this.interfaces.state.showDiscoveryApis&&!this.interfaces.state.showConfigurationApis?o`<p>Enable a source to see its APIs.</p>`:d}
        ${this.host.state.deviceView==="APIs"&&a&&l?V({error:`Device Configuration discovery failed: ${l}`,retry:"Retry Device Configuration",disabled:!t||this.views.pending(e.serial,this.interfaces.readKey("device_configuration")),onRetry:()=>this.interfaces.refreshConfigurationCatalog(e.serial)}):d}
        ${m("status",this.host.state.deviceView==="APIs"&&a&&this.views.pending(e.serial,this.interfaces.readKey("device_configuration"))&&"Reading Device Configuration APIs\u2026")}
        ${this.host.state.deviceView==="APIs"&&a&&r!==void 0&&(!r||typeof r!="object"||Array.isArray(r)||c.some(([,v])=>!ft(v)))?o`<p>
                Some Device Configuration API data could not be displayed. Open
                Device Configuration APIs in Interfaces to inspect the raw data.
              </p>`:d}
        ${V({error:this.host.state.deviceView==="Interfaces"?this.views.refresh(e.serial,"Interfaces")?.error:"",retry:"Retry interfaces",disabled:!t||this.host.state.loading==="view"||this.interfaces.state.restartPending,onRetry:()=>{this.host.showView(e.serial,"Interfaces",!0)}})}
        ${this.host.state.deviceView==="Interfaces"&&s?.length===0?o`<p>No interfaces reported by the device.</p>`:d}
        ${this.host.state.deviceView==="Interfaces"&&s?.length?Y({label:"Search interfaces",value:h,onSearch:v=>this.interfaces.update({interfaceSearch:v})}):d}
        ${this.host.state.deviceView==="Interfaces"&&s?.length&&!w.length?o`<p>No matching interfaces.</p>`:d}
        ${this.host.state.deviceView==="Interfaces"&&_.length?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"Interfaces"}
                .items=${_.map(y)}
              ></axis-button-list>`:d}
        ${this.host.state.deviceView==="Interfaces"&&D.length?o`<details class="unsupported-interfaces">
                <summary>
                  Unsupported interfaces (${D.length})
                </summary>
                <axis-button-list
                  .eventContext=${this.host.eventContext}
                  .label=${"Unsupported interfaces"}
                  .items=${D.map(y)}
                ></axis-button-list>
              </details>`:d}
        ${this.host.state.deviceView==="APIs"&&p.length?Y({label:"Search APIs",value:u,onSearch:v=>this.interfaces.update({apiSearch:v})}):d}
        ${this.host.state.deviceView==="APIs"&&p.length&&!g.length?o`<p>No matching APIs.</p>`:d}
        ${this.host.state.deviceView==="APIs"&&i?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"APIs"}
                .items=${M(g,v=>v.name).map(v=>{if(v.source==="configuration"){let{api:K,id:Ge}=v;return o`<li>
                      <axis-button
                        data-configuration-api=${Ge}
                        @click=${()=>this.interfaces.openConfigurationApiFromPage(Ge)}
                      >
                        <span class="row-text">
                          <span>${v.name}</span>
                          <span class="meta">
                            ${E("Device Configuration",`${K.api_id} v${(typeof K.version=="string"&&K.version?K.version:K.major_version).replace(/^v/,"")}`,typeof K.state=="string"&&K.state)}
                          </span>
                          <span class="meta">Opens discovery details</span>
                        </span>
                      </axis-button>
                    </li>`}let{api:R,implementation:$}=v,T=$?yi($):null,W=lr(R.doc_link),Vi=$?T?`Opens ${vt(T)}`:$==="io_port_management"?`Opens port controls: ${$}`:`Opens read-only details: ${$}`:W?R.doc_link:"Documentation unavailable";return o`<li>
                    <axis-button
                      data-interface=${$??d}
                      href=${!$&&W?W.href:d}
                      target=${!$&&W?"_blank":d}
                      rel=${!$&&W?"noopener noreferrer":d}
                      .busy=${!!($&&this.views.pending(e.serial,this.interfaces.readKey($)))}
                      ?disabled=${$?!t||this.interfaces.state.restartPending:!W}
                      @click=${()=>$&&this.interfaces.show(e.serial,$)}
                    >
                      <span class="row-text">
                        <span class="view-label">
                          ${R.name||R.id}
                          ${$&&!T?o`<axis-view-status
                                  aria-hidden="true"
                                  .state=${this.views.resultStatus(e.serial,$)}
                                  .refreshedAt=${this.views.resultRefresh(e.serial,$)?.refreshedAt??null}
                                ></axis-view-status>`:d}
                        </span>
                        <span class="meta">
                          ${E("API Discovery",[R.id,R.version&&`v${R.version}`].filter(Boolean).join(" "),R.status)}
                        </span>
                        <span class="meta"> ${Vi} </span>
                      </span>
                    </axis-button>
                  </li>`})}
              ></axis-button-list>`:d}
      </axis-card>
    `}};var _r=C`
  /* An item and its editor: side by side, or stacked on narrow screens. */
  .edit-pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
    gap: var(--axis-space-2);
  }
  .release-list,
  .release-older {
    display: grid;
    list-style: none;
    padding: 0;
  }
  .release-track {
    border-block-end: var(--axis-border-width) solid var(--axis-color-border);
  }
  .release-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
    min-inline-size: 0;
    padding-block: var(--axis-space-2);
    padding-inline-start: var(--axis-space-2);
    border-inline-start: calc(var(--axis-border-width) * 3) solid transparent;
  }
  .release-row > .row-text {
    flex: 1 1 10rem;
  }
  .release-row[data-installed="latest"] {
    border-inline-start-color: var(--axis-color-success);
  }
  .release-row[data-installed="behind"] {
    border-inline-start-color: var(--axis-color-warning);
  }
  .release-older {
    padding-inline-start: var(--axis-space-4);
  }
  .release-older li {
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .download-progress {
    display: grid;
    gap: var(--axis-space-1);
    inline-size: 9rem;
  }
  .download-progress progress {
    inline-size: 100%;
    accent-color: var(--axis-color-primary);
  }
`;var Pr=C`
  /* A log: one compact row per entry, which may expand to its details. */
  .log {
    list-style: none;
    padding: 0;
  }
  .log > li {
    /* Skip layout and paint for rows outside the visible log. */
    content-visibility: auto;
    contain-intrinsic-size: auto 2rem;
    padding-block: var(--axis-space-1);
    border-block-end: var(--axis-border-width) solid var(--axis-color-border);
  }
  time {
    font-variant-numeric: tabular-nums;
  }
  .event-sources .button-list {
    grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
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
  .updates-label {
    display: inline-flex;
    align-items: center;
    gap: var(--axis-space-2);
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
    background-color: var(--axis-color-pending);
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
  dialog {
    box-sizing: border-box;
    inline-size: min(
      var(--axis-content-width),
      calc(100% - var(--axis-space-4))
    );
    max-inline-size: none;
    inset-block: var(--axis-dialog-top) auto;
    margin-block: 0;
    max-block-size: calc(100dvh - var(--axis-dialog-top) - var(--axis-space-2));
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
    background: var(--axis-color-backdrop);
  }
  /* A dialog over the device dialog is a surface of its own, like a card. */
  dialog.axis-dialog:not(.device-dialog) {
    inline-size: min(
      var(--axis-dialog-width, 36rem),
      calc(100% - var(--axis-space-4))
    );
    inset: 0;
    margin: auto;
    max-block-size: calc(100dvh - var(--axis-space-4));
    background: var(--axis-color-surface);
  }
  .dialog-header {
    padding: var(--axis-space-4);
    border-block-end: var(--axis-border-width) solid var(--axis-color-border);
  }
  .dialog-header > :where(:not(:first-child)) {
    margin-block-start: var(--axis-space-2);
  }
  /*
   * The controls stay in the corner and the title wraps between words beside
   * them. It takes the whole row only when one word is too long for that.
   */
  .dialog-heading {
    align-items: start;
    gap: var(--axis-space-2);
  }
  .dialog-title {
    flex: 1 1 min-content;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  .dialog-title > h2 {
    overflow-wrap: break-word;
  }
  /* Only the title decides whether the controls fit beside it. */
  .dialog-title > p {
    contain: inline-size;
  }
  .dialog-controls {
    display: flex;
    flex: none;
    gap: var(--axis-space-2);
    margin-inline-start: auto;
  }
  .view-tabs {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  .view-tabs axis-button {
    flex: none;
  }
  .view-tabs axis-button::part(base) {
    border-color: transparent;
    background: transparent;
  }
  .view-tabs axis-button.active::part(base) {
    border-color: var(--axis-color-border);
    background: var(--axis-color-surface-muted);
    color: var(--axis-color-primary);
  }
  /* The status line is as wide as the name above it. */
  .view-label {
    position: relative;
    display: inline-block;
    justify-self: start;
  }
  .view-label axis-view-status {
    position: absolute;
    inset-block-start: 100%;
    inset-inline: 0;
  }
  .dialog-content {
    overflow: auto;
    overscroll-behavior: contain;
    padding: var(--axis-space-4);
  }
  .dialog-content > :where(:not(:first-child)) {
    margin-block-start: var(--axis-space-4);
  }
  dialog[data-covered] > .dialog-content {
    overflow: hidden;
  }
  .connection-status [role="status"] {
    position: absolute;
    clip-path: inset(50%);
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    white-space: nowrap;
  }
`;function Er(n,e,t){let i=URL.createObjectURL(new Blob([t],{type:e})),s=document.createElement("a");s.href=i,s.download=n,s.click(),setTimeout(()=>URL.revokeObjectURL(i),6e4)}var Ti=class{constructor(e,t){this.events=e;this.host=t;this.closeEventLog=()=>{let e=this.events.selection;this.events.closeSelection(),e&&A(this.host.updateComplete(),()=>this.host.root(),{selector:"[data-live-event-topic]",attribute:"data-live-event-topic",value:e.topic,fallback:e.topic===null?"[data-event-all]":void 0})}}renderEvents(){return o`
      <axis-card>
        <h3>Events</h3>
        ${this.events.state==="error"?V({error:this.events.status(),retry:"Retry events",disabled:this.host.state.status!=="connected",onRetry:()=>this.events.start()}):m("status",this.events.status())}
        ${this.events.dropped?o`<p class="events-dropped">
                ${this.events.droppedMessage()}
              </p>`:d}
        ${this.events.state==="live"&&!this.events.entries.length?o`<p>Waiting for events.</p>`:d}
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Event topics"}
          .items=${[o`<li>
              <axis-button
                data-event-all
                @click=${()=>this.events.select(null)}
                >View all events</axis-button
              >
            </li>`,...M([...this.events.groups],e=>te(e).title).map(e=>{let{title:t,subtitle:i}=te(e),s=this.events.groupSources(e),a=s.reduce((l,[,{latest:p}])=>!l||p.sequence>l.sequence?p:l,null),r=s.reduce((l,[,p])=>l+p.count,0),c=this.events.groupStatus(e);return o`<li>
                <axis-button
                  data-live-event-topic=${e}
                  @click=${()=>this.events.select(e)}
                >
                  <span class="row-text"
                    ><span>${t}</span
                    >${i?o`<span class="meta">${i}</span>`:d}${a?o`<span class="meta"
                            >${r.toLocaleString("en-US")}
                            ${r===1?"event":"events"}, last at
                            ${fe(a.received)}</span
                          >`:d}${c?o`<span class="meta warning">${c}</span>`:d}</span
                  >
                </axis-button>
              </li>`})]}
        ></axis-button-list>
      </axis-card>
    `}renderEventRow(e,t){let i=[t?te(e.group).title:"",e.sourceLabel,e.state?`state "${e.state}"`:"",e.operation,e.reading].filter(Boolean);return o`<li>
      <details>
        <summary>
          <time>${fe(e.received)}</time> ${i.join(" \xB7 ")}
        </summary>
        <pre>${e.text}</pre>
      </details>
    </li>`}renderDownload(e,t){return o`<div class="actions">
      <axis-button
        @click=${()=>Er(La([F(e),t===null?"":te(t).title,"events"],"json"),"application/json",this.events.file(t))}
        >Download events</axis-button
      >
    </div>`}renderEventLog(e){let i=this.events.selection?.topic??null;return o`
      <axis-dialog
        class="event-log"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-log-dialog"}
        .heading=${i===null?"All events":te(i).title}
        .subheading=${"Live events"}
        @axis-close=${this.closeEventLog}
        @axis-cancel=${this.closeEventLog}
        .content=${i===null?this.renderAllEvents(e):this.renderTopicEvents(e,i)}
      ></axis-dialog>
    `}renderAllEvents(e){let t=this.events.newestFirst(null);return o`
      ${t.length===0?o`<p>No events received yet.</p>`:this.renderDownload(e,null)}
      <ol class="log">
        ${pe(t,i=>i.sequence,i=>this.renderEventRow(i,!0))}
      </ol>
    `}renderTopicEvents(e,t){let i=this.events.groupSources(t),s=this.events.selectedSource();if(!s)return o`<p>No events received yet.</p>`;let[a,{latest:r}]=s,c=this.events.sourceHistory(t,a).filter(p=>p.sequence!==r.sequence),l=fr(r.support);return o`
      ${this.renderDownload(e,t)}
      <div class="event-sources">
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Event sources"}
          .items=${i.map(([p,{latest:u,count:h}])=>o`<li>
                <axis-button
                  data-event-source=${u.sourceLabel}
                  .pressed=${p===a}
                  @click=${()=>this.events.selectSource(p)}
                  ><span class="row-text">
                    <span>${u.sourceLabel}</span>
                    ${u.reading?o`<span class="meta">${u.reading}</span>`:d}
                    <span class="meta"
                      >${[u.state?`state "${u.state}"`:"",u.operation].filter(Boolean).join(" \xB7 ")}</span
                    >
                    <span class="meta"
                      >${fe(u.received)} ·
                      ${h.toLocaleString("en-US")}
                      ${h===1?"event":"events"}</span
                    >
                  </span></axis-button
                >
              </li>`)}
        ></axis-button-list>
      </div>
      ${l?o`<p class="event-support">${l}</p>`:d}
      <p>Topic: <code>${r.topic||t}</code></p>
      <section class="event-raw" aria-label="Latest event">
        <h3>Latest event from ${r.sourceLabel}</h3>
        <p>Received at <time>${fe(r.received)}</time></p>
        <pre>${r.text}</pre>
      </section>
      ${c.length?o`<section aria-label="Earlier events">
              <h3>Earlier events from ${r.sourceLabel}</h3>
              <ol class="log">
                ${pe(c,p=>p.sequence,p=>this.renderEventRow(p,!1))}
              </ol>
            </section>`:d}
    `}};var qi=n=>n==="https"?443:80;function Tl(n,e){let t=Number(n.get("port")),i=String(n.get("web_proto")??"");return e?.web_proto===i&&e.port===t?t:t===qi(i)?0:t}function Oi(n,e){let t=i=>String(n.get(i)??"");return{host:t("host"),port:Tl(n,e),username:t("username"),password:t("password"),web_proto:t("web_proto"),verify_ssl:n.has("verify_ssl")}}var Ui=class{constructor(e){this.host=e;this.registration=null;this.saving=!1;this.saveError="";this.settings=null;this.settingsPending=!1;this.settingsError="";this.connectionEdited=!1;this.connectionTest=null;this.portDrafts=new WeakMap;S(this,["registration","saving","saveError","settings","settingsPending","settingsError","connectionEdited","connectionTest"],()=>e.requestUpdate())}openRegistration(e){this.host.events.close(),this.connectionTest=null,this.registration=e,this.saveError="",this.host.state.selected=""}registrationBlock(e){let t=this.host.discovery();if(t?.status==="scanning")return"Wait for discovery to finish before testing the connection.";let i=se(e.macaddress)??e.macaddress;return t?.status==="complete"&&t.devices.some(a=>a.host===e.host&&(se(a.macaddress)??a.macaddress)===i)?"":"This device was not confirmed. Close this form and run discovery again."}async submitRegistration(e){e.preventDefault();let t=e.currentTarget;t instanceof HTMLFormElement&&await this.saveRegistration(new FormData(t),()=>{let i=t.querySelector('input[name="password"]');i&&(i.value="")})}async saveRegistration(e,t=()=>{}){let i=this.registration;if(!i||this.registrationBlock(i)||this.saving||this.connectionTest?.pending)return;let s=Oi(e);if(this.connectionVerified(s)){t(),this.connectionTest=null,this.saving=!0,this.saveError="";try{let a=await hs(this.host.connection,{...s,host:i.host,alias:String(e.get("alias")??"")});if(this.registration!==i)return;this.registration=null,this.saving=!1,this.host.state.selected=a,this.host.state.deviceView="Health";let r=this.host.root().querySelector(".dialog-content");r&&(r.scrollTop=0),await this.host.refreshDevices()}catch(a){this.registration===i&&(this.saveError=a.message)}finally{this.registration===i&&(this.saving=!1)}}}async openSettings(e){let t=this.host.events;t.selection&&t.closeSelection(),t.suspend(),this.connectionTest=null,this.connectionEdited=!1;let i={serial:e};this.settingsError="",this.settings=i;try{let s=await fs(this.host.connection,e);if(this.settings!==i)return;this.settings={serial:e,value:s},await this.host.updateComplete(),this.host.root().querySelector(".settings-form input")?.focus()}catch(s){this.settings===i&&(this.settingsError=s.message)}}async closeSettings(){this.settings=null,this.connectionTest=null,this.host.events.open&&this.host.state.status==="connected"&&this.host.events.start(),await this.host.updateComplete(),this.host.root().querySelector(".settings-trigger")?.focus()}async submitSettings(e){e.preventDefault();let t=e.currentTarget;t instanceof HTMLFormElement&&await this.saveSettings(new FormData(t))}async saveSettings(e){let t=this.settings;if(!t?.value||this.settingsPending||this.connectionTest?.pending)return;let i=Oi(e,t.value.device);if(!(this.needsConnectionTest(i,t.value)&&!this.connectionVerified(i))){this.settingsError="",this.settingsPending=!0;try{let s=await ms(this.host.connection,t.serial,{...i,alias:String(e.get("alias")??"")});if(this.settings!==t)return;this.host.replaceDevice(t.serial,s.device),this.settingsPending=!1,this.closeSettings(),s.connection_changed&&this.host.connectionChanged(t.serial)}catch(s){this.settings===t&&(this.settingsError=s.message)}finally{this.settings===t&&(this.settingsPending=!1)}}}async testConnection(e){let t=e.currentTarget,i=t instanceof HTMLElement?t.closest("form"):null;!i||this.connectionTest?.pending||!i.reportValidity()||await this.runConnectionTest(new FormData(i))}async runConnectionTest(e){if(this.connectionTest?.pending)return;let t=this.registration,i=this.settings?.value?.device;if(!t&&!i||t&&this.registrationBlock(t))return;let s=Oi(e,i),a={pending:!0};this.connectionTest=a,this.settingsError="",this.saveError="";try{let r=i?await this.host.connection.callWS("device/test-connection",{...s,device:i.serial}):await this.host.connection.callWS("devices/test-connection",s);this.connectionTest===a&&(this.connectionTest={pending:!1,draft:s,message:`Connection successful (serial: ${r}).`})}catch(r){this.connectionTest===a&&(this.connectionTest={pending:!1,failed:!0,message:r.message})}}connectionVerified(e){let t=this.connectionTest?.draft;return t!==void 0&&JSON.stringify(t)===JSON.stringify(e)}needsConnectionTest(e,t){let{device:i,username:s}=t;return e.host.trim()!==i.host||e.port!==i.port||e.web_proto!==i.web_proto||e.verify_ssl!==i.verify_ssl||e.username.trim()!==s||e.password!==""}updateConnectionTest(e){this.connectionTest?.pending||!(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)||e.target.name==="alias"||!(e.currentTarget instanceof HTMLFormElement)||e.type==="input"&&e.target instanceof HTMLSelectElement||this.connectionFieldsChanged(new FormData(e.currentTarget))}connectionFieldsChanged(e){this.connectionTest=null,this.saveError="",this.settingsError="";let t=this.settings?.value;t&&(this.connectionEdited=this.needsConnectionTest(Oi(e,t.device),t))}switchPortProtocol(e,t){let i=e.currentTarget;if(!(i instanceof HTMLSelectElement))return;let s=i.form?.elements.namedItem("port");if(!(s instanceof HTMLInputElement))return;let a=this.portDrafts.get(i)??{protocol:t,ports:new Map};a.ports.set(a.protocol,s.value),a.protocol=i.value,s.value=a.ports.get(a.protocol)??String(qi(a.protocol)),this.portDrafts.set(i,a)}};var Dr=ge(class extends ie{constructor(){super(...arguments),this.key=d}render(n,e){return this.key=n,e}update(n,[e,t]){return e!==this.key&&(Ve(n),this.key=e),t}});var Ni=class{constructor(e,t){this.controller=e;this.host=t}renderSettings(){let e=this.controller.settings?.value;return o`
      <axis-card>
        <h3>Device settings</h3>
        <p>These settings affect how Axis connects, not the device itself.</p>
        ${m("error",!e&&this.controller.settingsError)}
        ${e?this.renderSettingsForm(e):this.controller.settingsError?o`<div class="actions">
                  <axis-button @click=${()=>this.controller.closeSettings()}
                    >Back</axis-button
                  >
                </div>`:m("status","Reading settings\u2026")}
      </axis-card>
    `}renderRegistration(e){let t=this.controller.registrationBlock(e);return Dr(e.host,o`
        <axis-card>
          <h3>Save discovered device</h3>
          <p>
            ${t&&this.host.discovery()?.status!=="scanning"?t:"Enter the device credentials to read its identity and save it locally."}
          </p>
          ${this.renderSettingsForm(e,t)}
        </axis-card>
      `)}connectionStatus(e){let t=this.controller.connectionTest;return t?.pending?"Testing the connection\u2026":t?.failed?"":t?.draft?t.message??"":e?"Test the connection before saving.":""}renderSettingsForm(e,t=""){let i=!("device"in e),s=i?this.controller.saving:this.controller.settingsPending,a=this.controller.connectionTest?.pending??!1,r=i?"Save device":"Save settings",c=this.controller.connectionTest,l=(i||this.controller.connectionEdited)&&!c?.draft,p=i?this.controller.saveError:this.controller.settingsError,u=i?e.name.trim()||e.host:F({...e.device,alias:""}),h=i?"https":e.device.web_proto,g=(i?0:e.device.port)||qi(h);return o`
      <form
        class="settings-form"
        method="post"
        @submit=${f=>i?this.controller.submitRegistration(f):this.controller.submitSettings(f)}
        @input=${f=>this.controller.updateConnectionTest(f)}
        @change=${f=>this.controller.updateConnectionTest(f)}
        @keydown=${z}
      >
        <fieldset ?disabled=${s||a}>
          <legend>General</legend>
          <label>
            Alias
            <input
              name="alias"
              .value=${i?"":e.device.alias}
              placeholder=${u}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${s||a}>
          <legend>Connection</legend>
          <label>
            Address
            <input
              name="host"
              .value=${i?e.host:e.device.host}
              ?readonly=${i}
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
              .value=${String(g)}
              required
            />
          </label>
          <label>
            Username
            <input
              name="username"
              autocomplete="username"
              .value=${i?"":e.username}
              required
            />
          </label>
          <label>
            ${i?"Password":"New password"}
            <input
              name="password"
              type="password"
              autocomplete=${i?"current-password":"new-password"}
              placeholder=${i?d:"Keep current password"}
              ?required=${i}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${s||a}>
          <legend>Advanced</legend>
          <label>
            Protocol
            <select
              name="web_proto"
              @change=${f=>this.controller.switchPortProtocol(f,h)}
            >
              <option value="https" ?selected=${h==="https"}>
                HTTPS
              </option>
              <option value="http" ?selected=${h==="http"}>
                HTTP
              </option>
            </select>
          </label>
          <label>
            <input
              name="verify_ssl"
              type="checkbox"
              .checked=${!i&&e.device.verify_ssl}
            />
            Verify HTTPS certificates
          </label>
          ${i?o`<p class="meta warning">
                  Turning verification off allows self-signed certificates but
                  skips certificate checks. HTTP is not encrypted. Verify the
                  address and only continue if you trust the device and network.
                </p>`:o`<p class="meta">
                  Use HTTPS with certificate verification when possible. HTTP is
                  not encrypted.
                </p>`}
        </fieldset>
        <div class="actions">
          <axis-button
            type="submit"
            variant="brand"
            .busy=${s}
            ?disabled=${s||a||l||!!t}
          >
            ${r}
          </axis-button>
          <axis-button
            type="button"
            .busy=${a}
            ?disabled=${s||a||!!t}
            @click=${f=>this.controller.testConnection(f)}
          >
            Test connection
          </axis-button>
          <axis-button
            type="button"
            ?disabled=${s}
            @click=${f=>i?this.host.dismissDevice(f):this.controller.closeSettings()}
          >
            Cancel
          </axis-button>
        </div>
        ${m("error",p||(c?.failed?c.message:""))}
        ${m("status",t||this.connectionStatus(l))}
      </form>
    `}};var Ol=C`
  :root {
    color-scheme: light dark;
    --axis-color-background: light-dark(#f5f7fa, #11151c);
    --axis-color-surface: light-dark(#ffffff, #1d2430);
    --axis-color-surface-muted: light-dark(#eaf0f6, #293342);
    --axis-color-text: light-dark(#202630, #edf2f8);
    --axis-color-border: light-dark(#bac5d2, #58677b);
    --axis-color-control-border: light-dark(#7d8a9b, #738399);
    --axis-color-primary: light-dark(#005e9e, #8bcbff);
    --axis-color-on-primary: light-dark(#ffffff, #072c48);
    --axis-color-danger: light-dark(#a00000, #ffb4ab);
    --axis-color-success: light-dark(#006b3c, #85d9a8);
    --axis-color-warning: light-dark(#805000, #ffd08a);
    --axis-color-pending: light-dark(#a94c00, #ffd08a);
    --axis-color-backdrop: rgb(0 0 0 / 55%);
    --axis-font-family: system-ui, sans-serif;
    --axis-font-size-large: 1.125rem;
    --axis-font-size: 1rem;
    --axis-font-size-small: 0.875rem;
    --axis-font-weight-normal: 400;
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
    --axis-focus-ring-offset: 2px;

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
    --wa-color-neutral-border-normal: var(--axis-color-control-border);
    --wa-color-neutral-border-quiet: var(--axis-color-border);
    --wa-color-neutral-border-loud: var(--axis-color-control-border);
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
    --wa-focus-ring-offset: var(--axis-focus-ring-offset);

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
`,Lr=document.createElement("style");Lr.textContent=Ol.cssText;document.head.append(Lr);var Ke=C`
  /* Long names and values wrap everywhere, instead of widening what holds them. */
  :host {
    display: block;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  /* Headings: h1 the page, h2 a dialog, h3 a section, h4 and h5 an item. */
  h1,
  h2,
  h3,
  h4,
  h5,
  legend {
    font-weight: var(--axis-font-weight-medium);
  }
  h3 {
    font-size: var(--axis-font-size-large);
  }
  h4,
  h5,
  legend {
    font-size: var(--axis-font-size);
  }

  /*
   * One vertical rhythm. Blocks have no margins of their own; the container
   * spaces its children, so no view adds margins to fit its neighbors. The
   * rules have no specificity, so a class can still override them. Write
   * :not(:first-child), never "* + *": with that, every new event makes the
   * browser restyle the whole log.
   */
  :where(h1, h2, h3, h4, h5, p, dl, ul, ol, pre, legend, fieldset) {
    margin: 0;
  }
  :where(
      axis-card,
      section,
      form,
      fieldset,
      details,
      .stack,
      .group:not(.split, .choice, .row-text)
    )
    > :where(:not(:first-child)) {
    margin-block-start: var(--axis-space-3);
  }

  ul,
  ol {
    padding-inline-start: var(--axis-space-6);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
  }
  /* A title or text at the start and its controls at the end. */
  .split {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--axis-space-2) var(--axis-space-3);
  }
  .split > .row-text {
    flex: 1 1 14rem;
  }
  /* A name and its supporting lines, as in a list row. */
  .row-text {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .meta {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-normal);
    opacity: 0.9;
  }
  .error {
    color: var(--axis-color-danger);
  }
  .success {
    color: var(--axis-color-success);
  }
  .warning {
    color: var(--axis-color-warning);
  }
  .warning-mark {
    inline-size: 1.25em;
    block-size: 1.25em;
    vertical-align: -0.25em;
  }
  .group {
    min-inline-size: 0;
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
  }
  .badge {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-medium);
  }
  .badge[data-kind="success"] {
    color: var(--axis-color-success);
  }
  .badge[data-kind="warning"] {
    color: var(--axis-color-warning);
  }
  axis-confirmation {
    display: block;
  }
  .group .group {
    background: var(--axis-color-surface);
  }
  .group[data-tone="danger"] {
    border-color: var(--axis-color-danger);
  }
  /* A choice that is a whole row: the selected one is marked like a pressed button. */
  .choice {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--axis-space-3);
    max-inline-size: none;
    background: var(--axis-color-surface);
  }
  .choice[data-selected] {
    border-color: var(--axis-color-primary);
    background: var(--axis-color-surface-muted);
  }
  /* Where one file can be dropped or chosen. */
  .drop {
    border-style: dashed;
    border-color: var(--axis-color-control-border);
    background: var(--axis-color-surface);
  }
  .drop[data-dragging] {
    border-color: var(--axis-color-primary);
    background: var(--axis-color-surface-muted);
  }
  .group-list {
    display: grid;
    gap: var(--axis-space-2);
    list-style: none;
    padding: 0;
  }
  dl {
    display: grid;
    grid-template-columns: fit-content(55%) minmax(0, 1fr);
    gap: var(--axis-space-2) var(--axis-space-4);
  }
  dd {
    margin: 0;
  }
  pre {
    overflow-x: auto;
    overflow-y: hidden;
    white-space: pre-wrap;
    background: var(--axis-color-surface-muted);
    padding: var(--axis-space-4);
    border-radius: var(--axis-radius-control);
  }
  fieldset {
    border: 0;
    padding: 0;
    min-inline-size: 0;
  }
  legend {
    padding: 0;
  }
  /* A field: its label above the control. */
  label {
    display: grid;
    gap: var(--axis-space-1);
    max-inline-size: 28rem;
  }
  /* A choice: the checkbox, radio button or switch before its label. */
  label:where(:has(> input:is([type="checkbox"], [type="radio"]))) {
    display: flex;
    align-items: baseline;
    gap: var(--axis-space-2);
  }
  /* A long label takes a second line instead of shrinking the box. */
  label > input:is([type="checkbox"], [type="radio"]) {
    flex: none;
  }
  /* A field and the button that acts on it, side by side. */
  .field-action {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--axis-space-2);
  }
  .field-action > label {
    flex: 1 1 12rem;
  }
  input,
  select,
  textarea {
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
    font: inherit;
    color: inherit;
  }
  input:not([type="checkbox"], [type="radio"], [type="range"]),
  select,
  textarea {
    min-block-size: var(--axis-control-height);
    padding-inline: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-control-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface);
  }
  textarea {
    padding-block: var(--axis-space-2);
    resize: vertical;
  }
  ::placeholder {
    color: color-mix(
      in srgb,
      var(--axis-color-text) 70%,
      var(--axis-color-surface)
    );
    opacity: 1;
  }
  input:is([type="checkbox"], [type="radio"], [type="range"]) {
    accent-color: var(--axis-color-primary);
  }
  input[role="switch"] {
    appearance: none;
    flex: none;
    align-self: center;
    inline-size: 2.75rem;
    block-size: 1.5rem;
    margin: 0;
    border: var(--axis-border-width) solid var(--axis-color-control-border);
    border-radius: 1rem;
    background: var(--axis-color-surface-muted);
    cursor: pointer;
  }
  input[role="switch"]::before {
    content: "";
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    margin: 0.1875rem;
    border-radius: 50%;
    background: var(--axis-color-text);
  }
  input[role="switch"]:checked {
    background: var(--axis-color-primary);
  }
  input[role="switch"]:checked::before {
    transform: translateX(1.25rem);
    background: var(--axis-color-on-primary);
  }
  input[role="switch"]:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  a {
    color: var(--axis-color-primary);
  }
  summary {
    cursor: pointer;
  }
  :focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: var(--axis-focus-ring-offset);
  }
`;var Rr=C`:host {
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
`;var Ul=Object.defineProperty,ql=Object.getOwnPropertyDescriptor,xe=(n,e,t,i)=>{for(var s=i>1?void 0:i?ql(e,t):e,a=n.length-1,r;a>=0;a--)(r=n[a])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Ul(e,t,s),s},B=class extends H{constructor(){super(...arguments),this.hasSlotController=new Oe(this,"footer","header","media","header-actions","footer-actions","actions"),this.appearance="outlined",this.withHeader=!1,this.withMedia=!1,this.withFooter=!1,this.withHeaderActions=!1,this.withFooterActions=!1,this.orientation="vertical"}willUpdate(n){this.withHeader=this.hasSlotController.test("header","withHeader"),this.withMedia=this.hasSlotController.test("media","withMedia"),this.withFooter=this.hasSlotController.test("footer","withFooter"),super.willUpdate(n)}render(){if(this.orientation==="horizontal")return o`
        <slot name="media" part="media" class="media"></slot>
        <div part="body" class="body"><slot></slot></div>
        <slot name="actions" part="actions" class="actions"></slot>
      `;let n=this.hasSlotController.test("header-actions","withHeaderActions"),e=this.hasSlotController.test("footer-actions","withFooterActions");return o`
      <slot name="media" part="media" class="media"></slot>

      <div
        part="header"
        class=${at({header:!0,"has-actions":n})}
      >
        <slot name="header"></slot>
        <slot name="header-actions"></slot>
      </div>

      <div part="body" class="body"><slot></slot></div>

      <div
        part="footer"
        class=${at({footer:!0,"has-actions":e})}
      >
        <slot name="footer"></slot>
        <slot name="footer-actions"></slot>
      </div>
    `}};B.css=[qt,Rr];xe([b({reflect:!0})],B.prototype,"appearance",2);xe([b({attribute:"with-header",type:Boolean,reflect:!0})],B.prototype,"withHeader",2);xe([b({attribute:"with-media",type:Boolean,reflect:!0})],B.prototype,"withMedia",2);xe([b({attribute:"with-footer",type:Boolean,reflect:!0})],B.prototype,"withFooter",2);xe([b({attribute:"with-header-actions",type:Boolean,reflect:!0})],B.prototype,"withHeaderActions",2);xe([b({attribute:"with-footer-actions",type:Boolean,reflect:!0})],B.prototype,"withFooterActions",2);xe([b({reflect:!0})],B.prototype,"orientation",2);B=xe([me("wa-card")],B);B.disableWarning?.("change-in-update");var Un=class extends B{static get styles(){return[B.styles,C`
        :host {
          --spacing: var(--axis-space-4);
          --wa-panel-border-radius: var(--axis-radius-card);
          --wa-panel-border-width: var(--axis-border-width);
          --wa-panel-border-style: solid;
          --wa-shadow-s: none;
          min-inline-size: 0;
        }
      `]}};customElements.define("axis-card",Un);var Nl=[["architecture","Architecture"],["brand","Brand"],["build_date","Build date"],["hardware_id","Hardware ID"],["product_short_name","Product short name"],["product_type","Product type"],["product_variant","Product variant"],["soc","SoC"],["soc_serial_number","SoC serial number"],["web_url","Web URL"]],qn=class extends q{constructor(){super(...arguments);this.device=null;this.health=null;this.loading=!1}static{this.properties={device:{attribute:!1},health:{attribute:!1},loading:{type:Boolean}}}static{this.styles=Ke}render(){if(!this.device)return d;let t=this.health?.serial===this.device.serial,i=this.health?.device_information;return o`
      ${!this.loading&&!this.health?o`<p>No live device information available. Check the connection and select Device information again to retry.</p>`:d}
      ${this.health?o`
              ${t?d:o`<p class="warning">Warning: the connected device serial does not match the saved target.</p>`}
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
                ${i?Nl.map(([s,a])=>o`
                          <dt>${a}</dt>
                          <dd>${i[s]||"Not reported"}</dd>
                        `):d}
                <dt>Read at</dt>
                <dd>${be(this.health.observed_at)}</dd>
              </dl>
            `:d}
    `}};customElements.define("axis-device-health",qn);function Fr(n,e,t,i=!1){return o`
    <span class="row-text">
      <span class="device-heading">
        <span class="device-name">${n||e}</span>
        ${i?o`<span class="badge" data-kind="warning">Discovered</span>`:d}
      </span>
      ${t?o`<span class="meta">${t}</span>`:d}
    </span>
  `}function zl(n,e){let t=se(n.macaddress);return e.some(i=>i.serial===n.serial||t!==void 0&&(t===se(i.serial)||t===se(i.discovery?.macaddress)))}var Nn=class extends q{constructor(){super(...arguments);this.devices=[];this.discovery=null;this.selected="";this.connected=!1;this.warning="";this.firmwareCatalog=null;this.firmwareCatalogError="";this.search=""}static{this.properties={devices:{attribute:!1},discovery:{attribute:!1},selected:{},connected:{type:Boolean},warning:{},firmwareCatalog:{attribute:!1},firmwareCatalogError:{},search:{state:!0}}}static{this.styles=[Ke,li,C`
      .device-heading {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--axis-space-2);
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
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: var(--axis-space-2);
      }
      .scan-control .failed::part(base) {
        border-color: var(--axis-color-danger);
      }
      .scan-status {
        font-size: var(--axis-font-size-small);
      }
      .scan-status.failed {
        color: var(--axis-color-danger);
      }
    `]}details(t){let i=this.firmwareCatalog?.devices[t.serial];return Xt(t,i?.firmware_version,i?.model)}render(){let t=this.discovery,i=t?.devices??[],s=i.filter(h=>!zl(h,this.devices)),a=this.devices.filter(h=>j(this.search,F(h),this.details(h),h.serial)),r=s.filter(h=>j(this.search,h.name,h.host,$n(h),h.serial)),c=t?.status==="scanning",l=t?.status==="error",p=c?"Discovering devices\u2026":l?"Retry discovery":"Discover devices",u=l?t.message:c?"Looking for Axis devices on the local network\u2026":t?.status==="interrupted"?"Discovery was interrupted.":t?.status==="complete"?s.length?`${s.length} new ${s.length===1?"device":"devices"} found.`:i.length?"All discovered devices are already saved.":"No Axis devices found.":"";return o`
      <axis-card>
        ${this.devices.length||s.length?o`
                ${Y({label:"Search devices",value:this.search,onSearch:h=>{this.search=h}})}
                ${a.length||r.length?d:o`<p>No matching devices.</p>`}
                <axis-button-list
                  .eventContext=${this}
                  .label=${"Devices"}
                  .items=${[...M(a,F).map(h=>o`
                        <li>
                          <axis-button
                            .pressed=${h.serial===this.selected}
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-select",{detail:h.serial}))}
                          >
                            ${Fr(F(h),h.host,this.details(h))}
                          </axis-button>
                        </li>
                      `),...M(r,h=>h.name||h.host).map(h=>o`
                        <li>
                          <axis-button
                            class="discovered"
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-register",{detail:h}))}
                          >
                            ${Fr(h.name,h.host,$n(h),!0)}
                          </axis-button>
                        </li>
                      `)]}
                ></axis-button-list>
              `:d}
        <div class="scan-control">
          <span class="scan-status ${l?"failed":""}" role="status"
            >${u}</span
          >
          <axis-button
            class=${l?"failed":""}
            .busy=${c}
            ?disabled=${!this.connected}
            aria-disabled=${c?"true":"false"}
            @click=${()=>{!this.connected||c||(this.search="",this.dispatchEvent(new Event("axis-scan")))}}
            >${p}</axis-button
          >
        </div>
        ${m("warning",this.warning)}
        ${m("error",this.firmwareCatalogError&&`Firmware catalog: ${this.firmwareCatalogError}`)}
        ${this.devices.length===0?o`<p>No saved devices. Use Discover devices to find devices on the local network.</p>`:""}
      </axis-card>
    `}};customElements.define("axis-device-list",Nn);var zn=class extends q{constructor(){super(...arguments);this.state="none";this.refreshedAt=null}static{this.properties={state:{reflect:!0},refreshedAt:{attribute:!1}}}static{this.styles=C`
    :host {
      display: block;
      block-size: 3px;
      border-radius: var(--axis-radius-control);
      background: var(--axis-color-border);
    }
    :host([state="error"]) {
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
  `}updated(){this.refreshedAt===null?this.removeAttribute("title"):this.title=`Last refreshed: ${new Date(this.refreshedAt).toLocaleString()}`}};customElements.define("axis-view-status",zn);var zi=class{constructor(e){this.status="connecting";this.selected="";this.deviceView="Health";this.loading=null;this.error="";S(this,["status","selected","deviceView","loading","error"],e)}};var Mr=["Health","Applications","APIs","Interfaces","Events"];function Ir(n,e){let t=n.getBoundingClientRect();return e.clientX<t.left||e.clientX>=t.right||e.clientY<t.top||e.clientY>=t.bottom}var Vl={connecting:"Connecting to Axis\u2026",connected:"Connected to Axis",reconnecting:"Reconnecting to Axis\u2026",denied:"Access link rejected","link-required":"Access link required"},Vn=class extends q{constructor(){super(...arguments);this.state=new zi(()=>this.requestUpdate());this.devices=[];this.deviceViews=new Di(()=>{this.deviceViewReads?.syncLoading(),this.requestUpdate()});this.capabilities=new Map;this.devicesRequest=new x;this.backdropPressed=!1;this.revealedTab=null;this.connection=new Dt(t=>this.connectionChanged(t),()=>{clearTimeout(this.identityUpdateTimer),this.identityUpdateTimer=setTimeout(()=>{this.serverSettings.loadFirmwareCatalog(),this.firmwareUpdates.online.load()},150)},t=>this.updates.progressChanged(t),t=>this.receiveCacheChange(t));this.discovery=new Ft({connection:this.connection,canScan:()=>this.state.status==="connected"&&!this.deviceSettings.saving,clearRegistration:()=>{this.deviceSettings.registration=null},requestUpdate:()=>this.requestUpdate()});this.events=new _i(this.connection,()=>this.requestUpdate());this.eventsView=new Ti(this.events,{state:this.state,eventContext:this,updateComplete:()=>this.updateComplete,root:()=>this.renderRoot});this.deviceSettings=new Ui({connection:this.connection,state:this.state,events:this.events,requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,discovery:()=>this.discovery.state,refreshDevices:()=>this.refreshDevices(),replaceDevice:(t,i)=>{this.devices=this.devices.map(s=>s.serial===t?i:s)},connectionChanged:t=>{this.applications.invalidateDeviceViews(t),this.applications.forget(t),this.interfaces.update({selected:null}),this.events.open?this.events.start():this.deviceViewReads.show(t,this.applications.applicationsOpen?"Applications":this.state.deviceView,!0)}});this.deviceSettingsView=new Ni(this.deviceSettings,{discovery:()=>this.discovery.state,dismissDevice:t=>this.dismissDevice(t)});this.serverSettings=new Rt(this,this.connection,()=>{this.firmwareUpdates.online.clear(),this.broadcastCacheMessage({type:"cache-cleared"}),this.serverSettings.loadFirmwareCatalog()});this.updates=new Qt(this.connection,{requestUpdate:()=>this.requestUpdate(),devices:()=>this.devices,focusTrigger:()=>A(this.updateComplete,()=>this.renderRoot,".updates-trigger")});this.firmwareUpdates=new It(this.connection,this.updates,{requestUpdate:()=>this.requestUpdate(),catalog:()=>this.serverSettings.state.firmwareCatalog,refreshCatalog:()=>this.serverSettings.loadFirmwareCatalog()});this.applicationOverview=new Yt(this.connection,this.updates,()=>this.requestUpdate());this.applications=new oi({connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,state:this.state,root:()=>this.renderRoot,selectedInterface:()=>this.interfaces.state.selected,setSelectedInterface:t=>{this.interfaces.update({selected:t})},requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,clearRestartConfirmation:()=>{this.interfaces.update({restartConfirming:!1})},broadcastCacheMessage:t=>this.broadcastCacheMessage(t),loadDeviceCache:t=>this.deviceViewReads.loadCache(t)});this.applicationsView=new Si(this.applications,{root:()=>this.renderRoot,eventContext:this,updateComplete:()=>this.updateComplete});this.apiProbe=new ki(this.connection,{requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot});this.deviceRequests=new Pi(this.connection,{requestUpdate:()=>this.requestUpdate(),connected:()=>this.state.status==="connected"});this.interfaces=new bi(this.connection,this.deviceViews,{state:this.state,exists:t=>this.devices.some(i=>i.serial===t),requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,syncLoading:()=>this.deviceViewReads.syncLoading(),openApplications:t=>this.applications.openApplications(t),showView:(t,i,s)=>this.deviceViewReads.show(t,i,s),invalidate:(t,i)=>this.applications.invalidateDeviceViews(t,i)},t=>this.serverSettings.state.firmwareCatalog?.matches[t]??[]);this.deviceViewReads=new Ei({state:this.state,connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,events:this.events,applications:this.applications,interfaces:this.interfaces,serverSettings:this.serverSettings,devices:()=>this.devices,root:()=>this.renderRoot,broadcastCacheMessage:t=>this.broadcastCacheMessage(t)});this.deviceViewsView=new Ii(this.deviceViews,this.interfaces,{online:this.firmwareUpdates.online,state:this.state,showView:(t,i,s)=>this.deviceViewReads.show(t,i,s),openApiProbe:()=>this.apiProbe.show(),eventContext:this});this.preventInstallationDrop=t=>{this.applications.preventsFileDrop()&&t.preventDefault()};this.openAccessLink=()=>{let t=location.hash.slice(1)||sessionStorage.getItem("axis-token")||"";if(location.hash&&(sessionStorage.setItem("axis-token",t),history.replaceState(null,"",location.pathname)),!t){this.connection.disconnect(),this.state.status="link-required",this.state.error="Open the private URL printed when the server starts.";return}this.connection.connect(t)};this.alignDeviceDialog=()=>{let t=this.renderRoot.querySelector("dialog"),i=this.renderRoot.querySelector("axis-device-list");if(t&&i){let s=i.getBoundingClientRect().top+window.scrollY;t.style.setProperty("--axis-dialog-top",`${s}px`)}};this.openDevice=(t,i)=>{this.applicationOverview.leaveFor(t),this.deviceViewReads.show(t,"Health"),i&&this.applications.openApplication(t,i)}}static{this.properties={devices:{state:!0}}}static{this.styles=[Ke,li,cr,_r,Ka,Na,Ba,gr,Pr]}connectedCallback(){super.connectedCallback(),window.addEventListener("hashchange",this.openAccessLink),window.addEventListener("resize",this.alignDeviceDialog),window.addEventListener("dragover",this.preventInstallationDrop),window.addEventListener("drop",this.preventInstallationDrop),this.openAccessLink()}disconnectedCallback(){this.events.close(),this.updates.dispose(),window.removeEventListener("hashchange",this.openAccessLink),window.removeEventListener("resize",this.alignDeviceDialog),window.removeEventListener("dragover",this.preventInstallationDrop),window.removeEventListener("drop",this.preventInstallationDrop),this.connection.disconnect(),super.disconnectedCallback()}receiveCacheChange(t){if(this.applicationOverview.refresh(),t.type==="cache-cleared"){this.firmwareUpdates.online.clear(),this.serverSettings.loadFirmwareCatalog();for(let i of this.devices)this.deviceViews.invalidateCache(i.serial),this.markDeviceViewsStale(i.serial);this.state.selected&&this.refreshActiveDeviceView(this.state.selected);return}if(t.type==="device-removed"){this.forgetRemovedDevice(t.serial);return}this.devices.some(i=>i.serial===t.serial)&&(this.serverSettings.loadFirmwareCatalog(),this.deviceViews.invalidateCache(t.serial),this.markDeviceViewsStale(t.serial),this.refreshActiveDeviceView(t.serial))}broadcastCacheMessage(t){this.connection.notifyCache(t)}markDeviceViewsStale(t){this.deviceViews.markStale(t),this.applications.markStale(t)}refreshActiveDeviceView(t){this.state.selected!==t||this.state.status!=="connected"||this.serverSettings.state.open||this.deviceSettings.registration||this.applications.applicationPending||this.events.open||(this.applications.applicationsOpen?this.applications.refreshActive(t):this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?this.interfaces.show(t,this.interfaces.state.selected,!0):this.deviceViewReads.show(t,this.state.deviceView,!0))}forgetRemovedDevice(t){this.devices=this.devices.filter(i=>i.serial!==t),this.state.selected===t&&this.dismissDevice(),this.applications.forget(t),this.deviceViews.remove(t)}willUpdate(){let t=this.deviceRequests.serial;t&&t!==this.state.selected&&this.deviceRequests.reset(),this.deviceRequests.show(!this.deviceSettings.settings),this.applicationOverview.show(this.updates.open&&this.updates.part==="application"&&!this.updates.batchView&&!this.state.selected)}updated(){let t=this.renderRoot.querySelector("dialog");if(!t)return;let i=this.serverSettings.state.open||this.deviceSettings.registration!==null||this.state.selected!=="";this.toggleAttribute("modal-open",i||this.updates.open),i?(this.alignDeviceDialog(),t.open||t.showModal()):t.open&&(t.close(),this.shadowRoot?.activeElement||this.renderRoot.querySelector("h1")?.focus()),this.interfaces.syncDialog(!this.deviceSettings.settings&&!this.applications.applicationsOpen),this.serverSettings.syncDialog(),this.applicationsView.syncDialogs(),this.renderRoot.querySelector("axis-dialog.event-log")?.syncOpen(this.events.open&&!this.deviceSettings.settings&&this.events.selection!==null),this.renderRoot.querySelector("axis-dialog.updates")?.syncOpen(this.updates.open),this.renderRoot.querySelector("axis-dialog.published-releases")?.syncOpen(this.firmwareUpdates.online.releasesDevice!==null),this.renderRoot.querySelector("axis-dialog.api-probe")?.syncOpen(this.apiProbe.open),this.revealActiveTab()}revealActiveTab(){let t=this.renderRoot.querySelector(".device-dialog .view-tabs"),i=t?.querySelector("axis-button.active")??null;if(i===this.revealedTab||(this.revealedTab=i,!t||!i))return;let s=t.getBoundingClientRect(),a=i.getBoundingClientRect();a.left<s.left?t.scrollLeft-=s.left-a.left:a.right>s.right&&(t.scrollLeft+=a.right-s.right)}dismissDevice(t){if(t?.preventDefault(),this.deviceSettings.saving||this.deviceSettings.settingsPending||this.serverSettings.state.pending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending)return;let i=this.serverSettings.state.open;this.events.close();let s=this.state.selected;s&&this.deviceViews.dismiss(s,this.capabilities.has(s)),this.applications.dismiss(),this.deviceSettings.registration=null,this.serverSettings.close(),this.apiProbe.reset(),this.deviceRequests.reset(),this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.state.selected="",this.interfaces.reset(),this.state.loading=null,this.state.error="",i&&this.updateComplete.then(()=>this.renderRoot.querySelector(".server-settings-trigger")?.focus())}connectionChanged(t){if(this.state.status===t&&t==="reconnecting")return;let i=this.state.status==="reconnecting"&&t==="connected";if(this.state.status=t,this.updates.connectionChanged(t==="connected"),t!=="connected"&&this.interfaces.methods.interrupted(),this.state.error=t==="denied"?"Open the private URL printed by the running server.":"",t==="connected"){this.events.open&&this.events.start(),this.deviceRequests.resume(),this.refreshDevices(i),this.discovery.scan(),this.applications.reconnect();return}this.events.suspend(),this.applications.disconnect(t),clearTimeout(this.identityUpdateTimer),this.serverSettings.clearFirmwareCatalog(),this.devicesRequest.cancel(),this.deviceViews.markStale(),this.capabilities.clear(),this.discovery.interrupt(),this.deviceSettings.registration=null,this.serverSettings.close(),this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.deviceSettings.settingsPending=!1,this.deviceSettings.saving=!1,this.deviceSettings.saveError="",t!=="reconnecting"&&(this.deviceViews.clear(),this.interfaces.update({selected:null})),this.state.loading=null}async refreshDevices(t=!1){let i=this.devicesRequest.start();try{let s=await ps(this.connection);if(!i())return;for(let a of this.devices.filter(r=>!s.some(c=>c.serial===r.serial)))this.broadcastCacheMessage({type:"device-removed",serial:a.serial});this.devices=s,this.serverSettings.loadFirmwareCatalog();for(let a of this.capabilities.keys())s.some(r=>r.serial===a)||this.capabilities.delete(a);this.deviceViews.retain(new Set(s.map(a=>a.serial))),this.applications.prune(new Set(s.map(a=>a.serial))),this.state.error="",this.state.selected&&this.devices.some(a=>a.serial===this.state.selected)?!this.events.open&&!this.applications.applicationPending&&!this.applications.applicationsOpen&&(t&&this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?await this.interfaces.show(this.state.selected,this.interfaces.state.selected,!0):await this.deviceViewReads.show(this.state.selected,this.state.deviceView,t&&(this.state.deviceView==="Health"||this.state.deviceView==="APIs"||this.state.deviceView==="Interfaces"&&!this.interfaces.state.detailsOpen))):this.applications.applicationPending||(this.events.close(),this.state.selected="",this.interfaces.update({selected:null}),this.state.loading=null)}catch(s){i()&&(this.state.error=s.message)}}renderConnectionStatus(t){return o`
      <span class="connection-status" data-state=${this.state.status}>
        <span role="status">${t}</span>
      </span>
    `}renderCacheWarnings(t){if(this.events.open)return d;let i=this.applications.applicationsOpen?"Applications":this.state.deviceView,s=this.deviceViews.warnings(t,i);return s.length?s.map(a=>m("warning",a)):d}viewStatus(t,i){return this.deviceViews.status(i,t)}get deviceWritePending(){return this.deviceSettings.settingsPending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending}get deviceDialogCovered(){return!!(this.events.open&&!this.deviceSettings.settings&&this.events.selection||this.interfaces.state.detailsOpen&&this.interfaces.state.selected||this.apiProbe.open||this.serverSettings.state.group||this.applications.installation.open||this.applications.selectedApplication||this.applications.updates.app||this.applications.license.open)}viewOpen(t){return this.deviceSettings.settings?!1:t==="Events"?this.events.open:this.events.open?!1:t==="Applications"?this.applications.applicationsOpen:!this.applications.applicationsOpen&&this.state.deviceView===t}refreshOnSelect(t){return this.deviceSettings.settings?!1:t==="Events"?this.events.open:t==="Applications"?this.applications.applicationsOpen:!this.events.open&&!this.applications.applicationsOpen&&this.state.deviceView===t}openView(t,i){let s=this.refreshOnSelect(i);this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.interfaces.update({restartConfirming:!1}),this.deviceViewReads.show(t,i,s)}viewBusy(t,i){return t==="Events"?this.events.open&&this.events.state==="connecting":t==="Applications"?this.applications.applicationStatus(i)==="fetching":this.deviceViews.pending(i,this.deviceViewReads.key(t))}navigationStatus(t,i){return t==="Events"?this.events.open?this.events.state==="error"?"error":this.events.state==="live"&&this.events.received?"fresh":"fetching":"none":t==="Applications"?this.applications.applicationStatus(i):this.viewStatus(t,i)}navigationRefreshedAt(t,i){return t==="Events"?null:t==="Applications"?this.applications.refresh(i)?.refreshedAt??null:this.deviceViews.refresh(i,t)?.refreshedAt??null}render(){let t=this.devices.find(l=>l.serial===this.state.selected),i=this.state.status==="connected",s=Vl[this.state.status],a=Mr.find(l=>l!=="Events"&&this.viewOpen(l)),r=this.serverSettings.state.open||this.deviceSettings.registration!==null||this.state.selected!=="",c=m("error",this.state.error);return o`
      <main>
        <header class="app-heading">
          <div class="connection-heading" title=${s}>
            <h1 tabindex="-1">Axis devices</h1>
            ${this.renderConnectionStatus(s)}
          </div>
          <axis-button
            class="updates-trigger"
            aria-label="Updates"
            aria-description=${this.updates.progressLabel}
            title=${this.updates.progressLabel}
            ?disabled=${!i||this.deviceSettings.saving}
            @click=${this.updates.show}
          >
            <span class="updates-label"
              >${Le(this.updates.indicator)} Updates</span
            >
          </axis-button>
          <axis-button
            class="server-settings-trigger"
            ?disabled=${!i||this.deviceSettings.saving}
            @click=${()=>{this.events.close(),this.serverSettings.open()}}
          >
            Server settings
          </axis-button>
        </header>
        ${r?d:c}
        <axis-device-list
          .devices=${this.devices}
          .discovery=${this.discovery.state}
          .selected=${this.state.selected}
          .connected=${i&&!this.deviceSettings.saving}
          .warning=${this.discovery.warning}
          .firmwareCatalog=${this.serverSettings.state.firmwareCatalog}
          .firmwareCatalogError=${this.serverSettings.state.firmwareCatalogError}
          @axis-scan=${this.discovery.scan}
          @axis-select=${l=>{this.deviceSettings.registration=null,this.deviceViewReads.show(l.detail,"Health")}}
          @axis-register=${l=>this.deviceSettings.openRegistration(l.detail)}
        >
        </axis-device-list>
      </main>
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"device-dialog"}
        .heading=${this.serverSettings.state.open?"Server settings":this.deviceSettings.registration?this.deviceSettings.registration.name.trim()||this.deviceSettings.registration.host:t?F(t):"Device details"}
        .covered=${this.deviceDialogCovered}
        .closeDisabled=${this.deviceSettings.saving||this.serverSettings.state.pending||this.deviceWritePending}
        @axis-close=${this.dismissDevice}
        @pointerdown=${l=>{let p=l.target;this.backdropPressed=!1,p instanceof HTMLDialogElement&&(this.backdropPressed=Ir(p,l))}}
        @pointercancel=${()=>{this.backdropPressed=!1}}
        @click=${l=>{let p=l.target;this.backdropPressed&&p instanceof HTMLDialogElement&&Ir(p,l)&&this.dismissDevice(l),this.backdropPressed=!1}}
        @axis-cancel=${l=>{let p=l.detail;if(this.deviceSettings.settings){p.preventDefault(),this.deviceSettings.settingsPending||this.deviceSettings.closeSettings();return}this.dismissDevice(p)}}
        .extraControls=${t?o`${a?o`<axis-button
                        class="refresh-trigger"
                        .busy=${this.viewBusy(a,t.serial)}
                        ?disabled=${!i||this.deviceWritePending}
                        @click=${()=>this.openView(t.serial,a)}
                        >Refresh</axis-button
                      >`:d}
                <axis-button
                  class="settings-trigger"
                  .pressed=${this.deviceSettings.settings!==null}
                  ?disabled=${!i||this.deviceWritePending}
                  @click=${()=>this.deviceSettings.settings?this.deviceSettings.closeSettings():this.deviceSettings.openSettings(t.serial)}
                >
                  Settings
                </axis-button>`:d}
        .extraHeader=${t?o`<nav class="actions view-tabs" aria-label="Device views">
                ${Mr.map(l=>o`
                    <axis-button
                      class=${this.viewOpen(l)?"active":""}
                      variant="neutral"
                      .pressed=${this.viewOpen(l)}
                      .busy=${this.viewBusy(l,t.serial)}
                      ?disabled=${!i||this.deviceWritePending}
                      @click=${()=>this.openView(t.serial,l)}
                      >${o`<span class="view-label"
                        >${vt(l)}<axis-view-status
                          aria-hidden="true"
                          .state=${this.navigationStatus(l,t.serial)}
                          .refreshedAt=${this.navigationRefreshedAt(l,t.serial)}
                        ></axis-view-status
                      ></span>`}</axis-button
                    >
                  `)}
              </nav>`:d}
        .content=${o`
          ${r?c:d}
          ${t&&!this.deviceSettings.settings?this.renderCacheWarnings(t.serial):d}
          ${this.serverSettings.state.open?o`<axis-card>${pr(this.serverSettings)}</axis-card>`:d}
          ${this.deviceSettings.registration?this.deviceSettingsView.renderRegistration(this.deviceSettings.registration):d}
          ${this.deviceSettings.settings?this.deviceSettingsView.renderSettings():t&&this.events.open?this.eventsView.renderEvents():t&&this.applications.applicationsOpen?this.applicationsView.renderApplications(t,i):t?this.deviceViewsView.renderSavedView(t,i):d}
          ${t&&!this.deviceSettings.settings?mr(this.deviceRequests,t.serial,i):d}
        `}
      ></axis-dialog>
      ${t?this.deviceViewsView.renderInterfaceDialog(t,i):d}
      ${t?ur(this.apiProbe,t,i,this):d}
      ${t&&this.events.open?this.eventsView.renderEventLog(t):d}
      ${dr(this.serverSettings)}
      ${Ga({updates:this.updates,firmware:this.firmwareUpdates,overview:this.applicationOverview,host:this,covered:this.state.selected!=="",open:this.openDevice})}
      ${Fa(this.firmwareUpdates.online,this)}
      ${t&&this.applications.applicationsOpen?this.applicationsView.renderDialogs(t,i):d}
    `}};customElements.define("axis-app",Vn);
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
@lit/reactive-element/decorators/custom-element.js:
@lit/reactive-element/decorators/property.js:
@lit/reactive-element/decorators/state.js:
@lit/reactive-element/decorators/event-options.js:
@lit/reactive-element/decorators/base.js:
@lit/reactive-element/decorators/query.js:
@lit/reactive-element/decorators/query-all.js:
@lit/reactive-element/decorators/query-async.js:
@lit/reactive-element/decorators/query-assigned-nodes.js:
lit-html/directive.js:
lit-html/directives/repeat.js:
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

@lit/reactive-element/decorators/query-assigned-elements.js:
lit-html/directives/keyed.js:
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

lit-html/static.js:
lit-html/directive-helpers.js:
lit-html/directives/live.js:
  (**
   * @license
   * Copyright 2020 Google LLC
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
