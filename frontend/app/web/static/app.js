var et=globalThis,tt=et.ShadowRoot&&(et.ShadyCSS===void 0||et.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,wi=Symbol(),pa=new WeakMap,Ee=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==wi)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(tt&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=pa.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&pa.set(t,e))}return e}toString(){return this.cssText}},ua=a=>new Ee(typeof a=="string"?a:a+"",void 0,wi),k=(a,...e)=>{let t=a.length===1?a[0]:e.reduce((i,s,n)=>i+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+a[n+1],a[0]);return new Ee(t,a,wi)},ha=(a,e)=>{if(tt)a.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=et.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,a.appendChild(i)}},bi=tt?a=>a:a=>a instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return ua(t)})(a):a;var{is:Vn,defineProperty:Nn,getOwnPropertyDescriptor:Hn,getOwnPropertyNames:Bn,getOwnPropertySymbols:jn,getPrototypeOf:Wn}=Object,it=globalThis,fa=it.trustedTypes,Kn=fa?fa.emptyScript:"",Xn=it.reactiveElementPolyfillSupport,Pe=(a,e)=>a,Le={toAttribute(a,e){switch(e){case Boolean:a=a?Kn:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,e){let t=a;switch(e){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},at=(a,e)=>!Vn(a,e),ma={attribute:!0,type:String,converter:Le,reflect:!1,useDefault:!1,hasChanged:at};Symbol.metadata??=Symbol("metadata"),it.litPropertyMetadata??=new WeakMap;var W=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ma){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&Nn(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){let{get:s,set:n}=Hn(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:s,set(r){let c=s?.call(this);n?.call(this,r),this.requestUpdate(e,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ma}static _$Ei(){if(this.hasOwnProperty(Pe("elementProperties")))return;let e=Wn(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(Pe("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Pe("properties"))){let t=this.properties,i=[...Bn(t),...jn(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(bi(s))}else e!==void 0&&t.push(bi(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ha(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:Le).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let n=i.getPropertyOptions(s),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:Le;this._$Em=s;let c=r.fromAttribute(t,n.type);this[s]=c??this._$Ej?.get(s)??c,this._$Em=null}}requestUpdate(e,t,i,s=!1,n){if(e!==void 0){let r=this.constructor;if(s===!1&&(n=this[e]),i??=r.getPropertyOptions(e),!((i.hasChanged??at)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:n},r){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),n!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,n]of i){let{wrapped:r}=n,c=this[s];r!==!0||this._$AL.has(s)||c===void 0||this.C(s,void 0,n,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};W.elementStyles=[],W.shadowRootOptions={mode:"open"},W[Pe("elementProperties")]=new Map,W[Pe("finalized")]=new Map,Xn?.({ReactiveElement:W}),(it.reactiveElementVersions??=[]).push("2.1.2");var xi=globalThis,ga=a=>a,st=xi.trustedTypes,va=st?st.createPolicy("lit-html",{createHTML:a=>a}):void 0,$i="$lit$",K=`lit$${Math.random().toFixed(9).slice(2)}$`,Ci="?"+K,Yn=`<${Ci}>`,re=document,Re=()=>re.createComment(""),Fe=a=>a===null||typeof a!="object"&&typeof a!="function",Si=Array.isArray,Ca=a=>Si(a)||typeof a?.[Symbol.iterator]=="function",yi=`[ 	
\f\r]`,De=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,wa=/-->/g,ba=/>/g,se=RegExp(`>|${yi}(?:([^\\s"'>=/]+)(${yi}*=${yi}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ya=/'/g,xa=/"/g,Sa=/^(?:script|style|textarea|title)$/i,ki=a=>(e,...t)=>({_$litType$:a,strings:e,values:t}),o=ki(1),ka=ki(2),Aa=ki(3),V=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),$a=new WeakMap,ne=re.createTreeWalker(re,129);function _a(a,e){if(!Si(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return va!==void 0?va.createHTML(e):e}var Ea=(a,e)=>{let t=a.length-1,i=[],s,n=e===2?"<svg>":e===3?"<math>":"",r=De;for(let c=0;c<t;c++){let l=a[c],d,u,h=-1,f=0;for(;f<l.length&&(r.lastIndex=f,u=r.exec(l),u!==null);)f=r.lastIndex,r===De?u[1]==="!--"?r=wa:u[1]!==void 0?r=ba:u[2]!==void 0?(Sa.test(u[2])&&(s=RegExp("</"+u[2],"g")),r=se):u[3]!==void 0&&(r=se):r===se?u[0]===">"?(r=s??De,h=-1):u[1]===void 0?h=-2:(h=r.lastIndex-u[2].length,d=u[1],r=u[3]===void 0?se:u[3]==='"'?xa:ya):r===xa||r===ya?r=se:r===wa||r===ba?r=De:(r=se,s=void 0);let m=r===se&&a[c+1].startsWith("/>")?" ":"";n+=r===De?l+Yn:h>=0?(i.push(d),l.slice(0,h)+$i+l.slice(h)+K+m):l+K+(h===-2?c:m)}return[_a(a,n+(a[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},Me=class a{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let n=0,r=0,c=e.length-1,l=this.parts,[d,u]=Ea(e,t);if(this.el=a.createElement(d,i),ne.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=ne.nextNode())!==null&&l.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith($i)){let f=u[r++],m=s.getAttribute(h).split(K),g=/([.?@])?(.*)/.exec(f);l.push({type:1,index:n,name:g[2],strings:m,ctor:g[1]==="."?rt:g[1]==="?"?ot:g[1]==="@"?lt:le}),s.removeAttribute(h)}else h.startsWith(K)&&(l.push({type:6,index:n}),s.removeAttribute(h));if(Sa.test(s.tagName)){let h=s.textContent.split(K),f=h.length-1;if(f>0){s.textContent=st?st.emptyScript:"";for(let m=0;m<f;m++)s.append(h[m],Re()),ne.nextNode(),l.push({type:2,index:++n});s.append(h[f],Re())}}}else if(s.nodeType===8)if(s.data===Ci)l.push({type:2,index:n});else{let h=-1;for(;(h=s.data.indexOf(K,h+1))!==-1;)l.push({type:7,index:n}),h+=K.length-1}n++}}static createElement(e,t){let i=re.createElement("template");return i.innerHTML=e,i}};function oe(a,e,t=a,i){if(e===V)return e;let s=i!==void 0?t._$Co?.[i]:t._$Cl,n=Fe(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(a),s._$AT(a,t,i)),i!==void 0?(t._$Co??=[])[i]=s:t._$Cl=s),s!==void 0&&(e=oe(a,s._$AS(a,e.values),s,i)),e}var nt=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??re).importNode(t,!0);ne.currentNode=s;let n=ne.nextNode(),r=0,c=0,l=i[0];for(;l!==void 0;){if(r===l.index){let d;l.type===2?d=new me(n,n.nextSibling,this,e):l.type===1?d=new l.ctor(n,l.name,l.strings,this,e):l.type===6&&(d=new ct(n,this,e)),this._$AV.push(d),l=i[++c]}r!==l?.index&&(n=ne.nextNode(),r++)}return ne.currentNode=re,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},me=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=oe(this,e,t),Fe(e)?e===p||e==null||e===""?(this._$AH!==p&&this._$AR(),this._$AH=p):e!==this._$AH&&e!==V&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Ca(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==p&&Fe(this._$AH)?this._$AA.nextSibling.data=e:this.T(re.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=Me.createElement(_a(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{let n=new nt(s,this),r=n.u(this.options);n.p(t),this.T(r),this._$AH=n}}_$AC(e){let t=$a.get(e.strings);return t===void 0&&$a.set(e.strings,t=new Me(e)),t}k(e){Si(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let n of e)s===t.length?t.push(i=new a(this.O(Re()),this.O(Re()),this,this.options)):i=t[s],i._$AI(n),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=ga(e).nextSibling;ga(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},le=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(e,t=this,i,s){let n=this.strings,r=!1;if(n===void 0)e=oe(this,e,t,0),r=!Fe(e)||e!==this._$AH&&e!==V,r&&(this._$AH=e);else{let c=e,l,d;for(e=n[0],l=0;l<n.length-1;l++)d=oe(this,c[i+l],t,l),d===V&&(d=this._$AH[l]),r||=!Fe(d)||d!==this._$AH[l],d===p?e=p:e!==p&&(e+=(d??"")+n[l+1]),this._$AH[l]=d}r&&!s&&this.j(e)}j(e){e===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},rt=class extends le{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===p?void 0:e}},ot=class extends le{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==p)}},lt=class extends le{constructor(e,t,i,s,n){super(e,t,i,s,n),this.type=5}_$AI(e,t=this){if((e=oe(this,e,t,0)??p)===V)return;let i=this._$AH,s=e===p&&i!==p||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,n=e!==p&&(i===p||s);s&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ct=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){oe(this,e)}},Pa={M:$i,P:K,A:Ci,C:1,L:Ea,R:nt,D:Ca,V:oe,I:me,H:le,N:ot,U:lt,B:rt,F:ct},Jn=xi.litHtmlPolyfillSupport;Jn?.(Me,me),(xi.litHtmlVersions??=[]).push("3.3.3");var ge=(a,e,t)=>{let i=t?.renderBefore??e,s=i._$litPart$;if(s===void 0){let n=t?.renderBefore??null;i._$litPart$=s=new me(e.insertBefore(Re(),n),n,void 0,t??{})}return s._$AI(a),s};var Ai=globalThis,L=class extends W{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=ge(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return V}};L._$litElement$=!0,L.finalized=!0,Ai.litElementHydrateSupport?.({LitElement:L});var Gn=Ai.litElementPolyfillSupport;Gn?.({LitElement:L});(Ai.litElementVersions??=[]).push("4.2.2");var Te=class extends Error{constructor(t,i,s){super(t);this.deviceCode=i;this.outcomeUnknown=s}},Zn="Restart outcome is unknown. Check the device before trying again.",_i="Firmware operation outcome is unknown. Check the device before trying again.",Qn="Application action outcome is unknown. Check the application before trying again.",dt="Installation outcome is unknown. Check applications before trying again.",er="Policy change outcome is unknown. Check the policy before trying again.",La="License change outcome is unknown. Check the application before trying again.",tr="PIR sensitivity change outcome is unknown. Refresh before trying again.";function ir(a){return!a||typeof a!="object"||!("type"in a)?!1:a.type==="cache-cleared"?!0:(a.type==="device-changed"||a.type==="device-removed")&&"serial"in a&&typeof a.serial=="string"&&a.serial.length>0}var pt=class{constructor(e,t=()=>{},i=()=>{},s=()=>{}){this.onStatus=e;this.onIdentityUpdated=t;this.onFirmwareUpdates=i;this.onCacheChanged=s;this.socket=null;this.connected=!1;this.token="";this.nextId=0;this.pending=new Map;this.eventStream=null}connect(e){this.disconnect(),this.onStatus("connecting"),this.openSocket(e)}openSocket(e){this.token=e;let t=location.protocol==="https:"?"wss":"ws",i=new WebSocket(`${t}://${location.host}/api/websocket`);this.socket=i,i.onopen=()=>{this.socket===i&&i.send(JSON.stringify({token:e}))},i.onmessage=s=>{if(this.socket!==i)return;let n=JSON.parse(s.data);if(n.type==="ready"){if(this.build&&n.build&&n.build!==this.build){location.reload();return}this.build??=n.build,this.connected=!0,this.onStatus("connected");return}if(n.type==="device/identity-updated"){this.onIdentityUpdated();return}if(n.type==="firmware/updates-changed"){this.onFirmwareUpdates(n.result);return}if(n.type==="cache/changed"){ir(n.result)&&this.onCacheChanged(n.result);return}if(n.id===void 0)return;if(n.id===this.eventStream?.id){if(n.type==="events/event")this.eventStream.onEvent(n.result);else if(n.type==="events/ready")this.eventStream.onReady();else if(n.type==="events/reconnecting")this.eventStream.onReconnecting?.();else if(n.type==="events/transport")(n.result==="websocket"||n.result==="rtsp")&&this.eventStream.onTransport?.(n.result);else if(n.type==="events/dropped")typeof n.result=="number"&&this.eventStream.onDropped?.(n.result);else if(n.error){let c=this.eventStream;this.eventStream=null,c.onError(n.error.message)}return}let r=this.pending.get(n.id);if(r){if(n.type==="discovery/device"){n.device&&r.onDiscovered?.(n.device);return}if(n.type==="discovery/warning"){n.message&&r.onWarning?.(n.message);return}clearTimeout(r.timer),this.pending.delete(n.id),n.error?r.reject(new Error(n.error.message)):(n.cache_warning&&r.onWarning?.(n.cache_warning),r.resolve(n.result))}},i.onclose=s=>{if(this.socket===i){if(this.disconnect(),s.code===1008){this.onStatus("denied");return}this.onStatus("reconnecting"),this.reconnectTimer=setTimeout(()=>this.openSocket(e),2e3)}}}disconnect(){clearTimeout(this.reconnectTimer);let e=this.socket;this.socket=null,this.connected=!1,this.eventStream=null,this.token="",e?.close();for(let t of this.pending.values())clearTimeout(t.timer),t.reject(new Error(t.unknownMessage??"Connection lost. Try again once reconnected."));this.pending.clear()}startEvents(e,t){this.stopEvents();let i=this.socket;if(i?.readyState!==WebSocket.OPEN||!this.connected){t.onError("Not connected.");return}let s=++this.nextId;this.eventStream={...t,id:s},i.send(JSON.stringify({id:s,type:"device/events-start",device:e}))}stopEvents(){let e=this.eventStream;this.eventStream=null,e&&this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"device/events-stop",stream:e.id}))}notifyCache(e){this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"cache/notify",change:e}))}async installApplication(e,t){return this.uploadFile("/api/application-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name)},dt)}async upgradeFirmware(e,t,i){return this.uploadFile("/api/firmware-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name),"X-Axis-Firmware-Options":encodeURIComponent(JSON.stringify(i))},_i)}async upgradeCatalogFirmware(e,t,i){return this.requestWrite("/api/firmware-catalog-upgrade",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.filename,digest:t.digest,options:i,confirmed:!0}),_i)}async uploadLicense(e,t,i){return this.uploadFile("/api/application-license",e,i,{"X-Axis-Package":encodeURIComponent(t.name),"X-Axis-Version":encodeURIComponent(t.version),"X-Axis-Status":encodeURIComponent(t.status),"X-Axis-License-Status":encodeURIComponent(t.license_status)},La)}async updateApplication(e,t,i){return this.requestWrite("/api/application-update",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,confirmed:!0}),dt)}async replaceApplication(e,t,i,s){if(!i.replacement)throw new Error("Installation review is unavailable.");return this.requestWrite("/api/application-replace",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,install_warnings:i.replacement.warnings,remove:s,confirmed:!0}),dt)}async installCatalogApplication(e,t){return this.requestWrite("/api/application-catalog-install",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.package.filename,digest:t.package.digest,warnings:t.warnings,confirmed:!0}),dt)}async uploadFile(e,t,i,s,n){return this.requestWrite(e,{"X-Axis-Device":encodeURIComponent(t),...s,"X-Axis-Confirmed":"true","Content-Type":"application/octet-stream"},i,n)}async requestWrite(e,t,i,s){if(!this.connected||!this.token)throw new Error("Not connected.");let n;try{n=await fetch(e,{method:"POST",redirect:"error",headers:{"X-Axis-Token":this.token,...t},body:i})}catch{throw new Error(s)}let r;try{r=await n.json()}catch{throw new Error(s)}if(!n.ok){let c=r?.error?.message;throw new Te(typeof c=="string"?c:s,typeof r.error?.device_code=="number"?r.error.device_code:null,r.error?.outcome_unknown===!0)}if(r?.result!==null)throw new Error(s)}callWS(e,t,i,s){let n=this.socket;if(n?.readyState!==WebSocket.OPEN||!this.connected)return Promise.reject(new Error("Not connected."));let r=++this.nextId,c=e==="device/restart"?Zn:e==="device/firmware-action"?_i:e==="device/mdnssd-setting"?"mDNS-SD change outcome is unknown. Refresh before trying again.":e==="device/mdnssd-discover"?"mDNS-SD discovery outcome is unknown. Check the device before retrying.":e==="device/pir-sensitivity-set"?tr:e==="device/port-configuration-set"?"Port configuration outcome is unknown. Refresh before trying again.":e==="device/port-state-set"?"Output change outcome is unknown. Refresh before trying again.":e==="device/managed-port-set"?"I/O port change outcome is unknown. Refresh before trying again.":e==="device/application-action"?Qn:e==="device/application-policy-set"?er:e==="device/application-license-remove"?La:e==="device/siren-start"?"Start outcome is unknown. Refresh the siren status before trying again.":e==="device/siren-stop"?"Stop outcome is unknown. Refresh the siren status before trying again.":e==="device/siren-config"?"Siren and light change outcome is unknown. Refresh the configuration before trying again.":void 0;return new Promise((l,d)=>{let u=setTimeout(()=>{this.pending.delete(r),d(new Error(c??"Request timed out."))},65e3);this.pending.set(r,{resolve:h=>l(h),reject:d,timer:u,onDiscovered:i,onWarning:s,unknownMessage:c}),n.send(JSON.stringify({id:r,type:e,...t}))})}};var Da=(a,e)=>a.callWS("device/requests",{device:e}),Ra=(a,e)=>a.callWS("device/requests-clear",{device:e}),Fa=a=>a.callWS("devices/list",{}),Ma=(a,e,t)=>a.callWS("devices/discover",{stream:!0},e,t),Ta=(a,e)=>a.callWS("devices/save",e),Ia=(a,e)=>a.callWS("device/settings",{device:e}),za=(a,e,t)=>a.callWS("device/configure",{device:e,...t}),qa=(a,e,t)=>a.callWS("device/health",{device:e},void 0,t),Oa=(a,e,t)=>a.callWS("device/cache",{device:e},void 0,t),Ua=(a,e)=>a.callWS("device/architecture",{device:e}),Va=(a,e,t)=>a.callWS("device/apis",{device:e},void 0,t),Na=(a,e,t)=>a.callWS("device/interfaces",{device:e},void 0,t),Ha=(a,e,t)=>a.callWS("device/read",{device:e,name:t}),Ba=(a,e,t)=>a.callWS("device/probe",{device:e,...t}),ja=(a,e,t,i,s)=>a.callWS("device/configuration-resource",{device:e,api_id:t,version:i,resource:s}),Wa=(a,e,t,i)=>a.callWS("device/mdnssd-discover",{device:e,services:t,scan_seconds:i,confirmed:!0}),Ei=(a,e,t)=>a.callWS("device/siren-start",{device:e,...t,confirmed:!0}),Ka=(a,e,t)=>a.callWS("device/siren-stop",{device:e,...t,confirmed:!0}),Xa=(a,e,t)=>a.callWS("device/siren-config",{device:e,...t,confirmed:!0}),Ya=(a,e)=>a.callWS("device/restart",{device:e,confirmed:!0}),Ja=(a,e)=>a.callWS("device/firmware",{device:e}),Ga=(a,e,t,i,s)=>a.callWS("device/firmware-action",{device:e,action:t,previous:i,mode:s,confirmed:!0}),Za=(a,e,t,i,s)=>a.callWS("device/pir-sensitivity-set",{device:e,sensor_id:t,previous:i,sensitivity:s,confirmed:!0}),Qa=(a,e,t,i,s)=>a.callWS("device/mdnssd-setting",{device:e,field:t,previous:i,value:s,confirmed:!0}),es=(a,e,t,i,s,n)=>a.callWS("device/port-configuration-set",{device:e,port_id:t,previous:i,configurable:s,settings:n,confirmed:!0}),Pi=(a,e,t,i,s)=>a.callWS("device/managed-port-set",{device:e,port_id:t,previous:i,settings:s,confirmed:!0}),ts=(a,e)=>a.callWS("device/port-states",{device:e}),is=(a,e,t,i)=>a.callWS("device/port-state-set",{device:e,port_id:t,previous:i,active:!i,confirmed:!0}),ut=(a,e,t)=>a.callWS("device/applications",{device:e},void 0,t),as=(a,e)=>a.callWS("device/application-support",{device:e}),ss=(a,e,t)=>a.callWS("device/acap-updates",{device:e},void 0,t),ns=(a,e)=>a.callWS("device/acap-install-candidates",{device:e}),rs=(a,e,t)=>a.installCatalogApplication(e,t),os=(a,e,t,i)=>a.updateApplication(e,t,i),ls=(a,e)=>a.callWS("device/application-sdks",{device:e}),cs=(a,e,t)=>a.callWS("device/application-policy",{device:e},void 0,t),ds=(a,e,t,i)=>a.callWS("device/application-policy-set",{device:e,previous:t,value:i,confirmed:!0}),ps=(a,e,t)=>a.callWS("device/application-license-remove",{device:e,package:t.name,version:t.version,status:t.status,license_status:t.license_status,confirmed:!0}),us=(a,e,t,i)=>a.uploadLicense(e,t,i),hs=(a,e,t)=>a.installApplication(e,t),fs=(a,e,t,i)=>a.callWS("device/application-action",{device:e,action:i,package:t.name,version:t.version,status:t.status,confirmed:!0});function A(a,e,t){for(let i of e){let s=a[i];Object.defineProperty(a,i,{configurable:!0,enumerable:!0,get:()=>s,set:n=>{Object.is(s,n)||(s=n,t())}})}}var $=class{constructor(){this.generation=0}start(){let e=++this.generation;return()=>e===this.generation}watch(){let e=this.generation;return()=>e===this.generation}cancel(){this.generation++}},Ie=class{constructor(){this.requests=new Map}start(e){let t=this.requests.get(e);return t||(t=new $,this.requests.set(e,t)),t.start()}cancel(e){this.requests.get(e)?.cancel()}cancelAll(){for(let e of this.requests.values())e.cancel()}keys(){return this.requests.keys()}};var ht=class{constructor(e,t,i){this.host=e;this.connection=t;this.cacheCleared=i;this.state={open:!1,group:null,settings:null,loading:!1,pending:!1,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,automatic:!0,firmwareDaily:!1,selection:[],folder:"",folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:"",catalog:null,catalogError:"",firmwareCatalog:null,firmwareCatalogError:""};this.settingsRequest=new $;this.folderBrowserRequest=new $;this.catalogRequest=new $;this.firmwareCatalogRequest=new $;this.open=async()=>{let e=this.settingsRequest.start();this.catalogRequest.cancel(),this.closeFolderBrowser(),this.update({open:!0,group:null,settings:null,catalog:null,catalogError:"",error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,loading:!0,pending:!1});try{let t=await this.connection.callWS("server/settings",{});if(!e()||!this.state.open)return;this.update({settings:t,...this.draft(t)}),t.acap_folder&&this.loadAcapCatalog()}catch(t){e()&&this.state.open&&this.update({error:t.message})}finally{e()&&this.update({loading:!1})}};this.openServerSettingsGroup=e=>{let{settings:t,pending:i}=this.state;!t||i||this.update({group:e,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,...this.draft(t),folder:e==="Firmware images"?t.firmware_folder??"":t.acap_folder??""})};this.closeServerSettingsGroup=()=>{if(this.state.pending)return;let e=this.state.group;this.update({group:null,error:""}),this.closeFolderBrowser(),this.host.updateComplete.then(()=>[...this.host.renderRoot.querySelectorAll(".server-setting-trigger")].find(t=>t.textContent?.trim()===e)?.focus())};this.closeFolderBrowser=()=>{this.folderBrowserRequest.cancel(),this.update({folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:""})};this.browseFolders=async e=>{let t=this.folderBrowserRequest.start();this.update({folderBrowserOpen:!0,folderBrowserPending:!0,folderBrowserError:""});try{let i=await this.connection.callWS("server/browse-folders",{path:e});t()&&this.state.open&&this.update({folderBrowser:i})}catch(i){t()&&this.state.open&&this.update({folderBrowserError:i.message})}finally{t()&&this.update({folderBrowserPending:!1})}};this.loadAcapCatalog=async(e=!1)=>{let t=this.catalogRequest.start();this.update({catalogError:""});try{let i=await this.connection.callWS(e?"acap/scan":"acap/catalog",{});t()&&this.state.open&&this.update({catalog:i,catalogError:i.error})}catch(i){t()&&this.state.open&&this.update({catalogError:i.message})}};this.loadFirmwareCatalog=async(e=!1)=>{let t=this.firmwareCatalogRequest.start();this.update({firmwareCatalogError:""});try{let i=await this.connection.callWS(e?"firmware/scan":"firmware/catalog",{});t()&&this.update({firmwareCatalog:i,firmwareCatalogError:i.error})}catch(i){t()&&this.update({firmwareCatalog:null,firmwareCatalogError:i.message})}};this.saveServerSettings=async e=>{e.preventDefault();let{group:t,settings:i,pending:s,folderBrowserOpen:n}=this.state;if(s||n||!i||t!=="Discovery network interfaces"&&t!=="ACAP packages"&&t!=="Firmware images"&&t!=="Online firmware checks")return;if(t==="Discovery network interfaces"&&!this.state.automatic&&!this.state.selection.length){this.update({error:"Select at least one interface, or use automatic discovery."});return}let r=this.settingsRequest.start();t==="ACAP packages"&&this.catalogRequest.cancel(),this.update({pending:!0,error:""});try{let c=await this.connection.callWS("server/configure",{...t==="Discovery network interfaces"?{interfaces:this.state.automatic?null:this.state.selection}:t==="Online firmware checks"?{firmware_daily:this.state.firmwareDaily}:t==="ACAP packages"?{acap_folder:this.state.folder.trim()||null}:{firmware_folder:this.state.folder.trim()||null}});if(!r()||!this.state.open)return;this.update({settings:c,pending:!1}),this.closeServerSettingsGroup(),t==="ACAP packages"&&this.loadAcapCatalog(),t==="Firmware images"&&(this.clearFirmwareCatalog(),this.loadFirmwareCatalog())}catch(c){r()&&this.state.open&&this.update({error:c.message})}finally{r()&&this.update({pending:!1})}};this.clearCachedData=async()=>{if(!this.state.cacheClearConfirming||this.state.pending)return;let e=this.settingsRequest.start();this.update({pending:!0,error:"",cacheClearSucceeded:!1});try{await this.connection.callWS("server/cache-clear",{confirmed:!0}),this.cacheCleared(),e()&&this.state.open&&this.update({cacheClearConfirming:!1,cacheClearSucceeded:!0})}catch(t){e()&&this.state.open&&this.update({error:t.message})}finally{e()&&this.update({pending:!1})}};A(this,["state"],()=>e.requestUpdate())}update(e){this.state={...this.state,...e}}close(){this.settingsRequest.cancel(),this.catalogRequest.cancel(),this.closeFolderBrowser(),this.update({open:!1,group:null,loading:!1,pending:!1})}syncDialog(){this.host.renderRoot.querySelector("axis-dialog.server-settings-group")?.syncOpen(this.state.open&&this.state.group!==null)}draft(e){return{firmwareDaily:e.firmware_daily??!1,folder:e.acap_folder??"",automatic:e.selected===null,selection:e.selected??e.interfaces.filter(t=>t.up&&t.addresses.length).map(t=>t.name)}}clearFirmwareCatalog(){this.firmwareCatalogRequest.cancel(),this.update({firmwareCatalog:null,firmwareCatalogError:""})}};var ft=class{constructor(e){this.host=e;this.state=null;this.warning="";this.scan=async()=>{if(!this.host.canScan()||this.state?.status==="scanning")return;this.host.clearRegistration();let e={status:"scanning",devices:this.state?.devices??[]};this.state=e,this.warning="";try{let t=await Ma(this.host.connection,i=>{if(this.state!==e)return;let s=new Map(e.devices.map(n=>[n.host,n]));s.set(i.host,i),e={status:"scanning",devices:[...s.values()]},this.state=e},i=>{this.state===e&&(this.warning=i)});if(this.state===e){let i=new Map(t.map(n=>[n.host,n])),s=e.devices.flatMap(({host:n})=>{let r=i.get(n);return i.delete(n),r?[r]:[]});this.state={status:"complete",devices:[...s,...i.values()]}}}catch(t){this.state===e&&(this.state={status:"error",devices:e.devices,message:t.message})}};A(this,["state","warning"],()=>e.requestUpdate())}interrupt(){this.state&&(this.state={status:"interrupted",devices:this.state.devices})}};function D(a){return a.alias.trim()||a.discovery?.name.trim()||a.model.trim()||a.serial}var mt=class{constructor(e,t,i){this.connection=e;this.downloaded=i;this.result=null;this.error="";this.pending=!1;this.releasesDevice=null;this.releases=null;this.releasesModel="";this.releasesInstalled=[];this.toggledTracks=new Set;this.listingError="";this.releasesTrigger=null;this.connected=!1;this.latest=new $;this.listing=new $;this.load=()=>this.request(()=>this.connection.callWS("firmware/online",{}));this.check=e=>this.request(()=>this.connection.callWS("firmware/check-online",e?{device:e}:{}));this.download=(e,t)=>this.request(()=>this.connection.callWS("firmware/download",{device:e,version:t}),!0);this.openReleases=async(e,t,i,s=null)=>{if(this.resetReleases(),!this.connected)return;this.releasesDevice=e,this.releasesModel=t,this.releasesInstalled=i.filter(Boolean),this.releasesTrigger=s;let n=this.listing.start();try{let r=await this.connection.callWS("firmware/releases",{device:e});n()&&(this.releases=r)}catch(r){n()&&(this.listingError=r.message)}};this.closeReleases=()=>{let e=this.releasesTrigger;this.resetReleases(),e?.focus()};A(this,["result","error","pending","releasesDevice","releases","releasesModel","releasesInstalled","toggledTracks","listingError"],t)}connectionChanged(e){this.connected=e,this.latest.cancel(),e||this.resetReleases(),clearTimeout(this.timer),this.pending=!1,e&&this.load()}dispose(){this.connectionChanged(!1)}clear(){this.result=null,this.error="",this.resetReleases(),this.connectionChanged(this.connected)}job(e,t){return this.result?.devices[e]?.downloads.find(i=>i.version===t)??null}get isConnected(){return this.connected}toggleTrack(e){let t=new Set(this.toggledTracks);t.delete(e)||t.add(e),this.toggledTracks=t}resetReleases(){this.listing.cancel(),this.releasesDevice=null,this.releases=null,this.releasesModel="",this.releasesInstalled=[],this.toggledTracks=new Set,this.releasesTrigger=null,this.listingError=""}async request(e,t=!1){if(!this.connected||this.pending&&!t)return;let i=this.latest.start();clearTimeout(this.timer),this.pending=!0,this.error="";try{let s=await e();if(i()){let n=Object.entries(s.devices).some(([r,c])=>c.downloads.some(l=>l.stage==="downloaded"&&(this.result?.folder!==s.folder||this.job(r,l.version)?.filename!==l.filename||this.job(r,l.version)?.stage!=="downloaded")));this.result=s,n&&await this.downloaded?.()}}catch(s){i()&&(this.error=s.message)}finally{i()&&(this.pending=!1,this.connected&&(this.timer=setTimeout(()=>{this.load()},!this.error&&(this.result?.checking||Object.values(this.result?.devices??{}).some(s=>s.downloads.some(n=>n.stage==="queued"||n.stage==="downloading")))?1e3:6e4)))}}};function ms(a){return/^\d+(\.\d+)*$/.test(a)?a.split(".").map(BigInt):null}function X(a,e){let t=ms(a),i=ms(e);if(!t||!i)return t?-1:i?1:a.localeCompare(e,void 0,{numeric:!0});for(let s=0;s<Math.max(t.length,i.length);s++){let n=(i[s]??0n)-(t[s]??0n);if(n)return n>0n?1:-1}return 0}function gs(a){return a.split(".").slice(0,2).join(".")}var ve=new Set(["updated","awaiting_commit","failed","unknown","skipped"]);function vs(a){return a.filter(e=>e.comparison==="newer").map(e=>e.image).sort((e,t)=>X(e.version,t.version)||e.filename.localeCompare(t.filename))[0]??null}function ar(a){return a.replace(/^AXIS /,"").replaceAll("_"," ").toLowerCase().split(/\s+/).filter(Boolean).join(" ")}var gt=class{constructor(e,t){this.host=e;this.connection=t;this.open=!1;this.connected=!1;this.showAll=!1;this.mode="sequential";this.limit="2";this.pending=!1;this.error="";this.progressError="";this.review=null;this.reviewConcurrency=1;this.progress=null;this.choices=new Map;this.latest=new $;this.clockOffset=0;this.uncertain=!1;this.polledAt=0;this.progressRead=null;this.revision=-1;this.selection=!1;this.acknowledged="";this.back=()=>{this.running||(this.acknowledged=this.batchKey,this.selection=!0,this.error="",this.refresh())};this.park=async(e,t)=>{if(this.connected){this.error="";try{await this.connection.callWS("firmware/park",{device:e,version:t?this.newestKnown(e):""}),t&&this.include(e,!1),await this.host.refreshCatalog()}catch(i){this.error=i.message}}};this.show=async()=>{this.open=!0,this.uncertain=!0,this.error="",await this.refresh()};this.close=()=>{this.pending||(this.open=!1,this.review=null,this.host.focusTrigger())};this.refresh=async()=>{if(!this.connected||this.pending)return;await Promise.all([this.host.refreshCatalog(),this.loadProgress(),this.online.load()]);let e=this.host.devices().filter(t=>!this.choices.has(t.serial));if(e.length){let t=new Map(this.choices);for(let i of e){let s=vs(this.matches(i.serial));t.set(i.serial,{image:s,included:s!==null&&!this.isParked(i.serial)})}this.choices=t}};this.progressChanged=e=>{this.connected&&(this.accept(e),this.schedule())};this.loadProgress=()=>{if(!this.connected)return Promise.resolve();if(this.progressRead)return this.progressRead;let e=this.readProgress().finally(()=>{this.progressRead=null});return this.progressRead=e,e};this.readProgress=async()=>{if(!this.connected)return;let e=this.latest.watch(),t=this.revision;clearTimeout(this.timer);try{let i=await this.connection.callWS("firmware/updates",{});e()&&this.accept(i)}catch(i){e()&&t===this.revision&&(this.progressError=i.message,this.uncertain=!0)}finally{this.polledAt=Date.now(),this.schedule()}};this.prepare=async(e=this.selected)=>{if(this.locked||!e.length)return;let t=this.mode==="sequential"?1:this.limit==="all"?e.length:Number(this.limit);if(!Number.isInteger(t)||t<1){this.error="Choose a positive whole number of parallel updates.";return}let i=this.latest.watch();this.pending=!0,this.error="";try{let s=[];for(let n of e){let r=this.image(n);if(!r)throw new Error("Firmware selection changed. Refresh updates.");let c=await this.connection.callWS("device/firmware",{device:n});if(!i())return;if(c.status.is_committed===!1)throw new Error(`Commit the active firmware on ${this.name(n)} before upgrading.`);let l={active_firmware_version:c.status.active_firmware_version,active_firmware_part:c.status.active_firmware_part,inactive_firmware_version:c.status.inactive_firmware_version,is_committed:c.status.is_committed,pending_commit:c.status.pending_commit,last_upgrade_at:c.status.last_upgrade_at};s.push({device:n,filename:r.filename,digest:r.digest,previous:l})}this.review=s,this.reviewConcurrency=Math.min(t,s.length)}catch(s){i()&&(this.error=s.message)}finally{this.pending=!1}};this.confirm=async()=>{if(!this.review||this.locked)return;let e=this.latest.start();this.pending=!0,this.error="";try{let t=await this.connection.callWS("firmware/updates-start",{devices:this.review,concurrency:this.reviewConcurrency,confirmed:!0});if(!e())return;this.accept(t),this.review=null}catch(t){if(!e())return;this.error=`${t.message} Refresh progress before submitting again; the server may have received the batch.`,this.uncertain=!0,this.review=null}finally{this.pending=!1,this.loadProgress()}};this.skip=async e=>{if(!this.connected||this.pending)return;let t=this.latest.start();this.pending=!0,this.error="";try{let i=await this.connection.callWS("firmware/updates-skip",{job:e});t()&&this.accept(i)}catch(i){t()&&(this.error=i.message)}finally{this.pending=!1}};this.recheck=async()=>{if(!this.connected||this.pending||this.running||this.uncertain)return;this.pending=!0,this.error="";let e=this.latest.start();try{let t=await this.connection.callWS("firmware/updates-recheck",{});e()&&this.accept(t)}catch(t){e()&&(this.error=t.message,this.uncertain=!0)}finally{this.pending=!1,this.schedule()}};this.online=new mt(t,()=>e.requestUpdate(),()=>this.host.refreshCatalog()),A(this,["open","connected","showAll","mode","limit","pending","error","progressError","review","reviewConcurrency","progress","choices","clockOffset","uncertain","polledAt","selection","acknowledged"],()=>e.requestUpdate())}get batchKey(){return this.progress?.jobs.map(e=>e.id).join(",")??""}get batchView(){return!!this.batchKey&&(this.running||!this.selection)}get finished(){return this.progress?.jobs.filter(e=>ve.has(e.stage)).length??0}get indicator(){if(!this.connected||this.uncertain)return"unavailable";if(this.running)return"running";let e=this.progress?.jobs??[];if(!e.length||this.acknowledged===this.batchKey)return"idle";let t=e.filter(i=>i.stage!=="skipped");return t.length?t.every(i=>i.stage==="updated")?"completed":t.every(i=>i.stage==="failed")?"failed":"attention":"skipped"}get progressLabel(){let e=this.progress?.jobs.length??0;return this.indicator==="running"?`Updates: ${this.finished} of ${e} finished`:`Updates: ${this.indicator==="idle"?"no unacknowledged results":this.indicator==="unavailable"?"status unavailable":this.indicator==="attention"?"attention needed":this.indicator}`}get canRecheck(){return this.progress?.jobs.some(e=>e.stage==="unknown"||e.stage==="awaiting_commit")??!1}get duration(){let e=this.progress?.jobs??[],t=e.flatMap(s=>s.started_at===null?[]:[s.started_at]),i=e.flatMap(s=>s.finished_at===null?[]:[s.finished_at]);return t.length&&i.length?this.formatElapsed(Math.max(...i)-Math.min(...t)):"00:00"}count(e){return this.progress?.jobs.filter(t=>t.stage===e).length??0}registered(e){return this.host.devices().find(t=>t.serial===e)}get devices(){return this.host.devices().filter(e=>this.showAll||this.needsAttention(e.serial))}newestKnown(e){let t=this.online.result?.devices[e];return[...t?.comparison==="newer"?[t.version]:[],...this.matches(e).filter(i=>i.comparison==="newer").map(i=>i.image.version)].sort(X)[0]??""}parked(e){return this.catalog?.devices[e]?.parked??""}needsAttention(e){let t=this.newestKnown(e),i=this.parked(e);return t!==""&&(!i||X(t,i)<0)}isParked(e){return this.parked(e)!==""&&!this.needsAttention(e)}get parkedCount(){return this.host.devices().filter(e=>this.isParked(e.serial)).length}get groups(){let e=new Map;for(let i of this.devices){let s=this.model(i.serial),n=ar(s),r=e.get(n);r?r.devices.push(i):e.set(n,{model:s,devices:[i]})}let t=e.get("");return e.delete(""),t?[...e.values(),t]:[...e.values()]}model(e){let t=this.registered(e);return this.online.result?.devices[e]?.model||this.catalog?.devices[e]?.model||t?.model||t?.discovery?.model||""}installed(e){return this.catalog?.devices[e]?.firmware_version||this.online.result?.devices[e]?.installed||this.registered(e)?.discovery?.firmware||""}get catalog(){return this.host.catalog()}get running(){return this.progress?.jobs.some(e=>!ve.has(e.stage)||e.started_at!==null&&e.finished_at===null)??!1}get locked(){return!this.connected||this.pending||this.running||this.uncertain||this.progress===null}get selected(){return this.host.devices().filter(e=>this.choices.get(e.serial)?.included&&this.image(e.serial)!==null).map(e=>e.serial)}matches(e){return(this.catalog?.matches[e]??[]).filter(t=>t.comparison!=="older").sort((t,i)=>X(t.image.version,i.image.version))}unavailable(e){if(this.catalog?.matches[e]?.length)return"No newer image in folder";let t=(this.catalog?.devices[e]?.model||this.model(e)).trim().toLowerCase(),i=this.catalog?.devices[e]?.hardware_id??"",s=(this.catalog?.images??[]).flatMap(n=>n.products).filter(n=>t&&n.model.toLowerCase()===t).map(n=>n.hardware_id);return s.length&&i?`Folder image is for hardware ${[...new Set(s)].join(", ")}, not ${i}`:"No image in folder"}image(e){let t=this.choices.get(e)?.image;return this.matches(e).find(i=>i.image.filename===t?.filename&&i.image.digest===t.digest)?.image??null}name(e){let t=this.host.devices().find(i=>i.serial===e);return t?D(t):e}elapsed(e){return e.started_at===null?"Not started":this.formatElapsed((e.finished_at??Date.now()+this.clockOffset)-e.started_at)}formatElapsed(e){let t=Math.max(0,Math.floor(e/1e3));return`${Math.floor(t/60).toString().padStart(2,"0")}:${(t%60).toString().padStart(2,"0")}`}connectionChanged(e){this.online.connectionChanged(e),this.connected=e,this.uncertain=!0,this.latest.cancel(),clearTimeout(this.timer),this.review=null,this.revision=-1,e&&this.refresh()}dispose(){this.online.dispose(),this.open=!1,this.connected=!1,this.latest.cancel(),clearTimeout(this.timer)}accept(e){if(e.revision<this.revision)return;let t=this.running,i=this.batchKey;this.progress=e,this.revision=e.revision,i!==this.batchKey&&(this.selection=!1,this.acknowledged=""),this.clockOffset=e.server_time-Date.now(),this.progressError="",this.uncertain=!1,t&&!this.running&&this.host.refreshCatalog()}schedule(){clearTimeout(this.timer),this.connected&&(this.open||this.running||this.uncertain)&&(this.timer=setTimeout(()=>{this.loadProgress()},1e3))}select(e,t){let i=this.matches(e).find(s=>s.image.filename===t)?.image??null;this.choices=new Map(this.choices).set(e,{image:i,included:i!==null})}include(e,t){let i=this.choices.get(e);i&&(this.choices=new Map(this.choices).set(e,{...i,included:t}))}selectEligible(e){let t=new Map(this.choices);for(let i of this.host.devices()){let s=vs(this.matches(i.serial)),n=t.get(i.serial);e?t.set(i.serial,{image:s,included:s!==null&&!this.isParked(i.serial)}):n&&t.set(i.serial,{...n,included:!1})}this.choices=t}};function ws(a,e,t,i,s){let n=a.result?.devices[e],r=n?.comparison==="newer"&&n.version!=="";return o`<section class="firmware-online" aria-label="Online firmware">
    <p class="application-meta">
      Latest published:
      ${n?.version||"Not checked"}${r?" \xB7 Newer available online":n?.version&&n.comparison==="not_newer"?" \xB7 No newer release":""}
    </p>
    <div class="firmware-online-line">
      <axis-button
        ?disabled=${!s||a.pending||a.result?.checking}
        @click=${()=>a.check(e)}
        >Check online</axis-button
      >
      ${Li(a,e,t,[i],s)}
      ${r?vt(a,e,n.version,s):p}
    </div>
    ${n?.error?o`<p role="alert">${n.error}${n.checked_at!=null?` Last checked ${new Date(n.checked_at*1e3).toLocaleString()}.`:""}</p>`:p}
    ${a.error||a.result?.error?o`<p role="alert">${a.error||a.result?.error}</p>`:p}
    ${r&&a.result&&!a.result.folder?o`<p>Choose a firmware folder in Server settings to download.</p>`:p}
    ${a.result?.checking?o`<p role="status">Checking online…</p>`:p}
  </section>`}function vt(a,e,t,i){let s=a.job(e,t);if(s&&(s.stage==="queued"||s.stage==="downloading")){let n=Math.floor(s.received/1048576),r=s.total?Math.ceil(s.total/1048576):null;return o`<span class="release-progress">
      <progress
        aria-label="Downloading ${t}"
        value=${s.stage==="downloading"&&s.total?s.received:p}
        max=${s.total||1}
      ></progress>
      <span role="status"
        >${s.stage==="queued"?"Queued":r?`${n} / ${r} MB \xB7 ${Math.floor(s.received/s.total*100)}%`:`${n} MB`}</span
      >
    </span>`}return s?.stage==="downloaded"?o`<span class="release-progress" role="status">Downloaded</span>`:o`<span class="release-progress">
    ${s?.stage==="failed"?o`<span role="alert">${s.error||"Download failed"}</span>`:p}
    <axis-button
      aria-label="${s?.stage==="failed"?"Retry":"Download"} ${t}"
      ?disabled=${!i||!a.result?.folder}
      @click=${()=>a.download(e,t)}
      >${s?.stage==="failed"?"Retry":"Download"}</axis-button
    >
  </span>`}function Li(a,e,t,i,s){return o`<axis-button
    class="published-releases-trigger"
    ?disabled=${!s}
    @click=${n=>a.openReleases(e,t,i,n.currentTarget)}
    >Published releases</axis-button
  >`}function bs(a,e){let t=a.releasesDevice,i=t?a.releases:null,s=a.isConnected,n=[...i?.releases??[]].sort((u,h)=>X(u.version,h.version)),r=new Set(a.releasesInstalled),c=n[0]?.version,l=new Map;for(let u of n){let h=gs(u.version);l.set(h,[...l.get(h)??[],u])}let d=(u,h=p)=>o`<div
      class="release-row"
      data-installed=${r.has(u.version)?u.version===c?"latest":"behind":p}
    >
      <span class="application-info">
        <span
          >${u.version}
          ${r.has(u.version)?o`<span
                  class="firmware-badge"
                  data-kind=${u.version===c?"success":"warning"}
                  >Installed</span
                >`:p}</span
        >
        <span class="application-meta"
          >${u.published}${u.version===c?" \xB7 Latest":""}</span
        >
      </span>
      ${h}
      ${t?vt(a,t,u.version,s):p}
    </div>`;return o`<axis-dialog
    class="published-releases"
    .eventContext=${e}
    .dialogClass=${"published-releases-dialog"}
    .heading=${`Published releases for ${i?.model||a.releasesModel||"this model"}`}
    @axis-close=${a.closeReleases}
    @axis-cancel=${a.closeReleases}
    .content=${t?o`
            ${a.listingError?o`<p role="alert">${a.listingError}</p>`:p}
            ${!i&&!a.listingError?o`<p role="status">Listing releases…</p>`:p}
            ${i?.error?o`<p role="alert">${i.error}</p>`:p}
            ${i&&!i.error&&!n.length?o`<p>No releases are published for ${i.model}.</p>`:p}
            ${i&&!a.result?.folder?o`<p>Choose a firmware folder in Server settings to download.</p>`:p}
            ${i?.url?o`<p class="application-meta">
                    The latest release of each track is shown first. Source:
                    <a
                      href=${i.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      >Release folder</a
                    >
                  </p>`:p}
            ${l.size?o`<ul class="release-list" aria-label="Release tracks">
                    ${[...l].map(([u,[h,...f]])=>{let g=f.some(y=>r.has(y.version))!==a.toggledTracks.has(u),b=f.length?o`<axis-button
                            class="release-toggle"
                            .expanded=${g}
                            aria-label="${g?"Hide":"Show"} ${f.length} older ${u} ${f.length===1?"release":"releases"}"
                            @click=${()=>a.toggleTrack(u)}
                            ><span aria-hidden="true"
                              >${g?"\u25BE":"\u25B8"}</span
                            >
                            ${f.length} older</axis-button
                          >`:p;return o`<li class="release-track">
                        ${d(h,b)}
                        ${g?o`<ul
                                class="release-older"
                                aria-label="Older ${u} releases"
                              >
                                ${f.map(y=>o`<li>${d(y)}</li>`)}
                              </ul>`:p}
                      </li>`})}
                  </ul>`:p}
          `:p}
  ></axis-dialog>`}function B(a){let e=a?.trim().toLowerCase().replace(/\*+$/,"").replace(/[:-]/g,"");return e&&/^[0-9a-f]{12}$/.test(e)?e:void 0}function ys(a,...e){let[t,...i]=e.map(s=>s?.trim()??"");return[t===a?"":t,...i].filter(Boolean).join(" \xB7 ")}function wt(a,e,t){let i=a.discovery?.macaddress||B(a.serial)?.match(/../g)?.join(":")||a.serial;return ys(D(a),t||a.model||a.discovery?.model,e||a.discovery?.firmware,a.host,i)}function xs(a){return[a.host,a.discovery?.macaddress||B(a.serial)?.match(/../g)?.join(":")||a.serial].filter(Boolean).join(" \xB7 ")}function $s(a){return ys(a.name||a.host,a.model,a.firmware,a.name?a.host:"",a.macaddress)}var Cs={queued:"Queued",checking:"Checking device",uploading:"Uploading firmware",waiting:"Waiting for device",responding:"Device responding",verifying:"Verifying firmware",updated:"Updated",awaiting_commit:"Awaiting commit",failed:"Update failed",unknown:"Could not verify",skipped:"Skipped"};function Di(a){return o`<span
    class="firmware-state"
    data-state=${a}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d=${a==="completed"?"m5 12 4 4 10-10":a==="failed"?"m7 7 10 10M17 7 7 17":a==="attention"||a==="unavailable"?"M12 6v7m0 4h.01":a==="skipped"?"M6 12h12":""}></path>
    </svg>
  </span>`}var Ss=k`
  .firmware-update-row {
    padding: 1rem 0;
    border-top: 1px solid var(--axis-color-border);
    min-width: 0;
  }
  .firmware-update-row h3 {
    margin: 0 0 0.5rem;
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
  .firmware-update-toolbar,
  .firmware-model-header,
  .firmware-device,
  .firmware-bulk-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2) var(--axis-space-3);
  }
  .firmware-filter {
    display: inline-flex;
    gap: var(--axis-space-1);
    margin-inline-end: auto;
  }
  .firmware-model {
    margin-block: var(--axis-space-3);
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-surface);
    min-inline-size: 0;
  }
  .firmware-model-header {
    justify-content: space-between;
  }
  .firmware-model-title {
    flex: 1 1 16rem;
    min-inline-size: 0;
  }
  .firmware-model-title h3,
  .firmware-model-title p {
    margin: 0;
  }
  .firmware-model-meta {
    margin: 0;
    font-size: var(--axis-font-size-small);
    overflow-wrap: anywhere;
  }
  .firmware-model-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .firmware-device-list {
    margin: var(--axis-space-2) 0 0;
    padding: 0;
    list-style: none;
  }
  .firmware-device {
    padding-block: var(--axis-space-2);
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .firmware-device-name {
    display: grid;
    flex: 1 1 8rem;
    min-inline-size: 0;
  }
  .firmware-device-target {
    display: flex;
    align-items: center;
    gap: var(--axis-space-2);
    flex: 1 1 14rem;
    min-inline-size: 0;
  }
  .firmware-device-parked {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2);
  }
  .firmware-device-installed {
    white-space: nowrap;
  }
  .firmware-device-target select {
    flex: 1 1 auto;
    min-inline-size: 0;
  }
  .firmware-bulk-bar {
    position: sticky;
    inset-block-end: 0;
    margin-block-start: var(--axis-space-3);
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-surface-muted);
  }
  @media (max-width: 40rem) {
    .firmware-bulk-bar {
      position: static;
    }
  }
  .firmware-bulk-count {
    margin-inline-end: auto;
  }
  .firmware-bulk-limit {
    inline-size: 5rem;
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
`;function sr(a){let e=a.progress?.jobs??[];return o`
    <p role="status">${a.finished} of ${e.length} finished</p>
    ${e.map(t=>{let i=a.registered(t.device),s=ve.has(t.stage)?t.stage==="updated"?"completed":t.stage==="failed"?"failed":t.stage==="skipped"?"skipped":"attention":t.stage==="queued"?"idle":"running";return o`<section
        class="firmware-update-row"
        aria-label=${a.name(t.device)}
      >
        <h3>${a.name(t.device)}</h3>
        <p>
          ${i?wt(i,t.stage==="updated"||t.stage==="awaiting_commit"?t.version:t.previous_version??void 0,a.catalog?.devices[t.device]?.model):t.device}
        </p>
        <p>
          ${t.previous_version??"Unknown version"} →
          ${t.version||"Unknown version"}
        </p>
        <div class="firmware-update-progress" role="status">
          ${Di(s)}
          <span>${Cs[t.stage]}</span>
          <span
            class="firmware-update-timer"
            role="timer"
            aria-live="off"
            aria-label="Elapsed execution time"
            >${!ve.has(t.stage)&&t.started_at!==null?a.elapsed(t):p}</span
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
          ${t.started_at!==null&&ve.has(t.stage)?o`<p>Elapsed time: ${a.elapsed(t)}</p>`:p}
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
              ${["updated","awaiting_commit","failed","unknown","skipped"].filter(t=>a.count(t)).map(t=>`${a.count(t)} ${Cs[t].toLowerCase()}`).join(" \xB7 ")}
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
  `}function nr(a){return o`<section aria-label="Review firmware updates">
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
      @click=${()=>{a.review=null}}
      >Back to selection</axis-button
    >
  </section>`}function rr(a,e){let t=a.online,i=e.devices[0].serial,s=t.result?.devices[i],n=s?.version??"",r=n!==""&&e.devices.some(d=>(a.catalog?.matches[d.serial]??[]).some(u=>u.image.version===n)),c=e.devices.some(d=>t.result?.devices[d.serial]?.comparison==="newer"),l=e.devices.length;return o`<section
    class="firmware-model"
    aria-label=${e.model||"Unknown model"}
  >
    <div class="firmware-model-header">
      <div class="firmware-model-title">
        <h3>${e.model||"Unknown model"}</h3>
        <p class="firmware-model-meta">
          ${l}
          ${l===1?"device":"devices"}${e.model?n?` \xB7 latest published ${n}${r?" \xB7 in firmware folder":""}`:s?.checked_at==null?" \xB7 not checked online":"":" \xB7 online checks need the model"}
        </p>
        ${s?.error?o`<p role="alert">${s.error}${s.checked_at!=null?` Last checked ${new Date(s.checked_at*1e3).toLocaleString()}.`:""}</p>`:p}
      </div>
      <div class="firmware-model-actions">
        ${e.model&&n&&c&&!r?vt(t,i,n,a.connected):p}
        ${e.model?Li(t,i,e.model,e.devices.map(d=>a.installed(d.serial)),a.connected):p}
      </div>
    </div>
    <ul class="firmware-device-list" aria-label="Devices">
      ${e.devices.map(d=>or(a,d))}
    </ul>
  </section>`}function or(a,e){let t=e.serial,i=a.name(t),s=a.image(t),n=a.matches(t),r=a.locked;return o`<li class="firmware-device" aria-label=${i}>
    <input
      type="checkbox"
      aria-label=${`Include ${i}`}
      .checked=${a.choices.get(t)?.included??!1}
      ?disabled=${r||!s}
      @change=${c=>a.include(t,c.target.checked)}
    />
    <span class="firmware-device-name">
      <span>${i}</span>
      <span class="firmware-model-meta">${xs(e)}</span>
    </span>
    <span class="firmware-device-target">
      <span class="firmware-device-installed"
        >${a.installed(t)||"Unknown"} →</span
      >
      <select
        aria-label=${`Firmware for ${i}`}
        .value=${s?.filename??""}
        ?disabled=${r||!n.length}
        @change=${c=>a.select(t,c.target.value)}
      >
        ${n.length?s?p:o`<option value="" disabled hidden selected>
                  Choose an image
                </option>`:o`<option value="">${a.unavailable(t)}</option>`}
        ${n.map(c=>o`<option value=${c.image.filename} ?selected=${c.image.filename===s?.filename}>${c.image.version||c.image.filename}</option>`)}
      </select>
    </span>
    <axis-button
      aria-label=${`Update ${i}`}
      ?disabled=${r||!s}
      @click=${()=>a.prepare([t])}
      >Update</axis-button
    >
    ${a.isParked(t)?o`<span class="firmware-device-parked">
            <span class="firmware-model-meta"
              >Parked until newer than ${a.parked(t)}</span
            >
            <axis-button
              aria-label=${`Unpark ${i}`}
              ?disabled=${r||!a.connected}
              @click=${()=>a.park(t,!1)}
              >Unpark</axis-button
            >
          </span>`:a.needsAttention(t)?o`<axis-button
              aria-label=${`Park ${i} until newer firmware`}
              ?disabled=${r||!a.connected}
              @click=${()=>a.park(t,!0)}
              >Park</axis-button
            >`:p}
  </li>`}function lr(a){let e=a.locked,t=Object.values(a.online.result?.devices??{}).filter(i=>i.error).length;return o`
    <div class="firmware-update-toolbar">
      <div class="firmware-filter" role="group" aria-label="Show">
        <axis-button
          .pressed=${!a.showAll}
          @click=${()=>{a.showAll=!1}}
          >Needs attention</axis-button
        >
        <axis-button
          .pressed=${a.showAll}
          @click=${()=>{a.showAll=!0}}
          >All devices</axis-button
        >
      </div>
      <axis-button
        ?disabled=${!a.connected||a.pending}
        @click=${a.refresh}
        >Refresh</axis-button
      >
      <axis-button
        ?disabled=${!a.connected||a.online.pending||a.online.result?.checking}
        @click=${()=>a.online.check()}
        >Check online</axis-button
      >
    </div>
    ${a.online.result?.checking?o`<p role="status">Checking online…</p>`:p}
    ${a.online.error||a.online.result?.error?o`<p role="alert">${a.online.error||a.online.result?.error}</p>`:p}
    ${a.catalog?.error?o`<p class="error" role="alert">${a.catalog.error}</p>`:p}
    ${!a.catalog?.folder||a.online.result&&!a.online.result.folder?o`<p>Configure a firmware folder in Server settings to find and download images.</p>`:p}
    ${!a.showAll&&a.parkedCount?o`<p class="firmware-model-meta">${a.parkedCount} parked ${a.parkedCount===1?"device is":"devices are"} hidden until newer firmware is known. Show All devices to unpark.</p>`:p}
    ${t&&!a.showAll?o`<p role="alert">Online checks failed for ${t} device${t===1?"":"s"}. Show All devices for details.</p>`:p}
    ${a.groups.length?a.groups.map(i=>rr(a,i)):o`<p>
            No devices need attention. Show All devices to see every registered
            device.
          </p>`}
    <div class="firmware-bulk-bar">
      <span class="firmware-bulk-count"
        >${a.selected.length} selected</span
      >
      <axis-button
        ?disabled=${e}
        @click=${()=>a.selectEligible(!0)}
        >Select all eligible</axis-button
      >
      <axis-button
        ?disabled=${e||!a.selected.length}
        @click=${()=>a.selectEligible(!1)}
        >Clear selection</axis-button
      >
      <select
        aria-label="Update mode"
        .value=${a.mode}
        ?disabled=${e}
        @change=${i=>{a.mode=i.target.value==="parallel"?"parallel":"sequential"}}
      >
        <option value="sequential">One at a time</option>
        <option value="parallel">In parallel</option>
      </select>
      ${a.mode==="parallel"?o`<select
                aria-label="Simultaneous updates"
                .value=${a.limit==="all"?"all":"limit"}
                ?disabled=${e}
                @change=${i=>{a.limit=i.target.value==="all"?"all":"2"}}
              >
                <option value="limit">At most…</option>
                <option value="all">All at once</option>
              </select>
              ${a.limit!=="all"?o`<input
                      class="firmware-bulk-limit"
                      type="number"
                      min="1"
                      max="1000"
                      aria-label="Maximum simultaneous updates"
                      .value=${a.limit}
                      ?disabled=${e}
                      @input=${i=>{a.limit=i.target.value}}
                    />`:p}`:p}
      <axis-button
        variant="brand"
        ?disabled=${e||!a.selected.length}
        @click=${()=>a.prepare()}
        >Update selected (${a.selected.length})</axis-button
      >
    </div>
  `}function ks(a,e){return o`<axis-dialog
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
            ${a.batchView?sr(a):a.review?nr(a):lr(a)}
          `:p}
  ></axis-dialog>`}var cr=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;function Ri(a){let e=cr.exec(a);if(!e||e[0]!==a)return null;let t=e[4]?.split(".")??[];return t.some(i=>/^0\d+$/.test(i))?null:{numbers:e.slice(1,4).map(BigInt),prerelease:t}}function As(a){return Ri(a)!==null}function bt(a,e){let t=Ri(a),i=Ri(e);if(!t||!i)return t?-1:i?1:0;for(let s=0;s<3;s++)if(t.numbers[s]!==i.numbers[s])return t.numbers[s]>i.numbers[s]?-1:1;if(!t.prerelease.length||!i.prerelease.length)return t.prerelease.length?1:i.prerelease.length?-1:0;for(let s=0;s<Math.min(t.prerelease.length,i.prerelease.length);s++){let n=t.prerelease[s],r=i.prerelease[s];if(n===r)continue;let c=/^\d+$/.test(n),l=/^\d+$/.test(r);return c!==l?c?1:-1:c?BigInt(n)>BigInt(r)?-1:1:n>r?-1:1}return i.prerelease.length-t.prerelease.length}var yt=class{constructor(e){this.applications=e;this.open=!1;this.file=null;this.error="";this.dragging=!1;this.candidates=null;this.candidatesLoading=!1;this.candidatesError="";this.appsExpanded=!1;this.expandedApp="";this.candidatesExpanded=!1;this.candidate=null;this.detail=null;this.candidatesRequest=new $;this.architecture="";this.sdks="";this.architectureRequest=new $;A(this,["open","file","error","dragging","candidates","candidatesLoading","candidatesError","appsExpanded","expandedApp","candidatesExpanded","candidate","detail","architecture","sdks"],()=>e.host.requestUpdate())}async loadArchitecture(e){let t=this.architectureRequest.start();this.architecture="Loading\u2026";try{let i=await Ua(this.applications.host.connection,e);t()&&this.applications.applicationsOpen&&(this.architecture=i)}catch(i){t()&&this.applications.applicationsOpen&&(this.architecture=`Unavailable: ${i.message}`)}}async loadSdks(e){let t=this.applications.applicationInfoRequest.start();this.sdks="Loading\u2026";try{let i=await ls(this.applications.host.connection,e);t()&&this.open&&(this.sdks=i.length?i.join(", "):"None reported")}catch(i){t()&&this.open&&(this.sdks=`Unavailable: ${i.message}`)}}async loadCandidates(e){this.detail=null;let t=this.candidatesRequest.start();this.candidatesLoading=!0,this.candidates=null,this.candidatesError="",this.candidate=null;try{let i=await this.applications.host.connection.callWS("acap/catalog",{});if(i.error)throw new Error(i.error);let s=i.folder&&i.packages.length?await ns(this.applications.host.connection,e):[];t()&&this.open&&this.applications.host.state.selected===e&&(this.candidates=[...s].sort((n,r)=>bt(n.package.version,r.package.version)),i.errors.length&&(this.candidatesError="Some packages could not be inspected. Check Server settings."))}catch(i){t()&&this.open&&(this.candidatesError=i.message)}finally{t()&&(this.candidatesLoading=!1)}}show(e){this.applications.applicationMessage="",this.error="",this.open=!0,this.appsExpanded=!1,this.expandedApp="",this.candidatesExpanded=!1,this.loadArchitecture(e),this.loadSdks(e),this.loadCandidates(e)}close(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.detail=null,this.architectureRequest.cancel(),this.applications.applicationInfoRequest.cancel(),this.open=!1,this.file=null,this.candidatesRequest.cancel(),this.candidates=null,this.candidatesLoading=!1,this.candidatesError="",this.candidate=null,this.error="",this.dragging=!1,this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".installation-trigger")?.focus()))}selectFile(e){if(!e||e.length===0||this.applications.applicationPending)return;if(this.file=null,this.candidate=null,this.error="",e.length!==1){this.error="Choose one application package.";return}let t=e[0];if(!t.name.toLowerCase().endsWith(".eap")||t.size===0||t.size>1024*1024*1024){this.error="Choose a non-empty .eap file up to 1024 MB (1 GiB).";return}this.file=t}async apply(e){let t=this.file,i=this.candidate,s=this.applications.applications??[];if(!(!t&&!i||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{i?await rs(this.applications.host.connection,e.serial,i):t&&await hs(this.applications.host.connection,e.serial,t),this.open=!1,this.file=null,this.candidate=null,this.candidatesRequest.cancel(),await this.applications.verifyApplicationWrite(e,"Installed",i,s)}catch(n){this.file=null,this.candidate=null,this.applications.applicationFailed=!0,this.applications.applicationMessage=n.message,this.error=n.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".installation-trigger")?.focus())}}}};var xt=class{constructor(e){this.applications=e;this.selection=null;this.open=!1;this.appName="";this.file=null;this.error="";this.dragging=!1;A(this,["selection","open","appName","file","error","dragging"],()=>e.host.requestUpdate())}async apply(e){let t=this.selection;if(!(!t||this.appName!==t.name||!this.applications.applications?.includes(t)||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{await ps(this.applications.host.connection,e.serial,t),this.selection=null,this.open=!1,this.appName="",this.file=null,this.applications.applicationFailed=!1,this.applications.applicationMessage="License change accepted.",this.applications.invalidateDeviceViews(e.serial),await this.applications.loadApplications(e.serial)}catch(i){this.selection=null,this.appName="",this.file=null,this.error=i.message,this.applications.applicationFailed=!0,this.applications.applicationMessage=i.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".license-trigger")?.focus())}}}close(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.open=!1,this.selection=null,this.appName="",this.file=null,this.error="",this.dragging=!1,this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".license-trigger")?.focus()))}selectFile(e){if(!e||e.length===0||this.applications.applicationPending)return;if(this.file=null,this.error="",e.length!==1){this.error="Choose one license file.";return}let t=e[0];if(!t.size||t.size>1024*1024){this.error="Choose a non-empty license file up to 1 MiB.";return}this.file=t}async upload(e){let t=this.file,i=this.applications.applications?.find(s=>s.name===this.appName);if(!(!t||!i||this.selection||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{await us(this.applications.host.connection,e.serial,i,t),this.open=!1,this.file=null,this.appName="",this.applications.applicationFailed=!1,this.applications.applicationMessage="License change accepted.",this.applications.invalidateDeviceViews(e.serial),await this.applications.loadApplications(e.serial)}catch(s){this.file=null,this.appName="",this.error=s.message,this.applications.applicationFailed=!0,this.applications.applicationMessage=s.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".license-trigger")?.focus())}}}};function T(a,e,t){a.then(()=>{let i=e();if(typeof t=="string"){i.querySelector(t)?.focus();return}(Array.from(i.querySelectorAll(t.selector)).find(n=>n.getAttribute(t.attribute)===t.value)??(t.fallback?i.querySelector(t.fallback):null))?.focus()})}var $t=class{constructor(e){this.applications=e;this.app=null;this.expanded=!1;this.confirmation=null;this.recovery=null;this.recoveryRequest=new $;A(this,["app","expanded","confirmation","recovery"],()=>e.host.requestUpdate())}async apply(e){let t=this.confirmation;if(!(!t||!this.applications.applications?.includes(t.app)||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||this.applications.applicationUpdatesError||!this.applications.applicationUpdates.some(i=>i.name===t.app.name&&i.version===t.app.version&&i.status===t.app.status&&i.candidates.includes(t.candidate))||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="";try{await os(this.applications.host.connection,e.serial,t.app,t.candidate),this.confirmation=null,this.app=null,await this.applications.verifyApplicationWrite(e,"Updated",t.candidate)}catch(i){this.confirmation=null,this.applications.applicationsStale=!0,this.recovery={...t,message:i.message,eligible:i instanceof Te&&i.deviceCode===27,status:this.applications.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1}this.recovery&&await this.refreshRecovery(e.serial)}}async refreshRecovery(e){if(!this.recovery||this.applications.host.state.status!=="connected")return;this.applications.applicationsStale=!0;let t=this.recovery={...this.recovery,status:"checking",confirming:!1,refreshError:""},i=this.recoveryRequest.start();this.applications.applicationLoading=!0;try{let s=await ut(this.applications.host.connection,e);if(!i()||this.recovery!==t)return;let n=s.find(r=>r.name===t.app.name);this.applications.applications=s,this.applications.applicationsStale=!1,this.recovery={...t,status:n?n.version===t.app.version&&n.status===t.app.status&&n.vendor===t.app.vendor?"installed":"changed":"missing"}}catch(s){i()&&this.recovery===t&&(this.recovery={...t,status:"unavailable",refreshError:s.message})}finally{i()&&(this.applications.applicationLoading=!1)}}async applyReplacement(e){let t=this.recovery;if(!(!t||!t.confirming||!t.eligible||!t.candidate.replacement||!["installed","missing"].includes(t.status)||this.applications.applicationPending||this.applications.host.state.status!=="connected"||this.applications.applicationsStale)){this.applications.applicationPending=!0;try{await this.applications.host.connection.replaceApplication(e.serial,t.app,t.candidate,t.status==="installed"),this.recovery=null,this.app=null,await this.applications.verifyApplicationWrite(e,"Installed",t.candidate)}catch(i){this.recovery={...t,message:i.message,status:this.applications.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applications.applicationsStale=!0,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1}this.recovery&&await this.refreshRecovery(e.serial)}}close(e){if(e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending){if(e?.type==="cancel"&&this.confirmation){this.backToVersions();return}this.recovery&&!this.applications.applicationsStale&&!this.applications.applications?.some(t=>t.name===this.recovery?.app.name)?this.applications.selectedApplication=null:this.recovery&&!this.applications.applicationsStale&&(this.applications.selectedApplication=this.applications.applications?.find(t=>t.name===this.recovery?.app.name)??null),this.recovery=null,this.app=null,this.confirmation=null,this.expanded=!1}}backToVersions(){let e=this.confirmation?.candidate.package.filename;this.confirmation=null,T(this.applications.host.updateComplete(),()=>this.applications.host.root(),{selector:".update-dialog axis-button[data-package-file]",attribute:"data-package-file",value:e})}};function ce(a){a.refreshRequest.cancel(),a.listRequest.cancel(),a.policyRequest.cancel(),a.updatesRequest.cancel()}function dr(){return{refreshRequest:new $,listRequest:new $,policyRequest:new $,updatesRequest:new $,supported:null,supportError:"",supportRequest:new $,supportPending:null,applications:null,applicationsStale:!1,listError:"",updates:[],updatesError:"",updatesLoading:!1,updatesStale:!1,policy:null,policyStale:!1,policyError:""}}var pr=["refresh","supported","supportError","supportPending","cachedSummary","cachedUpdates","applications","applicationsStale","listError","updates","updatesError","updatesLoading","updatesStale","policy","policyStale","policyError"];function Fi(a,e){return a?Object.values(a.parts).includes("pending")?"fetching":Object.values(a.parts).includes("failed")?"error":a.parts.support==="fresh"&&(e===!1||Object.values(a.parts).every(t=>t==="fresh"))?"fresh":a.hasData?"cached":"none":"none"}var Ct=class{constructor(e){this.changed=e;this.byDevice=new Map;A(this,["byDevice"],e)}record(e){let t=this.byDevice.get(e);return t||(t=dr(),A(t,pr,this.changed),this.byDevice.set(e,t)),t}get(e){return this.byDevice.get(e)}has(e){return this.byDevice.has(e)}delete(e){if(!this.byDevice.has(e))return;let t=new Map(this.byDevice);t.delete(e),this.byDevice=t}retain(e){[...this.byDevice.keys()].every(t=>e.has(t))||(this.byDevice=new Map([...this.byDevice].filter(([t])=>e.has(t))))}values(){return this.byDevice.values()}[Symbol.iterator](){return this.byDevice.entries()}hydrate(e,t,i){let s=this.record(e),n=s.refresh,r=[];if(t.applications&&!s.applications&&(s.cachedSummary=t.applications.data,i&&(s.applicationsStale=!0),r.push({part:"list",refreshedAt:t.applications.refreshed_at})),t.policy&&s.policy===null&&(s.policy=t.policy.data,s.policyStale=!0,r.push({part:"policy",refreshedAt:t.policy.refreshed_at})),t.updates&&!s.updates.length&&n?.parts.updates!=="fresh"&&(s.cachedUpdates=t.updates.data,i&&(s.updatesStale=!0),r.push({part:"updates",refreshedAt:t.updates.refreshed_at})),r.length){let c={...n?.parts??{support:"missing",list:"missing",policy:"missing",updates:"missing"}};for(let{part:l}of r)c[l]==="missing"&&(c[l]="stale");s.refresh={parts:c,hasData:!0,refreshedAt:n?.refreshedAt??Math.min(...r.map(({refreshedAt:l})=>l)),persisted:!Object.values(c).includes("pending")}}}status(e){let t=this.record(e);return Fi(t.refresh,t.supported)}setPart(e,t,i,s=!1){let n=this.record(e),r=n.refresh;if(!r)return;let c={...r,parts:{...r.parts,[t]:i},hasData:r.hasData||s};(i==="pending"||i==="fresh")&&(c.persisted=!1),Fi(r,n.supported)!=="fresh"&&Fi(c,n.supported)==="fresh"&&(c.refreshedAt=Date.now()),n.refresh=c}begin(e){let t=this.record(e),i=t.refresh;t.refresh={parts:{support:"pending",list:"pending",policy:"pending",updates:"pending"},hasData:i?.hasData??(t.applications!==null||t.cachedSummary!==void 0||t.policy!==null||t.cachedUpdates!==void 0),refreshedAt:i?.refreshedAt??null,persisted:!1}}stale(e){this.replaceParts(e,t=>t==="fresh"||t==="pending"?"stale":t)}stop(e){this.replaceParts(e,t=>t==="pending"?"stale":t)}staleParts(e,t){this.replaceParts(e,(i,s)=>t.includes(s)?"stale":i)}clearPersisted(e){let t=this.record(e);t.refresh?.persisted&&(t.refresh={...t.refresh,persisted:!1})}replaceParts(e,t){let i=this.record(e),s=i.refresh;if(!s)return;let n={...s.parts};for(let r of Object.keys(n))n[r]=t(n[r],r);i.refresh={...s,parts:n}}};var St=class{constructor(e){this.host=e;this.records=new Ct(()=>this.host.requestUpdate());this.applicationsOpen=!1;this.applicationContextSerial="";this.selectedApplication=null;this.applicationLoading=!1;this.applicationPending=!1;this.applicationConfirmation=null;this.applicationMessage="";this.applicationResult=null;this.applicationFailed=!1;this.policyConfirmation=null;this.applicationInfoRequest=new $;this.license=new xt(this);this.updates=new $t(this);this.installation=new yt(this);A(this,["applicationsOpen","selectedApplication","applicationLoading","applicationPending","applicationConfirmation","applicationMessage","applicationResult","applicationFailed","policyConfirmation"],()=>this.host.requestUpdate())}record(e=this.host.state.selected){return this.records.record(e)}applicationStatus(e){return this.records.status(e)}get applicationSupported(){return this.record().supported}set applicationSupported(e){this.record().supported=e}get applicationSupportError(){return this.record().supportError}set applicationSupportError(e){this.record().supportError=e}get applicationSupportPending(){return this.record().supportPending}set applicationSupportPending(e){this.record().supportPending=e}get applications(){return this.record().applications}set applications(e){this.record().applications=e}get applicationsStale(){return this.record().applicationsStale}set applicationsStale(e){this.record().applicationsStale=e}get applicationListError(){return this.record().listError}set applicationListError(e){this.record().listError=e}get applicationUpdates(){return this.record().updates}set applicationUpdates(e){this.record().updates=e}get applicationUpdatesError(){return this.record().updatesError}set applicationUpdatesError(e){this.record().updatesError=e}get applicationUpdatesLoading(){return this.record().updatesLoading}set applicationUpdatesLoading(e){this.record().updatesLoading=e}get applicationUpdatesStale(){return this.record().updatesStale}set applicationUpdatesStale(e){this.record().updatesStale=e}get applicationPolicy(){return this.record().policy}set applicationPolicy(e){this.record().policy=e}get applicationPolicyStale(){return this.record().policyStale}set applicationPolicyStale(e){this.record().policyStale=e}get applicationPolicyError(){return this.record().policyError}set applicationPolicyError(e){this.record().policyError=e}summary(e){return this.record(e).cachedSummary}savedUpdates(e){return this.record(e).cachedUpdates}refresh(e){return this.records.get(e)?.refresh}clearCachedApplicationViews(e){let t=this.record(e);t.cachedSummary=void 0,t.cachedUpdates=void 0}preventsFileDrop(){return this.installation.open||this.license.open}markStale(e){this.records.stale(e);let t=this.record(e);(t.applications||t.cachedSummary)&&(t.applicationsStale=!0),t.policy!==null&&(t.policyStale=!0),(t.updates.length||t.cachedUpdates)&&(t.updatesStale=!0),this.host.capabilities.delete(e),this.host.state.selected===e&&(this.applicationsStale=this.applications!==null||t.cachedSummary!==void 0,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0)}refreshActive(e){if(!(this.host.state.selected!==e||!this.applicationsOpen)){if(this.updates.recovery){this.updates.refreshRecovery(e);return}this.refreshApplications(e)}}forget(e){this.clearCachedApplicationViews(e),this.host.capabilities.delete(e);let t=this.record(e);this.applicationContextSerial===e&&(this.applicationContextSerial="",ce(t),this.updates.recoveryRequest.cancel(),this.applicationLoading=!1,this.applicationUpdatesLoading=!1),this.records.delete(e)}prune(e){this.records.retain(e)}hydrate(e,t,i){i&&this.records.hydrate(e,t,this.applicationContextSerial===e)}dismiss(){if(this.applicationPending)return;let e=this.host.state.selected;this.updates.recoveryRequest.cancel(),e&&this.clearCachedApplicationViews(e);let t=this.records.has(e),i=this.record(e);ce(i),t?this.records.stop(e):i.refresh=void 0,this.applicationLoading=!1,this.applicationsOpen=!1,this.resetApplicationSupport(),this.applications=null,this.applicationContextSerial="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication=null,this.clearApplicationUpdates(),this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.installation.architecture="",this.installation.sdks="",this.applicationPolicy=null,this.license.selection=null,this.license.open=!1,this.license.appName="",this.license.file=null,this.license.error="",this.license.dragging=!1,this.applicationConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="",this.installation.dragging=!1,this.applicationMessage=""}disconnect(e){this.updates.recoveryRequest.cancel();for(let[t,i]of this.records)ce(i),i.refresh&&this.records.stale(t);if(e==="reconnecting")for(let t of this.records.values())t.applicationsStale=!0,t.policyStale=!0,t.updatesStale=!0;else for(let t of this.records.values())t.refresh=void 0;this.applicationsStale=this.applications!==null,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0,this.resetApplicationSupport(),this.applicationLoading=!1,this.applicationConfirmation=null,this.policyConfirmation=null,this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.updates.recovery?(this.applicationsStale=!0,this.updates.recovery={...this.updates.recovery,status:"unavailable",confirming:!1}):(!this.applicationPending||!this.updates.confirmation)&&this.clearApplicationUpdates(!0),this.installation.candidatesRequest.cancel(),this.installation.detail=null,this.installation.candidatesLoading=!1,this.installation.candidate=null,this.installation.open&&(this.installation.candidatesError="Connection lost. Reconnect to check catalog packages.")}reconnect(){if(!this.applicationsOpen||!this.host.state.selected)return;let e=this.host.state.selected,i=this.record(e).refreshRequest.start();this.records.begin(e);let s=this.ensureApplicationSupport(e),n=this.record(e).supportRequest.watch();s.then(()=>{if(!(!n()||!i())&&(this.finishApplicationSupport(e),!(this.host.state.selected!==e||this.applicationSupported!==!0))){if(this.applicationPending){this.records.stop(e);return}this.loadApplicationInfo(e),this.updates.recovery?this.updates.refreshRecovery(e):this.loadApplications(e),this.installation.open&&(this.installation.loadArchitecture(e),this.installation.loadSdks(e),this.installation.loadCandidates(e))}})}resetApplicationSupport(e=this.host.state.selected){let t=this.record(e);t.supportRequest.cancel(),t.supportPending=null,t.supported=null,t.supportError=""}async ensureApplicationSupport(e){let t=this.record(e);if(t.supported!==null)return;if(t.supportPending?.serial===e)return t.supportPending.promise;let i=t.supportRequest.start();t.supportError="";let s=as(this.host.connection,e).then(({apis:n,supported:r})=>{if(!i()||this.host.state.selected!==e)return;t.supported=r;let c=n!==null&&!this.host.deviceViews.data(e).apis&&!this.host.deviceViews.refresh(e,"APIs")&&!(this.host.state.deviceView==="APIs"&&this.host.state.loading==="view");n&&c&&(this.host.deviceViews.setRefresh(e,"APIs",{refreshedAt:Date.now(),stale:!1,error:""}),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),apis:n}))},n=>{i()&&this.host.state.selected===e&&(t.supportError=n.message)}).finally(()=>{i()&&(t.supportPending=null)});return t.supportPending={serial:e,promise:s},s}finishApplicationSupport(e){if(!this.record(e).refresh||this.host.state.selected!==e)return;let i=this.record(e).supported;i!==!0&&this.records.staleParts(e,["list","policy","updates"]),this.records.setPart(e,"support",i===null?"failed":"fresh",i===!1)}async openApplications(e,t=!1){if(this.applicationPending)return;this.host.loadDeviceCache(e),this.updates.recoveryRequest.cancel(),this.host.state.loading=null,this.applicationsOpen=!0,this.host.clearRestartConfirmation(),this.applicationContextSerial!==e&&(this.applicationContextSerial=e),this.selectedApplication=null,this.host.state.error="",this.applicationMessage="",this.applicationConfirmation=null,this.policyConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="";let i=this.record(e).refresh;if(!t&&i&&!i.persisted)return;this.records.clearPersisted(e);let s=this.record(e);ce(s);let n=s.refreshRequest.start();this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.records.begin(e),t&&this.applicationSupported!==!0&&this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(!n()||this.host.state.selected!==e)&&(this.finishApplicationSupport(e),this.applicationSupported===!0&&(this.loadApplicationInfo(e),await this.loadApplications(e)))}async refreshApplications(e){if(this.applicationPending||this.host.state.selected!==e||!this.applicationsOpen)return;let t=this.record(e);ce(t);let i=t.refreshRequest.start();if(this.applicationConfirmation=null,this.policyConfirmation=null,this.updates.confirmation=null,this.applicationLoading=!0,this.applicationUpdatesLoading=!1,this.records.stale(e),this.records.begin(e),this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(!i()||this.host.state.selected!==e)){if(this.finishApplicationSupport(e),this.applicationSupported!==!0){this.applicationLoading=!1;return}this.loadApplicationInfo(e),await this.loadApplications(e)}}invalidateDeviceViews(e,t=!1){let i=this.record(e);this.host.broadcastCacheMessage({type:"device-changed",serial:e}),this.applicationResult=null,this.host.deviceViews.clearData(e),this.clearCachedApplicationViews(e),ce(i),this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.records.stale(e),this.host.capabilities.delete(e),this.host.state.selected===e&&!t&&this.host.setSelectedInterface(null)}invalidateDeviceReadData(e,t){this.host.deviceViews.clearData(e,!0,t)}async loadApplications(e){let t=this.record(e),i=t.listRequest.start(),s=this.applicationPending;t.updatesRequest.cancel(),this.applicationUpdatesLoading=!1,this.records.setPart(e,"list","pending"),this.records.setPart(e,"updates","pending"),this.applicationLoading=!0;try{let n=await this.host.deviceViews.readCached(e,"Applications",r=>ut(this.host.connection,e,r),"list");if(i()&&this.host.state.selected===e&&(!this.applicationPending||s)){let r=this.record(e);return r.applications=n,r.cachedSummary=void 0,r.applicationsStale=!1,r.listError="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication&&(this.selectedApplication=n.find(c=>c.name===this.selectedApplication?.name)??null),this.records.setPart(e,"list","fresh",!0),this.loadAcapUpdates(e),n}}catch(n){if(i()&&this.host.state.selected===e&&(!this.applicationPending||s)){let r=this.record(e);r.applicationsStale=r.applications!==null||r.cachedSummary!==void 0,r.listError=n.message,this.selectedApplication=null,this.records.setPart(e,"list","failed"),this.records.setPart(e,"updates","stale")}}finally{i()&&(this.applicationLoading=!1)}return null}async verifyApplicationWrite(e,t,i,s=[]){this.applicationFailed=!1,this.applicationMessage="Upload accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let n=await this.loadApplications(e.serial);if(!n)return;let r=i?n.find(c=>c.name===i.package.name):null;if(i){if(!r||r.version!==i.package.version){this.applicationFailed=!0,this.applicationMessage=`Upload accepted, but the requested version could not be verified. ${r?`The device reports ${r.nice_name||r.name} ${r.version||"unknown version"} \u2014 ${r.status||"Unknown"}.`:"The device does not report this application installed."} Refresh and review device state before trying again.`;return}this.applicationResult=r,this.applicationMessage=`${t} ${r.nice_name||r.name} ${r.version} \u2014 ${r.status||"Unknown"}.`}else{let c=n.filter(l=>!s.some(d=>d.name===l.name&&d.version===l.version));this.applicationResult=c.length===1?c[0]:null,this.applicationMessage=c.length?`Upload accepted. Device now reports: ${c.map(l=>`${l.nice_name||l.name} ${l.version||"unknown version"} \u2014 ${l.status||"Unknown"}`).join("; ")}.`:"Upload accepted. Application list refreshed; verify the uploaded package's version and status below."}}clearApplicationUpdates(e=!1){this.record().updatesRequest.cancel(),e||(this.applicationUpdates=[],this.applicationUpdatesError="",this.applicationUpdatesStale=!1),this.applicationUpdatesLoading=!1,this.updates.app=null,this.updates.expanded=!1,this.updates.confirmation=null,this.updates.recovery=null}async loadAcapUpdates(e){let t=this.record(e),i=t.updatesRequest.start();this.records.setPart(e,"updates","pending"),this.applicationUpdatesLoading=!0;try{let s=await this.host.connection.callWS("acap/catalog",{});if(s.error)throw new Error(s.error);let n=s.folder&&s.packages.length?await this.host.deviceViews.readCached(e,"Applications",r=>ss(this.host.connection,e,r),"updates"):[];if(i()&&this.host.state.selected===e){let r=n.map(c=>({...c,candidates:[...c.candidates].sort((l,d)=>bt(l.package.version,d.package.version))}));t.updates=r,t.cachedUpdates=void 0,t.updatesStale=!1,t.updatesError="",this.records.setPart(e,"updates","fresh",!0)}}catch(s){i()&&this.host.state.selected===e&&(t.updatesError=s.message,t.updatesStale=!0,this.records.setPart(e,"updates","failed"))}finally{i()&&(this.applicationUpdatesLoading=!1)}}async loadApplicationInfo(e){let i=this.record(e).policyRequest.start();this.records.setPart(e,"policy","pending"),this.applicationPolicy===null&&(this.applicationPolicyError="Loading\u2026");try{let s=await this.host.deviceViews.readCached(e,"Applications",n=>cs(this.host.connection,e,n),"policy");if(i()&&this.host.state.selected===e){let n=this.record(e);s!==n.policy&&(this.policyConfirmation=null),n.policy=s,n.policyStale=!1,n.policyError="",this.records.setPart(e,"policy","fresh",!0)}}catch(s){if(i()&&this.host.state.selected===e){let n=this.record(e);n.policyStale=!0,this.policyConfirmation=null,n.policyError=`Unavailable: ${s.message}`,this.records.setPart(e,"policy","failed")}}}async applyPolicy(e){let t=this.policyConfirmation;if(!(t===null||this.applicationPolicy!==t||this.applicationPolicyStale||this.applicationsStale||this.applicationSupported!==!0||this.applicationPending||this.host.state.status!=="connected")){this.record(e.serial).policyRequest.cancel(),this.records.setPart(e.serial,"policy","stale"),this.applicationPending=!0,this.policyConfirmation=null;try{await ds(this.host.connection,e.serial,t,!t),this.applicationPolicy=!t,this.applicationPolicyStale=!1,this.applicationPolicyError="",this.records.setPart(e.serial,"policy","fresh",!0)}catch(i){this.applicationPolicy=null,this.applicationPolicyStale=!0,this.applicationPolicyError=i.message,this.records.setPart(e.serial,"policy","failed")}finally{this.host.broadcastCacheMessage({type:"device-changed",serial:e.serial}),this.applicationPending=!1}}}closeApplications(e=!0){this.applicationPending||(this.updates.recoveryRequest.cancel(),this.applicationsOpen=!1,this.updates.app=null,this.updates.expanded=!1,this.updates.confirmation=null,this.updates.recovery=null,this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.installation.architecture="",this.installation.sdks="",this.license.selection=null,this.license.open=!1,this.license.appName="",this.license.file=null,this.license.error="",this.license.dragging=!1,this.selectedApplication=null,this.applicationConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="",this.installation.dragging=!1,this.applicationMessage="",e&&(this.host.updateComplete().then(()=>(this.host.root().querySelector(".application-trigger")??this.host.root().querySelector(".device-views axis-button.active"))?.focus()),this.host.state.selected&&this.host.state.status==="connected"&&this.host.showDeviceView(this.host.state.selected,this.host.state.deviceView)))}async applyApplicationAction(e,t=this.applicationConfirmation){if(!(!t||!this.applications?.includes(t.app)||this.applicationsStale||this.applicationSupported!==!0||this.host.state.status!=="connected"||this.host.state.selected!==e.serial||this.applicationPending)){this.applicationPending=!0,this.applicationFailed=!1,this.applicationMessage=`${{start:"Starting",stop:"Stopping",restart:"Restarting",remove:"Uninstalling"}[t.action]} ${t.app.nice_name||t.app.name}\u2026`;try{await fs(this.host.connection,e.serial,t.app,t.action),this.applicationConfirmation=null,this.applicationFailed=!1,this.applicationMessage="Application action accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let i=await this.loadApplications(e.serial);if(i){let s=i.find(c=>c.name===t.app.name),n=t.action==="stop"?"Stopped":"Running",r=t.action==="remove"?!s:s?.status===n&&s.version===t.app.version&&s.vendor===t.app.vendor;this.applicationFailed=!r,this.applicationMessage=t.action==="remove"&&r?`Uninstalled ${t.app.nice_name||t.app.name}.`:`${r?"Device reports":"Action accepted, but the expected state was not observed:"} ${s?`${s.nice_name||s.name} ${s.version||"unknown version"} \u2014 ${s.status||"Unknown"}.`:"The application is not reported installed."}`}}catch(i){this.applicationConfirmation=null,this.applicationFailed=!0,this.applicationMessage=i.message,this.applicationsStale=!0,this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1}}}};function E(a,e){return[...a].sort((t,i)=>e(t).localeCompare(e(i),void 0,{numeric:!0}))}var kt=k`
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
`,Mi=class extends HTMLElement{constructor(){super(...arguments);this.rows=[];this.listLabel="";this.eventHost=null}set eventContext(t){this.eventHost=t,this.renderList()}set items(t){this.rows=t,this.renderList()}set label(t){this.listLabel=t,this.renderList()}connectedCallback(){this.renderList()}renderList(){!this.isConnected||!this.eventHost||ge(o`<ul class="button-list" role="list" aria-label=${this.listLabel}>
        ${this.rows}
      </ul>`,this,{host:this.eventHost})}};customElements.define("axis-button-list",Mi);var At=class{constructor(e){this.host=e}renderAcapFindings(e){let t={incompatible:"Incompatible",unknown:"Unknown",not_checked:"Not checked",review:"Review"};return e.findings.map(i=>o`<p class=${i.kind==="not_checked"?"":"update-warning"}>
          ${t[i.kind]}: ${i.message}
        </p>`)}renderAcapCandidates(e,t,i,s,n,r,c){return o`
      <axis-button-list
        .eventContext=${this.host.eventContext}
        .label=${"Package versions"}
        .items=${(t?e:e.slice(0,5)).map(l=>o`<li>
              <axis-button
                data-package-file=${l.package.filename}
                ?disabled=${i}
                .pressed=${s==="install"?l===c:void 0}
                @click=${()=>n(l)}
              >
                <span class="application-info">
                  <span>Version ${l.package.version||"Unknown"}</span>
                  <span class="application-meta"
                    >${l.package.vendor||"Unknown vendor"} —
                    Signature:
                    ${l.package.signature==="present_unverified"?"present, not verified":l.package.signature==="not_detected"?"not detected":"unknown"}</span
                  >
                  ${l===c?o`<span class="application-meta">Selected</span>`:p}
                  ${this.renderCandidateBadges(l,l===e[0])}
                </span>
              </axis-button>
            </li>`)}
      ></axis-button-list>
      ${e.length>5?o`<axis-button ?disabled=${i} .expanded=${t} @click=${r}>${t?"Show fewer versions":`Show ${e.length-5} more ${e.length===6?"version":"versions"}`}</axis-button>`:p}
    `}renderCandidateBadges(e,t=!1){let i=e.findings.some(n=>n.kind==="incompatible"),s=e.findings.some(n=>n.kind==="unknown");return o`
      ${t&&As(e.package.version)?o`<span class="application-meta">Newest</span>`:p}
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
    `}};var _t=class{constructor(e,t,i){this.applications=e;this.host=t;this.candidates=i}render(e,t){let i=new Map;for(let n of this.applications.installation.candidates??[]){let r=n.package.name,c=i.get(r);c?c.push(n):i.set(r,[n])}let s=E([...i.entries()],([,n])=>n[0].package.friendly_name||n[0].package.name);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"installation-dialog"}
        .heading=${"Install application"}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${!!(this.applications.installation.detail&&this.applications.installation.open)}
        .preventDrops=${!0}
        @axis-close=${this.applications.installation.close.bind(this.applications.installation)}
        @axis-cancel=${n=>this.applications.installation.close(n.detail)}
        .content=${o`
          <p>
            Choose a server package or upload an .eap file up to 1024 MB (1
            GiB). Administrator credentials are required.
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
          ${this.applications.installation.candidatesLoading?o`<p role="status">Checking server packages…</p>`:p}
          ${this.applications.installation.candidatesError?o`<p class="error" role="alert">${this.applications.installation.candidatesError}</p>`:p}
          ${this.applications.installation.candidates?.length===0?o`<p>No new applications found in the server catalog.</p>`:p}
          <axis-button-list
            .eventContext=${this.host.eventContext}
            .label=${"Suggested applications"}
            .items=${(this.applications.installation.appsExpanded?s:s.slice(0,5)).map(([n,r])=>{let c=r[0],l=c.package.friendly_name||n,d=l===n?n:`${l} (${n})`;return o`
                <li>
                  <axis-button
                    ?disabled=${!t||this.applications.applicationPending}
                    .expanded=${this.applications.installation.expandedApp===n}
                    @click=${()=>{this.applications.installation.expandedApp=this.applications.installation.expandedApp===n?"":n,this.applications.installation.candidatesExpanded=!1}}
                  >
                    <span class="application-info">
                      <span>${d}</span>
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
                      ${this.candidates.renderCandidateBadges(c)}
                    </span>
                  </axis-button>
                  ${this.applications.installation.expandedApp===n?o`<section
                          class="install-versions"
                          aria-label=${`Versions of ${d}`}
                        >
                          <p>Choose a version of ${l}</p>
                          ${this.candidates.renderAcapCandidates(r,this.applications.installation.candidatesExpanded,!t||this.applications.applicationPending,"install",u=>{this.applications.installation.detail=u},()=>this.applications.installation.candidatesExpanded=!this.applications.installation.candidatesExpanded,this.applications.installation.candidate)}
                        </section>`:p}
                </li>
              `})}
          ></axis-button-list>
          ${s.length>5?o`
                  <div class="actions">
                    <axis-button
                      ?disabled=${!t||this.applications.applicationPending}
                      @click=${()=>this.applications.installation.appsExpanded=!this.applications.installation.appsExpanded}
                      >${this.applications.installation.appsExpanded?"Show fewer applications":`Show ${s.length-5} more ${s.length===6?"application":"applications"}`}</axis-button
                    >
                  </div>
                `:p}
          <h3>Choose a package file</h3>
          <div
            class="installation-drop"
            role="region"
            aria-label="Application package drop area"
            ?data-dragging=${this.applications.installation.dragging}
            @dragover=${n=>{n.preventDefault(),!(!t||this.applications.applicationPending)&&n.dataTransfer?.types.includes("Files")&&(n.dataTransfer.dropEffect="copy",this.applications.installation.dragging=!0)}}
            @dragleave=${n=>{(!(n.relatedTarget instanceof Node)||!n.currentTarget.contains(n.relatedTarget))&&(this.applications.installation.dragging=!1)}}
            @drop=${n=>{if(n.preventDefault(),this.applications.installation.dragging=!1,!(!t||this.applications.applicationPending)){if(!n.dataTransfer?.files.length){this.applications.installation.file=null,this.applications.installation.candidate=null,this.applications.installation.error="Drop one application package.";return}this.applications.installation.selectFile(n.dataTransfer.files)}}}
          >
            <p>Drag and drop an application package here</p>
            <span>or</span>
            <axis-button
              class="choose-file"
              ?disabled=${!t||this.applications.applicationPending}
              .expanded=${this.applications.installation.appsExpanded}
              @click=${()=>this.host.root().querySelector(".installation-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="installation-file"
              type="file"
              accept=".eap"
              hidden
              ?disabled=${!t||this.applications.applicationPending}
              @change=${n=>{let r=n.target;this.applications.installation.selectFile(r.files),r.value=""}}
            />
          </div>
          <section
            class="installation-selection"
            aria-label="Selected application"
            tabindex="-1"
          >
            <h3>Selected application</h3>
            ${this.applications.installation.candidate||this.applications.installation.file?o`
                    <p>New applications are not started automatically.</p>
                    ${this.applications.installation.file?o`<p>A matching application may be upgraded or downgraded. If an upgrade fails or is interrupted, both versions may be removed. A running application restarts after an upgrade.</p>`:p}
                  `:p}
            <p role="status">
              ${this.applications.installation.candidate?o`<strong>Selected server package:</strong>
                      ${this.applications.installation.candidate.package.friendly_name||this.applications.installation.candidate.package.name},
                      ${this.applications.installation.candidate.package.version||"unknown version"}
                      (${this.applications.installation.candidate.package.filename})`:this.applications.installation.file?o`<strong>Selected:</strong>
                        ${this.applications.installation.file.name}`:"No application package selected."}
            </p>
            ${this.applications.installation.candidate||this.applications.installation.file?o`
                    <p>
                      Source:
                      ${this.applications.installation.candidate?"Server catalog":"Uploaded file"}
                    </p>
                    ${this.applications.installation.file?o`<p>Package metadata and compatibility have not been checked locally. The device validates the uploaded package.</p>`:p}
                    <axis-button
                      ?disabled=${!t||this.applications.applicationPending}
                      @click=${()=>{let n=this.applications.installation.candidate?.package.filename;this.applications.installation.candidate=null,this.applications.installation.file=null,this.applications.installation.error="",T(this.host.updateComplete(),()=>this.host.root(),{selector:".installation-dialog axis-button[data-package-file]",attribute:"data-package-file",value:n,fallback:".installation-dialog .choose-file"})}}
                      >Change selection</axis-button
                    >
                  `:p}
            ${this.applications.installation.candidate?o`
                    <p>
                      Signature:
                      ${this.applications.installation.candidate.package.signature==="present_unverified"?"present, not verified":this.applications.installation.candidate.package.signature==="not_detected"?"not detected":"unknown"}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${this.candidates.renderAcapFindings(this.applications.installation.candidate)}
                    ${this.applications.installation.candidate.warnings.length?o`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:p}
                  `:p}
          </section>
          ${this.applications.installation.error?o`<p class="error" role="alert">
                  ${this.applications.installation.error}
                </p>`:p}
          ${this.applications.applicationPending?o`<p role="status">Uploading and installing application…</p>`:p}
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
      .heading=${`${i?.friendly_name||i?.name||"Package"} \u2014 ${i?.version||"Unknown version"}`}
      @axis-close=${this.closeInstallDetail.bind(this)}
      @axis-cancel=${s=>this.closeInstallDetail(s.detail)}
      .content=${t&&i?o`
              ${this.candidates.renderPackageDetails(t)}
              <axis-button
                variant="brand"
                ?disabled=${!e||this.applications.applicationPending||!this.applications.installation.candidates?.includes(t)}
                @click=${()=>{this.applications.installation.candidate=t,this.applications.installation.file=null,this.applications.installation.error="",this.applications.installation.detail=null,this.host.updateComplete().then(()=>this.host.root().querySelector(".installation-selection")?.focus())}}
                >Select package</axis-button
              >
            `:p}
    ></axis-dialog>`}};var Et=class{constructor(e,t){this.applications=e;this.host=t}render(e,t){let i=this.applications.applications?.find(s=>s.name===this.applications.license.appName);return o`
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
            <select
              aria-label="Application"
              .value=${this.applications.license.appName}
              ?disabled=${!t||this.applications.applicationPending}
              @change=${s=>{this.applications.license.appName=s.currentTarget.value,this.applications.license.selection=null}}
            >
              <option value="">Select an application</option>
              ${this.applications.applications?.map(s=>o`<option value=${s.name}>${s.nice_name||s.name} (${s.name})</option>`)}
            </select>
          </label>
          ${i?o`<p>License status: ${i.license_status}</p>`:p}
          ${i&&(i.license_status==="Valid"||i.license_status==="Invalid")?this.applications.license.selection===i?o`<p>
                      Remove the license for ${i.nice_name||i.name}?
                    </p>
                    <div class="actions">
                      <axis-button
                        variant="danger"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!t||this.applications.applicationPending}
                        @click=${()=>this.applications.license.apply(e)}
                        >Confirm license removal</axis-button
                      >
                      <axis-button
                        ?disabled=${this.applications.applicationPending}
                        @click=${()=>this.applications.license.selection=null}
                        >Cancel removal</axis-button
                      >
                    </div>`:o`<axis-button
                    variant="danger"
                    ?disabled=${!t||this.applications.applicationPending}
                    @click=${()=>this.applications.license.selection=i}
                    >Remove license</axis-button
                  >`:p}
          <div
            class="installation-drop"
            role="region"
            aria-label="License file drop area"
            ?data-dragging=${this.applications.license.dragging}
            @dragover=${s=>{s.preventDefault(),!(!t||this.applications.applicationPending||this.applications.license.selection)&&s.dataTransfer?.types.includes("Files")&&(s.dataTransfer.dropEffect="copy",this.applications.license.dragging=!0)}}
            @dragleave=${s=>{(!(s.relatedTarget instanceof Node)||!s.currentTarget.contains(s.relatedTarget))&&(this.applications.license.dragging=!1)}}
            @drop=${s=>{if(s.preventDefault(),this.applications.license.dragging=!1,!(!t||this.applications.applicationPending||this.applications.license.selection)){if(!s.dataTransfer?.files.length){this.applications.license.file=null,this.applications.license.error="Drop one license file.";return}this.applications.license.selectFile(s.dataTransfer.files)}}}
          >
            <p>Drag and drop a license file here</p>
            <span>or</span>
            <axis-button
              ?disabled=${!t||this.applications.applicationPending||this.applications.license.selection!==null}
              @click=${()=>this.host.root().querySelector(".license-file")?.click()}
              >Choose file</axis-button
            >
            <input
              class="license-file"
              type="file"
              accept=".xml"
              hidden
              ?disabled=${!t||this.applications.applicationPending||this.applications.license.selection!==null}
              @change=${s=>{let n=s.target;this.applications.license.selectFile(n.files),n.value=""}}
            />
            ${this.applications.license.file?o`<p>Selected: ${this.applications.license.file.name}</p>`:p}
          </div>
          ${this.applications.license.error?o`<p class="error" role="alert">${this.applications.license.error}</p>`:p}
          ${this.applications.applicationPending?o`<p role="status">${this.applications.license.selection?"Removing license\u2026":"Uploading license file\u2026"}</p>`:p}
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
    `}};var Pt=class{constructor(e,t,i){this.applications=e;this.host=t;this.candidates=i}render(e,t){let i=this.applications.updates.app,s=this.applications.updates.confirmation,n=this.applications.updates.recovery,r=this.applications.applicationUpdates.find(c=>c.name===i?.name&&c.version===i.version&&c.status===i.status);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"update-dialog"}
        .heading=${`Application versions: ${i?.nice_name||i?.name||""}`}
        .closeDisabled=${this.applications.applicationPending}
        @axis-close=${this.applications.updates.close.bind(this.applications.updates)}
        @axis-cancel=${c=>this.applications.updates.close(c.detail)}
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
                              @click=${()=>this.applications.updates.refreshRecovery(e.serial)}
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
                            ${this.candidates.renderAcapFindings({...n.candidate,...n.candidate.replacement})}
                            <div class="actions">
                              <axis-button
                                variant=${n.status==="installed"?"danger":"brand"}
                                .busy=${this.applications.applicationPending}
                                ?disabled=${!t||this.applications.applicationPending}
                                @click=${()=>this.applications.updates.applyReplacement(e)}
                                >Confirm
                                ${n.status==="installed"?"remove and install":"install"}</axis-button
                              >
                              <axis-button
                                ?disabled=${this.applications.applicationPending}
                                @click=${()=>this.applications.updates.recovery={...n,confirming:!1}}
                                >Cancel</axis-button
                              >
                            </div>`:o` <p>
                              ${n.status==="installed"?"The device rejected this upgrade because the vendor IDs differ. Removing the existing application allows you to try installing this package instead.":"You can install the reviewed package now that the application is absent."}
                            </p>
                            <axis-button
                              variant=${n.status==="installed"?"danger":"brand"}
                              ?disabled=${!t||this.applications.applicationPending}
                              @click=${()=>this.applications.updates.recovery={...n,confirming:!0}}
                              >${n.status==="installed"?"Remove and install":"Install"}</axis-button
                            >`:p}
                `:s&&i?o`
                    ${this.candidates.renderPackageDetails(s.candidate)}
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
    `}};var Lt=class{constructor(e,t){this.applications=e;this.host=t;this.candidates=new At(t),this.installation=new _t(e,t,this.candidates),this.updates=new Pt(e,t,this.candidates),this.license=new Et(e,t)}syncDialogs(){let e=this.host.root(),t=(i,s)=>{let n=e.querySelector(i);n&&(s&&!n.open?n.showModal():!s&&n.open&&n.close())};t(".installation-dialog",this.applications.installation.open),e.querySelector("axis-dialog.package-detail")?.syncOpen(!!(this.applications.installation.detail&&this.applications.installation.open)),t(".application-dialog",this.applications.selectedApplication!==null),t(".update-dialog",this.applications.updates.app!==null),t(".license-dialog",this.applications.license.open)}renderDialogs(e,t){return o`
      ${this.installation.render(e,t)}
      ${this.installation.renderDetail(t)}
      ${this.renderApplicationDialog(e,t)}
      ${this.updates.render(e,t)}
      ${this.license.render(e,t)}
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
      </axis-card>`;let n=!t||this.applications.applicationsStale||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.policyConfirmation!==null||this.applications.applicationConfirmation!==null||this.applications.updates.app!==null||this.applications.updates.confirmation!==null||this.applications.license.selection!==null||this.applications.installation.open||this.applications.license.open||this.applications.applicationSupported!==!0,r=this.applications.applicationResult,c=r&&this.applications.applications?.find(d=>d.name===r.name&&d.version===r.version&&d.vendor===r.vendor&&d.status==="Stopped"),l=this.applications.applications?E(this.applications.applications,d=>d.nice_name||d.name).map(d=>{let h=this.applications.applicationUpdates.find(g=>g.name===d.name&&g.version===d.version&&g.status===d.status)?.candidates.find(g=>!g.downgrade&&g.warnings.length===0),f=h?.findings.some(g=>g.kind==="not_checked"),m=s?.find(g=>g.name===d.name&&g.version===d.version&&g.status===d.status);return o`
            <li>
              <axis-button
                ?disabled=${n}
                @click=${()=>{this.applications.applicationMessage="",this.applications.selectedApplication=d}}
              >
                <span class="application-info">
                  <span>${d.nice_name||d.name}</span>
                  <span class="application-meta">
                    ${d.status||"Unknown"} — Version
                    ${d.version||"Unknown"} — Signature:
                    ${d.signature_status||"Unknown"}
                  </span>
                  ${h?o`<span
                          class="application-meta ${f?"update-warning":"application-update"}"
                          >${f?"Update candidate":"Update available"}:
                          ${h.package.version}${f?" \u2014 verification incomplete":""}</span
                        >`:m?.candidate_versions.length?o`<span class="application-meta update-warning"
                            >Saved update candidates:
                            ${m.candidate_versions.join(", ")} —
                            refresh to review</span
                          >`:p}
                </span>
              </axis-button>
            </li>
          `}):E(i??[],d=>d.nice_name||d.name).map(d=>{let u=s?.find(h=>h.name===d.name&&h.version===d.version&&h.status===d.status);return o`
            <li>
              <axis-button disabled>
                <span class="application-info">
                  <span>${d.nice_name||d.name}</span>
                  <span class="application-meta">
                    ${d.status||"Unknown"} — Version
                    ${d.version||"Unknown"} — Signature:
                    ${d.signature_status||"Unknown"}
                  </span>
                  ${u?.candidate_versions.length?o`<span class="application-meta update-warning"
                          >Saved update candidates:
                          ${u.candidate_versions.join(", ")} — refresh to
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
              @click=${()=>this.applications.installation.show(e.serial)}
              >Install application</axis-button
            >
            <axis-button
              class="license-trigger"
              ?disabled=${n||!this.applications.applications?.length}
              @click=${()=>{this.applications.applicationMessage="",this.applications.license.error="",this.applications.license.open=!0}}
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
              @change=${d=>{let u=d.currentTarget;u.checked=this.applications.applicationPolicy===!0,this.applications.policyConfirmation=this.applications.applicationPolicy}}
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
                    ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationPending||this.applications.installation.open||this.applications.license.open}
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
                ${!this.applications.applicationFailed&&c?o`<axis-button
                        .busy=${this.applications.applicationPending}
                        ?disabled=${n}
                        @click=${()=>{this.applications.selectedApplication=c,this.applications.applyApplicationAction(e,{app:c,action:"start"})}}
                        >Start ${c.nice_name||c.name}</axis-button
                      >`:p}`:p}
        ${this.applications.applicationsStale||this.applications.applicationListError||this.applications.applicationFailed&&this.applications.applications!==null?o`${this.applications.applicationListError&&!this.applications.applicationMessage?o`<p role="alert">${this.applications.applicationListError}</p>`:p}
                ${this.applications.applicationsStale?o`<p role="status">Application list may be out of date.</p>`:p}
                <axis-button
                  ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updates.app!==null}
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
          .items=${l}
        ></axis-button-list>
      </axis-card>
    `}closeApplicationDialog(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.applications.selectedApplication=null,this.applications.applicationConfirmation=null)}renderApplicationDialog(e,t){let i=this.applications.selectedApplication,s=this.applications.applicationConfirmation,n=this.applications.applicationUpdates.find(d=>d.name===i?.name&&d.version===i.version&&d.status===i.status),r=!t||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.updates.app!==null,c=i?this.applicationUrl(e,i):null,l=i?.status==="Running"&&!r;return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"application-dialog"}
        .heading=${i?.nice_name||i?.name||""}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${this.applications.updates.app!==null}
        @axis-close=${this.closeApplicationDialog.bind(this)}
        @axis-cancel=${d=>this.closeApplicationDialog(d.detail)}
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
                            ?disabled=${!t||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updates.app!==null}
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
                              ${i.resources.map(d=>`${d.name||"Unknown"}: ${d.used||"Unknown"}`).join(", ")}
                            </dd>`:p}
                    ${i.compatible_os_versions?.length?o`<dt>Compatible OS versions</dt>
                            <dd>
                              ${i.compatible_os_versions.map(d=>`${d.Min||"Any"} \u2013 ${d.Max||"Any"}`).join(", ")}
                            </dd>`:p}
                    ${i.application_id?o`<dt>Application ID</dt>
                            <dd>${i.application_id}</dd>`:p}
                    ${i.license_expiration_date?o`<dt>License expires</dt>
                            <dd>${i.license_expiration_date}</dd>`:p}
                  </dl>
                  ${n?o`<axis-button
                          ?disabled=${r||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                          @click=${()=>{this.applications.applicationMessage="",this.applications.updates.app=i,this.applications.updates.expanded=!1}}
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
                          ${c?o`<axis-button
                                  href=${l?c:p}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  ?disabled=${!l}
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
    `}};var _s=k`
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
  .firmware-upgrade-device,
  .firmware-choice-meta {
    margin: 0;
    font-size: var(--axis-font-size-small);
    overflow-wrap: anywhere;
  }
  .firmware-step {
    display: grid;
    gap: var(--axis-space-2);
    margin: 0;
    padding: 0;
    border: 0;
    min-inline-size: 0;
  }
  .firmware-step legend,
  .firmware-summary h3,
  .firmware-options h3 {
    margin: 0 0 var(--axis-space-2);
    padding: 0;
    font-weight: var(--axis-font-weight-medium);
  }
  .firmware-choice {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--axis-space-3);
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface);
    max-inline-size: none;
  }
  .firmware-choice[data-selected] {
    border-color: var(--axis-color-primary);
    background: var(--axis-color-surface-muted);
  }
  .firmware-upload {
    grid-template-columns: minmax(0, 1fr) auto;
    border-style: dashed;
  }
  .firmware-upload[data-dragging] {
    border-color: var(--axis-color-primary);
  }
  .firmware-choice-text {
    display: grid;
    gap: var(--axis-space-1);
    min-inline-size: 0;
  }
  .firmware-badge {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-medium);
  }
  .firmware-badge[data-kind="success"] {
    color: var(--axis-color-success);
  }
  .firmware-badge[data-kind="warning"] {
    color: var(--axis-color-warning);
  }
  .firmware-summary,
  .firmware-option-grid {
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-surface);
  }
  .firmware-summary ul {
    margin: 0;
    padding-inline-start: var(--axis-space-4);
  }
  .firmware-transition {
    margin: 0 0 var(--axis-space-2);
    font-size: var(--axis-font-size);
    font-weight: var(--axis-font-weight-medium);
  }
  .firmware-options-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--axis-space-2);
  }
  .firmware-options-header > div {
    flex: 1 1 16rem;
  }
  .firmware-upgrade-device,
  .firmware-step,
  .firmware-summary,
  .firmware-options {
    margin-block-end: var(--axis-space-4);
  }
  .firmware-options-header h3 {
    margin-block-end: var(--axis-space-1);
  }
  .firmware-option-grid {
    display: grid;
    grid-template-columns: minmax(8rem, max-content) minmax(0, 1fr);
    align-items: center;
    gap: var(--axis-space-2) var(--axis-space-3);
    margin-block-start: var(--axis-space-2);
  }
  .firmware-rollback {
    display: flex;
    flex-wrap: wrap;
    gap: var(--axis-space-2);
  }
  .firmware-rollback input {
    inline-size: 6rem;
  }
  .firmware-upgrade-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--axis-space-2);
  }
  .api-method {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--axis-font-size-x-small);
  }
  .firmware-status,
  .firmware-actions {
    display: grid;
    gap: var(--axis-space-2);
    margin-block: var(--axis-space-3);
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-card);
    background: var(--axis-color-surface);
    min-inline-size: 0;
  }
  .firmware-actions h3,
  .firmware-running,
  .firmware-facts {
    margin: 0;
  }
  .firmware-danger {
    border-color: var(--axis-color-danger);
  }
  .firmware-status-head,
  .firmware-online-line,
  .firmware-action {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--axis-space-2) var(--axis-space-3);
  }
  .firmware-running {
    font-weight: var(--axis-font-weight-medium);
  }
  .firmware-facts {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: var(--axis-space-1) var(--axis-space-3);
  }
  .firmware-facts dd {
    margin: 0;
  }
  .firmware-online-line > .application-meta,
  .firmware-action > .application-info {
    flex: 1 1 14rem;
    min-inline-size: 0;
  }
  .firmware-confirm {
    display: grid;
    gap: var(--axis-space-2);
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
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-normal);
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
`;var G=a=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(a,e)}):customElements.define(a,e)};var ur={attribute:!0,type:String,converter:Le,reflect:!1,hasChanged:at},hr=(a=ur,e,t)=>{let{kind:i,metadata:s}=t,n=globalThis.litPropertyMetadata.get(s);if(n===void 0&&globalThis.litPropertyMetadata.set(s,n=new Map),i==="setter"&&((a=Object.create(a)).wrapped=!0),n.set(t.name,a),i==="accessor"){let{name:r}=t;return{set(c){let l=e.get.call(this);e.set.call(this,c),this.requestUpdate(r,l,a,!0,c)},init(c){return c!==void 0&&this.C(r,void 0,a,c),c}}}if(i==="setter"){let{name:r}=t;return function(c){let l=this[r];e.call(this,c),this.requestUpdate(r,l,a,!0,c)}}throw Error("Unsupported decorator location: "+i)};function w(a){return(e,t)=>typeof t=="object"?hr(a,e,t):((i,s,n)=>{let r=s.hasOwnProperty(n);return s.constructor.createProperty(n,i),r?Object.getOwnPropertyDescriptor(s,n):void 0})(a,e,t)}function ze(a){return w({...a,state:!0,attribute:!1})}var de=(a,e,t)=>(t.configurable=!0,t.enumerable=!0,Reflect.decorate&&typeof e!="object"&&Object.defineProperty(a,e,t),t);function Ti(a,e){return(t,i,s)=>{let n=r=>r.renderRoot?.querySelector(a)??null;if(e){let{get:r,set:c}=typeof i=="object"?t:s??(()=>{let l=Symbol();return{get(){return this[l]},set(d){this[l]=d}}})();return de(t,i,{get(){let l=r.call(this);return l===void 0&&(l=n(this),(l!==null||this.hasUpdated)&&c.call(this,l)),l}})}return de(t,i,{get(){return n(this)}})}}var Dt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},we=a=>(...e)=>({_$litDirective$:a,values:e}),Z=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var qe=we(class extends Z{constructor(a){if(super(a),a.type!==Dt.ATTRIBUTE||a.name!=="class"||a.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(a){return" "+Object.keys(a).filter(e=>a[e]).join(" ")+" "}update(a,[e]){if(this.st===void 0){this.st=new Set,a.strings!==void 0&&(this.nt=new Set(a.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in e)e[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(e)}let t=a.element.classList;for(let i of this.st)i in e||(t.remove(i),this.st.delete(i));for(let i in e){let s=!!e[i];s===this.st.has(i)||this.nt?.has(i)||(s?(t.add(i),this.st.add(i)):(t.remove(i),this.st.delete(i)))}return V}});var q=a=>a??p;var Ps=Symbol.for(""),fr=a=>{if(a?.r===Ps)return a?._$litStatic$};var Ii=(a,...e)=>({_$litStatic$:e.reduce((t,i,s)=>t+(n=>{if(n._$litStatic$!==void 0)return n._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${n}. Use 'unsafeStatic' to pass non-literal values, but
            take care to ensure page security.`)})(i)+a[s+1],a[0]),r:Ps}),Es=new Map,zi=a=>(e,...t)=>{let i=t.length,s,n,r=[],c=[],l,d=0,u=!1;for(;d<i;){for(l=e[d];d<i&&(n=t[d],(s=fr(n))!==void 0);)l+=s+e[++d],u=!0;d!==i&&c.push(n),r.push(l),d++}if(d===i&&r.push(e[i]),u){let h=r.join("$$lit$$");(e=Es.get(h))===void 0&&(r.raw=r,Es.set(h,e=r)),t=c}return a(e,...t)},Rt=zi(o),Yc=zi(ka),Jc=zi(Aa);var be=class extends Event{constructor(){super("wa-invalid",{bubbles:!0,cancelable:!1,composed:!0})}};var Ls={small:"s",medium:"m",large:"l"};var Ds=new Set;function Rs(a,e){e in Ls&&!Ds.has(`${a}:${e}`)&&(Ds.add(`${a}:${e}`),console.warn(`[${a}] size="${e}" is deprecated. Use size="${Ls[e]}" instead. The long-form value will be removed in the next major version.`))}var ye=class{constructor(e,...t){this.slotNames=[],this.handleSlotChange=i=>{let s=i.target;(this.slotNames.includes("[default]")&&!s.name||s.name&&this.slotNames.includes(s.name))&&this.host.requestUpdate()},(this.host=e).addController(this),this.slotNames=t}hasDefaultSlot(){return this.host.childNodes?[...this.host.childNodes].some(e=>{if(e.nodeType===Node.TEXT_NODE&&e.textContent.trim()!=="")return!0;if(e.nodeType===Node.ELEMENT_NODE){let t=e;if(t.tagName.toLowerCase()==="wa-visually-hidden")return!1;if(!t.hasAttribute("slot"))return!0}return!1}):!1}hasNamedSlot(e){return this.host.querySelector?.(`:scope > [slot="${e}"]`)!==null}test(e,t){return t&&this.host.didSSR&&!this.host.hasUpdated?!!this.host[t]:e==="[default]"?this.hasDefaultSlot():this.hasNamedSlot(e)}hostConnected(){let e=this.host.shadowRoot;e&&"addEventListener"in e&&e.addEventListener("slotchange",this.handleSlotChange)}hostDisconnected(){let e=this.host.shadowRoot;e&&"removeEventListener"in e&&e.removeEventListener("slotchange",this.handleSlotChange)}};var Fs=()=>({checkValidity(a){let e=a.input,t={message:"",isValid:!0,invalidKeys:[]};if(!e)return t;let i=!0;if("checkValidity"in e&&(i=e.checkValidity()),i)return t;if(t.isValid=!1,"validationMessage"in e&&(t.message=e.validationMessage),!("validity"in e))return t.invalidKeys.push("customError"),t;for(let s in e.validity){if(s==="valid")continue;let n=s;e.validity[n]&&t.invalidKeys.push(n)}return t}});function Q(a,e){let t={waitUntilFirstUpdate:!1,...e};return(i,s)=>{let{update:n}=i,r=Array.isArray(a)?a:[a];i.update=function(c){r.forEach(l=>{let d=l;if(c.has(d)){let u=c.get(d),h=this[d];u!==h&&(!t.waitUntilFirstUpdate||this.hasUpdated)&&this[s](u,h)}}),n.call(this,c)}}}var Ms=()=>({observedAttributes:["custom-error"],checkValidity(a){let e={message:"",isValid:!0,invalidKeys:[]};return a.customError&&(e.message=a.customError,e.isValid=!1,e.invalidKeys=["customError"]),e}});var Ts=k`:host {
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
`;var Ft=class extends Set{constructor(e,t=null){super(),this._existing=null,this._el=e,this._existing=t}add(e){super.add(e);let t=this._existing;if(t)try{t.add(e)}catch{t.add(`--${e}`)}else this._el.setAttribute(`state-${e}`,"");return this}delete(e){super.delete(e);let t=this._existing;return t?(t.delete(e),t.delete(`--${e}`)):this._el.removeAttribute(`state-${e}`),!0}has(e){return super.has(e)}clear(){for(let e of this)this.delete(e)}};if(typeof CSSStyleSheet<"u"){let a=CSSStyleSheet.prototype.replaceSync;Object.defineProperty(CSSStyleSheet.prototype,"replaceSync",{value:function(e){e=e.replace(/:state\(([^)]+)\)/g,":is(:state($1), :--$1, [state-$1])"),a.call(this,e)}})}var mr=Object.defineProperty,gr=Object.getOwnPropertyDescriptor,zs=a=>{throw TypeError(a)},qi=(a,e,t,i)=>{for(var s=i>1?void 0:i?gr(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&mr(e,t,s),s},qs=(a,e,t)=>e.has(a)||zs("Cannot "+t),vr=(a,e,t)=>(qs(a,e,"read from private field"),t?t.call(a):e.get(a)),wr=(a,e,t)=>e.has(a)?zs("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(a):e.set(a,t),br=(a,e,t,i)=>(qs(a,e,"write to private field"),i?i.call(a,t):e.set(a,t),t),yr=/;\s+$/;function xr(a){return a.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}function Is(a){let{property:e,value:t,element:i}=a;if(t){let s=i.getAttribute("style")||"";s&&(s.match(yr)||(s+=";"),s+=" ");let n=`${e}: ${t}`;return s.includes(n)?void 0:`${s}${n};`}return null}var Mt,z=class extends L{constructor(){super(),wr(this,Mt,!1),this.initialReflectedProperties=new Map,this.didSSR=!!this.shadowRoot,this.customStates={set:(t,i)=>{if(this.internals?.states)try{i?this.internals.states.add(t):this.internals.states.delete(t)}catch(s){if(String(s).includes("must start with '--'"))console.error("Your browser implements an outdated version of CustomStateSet. Consider using a polyfill");else throw s}},has:t=>{if(!this.internals?.states)return!1;try{return this.internals.states.has(t)}catch{return!1}}};try{this.internals=this.attachInternals()}catch{console.error("Element internals are not supported in your browser. Consider using a polyfill")}this.customStates.set("wa-defined",!0);let e=this.constructor;for(let[t,i]of e.elementProperties)i.default==="inherit"&&i.initial!==void 0&&typeof t=="string"&&this.customStates.set(`initial-${t}-${i.initial}`,!0)}static get styles(){let e=Array.isArray(this.css)?this.css:this.css?[this.css]:[];return[Ts,...e]}attachInternals(){let e=super.attachInternals();return Object.defineProperty(e,"states",{value:new Ft(this,e.states)}),e}connectedCallback(){super.connectedCallback(),this.didSSR||this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `)),this.didSSR&&this.updateComplete.then(()=>{this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `))})}attributeChangedCallback(e,t,i){vr(this,Mt)||(this.constructor.elementProperties.forEach((s,n)=>{s.reflect&&this[n]!=null&&this.initialReflectedProperties.set(n,this[n])}),br(this,Mt,!0)),super.attributeChangedCallback(e,t,i)}willUpdate(e){super.willUpdate(e),this.initialReflectedProperties.forEach((t,i)=>{e.has(i)&&this[i]==null&&(this[i]=t)})}firstUpdated(e){super.firstUpdated(e),this.didSSR&&this.shadowRoot?.querySelectorAll("slot").forEach(t=>{t.dispatchEvent(new Event("slotchange",{bubbles:!0,composed:!1,cancelable:!1}))})}update(e){try{super.update(e)}catch(t){if(this.didSSR&&!this.hasUpdated){let i=new Event("lit-hydration-error",{bubbles:!0,composed:!0,cancelable:!1});i.error=t,this.dispatchEvent(i)}throw t}}setStyle(e,t){if(!this.style){let i=Is({property:xr(e),value:t,element:this});i&&this.setAttribute("style",i);return}this.style[e]=t}setStyleProperty(e,t){if(!this.style){let i=Is({property:e,value:t,element:this});i&&this.setAttribute("style",i);return}this.style.setProperty(e,t)}relayNativeEvent(e,t){e.stopImmediatePropagation(),this.dispatchEvent(new e.constructor(e.type,{...e,...t}))}};Mt=new WeakMap;qi([w()],z.prototype,"dir",2);qi([w()],z.prototype,"lang",2);qi([w({type:Boolean,reflect:!0,attribute:"did-ssr"})],z.prototype,"didSSR",2);var $r=Object.defineProperty,Cr=Object.getOwnPropertyDescriptor,xe=(a,e,t,i)=>{for(var s=i>1?void 0:i?Cr(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&$r(e,t,s),s},O=class extends z{constructor(){super(),this.name=null,this.disabled=!1,this.required=!1,this.assumeInteractionOn=["input"],this.validators=[],this.valueHasChanged=!1,this.hasInteracted=!1,this.customError=null,this.emittedEvents=[],this.emitInvalid=e=>{e.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new be))},this.handleInteraction=e=>{let t=this.emittedEvents;t.includes(e.type)||t.push(e.type),t.length===this.assumeInteractionOn?.length&&(this.hasInteracted=!0)},"addEventListener"in this&&this.addEventListener("invalid",this.emitInvalid)}static get validators(){return[Ms()]}static get observedAttributes(){let e=new Set(super.observedAttributes||[]);for(let t of this.validators)if(t.observedAttributes)for(let i of t.observedAttributes)e.add(i);return[...e]}connectedCallback(){super.connectedCallback(),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.updateValidity()}):this.updateValidity(),this.assumeInteractionOn.forEach(e=>{this.addEventListener?.(e,this.handleInteraction)})}firstUpdated(...e){super.firstUpdated(...e),this.updateValidity()}willUpdate(e){if(!!1&&e.has("customError")&&(this.customError||(this.customError=null),this.setCustomValidity(this.customError||"")),e.has("value")||e.has("disabled")||e.has("defaultValue")){let t=this.value;this.updateFormValue(t)}e.has("disabled")&&(this.customStates.set("disabled",this.disabled),(this.hasAttribute("disabled")||!!1&&!this.matches(":disabled"))&&this.toggleAttribute("disabled",this.disabled)),super.willUpdate(e),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>this.updateValidity()):this.updateValidity()}updateFormValue(e){if(Array.isArray(e)){if(this.name){let t=new FormData;for(let i of e)t.append(this.name,i);this.setValue(t,t)}}else this.setValue(e,e)}get labels(){return this.internals.labels}getForm(){return this.internals.form}set form(e){e?this.setAttribute("form",e):this.removeAttribute("form")}get form(){return this.internals.form}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}get validationTarget(){return this.input||void 0}setValidity(...e){let t=e[0],i=e[1],s=e[2];s||(s=this.validationTarget),this.internals.setValidity(t,i,s||void 0),this.requestUpdate("validity"),this.setCustomStates()}setCustomStates(){let e=!!this.required,t=this.internals.validity.valid,i=this.hasInteracted;this.customStates.set("required",e),this.customStates.set("optional",!e),this.customStates.set("invalid",!t),this.customStates.set("valid",t),this.customStates.set("user-invalid",!t&&i),this.customStates.set("user-valid",t&&i)}setCustomValidity(e){if(!e){this.customError=null,this.setValidity({});return}this.customError=e,this.setValidity({customError:!0},e,this.validationTarget)}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.updateValidity()}formDisabledCallback(e){this.disabled=e,this.updateValidity()}formStateRestoreCallback(e,t){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity()}):(this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity())}setValue(...e){let[t,i]=e;this.internals.setFormValue(t,i)}get allValidators(){let e=this.constructor.validators||[],t=this.validators||[];return[...e,...t]}resetValidity(){this.setCustomValidity(""),this.setValidity({})}updateValidity(){if(this.disabled||this.hasAttribute("disabled")||!this.willValidate){this.resetValidity();return}let e=this.allValidators;if(!e?.length)return;let t={customError:!!this.customError},i=this.validationTarget||this.input||void 0,s="";for(let n of e){let{isValid:r,message:c,invalidKeys:l}=n.checkValidity(this);r||(s||(s=c),l?.length>=0&&l.forEach(d=>t[d]=!0))}s||(s=this.validationMessage),this.setValidity(t,s,i)}};O.formAssociated=!0;xe([w({reflect:!0})],O.prototype,"name",2);xe([w({type:Boolean})],O.prototype,"disabled",2);xe([w({state:!0,attribute:!1})],O.prototype,"valueHasChanged",2);xe([w({state:!0,attribute:!1})],O.prototype,"hasInteracted",2);xe([w({attribute:"custom-error",reflect:!0})],O.prototype,"customError",2);xe([w({attribute:!1,state:!0,type:Object})],O.prototype,"validity",1);var Tt=k`:host([size="xs"]) {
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
`;var Os=k`:where(:root),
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
`;var Oi=new Set,$e=new Map,Y,Ui="ltr",Vi="en",Us=typeof MutationObserver<"u"&&typeof document<"u"&&typeof document.documentElement<"u";if(Us){let a=new MutationObserver(Vs);Ui=document.documentElement.dir||"ltr",Vi=document.documentElement.lang||navigator.language,a.observe(document.documentElement,{attributes:!0,attributeFilter:["dir","lang"]})}function Ue(...a){a.map(e=>{let t=e.$code.toLowerCase();$e.has(t)?$e.set(t,Object.assign(Object.assign({},$e.get(t)),e)):$e.set(t,e),Y||(Y=e)}),Vs()}function Vs(){Us&&(Ui=document.documentElement.dir||"ltr",Vi=document.documentElement.lang||navigator.language),[...Oi.keys()].map(a=>{typeof a.requestUpdate=="function"&&a.requestUpdate()})}var It=class{constructor(e){this.host=e,this.host.addController(this)}hostConnected(){Oi.add(this.host)}hostDisconnected(){Oi.delete(this.host)}dir(){return`${this.host.dir||Ui}`.toLowerCase()}lang(){let e=`${this.host.lang||Vi}`.toLowerCase().replace(/_/g,"-");try{return new Intl.Locale(e),e}catch{return Y?Y.$code.toLowerCase():"en"}}getTranslationData(e){var t,i;let s;try{s=new Intl.Locale(e.replace(/_/g,"-"))}catch{return{locale:void 0,language:"",region:"",primary:void 0,secondary:void 0}}let n=s.language.toLowerCase(),r=(i=(t=s.region)===null||t===void 0?void 0:t.toLowerCase())!==null&&i!==void 0?i:"",c=$e.get(`${n}-${r}`),l=$e.get(n);return{locale:s,language:n,region:r,primary:c,secondary:l}}exists(e,t){var i;let{primary:s,secondary:n}=this.getTranslationData((i=t.lang)!==null&&i!==void 0?i:this.lang());return t=Object.assign({includeFallback:!1},t),!!(s&&s[e]||n&&n[e]||t.includeFallback&&Y&&Y[e])}term(e,...t){let{primary:i,secondary:s}=this.getTranslationData(this.lang()),n;if(i&&i[e])n=i[e];else if(s&&s[e])n=s[e];else if(Y&&Y[e])n=Y[e];else return console.error(`No translation found for: ${String(e)}`),String(e);return typeof n=="function"?n(...t):n}date(e,t){return e=new Date(e),new Intl.DateTimeFormat(this.lang(),t).format(e)}number(e,t){return e=Number(e),isNaN(e)?"":new Intl.NumberFormat(this.lang(),t).format(e)}relativeTime(e,t,i){return new Intl.RelativeTimeFormat(this.lang(),i).format(e,t)}};var Ns={$code:"en",$name:"English",$dir:"ltr",allTagsRemoved:"All tags removed",am:"AM",autosizeColumn:"Autosize column",captions:"Captions",carousel:"Carousel",chooseDate:"Choose date",chooseDecade:"Choose decade",chooseMonth:"Choose month",chooseTime:"Choose time",chooseYear:"Choose year",clearEntry:"Clear entry",clearFilter:"Clear filter",clearSort:"Clear sort",close:"Close",closeCalendar:"Close calendar",closeTimeInput:"Close time picker",collapseRow:"Collapse row",columnMenu:"Column options",columnMovedToPosition:(a,e,t)=>`${a} moved to position ${e} of ${t}`,columns:"Columns",compactPageXOfY:(a,e)=>`${a} of ${e}`,completed:"Completed",copied:"Copied",copy:"Copy",createOption:a=>`Create "${a}"`,currentlyPlaying:"currently playing",currentValue:"Current value",date:"Date",datePickerKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the calendar.",day:"Day",dayPeriod:"AM/PM",decrement:"Decrement",deselectAllRows:"Deselect all rows",disabled:"Disabled",dropFileHere:"Drop file here or click to browse",dropFilesHere:"Drop files here or click to browse",empty:"Empty",endDate:"End date",enterFullscreen:"Enter fullscreen",error:"Error",exitFullscreen:"Exit fullscreen",expandRow:"Expand row",filterByColumn:a=>`Filter by ${a}`,filterFrom:"From",filterMax:"Max",filterMin:"Min",filterTo:"To",firstPage:"First page",goToSlide:(a,e)=>`Go to slide ${a} of ${e}`,hideColumn:"Hide column",hidePassword:"Hide password",hour:"Hour",incompleteDate:"Enter a valid date.",increment:"Increment",jumpBackwardX:a=>`Jump back ${a} pages`,jumpForwardX:a=>`Jump forward ${a} pages`,lastPage:"Last page",loading:"Loading",locked:"Locked",minute:"Minute",month:"Month",moreOptions:"More Options",mute:"Mute",nextDecade:"Next decade",nextMonth:"Next month",nextPage:"Next page",nextSlide:"Next slide",nextVideo:"Next Video",nextYear:"Next year",noData:"No data",noOptions:"No options",noResults:"No matching results",notCompleted:"Not completed",now:"Now",numCharacters:a=>a===1?"1 character":`${a} characters`,numCharactersRemaining:a=>a===1?"1 character remaining":`${a} characters remaining`,numOptionsAvailable:a=>a===0?"No options available":a===1?"1 option available":`${a} options available`,numOptionsSelected:a=>a===0?"No options selected":a===1?"1 option selected":`${a} options selected`,numRowsCopied:a=>a===1?"1 row copied":`${a} rows copied`,numRowsSelected:a=>a===1?"1 row selected":`${a} rows selected`,optionPosition:(a,e,t)=>`${a}, ${e} of ${t}`,optionsLoadError:"Options could not be loaded",pageXOfY:(a,e)=>`Page ${a} of ${e}`,pagination:"Pagination",pause:"Pause",pauseAnimation:"Pause animation",pictureInPicture:"Picture in picture",pinLeft:"Pin left",pinRight:"Pin right",play:"Play",playAnimation:"Play animation",playbackSpeed:"Playback speed",playlist:"Playlist",pm:"PM",previousDecade:"Previous decade",previousMonth:"Previous month",previousPage:"Previous page",previousSlide:"Previous slide",previousVideo:"Previous video",previousYear:"Previous year",progress:"Progress",rangeTooLong:a=>a===1?"Select a range no longer than 1 day":`Select a range no longer than ${a} days`,rangeTooShort:a=>a===1?"Select a range at least 1 day long":`Select a range at least ${a} days long`,readonly:"Read-only",remove:"Remove",resetColumns:"Reset columns",resize:"Resize",resizeColumn:"Resize column",rowsPerPage:"Rows per page",scrollableRegion:"Scrollable region",scrollToEnd:"Scroll to end",scrollToStart:"Scroll to start",search:"Search",second:"Second",seek:"Seek",seekProgress:(a,e)=>`${a} of ${e}`,selectAColorFromTheScreen:"Select a color from the screen",selectAllRows:"Select all rows",selected:"Selected",selectedDateLabel:a=>`Selected: ${a}`,selectedRangeLabel:a=>`Selected range: ${a}`,selectGroup:"Select group",selectionCleared:"Selection cleared",selectRow:"Select row",showingNofMRows:(a,e)=>`Showing ${a} of ${e} rows`,showingXtoYofZ:(a,e,t)=>`${a}\u2013${e} of ${t}`,showPassword:"Show password",slideNum:a=>`Slide ${a}`,sortAscending:"Sort ascending",sortColumn:"Sort column",sortDescending:"Sort descending",startDate:"Start date",steps:"Steps",stepXOfY:(a,e)=>`Step ${a} of ${e}`,tagAdded:a=>`${a} added`,tagAlreadyAdded:a=>`${a} is already added`,tagInputKeyboardHelp:"Press Backspace or Delete to remove this tag.",tagRemoved:a=>`${a} removed`,time:"Time",timeInputKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the time picker.",today:"Today",toggleColorFormat:"Toggle color format",tooFewTags:a=>a===1?"Add at least 1 tag":`Add at least ${a} tags`,tooManyTags:a=>a===1?"Add no more than 1 tag":`Add no more than ${a} tags`,unmute:"Unmute",unpin:"Unpin",unpinColumn:"Unpin column",videoPlayer:"Video player",volume:"Volume",year:"Year",zoomIn:"Zoom in",zoomOut:"Zoom out"};Ue(Ns);var Hs=Ns;var Ce=class extends It{lang(){return this.host.didSSR&&!this.host.hasUpdated?this.host.lang||"en":super.lang()}};Ue(Hs);var{I:Sr}=Pa,Bs=a=>a;var Ws=(a,e)=>e===void 0?a?._$litType$!==void 0:a?._$litType$===e;var js=()=>document.createComment(""),Se=(a,e,t)=>{let i=a._$AA.parentNode,s=e===void 0?a._$AB:e._$AA;if(t===void 0){let n=i.insertBefore(js(),s),r=i.insertBefore(js(),s);t=new Sr(n,r,a,a.options)}else{let n=t._$AB.nextSibling,r=t._$AM,c=r!==a;if(c){let l;t._$AQ?.(a),t._$AM=a,t._$AP!==void 0&&(l=a._$AU)!==r._$AU&&t._$AP(l)}if(n!==s||c){let l=t._$AA;for(;l!==n;){let d=Bs(l).nextSibling;Bs(i).insertBefore(l,s),l=d}}}return t},ee=(a,e,t=a)=>(a._$AI(e,t),a),kr={},zt=(a,e=kr)=>a._$AH=e,Ks=a=>a._$AH,qt=a=>{a._$AR(),a._$AA.remove()};var Ot=class extends Event{constructor(){super("wa-error",{bubbles:!0,cancelable:!1,composed:!0})}};var Ut=class extends Event{constructor(){super("wa-load",{bubbles:!0,cancelable:!1,composed:!0})}};var Xs=k`:host {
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
`;var Ar="",Ni="";function Ys(){return Ar.replace(/\/$/,"")}function _r(a){Ni=a}function Js(){if(!Ni){let a=document.querySelector("[data-fa-kit-code]");a&&_r(a.getAttribute("data-fa-kit-code")||"")}return Ni}var Gs="7.3.0";function Er(a,e,t){let i="solid";return e==="chisel"&&(i="chisel-regular"),e==="etch"&&(i="etch-solid"),e==="graphite"&&(i="graphite-thin"),e==="jelly"&&(i="jelly-regular",t==="duo-regular"&&(i="jelly-duo-regular"),t==="fill-regular"&&(i="jelly-fill-regular")),e==="jelly-duo"&&(i="jelly-duo-regular"),e==="jelly-fill"&&(i="jelly-fill-regular"),e==="notdog"&&(t==="solid"&&(i="notdog-solid"),t==="duo-solid"&&(i="notdog-duo-solid")),e==="notdog-duo"&&(i="notdog-duo-solid"),e==="slab"&&((t==="solid"||t==="regular")&&(i="slab-regular"),t==="press-regular"&&(i="slab-press-regular")),e==="slab-press"&&(i="slab-press-regular"),e==="slab-duo"&&(i="slab-duo-regular"),e==="slab-press-duo"&&(i="slab-press-duo-regular"),e==="thumbprint"&&(i="thumbprint-light"),e==="utility"&&(i="utility-semibold"),e==="utility-duo"&&(i="utility-duo-semibold"),e==="utility-fill"&&(i="utility-fill-semibold"),e==="whiteboard"&&(i="whiteboard-semibold"),e==="mosaic"&&(i="mosaic-solid"),e==="pixel"&&(i="pixel-regular"),e==="vellum"&&(i="vellum-solid"),e==="classic"&&(t==="thin"&&(i="thin"),t==="light"&&(i="light"),t==="regular"&&(i="regular"),t==="solid"&&(i="solid")),e==="duotone"&&(t==="thin"&&(i="duotone-thin"),t==="light"&&(i="duotone-light"),t==="regular"&&(i="duotone-regular"),t==="solid"&&(i="duotone")),e==="sharp"&&(t==="thin"&&(i="sharp-thin"),t==="light"&&(i="sharp-light"),t==="regular"&&(i="sharp-regular"),t==="solid"&&(i="sharp-solid")),e==="sharp-duotone"&&(t==="thin"&&(i="sharp-duotone-thin"),t==="light"&&(i="sharp-duotone-light"),t==="regular"&&(i="sharp-duotone-regular"),t==="solid"&&(i="sharp-duotone-solid")),e==="brands"&&(i="brands"),i}function Pr(a,e,t){let i=Er(a,e,t),s=Ys();if(s)return`${s}/${i}/${a}.svg`;let n=Js();return n.length>0?`https://ka-p.fontawesome.com/releases/v${Gs}/svgs/${i}/${a}.svg?token=${encodeURIComponent(n)}`:`https://ka-f.fontawesome.com/releases/v${Gs}/svgs/${i}/${a}.svg`}var Lr={name:"default",resolver:(a,e="classic",t="solid")=>Pr(a,e,t),mutator:(a,e)=>{if(a.hasAttribute("fill")||a.setAttribute("fill","currentColor"),e?.family&&!a.hasAttribute("data-duotone-initialized")){let{family:t,variant:i}=e;if(t==="duotone"||t==="sharp-duotone"||t==="notdog-duo"||t==="notdog"&&i==="duo-solid"||t==="jelly-duo"||t==="jelly"&&i==="duo-regular"||t==="utility-duo"||t==="slab-duo"||t==="slab-press-duo"||t==="thumbprint"){let s=[...a.querySelectorAll("path")],n=s.find(c=>!c.hasAttribute("opacity")),r=s.find(c=>c.hasAttribute("opacity"));if(!n||!r)return;if(n.setAttribute("data-duotone-primary",""),r.setAttribute("data-duotone-secondary",""),e.swapOpacity&&n&&r){let c=r.getAttribute("opacity")||"0.4";n.style.setProperty("--path-opacity",c),r.style.setProperty("--path-opacity","1")}a.setAttribute("data-duotone-initialized","")}}}},Zs=Lr;function Dr(a){return`data:image/svg+xml,${encodeURIComponent(a)}`}var Hi={solid:{"arrow-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/></svg>',"arrow-up":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"/></svg>',backward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M236.3 107.1C247.9 96 265 92.9 279.7 99.2C294.4 105.5 304 120 304 136L304 272.3L476.3 107.2C487.9 96 505 92.9 519.7 99.2C534.4 105.5 544 120 544 136L544 504C544 520 534.4 534.5 519.7 540.8C505 547.1 487.9 544 476.3 532.9L304 367.7L304 504C304 520 294.4 534.5 279.7 540.8C265 547.1 247.9 544 236.3 532.9L44.3 348.9C36.5 341.3 32 330.9 32 320C32 309.1 36.5 298.7 44.3 291.1L236.3 107.1z"/></svg>',"backward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M491 100.8C478.1 93.8 462.3 94.5 450 102.6L192 272.1L192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 512C128 529.7 142.3 544 160 544C177.7 544 192 529.7 192 512L192 367.9L450 537.5C462.3 545.6 478 546.3 491 539.3C504 532.3 512 518.8 512 504.1L512 136.1C512 121.4 503.9 107.9 491 100.9z"/></svg>',bars:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>',"angles-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M77.3 256 214.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256zm192 0L406.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L269.3 256z"/></svg>',"angles-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.7 256 297.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L434.7 256zm-192 0L105.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256z"/></svg>',check:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"/></svg>',"chevron-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>',"chevron-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>',"chevron-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>',circle:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"/></svg>',"closed-captioning":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 192C64 156.7 92.7 128 128 128L512 128C547.3 128 576 156.7 576 192L576 448C576 483.3 547.3 512 512 512L128 512C92.7 512 64 483.3 64 448L64 192zM216 272L248 272C252.4 272 256 275.6 256 280C256 293.3 266.7 304 280 304C293.3 304 304 293.3 304 280C304 249.1 278.9 224 248 224L216 224C185.1 224 160 249.1 160 280L160 360C160 390.9 185.1 416 216 416L248 416C278.9 416 304 390.9 304 360C304 346.7 293.3 336 280 336C266.7 336 256 346.7 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 280C208 275.6 211.6 272 216 272zM384 280C384 275.6 387.6 272 392 272L424 272C428.4 272 432 275.6 432 280C432 293.3 442.7 304 456 304C469.3 304 480 293.3 480 280C480 249.1 454.9 224 424 224L392 224C361.1 224 336 249.1 336 280L336 360C336 390.9 361.1 416 392 416L424 416C454.9 416 480 390.9 480 360C480 346.7 469.3 336 456 336C442.7 336 432 346.7 432 360C432 364.4 428.4 368 424 368L392 368C387.6 368 384 364.4 384 360L384 280z"/></svg>',"closed-captioning-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M39 39.1C48.4 29.7 63.6 29.7 72.9 39.1L161.8 128L512 128C547.3 128 576 156.7 576 192L576 448C576 473.5 561.1 495.4 539.6 505.8L601 567.1C610.4 576.5 610.4 591.7 601 601C591.6 610.3 576.4 610.4 567.1 601L39 73.1C29.7 63.7 29.7 48.5 39 39.1zM384 350.1L384 279.9C384 275.5 387.6 271.9 392 271.9L424 271.9C428.4 271.9 432 275.5 432 279.9C432 293.2 442.7 303.9 456 303.9C469.3 303.9 480 293.2 480 279.9C480 249 454.9 223.9 424 223.9L392 223.9C361.1 223.9 336 249 336 279.9L336 302.1L384 350.1zM445.5 411.6C465.7 403.2 480 383.2 480 359.9C480 346.6 469.3 335.9 456 335.9C442.7 335.9 432 346.6 432 359.9C432 364.3 428.4 367.9 424 367.9L401.8 367.9L445.5 411.6zM162.3 264.1C160.8 269.1 160 274.5 160 280L160 360C160 390.9 185.1 416 216 416L248 416C266.1 416 282.1 407.5 292.4 394.2L410.2 512L128 512C92.7 512 64 483.3 64 448L64 192C64 184.2 65.4 176.7 68 169.8L162.3 264.1zM256.1 357.9C256 358.6 256 359.3 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 309.8L256.1 357.9z"/></svg>',compress:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/></svg>',ellipsis:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320zM264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320zM488 264C518.9 264 544 289.1 544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264z"/></svg>',"ellipsis-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>',expand:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/></svg>',eyedropper:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M341.6 29.2l-101.6 101.6-9.4-9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-9.4-9.4 101.6-101.6c39-39 39-102.2 0-141.1s-102.2-39-141.1 0zM55.4 323.3c-15 15-23.4 35.4-23.4 56.6l0 42.4-26.6 39.9c-8.5 12.7-6.8 29.6 4 40.4s27.7 12.5 40.4 4l39.9-26.6 42.4 0c21.2 0 41.6-8.4 56.6-23.4l109.4-109.4-45.3-45.3-109.4 109.4c-3 3-7.1 4.7-11.3 4.7l-36.1 0 0-36.1c0-4.2 1.7-8.3 4.7-11.3l109.4-109.4-45.3-45.3-109.4 109.4z"/></svg>',filter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 64C19.1 64 7.4 71.8 2.4 83.8S.2 109.5 9.4 118.6L192 301.3 192 416c0 8.5 3.4 16.6 9.4 22.6l64 64c9.2 9.2 22.9 11.9 34.9 6.9S320 492.9 320 480l0-178.7 182.6-182.6c9.2-9.2 11.9-22.9 6.9-34.9S492.9 64 480 64L32 64z"/></svg>',forward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M403.7 107.1C392.1 96 375 92.9 360.3 99.2C345.6 105.5 336 120 336 136L336 272.3L163.7 107.2C152.1 96 135 92.9 120.3 99.2C105.6 105.5 96 120 96 136L96 504C96 520 105.6 534.5 120.3 540.8C135 547.1 152.1 544 163.7 532.9L336 367.7L336 504C336 520 345.6 534.5 360.3 540.8C375 547.1 392.1 544 403.7 532.9L595.7 348.9C603.6 341.4 608 330.9 608 320C608 309.1 603.5 298.7 595.7 291.1L403.7 107.1z"/></svg>',file:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 234.5C512 217.5 505.3 201.2 493.3 189.2L386.7 82.7C374.7 70.7 358.5 64 341.5 64L192 64zM453.5 240L360 240C346.7 240 336 229.3 336 216L336 122.5L453.5 240z"/></svg>',"file-audio":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM389.8 307.7C380.7 301.4 368.3 303.6 362 312.7C355.7 321.8 357.9 334.2 367 340.5C390.9 357.2 406.4 384.8 406.4 416C406.4 447.2 390.8 474.9 367 491.5C357.9 497.8 355.7 510.3 362 519.3C368.3 528.3 380.8 530.6 389.8 524.3C423.9 500.5 446.4 460.8 446.4 416C446.4 371.2 424 331.5 389.8 307.7zM208 376C199.2 376 192 383.2 192 392L192 440C192 448.8 199.2 456 208 456L232 456L259.2 490C262.2 493.8 266.8 496 271.7 496L272 496C280.8 496 288 488.8 288 480L288 352C288 343.2 280.8 336 272 336L271.7 336C266.8 336 262.2 338.2 259.2 342L232 376L208 376zM336 448.2C336 458.9 346.5 466.4 354.9 459.8C367.8 449.5 376 433.7 376 416C376 398.3 367.8 382.5 354.9 372.2C346.5 365.5 336 373.1 336 383.8L336 448.3z"/></svg>',"file-code":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM282.2 359.6C290.8 349.5 289.7 334.4 279.6 325.8C269.5 317.2 254.4 318.3 245.8 328.4L197.8 384.4C190.1 393.4 190.1 406.6 197.8 415.6L245.8 471.6C254.4 481.7 269.6 482.8 279.6 474.2C289.6 465.6 290.8 450.4 282.2 440.4L247.6 400L282.2 359.6zM394.2 328.4C385.6 318.3 370.4 317.2 360.4 325.8C350.4 334.4 349.2 349.6 357.8 359.6L392.4 400L357.8 440.4C349.2 450.5 350.3 465.6 360.4 474.2C370.5 482.8 385.6 481.7 394.2 471.6L442.2 415.6C449.9 406.6 449.9 393.4 442.2 384.4L394.2 328.4z"/></svg>',"file-excel":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM292 330.7C284.6 319.7 269.7 316.7 258.7 324C247.7 331.3 244.7 346.3 252 357.3L291.2 416L252 474.7C244.6 485.7 247.6 500.6 258.7 508C269.8 515.4 284.6 512.4 292 501.3L320 459.3L348 501.3C355.4 512.3 370.3 515.3 381.3 508C392.3 500.7 395.3 485.7 388 474.7L348.8 416L388 357.3C395.4 346.3 392.4 331.4 381.3 324C370.2 316.6 355.4 319.6 348 330.7L320 372.7L292 330.7z"/></svg>',"file-image":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM256 320C256 302.3 241.7 288 224 288C206.3 288 192 302.3 192 320C192 337.7 206.3 352 224 352C241.7 352 256 337.7 256 320zM220.6 512L419.4 512C435.2 512 448 499.2 448 483.4C448 476.1 445.2 469 440.1 463.7L343.3 361.9C337.3 355.6 328.9 352 320.1 352L319.8 352C311 352 302.7 355.6 296.6 361.9L199.9 463.7C194.8 469 192 476.1 192 483.4C192 499.2 204.8 512 220.6 512z"/></svg>',"file-pdf":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/></svg>',"file-powerpoint":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM280 320C266.7 320 256 330.7 256 344L256 488C256 501.3 266.7 512 280 512C293.3 512 304 501.3 304 488L304 464L328 464C367.8 464 400 431.8 400 392C400 352.2 367.8 320 328 320L280 320zM328 416L304 416L304 368L328 368C341.3 368 352 378.7 352 392C352 405.3 341.3 416 328 416z"/></svg>',"file-video":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM208 368L208 464C208 481.7 222.3 496 240 496L336 496C353.7 496 368 481.7 368 464L368 440L403 475C406.2 478.2 410.5 480 415 480C424.4 480 432 472.4 432 463L432 368.9C432 359.5 424.4 351.9 415 351.9C410.5 351.9 406.2 353.7 403 356.9L368 391.9L368 367.9C368 350.2 353.7 335.9 336 335.9L240 335.9C222.3 335.9 208 350.2 208 367.9z"/></svg>',"file-word":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM263.4 338.8C260.5 325.9 247.7 317.7 234.8 320.6C221.9 323.5 213.7 336.3 216.6 349.2L248.6 493.2C250.9 503.7 260 511.4 270.8 512C281.6 512.6 291.4 505.9 294.8 495.6L320 419.9L345.2 495.6C348.6 505.8 358.4 512.5 369.2 512C380 511.5 389.1 503.8 391.4 493.2L423.4 349.2C426.3 336.3 418.1 323.4 405.2 320.6C392.3 317.8 379.4 325.9 376.6 338.8L363.4 398.2L342.8 336.4C339.5 326.6 330.4 320 320 320C309.6 320 300.5 326.6 297.2 336.4L276.6 398.2L263.4 338.8z"/></svg>',"file-zipper":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM192 136C192 149.3 202.7 160 216 160L264 160C277.3 160 288 149.3 288 136C288 122.7 277.3 112 264 112L216 112C202.7 112 192 122.7 192 136zM192 232C192 245.3 202.7 256 216 256L264 256C277.3 256 288 245.3 288 232C288 218.7 277.3 208 264 208L216 208C202.7 208 192 218.7 192 232zM256 304L224 304C206.3 304 192 318.3 192 336L192 384C192 410.5 213.5 432 240 432C266.5 432 288 410.5 288 384L288 336C288 318.3 273.7 304 256 304zM240 368C248.8 368 256 375.2 256 384C256 392.8 248.8 400 240 400C231.2 400 224 392.8 224 384C224 375.2 231.2 368 240 368z"/></svg>',"forward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z"/></svg>',gauge:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm320 96c0-26.9-16.5-49.9-40-59.3L280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 172.7c-23.5 9.5-40 32.5-40 59.3 0 35.3 28.7 64 64 64s64-28.7 64-64zM144 176a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm-16 80a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM400 144a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"/></svg>',gear:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>',"grip-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M128 40c0-22.1-17.9-40-40-40L40 0C17.9 0 0 17.9 0 40L0 88c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM0 424l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 40c0-22.1-17.9-40-40-40L232 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM192 232l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 424c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>',indeterminate:'<svg part="indeterminate-icon" class="icon" viewBox="0 0 16 16"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round"><g stroke="currentColor" stroke-width="2"><g transform="translate(2.285714 6.857143)"><path d="M10.2857143,1.14285714 L1.14285714,1.14285714"/></g></g></g></svg>',"magnifying-glass":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>',minus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"/></svg>',pause:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"/></svg>',"picture-in-picture":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 32c35.3 0 64 28.7 64 64l0 112-64 0 0-112-384 0 0 320 144 0 0 64-144 0-6.5-.3c-30.1-3.1-54.1-27-57.1-57.1L0 416 0 96C0 62.9 25.2 35.6 57.5 32.3L64 32 448 32zm16 224c26.5 0 48 21.5 48 48l0 128c0 26.5-21.5 48-48 48l-160 0c-26.5 0-48-21.5-48-48l0-128c0-26.5 21.5-48 48-48l160 0z"/></svg>',play:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"/></svg>',"play-circle":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zM188.3 147.1c-7.6 4.2-12.3 12.3-12.3 20.9l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88c-7.4-4.5-16.7-4.7-24.3-.5z"/></svg>',plus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M309.5-18.9c-4.1-8-12.4-13.1-21.4-13.1s-17.3 5.1-21.4 13.1L193.1 125.3 33.2 150.7c-8.9 1.4-16.3 7.7-19.1 16.3s-.5 18 5.8 24.4l114.4 114.5-25.2 159.9c-1.4 8.9 2.3 17.9 9.6 23.2s16.9 6.1 25 2L288.1 417.6 432.4 491c8 4.1 17.7 3.3 25-2s11-14.2 9.6-23.2L441.7 305.9 556.1 191.4c6.4-6.4 8.6-15.8 5.8-24.4s-10.1-14.9-19.1-16.3L383 125.3 309.5-18.9z"/></svg>',"table-columns":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 128 0 0-256-128 0zm320 0l-128 0 0 256 128 0 0-256z"/></svg>',thumbtack:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"/></svg>',"up-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M406.6 502.6l96-96c9.2-9.2 11.9-22.9 6.9-34.9S492.9 352 480 352l-64 0 0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 320-64 0c-12.9 0-24.6 7.8-29.6 19.8s-2.2 25.7 6.9 34.9l96 96c12.5 12.5 32.8 12.5 45.3 0zM150.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-9.2 9.2-11.9 22.9-6.9 34.9S19.1 160 32 160l64 0 0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320 64 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-96-96z"/></svg>',upload:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>',user:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"/></svg>',volume:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM441.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C443.3 170.7 464 210.9 464 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-low":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',xmark:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>'},regular:{calendar:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M216 64C229.3 64 240 74.7 240 88L240 128L400 128L400 88C400 74.7 410.7 64 424 64C437.3 64 448 74.7 448 88L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 88C192 74.7 202.7 64 216 64zM216 176L160 176C151.2 176 144 183.2 144 192L144 240L496 240L496 192C496 183.2 488.8 176 480 176L216 176zM144 288L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 288L144 288z"/></svg>',"circle-question":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256-80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',"circle-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM167 167c-9.4 9.4-9.4 24.6 0 33.9l55 55-55 55c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l55-55 55 55c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-55-55 55-55c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-55 55-55-55c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',clock:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z"/></svg>',copy:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l133.5 0c4.2 0 8.3 1.7 11.3 4.7l58.5 58.5c3 3 4.7 7.1 4.7 11.3L400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-197.5c0-17-6.7-33.3-18.7-45.3L370.7 18.7C358.7 6.7 342.5 0 325.5 0L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-48 0 0 16c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l16 0 0-48-16 0z"/></svg>',eye:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288 80C222.8 80 169.2 109.6 128.1 147.7 89.6 183.5 63 226 49.4 256 63 286 89.6 328.5 128.1 364.3 169.2 402.4 222.8 432 288 432s118.8-29.6 159.9-67.7C486.4 328.5 513 286 526.6 256 513 226 486.4 183.5 447.9 147.7 406.8 109.6 353.2 80 288 80zM95.4 112.6C142.5 68.8 207.2 32 288 32s145.5 36.8 192.6 80.6c46.8 43.5 78.1 95.4 93 131.1 3.3 7.9 3.3 16.7 0 24.6-14.9 35.7-46.2 87.7-93 131.1-47.1 43.7-111.8 80.6-192.6 80.6S142.5 443.2 95.4 399.4c-46.8-43.5-78.1-95.4-93-131.1-3.3-7.9-3.3-16.7 0-24.6 14.9-35.7 46.2-87.7 93-131.1zM288 336c44.2 0 80-35.8 80-80 0-29.6-16.1-55.5-40-69.3-1.4 59.7-49.6 107.9-109.3 109.3 13.8 23.9 39.7 40 69.3 40zm-79.6-88.4c2.5 .3 5 .4 7.6 .4 35.3 0 64-28.7 64-64 0-2.6-.2-5.1-.4-7.6-37.4 3.9-67.2 33.7-71.1 71.1zm45.6-115c10.8-3 22.2-4.5 33.9-4.5 8.8 0 17.5 .9 25.8 2.6 .3 .1 .5 .1 .8 .2 57.9 12.2 101.4 63.7 101.4 125.2 0 70.7-57.3 128-128 128-61.6 0-113-43.5-125.2-101.4-1.8-8.6-2.8-17.5-2.8-26.6 0-11 1.4-21.8 4-32 .2-.7 .3-1.3 .5-1.9 11.9-43.4 46.1-77.6 89.5-89.5z"/></svg>',"eye-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM176.9 111.1c32.1-18.9 69.2-31.1 111.1-31.1 65.2 0 118.8 29.6 159.9 67.7 38.5 35.7 65.1 78.3 78.6 108.3-13.6 30-40.2 72.5-78.6 108.3-3.1 2.8-6.2 5.6-9.4 8.4L393.8 328c14-20.5 22.2-45.3 22.2-72 0-70.7-57.3-128-128-128-26.7 0-51.5 8.2-72 22.2l-39.1-39.1zm182 182l-108-108c11.1-5.8 23.7-9.1 37.1-9.1 44.2 0 80 35.8 80 80 0 13.4-3.3 26-9.1 37.1zM103.4 173.2l-34-34c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6L352.2 422c-20 6.4-41.4 10-64.2 10-65.2 0-118.8-29.6-159.9-67.7-38.5-35.7-65.1-78.3-78.6-108.3 10.4-23.1 28.6-53.6 54-82.8z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"/></svg>'}},Rr={name:"system",resolver:(a,e="classic",t="solid")=>{let s=Hi[t][a]??Hi.regular[a]??Hi.regular["circle-question"];return s?Dr(s):""},mutator:a=>{a.hasAttribute("fill")||a.setAttribute("fill","currentColor")}},Qs=Rr;var Fr="classic",Mr=[Zs,Qs],en=new Set;function tn(a){en.add(a)}function an(a){en.delete(a)}function Vt(a){return Mr.find(e=>e.name===a)}function sn(){return Fr}var Tr=Object.defineProperty,Ir=Object.getOwnPropertyDescriptor,R=(a,e,t,i)=>{for(var s=i>1?void 0:i?Ir(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Tr(e,t,s),s},Ve=Symbol(),Nt=Symbol(),Bi,ji=new Map,P=class extends z{constructor(){super(...arguments),this.svg=null,this.autoWidth=!1,this.swapOpacity=!1,this.label="",this.library="default",this.rotate=0,this.resolveIcon=async(a,e)=>{let t;if(e?.spriteSheet){this.hasUpdated||await this.updateComplete,this.svg=o`<svg part="svg">
        <use part="use" href="${a}"></use>
      </svg>`,await this.updateComplete;let i=this.shadowRoot.querySelector("[part='svg']");return typeof e.mutator=="function"&&e.mutator(i,this),this.svg}try{if(t=await fetch(a,{mode:"cors"}),!t.ok)return t.status===410?Ve:Nt}catch{return Nt}try{let i=document.createElement("div");i.innerHTML=await t.text();let s=i.firstElementChild;if(s?.tagName?.toLowerCase()!=="svg")return Ve;Bi||(Bi=new DOMParser);let r=Bi.parseFromString(s.outerHTML,"text/html").body.querySelector("svg");return r?(r.part.add("svg"),document.adoptNode(r)):Ve}catch{return Ve}}}connectedCallback(){super.connectedCallback(),tn(this)}firstUpdated(a){super.firstUpdated(a),this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`),this.setIcon()}disconnectedCallback(){super.disconnectedCallback(),an(this)}async getIconSource(){let a=Vt(this.library),e=this.family||sn();if(this.name&&a){let t=this.canvas==="auto"||this.autoWidth,i;try{i=await a.resolver(this.name,e,this.variant,t)}catch{i=void 0}return{url:i,fromLibrary:!0}}return{url:this.src,fromLibrary:!1}}handleLabelChange(){typeof this.label=="string"&&this.label.length>0?(this.setAttribute("role","img"),this.setAttribute("aria-label",this.label),this.removeAttribute("aria-hidden")):(this.removeAttribute("role"),this.removeAttribute("aria-label"),this.setAttribute("aria-hidden","true"))}async setIcon(){let{url:a,fromLibrary:e}=await this.getIconSource(),t=e?Vt(this.library):void 0;if(!a){this.svg=null;return}let i=ji.get(a);i||(i=this.resolveIcon(a,t),ji.set(a,i));let s=await i;s===Nt&&ji.delete(a);let n=await this.getIconSource();if(a===n.url){if(Ws(s)){this.svg=s;return}switch(s){case Nt:case Ve:this.svg=null,this.dispatchEvent(new Ot);break;default:this.svg=s.cloneNode(!0),t?.mutator?.(this.svg,this),this.dispatchEvent(new Ut)}}}willUpdate(a){return this.style||this.setStyleProperty("--rotate-angle",`${this.rotate}deg`),super.willUpdate(a)}updated(a){super.updated(a);let e=Vt(this.library);this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`);let t=this.shadowRoot?.querySelector("svg");t&&e?.mutator?.(t,this)}render(){return this.hasUpdated?this.svg:o`<svg part="svg" width="16" height="16" viewBox="0 0 16 16"></svg>`}};P.css=Xs;R([ze()],P.prototype,"svg",2);R([w({reflect:!0})],P.prototype,"name",2);R([w({reflect:!0})],P.prototype,"family",2);R([w({reflect:!0})],P.prototype,"variant",2);R([w({reflect:!0})],P.prototype,"canvas",2);R([w({attribute:"auto-width",type:Boolean,reflect:!0})],P.prototype,"autoWidth",2);R([w({attribute:"swap-opacity",type:Boolean,reflect:!0})],P.prototype,"swapOpacity",2);R([w()],P.prototype,"src",2);R([w()],P.prototype,"label",2);R([w({reflect:!0})],P.prototype,"library",2);R([w({type:Number,reflect:!0})],P.prototype,"rotate",2);R([w({type:String,reflect:!0})],P.prototype,"flip",2);R([w({type:String,reflect:!0})],P.prototype,"animation",2);R([Q("label")],P.prototype,"handleLabelChange",1);R([Q(["family","name","library","variant","src","autoWidth","canvas","swapOpacity"],{waitUntilFirstUpdate:!0})],P.prototype,"setIcon",1);P=R([G("wa-icon")],P);var nn=k`:host {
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
`;var zr=Object.defineProperty,qr=Object.getOwnPropertyDescriptor,Or=(a,e,t,i)=>{for(var s=i>1?void 0:i?qr(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&zr(e,t,s),s},Wi=class extends z{constructor(){super(...arguments),this.localize=new Ce(this)}render(){return o`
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
    `}};Wi.css=nn;Wi=Or([G("wa-spinner")],Wi);var rn=k`@layer wa-component {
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
`;var Ur=Object.defineProperty,Vr=Object.getOwnPropertyDescriptor,_=(a,e,t,i)=>{for(var s=i>1?void 0:i?Vr(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&Ur(e,t,s),s},S=class extends O{constructor(){super(...arguments),this.assumeInteractionOn=["click"],this.hasSlotController=new ye(this,"[default]","start","end"),this.localize=new Ce(this),this.invalid=!1,this.isIconButton=!1,this.title="",this.accessibleLabel="",this.ariaLabel=null,this.variant="neutral",this.appearance="accent",this.size="m",this.withCaret=!1,this.withStart=!1,this.withEnd=!1,this.disabled=!1,this.loading=!1,this.pill=!1,this.type="button",this.iconTag="wa-icon"}static get validators(){return[...super.validators,Fs()]}handleSizeChange(){Rs(this.localName,this.size)}constructLightDOMButton(){let a=document.createElement("button");for(let e of this.attributes)e.name!=="style"&&a.setAttribute(e.name,e.value);return a.type=this.type,a.style.position="absolute !important",a.style.width="0 !important",a.style.height="0 !important",a.style.clipPath="inset(50%) !important",a.style.overflow="hidden !important",a.style.whiteSpace="nowrap !important",this.name&&(a.name=this.name),a.value=this.value||"",a}handleClick(a){if(this.disabled||this.loading){a.preventDefault(),a.stopImmediatePropagation();return}if(this.type!=="submit"&&this.type!=="reset"||!this.getForm())return;let t=this.constructLightDOMButton();this.parentElement?.append(t),t.click(),t.remove()}handleInvalid(){this.dispatchEvent(new be)}handleLabelSlotChange(){let a=this.labelSlot.assignedNodes({flatten:!0}),e=!1,t=!1,i=!1,s=!1,n=this.iconTag==="wa-icon";[...a].forEach(r=>{if(r.nodeType===Node.ELEMENT_NODE){let c=r;r.localName===this.iconTag&&(t=!0,e||(e=r.hasAttribute(n?"label":"aria-label"))),c.localName==="wa-icon"?(t=!0,e||(e=c.label!==void 0)):s=!0}else r.nodeType===Node.TEXT_NODE&&(r.textContent?.trim()||"").length>0&&(i=!0)}),this.isIconButton=t&&!i&&!s,this.customStates.set("icon-button",this.isIconButton),this.isIconButton&&!e&&!this.accessibleLabel&&!this.ariaLabel&&console.warn(`Icon buttons must have a label for screen readers. Add <${this.iconTag} ${n?"label":"aria-label"}="..."> to remove this warning.`,this)}isButton(){return!this.href}isLink(){return!!this.href}handleDisabledChange(){this.customStates.set("disabled",this.disabled),this.updateValidity()}handleHrefChange(){this.customStates.set("link",this.isLink())}handleLoadingChange(){this.customStates.set("loading",this.loading)}setValue(...a){}click(){this.button.click()}focus(a){this.button.focus(a)}blur(){this.button.blur()}render(){let a=this.isLink(),e=a?Ii`a`:Ii`button`;return Rt`
      <${e}
        part="base button"
        class=${qe({button:!0,caret:this.withCaret,disabled:this.disabled,loading:this.loading,rtl:this.localize.dir()==="rtl","has-label":this.hasSlotController.test("[default]"),"has-start":this.hasSlotController.test("start","withStart"),"has-end":this.hasSlotController.test("end","withEnd"),"is-icon-button":this.isIconButton})}
        ?disabled=${q(a?void 0:this.disabled)}
        type=${q(a?void 0:this.type)}
        title=${this.title}
        name=${q(a?void 0:this.name)}
        value=${q(a?void 0:this.value)}
        href=${q(a?this.href:void 0)}
        target=${q(a?this.target:void 0)}
        download=${q(a?this.download:void 0)}
        rel=${q(a&&this.rel?this.rel:void 0)}
        role=${q(a?void 0:"button")}
        aria-disabled=${q(a&&this.disabled?"true":void 0)}
        aria-label=${q(this.accessibleLabel||this.ariaLabel||void 0)}
        aria-busy=${this.loading?"true":"false"}
        tabindex=${this.disabled?"-1":"0"}
        @invalid=${this.isButton()?this.handleInvalid:null}
        @click=${this.handleClick}
      >
        <slot name="start" part="start" class="start"></slot>
        <slot part="label" class="label" @slotchange=${this.handleLabelSlotChange}></slot>
        <slot name="end" part="end" class="end"></slot>
        ${this.withCaret?Rt`
                <wa-icon part="caret" class="caret" library="system" name="chevron-down" variant="solid"></wa-icon>
              `:""}
        ${this.loading?Rt`<wa-spinner part="spinner"></wa-spinner>`:""}
      </${e}>
    `}};S.shadowRootOptions={...O.shadowRootOptions,delegatesFocus:!0};S.css=[rn,Os,Tt];_([Ti(".button")],S.prototype,"button",2);_([Ti("slot:not([name])")],S.prototype,"labelSlot",2);_([ze()],S.prototype,"invalid",2);_([ze()],S.prototype,"isIconButton",2);_([w()],S.prototype,"title",2);_([w({attribute:"accessible-label"})],S.prototype,"accessibleLabel",2);_([w({attribute:"aria-label"})],S.prototype,"ariaLabel",2);_([w({reflect:!0})],S.prototype,"variant",2);_([w({reflect:!0})],S.prototype,"appearance",2);_([w({reflect:!0})],S.prototype,"size",2);_([Q("size")],S.prototype,"handleSizeChange",1);_([w({attribute:"with-caret",type:Boolean,reflect:!0})],S.prototype,"withCaret",2);_([w({attribute:"with-start",type:Boolean})],S.prototype,"withStart",2);_([w({attribute:"with-end",type:Boolean})],S.prototype,"withEnd",2);_([w({type:Boolean})],S.prototype,"disabled",2);_([w({type:Boolean,reflect:!0})],S.prototype,"loading",2);_([w({type:Boolean,reflect:!0})],S.prototype,"pill",2);_([w()],S.prototype,"type",2);_([w({reflect:!0})],S.prototype,"name",2);_([w({reflect:!0})],S.prototype,"value",2);_([w({reflect:!0})],S.prototype,"href",2);_([w()],S.prototype,"target",2);_([w()],S.prototype,"rel",2);_([w()],S.prototype,"download",2);_([w({attribute:"formaction"})],S.prototype,"formAction",2);_([w({attribute:"formenctype"})],S.prototype,"formEnctype",2);_([w({attribute:"formmethod"})],S.prototype,"formMethod",2);_([w({attribute:"formnovalidate",type:Boolean})],S.prototype,"formNoValidate",2);_([w({attribute:"formtarget"})],S.prototype,"formTarget",2);_([w()],S.prototype,"iconTag",2);_([Q("disabled",{waitUntilFirstUpdate:!0})],S.prototype,"handleDisabledChange",1);_([Q("href")],S.prototype,"handleHrefChange",1);_([Q("loading",{waitUntilFirstUpdate:!0})],S.prototype,"handleLoadingChange",1);S=_([G("wa-button")],S);S.disableWarning?.("change-in-update");var Ki=class extends S{constructor(){super(...arguments);this.appearance="outlined";this.expanded=void 0;this.pressed=void 0;this.busy=!1}static{this.properties={expanded:{type:Boolean,reflect:!0},pressed:{type:Boolean,reflect:!0},busy:{type:Boolean,reflect:!0}}}updated(t){super.updated(t),this.expanded===void 0?this.button.removeAttribute("aria-expanded"):this.button.setAttribute("aria-expanded",String(this.expanded)),this.pressed===void 0?this.button.removeAttribute("aria-pressed"):this.button.setAttribute("aria-pressed",String(this.pressed)),this.busy?this.button.setAttribute("aria-busy","true"):this.button.removeAttribute("aria-busy")}render(){return o`
      ${super.render()}
      ${this.busy?o`<svg class="busy-outline" aria-hidden="true">
              <rect pathLength="100"></rect>
            </svg>`:p}
    `}static get styles(){return[S.styles,k`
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
      `]}};customElements.define("axis-button",Ki);var Xi=class extends HTMLElement{constructor(){super(...arguments);this.confirms="";this.root=null;this.cancelOnEscape=t=>{let i=this.querySelector("[data-cancel]");t.key!=="Escape"||!i||i.hasAttribute("disabled")||(t.preventDefault(),t.stopPropagation(),i.click())}}connectedCallback(){this.root=this.getRootNode(),this.addEventListener("keydown",this.cancelOnEscape),this.focus()}disconnectedCallback(){this.removeEventListener("keydown",this.cancelOnEscape);let{root:t,confirms:i}=this;requestAnimationFrame(()=>{!t||t.activeElement||t.querySelector(`[data-confirms="${CSS.escape(i)}"]`)?.focus()})}};customElements.define("axis-confirmation",Xi);function on(a){let e=a.details??p,t=`${a.id.replaceAll(/\W+/g,"-")}-details`;return o`<axis-confirmation
    class="group"
    role="group"
    tabindex="-1"
    aria-label=${a.question}
    aria-describedby=${e===p?p:t}
    .confirms=${a.id}
  >
    <p>${a.question}</p>
    ${e===p?p:o`<div class="stack" id=${t}>${e}</div>`}
    <div class="actions">
      <axis-button
        variant=${a.variant??"brand"}
        .busy=${a.busy??!1}
        ?disabled=${a.disabled||a.busy}
        @click=${a.onConfirm}
        >${a.confirm}</axis-button
      >
      <axis-button
        data-cancel
        ?disabled=${a.busy}
        @click=${a.onCancel}
        >${a.cancel??"Cancel"}</axis-button
      >
    </div>
  </axis-confirmation>`}function pe(a,e){return e?o`<p class=${a} role=${a==="error"?"alert":"status"}>
    ${e}
  </p>`:p}function Ht(...a){return a.filter(Boolean).join(" \xB7 ")}function ln(a){return a==="present_unverified"?"present, not verified":a==="not_detected"?"not detected":"unknown"}function cn(a){return o`
    <axis-dialog
      class="server-settings-group"
      .eventContext=${a}
      .dialogClass=${"server-settings-group-dialog"}
      .heading=${a.state.group??"Server settings"}
      .closeDisabled=${a.state.pending}
      @axis-close=${a.closeServerSettingsGroup}
      @axis-cancel=${a.closeServerSettingsGroup}
      .content=${a.state.group?Nr(a):p}
    ></axis-dialog>
  `}function dn(a){return o`
    ${pe("error",!a.state.group&&a.state.error)}
    ${pe("status",a.state.loading&&"Reading server settings\u2026")}
    <axis-button-list
      .eventContext=${a}
      .label=${"Server settings"}
      .items=${E(["Discovery network interfaces","ACAP packages","Firmware images","Online firmware checks","Saved device-view data"],e=>e).map(e=>o`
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
  `}function Nr(a){let e=a.state.settings;return o`
    ${pe("error",a.state.error)}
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
                      <fieldset ?disabled=${a.state.pending}>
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
                                <span class="meta">
                                  ·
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
                        Files are scanned automatically; updates always require
                        confirmation.
                      </p>
                      <div class="field-action">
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
                      </div>
                      ${a.state.folderBrowserOpen?o`
                              <section
                                class="group"
                                aria-label="Browse server folders"
                              >
                                <h4>Browse server folders</h4>
                                ${a.state.folderBrowser?o`<p>Current folder: ${a.state.folderBrowser.path}</p>`:p}
                                ${a.state.folderBrowserPending?o`<p role="status">Reading folders…</p>`:p}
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
                                <axis-button-list
                                  .eventContext=${a}
                                  .label=${"Folders"}
                                  .items=${E(a.state.folderBrowser?.directories??[],t=>t.name).map(t=>o`<li>
                                        <axis-button
                                          type="button"
                                          ?disabled=${a.state.folderBrowserPending}
                                          @click=${()=>a.browseFolders(t.path)}
                                          >Open ${t.name}</axis-button
                                        >
                                      </li>`)}
                                ></axis-button-list>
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
                              <div class="actions">
                                <axis-button
                                  type="button"
                                  ?disabled=${a.state.pending}
                                  @click=${()=>a.loadAcapCatalog(!0)}
                                  >Scan ACAP folder</axis-button
                                >
                              </div>
                              ${a.state.catalogError?o`<p class="error" role="alert">${a.state.catalogError}</p>`:p}
                              ${a.state.catalog?.errors.map(t=>o`<p class="error" role="alert">${t.filename}: ${t.message}</p>`)}
                              ${a.state.catalog?o`<p>
                                        ${a.state.catalog.packages.length}
                                        ${a.state.catalog.packages.length===1?"package":"packages"}
                                        found.
                                      </p>
                                      <ul
                                        class="group-list"
                                        role="list"
                                        aria-label="Packages"
                                      >
                                        ${a.state.catalog.packages.map(t=>o`<li class="group row-text">
                                              <span
                                                >${t.friendly_name||t.name||t.filename}</span
                                              >
                                              <span class="meta"
                                                >${Ht(`Version ${t.version||"unknown"}`,t.name,t.vendor,t.vendor_id&&`vendor ID ${t.vendor_id}`)}</span
                                              >
                                              <span class="meta"
                                                >${Ht(t.architecture,t.sdk&&`SDK ${t.sdk}`,t.os_ranges.length>0&&`AXIS OS ${t.os_ranges.map(([i,s])=>`${i||"?"}\u2013${s||"?"}`).join(", ")}`,`${t.size} bytes`,`signature ${ln(t.signature)}`)}</span
                                              >
                                            </li>`)}
                                      </ul>
                                      <p class="meta">
                                        The device verifies the signature,
                                        vendor ID and other requirements.
                                      </p>`:p}
                            `:p}
                      ${a.state.group==="Firmware images"&&e.firmware_folder?o`
                              <p>Catalog for ${e.firmware_folder}</p>
                              <p>
                                Matches and image metadata are unverified. The
                                device must validate the firmware.
                              </p>
                              <div class="actions">
                                <axis-button
                                  type="button"
                                  ?disabled=${a.state.pending}
                                  @click=${()=>a.loadFirmwareCatalog(!0)}
                                  >Scan firmware folder</axis-button
                                >
                              </div>
                              ${a.state.firmwareCatalogError?o`<p class="error" role="alert">${a.state.firmwareCatalogError}</p>`:p}
                              ${a.state.firmwareCatalog?.errors.map(t=>o`<p class="error" role="alert">${t.filename}: ${t.message}</p>`)}
                              ${a.state.firmwareCatalog?o`<p>
                                        ${a.state.firmwareCatalog.images.length}
                                        ${a.state.firmwareCatalog.images.length===1?"image":"images"}
                                        found.
                                      </p>
                                      <ul
                                        class="group-list"
                                        role="list"
                                        aria-label="Images"
                                      >
                                        ${a.state.firmwareCatalog.images.map(t=>o`<li class="group row-text">
                                              <span>${t.filename}</span>
                                              <span class="meta"
                                                >${Ht(`Version ${t.version||"unknown"}`,`metadata from ${t.source}`,"signature not verified")}</span
                                              >
                                            </li>`)}
                                      </ul>`:p}
                            `:p}
                    `:p}
              ${a.state.group==="Saved device-view data"?o`
                      <p>
                        Clear persisted view data for all devices. This does not
                        remove saved devices, credentials, or ACAP package
                        files. Views already open may keep their in-memory
                        content.
                      </p>
                      ${a.state.cacheClearSucceeded?o`<p role="status">
                              Saved device-view data has been cleared.
                            </p>`:p}
                      <div class="actions">
                        <axis-button
                          data-confirms="cache"
                          type="button"
                          variant="danger"
                          ?disabled=${a.state.pending||a.state.cacheClearConfirming}
                          @click=${()=>a.update({cacheClearSucceeded:!1,error:"",cacheClearConfirming:!0})}
                          >Clear cached data</axis-button
                        >
                      </div>
                      ${a.state.cacheClearConfirming?on({id:"cache",question:"Clear all saved device-view data?",details:o`<p>This cannot be undone.</p>`,confirm:"Confirm clear cached data",variant:"danger",busy:a.state.pending,onConfirm:()=>{a.clearCachedData()},onCancel:()=>a.update({cacheClearConfirming:!1})}):p}
                    `:p}
              ${a.state.group!=="Saved device-view data"?o`<div class="actions">
                      <axis-button
                        type="submit"
                        variant="brand"
                        .busy=${a.state.pending}
                        ?disabled=${a.state.pending||a.state.folderBrowserOpen}
                        >Save settings</axis-button
                      >
                      <axis-button
                        type="button"
                        ?disabled=${a.state.pending}
                        @click=${a.closeServerSettingsGroup}
                        >Cancel</axis-button
                      >
                    </div>`:p}
            </form>
          `:p}
  `}function Ne(a){if(!a||typeof a!="object"||!("status"in a)||!("versions"in a)||!Array.isArray(a.versions)||!a.versions.every(t=>typeof t=="string")||!a.status||typeof a.status!="object")return!1;let e=a.status;return typeof e.active_firmware_version=="string"&&(e.active_firmware_part===null||typeof e.active_firmware_part=="string")&&["inactive_firmware_version","pending_commit","last_upgrade_at"].every(t=>e[t]===null||typeof e[t]=="string")&&(e.is_committed===null||typeof e.is_committed=="boolean")&&(e.time_to_rollback===null||typeof e.time_to_rollback=="number")}var Bt=class{constructor(e){this.context=e;this.firmwareActionRequest=new $;this.start=async(e,t)=>{let i="firmware_management",{host:s}=this.context;if(await s.showView(e,"Interfaces"),s.state.selected!==e||s.state.deviceView!=="Interfaces")return;await this.context.show(e,i,!0);let{state:n,views:r}=this.context,c=r.data(e).interfaceResults?.get(i);s.state.selected!==e||!n.detailsOpen||n.selected!==i||r.resultStatus(e,i)!=="fresh"||!Ne(c)||(t==="upgrade"?c.status.is_committed!==!1&&this.openUpgrade():c.status.active_firmware_part===null?this.context.update({firmwareMessage:"Factory default needs the firmware management API, which this device does not offer.",firmwareFailed:!0}):this.context.update({firmwareConfirm:t,firmwareMessage:""}))};this.openUpgrade=()=>{this.context.update({firmwareUpgradeOpen:!0,firmwareConfirm:null,firmwareMessage:"",firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDowngrade:!1,firmwareOptionsOpen:!1,firmwareDragging:!1})};this.chooseImage=e=>{if(this.context.state.firmwarePending)return;let t=e.comparison==="older";this.context.update({firmwareImage:e.image,firmwareFile:null,firmwareFileError:"",firmwareDowngrade:t,...t?{firmwareMode:"hard"}:this.context.state.firmwareDowngrade?{firmwareMode:"none"}:{}})};this.closeUpgrade=()=>{this.context.state.firmwarePending||(this.context.update({firmwareUpgradeOpen:!1,firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareDragging:!1}),this.context.host.updateComplete().then(()=>this.context.host.root().querySelector(".firmware-upgrade-trigger")?.focus()))};this.write=async e=>{let t=this.context.state.firmwareConfirm,i=this.context.views.data(e).interfaceResults?.get("firmware_management");if(!t||this.context.state.firmwarePending||!Ne(i)||t==="upgrade"&&i.status.is_committed===!1||this.context.views.resultStatus(e,"firmware_management")!=="fresh")return;let s={active_firmware_version:i.status.active_firmware_version,active_firmware_part:i.status.active_firmware_part,inactive_firmware_version:i.status.inactive_firmware_version,is_committed:i.status.is_committed,pending_commit:i.status.pending_commit,last_upgrade_at:i.status.last_upgrade_at},n=this.context.state.firmwareFile,r=this.context.state.firmwareImage,c=this.firmwareActionRequest.watch();if(t==="upgrade"&&(!r&&(!n||!n.name.toLowerCase().endsWith(".bin")||!n.size||n.size>1024*1024*1024)||!/^(default|never|[0-9]+)$/.test(this.context.state.firmwareRollback))){this.context.update({firmwareFileError:"Choose a non-empty .bin file up to 1 GiB and a valid rollback value."});return}this.context.update({firmwarePending:!0,firmwareMessage:""});try{if(t==="upgrade"&&(n||r)){let l={previous:s,factory_default_mode:this.context.state.firmwareMode,auto_commit:this.context.state.firmwareCommit,auto_rollback:this.context.state.firmwareRollback};r?await this.context.connection.upgradeCatalogFirmware(e,r,l):n&&await this.context.connection.upgradeFirmware(e,n,l)}else t!=="upgrade"&&await Ga(this.context.connection,e,t,s,this.context.state.firmwareMode==="hard"?"hard":"soft");c()&&this.context.update({firmwareMessage:"Firmware operation requested. Check the device status after it reconnects.",firmwareFailed:!1})}catch(l){c()&&this.context.update({firmwareMessage:l.message,firmwareFailed:!0})}finally{this.context.host.invalidate(e,!0),this.context.views.invalidateResult(e,"firmware_management"),this.context.update({firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwarePending:!1,firmwareUpgradeOpen:!1,firmwareDragging:!1}),await this.context.read(e,"firmware_management"),t==="upgrade"&&this.context.host.updateComplete().then(()=>this.context.host.root().querySelector(".firmware-upgrade-trigger")?.focus())}}}discard(){return this.firmwareActionRequest.cancel(),{firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMessage:""}}selectFile(e){if(!e||e.length===0||this.context.state.firmwarePending)return;let t=e[0];if(e.length!==1||!t.name.toLowerCase().endsWith(".bin")||t.size===0||t.size>1024*1024*1024){this.context.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Choose one non-empty .bin file up to 1024 MB (1 GiB)."});return}this.context.update({firmwareFile:t,firmwareImage:null,firmwareFileError:"",firmwareDowngrade:!1,...this.context.state.firmwareDowngrade?{firmwareMode:"none"}:{}})}};function Yi(a){if(!a||typeof a!="object"||!("0"in a))return null;let e=a[0];return!e||typeof e!="object"||!("enabled"in e)||!("friendly_name"in e)||typeof e.enabled!="boolean"||typeof e.friendly_name!="string"?null:{enabled:e.enabled,friendly_name:e.friendly_name}}var jt=class{constructor(e){this.context=e;this.mdnsScanRequest=new $;this.cancel=()=>{let e=this.context.state.mdnsEdit,t=e&&e.values.enabled!==e.previous.enabled?"enabled":"friendly_name";this.context.update({mdnsEdit:null,mdnsMessage:""}),this.context.host.updateComplete().then(()=>this.context.host.root().querySelector(`[data-mdns-field="${t}"]`)?.focus())}}discard(){return this.mdnsScanRequest.cancel(),{mdnsEdit:null,mdnsMessage:"",mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null}}change(e,t,i){let s=this.context.state.mdnsEdit?.serial===e?this.context.state.mdnsEdit:null,n=s?.previous??{...t},r={...s?.values??n,[i.field]:i.value};this.context.update({mdnsEdit:r.enabled===n.enabled&&r.friendly_name===n.friendly_name?null:{serial:e,previous:n,values:r,conflict:!1},mdnsMessage:""})}async save(e){let t=this.context.state.mdnsEdit,i="device_configuration.mdnssd";if(!(!t||t.conflict||t.values[e]===t.previous[e]||this.context.state.mdnsPending)){if(this.context.views.resultStatus(t.serial,i)!=="fresh"){this.context.update({mdnsMessage:"Refresh mDNS-SD settings before saving.",mdnsFailed:!0});return}this.context.update({mdnsPending:!0,mdnsMessage:""});try{await Qa(this.context.connection,t.serial,e,t.previous,t.values[e]),this.context.state.mdnsEdit===t&&this.context.update({mdnsMessage:"mDNS-SD change accepted.",mdnsFailed:!1})}catch(s){this.context.state.mdnsEdit===t&&this.context.update({mdnsMessage:s.message,mdnsFailed:!0})}finally{if(this.context.views.invalidateResult(t.serial,i),await this.context.read(t.serial,i),this.context.state.mdnsEdit===t){let s=e==="enabled"?"friendly_name":"enabled",n=t.values[s]!==t.previous[s],r=Yi(this.context.views.data(t.serial).interfaceResults?.get(i));n?r&&this.context.views.resultStatus(t.serial,i)==="fresh"&&r[s]===t.previous[s]?this.context.update({mdnsEdit:{serial:t.serial,previous:{...r},values:{...r,[s]:t.values[s]},conflict:!1}}):this.context.update({mdnsEdit:{...t,values:r?{...r,[s]:t.values[s]}:t.values,conflict:!0},mdnsMessage:`${this.context.state.mdnsFailed?`${this.context.state.mdnsMessage} `:""}Another unsaved change needs review. Discard it and review the current settings before editing again.`,mdnsFailed:!0}):this.context.update({mdnsEdit:null})}this.context.update({mdnsPending:!1})}}}async scan(e){let t=Number(this.context.state.mdnsScanSeconds);if(this.context.state.mdnsScanPending||!this.context.state.mdnsScanConfirming||!/^\d+$/.test(this.context.state.mdnsScanSeconds)||!Number.isInteger(t)||t<1||t>15)return;let i=this.context.state.mdnsScanServices.split(",").map(n=>n.trim()).filter(Boolean),s=this.mdnsScanRequest.start();this.context.update({mdnsScanPending:!0,mdnsScanSerial:e,mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null});try{let n=await Wa(this.context.connection,e,i,t);s()&&this.context.update({mdnsScanResults:n})}catch(n){s()&&this.context.update({mdnsScanError:n.message})}finally{this.context.update({mdnsScanPending:!1,mdnsScanSerial:null})}}};function He(a){return String(Number(a.toFixed(2)))}var Wt=class{constructor(e){this.context=e}discard(){return{pirEdit:null,pirMessage:""}}edit(e,t,i){this.context.update({pirEdit:{serial:e,id:t,previous:i,value:He(i)},pirMessage:""}),this.context.host.updateComplete().then(()=>this.context.host.root().querySelector("[data-pir-slider]")?.focus())}cancel(){let e=this.context.state.pirEdit?.id;this.context.update({pirEdit:null,pirMessage:""}),T(this.context.host.updateComplete(),()=>this.context.host.root(),{selector:"[data-pir-edit]",attribute:"data-pir-edit",value:e})}change(e,t=!1){let i=this.context.state.pirEdit;i&&this.context.update({pirEdit:{...i,value:e},pirMessage:t?"Sensitivity rounded to two decimal places.":"",pirFailed:!1})}async save(){let e=this.context.state.pirEdit;if(!e||this.context.state.pirPending)return;let t=Number(e.value);if(!e.value.trim()||!Number.isFinite(t)||t<0||t>1){this.context.update({pirMessage:"Enter a sensitivity from 0 to 1.",pirFailed:!0});return}if(this.context.views.resultStatus(e.serial,"pir_sensor_configuration")!=="fresh"){this.context.update({pirMessage:"Refresh the sensor before saving.",pirFailed:!0});return}this.context.update({pirPending:!0,pirMessage:""});try{await Za(this.context.connection,e.serial,Number(e.id),e.previous,t),this.context.state.pirEdit===e&&this.context.update({pirEdit:null,pirMessage:"Sensitivity change accepted. The device may round the value.",pirFailed:!1})}catch(i){this.context.state.pirEdit===e&&this.context.update({pirEdit:null,pirMessage:i.message,pirFailed:!0})}finally{this.context.views.invalidateResult(e.serial,"pir_sensor_configuration"),await this.context.read(e.serial,"pir_sensor_configuration"),this.context.update({pirPending:!1})}}};var Ji="siren_and_light",Zi={pattern:"",intensity:"",duration:"",priority:""},N=a=>!!a&&typeof a=="object"&&!Array.isArray(a),Be=a=>typeof a=="number"&&Number.isFinite(a)?a:null,Hr=a=>Array.isArray(a)?a.filter(e=>Be(e)!==null):[];function Gi(a){return N(a)?{possible:Hr(a.possible),default:Be(a.default)}:{possible:[],default:null}}function pn(a){if(!N(a)||!N(a.capabilities)||!N(a.profiles)||!Array.isArray(a.status))return null;let{capabilities:e}=a,t=String(e.poe_class??""),i=N(e.patterns)?e.patterns:{},s=(Array.isArray(i.siren)?i.siren:[]).filter(N).filter(c=>typeof c.name=="string").map(c=>{let l=N(c.intensity)?Gi(c.intensity[t]):Gi(null),d=Gi(c.priority);return{name:c.name,intensities:l.possible,defaultIntensity:l.default,priorities:d.possible,defaultPriority:d.default}}),n=Object.entries(a.profiles).filter(([,c])=>N(c)).map(([c,l])=>{let d=l;return{name:c,description:typeof d.description=="string"?d.description:"",functions:N(d.signals)?Object.keys(d.signals):[]}}),r=a.status.filter(N).flatMap(c=>{let l=N(c.signal)?c.signal:{};return typeof c.function!="string"||typeof c.id!="number"&&typeof c.id!="string"||typeof l.pattern!="string"?[]:[{function:c.function,id:c.id,pattern:l.pattern,intensity:Be(l.intensity),priority:Be(l.priority),durationLeft:Be(c.duration_left),profile:typeof c.profile=="string"?c.profile:null}]});return{patterns:s,profiles:n,status:r}}function Br(a){return a.pattern?a.duration.trim()&&!/^\d+$/.test(a.duration.trim())?"Enter the duration as whole seconds, or leave it empty.":{pattern:a.pattern,...a.intensity?{intensity:Number(a.intensity)}:{},...a.duration.trim()?{duration:Number(a.duration.trim())}:{},...a.priority?{priority:Number(a.priority)}:{}}:"Choose a pattern."}var Kt=class{constructor(e){this.context=e;this.start=e=>{let t=Br(this.context.state.sirenDraft);return typeof t=="string"?(this.context.update({sirenMessage:t,sirenFailed:!0}),Promise.resolve()):this.write(e,"Started",()=>Ei(this.context.connection,e,t))};this.startProfile=(e,t)=>this.write(e,`Started profile ${t}`,()=>Ei(this.context.connection,e,{profile:t}));this.stop=(e,t,i)=>this.write(e,i,()=>Ka(this.context.connection,e,t))}discard(){return{sirenDraft:Zi,sirenMessage:"",sirenFailed:!1}}change(e,t){let i={...this.context.state.sirenDraft,[e]:t};e==="pattern"&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenDraft:i,sirenMessage:"",sirenFailed:!1})}async write(e,t,i){if(!this.context.state.sirenPending){if(this.context.views.resultStatus(e,Ji)!=="fresh"){this.context.update({sirenMessage:"Refresh the status before starting or stopping.",sirenFailed:!0});return}this.context.update({sirenPending:!0,sirenMessage:""});try{await i(),this.context.update({sirenMessage:`${t}.`,sirenFailed:!1})}catch(s){this.context.update({sirenMessage:s.message,sirenFailed:!0})}finally{this.context.views.invalidateResult(e,Ji),await this.context.read(e,Ji),this.context.update({sirenPending:!1})}}}};var Qi="device_configuration.siren_and_light",Yt={name:"",description:"",resumeOnStartup:!1},je={profile:"",function:"",pattern:"",intensity:"",priority:""},ea={function:"",pattern:"",intensity:"",priority:"",duration:""},H=a=>!!a&&typeof a=="object"&&!Array.isArray(a),te=a=>typeof a=="number"&&Number.isFinite(a)?a:null,un=a=>Array.isArray(a)?a.filter(e=>te(e)!==null):[],J=a=>typeof a=="string"?a:null,Xt=a=>H(a)?Object.values(a).filter(H):[];function jr(a,e){let t=e&&Array.isArray(a.intensities_limited);return{name:a.name,intensities:un(t?a.intensities_limited:a.intensities),defaultIntensity:te(t?a.default_intensity_limited:a.default_intensity),priorities:un(a.priorities),defaultPriority:te(a.default_priority)}}function Wr(a){let e=J(a.id),t=J(a.pattern);return e===null||t===null?[]:[{id:e,pattern:t,beamShape:J(a.beam_shape),intensity:te(a.intensity),priority:te(a.priority),durationLeft:te(a.duration_left),profile:J(a.profile)}]}function hn(a){let e=H(a)?a[0]:null;if(!H(e)||!H(e.functions)||!H(e.profiles))return null;let t=Xt(e.functions).filter(n=>typeof n.name=="string").map(n=>{let r=![void 0,null,"FULL"].includes(n.power_mode),c=H(n.beam_shape)?n.beam_shape:null;return{name:n.name,functionClass:J(n.function_class)??"",limitedPower:r,healthCheck:n.health_check_supported===!0,beamShape:c?{current:J(c.default),shapes:Array.isArray(c.shapes)?c.shapes.filter(l=>typeof l=="string"):[]}:null,patterns:Xt(n.patterns).filter(l=>typeof l.name=="string").map(l=>jr(l,r)),tasks:Xt(n.tasks).flatMap(Wr)}}),i=Xt(e.profiles).filter(n=>typeof n.name=="string").map(n=>({name:n.name,description:J(n.description)??"",functions:Object.entries(H(n.functions)?n.functions:{}).map(([r,c])=>{let l=H(c)?c:{};return{function:r,pattern:J(l.pattern)??"",intensity:te(l.intensity),priority:te(l.priority),beamShape:J(l.beam_shape_override)}}),resumeOnStartup:n.resume_on_startup===!0})),s=H(e.maintenance_mode)?e.maintenance_mode:{};return{functions:t,profiles:i,maintenance:{supported:s.supported===!0,running:s.running===!0}}}function Kr(a){if(!a.function||!a.pattern)return"Choose a function and pattern.";let e=a.duration.trim();if(e&&!/^[1-9]\d*$/.test(e))return"Enter the duration as whole seconds, or leave it empty.";let t={...a.intensity?{intensity:Number(a.intensity)}:{},...a.priority?{priority:Number(a.priority)}:{},...e?{duration:{unit:"SECONDS",value:Number(e)}}:{}};return{action:"start-pattern",function:a.function,pattern:a.pattern,...Object.keys(t).length?{settings:t}:{}}}function Xr(a){let e=a.name.trim();if(!e)return"Enter a profile name.";let t=a.description.trim();return{action:"add-profile",profile:e,...t?{description:t}:{},resume_on_startup:a.resumeOnStartup}}function Yr(a){if(!a.function||!a.pattern)return"Choose a function and pattern.";let e={...a.intensity?{intensity:Number(a.intensity)}:{},...a.priority?{priority:Number(a.priority)}:{}};return{action:"add-profile-function",profile:a.profile,function:a.function,pattern:a.pattern,...Object.keys(e).length?{settings:e}:{}}}function Jr(a,e){return H(e)&&"healthy"in e?e.healthy?`${a}: healthy.`:`${a}: the function reports a problem.`:`${a}.`}var Jt=class{constructor(e){this.context=e;this.addProfile=async e=>{let t=this.context.state.sirenConfigProfileDraft,i=Xr(t);if(typeof i=="string"){this.context.update({sirenConfigMessage:i,sirenConfigFailed:!0});return}await this.send(e,i,`Added profile ${t.name.trim()}`),this.context.state.sirenConfigFailed||this.context.update({sirenConfigProfileDraft:Yt})};this.addProfileFunction=async e=>{let t=this.context.state.sirenConfigFunctionDraft,i=Yr(t);if(typeof i=="string"){this.context.update({sirenConfigMessage:i,sirenConfigFailed:!0});return}await this.send(e,i,`Added ${t.function} to profile ${t.profile}`),this.context.state.sirenConfigFailed||this.context.update({sirenConfigFunctionDraft:je})};this.start=e=>{let t=Kr(this.context.state.sirenConfigDraft);return typeof t=="string"?(this.context.update({sirenConfigMessage:t,sirenConfigFailed:!0}),Promise.resolve()):this.send(e,t,"Started")};this.send=async(e,t,i)=>{if(!this.context.state.sirenConfigPending){if(this.context.views.resultStatus(e,Qi)!=="fresh"){this.context.update({sirenConfigMessage:"Refresh the configuration before changing it.",sirenConfigFailed:!0});return}this.context.update({sirenConfigPending:!0,sirenConfigMessage:""});try{let s=await Xa(this.context.connection,e,t);this.context.update({sirenConfigMessage:Jr(i,s),sirenConfigFailed:!1})}catch(s){this.context.update({sirenConfigMessage:s.message,sirenConfigFailed:!0})}finally{this.context.views.invalidateResult(e,Qi),await this.context.read(e,Qi),this.context.update({sirenConfigPending:!1,sirenConfigSetting:null,sirenConfigRemoving:null})}}}}discard(){return{sirenConfigDraft:ea,sirenConfigSetting:null,sirenConfigProfileDraft:Yt,sirenConfigFunctionDraft:je,sirenConfigRemoving:null,sirenConfigMessage:"",sirenConfigFailed:!1}}change(e,t){let i={...this.context.state.sirenConfigDraft,[e]:t};e==="function"&&Object.assign(i,{pattern:""}),(e==="function"||e==="pattern")&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenConfigDraft:i,sirenConfigMessage:"",sirenConfigFailed:!1})}edit(e,t){this.context.update({sirenConfigSetting:{key:e,value:t},sirenConfigMessage:"",sirenConfigFailed:!1})}value(e,t){let i=this.context.state.sirenConfigSetting;return i?.key===e?i.value:t}changeProfile(e,t){this.context.update({sirenConfigProfileDraft:{...this.context.state.sirenConfigProfileDraft,[e]:t},sirenConfigMessage:"",sirenConfigFailed:!1})}openFunctionForm(e){this.context.update({sirenConfigFunctionDraft:{...je,profile:e},sirenConfigMessage:"",sirenConfigFailed:!1})}changeFunction(e,t){let i={...this.context.state.sirenConfigFunctionDraft,[e]:t};e==="function"&&Object.assign(i,{pattern:""}),(e==="function"||e==="pattern")&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenConfigFunctionDraft:i,sirenConfigMessage:"",sirenConfigFailed:!1})}confirmRemove(e){this.context.update({sirenConfigRemoving:e,sirenConfigMessage:"",sirenConfigFailed:!1})}};var We=[{key:"direction",label:"Direction",options:["input","output"]},{key:"usage",label:"Usage"},{key:"input_name",label:"Input name"},{key:"input_trigger",label:"Input trigger condition",options:["open","closed"]},{key:"output_name",label:"Output name"},{key:"output_active",label:"Active output condition",options:["open","closed"]},{key:"output_button",label:"Output button",options:["none","pulse","actinact"]},{key:"output_delay_time",label:"Output delay (seconds)",integer:!0},{key:"output_mode",label:"Output mode",options:["monostable","bistable"]},{key:"output_pulse_time",label:"Output pulse time",integer:!0}],ta=[{key:"name",label:"Name"},{key:"usage",label:"Usage"},{key:"direction",label:"Direction",options:["input","output"]},{key:"normal_state",label:"Normal circuit state",options:["open","closed"]}];function Zt(a){return Object.fromEntries(Object.entries(a.values).filter(([e,t])=>t!==a.previous[e]))}function ia(a){return Object.entries(Zt(a)).every(([e,t])=>{let i=(a.managedPrevious?ta:We).find(s=>s.key===e);return!!i&&Object.hasOwn(a.previous,e)&&(a.configurable||e!=="direction"&&(a.managedPrevious||e!=="usage"))&&(!i.options||i.options.includes(t))&&(!("integer"in i)||!i.integer||/^-?\d+$/.test(t))})}var Gt=class{constructor(e){this.context=e;this.portActionRequest=new $}discard(){return this.portActionRequest.cancel(),{portEdit:null,portMessage:""}}edit(e,t,i,s,n){this.context.update({portEdit:{serial:e,id:t,configurable:i,previous:{...s},values:{...s},managedPrevious:n},portMessage:""}),this.context.host.updateComplete().then(()=>this.context.host.root().querySelector("[data-port-field]")?.focus())}cancel(){let e=this.context.state.portEdit?.id;this.context.update({portEdit:null,portMessage:""}),T(this.context.host.updateComplete(),()=>this.context.host.root(),{selector:"[data-port-edit]",attribute:"data-port-edit",value:e})}change(e,t){let i=this.context.state.portEdit;i&&this.context.update({portEdit:{...i,values:{...i.values,[e]:t}},portMessage:"",portFailed:!1})}async save(){let e=this.context.state.portEdit;if(!e||this.context.state.portPending)return;let t=Zt(e);if(!Object.keys(t).length||!ia(e)){this.context.update({portMessage:"Enter valid port settings.",portFailed:!0});return}let i=e.managedPrevious?"io_port_management":"port_cgi";if(this.context.views.resultStatus(e.serial,i)!=="fresh"){this.context.update({portMessage:"Refresh the port before saving.",portFailed:!0});return}this.context.update({portPending:!0,portMessage:""});try{e.managedPrevious?await Pi(this.context.connection,e.serial,e.id,e.managedPrevious,t):await es(this.context.connection,e.serial,e.id,e.previous,e.configurable,t),this.context.state.portEdit===e&&this.context.update({portEdit:null,portMessage:"Port configuration change accepted.",portFailed:!1})}catch(s){this.context.state.portEdit===e&&this.context.update({portEdit:null,portMessage:s.message,portFailed:!0})}finally{this.context.views.invalidateResult(e.serial,i),await this.context.read(e.serial,i),this.context.update({portPending:!1})}}async toggle(e,t,i){if(this.context.state.portPending||this.context.state.portEdit||this.context.views.resultStatus(e,"port_cgi")!=="fresh"||this.context.views.data(e).portStates?.[t]!==i)return;let s=this.portActionRequest.start();this.context.update({portPending:!0,portMessage:""});try{await is(this.context.connection,e,t,i),s()&&this.context.update({portMessage:"Output change accepted.",portFailed:!1})}catch(n){s()&&this.context.update({portMessage:n.message,portFailed:!0})}finally{this.context.views.invalidateResult(e,"port_cgi"),await this.context.read(e,"port_cgi"),this.context.update({portPending:!1})}}async toggleManaged(e,t,i){if(this.context.state.portPending||this.context.state.portEdit||this.context.views.resultStatus(e,"io_port_management")!=="fresh"||i.readonly||i.direction!=="output"||!["open","closed"].includes(i.state)||!["open","closed"].includes(i.normal_state))return;let s=this.portActionRequest.start();this.context.update({portPending:!0,portMessage:""});try{await Pi(this.context.connection,e,t,i,{state:i.state==="open"?"closed":"open"}),s()&&this.context.update({portMessage:"Output change accepted.",portFailed:!1})}catch(n){s()&&this.context.update({portMessage:n.message,portFailed:!0})}finally{this.context.views.invalidateResult(e,"io_port_management"),await this.context.read(e,"io_port_management"),this.context.update({portPending:!1})}}};function ei(a){return a==="applications"?"Applications":a==="api_discovery"?"APIs":a==="basic_device_info"?"Health":null}function ie(a){return a==="mdnssd"?"mDNS-SD":a==="basic-device-info"?"Basic Device Info":a.split(/[-_.]+/).filter(Boolean).map(e=>e.charAt(0).toUpperCase()+e.slice(1)).join(" ")||a}function Ke(a,e){if(a==="basic_device_info")return{title:"Basic Device Info",description:"Device information",source:"CGI"};if(a==="device_configuration.basic_device_info")return{title:"Basic Device Info configuration",description:"Anonymous access (read-only)",source:"Device Configuration"};if(a==="device_configuration.mdnssd")return{title:"mDNS-SD",source:"Device Configuration"};if(a==="device_configuration.siren_and_light")return{title:"Siren and light configuration",source:"Device Configuration"};if(a==="device_configuration")return{title:"Device Configuration APIs"};if(e||a.startsWith("device_configuration.")){let t=e||a.slice(21);return{title:ie(t)||a,source:"Device Configuration"}}return{title:a}}function fn(a){let e=Ke(a.name,a.configuration_api_id),t=a.configuration_api_id||a.api_id,i=a.api_version?`v${a.api_version}`:"",s=t?[t,i].filter(Boolean).join(" "):["No API reported",i].filter(Boolean).join(" \xB7 "),n=a.items===null||a.items===void 0?"items unknown":`${a.items} ${a.items===1?"item":"items"}`,r=a.name==="firmware_management"&&!a.supported?"Legacy upgrades available; modern firmware controls are not advertised.":[e.description,e.source,s,n].filter(Boolean).join(" \xB7 "),c=a.availability==="unknown",l=[];return c&&l.push({state:"unknown",text:a.discovery_error==="authentication"?"Availability unknown; authentication required":a.discovery_error==="permission"?"Availability unknown; discovery permission denied":"Availability unknown"}),l.push(a.initialized?{state:"yes",text:"Initialized"}:{state:"no",text:"Not initialized"},c?{state:"unknown",text:"Advertisement unknown"}:a.listed?{state:"yes",text:"Advertised"}:{state:"no",text:"Not advertised"},a.probe_attempted?a.probe_succeeded?{state:"yes",text:"Probe succeeded"}:{state:"failed",text:"Probe failed"}:{state:"no",text:"Not probed"}),{identity:r,facts:l}}var Qt=class{constructor(e,t,i,s=()=>[]){this.connection=e;this.views=t;this.host=i;this.firmwareMatches=s;this.configurationResourceRequest=new $;this.state={selected:null,detailsOpen:!1,eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,showDiscoveryApis:!0,showConfigurationApis:!0,configurationSearch:"",configurationRaw:!1,configurationApiRaw:!1,configurationResource:null,restartConfirming:!1,restartPending:!1,restartMessage:"",restartFailed:!1,mdnsEdit:null,mdnsPending:!1,mdnsMessage:"",mdnsFailed:!1,mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanPending:!1,mdnsScanSerial:null,mdnsScanError:"",mdnsScanResults:null,pirEdit:null,pirPending:!1,pirMessage:"",pirFailed:!1,portEdit:null,portPending:!1,portMessage:"",portFailed:!1,sirenDraft:Zi,sirenPending:!1,sirenMessage:"",sirenFailed:!1,sirenConfigDraft:ea,sirenConfigSetting:null,sirenConfigProfileDraft:Yt,sirenConfigFunctionDraft:je,sirenConfigRemoving:null,sirenConfigPending:!1,sirenConfigMessage:"",sirenConfigFailed:!1,firmwarePending:!1,firmwareConfirm:null,firmwareMessage:"",firmwareFailed:!1,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDowngrade:!1,firmwareOptionsOpen:!1};this.openEvent=e=>{this.update({eventTopic:e})};this.closeEvent=()=>{let e=this.state.eventTopic;this.update({eventTopic:null}),T(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-event-topic]",attribute:"data-event-topic",value:e,fallback:"axis-dialog.interface-details axis-button"})};this.openConfigurationApi=e=>{this.configurationResourceRequest.cancel(),this.update({configurationApi:e,configurationApiRaw:!1,configurationResource:null})};this.openConfigurationApiFromPage=e=>{this.openConfigurationApi(e),this.update({configurationApiPage:!0})};this.closeConfigurationApi=()=>{let e=this.state.configurationApi,t=this.state.configurationApiPage;this.configurationResourceRequest.cancel(),this.update({configurationApi:null,configurationApiPage:!1,configurationApiRaw:!1,configurationResource:null}),T(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-configuration-api]",attribute:"data-configuration-api",value:e,fallback:t?".api-source-filters input":"axis-dialog.interface-details axis-button"})};this.show=async(e,t,i=!1)=>{let s=ei(t);if(s){let c=s==="Applications"?this.host.openApplications(e):this.host.showView(e,s,i);return this.host.updateComplete().then(()=>this.host.root().querySelector(".device-views axis-button.active")?.focus()),c}let n=i||this.state.detailsOpen&&this.state.selected===t;this.host.state.selected=e,this.host.state.deviceView=this.host.state.deviceView==="APIs"?"APIs":"Interfaces",this.update({selected:t,detailsOpen:!0});let r=this.readKey(t);if(!(!n&&this.views.pending(e,r))){if(!n&&(this.views.data(e).interfaceResults?.has(t)||this.views.resultRefresh(e,t)?.error)){this.host.state.error="";return}this.host.state.error="",await this.read(e,t)}};this.close=()=>{let e=this.state.selected;this.hide(),T(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-interface]",attribute:"data-interface",value:e})};this.restart=async e=>{if(!(this.state.restartPending||!this.state.restartConfirming)){this.update({restartPending:!0,restartMessage:""}),this.host.state.loading=null;try{await Ya(this.connection,e.serial),this.update({restartMessage:"Restart requested.",restartFailed:!1})}catch(t){this.update({restartMessage:t.message,restartFailed:!0})}finally{this.host.invalidate(e.serial),this.update({selected:null,restartConfirming:!1,restartPending:!1})}}};A(this,["state"],()=>i.requestUpdate()),this.mdns=new jt(this),this.pir=new Wt(this),this.ports=new Gt(this),this.siren=new Kt(this),this.sirenConfig=new Jt(this),this.firmware=new Bt(this)}update(e){let t={};(e.detailsOpen===!1||"selected"in e&&e.selected!==this.state.selected)&&(this.configurationResourceRequest.cancel(),t={eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,configurationSearch:"",configurationRaw:!1,configurationApiRaw:!1,configurationResource:null,...this.mdns.discard(),...this.pir.discard(),...this.ports.discard(),...this.siren.discard(),...this.sirenConfig.discard(),...this.firmware.discard()}),this.state={...this.state,...t,...e},this.host.syncLoading()}readKey(e){return`interface:${e}`}hide(){this.update({detailsOpen:!1})}reset(){this.update({selected:null,detailsOpen:!1,restartConfirming:!1,restartMessage:""})}syncDialog(e){let t=!!(e&&this.state.detailsOpen&&this.state.selected&&(this.host.state.deviceView==="Interfaces"||this.host.state.deviceView==="APIs"));this.host.root().querySelector("axis-dialog.interface-details")?.syncOpen(t),this.host.root().querySelector("axis-dialog.event-instance-details")?.syncOpen(t&&this.state.selected==="event_instances"&&this.state.eventTopic!==null),this.host.root().querySelector("axis-dialog.configuration-api-details")?.syncOpen(!!(e&&this.state.configurationApi!==null&&(t&&this.state.selected==="device_configuration"||this.host.state.deviceView==="APIs"&&this.state.configurationApiPage))),this.host.root().querySelector("axis-dialog.firmware-upgrade")?.syncOpen(t&&this.state.selected==="firmware_management"&&this.state.firmwareUpgradeOpen)}refreshConfigurationCatalog(e){return this.read(e,"device_configuration")}async readConfigurationResource(e,t,i,s){let n=this.configurationResourceRequest.start();this.update({configurationResource:{kind:s,pending:!0}});try{let r=await ja(this.connection,e,t,i,s);n()&&this.update({configurationResource:{kind:s,pending:!1,result:r}})}catch(r){n()&&this.update({configurationResource:{kind:s,pending:!1,error:r.message}})}}async read(e,t){let i,s="";await this.views.read(e,this.readKey(t),async()=>{let n=t==="firmware_management"?await Ja(this.connection,e):await Ha(this.connection,e,t);if(t==="port_cgi"&&n!==null&&typeof n=="object"&&!Array.isArray(n)&&Object.values(n).some(r=>r!==null&&typeof r=="object"&&"direction"in r&&r.direction==="output"))try{let r=await ts(this.connection,e);if(r===null||typeof r!="object"||Array.isArray(r)||Object.values(r).some(c=>typeof c!="boolean"))throw new Error("Invalid output state response.");i=r}catch(r){s=r.message}else t==="port_cgi"&&(i={});return n},n=>{let r=new Map(this.views.data(e).interfaceResults);r.set(t,n),this.views.setData(e,{...this.views.data(e),interfaceResults:r,...t==="port_cgi"?{portStates:i,portStateError:s}:{}})},()=>this.host.exists(e))}};function Gr(a){if(!a.trim())return{};try{let e=JSON.parse(a);if(e&&typeof e=="object"&&!Array.isArray(e))return{params:e}}catch{}return"Parameters must be a JSON object, such as {}."}var ti=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.path="";this.method="getSupportedVersions";this.apiVersion="1.0";this.params="";this.pending=!1;this.error="";this.reply=null;this.request=new $;this.show=()=>{this.open=!0,this.error=""};this.close=e=>{e?.preventDefault(),this.reset(),this.host.updateComplete().then(()=>this.host.root().querySelector(".api-probe-trigger")?.focus())};A(this,["open","path","method","apiVersion","params","pending","error","reply"],()=>t.requestUpdate())}reset(){this.request.cancel(),this.open=!1,this.pending=!1,this.error="",this.reply=null}async send(e){let t=Gr(this.params);if(typeof t=="string"){this.error=t;return}let i=this.request.start();this.pending=!0,this.error="",this.reply=null;try{let s=await Ba(this.connection,e,{path:this.path.trim(),method:this.method.trim(),api_version:this.apiVersion.trim(),...t});i()&&(this.reply={value:s})}catch(s){i()&&(this.error=s.message)}finally{i()&&(this.pending=!1)}}};function mn(a,e,t,i){let s=n=>r=>{a[n]=r.currentTarget.value};return o`
    <axis-dialog
      class="api-probe"
      .eventContext=${i}
      .dialogClass=${"api-probe-dialog"}
      .heading=${"Probe an API"}
      .autofocusClose=${!0}
      @axis-close=${a.close}
      @axis-cancel=${n=>a.close(n.detail)}
      .content=${o`
        <p>
          Send one read to a VAPIX JSON API on this device with its saved login,
          and see the reply as the device sends it. Only methods whose names
          start with get are sent, so a probe never changes the device.
        </p>
        <form
          @submit=${n=>{n.preventDefault(),a.pending||a.send(e.serial)}}
          @keydown=${n=>{n.key!=="Enter"||n.isComposing||!(n.target instanceof HTMLInputElement)||(n.preventDefault(),t&&n.currentTarget instanceof HTMLFormElement&&n.currentTarget.requestSubmit())}}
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
                .value=${a.path}
                @input=${s("path")}
            /></label>
            <label
              >Method
              <input
                name="method"
                required
                autocomplete="off"
                spellcheck="false"
                .value=${a.method}
                @input=${s("method")}
            /></label>
            <label
              >API version
              <input
                name="api-version"
                required
                autocomplete="off"
                .value=${a.apiVersion}
                @input=${s("apiVersion")}
            /></label>
            <label
              >Parameters (optional JSON object)
              <textarea
                name="params"
                rows="3"
                spellcheck="false"
                placeholder="{}"
                .value=${a.params}
                @input=${s("params")}
              ></textarea>
            </label>
            <div class="actions">
              <axis-button
                type="submit"
                variant="brand"
                .busy=${a.pending}
                ?disabled=${!t||a.pending}
                >Send read</axis-button
              >
            </div>
          </fieldset>
        </form>
        ${a.pending?o`<p role="status">Waiting for the device…</p>`:p}
        ${a.error?o`<p class="error" role="alert">${a.error}</p>`:p}
        ${a.reply?o`<h3>Reply</h3>
                <pre>${JSON.stringify(a.reply.value,null,2)}</pre>`:p}
      `}
    ></axis-dialog>
  `}function Zr(a){if(a&&typeof a=="object"&&!Array.isArray(a)){if("topic_base"in a&&typeof a.topic_base=="string"&&a.topic_base&&a.topic_base!=="unknown")return a.topic_base;if("topic"in a&&typeof a.topic=="string"&&a.topic)return a.topic}return"Unknown topic"}var Qr=1e3;function U(a,e){return a&&typeof a=="object"&&!Array.isArray(a)?a[e]:void 0}function ue(a){return typeof a=="string"||typeof a=="number"?String(a):""}function gn(a){return a.charAt(0).toLocaleUpperCase()+a.slice(1)}function eo(a){let e=ue(U(a,"source")),t=ue(U(a,"id"));return t?`${e?gn(e):"Source"} ${t}`:e?gn(e):"No source"}function to(a){let e=U(a,"library"),t=U(e,"support");if(t==="unsupported")return{support:t,reading:"Not supported by the library"};if(t==="filtered")return{support:t,reading:"Filtered by the library"};if(t!=="supported")return{support:"",reading:""};let i=U(e,"active");if(typeof i!="boolean")return{support:t,reading:"Library reading hidden"};let s=U(e,"rule")==="topic"?"topic mapping":"from value";return{support:t,reading:`Library: ${i?"active":"inactive"} (${s})`}}function vn(a){switch(a){case"supported":return"Supported: the library passes these events to subscribers whose topic filters match, such as the Home Assistant integration.";case"unsupported":return"Not supported: the library does not recognise this topic and drops its events, so integrations never receive them.";case"filtered":return"Filtered: the library recognises this topic but drops its events on purpose.";default:return""}}var ii=(a,e=2)=>String(a).padStart(e,"0");function he(a){let e=new Date(a);return`${ii(e.getHours())}:${ii(e.getMinutes())}:${ii(e.getSeconds())}.${ii(e.getMilliseconds(),3)}`}var io=a=>typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>a()):setTimeout(a,16),ai=class{constructor(e,t,i=io){this.connection=e;this.changed=t;this.schedule=i;this.open=!1;this.serial="";this.state="connecting";this.error="";this.entries=[];this.groups=new Set;this.sources=new Map;this.selection=null;this.received=!1;this.transport=null;this.fellBack=!1;this.dropped=0;this.active=!1;this.sequence=0;this.frameRequested=!1;A(this,["open","serial","state","error","selection","transport","fellBack","dropped"],t),A(this,["entries","groups","sources","received"],()=>this.renderNextFrame())}get events(){return this.entries.map(e=>e.event)}newestFirst(e){let t=[];for(let i=this.entries.length-1;i>=0;i--){let s=this.entries[i];(e===null||s.group===e)&&t.push(s)}return t}groupSources(e){return[...this.sources.get(e)??[]]}groupStatus(e){let t=new Set([...this.sources.get(e)?.values()??[]].map(i=>i.latest.support));return t.size===1&&t.has("unsupported")?"Not supported by the library":t.size===1&&t.has("filtered")?"Filtered by the library":t.has("unsupported")||t.has("filtered")?"Some sources are not delivered by the library":""}selectedSource(){let{topic:e=null,source:t=null}=this.selection??{},i=e===null?void 0:this.sources.get(e);if(!i?.size)return null;let s=t===null?void 0:i.get(t);return t!==null&&s?[t,s]:i.entries().next().value??null}sourceHistory(e,t){return this.newestFirst(e).filter(i=>i.source===t)}add(e){let t=Zr(e),i=`${ue(U(e,"topic"))}\0${ue(U(e,"id"))}`,s=U(e,"received_at"),n={sequence:this.sequence++,group:t,source:i,sourceLabel:eo(e),topic:ue(U(e,"topic")),received:typeof s=="number"?s:Date.now(),state:ue(U(e,"state")),operation:ue(U(e,"operation")),...to(e),text:JSON.stringify(e,null,2),event:e},r=this.entries.length+1-Qr;this.entries=[...r>0?this.entries.slice(r):this.entries,n],this.groups.has(t)||(this.groups=new Set(this.groups).add(t));let c=new Map(this.sources.get(t)),l=c.get(i)?.count??0;c.set(i,{latest:n,count:l+1}),this.sources=new Map(this.sources).set(t,c),this.received=!0}renderNextFrame(){this.frameRequested||(this.frameRequested=!0,this.schedule(()=>{this.frameRequested=!1,this.changed()}))}show(e){if(this.open&&this.serial===e){this.active||this.start();return}this.close(),this.open=!0,this.serial=e,this.start()}start(){this.open&&(this.state="connecting",this.error="",this.received=!1,this.transport=null,this.fellBack=!1,this.dropped=0,this.active=!0,this.connection.startEvents(this.serial,{onEvent:e=>this.add(e),onReady:()=>{this.state="live"},onError:e=>{this.active=!1,this.state="error",this.error=e},onReconnecting:()=>{this.state="connecting",this.received=!1,this.fellBack=!0},onTransport:e=>{this.transport=e},onDropped:e=>{this.dropped=e}}))}droppedMessage(){if(!this.dropped)return"";let e=this.dropped.toLocaleString("en-US"),t=this.dropped===1?"event was":"events were";return`${e} ${t} dropped because events arrived faster than they could be shown.`}status(){if(this.state==="error")return this.error;let e=this.transport==="websocket"?" via WebSocket":this.transport==="rtsp"?this.fellBack?" via RTSP (WebSocket failed)":" via RTSP":"";return this.state==="connecting"?`Connecting to event stream${e}\u2026`:`Live events${e}`}select(e){this.selection={topic:e,source:null}}selectSource(e){this.selection&&(this.selection={...this.selection,source:e})}closeSelection(){this.selection=null}suspend(){this.connection.stopEvents(),this.active=!1,this.received=!1,this.open&&(this.state="connecting")}close(){this.connection.stopEvents(),this.open=!1,this.active=!1,this.serial="",this.entries.length&&(this.entries=[]),this.groups.size&&(this.groups=new Set),this.sources.size&&(this.sources=new Map),this.selection=null,this.error="",this.received=!1}};var ao=2e3,si=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.serial="";this.entries=[];this.error="";this.request=new $;A(this,["open","serial","entries","error"],()=>t.requestUpdate())}toggle(e,t){e!==this.serial&&this.reset(),this.serial=e,this.open=t,t?this.load():this.stop()}resume(){this.open&&this.serial&&this.load()}reset(){this.stop(),this.open=!1,this.serial="",this.entries=[],this.error=""}async clear(){let e=this.serial;if(!e||!this.host.connected())return;let t=this.request.start();try{await Ra(this.connection,e),t()&&(this.entries=[],this.error="")}catch(i){t()&&(this.error=i.message)}finally{t()&&this.schedule()}}async load(){this.stop();let e=this.serial;if(!this.host.connected())return;let t=this.request.start();try{let i=await Da(this.connection,e);t()&&(this.entries=i.slice().reverse(),this.error="")}catch(i){t()&&(this.error=i.message)}finally{t()&&this.schedule()}}schedule(){clearTimeout(this.timer),this.open&&this.host.connected()&&(this.timer=setTimeout(()=>{this.load()},ao))}stop(){clearTimeout(this.timer),this.timer=void 0,this.request.cancel()}};var wn=(a,e,t)=>{let i=new Map;for(let s=e;s<=t;s++)i.set(a[s],s);return i},Xe=we(class extends Z{constructor(a){if(super(a),a.type!==Dt.CHILD)throw Error("repeat() can only be used in text expressions")}dt(a,e,t){let i;t===void 0?t=e:e!==void 0&&(i=e);let s=[],n=[],r=0;for(let c of a)s[r]=i?i(c,r):r,n[r]=t(c,r),r++;return{values:n,keys:s}}render(a,e,t){return this.dt(a,e,t).values}update(a,[e,t,i]){let s=Ks(a),{values:n,keys:r}=this.dt(e,t,i);if(!Array.isArray(s))return this.ut=r,n;let c=this.ut??=[],l=[],d,u,h=0,f=s.length-1,m=0,g=n.length-1;for(;h<=f&&m<=g;)if(s[h]===null)h++;else if(s[f]===null)f--;else if(c[h]===r[m])l[m]=ee(s[h],n[m]),h++,m++;else if(c[f]===r[g])l[g]=ee(s[f],n[g]),f--,g--;else if(c[h]===r[g])l[g]=ee(s[h],n[g]),Se(a,l[g+1],s[h]),h++,g--;else if(c[f]===r[m])l[m]=ee(s[f],n[m]),Se(a,s[h],s[f]),f--,m++;else if(d===void 0&&(d=wn(r,m,g),u=wn(c,h,f)),d.has(c[h]))if(d.has(c[f])){let b=u.get(r[m]),y=b!==void 0?s[b]:null;if(y===null){let v=Se(a,s[h]);ee(v,n[m]),l[m]=v}else l[m]=ee(y,n[m]),Se(a,s[h],y),s[b]=null;m++}else qt(s[f]),f--;else qt(s[h]),h++;for(;m<=g;){let b=Se(a,l[g+1]);ee(b,n[m]),l[m++]=b}for(;h<=f;){let b=s[h++];b!==null&&qt(b)}return this.ut=r,zt(a,l),V}});function so(a){return a.status===null?a.error:`HTTP ${a.status}`}function no(a){return a.status===null||a.status>=400}function ro(a){let e=o`<time>${he(a.started_at*1e3)}</time>
    <code>${a.method} ${a.path}</code> ·
    <span class=${no(a)?"request-failed":""}
      >${so(a)}</span
    >
    · ${a.duration_ms} ms`;return o`<li>
    ${a.body||a.response?o`<details>
            <summary>${e}</summary>
            ${a.body?o`<p>Sent</p>
                    <pre>${a.body}</pre>`:p}
            ${a.response?o`<p>Received</p>
                    <pre>${a.response}</pre>`:p}
          </details>`:o`<div class="request-line">${e}</div>`}
  </li>`}function bn(a,e,t){let i=a.open&&a.serial===e,s=i?a.entries:[];return o`<details
    class="device-requests"
    ?open=${i}
    @toggle=${n=>{let r=n.currentTarget;r.open!==i&&a.toggle(e,r.open)}}
  >
    <summary>Device requests</summary>
    <p>
      The latest requests this server sent to the device, newest first.
      Passwords and tokens are redacted.
    </p>
    ${i&&a.error?o`<p class="error" role="alert">${a.error}</p>`:p}
    ${i&&!s.length&&!a.error?o`<p>No requests recorded yet.</p>`:p}
    <ol class="device-request-list">
      ${Xe(s,n=>`${n.started_at}:${n.method}:${n.path}`,ro)}
    </ol>
    <div class="actions">
      <axis-button
        ?disabled=${!t||!s.length}
        @click=${()=>{a.clear()}}
        >Clear requests</axis-button
      >
    </div>
  </details>`}var yn=k`
  .device-requests {
    margin-block-start: var(--axis-space-4);
    border-block-start: 1px solid var(--axis-color-border);
    padding-block-start: var(--axis-space-2);
  }
  .device-requests > summary {
    cursor: pointer;
    font-weight: var(--axis-font-weight-medium);
  }
  .device-request-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .device-request-list li {
    border-block-end: 1px solid var(--axis-color-border);
  }
  .device-request-list summary,
  .device-request-list .request-line {
    padding-block: var(--axis-space-1);
    overflow-wrap: anywhere;
  }
  .device-request-list summary {
    cursor: pointer;
  }
  .device-request-list time {
    font-variant-numeric: tabular-nums;
  }
  .device-request-list details p {
    margin-block: var(--axis-space-1) 0;
    font-weight: var(--axis-font-weight-medium);
  }
  .device-request-list pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    margin-block: var(--axis-space-1) var(--axis-space-2);
  }
  .request-failed {
    color: var(--axis-color-danger);
  }
`;var ni=class{constructor(e){this.host=e}key(e){return`view:${e}`}loadCache(e){return this.host.deviceViews.loadCache(e,t=>Oa(this.host.connection,e,t),t=>this.hydrate(e,t),()=>this.host.devices().some(t=>t.serial===e))}hydrate(e,t){let i=this.host.devices().find(n=>n.serial===e);if(!i)return;let s=this.host.deviceViews.hydrate(i,t);this.host.applications.hydrate(e,t,s)}syncLoading(){if(this.host.events.open){this.host.state.loading=null;return}let e=this.key(this.host.state.deviceView),t=!this.host.interfaces.state.detailsOpen||this.host.interfaces.state.selected===null?null:this.host.interfaces.readKey(this.host.interfaces.state.selected),i=this.host.deviceViews.pending(this.host.state.selected,e)?e:t&&this.host.deviceViews.pending(this.host.state.selected,t)?t:null;this.host.state.loading=i===null?null:i===e?"view":"interface"}async read(e,t,i,s){return this.host.state.error="",this.host.deviceViews.read(e,t,i,s,()=>this.host.devices().some(n=>n.serial===e))}async show(e,t,i=!1){if(this.host.applications.applicationPending)return;if(this.host.interfaces.hide(),t==="Events"){this.host.applications.applicationsOpen&&this.host.applications.closeApplications(!1),this.host.state.selected=e,this.host.state.error="",this.host.state.loading=null,this.host.events.show(e);return}if(this.host.events.close(),t==="Applications")return this.host.applications.openApplications(e,i);if(this.host.applications.applicationsOpen&&this.host.applications.closeApplications(!1),this.host.state.selected!==e&&(this.host.state.selected=e,this.host.interfaces.update({selected:null})),this.host.state.deviceView!==t){let l=this.host.root().querySelector(".dialog-content");l&&(l.scrollTop=0)}this.host.state.selected=e,this.host.state.deviceView=t,this.loadCache(e);let s=this.key(t);if(this.syncLoading(),!i&&this.host.deviceViews.pending(e,s)){this.syncLoading();return}let n=this.host.deviceViews.refresh(e,t),r=this.host.deviceViews.data(e),c=t==="Health"?!!r.health:t==="APIs"?!!r.apis:!!r.interfaces;if(!i&&n?.error){this.host.deviceViews.clearPersisted(e,t),this.useCached();return}if(!i&&c&&!n?.persisted){t==="APIs"&&r.apis?.some(l=>l.id==="device-config")&&!r.interfaceResults?.has("device_configuration")&&!this.host.deviceViews.pending(e,"interface:device_configuration")&&!this.host.deviceViews.resultRefresh(e,"device_configuration")?.error&&this.host.interfaces.refreshConfigurationCatalog(e),this.useCached();return}return!i&&c&&n?.persisted&&this.host.deviceViews.clearPersisted(e,t),t==="Health"?this.read(e,s,()=>this.host.deviceViews.readCached(e,"Health",l=>qa(this.host.connection,e,l)),l=>{let u=this.host.deviceViews.data(e).health,h=l.firmware_version.trim(),f=l.serial===e&&!!h&&!["unknown","<unknown>","none","n/a"].includes(h.toLowerCase()),m=this.host.capabilities.get(e),g=!f||m&&m.firmware!==l.firmware_version||u&&(u.serial!==l.serial||u.product!==l.product||u.model!==l.model||u.firmware_version!==l.firmware_version);g&&(f&&u&&(u.serial!==l.serial||u.product!==l.product||u.model!==l.model||u.firmware_version!==l.firmware_version)&&this.host.broadcastCacheMessage({type:"device-changed",serial:e}),this.host.applications.invalidateDeviceReadData(e,s),this.host.capabilities.delete(e),this.host.applications.forget(e),m=void 0,this.host.state.selected===e&&this.host.interfaces.update({selected:null})),f&&!m&&(m={firmware:l.firmware_version},this.host.capabilities.set(e,m)),f&&!g&&m?.firmware===l.firmware_version&&this.host.deviceViews.restoreCapabilities(e),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),health:l}),this.host.serverSettings.loadFirmwareCatalog(),this.host.state.selected===e&&this.host.applications.applicationSupported===null&&this.host.applications.ensureApplicationSupport(e)}):t==="APIs"?this.read(e,s,()=>this.host.deviceViews.readCached(e,"APIs",l=>Va(this.host.connection,e,l)),l=>{this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),apis:l}),l.some(d=>d.id==="device-config")?this.host.interfaces.refreshConfigurationCatalog(e):this.host.deviceViews.invalidateResult(e,"device_configuration")}):this.read(e,s,()=>this.host.deviceViews.readCached(e,"Interfaces",l=>Na(this.host.connection,e,l)),l=>{let d=new Set(l.filter(h=>h.supported&&h.name!=="applications").map(h=>h.name)),u=new Map(this.host.deviceViews.data(e).interfaceResults);for(let h of u.keys())d.has(h)||u.delete(h);this.host.deviceViews.retainResults(e,d),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),interfaces:l,interfaceResults:u}),i&&this.host.state.selected===e&&this.host.state.deviceView==="Interfaces"&&this.host.interfaces.update({selected:null})})}useCached(){this.host.state.error="",this.syncLoading()}};function Ge(a){return a==="Health"?"Device information":a}var oo=["data","views","withheld","results","pendingReads","warnings"];function aa(a,e,t){a.views={...a.views,[e]:t}}function xn(a,e,t){a.results=new Map(a.results).set(e,t)}function Ye(a,e,t){if(a.pendingReads.has(e)===t)return;let i=new Set(a.pendingReads);t?i.add(e):i.delete(e),a.pendingReads=i}function Je(a,e,t){if(a.warnings.get(e)===t)return;let i=new Map(a.warnings);t===void 0?i.delete(e):i.set(e,t),a.warnings=i}var ri=class{constructor(e){this.changed=e;this.devices=new Map;A(this,["devices"],e)}state(e){let t=this.devices.get(e);return t||(t={data:{},views:{},results:new Map,reads:new Ie,pendingReads:new Set,cacheRequest:new $,cacheLoaded:!1,warnings:new Map,warningRequests:new Ie},A(t,oo,this.changed),this.devices.set(e,t)),t}data(e){return this.state(e).data}setData(e,t){this.state(e).data=t}refresh(e,t){return this.state(e).views[t]}setRefresh(e,t,i){aa(this.state(e),t,i)}clearPersisted(e,t){let i=this.state(e).views[t];i?.persisted&&aa(this.state(e),t,{...i,persisted:!1})}resultRefresh(e,t){return this.state(e).results.get(t)}invalidateResult(e,t){let i=this.state(e),s=`interface:${t}`;i.reads.cancel(s),Ye(i,s,!1);let n=i.results.get(t);n&&xn(i,t,{...n,stale:!0})}retainResults(e,t){let i=this.state(e);[...i.results.keys()].some(s=>!t.has(s))&&(i.results=new Map([...i.results].filter(([s])=>t.has(s))));for(let s of i.reads.keys())s.startsWith("interface:")&&!t.has(s.slice(10))&&(i.reads.cancel(s),Ye(i,s,!1))}pending(e,t){return this.state(e).pendingReads.has(t)}status(e,t){if(this.pending(e,`view:${t}`))return"fetching";let i=this.state(e),s=t==="Health"?i.data.health:t==="APIs"?i.data.apis:i.data.interfaces,n=i.views[t];return n?.error?"error":s===void 0?"none":n&&!n.stale?"fresh":"cached"}resultStatus(e,t){if(this.pending(e,`interface:${t}`))return"fetching";let i=this.state(e),s=i.results.get(t);return s?.error?"error":i.data.interfaceResults?.has(t)?s&&!s.stale?"fresh":"cached":"none"}async read(e,t,i,s,n){let r=this.state(e),c=r.reads.start(t);Ye(r,t,!0);let l=()=>this.devices.get(e)===r&&c()&&n(),d=t.startsWith("view:")?t.slice(5):void 0,u=t.startsWith("interface:")?t.slice(10):void 0,h=()=>d?r.views[d]:u===void 0?void 0:r.results.get(u),f=m=>{d?aa(r,d,m):u!==void 0&&xn(r,u,m)};try{let m=await i();l()&&(s(m),f({refreshedAt:Date.now(),stale:!1,error:"",persisted:!1}))}catch(m){l()&&f({refreshedAt:h()?.refreshedAt??null,stale:!0,error:m.message,persisted:!1})}finally{this.devices.get(e)===r&&c()&&Ye(r,t,!1)}}cancel(e,t){for(let[i,s]of this.devices)if(!(e!==void 0&&i!==e))for(let n of s.reads.keys())n!==t&&(s.reads.cancel(n),Ye(s,n,!1),n.startsWith("view:")&&s.warningRequests.cancel(n.slice(5)))}markStale(e){this.cancel(e);for(let[t,i]of this.devices)e!==void 0&&t!==e||(i.views=Object.fromEntries(Object.entries(i.views).map(([s,n])=>[s,{...n,stale:!0}])),i.results=new Map([...i.results].map(([s,n])=>[s,{...n,stale:!0}])),i.withheld=void 0)}clearData(e,t=!1,i){this.cancel(e,i),this.invalidateCache(e);let s=this.state(e);s.data={},s.withheld=void 0,s.views=t&&s.views.Health?{Health:s.views.Health}:{},s.results=new Map}dismiss(e,t){this.cancel(e),this.invalidateCache(e);let i=this.state(e);i.withheld=t?{apis:i.data.apis??i.withheld?.apis,interfaces:i.data.interfaces??i.withheld?.interfaces,apiRefresh:i.data.apis===void 0?i.withheld?.apiRefresh:i.views.APIs,interfaceRefresh:i.data.interfaces===void 0?i.withheld?.interfaceRefresh:i.views.Interfaces}:void 0,i.data={},i.views={},i.results=new Map}restoreCapabilities(e){let t=this.state(e),i=t.withheld;if(!i)return;let s={...t.data},n={...t.views};s.apis===void 0&&i.apis!==void 0&&(s.apis=i.apis,i.apiRefresh&&(n.APIs=i.apiRefresh)),s.interfaces===void 0&&i.interfaces!==void 0&&(s.interfaces=i.interfaces,i.interfaceRefresh&&(n.Interfaces=i.interfaceRefresh)),t.data=s,t.views=n,t.withheld=void 0}remove(e){if(!this.devices.has(e))return;let t=new Map(this.devices);t.delete(e),this.devices=t}clear(){this.devices=new Map}retain(e){[...this.devices.keys()].some(t=>!e.has(t))&&(this.devices=new Map([...this.devices].filter(([t])=>e.has(t))))}invalidateCache(e){let t=this.state(e);t.cacheRequest.cancel(),t.cacheLoad=void 0,t.cacheLoaded=!1,t.warnings.size&&(t.warnings=new Map),t.warningRequests.cancelAll()}warnings(e,t){return[...this.state(e).warnings.entries()].filter(([i])=>i==="cache"||i===t||i.startsWith(`${t}:`)).map(([,i])=>i)}async readCached(e,t,i,s=""){let n=this.state(e),r=s?`${t}:${s}`:t,c=n.warningRequests.start(r),l=()=>this.devices.get(e)===n&&c(),d=!1,u=await i(h=>{d=!0,l()&&Je(n,r,h)});return!d&&l()&&Je(n,r,void 0),u}loadCache(e,t,i,s){let n=this.state(e);if(n.cacheLoaded)return Promise.resolve();if(n.cacheLoad)return n.cacheLoad;let r=n.cacheRequest.start(),c=()=>this.devices.get(e)===n&&r()&&s(),l=!1,d=t(u=>{l=!0,c()&&Je(n,"cache",u)}).then(({views:u})=>{c()&&(n.cacheLoaded=!0,l||Je(n,"cache",void 0),i(u))}).catch(u=>{c()&&Je(n,"cache",`Saved view data is unavailable: ${u.message}`)}).finally(()=>{c()&&(n.cacheLoad=void 0)});return n.cacheLoad=d,d}hydrate(e,t){let i=this.state(e.serial),s={...i.data},n={...i.views},r=t.health?.data,c=!s.health||!r||r.serial===e.serial&&r.firmware_version===s.health.firmware_version;return t.health&&!s.health&&(s.health={...t.health.data,target:e},n.Health={refreshedAt:t.health.refreshed_at,stale:!0,error:n.Health?.error??"",persisted:!0}),c&&t.apis&&!s.apis&&(s.apis=t.apis.data,n.APIs={refreshedAt:t.apis.refreshed_at,stale:!0,error:n.APIs?.error??"",persisted:!0}),c&&t.interfaces&&!s.interfaces&&(s.interfaces=t.interfaces.data,n.Interfaces={refreshedAt:t.interfaces.refreshed_at,stale:!0,error:n.Interfaces?.error??"",persisted:!0}),i.data=s,i.views=n,c}};var $n=[{key:"admin",label:"Administrator",type:"boolean"},{key:"operator",label:"Operator",type:"boolean"},{key:"viewer",label:"Viewer",type:"boolean"},{key:"ptz",label:"PTZ access",type:"boolean"}],Cn={io_port_management:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"state",label:"Circuit state",type:"string"},{key:"normal_state",label:"Normal circuit state",type:"string"},{key:"usage",label:"Usage",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"},{key:"readonly",label:"Read-only",type:"boolean"}]},light_control:{label:"Lights",singular:"Light",empty:"No lights reported.",fields:[{key:"light_type",label:"Type",type:"string"},{key:"enabled",label:"Enabled",type:"boolean"},{key:"light_state",label:"Light state",type:"boolean",onOff:!0},{key:"number_of_leds",label:"Number of LEDs",type:"number"},{key:"automatic_intensity_mode",label:"Automatic intensity",type:"boolean"},{key:"automatic_angle_of_illumination_mode",label:"Automatic illumination angle",type:"boolean"},{key:"synchronize_day_night_mode",label:"Synchronize with day/night mode",type:"boolean"},{key:"error",label:"Error reported",type:"boolean"},{key:"error_info",label:"Error details",type:"string"}]},pir_sensor_configuration:{label:"PIR sensors",singular:"Sensor",empty:"No PIR sensors reported.",fields:[{key:"sensitivity",label:"Sensitivity",type:"number"},{key:"configurable",label:"Sensitivity configurable",type:"boolean"}]},port_cgi:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"input_trigger",label:"Input trigger condition",type:"string"},{key:"output_active",label:"Active output condition",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"}]},users:{label:"Users",singular:"User",empty:"No users reported.",idAsTitle:!0,fields:$n},user_groups:{label:"Current account",singular:"User",empty:"No current account reported.",idAsTitle:!0,keyIsNotId:!0,fields:$n}};function Ze(a){return a!==null&&typeof a=="object"&&!Array.isArray(a)}function Sn(a,e){return a==null||a===""?"Not reported":typeof a=="boolean"?e.onOff?a?"On":"Off":a?"Yes":"No":String(a)}function kn(a,e,t,i){let s=Object.hasOwn(Cn,a)?Cn[a]:void 0;if(!s)return null;if(!Ze(e))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;let n=[],r={id:"string"};s.named&&(r.name="string");for(let{key:l,type:d}of s.fields)r[l]=d;for(let[l,d]of Object.entries(e)){if(!Ze(d)||typeof d.id!="string"||!s.keyIsNotId&&d.id!==l||Object.entries(d).some(([u,h])=>u==="port_settings"&&a==="port_cgi"?!Ze(h)||Object.values(h).some(f=>typeof f!="string"):!Object.hasOwn(r,u)||h!==null&&(typeof h!==r[u]||typeof h=="number"&&!Number.isFinite(h))))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;n.push([l,d])}if(!n.length)return o`<p>${s.empty}</p>`;let c=(l,d)=>s.idAsTitle&&typeof d.id=="string"&&d.id?d.id:s.named&&typeof d.name=="string"&&d.name?d.name:`${s.singular} ${l}`;return o`
    <h3>${s.label}</h3>
    <ul class="interface-item-list" role="list" aria-label=${s.label}>
      ${E(n,([l,d])=>c(l,d)).map(([l,d])=>{let u=d.sensitivity,h=o`<dl>
            ${s.idAsTitle?null:o`<dt>ID</dt>
                    <dd>${l}</dd>`}
            ${s.fields.map(m=>o`
                <dt>${m.label}</dt>
                <dd>
                  ${a==="pir_sensor_configuration"&&m.key==="sensitivity"&&typeof u=="number"?He(u):Sn(d[m.key],m)}
                </dd>
              `)}
            ${a==="port_cgi"&&Ze(d.port_settings)?We.filter(m=>!["direction","input_trigger","output_active"].includes(m.key)&&Object.hasOwn(d.port_settings,m.key)).map(m=>o`<dt>${m.label}</dt>
                          <dd>
                            ${Sn(d.port_settings[m.key],{...m,type:"string"})}
                          </dd>`):null}
          </dl>`,f=a==="io_port_management"&&typeof d.direction=="string"&&typeof d.name=="string"&&typeof d.normal_state=="string"&&typeof d.state=="string"&&typeof d.usage=="string"&&typeof d.configurable=="boolean"&&typeof d.readonly=="boolean"?{direction:d.direction,name:d.name,normal_state:d.normal_state,state:d.state,usage:d.usage,configurable:d.configurable,readonly:d.readonly}:void 0;if(i&&(f||a==="port_cgi"&&typeof d.configurable=="boolean"&&(d.port_settings===void 0||Ze(d.port_settings))&&Object.entries(d.port_settings??{}).every(([m,g])=>We.some(b=>b.key===m)&&typeof g=="string")&&/^(0|[1-9]\d*)$/.test(l))){let m=f?{name:f.name,usage:f.usage,direction:f.direction,normal_state:f.normal_state}:d.port_settings??{},g=(f?ta:We).filter(({key:C})=>Object.hasOwn(m,C)&&(f||d.configurable||C!=="direction"&&C!=="usage")),b=d.direction==="output",y=f?["open","closed"].includes(f.state)&&["open","closed"].includes(f.normal_state)?f.state!==f.normal_state:void 0:i.states?.[l],v=i.enabled&&!f?.readonly;if(!g.length&&!b)return o`<li>
                <h4>${c(l,d)}</h4>
                ${h}
              </li>`;let x=i.edit?.id===l?i.edit:null,F=x?ia(x):!0;return o`<li class="pir-item">
              <div class="pir-values">
                <div class="pir-header">
                  <h4>${c(l,d)}</h4>
                  <div class="port-actions">
                    ${b?o`<label class="port-toggle">
                            <input
                              type="checkbox"
                              role="switch"
                              .checked=${y===!0}
                              ?disabled=${!v||!!i.edit||typeof y!="boolean"}
                              @change=${C=>{let M=C.currentTarget,_e=y;M.checked=_e===!0,typeof _e=="boolean"&&(f?i.toggleManaged(l,f):i.toggle(l,_e))}}
                            />
                            ${typeof y=="boolean"?"Output active":"Output state unavailable"}
                          </label>`:null}
                    ${!x&&g.length?o`<axis-button
                            data-port-edit=${l}
                            ?disabled=${!v||!!i.edit}
                            @click=${()=>i.start(l,d.configurable===!0,m,f)}
                            >Edit configuration</axis-button
                          >`:null}
                  </div>
                </div>
                ${h}
              </div>
              ${x?o`<section
                      class="pir-controls"
                      aria-label=${`Port ${l} configuration controls`}
                    >
                      <h4>Configure port</h4>
                      ${f?o`<p>Changing direction or normal circuit state cancels a running sequence. Changing an output's normal state may also change its circuit.</p>`:null}
                      ${g.map(C=>C.options?o`<label
                              >${C.label}
                              <select
                                data-port-field
                                ?disabled=${!v||f&&C.key==="direction"&&!f.configurable}
                                @change=${M=>i.change(C.key,M.target.value)}
                              >
                                ${C.options.includes(x.values[C.key])?null:o`<option
                                        value=${x.values[C.key]}
                                        selected
                                      >
                                        ${x.values[C.key]}
                                      </option>`}
                                ${C.options.map(M=>o`<option value=${M} ?selected=${M===x.values[C.key]}>${M}</option>`)}
                              </select>
                            </label>`:o`<label
                              >${C.label}
                              <input
                                data-port-field
                                type="text"
                                inputmode=${"integer"in C&&C.integer?"numeric":"text"}
                                .value=${x.values[C.key]}
                                ?disabled=${!v}
                                aria-invalid=${"integer"in C&&C.integer&&!/^-?\d+$/.test(x.values[C.key])}
                                @input=${M=>i.change(C.key,M.target.value)}
                              />
                            </label>`)}
                      ${F?null:o`<p class="error" role="alert">Enter valid port settings.</p>`}
                      <div class="pir-actions">
                        <axis-button
                          ?disabled=${!v||!F||!Object.keys(Zt(x)).length}
                          @click=${i.save}
                          >Save configuration</axis-button
                        >
                        <axis-button ?disabled=${!v} @click=${i.cancel}
                          >Cancel</axis-button
                        >
                      </div>
                    </section>`:null}
            </li>`}if(a==="pir_sensor_configuration"&&t&&d.configurable===!0&&typeof u=="number"&&u>=0&&u<=1&&Number.isSafeInteger(Number(l))&&String(Number(l))===l){let m=t.edit?.id===l?t.edit:null,g=Number(m?.value),b=!!m?.value.trim()&&Number.isFinite(g)&&g>=0&&g<=1;return o`<li class="pir-item">
              <div class="pir-values">
                <div class="pir-header">
                  <h4>${c(l,d)}</h4>
                  ${m?null:o`<axis-button
                          data-pir-edit=${l}
                          ?disabled=${!t.enabled||!!t.edit}
                          @click=${()=>t.start(l,u)}
                          >Edit sensitivity</axis-button
                        >`}
                </div>
                ${h}
              </div>
              ${m?o`<section
                      class="pir-controls"
                      aria-label=${`Sensor ${l} sensitivity controls`}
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
                          .value=${b?m.value:String(m.previous)}
                          ?disabled=${!t.enabled}
                          @input=${y=>t.change(y.target.value)}
                        />
                      </label>
                      <label class="pir-control-value">
                        Value
                        <input
                          type="text"
                          inputmode="decimal"
                          .value=${m.value}
                          ?disabled=${!t.enabled}
                          aria-invalid=${!b}
                          @input=${y=>{let v=y.target,x=/^[+-]?\d*\.\d{3,}(?:e[+-]?\d+)?$/i.test(v.value)&&Number.isFinite(Number(v.value));x&&(v.value=He(Number(v.value))),t.change(v.value,x)}}
                        />
                      </label>
                      ${b?null:o`<p class="error" role="alert">Enter a sensitivity from 0 to 1.</p>`}
                      <div class="pir-actions">
                        <axis-button
                          ?disabled=${!t.enabled||!b||g===Number(He(m.previous))}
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
            <h4>${c(l,d)}</h4>
            ${h}
          </li>`})}
    </ul>
  `}var oi=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i}renderFirmware(e,t,i){if(!Ne(i))return o`<p class="error" role="alert">
        Invalid firmware status response.
      </p>`;let s=this.interfaces.state,n=i.status,r=n.active_firmware_part===null,c=t&&!s.firmwarePending&&this.views.resultStatus(e.serial,"firmware_management")==="fresh",l=n.inactive_firmware_version,d=s.firmwareConfirm,u=(m,g,b,y)=>o`<div class="firmware-action">
          <axis-button
            ?disabled=${!c}
            @click=${()=>this.interfaces.update({firmwareConfirm:g,firmwareMessage:""})}
            >${m}</axis-button
          >
          <span class="application-info">
            <span>${y}</span>
            <span class="api-method">firmware_management · ${b}</span>
          </span>
        </div>
        ${d===g?this.renderConfirm(e,c):p}`,h=[["Previous firmware",l??""],["Last upgrade",n.last_upgrade_at??""],["Pending commit",n.pending_commit??""]].filter(m=>m[1]!==""),f=!r&&n.is_committed===!1;return o`
      <section class="firmware-status" aria-label="Firmware status">
        <div class="firmware-status-head">
          <p class="firmware-running">
            Running ${n.active_firmware_version}
          </p>
          ${r?o`<span class="application-meta"
                  >Legacy firmware upgrade</span
                >`:n.is_committed===!0?o`<span class="firmware-badge" data-kind="success"
                    >Committed</span
                  >`:n.is_committed===!1?o`<span class="firmware-badge" data-kind="warning"
                      >Not
                      committed${n.time_to_rollback!==null?` \xB7 rolls back in ${n.time_to_rollback} s`:""}</span
                    >`:p}
        </div>
        ${h.length?o`<dl class="firmware-facts">
                ${h.map(([m,g])=>o`<dt>${m}</dt>
                      <dd>${g}</dd>`)}
              </dl>`:p}
        ${r?p:o`<details>
                <summary>Details</summary>
                <dl>
                  <dt>Active part</dt>
                  <dd>${n.active_firmware_part}</dd>
                  <dt>Committed</dt>
                  <dd>
                    ${n.is_committed===null?"Not reported":n.is_committed?"Yes":"No"}
                  </dd>
                  <dt>Rollback time at last read</dt>
                  <dd>
                    ${n.time_to_rollback===null?"Not reported":`${n.time_to_rollback} seconds`}
                  </dd>
                  <dt>Supported API versions</dt>
                  <dd>${i.versions.join(", ")||"None reported"}</dd>
                </dl>
              </details>`}
        ${ws(this.host.online,e.serial,this.host.online.result?.devices[e.serial]?.model||e.model,n.active_firmware_version,t)}
      </section>
      <p class="application-meta">
        Firmware actions require administrator access. Refresh status before
        making changes.
      </p>
      ${f?o`<section class="firmware-actions" aria-label="Commit">
              <h3>Commit</h3>
              ${u("Commit firmware","commit","commit",`Keep ${n.active_firmware_version} as the running firmware.`)}
              ${n.time_to_rollback!==null?u("Stop automatic rollback","stop_auto","stopAuto","Stop the rollback timer without committing."):p}
            </section>`:p}
      <section class="firmware-actions" aria-label="Upgrade">
        <h3>Upgrade</h3>
        <div class="firmware-action">
          <axis-button
            class="firmware-upgrade-trigger"
            variant="brand"
            ?disabled=${!c||n.is_committed===!1}
            @click=${this.interfaces.firmware.openUpgrade}
            >Upgrade firmware</axis-button
          >
          <span class="application-info">
            <span
              >${n.is_committed===!1?"Commit the active firmware before upgrading.":"Install an image from the firmware folder or a file."}</span
            >
            <span class="api-method"
              >${r?"firmwareupgrade.cgi":"firmware_management \xB7 upgrade"}</span
            >
          </span>
        </div>
      </section>
      ${!r&&l!==null?o`<section class="firmware-actions" aria-label="Roll back">
              <h3>Roll back</h3>
              ${u(`Roll back to ${l}`,"rollback","rollback","Restart into the previous firmware and its configuration.")}
            </section>`:p}
      ${r?p:o`<section
              class="firmware-actions firmware-danger"
              aria-label="Danger zone"
            >
              <h3>Danger zone</h3>
              ${l!==null&&n.is_committed===!0?u("Purge previous firmware","purge","purge",`Remove ${l}; rolling back is no longer possible.`):p}
              ${u("Factory default","factory_default","factoryDefault","Reset settings and applications. A hard reset also resets the network address.")}
            </section>`}
    `}renderConfirm(e,t){let i=this.interfaces.state,s=i.firmwareConfirm;return o`<div class="firmware-confirm">
      <p role="alert">
        Confirm ${s?.replace("_"," ")} for ${D(e)}
        (${e.serial}).
        ${s==="rollback"?"The device reboots and restores the previous configuration; application data is not rolled back.":""}
        ${s==="purge"?"The previous firmware is removed and rollback will no longer be possible.":""}
        ${s==="stop_auto"?"Stopping the timer does not commit the firmware.":""}
        ${s==="factory_default"?"The device reboots and removes or resets applications. Hard reset also resets the network address.":""}
      </p>
      ${s==="factory_default"?o`<label
              >Reset mode
              <select
                .value=${i.firmwareMode==="hard"?"hard":"soft"}
                ?disabled=${i.firmwarePending}
                @change=${n=>this.interfaces.update({firmwareMode:n.currentTarget.value==="hard"?"hard":"soft"})}
              >
                <option value="soft">Soft</option>
                <option value="hard">Hard</option>
              </select></label
            >`:p}
      <div class="actions">
        <axis-button
          variant=${s==="factory_default"||s==="purge"?"danger":"brand"}
          .busy=${i.firmwarePending}
          ?disabled=${!t}
          @click=${()=>this.interfaces.firmware.write(e.serial)}
          >Confirm</axis-button
        >
        <axis-button
          ?disabled=${i.firmwarePending}
          @click=${()=>this.interfaces.update({firmwareConfirm:null})}
          >Cancel</axis-button
        >
      </div>
    </div>`}renderFirmwareUpgrade(e,t){let i=this.interfaces.state,s=this.interfaces.firmware,n=this.views.data(e.serial).interfaceResults?.get("firmware_management"),r=Ne(n)?n.status:null,c=r?.active_firmware_part===null,l=t&&!i.firmwarePending&&r!==null&&r.is_committed!==!1&&this.views.resultStatus(e.serial,"firmware_management")==="fresh",d=[...this.interfaces.firmwareMatches(e.serial)].sort((v,x)=>X(v.image.version,x.image.version)),u=i.firmwareImage?d.find(v=>v.image.filename===i.firmwareImage?.filename)??null:null,h=i.firmwareImage?i.firmwareImage.version||i.firmwareImage.filename:i.firmwareFile?.name??"",f=["default","never"].includes(i.firmwareRollback)?i.firmwareRollback:"minutes",m={none:"Keep settings",soft:"Soft factory default",hard:"Hard factory default"}[i.firmwareMode],g={default:"commit by device default",never:"commit manually",boot:"commit on boot",started:"commit after startup"}[i.firmwareCommit],b=f==="default"?"default rollback":f==="never"?"no automatic rollback":`roll back after ${i.firmwareRollback||"?"} minutes`,y=v=>v==="newer"?o`<span class="firmware-badge" data-kind="success">Newer</span>`:v==="older"?o`<span class="firmware-badge" data-kind="warning"
              >Older · downgrade</span
            >`:o`<span class="firmware-badge">Version unknown</span>`;return o`
      <axis-dialog
        class="firmware-upgrade"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"firmware-upgrade-dialog"}
        .heading=${`Upgrade ${D(e)}`}
        .closeDisabled=${i.firmwarePending}
        .preventDrops=${!0}
        @axis-close=${s.closeUpgrade}
        @axis-cancel=${s.closeUpgrade}
        .content=${o`
          <p class="firmware-upgrade-device">
            ${[e.model,e.serial,r?`running ${r.active_firmware_version}`:""].filter(Boolean).join(" \xB7 ")}
          </p>
          ${!l&&!i.firmwarePending?o`<p class="error" role="alert">Firmware status is not fresh, the device is disconnected, or the active firmware needs to be committed. Close this dialog and refresh the interface before upgrading.</p>`:p}
          <fieldset class="firmware-step" ?disabled=${!l}>
            <legend>1 · Choose an image</legend>
            ${d.map(v=>o`<label
                  class="firmware-choice"
                  ?data-selected=${v===u}
                >
                  <input
                    type="radio"
                    name="firmware-image"
                    .checked=${v===u}
                    @change=${()=>s.chooseImage(v)}
                  />
                  <span class="firmware-choice-text">
                    <span>${v.image.version||"Unknown version"}</span>
                    <span class="firmware-choice-meta"
                      >${v.image.filename} · server folder</span
                    >
                  </span>
                  ${y(v.comparison)}
                </label>`)}
            ${d.length?p:o`<p>No images for this model are in the firmware folder. Download one from Published releases, or upload a file.</p>`}
            <div
              class="firmware-choice firmware-upload"
              role="region"
              aria-label="Firmware file drop area"
              ?data-selected=${i.firmwareFile!==null}
              ?data-dragging=${i.firmwareDragging}
              @dragover=${v=>{v.preventDefault(),l&&v.dataTransfer?.types.includes("Files")&&(v.dataTransfer.dropEffect="copy",this.interfaces.update({firmwareDragging:!0}))}}
              @dragleave=${v=>{(!(v.relatedTarget instanceof Node)||!v.currentTarget.contains(v.relatedTarget))&&this.interfaces.update({firmwareDragging:!1})}}
              @drop=${v=>{if(v.preventDefault(),this.interfaces.update({firmwareDragging:!1}),!!l){if(!v.dataTransfer?.files.length){this.interfaces.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Drop one firmware file."});return}s.selectFile(v.dataTransfer.files)}}}
            >
              <span class="firmware-choice-text">
                <span
                  >${i.firmwareFile?`Upload ${i.firmwareFile.name}`:"Upload a .bin file"}</span
                >
                <span class="firmware-choice-meta"
                  >Drop a file here or choose one · up to 1 GiB</span
                >
              </span>
              <axis-button
                class="firmware-choose-file"
                ?disabled=${!l}
                @click=${v=>v.currentTarget.closest("axis-dialog")?.querySelector(".firmware-file")?.click()}
                >Choose file</axis-button
              >
              <input
                class="firmware-file"
                type="file"
                accept=".bin"
                hidden
                ?disabled=${!l}
                @change=${v=>{let x=v.currentTarget;s.selectFile(x.files),x.value=""}}
              />
            </div>
            <p class="firmware-choice-meta">
              Images are matched by model and image metadata. The device checks
              signatures and compatibility.
            </p>
          </fieldset>
          ${h?o`<section
                  class="firmware-summary"
                  aria-labelledby="firmware-summary-heading"
                >
                  <h3 id="firmware-summary-heading">2 · What will happen</h3>
                  <p class="firmware-transition">
                    ${r?.active_firmware_version??"Unknown"} → ${h}
                  </p>
                  <ul>
                    <li>
                      The device reboots and is unreachable for a few minutes.
                    </li>
                    ${!c&&r?.inactive_firmware_version?o`<li>The previous firmware (${r.inactive_firmware_version}) is removed, even if the upgrade fails.</li>`:p}
                    ${i.firmwareDowngrade&&i.firmwareMode!=="hard"?o`<li class="update-warning">Keeping settings is not supported when downgrading; a hard factory default is recommended.</li>`:p}
                    <li>
                      ${i.firmwareMode==="none"?"Settings are kept.":i.firmwareMode==="soft"?"Settings are reset except the network address; applications are removed or reset.":"All settings are reset, including the network address; applications are removed."}
                    </li>
                  </ul>
                </section>`:p}
          <section class="firmware-options" aria-label="Upgrade options">
            <div class="firmware-options-header">
              <div>
                <h3>${h?"3 \xB7 Options":"Options"}</h3>
                <p class="firmware-choice-meta">
                  ${c?m:`${m} \xB7 ${g} \xB7 ${b}`}
                </p>
              </div>
              <axis-button
                .expanded=${i.firmwareOptionsOpen}
                @click=${()=>this.interfaces.update({firmwareOptionsOpen:!i.firmwareOptionsOpen})}
                >${i.firmwareOptionsOpen?"Hide options":"Show options"}</axis-button
              >
            </div>
            ${i.firmwareOptionsOpen?o`<div class="firmware-option-grid">
                    <label for="firmware-mode">Settings</label>
                    <select
                      id="firmware-mode"
                      ?disabled=${!l}
                      .value=${i.firmwareMode}
                      @change=${v=>{let x=v.currentTarget.value;(x==="none"||x==="soft"||x==="hard")&&this.interfaces.update({firmwareMode:x})}}
                    >
                      <option value="none">Keep settings</option>
                      <option value="soft" ?disabled=${c}>
                        Soft factory default
                      </option>
                      <option value="hard">Hard factory default</option>
                    </select>
                    ${c?p:o`<label for="firmware-commit">Commit</label>
                            <select
                              id="firmware-commit"
                              ?disabled=${!l}
                              .value=${i.firmwareCommit}
                              @change=${v=>{let x=v.currentTarget.value;(x==="default"||x==="never"||x==="boot"||x==="started")&&this.interfaces.update({firmwareCommit:x})}}
                            >
                              <option value="default">Device default</option>
                              <option value="never">Manually</option>
                              <option value="boot">On boot</option>
                              <option value="started">After startup</option>
                            </select>
                            <label for="firmware-rollback"
                              >Automatic rollback</label
                            >
                            <span class="firmware-rollback">
                              <select
                                id="firmware-rollback"
                                ?disabled=${!l}
                                .value=${f}
                                @change=${v=>{let x=v.currentTarget.value;this.interfaces.update({firmwareRollback:x==="minutes"?"":x,firmwareFileError:""})}}
                              >
                                <option value="default">Device default</option>
                                <option value="never">Never</option>
                                <option value="minutes">After minutes</option>
                              </select>
                              ${f==="minutes"?o`<input
                                      type="number"
                                      min="1"
                                      inputmode="numeric"
                                      aria-label="Rollback after minutes"
                                      .value=${i.firmwareRollback}
                                      ?disabled=${!l}
                                      @input=${v=>this.interfaces.update({firmwareRollback:v.currentTarget.value,firmwareFileError:""})}
                                    />`:p}
                            </span>`}
                  </div>`:p}
          </section>
          ${i.firmwareFileError?o`<p class="error" role="alert">${i.firmwareFileError}</p>`:p}
          ${i.firmwarePending?o`<p role="status">Uploading firmware and requesting upgrade…</p>`:p}
          <div class="firmware-upgrade-footer">
            <span class="api-method">firmware_management · upgrade</span>
            <div class="actions">
              <axis-button
                ?disabled=${i.firmwarePending}
                @click=${s.closeUpgrade}
                >Cancel</axis-button
              >
              <axis-button
                variant="brand"
                .busy=${i.firmwarePending}
                ?disabled=${!l||!h}
                @click=${()=>{this.interfaces.update({firmwareConfirm:"upgrade"}),s.write(e.serial)}}
                >${i.firmwareImage?`${i.firmwareDowngrade?"Downgrade":"Upgrade"} to ${h}`:i.firmwareFile?"Upgrade with file":"Choose an image"}</axis-button
              >
            </div>
          </div>
        `}
      ></axis-dialog>
    `}};var li=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i}renderMdnsSd(e,t,i){let s=Yi(i);if(!s)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let n=this.interfaces.state,r=n.mdnsEdit?.serial===e.serial?n.mdnsEdit:null,c=r&&!n.mdnsPending&&(s.enabled!==r.previous.enabled||s.friendly_name!==r.previous.friendly_name),l=t&&!n.mdnsPending&&!n.mdnsScanPending&&!n.mdnsScanConfirming&&!r?.conflict&&!c&&this.views.resultStatus(e.serial,"device_configuration.mdnssd")==="fresh",d=Number(n.mdnsScanSeconds),u=/^\d+$/.test(n.mdnsScanSeconds)&&d>=1&&d<=15;return o`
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
      ${r&&r.values.enabled!==r.previous.enabled?o` ${r.values.enabled?p:o`<p>Disabling mDNS-SD may make this device harder to discover on the network.</p>`}
              <axis-button
                ?disabled=${!l}
                @click=${()=>this.interfaces.mdns.save("enabled")}
                >Save enabled state</axis-button
              >`:p}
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
              ?disabled=${!l}
              @click=${()=>this.interfaces.mdns.save("friendly_name")}
              >Save friendly name</axis-button
            >`:p}
      ${r?o`<axis-button
              ?disabled=${n.mdnsPending}
              @click=${this.interfaces.mdns.cancel}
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
        ${u?p:o`<p>Enter a whole number from 1 to 15 seconds.</p>`}
        ${n.mdnsScanConfirming?o`<p>
                  Confirm a ${d}-second scan for
                  ${n.mdnsScanServices.trim()||"an empty service list"}.
                </p>
                <div class="actions">
                  <axis-button
                    ?disabled=${!t||n.mdnsScanPending}
                    @click=${()=>this.interfaces.mdns.scan(e.serial)}
                    >Confirm scan</axis-button
                  >
                  <axis-button
                    @click=${()=>this.interfaces.update({mdnsScanConfirming:!1})}
                    >Cancel scan</axis-button
                  >
                </div>`:o`<axis-button
                ?disabled=${!t||n.mdnsPending||n.mdnsScanPending||!!r||!u}
                @click=${()=>this.interfaces.update({mdnsScanConfirming:!0,mdnsScanError:""})}
                >Review scan</axis-button
              >`}
        ${n.mdnsScanPending?o`<p role="status">
                ${n.mdnsScanSerial===e.serial?"The device is scanning\u2026":"A scan on another device is still running\u2026"}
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
                                ${h.device_services.map(f=>o`<li>
                                      <dl>
                                        <dt>Name</dt>
                                        <dd>${f.name}</dd>
                                        <dt>Port</dt>
                                        <dd>${f.port}</dd>
                                        <dt>TXT</dt>
                                        <dd>${f.txt}</dd>
                                      </dl>
                                    </li>`)}
                              </ul>`:o`<p>No services reported.</p>`}
                      </li>`)}
                </ul>`:o`<p>No devices found.</p>`:p}
      </section>
    `}};var ci=class{constructor(e){this.interfaces=e}renderSirenConfiguration(e,t,i){let s=hn(i);if(!s)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let n=this.interfaces.sirenConfig,r=s.functions.flatMap(c=>c.tasks.map(l=>({function:c,task:l})));return o`
      <h3>Running now</h3>
      <p>As of the last read; Refresh interface reads it again.</p>
      ${r.length?o`<ul
              class="interface-item-list"
              role="list"
              aria-label="Running now"
            >
              ${r.map(({function:c,task:l})=>this.task(e,t,c,l))}
            </ul>`:o`<p>Nothing is running.</p>`}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          @click=${()=>{n.send(e.serial,{action:"stop",stop_all:!0},"Stopped every task")}}
          >Stop all</axis-button
        >
      </div>
      ${this.startForm(e,t,s.functions)}
      <h3>Functions</h3>
      <ul class="interface-item-list" role="list" aria-label="Functions">
        ${s.functions.map(c=>this.function(e,t,c))}
      </ul>
      ${s.maintenance.supported?o`<h3>Maintenance mode</h3>
              <p>
                ${s.maintenance.running?"Maintenance mode is on.":"Maintenance mode is off."}
              </p>
              <div class="actions">
                <axis-button
                  ?disabled=${!t}
                  @click=${()=>{n.send(e.serial,{action:"maintenance",running:!s.maintenance.running},s.maintenance.running?"Stopped maintenance mode":"Started maintenance mode")}}
                  >${s.maintenance.running?"Stop maintenance mode":"Start maintenance mode"}</axis-button
                >
              </div>`:p}
      <h3>Profiles</h3>
      ${s.profiles.length?o`<ul
              class="interface-item-list"
              role="list"
              aria-label="Profiles"
            >
              ${s.profiles.map(c=>this.profile(e,t,c,s.functions))}
            </ul>`:o`<p>No profiles are stored on the device.</p>`}
      ${this.profileForm(e,t)}
    `}setting(e,t,i){let s=this.interfaces.sirenConfig,n=s.value(i.key,i.current),r=i.current===""||i.options.some(([c])=>c===i.current)?i.options:[[i.current,i.current],...i.options];return o`<div class="siren-start">
      <label
        >${i.label}
        <select
          ?disabled=${!t}
          @change=${c=>s.edit(i.key,c.currentTarget.value)}
        >
          ${i.empty!==void 0||i.current===""?o`<option value="" ?selected=${n===""}>
                  ${i.empty??"Not reported"}
                </option>`:p}
          ${r.map(([c,l])=>o`<option value=${c} ?selected=${c===n}>${l}</option>`)}
        </select>
      </label>
      <div class="actions">
        <axis-button
          ?disabled=${!t||n===i.current||n===""&&i.empty===void 0}
          aria-label=${`Change ${i.label.toLowerCase()} of ${i.target}`}
          @click=${()=>{s.send(e.serial,i.change(n),`Changed ${i.label.toLowerCase()} of ${i.target}`)}}
          >Change</axis-button
        >
      </div>
    </div>`}task(e,t,i,s){let n=i.name,r=`${n} task ${s.id}`,l=i.patterns.find(d=>d.name===s.pattern)?.intensities??[];return o`<li>
      <h4>${s.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${n}</dd>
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
      ${l.length?this.setting(e,t,{key:`task:${n}:${s.id}:intensity`,label:"Intensity",target:r,current:s.intensity===null?"":String(s.intensity),options:l.map(d=>[String(d),String(d)]),change:d=>({action:"change-task",function:n,task_id:s.id,setting:"intensity",value:Number(d)})}):p}
      ${i.beamShape?.shapes.length?this.setting(e,t,{key:`task:${n}:${s.id}:beam`,label:"Beam shape",target:r,current:s.beamShape??"",options:i.beamShape.shapes.map(d=>[d,d]),change:d=>({action:"change-task",function:n,task_id:s.id,setting:"beam_shape",value:d})}):p}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          aria-label=${`Stop ${r}`}
          @click=${()=>{this.interfaces.sirenConfig.send(e.serial,{action:"stop",function:n,task_id:s.id},`Stopped ${r}`)}}
          >Stop</axis-button
        >
      </div>
    </li>`}function(e,t,i){let s=this.interfaces.sirenConfig;return o`<li>
      <h4>${i.name}</h4>
      <dl>
        <dt>Kind</dt>
        <dd>${i.functionClass||"Not reported"}</dd>
        <dt>Power</dt>
        <dd>${i.limitedPower?"Limited; fewer intensities":"Full"}</dd>
        <dt>Patterns</dt>
        <dd>${i.patterns.length}</dd>
      </dl>
      ${i.beamShape?.shapes.length?this.setting(e,t,{key:`beam:${i.name}`,label:"Default beam shape",target:i.name,current:i.beamShape.current??"",options:i.beamShape.shapes.map(n=>[n,n]),change:n=>({action:"set-default-beam-shape",function:i.name,beam_shape:n})}):p}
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
              >`:p}
      </div>
    </li>`}remove(e,t,i,s,n){let r=this.interfaces.sirenConfig;return this.interfaces.state.sirenConfigRemoving!==i?o`<axis-button
        variant="danger"
        ?disabled=${!t}
        aria-label=${`Remove ${s}`}
        @click=${()=>r.confirmRemove(i)}
        >Remove</axis-button
      >`:o`<p>Remove ${s} from the device?</p>
      <axis-button
        variant="danger"
        ?disabled=${!t}
        aria-label=${`Remove ${s}`}
        @click=${()=>{r.send(e.serial,n,`Removed ${s}`)}}
        >Remove</axis-button
      >
      <axis-button @click=${()=>r.confirmRemove(null)}
        >Cancel</axis-button
      >`}profile(e,t,i,s){let n=this.interfaces.sirenConfig,r=this.interfaces.state.sirenConfigFunctionDraft.profile===i.name,c=s.filter(l=>l.patterns.length&&!i.functions.some(d=>d.function===l.name));return o`<li>
      <h4>${i.name}</h4>
      <dl>
        <dt>Description</dt>
        <dd>${i.description||"Not reported"}</dd>
        <dt>Starts with the device</dt>
        <dd>${i.resumeOnStartup?"Yes":"No"}</dd>
      </dl>
      ${i.functions.length?o`<ul
              class="interface-item-list"
              role="list"
              aria-label=${`Functions in ${i.name}`}
            >
              ${i.functions.map(l=>this.profileFunction(e,t,i.name,l,s))}
            </ul>`:o`<p>The profile uses no functions yet.</p>`}
      ${r?this.functionForm(e,t,i.name,c):p}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          aria-label=${`Start profile ${i.name}`}
          @click=${()=>{n.send(e.serial,{action:"start-profile",profile:i.name},`Started profile ${i.name}`)}}
          >Start</axis-button
        >
        <axis-button
          ?disabled=${!t}
          aria-label=${`Stop profile ${i.name}`}
          @click=${()=>{n.send(e.serial,{action:"stop",profile:i.name},`Stopped profile ${i.name}`)}}
          >Stop</axis-button
        >
        ${c.length?o`<axis-button
                ?disabled=${!t}
                ?expanded=${r}
                aria-label=${`Add a function to ${i.name}`}
                @click=${()=>n.openFunctionForm(r?"":i.name)}
                >Add function</axis-button
              >`:p}
        ${this.remove(e,t,`profile:${i.name}`,`profile ${i.name}`,{action:"remove-profile",profile:i.name})}
      </div>
    </li>`}profileFunction(e,t,i,s,n){let r=n.find(d=>d.name===s.function),c=r?.patterns.find(d=>d.name===s.pattern)?.intensities??[],l=`${s.function} in ${i}`;return o`<li>
      <h5>${s.function}: ${s.pattern||"Not reported"}</h5>
      <dl>
        <dt>Priority</dt>
        <dd>${s.priority??"Pattern default"}</dd>
      </dl>
      ${c.length?this.setting(e,t,{key:`profile:${i}:${s.function}:intensity`,label:"Intensity",target:l,current:s.intensity===null?"":String(s.intensity),options:c.map(d=>[String(d),String(d)]),change:d=>({action:"change-profile-function",profile:i,function:s.function,setting:"intensity",value:Number(d)})}):p}
      ${r?.beamShape?.shapes.length?this.setting(e,t,{key:`profile:${i}:${s.function}:beam`,label:"Beam shape",target:l,current:s.beamShape??"",empty:"The light's default",options:r.beamShape.shapes.map(d=>[d,d]),change:d=>({action:"change-profile-function",profile:i,function:s.function,setting:"beam_shape_override",value:d||null})}):p}
      <div class="actions">
        ${this.remove(e,t,`function:${i}:${s.function}`,`${s.function} from profile ${i}`,{action:"remove-profile-function",profile:i,function:s.function})}
      </div>
    </li>`}functionForm(e,t,i,s){let n=this.interfaces.state.sirenConfigFunctionDraft,r=this.interfaces.sirenConfig,c=s.find(f=>f.name===n.function),l=c?.patterns.find(f=>f.name===n.pattern),d=(f,m,g)=>o`<option value=${f} ?selected=${f===g}>
        ${m}
      </option>`,u=f=>f===null?"Default":`Default (${f})`,h=f=>m=>r.changeFunction(f,m.currentTarget.value);return o`<div
      class="siren-start"
      role="group"
      aria-label=${`Add a function to ${i}`}
    >
      <label
        >Function
        <select ?disabled=${!t} @change=${h("function")}>
          ${d("","Choose a function",n.function)}
          ${s.map(f=>d(f.name,f.name,n.function))}
        </select>
      </label>
      <label
        >Pattern
        <select ?disabled=${!t||!c} @change=${h("pattern")}>
          ${d("","Choose a pattern",n.pattern)}
          ${(c?.patterns??[]).map(f=>d(f.name,f.name,n.pattern))}
        </select>
      </label>
      <label
        >Intensity
        <select
          ?disabled=${!t||!l?.intensities.length}
          @change=${h("intensity")}
        >
          ${d("",u(l?.defaultIntensity??null),n.intensity)}
          ${(l?.intensities??[]).map(f=>d(String(f),String(f),n.intensity))}
        </select>
      </label>
      <label
        >Priority
        <select
          ?disabled=${!t||!l?.priorities.length}
          @change=${h("priority")}
        >
          ${d("",u(l?.defaultPriority??null),n.priority)}
          ${(l?.priorities??[]).map(f=>d(String(f),String(f),n.priority))}
        </select>
      </label>
      <div class="actions">
        <axis-button
          variant="brand"
          ?disabled=${!t||!n.pattern}
          @click=${()=>{r.addProfileFunction(e.serial)}}
          >Add</axis-button
        >
        <axis-button @click=${()=>r.openFunctionForm("")}
          >Cancel</axis-button
        >
      </div>
    </div>`}profileForm(e,t){let i=this.interfaces.state.sirenConfigProfileDraft,s=this.interfaces.sirenConfig;return o`<h3>Add a profile</h3>
      <div class="siren-start" role="group" aria-label="Add a profile">
        <label
          >Name
          <input
            .value=${i.name}
            maxlength="50"
            ?disabled=${!t}
            @input=${n=>s.changeProfile("name",n.currentTarget.value)}
          />
        </label>
        <label
          >Description (optional)
          <input
            .value=${i.description}
            maxlength="250"
            ?disabled=${!t}
            @input=${n=>s.changeProfile("description",n.currentTarget.value)}
          />
        </label>
        <label class="siren-check"
          ><input
            type="checkbox"
            .checked=${i.resumeOnStartup}
            ?disabled=${!t}
            @change=${n=>s.changeProfile("resumeOnStartup",n.currentTarget.checked)}
          />
          Start the profile again when the device starts</label
        >
        <p>A new profile is empty; add its functions afterwards.</p>
        <div class="actions">
          <axis-button
            variant="brand"
            ?disabled=${!t||!i.name.trim()}
            @click=${()=>{s.addProfile(e.serial)}}
            >Add profile</axis-button
          >
        </div>
      </div>`}startForm(e,t,i){let s=i.filter(f=>f.patterns.length);if(!s.length)return p;let n=this.interfaces.state.sirenConfigDraft,r=this.interfaces.sirenConfig,c=s.find(f=>f.name===n.function),l=c?.patterns.find(f=>f.name===n.pattern),d=(f,m,g)=>o`<option value=${f} ?selected=${f===g}>
        ${m}
      </option>`,u=f=>f===null?"Default":`Default (${f})`,h=f=>m=>r.change(f,m.currentTarget.value);return o`
      <h3>Start a pattern</h3>
      <div class="siren-start" role="group" aria-label="Start a pattern">
        <label
          >Function
          <select ?disabled=${!t} @change=${h("function")}>
            ${d("","Choose a function",n.function)}
            ${s.map(f=>d(f.name,f.name,n.function))}
          </select>
        </label>
        <label
          >Pattern
          <select ?disabled=${!t||!c} @change=${h("pattern")}>
            ${d("","Choose a pattern",n.pattern)}
            ${(c?.patterns??[]).map(f=>d(f.name,f.name,n.pattern))}
          </select>
        </label>
        <label
          >Intensity
          <select
            ?disabled=${!t||!l?.intensities.length}
            @change=${h("intensity")}
          >
            ${d("",u(l?.defaultIntensity??null),n.intensity)}
            ${(l?.intensities??[]).map(f=>d(String(f),String(f),n.intensity))}
          </select>
        </label>
        <label
          >Priority
          <select
            ?disabled=${!t||!l?.priorities.length}
            @change=${h("priority")}
          >
            ${d("",u(l?.defaultPriority??null),n.priority)}
            ${(l?.priorities??[]).map(f=>d(String(f),String(f),n.priority))}
          </select>
        </label>
        <label
          >Duration in seconds (empty uses the default)
          <input
            type="number"
            min="1"
            step="1"
            inputmode="numeric"
            .value=${n.duration}
            ?disabled=${!t}
            @input=${f=>r.change("duration",f.currentTarget.value)}
          />
        </label>
        <p>
          Intensity levels are those the function offers at its current power.
        </p>
        <div class="actions">
          <axis-button
            ?disabled=${!t||!n.pattern}
            @click=${()=>{r.start(e.serial)}}
            >Start</axis-button
          >
        </div>
      </div>
    `}};var lo={light:"Light",siren:"Siren"},sa=a=>lo[a]??a,di=class{constructor(e){this.interfaces=e}renderSirenAndLight(e,t,i){let s=pn(i);if(!s)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let n=this.interfaces.siren;return o`
      <h3>Running now</h3>
      <p>As of the last read; Refresh interface reads it again.</p>
      ${s.status.length?o`<ul
              class="interface-item-list"
              role="list"
              aria-label="Running now"
            >
              ${s.status.map(r=>this.operation(e,t,r))}
            </ul>`:o`<p>Nothing is running.</p>`}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          @click=${()=>{n.stop(e.serial,{all:!0},"Stopped every siren and light")}}
          >Stop all</axis-button
        >
      </div>
      ${this.startForm(e,t,s.patterns)}
      <h3>Profiles</h3>
      ${s.profiles.length?o`<ul
              class="interface-item-list"
              role="list"
              aria-label="Profiles"
            >
              ${s.profiles.map(r=>o`<li>
                    <h4>${r.name}</h4>
                    <dl>
                      <dt>Description</dt>
                      <dd>${r.description||"Not reported"}</dd>
                      <dt>Uses</dt>
                      <dd>
                        ${r.functions.map(sa).join(", ")||"Not reported"}
                      </dd>
                    </dl>
                    <div class="actions">
                      <axis-button
                        ?disabled=${!t}
                        aria-label=${`Start profile ${r.name}`}
                        @click=${()=>{n.startProfile(e.serial,r.name)}}
                        >Start</axis-button
                      >
                      <axis-button
                        ?disabled=${!t}
                        aria-label=${`Stop profile ${r.name}`}
                        @click=${()=>{n.stop(e.serial,{profile:r.name},`Stopped profile ${r.name}`)}}
                        >Stop</axis-button
                      >
                    </div>
                  </li>`)}
            </ul>`:o`<p>No profiles are stored on the device.</p>`}
    `}operation(e,t,i){let s=`${sa(i.function)} ${i.id}`,n=i.function==="light"?{light_id:i.id}:i.function==="siren"?{siren_id:i.id}:null;return o`<li>
      <h4>${i.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${sa(i.function)}</dd>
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
      ${n?o`<div class="actions">
              <axis-button
                ?disabled=${!t}
                aria-label=${`Stop ${s}`}
                @click=${()=>{this.interfaces.siren.stop(e.serial,n,`Stopped ${s}`)}}
                >Stop</axis-button
              >
            </div>`:p}
    </li>`}startForm(e,t,i){if(!i.length)return p;let n=this.interfaces.state.sirenDraft,r=this.interfaces.siren,c=i.find(u=>u.name===n.pattern),l=(u,h,f)=>o`<option value=${u} ?selected=${u===f}>
        ${h}
      </option>`,d=u=>u===null?"Device default":`Device default (${u})`;return o`
      <h3>Sound the siren</h3>
      <div class="siren-start" role="group" aria-label="Sound the siren">
        <label
          >Pattern
          <select
            ?disabled=${!t}
            @change=${u=>r.change("pattern",u.currentTarget.value)}
          >
            ${l("","Choose a pattern",n.pattern)}
            ${i.map(u=>l(u.name,u.name,n.pattern))}
          </select>
        </label>
        <label
          >Intensity
          <select
            ?disabled=${!t||!c?.intensities.length}
            @change=${u=>r.change("intensity",u.currentTarget.value)}
          >
            ${l("",d(c?.defaultIntensity??null),n.intensity)}
            ${(c?.intensities??[]).map(u=>l(String(u),String(u),n.intensity))}
          </select>
        </label>
        <label
          >Priority
          <select
            ?disabled=${!t||!c?.priorities.length}
            @change=${u=>r.change("priority",u.currentTarget.value)}
          >
            ${l("",d(c?.defaultPriority??null),n.priority)}
            ${(c?.priorities??[]).map(u=>l(String(u),String(u),n.priority))}
          </select>
        </label>
        <label
          >Duration in seconds (empty sounds until stopped)
          <input
            type="number"
            min="0"
            step="1"
            inputmode="numeric"
            .value=${n.duration}
            ?disabled=${!t}
            @input=${u=>r.change("duration",u.currentTarget.value)}
          />
        </label>
        <p>
          A start replaces a running siren with the same priority. Intensity
          levels are those the device offers at its current power.
        </p>
        <div class="actions">
          <axis-button
            ?disabled=${!t||!n.pattern}
            @click=${()=>{r.start(e.serial)}}
            >Start</axis-button
          >
        </div>
      </div>
    `}};function j(a){let e=a.indexOf("tnsaxis:"),t=a.indexOf("tns1:"),i=r=>r.replace(/\b(?:tnsaxis|tns1):/g,"").replace(/([A-Z]+)([A-Z][a-z])/g,"$1 $2").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/\//g," ").replace(/\s+/g," ").trim(),s=i(e>=0?a.slice(e+8):t>=0?a.slice(t+5):a),n=e>=0&&t>=0?i(a.slice(t+5,e>t?e:void 0)):"";return{title:s||a,subtitle:n}}function En(a,e,t,i,s,n){if(!a||typeof a!="object"||Array.isArray(a))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;let r=Object.entries(a);if(!r.length)return o`<p>No event instances reported.</p>`;let c=s.trim().toLocaleLowerCase(),l=r.filter(([d,u])=>{let{title:h,subtitle:f}=j(d),m=An(u);return[d,h,f,m].some(g=>g.toLocaleLowerCase().includes(c))});return o`
    <p>Select a topic to see its event definition.</p>
    <label class="event-search">
      Search events
      <input
        type="search"
        .value=${s}
        @input=${d=>n(d.target.value)}
      />
    </label>
    ${l.length===0?o`<p>No matching event topics.</p>`:p}
    <axis-button-list
      .eventContext=${i}
      .label=${"Event topics"}
      .items=${E(l,([d])=>j(d).title).map(([d,u])=>{let{title:h,subtitle:f}=j(d),m=An(u);return o`<li>
          <axis-button
            data-event-topic=${d}
            .pressed=${t===d}
            @click=${()=>e(d)}
            ><span class="application-info">
              <span>${h}</span>
              ${f?o`<span class="application-meta">${f}</span>`:p}
              ${m?o`<span class="application-meta">${m}</span>`:p}
            </span></axis-button
          >
        </li>`})}
    ></axis-button-list>
  `}function Qe(a){return!!a&&typeof a=="object"&&!Array.isArray(a)&&"api_id"in a&&typeof a.api_id=="string"&&"major_version"in a&&typeof a.major_version=="string"}function Pn(a,e,t,i,s,n,r,c){let l=a&&typeof a=="object"&&!Array.isArray(a)?a:null,d=l?Object.entries(l):[],u=d.flatMap(([m,g])=>Qe(g)?[{id:m,api:g}]:[]),h=i.trim().toLocaleLowerCase(),f=u.filter(({api:m})=>[m.api_id,ie(m.api_id),m.major_version,m.version,m.state].some(g=>typeof g=="string"&&g.toLocaleLowerCase().includes(h)));return o`
    <p>Select an API to see its discovery details.</p>
    ${u.length?o`<label class="configuration-search">
            Search APIs
            <input
              type="search"
              .value=${i}
              @input=${m=>r(m.target.value)}
            />
          </label>`:p}
    ${!l||u.length!==d.length?o`<p>
            Some API data could not be displayed; inspect the raw data.
          </p>`:p}
    ${l&&!d.length?o`<p>No Device Configuration APIs reported.</p>`:p}
    ${u.length&&!f.length?o`<p>No matching APIs.</p>`:p}
    ${f.length?o`<axis-button-list
            .eventContext=${c}
            .label=${"Device Configuration APIs"}
            .items=${E(f,({api:m})=>ie(m.api_id)).map(({id:m,api:g})=>o`<li>
                  <axis-button
                    data-configuration-api=${m}
                    .pressed=${e===m}
                    @click=${()=>s(m)}
                  >
                    <span class="application-info">
                      <span>${ie(g.api_id)}</span>
                      <span class="application-meta">
                        ${g.major_version}${typeof g.version=="string"&&g.version?` \xB7 ${g.version}`:""}${typeof g.state=="string"&&g.state?` \xB7 ${g.state}`:""}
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
  `}function Ln(a,e,t,i,s,n){let r=[["API ID","api_id"],["Major version","major_version"],["Version","version"],["State","state"],["REST API","rest_api","rest_api"],["Documentation","doc","doc"],["Model","model","model"],["OpenAPI","rest_openapi","rest_openapi"]];return o`
    <p>
      Discovery details from the last catalog read. Fetching checks the device's
      current advertised paths.
    </p>
    <dl>
      ${r.map(([c,l,d])=>o`<dt>${c}</dt>
            <dd>
              ${typeof a[l]=="string"&&a[l]?a[l]:"Not reported"}
              ${d&&typeof a[l]=="string"&&a[l]?o`<div>
                      <axis-button
                        ?disabled=${!i}
                        .busy=${s?.pending&&s.kind===d}
                        @click=${()=>n(d)}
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
      <axis-button .expanded=${e} @click=${t}
        >${e?"Hide raw data":"Show raw data"}</axis-button
      >
    </div>
    ${e?o`<p>Raw library result; sensitive fields may be omitted.</p>
            <pre>${JSON.stringify(a,null,2)}</pre>`:p}
  `}function An(a){return a&&typeof a=="object"&&"name"in a&&typeof a.name=="string"?a.name:""}function _n(a,e){return e==null?o`<section>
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
    </section>`}function Dn(a){if(!a||typeof a!="object"||Array.isArray(a))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;let e=Object.fromEntries(Object.entries(a)),t=s=>typeof s=="string"&&s?s:"Not reported",i=s=>typeof s=="boolean"?s?"Yes":"No":"Not reported";return o`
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
    ${_n("Sources",e.source)}
    ${_n("Data",e.data)}
    <details>
      <summary>Raw event definition</summary>
      <pre>${JSON.stringify(a,null,2)}</pre>
    </details>
  `}function Rn(a){if(!a||typeof a!="object"||Array.isArray(a))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;let e=Object.entries(a);if(e.some(([n,r])=>{let c=n.startsWith("Sensor.");if(!c&&!/^(Heater|Fan)\./.test(n)||!r||typeof r!="object"||Array.isArray(r))return!0;let l=c?{id:"string",name:"string",celsius:"number",fahrenheit:"number"}:{id:"string",status:"string",status_raw:"string",intensity:"number",time_until_stop:"number"};return Object.entries(r).some(([d,u])=>!Object.hasOwn(l,d)||u!==null&&typeof u!==l[d])}))return o`<pre>${JSON.stringify(a,null,2)}</pre>`;if(!e.length)return o`<p>No temperature devices reported.</p>`;let t=[["Sensor","Sensors"],["Heater","Heaters"],["Fan","Fans"]],i=n=>typeof n=="string"&&n?n:"Not reported",s=(n,r)=>typeof n=="number"&&Number.isFinite(n)?`${n} ${r}`:"Not reported";return o`${t.map(([n,r])=>{let c=E(e.filter(([l])=>l.startsWith(`${n}.`)),([l,d])=>n==="Sensor"&&d&&typeof d=="object"&&"name"in d&&typeof d.name=="string"&&d.name?d.name:l);return c.length?o`
      <section>
        <h3>${r}</h3>
        <ul class="interface-item-list" role="list" aria-label=${r}>
          ${c.map(([l,d])=>{let u=d;return o`<li>
              <h4>
                ${n==="Sensor"&&u.name?i(u.name):l}
              </h4>
              <dl>
                ${n==="Sensor"?o`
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
    `:p})}`}function Fn(a){try{let e=new URL(a);if((e.protocol==="https:"||e.protocol==="http:")&&!e.username&&!e.password)return e}catch{return null}return null}function fe(a,e){return a?o`<p
        class=${e?"error":""}
        role=${e?"alert":"status"}
      >
        ${a}
      </p>`:p}var co={yes:"\u2713",no:"\u2013",failed:"\u2717",unknown:"?"},ke={description:"Read-only device interface data.",opens:"Opens read-only details"},pi=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i;this.mdnsSd=new li(this.views,this.interfaces,this.host);this.siren=new di(this.interfaces);this.sirenConfig=new ci(this.interfaces);this.firmware=new oi(this.views,this.interfaces,this.host);this.renderItems=({name:e,result:t},i={})=>kn(e,t,i.pir,i.ports)??o`<pre>${JSON.stringify(t,null,2)}</pre>`;this.portDefinition={description:"Configure I/O ports and control outputs. Output state is shown as last read; refresh to check for external changes.",opens:"Opens read-only details",notices:()=>fe(this.interfaces.state.portMessage,this.interfaces.state.portFailed),render:e=>this.renderItems(e,{ports:this.portControls(e)})};this.definitions={device_configuration:{...ke,covered:()=>this.interfaces.state.configurationApi!==null,render:({result:e})=>Pn(e,this.interfaces.state.configurationApi,this.interfaces.state.configurationRaw,this.interfaces.state.configurationSearch,this.interfaces.openConfigurationApi,()=>this.interfaces.update({configurationRaw:!this.interfaces.state.configurationRaw}),t=>this.interfaces.update({configurationSearch:t}),this.host.eventContext)},"device_configuration.mdnssd":{description:"View and configure mDNS-SD settings.",opens:"Opens mDNS-SD settings",notices:()=>fe(this.interfaces.state.mdnsMessage,this.interfaces.state.mdnsFailed),render:({device:e,connected:t,result:i})=>this.mdnsSd.renderMdnsSd(e,t,i)},"device_configuration.siren_and_light":{description:"See what the sirens and lights are doing, start or stop them, and run health checks.",opens:"Opens siren and light controls",notices:()=>fe(this.interfaces.state.sirenConfigMessage,this.interfaces.state.sirenConfigFailed),render:e=>this.sirenConfig.renderSirenConfiguration(e.device,this.editable(e,this.interfaces.state.sirenConfigPending),e.result)},event_instances:{description:"Read-only event definitions, not live events.",opens:"Opens read-only details",covered:()=>this.interfaces.state.eventTopic!==null,render:({result:e})=>En(e,this.interfaces.openEvent,this.interfaces.state.eventTopic,this.host.eventContext,this.interfaces.state.eventSearch,t=>this.interfaces.update({eventSearch:t}))},firmware_management:{description:"Read and manage the device firmware.",opens:"Opens firmware upgrades",notices:()=>fe(this.interfaces.state.firmwareMessage,this.interfaces.state.firmwareFailed),covered:()=>this.interfaces.state.firmwareUpgradeOpen,render:({device:e,connected:t,result:i})=>this.firmware.renderFirmware(e,t,i)},io_port_management:{...this.portDefinition,opens:"Opens port controls"},pir_sensor_configuration:{description:"View and configure PIR sensor sensitivity.",opens:"Opens read-only details",notices:()=>fe(this.interfaces.state.pirMessage,this.interfaces.state.pirFailed),render:e=>this.renderItems(e,{pir:{enabled:this.editable(e,this.interfaces.state.pirPending),edit:this.interfaces.state.pirEdit?.serial===e.device.serial?this.interfaces.state.pirEdit:null,start:(t,i)=>this.interfaces.pir.edit(e.device.serial,t,i),change:(t,i)=>this.interfaces.pir.change(t,i),save:()=>{this.interfaces.pir.save()},cancel:()=>this.interfaces.pir.cancel()}})},port_cgi:{...this.portDefinition,notices:e=>{let t=this.views.data(e.serial).portStateError;return o`${t?o`<p class="error" role="alert">
                Could not read output states: ${t}
              </p>`:p}${this.portDefinition.notices?.(e)}`}},siren_and_light:{description:"See what the sirens and lights are doing, and start or stop them.",opens:"Opens siren and light controls",notices:()=>fe(this.interfaces.state.sirenMessage,this.interfaces.state.sirenFailed),render:e=>this.siren.renderSirenAndLight(e.device,this.editable(e,this.interfaces.state.sirenPending),e.result)},temperature_control:{...ke,render:({result:e})=>Rn(e)}}}definition(e){return Object.hasOwn(this.definitions,e)?this.definitions[e]:ke}editable({device:e,connected:t,pending:i,name:s},n){return t&&!i&&!n&&this.views.resultStatus(e.serial,s)==="fresh"}portControls(e){let{device:t}=e;return{states:this.views.data(t.serial).portStates,enabled:this.editable(e,this.interfaces.state.portPending),edit:this.interfaces.state.portEdit?.serial===t.serial?this.interfaces.state.portEdit:null,start:(i,s,n,r)=>this.interfaces.ports.edit(t.serial,i,s,n,r),change:(i,s)=>this.interfaces.ports.change(i,s),save:()=>{this.interfaces.ports.save()},cancel:()=>this.interfaces.ports.cancel(),toggle:(i,s)=>{this.interfaces.ports.toggle(t.serial,i,s)},toggleManaged:(i,s)=>{this.interfaces.ports.toggleManaged(t.serial,i,s)}}}renderInterfaceDialog(e,t){let i=this.interfaces.state.selected,s=this.views.data(e.serial).interfaces?.find(F=>F.name===i),n=i?Ke(i,s?.configuration_api_id).title:"",r=i?this.views.pending(e.serial,this.interfaces.readKey(i)):!1,c=i?this.views.resultRefresh(e.serial,i)?.error:"",l=this.views.data(e.serial).interfaceResults,d=this.interfaces.state.eventTopic,u=l?.get("event_instances"),h=d!==null&&u!==null&&typeof u=="object"&&!Array.isArray(u)&&Object.hasOwn(u,d),f=h?Object.entries(u).find(([F])=>F===d)?.[1]:void 0,m=d!==null?j(d):null,g=this.interfaces.state.configurationApi,b=l?.get("device_configuration"),y=g!==null&&b&&typeof b=="object"&&!Array.isArray(b)?Object.entries(b).find(([F])=>F===g)?.[1]:void 0,v=Qe(y)?y:null,x=i?this.definition(i):ke;return o`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${i?`Interface: ${n}`:"Interface details"}
        .covered=${x.covered?.()??!1}
        .autofocusClose=${!0}
        .closeDisabled=${this.interfaces.state.firmwarePending}
        @axis-close=${this.interfaces.close}
        @axis-cancel=${this.interfaces.close}
        .extraControls=${o`
          <axis-button
            .busy=${r}
            ?disabled=${!t||r||!i||this.interfaces.state.mdnsPending||this.interfaces.state.mdnsScanPending||this.interfaces.state.pirPending||this.interfaces.state.portPending||this.interfaces.state.sirenPending||this.interfaces.state.sirenConfigPending||this.interfaces.state.firmwarePending}
            @click=${()=>i&&this.interfaces.show(e.serial,i,!0)}
            >Refresh interface</axis-button
          >
        `}
        .content=${o`
          <p>${x.description}</p>
          ${x.notices?.(e)??p}
          ${r&&!(i&&l?.has(i))?o`<p role="status">Reading interface…</p>`:p}
          ${c?o`<p class="error" role="alert">${c}</p>
                  <axis-button
                    ?disabled=${!t||r}
                    @click=${()=>i&&this.interfaces.show(e.serial,i,!0)}
                    >Retry ${n}</axis-button
                  >`:p}
          ${i&&l?.has(i)?(x.render??this.renderItems)({device:e,connected:t,pending:r,name:i,result:l.get(i)}):p}
        `}
      ></axis-dialog>
      <axis-dialog
        class="configuration-api-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"configuration-api-details-dialog"}
        .heading=${v?`API: ${ie(v.api_id)} (${v.major_version})`:"API details"}
        .autofocusClose=${!0}
        @axis-close=${this.interfaces.closeConfigurationApi}
        @axis-cancel=${this.interfaces.closeConfigurationApi}
        .content=${v?Ln(v,this.interfaces.state.configurationApiRaw,()=>this.interfaces.update({configurationApiRaw:!this.interfaces.state.configurationApiRaw}),t,this.interfaces.state.configurationResource,F=>{this.interfaces.readConfigurationResource(e.serial,v.api_id,v.major_version,F)}):o`<p>This API is no longer reported.</p>`}
      ></axis-dialog>
      ${this.firmware.renderFirmwareUpgrade(e,t)}
      <axis-dialog
        class="event-instance-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-instance-details-dialog"}
        .heading=${m?`Event: ${m.title}`:"Event details"}
        .extraHeader=${m?.subtitle?o`<p class="application-meta">${m.subtitle}</p>`:p}
        .autofocusClose=${!0}
        @axis-close=${this.interfaces.closeEvent}
        @axis-cancel=${this.interfaces.closeEvent}
        .content=${h?o`<p>Read-only event definition, not a live event.</p>
                ${Dn(f)}`:o`<p>This event is no longer reported.</p>`}
      ></axis-dialog>
    `}renderDeviceActions(e,t){let i=this.interfaces.state,s=!t||i.restartPending||i.firmwarePending;return o`<axis-card class="device-actions">
      <h3>Device actions</h3>
      ${i.restartConfirming?o`<p>Restart ${D(e)} (${e.serial})?</p>
              <div class="actions">
                <axis-button
                  variant="brand"
                  .busy=${i.restartPending}
                  ?disabled=${i.restartPending||!t}
                  @click=${()=>this.interfaces.restart(e)}
                  >Confirm restart</axis-button
                >
                <axis-button
                  ?disabled=${i.restartPending}
                  @click=${()=>this.interfaces.update({restartConfirming:!1})}
                  >Cancel</axis-button
                >
              </div>`:o`<div class="actions">
              <axis-button
                ?disabled=${s}
                @click=${()=>this.interfaces.update({restartMessage:"",restartConfirming:!0})}
                >Restart device</axis-button
              >
              <axis-button
                ?disabled=${s}
                @click=${()=>{this.interfaces.firmware.start(e.serial,"upgrade")}}
                >Upgrade firmware…</axis-button
              >
              <axis-button
                ?disabled=${s}
                @click=${()=>{this.interfaces.firmware.start(e.serial,"factory_default")}}
                >Factory default…</axis-button
              >
            </div>`}
      ${i.restartMessage?o`<p role=${i.restartFailed?"alert":"status"}>
              ${i.restartMessage}
            </p>`:p}
    </axis-card>`}renderSavedView(e,t){if(this.host.state.deviceView==="Health"){let g=this.views.refresh(e.serial,"Health")?.error;return o`
        ${g?o`<p class="error" role="alert">${g}</p>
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
        ${this.renderDeviceActions(e,t)}
      `}let{apis:i,interfaces:s}=this.views.data(e.serial),n=i?.some(g=>g.id==="device-config"),r=this.views.data(e.serial).interfaceResults?.get("device_configuration"),c=n&&r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r):[],l=this.views.resultRefresh(e.serial,"device_configuration")?.error,d=[...this.interfaces.state.showDiscoveryApis?(i??[]).map(g=>({source:"discovery",name:g.name||g.id,api:g})):[],...this.interfaces.state.showConfigurationApis?c.flatMap(([g,b])=>Qe(b)?[{source:"configuration",name:ie(b.api_id),id:g,api:b}]:[]):[]],u=E(s??[],g=>Ke(g.name,g.configuration_api_id).title),h=u.filter(g=>g.supported||g.availability==="unknown"||g.name==="firmware_management"),f=u.filter(g=>!g.supported&&g.availability!=="unknown"&&g.name!=="firmware_management"),m=g=>{let b=Ke(g.name,g.configuration_api_id),y=ei(g.name),v=g.availability==="unknown",{identity:x,facts:F}=fn(g),C=y?`Opens ${Ge(y)}`:this.definition(g.name).opens;return o`<li>
        <axis-button
          data-interface=${g.name}
          title=${C===ke.opens?C:p}
          class=${g.name==="applications"?"application-trigger":g.name==="api_discovery"?"api-trigger":""}
          .pressed=${this.interfaces.state.selected===g.name}
          .busy=${this.views.pending(e.serial,this.interfaces.readKey(g.name))}
          ?disabled=${!t||!g.supported&&!v&&g.name!=="firmware_management"||this.interfaces.state.restartPending}
          @click=${()=>this.interfaces.show(e.serial,g.name)}
        >
          <span class="application-info">
            <span class="view-label">
              ${b.title}
              ${y?p:o`<axis-view-status
                      aria-hidden="true"
                      .state=${this.views.resultStatus(e.serial,g.name)}
                      .refreshedAt=${this.views.resultRefresh(e.serial,g.name)?.refreshedAt??null}
                    ></axis-view-status>`}
            </span>
            <span class="application-meta">${x}</span>
            <span class="application-meta"
              >${F.map((M,_e)=>o`${_e?" \xB7 ":""}<span aria-hidden="true"
                      >${co[M.state]}</span
                    >
                    ${M.text}`)}</span
            >
            ${C===ke.opens?p:o`<span class="application-meta">${C}</span>`}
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
                      @change=${g=>this.interfaces.update({showDiscoveryApis:g.target.checked})}
                    />
                    API Discovery</label
                  >
                  <label
                    ><input
                      type="checkbox"
                      .checked=${this.interfaces.state.showConfigurationApis}
                      @change=${g=>this.interfaces.update({showConfigurationApis:g.target.checked})}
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
        ${this.host.state.deviceView==="APIs"&&n&&l?o`<p class="error" role="alert">
                  Device Configuration discovery failed: ${l}
                </p>
                <axis-button
                  ?disabled=${!t||this.views.pending(e.serial,this.interfaces.readKey("device_configuration"))}
                  @click=${()=>this.interfaces.refreshConfigurationCatalog(e.serial)}
                  >Retry Device Configuration</axis-button
                >`:p}
        ${this.host.state.deviceView==="APIs"&&n&&this.views.pending(e.serial,this.interfaces.readKey("device_configuration"))?o`<p role="status">Reading Device Configuration APIs…</p>`:p}
        ${this.host.state.deviceView==="APIs"&&n&&r!==void 0&&(!r||typeof r!="object"||Array.isArray(r)||c.some(([,g])=>!Qe(g)))?o`<p>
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
        ${this.host.state.deviceView==="Interfaces"&&h.length?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"Interfaces"}
                .items=${h.map(m)}
              ></axis-button-list>`:p}
        ${this.host.state.deviceView==="Interfaces"&&f.length?o`<details class="unsupported-interfaces">
                <summary>
                  Unsupported interfaces (${f.length})
                </summary>
                <axis-button-list
                  .eventContext=${this.host.eventContext}
                  .label=${"Unsupported interfaces"}
                  .items=${f.map(m)}
                ></axis-button-list>
              </details>`:p}
        ${this.host.state.deviceView==="APIs"&&i?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"APIs"}
                .items=${E(d,g=>g.name).map(g=>{if(g.source==="configuration"){let{api:C,id:M}=g;return o`<li>
                      <axis-button
                        data-configuration-api=${M}
                        @click=${()=>this.interfaces.openConfigurationApiFromPage(M)}
                      >
                        <span class="application-info">
                          <span>${g.name}</span>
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
                    </li>`}let{api:b}=g,y=b.interface_name||(b.id?s?.find(C=>C.api_id===b.id&&C.supported)?.name:void 0),v=y?ei(y):null,x=Fn(b.doc_link),F=y?v?`Opens ${Ge(v)}`:y==="io_port_management"?`Opens port controls: ${y}`:`Opens read-only details: ${y}`:x?b.doc_link:"Documentation unavailable";return o`<li>
                    <axis-button
                      data-interface=${y??p}
                      aria-label=${y?b.name||b.id:p}
                      title=${y?F:p}
                      href=${!y&&x?x.href:p}
                      target=${!y&&x?"_blank":p}
                      rel=${!y&&x?"noopener noreferrer":p}
                      .busy=${!!(y&&this.views.pending(e.serial,this.interfaces.readKey(y)))}
                      ?disabled=${y?!t||this.interfaces.state.restartPending:!x}
                      @click=${()=>y&&this.interfaces.show(e.serial,y)}
                    >
                      <span class="application-info">
                        <span class="view-label">
                          ${b.name||b.id}
                          ${y&&!v?o`<axis-view-status
                                  aria-hidden="true"
                                  .state=${this.views.resultStatus(e.serial,y)}
                                  .refreshedAt=${this.views.resultRefresh(e.serial,y)?.refreshedAt??null}
                                ></axis-view-status>`:p}
                        </span>
                        <span class="application-meta">
                          API Discovery · ID: ${b.id} — Version
                          ${b.version||"Unknown"} — Status:
                          ${b.status||"Unknown"}
                        </span>
                        <span class="application-meta"> ${F} </span>
                      </span>
                    </axis-button>
                  </li>`})}
              ></axis-button-list>`:p}
      </axis-card>
    `}};var Mn=k`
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
    font-size: var(--axis-font-size-small);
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
  .pir-controls,
  .siren-start {
    display: grid;
    align-content: start;
    gap: var(--axis-space-2);
  }
  .pir-controls p,
  .siren-start p {
    margin: 0;
  }
  .release-list,
  .release-older {
    display: grid;
    list-style: none;
    margin: 0;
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
  .release-row > .application-info {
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
  .release-older li + li,
  .release-older li:first-child {
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .release-progress {
    display: grid;
    flex-shrink: 0;
    gap: var(--axis-space-1);
    justify-items: end;
    min-inline-size: 8rem;
    font-size: var(--axis-font-size-small);
  }
  .release-progress progress {
    inline-size: 100%;
  }
  .pir-controls input:not([type="range"]),
  .pir-controls select,
  .siren-start input,
  .siren-start select {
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
`;var Tn=k`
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
  .device-views {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  .device-views axis-button {
    flex: none;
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
  .cache-warning {
    color: var(--axis-color-warning);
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
  .connection-status [role="status"] {
    position: absolute;
    clip-path: inset(50%);
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    white-space: nowrap;
  }
`;var ui=class{constructor(e,t){this.events=e;this.host=t;this.closeEventLog=()=>{let e=this.events.selection;this.events.closeSelection(),e&&T(this.host.updateComplete(),()=>this.host.root(),{selector:"[data-live-event-topic]",attribute:"data-live-event-topic",value:e.topic,fallback:e.topic===null?"[data-event-all]":void 0})}}renderEvents(){return o`
      <section>
        <h3>Events</h3>
        <p role=${this.events.state==="error"?"alert":"status"}>
          ${this.events.status()}
        </p>
        ${this.events.state==="error"?o`<axis-button
                data-event-retry
                ?disabled=${this.host.state.status!=="connected"}
                @click=${()=>this.events.start()}
                >Retry</axis-button
              >`:p}
        ${this.events.dropped?o`<p class="events-dropped">
                ${this.events.droppedMessage()}
              </p>`:p}
        ${this.events.state==="live"&&!this.events.entries.length?o`<p>Waiting for events.</p>`:p}
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Event topics"}
          .items=${[o`<li>
              <axis-button
                data-event-all
                @click=${()=>this.events.select(null)}
                >View all events</axis-button
              >
            </li>`,...E([...this.events.groups],e=>j(e).title).map(e=>{let{title:t,subtitle:i}=j(e),s=this.events.groupSources(e),n=s.reduce((l,[,{latest:d}])=>!l||d.sequence>l.sequence?d:l,null),r=s.reduce((l,[,d])=>l+d.count,0),c=this.events.groupStatus(e);return o`<li>
                <axis-button
                  data-live-event-topic=${e}
                  @click=${()=>this.events.select(e)}
                >
                  <span class="application-info"
                    ><span>${t}</span
                    >${i?o`<span class="application-meta">${i}</span>`:p}${n?o`<span class="application-meta"
                            >${r.toLocaleString("en-US")}
                            ${r===1?"event":"events"}, last at
                            ${he(n.received)}</span
                          >`:p}${c?o`<span class="application-meta event-unsupported"
                            >${c}</span
                          >`:p}</span
                  >
                </axis-button>
              </li>`})]}
        ></axis-button-list>
      </section>
    `}renderEventRow(e,t){let i=[t?j(e.group).title:"",e.sourceLabel,e.state?`state "${e.state}"`:"",e.operation,e.reading].filter(Boolean);return o`<li>
      <details>
        <summary>
          <time>${he(e.received)}</time> ${i.join(" \xB7 ")}
        </summary>
        <pre>${e.text}</pre>
      </details>
    </li>`}renderEventLog(){let t=this.events.selection?.topic??null;return o`
      <axis-dialog
        class="event-log"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-log-dialog"}
        .heading=${t===null?"All events":j(t).title}
        .autofocusClose=${!0}
        @axis-close=${this.closeEventLog}
        @axis-cancel=${this.closeEventLog}
        .content=${t===null?this.renderAllEvents():this.renderTopicEvents(t)}
      ></axis-dialog>
    `}renderAllEvents(){let e=this.events.newestFirst(null);return o`
      ${e.length===0?o`<p>No events received yet.</p>`:p}
      <ol class="live-events">
        ${Xe(e,t=>t.sequence,t=>this.renderEventRow(t,!0))}
      </ol>
    `}renderTopicEvents(e){let t=this.events.groupSources(e),i=this.events.selectedSource();if(!i)return o`<p>No events received yet.</p>`;let[s,{latest:n}]=i,r=this.events.sourceHistory(e,s).filter(l=>l.sequence!==n.sequence),c=vn(n.support);return o`
      <div class="event-sources">
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Event sources"}
          .items=${t.map(([l,{latest:d,count:u}])=>o`<li>
                <axis-button
                  data-event-source=${d.sourceLabel}
                  .pressed=${l===s}
                  @click=${()=>this.events.selectSource(l)}
                  ><span class="application-info">
                    <span>${d.sourceLabel}</span>
                    ${d.reading?o`<span class="application-meta">${d.reading}</span>`:p}
                    <span class="application-meta"
                      >${[d.state?`state "${d.state}"`:"",d.operation].filter(Boolean).join(" \xB7 ")}</span
                    >
                    <span class="application-meta"
                      >${he(d.received)} ·
                      ${u.toLocaleString("en-US")}
                      ${u===1?"event":"events"}</span
                    >
                  </span></axis-button
                >
              </li>`)}
        ></axis-button-list>
      </div>
      ${c?o`<p class="event-support">${c}</p>`:p}
      <p>Topic: <code>${n.topic||e}</code></p>
      <section class="event-raw" aria-label="Latest event">
        <h3>Latest event from ${n.sourceLabel}</h3>
        <p>Received at <time>${he(n.received)}</time></p>
        <pre>${n.text}</pre>
      </section>
      ${r.length?o`<section aria-label="Earlier events">
              <h3>Earlier events from ${n.sourceLabel}</h3>
              <ol class="live-events">
                ${Xe(r,l=>l.sequence,l=>this.renderEventRow(l,!1))}
              </ol>
            </section>`:p}
    `}};var mi=a=>a==="https"?443:80;function po(a,e){let t=Number(a.get("port")),i=String(a.get("web_proto")??"");return e?.web_proto===i&&e.port===t?t:t===mi(i)?0:t}function hi(a,e){let t=i=>String(a.get(i)??"");return{host:t("host"),port:po(a,e),username:t("username"),password:t("password"),web_proto:t("web_proto"),verify_ssl:a.has("verify_ssl")}}var fi=class{constructor(e){this.host=e;this.registration=null;this.saving=!1;this.saveError="";this.settings=null;this.settingsPending=!1;this.settingsError="";this.connectionEdited=!1;this.connectionTest=null;this.portDrafts=new WeakMap;A(this,["registration","saving","saveError","settings","settingsPending","settingsError","connectionEdited","connectionTest"],()=>e.requestUpdate())}openRegistration(e){this.host.events.close(),this.connectionTest=null,this.registration=e,this.saveError="",this.host.state.selected=""}registrationBlock(e){let t=this.host.discovery();if(t?.status==="scanning")return"Wait for discovery to finish before testing the connection.";let i=B(e.macaddress)??e.macaddress;return t?.status==="complete"&&t.devices.some(n=>n.host===e.host&&(B(n.macaddress)??n.macaddress)===i)?"":"This device was not confirmed. Close this form and run discovery again."}async submitRegistration(e){e.preventDefault();let t=e.currentTarget;t instanceof HTMLFormElement&&await this.saveRegistration(new FormData(t),()=>{let i=t.querySelector('input[name="password"]');i&&(i.value="")})}async saveRegistration(e,t=()=>{}){let i=this.registration;if(!i||this.registrationBlock(i)||this.saving||this.connectionTest?.pending)return;let s=hi(e);if(this.connectionVerified(s)){t(),this.connectionTest=null,this.saving=!0,this.saveError="";try{let n=await Ta(this.host.connection,{...s,host:i.host,alias:String(e.get("alias")??"")});if(this.registration!==i)return;this.registration=null,this.saving=!1,this.host.state.selected=n,this.host.state.deviceView="Health";let r=this.host.root().querySelector(".dialog-content");r&&(r.scrollTop=0),await this.host.refreshDevices()}catch(n){this.registration===i&&(this.saveError=n.message)}finally{this.registration===i&&(this.saving=!1)}}}async openSettings(e){let t=this.host.events;t.selection&&t.closeSelection(),t.suspend(),this.connectionTest=null,this.connectionEdited=!1;let i={serial:e};this.settingsError="",this.settings=i;try{let s=await Ia(this.host.connection,e);if(this.settings!==i)return;this.settings={serial:e,value:s},await this.host.updateComplete(),this.host.root().querySelector(".settings-form input")?.focus()}catch(s){this.settings===i&&(this.settingsError=s.message)}}async closeSettings(){this.settings=null,this.connectionTest=null,this.host.events.open&&this.host.state.status==="connected"&&this.host.events.start(),await this.host.updateComplete(),this.host.root().querySelector(".settings-trigger")?.focus()}async submitSettings(e){e.preventDefault();let t=e.currentTarget;t instanceof HTMLFormElement&&await this.saveSettings(new FormData(t))}async saveSettings(e){let t=this.settings;if(!t?.value||this.settingsPending||this.connectionTest?.pending)return;let i=hi(e,t.value.device);if(!(this.needsConnectionTest(i,t.value)&&!this.connectionVerified(i))){this.settingsError="",this.settingsPending=!0;try{let s=await za(this.host.connection,t.serial,{...i,alias:String(e.get("alias")??"")});if(this.settings!==t)return;this.host.replaceDevice(t.serial,s.device),this.settingsPending=!1,this.closeSettings(),s.connection_changed&&this.host.connectionChanged(t.serial)}catch(s){this.settings===t&&(this.settingsError=s.message)}finally{this.settings===t&&(this.settingsPending=!1)}}}async testConnection(e){let t=e.currentTarget,i=t instanceof HTMLElement?t.closest("form"):null;!i||this.connectionTest?.pending||!i.reportValidity()||await this.runConnectionTest(new FormData(i))}async runConnectionTest(e){if(this.connectionTest?.pending)return;let t=this.registration,i=this.settings?.value?.device;if(!t&&!i||t&&this.registrationBlock(t))return;let s=hi(e,i),n={pending:!0};this.connectionTest=n,this.settingsError="",this.saveError="";try{let r=i?await this.host.connection.callWS("device/test-connection",{...s,device:i.serial}):await this.host.connection.callWS("devices/test-connection",s);this.connectionTest===n&&(this.connectionTest={pending:!1,draft:s,message:`Connection successful (serial: ${r}).`})}catch(r){this.connectionTest===n&&(this.connectionTest={pending:!1,failed:!0,message:r.message})}}connectionVerified(e){let t=this.connectionTest?.draft;return t!==void 0&&JSON.stringify(t)===JSON.stringify(e)}needsConnectionTest(e,t){let{device:i,username:s}=t;return e.host.trim()!==i.host||e.port!==i.port||e.web_proto!==i.web_proto||e.verify_ssl!==i.verify_ssl||e.username.trim()!==s||e.password!==""}updateConnectionTest(e){this.connectionTest?.pending||!(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)||e.target.name==="alias"||!(e.currentTarget instanceof HTMLFormElement)||e.type==="input"&&e.target instanceof HTMLSelectElement||this.connectionFieldsChanged(new FormData(e.currentTarget))}connectionFieldsChanged(e){this.connectionTest=null,this.saveError="",this.settingsError="";let t=this.settings?.value;t&&(this.connectionEdited=this.needsConnectionTest(hi(e,t.device),t))}switchPortProtocol(e,t){let i=e.currentTarget;if(!(i instanceof HTMLSelectElement))return;let s=i.form?.elements.namedItem("port");if(!(s instanceof HTMLInputElement))return;let n=this.portDrafts.get(i)??{protocol:t,ports:new Map};n.ports.set(n.protocol,s.value),n.protocol=i.value,s.value=n.ports.get(n.protocol)??String(mi(n.protocol)),this.portDrafts.set(i,n)}};var In=we(class extends Z{constructor(){super(...arguments),this.key=p}render(a,e){return this.key=a,e}update(a,[e,t]){return e!==this.key&&(zt(a),this.key=e),t}});var gi=class{constructor(e,t){this.controller=e;this.host=t}renderSettings(){let e=this.controller.settings?.value;return o`
      <axis-card>
        <h3>Device settings</h3>
        <p>These settings affect how Axis connects, not the device itself.</p>
        ${!e&&this.controller.settingsError?o`<p class="error" role="alert">${this.controller.settingsError}</p>`:p}
        ${e?this.renderSettingsForm(e):this.controller.settingsError?o`<div class="actions">
                  <axis-button @click=${()=>this.controller.closeSettings()}
                    >Back</axis-button
                  >
                </div>`:o`<p role="status">Reading settings…</p>`}
      </axis-card>
    `}renderRegistration(e){let t=this.controller.registrationBlock(e);return In(e.host,o`
        <axis-card>
          <h3>Save discovered device</h3>
          <p>
            ${t&&this.host.discovery()?.status!=="scanning"?t:"Enter the device credentials to read its identity and save it locally."}
          </p>
          ${this.renderSettingsForm(e,t)}
        </axis-card>
      `)}connectionStatus(e){let t=this.controller.connectionTest;return t?.pending?"Testing the connection\u2026":t?.failed?"":t?.draft?t.message??"":e?"Test the connection before saving.":""}renderSettingsForm(e,t=""){let i=!("device"in e),s=i?this.controller.saving:this.controller.settingsPending,n=this.controller.connectionTest?.pending??!1,r=i?"Save device":"Save settings",c=this.controller.connectionTest,l=(i||this.controller.connectionEdited)&&!c?.draft,d=i?this.controller.saveError:this.controller.settingsError,u=i?e.name.trim()||e.host:D({...e.device,alias:""}),h=i?"https":e.device.web_proto,f=(i?0:e.device.port)||mi(h);return o`
      <form
        class="settings-form"
        method="post"
        @submit=${m=>i?this.controller.submitRegistration(m):this.controller.submitSettings(m)}
        @input=${m=>this.controller.updateConnectionTest(m)}
        @change=${m=>this.controller.updateConnectionTest(m)}
        @keydown=${m=>{m.key!=="Enter"||m.isComposing||!(m.target instanceof HTMLInputElement)||m.target.type==="checkbox"||(m.preventDefault(),!s&&!n&&!t&&!l&&m.currentTarget instanceof HTMLFormElement&&m.currentTarget.requestSubmit())}}
      >
        <fieldset ?disabled=${s||n}>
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
        <fieldset ?disabled=${s||n}>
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
              .value=${String(f)}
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
              placeholder=${i?p:"Keep current password"}
              ?required=${i}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${s||n}>
          <legend>Advanced</legend>
          <label>
            Protocol
            <select
              name="web_proto"
              @change=${m=>this.controller.switchPortProtocol(m,h)}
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
            ?disabled=${s||n||l||!!t}
          >
            ${r}
          </axis-button>
          <axis-button
            type="button"
            .busy=${n}
            ?disabled=${s||n||!!t}
            @click=${m=>this.controller.testConnection(m)}
          >
            Test connection
          </axis-button>
          <axis-button
            type="button"
            ?disabled=${s}
            @click=${m=>i?this.host.dismissDevice(m):this.controller.closeSettings()}
          >
            Cancel
          </axis-button>
        </div>
        ${pe("error",d||(c?.failed?c.message:""))}
        ${pe("status",t||this.connectionStatus(l))}
      </form>
    `}};var uo=k`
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
    --axis-font-size-x-small: 0.75rem;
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
`,zn=document.createElement("style");zn.textContent=uo.cssText;document.head.append(zn);var Ae=k`
  :host {
    display: block;
    min-inline-size: 0;
  }

  /* Headings: h1 the page, h2 a dialog, h3 a section, h4 and h5 an item. */
  h1,
  h2,
  h3,
  h4,
  h5,
  legend {
    font-weight: var(--axis-font-weight-medium);
    overflow-wrap: anywhere;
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
    margin-block-start: var(--axis-space-2);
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
    overflow-wrap: anywhere;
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
  .group {
    min-inline-size: 0;
    padding: var(--axis-space-3);
    border: var(--axis-border-width) solid var(--axis-color-border);
    border-radius: var(--axis-radius-control);
    background: var(--axis-color-surface-muted);
    overflow-wrap: anywhere;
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
  a {
    color: var(--axis-color-primary);
  }
  summary {
    cursor: pointer;
  }
  :focus-visible {
    outline: var(--axis-focus-ring);
    outline-offset: 2px;
  }
`;var qn=k`:host {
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
`;var ho=Object.defineProperty,fo=Object.getOwnPropertyDescriptor,ae=(a,e,t,i)=>{for(var s=i>1?void 0:i?fo(e,t):e,n=a.length-1,r;n>=0;n--)(r=a[n])&&(s=(i?r(e,t,s):r(s))||s);return i&&s&&ho(e,t,s),s},I=class extends z{constructor(){super(...arguments),this.hasSlotController=new ye(this,"footer","header","media","header-actions","footer-actions","actions"),this.appearance="outlined",this.withHeader=!1,this.withMedia=!1,this.withFooter=!1,this.withHeaderActions=!1,this.withFooterActions=!1,this.orientation="vertical"}willUpdate(a){this.withHeader=this.hasSlotController.test("header","withHeader"),this.withMedia=this.hasSlotController.test("media","withMedia"),this.withFooter=this.hasSlotController.test("footer","withFooter"),super.willUpdate(a)}render(){if(this.orientation==="horizontal")return o`
        <slot name="media" part="media" class="media"></slot>
        <div part="body" class="body"><slot></slot></div>
        <slot name="actions" part="actions" class="actions"></slot>
      `;let a=this.hasSlotController.test("header-actions","withHeaderActions"),e=this.hasSlotController.test("footer-actions","withFooterActions");return o`
      <slot name="media" part="media" class="media"></slot>

      <div
        part="header"
        class=${qe({header:!0,"has-actions":a})}
      >
        <slot name="header"></slot>
        <slot name="header-actions"></slot>
      </div>

      <div part="body" class="body"><slot></slot></div>

      <div
        part="footer"
        class=${qe({footer:!0,"has-actions":e})}
      >
        <slot name="footer"></slot>
        <slot name="footer-actions"></slot>
      </div>
    `}};I.css=[Tt,qn];ae([w({reflect:!0})],I.prototype,"appearance",2);ae([w({attribute:"with-header",type:Boolean,reflect:!0})],I.prototype,"withHeader",2);ae([w({attribute:"with-media",type:Boolean,reflect:!0})],I.prototype,"withMedia",2);ae([w({attribute:"with-footer",type:Boolean,reflect:!0})],I.prototype,"withFooter",2);ae([w({attribute:"with-header-actions",type:Boolean,reflect:!0})],I.prototype,"withHeaderActions",2);ae([w({attribute:"with-footer-actions",type:Boolean,reflect:!0})],I.prototype,"withFooterActions",2);ae([w({reflect:!0})],I.prototype,"orientation",2);I=ae([G("wa-card")],I);I.disableWarning?.("change-in-update");var na=class extends I{static get styles(){return[I.styles,k`
        :host {
          --spacing: var(--axis-space-4);
          --wa-panel-border-radius: var(--axis-radius-card);
          --wa-panel-border-width: var(--axis-border-width);
          --wa-panel-border-style: solid;
          --wa-shadow-s: none;
          min-inline-size: 0;
        }
      `]}};customElements.define("axis-card",na);var mo=[["architecture","Architecture"],["brand","Brand"],["build_date","Build date"],["hardware_id","Hardware ID"],["product_short_name","Product short name"],["product_type","Product type"],["product_variant","Product variant"],["soc","SoC"],["soc_serial_number","SoC serial number"],["web_url","Web URL"]],ra=class extends L{constructor(){super(...arguments);this.device=null;this.health=null;this.loading=!1}static{this.properties={device:{attribute:!1},health:{attribute:!1},loading:{type:Boolean}}}static{this.styles=Ae}render(){if(!this.device)return p;let t=this.health?.serial===this.device.serial,i=this.health?.device_information;return o`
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
                  ${i?mo.map(([s,n])=>o`
                            <dt>${n}</dt>
                            <dd>${i[s]||"Not reported"}</dd>
                          `):p}
                  <dt>Read at</dt>
                  <dd>${this.health.observed_at}</dd>
                </dl>
              `:p}
      </axis-card>
    `}};customElements.define("axis-device-health",ra);function On(a,e,t,i=!1){return o`
    <span class="row-text">
      <span class="device-heading">
        <span class="device-name">${a||e}</span>
        ${i?o`<span class="badge" data-kind="warning">Discovered</span>`:p}
      </span>
      ${t?o`<span class="meta">${t}</span>`:p}
    </span>
  `}function go(a,e){let t=B(a.macaddress);return e.some(i=>i.serial===a.serial||t!==void 0&&(t===B(i.serial)||t===B(i.discovery?.macaddress)))}var oa=class extends L{constructor(){super(...arguments);this.devices=[];this.discovery=null;this.selected="";this.connected=!1;this.warning="";this.firmwareCatalog=null;this.firmwareCatalogError=""}static{this.properties={devices:{attribute:!1},discovery:{attribute:!1},selected:{},connected:{type:Boolean},warning:{},firmwareCatalog:{attribute:!1},firmwareCatalogError:{}}}static{this.styles=[Ae,kt,k`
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
    `]}render(){let t=this.discovery,i=t?.devices??[],s=i.filter(d=>!go(d,this.devices)),n=t?.status==="scanning",r=t?.status==="error",c=n?"Discovering devices\u2026":r?"Retry discovery":"Discover devices",l=r?t.message:n?"Looking for Axis devices on the local network\u2026":t?.status==="interrupted"?"Discovery was interrupted.":t?.status==="complete"?s.length?`${s.length} new ${s.length===1?"device":"devices"} found.`:i.length?"All discovered devices are already saved.":"No Axis devices found.":"";return o`
      <axis-card>
        ${this.devices.length||s.length?o`
                <axis-button-list
                  .eventContext=${this}
                  .label=${"Devices"}
                  .items=${[...E(this.devices,D).map(d=>{let u=this.firmwareCatalog?.devices[d.serial];return o`
                        <li>
                          <axis-button
                            .pressed=${d.serial===this.selected}
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-select",{detail:d.serial}))}
                          >
                            ${On(D(d),d.host,wt(d,u?.firmware_version,u?.model))}
                          </axis-button>
                        </li>
                      `}),...E(s,d=>d.name||d.host).map(d=>o`
                        <li>
                          <axis-button
                            class="discovered"
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-register",{detail:d}))}
                          >
                            ${On(d.name,d.host,$s(d),!0)}
                          </axis-button>
                        </li>
                      `)]}
                ></axis-button-list>
              `:p}
        <div class="scan-control">
          <span class="scan-status ${r?"failed":""}" role="status"
            >${l}</span
          >
          <axis-button
            class=${r?"failed":""}
            .busy=${n}
            ?disabled=${!this.connected}
            aria-disabled=${n?"true":"false"}
            @click=${()=>{this.connected&&!n&&this.dispatchEvent(new Event("axis-scan"))}}
            >${c}</axis-button
          >
        </div>
        ${this.warning?o`<p class="warning" role="status">${this.warning}</p>`:p}
        ${this.firmwareCatalogError?o`<p class="warning" role="alert">Firmware catalog: ${this.firmwareCatalogError}</p>`:p}
        ${this.devices.length===0?o`<p>No saved devices. Use Discover devices to find devices on the local network.</p>`:""}
      </axis-card>
    `}};customElements.define("axis-device-list",oa);var la=class extends HTMLElement{constructor(){super(...arguments);this.titleText="";this.subtitleText="";this.body=p;this.kind="";this.disabled=!1;this.isCovered=!1;this.preventFileDrops=!1;this.controls=p;this.header=p;this.bodyClass="";this.focusClose=!1;this.eventHost=null;this.requestClose=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new Event("axis-close"))};this.requestCancel=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new CustomEvent("axis-cancel",{detail:t}))};this.preventDrop=t=>{this.preventFileDrops&&t.preventDefault()}}set eventContext(t){this.eventHost=t,this.renderDialog()}set heading(t){this.titleText=t,this.renderDialog()}set subheading(t){this.subtitleText=t,this.renderDialog()}set content(t){this.body=t,this.renderDialog()}set dialogClass(t){this.kind=t,this.renderDialog()}set closeDisabled(t){this.disabled=t,this.renderDialog()}set covered(t){this.isCovered=t,this.renderDialog()}set preventDrops(t){this.preventFileDrops=t,this.renderDialog()}set extraControls(t){this.controls=t,this.renderDialog()}set extraHeader(t){this.header=t,this.renderDialog()}set contentClass(t){this.bodyClass=t,this.renderDialog()}set autofocusClose(t){this.focusClose=t,this.renderDialog()}connectedCallback(){this.renderDialog()}syncOpen(t){let i=this.querySelector("dialog");i&&(t&&!i.open?i.showModal():!t&&i.open&&i.close())}renderDialog(){!this.isConnected||!this.eventHost||ge(o`
        <dialog
          class="axis-dialog ${this.kind}"
          aria-labelledby=${`${this.kind||"axis-dialog"}-title`}
          aria-describedby=${this.subtitleText?`${this.kind||"axis-dialog"}-subtitle`:p}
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
                ${this.subtitleText?o`<p class="meta" id=${`${this.kind||"axis-dialog"}-subtitle`}>${this.subtitleText}</p>`:p}
              </div>
              <div class="dialog-controls">
                ${this.controls}
                <axis-button
                  ?autofocus=${this.focusClose}
                  ?disabled=${this.disabled}
                  @click=${this.requestClose}
                  >Close</axis-button
                >
              </div>
            </header>
            ${this.header}
          </div>
          <div class="dialog-content ${this.bodyClass}">${this.body}</div>
        </dialog>
      `,this,{host:this.eventHost})}};customElements.define("axis-dialog",la);var ca=class extends L{constructor(){super(...arguments);this.state="none";this.refreshedAt=null}static{this.properties={state:{reflect:!0},refreshedAt:{attribute:!1}}}static{this.styles=k`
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
  `}updated(){this.refreshedAt===null?this.removeAttribute("title"):this.title=`Last refreshed: ${new Date(this.refreshedAt).toLocaleString()}`}};customElements.define("axis-view-status",ca);var vi=class{constructor(e){this.status="connecting";this.selected="";this.deviceView="Health";this.loading=null;this.error="";A(this,["status","selected","deviceView","loading","error"],e)}};var vo=["Health","Applications","APIs","Interfaces","Events"];function Un(a,e){let t=a.getBoundingClientRect();return e.clientX<t.left||e.clientX>=t.right||e.clientY<t.top||e.clientY>=t.bottom}var wo={connecting:"Connecting to Axis\u2026",connected:"Connected to Axis",reconnecting:"Reconnecting to Axis\u2026",denied:"Access link rejected","link-required":"Access link required"},da=class extends L{constructor(){super(...arguments);this.state=new vi(()=>this.requestUpdate());this.devices=[];this.deviceViews=new ri(()=>{this.deviceViewReads?.syncLoading(),this.requestUpdate()});this.capabilities=new Map;this.devicesRequest=new $;this.backdropPressed=!1;this.revealedTab=null;this.connection=new pt(t=>this.connectionChanged(t),()=>{clearTimeout(this.identityUpdateTimer),this.identityUpdateTimer=setTimeout(()=>{this.serverSettings.loadFirmwareCatalog(),this.firmwareUpdates.online.load()},150)},t=>this.firmwareUpdates.progressChanged(t),t=>this.receiveCacheChange(t));this.discovery=new ft({connection:this.connection,canScan:()=>this.state.status==="connected"&&!this.deviceSettings.saving,clearRegistration:()=>{this.deviceSettings.registration=null},requestUpdate:()=>this.requestUpdate()});this.events=new ai(this.connection,()=>this.requestUpdate());this.eventsView=new ui(this.events,{state:this.state,eventContext:this,updateComplete:()=>this.updateComplete,root:()=>this.renderRoot});this.deviceSettings=new fi({connection:this.connection,state:this.state,events:this.events,requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,discovery:()=>this.discovery.state,refreshDevices:()=>this.refreshDevices(),replaceDevice:(t,i)=>{this.devices=this.devices.map(s=>s.serial===t?i:s)},connectionChanged:t=>{this.applications.invalidateDeviceViews(t),this.applications.forget(t),this.interfaces.update({selected:null}),this.events.open?this.events.start():this.deviceViewReads.show(t,this.applications.applicationsOpen?"Applications":this.state.deviceView,!0)}});this.deviceSettingsView=new gi(this.deviceSettings,{discovery:()=>this.discovery.state,dismissDevice:t=>this.dismissDevice(t)});this.serverSettings=new ht(this,this.connection,()=>{this.firmwareUpdates.online.clear(),this.broadcastCacheMessage({type:"cache-cleared"}),this.serverSettings.loadFirmwareCatalog()});this.firmwareUpdates=new gt({requestUpdate:()=>this.requestUpdate(),devices:()=>this.devices,catalog:()=>this.serverSettings.state.firmwareCatalog,refreshCatalog:()=>this.serverSettings.loadFirmwareCatalog(),focusTrigger:()=>{this.updateComplete.then(()=>this.renderRoot.querySelector(".updates-trigger")?.focus())}},this.connection);this.applications=new St({connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,state:this.state,root:()=>this.renderRoot,selectedInterface:()=>this.interfaces.state.selected,setSelectedInterface:t=>{this.interfaces.update({selected:t})},requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,clearRestartConfirmation:()=>{this.interfaces.update({restartConfirming:!1})},broadcastCacheMessage:t=>this.broadcastCacheMessage(t),loadDeviceCache:t=>this.deviceViewReads.loadCache(t),showDeviceView:(t,i,s)=>this.deviceViewReads.show(t,i,s)});this.applicationsView=new Lt(this.applications,{root:()=>this.renderRoot,eventContext:this,updateComplete:()=>this.updateComplete});this.apiProbe=new ti(this.connection,{requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot});this.deviceRequests=new si(this.connection,{requestUpdate:()=>this.requestUpdate(),connected:()=>this.state.status==="connected"});this.interfaces=new Qt(this.connection,this.deviceViews,{state:this.state,exists:t=>this.devices.some(i=>i.serial===t),requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,syncLoading:()=>this.deviceViewReads.syncLoading(),openApplications:t=>this.applications.openApplications(t),showView:(t,i,s)=>this.deviceViewReads.show(t,i,s),invalidate:(t,i)=>this.applications.invalidateDeviceViews(t,i)},t=>this.serverSettings.state.firmwareCatalog?.matches[t]??[]);this.deviceViewReads=new ni({state:this.state,connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,events:this.events,applications:this.applications,interfaces:this.interfaces,serverSettings:this.serverSettings,devices:()=>this.devices,root:()=>this.renderRoot,broadcastCacheMessage:t=>this.broadcastCacheMessage(t)});this.deviceViewsView=new pi(this.deviceViews,this.interfaces,{online:this.firmwareUpdates.online,state:this.state,showView:(t,i,s)=>this.deviceViewReads.show(t,i,s),openApiProbe:()=>this.apiProbe.show(),eventContext:this});this.preventInstallationDrop=t=>{this.applications.preventsFileDrop()&&t.preventDefault()};this.openAccessLink=()=>{let t=location.hash.slice(1)||sessionStorage.getItem("axis-token")||"";if(location.hash&&(sessionStorage.setItem("axis-token",t),history.replaceState(null,"",location.pathname)),!t){this.connection.disconnect(),this.state.status="link-required",this.state.error="Open the private URL printed when the server starts.";return}this.connection.connect(t)};this.alignDeviceDialog=()=>{let t=this.renderRoot.querySelector("dialog"),i=this.renderRoot.querySelector("axis-device-list");if(t&&i){let s=i.getBoundingClientRect().top+window.scrollY;t.style.setProperty("--axis-dialog-top",`${s}px`)}}}static{this.properties={devices:{state:!0}}}static{this.styles=[Ae,kt,_s,Mn,Ss,yn,Tn]}connectedCallback(){super.connectedCallback(),window.addEventListener("hashchange",this.openAccessLink),window.addEventListener("resize",this.alignDeviceDialog),window.addEventListener("dragover",this.preventInstallationDrop),window.addEventListener("drop",this.preventInstallationDrop),this.openAccessLink()}disconnectedCallback(){this.events.close(),this.firmwareUpdates.dispose(),window.removeEventListener("hashchange",this.openAccessLink),window.removeEventListener("resize",this.alignDeviceDialog),window.removeEventListener("dragover",this.preventInstallationDrop),window.removeEventListener("drop",this.preventInstallationDrop),this.connection.disconnect(),super.disconnectedCallback()}receiveCacheChange(t){if(t.type==="cache-cleared"){this.firmwareUpdates.online.clear(),this.serverSettings.loadFirmwareCatalog();for(let i of this.devices)this.deviceViews.invalidateCache(i.serial),this.markDeviceViewsStale(i.serial);this.state.selected&&this.refreshActiveDeviceView(this.state.selected);return}if(t.type==="device-removed"){this.forgetRemovedDevice(t.serial);return}this.devices.some(i=>i.serial===t.serial)&&(this.serverSettings.loadFirmwareCatalog(),this.deviceViews.invalidateCache(t.serial),this.markDeviceViewsStale(t.serial),this.refreshActiveDeviceView(t.serial))}broadcastCacheMessage(t){this.connection.notifyCache(t)}markDeviceViewsStale(t){this.deviceViews.markStale(t),this.applications.markStale(t)}refreshActiveDeviceView(t){this.state.selected!==t||this.state.status!=="connected"||this.serverSettings.state.open||this.deviceSettings.registration||this.applications.applicationPending||this.events.open||(this.applications.applicationsOpen?this.applications.refreshActive(t):this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?this.interfaces.show(t,this.interfaces.state.selected,!0):this.deviceViewReads.show(t,this.state.deviceView,!0))}forgetRemovedDevice(t){this.devices=this.devices.filter(i=>i.serial!==t),this.state.selected===t&&this.dismissDevice(),this.applications.forget(t),this.deviceViews.remove(t)}willUpdate(){let t=this.deviceRequests.serial;t&&t!==this.state.selected&&this.deviceRequests.reset()}updated(){let t=this.renderRoot.querySelector("dialog");if(!t)return;let i=this.serverSettings.state.open||this.deviceSettings.registration!==null||this.state.selected!=="";this.toggleAttribute("modal-open",i||this.firmwareUpdates.open),i?(this.alignDeviceDialog(),t.open||t.showModal()):t.open&&(t.close(),this.shadowRoot?.activeElement||this.renderRoot.querySelector("h1")?.focus()),this.interfaces.syncDialog(!this.deviceSettings.settings&&!this.applications.applicationsOpen),this.serverSettings.syncDialog(),this.applicationsView.syncDialogs(),this.renderRoot.querySelector("axis-dialog.event-log")?.syncOpen(this.events.open&&!this.deviceSettings.settings&&this.events.selection!==null),this.renderRoot.querySelector("axis-dialog.firmware-updates")?.syncOpen(this.firmwareUpdates.open),this.renderRoot.querySelector("axis-dialog.published-releases")?.syncOpen(this.firmwareUpdates.online.releasesDevice!==null),this.renderRoot.querySelector("axis-dialog.api-probe")?.syncOpen(this.apiProbe.open),this.revealActiveTab()}revealActiveTab(){let t=this.renderRoot.querySelector(".device-views"),i=t?.querySelector("axis-button.active")??null;if(i===this.revealedTab||(this.revealedTab=i,!t||!i))return;let s=t.getBoundingClientRect(),n=i.getBoundingClientRect();n.left<s.left?t.scrollLeft-=s.left-n.left:n.right>s.right&&(t.scrollLeft+=n.right-s.right)}dismissDevice(t){if(t?.preventDefault(),this.deviceSettings.saving||this.deviceSettings.settingsPending||this.serverSettings.state.pending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending)return;let i=this.serverSettings.state.open;this.events.close();let s=this.state.selected;s&&this.deviceViews.dismiss(s,this.capabilities.has(s)),this.applications.dismiss(),this.deviceSettings.registration=null,this.serverSettings.close(),this.apiProbe.reset(),this.deviceRequests.reset(),this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.state.selected="",this.interfaces.reset(),this.state.loading=null,this.state.error="",i&&this.updateComplete.then(()=>this.renderRoot.querySelector(".server-settings-trigger")?.focus())}connectionChanged(t){if(this.state.status===t&&t==="reconnecting")return;let i=this.state.status==="reconnecting"&&t==="connected";if(this.state.status=t,this.firmwareUpdates.connectionChanged(t==="connected"),this.state.error=t==="denied"?"Open the private URL printed by the running server.":"",t==="connected"){this.events.open&&this.events.start(),this.deviceRequests.resume(),this.refreshDevices(i),this.discovery.scan(),this.applications.reconnect();return}this.events.suspend(),this.applications.disconnect(t),clearTimeout(this.identityUpdateTimer),this.serverSettings.clearFirmwareCatalog(),this.devicesRequest.cancel(),this.deviceViews.markStale(),this.capabilities.clear(),this.discovery.interrupt(),this.deviceSettings.registration=null,this.serverSettings.close(),this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.deviceSettings.settingsPending=!1,this.deviceSettings.saving=!1,this.deviceSettings.saveError="",t!=="reconnecting"&&(this.deviceViews.clear(),this.interfaces.update({selected:null})),this.state.loading=null}async refreshDevices(t=!1){let i=this.devicesRequest.start();try{let s=await Fa(this.connection);if(!i())return;for(let n of this.devices.filter(r=>!s.some(c=>c.serial===r.serial)))this.broadcastCacheMessage({type:"device-removed",serial:n.serial});this.devices=s,this.serverSettings.loadFirmwareCatalog();for(let n of this.capabilities.keys())s.some(r=>r.serial===n)||this.capabilities.delete(n);this.deviceViews.retain(new Set(s.map(n=>n.serial))),this.applications.prune(new Set(s.map(n=>n.serial))),this.state.error="",this.state.selected&&this.devices.some(n=>n.serial===this.state.selected)?!this.events.open&&!this.applications.applicationPending&&!this.applications.applicationsOpen&&(t&&this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?await this.interfaces.show(this.state.selected,this.interfaces.state.selected,!0):await this.deviceViewReads.show(this.state.selected,this.state.deviceView,t&&(this.state.deviceView==="Health"||this.state.deviceView==="APIs"||this.state.deviceView==="Interfaces"&&!this.interfaces.state.detailsOpen))):this.applications.applicationPending||(this.events.close(),this.state.selected="",this.interfaces.update({selected:null}),this.state.loading=null)}catch(s){i()&&(this.state.error=s.message)}}renderConnectionStatus(t){return o`
      <span class="connection-status" data-state=${this.state.status}>
        <span role="status">${t}</span>
      </span>
    `}renderCacheWarnings(t){if(this.events.open)return p;let i=this.applications.applicationsOpen?"Applications":this.state.deviceView,s=this.deviceViews.warnings(t,i);return s.length?s.map(n=>o`<p class="cache-warning" role="status">${n}</p>`):p}viewStatus(t,i){return this.deviceViews.status(i,t)}get deviceWritePending(){return this.deviceSettings.settingsPending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending}get deviceDialogCovered(){return!!(this.events.open&&!this.deviceSettings.settings&&this.events.selection||this.interfaces.state.detailsOpen&&this.interfaces.state.selected||this.apiProbe.open||this.serverSettings.state.group||this.applications.installation.open||this.applications.selectedApplication||this.applications.updates.app||this.applications.license.open)}viewOpen(t){return this.deviceSettings.settings?!1:t==="Events"?this.events.open:this.events.open?!1:t==="Applications"?this.applications.applicationsOpen:!this.applications.applicationsOpen&&this.state.deviceView===t}refreshOnSelect(t){return this.deviceSettings.settings?!1:t==="Events"?this.events.open:t==="Applications"?this.applications.applicationsOpen:!this.events.open&&!this.applications.applicationsOpen&&this.state.deviceView===t}viewBusy(t,i){return t==="Events"?this.events.open&&this.events.state==="connecting":t==="Applications"?this.applications.applicationStatus(i)==="fetching":this.deviceViews.pending(i,this.deviceViewReads.key(t))}navigationStatus(t,i){return t==="Events"?this.events.open?this.events.state==="error"?"error":this.events.state==="live"&&this.events.received?"fresh":"fetching":"none":t==="Applications"?this.applications.applicationStatus(i):this.viewStatus(t,i)}navigationRefreshedAt(t,i){return t==="Events"?null:t==="Applications"?this.applications.refresh(i)?.refreshedAt??null:this.deviceViews.refresh(i,t)?.refreshedAt??null}render(){let t=this.devices.find(c=>c.serial===this.state.selected),i=this.state.status==="connected",s=wo[this.state.status],n=this.serverSettings.state.open||this.deviceSettings.registration!==null||this.state.selected!=="",r=this.state.error?o`<p class="error" role="alert">${this.state.error}</p>`:p;return o`
      <main>
        <header class="app-heading">
          <div class="connection-heading" title=${s}>
            <h1 tabindex="-1">Axis devices</h1>
            ${this.renderConnectionStatus(s)}
          </div>
          <axis-button
            class="updates-trigger"
            aria-label="Updates"
            aria-description=${this.firmwareUpdates.progressLabel}
            title=${this.firmwareUpdates.progressLabel}
            ?disabled=${!i||this.deviceSettings.saving}
            @click=${this.firmwareUpdates.show}
          >
            <span class="updates-label"
              >${Di(this.firmwareUpdates.indicator)} Updates</span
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
        ${n?p:r}
        <axis-device-list
          .devices=${this.devices}
          .discovery=${this.discovery.state}
          .selected=${this.state.selected}
          .connected=${i&&!this.deviceSettings.saving}
          .warning=${this.discovery.warning}
          .firmwareCatalog=${this.serverSettings.state.firmwareCatalog}
          .firmwareCatalogError=${this.serverSettings.state.firmwareCatalogError}
          @axis-scan=${this.discovery.scan}
          @axis-select=${c=>{this.deviceSettings.registration=null,this.deviceViewReads.show(c.detail,"Health")}}
          @axis-register=${c=>this.deviceSettings.openRegistration(c.detail)}
        >
        </axis-device-list>
      </main>
      <axis-dialog
        .eventContext=${this}
        .dialogClass=${"device-dialog"}
        .heading=${this.serverSettings.state.open?"Server settings":this.deviceSettings.registration?this.deviceSettings.registration.name.trim()||this.deviceSettings.registration.host:t?D(t):"Device details"}
        .covered=${this.deviceDialogCovered}
        .closeDisabled=${this.deviceSettings.saving||this.serverSettings.state.pending||this.deviceWritePending}
        .autofocusClose=${!0}
        @axis-close=${this.dismissDevice}
        @pointerdown=${c=>{let l=c.target;this.backdropPressed=!1,l instanceof HTMLDialogElement&&(this.backdropPressed=Un(l,c))}}
        @pointercancel=${()=>{this.backdropPressed=!1}}
        @click=${c=>{let l=c.target;this.backdropPressed&&l instanceof HTMLDialogElement&&Un(l,c)&&this.dismissDevice(c),this.backdropPressed=!1}}
        @axis-cancel=${c=>{let l=c.detail;if(this.deviceSettings.settings){l.preventDefault(),this.deviceSettings.settingsPending||this.deviceSettings.closeSettings();return}if(this.applications.applicationsOpen){l.preventDefault(),this.applications.closeApplications();return}this.dismissDevice(l)}}
        .extraControls=${t?o`<axis-button
                class="settings-trigger"
                .pressed=${this.deviceSettings.settings!==null}
                ?disabled=${!i||this.deviceWritePending}
                @click=${()=>this.deviceSettings.settings?this.deviceSettings.closeSettings():this.deviceSettings.openSettings(t.serial)}
              >
                Settings
              </axis-button>`:p}
        .extraHeader=${t?o`<nav class="actions device-views" aria-label="Device views">
                ${vo.map(c=>o`
                    <axis-button
                      class=${this.viewOpen(c)?"active":""}
                      variant="neutral"
                      .pressed=${this.viewOpen(c)}
                      .busy=${this.viewBusy(c,t.serial)}
                      ?disabled=${!i||this.deviceWritePending}
                      @click=${()=>{let l=this.refreshOnSelect(c);this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.interfaces.update({restartConfirming:!1}),this.deviceViewReads.show(t.serial,c,l)}}
                      >${o`<span class="view-label"
                        >${Ge(c)}<axis-view-status
                          aria-hidden="true"
                          .state=${this.navigationStatus(c,t.serial)}
                          .refreshedAt=${this.navigationRefreshedAt(c,t.serial)}
                        ></axis-view-status
                      ></span>`}</axis-button
                    >
                  `)}
              </nav>`:p}
        .content=${o`
          ${n?r:p}
          ${t&&!this.deviceSettings.settings?this.renderCacheWarnings(t.serial):p}
          ${this.serverSettings.state.open?o`<axis-card>${dn(this.serverSettings)}</axis-card>`:p}
          ${this.deviceSettings.registration?this.deviceSettingsView.renderRegistration(this.deviceSettings.registration):p}
          ${this.deviceSettings.settings?this.deviceSettingsView.renderSettings():t&&this.events.open?this.eventsView.renderEvents():t&&this.applications.applicationsOpen?this.applicationsView.renderApplications(t,i):t?this.deviceViewsView.renderSavedView(t,i):p}
          ${t&&!this.deviceSettings.settings?bn(this.deviceRequests,t.serial,i):p}
        `}
      ></axis-dialog>
      ${t?this.deviceViewsView.renderInterfaceDialog(t,i):p}
      ${t?mn(this.apiProbe,t,i,this):p}
      ${t&&this.events.open?this.eventsView.renderEventLog():p}
      ${cn(this.serverSettings)}
      ${ks(this.firmwareUpdates,this)}
      ${bs(this.firmwareUpdates.online,this)}
      ${t&&this.applications.applicationsOpen?this.applicationsView.renderDialogs(t,i):p}
    `}};customElements.define("axis-app",da);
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
