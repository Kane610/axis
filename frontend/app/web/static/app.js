var Nt=globalThis,Ut=Nt.ShadowRoot&&(Nt.ShadyCSS===void 0||Nt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ws=Symbol(),In=new WeakMap,at=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==ws)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(Ut&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=In.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&In.set(t,e))}return e}toString(){return this.cssText}},Tn=s=>new at(typeof s=="string"?s:s+"",void 0,ws),A=(s,...e)=>{let t=s.length===1?s[0]:e.reduce((i,n,a)=>i+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[a+1],s[0]);return new at(t,s,ws)},Mn=(s,e)=>{if(Ut)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),n=Nt.litNonce;n!==void 0&&i.setAttribute("nonce",n),i.textContent=t.cssText,s.appendChild(i)}},ys=Ut?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return Tn(t)})(s):s;var{is:Ko,defineProperty:Go,getOwnPropertyDescriptor:Jo,getOwnPropertyNames:Yo,getOwnPropertySymbols:Xo,getPrototypeOf:Zo}=Object,qt=globalThis,On=qt.trustedTypes,Qo=On?On.emptyScript:"",el=qt.reactiveElementPolyfillSupport,rt=(s,e)=>s,ot={toAttribute(s,e){switch(e){case Boolean:s=s?Qo:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},Vt=(s,e)=>!Ko(s,e),Nn={attribute:!0,type:String,converter:ot,reflect:!1,useDefault:!1,hasChanged:Vt};Symbol.metadata??=Symbol("metadata"),qt.litPropertyMetadata??=new WeakMap;var he=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Nn){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),n=this.getPropertyDescriptor(e,i,t);n!==void 0&&Go(this.prototype,e,n)}}static getPropertyDescriptor(e,t,i){let{get:n,set:a}=Jo(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:n,set(r){let c=n?.call(this);a?.call(this,r),this.requestUpdate(e,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Nn}static _$Ei(){if(this.hasOwnProperty(rt("elementProperties")))return;let e=Zo(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(rt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(rt("properties"))){let t=this.properties,i=[...Yo(t),...Xo(t)];for(let n of i)this.createProperty(n,t[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,n]of t)this.elementProperties.set(i,n)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let n=this._$Eu(t,i);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let n of i)t.unshift(ys(n))}else e!==void 0&&t.push(ys(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Mn(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),n=this.constructor._$Eu(e,i);if(n!==void 0&&i.reflect===!0){let a=(i.converter?.toAttribute!==void 0?i.converter:ot).toAttribute(t,i.type);this._$Em=e,a==null?this.removeAttribute(n):this.setAttribute(n,a),this._$Em=null}}_$AK(e,t){let i=this.constructor,n=i._$Eh.get(e);if(n!==void 0&&this._$Em!==n){let a=i.getPropertyOptions(n),r=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:ot;this._$Em=n;let c=r.fromAttribute(t,a.type);this[n]=c??this._$Ej?.get(n)??c,this._$Em=null}}requestUpdate(e,t,i,n=!1,a){if(e!==void 0){let r=this.constructor;if(n===!1&&(a=this[e]),i??=r.getPropertyOptions(e),!((i.hasChanged??Vt)(a,t)||i.useDefault&&i.reflect&&a===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:n,wrapped:a},r){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),a!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),n===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,a]of this._$Ep)this[n]=a;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[n,a]of i){let{wrapped:r}=a,c=this[n];r!==!0||this._$AL.has(n)||c===void 0||this.C(n,void 0,a,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};he.elementStyles=[],he.shadowRootOptions={mode:"open"},he[rt("elementProperties")]=new Map,he[rt("finalized")]=new Map,el?.({ReactiveElement:he}),(qt.reactiveElementVersions??=[]).push("2.1.2");var xs=globalThis,Un=s=>s,zt=xs.trustedTypes,qn=zt?zt.createPolicy("lit-html",{createHTML:s=>s}):void 0,Cs="$lit$",fe=`lit$${Math.random().toFixed(9).slice(2)}$`,Ss="?"+fe,tl=`<${Ss}>`,Ie=document,ct=()=>Ie.createComment(""),dt=s=>s===null||typeof s!="object"&&typeof s!="function",ks=Array.isArray,Wn=s=>ks(s)||typeof s?.[Symbol.iterator]=="function",$s=`[ 	
\f\r]`,lt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Vn=/-->/g,zn=/>/g,Le=RegExp(`>|${$s}(?:([^\\s"'>=/]+)(${$s}*=${$s}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Bn=/'/g,jn=/"/g,Kn=/^(?:script|style|textarea|title)$/i,As=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),o=As(1),Gn=As(2),Jn=As(3),z=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Hn=new WeakMap,Fe=Ie.createTreeWalker(Ie,129);function Yn(s,e){if(!ks(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return qn!==void 0?qn.createHTML(e):e}var Xn=(s,e)=>{let t=s.length-1,i=[],n,a=e===2?"<svg>":e===3?"<math>":"",r=lt;for(let c=0;c<t;c++){let l=s[c],d,h,u=-1,m=0;for(;m<l.length&&(r.lastIndex=m,h=r.exec(l),h!==null);)m=r.lastIndex,r===lt?h[1]==="!--"?r=Vn:h[1]!==void 0?r=zn:h[2]!==void 0?(Kn.test(h[2])&&(n=RegExp("</"+h[2],"g")),r=Le):h[3]!==void 0&&(r=Le):r===Le?h[0]===">"?(r=n??lt,u=-1):h[1]===void 0?u=-2:(u=r.lastIndex-h[2].length,d=h[1],r=h[3]===void 0?Le:h[3]==='"'?jn:Bn):r===jn||r===Bn?r=Le:r===Vn||r===zn?r=lt:(r=Le,n=void 0);let f=r===Le&&s[c+1].startsWith("/>")?" ":"";a+=r===lt?l+tl:u>=0?(i.push(d),l.slice(0,u)+Cs+l.slice(u)+fe+f):l+fe+(u===-2?c:f)}return[Yn(s,a+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},pt=class s{constructor({strings:e,_$litType$:t},i){let n;this.parts=[];let a=0,r=0,c=e.length-1,l=this.parts,[d,h]=Xn(e,t);if(this.el=s.createElement(d,i),Fe.currentNode=this.el.content,t===2||t===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(n=Fe.nextNode())!==null&&l.length<c;){if(n.nodeType===1){if(n.hasAttributes())for(let u of n.getAttributeNames())if(u.endsWith(Cs)){let m=h[r++],f=n.getAttribute(u).split(fe),g=/([.?@])?(.*)/.exec(m);l.push({type:1,index:a,name:g[2],strings:f,ctor:g[1]==="."?jt:g[1]==="?"?Ht:g[1]==="@"?Wt:Me}),n.removeAttribute(u)}else u.startsWith(fe)&&(l.push({type:6,index:a}),n.removeAttribute(u));if(Kn.test(n.tagName)){let u=n.textContent.split(fe),m=u.length-1;if(m>0){n.textContent=zt?zt.emptyScript:"";for(let f=0;f<m;f++)n.append(u[f],ct()),Fe.nextNode(),l.push({type:2,index:++a});n.append(u[m],ct())}}}else if(n.nodeType===8)if(n.data===Ss)l.push({type:2,index:a});else{let u=-1;for(;(u=n.data.indexOf(fe,u+1))!==-1;)l.push({type:7,index:a}),u+=fe.length-1}a++}}static createElement(e,t){let i=Ie.createElement("template");return i.innerHTML=e,i}};function Te(s,e,t=s,i){if(e===z)return e;let n=i!==void 0?t._$Co?.[i]:t._$Cl,a=dt(e)?void 0:e._$litDirective$;return n?.constructor!==a&&(n?._$AO?.(!1),a===void 0?n=void 0:(n=new a(s),n._$AT(s,t,i)),i!==void 0?(t._$Co??=[])[i]=n:t._$Cl=n),n!==void 0&&(e=Te(s,n._$AS(s,e.values),n,i)),e}var Bt=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,n=(e?.creationScope??Ie).importNode(t,!0);Fe.currentNode=n;let a=Fe.nextNode(),r=0,c=0,l=i[0];for(;l!==void 0;){if(r===l.index){let d;l.type===2?d=new je(a,a.nextSibling,this,e):l.type===1?d=new l.ctor(a,l.name,l.strings,this,e):l.type===6&&(d=new Kt(a,this,e)),this._$AV.push(d),l=i[++c]}r!==l?.index&&(a=Fe.nextNode(),r++)}return Fe.currentNode=Ie,n}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},je=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,n){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Te(this,e,t),dt(e)?e===p||e==null||e===""?(this._$AH!==p&&this._$AR(),this._$AH=p):e!==this._$AH&&e!==z&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Wn(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==p&&dt(this._$AH)?this._$AA.nextSibling.data=e:this.T(Ie.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,n=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=pt.createElement(Yn(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(t);else{let a=new Bt(n,this),r=a.u(this.options);a.p(t),this.T(r),this._$AH=a}}_$AC(e){let t=Hn.get(e.strings);return t===void 0&&Hn.set(e.strings,t=new pt(e)),t}k(e){ks(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,n=0;for(let a of e)n===t.length?t.push(i=new s(this.O(ct()),this.O(ct()),this,this.options)):i=t[n],i._$AI(a),n++;n<t.length&&(this._$AR(i&&i._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=Un(e).nextSibling;Un(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Me=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,n,a){this.type=1,this._$AH=p,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=a,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(e,t=this,i,n){let a=this.strings,r=!1;if(a===void 0)e=Te(this,e,t,0),r=!dt(e)||e!==this._$AH&&e!==z,r&&(this._$AH=e);else{let c=e,l,d;for(e=a[0],l=0;l<a.length-1;l++)d=Te(this,c[i+l],t,l),d===z&&(d=this._$AH[l]),r||=!dt(d)||d!==this._$AH[l],d===p?e=p:e!==p&&(e+=(d??"")+a[l+1]),this._$AH[l]=d}r&&!n&&this.j(e)}j(e){e===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},jt=class extends Me{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===p?void 0:e}},Ht=class extends Me{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==p)}},Wt=class extends Me{constructor(e,t,i,n,a){super(e,t,i,n,a),this.type=5}_$AI(e,t=this){if((e=Te(this,e,t,0)??p)===z)return;let i=this._$AH,n=e===p&&i!==p||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,a=e!==p&&(i===p||n);n&&this.element.removeEventListener(this.name,this,i),a&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Kt=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){Te(this,e)}},Zn={M:Cs,P:fe,A:Ss,C:1,L:Xn,R:Bt,D:Wn,V:Te,I:je,H:Me,N:Ht,U:Wt,B:jt,F:Kt},il=xs.litHtmlPolyfillSupport;il?.(pt,je),(xs.litHtmlVersions??=[]).push("3.3.3");var He=(s,e,t)=>{let i=t?.renderBefore??e,n=i._$litPart$;if(n===void 0){let a=t?.renderBefore??null;i._$litPart$=n=new je(e.insertBefore(ct(),a),a,void 0,t??{})}return n._$AI(s),n};var _s=globalThis,B=class extends he{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=He(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return z}};B._$litElement$=!0,B.finalized=!0,_s.litElementHydrateSupport?.({LitElement:B});var sl=_s.litElementPolyfillSupport;sl?.({LitElement:B});(_s.litElementVersions??=[]).push("4.2.2");var ut=class extends Error{constructor(t,i,n){super(t);this.deviceCode=i;this.outcomeUnknown=n}},nl="Restart outcome is unknown. Check the device before trying again.",Ps="Firmware operation outcome is unknown. Check the device before trying again.",al="Application action outcome is unknown. Check the application before trying again.",Gt="Installation outcome is unknown. Check applications before trying again.",rl="Policy change outcome is unknown. Check the policy before trying again.",Qn="License change outcome is unknown. Check the application before trying again.",ol="PIR sensitivity change outcome is unknown. Refresh before trying again.";function ll(s){return!s||typeof s!="object"||!("type"in s)?!1:s.type==="cache-cleared"?!0:(s.type==="device-changed"||s.type==="device-removed")&&"serial"in s&&typeof s.serial=="string"&&s.serial.length>0}var Jt=class{constructor(e,t=()=>{},i=()=>{},n=()=>{}){this.onStatus=e;this.onIdentityUpdated=t;this.onUpdates=i;this.onCacheChanged=n;this.socket=null;this.connected=!1;this.token="";this.nextId=0;this.pending=new Map;this.eventStream=null}connect(e){this.disconnect(),this.onStatus("connecting"),this.openSocket(e)}openSocket(e){this.token=e;let t=location.protocol==="https:"?"wss":"ws",i=new WebSocket(`${t}://${location.host}/api/websocket`);this.socket=i,i.onopen=()=>{this.socket===i&&i.send(JSON.stringify({token:e}))},i.onmessage=n=>{if(this.socket!==i)return;let a=JSON.parse(n.data);if(a.type==="ready"){if(this.build&&a.build&&a.build!==this.build){location.reload();return}this.build??=a.build,this.connected=!0,this.onStatus("connected");return}if(a.type==="device/identity-updated"){this.onIdentityUpdated();return}if(a.type==="updates/changed"){this.onUpdates(a.result);return}if(a.type==="cache/changed"){ll(a.result)&&this.onCacheChanged(a.result);return}if(a.id===void 0)return;if(a.id===this.eventStream?.id){if(a.type==="events/event")this.eventStream.onEvent(a.result);else if(a.type==="events/ready")this.eventStream.onReady();else if(a.type==="events/reconnecting")this.eventStream.onReconnecting?.();else if(a.type==="events/transport")(a.result==="websocket"||a.result==="rtsp")&&this.eventStream.onTransport?.(a.result);else if(a.type==="events/dropped")typeof a.result=="number"&&this.eventStream.onDropped?.(a.result);else if(a.error){let c=this.eventStream;this.eventStream=null,c.onError(a.error.message)}return}let r=this.pending.get(a.id);if(r){if(a.type==="discovery/device"){a.device&&r.onDiscovered?.(a.device);return}if(a.type==="discovery/warning"){a.message&&r.onWarning?.(a.message);return}clearTimeout(r.timer),this.pending.delete(a.id),a.error?r.reject(new Error(a.error.message)):(a.cache_warning&&r.onWarning?.(a.cache_warning),r.resolve(a.result))}},i.onclose=n=>{if(this.socket===i){if(this.disconnect(),n.code===1008){this.onStatus("denied");return}this.onStatus("reconnecting"),this.reconnectTimer=setTimeout(()=>this.openSocket(e),2e3)}}}disconnect(){clearTimeout(this.reconnectTimer);let e=this.socket;this.socket=null,this.connected=!1,this.eventStream=null,this.token="",e?.close();for(let t of this.pending.values())clearTimeout(t.timer),t.reject(new Error(t.unknownMessage??"Connection lost. Try again once reconnected."));this.pending.clear()}startEvents(e,t,i){this.stopEvents();let n=this.socket;if(n?.readyState!==WebSocket.OPEN||!this.connected){t.onError("Not connected.");return}let a=++this.nextId;this.eventStream={...t,id:a},n.send(JSON.stringify({id:a,type:"device/events-start",device:e,...i?{service:i}:{}}))}stopEvents(){let e=this.eventStream;this.eventStream=null,e&&this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"device/events-stop",stream:e.id}))}notifyCache(e){this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"cache/notify",change:e}))}async installApplication(e,t){return this.uploadFile("/api/application-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name)},Gt)}async upgradeFirmware(e,t,i){return this.uploadFile("/api/firmware-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name),"X-Axis-Firmware-Options":encodeURIComponent(JSON.stringify(i))},Ps)}async upgradeCatalogFirmware(e,t,i){return this.requestWrite("/api/firmware-catalog-upgrade",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.filename,digest:t.digest,options:i,confirmed:!0}),Ps)}async uploadLicense(e,t,i){return this.uploadFile("/api/application-license",e,i,{"X-Axis-Package":encodeURIComponent(t.name),"X-Axis-Version":encodeURIComponent(t.version),"X-Axis-Status":encodeURIComponent(t.status),"X-Axis-License-Status":encodeURIComponent(t.license_status)},Qn)}async updateApplication(e,t,i){return this.requestWrite("/api/application-update",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,confirmed:!0}),Gt)}async replaceApplication(e,t,i,n){if(!i.replacement)throw new Error("Installation review is unavailable.");return this.requestWrite("/api/application-replace",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,install_warnings:i.replacement.warnings,remove:n,confirmed:!0}),Gt)}async installCatalogApplication(e,t){return this.requestWrite("/api/application-catalog-install",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.package.filename,digest:t.package.digest,warnings:t.warnings,confirmed:!0}),Gt)}async uploadFile(e,t,i,n,a){return this.requestWrite(e,{"X-Axis-Device":encodeURIComponent(t),...n,"X-Axis-Confirmed":"true","Content-Type":"application/octet-stream"},i,a)}async requestWrite(e,t,i,n){if(!this.connected||!this.token)throw new Error("Not connected.");let a;try{a=await fetch(e,{method:"POST",redirect:"error",headers:{"X-Axis-Token":this.token,...t},body:i})}catch{throw new Error(n)}let r;try{r=await a.json()}catch{throw new Error(n)}if(!a.ok){let c=r?.error?.message;throw new ut(typeof c=="string"?c:n,typeof r.error?.device_code=="number"?r.error.device_code:null,r.error?.outcome_unknown===!0)}if(r?.result!==null)throw new Error(n)}callWS(e,t,i,n){let a=this.socket;if(a?.readyState!==WebSocket.OPEN||!this.connected)return Promise.reject(new Error("Not connected."));let r=++this.nextId,c=e==="device/restart"?nl:e==="device/firmware-action"?Ps:e==="device/mdnssd-setting"?"mDNS-SD change outcome is unknown. Refresh before trying again.":e==="device/mdnssd-discover"?"mDNS-SD discovery outcome is unknown. Check the device before retrying.":e==="device/pir-sensitivity-set"?ol:e==="device/port-configuration-set"?"Port configuration outcome is unknown. Refresh before trying again.":e==="device/port-state-set"?"Output change outcome is unknown. Refresh before trying again.":e==="device/managed-port-set"?"I/O port change outcome is unknown. Refresh before trying again.":e==="device/application-action"?al:e==="device/application-policy-set"?rl:e==="device/application-license-remove"?Qn:e==="device/siren-start"?"Start outcome is unknown. Refresh the siren status before trying again.":e==="device/siren-stop"?"Stop outcome is unknown. Refresh the siren status before trying again.":e==="device/siren-config"?"Siren and light change outcome is unknown. Refresh the configuration before trying again.":e==="device/service-change"?"The outcome of the change is unknown. Refresh before trying again.":void 0;return new Promise((l,d)=>{let h=setTimeout(()=>{this.pending.delete(r),d(new Error(c??"Request timed out."))},65e3);this.pending.set(r,{resolve:u=>l(u),reject:d,timer:h,onDiscovered:i,onWarning:n,unknownMessage:c}),a.send(JSON.stringify({id:r,type:e,...t}))})}};var ea=(s,e)=>s.callWS("device/requests",{device:e}),ta=(s,e)=>s.callWS("device/requests-clear",{device:e}),ia=s=>s.callWS("devices/list",{}),sa=(s,e,t)=>s.callWS("devices/discover",{stream:!0},e,t),na=(s,e)=>s.callWS("devices/save",e),aa=(s,e)=>s.callWS("device/settings",{device:e}),ra=(s,e,t)=>s.callWS("device/configure",{device:e,...t}),oa=(s,e,t)=>s.callWS("device/health",{device:e},void 0,t),la=(s,e,t)=>s.callWS("device/cache",{device:e},void 0,t),ca=(s,e)=>s.callWS("device/architecture",{device:e}),da=(s,e,t)=>s.callWS("device/apis",{device:e},void 0,t),pa=(s,e,t)=>s.callWS("device/interfaces",{device:e},void 0,t),ua=(s,e,t)=>s.callWS("device/read",{device:e,name:t}),ha=(s,e,t)=>s.callWS("device/probe",{device:e,...t}),fa=(s,e,t,i,n)=>s.callWS("device/configuration-resource",{device:e,api_id:t,version:i,resource:n}),ma=(s,e,t,i)=>s.callWS("device/mdnssd-discover",{device:e,services:t,scan_seconds:i,confirmed:!0}),Ds=(s,e,t)=>s.callWS("device/siren-start",{device:e,...t,confirmed:!0}),ga=(s,e,t)=>s.callWS("device/siren-stop",{device:e,...t,confirmed:!0}),va=(s,e,t)=>s.callWS("device/siren-config",{device:e,...t,confirmed:!0}),ba=(s,e,t,i,n)=>s.callWS("device/service-read",{device:e,service:t,method:i,arguments:n}),wa=(s,e,t,i,n)=>s.callWS("device/service-change",{device:e,service:t,method:i,arguments:n,confirmed:!0}),ya=(s,e)=>s.callWS("device/restart",{device:e,confirmed:!0}),$a=(s,e)=>s.callWS("device/firmware",{device:e}),xa=(s,e,t,i,n)=>s.callWS("device/firmware-action",{device:e,action:t,previous:i,mode:n,confirmed:!0}),Ca=(s,e,t,i,n)=>s.callWS("device/pir-sensitivity-set",{device:e,sensor_id:t,previous:i,sensitivity:n,confirmed:!0}),Sa=(s,e,t,i,n)=>s.callWS("device/mdnssd-setting",{device:e,field:t,previous:i,value:n,confirmed:!0}),ka=(s,e,t,i,n,a)=>s.callWS("device/port-configuration-set",{device:e,port_id:t,previous:i,configurable:n,settings:a,confirmed:!0}),Es=(s,e,t,i,n)=>s.callWS("device/managed-port-set",{device:e,port_id:t,previous:i,settings:n,confirmed:!0}),Aa=(s,e)=>s.callWS("device/port-states",{device:e}),_a=(s,e,t,i)=>s.callWS("device/port-state-set",{device:e,port_id:t,previous:i,active:!i,confirmed:!0}),Yt=(s,e,t)=>s.callWS("device/applications",{device:e},void 0,t),Pa=(s,e)=>s.callWS("device/application-support",{device:e}),Da=(s,e,t)=>s.callWS("device/acap-updates",{device:e},void 0,t),Ea=(s,e)=>s.callWS("device/acap-install-candidates",{device:e}),Ra=(s,e,t)=>s.installCatalogApplication(e,t),La=(s,e,t,i)=>s.updateApplication(e,t,i),Fa=(s,e)=>s.callWS("device/application-sdks",{device:e}),Ia=(s,e,t)=>s.callWS("device/application-policy",{device:e},void 0,t),Ta=(s,e,t,i)=>s.callWS("device/application-policy-set",{device:e,previous:t,value:i,confirmed:!0}),Ma=(s,e,t)=>s.callWS("device/application-license-remove",{device:e,package:t.name,version:t.version,status:t.status,license_status:t.license_status,confirmed:!0}),Oa=(s,e,t,i)=>s.uploadLicense(e,t,i),Na=(s,e,t)=>s.installApplication(e,t),Ua=(s,e,t,i)=>s.callWS("device/application-action",{device:e,action:i,package:t.name,version:t.version,status:t.status,confirmed:!0});function E(s,e,t){for(let i of e){let n=s[i];Object.defineProperty(s,i,{configurable:!0,enumerable:!0,get:()=>n,set:a=>{Object.is(n,a)||(n=a,t())}})}}var x=class{constructor(){this.generation=0}start(){let e=++this.generation;return()=>e===this.generation}watch(){let e=this.generation;return()=>e===this.generation}cancel(){this.generation++}},ht=class{constructor(){this.requests=new Map}start(e){let t=this.requests.get(e);return t||(t=new x,this.requests.set(e,t)),t.start()}cancel(e){this.requests.get(e)?.cancel()}cancelAll(){for(let e of this.requests.values())e.cancel()}keys(){return this.requests.keys()}};var Xt=class{constructor(e,t,i){this.host=e;this.connection=t;this.cacheCleared=i;this.state={open:!1,group:null,settings:null,loading:!1,pending:!1,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,automatic:!0,firmwareDaily:!1,selection:[],folder:"",folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:"",catalog:null,catalogError:"",firmwareCatalog:null,firmwareCatalogError:""};this.settingsRequest=new x;this.folderBrowserRequest=new x;this.catalogRequest=new x;this.firmwareCatalogRequest=new x;this.open=async()=>{let e=this.settingsRequest.start();this.catalogRequest.cancel(),this.closeFolderBrowser(),this.update({open:!0,group:null,settings:null,catalog:null,catalogError:"",error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,loading:!0,pending:!1});try{let t=await this.connection.callWS("server/settings",{});if(!e()||!this.state.open)return;this.update({settings:t,...this.draft(t)}),t.acap_folder&&this.loadAcapCatalog()}catch(t){e()&&this.state.open&&this.update({error:t.message})}finally{e()&&this.update({loading:!1})}};this.openServerSettingsGroup=e=>{let{settings:t,pending:i}=this.state;!t||i||this.update({group:e,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,...this.draft(t),folder:e==="Firmware images"?t.firmware_folder??"":t.acap_folder??""})};this.closeServerSettingsGroup=()=>{if(this.state.pending)return;let e=this.state.group;this.update({group:null,error:""}),this.closeFolderBrowser(),this.host.updateComplete.then(()=>[...this.host.renderRoot.querySelectorAll(".server-setting-trigger")].find(t=>t.textContent?.trim()===e)?.focus())};this.closeFolderBrowser=()=>{this.folderBrowserRequest.cancel(),this.update({folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:""})};this.browseFolders=async e=>{let t=this.folderBrowserRequest.start();this.update({folderBrowserOpen:!0,folderBrowserPending:!0,folderBrowserError:""});try{let i=await this.connection.callWS("server/browse-folders",{path:e});t()&&this.state.open&&this.update({folderBrowser:i})}catch(i){t()&&this.state.open&&this.update({folderBrowserError:i.message})}finally{t()&&this.update({folderBrowserPending:!1})}};this.loadAcapCatalog=async(e=!1)=>{let t=this.catalogRequest.start();this.update({catalogError:""});try{let i=await this.connection.callWS(e?"acap/scan":"acap/catalog",{});t()&&this.state.open&&this.update({catalog:i,catalogError:i.error})}catch(i){t()&&this.state.open&&this.update({catalogError:i.message})}};this.loadFirmwareCatalog=async(e=!1)=>{let t=this.firmwareCatalogRequest.start();this.update({firmwareCatalogError:""});try{let i=await this.connection.callWS(e?"firmware/scan":"firmware/catalog",{});t()&&this.update({firmwareCatalog:i,firmwareCatalogError:i.error})}catch(i){t()&&this.update({firmwareCatalog:null,firmwareCatalogError:i.message})}};this.saveServerSettings=async e=>{e.preventDefault();let{group:t,settings:i,pending:n,folderBrowserOpen:a}=this.state;if(n||a||!i||t!=="Discovery network interfaces"&&t!=="ACAP packages"&&t!=="Firmware images"&&t!=="Online firmware checks")return;if(t==="Discovery network interfaces"&&!this.state.automatic&&!this.state.selection.length){this.update({error:"Select at least one interface, or use automatic discovery."});return}let r=this.settingsRequest.start();t==="ACAP packages"&&this.catalogRequest.cancel(),this.update({pending:!0,error:""});try{let c=await this.connection.callWS("server/configure",{...t==="Discovery network interfaces"?{interfaces:this.state.automatic?null:this.state.selection}:t==="Online firmware checks"?{firmware_daily:this.state.firmwareDaily}:t==="ACAP packages"?{acap_folder:this.state.folder.trim()||null}:{firmware_folder:this.state.folder.trim()||null}});if(!r()||!this.state.open)return;this.update({settings:c,pending:!1}),this.closeServerSettingsGroup(),t==="ACAP packages"&&this.loadAcapCatalog(),t==="Firmware images"&&(this.clearFirmwareCatalog(),this.loadFirmwareCatalog())}catch(c){r()&&this.state.open&&this.update({error:c.message})}finally{r()&&this.update({pending:!1})}};this.clearCachedData=async()=>{if(!this.state.cacheClearConfirming||this.state.pending)return;let e=this.settingsRequest.start();this.update({pending:!0,error:"",cacheClearSucceeded:!1});try{await this.connection.callWS("server/cache-clear",{confirmed:!0}),this.cacheCleared(),e()&&this.state.open&&this.update({cacheClearConfirming:!1,cacheClearSucceeded:!0})}catch(t){e()&&this.state.open&&this.update({error:t.message})}finally{e()&&this.update({pending:!1})}};E(this,["state"],()=>e.requestUpdate())}update(e){this.state={...this.state,...e}}close(){this.settingsRequest.cancel(),this.catalogRequest.cancel(),this.closeFolderBrowser(),this.update({open:!1,group:null,loading:!1,pending:!1})}syncDialog(){this.host.renderRoot.querySelector("axis-dialog.server-settings-group")?.syncOpen(this.state.open&&this.state.group!==null)}draft(e){return{firmwareDaily:e.firmware_daily??!1,folder:e.acap_folder??"",automatic:e.selected===null,selection:e.selected??e.interfaces.filter(t=>t.up&&t.addresses.length).map(t=>t.name)}}clearFirmwareCatalog(){this.firmwareCatalogRequest.cancel(),this.update({firmwareCatalog:null,firmwareCatalogError:""})}};var Zt=class{constructor(e){this.host=e;this.state=null;this.warning="";this.scan=async()=>{if(!this.host.canScan()||this.state?.status==="scanning")return;this.host.clearRegistration();let e={status:"scanning",devices:this.state?.devices??[]};this.state=e,this.warning="";try{let t=await sa(this.host.connection,i=>{if(this.state!==e)return;let n=new Map(e.devices.map(a=>[a.host,a]));n.set(i.host,i),e={status:"scanning",devices:[...n.values()]},this.state=e},i=>{this.state===e&&(this.warning=i)});if(this.state===e){let i=new Map(t.map(a=>[a.host,a])),n=e.devices.flatMap(({host:a})=>{let r=i.get(a);return i.delete(a),r?[r]:[]});this.state={status:"complete",devices:[...n,...i.values()]}}}catch(t){this.state===e&&(this.state={status:"error",devices:e.devices,message:t.message})}};E(this,["state","warning"],()=>e.requestUpdate())}interrupt(){this.state&&(this.state={status:"interrupted",devices:this.state.devices})}};var Qt=class{constructor(e,t,i){this.connection=e;this.downloaded=i;this.result=null;this.error="";this.pending=!1;this.releasesDevice=null;this.releases=null;this.releasesModel="";this.releasesInstalled=[];this.toggledTracks=new Set;this.listingError="";this.releasesTrigger=null;this.connected=!1;this.latest=new x;this.listing=new x;this.load=()=>this.request(()=>this.connection.callWS("firmware/online",{}));this.check=e=>this.request(()=>this.connection.callWS("firmware/check-online",e?{device:e}:{}));this.download=(e,t)=>this.request(()=>this.connection.callWS("firmware/download",{device:e,version:t}),!0);this.openReleases=async(e,t,i,n=null)=>{if(this.resetReleases(),!this.connected)return;this.releasesDevice=e,this.releasesModel=t,this.releasesInstalled=i.filter(Boolean),this.releasesTrigger=n;let a=this.listing.start();try{let r=await this.connection.callWS("firmware/releases",{device:e});a()&&(this.releases=r)}catch(r){a()&&(this.listingError=r.message)}};this.closeReleases=()=>{let e=this.releasesTrigger;this.resetReleases(),e?.focus()};E(this,["result","error","pending","releasesDevice","releases","releasesModel","releasesInstalled","toggledTracks","listingError"],t)}connectionChanged(e){this.connected=e,this.latest.cancel(),e||this.resetReleases(),clearTimeout(this.timer),this.pending=!1,e&&this.load()}clear(){this.result=null,this.error="",this.resetReleases(),this.connectionChanged(this.connected)}job(e,t){return this.result?.devices[e]?.downloads.find(i=>i.version===t)??null}get isConnected(){return this.connected}toggleTrack(e){let t=new Set(this.toggledTracks);t.delete(e)||t.add(e),this.toggledTracks=t}resetReleases(){this.listing.cancel(),this.releasesDevice=null,this.releases=null,this.releasesModel="",this.releasesInstalled=[],this.toggledTracks=new Set,this.releasesTrigger=null,this.listingError=""}async request(e,t=!1){if(!this.connected||this.pending&&!t)return;let i=this.latest.start();clearTimeout(this.timer),this.pending=!0,this.error="";try{let n=await e();if(i()){let a=Object.entries(n.devices).some(([r,c])=>c.downloads.some(l=>l.stage==="downloaded"&&(this.result?.folder!==n.folder||this.job(r,l.version)?.filename!==l.filename||this.job(r,l.version)?.stage!=="downloaded")));this.result=n,a&&await this.downloaded?.()}}catch(n){i()&&(this.error=n.message)}finally{i()&&(this.pending=!1,this.connected&&(this.timer=setTimeout(()=>{this.load()},!this.error&&(this.result?.checking||Object.values(this.result?.devices??{}).some(n=>n.downloads.some(a=>a.stage==="queued"||a.stage==="downloading")))?1e3:6e4)))}}};function qa(s){return/^\d+(\.\d+)*$/.test(s)?s.split(".").map(BigInt):null}function me(s,e){let t=qa(s),i=qa(e);if(!t||!i)return t?-1:i?1:s.localeCompare(e,void 0,{numeric:!0});for(let n=0;n<Math.max(t.length,i.length);n++){let a=(i[n]??0n)-(t[n]??0n);if(a)return a>0n?1:-1}return 0}function Va(s){return s.split(".").slice(0,2).join(".")}function za(s){return s.filter(e=>e.comparison==="newer").map(e=>e.image).sort((e,t)=>me(e.version,t.version)||e.filename.localeCompare(t.filename))[0]??null}function cl(s){return s.replace(/^AXIS /,"").replaceAll("_"," ").toLowerCase().split(/\s+/).filter(Boolean).join(" ")}var ei=class{constructor(e,t,i){this.connection=e;this.updates=t;this.host=i;this.showAll=!1;this.review=null;this.reviewedFrom="selected";this.choices=new Map;this.park=async(e,t)=>{if(this.updates.connected){this.updates.error="";try{await this.connection.callWS("firmware/park",{device:e,version:t?this.newestKnown(e):""}),t&&this.include(e,!1),await this.host.refreshCatalog()}catch(i){this.updates.error=i.message}}};this.refresh=async()=>{await Promise.all([this.host.refreshCatalog(),this.online.load()]);let e=this.updates.devices().filter(t=>!this.choices.has(t.serial));if(e.length){let t=new Map(this.choices);for(let i of e){let n=za(this.matches(i.serial));t.set(i.serial,{image:n,included:n!==null&&!this.isParked(i.serial)})}this.choices=t}};this.prepare=async e=>{this.review=null,this.reviewedFrom=e?.[0]??"selected";let t=await this.updates.prepare(e??this.selected,async i=>[await this.readDevice(i)]);t&&(this.review=t)};this.confirm=async()=>{if(!this.review)return;let{updates:e,concurrency:t}=this.review;await this.updates.start(()=>this.connection.callWS("updates/start-firmware",{updates:e,concurrency:t,confirmed:!0}))};t.add("firmware",this),this.online=new Qt(e,()=>i.requestUpdate(),()=>this.host.refreshCatalog()),E(this,["showAll","review","choices"],()=>i.requestUpdate())}connectionChanged(e){this.online.connectionChanged(e)}clearReview(){this.review=null}get devices(){return this.updates.devices().filter(({serial:e})=>(this.showAll||this.needsAttention(e))&&this.finds(e))}finds(e){return this.updates.finds(e,this.model(e))}newestKnown(e){let t=this.online.result?.devices[e];return[...t?.comparison==="newer"?[t.version]:[],...this.matches(e).filter(i=>i.comparison==="newer").map(i=>i.image.version)].sort(me)[0]??""}parked(e){return this.catalog?.devices[e]?.parked??""}needsAttention(e){let t=this.newestKnown(e),i=this.parked(e);return t!==""&&(!i||me(t,i)<0)}isParked(e){return this.parked(e)!==""&&!this.needsAttention(e)}get parkedCount(){return this.updates.devices().filter(e=>this.isParked(e.serial)).length}get groups(){let e=new Map;for(let i of this.devices){let n=this.model(i.serial),a=cl(n),r=e.get(a);r?r.devices.push(i):e.set(a,{model:n,devices:[i]})}let t=e.get("");return e.delete(""),t?[...e.values(),t]:[...e.values()]}model(e){let t=this.updates.registered(e);return this.online.result?.devices[e]?.model||this.catalog?.devices[e]?.model||t?.model||t?.discovery?.model||""}installed(e){return this.catalog?.devices[e]?.firmware_version||this.online.result?.devices[e]?.installed||this.updates.registered(e)?.discovery?.firmware||""}get catalog(){return this.host.catalog()}get selected(){return this.updates.devices().map(e=>e.serial).filter(e=>this.choices.get(e)?.included&&this.image(e)!==null&&this.finds(e))}matches(e){return(this.catalog?.matches[e]??[]).filter(t=>t.comparison!=="older").sort((t,i)=>me(t.image.version,i.image.version))}unavailable(e){if(this.catalog?.matches[e]?.length)return"No newer image in folder";let t=(this.catalog?.devices[e]?.model||this.model(e)).trim().toLowerCase(),i=this.catalog?.devices[e]?.hardware_id??"",n=(this.catalog?.images??[]).flatMap(a=>a.products).filter(a=>t&&a.model.toLowerCase()===t).map(a=>a.hardware_id);return n.length&&i?`Folder image is for hardware ${[...new Set(n)].join(", ")}, not ${i}`:"No image in folder"}image(e){let t=this.choices.get(e)?.image;return this.matches(e).find(i=>i.image.filename===t?.filename&&i.image.digest===t.digest)?.image??null}select(e,t){let i=this.matches(e).find(n=>n.image.filename===t)?.image??null;this.choices=new Map(this.choices).set(e,{image:i,included:i!==null})}include(e,t){let i=this.choices.get(e);i&&(this.choices=new Map(this.choices).set(e,{...i,included:t}))}selectEligible(e){let t=new Map(this.choices);for(let i of this.updates.devices()){if(!this.finds(i.serial))continue;let n=za(this.matches(i.serial)),a=t.get(i.serial);e?t.set(i.serial,{image:n,included:n!==null&&!this.isParked(i.serial)}):a&&t.set(i.serial,{...a,included:!1})}this.choices=t}async readDevice(e){let t=this.image(e);if(!t)throw new Error("Firmware selection changed. Refresh updates.");let{status:i}=await this.connection.callWS("device/firmware",{device:e});if(i.is_committed===!1)throw new Error("Commit the active firmware before upgrading.");return{device:e,filename:t.filename,digest:t.digest,previous:{active_firmware_version:i.active_firmware_version,active_firmware_part:i.active_firmware_part,inactive_firmware_version:i.inactive_firmware_version,is_committed:i.is_committed,pending_commit:i.pending_commit,last_upgrade_at:i.last_upgrade_at}}}};var Ce=s=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(s,e)}):customElements.define(s,e)};var dl={attribute:!0,type:String,converter:ot,reflect:!1,hasChanged:Vt},pl=(s=dl,e,t)=>{let{kind:i,metadata:n}=t,a=globalThis.litPropertyMetadata.get(n);if(a===void 0&&globalThis.litPropertyMetadata.set(n,a=new Map),i==="setter"&&((s=Object.create(s)).wrapped=!0),a.set(t.name,s),i==="accessor"){let{name:r}=t;return{set(c){let l=e.get.call(this);e.set.call(this,c),this.requestUpdate(r,l,s,!0,c)},init(c){return c!==void 0&&this.C(r,void 0,s,c),c}}}if(i==="setter"){let{name:r}=t;return function(c){let l=this[r];e.call(this,c),this.requestUpdate(r,l,s,!0,c)}}throw Error("Unsupported decorator location: "+i)};function w(s){return(e,t)=>typeof t=="object"?pl(s,e,t):((i,n,a)=>{let r=n.hasOwnProperty(a);return n.constructor.createProperty(a,i),r?Object.getOwnPropertyDescriptor(n,a):void 0})(s,e,t)}function ft(s){return w({...s,state:!0,attribute:!1})}var Oe=(s,e,t)=>(t.configurable=!0,t.enumerable=!0,Reflect.decorate&&typeof e!="object"&&Object.defineProperty(s,e,t),t);function Rs(s,e){return(t,i,n)=>{let a=r=>r.renderRoot?.querySelector(s)??null;if(e){let{get:r,set:c}=typeof i=="object"?t:n??(()=>{let l=Symbol();return{get(){return this[l]},set(d){this[l]=d}}})();return Oe(t,i,{get(){let l=r.call(this);return l===void 0&&(l=a(this),(l!==null||this.hasUpdated)&&c.call(this,l)),l}})}return Oe(t,i,{get(){return a(this)}})}}var te={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Se=s=>(...e)=>({_$litDirective$:s,values:e}),re=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var mt=Se(class extends re{constructor(s){if(super(s),s.type!==te.ATTRIBUTE||s.name!=="class"||s.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(s){return" "+Object.keys(s).filter(e=>s[e]).join(" ")+" "}update(s,[e]){if(this.st===void 0){this.st=new Set,s.strings!==void 0&&(this.nt=new Set(s.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in e)e[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(e)}let t=s.element.classList;for(let i of this.st)i in e||(t.remove(i),this.st.delete(i));for(let i in e){let n=!!e[i];n===this.st.has(i)||this.nt?.has(i)||(n?(t.add(i),this.st.add(i)):(t.remove(i),this.st.delete(i)))}return z}});var X=s=>s??p;var ja=Symbol.for(""),ul=s=>{if(s?.r===ja)return s?._$litStatic$};var Ls=(s,...e)=>({_$litStatic$:e.reduce((t,i,n)=>t+(a=>{if(a._$litStatic$!==void 0)return a._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${a}. Use 'unsafeStatic' to pass non-literal values, but
            take care to ensure page security.`)})(i)+s[n+1],s[0]),r:ja}),Ba=new Map,Fs=s=>(e,...t)=>{let i=t.length,n,a,r=[],c=[],l,d=0,h=!1;for(;d<i;){for(l=e[d];d<i&&(a=t[d],(n=ul(a))!==void 0);)l+=n+e[++d],h=!0;d!==i&&c.push(a),r.push(l),d++}if(d===i&&r.push(e[i]),h){let u=r.join("$$lit$$");(e=Ba.get(u))===void 0&&(r.raw=r,Ba.set(u,e=r)),t=c}return s(e,...t)},ti=Fs(o),hp=Fs(Gn),fp=Fs(Jn);var We=class extends Event{constructor(){super("wa-invalid",{bubbles:!0,cancelable:!1,composed:!0})}};var Ha={small:"s",medium:"m",large:"l"};var Wa=new Set;function Ka(s,e){e in Ha&&!Wa.has(`${s}:${e}`)&&(Wa.add(`${s}:${e}`),console.warn(`[${s}] size="${e}" is deprecated. Use size="${Ha[e]}" instead. The long-form value will be removed in the next major version.`))}var Ke=class{constructor(e,...t){this.slotNames=[],this.handleSlotChange=i=>{let n=i.target;(this.slotNames.includes("[default]")&&!n.name||n.name&&this.slotNames.includes(n.name))&&this.host.requestUpdate()},(this.host=e).addController(this),this.slotNames=t}hasDefaultSlot(){return this.host.childNodes?[...this.host.childNodes].some(e=>{if(e.nodeType===Node.TEXT_NODE&&e.textContent.trim()!=="")return!0;if(e.nodeType===Node.ELEMENT_NODE){let t=e;if(t.tagName.toLowerCase()==="wa-visually-hidden")return!1;if(!t.hasAttribute("slot"))return!0}return!1}):!1}hasNamedSlot(e){return this.host.querySelector?.(`:scope > [slot="${e}"]`)!==null}test(e,t){return t&&this.host.didSSR&&!this.host.hasUpdated?!!this.host[t]:e==="[default]"?this.hasDefaultSlot():this.hasNamedSlot(e)}hostConnected(){let e=this.host.shadowRoot;e&&"addEventListener"in e&&e.addEventListener("slotchange",this.handleSlotChange)}hostDisconnected(){let e=this.host.shadowRoot;e&&"removeEventListener"in e&&e.removeEventListener("slotchange",this.handleSlotChange)}};var Ga=()=>({checkValidity(s){let e=s.input,t={message:"",isValid:!0,invalidKeys:[]};if(!e)return t;let i=!0;if("checkValidity"in e&&(i=e.checkValidity()),i)return t;if(t.isValid=!1,"validationMessage"in e&&(t.message=e.validationMessage),!("validity"in e))return t.invalidKeys.push("customError"),t;for(let n in e.validity){if(n==="valid")continue;let a=n;e.validity[a]&&t.invalidKeys.push(a)}return t}});function ke(s,e){let t={waitUntilFirstUpdate:!1,...e};return(i,n)=>{let{update:a}=i,r=Array.isArray(s)?s:[s];i.update=function(c){r.forEach(l=>{let d=l;if(c.has(d)){let h=c.get(d),u=this[d];h!==u&&(!t.waitUntilFirstUpdate||this.hasUpdated)&&this[n](h,u)}}),a.call(this,c)}}}var Ja=()=>({observedAttributes:["custom-error"],checkValidity(s){let e={message:"",isValid:!0,invalidKeys:[]};return s.customError&&(e.message=s.customError,e.isValid=!1,e.invalidKeys=["customError"]),e}});var Ya=A`:host {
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
`;var ii=class extends Set{constructor(e,t=null){super(),this._existing=null,this._el=e,this._existing=t}add(e){super.add(e);let t=this._existing;if(t)try{t.add(e)}catch{t.add(`--${e}`)}else this._el.setAttribute(`state-${e}`,"");return this}delete(e){super.delete(e);let t=this._existing;return t?(t.delete(e),t.delete(`--${e}`)):this._el.removeAttribute(`state-${e}`),!0}has(e){return super.has(e)}clear(){for(let e of this)this.delete(e)}};if(typeof CSSStyleSheet<"u"){let s=CSSStyleSheet.prototype.replaceSync;Object.defineProperty(CSSStyleSheet.prototype,"replaceSync",{value:function(e){e=e.replace(/:state\(([^)]+)\)/g,":is(:state($1), :--$1, [state-$1])"),s.call(this,e)}})}var hl=Object.defineProperty,fl=Object.getOwnPropertyDescriptor,Za=s=>{throw TypeError(s)},Is=(s,e,t,i)=>{for(var n=i>1?void 0:i?fl(e,t):e,a=s.length-1,r;a>=0;a--)(r=s[a])&&(n=(i?r(e,t,n):r(n))||n);return i&&n&&hl(e,t,n),n},Qa=(s,e,t)=>e.has(s)||Za("Cannot "+t),ml=(s,e,t)=>(Qa(s,e,"read from private field"),t?t.call(s):e.get(s)),gl=(s,e,t)=>e.has(s)?Za("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(s):e.set(s,t),vl=(s,e,t,i)=>(Qa(s,e,"write to private field"),i?i.call(s,t):e.set(s,t),t),bl=/;\s+$/;function wl(s){return s.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}function Xa(s){let{property:e,value:t,element:i}=s;if(t){let n=i.getAttribute("style")||"";n&&(n.match(bl)||(n+=";"),n+=" ");let a=`${e}: ${t}`;return n.includes(a)?void 0:`${n}${a};`}return null}var si,K=class extends B{constructor(){super(),gl(this,si,!1),this.initialReflectedProperties=new Map,this.didSSR=!!this.shadowRoot,this.customStates={set:(t,i)=>{if(this.internals?.states)try{i?this.internals.states.add(t):this.internals.states.delete(t)}catch(n){if(String(n).includes("must start with '--'"))console.error("Your browser implements an outdated version of CustomStateSet. Consider using a polyfill");else throw n}},has:t=>{if(!this.internals?.states)return!1;try{return this.internals.states.has(t)}catch{return!1}}};try{this.internals=this.attachInternals()}catch{console.error("Element internals are not supported in your browser. Consider using a polyfill")}this.customStates.set("wa-defined",!0);let e=this.constructor;for(let[t,i]of e.elementProperties)i.default==="inherit"&&i.initial!==void 0&&typeof t=="string"&&this.customStates.set(`initial-${t}-${i.initial}`,!0)}static get styles(){let e=Array.isArray(this.css)?this.css:this.css?[this.css]:[];return[Ya,...e]}attachInternals(){let e=super.attachInternals();return Object.defineProperty(e,"states",{value:new ii(this,e.states)}),e}connectedCallback(){super.connectedCallback(),this.didSSR||this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `)),this.didSSR&&this.updateComplete.then(()=>{this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `))})}attributeChangedCallback(e,t,i){ml(this,si)||(this.constructor.elementProperties.forEach((n,a)=>{n.reflect&&this[a]!=null&&this.initialReflectedProperties.set(a,this[a])}),vl(this,si,!0)),super.attributeChangedCallback(e,t,i)}willUpdate(e){super.willUpdate(e),this.initialReflectedProperties.forEach((t,i)=>{e.has(i)&&this[i]==null&&(this[i]=t)})}firstUpdated(e){super.firstUpdated(e),this.didSSR&&this.shadowRoot?.querySelectorAll("slot").forEach(t=>{t.dispatchEvent(new Event("slotchange",{bubbles:!0,composed:!1,cancelable:!1}))})}update(e){try{super.update(e)}catch(t){if(this.didSSR&&!this.hasUpdated){let i=new Event("lit-hydration-error",{bubbles:!0,composed:!0,cancelable:!1});i.error=t,this.dispatchEvent(i)}throw t}}setStyle(e,t){if(!this.style){let i=Xa({property:wl(e),value:t,element:this});i&&this.setAttribute("style",i);return}this.style[e]=t}setStyleProperty(e,t){if(!this.style){let i=Xa({property:e,value:t,element:this});i&&this.setAttribute("style",i);return}this.style.setProperty(e,t)}relayNativeEvent(e,t){e.stopImmediatePropagation(),this.dispatchEvent(new e.constructor(e.type,{...e,...t}))}};si=new WeakMap;Is([w()],K.prototype,"dir",2);Is([w()],K.prototype,"lang",2);Is([w({type:Boolean,reflect:!0,attribute:"did-ssr"})],K.prototype,"didSSR",2);var yl=Object.defineProperty,$l=Object.getOwnPropertyDescriptor,Ge=(s,e,t,i)=>{for(var n=i>1?void 0:i?$l(e,t):e,a=s.length-1,r;a>=0;a--)(r=s[a])&&(n=(i?r(e,t,n):r(n))||n);return i&&n&&yl(e,t,n),n},Z=class extends K{constructor(){super(),this.name=null,this.disabled=!1,this.required=!1,this.assumeInteractionOn=["input"],this.validators=[],this.valueHasChanged=!1,this.hasInteracted=!1,this.customError=null,this.emittedEvents=[],this.emitInvalid=e=>{e.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new We))},this.handleInteraction=e=>{let t=this.emittedEvents;t.includes(e.type)||t.push(e.type),t.length===this.assumeInteractionOn?.length&&(this.hasInteracted=!0)},"addEventListener"in this&&this.addEventListener("invalid",this.emitInvalid)}static get validators(){return[Ja()]}static get observedAttributes(){let e=new Set(super.observedAttributes||[]);for(let t of this.validators)if(t.observedAttributes)for(let i of t.observedAttributes)e.add(i);return[...e]}connectedCallback(){super.connectedCallback(),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.updateValidity()}):this.updateValidity(),this.assumeInteractionOn.forEach(e=>{this.addEventListener?.(e,this.handleInteraction)})}firstUpdated(...e){super.firstUpdated(...e),this.updateValidity()}willUpdate(e){if(!!1&&e.has("customError")&&(this.customError||(this.customError=null),this.setCustomValidity(this.customError||"")),e.has("value")||e.has("disabled")||e.has("defaultValue")){let t=this.value;this.updateFormValue(t)}e.has("disabled")&&(this.customStates.set("disabled",this.disabled),(this.hasAttribute("disabled")||!!1&&!this.matches(":disabled"))&&this.toggleAttribute("disabled",this.disabled)),super.willUpdate(e),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>this.updateValidity()):this.updateValidity()}updateFormValue(e){if(Array.isArray(e)){if(this.name){let t=new FormData;for(let i of e)t.append(this.name,i);this.setValue(t,t)}}else this.setValue(e,e)}get labels(){return this.internals.labels}getForm(){return this.internals.form}set form(e){e?this.setAttribute("form",e):this.removeAttribute("form")}get form(){return this.internals.form}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}get validationTarget(){return this.input||void 0}setValidity(...e){let t=e[0],i=e[1],n=e[2];n||(n=this.validationTarget),this.internals.setValidity(t,i,n||void 0),this.requestUpdate("validity"),this.setCustomStates()}setCustomStates(){let e=!!this.required,t=this.internals.validity.valid,i=this.hasInteracted;this.customStates.set("required",e),this.customStates.set("optional",!e),this.customStates.set("invalid",!t),this.customStates.set("valid",t),this.customStates.set("user-invalid",!t&&i),this.customStates.set("user-valid",t&&i)}setCustomValidity(e){if(!e){this.customError=null,this.setValidity({});return}this.customError=e,this.setValidity({customError:!0},e,this.validationTarget)}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.updateValidity()}formDisabledCallback(e){this.disabled=e,this.updateValidity()}formStateRestoreCallback(e,t){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity()}):(this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity())}setValue(...e){let[t,i]=e;this.internals.setFormValue(t,i)}get allValidators(){let e=this.constructor.validators||[],t=this.validators||[];return[...e,...t]}resetValidity(){this.setCustomValidity(""),this.setValidity({})}updateValidity(){if(this.disabled||this.hasAttribute("disabled")||!this.willValidate){this.resetValidity();return}let e=this.allValidators;if(!e?.length)return;let t={customError:!!this.customError},i=this.validationTarget||this.input||void 0,n="";for(let a of e){let{isValid:r,message:c,invalidKeys:l}=a.checkValidity(this);r||(n||(n=c),l?.length>=0&&l.forEach(d=>t[d]=!0))}n||(n=this.validationMessage),this.setValidity(t,n,i)}};Z.formAssociated=!0;Ge([w({reflect:!0})],Z.prototype,"name",2);Ge([w({type:Boolean})],Z.prototype,"disabled",2);Ge([w({state:!0,attribute:!1})],Z.prototype,"valueHasChanged",2);Ge([w({state:!0,attribute:!1})],Z.prototype,"hasInteracted",2);Ge([w({attribute:"custom-error",reflect:!0})],Z.prototype,"customError",2);Ge([w({attribute:!1,state:!0,type:Object})],Z.prototype,"validity",1);var ni=A`:host([size="xs"]) {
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
`;var er=A`:where(:root),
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
`;var Ts=new Set,Je=new Map,ge,Ms="ltr",Os="en",tr=typeof MutationObserver<"u"&&typeof document<"u"&&typeof document.documentElement<"u";if(tr){let s=new MutationObserver(ir);Ms=document.documentElement.dir||"ltr",Os=document.documentElement.lang||navigator.language,s.observe(document.documentElement,{attributes:!0,attributeFilter:["dir","lang"]})}function vt(...s){s.map(e=>{let t=e.$code.toLowerCase();Je.has(t)?Je.set(t,Object.assign(Object.assign({},Je.get(t)),e)):Je.set(t,e),ge||(ge=e)}),ir()}function ir(){tr&&(Ms=document.documentElement.dir||"ltr",Os=document.documentElement.lang||navigator.language),[...Ts.keys()].map(s=>{typeof s.requestUpdate=="function"&&s.requestUpdate()})}var ai=class{constructor(e){this.host=e,this.host.addController(this)}hostConnected(){Ts.add(this.host)}hostDisconnected(){Ts.delete(this.host)}dir(){return`${this.host.dir||Ms}`.toLowerCase()}lang(){let e=`${this.host.lang||Os}`.toLowerCase().replace(/_/g,"-");try{return new Intl.Locale(e),e}catch{return ge?ge.$code.toLowerCase():"en"}}getTranslationData(e){var t,i;let n;try{n=new Intl.Locale(e.replace(/_/g,"-"))}catch{return{locale:void 0,language:"",region:"",primary:void 0,secondary:void 0}}let a=n.language.toLowerCase(),r=(i=(t=n.region)===null||t===void 0?void 0:t.toLowerCase())!==null&&i!==void 0?i:"",c=Je.get(`${a}-${r}`),l=Je.get(a);return{locale:n,language:a,region:r,primary:c,secondary:l}}exists(e,t){var i;let{primary:n,secondary:a}=this.getTranslationData((i=t.lang)!==null&&i!==void 0?i:this.lang());return t=Object.assign({includeFallback:!1},t),!!(n&&n[e]||a&&a[e]||t.includeFallback&&ge&&ge[e])}term(e,...t){let{primary:i,secondary:n}=this.getTranslationData(this.lang()),a;if(i&&i[e])a=i[e];else if(n&&n[e])a=n[e];else if(ge&&ge[e])a=ge[e];else return console.error(`No translation found for: ${String(e)}`),String(e);return typeof a=="function"?a(...t):a}date(e,t){return e=new Date(e),new Intl.DateTimeFormat(this.lang(),t).format(e)}number(e,t){return e=Number(e),isNaN(e)?"":new Intl.NumberFormat(this.lang(),t).format(e)}relativeTime(e,t,i){return new Intl.RelativeTimeFormat(this.lang(),i).format(e,t)}};var sr={$code:"en",$name:"English",$dir:"ltr",allTagsRemoved:"All tags removed",am:"AM",autosizeColumn:"Autosize column",captions:"Captions",carousel:"Carousel",chooseDate:"Choose date",chooseDecade:"Choose decade",chooseMonth:"Choose month",chooseTime:"Choose time",chooseYear:"Choose year",clearEntry:"Clear entry",clearFilter:"Clear filter",clearSort:"Clear sort",close:"Close",closeCalendar:"Close calendar",closeTimeInput:"Close time picker",collapseRow:"Collapse row",columnMenu:"Column options",columnMovedToPosition:(s,e,t)=>`${s} moved to position ${e} of ${t}`,columns:"Columns",compactPageXOfY:(s,e)=>`${s} of ${e}`,completed:"Completed",copied:"Copied",copy:"Copy",createOption:s=>`Create "${s}"`,currentlyPlaying:"currently playing",currentValue:"Current value",date:"Date",datePickerKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the calendar.",day:"Day",dayPeriod:"AM/PM",decrement:"Decrement",deselectAllRows:"Deselect all rows",disabled:"Disabled",dropFileHere:"Drop file here or click to browse",dropFilesHere:"Drop files here or click to browse",empty:"Empty",endDate:"End date",enterFullscreen:"Enter fullscreen",error:"Error",exitFullscreen:"Exit fullscreen",expandRow:"Expand row",filterByColumn:s=>`Filter by ${s}`,filterFrom:"From",filterMax:"Max",filterMin:"Min",filterTo:"To",firstPage:"First page",goToSlide:(s,e)=>`Go to slide ${s} of ${e}`,hideColumn:"Hide column",hidePassword:"Hide password",hour:"Hour",incompleteDate:"Enter a valid date.",increment:"Increment",jumpBackwardX:s=>`Jump back ${s} pages`,jumpForwardX:s=>`Jump forward ${s} pages`,lastPage:"Last page",loading:"Loading",locked:"Locked",minute:"Minute",month:"Month",moreOptions:"More Options",mute:"Mute",nextDecade:"Next decade",nextMonth:"Next month",nextPage:"Next page",nextSlide:"Next slide",nextVideo:"Next Video",nextYear:"Next year",noData:"No data",noOptions:"No options",noResults:"No matching results",notCompleted:"Not completed",now:"Now",numCharacters:s=>s===1?"1 character":`${s} characters`,numCharactersRemaining:s=>s===1?"1 character remaining":`${s} characters remaining`,numOptionsAvailable:s=>s===0?"No options available":s===1?"1 option available":`${s} options available`,numOptionsSelected:s=>s===0?"No options selected":s===1?"1 option selected":`${s} options selected`,numRowsCopied:s=>s===1?"1 row copied":`${s} rows copied`,numRowsSelected:s=>s===1?"1 row selected":`${s} rows selected`,optionPosition:(s,e,t)=>`${s}, ${e} of ${t}`,optionsLoadError:"Options could not be loaded",pageXOfY:(s,e)=>`Page ${s} of ${e}`,pagination:"Pagination",pause:"Pause",pauseAnimation:"Pause animation",pictureInPicture:"Picture in picture",pinLeft:"Pin left",pinRight:"Pin right",play:"Play",playAnimation:"Play animation",playbackSpeed:"Playback speed",playlist:"Playlist",pm:"PM",previousDecade:"Previous decade",previousMonth:"Previous month",previousPage:"Previous page",previousSlide:"Previous slide",previousVideo:"Previous video",previousYear:"Previous year",progress:"Progress",rangeTooLong:s=>s===1?"Select a range no longer than 1 day":`Select a range no longer than ${s} days`,rangeTooShort:s=>s===1?"Select a range at least 1 day long":`Select a range at least ${s} days long`,readonly:"Read-only",remove:"Remove",resetColumns:"Reset columns",resize:"Resize",resizeColumn:"Resize column",rowsPerPage:"Rows per page",scrollableRegion:"Scrollable region",scrollToEnd:"Scroll to end",scrollToStart:"Scroll to start",search:"Search",second:"Second",seek:"Seek",seekProgress:(s,e)=>`${s} of ${e}`,selectAColorFromTheScreen:"Select a color from the screen",selectAllRows:"Select all rows",selected:"Selected",selectedDateLabel:s=>`Selected: ${s}`,selectedRangeLabel:s=>`Selected range: ${s}`,selectGroup:"Select group",selectionCleared:"Selection cleared",selectRow:"Select row",showingNofMRows:(s,e)=>`Showing ${s} of ${e} rows`,showingXtoYofZ:(s,e,t)=>`${s}\u2013${e} of ${t}`,showPassword:"Show password",slideNum:s=>`Slide ${s}`,sortAscending:"Sort ascending",sortColumn:"Sort column",sortDescending:"Sort descending",startDate:"Start date",steps:"Steps",stepXOfY:(s,e)=>`Step ${s} of ${e}`,tagAdded:s=>`${s} added`,tagAlreadyAdded:s=>`${s} is already added`,tagInputKeyboardHelp:"Press Backspace or Delete to remove this tag.",tagRemoved:s=>`${s} removed`,time:"Time",timeInputKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the time picker.",today:"Today",toggleColorFormat:"Toggle color format",tooFewTags:s=>s===1?"Add at least 1 tag":`Add at least ${s} tags`,tooManyTags:s=>s===1?"Add no more than 1 tag":`Add no more than ${s} tags`,unmute:"Unmute",unpin:"Unpin",unpinColumn:"Unpin column",videoPlayer:"Video player",volume:"Volume",year:"Year",zoomIn:"Zoom in",zoomOut:"Zoom out"};vt(sr);var nr=sr;var Ye=class extends ai{lang(){return this.host.didSSR&&!this.host.hasUpdated?this.host.lang||"en":super.lang()}};vt(nr);var{I:xl}=Zn,ar=s=>s;var or=(s,e)=>e===void 0?s?._$litType$!==void 0:s?._$litType$===e;var lr=s=>s.strings===void 0,rr=()=>document.createComment(""),Xe=(s,e,t)=>{let i=s._$AA.parentNode,n=e===void 0?s._$AB:e._$AA;if(t===void 0){let a=i.insertBefore(rr(),n),r=i.insertBefore(rr(),n);t=new xl(a,r,s,s.options)}else{let a=t._$AB.nextSibling,r=t._$AM,c=r!==s;if(c){let l;t._$AQ?.(s),t._$AM=s,t._$AP!==void 0&&(l=s._$AU)!==r._$AU&&t._$AP(l)}if(a!==n||c){let l=t._$AA;for(;l!==a;){let d=ar(l).nextSibling;ar(i).insertBefore(l,n),l=d}}}return t},Ae=(s,e,t=s)=>(s._$AI(e,t),s),Cl={},Ze=(s,e=Cl)=>s._$AH=e,cr=s=>s._$AH,ri=s=>{s._$AR(),s._$AA.remove()};var oi=class extends Event{constructor(){super("wa-error",{bubbles:!0,cancelable:!1,composed:!0})}};var li=class extends Event{constructor(){super("wa-load",{bubbles:!0,cancelable:!1,composed:!0})}};var dr=A`:host {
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
`;var Sl="",Ns="";function pr(){return Sl.replace(/\/$/,"")}function kl(s){Ns=s}function ur(){if(!Ns){let s=document.querySelector("[data-fa-kit-code]");s&&kl(s.getAttribute("data-fa-kit-code")||"")}return Ns}var hr="7.3.0";function Al(s,e,t){let i="solid";return e==="chisel"&&(i="chisel-regular"),e==="etch"&&(i="etch-solid"),e==="graphite"&&(i="graphite-thin"),e==="jelly"&&(i="jelly-regular",t==="duo-regular"&&(i="jelly-duo-regular"),t==="fill-regular"&&(i="jelly-fill-regular")),e==="jelly-duo"&&(i="jelly-duo-regular"),e==="jelly-fill"&&(i="jelly-fill-regular"),e==="notdog"&&(t==="solid"&&(i="notdog-solid"),t==="duo-solid"&&(i="notdog-duo-solid")),e==="notdog-duo"&&(i="notdog-duo-solid"),e==="slab"&&((t==="solid"||t==="regular")&&(i="slab-regular"),t==="press-regular"&&(i="slab-press-regular")),e==="slab-press"&&(i="slab-press-regular"),e==="slab-duo"&&(i="slab-duo-regular"),e==="slab-press-duo"&&(i="slab-press-duo-regular"),e==="thumbprint"&&(i="thumbprint-light"),e==="utility"&&(i="utility-semibold"),e==="utility-duo"&&(i="utility-duo-semibold"),e==="utility-fill"&&(i="utility-fill-semibold"),e==="whiteboard"&&(i="whiteboard-semibold"),e==="mosaic"&&(i="mosaic-solid"),e==="pixel"&&(i="pixel-regular"),e==="vellum"&&(i="vellum-solid"),e==="classic"&&(t==="thin"&&(i="thin"),t==="light"&&(i="light"),t==="regular"&&(i="regular"),t==="solid"&&(i="solid")),e==="duotone"&&(t==="thin"&&(i="duotone-thin"),t==="light"&&(i="duotone-light"),t==="regular"&&(i="duotone-regular"),t==="solid"&&(i="duotone")),e==="sharp"&&(t==="thin"&&(i="sharp-thin"),t==="light"&&(i="sharp-light"),t==="regular"&&(i="sharp-regular"),t==="solid"&&(i="sharp-solid")),e==="sharp-duotone"&&(t==="thin"&&(i="sharp-duotone-thin"),t==="light"&&(i="sharp-duotone-light"),t==="regular"&&(i="sharp-duotone-regular"),t==="solid"&&(i="sharp-duotone-solid")),e==="brands"&&(i="brands"),i}function _l(s,e,t){let i=Al(s,e,t),n=pr();if(n)return`${n}/${i}/${s}.svg`;let a=ur();return a.length>0?`https://ka-p.fontawesome.com/releases/v${hr}/svgs/${i}/${s}.svg?token=${encodeURIComponent(a)}`:`https://ka-f.fontawesome.com/releases/v${hr}/svgs/${i}/${s}.svg`}var Pl={name:"default",resolver:(s,e="classic",t="solid")=>_l(s,e,t),mutator:(s,e)=>{if(s.hasAttribute("fill")||s.setAttribute("fill","currentColor"),e?.family&&!s.hasAttribute("data-duotone-initialized")){let{family:t,variant:i}=e;if(t==="duotone"||t==="sharp-duotone"||t==="notdog-duo"||t==="notdog"&&i==="duo-solid"||t==="jelly-duo"||t==="jelly"&&i==="duo-regular"||t==="utility-duo"||t==="slab-duo"||t==="slab-press-duo"||t==="thumbprint"){let n=[...s.querySelectorAll("path")],a=n.find(c=>!c.hasAttribute("opacity")),r=n.find(c=>c.hasAttribute("opacity"));if(!a||!r)return;if(a.setAttribute("data-duotone-primary",""),r.setAttribute("data-duotone-secondary",""),e.swapOpacity&&a&&r){let c=r.getAttribute("opacity")||"0.4";a.style.setProperty("--path-opacity",c),r.style.setProperty("--path-opacity","1")}s.setAttribute("data-duotone-initialized","")}}}},fr=Pl;function Dl(s){return`data:image/svg+xml,${encodeURIComponent(s)}`}var Us={solid:{"arrow-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/></svg>',"arrow-up":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"/></svg>',backward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M236.3 107.1C247.9 96 265 92.9 279.7 99.2C294.4 105.5 304 120 304 136L304 272.3L476.3 107.2C487.9 96 505 92.9 519.7 99.2C534.4 105.5 544 120 544 136L544 504C544 520 534.4 534.5 519.7 540.8C505 547.1 487.9 544 476.3 532.9L304 367.7L304 504C304 520 294.4 534.5 279.7 540.8C265 547.1 247.9 544 236.3 532.9L44.3 348.9C36.5 341.3 32 330.9 32 320C32 309.1 36.5 298.7 44.3 291.1L236.3 107.1z"/></svg>',"backward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M491 100.8C478.1 93.8 462.3 94.5 450 102.6L192 272.1L192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 512C128 529.7 142.3 544 160 544C177.7 544 192 529.7 192 512L192 367.9L450 537.5C462.3 545.6 478 546.3 491 539.3C504 532.3 512 518.8 512 504.1L512 136.1C512 121.4 503.9 107.9 491 100.9z"/></svg>',bars:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>',"angles-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M77.3 256 214.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256zm192 0L406.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L269.3 256z"/></svg>',"angles-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.7 256 297.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L434.7 256zm-192 0L105.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256z"/></svg>',check:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"/></svg>',"chevron-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>',"chevron-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>',"chevron-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>',circle:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"/></svg>',"closed-captioning":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 192C64 156.7 92.7 128 128 128L512 128C547.3 128 576 156.7 576 192L576 448C576 483.3 547.3 512 512 512L128 512C92.7 512 64 483.3 64 448L64 192zM216 272L248 272C252.4 272 256 275.6 256 280C256 293.3 266.7 304 280 304C293.3 304 304 293.3 304 280C304 249.1 278.9 224 248 224L216 224C185.1 224 160 249.1 160 280L160 360C160 390.9 185.1 416 216 416L248 416C278.9 416 304 390.9 304 360C304 346.7 293.3 336 280 336C266.7 336 256 346.7 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 280C208 275.6 211.6 272 216 272zM384 280C384 275.6 387.6 272 392 272L424 272C428.4 272 432 275.6 432 280C432 293.3 442.7 304 456 304C469.3 304 480 293.3 480 280C480 249.1 454.9 224 424 224L392 224C361.1 224 336 249.1 336 280L336 360C336 390.9 361.1 416 392 416L424 416C454.9 416 480 390.9 480 360C480 346.7 469.3 336 456 336C442.7 336 432 346.7 432 360C432 364.4 428.4 368 424 368L392 368C387.6 368 384 364.4 384 360L384 280z"/></svg>',"closed-captioning-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M39 39.1C48.4 29.7 63.6 29.7 72.9 39.1L161.8 128L512 128C547.3 128 576 156.7 576 192L576 448C576 473.5 561.1 495.4 539.6 505.8L601 567.1C610.4 576.5 610.4 591.7 601 601C591.6 610.3 576.4 610.4 567.1 601L39 73.1C29.7 63.7 29.7 48.5 39 39.1zM384 350.1L384 279.9C384 275.5 387.6 271.9 392 271.9L424 271.9C428.4 271.9 432 275.5 432 279.9C432 293.2 442.7 303.9 456 303.9C469.3 303.9 480 293.2 480 279.9C480 249 454.9 223.9 424 223.9L392 223.9C361.1 223.9 336 249 336 279.9L336 302.1L384 350.1zM445.5 411.6C465.7 403.2 480 383.2 480 359.9C480 346.6 469.3 335.9 456 335.9C442.7 335.9 432 346.6 432 359.9C432 364.3 428.4 367.9 424 367.9L401.8 367.9L445.5 411.6zM162.3 264.1C160.8 269.1 160 274.5 160 280L160 360C160 390.9 185.1 416 216 416L248 416C266.1 416 282.1 407.5 292.4 394.2L410.2 512L128 512C92.7 512 64 483.3 64 448L64 192C64 184.2 65.4 176.7 68 169.8L162.3 264.1zM256.1 357.9C256 358.6 256 359.3 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 309.8L256.1 357.9z"/></svg>',compress:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/></svg>',ellipsis:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320zM264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320zM488 264C518.9 264 544 289.1 544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264z"/></svg>',"ellipsis-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>',expand:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/></svg>',eyedropper:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M341.6 29.2l-101.6 101.6-9.4-9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-9.4-9.4 101.6-101.6c39-39 39-102.2 0-141.1s-102.2-39-141.1 0zM55.4 323.3c-15 15-23.4 35.4-23.4 56.6l0 42.4-26.6 39.9c-8.5 12.7-6.8 29.6 4 40.4s27.7 12.5 40.4 4l39.9-26.6 42.4 0c21.2 0 41.6-8.4 56.6-23.4l109.4-109.4-45.3-45.3-109.4 109.4c-3 3-7.1 4.7-11.3 4.7l-36.1 0 0-36.1c0-4.2 1.7-8.3 4.7-11.3l109.4-109.4-45.3-45.3-109.4 109.4z"/></svg>',filter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 64C19.1 64 7.4 71.8 2.4 83.8S.2 109.5 9.4 118.6L192 301.3 192 416c0 8.5 3.4 16.6 9.4 22.6l64 64c9.2 9.2 22.9 11.9 34.9 6.9S320 492.9 320 480l0-178.7 182.6-182.6c9.2-9.2 11.9-22.9 6.9-34.9S492.9 64 480 64L32 64z"/></svg>',forward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M403.7 107.1C392.1 96 375 92.9 360.3 99.2C345.6 105.5 336 120 336 136L336 272.3L163.7 107.2C152.1 96 135 92.9 120.3 99.2C105.6 105.5 96 120 96 136L96 504C96 520 105.6 534.5 120.3 540.8C135 547.1 152.1 544 163.7 532.9L336 367.7L336 504C336 520 345.6 534.5 360.3 540.8C375 547.1 392.1 544 403.7 532.9L595.7 348.9C603.6 341.4 608 330.9 608 320C608 309.1 603.5 298.7 595.7 291.1L403.7 107.1z"/></svg>',file:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 234.5C512 217.5 505.3 201.2 493.3 189.2L386.7 82.7C374.7 70.7 358.5 64 341.5 64L192 64zM453.5 240L360 240C346.7 240 336 229.3 336 216L336 122.5L453.5 240z"/></svg>',"file-audio":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM389.8 307.7C380.7 301.4 368.3 303.6 362 312.7C355.7 321.8 357.9 334.2 367 340.5C390.9 357.2 406.4 384.8 406.4 416C406.4 447.2 390.8 474.9 367 491.5C357.9 497.8 355.7 510.3 362 519.3C368.3 528.3 380.8 530.6 389.8 524.3C423.9 500.5 446.4 460.8 446.4 416C446.4 371.2 424 331.5 389.8 307.7zM208 376C199.2 376 192 383.2 192 392L192 440C192 448.8 199.2 456 208 456L232 456L259.2 490C262.2 493.8 266.8 496 271.7 496L272 496C280.8 496 288 488.8 288 480L288 352C288 343.2 280.8 336 272 336L271.7 336C266.8 336 262.2 338.2 259.2 342L232 376L208 376zM336 448.2C336 458.9 346.5 466.4 354.9 459.8C367.8 449.5 376 433.7 376 416C376 398.3 367.8 382.5 354.9 372.2C346.5 365.5 336 373.1 336 383.8L336 448.3z"/></svg>',"file-code":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM282.2 359.6C290.8 349.5 289.7 334.4 279.6 325.8C269.5 317.2 254.4 318.3 245.8 328.4L197.8 384.4C190.1 393.4 190.1 406.6 197.8 415.6L245.8 471.6C254.4 481.7 269.6 482.8 279.6 474.2C289.6 465.6 290.8 450.4 282.2 440.4L247.6 400L282.2 359.6zM394.2 328.4C385.6 318.3 370.4 317.2 360.4 325.8C350.4 334.4 349.2 349.6 357.8 359.6L392.4 400L357.8 440.4C349.2 450.5 350.3 465.6 360.4 474.2C370.5 482.8 385.6 481.7 394.2 471.6L442.2 415.6C449.9 406.6 449.9 393.4 442.2 384.4L394.2 328.4z"/></svg>',"file-excel":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM292 330.7C284.6 319.7 269.7 316.7 258.7 324C247.7 331.3 244.7 346.3 252 357.3L291.2 416L252 474.7C244.6 485.7 247.6 500.6 258.7 508C269.8 515.4 284.6 512.4 292 501.3L320 459.3L348 501.3C355.4 512.3 370.3 515.3 381.3 508C392.3 500.7 395.3 485.7 388 474.7L348.8 416L388 357.3C395.4 346.3 392.4 331.4 381.3 324C370.2 316.6 355.4 319.6 348 330.7L320 372.7L292 330.7z"/></svg>',"file-image":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM256 320C256 302.3 241.7 288 224 288C206.3 288 192 302.3 192 320C192 337.7 206.3 352 224 352C241.7 352 256 337.7 256 320zM220.6 512L419.4 512C435.2 512 448 499.2 448 483.4C448 476.1 445.2 469 440.1 463.7L343.3 361.9C337.3 355.6 328.9 352 320.1 352L319.8 352C311 352 302.7 355.6 296.6 361.9L199.9 463.7C194.8 469 192 476.1 192 483.4C192 499.2 204.8 512 220.6 512z"/></svg>',"file-pdf":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/></svg>',"file-powerpoint":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM280 320C266.7 320 256 330.7 256 344L256 488C256 501.3 266.7 512 280 512C293.3 512 304 501.3 304 488L304 464L328 464C367.8 464 400 431.8 400 392C400 352.2 367.8 320 328 320L280 320zM328 416L304 416L304 368L328 368C341.3 368 352 378.7 352 392C352 405.3 341.3 416 328 416z"/></svg>',"file-video":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM208 368L208 464C208 481.7 222.3 496 240 496L336 496C353.7 496 368 481.7 368 464L368 440L403 475C406.2 478.2 410.5 480 415 480C424.4 480 432 472.4 432 463L432 368.9C432 359.5 424.4 351.9 415 351.9C410.5 351.9 406.2 353.7 403 356.9L368 391.9L368 367.9C368 350.2 353.7 335.9 336 335.9L240 335.9C222.3 335.9 208 350.2 208 367.9z"/></svg>',"file-word":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM263.4 338.8C260.5 325.9 247.7 317.7 234.8 320.6C221.9 323.5 213.7 336.3 216.6 349.2L248.6 493.2C250.9 503.7 260 511.4 270.8 512C281.6 512.6 291.4 505.9 294.8 495.6L320 419.9L345.2 495.6C348.6 505.8 358.4 512.5 369.2 512C380 511.5 389.1 503.8 391.4 493.2L423.4 349.2C426.3 336.3 418.1 323.4 405.2 320.6C392.3 317.8 379.4 325.9 376.6 338.8L363.4 398.2L342.8 336.4C339.5 326.6 330.4 320 320 320C309.6 320 300.5 326.6 297.2 336.4L276.6 398.2L263.4 338.8z"/></svg>',"file-zipper":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM192 136C192 149.3 202.7 160 216 160L264 160C277.3 160 288 149.3 288 136C288 122.7 277.3 112 264 112L216 112C202.7 112 192 122.7 192 136zM192 232C192 245.3 202.7 256 216 256L264 256C277.3 256 288 245.3 288 232C288 218.7 277.3 208 264 208L216 208C202.7 208 192 218.7 192 232zM256 304L224 304C206.3 304 192 318.3 192 336L192 384C192 410.5 213.5 432 240 432C266.5 432 288 410.5 288 384L288 336C288 318.3 273.7 304 256 304zM240 368C248.8 368 256 375.2 256 384C256 392.8 248.8 400 240 400C231.2 400 224 392.8 224 384C224 375.2 231.2 368 240 368z"/></svg>',"forward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z"/></svg>',gauge:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm320 96c0-26.9-16.5-49.9-40-59.3L280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 172.7c-23.5 9.5-40 32.5-40 59.3 0 35.3 28.7 64 64 64s64-28.7 64-64zM144 176a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm-16 80a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM400 144a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"/></svg>',gear:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>',"grip-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M128 40c0-22.1-17.9-40-40-40L40 0C17.9 0 0 17.9 0 40L0 88c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM0 424l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 40c0-22.1-17.9-40-40-40L232 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM192 232l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 424c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>',indeterminate:'<svg part="indeterminate-icon" class="icon" viewBox="0 0 16 16"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round"><g stroke="currentColor" stroke-width="2"><g transform="translate(2.285714 6.857143)"><path d="M10.2857143,1.14285714 L1.14285714,1.14285714"/></g></g></g></svg>',"magnifying-glass":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>',minus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"/></svg>',pause:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"/></svg>',"picture-in-picture":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 32c35.3 0 64 28.7 64 64l0 112-64 0 0-112-384 0 0 320 144 0 0 64-144 0-6.5-.3c-30.1-3.1-54.1-27-57.1-57.1L0 416 0 96C0 62.9 25.2 35.6 57.5 32.3L64 32 448 32zm16 224c26.5 0 48 21.5 48 48l0 128c0 26.5-21.5 48-48 48l-160 0c-26.5 0-48-21.5-48-48l0-128c0-26.5 21.5-48 48-48l160 0z"/></svg>',play:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"/></svg>',"play-circle":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zM188.3 147.1c-7.6 4.2-12.3 12.3-12.3 20.9l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88c-7.4-4.5-16.7-4.7-24.3-.5z"/></svg>',plus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M309.5-18.9c-4.1-8-12.4-13.1-21.4-13.1s-17.3 5.1-21.4 13.1L193.1 125.3 33.2 150.7c-8.9 1.4-16.3 7.7-19.1 16.3s-.5 18 5.8 24.4l114.4 114.5-25.2 159.9c-1.4 8.9 2.3 17.9 9.6 23.2s16.9 6.1 25 2L288.1 417.6 432.4 491c8 4.1 17.7 3.3 25-2s11-14.2 9.6-23.2L441.7 305.9 556.1 191.4c6.4-6.4 8.6-15.8 5.8-24.4s-10.1-14.9-19.1-16.3L383 125.3 309.5-18.9z"/></svg>',"table-columns":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 128 0 0-256-128 0zm320 0l-128 0 0 256 128 0 0-256z"/></svg>',thumbtack:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"/></svg>',"up-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M406.6 502.6l96-96c9.2-9.2 11.9-22.9 6.9-34.9S492.9 352 480 352l-64 0 0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 320-64 0c-12.9 0-24.6 7.8-29.6 19.8s-2.2 25.7 6.9 34.9l96 96c12.5 12.5 32.8 12.5 45.3 0zM150.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-9.2 9.2-11.9 22.9-6.9 34.9S19.1 160 32 160l64 0 0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320 64 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-96-96z"/></svg>',upload:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>',user:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"/></svg>',volume:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM441.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C443.3 170.7 464 210.9 464 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-low":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',xmark:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>'},regular:{calendar:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M216 64C229.3 64 240 74.7 240 88L240 128L400 128L400 88C400 74.7 410.7 64 424 64C437.3 64 448 74.7 448 88L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 88C192 74.7 202.7 64 216 64zM216 176L160 176C151.2 176 144 183.2 144 192L144 240L496 240L496 192C496 183.2 488.8 176 480 176L216 176zM144 288L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 288L144 288z"/></svg>',"circle-question":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256-80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',"circle-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM167 167c-9.4 9.4-9.4 24.6 0 33.9l55 55-55 55c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l55-55 55 55c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-55-55 55-55c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-55 55-55-55c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',clock:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z"/></svg>',copy:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l133.5 0c4.2 0 8.3 1.7 11.3 4.7l58.5 58.5c3 3 4.7 7.1 4.7 11.3L400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-197.5c0-17-6.7-33.3-18.7-45.3L370.7 18.7C358.7 6.7 342.5 0 325.5 0L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-48 0 0 16c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l16 0 0-48-16 0z"/></svg>',eye:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288 80C222.8 80 169.2 109.6 128.1 147.7 89.6 183.5 63 226 49.4 256 63 286 89.6 328.5 128.1 364.3 169.2 402.4 222.8 432 288 432s118.8-29.6 159.9-67.7C486.4 328.5 513 286 526.6 256 513 226 486.4 183.5 447.9 147.7 406.8 109.6 353.2 80 288 80zM95.4 112.6C142.5 68.8 207.2 32 288 32s145.5 36.8 192.6 80.6c46.8 43.5 78.1 95.4 93 131.1 3.3 7.9 3.3 16.7 0 24.6-14.9 35.7-46.2 87.7-93 131.1-47.1 43.7-111.8 80.6-192.6 80.6S142.5 443.2 95.4 399.4c-46.8-43.5-78.1-95.4-93-131.1-3.3-7.9-3.3-16.7 0-24.6 14.9-35.7 46.2-87.7 93-131.1zM288 336c44.2 0 80-35.8 80-80 0-29.6-16.1-55.5-40-69.3-1.4 59.7-49.6 107.9-109.3 109.3 13.8 23.9 39.7 40 69.3 40zm-79.6-88.4c2.5 .3 5 .4 7.6 .4 35.3 0 64-28.7 64-64 0-2.6-.2-5.1-.4-7.6-37.4 3.9-67.2 33.7-71.1 71.1zm45.6-115c10.8-3 22.2-4.5 33.9-4.5 8.8 0 17.5 .9 25.8 2.6 .3 .1 .5 .1 .8 .2 57.9 12.2 101.4 63.7 101.4 125.2 0 70.7-57.3 128-128 128-61.6 0-113-43.5-125.2-101.4-1.8-8.6-2.8-17.5-2.8-26.6 0-11 1.4-21.8 4-32 .2-.7 .3-1.3 .5-1.9 11.9-43.4 46.1-77.6 89.5-89.5z"/></svg>',"eye-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM176.9 111.1c32.1-18.9 69.2-31.1 111.1-31.1 65.2 0 118.8 29.6 159.9 67.7 38.5 35.7 65.1 78.3 78.6 108.3-13.6 30-40.2 72.5-78.6 108.3-3.1 2.8-6.2 5.6-9.4 8.4L393.8 328c14-20.5 22.2-45.3 22.2-72 0-70.7-57.3-128-128-128-26.7 0-51.5 8.2-72 22.2l-39.1-39.1zm182 182l-108-108c11.1-5.8 23.7-9.1 37.1-9.1 44.2 0 80 35.8 80 80 0 13.4-3.3 26-9.1 37.1zM103.4 173.2l-34-34c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6L352.2 422c-20 6.4-41.4 10-64.2 10-65.2 0-118.8-29.6-159.9-67.7-38.5-35.7-65.1-78.3-78.6-108.3 10.4-23.1 28.6-53.6 54-82.8z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"/></svg>'}},El={name:"system",resolver:(s,e="classic",t="solid")=>{let n=Us[t][s]??Us.regular[s]??Us.regular["circle-question"];return n?Dl(n):""},mutator:s=>{s.hasAttribute("fill")||s.setAttribute("fill","currentColor")}},mr=El;var Rl="classic",Ll=[fr,mr],gr=new Set;function vr(s){gr.add(s)}function br(s){gr.delete(s)}function ci(s){return Ll.find(e=>e.name===s)}function wr(){return Rl}var Fl=Object.defineProperty,Il=Object.getOwnPropertyDescriptor,j=(s,e,t,i)=>{for(var n=i>1?void 0:i?Il(e,t):e,a=s.length-1,r;a>=0;a--)(r=s[a])&&(n=(i?r(e,t,n):r(n))||n);return i&&n&&Fl(e,t,n),n},bt=Symbol(),di=Symbol(),qs,Vs=new Map,N=class extends K{constructor(){super(...arguments),this.svg=null,this.autoWidth=!1,this.swapOpacity=!1,this.label="",this.library="default",this.rotate=0,this.resolveIcon=async(s,e)=>{let t;if(e?.spriteSheet){this.hasUpdated||await this.updateComplete,this.svg=o`<svg part="svg">
        <use part="use" href="${s}"></use>
      </svg>`,await this.updateComplete;let i=this.shadowRoot.querySelector("[part='svg']");return typeof e.mutator=="function"&&e.mutator(i,this),this.svg}try{if(t=await fetch(s,{mode:"cors"}),!t.ok)return t.status===410?bt:di}catch{return di}try{let i=document.createElement("div");i.innerHTML=await t.text();let n=i.firstElementChild;if(n?.tagName?.toLowerCase()!=="svg")return bt;qs||(qs=new DOMParser);let r=qs.parseFromString(n.outerHTML,"text/html").body.querySelector("svg");return r?(r.part.add("svg"),document.adoptNode(r)):bt}catch{return bt}}}connectedCallback(){super.connectedCallback(),vr(this)}firstUpdated(s){super.firstUpdated(s),this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`),this.setIcon()}disconnectedCallback(){super.disconnectedCallback(),br(this)}async getIconSource(){let s=ci(this.library),e=this.family||wr();if(this.name&&s){let t=this.canvas==="auto"||this.autoWidth,i;try{i=await s.resolver(this.name,e,this.variant,t)}catch{i=void 0}return{url:i,fromLibrary:!0}}return{url:this.src,fromLibrary:!1}}handleLabelChange(){typeof this.label=="string"&&this.label.length>0?(this.setAttribute("role","img"),this.setAttribute("aria-label",this.label),this.removeAttribute("aria-hidden")):(this.removeAttribute("role"),this.removeAttribute("aria-label"),this.setAttribute("aria-hidden","true"))}async setIcon(){let{url:s,fromLibrary:e}=await this.getIconSource(),t=e?ci(this.library):void 0;if(!s){this.svg=null;return}let i=Vs.get(s);i||(i=this.resolveIcon(s,t),Vs.set(s,i));let n=await i;n===di&&Vs.delete(s);let a=await this.getIconSource();if(s===a.url){if(or(n)){this.svg=n;return}switch(n){case di:case bt:this.svg=null,this.dispatchEvent(new oi);break;default:this.svg=n.cloneNode(!0),t?.mutator?.(this.svg,this),this.dispatchEvent(new li)}}}willUpdate(s){return this.style||this.setStyleProperty("--rotate-angle",`${this.rotate}deg`),super.willUpdate(s)}updated(s){super.updated(s);let e=ci(this.library);this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`);let t=this.shadowRoot?.querySelector("svg");t&&e?.mutator?.(t,this)}render(){return this.hasUpdated?this.svg:o`<svg part="svg" width="16" height="16" viewBox="0 0 16 16"></svg>`}};N.css=dr;j([ft()],N.prototype,"svg",2);j([w({reflect:!0})],N.prototype,"name",2);j([w({reflect:!0})],N.prototype,"family",2);j([w({reflect:!0})],N.prototype,"variant",2);j([w({reflect:!0})],N.prototype,"canvas",2);j([w({attribute:"auto-width",type:Boolean,reflect:!0})],N.prototype,"autoWidth",2);j([w({attribute:"swap-opacity",type:Boolean,reflect:!0})],N.prototype,"swapOpacity",2);j([w()],N.prototype,"src",2);j([w()],N.prototype,"label",2);j([w({reflect:!0})],N.prototype,"library",2);j([w({type:Number,reflect:!0})],N.prototype,"rotate",2);j([w({type:String,reflect:!0})],N.prototype,"flip",2);j([w({type:String,reflect:!0})],N.prototype,"animation",2);j([ke("label")],N.prototype,"handleLabelChange",1);j([ke(["family","name","library","variant","src","autoWidth","canvas","swapOpacity"],{waitUntilFirstUpdate:!0})],N.prototype,"setIcon",1);N=j([Ce("wa-icon")],N);var yr=A`:host {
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
`;var Tl=Object.defineProperty,Ml=Object.getOwnPropertyDescriptor,Ol=(s,e,t,i)=>{for(var n=i>1?void 0:i?Ml(e,t):e,a=s.length-1,r;a>=0;a--)(r=s[a])&&(n=(i?r(e,t,n):r(n))||n);return i&&n&&Tl(e,t,n),n},zs=class extends K{constructor(){super(...arguments),this.localize=new Ye(this)}render(){return o`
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
    `}};zs.css=yr;zs=Ol([Ce("wa-spinner")],zs);var $r=A`@layer wa-component {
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
`;var Nl=Object.defineProperty,Ul=Object.getOwnPropertyDescriptor,R=(s,e,t,i)=>{for(var n=i>1?void 0:i?Ul(e,t):e,a=s.length-1,r;a>=0;a--)(r=s[a])&&(n=(i?r(e,t,n):r(n))||n);return i&&n&&Nl(e,t,n),n},_=class extends Z{constructor(){super(...arguments),this.assumeInteractionOn=["click"],this.hasSlotController=new Ke(this,"[default]","start","end"),this.localize=new Ye(this),this.invalid=!1,this.isIconButton=!1,this.title="",this.accessibleLabel="",this.ariaLabel=null,this.variant="neutral",this.appearance="accent",this.size="m",this.withCaret=!1,this.withStart=!1,this.withEnd=!1,this.disabled=!1,this.loading=!1,this.pill=!1,this.type="button",this.iconTag="wa-icon"}static get validators(){return[...super.validators,Ga()]}handleSizeChange(){Ka(this.localName,this.size)}constructLightDOMButton(){let s=document.createElement("button");for(let e of this.attributes)e.name!=="style"&&s.setAttribute(e.name,e.value);return s.type=this.type,s.style.position="absolute !important",s.style.width="0 !important",s.style.height="0 !important",s.style.clipPath="inset(50%) !important",s.style.overflow="hidden !important",s.style.whiteSpace="nowrap !important",this.name&&(s.name=this.name),s.value=this.value||"",s}handleClick(s){if(this.disabled||this.loading){s.preventDefault(),s.stopImmediatePropagation();return}if(this.type!=="submit"&&this.type!=="reset"||!this.getForm())return;let t=this.constructLightDOMButton();this.parentElement?.append(t),t.click(),t.remove()}handleInvalid(){this.dispatchEvent(new We)}handleLabelSlotChange(){let s=this.labelSlot.assignedNodes({flatten:!0}),e=!1,t=!1,i=!1,n=!1,a=this.iconTag==="wa-icon";[...s].forEach(r=>{if(r.nodeType===Node.ELEMENT_NODE){let c=r;r.localName===this.iconTag&&(t=!0,e||(e=r.hasAttribute(a?"label":"aria-label"))),c.localName==="wa-icon"?(t=!0,e||(e=c.label!==void 0)):n=!0}else r.nodeType===Node.TEXT_NODE&&(r.textContent?.trim()||"").length>0&&(i=!0)}),this.isIconButton=t&&!i&&!n,this.customStates.set("icon-button",this.isIconButton),this.isIconButton&&!e&&!this.accessibleLabel&&!this.ariaLabel&&console.warn(`Icon buttons must have a label for screen readers. Add <${this.iconTag} ${a?"label":"aria-label"}="..."> to remove this warning.`,this)}isButton(){return!this.href}isLink(){return!!this.href}handleDisabledChange(){this.customStates.set("disabled",this.disabled),this.updateValidity()}handleHrefChange(){this.customStates.set("link",this.isLink())}handleLoadingChange(){this.customStates.set("loading",this.loading)}setValue(...s){}click(){this.button.click()}focus(s){this.button.focus(s)}blur(){this.button.blur()}render(){let s=this.isLink(),e=s?Ls`a`:Ls`button`;return ti`
      <${e}
        part="base button"
        class=${mt({button:!0,caret:this.withCaret,disabled:this.disabled,loading:this.loading,rtl:this.localize.dir()==="rtl","has-label":this.hasSlotController.test("[default]"),"has-start":this.hasSlotController.test("start","withStart"),"has-end":this.hasSlotController.test("end","withEnd"),"is-icon-button":this.isIconButton})}
        ?disabled=${X(s?void 0:this.disabled)}
        type=${X(s?void 0:this.type)}
        title=${this.title}
        name=${X(s?void 0:this.name)}
        value=${X(s?void 0:this.value)}
        href=${X(s?this.href:void 0)}
        target=${X(s?this.target:void 0)}
        download=${X(s?this.download:void 0)}
        rel=${X(s&&this.rel?this.rel:void 0)}
        role=${X(s?void 0:"button")}
        aria-disabled=${X(s&&this.disabled?"true":void 0)}
        aria-label=${X(this.accessibleLabel||this.ariaLabel||void 0)}
        aria-busy=${this.loading?"true":"false"}
        tabindex=${this.disabled?"-1":"0"}
        @invalid=${this.isButton()?this.handleInvalid:null}
        @click=${this.handleClick}
      >
        <slot name="start" part="start" class="start"></slot>
        <slot part="label" class="label" @slotchange=${this.handleLabelSlotChange}></slot>
        <slot name="end" part="end" class="end"></slot>
        ${this.withCaret?ti`
                <wa-icon part="caret" class="caret" library="system" name="chevron-down" variant="solid"></wa-icon>
              `:""}
        ${this.loading?ti`<wa-spinner part="spinner"></wa-spinner>`:""}
      </${e}>
    `}};_.shadowRootOptions={...Z.shadowRootOptions,delegatesFocus:!0};_.css=[$r,er,ni];R([Rs(".button")],_.prototype,"button",2);R([Rs("slot:not([name])")],_.prototype,"labelSlot",2);R([ft()],_.prototype,"invalid",2);R([ft()],_.prototype,"isIconButton",2);R([w()],_.prototype,"title",2);R([w({attribute:"accessible-label"})],_.prototype,"accessibleLabel",2);R([w({attribute:"aria-label"})],_.prototype,"ariaLabel",2);R([w({reflect:!0})],_.prototype,"variant",2);R([w({reflect:!0})],_.prototype,"appearance",2);R([w({reflect:!0})],_.prototype,"size",2);R([ke("size")],_.prototype,"handleSizeChange",1);R([w({attribute:"with-caret",type:Boolean,reflect:!0})],_.prototype,"withCaret",2);R([w({attribute:"with-start",type:Boolean})],_.prototype,"withStart",2);R([w({attribute:"with-end",type:Boolean})],_.prototype,"withEnd",2);R([w({type:Boolean})],_.prototype,"disabled",2);R([w({type:Boolean,reflect:!0})],_.prototype,"loading",2);R([w({type:Boolean,reflect:!0})],_.prototype,"pill",2);R([w()],_.prototype,"type",2);R([w({reflect:!0})],_.prototype,"name",2);R([w({reflect:!0})],_.prototype,"value",2);R([w({reflect:!0})],_.prototype,"href",2);R([w()],_.prototype,"target",2);R([w()],_.prototype,"rel",2);R([w()],_.prototype,"download",2);R([w({attribute:"formaction"})],_.prototype,"formAction",2);R([w({attribute:"formenctype"})],_.prototype,"formEnctype",2);R([w({attribute:"formmethod"})],_.prototype,"formMethod",2);R([w({attribute:"formnovalidate",type:Boolean})],_.prototype,"formNoValidate",2);R([w({attribute:"formtarget"})],_.prototype,"formTarget",2);R([w()],_.prototype,"iconTag",2);R([ke("disabled",{waitUntilFirstUpdate:!0})],_.prototype,"handleDisabledChange",1);R([ke("href")],_.prototype,"handleHrefChange",1);R([ke("loading",{waitUntilFirstUpdate:!0})],_.prototype,"handleLoadingChange",1);_=R([Ce("wa-button")],_);_.disableWarning?.("change-in-update");var Bs=class extends _{constructor(){super(...arguments);this.appearance="outlined";this.expanded=void 0;this.pressed=void 0;this.busy=!1}static{this.properties={expanded:{type:Boolean,reflect:!0},pressed:{type:Boolean,reflect:!0},busy:{type:Boolean,reflect:!0}}}updated(t){super.updated(t),this.expanded===void 0?this.button.removeAttribute("aria-expanded"):this.button.setAttribute("aria-expanded",String(this.expanded)),this.pressed===void 0?this.button.removeAttribute("aria-pressed"):this.button.setAttribute("aria-pressed",String(this.pressed)),this.busy?this.button.setAttribute("aria-busy","true"):this.button.removeAttribute("aria-busy")}render(){return o`
      ${super.render()}
      ${this.busy?o`<svg class="busy-outline" aria-hidden="true">
              <rect pathLength="100"></rect>
            </svg>`:p}
    `}static get styles(){return[_.styles,A`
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
      `]}};customElements.define("axis-button",Bs);function v(s,e){return e?o`<p class=${s} role=${s==="error"?"alert":"status"}>
    ${e}
  </p>`:p}var xr=o`<svg
  class="warning-mark"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M12 3 2 21h20zM12 10v5m0 3h.01"></path>
</svg>`;function H(s){return s.error?o`${v("error",s.error)}
    <div class="actions">
      <axis-button ?disabled=${s.disabled} @click=${s.onRetry}
        >${s.retry}</axis-button
      >
    </div>`:p}function oe(s){if(s==null||s==="")return"";let e=new Date(s);return Number.isNaN(e.getTime())?String(s):e.toLocaleString()}function S(...s){return s.filter(Boolean).join(" \xB7 ")}function le(s){return s==="present_unverified"?"present, not verified":s==="not_detected"?"not detected":"unknown"}function Cr(s,e,t=new Date){let i=s.join(" ").toLowerCase(),n=c=>String(c).padStart(2,"0"),a=[t.getFullYear(),t.getMonth()+1,t.getDate()],r=[t.getHours(),t.getMinutes(),t.getSeconds()];return`${[...i.match(/[\p{L}\p{M}\p{N}]+/gu)??[],`${a.map(n).join("-")}T${r.map(n).join("-")}`].join("-")}.${e}`}function pi(s){return s.charAt(0).toUpperCase()+s.slice(1)}function Sr(s,e,t,i,n){let a=s.result?.devices[e],r=a?.comparison==="newer"&&a.version!=="";return o`<section aria-label="Online firmware">
    <p class="meta">
      Latest published:
      ${a?.version||"Not checked"}${r?" \xB7 Newer available online":a?.version&&a.comparison==="not_newer"?" \xB7 No newer release":""}
    </p>
    <div class="actions">
      <axis-button
        ?disabled=${!n||s.pending||s.result?.checking}
        @click=${()=>s.check(e)}
        >Check online</axis-button
      >
      ${Hs(s,e,t,[i],n)}
      ${r?ui(s,e,a.version,n):p}
    </div>
    ${v("error",js(a))}
    ${v("error",s.error||s.result?.error)}
    ${r&&s.result&&!s.result.folder?o`<p>Choose a firmware folder in Server settings to download.</p>`:p}
    ${v("status",s.result?.checking&&"Checking online\u2026")}
  </section>`}function ui(s,e,t,i){let n=s.job(e,t);if(n&&(n.stage==="queued"||n.stage==="downloading")){let a=Math.floor(n.received/1048576),r=n.total?Math.ceil(n.total/1048576):null;return o`<span class="download-progress">
      <progress
        aria-label="Downloading ${t}"
        value=${n.stage==="downloading"&&n.total?n.received:p}
        max=${n.total||1}
      ></progress>
      <span class="meta" role="status"
        >${n.stage==="queued"?"Queued":r?`${a} / ${r} MB \xB7 ${Math.floor(n.received/n.total*100)}%`:`${a} MB`}</span
      >
    </span>`}return n?.stage==="downloaded"?o`<span class="badge" data-kind="success" role="status"
      >Downloaded</span
    >`:o`${n?.stage==="failed"?o`<span class="meta error" role="alert">${n.error||"Download failed"}</span>`:p}
    <axis-button
      aria-label="${n?.stage==="failed"?"Retry":"Download"} ${t}"
      ?disabled=${!i||!s.result?.folder}
      @click=${()=>s.download(e,t)}
      >${n?.stage==="failed"?"Retry":"Download"}</axis-button
    >`}function js(s){return s?.error?s.checked_at==null?s.error:`${s.error} Last checked ${oe(s.checked_at*1e3)}.`:""}function Hs(s,e,t,i,n){return o`<axis-button
    class="published-releases-trigger"
    ?disabled=${!n}
    @click=${a=>s.openReleases(e,t,i,a.currentTarget)}
    >Published releases</axis-button
  >`}function kr(s,e){let t=s.releasesDevice,i=t?s.releases:null,n=s.isConnected,a=[...i?.releases??[]].sort((h,u)=>me(h.version,u.version)),r=new Set(s.releasesInstalled),c=a[0]?.version,l=new Map;for(let h of a){let u=Va(h.version);l.set(u,[...l.get(u)??[],h])}let d=(h,u=p)=>o`<div
      class="release-row"
      data-installed=${r.has(h.version)?h.version===c?"latest":"behind":p}
    >
      <span class="row-text">
        <span
          >${h.version}
          ${r.has(h.version)?o`<span
                  class="badge"
                  data-kind=${h.version===c?"success":"warning"}
                  >Installed</span
                >`:p}</span
        >
        <span class="meta"
          >${h.published}${h.version===c?" \xB7 Latest":""}</span
        >
      </span>
      ${u}
      ${t?ui(s,t,h.version,n):p}
    </div>`;return o`<axis-dialog
    class="published-releases"
    .eventContext=${e}
    .dialogClass=${"published-releases-dialog"}
    .heading=${"Published releases"}
    .subheading=${i?.model||s.releasesModel}
    @axis-close=${s.closeReleases}
    @axis-cancel=${s.closeReleases}
    .content=${t?o`
            ${v("error",s.listingError)}
            ${v("status",!i&&!s.listingError&&"Listing releases\u2026")}
            ${v("error",i?.error)}
            ${i&&!i.error&&!a.length?o`<p>No releases are published for ${i.model}.</p>`:p}
            ${i&&!s.result?.folder?o`<p>Choose a firmware folder in Server settings to download.</p>`:p}
            ${i?.url?o`<p class="meta">
                    The latest release of each track is shown first. Source:
                    <a
                      href=${i.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      >Release folder</a
                    >
                  </p>`:p}
            ${l.size?o`<ul class="release-list" aria-label="Release tracks">
                    ${[...l].map(([h,[u,...m]])=>{let g=m.some(D=>r.has(D.version))!==s.toggledTracks.has(h),$=m.length?o`<axis-button
                            class="release-toggle"
                            .expanded=${g}
                            aria-label="${g?"Hide":"Show"} ${m.length} older ${h} ${m.length===1?"release":"releases"}"
                            @click=${()=>s.toggleTrack(h)}
                            ><span aria-hidden="true"
                              >${g?"\u25BE":"\u25B8"}</span
                            >
                            ${m.length} older</axis-button
                          >`:p;return o`<li class="release-track">
                        ${d(u,$)}
                        ${g?o`<ul
                                class="release-older"
                                aria-label="Older ${h} releases"
                              >
                                ${m.map(D=>o`<li>${d(D)}</li>`)}
                              </ul>`:p}
                      </li>`})}
                  </ul>`:p}
          `:p}
  ></axis-dialog>`}var ql=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/,Vl=/^(\d+\.\d+)-(\d+)$/;function Ws(s){let e=s.replace(Vl,"$1.$2"),t=ql.exec(e);if(!t||t[0]!==e)return null;let i=t[4]?.split(".")??[];return i.some(n=>/^0\d+$/.test(n))?null:{numbers:t.slice(1,4).map(BigInt),prerelease:i}}function hi(s){return Ws(s)!==null}function Ar(s,e){return s===e||hi(s)&&hi(e)&&Ne(s,e)===0}function Ne(s,e){let t=Ws(s),i=Ws(e);if(!t||!i)return t?-1:i?1:0;for(let n=0;n<3;n++)if(t.numbers[n]!==i.numbers[n])return t.numbers[n]>i.numbers[n]?-1:1;if(!t.prerelease.length||!i.prerelease.length)return t.prerelease.length?1:i.prerelease.length?-1:0;for(let n=0;n<Math.min(t.prerelease.length,i.prerelease.length);n++){let a=t.prerelease[n],r=i.prerelease[n];if(a===r)continue;let c=/^\d+$/.test(a),l=/^\d+$/.test(r);return c!==l?c?1:-1:c?BigInt(a)>BigInt(r)?-1:1:a>r?-1:1}return i.prerelease.length-t.prerelease.length}var zl=1e3;function fi({version:s,vendor:e}){return`${s} ${e}`}function Ks(s,e){let t=e.some(i=>i!==s&&i.version===s.version);return S(s.version,(t||s.caution)&&s.vendor)}function ve(s){return`${s.device}/${s.name}`}var mi=class{constructor(e,t,i){this.connection=e;this.updates=t;this.result=null;this.error="";this.chosenAll=null;this.selectsRows=!0;this.chosen=new Map;this.files=new Map;this.replace=!1;this.review=null;this.reviewedFrom="selected";this.latest=new x;this.shown=!1;this.checked=!1;this.opened="";this.hasDefault=e=>e.choices.some(t=>!t.caution);this.prepare=async e=>{this.review=null,this.reviewedFrom=e?ve(e):"selected",this.replace=!1;let t=e?[e]:this.selected,i=await this.updates.prepare([...new Set(t.map(n=>n.device))],(n,a)=>this.ask(n,t.filter(r=>r.device===n),a));i&&(this.review=i)};this.confirm=async()=>{if(!this.review)return;let{updates:e,concurrency:t}=this.review;await this.updates.start(()=>this.connection.callWS("updates/start-applications",{updates:e.map(({selection:i})=>i),concurrency:t,replace:this.replace,confirmed:!0}))};this.refresh=()=>{if(!this.shown)return;let{opened:e}=this;this.opened="",this.checked?this.updates.registered(e)?this.check(e):this.load():this.check()};this.load=()=>this.request(()=>this.connection.callWS("applications/overview",{}));this.check=e=>this.request(async()=>{let t=await this.connection.callWS("applications/check",e?{device:e}:{});return e||(this.checked=!0),t});t.add("application",this),E(this,["result","error","chosenAll","selectsRows","chosen","files","replace","review"],i)}get showAll(){return this.chosenAll??!this.result?.folder}get found(){return(this.result?.applications??[]).filter(e=>this.updates.finds(e.device,e.nice_name,e.name))}get groups(){let e=new Map;for(let t of this.found){if(!this.showAll&&!t.choices.length)continue;let i=e.get(t.name);i?i.rows.push(t):e.set(t.name,{name:t.name,title:t.nice_name||t.name,rows:[t]})}return[...e.values()]}packageFor(e){let t=this.files.get(ve(e));return e.choices.find(i=>i.filename===t)??e.choices.find(i=>!i.caution)??null}choose(e,t){this.files=new Map(this.files).set(ve(e),t),this.include(e,!0)}groupChoices(e){let t=e.rows.filter(a=>a.choices.length),i=new Map;for(let a of t.flatMap(r=>r.choices)){let r=fi(a);i.get(r)?.caution||i.set(r,a)}if(t.length<2||i.size<2&&t.every(this.hasDefault))return[];let n=[...i.values()].sort((a,r)=>Ne(a.version,r.version)||+(a.caution!=="")-+(r.caution!==""));return n.map(a=>({value:fi(a),label:Ks(a,n)}))}groupChoice(e){let t=e.rows.filter(i=>i.choices.length).map(i=>this.packageFor(i)).map(i=>i?fi(i):"");return t.every(i=>i===t[0])?t[0]:""}chooseForAll(e,t){for(let i of e.rows){let n=i.choices.find(a=>fi(a)===t);n&&this.choose(i,n.filename)}}get selected(){return this.found.filter(e=>this.included(e))}included(e){return this.packageFor(e)!==null&&(this.chosen.get(ve(e))??this.selectsRows)}include(e,t){this.chosen=new Map(this.chosen).set(ve(e),t)}selectAll(e){if(!this.updates.search.trim()){this.selectsRows=e,this.chosen=new Map,e&&(this.files=new Map);return}let t=new Map(this.files),i=new Map(this.chosen);for(let n of this.found)e&&t.delete(ve(n)),i.set(ve(n),e);this.files=t,this.chosen=i}get others(){let{applications:e=[],devices:t={}}=this.result??{},i=new Set(e.map(n=>n.device));return this.updates.devices().flatMap(n=>{let a=t[n.serial];if(a?.error)return[{device:n,text:a.error,failed:a.supported}];if(i.has(n.serial))return[];let r=a?.read_at?"No applications are installed.":"Not read yet.";return[{device:n,text:r,failed:!1}]})}get oldestRead(){let e=Object.values(this.result?.devices??{}).flatMap(({read_at:t})=>t===null?[]:[t]);return e.length?Math.min(...e):null}show(e){e!==this.shown&&(this.shown=e,e?this.refresh():this.stop())}connectionChanged(e){e||this.stop()}clearReview(){this.review=null}title(e){return`${e.nice_name||e.name} on ${this.updates.name(e.device)}`}async ask(e,t,i){let n=await this.connection.callWS("device/acap-updates",{device:e});return t.flatMap(a=>{let r=this.packageFor(a),c=n.find(f=>f.name===a.name),l=c?.choices.some(({filename:f})=>f===r?.filename)&&c.candidates.find(f=>f.package.filename===r?.filename);if(!c||!l)return i(this.title(a),[`Version ${r?.version} is no longer an update for it.`,c?.reason].filter(Boolean).join(" ")),[];let{findings:d,warnings:h,package:u,replacement:m}=l;return{title:this.title(a),selection:{device:e,filename:u.filename,digest:u.digest,version:c.version,status:c.status,vendor:c.vendor,warnings:h,install_warnings:m?.warnings??[]},version:u.version,findings:d,installFindings:m?.findings??[]}})}leaveFor(e){this.opened=e}async request(e){if(!this.updates.connected)return;clearTimeout(this.timer);let t=this.latest.start();try{let i=await e();if(!t())return;this.result=i,this.error="",i.remaining&&(this.timer=setTimeout(()=>{this.load()},zl))}catch(i){t()&&(this.error=i.message)}}stop(){clearTimeout(this.timer),this.latest.cancel()}};var Gs=class extends HTMLElement{constructor(){super(...arguments);this.confirms="";this.root=null}connectedCallback(){this.root=this.getRootNode(),this.focus()}disconnectedCallback(){let{root:t,confirms:i}=this;requestAnimationFrame(()=>{let n=t?.activeElement;!t||n&&!(n instanceof HTMLDialogElement)||t.querySelector(`[data-confirms="${CSS.escape(i)}"]`)?.focus()})}};customElements.define("axis-confirmation",Gs);function M(s){let e=s.details??p,t=`${s.id.replaceAll(/\W+/g,"-")}-details`;return o`<axis-confirmation
    class="group"
    role="group"
    tabindex="-1"
    aria-label=${s.question}
    aria-describedby=${e===p?p:t}
    .confirms=${s.id}
  >
    <p>${s.question}</p>
    ${e===p?p:o`<div class="stack" id=${t}>${e}</div>`}
    <div class="actions">
      <axis-button
        variant=${s.variant??"brand"}
        .busy=${s.busy??!1}
        ?disabled=${s.disabled||s.busy}
        @click=${s.onConfirm}
        >${s.confirm}</axis-button
      >
      <axis-button
        data-cancel
        ?disabled=${s.busy}
        @click=${s.onCancel}
        >${s.cancel??"Cancel"}</axis-button
      >
    </div>
  </axis-confirmation>`}var _r=Se(class extends re{constructor(s){if(super(s),s.type!==te.PROPERTY&&s.type!==te.ATTRIBUTE&&s.type!==te.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!lr(s))throw Error("`live` bindings can only contain a single expression")}render(s){return s}update(s,[e]){if(e===z||e===p)return e;let t=s.element,i=s.name;if(s.type===te.PROPERTY){if(e===t[i])return z}else if(s.type===te.BOOLEAN_ATTRIBUTE){if(!!e===t.hasAttribute(i))return z}else if(s.type===te.ATTRIBUTE&&t.getAttribute(i)===e+"")return z;return Ze(s),e}});var Pr=(s,e,t)=>{let i=new Map;for(let n=e;n<=t;n++)i.set(s[n],n);return i},be=Se(class extends re{constructor(s){if(super(s),s.type!==te.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,e,t){let i;t===void 0?t=e:e!==void 0&&(i=e);let n=[],a=[],r=0;for(let c of s)n[r]=i?i(c,r):r,a[r]=t(c,r),r++;return{values:a,keys:n}}render(s,e,t){return this.dt(s,e,t).values}update(s,[e,t,i]){let n=cr(s),{values:a,keys:r}=this.dt(e,t,i);if(!Array.isArray(n))return this.ut=r,a;let c=this.ut??=[],l=[],d,h,u=0,m=n.length-1,f=0,g=a.length-1;for(;u<=m&&f<=g;)if(n[u]===null)u++;else if(n[m]===null)m--;else if(c[u]===r[f])l[f]=Ae(n[u],a[f]),u++,f++;else if(c[m]===r[g])l[g]=Ae(n[m],a[g]),m--,g--;else if(c[u]===r[g])l[g]=Ae(n[u],a[g]),Xe(s,l[g+1],n[u]),u++,g--;else if(c[m]===r[f])l[f]=Ae(n[m],a[f]),Xe(s,n[u],n[m]),m--,f++;else if(d===void 0&&(d=Pr(r,f,g),h=Pr(c,u,m)),d.has(c[u]))if(d.has(c[m])){let $=h.get(r[f]),D=$!==void 0?n[$]:null;if(D===null){let y=Xe(s,n[u]);Ae(y,a[f]),l[f]=y}else l[f]=Ae(D,a[f]),Xe(s,n[u],D),n[$]=null;f++}else ri(n[m]),m--;else ri(n[u]),u++;for(;f<=g;){let $=Xe(s,l[g+1]);Ae($,a[f]),l[f++]=$}for(;u<=m;){let $=n[u++];$!==null&&ri($)}return this.ut=r,Ze(s,l),z}});function F(s){let{value:e,options:t}=s,i={value:e,label:s.placeholder??e,disabled:!0},n=t.some(a=>a.value===e);return o`<select
    aria-label=${s.label??p}
    ?disabled=${s.disabled}
    @change=${a=>s.onChange(a.target.value)}
  >
    ${be(n?t:[i,...t],a=>a.value,a=>o`<option
          value=${a.value}
          ?disabled=${a.disabled}
          ?hidden=${a===i}
          .selected=${_r(a.value===e)}
        >
          ${a.label}
        </option>`)}
  </select>`}function we(s){return s.map(e=>({value:e,label:e}))}function O(s){return s.alias.trim()||s.discovery?.name.trim()||s.model.trim()||s.serial}function ce(s){let e=s?.trim().toLowerCase().replace(/\*+$/,"").replace(/[:-]/g,"");return e&&/^[0-9a-f]{12}$/.test(e)?e:void 0}function Dr(s,...e){let[t,...i]=e.map(n=>n?.trim()??"");return[t===s?"":t,...i].filter(Boolean).join(" \xB7 ")}function gi(s,e,t){let i=s.discovery?.macaddress||ce(s.serial)?.match(/../g)?.join(":")||s.serial;return Dr(O(s),t||s.model||s.discovery?.model,e||s.discovery?.firmware,s.host,i)}function Ue(s){return[s.host,s.discovery?.macaddress||ce(s.serial)?.match(/../g)?.join(":")||s.serial].filter(Boolean).join(" \xB7 ")}function Js(s){return Dr(s.name||s.host,s.model,s.firmware,s.name?s.host:"",s.macaddress)}var Ys={incompatible:"Incompatible",unknown:"Unknown",not_checked:"Not checked",review:"Review"},vi=class{constructor(e){this.host=e}renderAcapFindings(e){return e.findings.map(t=>o`<p class=${t.kind==="not_checked"?"":"warning"}>
          ${Ys[t.kind]}: ${t.message}
        </p>`)}renderAcapCandidates(e,t,i,n,a,r,c){return o`
      <axis-button-list
        .eventContext=${this.host.eventContext}
        .label=${"Package versions"}
        .items=${(t?e:e.slice(0,5)).map(l=>o`<li>
              <axis-button
                data-package-file=${l.package.filename}
                ?disabled=${i}
                .pressed=${n==="install"?l===c:void 0}
                @click=${()=>a(l)}
              >
                <span class="row-text">
                  <span>Version ${l.package.version||"Unknown"}</span>
                  <span class="meta"
                    >${S(l.package.vendor||"Unknown vendor",`Signature ${le(l.package.signature)}`)}</span
                  >
                  ${l===c?o`<span class="meta">Selected</span>`:p}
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
            </div>`:p}
    `}renderCandidateBadges(e,t=!1){let i=e.findings.some(a=>a.kind==="incompatible"),n=e.findings.some(a=>a.kind==="unknown");return o`
      ${t&&hi(e.package.version)?o`<span class="meta">Newest</span>`:p}
      ${e.downgrade?o`<span class="meta warning">Downgrade</span>`:p}
      ${i?o`<span class="meta warning">Declared incompatibility</span>`:p}
      ${n?o`<span class="meta warning">Verification incomplete</span>`:p}
      ${e.warnings.length&&!i&&!n&&!e.downgrade?o`<span class="meta warning">Review needed</span>`:p}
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
        <dd>${pi(le(t.signature))}</dd>
        <dt>Compatible AXIS OS</dt>
        <dd>
          ${t.os_ranges?.length?t.os_ranges.map(([i,n])=>`${i||"?"}\u2013${n||"?"}`).join(", "):"Unknown"}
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
    `}};function de(s){return o`<label>
    ${s.label}
    <input
      type="search"
      .value=${s.value}
      @input=${e=>s.onSearch(e.target.value)}
    />
  </label>`}function ie(s,...e){let t=s.trim().toLocaleLowerCase();return!t||e.some(i=>typeof i=="string"&&i.toLocaleLowerCase().includes(t))}var Er={mode:"sequential",limit:"2"},Bl=4;function Xs({names:s,reason:e}){return`${s.join(", ")}: ${e}`}var Qe=new Set(["updated","awaiting_commit","failed","unknown","skipped"]),bi=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.part="firmware";this.connected=!1;this.search="";this.paces={firmware:Er,application:Er};this.pending=!1;this.reading=!1;this.error="";this.progressError="";this.progress=null;this.clockOffset=0;this.uncertain=!1;this.polledAt=0;this.selection=!1;this.acknowledged="";this.parts=new Map;this.latest=new x;this.reviews=new x;this.progressRead=null;this.revision=-1;this.show=async()=>{this.open=!0,this.part=this.batchPart??this.part,this.uncertain=!0,this.error="",this.search="",await this.refresh()};this.close=()=>{this.pending||(this.open=!1,this.clearReviews(),this.host.focusTrigger())};this.back=()=>{this.running||(this.acknowledged=this.batchKey,this.selection=!0,this.error="",this.clearReviews(),this.refresh())};this.refresh=async()=>{!this.connected||this.pending||this.reading||await Promise.all([this.loadProgress(),...[...this.parts.values()].map(e=>e.refresh())])};this.skip=async e=>{if(!this.connected||this.pending)return;let t=this.latest.start();this.pending=!0,this.error="";try{let i=await this.connection.callWS("updates/skip",{job:e});t()&&this.accept(i)}catch(i){t()&&(this.error=i.message)}finally{this.pending=!1}};this.recheck=async()=>{if(!this.connected||this.pending||this.running||this.uncertain)return;this.pending=!0,this.error="";let e=this.latest.start();try{let t=await this.connection.callWS("updates/recheck",{});e()&&this.accept(t)}catch(t){e()&&(this.error=t.message,this.uncertain=!0)}finally{this.pending=!1,this.schedule()}};this.progressChanged=e=>{this.connected&&(this.accept(e),this.schedule())};this.loadProgress=()=>{if(!this.connected)return Promise.resolve();if(this.progressRead)return this.progressRead;let e=this.readProgress().finally(()=>{this.progressRead=null});return this.progressRead=e,e};this.readProgress=async()=>{if(!this.connected)return;let e=this.latest.watch(),t=this.revision;clearTimeout(this.timer);try{let i=await this.connection.callWS("updates/progress",{});e()&&this.accept(i)}catch(i){e()&&t===this.revision&&(this.progressError=i.message,this.uncertain=!0)}finally{this.polledAt=Date.now(),this.schedule()}};E(this,["open","part","connected","search","paces","pending","reading","error","progressError","progress","clockOffset","uncertain","polledAt","selection","acknowledged"],()=>t.requestUpdate())}add(e,t){this.parts.set(e,t)}get batchKey(){return this.progress?.jobs.map(e=>e.id).join(",")??""}get batchKind(){return this.progress?.jobs[0]?.kind}get batchPart(){return this.running||!this.selection?this.batchKind:void 0}get batchView(){return this.batchPart===this.part}get finished(){return this.progress?.jobs.filter(e=>Qe.has(e.stage)).length??0}get indicator(){if(!this.connected||this.uncertain)return"unavailable";if(this.running)return"running";let e=this.progress?.jobs??[];if(!e.length||this.acknowledged===this.batchKey)return"idle";let t=e.filter(i=>i.stage!=="skipped");return t.length?t.every(i=>i.stage==="updated")?"completed":t.every(i=>i.stage==="failed")?"failed":"attention":"skipped"}get progressLabel(){let e=this.progress?.jobs.length??0;return this.indicator==="running"?`Updates: ${this.finished} of ${e} finished`:`Updates: ${this.indicator==="idle"?"no unacknowledged results":this.indicator==="unavailable"?"status unavailable":this.indicator==="attention"?"attention needed":this.indicator}`}get canRecheck(){return this.progress?.jobs.some(e=>e.stage==="unknown"||e.stage==="awaiting_commit")??!1}get running(){return this.progress?.jobs.some(e=>!Qe.has(e.stage)||e.started_at!==null&&e.finished_at===null)??!1}get locked(){return!this.connected||this.pending||this.reading||this.running||this.uncertain||this.progress===null}get duration(){let e=this.progress?.jobs??[],t=e.flatMap(n=>n.started_at===null?[]:[n.started_at]),i=e.flatMap(n=>n.finished_at===null?[]:[n.finished_at]);return t.length&&i.length?this.formatElapsed(Math.max(...i)-Math.min(...t)):"00:00"}count(e){return this.progress?.jobs.filter(t=>t.stage===e).length??0}devices(){return this.host.devices()}registered(e){return this.devices().find(t=>t.serial===e)}name(e){let t=this.registered(e);return t?O(t):e}finds(e,...t){let i=this.registered(e);return ie(this.search,...t,this.name(e),i&&Ue(i),e)}elapsed(e){return e.started_at===null?"Not started":this.formatElapsed((e.finished_at??Date.now()+this.clockOffset)-e.started_at)}formatElapsed(e){let t=Math.max(0,Math.floor(e/1e3));return`${Math.floor(t/60).toString().padStart(2,"0")}:${(t%60).toString().padStart(2,"0")}`}choose(e){e!==this.part&&(this.search="",this.cancelReading()),this.part=e,this.error=""}get pace(){return this.paces[this.part]}setPace(e){this.paces={...this.paces,[this.part]:{...this.pace,...e}}}clearReviews(){this.cancelReading();for(let e of this.parts.values())e.clearReview()}cancelReading(){this.reviews.cancel(),this.reading=!1}connectionChanged(e){for(let t of this.parts.values())t.connectionChanged(e);this.clearReviews(),this.connected=e,this.uncertain=!0,this.latest.cancel(),clearTimeout(this.timer),this.revision=-1,e&&this.refresh()}dispose(){for(let e of this.parts.values())e.connectionChanged(!1);this.clearReviews(),this.open=!1,this.connected=!1,this.latest.cancel(),clearTimeout(this.timer)}async prepare(e,t){if(this.locked||!e.length)return null;let{mode:i,limit:n}=this.pace,a=i==="sequential"?1:n==="all"?e.length:Number(n);if(!Number.isInteger(a)||a<1)return this.error="Choose a positive whole number of parallel updates.",null;let r=this.reviews.start();this.reading=!0,this.error="";let c=e.map(m=>({device:m,updates:[],problems:[]})),l=c.values(),d=async()=>{for(let m of l){if(!r())return;let{device:f,problems:g}=m;try{m.updates=await t(f,($,D)=>g.push({name:$,reason:D}))}catch($){let D=$.message;g.push({name:this.name(f),reason:D})}}};if(await Promise.all(Array.from({length:Bl},d)),!r())return null;this.reading=!1;let h=[];for(let{name:m,reason:f}of c.flatMap(({problems:g})=>g)){let g=h.find($=>$.reason===f);g?g.names.push(m):h.push({names:[m],reason:f})}let u=c.filter(({updates:m})=>m.length);return u.length?{updates:u.flatMap(({updates:m})=>m),leftOut:h,concurrency:Math.min(a,u.length)}:(this.error=h.map(Xs).join(" "),null)}async start(e){if(this.locked)return;let t=this.latest.start();this.pending=!0,this.error="";try{let i=await e();t()&&this.accept(i)}catch(i){if(!t())return;this.error=`${i.message} Refresh progress before submitting again; the server may have received the batch.`,this.uncertain=!0}finally{this.clearReviews(),this.pending=!1,this.loadProgress()}}accept(e){if(e.revision<this.revision)return;let t=this.running,i=this.batchKey;this.progress=e,this.revision=e.revision,i!==this.batchKey&&(this.selection=!1,this.acknowledged=""),this.clockOffset=e.server_time-Date.now(),this.progressError="",this.uncertain=!1,t&&!this.running&&this.batchKind&&this.parts.get(this.batchKind)?.refresh()}schedule(){clearTimeout(this.timer),this.connected&&(this.open||this.running||this.uncertain)&&(this.timer=setTimeout(()=>{this.loadProgress()},1e3))}};var Rr={queued:"Queued",checking:"Checking device",uploading:"Uploading firmware",removing:"Removing old application",waiting:"Waiting for device",responding:"Device responding",verifying:"Verifying firmware",updated:"Updated",awaiting_commit:"Awaiting commit",failed:"Update failed",unknown:"Could not verify",skipped:"Skipped"},jl={uploading:"Uploading package",verifying:"Checking version"},Lr=A`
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
`;function qe(s){return o`<span class="update-state" data-state=${s} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d=${s==="completed"?"m5 12 4 4 10-10":s==="failed"?"m7 7 10 10M17 7 7 17":s==="attention"||s==="unavailable"?"M12 6v7m0 4h.01":s==="skipped"?"M6 12h12":""}></path>
    </svg>
  </span>`}function wi(s,e,t){return!t&&!s.search?p:de({label:e,value:s.search,onSearch:i=>{s.search=i}})}function yi(s,{count:e,selectAll:t,update:i}){let n=s.locked;return o`<div class="group update-bulk-bar">
    <div class="split">
      <span>${e} selected</span>
      <div class="actions">
        <axis-button ?disabled=${n} @click=${()=>t(!0)}
          >Select all eligible</axis-button
        >
        <axis-button
          ?disabled=${n||!e}
          @click=${()=>t(!1)}
          >Clear selection</axis-button
        >
      </div>
    </div>
    <div class="actions">
      ${F({label:"Update mode",value:s.pace.mode,options:[{value:"sequential",label:"One at a time"},{value:"parallel",label:"In parallel"}],disabled:n,onChange:a=>s.setPace({mode:a})})}
      ${s.pace.mode==="parallel"?Hl(s):p}
      <axis-button
        data-confirms="selected"
        variant="brand"
        ?disabled=${n||!e}
        @click=${i}
        >Update selected (${e})</axis-button
      >
    </div>
  </div>`}function Hl(s){let e=s.locked,{limit:t}=s.pace;return o`${F({label:"Simultaneous updates",value:t==="all"?"all":"limit",options:[{value:"limit",label:"At most\u2026"},{value:"all",label:"All at once"}],disabled:e,onChange:i=>s.setPace({limit:i==="all"?"all":"2"})})}
  ${t!=="all"?o`<input
          class="update-bulk-limit"
          type="number"
          min="1"
          max="1000"
          aria-label="Maximum simultaneous updates"
          .value=${t}
          ?disabled=${e}
          @input=${i=>s.setPace({limit:i.target.value})}
        />`:p}`}function $i({leftOut:s}){return s.map(e=>o`<p class="warning">Left out ${Xs(e)}</p>`)}function Fr(s){let e={firmware:"Firmware is",application:"Applications are"};return v("status",s.running&&!s.batchView&&s.batchKind&&`${e[s.batchKind]} being updated. Other updates can start when that is finished.`)}function Wl(s){return s.stage==="queued"?qe("idle"):Qe.has(s.stage)?s.stage==="updated"?qe("completed"):s.stage==="failed"||s.stage==="skipped"?qe(s.stage):qe("attention"):qe("running")}function Kl(s){return s.kind==="application"&&jl[s.stage]||Rr[s.stage]}function Gl(s,e,t){let i=Qe.has(e.stage),n=e.stage==="failed"||e.stage==="unknown"||i&&e.removed,a=[e.upload_message,e.message].filter(Boolean),r=s.name(e.device),c=e.name?`${e.name} on ${r}`:r;return o`<section class="group" aria-label=${c}>
    <h3>${c}</h3>
    <p class="meta">${t(e)}</p>
    <p>
      ${e.previous_version??"Unknown version"} →
      ${e.version||"Unknown version"}
    </p>
    <div class="update-progress" role="status">
      ${Wl(e)}
      <span>${Kl(e)}</span>
      <span
        class="update-timer"
        role="timer"
        aria-live="off"
        aria-label="Elapsed execution time"
        >${!i&&e.started_at!==null?s.elapsed(e):p}</span
      >
    </div>
    ${n?v(e.stage==="failed"?"error":"warning",a.join(" ")):p}
    ${e.stage==="queued"?o`<div class="actions">
            <axis-button
              aria-label=${`Exclude queued ${c}`}
              ?disabled=${!s.connected||s.pending}
              @click=${()=>s.skip(e.id)}
              >Exclude</axis-button
            >
          </div>`:p}
    <details>
      <summary>Details</summary>
      <p>${e.filename}</p>
      ${n?p:a.map(l=>o`<p>${l}</p>`)}
      ${e.responded_at!==null?o`<p>Last response: ${new Date(e.responded_at).toLocaleTimeString()}</p>`:p}
      ${e.started_at!==null&&i?o`<p>Elapsed time: ${s.elapsed(e)}</p>`:p}
    </details>
  </section>`}function Jl(s){let e=[...Qe].filter(t=>s.count(t));return o`<section class="group" aria-label="Update summary">
    <h3>
      ${s.count("failed")||s.canRecheck?"Updates finished; attention needed":s.count("updated")?"Updates complete":"Updates finished"}
    </h3>
    <p>
      ${e.map(t=>`${s.count(t)} ${Rr[t].toLowerCase()}`).join(" \xB7 ")}
    </p>
    <p>Total elapsed time: ${s.duration}</p>
    <div class="actions">
      ${s.canRecheck?o`<axis-button
              ?disabled=${!s.connected||s.pending||s.progressError!==""}
              @click=${s.recheck}
              >Check unresolved devices</axis-button
            >`:p}
      <axis-button
        ?disabled=${!s.connected||s.pending}
        @click=${s.back}
        >Back to available updates</axis-button
      >
    </div>
  </section>`}function Ir(s,e){let t=s.progress?.jobs??[];return o`
    ${v("status",`${s.finished} of ${t.length} finished`)}
    ${t.map(i=>Gl(s,i,e))}
    ${s.running?t.some(i=>i.stage==="queued")?o`<div class="actions">
              <axis-button
                ?disabled=${!s.connected||s.pending}
                @click=${()=>s.skip(null)}
                >Stop remaining queue</axis-button
              >
            </div>`:p:Jl(s)}
    <p>
      Updates continue when you close this window. Keep the local server
      running.
    </p>
  `}var Tr=A`
  .other-device {
    grid-template-columns: minmax(0, 1fr) auto;
  }
`;function Mr(s,e,t){return o`<axis-button
    aria-label=${`Open ${e}`}
    ?disabled=${!s.updates.connected}
    @click=${t}
    >Open</axis-button
  >`}function Yl(s,e,t){let i=s.updates.registered(e.device),n=s.updates.name(e.device),a=s.title(e),r=s.packageFor(e),c=s.updates.locked||!r,l=r?.caution||e.reason,d=e.choices.some(h=>h.caution===l);return o`<li class="update-device" aria-label=${a}>
    <input
      type="checkbox"
      aria-label=${`Include ${a}`}
      .checked=${s.included(e)}
      ?disabled=${c}
      @change=${h=>s.include(e,h.target.checked)}
    />
    <span class="row-text">
      <span>${n}</span>
      <span class="meta"
        >${S(i&&Ue(i),e.status)}</span
      >
    </span>
    ${l?o`<span class=${`update-note meta${d?" warning":""}`}>${d?xr:p} ${l}</span>`:p}
    <span class="update-target">
      <span class="update-installed"
        >${e.version||"Unknown version"}${e.choices.length?" \u2192":p}</span
      >
      ${e.choices.length?F({label:`Version of ${a}`,value:r?.filename??"",placeholder:"Choose a version",options:e.choices.map(h=>({value:h.filename,label:Ks(h,e.choices)})),disabled:s.updates.locked,onChange:h=>s.choose(e,h)}):p}
    </span>
    <span class="actions">
      ${Mr(s,a,()=>t(e.device,e.name))}
      <axis-button
        data-confirms=${ve(e)}
        aria-label=${`Update ${a}`}
        ?disabled=${c}
        @click=${()=>s.prepare(e)}
        >Update</axis-button
      >
    </span>
  </li>`}function Xl(s,e){let t=s.groupChoices(e);return t.length?o`<label>
    Version for all
    ${F({value:s.groupChoice(e),placeholder:"Choose a version",options:t,disabled:s.updates.locked,onChange:i=>s.chooseForAll(e,i)})}
  </label>`:p}function Zl(s,e,t){let i=s.result?.packages[e.name],n=i?`${i} in ACAP folder`:s.result?.folder&&"not in ACAP folder";return o`<section class="group" aria-label=${e.title}>
    <div class="split">
      <div class="row-text">
        <h3>${e.title}</h3>
        <p class="meta">
          ${S(e.name!==e.title&&e.name,n)}
        </p>
      </div>
      ${Xl(s,e)}
    </div>
    <ul class="update-devices" aria-label="Devices">
      ${e.rows.map(a=>Yl(s,a,t))}
    </ul>
  </section>`}function Ql(s,e,t){return e.length?o`<section class="group" aria-label="Other devices">
    <h3>Other devices</h3>
    <ul class="update-devices" aria-label="Devices">
      ${e.map(({device:i,text:n,failed:a})=>o`<li
            class="update-device other-device"
            aria-label=${O(i)}
          >
            <span class="row-text">
              <span>${O(i)}</span>
              <span class="meta">${Ue(i)}</span>
              ${a?v("error",n):o`<span class="meta">${n}</span>`}
            </span>
            <span class="actions">
              ${Mr(s,O(i),()=>t(i.serial))}
            </span>
          </li>`)}
    </ul>
  </section>`:p}function ec(s,e){let t=new Map;for(let{title:i,findings:n,installFindings:a}of s)for(let{kind:r,message:c}of e?[...n,...a]:n){if(r==="not_checked")continue;let l=t.get(c);l?l.titles.add(i):t.set(c,{label:Ys[r],titles:new Set([i])})}return[...t].map(([i,{label:n,titles:a}])=>{let r=s.length===1?"":` for ${a.size===s.length?"all of them":[...a].join(", ")}`;return o`<p class="warning">${n}${r}: ${i}</p>`})}function tc(s,e){let{updates:t}=s,i=e.updates.length,n=new Set(e.updates.map(({selection:a})=>a.device)).size;return M({id:s.reviewedFrom,question:`Update ${i} ${i===1?"application":"applications"} on ${n} ${n===1?"device":"devices"}?`,details:o`<p>
        An interrupted or failed update can remove both versions of an
        application. The devices make the final vendor ID and signature checks.
      </p>
      ${n>1?o`<p>
              ${e.concurrency>1?`Up to ${e.concurrency} devices are updated at the same time.`:"The devices are updated one at a time."}
            </p>`:p}
      <ul>
        ${e.updates.map(({title:a,selection:r,version:c})=>o`<li>${a}: ${r.version||"Unknown version"} → ${c}</li>`)}
      </ul>
      ${ec(e.updates,s.replace)}
      ${$i(e)}
      <label>
        <input
          type="checkbox"
          .checked=${s.replace}
          ?disabled=${t.pending}
          @change=${a=>{s.replace=a.target.checked}}
        />
        Remove the old application first if the vendor differs
      </label>
      <p class="meta">
        Devices refuse a package with another vendor ID. Only then is the old
        application removed, with its data and settings.
      </p>`,confirm:`Confirm updates (${i})`,variant:s.replace?"danger":"brand",cancel:"Back to selection",busy:t.pending,disabled:t.locked,onConfirm:()=>{s.confirm()},onCancel:()=>s.clearReview()})}function Or(s,e){if(s.review)return tc(s,s.review);let{groups:t,result:i,showAll:n,updates:a}=s,{connected:r}=a,c=H({error:s.error,retry:"Retry applications",disabled:!r,onRetry:s.refresh});if(!i)return s.error?c:v("status",r&&"Reading applications\u2026");let{remaining:l}=i,d=s.others.filter(f=>f.failed).length,h=n&&!l?s.others.filter(({device:f})=>a.finds(f.serial)):[],u=a.search.trim()!=="",m=s.oldestRead;return o`
    <div class="split">
      <div class="actions" role="group" aria-label="Show">
        <axis-button
          .pressed=${!n}
          @click=${()=>{s.chosenAll=!1}}
          >Needs attention</axis-button
        >
        <axis-button
          .pressed=${n}
          @click=${()=>{s.chosenAll=!0}}
          >All applications</axis-button
        >
      </div>
      <div class="actions">
        <axis-button
          .busy=${l>0}
          ?disabled=${!r||l>0}
          @click=${()=>s.check()}
          >Check devices</axis-button
        >
      </div>
    </div>
    ${wi(a,"Search applications and devices",t.length+h.length>0)}
    ${c} ${v("error",i.error)}
    ${v("status",l>0&&`Reading devices\u2026 ${l} left.`)}
    ${i.folder?p:o`<p>Configure an ACAP folder in Server settings to find newer packages.</p>`}
    ${v("error",d>0&&!n&&`Could not read ${d} device${d===1?"":"s"}. Show All applications for details.`)}
    ${t.map(f=>Zl(s,f,e))}
    ${t.length||l||u&&h.length?p:o`<p>
            ${u?"No matching applications or devices.":n?"No applications have been read from the devices.":"No application has a newer package that suits its devices. Show All applications to see what is installed."}
          </p>`}
    ${Ql(s,h,e)}
    ${m===null?p:o`<p class="meta">Read from the devices ${oe(m)} or later.</p>`}
    ${yi(a,{count:s.selected.length,selectAll:f=>s.selectAll(f),update:()=>{s.prepare()}})}
  `}var Zs=class extends HTMLElement{constructor(){super(...arguments);this.titleText="";this.subtitleText="";this.body=p;this.kind="";this.disabled=!1;this.isCovered=!1;this.preventFileDrops=!1;this.controls=p;this.header=p;this.eventHost=null;this.requestClose=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new Event("axis-close"))};this.requestCancel=t=>{if(t.target!==t.currentTarget)return;t.preventDefault(),t.stopPropagation();let i=this.querySelector("axis-confirmation [data-cancel]:not([disabled])");i?i.click():this.dispatchEvent(new CustomEvent("axis-cancel",{detail:t}))};this.preventDrop=t=>{this.preventFileDrops&&t.preventDefault()}}set eventContext(t){this.eventHost=t,this.renderDialog()}set heading(t){this.titleText=t,this.renderDialog()}set subheading(t){this.subtitleText=t,this.renderDialog()}set content(t){this.body=t,this.renderDialog()}set dialogClass(t){this.kind=t,this.renderDialog()}set closeDisabled(t){this.disabled=t,this.renderDialog()}set covered(t){this.isCovered=t,this.renderDialog()}set preventDrops(t){this.preventFileDrops=t,this.renderDialog()}set extraControls(t){this.controls=t,this.renderDialog()}set extraHeader(t){this.header=t,this.renderDialog()}connectedCallback(){this.renderDialog()}syncOpen(t){let i=this.querySelector("dialog");i&&(t&&!i.open?i.showModal():!t&&i.open&&i.close())}renderDialog(){!this.isConnected||!this.eventHost||He(o`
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
      `,this,{host:this.eventHost})}};customElements.define("axis-dialog",Zs);function ic(s,e){let{updates:t}=s,i=e.updates.length;return M({id:s.reviewedFrom,question:`Update the firmware of ${i} ${i===1?"device":"devices"}?`,details:o`<p>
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
        ${e.updates.map(n=>o`<li>${t.name(n.device)} (${n.device}): ${n.previous.active_firmware_version} → ${n.filename}</li>`)}
      </ul>
      ${$i(e)}`,confirm:`Confirm updates (${i})`,cancel:"Back to selection",busy:t.pending,disabled:t.locked,onConfirm:()=>{s.confirm()},onCancel:()=>{s.review=null}})}function sc(s,e){let{online:t,updates:i}=s,n=e.devices[0].serial,a=t.result?.devices[n],r=a?.version??"",c=r!==""&&e.devices.some(h=>(s.catalog?.matches[h.serial]??[]).some(u=>u.image.version===r)),l=e.devices.some(h=>t.result?.devices[h.serial]?.comparison==="newer"),d=e.devices.length;return o`<section
    class="group"
    aria-label=${e.model||"Unknown model"}
  >
    <div class="split">
      <div class="row-text">
        <h3>${e.model||"Unknown model"}</h3>
        <p class="meta">
          ${d}
          ${d===1?"device":"devices"}${e.model?r?` \xB7 latest published ${r}${c?" \xB7 in firmware folder":""}`:a?.checked_at==null?" \xB7 not checked online":"":" \xB7 online checks need the model"}
        </p>
        ${v("error",js(a))}
      </div>
      <div class="actions">
        ${e.model&&r&&l&&!c?ui(t,n,r,i.connected):p}
        ${e.model?Hs(t,n,e.model,e.devices.map(h=>s.installed(h.serial)),i.connected):p}
      </div>
    </div>
    <ul class="update-devices" aria-label="Devices">
      ${e.devices.map(h=>nc(s,h))}
    </ul>
  </section>`}function nc(s,e){let{updates:t}=s,i=e.serial,n=t.name(i),a=s.image(i),r=s.matches(i),c=t.locked,l=S(s.isParked(i)&&`Parked until newer than ${s.parked(i)}`,!r.length&&s.unavailable(i));return o`<li class="update-device" aria-label=${n}>
    <input
      type="checkbox"
      aria-label=${`Include ${n}`}
      .checked=${s.choices.get(i)?.included??!1}
      ?disabled=${c||!a}
      @change=${d=>s.include(i,d.target.checked)}
    />
    <span class="row-text">
      <span>${n}</span>
      <span class="meta">${Ue(e)}</span>
    </span>
    ${l?o`<span class="update-note meta">${l}</span>`:p}
    <span class="update-target">
      <span class="update-installed"
        >${s.installed(i)||"Unknown"}${r.length?" \u2192":p}</span
      >
      ${r.length?F({label:`Firmware for ${n}`,value:a?.filename??"",placeholder:"Choose an image",options:r.map(d=>({value:d.image.filename,label:d.image.version||d.image.filename})),disabled:c,onChange:d=>s.select(i,d)}):p}
    </span>
    <span class="actions">
      ${s.isParked(i)?o`<axis-button
              aria-label=${`Unpark ${n}`}
              ?disabled=${c||!t.connected}
              @click=${()=>s.park(i,!1)}
              >Unpark</axis-button
            >`:s.needsAttention(i)?o`<axis-button
                aria-label=${`Park ${n} until newer firmware`}
                ?disabled=${c||!t.connected}
                @click=${()=>s.park(i,!0)}
                >Park</axis-button
              >`:p}
      <axis-button
        data-confirms=${i}
        aria-label=${`Update ${n}`}
        ?disabled=${c||!a}
        @click=${()=>s.prepare([i])}
        >Update</axis-button
      >
    </span>
  </li>`}function ac(s){let{updates:e}=s,t=Object.values(s.online.result?.devices??{}).filter(n=>n.error).length,{groups:i}=s;return o`
    <div class="split">
      <div class="actions" role="group" aria-label="Show">
        <axis-button
          .pressed=${!s.showAll}
          @click=${()=>{s.showAll=!1}}
          >Needs attention</axis-button
        >
        <axis-button
          .pressed=${s.showAll}
          @click=${()=>{s.showAll=!0}}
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
          ?disabled=${!e.connected||s.online.pending||s.online.result?.checking}
          @click=${()=>s.online.check()}
          >Check online</axis-button
        >
      </div>
    </div>
    ${wi(e,"Search devices",i.length>0)}
    ${v("status",s.online.result?.checking&&"Checking online\u2026")}
    ${v("error",s.online.error||s.online.result?.error)}
    ${v("error",s.catalog?.error)}
    ${!s.catalog?.folder||s.online.result&&!s.online.result.folder?o`<p>Configure a firmware folder in Server settings to find and download images.</p>`:p}
    ${!s.showAll&&s.parkedCount?o`<p class="meta">${s.parkedCount} parked ${s.parkedCount===1?"device is":"devices are"} hidden until newer firmware is known. Show All devices to unpark.</p>`:p}
    ${v("error",t>0&&!s.showAll&&`Online checks failed for ${t} device${t===1?"":"s"}. Show All devices for details.`)}
    ${i.length?i.map(n=>sc(s,n)):o`<p>
            ${e.search.trim()?"No matching devices.":"No devices need attention. Show All devices to see every registered device."}
          </p>`}
    ${yi(e,{count:s.selected.length,selectAll:n=>s.selectEligible(n),update:()=>{s.prepare()}})}
  `}function Nr(s){return s.review?ic(s,s.review):ac(s)}var rc=[{part:"firmware",label:"Firmware"},{part:"application",label:"Applications"}],Ur=A`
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
`;function oc(s,e){let t=s.updates.registered(e.device);if(!t)return e.device;let i=e.kind!=="firmware"?s.installed(e.device):e.stage==="updated"||e.stage==="awaiting_commit"?e.version:e.previous_version;return gi(t,i??void 0,s.catalog?.devices[e.device]?.model)}function lc({updates:s,firmware:e,overview:t,open:i}){return o`
    ${v("warning",!s.connected&&"Disconnected. This may be out of date; reconnect to check the server.")}
    ${v("error",s.error)}
    ${v("error",s.progressError&&`Could not refresh update progress: ${s.progressError}`)}
    ${v("status",s.pending&&"Sending to the server\u2026")}
    ${v("status",s.reading&&"Reading the devices before the update\u2026")}
    ${Fr(s)}
    ${s.batchView?Ir(s,n=>oc(e,n)):s.part==="application"?Or(t,i):Nr(e)}
  `}function qr(s){let{updates:e,host:t,covered:i}=s;return o`<axis-dialog
    class="updates"
    .eventContext=${t}
    .dialogClass=${"updates-dialog"}
    .heading=${"Updates"}
    .covered=${i}
    .closeDisabled=${e.pending}
    @axis-close=${e.close}
    @axis-cancel=${e.close}
    .extraHeader=${o`<nav class="actions view-tabs" aria-label="Software">
      ${rc.map(({part:n,label:a})=>o`<axis-button
            class=${e.part===n?"active":""}
            variant="neutral"
            .pressed=${e.part===n}
            @click=${()=>e.choose(n)}
            >${a}</axis-button
          >`)}
    </nav>`}
    .content=${e.open?lc(s):p}
  ></axis-dialog>`}function P(s,e,t,{onlyIfLost:i=!1}={}){s.then(()=>{let n=e();if(i&&n.querySelector(":focus-within"))return;if(typeof t=="string"){n.querySelector(t)?.focus();return}(Array.from(n.querySelectorAll(t.selector)).find(r=>r.getAttribute(t.attribute)===t.value)??(t.fallback?n.querySelector(t.fallback):null))?.focus()})}var xi=class{constructor(e){this.applications=e;this.open=!1;this.file=null;this.error="";this.dragging=!1;this.candidates=null;this.candidatesLoading=!1;this.candidatesError="";this.appsExpanded=!1;this.expandedApp="";this.candidatesExpanded=!1;this.candidate=null;this.detail=null;this.candidatesRequest=new x;this.architecture="";this.sdks="";this.architectureRequest=new x;E(this,["open","file","error","dragging","candidates","candidatesLoading","candidatesError","appsExpanded","expandedApp","candidatesExpanded","candidate","detail","architecture","sdks"],()=>e.host.requestUpdate())}async loadArchitecture(e){let t=this.architectureRequest.start();this.architecture="Loading\u2026";try{let i=await ca(this.applications.host.connection,e);t()&&this.applications.applicationsOpen&&(this.architecture=i)}catch(i){t()&&this.applications.applicationsOpen&&(this.architecture=`Unavailable: ${i.message}`)}}async loadSdks(e){let t=this.applications.applicationInfoRequest.start();this.sdks="Loading\u2026";try{let i=await Fa(this.applications.host.connection,e);t()&&this.open&&(this.sdks=i.length?i.join(", "):"None reported")}catch(i){t()&&this.open&&(this.sdks=`Unavailable: ${i.message}`)}}async loadCandidates(e){this.detail=null;let t=this.candidatesRequest.start();this.candidatesLoading=!0,this.candidates=null,this.candidatesError="",this.candidate=null;try{let i=await this.applications.host.connection.callWS("acap/catalog",{});if(i.error)throw new Error(i.error);let n=i.folder&&i.packages.length?await Ea(this.applications.host.connection,e):[];t()&&this.open&&this.applications.host.state.selected===e&&(this.candidates=[...n].sort((a,r)=>Ne(a.package.version,r.package.version)),i.errors.length&&(this.candidatesError="Some packages could not be inspected. Check Server settings."))}catch(i){t()&&this.open&&(this.candidatesError=i.message)}finally{t()&&(this.candidatesLoading=!1)}}show(e){this.applications.applicationMessage="",this.error="",this.open=!0,this.appsExpanded=!1,this.expandedApp="",this.candidatesExpanded=!1,this.loadArchitecture(e),this.loadSdks(e),this.loadCandidates(e)}close(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.detail=null,this.architectureRequest.cancel(),this.applications.applicationInfoRequest.cancel(),this.open=!1,this.file=null,this.candidatesRequest.cancel(),this.candidates=null,this.candidatesLoading=!1,this.candidatesError="",this.candidate=null,this.error="",this.dragging=!1,P(this.applications.host.updateComplete(),()=>this.applications.host.root(),".installation-trigger"))}selectFile(e){if(!e||e.length===0||this.applications.applicationPending)return;if(this.file=null,this.candidate=null,this.error="",e.length!==1){this.error="Choose one application package.";return}let t=e[0];if(!t.name.toLowerCase().endsWith(".eap")||t.size===0||t.size>1024*1024*1024){this.error="Choose a non-empty .eap file up to 1 GiB.";return}this.file=t}async apply(e){let t=this.file,i=this.candidate,n=this.applications.applications??[];if(!(!t&&!i||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{i?await Ra(this.applications.host.connection,e.serial,i):t&&await Na(this.applications.host.connection,e.serial,t),this.open=!1,this.file=null,this.candidate=null,this.candidatesRequest.cancel(),await this.applications.verifyApplicationWrite(e,"Installed",i,n)}catch(a){this.file=null,this.candidate=null,this.applications.applicationFailed=!0,this.applications.applicationMessage=a.message,this.error=a.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||P(this.applications.host.updateComplete(),()=>this.applications.host.root(),".installation-trigger")}}}};var Ci=class{constructor(e){this.applications=e;this.selection=null;this.open=!1;this.appName="";this.file=null;this.error="";this.dragging=!1;E(this,["selection","open","appName","file","error","dragging"],()=>e.host.requestUpdate())}async apply(e){let t=this.selection;if(!(!t||this.appName!==t.name||!this.applications.applications?.includes(t)||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{await Ma(this.applications.host.connection,e.serial,t),this.selection=null,this.open=!1,this.appName="",this.file=null,this.applications.applicationFailed=!1,this.applications.applicationMessage="License change accepted.",this.applications.invalidateDeviceViews(e.serial),await this.applications.loadApplications(e.serial)}catch(i){this.selection=null,this.appName="",this.file=null,this.error=i.message,this.applications.applicationFailed=!0,this.applications.applicationMessage=i.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||P(this.applications.host.updateComplete(),()=>this.applications.host.root(),".license-trigger")}}}close(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.open=!1,this.selection=null,this.appName="",this.file=null,this.error="",this.dragging=!1,P(this.applications.host.updateComplete(),()=>this.applications.host.root(),".license-trigger"))}selectFile(e){if(!e||e.length===0||this.applications.applicationPending)return;if(this.file=null,this.error="",e.length!==1){this.error="Choose one license file.";return}let t=e[0];if(!t.size||t.size>1024*1024){this.error="Choose a non-empty license file up to 1 MiB.";return}this.file=t}async upload(e){let t=this.file,i=this.applications.applications?.find(n=>n.name===this.appName);if(!(!t||!i||this.selection||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{await Oa(this.applications.host.connection,e.serial,i,t),this.open=!1,this.file=null,this.appName="",this.applications.applicationFailed=!1,this.applications.applicationMessage="License change accepted.",this.applications.invalidateDeviceViews(e.serial),await this.applications.loadApplications(e.serial)}catch(n){this.file=null,this.appName="",this.error=n.message,this.applications.applicationFailed=!0,this.applications.applicationMessage=n.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||P(this.applications.host.updateComplete(),()=>this.applications.host.root(),".license-trigger")}}}};var Si=class{constructor(e){this.applications=e;this.app=null;this.expanded=!1;this.confirmation=null;this.recovery=null;this.recoveryRequest=new x;E(this,["app","expanded","confirmation","recovery"],()=>e.host.requestUpdate())}async apply(e){let t=this.confirmation;if(!(!t||!this.applications.applications?.includes(t.app)||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||this.applications.applicationUpdatesError||!this.applications.applicationUpdates.some(i=>i.name===t.app.name&&i.version===t.app.version&&i.status===t.app.status&&i.candidates.includes(t.candidate))||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="";try{await La(this.applications.host.connection,e.serial,t.app,t.candidate),this.confirmation=null,this.app=null,await this.applications.verifyApplicationWrite(e,"Updated",t.candidate)}catch(i){this.confirmation=null,this.applications.applicationsStale=!0,this.recovery={...t,message:i.message,eligible:i instanceof ut&&i.deviceCode===27,status:this.applications.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1}this.recovery&&await this.refreshRecovery(e.serial)}}async refreshRecovery(e){if(!this.recovery||this.applications.host.state.status!=="connected")return;this.applications.applicationsStale=!0;let t=this.recovery={...this.recovery,status:"checking",confirming:!1,refreshError:""},i=this.recoveryRequest.start();this.applications.applicationLoading=!0;try{let n=await Yt(this.applications.host.connection,e);if(!i()||this.recovery!==t)return;let a=n.find(r=>r.name===t.app.name);this.applications.applications=n,this.applications.applicationsStale=!1,this.recovery={...t,status:a?a.version===t.app.version&&a.status===t.app.status&&a.vendor===t.app.vendor?"installed":"changed":"missing"}}catch(n){i()&&this.recovery===t&&(this.recovery={...t,status:"unavailable",refreshError:n.message})}finally{i()&&(this.applications.applicationLoading=!1)}}async applyReplacement(e){let t=this.recovery;if(!(!t||!t.confirming||!t.eligible||!t.candidate.replacement||!["installed","missing"].includes(t.status)||this.applications.applicationPending||this.applications.host.state.status!=="connected"||this.applications.applicationsStale)){this.applications.applicationPending=!0;try{await this.applications.host.connection.replaceApplication(e.serial,t.app,t.candidate,t.status==="installed"),this.recovery=null,this.app=null,await this.applications.verifyApplicationWrite(e,"Installed",t.candidate)}catch(i){this.recovery={...t,message:i.message,status:this.applications.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applications.applicationsStale=!0,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1}this.recovery&&await this.refreshRecovery(e.serial)}}close(e){if(e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending){if(e?.type==="cancel"&&this.confirmation){this.backToVersions();return}this.recovery&&!this.applications.applicationsStale&&!this.applications.applications?.some(t=>t.name===this.recovery?.app.name)?this.applications.selectedApplication=null:this.recovery&&!this.applications.applicationsStale&&(this.applications.selectedApplication=this.applications.applications?.find(t=>t.name===this.recovery?.app.name)??null),this.recovery=null,this.app=null,this.confirmation=null,this.expanded=!1,P(this.applications.host.updateComplete(),()=>this.applications.host.root(),".versions-trigger")}}backToVersions(){let e=this.confirmation?.candidate.package.filename;this.confirmation=null,P(this.applications.host.updateComplete(),()=>this.applications.host.root(),{selector:".update-dialog axis-button[data-package-file]",attribute:"data-package-file",value:e})}};function Ve(s){s.refreshRequest.cancel(),s.listRequest.cancel(),s.policyRequest.cancel(),s.updatesRequest.cancel()}function cc(){return{refreshRequest:new x,listRequest:new x,policyRequest:new x,updatesRequest:new x,supported:null,supportError:"",supportRequest:new x,supportPending:null,applications:null,applicationsStale:!1,listError:"",updates:[],updatesError:"",updatesLoading:!1,updatesStale:!1,policy:null,policyStale:!1,policyError:""}}var dc=["refresh","supported","supportError","supportPending","cachedSummary","cachedUpdates","applications","applicationsStale","listError","updates","updatesError","updatesLoading","updatesStale","policy","policyStale","policyError"];function Qs(s,e){return s?Object.values(s.parts).includes("pending")?"fetching":Object.values(s.parts).includes("failed")?"error":s.parts.support==="fresh"&&(e===!1||Object.values(s.parts).every(t=>t==="fresh"))?"fresh":s.hasData?"cached":"none":"none"}var ki=class{constructor(e){this.changed=e;this.byDevice=new Map;E(this,["byDevice"],e)}record(e){let t=this.byDevice.get(e);return t||(t=cc(),E(t,dc,this.changed),this.byDevice.set(e,t)),t}get(e){return this.byDevice.get(e)}has(e){return this.byDevice.has(e)}delete(e){if(!this.byDevice.has(e))return;let t=new Map(this.byDevice);t.delete(e),this.byDevice=t}retain(e){[...this.byDevice.keys()].every(t=>e.has(t))||(this.byDevice=new Map([...this.byDevice].filter(([t])=>e.has(t))))}values(){return this.byDevice.values()}[Symbol.iterator](){return this.byDevice.entries()}hydrate(e,t,i){let n=this.record(e),a=n.refresh,r=[];if(t.applications&&!n.applications&&(n.cachedSummary=t.applications.data,i&&(n.applicationsStale=!0),r.push({part:"list",refreshedAt:t.applications.refreshed_at})),t.policy&&n.policy===null&&(n.policy=t.policy.data,n.policyStale=!0,r.push({part:"policy",refreshedAt:t.policy.refreshed_at})),t.updates&&!n.updates.length&&a?.parts.updates!=="fresh"&&(n.cachedUpdates=t.updates.data,i&&(n.updatesStale=!0),r.push({part:"updates",refreshedAt:t.updates.refreshed_at})),r.length){let c={...a?.parts??{support:"missing",list:"missing",policy:"missing",updates:"missing"}};for(let{part:l}of r)c[l]==="missing"&&(c[l]="stale");n.refresh={parts:c,hasData:!0,refreshedAt:a?.refreshedAt??Math.min(...r.map(({refreshedAt:l})=>l)),persisted:!Object.values(c).includes("pending")}}}status(e){let t=this.record(e);return Qs(t.refresh,t.supported)}setPart(e,t,i,n=!1){let a=this.record(e),r=a.refresh;if(!r)return;let c={...r,parts:{...r.parts,[t]:i},hasData:r.hasData||n};(i==="pending"||i==="fresh")&&(c.persisted=!1),Qs(r,a.supported)!=="fresh"&&Qs(c,a.supported)==="fresh"&&(c.refreshedAt=Date.now()),a.refresh=c}begin(e){let t=this.record(e),i=t.refresh;t.refresh={parts:{support:"pending",list:"pending",policy:"pending",updates:"pending"},hasData:i?.hasData??(t.applications!==null||t.cachedSummary!==void 0||t.policy!==null||t.cachedUpdates!==void 0),refreshedAt:i?.refreshedAt??null,persisted:!1}}stale(e){this.replaceParts(e,t=>t==="fresh"||t==="pending"?"stale":t)}stop(e){this.replaceParts(e,t=>t==="pending"?"stale":t)}staleParts(e,t){this.replaceParts(e,(i,n)=>t.includes(n)?"stale":i)}clearPersisted(e){let t=this.record(e);t.refresh?.persisted&&(t.refresh={...t.refresh,persisted:!1})}replaceParts(e,t){let i=this.record(e),n=i.refresh;if(!n)return;let a={...n.parts};for(let r of Object.keys(a))a[r]=t(a[r],r);i.refresh={...n,parts:a}}};var Ai=class{constructor(e){this.host=e;this.records=new ki(()=>this.host.requestUpdate());this.applicationsOpen=!1;this.applicationContextSerial="";this.selectedApplication=null;this.applicationLoading=!1;this.applicationPending=!1;this.applicationConfirmation=null;this.applicationMessage="";this.applicationResult=null;this.applicationFailed=!1;this.policyConfirmation=null;this.applicationInfoRequest=new x;this.license=new Ci(this);this.updates=new Si(this);this.installation=new xi(this);E(this,["applicationsOpen","selectedApplication","applicationLoading","applicationPending","applicationConfirmation","applicationMessage","applicationResult","applicationFailed","policyConfirmation"],()=>this.host.requestUpdate())}record(e=this.host.state.selected){return this.records.record(e)}applicationStatus(e){return this.records.status(e)}get applicationSupported(){return this.record().supported}set applicationSupported(e){this.record().supported=e}get applicationSupportError(){return this.record().supportError}set applicationSupportError(e){this.record().supportError=e}get applicationSupportPending(){return this.record().supportPending}set applicationSupportPending(e){this.record().supportPending=e}get applications(){return this.record().applications}set applications(e){this.record().applications=e}get applicationsStale(){return this.record().applicationsStale}set applicationsStale(e){this.record().applicationsStale=e}get applicationListError(){return this.record().listError}set applicationListError(e){this.record().listError=e}get applicationUpdates(){return this.record().updates}set applicationUpdates(e){this.record().updates=e}get applicationUpdatesError(){return this.record().updatesError}set applicationUpdatesError(e){this.record().updatesError=e}get applicationUpdatesLoading(){return this.record().updatesLoading}set applicationUpdatesLoading(e){this.record().updatesLoading=e}get applicationUpdatesStale(){return this.record().updatesStale}set applicationUpdatesStale(e){this.record().updatesStale=e}get applicationPolicy(){return this.record().policy}set applicationPolicy(e){this.record().policy=e}get applicationPolicyStale(){return this.record().policyStale}set applicationPolicyStale(e){this.record().policyStale=e}get applicationPolicyError(){return this.record().policyError}set applicationPolicyError(e){this.record().policyError=e}summary(e){return this.record(e).cachedSummary}savedUpdates(e){return this.record(e).cachedUpdates}refresh(e){return this.records.get(e)?.refresh}clearCachedApplicationViews(e){let t=this.record(e);t.cachedSummary=void 0,t.cachedUpdates=void 0}preventsFileDrop(){return this.installation.open||this.license.open}markStale(e){this.records.stale(e);let t=this.record(e);(t.applications||t.cachedSummary)&&(t.applicationsStale=!0),t.policy!==null&&(t.policyStale=!0),(t.updates.length||t.cachedUpdates)&&(t.updatesStale=!0),this.host.capabilities.delete(e),this.host.state.selected===e&&(this.applicationsStale=this.applications!==null||t.cachedSummary!==void 0,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0)}refreshActive(e){if(!(this.host.state.selected!==e||!this.applicationsOpen)){if(this.updates.recovery){this.updates.refreshRecovery(e);return}this.refreshApplications(e)}}forget(e){this.clearCachedApplicationViews(e),this.host.capabilities.delete(e);let t=this.record(e);this.applicationContextSerial===e&&(this.applicationContextSerial="",Ve(t),this.updates.recoveryRequest.cancel(),this.applicationLoading=!1,this.applicationUpdatesLoading=!1),this.records.delete(e)}prune(e){this.records.retain(e)}hydrate(e,t,i){i&&this.records.hydrate(e,t,this.applicationContextSerial===e)}dismiss(){if(this.applicationPending)return;let e=this.host.state.selected;this.updates.recoveryRequest.cancel(),e&&this.clearCachedApplicationViews(e);let t=this.records.has(e),i=this.record(e);Ve(i),t?this.records.stop(e):i.refresh=void 0,this.applicationLoading=!1,this.applicationsOpen=!1,this.resetApplicationSupport(),this.applications=null,this.applicationContextSerial="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication=null,this.clearApplicationUpdates(),this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.installation.architecture="",this.installation.sdks="",this.applicationPolicy=null,this.license.selection=null,this.license.open=!1,this.license.appName="",this.license.file=null,this.license.error="",this.license.dragging=!1,this.applicationConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="",this.installation.dragging=!1,this.applicationMessage=""}disconnect(e){this.updates.recoveryRequest.cancel();for(let[t,i]of this.records)Ve(i),i.refresh&&this.records.stale(t);if(e==="reconnecting")for(let t of this.records.values())t.applicationsStale=!0,t.policyStale=!0,t.updatesStale=!0;else for(let t of this.records.values())t.refresh=void 0;this.applicationsStale=this.applications!==null,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0,this.resetApplicationSupport(),this.applicationLoading=!1,this.applicationConfirmation=null,this.policyConfirmation=null,this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.updates.recovery?(this.applicationsStale=!0,this.updates.recovery={...this.updates.recovery,status:"unavailable",confirming:!1}):(!this.applicationPending||!this.updates.confirmation)&&this.clearApplicationUpdates(!0),this.installation.candidatesRequest.cancel(),this.installation.detail=null,this.installation.candidatesLoading=!1,this.installation.candidate=null,this.installation.open&&(this.installation.candidatesError="Connection lost. Reconnect to check catalog packages.")}reconnect(){if(!this.applicationsOpen||!this.host.state.selected)return;let e=this.host.state.selected,i=this.record(e).refreshRequest.start();this.records.begin(e);let n=this.ensureApplicationSupport(e),a=this.record(e).supportRequest.watch();n.then(()=>{if(!(!a()||!i())&&(this.finishApplicationSupport(e),!(this.host.state.selected!==e||this.applicationSupported!==!0))){if(this.applicationPending){this.records.stop(e);return}this.loadApplicationInfo(e),this.updates.recovery?this.updates.refreshRecovery(e):this.loadApplications(e),this.installation.open&&(this.installation.loadArchitecture(e),this.installation.loadSdks(e),this.installation.loadCandidates(e))}})}resetApplicationSupport(e=this.host.state.selected){let t=this.record(e);t.supportRequest.cancel(),t.supportPending=null,t.supported=null,t.supportError=""}async ensureApplicationSupport(e){let t=this.record(e);if(t.supported!==null)return;if(t.supportPending?.serial===e)return t.supportPending.promise;let i=t.supportRequest.start();t.supportError="";let n=Pa(this.host.connection,e).then(({apis:a,supported:r})=>{if(!i()||this.host.state.selected!==e)return;t.supported=r;let c=a!==null&&!this.host.deviceViews.data(e).apis&&!this.host.deviceViews.refresh(e,"APIs")&&!(this.host.state.deviceView==="APIs"&&this.host.state.loading==="view");a&&c&&(this.host.deviceViews.setRefresh(e,"APIs",{refreshedAt:Date.now(),stale:!1,error:""}),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),apis:a}))},a=>{i()&&this.host.state.selected===e&&(t.supportError=a.message)}).finally(()=>{i()&&(t.supportPending=null)});return t.supportPending={serial:e,promise:n},n}finishApplicationSupport(e){if(!this.record(e).refresh||this.host.state.selected!==e)return;let i=this.record(e).supported;i!==!0&&this.records.staleParts(e,["list","policy","updates"]),this.records.setPart(e,"support",i===null?"failed":"fresh",i===!1)}async openApplications(e,t=!1){if(this.applicationPending)return;this.host.loadDeviceCache(e),this.updates.recoveryRequest.cancel(),this.host.state.loading=null,this.applicationsOpen=!0,this.host.clearRestartConfirmation(),this.applicationContextSerial!==e&&(this.applicationContextSerial=e),this.selectedApplication=null,this.host.state.error="",this.applicationMessage="",this.applicationConfirmation=null,this.policyConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="";let i=this.record(e).refresh;if(!t&&i&&!i.persisted)return;this.records.clearPersisted(e);let n=this.record(e);Ve(n);let a=n.refreshRequest.start();this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.records.begin(e),t&&this.applicationSupported!==!0&&this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(!a()||this.host.state.selected!==e)&&(this.finishApplicationSupport(e),this.applicationSupported===!0&&(this.loadApplicationInfo(e),await this.loadApplications(e)))}async openApplication(e,t){await this.openApplications(e),this.host.state.selected===e&&this.applicationsOpen&&!this.selectedApplication&&(this.selectedApplication=this.applications?.find(i=>i.name===t)??null)}async refreshApplications(e){if(this.applicationPending||this.host.state.selected!==e||!this.applicationsOpen)return;let t=this.record(e);Ve(t);let i=t.refreshRequest.start();if(this.applicationConfirmation=null,this.policyConfirmation=null,this.updates.confirmation=null,this.applicationLoading=!0,this.applicationUpdatesLoading=!1,this.records.stale(e),this.records.begin(e),this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(!i()||this.host.state.selected!==e)){if(this.finishApplicationSupport(e),this.applicationSupported!==!0){this.applicationLoading=!1;return}this.loadApplicationInfo(e),await this.loadApplications(e)}}invalidateDeviceViews(e,t=!1){let i=this.record(e);this.host.broadcastCacheMessage({type:"device-changed",serial:e}),this.applicationResult=null,this.host.deviceViews.clearData(e),this.clearCachedApplicationViews(e),Ve(i),this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.records.stale(e),this.host.capabilities.delete(e),this.host.state.selected===e&&!t&&this.host.setSelectedInterface(null)}invalidateDeviceReadData(e,t){this.host.deviceViews.clearData(e,!0,t)}async loadApplications(e){let t=this.record(e),i=t.listRequest.start(),n=this.applicationPending;t.updatesRequest.cancel(),this.applicationUpdatesLoading=!1,this.records.setPart(e,"list","pending"),this.records.setPart(e,"updates","pending"),this.applicationLoading=!0;try{let a=await this.host.deviceViews.readCached(e,"Applications",r=>Yt(this.host.connection,e,r),"list");if(i()&&this.host.state.selected===e&&(!this.applicationPending||n)){let r=this.record(e);return r.applications=a,r.cachedSummary=void 0,r.applicationsStale=!1,r.listError="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication&&(this.selectedApplication=a.find(c=>c.name===this.selectedApplication?.name)??null),this.records.setPart(e,"list","fresh",!0),this.loadAcapUpdates(e),a}}catch(a){if(i()&&this.host.state.selected===e&&(!this.applicationPending||n)){let r=this.record(e);r.applicationsStale=r.applications!==null||r.cachedSummary!==void 0,r.listError=a.message,this.selectedApplication=null,this.records.setPart(e,"list","failed"),this.records.setPart(e,"updates","stale")}}finally{i()&&(this.applicationLoading=!1)}return null}async verifyApplicationWrite(e,t,i,n=[]){this.applicationFailed=!1,this.applicationMessage="Upload accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let a=await this.loadApplications(e.serial);if(!a)return;let r=i?a.find(c=>c.name===i.package.name):null;if(i){if(!r||!Ar(r.version,i.package.version)){this.applicationFailed=!0,this.applicationMessage=`Upload accepted, but the requested version could not be verified. ${r?`The device reports ${r.nice_name||r.name} ${r.version||"unknown version"} \u2014 ${r.status||"Unknown"}.`:"The device does not report this application installed."} Refresh and review device state before trying again.`;return}this.applicationResult=r,this.applicationMessage=`${t} ${r.nice_name||r.name} ${r.version} \u2014 ${r.status||"Unknown"}.`}else{let c=a.filter(l=>!n.some(d=>d.name===l.name&&d.version===l.version));this.applicationResult=c.length===1?c[0]:null,this.applicationMessage=c.length?`Upload accepted. Device now reports: ${c.map(l=>`${l.nice_name||l.name} ${l.version||"unknown version"} \u2014 ${l.status||"Unknown"}`).join("; ")}.`:"Upload accepted. Application list refreshed; verify the uploaded package's version and status below."}}clearApplicationUpdates(e=!1){this.record().updatesRequest.cancel(),e||(this.applicationUpdates=[],this.applicationUpdatesError="",this.applicationUpdatesStale=!1),this.applicationUpdatesLoading=!1,this.updates.app=null,this.updates.expanded=!1,this.updates.confirmation=null,this.updates.recovery=null}async loadAcapUpdates(e){let t=this.record(e),i=t.updatesRequest.start();this.records.setPart(e,"updates","pending"),this.applicationUpdatesLoading=!0;try{let n=await this.host.connection.callWS("acap/catalog",{});if(n.error)throw new Error(n.error);let a=n.folder&&n.packages.length?await this.host.deviceViews.readCached(e,"Applications",r=>Da(this.host.connection,e,r),"updates"):[];if(i()&&this.host.state.selected===e){let r=a.map(c=>({...c,candidates:[...c.candidates].sort((l,d)=>Ne(l.package.version,d.package.version))}));t.updates=r,t.cachedUpdates=void 0,t.updatesStale=!1,t.updatesError="",this.records.setPart(e,"updates","fresh",!0)}}catch(n){i()&&this.host.state.selected===e&&(t.updatesError=n.message,t.updatesStale=!0,this.records.setPart(e,"updates","failed"))}finally{i()&&(this.applicationUpdatesLoading=!1)}}async loadApplicationInfo(e){let i=this.record(e).policyRequest.start();this.records.setPart(e,"policy","pending"),this.applicationPolicy===null&&(this.applicationPolicyError="Loading\u2026");try{let n=await this.host.deviceViews.readCached(e,"Applications",a=>Ia(this.host.connection,e,a),"policy");if(i()&&this.host.state.selected===e){let a=this.record(e);n!==a.policy&&(this.policyConfirmation=null),a.policy=n,a.policyStale=!1,a.policyError="",this.records.setPart(e,"policy","fresh",!0)}}catch(n){if(i()&&this.host.state.selected===e){let a=this.record(e);a.policyStale=!0,this.policyConfirmation=null,a.policyError=`Unavailable: ${n.message}`,this.records.setPart(e,"policy","failed")}}}async applyPolicy(e){let t=this.policyConfirmation;if(!(t===null||this.applicationPolicy!==t||this.applicationPolicyStale||this.applicationsStale||this.applicationSupported!==!0||this.applicationPending||this.host.state.status!=="connected")){this.record(e.serial).policyRequest.cancel(),this.records.setPart(e.serial,"policy","stale"),this.applicationPending=!0,this.policyConfirmation=null;try{await Ta(this.host.connection,e.serial,t,!t),this.applicationPolicy=!t,this.applicationPolicyStale=!1,this.applicationPolicyError="",this.records.setPart(e.serial,"policy","fresh",!0)}catch(i){this.applicationPolicy=null,this.applicationPolicyStale=!0,this.applicationPolicyError=i.message,this.records.setPart(e.serial,"policy","failed")}finally{this.host.broadcastCacheMessage({type:"device-changed",serial:e.serial}),this.applicationPending=!1}}}closeApplications(){this.applicationPending||(this.updates.recoveryRequest.cancel(),this.applicationsOpen=!1,this.updates.app=null,this.updates.expanded=!1,this.updates.confirmation=null,this.updates.recovery=null,this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.installation.architecture="",this.installation.sdks="",this.license.selection=null,this.license.open=!1,this.license.appName="",this.license.file=null,this.license.error="",this.license.dragging=!1,this.selectedApplication=null,this.applicationConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="",this.installation.dragging=!1,this.applicationMessage="")}async applyApplicationAction(e,t=this.applicationConfirmation){if(!(!t||!this.applications?.includes(t.app)||this.applicationsStale||this.applicationSupported!==!0||this.host.state.status!=="connected"||this.host.state.selected!==e.serial||this.applicationPending)){this.applicationPending=!0,this.applicationFailed=!1,this.applicationMessage=`${{start:"Starting",stop:"Stopping",restart:"Restarting",remove:"Uninstalling"}[t.action]} ${t.app.nice_name||t.app.name}\u2026`;try{await Ua(this.host.connection,e.serial,t.app,t.action),this.applicationConfirmation=null,this.applicationFailed=!1,this.applicationMessage="Application action accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let i=await this.loadApplications(e.serial);if(i){let n=i.find(c=>c.name===t.app.name),a=t.action==="stop"?"Stopped":"Running",r=t.action==="remove"?!n:n?.status===a&&n.version===t.app.version&&n.vendor===t.app.vendor;this.applicationFailed=!r,this.applicationMessage=t.action==="remove"&&r?`Uninstalled ${t.app.nice_name||t.app.name}.`:`${r?"Device reports":"Action accepted, but the expected state was not observed:"} ${n?`${n.nice_name||n.name} ${n.version||"unknown version"} \u2014 ${n.status||"Unknown"}.`:"The application is not reported installed."}`}}catch(i){this.applicationConfirmation=null,this.applicationFailed=!0,this.applicationMessage=i.message,this.applicationsStale=!0,this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1}}}};function I(s,e){return[...s].sort((t,i)=>e(t).localeCompare(e(i),void 0,{numeric:!0}))}var _i=A`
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
`,en=class extends HTMLElement{constructor(){super(...arguments);this.rows=[];this.listLabel="";this.eventHost=null}set eventContext(t){this.eventHost=t,this.renderList()}set items(t){this.rows=t,this.renderList()}set label(t){this.listLabel=t,this.renderList()}connectedCallback(){this.renderList()}renderList(){!this.isConnected||!this.eventHost||He(o`<ul class="button-list" role="list" aria-label=${this.listLabel}>
        ${this.rows}
      </ul>`,this,{host:this.eventHost})}};customElements.define("axis-button-list",en);function wt(s){if(!s||typeof s!="object"||!("status"in s)||!("versions"in s)||!Array.isArray(s.versions)||!s.versions.every(t=>typeof t=="string")||!s.status||typeof s.status!="object")return!1;let e=s.status;return typeof e.active_firmware_version=="string"&&(e.active_firmware_part===null||typeof e.active_firmware_part=="string")&&["inactive_firmware_version","pending_commit","last_upgrade_at"].every(t=>e[t]===null||typeof e[t]=="string")&&(e.is_committed===null||typeof e.is_committed=="boolean")&&(e.time_to_rollback===null||typeof e.time_to_rollback=="number")}var Pi=class{constructor(e){this.context=e;this.firmwareActionRequest=new x;this.start=async(e,t)=>{let i="firmware_management",{host:n}=this.context;if(await n.showView(e,"Interfaces"),n.state.selected!==e||n.state.deviceView!=="Interfaces")return;await this.context.show(e,i,!0);let{state:a,views:r}=this.context,c=r.data(e).interfaceResults?.get(i);n.state.selected!==e||!a.detailsOpen||a.selected!==i||r.resultStatus(e,i)!=="fresh"||!wt(c)||(t==="upgrade"?c.status.is_committed!==!1&&this.openUpgrade():c.status.active_firmware_part===null?this.context.update({firmwareMessage:"Factory default needs the firmware management API, which this device does not offer.",firmwareFailed:!0}):this.context.update({firmwareConfirm:t,firmwareMessage:""}))};this.openUpgrade=()=>{this.context.update({firmwareUpgradeOpen:!0,firmwareConfirm:null,firmwareMessage:"",firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDowngrade:!1,firmwareOptionsOpen:!1,firmwareDragging:!1})};this.chooseImage=e=>{if(this.context.state.firmwarePending)return;let t=e.comparison==="older";this.context.update({firmwareImage:e.image,firmwareFile:null,firmwareFileError:"",firmwareDowngrade:t,...t?{firmwareMode:"hard"}:this.context.state.firmwareDowngrade?{firmwareMode:"none"}:{}})};this.closeUpgrade=()=>{this.context.state.firmwarePending||(this.context.update({firmwareUpgradeOpen:!1,firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareDragging:!1}),P(this.context.host.updateComplete(),()=>this.context.host.root(),".firmware-upgrade-trigger"))};this.write=async e=>{let t=this.context.state.firmwareConfirm,i=this.context.views.data(e).interfaceResults?.get("firmware_management");if(!t||this.context.state.firmwarePending||!wt(i)||t==="upgrade"&&i.status.is_committed===!1||this.context.views.resultStatus(e,"firmware_management")!=="fresh")return;let n={active_firmware_version:i.status.active_firmware_version,active_firmware_part:i.status.active_firmware_part,inactive_firmware_version:i.status.inactive_firmware_version,is_committed:i.status.is_committed,pending_commit:i.status.pending_commit,last_upgrade_at:i.status.last_upgrade_at},a=this.context.state.firmwareFile,r=this.context.state.firmwareImage,c=this.firmwareActionRequest.watch();if(t==="upgrade"&&(!r&&(!a||!a.name.toLowerCase().endsWith(".bin")||!a.size||a.size>1024*1024*1024)||!/^(default|never|[0-9]+)$/.test(this.context.state.firmwareRollback))){this.context.update({firmwareFileError:"Choose a non-empty .bin file up to 1 GiB and a valid rollback value."});return}this.context.update({firmwarePending:!0,firmwareMessage:""});try{if(t==="upgrade"&&(a||r)){let l={previous:n,factory_default_mode:this.context.state.firmwareMode,auto_commit:this.context.state.firmwareCommit,auto_rollback:this.context.state.firmwareRollback};r?await this.context.connection.upgradeCatalogFirmware(e,r,l):a&&await this.context.connection.upgradeFirmware(e,a,l)}else t!=="upgrade"&&await xa(this.context.connection,e,t,n,this.context.state.firmwareMode==="hard"?"hard":"soft");c()&&this.context.update({firmwareMessage:"Firmware operation requested. Check the device status after it reconnects.",firmwareFailed:!1})}catch(l){c()&&this.context.update({firmwareMessage:l.message,firmwareFailed:!0})}finally{this.context.host.invalidate(e,!0),this.context.views.invalidateResult(e,"firmware_management"),this.context.update({firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwarePending:!1,firmwareUpgradeOpen:!1,firmwareDragging:!1}),await this.context.read(e,"firmware_management"),t==="upgrade"&&P(this.context.host.updateComplete(),()=>this.context.host.root(),".firmware-upgrade-trigger")}}}discard(){return this.firmwareActionRequest.cancel(),{firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMessage:""}}selectFile(e){if(!e||e.length===0||this.context.state.firmwarePending)return;let t=e[0];if(e.length!==1||!t.name.toLowerCase().endsWith(".bin")||t.size===0||t.size>1024*1024*1024){this.context.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Choose one non-empty .bin file up to 1 GiB."});return}this.context.update({firmwareFile:t,firmwareImage:null,firmwareFileError:"",firmwareDowngrade:!1,...this.context.state.firmwareDowngrade?{firmwareMode:"none"}:{}})}};function tn(s){if(!s||typeof s!="object"||!("0"in s))return null;let e=s[0];return!e||typeof e!="object"||!("enabled"in e)||!("friendly_name"in e)||typeof e.enabled!="boolean"||typeof e.friendly_name!="string"?null:{enabled:e.enabled,friendly_name:e.friendly_name}}var Di=class{constructor(e){this.context=e;this.mdnsScanRequest=new x;this.cancel=()=>{let e=this.context.state.mdnsEdit,t=e&&e.values.enabled!==e.previous.enabled?"enabled":"friendly_name";this.context.update({mdnsEdit:null,mdnsMessage:""}),P(this.context.host.updateComplete(),()=>this.context.host.root(),`[data-mdns-field="${t}"]`)}}discard(){return this.mdnsScanRequest.cancel(),{mdnsEdit:null,mdnsMessage:"",mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null}}change(e,t,i){let n=this.context.state.mdnsEdit?.serial===e?this.context.state.mdnsEdit:null,a=n?.previous??{...t},r={...n?.values??a,[i.field]:i.value};this.context.update({mdnsEdit:r.enabled===a.enabled&&r.friendly_name===a.friendly_name?null:{serial:e,previous:a,values:r,conflict:!1},mdnsMessage:""})}async save(e){let t=this.context.state.mdnsEdit,i="device_configuration.mdnssd";if(!(!t||t.conflict||t.values[e]===t.previous[e]||this.context.state.mdnsPending)){if(this.context.views.resultStatus(t.serial,i)!=="fresh"){this.context.update({mdnsMessage:"Refresh mDNS-SD settings before saving.",mdnsFailed:!0});return}this.context.update({mdnsPending:!0,mdnsMessage:""});try{await Sa(this.context.connection,t.serial,e,t.previous,t.values[e]),this.context.state.mdnsEdit===t&&this.context.update({mdnsMessage:"mDNS-SD change accepted.",mdnsFailed:!1})}catch(n){this.context.state.mdnsEdit===t&&this.context.update({mdnsMessage:n.message,mdnsFailed:!0})}finally{if(this.context.views.invalidateResult(t.serial,i),await this.context.read(t.serial,i),this.context.state.mdnsEdit===t){let n=e==="enabled"?"friendly_name":"enabled",a=t.values[n]!==t.previous[n],r=tn(this.context.views.data(t.serial).interfaceResults?.get(i));a?r&&this.context.views.resultStatus(t.serial,i)==="fresh"&&r[n]===t.previous[n]?this.context.update({mdnsEdit:{serial:t.serial,previous:{...r},values:{...r,[n]:t.values[n]},conflict:!1}}):this.context.update({mdnsEdit:{...t,values:r?{...r,[n]:t.values[n]}:t.values,conflict:!0},mdnsMessage:`${this.context.state.mdnsFailed?`${this.context.state.mdnsMessage} `:""}Another unsaved change needs review. Discard it and review the current settings before editing again.`,mdnsFailed:!0}):this.context.update({mdnsEdit:null})}this.context.update({mdnsPending:!1}),P(this.context.host.updateComplete(),()=>this.context.host.root(),`[data-mdns-field="${e}"]`,{onlyIfLost:!0})}}}async scan(e){let t=Number(this.context.state.mdnsScanSeconds);if(this.context.state.mdnsScanPending||!this.context.state.mdnsScanConfirming||!/^\d+$/.test(this.context.state.mdnsScanSeconds)||!Number.isInteger(t)||t<1||t>15)return;let i=this.context.state.mdnsScanServices.split(",").map(a=>a.trim()).filter(Boolean),n=this.mdnsScanRequest.start();this.context.update({mdnsScanPending:!0,mdnsScanSerial:e,mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null});try{let a=await ma(this.context.connection,e,i,t);n()&&this.context.update({mdnsScanResults:a})}catch(a){n()&&this.context.update({mdnsScanError:a.message})}finally{this.context.update({mdnsScanPending:!1,mdnsScanSerial:null})}}};function yt(s){return String(Number(s.toFixed(2)))}var Ei=class{constructor(e){this.context=e}discard(){return{pirEdit:null,pirMessage:""}}edit(e,t,i){this.context.update({pirEdit:{serial:e,id:t,previous:i,value:yt(i)},pirMessage:""}),P(this.context.host.updateComplete(),()=>this.context.host.root(),"[data-pir-slider]")}cancel(){let e=this.context.state.pirEdit?.id;this.context.update({pirEdit:null,pirMessage:""}),this.focusEdit(e)}focusEdit(e,t=!1){P(this.context.host.updateComplete(),()=>this.context.host.root(),{selector:"[data-pir-edit]",attribute:"data-pir-edit",value:e},{onlyIfLost:t})}change(e,t=!1){let i=this.context.state.pirEdit;i&&this.context.update({pirEdit:{...i,value:e},pirMessage:t?"Sensitivity rounded to two decimal places.":"",pirFailed:!1})}async save(){let e=this.context.state.pirEdit;if(!e||this.context.state.pirPending)return;let t=Number(e.value);if(!e.value.trim()||!Number.isFinite(t)||t<0||t>1){this.context.update({pirMessage:"Enter a sensitivity from 0 to 1.",pirFailed:!0});return}if(this.context.views.resultStatus(e.serial,"pir_sensor_configuration")!=="fresh"){this.context.update({pirMessage:"Refresh the sensor before saving.",pirFailed:!0});return}this.context.update({pirPending:!0,pirMessage:""});try{await Ca(this.context.connection,e.serial,Number(e.id),e.previous,t),this.context.state.pirEdit===e&&this.context.update({pirEdit:null,pirMessage:"Sensitivity change accepted. The device may round the value.",pirFailed:!1})}catch(i){this.context.state.pirEdit===e&&this.context.update({pirEdit:null,pirMessage:i.message,pirFailed:!0})}finally{this.context.views.invalidateResult(e.serial,"pir_sensor_configuration"),await this.context.read(e.serial,"pir_sensor_configuration"),this.context.update({pirPending:!1}),this.focusEdit(e.id,!0)}}};var pe=s=>!!s&&typeof s=="object"&&!Array.isArray(s),T=s=>Array.isArray(s)?s.filter(pe):[],ue=s=>Array.isArray(s)?s.filter(e=>typeof e=="string"):[],zr="[redacted]";function Br(s,e){return Array.isArray(s)?e.startsWith("@")?T(s).find(t=>t.Name===e.slice(1)):s[Number(e)]:pe(s)?s[e]:void 0}var an=s=>s.match(/@.+(?=\.Value$)|[^.]+/g)??[],k=(s,e)=>an(e).reduce(Br,s);function Vr(s,e,t,i){let n=(a,r,[c,...l])=>{if(c===void 0)return i;if(/^(@|\d+$)/.test(c)){let h=Array.isArray(a)?[...a]:Array.isArray(r)?[...r]:[],u=c.startsWith("@")?c.slice(1):null,m=u===null?Number(c):h.findIndex($=>pe($)&&$.Name===u),f=m<0?h.length:m,g=h[f]??(u===null?void 0:{Name:u});return h[f]=n(g,g,l),h}let d=pe(a)?a:{};return{...d,[c]:n(d[c],Br(r,c),l)}};return n(s,e,an(t))}function Ri(s,e){let t=k(e,s.path);if(t==null||s.kind==="password")return"";if(s.kind==="json")return JSON.stringify(t,null,2);if(s.kind==="names"&&s.of!==void 0){let i=s.of;return ue(T(t).map(n=>n[i])).join(`
`)}return s.kind==="set"||s.kind==="names"?ue(t).join(`
`):typeof t=="object"?JSON.stringify(t):String(t)}var sn=s=>s.split(`
`).map(e=>e.trim()).filter(Boolean);function pc(s,e,t={}){switch(s.kind){case"number":{let{min:i,max:n}={min:s.min,max:s.max,...t},a=Number(e);if(!e.trim()||!Number.isInteger(a))throw new Error(`${s.label} has to be a whole number.`);if(i!==void 0&&a<i||n!==void 0&&a>n)throw new Error(i!==void 0&&n!==void 0?`${s.label} has to be from ${i} to ${n}.`:i!==void 0?`${s.label} has to be at least ${i}.`:`${s.label} has to be at most ${n}.`);return a}case"switch":return e==="true";case"set":return sn(e);case"names":{let{of:i}=s;return i===void 0?sn(e):sn(e).map(n=>({[i]:n}))}case"json":{let i;try{i=JSON.parse(e)}catch{throw new Error(`${s.label} is not valid JSON.`)}if(s.holds==="list"?!Array.isArray(i):!pe(i))throw new Error(`${s.label} has to be a JSON ${s.holds}.`);return i}default:return e}}function nn(s,e){return s.sections.filter(t=>t.shown?.(e)??!0).flatMap(t=>rn(t,e))}var rn=(s,e)=>(typeof s.fields=="function"?s.fields(e):s.fields).filter(t=>t.shown?.(e)??!0);function on(s,e,t){let i=s.settings?.from(e);return nn(s,e).filter(n=>{let a=t[n.path];return a===void 0?!1:n.kind==="password"?a!=="":a!==Ri(n,i)})}function jr(s,e,t,i){let n=s.limits?.(t)??{},a=(l,d)=>pc(l,d,n[an(l.path).at(-1)??""]),{settings:r}=e;if(r){let l=r.from(t);for(let u of nn(e,t))if(u.required&&(r.adds||i[u.path]!==void 0)&&!(i[u.path]??Ri(u,l)).trim())throw new Error(`${u.label} is needed.`);let d=r.whole?structuredClone(l):{},h=on(e,t,i).reduce((u,m)=>Vr(u,l,m.path,a(m,i[m.path])),d);return{[r.argument]:h}}let c={};for(let l of nn(e,t)){let d=i[l.path]??"";if(!d.trim()||l.kind==="switch"&&d!=="true"){if(l.required)throw new Error(`${l.label} is needed.`);continue}c=Vr(c,void 0,l.path,a(l,d))}return c}function Li(s,e){let t=(i,n,a)=>({id:i,...a,method:"",call:r=>({method:String(r.method),arguments:r.arguments??{}}),sections:[{fields:[{path:"method",label:"Method",kind:"choice",choices:()=>Fi(n),required:!0},{path:"arguments",label:"Arguments",hint:"A JSON object, or empty",kind:"json",holds:"object"}]}],reply:r=>r});return[t("read-method",s,{title:"Read with any method",action:"Read",changes:!1}),t("change-method",e,{title:"Change with any method",action:"Send",changes:!0,rereads:!0,question:i=>({question:`Send ${String(i.method)} to the device?`,details:"The device does what the method is for.",confirm:"Confirm method"})})]}var Hr=s=>Object.fromEntries(T(s).filter(e=>typeof e.Name=="string").map(e=>[e.Name,{...typeof e.Min=="number"?{min:e.Min}:{},...typeof e.Max=="number"?{max:e.Max}:{}}])),Fi=s=>$t(s,{}),$t=(s,e)=>s.map(t=>({value:t,label:e[t]??t}));function xt(s,e){return T(e).flatMap(t=>{if(typeof t.Name!="string")return[];let i={path:`${s}.@${t.Name}.Value`,label:t.Name,...t.Default?{hint:`${String(t.Default)} if not set`}:{}};return[t.Type==="bool"?{...i,kind:"choice",choices:()=>[{value:"true",label:"On"},{value:"false",label:"Off"}]}:{...i,kind:"text"}]})}var uc=200,ln={group:"",editing:"",drafts:{},question:null,pending:"",writing:!1,outcomes:{},replies:{},chosen:"",saved:"",following:"",followError:"",log:[]},Ct=(s,e)=>Object.fromEntries(Object.entries(s).filter(([t])=>t!==e)),Ii=class{constructor(e){this.context=e;this.calls=new x;this.sequence=0;this.followed=null;this.told={};this.refresh=async(e,t)=>{let i={};this.told=i,await this.context.read(e,t),this.keep(e,t,i)};this.close=()=>{let{group:e}=this.state;this.context.update(this.discard()),this.focus("interface-details","data-service-group",e)};this.edit=e=>{let{editing:t,drafts:i}=this.state,n=t!==e;this.set({editing:n?e:"",drafts:Ct(Ct(i,t),e),outcomes:{},question:null}),n?P(this.context.host.updateComplete(),()=>this.context.host.root(),"[data-service-form] :is(input, select, textarea)"):this.focus("service-group","data-opens",e)};this.submit=async(e,t,i,{confirmed:n=!1,list:a}={})=>{let r=this.data(e,t.name),c;try{c=jr(t,i,r,this.state.drafts[i.id]??{})}catch(d){this.settle(i.id,d.message,!0);return}let l=i.question?.(c,r);if(l&&!n){this.set({question:{...l,id:i.id}});return}await this.send(e,t.name,{...i.call?.(c,r)??{method:i.method,arguments:c},id:i.id,place:i.id,changes:i.changes,rereads:i.rereads,saves:!!(i.settings&&i.rereads),list:a,done:i.done??(()=>i.changes?"Done.":"")})};this.act=async(e,t,i,n,a=!1)=>{if(n.question&&!a){this.set({question:{...n.question,id:n.id}});return}await this.send(e,t,{id:n.id,place:i.id,button:!0,method:n.method,arguments:n.arguments,changes:!0,rereads:n.rereads,done:()=>n.done})};this.cancelQuestion=()=>this.set({question:null});this.retry=()=>{this.followed&&this.follow(this.followed)}}get state(){return this.context.state.service}set(e){this.context.update({service:{...this.state,...e}})}discard(){return this.calls.cancel(),this.unfollow(),{service:ln}}data(e,t){let i=this.context.views.data(e).interfaceResults?.get(t);return pe(i)?i:{}}open(e,t,i){this.context.update(this.discard()),this.set({group:i.id}),i.follow&&this.follow({serial:e,service:t,as:i.follow})}keep(e,t,i){let{views:n}=this.context,a=n.data(e);if(!a.interfaceResults?.has(t))return;let r={...this.data(e,t),...i};n.setData(e,{...a,interfaceResults:new Map(a.interfaceResults).set(t,r)})}type(e,t,i){this.set({drafts:{...this.state.drafts,[e]:{...this.state.drafts[e],[t]:i}},outcomes:Ct(this.state.outcomes,e),question:null})}settle(e,t,i){this.set({outcomes:{...this.state.outcomes,[e]:{text:t,failed:i}},question:null})}async send(e,t,i){if(this.state.pending)return;let n=this.calls.start();this.set({pending:i.id,writing:i.changes,question:null,outcomes:{},replies:Ct(this.state.replies,i.id),...i.button?{}:{chosen:""}});let a,r;try{a=await(i.changes?wa:ba)(this.context.connection,e,t,i.method,i.arguments)}catch(l){r=l}if(!n()||(r?this.settle(i.place,r.message,!0):i.saves&&i.list?(this.set({editing:"",drafts:Ct(this.state.drafts,i.id)}),this.settle(i.list,i.done(a),!1)):i.saves?(this.close(),this.set({saved:i.done(a)})):(this.settle(i.place,i.done(a),!1),this.set(i.button?{chosen:i.id}:{replies:{...this.state.replies,[i.id]:a}})),i.rereads&&(this.context.views.invalidateResult(e,t),await this.refresh(e,t)),!n()))return;this.set({pending:"",writing:!1});let c=i.list&&!r;this.focus("service-group",c?"data-opens":"data-confirms",i.id,!0)}focus(e,t,i,n=!1){P(this.context.host.updateComplete(),()=>this.context.host.root(),{selector:`axis-dialog.${e} [${t}]`,attribute:t,value:i,fallback:`axis-dialog.${e} axis-button`},{onlyIfLost:n})}follow(e){let{serial:t,service:i,as:n}=e;this.followed=e,this.told={},this.set({following:"connecting",followError:""}),this.context.connection.startEvents(t,{onReady:()=>this.set({following:"live"}),onEvent:a=>{if(pe(a)){if(n==="log")return this.add(a);Object.assign(this.told,a),this.keep(t,i,a)}},onError:a=>this.set({following:"error",followError:a})},i)}connectionChanged(e){!this.followed||this.state.following==="error"||(e?this.follow(this.followed):this.set({following:"connecting"}))}unfollow(){this.followed&&(this.followed=null,this.context.connection.stopEvents())}add(e){let t=typeof e.received_at=="number"?e.received_at:Date.now();this.set({log:[...this.state.log.slice(1-uc),{sequence:this.sequence++,received:t,value:e}]})}};var cn="siren_and_light",pn={pattern:"",intensity:"",duration:"",priority:""},se=s=>!!s&&typeof s=="object"&&!Array.isArray(s),St=s=>typeof s=="number"&&Number.isFinite(s)?s:null,hc=s=>Array.isArray(s)?s.filter(e=>St(e)!==null):[];function dn(s){return se(s)?{possible:hc(s.possible),default:St(s.default)}:{possible:[],default:null}}function Wr(s){if(!se(s)||!se(s.capabilities)||!se(s.profiles)||!Array.isArray(s.status))return null;let{capabilities:e}=s,t=String(e.poe_class??""),i=se(e.patterns)?e.patterns:{},n=(Array.isArray(i.siren)?i.siren:[]).filter(se).filter(c=>typeof c.name=="string").map(c=>{let l=se(c.intensity)?dn(c.intensity[t]):dn(null),d=dn(c.priority);return{name:c.name,intensities:l.possible,defaultIntensity:l.default,priorities:d.possible,defaultPriority:d.default}}),a=Object.entries(s.profiles).filter(([,c])=>se(c)).map(([c,l])=>{let d=l;return{name:c,description:typeof d.description=="string"?d.description:"",functions:se(d.signals)?Object.keys(d.signals):[]}}),r=s.status.filter(se).flatMap(c=>{let l=se(c.signal)?c.signal:{};return typeof c.function!="string"||typeof c.id!="number"&&typeof c.id!="string"||typeof l.pattern!="string"?[]:[{function:c.function,id:c.id,pattern:l.pattern,intensity:St(l.intensity),priority:St(l.priority),durationLeft:St(c.duration_left),profile:typeof c.profile=="string"?c.profile:null}]});return{patterns:n,profiles:a,status:r}}function fc(s){return s.pattern?s.duration.trim()&&!/^\d+$/.test(s.duration.trim())?"Enter the duration as whole seconds, or leave it empty.":{pattern:s.pattern,...s.intensity?{intensity:Number(s.intensity)}:{},...s.duration.trim()?{duration:Number(s.duration.trim())}:{},...s.priority?{priority:Number(s.priority)}:{}}:"Choose a pattern."}var Ti=class{constructor(e){this.context=e;this.start=e=>{let t=fc(this.context.state.sirenDraft);return typeof t=="string"?(this.context.update({sirenMessage:t,sirenFailed:!0}),Promise.resolve()):this.write(e,"Started",()=>Ds(this.context.connection,e,t))};this.startProfile=(e,t)=>this.write(e,`Started profile ${t}`,()=>Ds(this.context.connection,e,{profile:t}));this.stop=(e,t,i)=>this.write(e,i,()=>ga(this.context.connection,e,t))}discard(){return{sirenDraft:pn,sirenMessage:"",sirenFailed:!1}}change(e,t){let i={...this.context.state.sirenDraft,[e]:t};e==="pattern"&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenDraft:i,sirenMessage:"",sirenFailed:!1})}async write(e,t,i){if(!this.context.state.sirenPending){if(this.context.views.resultStatus(e,cn)!=="fresh"){this.context.update({sirenMessage:"Refresh the status before starting or stopping.",sirenFailed:!0});return}this.context.update({sirenPending:!0,sirenMessage:""});try{await i(),this.context.update({sirenMessage:`${t}.`,sirenFailed:!1})}catch(n){this.context.update({sirenMessage:n.message,sirenFailed:!0})}finally{this.context.views.invalidateResult(e,cn),await this.context.read(e,cn),this.context.update({sirenPending:!1})}}}};var un="device_configuration.siren_and_light",Oi={name:"",description:"",resumeOnStartup:!1},kt={profile:"",function:"",pattern:"",intensity:"",priority:""},hn={function:"",pattern:"",intensity:"",priority:"",duration:""},ne=s=>!!s&&typeof s=="object"&&!Array.isArray(s),_e=s=>typeof s=="number"&&Number.isFinite(s)?s:null,Kr=s=>Array.isArray(s)?s.filter(e=>_e(e)!==null):[],ye=s=>typeof s=="string"?s:null,Mi=s=>ne(s)?Object.values(s).filter(ne):[];function mc(s,e){let t=e&&Array.isArray(s.intensities_limited);return{name:s.name,intensities:Kr(t?s.intensities_limited:s.intensities),defaultIntensity:_e(t?s.default_intensity_limited:s.default_intensity),priorities:Kr(s.priorities),defaultPriority:_e(s.default_priority)}}function gc(s){let e=ye(s.id),t=ye(s.pattern);return e===null||t===null?[]:[{id:e,pattern:t,beamShape:ye(s.beam_shape),intensity:_e(s.intensity),priority:_e(s.priority),durationLeft:_e(s.duration_left),profile:ye(s.profile)}]}function Gr(s){let e=ne(s)?s[0]:null;if(!ne(e)||!ne(e.functions)||!ne(e.profiles))return null;let t=Mi(e.functions).filter(a=>typeof a.name=="string").map(a=>{let r=![void 0,null,"FULL"].includes(a.power_mode),c=ne(a.beam_shape)?a.beam_shape:null;return{name:a.name,functionClass:ye(a.function_class)??"",limitedPower:r,healthCheck:a.health_check_supported===!0,beamShape:c?{current:ye(c.default),shapes:Array.isArray(c.shapes)?c.shapes.filter(l=>typeof l=="string"):[]}:null,patterns:Mi(a.patterns).filter(l=>typeof l.name=="string").map(l=>mc(l,r)),tasks:Mi(a.tasks).flatMap(gc)}}),i=Mi(e.profiles).filter(a=>typeof a.name=="string").map(a=>({name:a.name,description:ye(a.description)??"",functions:Object.entries(ne(a.functions)?a.functions:{}).map(([r,c])=>{let l=ne(c)?c:{};return{function:r,pattern:ye(l.pattern)??"",intensity:_e(l.intensity),priority:_e(l.priority),beamShape:ye(l.beam_shape_override)}}),resumeOnStartup:a.resume_on_startup===!0})),n=ne(e.maintenance_mode)?e.maintenance_mode:{};return{functions:t,profiles:i,maintenance:{supported:n.supported===!0,running:n.running===!0}}}function vc(s){if(!s.function||!s.pattern)return"Choose a function and pattern.";let e=s.duration.trim();if(e&&!/^[1-9]\d*$/.test(e))return"Enter the duration as whole seconds, or leave it empty.";let t={...s.intensity?{intensity:Number(s.intensity)}:{},...s.priority?{priority:Number(s.priority)}:{},...e?{duration:{unit:"SECONDS",value:Number(e)}}:{}};return{action:"start-pattern",function:s.function,pattern:s.pattern,...Object.keys(t).length?{settings:t}:{}}}function bc(s){let e=s.name.trim();if(!e)return"Enter a profile name.";let t=s.description.trim();return{action:"add-profile",profile:e,...t?{description:t}:{},resume_on_startup:s.resumeOnStartup}}function wc(s){if(!s.function||!s.pattern)return"Choose a function and pattern.";let e={...s.intensity?{intensity:Number(s.intensity)}:{},...s.priority?{priority:Number(s.priority)}:{}};return{action:"add-profile-function",profile:s.profile,function:s.function,pattern:s.pattern,...Object.keys(e).length?{settings:e}:{}}}function yc(s,e){return ne(e)&&"healthy"in e?e.healthy?`${s}: healthy.`:`${s}: the function reports a problem.`:`${s}.`}var Ni=class{constructor(e){this.context=e;this.addProfile=async e=>{let t=this.context.state.sirenConfigProfileDraft,i=bc(t);if(typeof i=="string"){this.context.update({sirenConfigMessage:i,sirenConfigFailed:!0});return}await this.send(e,i,`Added profile ${t.name.trim()}`),this.context.state.sirenConfigFailed||this.context.update({sirenConfigProfileDraft:Oi})};this.addProfileFunction=async e=>{let t=this.context.state.sirenConfigFunctionDraft,i=wc(t);if(typeof i=="string"){this.context.update({sirenConfigMessage:i,sirenConfigFailed:!0});return}await this.send(e,i,`Added ${t.function} to profile ${t.profile}`),this.context.state.sirenConfigFailed||this.context.update({sirenConfigFunctionDraft:kt})};this.start=e=>{let t=vc(this.context.state.sirenConfigDraft);return typeof t=="string"?(this.context.update({sirenConfigMessage:t,sirenConfigFailed:!0}),Promise.resolve()):this.send(e,t,"Started")};this.send=async(e,t,i)=>{if(!this.context.state.sirenConfigPending){if(this.context.views.resultStatus(e,un)!=="fresh"){this.context.update({sirenConfigMessage:"Refresh the configuration before changing it.",sirenConfigFailed:!0});return}this.context.update({sirenConfigPending:!0,sirenConfigMessage:""});try{let n=await va(this.context.connection,e,t);this.context.update({sirenConfigMessage:yc(i,n),sirenConfigFailed:!1})}catch(n){this.context.update({sirenConfigMessage:n.message,sirenConfigFailed:!0})}finally{this.context.views.invalidateResult(e,un),await this.context.read(e,un),this.context.update({sirenConfigPending:!1,sirenConfigSetting:null,sirenConfigRemoving:null})}}}}discard(){return{sirenConfigDraft:hn,sirenConfigSetting:null,sirenConfigProfileDraft:Oi,sirenConfigFunctionDraft:kt,sirenConfigRemoving:null,sirenConfigMessage:"",sirenConfigFailed:!1}}change(e,t){let i={...this.context.state.sirenConfigDraft,[e]:t};e==="function"&&Object.assign(i,{pattern:""}),(e==="function"||e==="pattern")&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenConfigDraft:i,sirenConfigMessage:"",sirenConfigFailed:!1})}edit(e,t){this.context.update({sirenConfigSetting:{key:e,value:t},sirenConfigMessage:"",sirenConfigFailed:!1})}value(e,t){let i=this.context.state.sirenConfigSetting;return i?.key===e?i.value:t}changeProfile(e,t){this.context.update({sirenConfigProfileDraft:{...this.context.state.sirenConfigProfileDraft,[e]:t},sirenConfigMessage:"",sirenConfigFailed:!1})}openFunctionForm(e){this.context.update({sirenConfigFunctionDraft:{...kt,profile:e},sirenConfigMessage:"",sirenConfigFailed:!1})}changeFunction(e,t){let i={...this.context.state.sirenConfigFunctionDraft,[e]:t};e==="function"&&Object.assign(i,{pattern:""}),(e==="function"||e==="pattern")&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenConfigFunctionDraft:i,sirenConfigMessage:"",sirenConfigFailed:!1})}confirmRemove(e){this.context.update({sirenConfigRemoving:e,sirenConfigMessage:"",sirenConfigFailed:!1})}};var At=[{key:"direction",label:"Direction",options:["input","output"]},{key:"usage",label:"Usage"},{key:"input_name",label:"Input name"},{key:"input_trigger",label:"Input trigger condition",options:["open","closed"]},{key:"output_name",label:"Output name"},{key:"output_active",label:"Active output condition",options:["open","closed"]},{key:"output_button",label:"Output button",options:["none","pulse","actinact"]},{key:"output_delay_time",label:"Output delay (seconds)",integer:!0},{key:"output_mode",label:"Output mode",options:["monostable","bistable"]},{key:"output_pulse_time",label:"Output pulse time",integer:!0}],fn=[{key:"name",label:"Name"},{key:"usage",label:"Usage"},{key:"direction",label:"Direction",options:["input","output"]},{key:"normal_state",label:"Normal circuit state",options:["open","closed"]}];function qi(s){return Object.fromEntries(Object.entries(s.values).filter(([e,t])=>t!==s.previous[e]))}function mn(s){return Object.entries(qi(s)).every(([e,t])=>{let i=(s.managedPrevious?fn:At).find(n=>n.key===e);return!!i&&Object.hasOwn(s.previous,e)&&(s.configurable||e!=="direction"&&(s.managedPrevious||e!=="usage"))&&(!i.options||i.options.includes(t))&&(!("integer"in i)||!i.integer||/^-?\d+$/.test(t))})}var Ui=class{constructor(e){this.context=e;this.portActionRequest=new x}discard(){return this.portActionRequest.cancel(),{portEdit:null,portMessage:""}}edit(e,t,i,n,a){this.context.update({portEdit:{serial:e,id:t,configurable:i,previous:{...n},values:{...n},managedPrevious:a},portMessage:""}),P(this.context.host.updateComplete(),()=>this.context.host.root(),"[data-port-form] :is(select, input)")}cancel(){let e=this.context.state.portEdit?.id;this.context.update({portEdit:null,portMessage:""}),this.focusEdit(e)}focusEdit(e,t=!1){P(this.context.host.updateComplete(),()=>this.context.host.root(),{selector:"[data-port-edit]",attribute:"data-port-edit",value:e},{onlyIfLost:t})}change(e,t){let i=this.context.state.portEdit;i&&this.context.update({portEdit:{...i,values:{...i.values,[e]:t}},portMessage:"",portFailed:!1})}async save(){let e=this.context.state.portEdit;if(!e||this.context.state.portPending)return;let t=qi(e);if(!Object.keys(t).length||!mn(e)){this.context.update({portMessage:"Enter valid port settings.",portFailed:!0});return}let i=e.managedPrevious?"io_port_management":"port_cgi";if(this.context.views.resultStatus(e.serial,i)!=="fresh"){this.context.update({portMessage:"Refresh the port before saving.",portFailed:!0});return}this.context.update({portPending:!0,portMessage:""});try{e.managedPrevious?await Es(this.context.connection,e.serial,e.id,e.managedPrevious,t):await ka(this.context.connection,e.serial,e.id,e.previous,e.configurable,t),this.context.state.portEdit===e&&this.context.update({portEdit:null,portMessage:"Port configuration change accepted.",portFailed:!1})}catch(n){this.context.state.portEdit===e&&this.context.update({portEdit:null,portMessage:n.message,portFailed:!0})}finally{this.context.views.invalidateResult(e.serial,i),await this.context.read(e.serial,i),this.context.update({portPending:!1}),this.focusEdit(e.id,!0)}}async toggle(e,t,i){if(this.context.state.portPending||this.context.state.portEdit||this.context.views.resultStatus(e,"port_cgi")!=="fresh"||this.context.views.data(e).portStates?.[t]!==i)return;let n=this.portActionRequest.start();this.context.update({portPending:!0,portMessage:""});try{await _a(this.context.connection,e,t,i),n()&&this.context.update({portMessage:"Output change accepted.",portFailed:!1})}catch(a){n()&&this.context.update({portMessage:a.message,portFailed:!0})}finally{this.context.views.invalidateResult(e,"port_cgi"),await this.context.read(e,"port_cgi"),this.context.update({portPending:!1})}}async toggleManaged(e,t,i){if(this.context.state.portPending||this.context.state.portEdit||this.context.views.resultStatus(e,"io_port_management")!=="fresh"||i.readonly||i.direction!=="output"||!["open","closed"].includes(i.state)||!["open","closed"].includes(i.normal_state))return;let n=this.portActionRequest.start();this.context.update({portPending:!0,portMessage:""});try{await Es(this.context.connection,e,t,i,{state:i.state==="open"?"closed":"open"}),n()&&this.context.update({portMessage:"Output change accepted.",portFailed:!1})}catch(a){n()&&this.context.update({portMessage:a.message,portFailed:!0})}finally{this.context.views.invalidateResult(e,"io_port_management"),await this.context.read(e,"io_port_management"),this.context.update({portPending:!1})}}};function zi(s){return s==="applications"?"Applications":s==="api_discovery"?"APIs":s==="basic_device_info"?"Health":null}function Pe(s){return s==="mdnssd"?"mDNS-SD":s.split(/[-_.]+/).filter(Boolean).map(e=>e==="and"?e:pi(e)).join(" ")||s}function et(s,e){if(s==="basic_device_info")return{title:"Basic Device Info",description:"Device information",source:"CGI"};if(s==="device_configuration.basic_device_info")return{title:"Basic Device Info configuration",description:"Anonymous access (read-only)",source:"Device Configuration"};if(s==="device_configuration.mdnssd")return{title:"mDNS-SD",source:"Device Configuration"};if(s==="device_configuration.siren_and_light")return{title:"Siren and light configuration",source:"Device Configuration"};if(s==="device_configuration")return{title:"Device Configuration APIs"};if(e||s.startsWith("device_configuration.")){let t=e||s.slice(21);return{title:Pe(t)||s,source:"Device Configuration"}}return{title:s}}function Jr(s){let e=et(s.name,s.configuration_api_id),t=s.configuration_api_id||s.api_id,i=s.api_version?`v${s.api_version}`:"";return[e.description,e.source,[t,i].filter(Boolean).join(" ")].filter(Boolean).join(" \xB7 ")}function Yr(s){let e=et(s.name,s.configuration_api_id),t=s.configuration_api_id||s.api_id,i=s.api_version?`v${s.api_version}`:"",n=t?[t,i].filter(Boolean).join(" "):["No API reported",i].filter(Boolean).join(" \xB7 "),a=s.items===null||s.items===void 0?"items unknown":`${s.items} ${s.items===1?"item":"items"}`,r=s.name==="firmware_management"&&!s.supported?"Legacy upgrades available; modern firmware controls are not advertised.":[e.description,e.source,n,a].filter(Boolean).join(" \xB7 "),c=s.availability==="unknown",l=[];return c&&l.push({state:"unknown",text:s.discovery_error==="authentication"?"Availability unknown; authentication required":s.discovery_error==="permission"?"Availability unknown; discovery permission denied":"Availability unknown"}),l.push(s.initialized?{state:"yes",text:"Initialized"}:{state:"no",text:"Not initialized"},c?{state:"unknown",text:"Advertisement unknown"}:s.listed?{state:"yes",text:"Advertised"}:{state:"no",text:"Not advertised"},s.probe_attempted?s.probe_succeeded?{state:"yes",text:"Probe succeeded"}:{state:"failed",text:"Probe failed"}:{state:"no",text:"Not probed"}),{identity:r,facts:l}}var Vi=class{constructor(e,t,i,n=()=>[]){this.connection=e;this.views=t;this.host=i;this.firmwareMatches=n;this.configurationResourceRequest=new x;this.state={selected:null,detailsOpen:!1,eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,showDiscoveryApis:!0,showConfigurationApis:!0,apiSearch:"",interfaceSearch:"",configurationSearch:"",configurationResource:null,restartConfirming:!1,restartPending:!1,restartMessage:"",restartFailed:!1,mdnsEdit:null,mdnsPending:!1,mdnsMessage:"",mdnsFailed:!1,mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanPending:!1,mdnsScanSerial:null,mdnsScanError:"",mdnsScanResults:null,pirEdit:null,pirPending:!1,pirMessage:"",pirFailed:!1,portEdit:null,portPending:!1,portMessage:"",portFailed:!1,sirenDraft:pn,sirenPending:!1,sirenMessage:"",sirenFailed:!1,sirenConfigDraft:hn,sirenConfigSetting:null,sirenConfigProfileDraft:Oi,sirenConfigFunctionDraft:kt,sirenConfigRemoving:null,sirenConfigPending:!1,sirenConfigMessage:"",sirenConfigFailed:!1,service:ln,firmwarePending:!1,firmwareConfirm:null,firmwareMessage:"",firmwareFailed:!1,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDowngrade:!1,firmwareOptionsOpen:!1};this.openEvent=e=>{this.update({eventTopic:e})};this.closeEvent=()=>{let e=this.state.eventTopic;this.update({eventTopic:null}),P(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-event-topic]",attribute:"data-event-topic",value:e,fallback:"axis-dialog.interface-details axis-button"})};this.openConfigurationApi=e=>{this.configurationResourceRequest.cancel(),this.update({configurationApi:e,configurationResource:null})};this.openConfigurationApiFromPage=e=>{this.openConfigurationApi(e),this.update({configurationApiPage:!0})};this.closeConfigurationApi=()=>{let e=this.state.configurationApi,t=this.state.configurationApiPage;this.configurationResourceRequest.cancel(),this.update({configurationApi:null,configurationApiPage:!1,configurationResource:null}),P(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-configuration-api]",attribute:"data-configuration-api",value:e,fallback:t?".api-source-filters input":"axis-dialog.interface-details axis-button"})};this.show=async(e,t,i=!1)=>{let n=zi(t);if(n){let c=n==="Applications"?this.host.openApplications(e):this.host.showView(e,n,i);return P(this.host.updateComplete(),()=>this.host.root(),".device-dialog .view-tabs axis-button.active"),c}let a=i||this.state.detailsOpen&&this.state.selected===t;this.host.state.selected=e,this.host.state.deviceView=this.host.state.deviceView==="APIs"?"APIs":"Interfaces",this.update({selected:t,detailsOpen:!0});let r=this.readKey(t);if(!(!a&&this.views.pending(e,r))){if(!a&&(this.views.data(e).interfaceResults?.has(t)||this.views.resultRefresh(e,t)?.error)){this.host.state.error="";return}this.host.state.error="",await this.read(e,t)}};this.close=()=>{let e=this.state.selected;this.hide(),P(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-interface]",attribute:"data-interface",value:e})};this.restart=async e=>{if(!(this.state.restartPending||!this.state.restartConfirming)){this.update({restartPending:!0,restartMessage:""}),this.host.state.loading=null;try{await ya(this.connection,e.serial),this.update({restartMessage:"Restart requested.",restartFailed:!1})}catch(t){this.update({restartMessage:t.message,restartFailed:!0})}finally{this.host.invalidate(e.serial),this.update({selected:null,restartConfirming:!1,restartPending:!1})}}};E(this,["state"],()=>i.requestUpdate()),this.mdns=new Di(this),this.pir=new Ei(this),this.ports=new Ui(this),this.siren=new Ti(this),this.sirenConfig=new Ni(this),this.service=new Ii(this),this.firmware=new Pi(this)}update(e){let t={};(e.detailsOpen===!1||"selected"in e&&e.selected!==this.state.selected)&&(this.configurationResourceRequest.cancel(),t={eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,configurationSearch:"",configurationResource:null,...this.mdns.discard(),...this.pir.discard(),...this.ports.discard(),...this.siren.discard(),...this.sirenConfig.discard(),...this.service.discard(),...this.firmware.discard()}),this.state={...this.state,...t,...e},this.host.syncLoading()}readKey(e){return`interface:${e}`}hide(){this.update({detailsOpen:!1})}reset(){this.update({selected:null,detailsOpen:!1,restartConfirming:!1,restartMessage:"",apiSearch:"",interfaceSearch:""})}syncDialog(e){let t=!!(e&&this.state.detailsOpen&&this.state.selected&&(this.host.state.deviceView==="Interfaces"||this.host.state.deviceView==="APIs"));this.host.root().querySelector("axis-dialog.interface-details")?.syncOpen(t),this.host.root().querySelector("axis-dialog.event-instance-details")?.syncOpen(t&&this.state.selected==="event_instances"&&this.state.eventTopic!==null),this.host.root().querySelector("axis-dialog.configuration-api-details")?.syncOpen(!!(e&&this.state.configurationApi!==null&&(t&&this.state.selected==="device_configuration"||this.host.state.deviceView==="APIs"&&this.state.configurationApiPage))),this.host.root().querySelector("axis-dialog.firmware-upgrade")?.syncOpen(t&&this.state.selected==="firmware_management"&&this.state.firmwareUpgradeOpen),this.host.root().querySelector("axis-dialog.service-group")?.syncOpen(t&&this.state.service.group!=="")}refreshConfigurationCatalog(e){return this.read(e,"device_configuration")}async readConfigurationResource(e,t,i,n){let a=this.configurationResourceRequest.start();this.update({configurationResource:{kind:n,pending:!0}});try{let r=await fa(this.connection,e,t,i,n);a()&&this.update({configurationResource:{kind:n,pending:!1,result:r}})}catch(r){a()&&this.update({configurationResource:{kind:n,pending:!1,error:r.message}})}}async read(e,t){let i,n="";await this.views.read(e,this.readKey(t),async()=>{let a=t==="firmware_management"?await $a(this.connection,e):await ua(this.connection,e,t);if(t==="port_cgi"&&a!==null&&typeof a=="object"&&!Array.isArray(a)&&Object.values(a).some(r=>r!==null&&typeof r=="object"&&"direction"in r&&r.direction==="output"))try{let r=await Aa(this.connection,e);if(r===null||typeof r!="object"||Array.isArray(r)||Object.values(r).some(c=>typeof c!="boolean"))throw new Error("Invalid output state response.");i=r}catch(r){n=r.message}else t==="port_cgi"&&(i={});return a},a=>{let r=new Map(this.views.data(e).interfaceResults);r.set(t,a),this.views.setData(e,{...this.views.data(e),interfaceResults:r,...t==="port_cgi"?{portStates:i,portStateError:n}:{}})},()=>this.host.exists(e))}};function G(s){let e=s.indexOf("tnsaxis:"),t=s.indexOf("tns1:"),i=r=>r.replace(/\b(?:tnsaxis|tns1):/g,"").replace(/([A-Z]+)([A-Z][a-z])/g,"$1 $2").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/\//g," ").replace(/\s+/g," ").trim(),n=i(e>=0?s.slice(e+8):t>=0?s.slice(t+5):s),a=e>=0&&t>=0?i(s.slice(t+5,e>t?e:void 0)):"";return{title:n||s,subtitle:a}}function Qr(s,e,t,i,n,a){if(!s||typeof s!="object"||Array.isArray(s))return o`<pre>${JSON.stringify(s,null,2)}</pre>`;let r=Object.entries(s);if(!r.length)return o`<p>No event instances reported.</p>`;let c=r.filter(([l,d])=>{let{title:h,subtitle:u}=G(l);return ie(n,l,h,u,Xr(d))});return o`
    <p>Select a topic to see its event definition.</p>
    ${de({label:"Search events",value:n,onSearch:a})}
    ${c.length===0?o`<p>No matching event topics.</p>`:p}
    <axis-button-list
      .eventContext=${i}
      .label=${"Event topics"}
      .items=${I(c,([l])=>G(l).title).map(([l,d])=>{let{title:h,subtitle:u}=G(l),m=Xr(d);return o`<li>
          <axis-button
            data-event-topic=${l}
            .pressed=${t===l}
            @click=${()=>e(l)}
            ><span class="row-text">
              <span>${h}</span>
              ${u?o`<span class="meta">${u}</span>`:p}
              ${m?o`<span class="meta">${m}</span>`:p}
            </span></axis-button
          >
        </li>`})}
    ></axis-button-list>
  `}function _t(s){return!!s&&typeof s=="object"&&!Array.isArray(s)&&"api_id"in s&&typeof s.api_id=="string"&&"major_version"in s&&typeof s.major_version=="string"}function eo(s,e,t,i,n,a){let r=s&&typeof s=="object"&&!Array.isArray(s)?s:null,c=r?Object.entries(r):[],l=c.flatMap(([h,u])=>_t(u)?[{id:h,api:u}]:[]),d=l.filter(({api:h})=>ie(t,h.api_id,Pe(h.api_id),h.major_version,h.version,h.state));return o`
    <p>Select an API to see its discovery details.</p>
    ${l.length?de({label:"Search APIs",value:t,onSearch:n}):p}
    ${!r||l.length!==c.length?o`<p>
            Some API data could not be displayed; inspect the raw data.
          </p>`:p}
    ${r&&!c.length?o`<p>No Device Configuration APIs reported.</p>`:p}
    ${l.length&&!d.length?o`<p>No matching APIs.</p>`:p}
    ${d.length?o`<axis-button-list
            .eventContext=${a}
            .label=${"Device Configuration APIs"}
            .items=${I(d,({api:h})=>Pe(h.api_id)).map(({id:h,api:u})=>o`<li>
                  <axis-button
                    data-configuration-api=${h}
                    .pressed=${e===h}
                    @click=${()=>i(h)}
                  >
                    <span class="row-text">
                      <span>${Pe(u.api_id)}</span>
                      <span class="meta">
                        ${u.major_version}${typeof u.version=="string"&&u.version?` \xB7 ${u.version}`:""}${typeof u.state=="string"&&u.state?` \xB7 ${u.state}`:""}
                      </span>
                    </span>
                  </axis-button>
                </li>`)}
          ></axis-button-list>`:p}
    <details>
      <summary>Raw data</summary>
      <p>Raw library result; sensitive fields may be omitted.</p>
      <pre>${JSON.stringify(s,null,2)}</pre>
    </details>
  `}function to(s,e,t,i){let n=[["API ID","api_id"],["Major version","major_version"],["Version","version"],["State","state"],["REST API","rest_api","rest_api"],["Documentation","doc","doc"],["Model","model","model"],["OpenAPI","rest_openapi","rest_openapi"]];return o`
    <p>
      Discovery details from the last catalog read. Fetching checks the device's
      current advertised paths.
    </p>
    <dl>
      ${n.map(([a,r,c])=>o`<dt>${a}</dt>
            <dd>
              ${typeof s[r]=="string"&&s[r]?s[r]:"Not reported"}
              ${c&&typeof s[r]=="string"&&s[r]?o`<div>
                      <axis-button
                        ?disabled=${!e}
                        .busy=${t?.pending&&t.kind===c}
                        @click=${()=>i(c)}
                        >Fetch ${a}</axis-button
                      >
                    </div>`:p}
            </dd>`)}
    </dl>
    ${t?o`<section aria-label="Fetched resource">
            <h3>${n.find(([,,a])=>a===t.kind)?.[0]}</h3>
            ${t.pending?v("status","Reading from device\u2026"):t.error?v("error",t.error):o`
                      ${t.kind==="rest_api"?o`<p>
                              Last fetched REST data; sensitive fields may be
                              omitted.
                            </p>`:p}
                      <pre>
${typeof t.result=="string"?t.result:JSON.stringify(t.result,null,2)}</pre>
                    `}
          </section>`:p}
    <details>
      <summary>Raw data</summary>
      <p>Raw library result; sensitive fields may be omitted.</p>
      <pre>${JSON.stringify(s,null,2)}</pre>
    </details>
  `}function Xr(s){return s&&typeof s=="object"&&"name"in s&&typeof s.name=="string"?s.name:""}function $c(s,e){let t=s&&typeof s=="object"?s[e]:"";return typeof t=="string"?t:""}function Zr(s,e){return e==null?o`<section>
      <h3>${s}</h3>
      <p>Not reported.</p>
    </section>`:typeof e!="object"||!("items"in e)||!Array.isArray(e.items)?o`<section>
      <h3>${s}</h3>
      <p>Unexpected format; see Raw data.</p>
    </section>`:e.items.length?o`
    <section>
      <h3>${s}</h3>
      <ul class="group-list" role="list" aria-label=${s}>
        ${e.items.map(t=>{if(!t||typeof t!="object"||Array.isArray(t))return o`<li class="group">
              Unexpected item format; see Raw data.
            </li>`;let i=Object.fromEntries(Object.entries(t)),n=r=>typeof r=="string"&&r?r:"Not reported",a=i.values;return o`<li class="group">
            <h4>${n(i.nice_name||i.name)}</h4>
            <dl>
              <dt>Name</dt>
              <dd>${n(i.name)}</dd>
              <dt>Type</dt>
              <dd>${n(i.value_type)}</dd>
              <dt>Values</dt>
              <dd>
                ${Array.isArray(a)&&a.every(r=>typeof r=="string")?a.length?o`<ul>
                          ${a.map(r=>o`<li>${S(r,$c(i.value_names,r))}</li>`)}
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
      <h3>${s}</h3>
      <p>None reported.</p>
    </section>`}function io(s){if(!s||typeof s!="object"||Array.isArray(s))return o`<pre>${JSON.stringify(s,null,2)}</pre>`;let e=Object.fromEntries(Object.entries(s)),t=n=>typeof n=="string"&&n?n:"Not reported",i=n=>typeof n=="boolean"?n?"Yes":"No":"Not reported";return o`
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
    ${Zr("Sources",e.source)}
    ${Zr("Data",e.data)}
    <details>
      <summary>Raw data</summary>
      <pre>${JSON.stringify(s,null,2)}</pre>
    </details>
  `}function so(s){if(!s||typeof s!="object"||Array.isArray(s))return o`<pre>${JSON.stringify(s,null,2)}</pre>`;let e=Object.entries(s);if(e.some(([a,r])=>{let c=a.startsWith("Sensor.");if(!c&&!/^(Heater|Fan)\./.test(a)||!r||typeof r!="object"||Array.isArray(r))return!0;let l=c?{id:"string",name:"string",celsius:"number",fahrenheit:"number"}:{id:"string",status:"string",status_raw:"string",intensity:"number",time_until_stop:"number"};return Object.entries(r).some(([d,h])=>!Object.hasOwn(l,d)||h!==null&&typeof h!==l[d])}))return o`<pre>${JSON.stringify(s,null,2)}</pre>`;if(!e.length)return o`<p>No temperature devices reported.</p>`;let t=[["Sensor","Sensors"],["Heater","Heaters"],["Fan","Fans"]],i=a=>typeof a=="string"&&a?a:"Not reported",n=(a,r)=>typeof a=="number"&&Number.isFinite(a)?`${a} ${r}`:"Not reported";return o`${t.map(([a,r])=>{let c=I(e.filter(([l])=>l.startsWith(`${a}.`)),([l,d])=>a==="Sensor"&&d&&typeof d=="object"&&"name"in d&&typeof d.name=="string"&&d.name?d.name:l);return c.length?o`
      <section>
        <h3>${r}</h3>
        <ul class="group-list" role="list" aria-label=${r}>
          ${c.map(([l,d])=>{let h=d;return o`<li class="group">
              <h4>
                ${a==="Sensor"&&h.name?i(h.name):l}
              </h4>
              <dl>
                ${a==="Sensor"?o`
                        <dt>ID</dt>
                        <dd>${l}</dd>
                        <dt>Celsius</dt>
                        <dd>${n(h.celsius,"\xB0C")}</dd>
                        <dt>Fahrenheit</dt>
                        <dd>${n(h.fahrenheit,"\xB0F")}</dd>
                      `:o`
                        <dt>Status</dt>
                        <dd>${i(h.status_raw||h.status)}</dd>
                        <dt>Time until stop after manual activation</dt>
                        <dd>${n(h.time_until_stop,"seconds")}</dd>
                      `}
              </dl>
            </li>`})}
        </ul>
      </section>
    `:p})}`}function no(s){try{let e=new URL(s);if((e.protocol==="https:"||e.protocol==="http:")&&!e.username&&!e.password)return e}catch{return null}return null}function ae(s,e){return v(e?"error":"status",s)}function tt(s){return o`<div
    class="group split drop"
    role="region"
    aria-label=${s.label}
    ?data-dragging=${s.dragging}
    ?data-selected=${s.selected}
    @dragover=${e=>{e.preventDefault(),!(s.disabled||!e.dataTransfer?.types.includes("Files"))&&(e.dataTransfer.dropEffect="copy",s.onDragging(!0))}}
    @dragleave=${e=>{let t=e.currentTarget;(!(e.relatedTarget instanceof Node)||!t.contains(e.relatedTarget))&&s.onDragging(!1)}}
    @drop=${e=>{e.preventDefault(),s.onDragging(!1),!s.disabled&&(e.dataTransfer?.files.length?s.onFiles(e.dataTransfer.files):s.onOther())}}
  >
    <span class="row-text">
      <span>${s.title}</span>
      <span class="meta">${s.hint}</span>
    </span>
    <axis-button
      class="choose-file"
      ?disabled=${s.disabled}
      @click=${e=>e.currentTarget.closest(".drop")?.querySelector("input")?.click()}
      >Choose file</axis-button
    >
    <input
      type="file"
      accept=${s.accept}
      hidden
      ?disabled=${s.disabled}
      @change=${e=>{let t=e.currentTarget;s.onFiles(t.files),t.value=""}}
    />
  </div>`}var Bi=class{constructor(e,t,i){this.applications=e;this.host=t;this.candidates=i}render(e,t){let i=new Map;for(let a of this.applications.installation.candidates??[]){let r=a.package.name,c=i.get(r);c?c.push(a):i.set(r,[a])}let n=I([...i.entries()],([,a])=>a[0].package.friendly_name||a[0].package.name);return o`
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
          ${v("status",this.applications.installation.candidatesLoading&&"Checking server packages\u2026")}
          ${v("error",this.applications.installation.candidatesError)}
          ${this.applications.installation.candidates?.length===0?o`<p>No new applications found in the server catalog.</p>`:p}
          <axis-button-list
            .eventContext=${this.host.eventContext}
            .label=${"Suggested applications"}
            .items=${(this.applications.installation.appsExpanded?n:n.slice(0,5)).map(([a,r])=>{let c=r[0],l=c.package.friendly_name||a,d=l===a?a:`${l} (${a})`;return o`
                <li class="stack">
                  <axis-button
                    ?disabled=${!t||this.applications.applicationPending}
                    .expanded=${this.applications.installation.expandedApp===a}
                    @click=${()=>{this.applications.installation.expandedApp=this.applications.installation.expandedApp===a?"":a,this.applications.installation.candidatesExpanded=!1}}
                  >
                    <span class="row-text">
                      <span>${d}</span>
                      <span class="meta">
                        ${S(c.package.vendor||"Unknown vendor",`Version ${c.package.version||"unknown"}`,`Signature ${le(c.package.signature)}`)}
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
                          aria-label=${`Versions of ${d}`}
                        >
                          <p>Choose a version of ${l}</p>
                          ${this.candidates.renderAcapCandidates(r,this.applications.installation.candidatesExpanded,!t||this.applications.applicationPending,"install",h=>{this.applications.installation.detail=h},()=>this.applications.installation.candidatesExpanded=!this.applications.installation.candidatesExpanded,this.applications.installation.candidate)}
                        </section>`:p}
                </li>
              `})}
          ></axis-button-list>
          ${n.length>5?o`
                  <div class="actions">
                    <axis-button
                      ?disabled=${!t||this.applications.applicationPending}
                      .expanded=${this.applications.installation.appsExpanded}
                      @click=${()=>this.applications.installation.appsExpanded=!this.applications.installation.appsExpanded}
                      >${this.applications.installation.appsExpanded?"Show fewer applications":`Show ${n.length-5} more ${n.length===6?"application":"applications"}`}</axis-button
                    >
                  </div>
                `:p}
          <h3>Choose a package file</h3>
          ${tt({label:"Application package drop area",title:this.applications.installation.file?.name??"Upload an .eap file",hint:"Drop a file here or choose one \xB7 up to 1 GiB",accept:".eap",disabled:!t||this.applications.applicationPending,dragging:this.applications.installation.dragging,selected:this.applications.installation.file!==null,onDragging:a=>{this.applications.installation.dragging=a},onFiles:a=>this.applications.installation.selectFile(a),onOther:()=>{this.applications.installation.file=null,this.applications.installation.candidate=null,this.applications.installation.error="Drop one application package."}})}
          <section
            class="group installation-selection"
            aria-label="Selected application"
            tabindex="-1"
          >
            <h3>Selected application</h3>
            ${this.applications.installation.candidate||this.applications.installation.file?o`
                    <p>New applications are not started automatically.</p>
                    ${this.applications.installation.file?o`<p>A matching application may be upgraded or downgraded. If an upgrade fails or is interrupted, both versions may be removed. A running application restarts after an upgrade.</p>`:p}
                  `:p}
            ${v("status",this.applications.installation.candidate?o`<strong>Selected server package:</strong>
                    ${this.applications.installation.candidate.package.friendly_name||this.applications.installation.candidate.package.name},
                    ${this.applications.installation.candidate.package.version||"unknown version"}
                    (${this.applications.installation.candidate.package.filename})`:this.applications.installation.file?o`<strong>Selected:</strong>
                      ${this.applications.installation.file.name}`:"No application package selected.")}
            ${this.applications.installation.candidate||this.applications.installation.file?o`
                    <p>
                      Source:
                      ${this.applications.installation.candidate?"Server catalog":"Uploaded file"}
                    </p>
                    ${this.applications.installation.file?o`<p>Package metadata and compatibility have not been checked locally. The device validates the uploaded package.</p>`:p}
                    <div class="actions">
                      <axis-button
                        ?disabled=${!t||this.applications.applicationPending}
                        @click=${()=>{let a=this.applications.installation.candidate?.package.filename;this.applications.installation.candidate=null,this.applications.installation.file=null,this.applications.installation.error="",P(this.host.updateComplete(),()=>this.host.root(),{selector:".installation-dialog axis-button[data-package-file]",attribute:"data-package-file",value:a,fallback:".installation-dialog .choose-file"})}}
                        >Change selection</axis-button
                      >
                    </div>
                  `:p}
            ${this.applications.installation.candidate?o`
                    <p>
                      Signature:
                      ${le(this.applications.installation.candidate.package.signature)}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${this.candidates.renderAcapFindings(this.applications.installation.candidate)}
                    ${this.applications.installation.candidate.warnings.length?o`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:p}
                  `:p}
          </section>
          ${v("error",this.applications.installation.error)}
          ${v("status",this.applications.applicationPending&&"Uploading and installing application\u2026")}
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
      .subheading=${S("Package",i?.version&&`version ${i.version}`)}
      @axis-close=${this.closeInstallDetail.bind(this)}
      @axis-cancel=${n=>this.closeInstallDetail(n.detail)}
      .content=${t&&i?o`
              ${this.candidates.renderPackageDetails(t)}
              <div class="actions">
                <axis-button
                  variant="brand"
                  ?disabled=${!e||this.applications.applicationPending||!this.applications.installation.candidates?.includes(t)}
                  @click=${()=>{this.applications.installation.candidate=t,this.applications.installation.file=null,this.applications.installation.error="",this.applications.installation.detail=null,P(this.host.updateComplete(),()=>this.host.root(),".installation-selection")}}
                  >Select package</axis-button
                >
              </div>
            `:p}
    ></axis-dialog>`}};var ji=class{constructor(e,t){this.applications=e;this.host=t}render(e,t){let i=this.applications.applications?.find(n=>n.name===this.applications.license.appName);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"license-dialog"}
        .heading=${"Manage licenses"}
        .closeDisabled=${this.applications.applicationPending}
        .preventDrops=${!0}
        @axis-close=${this.applications.license.close.bind(this.applications.license)}
        @axis-cancel=${n=>this.applications.license.close(n.detail)}
        .content=${o`
          <p>
            Choose an application and a license file up to 1 MiB. Administrator
            credentials are required. Uploading a license may replace an
            existing key.
          </p>
          <label>
            Application
            ${F({value:this.applications.license.appName,placeholder:"Select an application",options:(this.applications.applications??[]).map(n=>({value:n.name,label:`${n.nice_name||n.name} (${n.name})`})),disabled:!t||this.applications.applicationPending,onChange:n=>{this.applications.license.appName=n,this.applications.license.selection=null}})}
          </label>
          ${i?o`<p>License status: ${i.license_status}</p>`:p}
          ${i&&(i.license_status==="Valid"||i.license_status==="Invalid")?o`<div class="actions">
                    <axis-button
                      data-confirms="license"
                      variant="danger"
                      ?disabled=${!t||this.applications.applicationPending||this.applications.license.selection===i}
                      @click=${()=>this.applications.license.selection=i}
                      >Remove license</axis-button
                    >
                  </div>
                  ${this.applications.license.selection===i?M({id:"license",question:`Remove the license for ${i.nice_name||i.name}?`,confirm:"Confirm license removal",variant:"danger",busy:this.applications.applicationPending,disabled:!t,onConfirm:()=>{this.applications.license.apply(e)},onCancel:()=>this.applications.license.selection=null}):p}`:p}
          ${tt({label:"License file drop area",title:this.applications.license.file?.name??"Upload an .xml file",hint:"Drop a file here or choose one \xB7 up to 1 MiB",accept:".xml",disabled:!t||this.applications.applicationPending||this.applications.license.selection!==null,dragging:this.applications.license.dragging,selected:this.applications.license.file!==null,onDragging:n=>{this.applications.license.dragging=n},onFiles:n=>this.applications.license.selectFile(n),onOther:()=>{this.applications.license.file=null,this.applications.license.error="Drop one license file."}})}
          ${v("error",this.applications.license.error)}
          ${v("status",this.applications.applicationPending&&(this.applications.license.selection?"Removing license\u2026":"Uploading license file\u2026"))}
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
    `}};var Hi=class{constructor(e,t,i){this.applications=e;this.host=t;this.candidates=i}render(e,t){let i=this.applications.updates.app,n=this.applications.updates.confirmation,a=this.applications.updates.recovery,r=this.applications.applicationUpdates.find(c=>c.name===i?.name&&c.version===i.version&&c.status===i.status);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"update-dialog"}
        .heading=${"Application versions"}
        .subheading=${S(i?.nice_name||i?.name,i?.version&&`installed ${i.version}`)}
        .closeDisabled=${this.applications.applicationPending}
        @axis-close=${this.applications.updates.close.bind(this.applications.updates)}
        @axis-cancel=${c=>this.applications.updates.close(c.detail)}
        .content=${o`
          ${a?o`
                  ${v("error",a.message)}
                  <p>
                    Package: ${a.candidate.package.filename}
                    (${a.candidate.package.version||"unknown version"})
                  </p>
                  ${a.status==="checking"?v("status","Checking installed applications\u2026"):a.status==="unavailable"?H({error:`Could not check installed applications${a.refreshError?`: ${a.refreshError}`:"."}`,retry:"Check applications",disabled:!t||this.applications.applicationPending,onRetry:()=>{this.applications.updates.refreshRecovery(e.serial)}}):a.status==="changed"?v("error","The application changed. Close this dialog and review its current state before continuing."):a.status==="missing"?o`<p>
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
                          ${a.confirming?M({id:"replacement",question:a.status==="installed"?`Remove ${a.app.nice_name||a.app.name} ${a.app.version||"unknown version"} and install ${a.candidate.package.version||"unknown version"}?`:`Install ${a.candidate.package.version||"unknown version"}?`,details:o`<p>
                                      ${a.status==="installed"?"Removal deletes the application's data and settings. The new installation may fail.":"The device will make the final compatibility and signature checks."}
                                    </p>
                                    ${this.candidates.renderAcapFindings({...a.candidate,...a.candidate.replacement})}`,confirm:`Confirm ${a.status==="installed"?"remove and install":"install"}`,variant:a.status==="installed"?"danger":"brand",busy:this.applications.applicationPending,disabled:!t,onConfirm:()=>{this.applications.updates.applyReplacement(e)},onCancel:()=>this.applications.updates.recovery={...a,confirming:!1}}):p}`:p}
                `:n&&i?o`
                    ${this.candidates.renderPackageDetails(n.candidate)}
                    <p>
                      Change ${i.nice_name||i.name} from
                      ${i.version||"unknown version"} to
                      ${n.candidate.package.version||"unknown version"}
                      using ${n.candidate.package.filename}? An
                      interrupted or failed upgrade can remove both versions.
                      Signature status:
                      ${le(n.candidate.package.signature)}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${n.candidate.warnings.length?o`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:p}
                    <div class="actions">
                      <axis-button
                        variant="brand"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!t||this.applications.applicationPending||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                        @click=${()=>this.applications.updates.apply(e)}
                        >Confirm
                        ${n.candidate.downgrade?"downgrade":"update"}</axis-button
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
    `}};var Wi=class{constructor(e,t){this.applications=e;this.host=t;this.candidates=new vi(t),this.installation=new Bi(e,t,this.candidates),this.updates=new Hi(e,t,this.candidates),this.license=new ji(e,t)}syncDialogs(){let e=this.host.root(),t=(i,n)=>{let a=e.querySelector(i);a&&(n&&!a.open?a.showModal():!n&&a.open&&a.close())};t(".installation-dialog",this.applications.installation.open),e.querySelector("axis-dialog.package-detail")?.syncOpen(!!(this.applications.installation.detail&&this.applications.installation.open)),t(".application-dialog",this.applications.selectedApplication!==null),t(".update-dialog",this.applications.updates.app!==null),t(".license-dialog",this.applications.license.open)}renderDialogs(e,t){return o`
      ${this.installation.render(e,t)}
      ${this.installation.renderDetail(t)}
      ${this.renderApplicationDialog(e,t)}
      ${this.updates.render(e,t)}
      ${this.license.render(e,t)}
    `}applicationUrl(e,t){let i=t.configuration_page;if(!i||i.includes("\\")||!/^\/?local\//.test(i))return null;try{let n=e.port?`:${e.port}`:"",a=new URL(`${e.web_proto}://${e.host}${n}`);if(a.protocol!=="http:"&&a.protocol!=="https:"||a.username||a.password)return null;let r=new URL(i.startsWith("/")?i:`/${i}`,a);return r.origin===a.origin&&r.pathname.startsWith("/local/")?r.href:null}catch{return null}}renderApplications(e,t){let i=this.applications.summary(e.serial),n=this.applications.savedUpdates(e.serial);if(this.applications.applicationSupported===!1||this.applications.applicationSupported===null&&this.applications.applications===null&&this.applications.applicationPolicy===null&&i===void 0)return o`<axis-card>
        <h3>Installed applications</h3>
        ${this.applications.applicationSupportError?v("error",this.applications.applicationSupportError):this.applications.applicationSupported===!1?o`<p>Applications are not supported by this device.</p>`:v("status","Checking application support\u2026")}
        ${this.applications.applicationSupportError||this.applications.applicationSupported===!1?o`<axis-button
                ?disabled=${!t||this.applications.applicationSupportPending!==null}
                @click=${()=>this.applications.openApplications(e.serial,!0)}
                >Retry support check</axis-button
              >`:p}
      </axis-card>`;let a=!t||this.applications.applicationsStale||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.policyConfirmation!==null||this.applications.applicationConfirmation!==null||this.applications.updates.app!==null||this.applications.updates.confirmation!==null||this.applications.license.selection!==null||this.applications.installation.open||this.applications.license.open||this.applications.applicationSupported!==!0,r=this.applications.applicationResult,c=r&&this.applications.applications?.find(d=>d.name===r.name&&d.version===r.version&&d.vendor===r.vendor&&d.status==="Stopped"),l=this.applications.applications?I(this.applications.applications,d=>d.nice_name||d.name).map(d=>{let u=this.applications.applicationUpdates.find(g=>g.name===d.name&&g.version===d.version&&g.status===d.status)?.candidates.find(g=>!g.downgrade&&g.warnings.length===0),m=u?.findings.some(g=>g.kind==="not_checked"),f=n?.find(g=>g.name===d.name&&g.version===d.version&&g.status===d.status);return o`
            <li>
              <axis-button
                data-application=${d.name}
                ?disabled=${a}
                @click=${()=>{this.applications.applicationMessage="",this.applications.selectedApplication=d}}
              >
                <span class="row-text">
                  <span>${d.nice_name||d.name}</span>
                  <span class="meta">
                    ${S(d.status||"Status unknown",`Version ${d.version||"unknown"}`,`Signature ${(d.signature_status||"unknown").toLowerCase()}`)}
                  </span>
                  ${u?o`<span
                          class="meta ${m?"warning":"success"}"
                          >${m?"Update candidate":"Update available"}:
                          ${u.package.version}${m?" \xB7 verification incomplete":""}</span
                        >`:f?.candidate_versions.length?o`<span class="meta warning"
                            >Saved update candidates:
                            ${f.candidate_versions.join(", ")} ·
                            refresh to review</span
                          >`:p}
                </span>
              </axis-button>
            </li>
          `}):I(i??[],d=>d.nice_name||d.name).map(d=>{let h=n?.find(u=>u.name===d.name&&u.version===d.version&&u.status===d.status);return o`
            <li>
              <axis-button disabled>
                <span class="row-text">
                  <span>${d.nice_name||d.name}</span>
                  <span class="meta">
                    ${S(d.status||"Status unknown",`Version ${d.version||"unknown"}`,`Signature ${(d.signature_status||"unknown").toLowerCase()}`)}
                  </span>
                  ${h?.candidate_versions.length?o`<span class="meta warning"
                          >Saved update candidates:
                          ${h.candidate_versions.join(", ")} · refresh to
                          review</span
                        >`:p}
                </span>
              </axis-button>
            </li>
          `});return o`
      <axis-card>
        ${this.applications.applicationSupported!==!0?o`${this.applications.applicationSupportError?v("error",this.applications.applicationSupportError):v("status","Application support must be checked before making changes.")}
                <div class="actions">
                  <axis-button
                    ?disabled=${!t||this.applications.applicationSupportPending!==null}
                    @click=${()=>this.applications.openApplications(e.serial,!0)}
                    >Retry support check</axis-button
                  >
                </div>`:p}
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
        ${!this.applications.applications&&i!==void 0?v("status",i?.length?"Saved application summary. Details and actions require a live refresh.":"Saved summary reports no installed applications. Refresh to confirm current state."):p}
        <div class="stack">
          <label>
            <input
              type="checkbox"
              role="switch"
              data-confirms="policy"
              .checked=${this.applications.applicationPolicy===!0}
              ?disabled=${a||this.applications.applicationPolicy===null||this.applications.applicationPolicyStale}
              @change=${d=>{let h=d.currentTarget;h.checked=this.applications.applicationPolicy===!0,this.applications.policyConfirmation=this.applications.applicationPolicy}}
            />
            Allow unsigned applications (AllowUnsigned)
          </label>
          ${this.applications.policyConfirmation!==null?M({id:"policy",question:this.applications.policyConfirmation?"Disallow unsigned applications on this device?":"Allow unsigned applications on this device?",details:this.applications.policyConfirmation?p:o`<p>This weakens application security.</p>`,confirm:"Confirm policy change",variant:this.applications.policyConfirmation?"brand":"danger",disabled:!t||this.applications.applicationsStale||this.applications.applicationPending||this.applications.applicationPolicy===null||this.applications.applicationPolicyStale,onConfirm:()=>{this.applications.applyPolicy(e)},onCancel:()=>this.applications.policyConfirmation=null}):p}
          ${this.applications.applicationPolicy===null||this.applications.applicationPolicyStale?o`${v(this.applications.applicationPolicyError?"error":"status",`Policy: ${this.applications.applicationPolicyError||"Refresh required."}`)}
                  <div class="actions">
                    <axis-button
                      ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationPending||this.applications.installation.open||this.applications.license.open}
                      @click=${()=>this.applications.loadApplicationInfo(e.serial)}
                      >Refresh application information</axis-button
                    >
                  </div>`:p}
        </div>
        ${this.applications.applicationMessage?o`${v(this.applications.applicationFailed||this.applications.applicationListError?"error":"status",o`${this.applications.applicationMessage}
                ${this.applications.applicationListError?`Refresh failed: ${this.applications.applicationListError}`:p}`)}
              ${!this.applications.applicationFailed&&c?o`<div class="actions">
                      <axis-button
                        .busy=${this.applications.applicationPending}
                        ?disabled=${a}
                        @click=${()=>{this.applications.selectedApplication=c,this.applications.applyApplicationAction(e,{app:c,action:"start"})}}
                        >Start ${c.nice_name||c.name}</axis-button
                      >
                    </div>`:p}`:p}
        ${this.applications.applicationsStale||this.applications.applicationListError||this.applications.applicationFailed?o`${this.applications.applicationListError&&!this.applications.applicationMessage?v("error",this.applications.applicationListError):p}
                ${v("status",this.applications.applicationsStale&&"Application list may be out of date.")}
                <div class="actions">
                  <axis-button
                    ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updates.app!==null}
                    @click=${()=>this.applications.loadApplications(e.serial)}
                    >Refresh applications</axis-button
                  >
                </div>`:p}
        ${this.applications.applications?.length===0?o`<p>No applications installed.</p>`:p}
        ${this.applications.applicationUpdatesError||this.applications.applicationUpdatesStale?o`${this.applications.applicationUpdatesError?v("error",`Update check failed: ${this.applications.applicationUpdatesError}`):v("status","Update information may be out of date.")}
                <div class="actions">
                  <axis-button
                    ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationUpdatesLoading||this.applications.applicationPending}
                    @click=${()=>this.applications.loadAcapUpdates(e.serial)}
                    >Retry update check</axis-button
                  >
                </div>`:p}
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Applications"}
          .items=${l}
        ></axis-button-list>
      </axis-card>
    `}closeApplicationDialog(e){if(e?.preventDefault(),e?.stopPropagation(),this.applications.applicationPending)return;let t=this.applications.selectedApplication?.name;this.applications.selectedApplication=null,this.applications.applicationConfirmation=null,P(this.host.updateComplete(),()=>this.host.root(),{selector:"[data-application]",attribute:"data-application",value:t})}renderApplicationDialog(e,t){let i=this.applications.selectedApplication,n=this.applications.applicationConfirmation,a=i&&n?.app===i?n:null,r=this.applications.applicationUpdates.find(h=>h.name===i?.name&&h.version===i.version&&h.status===i.status),c=!t||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.updates.app!==null,l=i?this.applicationUrl(e,i):null,d=i?.status==="Running"&&!c;return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"application-dialog"}
        .heading=${i?.nice_name||i?.name||""}
        .closeDisabled=${this.applications.applicationPending}
        .covered=${this.applications.updates.app!==null}
        @axis-close=${this.closeApplicationDialog.bind(this)}
        @axis-cancel=${h=>this.closeApplicationDialog(h.detail)}
        .content=${o`
          ${i?o`
                  <p
                    class="badge"
                    data-kind=${i.status==="Running"?"success":"warning"}
                  >
                    ${i.status}
                  </p>
                  ${this.applications.applicationMessage?o`${ae(this.applications.applicationMessage,this.applications.applicationFailed)}`:p}
                  ${this.applications.applicationsStale?o`${v("status","Application details may be out of date.")}
                          <div class="actions">
                            <axis-button
                              ?disabled=${!t||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updates.app!==null}
                              @click=${()=>this.applications.loadApplications(e.serial)}
                              >Refresh applications</axis-button
                            >
                          </div>`:p}
                  ${v("error",this.applications.applicationSupportError?`${this.applications.applicationSupportError} Close this dialog to retry the support check.`:this.applications.applicationSupported===!1&&"Applications are not supported by this device. Close this dialog to retry the support check.")}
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
                              ${i.resources.map(h=>`${h.name||"Unknown"}: ${h.used||"Unknown"}`).join(", ")}
                            </dd>`:p}
                    ${i.compatible_os_versions?.length?o`<dt>Compatible OS versions</dt>
                            <dd>
                              ${i.compatible_os_versions.map(h=>`${h.Min||"Any"} \u2013 ${h.Max||"Any"}`).join(", ")}
                            </dd>`:p}
                    ${i.application_id?o`<dt>Application ID</dt>
                            <dd>${i.application_id}</dd>`:p}
                    ${i.license_expiration_date?o`<dt>License expires</dt>
                            <dd>${i.license_expiration_date}</dd>`:p}
                  </dl>
                  <div class="actions">
                    ${i.status==="Running"||i.status==="Stopped"?o`<axis-button
                            .busy=${this.applications.applicationPending&&!a}
                            ?disabled=${c||a!==null}
                            @click=${()=>{this.applications.applicationMessage="",this.applications.applyApplicationAction(e,{app:i,action:i.status==="Running"?"stop":"start"})}}
                            >${i.status==="Running"?"Stop":"Start"}</axis-button
                          >`:p}
                    ${i.status==="Running"?o`<axis-button
                            data-confirms="application-restart"
                            ?disabled=${c||a!==null}
                            @click=${()=>{this.applications.applicationMessage="",this.applications.applicationConfirmation={app:i,action:"restart"}}}
                            >Restart</axis-button
                          >`:p}
                    ${l?o`<axis-button
                            href=${d?l:p}
                            target="_blank"
                            rel="noopener noreferrer"
                            ?disabled=${!d}
                            >Open configuration</axis-button
                          >`:i.configuration_page?o`<span>Configuration link unavailable</span>`:p}
                    ${r?o`<axis-button
                            class="versions-trigger"
                            ?disabled=${c||a!==null||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                            @click=${()=>{this.applications.applicationMessage="",this.applications.updates.app=i,this.applications.updates.expanded=!1}}
                            >View versions
                            (${r.candidates.length})</axis-button
                          >`:p}
                    <axis-button
                      data-confirms="application-remove"
                      variant="danger"
                      ?disabled=${c||a!==null}
                      @click=${()=>{this.applications.applicationMessage="",this.applications.applicationConfirmation={app:i,action:"remove"}}}
                      >Uninstall</axis-button
                    >
                  </div>
                  ${a?M({id:`application-${a.action}`,question:a.action==="remove"?`Uninstall ${i.nice_name||i.name} and remove its data?`:`Restart ${i.nice_name||i.name}?`,confirm:a.action==="remove"?"Confirm uninstall":"Confirm restart",variant:a.action==="remove"?"danger":"brand",busy:this.applications.applicationPending,disabled:c,onConfirm:()=>{this.applications.applyApplicationAction(e)},onCancel:()=>this.applications.applicationConfirmation=null}):p}
                `:p}
        `}
      ></axis-dialog>
    `}};var ao=A`
  .install-versions {
    padding-inline-start: var(--axis-space-3);
    border-inline-start: 2px solid var(--axis-color-primary);
  }
`;function q(s){let{target:e,currentTarget:t}=s;s.key!=="Enter"||s.isComposing||!(e instanceof HTMLInputElement)||["checkbox","radio"].includes(e.type)||!(t instanceof HTMLFormElement)||(s.preventDefault(),t.querySelector('axis-button[type="submit"]:not([disabled])')&&t.requestSubmit())}function ro(s){return o`
    <axis-dialog
      class="server-settings-group"
      .eventContext=${s}
      .dialogClass=${"server-settings-group-dialog"}
      .heading=${s.state.group??"Server settings"}
      .closeDisabled=${s.state.pending}
      @axis-close=${s.closeServerSettingsGroup}
      @axis-cancel=${s.closeServerSettingsGroup}
      .content=${s.state.group?xc(s):p}
    ></axis-dialog>
  `}function oo(s){return o`
    ${v("error",!s.state.group&&s.state.error)}
    ${v("status",s.state.loading&&"Reading server settings\u2026")}
    <axis-button-list
      .eventContext=${s}
      .label=${"Server settings"}
      .items=${I(["Discovery network interfaces","ACAP packages","Firmware images","Online firmware checks","Saved device-view data"],e=>e).map(e=>o`
          <li>
            <axis-button
              class="server-setting-trigger"
              ?disabled=${!s.state.settings||s.state.pending}
              @click=${()=>s.openServerSettingsGroup(e)}
              >${e}</axis-button
            >
          </li>
        `)}
    ></axis-button-list>
  `}function xc(s){let e=s.state.settings;return o`
    ${v("error",s.state.error)}
    ${e?o`
            <form
              @submit=${s.saveServerSettings}
              @keydown=${q}
            >
              ${s.state.group==="Online firmware checks"?o`
                      <p>
                        Look for published firmware on the public Axis
                        repositories. Images are not downloaded or installed.
                      </p>
                      <label
                        ><input
                          type="checkbox"
                          .checked=${s.state.firmwareDaily}
                          ?disabled=${s.state.pending}
                          @change=${t=>s.update({firmwareDaily:t.target.checked})}
                        />Check automatically once daily</label
                      >
                    `:p}
              ${s.state.group==="Discovery network interfaces"?o`
                      <p>Changes apply to the next web discovery scan.</p>
                      <fieldset ?disabled=${s.state.pending}>
                        <label>
                          <input
                            type="radio"
                            name="mode"
                            .checked=${s.state.automatic}
                            @change=${()=>s.update({automatic:!0})}
                          />
                          Use all interfaces automatically
                        </label>
                        <label>
                          <input
                            type="radio"
                            name="mode"
                            .checked=${!s.state.automatic}
                            @change=${()=>s.update({automatic:!1})}
                          />
                          Use selected interfaces
                        </label>
                        ${e.interfaces.map(t=>o`
                            <label>
                              <input
                                type="checkbox"
                                .checked=${s.state.selection.includes(t.name)}
                                ?disabled=${s.state.automatic}
                                @change=${i=>{let n=i.target.checked;s.update({selection:n?[...s.state.selection,t.name]:s.state.selection.filter(a=>a!==t.name)})}}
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
              ${s.state.group==="ACAP packages"||s.state.group==="Firmware images"?o`
                      <h3>
                        ${s.state.group==="ACAP packages"?"ACAP package folder":"Firmware image folder"}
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
                            .value=${s.state.folder}
                            ?disabled=${s.state.pending}
                            @input=${t=>{s.update({folder:t.currentTarget.value})}}
                          />
                        </label>
                        <axis-button
                          type="button"
                          ?disabled=${s.state.pending||s.state.folderBrowserOpen}
                          @click=${()=>s.browseFolders(s.state.folder.trim()||null)}
                          >Browse folders</axis-button
                        >
                      </div>
                      ${s.state.folderBrowserOpen?o`
                              <section
                                class="group"
                                aria-label="Browse server folders"
                              >
                                <h4>Browse server folders</h4>
                                ${s.state.folderBrowser?o`<p>Current folder: ${s.state.folderBrowser.path}</p>`:p}
                                ${v("status",s.state.folderBrowserPending&&"Reading folders\u2026")}
                                ${v("error",s.state.folderBrowserError)}
                                <div class="actions">
                                  <axis-button
                                    type="button"
                                    ?disabled=${s.state.folderBrowserPending}
                                    @click=${()=>s.browseFolders(null)}
                                    >Home</axis-button
                                  >
                                  <axis-button
                                    type="button"
                                    ?disabled=${s.state.folderBrowserPending||!s.state.folderBrowser?.parent}
                                    @click=${()=>s.state.folderBrowser?.parent&&s.browseFolders(s.state.folderBrowser.parent)}
                                    >Parent folder</axis-button
                                  >
                                </div>
                                <axis-button-list
                                  .eventContext=${s}
                                  .label=${"Folders"}
                                  .items=${I(s.state.folderBrowser?.directories??[],t=>t.name).map(t=>o`<li>
                                        <axis-button
                                          type="button"
                                          ?disabled=${s.state.folderBrowserPending}
                                          @click=${()=>s.browseFolders(t.path)}
                                          >Open ${t.name}</axis-button
                                        >
                                      </li>`)}
                                ></axis-button-list>
                                ${s.state.folderBrowser&&!s.state.folderBrowserPending&&!s.state.folderBrowser.directories.length?o`<p>No subfolders.</p>`:p}
                                <div class="actions">
                                  <axis-button
                                    type="button"
                                    ?disabled=${s.state.folderBrowserPending||!s.state.folderBrowser}
                                    @click=${()=>{s.state.folderBrowser&&s.update({folder:s.state.folderBrowser.path}),s.closeFolderBrowser()}}
                                    >Select this folder</axis-button
                                  >
                                  <axis-button
                                    type="button"
                                    @click=${s.closeFolderBrowser}
                                    >Cancel browsing</axis-button
                                  >
                                </div>
                              </section>
                            `:p}
                      ${s.state.group==="ACAP packages"&&e.acap_folder?o`
                              <p>Catalog for ${e.acap_folder}</p>
                              <div class="actions">
                                <axis-button
                                  type="button"
                                  ?disabled=${s.state.pending}
                                  @click=${()=>s.loadAcapCatalog(!0)}
                                  >Scan ACAP folder</axis-button
                                >
                              </div>
                              ${v("error",s.state.catalogError)}
                              ${s.state.catalog?.errors.map(t=>v("error",`${t.filename}: ${t.message}`))}
                              ${s.state.catalog?o`<p>
                                        ${s.state.catalog.packages.length}
                                        ${s.state.catalog.packages.length===1?"package":"packages"}
                                        found.
                                      </p>
                                      <ul
                                        class="group-list"
                                        role="list"
                                        aria-label="Packages"
                                      >
                                        ${s.state.catalog.packages.map(t=>o`<li class="group row-text">
                                              <span
                                                >${t.friendly_name||t.name||t.filename}</span
                                              >
                                              <span class="meta"
                                                >${S(`Version ${t.version||"unknown"}`,t.name,t.vendor,t.vendor_id&&`vendor ID ${t.vendor_id}`)}</span
                                              >
                                              <span class="meta"
                                                >${S(t.architecture,t.sdk&&`SDK ${t.sdk}`,t.os_ranges.length>0&&`AXIS OS ${t.os_ranges.map(([i,n])=>`${i||"?"}\u2013${n||"?"}`).join(", ")}`,`${t.size} bytes`,`signature ${le(t.signature)}`)}</span
                                              >
                                            </li>`)}
                                      </ul>
                                      <p class="meta">
                                        The device verifies the signature,
                                        vendor ID and other requirements.
                                      </p>`:p}
                            `:p}
                      ${s.state.group==="Firmware images"&&e.firmware_folder?o`
                              <p>Catalog for ${e.firmware_folder}</p>
                              <p>
                                Matches and image metadata are unverified. The
                                device must validate the firmware.
                              </p>
                              <div class="actions">
                                <axis-button
                                  type="button"
                                  ?disabled=${s.state.pending}
                                  @click=${()=>s.loadFirmwareCatalog(!0)}
                                  >Scan firmware folder</axis-button
                                >
                              </div>
                              ${v("error",s.state.firmwareCatalogError)}
                              ${s.state.firmwareCatalog?.errors.map(t=>v("error",`${t.filename}: ${t.message}`))}
                              ${s.state.firmwareCatalog?o`<p>
                                        ${s.state.firmwareCatalog.images.length}
                                        ${s.state.firmwareCatalog.images.length===1?"image":"images"}
                                        found.
                                      </p>
                                      <ul
                                        class="group-list"
                                        role="list"
                                        aria-label="Images"
                                      >
                                        ${s.state.firmwareCatalog.images.map(t=>o`<li class="group row-text">
                                              <span>${t.filename}</span>
                                              <span class="meta"
                                                >${S(`Version ${t.version||"unknown"}`,`metadata from ${t.source}`,"signature not verified")}</span
                                              >
                                            </li>`)}
                                      </ul>`:p}
                            `:p}
                    `:p}
              ${s.state.group==="Saved device-view data"?o`
                      <p>
                        Clear persisted view data for all devices. This does not
                        remove saved devices, credentials, or ACAP package
                        files. Views already open may keep their in-memory
                        content.
                      </p>
                      ${v("status",s.state.cacheClearSucceeded&&"Saved device-view data has been cleared.")}
                      <div class="actions">
                        <axis-button
                          data-confirms="cache"
                          type="button"
                          variant="danger"
                          ?disabled=${s.state.pending||s.state.cacheClearConfirming}
                          @click=${()=>s.update({cacheClearSucceeded:!1,error:"",cacheClearConfirming:!0})}
                          >Clear cached data</axis-button
                        >
                      </div>
                      ${s.state.cacheClearConfirming?M({id:"cache",question:"Clear all saved device-view data?",details:o`<p>This cannot be undone.</p>`,confirm:"Confirm clear cached data",variant:"danger",busy:s.state.pending,onConfirm:()=>{s.clearCachedData()},onCancel:()=>s.update({cacheClearConfirming:!1})}):p}
                    `:p}
              ${s.state.group!=="Saved device-view data"?o`<div class="actions">
                      <axis-button
                        type="submit"
                        variant="brand"
                        .busy=${s.state.pending}
                        ?disabled=${s.state.pending||s.state.folderBrowserOpen}
                        >Save settings</axis-button
                      >
                      <axis-button
                        type="button"
                        ?disabled=${s.state.pending}
                        @click=${s.closeServerSettingsGroup}
                        >Cancel</axis-button
                      >
                    </div>`:p}
            </form>
          `:p}
  `}function Cc(s){if(!s.trim())return{};try{let e=JSON.parse(s);if(e&&typeof e=="object"&&!Array.isArray(e))return{params:e}}catch{}return"Parameters must be a JSON object, such as {}."}var Ki=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.path="";this.method="getSupportedVersions";this.apiVersion="1.0";this.params="";this.pending=!1;this.error="";this.reply=null;this.request=new x;this.show=()=>{this.open=!0,this.error=""};this.close=e=>{e?.preventDefault(),this.reset(),P(this.host.updateComplete(),()=>this.host.root(),".api-probe-trigger")};E(this,["open","path","method","apiVersion","params","pending","error","reply"],()=>t.requestUpdate())}reset(){this.request.cancel(),this.open=!1,this.pending=!1,this.error="",this.reply=null}async send(e){let t=Cc(this.params);if(typeof t=="string"){this.error=t;return}let i=this.request.start();this.pending=!0,this.error="",this.reply=null;try{let n=await ha(this.connection,e,{path:this.path.trim(),method:this.method.trim(),api_version:this.apiVersion.trim(),...t});i()&&(this.reply={value:n})}catch(n){i()&&(this.error=n.message)}finally{i()&&(this.pending=!1)}}};function lo(s,e,t,i){let n=a=>r=>{s[a]=r.currentTarget.value};return o`
    <axis-dialog
      class="api-probe"
      .eventContext=${i}
      .dialogClass=${"api-probe-dialog"}
      .heading=${"Probe an API"}
      @axis-close=${s.close}
      @axis-cancel=${a=>s.close(a.detail)}
      .content=${o`
        <p>
          Send one read to a VAPIX JSON API on this device with its saved login,
          and see the reply as the device sends it. Only methods whose names
          start with get are sent, so a probe never changes the device.
        </p>
        <form
          @submit=${a=>{a.preventDefault(),s.pending||s.send(e.serial)}}
          @keydown=${q}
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
                .value=${s.path}
                @input=${n("path")}
            /></label>
            <label
              >Method
              <input
                name="method"
                required
                autocomplete="off"
                spellcheck="false"
                .value=${s.method}
                @input=${n("method")}
            /></label>
            <label
              >API version
              <input
                name="api-version"
                required
                autocomplete="off"
                .value=${s.apiVersion}
                @input=${n("apiVersion")}
            /></label>
            <label
              >Parameters (optional JSON object)
              <textarea
                name="params"
                rows="3"
                spellcheck="false"
                placeholder="{}"
                .value=${s.params}
                @input=${n("params")}
              ></textarea>
            </label>
            <div class="actions">
              <axis-button
                type="submit"
                variant="brand"
                .busy=${s.pending}
                ?disabled=${!t||s.pending}
                >Send read</axis-button
              >
            </div>
          </fieldset>
        </form>
        ${v("status",s.pending&&"Waiting for the device\u2026")}
        ${v("error",s.error)}
        ${s.reply?o`<h3>Reply</h3>
                <pre>${JSON.stringify(s.reply.value,null,2)}</pre>`:p}
      `}
    ></axis-dialog>
  `}function Sc(s){if(s&&typeof s=="object"&&!Array.isArray(s)){if("topic_base"in s&&typeof s.topic_base=="string"&&s.topic_base&&s.topic_base!=="unknown")return s.topic_base;if("topic"in s&&typeof s.topic=="string"&&s.topic)return s.topic}return"Unknown topic"}var kc=1e3;function Q(s,e){return s&&typeof s=="object"&&!Array.isArray(s)?s[e]:void 0}function ze(s){return typeof s=="string"||typeof s=="number"?String(s):""}function co(s){return s.charAt(0).toLocaleUpperCase()+s.slice(1)}function Ac(s){let e=ze(Q(s,"source")),t=ze(Q(s,"id"));return t?`${e?co(e):"Source"} ${t}`:e?co(e):"No source"}function _c(s){let e=Q(s,"library"),t=Q(e,"support");if(t==="unsupported")return{support:t,reading:"Not supported by the library"};if(t==="filtered")return{support:t,reading:"Filtered by the library"};if(t!=="supported")return{support:"",reading:""};let i=Q(e,"active");if(typeof i!="boolean")return{support:t,reading:"Library reading hidden"};let n=Q(e,"rule")==="topic"?"topic mapping":"from value";return{support:t,reading:`Library: ${i?"active":"inactive"} (${n})`}}function po(s){switch(s){case"supported":return"Supported: the library passes these events to subscribers whose topic filters match, such as the Home Assistant integration.";case"unsupported":return"Not supported: the library does not recognise this topic and drops its events, so integrations never receive them.";case"filtered":return"Filtered: the library recognises this topic but drops its events on purpose.";default:return""}}var Gi=(s,e=2)=>String(s).padStart(e,"0");function $e(s){let e=new Date(s);return`${Gi(e.getHours())}:${Gi(e.getMinutes())}:${Gi(e.getSeconds())}.${Gi(e.getMilliseconds(),3)}`}var Pc=s=>typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>s()):setTimeout(s,16),Ji=class{constructor(e,t,i=Pc){this.connection=e;this.changed=t;this.schedule=i;this.open=!1;this.serial="";this.state="connecting";this.error="";this.entries=[];this.groups=new Set;this.sources=new Map;this.selection=null;this.received=!1;this.transport=null;this.fellBack=!1;this.dropped=0;this.active=!1;this.sequence=0;this.frameRequested=!1;E(this,["open","serial","state","error","selection","transport","fellBack","dropped"],t),E(this,["entries","groups","sources","received"],()=>this.renderNextFrame())}get events(){return this.entries.map(e=>e.event)}newestFirst(e){let t=[];for(let i=this.entries.length-1;i>=0;i--){let n=this.entries[i];(e===null||n.group===e)&&t.push(n)}return t}groupSources(e){return[...this.sources.get(e)??[]]}groupStatus(e){let t=new Set([...this.sources.get(e)?.values()??[]].map(i=>i.latest.support));return t.size===1&&t.has("unsupported")?"Not supported by the library":t.size===1&&t.has("filtered")?"Filtered by the library":t.has("unsupported")||t.has("filtered")?"Some sources are not delivered by the library":""}selectedSource(){let{topic:e=null,source:t=null}=this.selection??{},i=e===null?void 0:this.sources.get(e);if(!i?.size)return null;let n=t===null?void 0:i.get(t);return t!==null&&n?[t,n]:i.entries().next().value??null}sourceHistory(e,t){return this.newestFirst(e).filter(i=>i.source===t)}file(e){let t=e===null?[...this.sources.values()].flatMap(a=>[...a.values()]):this.groupSources(e).map(([,a])=>a);return`[
${[...new Set([...t.map(({latest:a})=>a),...this.newestFirst(e)])].sort((a,r)=>a.sequence-r.sequence).map(({event:a})=>JSON.stringify(a)).join(`,
`)}
]
`}add(e){let t=Sc(e),i=`${ze(Q(e,"topic"))}\0${ze(Q(e,"id"))}`,n=Q(e,"received_at"),a={sequence:this.sequence++,group:t,source:i,sourceLabel:Ac(e),topic:ze(Q(e,"topic")),received:typeof n=="number"?n:Date.now(),state:ze(Q(e,"state")),operation:ze(Q(e,"operation")),..._c(e),text:JSON.stringify(e,null,2),event:e},r=this.entries.length+1-kc;this.entries=[...r>0?this.entries.slice(r):this.entries,a],this.groups.has(t)||(this.groups=new Set(this.groups).add(t));let c=new Map(this.sources.get(t)),l=c.get(i)?.count??0;c.set(i,{latest:a,count:l+1}),this.sources=new Map(this.sources).set(t,c),this.received=!0}renderNextFrame(){this.frameRequested||(this.frameRequested=!0,this.schedule(()=>{this.frameRequested=!1,this.changed()}))}show(e){if(this.open&&this.serial===e){this.active||this.start();return}this.close(),this.open=!0,this.serial=e,this.start()}start(){this.open&&(this.state="connecting",this.error="",this.received=!1,this.transport=null,this.fellBack=!1,this.dropped=0,this.active=!0,this.connection.startEvents(this.serial,{onEvent:e=>this.add(e),onReady:()=>{this.state="live"},onError:e=>{this.active=!1,this.state="error",this.error=e},onReconnecting:()=>{this.state="connecting",this.received=!1,this.fellBack=!0},onTransport:e=>{this.transport=e},onDropped:e=>{this.dropped=e}}))}droppedMessage(){if(!this.dropped)return"";let e=this.dropped.toLocaleString("en-US"),t=this.dropped===1?"event was":"events were";return`${e} ${t} dropped because events arrived faster than they could be shown.`}status(){if(this.state==="error")return this.error;let e=this.transport==="websocket"?" via WebSocket":this.transport==="rtsp"?this.fellBack?" via RTSP (WebSocket failed)":" via RTSP":"";return this.state==="connecting"?`Connecting to event stream${e}\u2026`:`Live events${e}`}select(e){this.selection={topic:e,source:null}}selectSource(e){this.selection&&(this.selection={...this.selection,source:e})}closeSelection(){this.selection=null}stop(){this.active&&this.connection.stopEvents(),this.active=!1,this.received=!1}suspend(){this.stop(),this.open&&(this.state="connecting")}close(){this.stop(),this.open=!1,this.serial="",this.entries.length&&(this.entries=[]),this.groups.size&&(this.groups=new Set),this.sources.size&&(this.sources=new Map),this.selection=null,this.error=""}};var Dc=2e3,Yi=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.serial="";this.entries=[];this.error="";this.request=new x;this.shown=!0;E(this,["open","serial","entries","error"],()=>t.requestUpdate())}toggle(e,t){e!==this.serial&&this.reset(),this.serial=e,this.open=t,t?this.load():this.stop()}resume(){this.open&&this.serial&&this.shown&&this.load()}show(e){e!==this.shown&&(this.shown=e,e?this.resume():this.stop())}reset(){this.stop(),this.open=!1,this.serial="",this.entries=[],this.error=""}async clear(){let e=this.serial;if(!e||!this.host.connected())return;let t=this.request.start();try{await ta(this.connection,e),t()&&(this.entries=[],this.error="")}catch(i){t()&&(this.error=i.message)}finally{t()&&this.schedule()}}async load(){this.stop();let e=this.serial;if(!this.host.connected())return;let t=this.request.start();try{let i=await ea(this.connection,e);t()&&(this.entries=i.slice().reverse(),this.error="")}catch(i){t()&&(this.error=i.message)}finally{t()&&this.schedule()}}schedule(){clearTimeout(this.timer),this.open&&this.host.connected()&&(this.timer=setTimeout(()=>{this.load()},Dc))}stop(){clearTimeout(this.timer),this.timer=void 0,this.request.cancel()}};function Ec(s){return s.status===null?s.error:`HTTP ${s.status}`}function Rc(s){return s.status===null||s.status>=400}function Lc(s){let e=o`<time>${$e(s.started_at*1e3)}</time>
    <code>${s.method} ${s.path}</code> ·
    <span class=${Rc(s)?"error":""}
      >${Ec(s)}</span
    >
    · ${s.duration_ms} ms`;return o`<li>
    ${s.body||s.response?o`<details>
            <summary>${e}</summary>
            ${s.body?o`<p>Sent</p>
                    <pre>${s.body}</pre>`:p}
            ${s.response?o`<p>Received</p>
                    <pre>${s.response}</pre>`:p}
          </details>`:o`<div>${e}</div>`}
  </li>`}function uo(s,e,t){let i=s.open&&s.serial===e,n=i?s.entries:[];return o`<details
    class="device-requests"
    ?open=${i}
    @toggle=${a=>{let r=a.currentTarget;r.open!==i&&s.toggle(e,r.open)}}
  >
    <summary>Device requests</summary>
    <p>
      The latest requests this server sent to the device, newest first.
      Passwords and tokens are redacted.
    </p>
    ${v("error",i&&s.error)}
    ${i&&!n.length&&!s.error?o`<p>No requests recorded yet.</p>`:p}
    <ol class="log">
      ${be(n,a=>`${a.started_at}:${a.method}:${a.path}`,Lc)}
    </ol>
    <div class="actions">
      <axis-button
        ?disabled=${!t||!n.length}
        @click=${()=>{s.clear()}}
        >Clear requests</axis-button
      >
    </div>
  </details>`}var ho=A`
  .device-requests {
    padding-block-start: var(--axis-space-3);
    border-block-start: var(--axis-border-width) solid var(--axis-color-border);
  }
  .device-requests > summary {
    font-weight: var(--axis-font-weight-medium);
  }
`;var Xi=class{constructor(e){this.host=e}key(e){return`view:${e}`}loadCache(e){return this.host.deviceViews.loadCache(e,t=>la(this.host.connection,e,t),t=>this.hydrate(e,t),()=>this.host.devices().some(t=>t.serial===e))}hydrate(e,t){let i=this.host.devices().find(a=>a.serial===e);if(!i)return;let n=this.host.deviceViews.hydrate(i,t);this.host.applications.hydrate(e,t,n)}syncLoading(){if(this.host.events.open){this.host.state.loading=null;return}let e=this.key(this.host.state.deviceView),t=!this.host.interfaces.state.detailsOpen||this.host.interfaces.state.selected===null?null:this.host.interfaces.readKey(this.host.interfaces.state.selected),i=this.host.deviceViews.pending(this.host.state.selected,e)?e:t&&this.host.deviceViews.pending(this.host.state.selected,t)?t:null;this.host.state.loading=i===null?null:i===e?"view":"interface"}async read(e,t,i,n){return this.host.state.error="",this.host.deviceViews.read(e,t,i,n,()=>this.host.devices().some(a=>a.serial===e))}async show(e,t,i=!1){if(this.host.applications.applicationPending)return;if(this.host.interfaces.hide(),t==="Events"){this.host.applications.applicationsOpen&&this.host.applications.closeApplications(),this.host.state.selected=e,this.host.state.error="",this.host.state.loading=null,this.host.events.show(e);return}if(this.host.events.close(),t==="Applications")return this.host.applications.openApplications(e,i);if(this.host.applications.applicationsOpen&&this.host.applications.closeApplications(),this.host.state.selected!==e&&(this.host.state.selected=e,this.host.interfaces.update({selected:null})),this.host.state.deviceView!==t){let l=this.host.root().querySelector(".dialog-content");l&&(l.scrollTop=0)}this.host.state.selected=e,this.host.state.deviceView=t,this.loadCache(e);let n=this.key(t);if(this.syncLoading(),!i&&this.host.deviceViews.pending(e,n)){this.syncLoading();return}let a=this.host.deviceViews.refresh(e,t),r=this.host.deviceViews.data(e),c=t==="Health"?!!r.health:t==="APIs"?!!r.apis:!!r.interfaces;if(!i&&a?.error){this.host.deviceViews.clearPersisted(e,t),this.useCached();return}if(!i&&c&&!a?.persisted){t==="APIs"&&r.apis?.some(l=>l.id==="device-config")&&!r.interfaceResults?.has("device_configuration")&&!this.host.deviceViews.pending(e,"interface:device_configuration")&&!this.host.deviceViews.resultRefresh(e,"device_configuration")?.error&&this.host.interfaces.refreshConfigurationCatalog(e),this.useCached();return}return!i&&c&&a?.persisted&&this.host.deviceViews.clearPersisted(e,t),t==="Health"?this.read(e,n,()=>this.host.deviceViews.readCached(e,"Health",l=>oa(this.host.connection,e,l)),l=>{let h=this.host.deviceViews.data(e).health,u=l.firmware_version.trim(),m=l.serial===e&&!!u&&!["unknown","<unknown>","none","n/a"].includes(u.toLowerCase()),f=this.host.capabilities.get(e),g=!m||f&&f.firmware!==l.firmware_version||h&&(h.serial!==l.serial||h.product!==l.product||h.model!==l.model||h.firmware_version!==l.firmware_version);g&&(m&&h&&(h.serial!==l.serial||h.product!==l.product||h.model!==l.model||h.firmware_version!==l.firmware_version)&&this.host.broadcastCacheMessage({type:"device-changed",serial:e}),this.host.applications.invalidateDeviceReadData(e,n),this.host.capabilities.delete(e),this.host.applications.forget(e),f=void 0,this.host.state.selected===e&&this.host.interfaces.update({selected:null})),m&&!f&&(f={firmware:l.firmware_version},this.host.capabilities.set(e,f)),m&&!g&&f?.firmware===l.firmware_version&&this.host.deviceViews.restoreCapabilities(e),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),health:l}),this.host.serverSettings.loadFirmwareCatalog(),this.host.state.selected===e&&this.host.applications.applicationSupported===null&&this.host.applications.ensureApplicationSupport(e)}):t==="APIs"?this.read(e,n,()=>this.host.deviceViews.readCached(e,"APIs",l=>da(this.host.connection,e,l)),l=>{this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),apis:l}),l.some(d=>d.id==="device-config")?this.host.interfaces.refreshConfigurationCatalog(e):this.host.deviceViews.invalidateResult(e,"device_configuration")}):this.read(e,n,()=>this.host.deviceViews.readCached(e,"Interfaces",l=>pa(this.host.connection,e,l)),l=>{let d=new Set(l.filter(u=>u.supported&&u.name!=="applications").map(u=>u.name)),h=new Map(this.host.deviceViews.data(e).interfaceResults);for(let u of h.keys())d.has(u)||h.delete(u);this.host.deviceViews.retainResults(e,d),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),interfaces:l,interfaceResults:h}),i&&this.host.state.selected===e&&this.host.state.deviceView==="Interfaces"&&this.host.interfaces.update({selected:null})})}useCached(){this.host.state.error="",this.syncLoading()}};function Et(s){return s==="Health"?"Device information":s}var Fc=["data","views","withheld","results","pendingReads","warnings"];function gn(s,e,t){s.views={...s.views,[e]:t}}function fo(s,e,t){s.results=new Map(s.results).set(e,t)}function Pt(s,e,t){if(s.pendingReads.has(e)===t)return;let i=new Set(s.pendingReads);t?i.add(e):i.delete(e),s.pendingReads=i}function Dt(s,e,t){if(s.warnings.get(e)===t)return;let i=new Map(s.warnings);t===void 0?i.delete(e):i.set(e,t),s.warnings=i}var Zi=class{constructor(e){this.changed=e;this.devices=new Map;E(this,["devices"],e)}state(e){let t=this.devices.get(e);return t||(t={data:{},views:{},results:new Map,reads:new ht,pendingReads:new Set,cacheRequest:new x,cacheLoaded:!1,warnings:new Map,warningRequests:new ht},E(t,Fc,this.changed),this.devices.set(e,t)),t}data(e){return this.state(e).data}setData(e,t){this.state(e).data=t}refresh(e,t){return this.state(e).views[t]}setRefresh(e,t,i){gn(this.state(e),t,i)}clearPersisted(e,t){let i=this.state(e).views[t];i?.persisted&&gn(this.state(e),t,{...i,persisted:!1})}resultRefresh(e,t){return this.state(e).results.get(t)}invalidateResult(e,t){let i=this.state(e),n=`interface:${t}`;i.reads.cancel(n),Pt(i,n,!1);let a=i.results.get(t);a&&fo(i,t,{...a,stale:!0})}retainResults(e,t){let i=this.state(e);[...i.results.keys()].some(n=>!t.has(n))&&(i.results=new Map([...i.results].filter(([n])=>t.has(n))));for(let n of i.reads.keys())n.startsWith("interface:")&&!t.has(n.slice(10))&&(i.reads.cancel(n),Pt(i,n,!1))}pending(e,t){return this.state(e).pendingReads.has(t)}status(e,t){if(this.pending(e,`view:${t}`))return"fetching";let i=this.state(e),n=t==="Health"?i.data.health:t==="APIs"?i.data.apis:i.data.interfaces,a=i.views[t];return a?.error?"error":n===void 0?"none":a&&!a.stale?"fresh":"cached"}resultStatus(e,t){if(this.pending(e,`interface:${t}`))return"fetching";let i=this.state(e),n=i.results.get(t);return n?.error?"error":i.data.interfaceResults?.has(t)?n&&!n.stale?"fresh":"cached":"none"}async read(e,t,i,n,a){let r=this.state(e),c=r.reads.start(t);Pt(r,t,!0);let l=()=>this.devices.get(e)===r&&c()&&a(),d=t.startsWith("view:")?t.slice(5):void 0,h=t.startsWith("interface:")?t.slice(10):void 0,u=()=>d?r.views[d]:h===void 0?void 0:r.results.get(h),m=f=>{d?gn(r,d,f):h!==void 0&&fo(r,h,f)};try{let f=await i();l()&&(n(f),m({refreshedAt:Date.now(),stale:!1,error:"",persisted:!1}))}catch(f){l()&&m({refreshedAt:u()?.refreshedAt??null,stale:!0,error:f.message,persisted:!1})}finally{this.devices.get(e)===r&&c()&&Pt(r,t,!1)}}cancel(e,t){for(let[i,n]of this.devices)if(!(e!==void 0&&i!==e))for(let a of n.reads.keys())a!==t&&(n.reads.cancel(a),Pt(n,a,!1),a.startsWith("view:")&&n.warningRequests.cancel(a.slice(5)))}markStale(e){this.cancel(e);for(let[t,i]of this.devices)e!==void 0&&t!==e||(i.views=Object.fromEntries(Object.entries(i.views).map(([n,a])=>[n,{...a,stale:!0}])),i.results=new Map([...i.results].map(([n,a])=>[n,{...a,stale:!0}])),i.withheld=void 0)}clearData(e,t=!1,i){this.cancel(e,i),this.invalidateCache(e);let n=this.state(e);n.data={},n.withheld=void 0,n.views=t&&n.views.Health?{Health:n.views.Health}:{},n.results=new Map}dismiss(e,t){this.cancel(e),this.invalidateCache(e);let i=this.state(e);i.withheld=t?{apis:i.data.apis??i.withheld?.apis,interfaces:i.data.interfaces??i.withheld?.interfaces,apiRefresh:i.data.apis===void 0?i.withheld?.apiRefresh:i.views.APIs,interfaceRefresh:i.data.interfaces===void 0?i.withheld?.interfaceRefresh:i.views.Interfaces}:void 0,i.data={},i.views={},i.results=new Map}restoreCapabilities(e){let t=this.state(e),i=t.withheld;if(!i)return;let n={...t.data},a={...t.views};n.apis===void 0&&i.apis!==void 0&&(n.apis=i.apis,i.apiRefresh&&(a.APIs=i.apiRefresh)),n.interfaces===void 0&&i.interfaces!==void 0&&(n.interfaces=i.interfaces,i.interfaceRefresh&&(a.Interfaces=i.interfaceRefresh)),t.data=n,t.views=a,t.withheld=void 0}remove(e){if(!this.devices.has(e))return;let t=new Map(this.devices);t.delete(e),this.devices=t}clear(){this.devices=new Map}retain(e){[...this.devices.keys()].some(t=>!e.has(t))&&(this.devices=new Map([...this.devices].filter(([t])=>e.has(t))))}invalidateCache(e){let t=this.state(e);t.cacheRequest.cancel(),t.cacheLoad=void 0,t.cacheLoaded=!1,t.warnings.size&&(t.warnings=new Map),t.warningRequests.cancelAll()}warnings(e,t){return[...this.state(e).warnings.entries()].filter(([i])=>i==="cache"||i===t||i.startsWith(`${t}:`)).map(([,i])=>i)}async readCached(e,t,i,n=""){let a=this.state(e),r=n?`${t}:${n}`:t,c=a.warningRequests.start(r),l=()=>this.devices.get(e)===a&&c(),d=!1,h=await i(u=>{d=!0,l()&&Dt(a,r,u)});return!d&&l()&&Dt(a,r,void 0),h}loadCache(e,t,i,n){let a=this.state(e);if(a.cacheLoaded)return Promise.resolve();if(a.cacheLoad)return a.cacheLoad;let r=a.cacheRequest.start(),c=()=>this.devices.get(e)===a&&r()&&n(),l=!1,d=t(h=>{l=!0,c()&&Dt(a,"cache",h)}).then(({views:h})=>{c()&&(a.cacheLoaded=!0,l||Dt(a,"cache",void 0),i(h))}).catch(h=>{c()&&Dt(a,"cache",`Saved view data is unavailable: ${h.message}`)}).finally(()=>{c()&&(a.cacheLoad=void 0)});return a.cacheLoad=d,d}hydrate(e,t){let i=this.state(e.serial),n={...i.data},a={...i.views},r=t.health?.data,c=!n.health||!r||r.serial===e.serial&&r.firmware_version===n.health.firmware_version;return t.health&&!n.health&&(n.health={...t.health.data,target:e},a.Health={refreshedAt:t.health.refreshed_at,stale:!0,error:a.Health?.error??"",persisted:!0}),c&&t.apis&&!n.apis&&(n.apis=t.apis.data,a.APIs={refreshedAt:t.apis.refreshed_at,stale:!0,error:a.APIs?.error??"",persisted:!0}),c&&t.interfaces&&!n.interfaces&&(n.interfaces=t.interfaces.data,a.Interfaces={refreshedAt:t.interfaces.refreshed_at,stale:!0,error:a.Interfaces?.error??"",persisted:!0}),i.data=n,i.views=a,c}};var mo=[{key:"admin",label:"Administrator",type:"boolean"},{key:"operator",label:"Operator",type:"boolean"},{key:"viewer",label:"Viewer",type:"boolean"},{key:"ptz",label:"PTZ access",type:"boolean"}],go={io_port_management:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"state",label:"Circuit state",type:"string"},{key:"normal_state",label:"Normal circuit state",type:"string"},{key:"usage",label:"Usage",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"},{key:"readonly",label:"Read-only",type:"boolean"}]},light_control:{label:"Lights",singular:"Light",empty:"No lights reported.",fields:[{key:"light_type",label:"Type",type:"string"},{key:"enabled",label:"Enabled",type:"boolean"},{key:"light_state",label:"Light state",type:"boolean",onOff:!0},{key:"number_of_leds",label:"Number of LEDs",type:"number"},{key:"automatic_intensity_mode",label:"Automatic intensity",type:"boolean"},{key:"automatic_angle_of_illumination_mode",label:"Automatic illumination angle",type:"boolean"},{key:"synchronize_day_night_mode",label:"Synchronize with day/night mode",type:"boolean"},{key:"error",label:"Error reported",type:"boolean"},{key:"error_info",label:"Error details",type:"string"}]},pir_sensor_configuration:{label:"PIR sensors",singular:"Sensor",empty:"No PIR sensors reported.",fields:[{key:"sensitivity",label:"Sensitivity",type:"number"},{key:"configurable",label:"Sensitivity configurable",type:"boolean"}]},port_cgi:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"input_trigger",label:"Input trigger condition",type:"string"},{key:"output_active",label:"Active output condition",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"}]},users:{label:"Users",singular:"User",empty:"No users reported.",idAsTitle:!0,fields:mo},user_groups:{label:"Current account",singular:"User",empty:"No current account reported.",idAsTitle:!0,keyIsNotId:!0,fields:mo}};function Rt(s){return s!==null&&typeof s=="object"&&!Array.isArray(s)}function vo(s,e){return s==null||s===""?"Not reported":typeof s=="boolean"?e.onOff?s?"On":"Off":s?"Yes":"No":String(s)}function bo(s,e,t,i){let n=Object.hasOwn(go,s)?go[s]:void 0;if(!n)return null;if(!Rt(e))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;let a=[],r={id:"string"};n.named&&(r.name="string");for(let{key:l,type:d}of n.fields)r[l]=d;for(let[l,d]of Object.entries(e)){if(!Rt(d)||typeof d.id!="string"||!n.keyIsNotId&&d.id!==l||Object.entries(d).some(([h,u])=>h==="port_settings"&&s==="port_cgi"?!Rt(u)||Object.values(u).some(m=>typeof m!="string"):!Object.hasOwn(r,h)||u!==null&&(typeof u!==r[h]||typeof u=="number"&&!Number.isFinite(u))))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;a.push([l,d])}if(!a.length)return o`<p>${n.empty}</p>`;let c=(l,d)=>n.idAsTitle&&typeof d.id=="string"&&d.id?d.id:n.named&&typeof d.name=="string"&&d.name?d.name:`${n.singular} ${l}`;return o`
    <h3>${n.label}</h3>
    <ul class="group-list" role="list" aria-label=${n.label}>
      ${I(a,([l,d])=>c(l,d)).map(([l,d])=>{let h=d.sensitivity,u=o`<dl>
            ${n.idAsTitle?null:o`<dt>ID</dt>
                    <dd>${l}</dd>`}
            ${n.fields.map(f=>o`
                <dt>${f.label}</dt>
                <dd>
                  ${s==="pir_sensor_configuration"&&f.key==="sensitivity"&&typeof h=="number"?yt(h):vo(d[f.key],f)}
                </dd>
              `)}
            ${s==="port_cgi"&&Rt(d.port_settings)?At.filter(f=>!["direction","input_trigger","output_active"].includes(f.key)&&Object.hasOwn(d.port_settings,f.key)).map(f=>o`<dt>${f.label}</dt>
                          <dd>
                            ${vo(d.port_settings[f.key],{...f,type:"string"})}
                          </dd>`):null}
          </dl>`,m=s==="io_port_management"&&typeof d.direction=="string"&&typeof d.name=="string"&&typeof d.normal_state=="string"&&typeof d.state=="string"&&typeof d.usage=="string"&&typeof d.configurable=="boolean"&&typeof d.readonly=="boolean"?{direction:d.direction,name:d.name,normal_state:d.normal_state,state:d.state,usage:d.usage,configurable:d.configurable,readonly:d.readonly}:void 0;if(i&&(m||s==="port_cgi"&&typeof d.configurable=="boolean"&&(d.port_settings===void 0||Rt(d.port_settings))&&Object.entries(d.port_settings??{}).every(([f,g])=>At.some($=>$.key===f)&&typeof g=="string")&&/^(0|[1-9]\d*)$/.test(l))){let f=m?{name:m.name,usage:m.usage,direction:m.direction,normal_state:m.normal_state}:d.port_settings??{},g=(m?fn:At).filter(({key:C})=>Object.hasOwn(f,C)&&(m||d.configurable||C!=="direction"&&C!=="usage")),$=d.direction==="output",D=m?["open","closed"].includes(m.state)&&["open","closed"].includes(m.normal_state)?m.state!==m.normal_state:void 0:i.states?.[l],y=i.enabled&&!m?.readonly;if(!g.length&&!$)return o`<li class="group">
                <h4>${c(l,d)}</h4>
                ${u}
              </li>`;let b=i.edit?.id===l?i.edit:null,L=b?mn(b):!0;return o`<li class="edit-pair">
              <div class="group">
                <div class="split">
                  <h4>${c(l,d)}</h4>
                  <div class="actions">
                    ${$?o`<label>
                            <input
                              type="checkbox"
                              role="switch"
                              .checked=${D===!0}
                              ?disabled=${!y||!!i.edit||typeof D!="boolean"}
                              @change=${C=>{let ee=C.currentTarget,J=D;ee.checked=J===!0,typeof J=="boolean"&&(m?i.toggleManaged(l,m):i.toggle(l,J))}}
                            />
                            ${typeof D=="boolean"?"Output active":"Output state unavailable"}
                          </label>`:null}
                    ${!b&&g.length?o`<axis-button
                            data-port-edit=${l}
                            ?disabled=${!y||!!i.edit}
                            @click=${()=>i.start(l,d.configurable===!0,f,m)}
                            >Edit configuration</axis-button
                          >`:null}
                  </div>
                </div>
                ${u}
              </div>
              ${b?o`<section
                      class="group"
                      aria-label=${`Port ${l} configuration controls`}
                    >
                      <form
                        data-port-form
                        @submit=${C=>{C.preventDefault(),i.save()}}
                        @keydown=${q}
                      >
                        <h4>Configure port</h4>
                        ${m?o`<p>Changing direction or normal circuit state cancels a running sequence. Changing an output's normal state may also change its circuit.</p>`:null}
                        ${g.map(C=>C.options?o`<label
                                >${C.label}
                                ${F({value:b.values[C.key],options:we(C.options),disabled:!y||m&&C.key==="direction"&&!m.configurable,onChange:ee=>i.change(C.key,ee)})}
                              </label>`:o`<label
                                >${C.label}
                                <input
                                  type="text"
                                  inputmode=${"integer"in C&&C.integer?"numeric":"text"}
                                  .value=${b.values[C.key]}
                                  ?disabled=${!y}
                                  aria-invalid=${"integer"in C&&C.integer&&!/^-?\d+$/.test(b.values[C.key])}
                                  @input=${ee=>i.change(C.key,ee.target.value)}
                                />
                              </label>`)}
                        ${v("error",!L&&"Enter valid port settings.")}
                        <div class="actions">
                          <axis-button
                            type="submit"
                            variant="brand"
                            ?disabled=${!y||!L||!Object.keys(qi(b)).length}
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
            </li>`}if(s==="pir_sensor_configuration"&&t&&d.configurable===!0&&typeof h=="number"&&h>=0&&h<=1&&Number.isSafeInteger(Number(l))&&String(Number(l))===l){let f=t.edit?.id===l?t.edit:null,g=Number(f?.value),$=!!f?.value.trim()&&Number.isFinite(g)&&g>=0&&g<=1;return o`<li class="edit-pair">
              <div class="group">
                <div class="split">
                  <h4>${c(l,d)}</h4>
                  ${f?null:o`<axis-button
                          data-pir-edit=${l}
                          ?disabled=${!t.enabled||!!t.edit}
                          @click=${()=>t.start(l,h)}
                          >Edit sensitivity</axis-button
                        >`}
                </div>
                ${u}
              </div>
              ${f?o`<section
                      class="group"
                      aria-label=${`Sensor ${l} sensitivity controls`}
                    >
                      <form
                        @submit=${D=>{D.preventDefault(),t.save()}}
                        @keydown=${q}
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
                            .value=${$?f.value:String(f.previous)}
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
                            aria-invalid=${!$}
                            @input=${D=>{let y=D.target,b=/^[+-]?\d*\.\d{3,}(?:e[+-]?\d+)?$/i.test(y.value)&&Number.isFinite(Number(y.value));b&&(y.value=yt(Number(y.value))),t.change(y.value,b)}}
                          />
                        </label>
                        ${v("error",!$&&"Enter a sensitivity from 0 to 1.")}
                        <div class="actions">
                          <axis-button
                            type="submit"
                            variant="brand"
                            ?disabled=${!t.enabled||!$||g===Number(yt(f.previous))}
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
            <h4>${c(l,d)}</h4>
            ${u}
          </li>`})}
    </ul>
  `}var Qi=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i}renderFirmware(e,t,i){if(!wt(i))return v("error","Invalid firmware status response.");let n=this.interfaces.state,a=i.status,r=a.active_firmware_part===null,c=t&&!n.firmwarePending&&this.views.resultStatus(e.serial,"firmware_management")==="fresh",l=a.inactive_firmware_version,d=n.firmwareConfirm,h=(f,g,$,D)=>o`<div class="split">
          <span class="row-text">
            <span>${D}</span>
            <span class="meta">firmware_management · ${$}</span>
          </span>
          <axis-button
            data-confirms=${g}
            variant=${g==="purge"||g==="factory_default"?"danger":"neutral"}
            ?disabled=${!c||d!==null}
            @click=${()=>this.interfaces.update({firmwareConfirm:g,firmwareMessage:""})}
            >${f}</axis-button
          >
        </div>
        ${d===g?this.renderConfirm(e,c,f):p}`,u=[["Previous firmware",l??""],["Last upgrade",oe(a.last_upgrade_at)],["Pending commit",a.pending_commit??""]].filter(f=>f[1]!==""),m=!r&&a.is_committed===!1;return o`
      <section class="group" aria-label="Firmware status">
        <div class="actions">
          <h3>Running ${a.active_firmware_version}</h3>
          ${r?o`<span class="meta">Legacy firmware upgrade</span>`:a.is_committed===!0?o`<span class="badge" data-kind="success">Committed</span>`:a.is_committed===!1?o`<span class="badge" data-kind="warning"
                      >Not
                      committed${a.time_to_rollback!==null?` \xB7 rolls back in ${a.time_to_rollback} s`:""}</span
                    >`:p}
        </div>
        ${u.length?o`<dl>
                ${u.map(([f,g])=>o`<dt>${f}</dt>
                      <dd>${g}</dd>`)}
              </dl>`:p}
        ${r?p:o`<details>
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
        ${Sr(this.host.online,e.serial,this.host.online.result?.devices[e.serial]?.model||e.model,a.active_firmware_version,t)}
      </section>
      <p class="meta">
        Firmware actions require administrator access. Refresh status before
        making changes.
      </p>
      ${m?o`<section class="group" aria-label="Commit">
              <h3>Commit</h3>
              ${h("Commit firmware","commit","commit",`Keep ${a.active_firmware_version} as the running firmware.`)}
              ${a.time_to_rollback!==null?h("Stop automatic rollback","stop_auto","stopAuto","Stop the rollback timer without committing."):p}
            </section>`:p}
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
              ${h(`Roll back to ${l}`,"rollback","rollback","Restart into the previous firmware and its configuration.")}
            </section>`:p}
      ${r?p:o`<section
              class="group"
              data-tone="danger"
              aria-label="Danger zone"
            >
              <h3>Danger zone</h3>
              ${l!==null&&a.is_committed===!0?h("Purge previous firmware","purge","purge",`Remove ${l}; rolling back is no longer possible.`):p}
              ${h("Factory default","factory_default","factoryDefault","Reset settings and applications. A hard reset also resets the network address.")}
            </section>`}
    `}renderConfirm(e,t,i){let n=this.interfaces.state,a=n.firmwareConfirm;if(!a)return p;let r={upgrade:"",commit:"",rollback:"The device reboots and restores the previous configuration; application data is not rolled back.",purge:"The previous firmware is removed and rollback will no longer be possible.",stop_auto:"Stopping the timer does not commit the firmware.",factory_default:"The device reboots and removes or resets applications. Hard reset also resets the network address."}[a];return M({id:a,question:`${i} on ${O(e)} (${e.serial})?`,details:r?o`<p>${r}</p>
            ${a==="factory_default"?o`<label
                    >Reset mode
                    ${F({value:n.firmwareMode==="hard"?"hard":"soft",options:[{value:"soft",label:"Soft"},{value:"hard",label:"Hard"}],disabled:n.firmwarePending,onChange:c=>this.interfaces.update({firmwareMode:c})})}</label
                  >`:p}`:p,confirm:`Confirm ${a.replace("_"," ").replace("stop auto","stop")}`,variant:a==="factory_default"||a==="purge"?"danger":"brand",busy:n.firmwarePending,disabled:!t,onConfirm:()=>{this.interfaces.firmware.write(e.serial)},onCancel:()=>this.interfaces.update({firmwareConfirm:null})})}renderFirmwareUpgrade(e,t){let i=this.interfaces.state,n=this.interfaces.firmware,a=this.views.data(e.serial).interfaceResults?.get("firmware_management"),r=wt(a)?a.status:null,c=r?.active_firmware_part===null,l=t&&!i.firmwarePending&&r!==null&&r.is_committed!==!1&&this.views.resultStatus(e.serial,"firmware_management")==="fresh",d=[...this.interfaces.firmwareMatches(e.serial)].sort((y,b)=>me(y.image.version,b.image.version)),h=i.firmwareImage?d.find(y=>y.image.filename===i.firmwareImage?.filename)??null:null,u=i.firmwareImage?i.firmwareImage.version||i.firmwareImage.filename:i.firmwareFile?.name??"",m=["default","never"].includes(i.firmwareRollback)?i.firmwareRollback:"minutes",f={none:"Keep settings",soft:"Soft factory default",hard:"Hard factory default"}[i.firmwareMode],g={default:"commit by device default",never:"commit manually",boot:"commit on boot",started:"commit after startup"}[i.firmwareCommit],$=m==="default"?"default rollback":m==="never"?"no automatic rollback":`roll back after ${i.firmwareRollback||"?"} minutes`,D=y=>y==="newer"?o`<span class="badge" data-kind="success">Newer</span>`:y==="older"?o`<span class="badge" data-kind="warning"
              >Older · downgrade</span
            >`:o`<span class="badge">Version unknown</span>`;return o`
      <axis-dialog
        class="firmware-upgrade"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"firmware-upgrade-dialog"}
        .heading=${`Upgrade ${O(e)}`}
        .subheading=${S(e.model,e.serial,r&&`running ${r.active_firmware_version}`)}
        .closeDisabled=${i.firmwarePending}
        .preventDrops=${!0}
        @axis-close=${n.closeUpgrade}
        @axis-cancel=${n.closeUpgrade}
        .content=${o`
          ${v("error",!l&&!i.firmwarePending&&"Firmware status is not fresh, the device is disconnected, or the active firmware needs to be committed. Close this dialog and refresh the interface before upgrading.")}
          <fieldset ?disabled=${!l}>
            <legend><h3>1 · Choose an image</h3></legend>
            ${d.map(y=>o`<label
                  class="group choice"
                  ?data-selected=${y===h}
                >
                  <input
                    type="radio"
                    name="firmware-image"
                    .checked=${y===h}
                    @change=${()=>n.chooseImage(y)}
                  />
                  <span class="row-text">
                    <span>${y.image.version||"Unknown version"}</span>
                    <span class="meta"
                      >${y.image.filename} · server folder</span
                    >
                  </span>
                  ${D(y.comparison)}
                </label>`)}
            ${d.length?p:o`<p>No images for this model are in the firmware folder. Download one from Published releases, or upload a file.</p>`}
            ${tt({label:"Firmware file drop area",title:i.firmwareFile?`Upload ${i.firmwareFile.name}`:"Upload a .bin file",hint:"Drop a file here or choose one \xB7 up to 1 GiB",accept:".bin",disabled:!l,dragging:i.firmwareDragging,selected:i.firmwareFile!==null,onDragging:y=>this.interfaces.update({firmwareDragging:y}),onFiles:y=>n.selectFile(y),onOther:()=>this.interfaces.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Drop one firmware file."})})}
            <p class="meta">
              Images are matched by model and image metadata. The device checks
              signatures and compatibility.
            </p>
          </fieldset>
          ${u?o`<section
                  class="group"
                  aria-labelledby="firmware-summary-heading"
                >
                  <h3 id="firmware-summary-heading">2 · What will happen</h3>
                  <p>
                    ${r?.active_firmware_version??"Unknown"} → ${u}
                  </p>
                  <ul>
                    <li>
                      The device reboots and is unreachable for a few minutes.
                    </li>
                    ${!c&&r?.inactive_firmware_version?o`<li>The previous firmware (${r.inactive_firmware_version}) is removed, even if the upgrade fails.</li>`:p}
                    ${i.firmwareDowngrade&&i.firmwareMode!=="hard"?o`<li class="warning">Keeping settings is not supported when downgrading; a hard factory default is recommended.</li>`:p}
                    <li>
                      ${i.firmwareMode==="none"?"Settings are kept.":i.firmwareMode==="soft"?"Settings are reset except the network address; applications are removed or reset.":"All settings are reset, including the network address; applications are removed."}
                    </li>
                  </ul>
                </section>`:p}
          <section aria-label="Upgrade options">
            <div class="split">
              <div class="row-text">
                <h3>${u?"3 \xB7 Options":"Options"}</h3>
                <p class="meta">
                  ${c?f:`${f} \xB7 ${g} \xB7 ${$}`}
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
                      ${F({value:i.firmwareMode,options:[{value:"none",label:"Keep settings"},{value:"soft",label:"Soft factory default",disabled:c},{value:"hard",label:"Hard factory default"}],disabled:!l,onChange:y=>this.interfaces.update({firmwareMode:y})})}</label
                    >
                    ${c?p:o`<label
                              >Commit
                              ${F({value:i.firmwareCommit,options:[{value:"default",label:"Device default"},{value:"never",label:"Manually"},{value:"boot",label:"On boot"},{value:"started",label:"After startup"}],disabled:!l,onChange:y=>this.interfaces.update({firmwareCommit:y})})}</label
                            >
                            <div class="field-action">
                              <label
                                >Automatic rollback
                                ${F({value:m,options:[{value:"default",label:"Device default"},{value:"never",label:"Never"},{value:"minutes",label:"After minutes"}],disabled:!l,onChange:y=>this.interfaces.update({firmwareRollback:y==="minutes"?"":y,firmwareFileError:""})})}</label
                              >
                              ${m==="minutes"?o`<label
                                      >Rollback after minutes
                                      <input
                                        type="number"
                                        min="1"
                                        inputmode="numeric"
                                        .value=${i.firmwareRollback}
                                        ?disabled=${!l}
                                        @input=${y=>this.interfaces.update({firmwareRollback:y.currentTarget.value,firmwareFileError:""})}
                                    /></label>`:p}
                            </div>`}
                  </div>`:p}
          </section>
          ${v("error",i.firmwareFileError)}
          ${v("status",i.firmwarePending&&"Uploading firmware and requesting upgrade\u2026")}
          <p class="meta">firmware_management · upgrade</p>
          <div class="actions">
            <axis-button
              variant="brand"
              .busy=${i.firmwarePending}
              ?disabled=${!l||!u}
              @click=${()=>{this.interfaces.update({firmwareConfirm:"upgrade"}),n.write(e.serial)}}
              >${i.firmwareImage?`${i.firmwareDowngrade?"Downgrade":"Upgrade"} to ${u}`:i.firmwareFile?"Upgrade with file":"Choose an image"}</axis-button
            >
            <axis-button
              ?disabled=${i.firmwarePending}
              @click=${n.closeUpgrade}
              >Cancel</axis-button
            >
          </div>
        `}
      ></axis-dialog>
    `}};var wo=["GetAudioCodecs","GetCallStatus","GetCallStatuses","GetDTMFConfiguration","GetDTMFConfigurations","GetDTMFEvent","GetDTMFEvents","GetDTMFTrigger","GetDTMFTriggers","GetDefaultAudioCodecs","GetSIPAccount","GetSIPAccountStatus","GetSIPAccountStatuses","GetSIPAccounts","GetSIPConfiguration","GetServiceCapabilities","GetSupportedAudioCodecs","GetSupportedMediaEncryptionModes","GetSupportedSIPAccountAttributes","GetSupportedSIPConfigurationAttributes","GetVMSCallConfiguration"],yo=["Call","RemoveDTMFConfiguration","RemoveDTMFConfigurations","RemoveDTMFEvent","RemoveDTMFEvents","RemoveDTMFTrigger","RemoveDTMFTriggers","RemoveSIPAccount","RemoveSIPAccounts","SetAudioCodecs","SetDTMFConfiguration","SetDTMFConfigurations","SetDTMFEvent","SetDTMFEvents","SetDTMFTrigger","SetDTMFTriggers","SetSIPAccount","SetSIPAccounts","SetSIPConfiguration","SetVMSCallConfiguration","TerminateCall"],U=s=>typeof s=="string"?s:"",Lt=s=>e=>k(e.capabilities,s)===!0,vn=s=>s===!0?"On":s===!1?"Off":"Not reported",So=(s,e)=>Array.isArray(s)?e:"The device did not tell.",$o=(s,e)=>Array.isArray(s)?T(s).filter(e).length:"Not reported",Ft={action:"Save",changes:!0,rereads:!0,done:()=>"Settings saved."},xo=(s,e)=>({...Ft,id:`${s.name}:${e?String(e.Id):""}`,title:e?`Settings of ${s.title(e)}`:`Add ${/^[aeiou]/.test(s.what)?"an":"a"} ${s.what}`,method:`Set${s.name}`,settings:{argument:s.name,from:()=>({...s.defaults,...e}),whole:!0,adds:!e},sections:s.sections,done:()=>`The ${s.what} is ${e?"saved":"added"}.`}),Ic=(s,e,t)=>({id:`remove:${s.name}:${String(e.Id)}`,label:"Remove",name:`Remove ${s.title(e)}`,variant:"danger",method:`Remove${s.name}`,arguments:{[`${s.name}Id`]:e.Id},question:{question:`Remove the ${s.what} ${s.title(e)}?`,details:t,confirm:"Confirm removal"},done:`The ${s.what} is removed.`,rereads:!0}),es=(s,e,t,i)=>({id:s.name,...i,empty:So(e,`There are no ${s.what}s.`),items:T(e).map(n=>{let{facts:a,warning:r}=t(n);return{name:s.title(n),facts:a,form:xo(s,n),actions:[Ic(s,n,r)]}}),add:xo(s)}),xn={name:"DTMFEvent",what:"event",defaults:{},title:s=>U(s.Name)||String(s.Id),sections:[{fields:[{path:"Name",label:"Name",hint:"What it is about, such as Open the door",kind:"text",required:!0}]}]},is={name:"DTMFTrigger",what:"trigger",defaults:{},title:s=>U(s.DTMFSequence)||String(s.Id),sections:[{fields:[{path:"DTMFSequence",label:"Tones",hint:"0 to 9, A to D, * and #. Two triggers cannot have the same.",kind:"text",required:!0},{path:"DTMFEventId",label:"Event that they send",kind:"choice",required:!0,choices:s=>ss(xn,s.dtmf_events)}]}]},Cn={name:"DTMFConfiguration",what:"configuration",defaults:{RFC2833:!0,RFC2976:!0},title:s=>U(s.Name)||String(s.Id),sections:[{fields:[{path:"Name",label:"Name",kind:"text",required:!0},{path:"RFC2833",label:"Listen for tones in the sound",hint:"RTP",kind:"switch"},{path:"RFC2976",label:"Listen for tones in messages",hint:"SIP INFO",kind:"switch"},{path:"DTMFTriggerId",label:"Triggers that work",kind:"set",choices:s=>ss(is,s.dtmf_triggers)}]}]},bn={name:"SIPAccount",what:"account",defaults:{Enabled:!0},title:s=>U(s.Name)||U(s.CallerId)||U(s.UserId)||U(s.Username)||String(s.Id),sections:[{fields:[{path:"Name",label:"Name",kind:"text"},{path:"UserId",label:"User ID",hint:"Its number or name at the server, or any name for direct calls",kind:"text",required:!0},{path:"Password",label:"Password",kind:"password"},{path:"CallerId",label:"Caller ID",hint:"What the receiver sees",kind:"text"},{path:"Enabled",label:"Use the account",kind:"switch"},{path:"IsDefault",label:"Default account",hint:"For calls that do not say which",kind:"switch"}]},{title:"Server",text:"Without a registrar and a domain the account calls other devices directly.",fields:[{path:"Registrar",label:"Registrar",kind:"text"},{path:"PublicDomain",label:"Domain",kind:"text"},{path:"AuthenticationId",label:"Name to sign in with",hint:"The user ID when it is empty",kind:"text"},{path:"SecondaryRegistrar",label:"Backup registrar",kind:"text"},{path:"SecondaryPublicDomain",label:"Backup domain",kind:"text"},{path:"SIPProxies",label:"Proxies",hint:"A list of SIPProxy, in the order that calls go through them",kind:"json",holds:"list"}]},{title:"Connection",fields:[{path:"Transport",label:"Set up calls with",kind:"choice",choices:()=>[{value:"udp",label:"UDP"},{value:"tcp",label:"TCP"},{value:"tls",label:"TLS, which is encrypted"}]},{path:"SIPSEnabled",label:"Use secure addresses",hint:"SIPS, which needs TLS",kind:"switch"},{path:"MediaEncryption",label:"Encrypt sound and video",hint:"It needs TLS",kind:"choice",choices:s=>$t(ue(s.media_encryption),{None:"Never",SRTPBestEffort:"When the receiver can",SRTPMandatory:"Always"})},{path:"VerifyServerCertificate",label:"Check the server's certificate",hint:"For all accounts with TLS, as the next two",kind:"switch"},{path:"Certificate",label:"Certificate of the device",kind:"text"},{path:"EncryptionProtocols",label:"Versions of TLS",hint:"TLSv1, TLSv12 and TLSv13, with commas between them",kind:"text"},{path:"PrioritizeIPv6",label:"Use IPv6 before IPv4",kind:"switch"}]},{title:"During calls",fields:[{path:"DTMFConfigurationId",label:"What tones do",kind:"choice",choices:s=>[{value:"",label:"Nothing"},...ss(Cn,s.dtmf_configurations)]},{path:"StreamParameters",label:"Video",hint:"Such as resolution=640x480&fps=25",kind:"text"},{path:"AllowMWI",label:"Let the server change the port with a message",hint:"MWI",kind:"switch"}]},{title:"Attributes",fields:s=>xt("Attribute",s.sip_account_attributes)}]};function ss(s,e){return T(e).map(t=>({value:String(t.Id),label:s.title(t)}))}var ts=(s,e,t)=>T(e).filter(t).map(s.title).join(", "),Tc=["Idle","Terminated","Terminating"],Co=s=>!Tc.includes(U(s.CallState));function wn(s){let e=[...T(s.audio_codecs),...T(s.supported_audio_codecs),...T(s.default_audio_codecs)],t=({Name:i,SampleRate:n})=>{let a=e.flatMap(r=>r.Name===i&&r.SampleRate!==void 0?[r.SampleRate]:[]);return new Set(a).size>1&&n!==void 0?`${String(i)}/${String(n)}`:String(i)};return{lines:i=>T(i).map(t),codec:i=>e.find(n=>t(n)===i)??{Name:i}}}var yn=(s,e)=>({path:s,label:e,hint:"0 when they do not count",kind:"number"}),ko={name:"call_service",title:"Call service",reads:wo,changes:yo,overview:s=>{let e=T(s.sip_account_statuses).find(t=>t.IsDefault===!0);return[["SIP",vn(k(s.sip_configuration,"SIPEnabled"))],["Incoming calls",vn(k(s.sip_configuration,"AllowIncomingCalls"))],["VMS calls",vn(k(s.vms_call_configuration,"Enabled"))],["Calls now",$o(s.calls,Co)],["Accounts",$o(s.sip_accounts,()=>!0)],["Default account",e?S(U(e.SIPURI),U(e.StatusText)):"Not reported"]]},groups:[{id:"calls",title:"Calls",text:"Make and end calls, and see those that go on or ended recently",follow:"data",lists:({calls:s})=>[{id:"calls",title:"Now and recently",empty:So(s,"There are no calls."),items:T(s).map(e=>{let t=U(e.RemoteURI)||String(e.CallId);return{name:t,facts:S(U(e.Direction),U(e.CallType),U(e.CallState),e.CallStateReason!==e.CallState&&U(e.CallStateReason),oe(U(e.StartTime))),actions:Co(e)?[{id:`end:${String(e.CallId)}`,label:"End call",name:`End call with ${t}`,method:"TerminateCall",arguments:{CallId:e.CallId},done:`Ended the call with ${t}.`,rereads:!0}]:[]}})}],blocks:[{id:"Call",title:"Make a call",text:"VMS_CALL calls a video management system, and works without SIP.",method:"Call",changes:!0,rereads:!0,action:"Call",sections:[{fields:[{path:"To",label:"Address",hint:"Such as sip:6002@example.com, or VMS_CALL",kind:"text",suggestions:()=>["VMS_CALL"],required:!0},{path:"SIPAccountId",label:"Account",hint:"The default one when it is not set",kind:"choice",choices:s=>ss(bn,s.sip_accounts)}]}],done:()=>"Calling."}]},{id:"sip",title:"SIP",text:"Who may call, ports, and routers in between",shown:Lt("SIP"),blocks:[{...Ft,id:"sip",method:"SetSIPConfiguration",settings:{argument:"SIPConfiguration",from:s=>s.sip_configuration},sections:[{fields:[{path:"SIPEnabled",label:"Use SIP",kind:"switch"},{path:"CallingTimeout",label:"Seconds before a call that nobody answers ends",kind:"number",min:1,max:600}]},{title:"Incoming calls",fields:[{path:"AllowIncomingCalls",label:"Let others call the device",kind:"switch"},{path:"ApplyAccessList",label:"Use the list of addresses",kind:"switch"},{path:"AccessListPolicy",label:"Addresses in the list",kind:"choice",choices:()=>[{value:"Allow",label:"Are the only ones that may call"},{value:"Block",label:"May not call"}]},{path:"AccessList",label:"List of addresses",hint:"One on each line",kind:"names"}]},{title:"Ports",fields:[$n("SIPPort","Calls that are not encrypted"),$n("SIPTLSPort","Encrypted calls"),$n("RTPStartPort","The first one for sound and video")]},{title:"Through a router",fields:[{path:"ICEEnabled",label:"Use ICE",kind:"switch"},{path:"STUNEnabled",label:"Use STUN",kind:"switch"},{path:"STUNServers",label:"STUN servers",hint:"One on each line",kind:"names",of:"Server"},{path:"TURNEnabled",label:"Use TURN",kind:"switch"},{path:"TURNServers",label:"TURN servers",hint:"A list of TURNServer",kind:"json",holds:"list"}]},{title:"Attributes",fields:s=>xt("Attribute",s.sip_attributes)},{title:"Replaced, or for future use",text:"Axis has replaced the first two with the list of addresses above, and says that the others are for future use.",fields:[{path:"ApplyAllowedURIs",label:"Let only allowed addresses call",kind:"switch"},{path:"AllowedURIs",label:"Allowed addresses",hint:"One on each line",kind:"names"},{path:"ApplyUserAuthentication",label:"Ask callers to sign in",kind:"switch"},{path:"AllowedUsers",label:"Allowed users",hint:"A list of UserAuthentication, which Axis does not document",kind:"json",holds:"list"}]}],question:s=>{let e=t=>k(s,`SIPConfiguration.${t}`)===!0;return e("AllowIncomingCalls")?{question:"Let others call the device?",details:"Everyone who can reach its SIP ports can call it, unless the list of addresses keeps them out.",confirm:"Confirm settings"}:e("SIPEnabled")?{question:"Turn on SIP?",details:"It is off from the factory, for security. The device then listens on its SIP ports.",confirm:"Confirm settings"}:null}}]},{id:"accounts",title:"SIP accounts",text:"Who the device calls as, and whether the server knows it",shown:Lt("SIP"),lists:s=>[es(bn,s.sip_accounts,e=>{let t=T(s.sip_account_statuses).find(i=>i.SIPAccountId===e.Id);return{facts:S(U(t?.SIPURI)||String(e.UserId??""),U(t?.StatusText),e.IsDefault===!0&&"default",e.Enabled===!1&&"not used"),warning:T(s.sip_accounts).length===1?"It is the last one. The device then makes one for direct calls.":void 0}},{title:"Accounts"})],blocks:[]},{id:"dtmf",title:"Tones in calls",text:"What happens when somebody presses keys during a call (DTMF)",shown:Lt("DTMF"),lists:s=>[es(xn,s.dtmf_events,e=>{let t=ts(is,s.dtmf_triggers,i=>i.DTMFEventId===e.Id);return{facts:S(t&&`Sent by ${t}`,String(e.Id)),warning:t&&`The trigger ${t} then has no event to send.`}},{title:"Events",text:"A rule in the device, or an application, does something when the event comes, such as opening a door."}),es(is,s.dtmf_triggers,e=>{let t=ts(Cn,s.dtmf_configurations,n=>ue(n.DTMFTriggerId).includes(String(e.Id))),i=T(s.dtmf_events).find(n=>n.Id===e.DTMFEventId);return{facts:S(`Sends ${i?xn.title(i):String(e.DTMFEventId)}`,String(e.Id)),warning:t&&`The configuration ${t} has it.`}},{title:"Triggers",text:"The tones that send an event."}),es(Cn,s.dtmf_configurations,e=>{let t=ts(bn,s.sip_accounts,i=>i.DTMFConfigurationId===e.Id);return{facts:S(ts(is,s.dtmf_triggers,i=>ue(e.DTMFTriggerId).includes(String(i.Id)))||"No triggers",t&&`used by ${t}`,String(e.Id)),warning:t&&`The account ${t} uses it.`}},{title:"Configurations",text:"The triggers that work in the calls of an account. Choose one in the settings of the account."})],blocks:[]},{id:"vms",title:"VMS calls",text:"When a call to a video management system is active",blocks:[{...Ft,id:"vms",text:"A call is active when there are at least this many streams of one kind. Each kind that is reached makes a call of its own.",method:"SetVMSCallConfiguration",settings:{argument:"VMSCallConfiguration",from:s=>s.vms_call_configuration,whole:!0},sections:[{fields:[{path:"Enabled",label:"Allow VMS calls",kind:"switch"},yn("AudioFromNetworkToDeviceStreams","Audio streams to the device"),yn("AudioFromDeviceToNetworkStreams","Audio streams from the device"),yn("VideoFromDeviceToNetworkStreams","Video streams from the device"),{path:"Timeout",label:"Seconds before a call that nobody answers ends",kind:"number",min:1}]}]}]},{id:"codecs",title:"Audio codecs",text:"What the device offers in a SIP call, in the order that it prefers",shown:Lt("AudioCodec"),facts:s=>{let e=t=>wn(s).lines(t).join(", ")||"Not reported";return[["The device has",e(s.supported_audio_codecs)],["From the factory",e(s.default_audio_codecs)]]},blocks:[{...Ft,id:"codecs",method:"SetAudioCodecs",settings:{argument:"AudioCodec",from:s=>({lines:wn(s).lines(s.audio_codecs)})},call:(s,e)=>({method:"SetAudioCodecs",arguments:{AudioCodec:ue(k(s,"AudioCodec.lines")).map(wn(e).codec)}}),sections:[{fields:[{path:"lines",label:"Codecs",hint:"One on each line, the preferred one first",kind:"names",required:!0}]}]}]},{id:"json",title:"JSON and methods",text:"The SIP settings, and any method, by the names that Axis documents",blocks:[{...Ft,id:"json",title:"All SIP settings",text:"A setting that is left out keeps its value. A password shows as [redacted], and the device keeps it when it is left like that.",method:"SetSIPConfiguration",settings:{argument:"SIPConfiguration",from:s=>s.sip_configuration},shown:Lt("SIP"),sections:[{fields:[{path:"",label:"Settings",kind:"json",holds:"object"}]}],question:()=>({question:"Write all these settings to the device?",details:"The device refuses names and values that it does not know.",confirm:"Confirm settings"})},...Li(wo,yo)]}]};function $n(s,e){return{path:s,label:e,kind:"number",min:1,max:65535}}var Mc=s=>s.configuration,It={method:"UpdateConfiguration",settings:{argument:"Configuration",from:Mc},action:"Save",changes:!0,rereads:!0,done:()=>"Settings saved."},Ot=(s,e=[])=>t=>{let i=ue(k(t.capabilities,s));return i.length?i:[...e]},Ee=(s,e=[])=>t=>Fi(Ot(s,e)(t)),Ao=(s,e)=>t=>$t(Ot(s,Object.keys(e))(t),e),Tt=s=>e=>k(e.capabilities,s)===!0,ns=s=>e=>{let t=Ot("AccesscontrolIntegrationProtocols")(e);return!t.length||t.includes(s)},V="CardReaderConfiguration",xe=`${V}.WiegandConfiguration`,De=`${V}.OutputFormat`,_o=`${V}.IPAccessConfiguration`,Sn=(s,e)=>({path:`${xe}.${s}`,label:e,kind:"choice",choices:Ee("SupportedIOPins",["I1","I2","I3","I4"])}),Be=(s,e)=>({path:`${xe}.${s}`,label:e,kind:"text",suggestions:Ot("SupportedColorNames")}),Po=(s,e)=>({path:`${De}.Custom.${s}`,label:e,kind:"choice",choices:Ee("SupportedParityType",["None","Even","Odd","Fix0","Fix1"])}),Oc=["AccessDenied","AccessGranted","AccessGrantedAndRequire","Alarm","AuthenticationFailed","Custom","DoorLocked","DoorOpenTooLong","DoorPreAlarmWarning","DoorUnlocked","EarlyRFID","Fault","Idle","InvalidCredential","LowlevelControl","Ok","Other","PINPadCancel","PINPadRequest","Processing","Progress","RequireCard","RequireInteraction","RequirePIN","Warning"],Do=s=>T(k(s.capabilities,"SupportedCards")).flatMap(e=>typeof e.Name=="string"?[{value:e.Name,label:[typeof e.DisplayName=="string"?e.DisplayName:e.Name,e.Category==="LowFrequency"?"125 kHz":e.Category==="HighFrequency"?"13.56 MHz":""].filter(Boolean).join(" \xB7 ")}]:[]),Eo={path:"timestamp",label:"Time of the event",hint:"As the event says it, to get exactly what the event is about",kind:"text"},Nc=s=>`Registered for ${String(k(s,"Timeout"))} seconds. Keep it alive before then.`,Mt=s=>s===!0?"Yes":s===!1?"No":"Not reported",kn=s=>typeof s=="number"?s:"Not reported",Ro=["GetCardData","GetCardReaderConfiguration","GetConfiguration","GetCurrentReaders","GetDefaultTagTypes","GetLastKeySequence","GetLastTag","GetServerReport","GetServiceCapabilities","GetSupportedTagTypes","GetTag"],Lo=["InjectKeySequence","InjectTag","KeepAliveReader","ProbeIPAccessConfiguration","RegisterReader","SetConfiguration","SetUiFeedback","UnregisterReader","UpdateConfiguration","UpdateIPAccessConfiguration"],To={name:"intercom",title:"Intercom service",reads:Ro,changes:Lo,limits:s=>Hr(k(s.capabilities,"IntegerValidators")),overview:({capabilities:s,report:e})=>[["Call button",Mt(k(s,"CallButton"))],["The button calls a VMS",Mt(k(e,"CallButtonInformation.VMSCallEnabled"))],["Contacts that the button calls",kn(k(e,"CallButtonInformation.NumberOfRecipients"))],["Contacts",kn(k(e,"ContactsInformation.NumberOfContacts"))],["Organizations",kn(k(e,"ContactsInformation.NumberOfOrganizations"))],["Keypad for PIN codes",Mt(k(s,"PinKeypad"))],["Keypad for calls",Mt(k(s,"CallKeypad"))],["Card reader",Mt(k(s,"Reader"))]],groups:[{id:"activity",title:"Activity",text:"Events, and calls that others make to the service",follow:"log",blocks:[]},{id:"json",title:"JSON and methods",text:"All settings, and any method, by the names that Axis documents",blocks:[{...It,id:"json",title:"All settings",method:"SetConfiguration",text:"A password shows as [redacted], and the device keeps it when it is left like that.",sections:[{fields:[{path:"",label:"Settings",kind:"json",holds:"object"}]}],question:()=>({question:"Write all these settings to the device?",details:"The device refuses names and values that it does not know.",confirm:"Confirm settings"})},...Li(Ro,Lo)]},{id:"calls",title:"Calls and sounds",text:"The call button, contacts, ringtones and the beeper",blocks:[{...It,id:"calls",sections:[{title:"Call button",fields:s=>[{path:"CallButtonIdleBehavior",label:"Its light when nobody uses it",kind:"choice",choices:Ee("SupportedCallButtonIdleBehavior",["Automatic","Off","On"])},...T(k(s.configuration,"CallButtonConfigurations")).flatMap((e,t,i)=>{let n=`CallButtonConfigurations.${t}`,a=i.length>1?` (${t+1})`:"";return[{path:`${n}.suppressionMode`,label:`It can end a call${a}`,kind:"choice",choices:()=>[{value:"None",label:"Always"},{value:"Timeout",label:"After a while"},{value:"NeverHangUp",label:"Never"}]},{path:`${n}.suppressionTimeout`,label:`Seconds before it can end a call${a}`,kind:"number",min:0},{path:`${n}.callButtonKeyTrigger`,label:`Its key${a}`,hint:"C is the call button",kind:"text"}]})]},{title:"Contacts and visitors",fields:[{path:"CallTriggersEnabled",label:"Use the triggers of contacts",kind:"switch"},{path:"CallByNumbersEnabled",label:"Allow calls to numbers that are not contacts",kind:"switch"},{path:"DefaultContactSorting",label:"Sort contacts by",kind:"choice",choices:Ao("SupportedDefaultContactSorting",{SortByFirstName:"First name",SortByLastName:"Last name"})},{path:"DefaultNameFormat",label:"Show names with",kind:"choice",choices:Ao("SupportedDefaultNameFormat",{FirstNameFirst:"First name first",LastNameFirst:"Last name first"})},{path:"PresenceTimeout",label:"Seconds before a visitor has left",kind:"number",min:2,max:86400}]},Io("Outgoing"),Io("Incoming"),{title:"Keys, cards and the beeper",fields:[{path:"FeedbackEnabled",label:"Play a sound for keys and cards",kind:"switch"},An("FeedbackGain",10),{path:"BeeperEnabled",label:"Let the access control system beep",hint:"Wiegand and OSDP",kind:"switch"},An("BeeperGain",0)]}]}]},{id:"cards",title:"Card types and card data",text:"Which cards are read, and what events tell about them",shown:Tt("Reader"),blocks:[{...It,id:"cards",question:s=>{let e=[["SensitiveRFIDEventEnabled","card IDs and numbers"],["SensitivePINEventEnabled","PIN codes"]].flatMap(([t,i])=>k(s,`Configuration.${V}.${t}`)===!0?[i]:[]);return e.length?{question:`Include ${e.join(" and ")} in events?`,details:"Everyone who may follow the events of the device sees them.",confirm:"Confirm settings"}:null},sections:[{fields:[{path:`${V}.CardTypes`,label:"Card types that are read",hint:"Leave out those that are not used.",kind:"set",choices:Do}]},{title:"Events",fields:[{path:`${V}.SensitiveRFIDEventEnabled`,label:"Include card IDs and numbers in events",kind:"switch"},{path:`${V}.SensitivePINEventEnabled`,label:"Include PIN codes in events",kind:"switch"}]},{title:"Compatibility",fields:({capabilities:s})=>xt(`${V}.CompatibilityConfiguration.CompatibilityConfigs`,k(s,"CompatibilityConfigs"))},{title:"Data on cards",text:"How to read data from cards, as a list of CardDataConfig with the names that Axis documents.",fields:[{path:`${V}.CardDataConfigs`,label:"Card data",kind:"json",holds:"list"}]}]},{id:"GetDefaultTagTypes",title:"Card types from the factory",method:"GetDefaultTagTypes",changes:!1,action:"Read factory card types",sections:[],reply:s=>k(s,"CardTypes")}]},{id:"tags",title:"Cards and keys",text:"Read the last ones, or act as if one was used",blocks:[{id:"GetTag",title:"Last card",method:"GetTag",call:s=>({method:s.timestamp?"GetTag":"GetLastTag",arguments:s}),changes:!1,action:"Read last card",sections:[{fields:[{path:"ReaderId",label:"Reader",hint:"Any reader when it is empty",kind:"text",suggestions:Fo},Eo]}],reply:s=>k(s,"Tag")},{id:"GetCardData",title:"Data on a card",method:"GetCardData",changes:!1,action:"Read card data",sections:[{fields:[{path:"DataConfigNames",label:"Names of card data",hint:"One on each line",kind:"names"},{path:"CardDataConfigs",label:"Other card data",hint:"A list of CardDataConfig that the device does not store",kind:"json",holds:"list"}]}],reply:s=>k(s,"CardData")},{id:"InjectTag",title:"Act as if a card was shown",method:"InjectTag",call:({Tag:s,...e})=>({method:"InjectTag",arguments:{Tag:{BitCount:4*String(k(s,"TagUid")).length,...s},...e}}),changes:!0,action:"Show card",sections:[{fields:[{path:"Tag.TagUid",label:"Card ID",hint:"Hexadecimal",kind:"text",required:!0},{path:"Tag.BitCount",label:"Bits in the ID",hint:"Four for each digit when it is empty",kind:"number",min:1,max:256},{path:"Tag.TagType",label:"Card type",kind:"choice",choices:Do},{path:"Tag.ReaderId",label:"Reader",hint:"Not Internal when the intercom's own reader is masked",kind:"text",suggestions:Fo},{path:"Tag.FacilityCode",label:"Facility code",kind:"text"},{path:"Tag.CardNumber",label:"Card number",kind:"text"},{path:"Tag.Format",label:"Format",kind:"choice",choices:Ee("SupportedCardOutputFormat",["Raw"])},{path:"CardData",label:"Card data",hint:"A list of CardData",kind:"json",holds:"list"}]}],question:s=>({question:`Show the card ${String(k(s,"Tag.TagUid"))} to the intercom?`,details:"It can open a door.",confirm:"Confirm card"}),done:()=>"Card shown."},{id:"GetLastKeySequence",title:"Last keys",method:"GetLastKeySequence",changes:!1,action:"Read last keys",sections:[{fields:[{path:"Source",label:"Source",hint:"Any source when it is empty",kind:"text",suggestions:()=>["Internal","Unknown"]},Eo]}],reply:s=>s},{id:"InjectKeySequence",title:"Act as if keys were pressed",method:"InjectKeySequence",changes:!0,action:"Press keys",sections:[{fields:[{path:"KeySequence",label:"Keys",hint:"End with # for a PIN, or with C for a call",kind:"text",required:!0},{path:"Source",label:"Source",hint:"Who presses them, for events",kind:"text"}]}],question:s=>({question:`Press ${String(s.KeySequence)} on the intercom?`,details:"It can open a door or make a call.",confirm:"Confirm keys"}),done:()=>"Keys pressed."}]},{id:"wiring",title:"Connection to access control",text:"Wiegand, OSDP or the network, PIN codes, and the format of cards",blocks:[{...It,id:"wiring",question:s=>{let e=k(s,`Configuration.${V}.Protocol`);return e===void 0?null:e==="None"?{question:"Stop sending cards and codes?",details:"They do not reach the access control system any more.",confirm:"Confirm connection"}:{question:`Send cards and codes with ${String(e)}?`,details:"They only reach an access control system that uses the same.",confirm:"Confirm connection"}},sections:[{fields:[{path:`${V}.Protocol`,label:"Send cards and codes with",kind:"choice",choices:Ee("AccesscontrolIntegrationProtocols",["None","IPAccess","OSDP","Wiegand"])}]},{title:"PIN codes",text:"They have to match the access control system.",shown:Tt("PinKeypad"),fields:[{path:`${V}.PinConfiguration.pinLength`,label:"Digits",hint:"0 turns PIN codes off",kind:"number",min:0,max:32},{path:`${V}.PinConfiguration.pinTimeout`,label:"Seconds to enter it",kind:"number",min:1,max:60}]},{title:"OSDP",shown:ns("OSDP"),fields:[{path:`${V}.OSDPConfiguration.OSDPAddress`,label:"Address",kind:"number",min:0,max:126}]},{title:"Wiegand",shown:ns("Wiegand"),fields:[{path:`${xe}.nbrOfLEDPins`,label:"Wires for the light",kind:"number",min:0,max:2},Sn("LED1Pin","Input for light wire 1"),Sn("LED2Pin","Input for light wire 2"),{path:`${xe}.beeper`,label:"A wire for the beeper is connected",kind:"switch"},Sn("beeperPin","Input for the beeper"),{path:`${xe}.pulseWidth`,label:"Pulse width in \xB5s",kind:"number",min:20,max:100},{path:`${xe}.pulseInterval`,label:"Pulse interval in \xB5s",kind:"number",min:200,max:2e4},{path:`${xe}.frameInterval`,label:"Time between cards in \xB5s",kind:"number",min:2e4,max:1e6},{path:`${xe}.keypressFormat`,label:"Format of PIN codes",kind:"choice",choices:Ee("SupportedKeypressOutputFormatWiegand",["FourBit"])},{path:`${xe}.keypressFacilityCode`,label:"Facility code of PIN codes",kind:"number",min:0,max:65535}]},{title:"Wiegand light colors",text:"A name, or #RRGGBB, for the state of the wires.",shown:ns("Wiegand"),fields:[Be("LEDColorDefault","No wires"),Be("LEDColor0","One wire, 0"),Be("LEDColor1","One wire, 1"),Be("LEDColor00","Two wires, 00"),Be("LEDColor01","Two wires, 01"),Be("LEDColor10","Two wires, 10"),Be("LEDColor11","Two wires, 11")]},{title:"Format of cards",shown:Tt("Reader"),fields:[{path:`${De}.cardFormat`,label:"Send cards as",hint:"The other fields are not used with Raw",kind:"choice",choices:Ee("SupportedCardOutputFormat",["Raw"])},{path:`${De}.cardFacilityCodeOverrideMode`,label:"Replace the facility code",kind:"choice",choices:Ee("SupportedFacilityCodeOverrideMode",["Auto","Optional","Override"])},{path:`${De}.cardFacilityCode`,label:"Facility code to use",kind:"number",min:0}]},{title:"Custom format of cards",shown:s=>Tt("Reader")(s)&&Ot("SupportedCardOutputFormat",["Custom"])(s).includes("Custom"),fields:[{path:`${De}.Custom.facilityCodeSize`,label:"Bits in the facility code",kind:"number",min:0},{path:`${De}.Custom.cardNumberSize`,label:"Bits in the card number",kind:"number",min:0},Po("startParity","Parity at the start"),{path:`${De}.Custom.startParityBits`,label:"Bits it covers, from the first",kind:"number",min:0},Po("stopParity","Parity at the end"),{path:`${De}.Custom.stopParityBits`,label:"Bits it covers, from the last",kind:"number",min:0}]}]}]},{id:"access",title:"Door controller",text:"Which door of a controller on the network the intercom belongs to",shown:ns("IPAccess"),facts:({configuration:s})=>{let e=t=>String(k(s,`${_o}.${t}`)??"")||"Not set";return[["Door",e("RequestAccessConfiguration.Name")],["Controller",e("Address")],["Protocol",e("IPProtocol")]]},blocks:[{id:"ProbeIPAccessConfiguration",title:"Connect to a door controller",text:"The intercom signs in and lists the doors. Nothing is saved until a door is chosen.",method:"ProbeIPAccessConfiguration",changes:!0,action:"Connect",settings:{argument:"IPAccessConfiguration",from:s=>k(s.configuration,_o),whole:!0,unchanged:!0},sections:[{fields:[{path:"Scheme",label:"Connection",kind:"choice",choices:()=>[{value:"https",label:"HTTPS"},{value:"http",label:"HTTP, which is not encrypted"}]},{path:"Address",label:"Address",hint:"With a port if it is not the usual one",kind:"text"},{path:"Username",label:"User name",kind:"text"},{path:"Password",label:"Password",kind:"password"},{path:"VerifyCertificate",label:"Check the controller's certificate",hint:"Without it the login can go to someone else",kind:"switch"}]}],done:s=>[k(s,"Status"),k(s,"StatusText")].filter(e=>typeof e=="string"&&e).join(": "),offers:(s,e)=>({id:"doors",title:"Doors",empty:"No doors were found.",items:T(k(s,"IPAccessOptions")).map(t=>{let i=String(t.Name??t.Id),n=`door:${String(t.Id)}`,a=e?e===n:t.Id===k(s,"SuggestedId");return{name:i,facts:S(String(t.IPProtocol??""),a&&"used now"),actions:[{id:n,label:"Use this door",name:`Use this door: ${i}`,method:"UpdateIPAccessConfiguration",arguments:{Id:t.Id},done:`The intercom belongs to ${i}.`,rereads:!0}]}})})}]},{id:"feedback",title:"Lights, sounds and pictures",text:"Tell a visitor something",blocks:[{id:"SetUiFeedback",title:"Give feedback",text:"The intercom chooses lights and sounds for a kind. It opens no door.",method:"SetUiFeedback",changes:!0,action:"Show feedback",sections:[{fields:[{path:"highlevelFeedbacks.0",label:"Kind",kind:"choice",choices:()=>Fi(Oc)},{path:"text",label:"Text",kind:"text"},{path:"source",label:"Source",hint:"Who gives the feedback",kind:"text"},{path:"ledFeedbacks",label:"Lights",hint:"A list of UiLedFeedback",kind:"json",holds:"list"},{path:"audioFeedback",label:"Sound",hint:"UiAudioFeedback",kind:"json",holds:"object"},{path:"graphicFeedback",label:"Picture",hint:"UiGraphicFeedback",kind:"json",holds:"object"},{path:"attributes",label:"Attributes",hint:"A list of Attribute",kind:"json",holds:"list"}]}],done:s=>k(s,"Result")===!1?"The intercom did not show the feedback.":"Feedback shown."}]},{id:"readers",title:"Readers",text:"Applications that act as readers, and which may send cards",shown:Tt("Reader"),lists:({readers:s})=>[{id:"readers",title:"Readers now",empty:"The device does not list its readers.",items:T(s).map(e=>{let t=String(e.readerId);return{name:t,facts:e.isMasked?"Masked: its cards are not sent":"Its cards are sent",actions:t==="Internal"?[]:[{id:`keep:${t}`,label:"Keep alive",name:`Keep alive ${t}`,method:"KeepAliveReader",arguments:{ReaderId:t},done:`${t} is kept alive.`},{id:`unregister:${t}`,label:"Unregister",name:`Unregister ${t}`,variant:"danger",method:"UnregisterReader",arguments:{ReaderId:t},question:{question:`Unregister ${t}?`,details:"Its cards are no longer used. The list then shows which readers are still masked.",confirm:"Confirm unregistration"},done:`Unregistered ${t}.`,rereads:!0}]}})}],blocks:[{id:"RegisterReader",title:"Register an application as a reader",text:"It can check cards before it sends them on, with Act as if a card was shown.",method:"RegisterReader",changes:!0,action:"Register",rereads:!0,sections:[{fields:[{path:"ReaderId",label:"Name of the reader",kind:"text",required:!0},{path:"DisableInternalReader",label:"Mask the intercom's own reader",kind:"switch"},{path:"MaskedReaderIds",label:"Other readers to mask",hint:"One on each line",kind:"names"},{path:"UnmaskIfLost",label:"Use the masked readers again if the application is lost",kind:"switch"}]}],question:s=>s.DisableInternalReader||s.MaskedReaderIds?{question:`Register ${String(s.ReaderId)} and mask other readers?`,details:s.UnmaskIfLost?"Cards that are shown to a masked reader do not reach the access control system.":"Cards that are shown to a masked reader do not reach the access control system, also after the registration has run out.",confirm:"Confirm registration"}:null,done:Nc},{...It,id:"policy",title:"Readers that may send cards",question:(s,{configuration:e})=>{let t=n=>{let a=`${V}.RegisteredReaderConfiguration.${n}`;return k(s,`Configuration.${a}`)??k(e,a)};if(t("Policy")!=="Fixed")return null;let i=ue(t("ReaderIds")).join(", ");return{question:"Let only the readers in the list send cards?",details:i?`Cards from other readers than ${i} do not reach the access control system.`:"The list is empty, so no cards reach the access control system.",confirm:"Confirm readers"}},sections:[{fields:[{path:`${V}.RegisteredReaderConfiguration.Policy`,label:"Decided by",kind:"choice",choices:()=>[{value:"Auto",label:"The readers that register"},{value:"Fixed",label:"The list below"}]},{path:`${V}.RegisteredReaderConfiguration.ReaderIds`,label:"Readers",hint:"One on each line. Internal is the intercom's own.",kind:"names"}]}]}]}]};function Fo({readers:s}){return T(s).flatMap(({readerId:e})=>typeof e=="string"?[e]:[])}function An(s,e){return{path:s,label:"Volume in dB",kind:"number",min:-20,max:e}}function Io(s){return{title:`${s} calls`,fields:[{path:`${s}RingtoneEnabled`,label:"Play a ringtone",kind:"switch"},An(`${s}RingtoneGain`,10),{path:`${s}Ringtone`,label:"Audio clip",hint:"A path on the device",kind:"text"}]}}var as=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i}renderMdnsSd(e,t,i){let n=tn(i);if(!n)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let a=this.interfaces.state,r=a.mdnsEdit?.serial===e.serial?a.mdnsEdit:null,c=r&&!a.mdnsPending&&(n.enabled!==r.previous.enabled||n.friendly_name!==r.previous.friendly_name),l=t&&!a.mdnsPending&&!a.mdnsScanPending&&!a.mdnsScanConfirming&&!r?.conflict&&!c&&this.views.resultStatus(e.serial,"device_configuration.mdnssd")==="fresh",d=Number(a.mdnsScanSeconds),h=/^\d+$/.test(a.mdnsScanSeconds)&&d>=1&&d<=15;return o`
      <p>
        Settings from the last interface read. Changes are not sent until saved.
      </p>
      <label>
        <input
          type="checkbox"
          data-mdns-field="enabled"
          .checked=${r&&r.values.enabled!==r.previous.enabled?r.values.enabled:n.enabled}
          ?disabled=${!l}
          @change=${u=>this.interfaces.mdns.change(e.serial,n,{field:"enabled",value:u.target.checked})}
        />
        Enable mDNS-SD
      </label>
      ${r&&r.values.enabled!==r.previous.enabled?o` ${r.values.enabled?p:o`<p>Disabling mDNS-SD may make this device harder to discover on the network.</p>`}
              <div class="actions">
                <axis-button
                  variant="brand"
                  ?disabled=${!l}
                  @click=${()=>this.interfaces.mdns.save("enabled")}
                  >Save enabled state</axis-button
                >
              </div>`:p}
      <form
        @submit=${u=>{u.preventDefault(),this.interfaces.mdns.save("friendly_name")}}
        @keydown=${q}
      >
        <div class="field-action">
          <label>
            Friendly name
            <input
              type="text"
              data-mdns-field="friendly_name"
              .value=${r&&r.values.friendly_name!==r.previous.friendly_name?r.values.friendly_name:n.friendly_name}
              ?disabled=${!l}
              @input=${u=>this.interfaces.mdns.change(e.serial,n,{field:"friendly_name",value:u.target.value})}
            />
          </label>
          ${r&&r.values.friendly_name!==r.previous.friendly_name?o`<axis-button
                  type="submit"
                  variant="brand"
                  ?disabled=${!l}
                  >Save friendly name</axis-button
                >`:p}
        </div>
      </form>
      ${r?o`<div class="actions">
              <axis-button
                ?disabled=${a.mdnsPending}
                @click=${this.interfaces.mdns.cancel}
                >Discard changes</axis-button
              >
            </div>`:p}
      ${c&&!r?.conflict?v("error","Settings changed since editing. Discard changes and review the latest values before trying again."):p}
      <section aria-label="mDNS-SD discovery">
        <h3>Discover network services</h3>
        <p>
          The device will scan its network; this does not change its settings.
        </p>
        <form
          @submit=${u=>{u.preventDefault(),this.interfaces.update({mdnsScanConfirming:!0,mdnsScanError:""})}}
          @keydown=${q}
        >
          <label>
            Service types (comma-separated)
            <input
              type="text"
              placeholder="_axis-video._tcp"
              .value=${a.mdnsScanServices}
              ?disabled=${a.mdnsScanPending||a.mdnsScanConfirming}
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
              .value=${a.mdnsScanSeconds}
              ?disabled=${a.mdnsScanPending||a.mdnsScanConfirming}
              @input=${u=>this.interfaces.update({mdnsScanSeconds:u.target.value})}
            />
          </label>
          ${v("error",!h&&"Enter a whole number from 1 to 15 seconds.")}
          <div class="actions">
            <axis-button
              type="submit"
              data-confirms="mdns-scan"
              ?disabled=${!t||a.mdnsPending||a.mdnsScanPending||a.mdnsScanConfirming||!!r||!h}
              >Review scan</axis-button
            >
          </div>
        </form>
        ${a.mdnsScanConfirming?M({id:"mdns-scan",question:`Scan for ${d} seconds for ${a.mdnsScanServices.trim()||"an empty service list"}?`,confirm:"Confirm scan",disabled:!t||a.mdnsScanPending,onConfirm:()=>{this.interfaces.mdns.scan(e.serial)},onCancel:()=>this.interfaces.update({mdnsScanConfirming:!1})}):p}
        ${v("status",a.mdnsScanPending&&(a.mdnsScanSerial===e.serial?"The device is scanning\u2026":"A scan on another device is still running\u2026"))}
        ${v("error",a.mdnsScanError)}
        ${a.mdnsScanResults?a.mdnsScanResults.length?o`<ul class="group-list" role="list">
                  ${a.mdnsScanResults.map(u=>o`<li class="group">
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
                        ${u.device_services.length?o`<ul class="group-list" role="list">
                                ${u.device_services.map(m=>o`<li class="group">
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
    `}};var rs=s=>s.currentTarget.value,Mo=s=>o`<dl>
    ${s.map(([e,t])=>o`<dt>${e}</dt>
          <dd>${t}</dd>`)}
  </dl>`,os=(s,e)=>e?s===3?o`<h3>${e}</h3>`:s===4?o`<h4>${e}</h4>`:o`<h5>${e}</h5>`:p,ls=class{constructor(e,t,i){this.interfaces=e;this.host=t;this.definitions=i}get service(){return this.interfaces.service}get state(){return this.interfaces.state.service}renderService(e,t,i){let n=this.definition();if(!n||!pe(i))return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let a=n.groups.filter(r=>r.shown?.(i)??!0);return o`
      ${Mo(n.overview(i))}
      <h3>Settings and functions</h3>
      <axis-button-list
        .eventContext=${this.host.eventContext}
        .label=${"Settings and functions"}
        .items=${I(a,r=>r.title).map(r=>o`<li>
              <axis-button
                data-service-group=${r.id}
                ?disabled=${!t}
                @click=${()=>this.service.open(e.serial,n.name,r)}
                ><span class="row-text">
                  <span>${r.title}</span>
                  <span class="meta">${r.text}</span>
                </span></axis-button
              >
            </li>`)}
      ></axis-button-list>
      <details>
        <summary>Raw data</summary>
        <pre>${JSON.stringify(i,null,2)}</pre>
      </details>
    `}renderGroupDialog(e,t){let i=this.definition(),n=i?.groups.find(({id:a})=>a===this.state.group);return o`<axis-dialog
      class="service-group"
      .eventContext=${this.host.eventContext}
      .dialogClass=${"service-group-dialog"}
      .heading=${n?.title??"Settings and functions"}
      .subheading=${n&&i?S(i.title,n.text):""}
      .closeDisabled=${this.state.writing}
      .extraControls=${i&&n&&n.follow!=="log"?this.refresh(i,e,t):p}
      @axis-close=${this.service.close}
      @axis-cancel=${()=>{this.state.writing||this.service.close()}}
      .content=${i&&n?this.group(n,i,e,t):p}
    ></axis-dialog>`}refresh({name:e},t,i){let n=this.interfaces.views.pending(t.serial,this.interfaces.readKey(e));return o`<axis-button
      .busy=${n}
      ?disabled=${!i||n||this.state.writing}
      @click=${()=>{this.service.refresh(t.serial,e)}}
      >Refresh</axis-button
    >`}definition(){return this.definitions.find(({name:e})=>e===this.interfaces.state.selected)}group(e,t,i,n){let{serial:a}=i,{name:r}=t,{views:c}=this.interfaces,l=c.pending(a,this.interfaces.readKey(r)),d=c.resultStatus(a,r)==="fresh",h=n&&d&&!l,u={device:i,definition:t,editable:h&&!this.state.writing,enabled:h&&!this.state.pending,data:this.service.data(a,r)};return o`
      ${H({error:c.resultRefresh(a,r)?.error,retry:`Retry ${r}`,disabled:!n||l,onRetry:()=>{this.service.refresh(a,r)}})}
      ${e.follow?this.following():p}
      ${e.facts?Mo(e.facts(u.data)):p}
      ${e.lists?.(u.data).map(m=>this.list(m,u))??p}
      ${e.blocks.filter(m=>m.shown?.(u.data)??!0).map(m=>m.settings?this.settings(m,u):this.call(m,u))}
      ${e.follow==="log"?this.log():p}
    `}settings(e,t,i){let{device:n,definition:a,enabled:r,data:c}=t,l=on(e,c,this.state.drafts[e.id]??{}),d=h=>this.service.submit(n.serial,a,e,{confirmed:h,list:i});return o`<form
      novalidate
      ?data-service-form=${i!==void 0}
      aria-label=${e.title??p}
      @submit=${h=>{h.preventDefault(),d(!1)}}
      @keydown=${q}
    >
      ${os(i?4:3,e.title)}
      ${e.text?o`<p>${e.text}</p>`:p}
      ${this.fields(e,t,i?5:e.title?4:3)}
      ${this.outcome(e.id)}
      <div class="actions">
        <axis-button
          type="submit"
          variant="brand"
          data-confirms=${e.id}
          .busy=${this.state.pending===e.id}
          ?disabled=${!r||!l.length&&!e.settings?.unchanged||this.state.question?.id===e.id}
          >${e.action}</axis-button
        >
        <axis-button
          ?disabled=${this.state.writing}
          @click=${()=>i?this.service.edit(e.id):this.service.close()}
          >Cancel</axis-button
        >
      </div>
      ${this.question(e.id,t,()=>d(!0))}
      ${this.reply(e,t)}
    </form>`}call(e,t){let{device:i,definition:n,enabled:a}=t,r=()=>{this.service.submit(i.serial,n,e)},c=o`
      ${this.fields(e,t,4)} ${this.outcome(e.id)}
      <div class="actions">
        <axis-button
          type=${e.changes?"button":"submit"}
          variant=${e.changes?"brand":"neutral"}
          data-confirms=${e.id}
          .busy=${this.state.pending===e.id}
          ?disabled=${!a||this.state.question?.id===e.id}
          @click=${e.changes?r:p}
          >${e.action}</axis-button
        >
      </div>
      ${this.question(e.id,t,()=>this.service.submit(i.serial,n,e,{confirmed:!0}))}
      ${this.reply(e,t)}
    `;return o`<section>
      ${os(3,e.title)}
      ${e.text?o`<p>${e.text}</p>`:p}
      ${e.changes?o`<div
              class="stack"
              role="group"
              aria-label=${e.title??""}
            >
              ${c}
            </div>`:o`<form
              novalidate
              aria-label=${e.title??p}
              @submit=${l=>{l.preventDefault(),r()}}
              @keydown=${q}
            >
              ${c}
            </form>`}
    </section>`}fields(e,t,i){let n=e.sections.filter(a=>a.shown?.(t.data)??!0).map(a=>({...a,fields:rn(a,t.data)})).filter(a=>a.fields.length);return n.length?o`<fieldset ?disabled=${!t.editable}>
      ${n.map(({title:a,text:r,fields:c})=>{let l=o`${r?o`<p>${r}</p>`:p}
        ${c.map(d=>this.field(e,d,t))}`;return a?o`<section class="group" aria-label=${a}>
          ${os(i,a)} ${l}
        </section>`:l})}
    </fieldset>`:p}field(e,t,{data:i,editable:n,definition:a}){let r=e.settings?.from(i),c=!e.settings||e.settings.adds,l=this.state.drafts[e.id]?.[t.path]??Ri(t,r),d=g=>this.service.type(e.id,t.path,g),h=!c&&(k(r,t.path)??null)===null,u=h?"Not reported":p,m=S(t.hint,h&&t.kind==="switch"&&"Not reported"),f=o`<span
      >${t.label}${m?o` <span class="meta">· ${m}</span>`:p}</span
    >`;switch(t.kind){case"switch":return o`<label
          ><input
            type="checkbox"
            .checked=${l==="true"}
            @change=${g=>d(String(g.currentTarget.checked))}
          />${f}</label
        >`;case"choice":{let g=t.choices(i),$=c&&!t.required&&!g.some(D=>D.value==="");return o`<label
          >${f}
          ${F({value:l,placeholder:l||(c?"Not set":"Not reported"),options:$?[{value:"",label:"Not set"},...g]:g,disabled:!n,onChange:d})}
        </label>`}case"set":return this.set(t,l,i,h,d);case"names":case"json":return o`<label
          >${f}
          <textarea
            rows=${Math.min(20,Math.max(3,l.split(`
`).length))}
            spellcheck="false"
            placeholder=${u}
            .value=${l}
            @input=${g=>d(rs(g))}
          ></textarea>
        </label>`;case"number":{let g=a.limits?.(i)[t.path.split(".").at(-1)??""];return o`<label
          >${f}
          <input
            type="number"
            step="1"
            min=${g?.min??t.min??p}
            max=${g?.max??t.max??p}
            placeholder=${u}
            .value=${l}
            @input=${$=>d(rs($))}
          />
        </label>`}case"password":return o`<label
          >${f}
          <input
            type="password"
            autocomplete="off"
            placeholder=${k(r,t.path)===zr?"The device keeps the one it has":""}
            .value=${l}
            @input=${g=>d(rs(g))}
          />
        </label>`;default:{let g=t.suggestions?.(i)??[],$=`${e.id}-${t.path}`.replaceAll(/\W+/g,"-");return o`<label
          >${f}
          <input
            type="text"
            autocomplete="off"
            list=${g.length?$:p}
            placeholder=${u}
            .value=${l}
            @input=${D=>d(rs(D))}
          />
          ${g.length?o`<datalist id=${$}>
                  ${g.map(D=>o`<option value=${D}></option>`)}
                </datalist>`:p}
        </label>`}}}set(e,t,i,n,a){let r=t.split(`
`).filter(Boolean),c=e.choices(i),l=r.filter(d=>!c.some(h=>h.value===d)).map(d=>({value:d,label:d}));return o`<fieldset>
      <legend>${e.label}</legend>
      ${e.hint?o`<p class="meta">${e.hint}</p>`:p}
      ${n?o`<p class="meta">Not reported</p>`:p}
      ${[...c,...l].map(({value:d,label:h})=>o`<label
            ><input
              type="checkbox"
              .checked=${r.includes(d)}
              @change=${u=>a((u.currentTarget.checked?[...r,d]:r.filter(m=>m!==d)).join(`
`))}
            />${h}</label
          >`)}
    </fieldset>`}outcome(e){let t=this.state.outcomes[e];return t?v(t.failed?"error":"status",t.text):p}question(e,{enabled:t},i,n){let{question:a}=this.state;return a?.id!==e?p:M({id:e,question:a.question,details:a.details?o`<p>${a.details}</p>`:p,confirm:a.confirm,variant:n,disabled:!t,onConfirm:()=>{i()},onCancel:this.service.cancelQuestion})}reply(e,t){if(!(e.id in this.state.replies))return p;let i=this.state.replies[e.id],n=e.reply&&(e.reply(i)??i);return o`
      ${e.reply?o`<pre>${JSON.stringify(n,null,2)}</pre>`:p}
      ${e.offers?this.list(e.offers(i,this.state.chosen),t,!0):p}
    `}list(e,t,i=!1){let{add:n}=e,a=n!==void 0&&this.state.editing===n.id;return o`<section>
      ${os(i?4:3,e.title)}
      ${e.text?o`<p>${e.text}</p>`:p}
      ${this.outcome(e.id)}
      ${e.items.length?o`<ul class="group-list" role="list" aria-label=${e.title}>
              ${e.items.map(r=>this.item(r,e,t))}
            </ul>`:o`<p>${e.empty}</p>`}
      ${n?o`<div class="actions">
                ${this.opens(n,n.title??"","",t)}
              </div>
              ${a?o`<div class="group">${this.settings(n,t,e.id)}</div>`:p}`:p}
    </section>`}item({name:e,facts:t,form:i,actions:n},a,r){let{device:c,definition:l,enabled:d}=r,{editing:h,pending:u,question:m}=this.state,f=(g,$=!1)=>this.service.act(c.serial,l.name,a,g,$);return o`<li class="group">
      <div class="split">
        <span class="row-text">
          <span>${e}</span>
          <span class="meta">${t}</span>
        </span>
        <div class="actions">
          ${i?this.opens(i,"Edit",e,r):p}
          ${n.map(g=>o`<axis-button
                aria-label=${g.name}
                data-confirms=${g.id}
                variant=${g.variant??"neutral"}
                .busy=${u===g.id}
                ?disabled=${!d||m?.id===g.id}
                @click=${()=>{f(g)}}
                >${g.label}</axis-button
              >`)}
        </div>
      </div>
      ${n.map(g=>this.question(g.id,r,()=>f(g,!0),g.variant))}
      ${i&&h===i.id?this.settings(i,r,a.id):p}
    </li>`}opens(e,t,i,{enabled:n}){return o`<axis-button
      aria-label=${`${t} ${i}`.trim()}
      data-opens=${e.id}
      .expanded=${this.state.editing===e.id}
      ?disabled=${!n}
      @click=${()=>this.service.edit(e.id)}
      >${t}</axis-button
    >`}following(){let{following:e,followError:t}=this.state;return e==="error"?H({error:t,retry:"Retry following",disabled:!1,onRetry:this.service.retry}):v("status",e==="live"?"Following the service":"Connecting\u2026")}log(){let{log:e}=this.state;return o`
      ${e.length?p:o`<p>Nothing has happened yet.</p>`}
      <ol class="log">
        ${be([...e].reverse(),t=>t.sequence,t=>this.entry(t))}
      </ol>
    `}entry({received:e,value:t}){let i=typeof t.method=="string"?t.method:"",n=r=>typeof t[r]=="string"?t[r]:"",a=i?S(i,"called by a client"):S(G(n("topic")).title,n("id"),n("state")&&`state "${n("state")}"`);return o`<li>
      <details>
        <summary><time>${$e(e)}</time> ${a}</summary>
        <pre>${JSON.stringify(t,null,2)}</pre>
      </details>
    </li>`}};function _n(s,e){let t=s.find(n=>n.name===e.function),i=t?.patterns.find(n=>n.name===e.pattern);return{chosen:t,pattern:i}}var cs=class{constructor(e){this.interfaces=e}renderSirenConfiguration(e,t,i){let n=Gr(i);if(!n)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let a=this.interfaces.sirenConfig,r=n.functions.flatMap(c=>c.tasks.map(l=>({function:c,task:l})));return o`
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
      ${this.startForm(e,t,n.functions)}
      <h3>Functions</h3>
      <ul class="group-list" role="list" aria-label="Functions">
        ${n.functions.map(c=>this.function(e,t,c))}
      </ul>
      ${n.maintenance.supported?o`<h3>Maintenance mode</h3>
              <p>
                ${n.maintenance.running?"Maintenance mode is on.":"Maintenance mode is off."}
              </p>
              <div class="actions">
                <axis-button
                  ?disabled=${!t}
                  @click=${()=>{a.send(e.serial,{action:"maintenance",running:!n.maintenance.running},n.maintenance.running?"Stopped maintenance mode":"Started maintenance mode")}}
                  >${n.maintenance.running?"Stop maintenance mode":"Start maintenance mode"}</axis-button
                >
              </div>`:p}
      <h3>Profiles</h3>
      ${n.profiles.length?o`<ul class="group-list" role="list" aria-label="Profiles">
              ${n.profiles.map(c=>this.profile(e,t,c,n.functions))}
            </ul>`:o`<p>No profiles are stored on the device.</p>`}
      ${this.profileForm(e,t)}
    `}setting(e,t,i){let n=this.interfaces.sirenConfig,a=n.value(i.key,i.current),r=i.current===""||i.options.some(([c])=>c===i.current)?i.options:[[i.current,i.current],...i.options];return o`<div class="field-action">
      <label
        >${i.label}
        ${F({value:a,options:[...i.empty!==void 0||i.current===""?[{value:"",label:i.empty??"Not reported"}]:[],...r.map(([c,l])=>({value:c,label:l}))],disabled:!t,onChange:c=>n.edit(i.key,c)})}
      </label>
      <axis-button
        ?disabled=${!t||a===i.current||a===""&&i.empty===void 0}
        aria-label=${`Change ${i.label.toLowerCase()} of ${i.target}`}
        @click=${()=>{n.send(e.serial,i.change(a),`Changed ${i.label.toLowerCase()} of ${i.target}`)}}
        >Change</axis-button
      >
    </div>`}task(e,t,i,n){let a=i.name,r=`${a} task ${n.id}`,l=i.patterns.find(d=>d.name===n.pattern)?.intensities??[];return o`<li class="group">
      <h4>${n.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${a}</dd>
        <dt>Task ID</dt>
        <dd>${n.id}</dd>
        <dt>Intensity</dt>
        <dd>${n.intensity??"Not reported"}</dd>
        <dt>Priority</dt>
        <dd>${n.priority??"Not reported"}</dd>
        <dt>Left</dt>
        <dd>${n.durationLeft??"Not reported"}</dd>
        <dt>Profile</dt>
        <dd>${n.profile??"None"}</dd>
      </dl>
      ${l.length?this.setting(e,t,{key:`task:${a}:${n.id}:intensity`,label:"Intensity",target:r,current:n.intensity===null?"":String(n.intensity),options:l.map(d=>[String(d),String(d)]),change:d=>({action:"change-task",function:a,task_id:n.id,setting:"intensity",value:Number(d)})}):p}
      ${i.beamShape?.shapes.length?this.setting(e,t,{key:`task:${a}:${n.id}:beam`,label:"Beam shape",target:r,current:n.beamShape??"",options:i.beamShape.shapes.map(d=>[d,d]),change:d=>({action:"change-task",function:a,task_id:n.id,setting:"beam_shape",value:d})}):p}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          aria-label=${`Stop ${r}`}
          @click=${()=>{this.interfaces.sirenConfig.send(e.serial,{action:"stop",function:a,task_id:n.id},`Stopped ${r}`)}}
          >Stop</axis-button
        >
      </div>
    </li>`}function(e,t,i){let n=this.interfaces.sirenConfig;return o`<li class="group">
      <h4>${i.name}</h4>
      <dl>
        <dt>Kind</dt>
        <dd>${i.functionClass||"Not reported"}</dd>
        <dt>Power</dt>
        <dd>${i.limitedPower?"Limited; fewer intensities":"Full"}</dd>
        <dt>Patterns</dt>
        <dd>${i.patterns.length}</dd>
      </dl>
      ${i.beamShape?.shapes.length?this.setting(e,t,{key:`beam:${i.name}`,label:"Default beam shape",target:i.name,current:i.beamShape.current??"",options:i.beamShape.shapes.map(a=>[a,a]),change:a=>({action:"set-default-beam-shape",function:i.name,beam_shape:a})}):p}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          aria-label=${`Stop all on ${i.name}`}
          @click=${()=>{n.send(e.serial,{action:"stop",function:i.name},`Stopped ${i.name}`)}}
          >Stop</axis-button
        >
        ${i.healthCheck?o`<axis-button
                ?disabled=${!t}
                aria-label=${`Run the health check of ${i.name}`}
                title="The check may sound or light up the function."
                @click=${()=>{n.send(e.serial,{action:"health-check",function:i.name},`${i.name} health check`)}}
                >Health check</axis-button
              >`:p}
      </div>
    </li>`}remove(e,t,i){let n=this.interfaces.sirenConfig;return o`<axis-button
      data-confirms=${t}
      variant="danger"
      ?disabled=${!e||this.interfaces.state.sirenConfigRemoving===t}
      aria-label=${`Remove ${i}`}
      @click=${()=>n.confirmRemove(t)}
      >Remove</axis-button
    >`}removing(e,t,i,n,a){let r=this.interfaces.sirenConfig;return this.interfaces.state.sirenConfigRemoving!==i?p:M({id:i,question:`Remove ${n} from the device?`,confirm:"Confirm removal",variant:"danger",disabled:!t,onConfirm:()=>{r.send(e.serial,a,`Removed ${n}`)},onCancel:()=>r.confirmRemove(null)})}profile(e,t,i,n){let a=this.interfaces.sirenConfig,r=this.interfaces.state.sirenConfigFunctionDraft.profile===i.name,c=n.filter(l=>l.patterns.length&&!i.functions.some(d=>d.function===l.name));return o`<li class="group">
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
              ${i.functions.map(l=>this.profileFunction(e,t,i.name,l,n))}
            </ul>`:o`<p>The profile uses no functions yet.</p>`}
      ${r?this.functionForm(e,t,i.name,c):p}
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
              >`:p}
        ${this.remove(t,`profile:${i.name}`,`profile ${i.name}`)}
      </div>
      ${this.removing(e,t,`profile:${i.name}`,`profile ${i.name}`,{action:"remove-profile",profile:i.name})}
    </li>`}profileFunction(e,t,i,n,a){let r=a.find(d=>d.name===n.function),c=r?.patterns.find(d=>d.name===n.pattern)?.intensities??[],l=`${n.function} in ${i}`;return o`<li class="group">
      <h5>${n.function}: ${n.pattern||"Not reported"}</h5>
      <dl>
        <dt>Priority</dt>
        <dd>${n.priority??"Pattern default"}</dd>
      </dl>
      ${c.length?this.setting(e,t,{key:`profile:${i}:${n.function}:intensity`,label:"Intensity",target:l,current:n.intensity===null?"":String(n.intensity),options:c.map(d=>[String(d),String(d)]),change:d=>({action:"change-profile-function",profile:i,function:n.function,setting:"intensity",value:Number(d)})}):p}
      ${r?.beamShape?.shapes.length?this.setting(e,t,{key:`profile:${i}:${n.function}:beam`,label:"Beam shape",target:l,current:n.beamShape??"",empty:"The light's default",options:r.beamShape.shapes.map(d=>[d,d]),change:d=>({action:"change-profile-function",profile:i,function:n.function,setting:"beam_shape_override",value:d||null})}):p}
      <div class="actions">
        ${this.remove(t,`function:${i}:${n.function}`,`${n.function} from profile ${i}`)}
      </div>
      ${this.removing(e,t,`function:${i}:${n.function}`,`${n.function} from profile ${i}`,{action:"remove-profile-function",profile:i,function:n.function})}
    </li>`}functionForm(e,t,i,n){let a=this.interfaces.state.sirenConfigFunctionDraft,r=this.interfaces.sirenConfig;return o`<div
      class="stack"
      role="group"
      aria-label=${`Add a function to ${i}`}
    >
      ${this.patternFields(t,n,a,(c,l)=>r.changeFunction(c,l))}
      <div class="actions">
        <axis-button
          variant="brand"
          ?disabled=${!t||!_n(n,a).pattern}
          @click=${()=>{r.addProfileFunction(e.serial)}}
          >Add</axis-button
        >
        <axis-button @click=${()=>r.openFunctionForm("")}
          >Cancel</axis-button
        >
      </div>
    </div>`}profileForm(e,t){let i=this.interfaces.state.sirenConfigProfileDraft,n=this.interfaces.sirenConfig;return o`<h3>Add a profile</h3>
      <div role="group" aria-label="Add a profile">
        <form
          @submit=${a=>{a.preventDefault(),n.addProfile(e.serial)}}
          @keydown=${q}
        >
          <label
            >Name
            <input
              .value=${i.name}
              maxlength="50"
              ?disabled=${!t}
              @input=${a=>n.changeProfile("name",a.currentTarget.value)}
            />
          </label>
          <label
            >Description (optional)
            <input
              .value=${i.description}
              maxlength="250"
              ?disabled=${!t}
              @input=${a=>n.changeProfile("description",a.currentTarget.value)}
            />
          </label>
          <label
            ><input
              type="checkbox"
              .checked=${i.resumeOnStartup}
              ?disabled=${!t}
              @change=${a=>n.changeProfile("resumeOnStartup",a.currentTarget.checked)}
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
      </div>`}patternFields(e,t,i,n){let{chosen:a,pattern:r}=_n(t,i),c=(l=[],d=null)=>[{value:"",label:d===null?"Default":`Default (${d})`},...we(l.map(String))];return o`<label
        >Function
        ${F({value:i.function,placeholder:"Choose a function",options:we(t.map(l=>l.name)),disabled:!e,onChange:l=>n("function",l)})}
      </label>
      <label
        >Pattern
        ${F({value:i.pattern,placeholder:"Choose a pattern",options:we((a?.patterns??[]).map(l=>l.name)),disabled:!e||!a,onChange:l=>n("pattern",l)})}
      </label>
      <label
        >Intensity
        ${F({value:i.intensity,options:c(r?.intensities,r?.defaultIntensity),disabled:!e||!r?.intensities.length,onChange:l=>n("intensity",l)})}
      </label>
      <label
        >Priority
        ${F({value:i.priority,options:c(r?.priorities,r?.defaultPriority),disabled:!e||!r?.priorities.length,onChange:l=>n("priority",l)})}
      </label>`}startForm(e,t,i){let n=i.filter(c=>c.patterns.length);if(!n.length)return p;let a=this.interfaces.state.sirenConfigDraft,r=this.interfaces.sirenConfig;return o`
      <h3>Start a pattern</h3>
      <div class="stack" role="group" aria-label="Start a pattern">
        ${this.patternFields(t,n,a,(c,l)=>r.change(c,l))}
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
            ?disabled=${!t||!_n(n,a).pattern}
            @click=${()=>{r.start(e.serial)}}
            >Start</axis-button
          >
        </div>
      </div>
    `}};var Uc={light:"Light",siren:"Siren"},Pn=s=>Uc[s]??s,ds=class{constructor(e){this.interfaces=e}renderSirenAndLight(e,t,i){let n=Wr(i);if(!n)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let a=this.interfaces.siren;return o`
      <h3>Running now</h3>
      <p>As of the last read; Refresh reads it again.</p>
      ${n.status.length?o`<ul class="group-list" role="list" aria-label="Running now">
              ${n.status.map(r=>this.operation(e,t,r))}
            </ul>`:o`<p>Nothing is running.</p>`}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          @click=${()=>{a.stop(e.serial,{all:!0},"Stopped every siren and light")}}
          >Stop all</axis-button
        >
      </div>
      ${this.startForm(e,t,n.patterns)}
      <h3>Profiles</h3>
      ${n.profiles.length?o`<ul class="group-list" role="list" aria-label="Profiles">
              ${n.profiles.map(r=>o`<li class="group">
                    <h4>${r.name}</h4>
                    <dl>
                      <dt>Description</dt>
                      <dd>${r.description||"Not reported"}</dd>
                      <dt>Uses</dt>
                      <dd>
                        ${r.functions.map(Pn).join(", ")||"Not reported"}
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
    `}operation(e,t,i){let n=`${Pn(i.function)} ${i.id}`,a=i.function==="light"?{light_id:i.id}:i.function==="siren"?{siren_id:i.id}:null;return o`<li class="group">
      <h4>${i.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${Pn(i.function)}</dd>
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
                aria-label=${`Stop ${n}`}
                @click=${()=>{this.interfaces.siren.stop(e.serial,a,`Stopped ${n}`)}}
                >Stop</axis-button
              >
            </div>`:p}
    </li>`}startForm(e,t,i){if(!i.length)return p;let a=this.interfaces.state.sirenDraft,r=this.interfaces.siren,c=i.find(d=>d.name===a.pattern),l=(d=[],h=null)=>[{value:"",label:h===null?"Device default":`Device default (${h})`},...we(d.map(String))];return o`
      <h3>Sound the siren</h3>
      <div class="stack" role="group" aria-label="Sound the siren">
        <label
          >Pattern
          ${F({value:a.pattern,placeholder:"Choose a pattern",options:we(i.map(d=>d.name)),disabled:!t,onChange:d=>r.change("pattern",d)})}
        </label>
        <label
          >Intensity
          ${F({value:a.intensity,options:l(c?.intensities,c?.defaultIntensity),disabled:!t||!c?.intensities.length,onChange:d=>r.change("intensity",d)})}
        </label>
        <label
          >Priority
          ${F({value:a.priority,options:l(c?.priorities,c?.defaultPriority),disabled:!t||!c?.priorities.length,onChange:d=>r.change("priority",d)})}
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
            @input=${d=>r.change("duration",d.currentTarget.value)}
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
    `}};var qc={yes:"\u2713",no:"\u2013",failed:"\u2717",unknown:"?"},it={description:"Read-only device interface data.",opens:"Opens read-only details"},ps=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i;this.mdnsSd=new as(this.views,this.interfaces,this.host);this.siren=new ds(this.interfaces);this.sirenConfig=new cs(this.interfaces);this.service=new ls(this.interfaces,this.host,[ko,To]);this.firmware=new Qi(this.views,this.interfaces,this.host);this.renderItems=({name:e,result:t},i={})=>bo(e,t,i.pir,i.ports)??o`<pre>${JSON.stringify(t,null,2)}</pre>`;this.portDefinition={description:"Configure I/O ports and control outputs. Output state is shown as last read; refresh to check for external changes.",opens:"Opens port controls",notices:()=>ae(this.interfaces.state.portMessage,this.interfaces.state.portFailed),render:e=>this.renderItems(e,{ports:this.portControls(e)})};this.definitions={call_service:this.serviceDefinition("Calls, SIP accounts, DTMF and audio codecs. The state of a call also comes in Events.","Opens calls and SIP settings"),device_configuration:{...it,covered:()=>this.interfaces.state.configurationApi!==null,render:({result:e})=>eo(e,this.interfaces.state.configurationApi,this.interfaces.state.configurationSearch,this.interfaces.openConfigurationApi,t=>this.interfaces.update({configurationSearch:t}),this.host.eventContext)},"device_configuration.mdnssd":{description:"View and configure mDNS-SD settings.",opens:"Opens mDNS-SD settings",notices:()=>ae(this.interfaces.state.mdnsMessage,this.interfaces.state.mdnsFailed),render:({device:e,connected:t,result:i})=>this.mdnsSd.renderMdnsSd(e,t,i)},"device_configuration.siren_and_light":{description:"See what the sirens and lights are doing, start or stop them, and run health checks.",opens:"Opens siren and light controls",notices:()=>ae(this.interfaces.state.sirenConfigMessage,this.interfaces.state.sirenConfigFailed),render:e=>this.sirenConfig.renderSirenConfiguration(e.device,this.editable(e,this.interfaces.state.sirenConfigPending),e.result)},event_instances:{description:"Read-only event definitions, not live events.",opens:"Opens read-only details",covered:()=>this.interfaces.state.eventTopic!==null,render:({result:e})=>Qr(e,this.interfaces.openEvent,this.interfaces.state.eventTopic,this.host.eventContext,this.interfaces.state.eventSearch,t=>this.interfaces.update({eventSearch:t}))},firmware_management:{description:"Read and manage the device firmware.",opens:"Opens firmware upgrades",notices:()=>ae(this.interfaces.state.firmwareMessage,this.interfaces.state.firmwareFailed),covered:()=>this.interfaces.state.firmwareUpgradeOpen,render:({device:e,connected:t,result:i})=>this.firmware.renderFirmware(e,t,i)},intercom:this.serviceDefinition("Settings, cards, keys and feedback of the intercom. Its events are also in Events.","Opens intercom settings"),io_port_management:this.portDefinition,pir_sensor_configuration:{description:"View and configure PIR sensor sensitivity.",opens:"Opens PIR sensor settings",notices:()=>ae(this.interfaces.state.pirMessage,this.interfaces.state.pirFailed),render:e=>this.renderItems(e,{pir:{enabled:this.editable(e,this.interfaces.state.pirPending),edit:this.interfaces.state.pirEdit?.serial===e.device.serial?this.interfaces.state.pirEdit:null,start:(t,i)=>this.interfaces.pir.edit(e.device.serial,t,i),change:(t,i)=>this.interfaces.pir.change(t,i),save:()=>{this.interfaces.pir.save()},cancel:()=>this.interfaces.pir.cancel()}})},port_cgi:{...this.portDefinition,notices:e=>{let t=this.views.data(e.serial).portStateError;return o`${v("error",t&&`Could not read output states: ${t}`)}${this.portDefinition.notices?.(e)}`}},siren_and_light:{description:"See what the sirens and lights are doing, and start or stop them.",opens:"Opens siren and light controls",notices:()=>ae(this.interfaces.state.sirenMessage,this.interfaces.state.sirenFailed),render:e=>this.siren.renderSirenAndLight(e.device,this.editable(e,this.interfaces.state.sirenPending),e.result)},temperature_control:{...it,render:({result:e})=>so(e)}}}definition(e){return Object.hasOwn(this.definitions,e)?this.definitions[e]:it}editable({device:e,connected:t,pending:i,name:n},a){return t&&!i&&!a&&this.views.resultStatus(e.serial,n)==="fresh"}portControls(e){let{device:t}=e;return{states:this.views.data(t.serial).portStates,enabled:this.editable(e,this.interfaces.state.portPending),edit:this.interfaces.state.portEdit?.serial===t.serial?this.interfaces.state.portEdit:null,start:(i,n,a,r)=>this.interfaces.ports.edit(t.serial,i,n,a,r),change:(i,n)=>this.interfaces.ports.change(i,n),save:()=>{this.interfaces.ports.save()},cancel:()=>this.interfaces.ports.cancel(),toggle:(i,n)=>{this.interfaces.ports.toggle(t.serial,i,n)},toggleManaged:(i,n)=>{this.interfaces.ports.toggleManaged(t.serial,i,n)}}}serviceDefinition(e,t){return{description:e,opens:t,covered:()=>this.interfaces.state.service.group!=="",notices:()=>ae(this.interfaces.state.service.saved,!1),render:({device:i,connected:n,result:a})=>this.service.renderService(i,n,a)}}renderInterfaceDialog(e,t){let i=this.interfaces.state.selected,n=this.views.data(e.serial).interfaces?.find(L=>L.name===i),a=i?et(i,n?.configuration_api_id).title:"",r=i?this.views.pending(e.serial,this.interfaces.readKey(i)):!1,c=i?this.views.resultRefresh(e.serial,i)?.error:"",l=this.views.data(e.serial).interfaceResults,d=this.interfaces.state.eventTopic,h=l?.get("event_instances"),u=d!==null&&h!==null&&typeof h=="object"&&!Array.isArray(h)&&Object.hasOwn(h,d),m=u?Object.entries(h).find(([L])=>L===d)?.[1]:void 0,f=d!==null?G(d):null,g=this.interfaces.state.configurationApi,$=l?.get("device_configuration"),D=g!==null&&$&&typeof $=="object"&&!Array.isArray($)?Object.entries($).find(([L])=>L===g)?.[1]:void 0,y=_t(D)?D:null,b=i?this.definition(i):it;return o`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${a||"Interface details"}
        .subheading=${i?S("Interface",n&&Jr(n)):""}
        .covered=${b.covered?.()??!1}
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
          <p>${b.description}</p>
          ${b.notices?.(e)??p}
          ${v("status",r&&!(i&&l?.has(i))&&"Reading interface\u2026")}
          ${H({error:c,retry:`Retry ${a}`,disabled:!t||r,onRetry:()=>i&&void this.interfaces.show(e.serial,i,!0)})}
          ${i&&l?.has(i)?(b.render??this.renderItems)({device:e,connected:t,pending:r,name:i,result:l.get(i)}):p}
        `}
      ></axis-dialog>
      <axis-dialog
        class="configuration-api-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"configuration-api-details-dialog"}
        .heading=${y?Pe(y.api_id):"API details"}
        .subheading=${y?S("Device Configuration API",`${y.api_id} ${y.major_version}`):""}
        @axis-close=${this.interfaces.closeConfigurationApi}
        @axis-cancel=${this.interfaces.closeConfigurationApi}
        .content=${y?to(y,t,this.interfaces.state.configurationResource,L=>{this.interfaces.readConfigurationResource(e.serial,y.api_id,y.major_version,L)}):o`<p>This API is no longer reported.</p>`}
      ></axis-dialog>
      ${this.firmware.renderFirmwareUpgrade(e,t)}
      ${this.service.renderGroupDialog(e,t)}
      <axis-dialog
        class="event-instance-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-instance-details-dialog"}
        .heading=${f?.title??"Event details"}
        .subheading=${f?S("Event definition",f.subtitle):""}
        @axis-close=${this.interfaces.closeEvent}
        @axis-cancel=${this.interfaces.closeEvent}
        .content=${u?o`<p>Read-only event definition, not a live event.</p>
                ${io(m)}`:o`<p>This event is no longer reported.</p>`}
      ></axis-dialog>
    `}renderDeviceActions(e,t){let i=this.interfaces.state,n=!t||i.restartPending||i.firmwarePending;return o`<axis-card>
      <h3>Device actions</h3>
      <div class="actions">
        <axis-button
          data-confirms="restart"
          ?disabled=${n||i.restartConfirming}
          @click=${()=>this.interfaces.update({restartMessage:"",restartConfirming:!0})}
          >Restart device</axis-button
        >
        <axis-button
          ?disabled=${n||i.restartConfirming}
          @click=${()=>{this.interfaces.firmware.start(e.serial,"upgrade")}}
          >Upgrade firmware…</axis-button
        >
        <axis-button
          variant="danger"
          ?disabled=${n||i.restartConfirming}
          @click=${()=>{this.interfaces.firmware.start(e.serial,"factory_default")}}
          >Factory default…</axis-button
        >
      </div>
      ${i.restartConfirming?M({id:"restart",question:`Restart ${O(e)} (${e.serial})?`,confirm:"Confirm restart",busy:i.restartPending,disabled:!t,onConfirm:()=>{this.interfaces.restart(e)},onCancel:()=>this.interfaces.update({restartConfirming:!1})}):p}
      ${ae(i.restartMessage,i.restartFailed)}
    </axis-card>`}renderSavedView(e,t){if(this.host.state.deviceView==="Health"){let b=this.views.refresh(e.serial,"Health")?.error,L=this.views.data(e.serial).health??null;return o`
        <axis-card>
          <h3>Device information</h3>
          ${H({error:b,retry:"Retry device information",disabled:!t||this.host.state.loading==="view",onRetry:()=>{this.host.showView(e.serial,"Health",!0)}})}
          ${b&&!L?p:o`<axis-device-health
                  .device=${e}
                  .health=${L}
                  .loading=${this.host.state.loading==="view"}
                ></axis-device-health>`}
        </axis-card>
        ${this.renderDeviceActions(e,t)}
      `}let{apis:i,interfaces:n}=this.views.data(e.serial),a=i?.some(b=>b.id==="device-config"),r=this.views.data(e.serial).interfaceResults?.get("device_configuration"),c=a&&r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r):[],l=this.views.resultRefresh(e.serial,"device_configuration")?.error,d=[...this.interfaces.state.showDiscoveryApis?(i??[]).map(b=>({source:"discovery",name:b.name||b.id,id:b.id,api:b,implementation:b.interface_name||(b.id?n?.find(L=>L.api_id===b.id&&L.supported)?.name:void 0)})):[],...this.interfaces.state.showConfigurationApis?c.flatMap(([b,L])=>_t(L)?[{source:"configuration",name:Pe(L.api_id),id:b,api:L}]:[]):[]],{apiSearch:h,interfaceSearch:u}=this.interfaces.state,m=d.filter(b=>ie(h,b.name,b.id,b.source==="discovery"&&b.implementation)),f=b=>et(b.name,b.configuration_api_id).title,g=I((n??[]).filter(b=>ie(u,f(b),b.name,b.api_id,b.configuration_api_id)),f),$=g.filter(b=>b.supported||b.availability==="unknown"||b.name==="firmware_management"),D=g.filter(b=>!b.supported&&b.availability!=="unknown"&&b.name!=="firmware_management"),y=b=>{let L=et(b.name,b.configuration_api_id),C=zi(b.name),ee=b.availability==="unknown",{identity:J,facts:bs}=Yr(b),Y=C?`Opens ${Et(C)}`:this.definition(b.name).opens;return o`<li>
        <axis-button
          data-interface=${b.name}
          title=${Y===it.opens?Y:p}
          class=${b.name==="applications"?"application-trigger":b.name==="api_discovery"?"api-trigger":""}
          .pressed=${this.interfaces.state.selected===b.name}
          .busy=${this.views.pending(e.serial,this.interfaces.readKey(b.name))}
          ?disabled=${!t||!b.supported&&!ee&&b.name!=="firmware_management"||this.interfaces.state.restartPending}
          @click=${()=>this.interfaces.show(e.serial,b.name)}
        >
          <span class="row-text">
            <span class="view-label">
              ${L.title}
              ${C?p:o`<axis-view-status
                      aria-hidden="true"
                      .state=${this.views.resultStatus(e.serial,b.name)}
                      .refreshedAt=${this.views.resultRefresh(e.serial,b.name)?.refreshedAt??null}
                    ></axis-view-status>`}
            </span>
            <span class="meta">${J}</span>
            <span class="meta"
              >${bs.map((nt,Wo)=>o`${Wo?" \xB7 ":""}<span aria-hidden="true"
                      >${qc[nt.state]}</span
                    >
                    ${nt.text}`)}</span
            >
            ${Y===it.opens?p:o`<span class="meta">${Y}</span>`}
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
                      @change=${b=>this.interfaces.update({showDiscoveryApis:b.target.checked})}
                    />
                    API Discovery</label
                  >
                  <label
                    ><input
                      type="checkbox"
                      .checked=${this.interfaces.state.showConfigurationApis}
                      @change=${b=>this.interfaces.update({showConfigurationApis:b.target.checked})}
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
        ${H({error:this.host.state.deviceView==="APIs"?this.views.refresh(e.serial,"APIs")?.error:"",retry:"Retry APIs",disabled:!t||this.host.state.loading==="view",onRetry:()=>{this.host.showView(e.serial,"APIs",!0)}})}
        ${this.host.state.deviceView==="APIs"&&i?.length===0?o`<p>No APIs reported by the device.</p>`:p}
        ${this.host.state.deviceView==="APIs"&&!this.interfaces.state.showDiscoveryApis&&!this.interfaces.state.showConfigurationApis?o`<p>Enable a source to see its APIs.</p>`:p}
        ${this.host.state.deviceView==="APIs"&&a&&l?H({error:`Device Configuration discovery failed: ${l}`,retry:"Retry Device Configuration",disabled:!t||this.views.pending(e.serial,this.interfaces.readKey("device_configuration")),onRetry:()=>this.interfaces.refreshConfigurationCatalog(e.serial)}):p}
        ${v("status",this.host.state.deviceView==="APIs"&&a&&this.views.pending(e.serial,this.interfaces.readKey("device_configuration"))&&"Reading Device Configuration APIs\u2026")}
        ${this.host.state.deviceView==="APIs"&&a&&r!==void 0&&(!r||typeof r!="object"||Array.isArray(r)||c.some(([,b])=>!_t(b)))?o`<p>
                Some Device Configuration API data could not be displayed. Open
                Device Configuration APIs in Interfaces to inspect the raw data.
              </p>`:p}
        ${H({error:this.host.state.deviceView==="Interfaces"?this.views.refresh(e.serial,"Interfaces")?.error:"",retry:"Retry interfaces",disabled:!t||this.host.state.loading==="view"||this.interfaces.state.restartPending,onRetry:()=>{this.host.showView(e.serial,"Interfaces",!0)}})}
        ${this.host.state.deviceView==="Interfaces"&&n?.length===0?o`<p>No interfaces reported by the device.</p>`:p}
        ${this.host.state.deviceView==="Interfaces"&&n?.length?de({label:"Search interfaces",value:u,onSearch:b=>this.interfaces.update({interfaceSearch:b})}):p}
        ${this.host.state.deviceView==="Interfaces"&&n?.length&&!g.length?o`<p>No matching interfaces.</p>`:p}
        ${this.host.state.deviceView==="Interfaces"&&$.length?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"Interfaces"}
                .items=${$.map(y)}
              ></axis-button-list>`:p}
        ${this.host.state.deviceView==="Interfaces"&&D.length?o`<details class="unsupported-interfaces">
                <summary>
                  Unsupported interfaces (${D.length})
                </summary>
                <axis-button-list
                  .eventContext=${this.host.eventContext}
                  .label=${"Unsupported interfaces"}
                  .items=${D.map(y)}
                ></axis-button-list>
              </details>`:p}
        ${this.host.state.deviceView==="APIs"&&d.length?de({label:"Search APIs",value:h,onSearch:b=>this.interfaces.update({apiSearch:b})}):p}
        ${this.host.state.deviceView==="APIs"&&d.length&&!m.length?o`<p>No matching APIs.</p>`:p}
        ${this.host.state.deviceView==="APIs"&&i?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"APIs"}
                .items=${I(m,b=>b.name).map(b=>{if(b.source==="configuration"){let{api:Y,id:nt}=b;return o`<li>
                      <axis-button
                        data-configuration-api=${nt}
                        @click=${()=>this.interfaces.openConfigurationApiFromPage(nt)}
                      >
                        <span class="row-text">
                          <span>${b.name}</span>
                          <span class="meta">
                            ${S("Device Configuration",`${Y.api_id} v${(typeof Y.version=="string"&&Y.version?Y.version:Y.major_version).replace(/^v/,"")}`,typeof Y.state=="string"&&Y.state)}
                          </span>
                          <span class="meta">Opens discovery details</span>
                        </span>
                      </axis-button>
                    </li>`}let{api:L,implementation:C}=b,ee=C?zi(C):null,J=no(L.doc_link),bs=C?ee?`Opens ${Et(ee)}`:C==="io_port_management"?`Opens port controls: ${C}`:`Opens read-only details: ${C}`:J?L.doc_link:"Documentation unavailable";return o`<li>
                    <axis-button
                      data-interface=${C??p}
                      href=${!C&&J?J.href:p}
                      target=${!C&&J?"_blank":p}
                      rel=${!C&&J?"noopener noreferrer":p}
                      .busy=${!!(C&&this.views.pending(e.serial,this.interfaces.readKey(C)))}
                      ?disabled=${C?!t||this.interfaces.state.restartPending:!J}
                      @click=${()=>C&&this.interfaces.show(e.serial,C)}
                    >
                      <span class="row-text">
                        <span class="view-label">
                          ${L.name||L.id}
                          ${C&&!ee?o`<axis-view-status
                                  aria-hidden="true"
                                  .state=${this.views.resultStatus(e.serial,C)}
                                  .refreshedAt=${this.views.resultRefresh(e.serial,C)?.refreshedAt??null}
                                ></axis-view-status>`:p}
                        </span>
                        <span class="meta">
                          ${S("API Discovery",[L.id,L.version&&`v${L.version}`].filter(Boolean).join(" "),L.status)}
                        </span>
                        <span class="meta"> ${bs} </span>
                      </span>
                    </axis-button>
                  </li>`})}
              ></axis-button-list>`:p}
      </axis-card>
    `}};var Oo=A`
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
`;var No=A`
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
`;function Uo(s,e,t){let i=URL.createObjectURL(new Blob([t],{type:e})),n=document.createElement("a");n.href=i,n.download=s,n.click(),setTimeout(()=>URL.revokeObjectURL(i),6e4)}var us=class{constructor(e,t){this.events=e;this.host=t;this.closeEventLog=()=>{let e=this.events.selection;this.events.closeSelection(),e&&P(this.host.updateComplete(),()=>this.host.root(),{selector:"[data-live-event-topic]",attribute:"data-live-event-topic",value:e.topic,fallback:e.topic===null?"[data-event-all]":void 0})}}renderEvents(){return o`
      <axis-card>
        <h3>Events</h3>
        ${this.events.state==="error"?H({error:this.events.status(),retry:"Retry events",disabled:this.host.state.status!=="connected",onRetry:()=>this.events.start()}):v("status",this.events.status())}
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
            </li>`,...I([...this.events.groups],e=>G(e).title).map(e=>{let{title:t,subtitle:i}=G(e),n=this.events.groupSources(e),a=n.reduce((l,[,{latest:d}])=>!l||d.sequence>l.sequence?d:l,null),r=n.reduce((l,[,d])=>l+d.count,0),c=this.events.groupStatus(e);return o`<li>
                <axis-button
                  data-live-event-topic=${e}
                  @click=${()=>this.events.select(e)}
                >
                  <span class="row-text"
                    ><span>${t}</span
                    >${i?o`<span class="meta">${i}</span>`:p}${a?o`<span class="meta"
                            >${r.toLocaleString("en-US")}
                            ${r===1?"event":"events"}, last at
                            ${$e(a.received)}</span
                          >`:p}${c?o`<span class="meta warning">${c}</span>`:p}</span
                  >
                </axis-button>
              </li>`})]}
        ></axis-button-list>
      </axis-card>
    `}renderEventRow(e,t){let i=[t?G(e.group).title:"",e.sourceLabel,e.state?`state "${e.state}"`:"",e.operation,e.reading].filter(Boolean);return o`<li>
      <details>
        <summary>
          <time>${$e(e.received)}</time> ${i.join(" \xB7 ")}
        </summary>
        <pre>${e.text}</pre>
      </details>
    </li>`}renderDownload(e,t){return o`<div class="actions">
      <axis-button
        @click=${()=>Uo(Cr([O(e),t===null?"":G(t).title,"events"],"json"),"application/json",this.events.file(t))}
        >Download events</axis-button
      >
    </div>`}renderEventLog(e){let i=this.events.selection?.topic??null;return o`
      <axis-dialog
        class="event-log"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-log-dialog"}
        .heading=${i===null?"All events":G(i).title}
        .subheading=${"Live events"}
        @axis-close=${this.closeEventLog}
        @axis-cancel=${this.closeEventLog}
        .content=${i===null?this.renderAllEvents(e):this.renderTopicEvents(e,i)}
      ></axis-dialog>
    `}renderAllEvents(e){let t=this.events.newestFirst(null);return o`
      ${t.length===0?o`<p>No events received yet.</p>`:this.renderDownload(e,null)}
      <ol class="log">
        ${be(t,i=>i.sequence,i=>this.renderEventRow(i,!0))}
      </ol>
    `}renderTopicEvents(e,t){let i=this.events.groupSources(t),n=this.events.selectedSource();if(!n)return o`<p>No events received yet.</p>`;let[a,{latest:r}]=n,c=this.events.sourceHistory(t,a).filter(d=>d.sequence!==r.sequence),l=po(r.support);return o`
      ${this.renderDownload(e,t)}
      <div class="event-sources">
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Event sources"}
          .items=${i.map(([d,{latest:h,count:u}])=>o`<li>
                <axis-button
                  data-event-source=${h.sourceLabel}
                  .pressed=${d===a}
                  @click=${()=>this.events.selectSource(d)}
                  ><span class="row-text">
                    <span>${h.sourceLabel}</span>
                    ${h.reading?o`<span class="meta">${h.reading}</span>`:p}
                    <span class="meta"
                      >${[h.state?`state "${h.state}"`:"",h.operation].filter(Boolean).join(" \xB7 ")}</span
                    >
                    <span class="meta"
                      >${$e(h.received)} ·
                      ${u.toLocaleString("en-US")}
                      ${u===1?"event":"events"}</span
                    >
                  </span></axis-button
                >
              </li>`)}
        ></axis-button-list>
      </div>
      ${l?o`<p class="event-support">${l}</p>`:p}
      <p>Topic: <code>${r.topic||t}</code></p>
      <section class="event-raw" aria-label="Latest event">
        <h3>Latest event from ${r.sourceLabel}</h3>
        <p>Received at <time>${$e(r.received)}</time></p>
        <pre>${r.text}</pre>
      </section>
      ${c.length?o`<section aria-label="Earlier events">
              <h3>Earlier events from ${r.sourceLabel}</h3>
              <ol class="log">
                ${be(c,d=>d.sequence,d=>this.renderEventRow(d,!1))}
              </ol>
            </section>`:p}
    `}};var ms=s=>s==="https"?443:80;function Vc(s,e){let t=Number(s.get("port")),i=String(s.get("web_proto")??"");return e?.web_proto===i&&e.port===t?t:t===ms(i)?0:t}function hs(s,e){let t=i=>String(s.get(i)??"");return{host:t("host"),port:Vc(s,e),username:t("username"),password:t("password"),web_proto:t("web_proto"),verify_ssl:s.has("verify_ssl")}}var fs=class{constructor(e){this.host=e;this.registration=null;this.saving=!1;this.saveError="";this.settings=null;this.settingsPending=!1;this.settingsError="";this.connectionEdited=!1;this.connectionTest=null;this.portDrafts=new WeakMap;E(this,["registration","saving","saveError","settings","settingsPending","settingsError","connectionEdited","connectionTest"],()=>e.requestUpdate())}openRegistration(e){this.host.events.close(),this.connectionTest=null,this.registration=e,this.saveError="",this.host.state.selected=""}registrationBlock(e){let t=this.host.discovery();if(t?.status==="scanning")return"Wait for discovery to finish before testing the connection.";let i=ce(e.macaddress)??e.macaddress;return t?.status==="complete"&&t.devices.some(a=>a.host===e.host&&(ce(a.macaddress)??a.macaddress)===i)?"":"This device was not confirmed. Close this form and run discovery again."}async submitRegistration(e){e.preventDefault();let t=e.currentTarget;t instanceof HTMLFormElement&&await this.saveRegistration(new FormData(t),()=>{let i=t.querySelector('input[name="password"]');i&&(i.value="")})}async saveRegistration(e,t=()=>{}){let i=this.registration;if(!i||this.registrationBlock(i)||this.saving||this.connectionTest?.pending)return;let n=hs(e);if(this.connectionVerified(n)){t(),this.connectionTest=null,this.saving=!0,this.saveError="";try{let a=await na(this.host.connection,{...n,host:i.host,alias:String(e.get("alias")??"")});if(this.registration!==i)return;this.registration=null,this.saving=!1,this.host.state.selected=a,this.host.state.deviceView="Health";let r=this.host.root().querySelector(".dialog-content");r&&(r.scrollTop=0),await this.host.refreshDevices()}catch(a){this.registration===i&&(this.saveError=a.message)}finally{this.registration===i&&(this.saving=!1)}}}async openSettings(e){let t=this.host.events;t.selection&&t.closeSelection(),t.suspend(),this.connectionTest=null,this.connectionEdited=!1;let i={serial:e};this.settingsError="",this.settings=i;try{let n=await aa(this.host.connection,e);if(this.settings!==i)return;this.settings={serial:e,value:n},await this.host.updateComplete(),this.host.root().querySelector(".settings-form input")?.focus()}catch(n){this.settings===i&&(this.settingsError=n.message)}}async closeSettings(){this.settings=null,this.connectionTest=null,this.host.events.open&&this.host.state.status==="connected"&&this.host.events.start(),await this.host.updateComplete(),this.host.root().querySelector(".settings-trigger")?.focus()}async submitSettings(e){e.preventDefault();let t=e.currentTarget;t instanceof HTMLFormElement&&await this.saveSettings(new FormData(t))}async saveSettings(e){let t=this.settings;if(!t?.value||this.settingsPending||this.connectionTest?.pending)return;let i=hs(e,t.value.device);if(!(this.needsConnectionTest(i,t.value)&&!this.connectionVerified(i))){this.settingsError="",this.settingsPending=!0;try{let n=await ra(this.host.connection,t.serial,{...i,alias:String(e.get("alias")??"")});if(this.settings!==t)return;this.host.replaceDevice(t.serial,n.device),this.settingsPending=!1,this.closeSettings(),n.connection_changed&&this.host.connectionChanged(t.serial)}catch(n){this.settings===t&&(this.settingsError=n.message)}finally{this.settings===t&&(this.settingsPending=!1)}}}async testConnection(e){let t=e.currentTarget,i=t instanceof HTMLElement?t.closest("form"):null;!i||this.connectionTest?.pending||!i.reportValidity()||await this.runConnectionTest(new FormData(i))}async runConnectionTest(e){if(this.connectionTest?.pending)return;let t=this.registration,i=this.settings?.value?.device;if(!t&&!i||t&&this.registrationBlock(t))return;let n=hs(e,i),a={pending:!0};this.connectionTest=a,this.settingsError="",this.saveError="";try{let r=i?await this.host.connection.callWS("device/test-connection",{...n,device:i.serial}):await this.host.connection.callWS("devices/test-connection",n);this.connectionTest===a&&(this.connectionTest={pending:!1,draft:n,message:`Connection successful (serial: ${r}).`})}catch(r){this.connectionTest===a&&(this.connectionTest={pending:!1,failed:!0,message:r.message})}}connectionVerified(e){let t=this.connectionTest?.draft;return t!==void 0&&JSON.stringify(t)===JSON.stringify(e)}needsConnectionTest(e,t){let{device:i,username:n}=t;return e.host.trim()!==i.host||e.port!==i.port||e.web_proto!==i.web_proto||e.verify_ssl!==i.verify_ssl||e.username.trim()!==n||e.password!==""}updateConnectionTest(e){this.connectionTest?.pending||!(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)||e.target.name==="alias"||!(e.currentTarget instanceof HTMLFormElement)||e.type==="input"&&e.target instanceof HTMLSelectElement||this.connectionFieldsChanged(new FormData(e.currentTarget))}connectionFieldsChanged(e){this.connectionTest=null,this.saveError="",this.settingsError="";let t=this.settings?.value;t&&(this.connectionEdited=this.needsConnectionTest(hs(e,t.device),t))}switchPortProtocol(e,t){let i=e.currentTarget;if(!(i instanceof HTMLSelectElement))return;let n=i.form?.elements.namedItem("port");if(!(n instanceof HTMLInputElement))return;let a=this.portDrafts.get(i)??{protocol:t,ports:new Map};a.ports.set(a.protocol,n.value),a.protocol=i.value,n.value=a.ports.get(a.protocol)??String(ms(a.protocol)),this.portDrafts.set(i,a)}};var qo=Se(class extends re{constructor(){super(...arguments),this.key=p}render(s,e){return this.key=s,e}update(s,[e,t]){return e!==this.key&&(Ze(s),this.key=e),t}});var gs=class{constructor(e,t){this.controller=e;this.host=t}renderSettings(){let e=this.controller.settings?.value;return o`
      <axis-card>
        <h3>Device settings</h3>
        <p>These settings affect how Axis connects, not the device itself.</p>
        ${v("error",!e&&this.controller.settingsError)}
        ${e?this.renderSettingsForm(e):this.controller.settingsError?o`<div class="actions">
                  <axis-button @click=${()=>this.controller.closeSettings()}
                    >Back</axis-button
                  >
                </div>`:v("status","Reading settings\u2026")}
      </axis-card>
    `}renderRegistration(e){let t=this.controller.registrationBlock(e);return qo(e.host,o`
        <axis-card>
          <h3>Save discovered device</h3>
          <p>
            ${t&&this.host.discovery()?.status!=="scanning"?t:"Enter the device credentials to read its identity and save it locally."}
          </p>
          ${this.renderSettingsForm(e,t)}
        </axis-card>
      `)}connectionStatus(e){let t=this.controller.connectionTest;return t?.pending?"Testing the connection\u2026":t?.failed?"":t?.draft?t.message??"":e?"Test the connection before saving.":""}renderSettingsForm(e,t=""){let i=!("device"in e),n=i?this.controller.saving:this.controller.settingsPending,a=this.controller.connectionTest?.pending??!1,r=i?"Save device":"Save settings",c=this.controller.connectionTest,l=(i||this.controller.connectionEdited)&&!c?.draft,d=i?this.controller.saveError:this.controller.settingsError,h=i?e.name.trim()||e.host:O({...e.device,alias:""}),u=i?"https":e.device.web_proto,m=(i?0:e.device.port)||ms(u);return o`
      <form
        class="settings-form"
        method="post"
        @submit=${f=>i?this.controller.submitRegistration(f):this.controller.submitSettings(f)}
        @input=${f=>this.controller.updateConnectionTest(f)}
        @change=${f=>this.controller.updateConnectionTest(f)}
        @keydown=${q}
      >
        <fieldset ?disabled=${n||a}>
          <legend>General</legend>
          <label>
            Alias
            <input
              name="alias"
              .value=${i?"":e.device.alias}
              placeholder=${h}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${n||a}>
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
              .value=${String(m)}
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
        <fieldset ?disabled=${n||a}>
          <legend>Advanced</legend>
          <label>
            Protocol
            <select
              name="web_proto"
              @change=${f=>this.controller.switchPortProtocol(f,u)}
            >
              <option value="https" ?selected=${u==="https"}>
                HTTPS
              </option>
              <option value="http" ?selected=${u==="http"}>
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
            .busy=${n}
            ?disabled=${n||a||l||!!t}
          >
            ${r}
          </axis-button>
          <axis-button
            type="button"
            .busy=${a}
            ?disabled=${n||a||!!t}
            @click=${f=>this.controller.testConnection(f)}
          >
            Test connection
          </axis-button>
          <axis-button
            type="button"
            ?disabled=${n}
            @click=${f=>i?this.host.dismissDevice(f):this.controller.closeSettings()}
          >
            Cancel
          </axis-button>
        </div>
        ${v("error",d||(c?.failed?c.message:""))}
        ${v("status",t||this.connectionStatus(l))}
      </form>
    `}};var zc=A`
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
`,Vo=document.createElement("style");Vo.textContent=zc.cssText;document.head.append(Vo);var st=A`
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
`;var zo=A`:host {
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
`;var Bc=Object.defineProperty,jc=Object.getOwnPropertyDescriptor,Re=(s,e,t,i)=>{for(var n=i>1?void 0:i?jc(e,t):e,a=s.length-1,r;a>=0;a--)(r=s[a])&&(n=(i?r(e,t,n):r(n))||n);return i&&n&&Bc(e,t,n),n},W=class extends K{constructor(){super(...arguments),this.hasSlotController=new Ke(this,"footer","header","media","header-actions","footer-actions","actions"),this.appearance="outlined",this.withHeader=!1,this.withMedia=!1,this.withFooter=!1,this.withHeaderActions=!1,this.withFooterActions=!1,this.orientation="vertical"}willUpdate(s){this.withHeader=this.hasSlotController.test("header","withHeader"),this.withMedia=this.hasSlotController.test("media","withMedia"),this.withFooter=this.hasSlotController.test("footer","withFooter"),super.willUpdate(s)}render(){if(this.orientation==="horizontal")return o`
        <slot name="media" part="media" class="media"></slot>
        <div part="body" class="body"><slot></slot></div>
        <slot name="actions" part="actions" class="actions"></slot>
      `;let s=this.hasSlotController.test("header-actions","withHeaderActions"),e=this.hasSlotController.test("footer-actions","withFooterActions");return o`
      <slot name="media" part="media" class="media"></slot>

      <div
        part="header"
        class=${mt({header:!0,"has-actions":s})}
      >
        <slot name="header"></slot>
        <slot name="header-actions"></slot>
      </div>

      <div part="body" class="body"><slot></slot></div>

      <div
        part="footer"
        class=${mt({footer:!0,"has-actions":e})}
      >
        <slot name="footer"></slot>
        <slot name="footer-actions"></slot>
      </div>
    `}};W.css=[ni,zo];Re([w({reflect:!0})],W.prototype,"appearance",2);Re([w({attribute:"with-header",type:Boolean,reflect:!0})],W.prototype,"withHeader",2);Re([w({attribute:"with-media",type:Boolean,reflect:!0})],W.prototype,"withMedia",2);Re([w({attribute:"with-footer",type:Boolean,reflect:!0})],W.prototype,"withFooter",2);Re([w({attribute:"with-header-actions",type:Boolean,reflect:!0})],W.prototype,"withHeaderActions",2);Re([w({attribute:"with-footer-actions",type:Boolean,reflect:!0})],W.prototype,"withFooterActions",2);Re([w({reflect:!0})],W.prototype,"orientation",2);W=Re([Ce("wa-card")],W);W.disableWarning?.("change-in-update");var Dn=class extends W{static get styles(){return[W.styles,A`
        :host {
          --spacing: var(--axis-space-4);
          --wa-panel-border-radius: var(--axis-radius-card);
          --wa-panel-border-width: var(--axis-border-width);
          --wa-panel-border-style: solid;
          --wa-shadow-s: none;
          min-inline-size: 0;
        }
      `]}};customElements.define("axis-card",Dn);var Hc=[["architecture","Architecture"],["brand","Brand"],["build_date","Build date"],["hardware_id","Hardware ID"],["product_short_name","Product short name"],["product_type","Product type"],["product_variant","Product variant"],["soc","SoC"],["soc_serial_number","SoC serial number"],["web_url","Web URL"]],En=class extends B{constructor(){super(...arguments);this.device=null;this.health=null;this.loading=!1}static{this.properties={device:{attribute:!1},health:{attribute:!1},loading:{type:Boolean}}}static{this.styles=st}render(){if(!this.device)return p;let t=this.health?.serial===this.device.serial,i=this.health?.device_information;return o`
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
                ${i?Hc.map(([n,a])=>o`
                          <dt>${a}</dt>
                          <dd>${i[n]||"Not reported"}</dd>
                        `):p}
                <dt>Read at</dt>
                <dd>${oe(this.health.observed_at)}</dd>
              </dl>
            `:p}
    `}};customElements.define("axis-device-health",En);function Bo(s,e,t,i=!1){return o`
    <span class="row-text">
      <span class="device-heading">
        <span class="device-name">${s||e}</span>
        ${i?o`<span class="badge" data-kind="warning">Discovered</span>`:p}
      </span>
      ${t?o`<span class="meta">${t}</span>`:p}
    </span>
  `}function Wc(s,e){let t=ce(s.macaddress);return e.some(i=>i.serial===s.serial||t!==void 0&&(t===ce(i.serial)||t===ce(i.discovery?.macaddress)))}var Rn=class extends B{constructor(){super(...arguments);this.devices=[];this.discovery=null;this.selected="";this.connected=!1;this.warning="";this.firmwareCatalog=null;this.firmwareCatalogError="";this.search=""}static{this.properties={devices:{attribute:!1},discovery:{attribute:!1},selected:{},connected:{type:Boolean},warning:{},firmwareCatalog:{attribute:!1},firmwareCatalogError:{},search:{state:!0}}}static{this.styles=[st,_i,A`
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
    `]}details(t){let i=this.firmwareCatalog?.devices[t.serial];return gi(t,i?.firmware_version,i?.model)}render(){let t=this.discovery,i=t?.devices??[],n=i.filter(u=>!Wc(u,this.devices)),a=this.devices.filter(u=>ie(this.search,O(u),this.details(u),u.serial)),r=n.filter(u=>ie(this.search,u.name,u.host,Js(u),u.serial)),c=t?.status==="scanning",l=t?.status==="error",d=c?"Discovering devices\u2026":l?"Retry discovery":"Discover devices",h=l?t.message:c?"Looking for Axis devices on the local network\u2026":t?.status==="interrupted"?"Discovery was interrupted.":t?.status==="complete"?n.length?`${n.length} new ${n.length===1?"device":"devices"} found.`:i.length?"All discovered devices are already saved.":"No Axis devices found.":"";return o`
      <axis-card>
        ${this.devices.length||n.length?o`
                ${de({label:"Search devices",value:this.search,onSearch:u=>{this.search=u}})}
                ${a.length||r.length?p:o`<p>No matching devices.</p>`}
                <axis-button-list
                  .eventContext=${this}
                  .label=${"Devices"}
                  .items=${[...I(a,O).map(u=>o`
                        <li>
                          <axis-button
                            .pressed=${u.serial===this.selected}
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-select",{detail:u.serial}))}
                          >
                            ${Bo(O(u),u.host,this.details(u))}
                          </axis-button>
                        </li>
                      `),...I(r,u=>u.name||u.host).map(u=>o`
                        <li>
                          <axis-button
                            class="discovered"
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-register",{detail:u}))}
                          >
                            ${Bo(u.name,u.host,Js(u),!0)}
                          </axis-button>
                        </li>
                      `)]}
                ></axis-button-list>
              `:p}
        <div class="scan-control">
          <span class="scan-status ${l?"failed":""}" role="status"
            >${h}</span
          >
          <axis-button
            class=${l?"failed":""}
            .busy=${c}
            ?disabled=${!this.connected}
            aria-disabled=${c?"true":"false"}
            @click=${()=>{!this.connected||c||(this.search="",this.dispatchEvent(new Event("axis-scan")))}}
            >${d}</axis-button
          >
        </div>
        ${v("warning",this.warning)}
        ${v("error",this.firmwareCatalogError&&`Firmware catalog: ${this.firmwareCatalogError}`)}
        ${this.devices.length===0?o`<p>No saved devices. Use Discover devices to find devices on the local network.</p>`:""}
      </axis-card>
    `}};customElements.define("axis-device-list",Rn);var Ln=class extends B{constructor(){super(...arguments);this.state="none";this.refreshedAt=null}static{this.properties={state:{reflect:!0},refreshedAt:{attribute:!1}}}static{this.styles=A`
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
  `}updated(){this.refreshedAt===null?this.removeAttribute("title"):this.title=`Last refreshed: ${new Date(this.refreshedAt).toLocaleString()}`}};customElements.define("axis-view-status",Ln);var vs=class{constructor(e){this.status="connecting";this.selected="";this.deviceView="Health";this.loading=null;this.error="";E(this,["status","selected","deviceView","loading","error"],e)}};var jo=["Health","Applications","APIs","Interfaces","Events"];function Ho(s,e){let t=s.getBoundingClientRect();return e.clientX<t.left||e.clientX>=t.right||e.clientY<t.top||e.clientY>=t.bottom}var Kc={connecting:"Connecting to Axis\u2026",connected:"Connected to Axis",reconnecting:"Reconnecting to Axis\u2026",denied:"Access link rejected","link-required":"Access link required"},Fn=class extends B{constructor(){super(...arguments);this.state=new vs(()=>this.requestUpdate());this.devices=[];this.deviceViews=new Zi(()=>{this.deviceViewReads?.syncLoading(),this.requestUpdate()});this.capabilities=new Map;this.devicesRequest=new x;this.backdropPressed=!1;this.revealedTab=null;this.connection=new Jt(t=>this.connectionChanged(t),()=>{clearTimeout(this.identityUpdateTimer),this.identityUpdateTimer=setTimeout(()=>{this.serverSettings.loadFirmwareCatalog(),this.firmwareUpdates.online.load()},150)},t=>this.updates.progressChanged(t),t=>this.receiveCacheChange(t));this.discovery=new Zt({connection:this.connection,canScan:()=>this.state.status==="connected"&&!this.deviceSettings.saving,clearRegistration:()=>{this.deviceSettings.registration=null},requestUpdate:()=>this.requestUpdate()});this.events=new Ji(this.connection,()=>this.requestUpdate());this.eventsView=new us(this.events,{state:this.state,eventContext:this,updateComplete:()=>this.updateComplete,root:()=>this.renderRoot});this.deviceSettings=new fs({connection:this.connection,state:this.state,events:this.events,requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,discovery:()=>this.discovery.state,refreshDevices:()=>this.refreshDevices(),replaceDevice:(t,i)=>{this.devices=this.devices.map(n=>n.serial===t?i:n)},connectionChanged:t=>{this.applications.invalidateDeviceViews(t),this.applications.forget(t),this.interfaces.update({selected:null}),this.events.open?this.events.start():this.deviceViewReads.show(t,this.applications.applicationsOpen?"Applications":this.state.deviceView,!0)}});this.deviceSettingsView=new gs(this.deviceSettings,{discovery:()=>this.discovery.state,dismissDevice:t=>this.dismissDevice(t)});this.serverSettings=new Xt(this,this.connection,()=>{this.firmwareUpdates.online.clear(),this.broadcastCacheMessage({type:"cache-cleared"}),this.serverSettings.loadFirmwareCatalog()});this.updates=new bi(this.connection,{requestUpdate:()=>this.requestUpdate(),devices:()=>this.devices,focusTrigger:()=>P(this.updateComplete,()=>this.renderRoot,".updates-trigger")});this.firmwareUpdates=new ei(this.connection,this.updates,{requestUpdate:()=>this.requestUpdate(),catalog:()=>this.serverSettings.state.firmwareCatalog,refreshCatalog:()=>this.serverSettings.loadFirmwareCatalog()});this.applicationOverview=new mi(this.connection,this.updates,()=>this.requestUpdate());this.applications=new Ai({connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,state:this.state,root:()=>this.renderRoot,selectedInterface:()=>this.interfaces.state.selected,setSelectedInterface:t=>{this.interfaces.update({selected:t})},requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,clearRestartConfirmation:()=>{this.interfaces.update({restartConfirming:!1})},broadcastCacheMessage:t=>this.broadcastCacheMessage(t),loadDeviceCache:t=>this.deviceViewReads.loadCache(t)});this.applicationsView=new Wi(this.applications,{root:()=>this.renderRoot,eventContext:this,updateComplete:()=>this.updateComplete});this.apiProbe=new Ki(this.connection,{requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot});this.deviceRequests=new Yi(this.connection,{requestUpdate:()=>this.requestUpdate(),connected:()=>this.state.status==="connected"});this.interfaces=new Vi(this.connection,this.deviceViews,{state:this.state,exists:t=>this.devices.some(i=>i.serial===t),requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,syncLoading:()=>this.deviceViewReads.syncLoading(),openApplications:t=>this.applications.openApplications(t),showView:(t,i,n)=>this.deviceViewReads.show(t,i,n),invalidate:(t,i)=>this.applications.invalidateDeviceViews(t,i)},t=>this.serverSettings.state.firmwareCatalog?.matches[t]??[]);this.deviceViewReads=new Xi({state:this.state,connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,events:this.events,applications:this.applications,interfaces:this.interfaces,serverSettings:this.serverSettings,devices:()=>this.devices,root:()=>this.renderRoot,broadcastCacheMessage:t=>this.broadcastCacheMessage(t)});this.deviceViewsView=new ps(this.deviceViews,this.interfaces,{online:this.firmwareUpdates.online,state:this.state,showView:(t,i,n)=>this.deviceViewReads.show(t,i,n),openApiProbe:()=>this.apiProbe.show(),eventContext:this});this.preventInstallationDrop=t=>{this.applications.preventsFileDrop()&&t.preventDefault()};this.openAccessLink=()=>{let t=location.hash.slice(1)||sessionStorage.getItem("axis-token")||"";if(location.hash&&(sessionStorage.setItem("axis-token",t),history.replaceState(null,"",location.pathname)),!t){this.connection.disconnect(),this.state.status="link-required",this.state.error="Open the private URL printed when the server starts.";return}this.connection.connect(t)};this.alignDeviceDialog=()=>{let t=this.renderRoot.querySelector("dialog"),i=this.renderRoot.querySelector("axis-device-list");if(t&&i){let n=i.getBoundingClientRect().top+window.scrollY;t.style.setProperty("--axis-dialog-top",`${n}px`)}};this.openDevice=(t,i)=>{this.applicationOverview.leaveFor(t),this.deviceViewReads.show(t,"Health"),i&&this.applications.openApplication(t,i)}}static{this.properties={devices:{state:!0}}}static{this.styles=[st,_i,ao,Oo,Ur,Lr,Tr,ho,No]}connectedCallback(){super.connectedCallback(),window.addEventListener("hashchange",this.openAccessLink),window.addEventListener("resize",this.alignDeviceDialog),window.addEventListener("dragover",this.preventInstallationDrop),window.addEventListener("drop",this.preventInstallationDrop),this.openAccessLink()}disconnectedCallback(){this.events.close(),this.updates.dispose(),window.removeEventListener("hashchange",this.openAccessLink),window.removeEventListener("resize",this.alignDeviceDialog),window.removeEventListener("dragover",this.preventInstallationDrop),window.removeEventListener("drop",this.preventInstallationDrop),this.connection.disconnect(),super.disconnectedCallback()}receiveCacheChange(t){if(this.applicationOverview.refresh(),t.type==="cache-cleared"){this.firmwareUpdates.online.clear(),this.serverSettings.loadFirmwareCatalog();for(let i of this.devices)this.deviceViews.invalidateCache(i.serial),this.markDeviceViewsStale(i.serial);this.state.selected&&this.refreshActiveDeviceView(this.state.selected);return}if(t.type==="device-removed"){this.forgetRemovedDevice(t.serial);return}this.devices.some(i=>i.serial===t.serial)&&(this.serverSettings.loadFirmwareCatalog(),this.deviceViews.invalidateCache(t.serial),this.markDeviceViewsStale(t.serial),this.refreshActiveDeviceView(t.serial))}broadcastCacheMessage(t){this.connection.notifyCache(t)}markDeviceViewsStale(t){this.deviceViews.markStale(t),this.applications.markStale(t)}refreshActiveDeviceView(t){this.state.selected!==t||this.state.status!=="connected"||this.serverSettings.state.open||this.deviceSettings.registration||this.applications.applicationPending||this.events.open||(this.applications.applicationsOpen?this.applications.refreshActive(t):this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?this.interfaces.show(t,this.interfaces.state.selected,!0):this.deviceViewReads.show(t,this.state.deviceView,!0))}forgetRemovedDevice(t){this.devices=this.devices.filter(i=>i.serial!==t),this.state.selected===t&&this.dismissDevice(),this.applications.forget(t),this.deviceViews.remove(t)}willUpdate(){let t=this.deviceRequests.serial;t&&t!==this.state.selected&&this.deviceRequests.reset(),this.deviceRequests.show(!this.deviceSettings.settings),this.applicationOverview.show(this.updates.open&&this.updates.part==="application"&&!this.updates.batchView&&!this.state.selected)}updated(){let t=this.renderRoot.querySelector("dialog");if(!t)return;let i=this.serverSettings.state.open||this.deviceSettings.registration!==null||this.state.selected!=="";this.toggleAttribute("modal-open",i||this.updates.open),i?(this.alignDeviceDialog(),t.open||t.showModal()):t.open&&(t.close(),this.shadowRoot?.activeElement||this.renderRoot.querySelector("h1")?.focus()),this.interfaces.syncDialog(!this.deviceSettings.settings&&!this.applications.applicationsOpen),this.serverSettings.syncDialog(),this.applicationsView.syncDialogs(),this.renderRoot.querySelector("axis-dialog.event-log")?.syncOpen(this.events.open&&!this.deviceSettings.settings&&this.events.selection!==null),this.renderRoot.querySelector("axis-dialog.updates")?.syncOpen(this.updates.open),this.renderRoot.querySelector("axis-dialog.published-releases")?.syncOpen(this.firmwareUpdates.online.releasesDevice!==null),this.renderRoot.querySelector("axis-dialog.api-probe")?.syncOpen(this.apiProbe.open),this.revealActiveTab()}revealActiveTab(){let t=this.renderRoot.querySelector(".device-dialog .view-tabs"),i=t?.querySelector("axis-button.active")??null;if(i===this.revealedTab||(this.revealedTab=i,!t||!i))return;let n=t.getBoundingClientRect(),a=i.getBoundingClientRect();a.left<n.left?t.scrollLeft-=n.left-a.left:a.right>n.right&&(t.scrollLeft+=a.right-n.right)}dismissDevice(t){if(t?.preventDefault(),this.deviceSettings.saving||this.deviceSettings.settingsPending||this.serverSettings.state.pending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending)return;let i=this.serverSettings.state.open;this.events.close();let n=this.state.selected;n&&this.deviceViews.dismiss(n,this.capabilities.has(n)),this.applications.dismiss(),this.deviceSettings.registration=null,this.serverSettings.close(),this.apiProbe.reset(),this.deviceRequests.reset(),this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.state.selected="",this.interfaces.reset(),this.state.loading=null,this.state.error="",i&&this.updateComplete.then(()=>this.renderRoot.querySelector(".server-settings-trigger")?.focus())}connectionChanged(t){if(this.state.status===t&&t==="reconnecting")return;let i=this.state.status==="reconnecting"&&t==="connected";if(this.state.status=t,this.updates.connectionChanged(t==="connected"),this.interfaces.service.connectionChanged(t==="connected"),this.state.error=t==="denied"?"Open the private URL printed by the running server.":"",t==="connected"){this.events.open&&this.events.start(),this.deviceRequests.resume(),this.refreshDevices(i),this.discovery.scan(),this.applications.reconnect();return}this.events.suspend(),this.applications.disconnect(t),clearTimeout(this.identityUpdateTimer),this.serverSettings.clearFirmwareCatalog(),this.devicesRequest.cancel(),this.deviceViews.markStale(),this.capabilities.clear(),this.discovery.interrupt(),this.deviceSettings.registration=null,this.serverSettings.close(),this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.deviceSettings.settingsPending=!1,this.deviceSettings.saving=!1,this.deviceSettings.saveError="",t!=="reconnecting"&&(this.deviceViews.clear(),this.interfaces.update({selected:null})),this.state.loading=null}async refreshDevices(t=!1){let i=this.devicesRequest.start();try{let n=await ia(this.connection);if(!i())return;for(let a of this.devices.filter(r=>!n.some(c=>c.serial===r.serial)))this.broadcastCacheMessage({type:"device-removed",serial:a.serial});this.devices=n,this.serverSettings.loadFirmwareCatalog();for(let a of this.capabilities.keys())n.some(r=>r.serial===a)||this.capabilities.delete(a);this.deviceViews.retain(new Set(n.map(a=>a.serial))),this.applications.prune(new Set(n.map(a=>a.serial))),this.state.error="",this.state.selected&&this.devices.some(a=>a.serial===this.state.selected)?!this.events.open&&!this.applications.applicationPending&&!this.applications.applicationsOpen&&(t&&this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?await this.interfaces.show(this.state.selected,this.interfaces.state.selected,!0):await this.deviceViewReads.show(this.state.selected,this.state.deviceView,t&&(this.state.deviceView==="Health"||this.state.deviceView==="APIs"||this.state.deviceView==="Interfaces"&&!this.interfaces.state.detailsOpen))):this.applications.applicationPending||(this.events.close(),this.state.selected="",this.interfaces.update({selected:null}),this.state.loading=null)}catch(n){i()&&(this.state.error=n.message)}}renderConnectionStatus(t){return o`
      <span class="connection-status" data-state=${this.state.status}>
        <span role="status">${t}</span>
      </span>
    `}renderCacheWarnings(t){if(this.events.open)return p;let i=this.applications.applicationsOpen?"Applications":this.state.deviceView,n=this.deviceViews.warnings(t,i);return n.length?n.map(a=>v("warning",a)):p}viewStatus(t,i){return this.deviceViews.status(i,t)}get deviceWritePending(){return this.deviceSettings.settingsPending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending}get deviceDialogCovered(){return!!(this.events.open&&!this.deviceSettings.settings&&this.events.selection||this.interfaces.state.detailsOpen&&this.interfaces.state.selected||this.apiProbe.open||this.serverSettings.state.group||this.applications.installation.open||this.applications.selectedApplication||this.applications.updates.app||this.applications.license.open)}viewOpen(t){return this.deviceSettings.settings?!1:t==="Events"?this.events.open:this.events.open?!1:t==="Applications"?this.applications.applicationsOpen:!this.applications.applicationsOpen&&this.state.deviceView===t}refreshOnSelect(t){return this.deviceSettings.settings?!1:t==="Events"?this.events.open:t==="Applications"?this.applications.applicationsOpen:!this.events.open&&!this.applications.applicationsOpen&&this.state.deviceView===t}openView(t,i){let n=this.refreshOnSelect(i);this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.interfaces.update({restartConfirming:!1}),this.deviceViewReads.show(t,i,n)}viewBusy(t,i){return t==="Events"?this.events.open&&this.events.state==="connecting":t==="Applications"?this.applications.applicationStatus(i)==="fetching":this.deviceViews.pending(i,this.deviceViewReads.key(t))}navigationStatus(t,i){return t==="Events"?this.events.open?this.events.state==="error"?"error":this.events.state==="live"&&this.events.received?"fresh":"fetching":"none":t==="Applications"?this.applications.applicationStatus(i):this.viewStatus(t,i)}navigationRefreshedAt(t,i){return t==="Events"?null:t==="Applications"?this.applications.refresh(i)?.refreshedAt??null:this.deviceViews.refresh(i,t)?.refreshedAt??null}render(){let t=this.devices.find(l=>l.serial===this.state.selected),i=this.state.status==="connected",n=Kc[this.state.status],a=jo.find(l=>l!=="Events"&&this.viewOpen(l)),r=this.serverSettings.state.open||this.deviceSettings.registration!==null||this.state.selected!=="",c=v("error",this.state.error);return o`
      <main>
        <header class="app-heading">
          <div class="connection-heading" title=${n}>
            <h1 tabindex="-1">Axis devices</h1>
            ${this.renderConnectionStatus(n)}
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
              >${qe(this.updates.indicator)} Updates</span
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
        ${r?p:c}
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
        .heading=${this.serverSettings.state.open?"Server settings":this.deviceSettings.registration?this.deviceSettings.registration.name.trim()||this.deviceSettings.registration.host:t?O(t):"Device details"}
        .covered=${this.deviceDialogCovered}
        .closeDisabled=${this.deviceSettings.saving||this.serverSettings.state.pending||this.deviceWritePending}
        @axis-close=${this.dismissDevice}
        @pointerdown=${l=>{let d=l.target;this.backdropPressed=!1,d instanceof HTMLDialogElement&&(this.backdropPressed=Ho(d,l))}}
        @pointercancel=${()=>{this.backdropPressed=!1}}
        @click=${l=>{let d=l.target;this.backdropPressed&&d instanceof HTMLDialogElement&&Ho(d,l)&&this.dismissDevice(l),this.backdropPressed=!1}}
        @axis-cancel=${l=>{let d=l.detail;if(this.deviceSettings.settings){d.preventDefault(),this.deviceSettings.settingsPending||this.deviceSettings.closeSettings();return}this.dismissDevice(d)}}
        .extraControls=${t?o`${a?o`<axis-button
                        class="refresh-trigger"
                        .busy=${this.viewBusy(a,t.serial)}
                        ?disabled=${!i||this.deviceWritePending}
                        @click=${()=>this.openView(t.serial,a)}
                        >Refresh</axis-button
                      >`:p}
                <axis-button
                  class="settings-trigger"
                  .pressed=${this.deviceSettings.settings!==null}
                  ?disabled=${!i||this.deviceWritePending}
                  @click=${()=>this.deviceSettings.settings?this.deviceSettings.closeSettings():this.deviceSettings.openSettings(t.serial)}
                >
                  Settings
                </axis-button>`:p}
        .extraHeader=${t?o`<nav class="actions view-tabs" aria-label="Device views">
                ${jo.map(l=>o`
                    <axis-button
                      class=${this.viewOpen(l)?"active":""}
                      variant="neutral"
                      .pressed=${this.viewOpen(l)}
                      .busy=${this.viewBusy(l,t.serial)}
                      ?disabled=${!i||this.deviceWritePending}
                      @click=${()=>this.openView(t.serial,l)}
                      >${o`<span class="view-label"
                        >${Et(l)}<axis-view-status
                          aria-hidden="true"
                          .state=${this.navigationStatus(l,t.serial)}
                          .refreshedAt=${this.navigationRefreshedAt(l,t.serial)}
                        ></axis-view-status
                      ></span>`}</axis-button
                    >
                  `)}
              </nav>`:p}
        .content=${o`
          ${r?c:p}
          ${t&&!this.deviceSettings.settings?this.renderCacheWarnings(t.serial):p}
          ${this.serverSettings.state.open?o`<axis-card>${oo(this.serverSettings)}</axis-card>`:p}
          ${this.deviceSettings.registration?this.deviceSettingsView.renderRegistration(this.deviceSettings.registration):p}
          ${this.deviceSettings.settings?this.deviceSettingsView.renderSettings():t&&this.events.open?this.eventsView.renderEvents():t&&this.applications.applicationsOpen?this.applicationsView.renderApplications(t,i):t?this.deviceViewsView.renderSavedView(t,i):p}
          ${t&&!this.deviceSettings.settings?uo(this.deviceRequests,t.serial,i):p}
        `}
      ></axis-dialog>
      ${t?this.deviceViewsView.renderInterfaceDialog(t,i):p}
      ${t?lo(this.apiProbe,t,i,this):p}
      ${t&&this.events.open?this.eventsView.renderEventLog(t):p}
      ${ro(this.serverSettings)}
      ${qr({updates:this.updates,firmware:this.firmwareUpdates,overview:this.applicationOverview,host:this,covered:this.state.selected!=="",open:this.openDevice})}
      ${kr(this.firmwareUpdates.online,this)}
      ${t&&this.applications.applicationsOpen?this.applicationsView.renderDialogs(t,i):p}
    `}};customElements.define("axis-app",Fn);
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
