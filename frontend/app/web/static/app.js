var at=globalThis,nt=at.ShadowRoot&&(at.ShadyCSS===void 0||at.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,xi=Symbol(),ms=new WeakMap,Re=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==xi)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(nt&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=ms.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&ms.set(t,e))}return e}toString(){return this.cssText}},gs=s=>new Re(typeof s=="string"?s:s+"",void 0,xi),k=(s,...e)=>{let t=s.length===1?s[0]:e.reduce((i,a,n)=>i+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+s[n+1],s[0]);return new Re(t,s,xi)},vs=(s,e)=>{if(nt)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),a=at.litNonce;a!==void 0&&i.setAttribute("nonce",a),i.textContent=t.cssText,s.appendChild(i)}},Ci=nt?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return gs(t)})(s):s;var{is:Wn,defineProperty:Kn,getOwnPropertyDescriptor:Xn,getOwnPropertyNames:Yn,getOwnPropertySymbols:Jn,getPrototypeOf:Gn}=Object,rt=globalThis,ws=rt.trustedTypes,Zn=ws?ws.emptyScript:"",Qn=rt.reactiveElementPolyfillSupport,Fe=(s,e)=>s,Me={toAttribute(s,e){switch(e){case Boolean:s=s?Zn:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},ot=(s,e)=>!Wn(s,e),bs={attribute:!0,type:String,converter:Me,reflect:!1,useDefault:!1,hasChanged:ot};Symbol.metadata??=Symbol("metadata"),rt.litPropertyMetadata??=new WeakMap;var G=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=bs){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),a=this.getPropertyDescriptor(e,i,t);a!==void 0&&Kn(this.prototype,e,a)}}static getPropertyDescriptor(e,t,i){let{get:a,set:n}=Xn(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:a,set(r){let c=a?.call(this);n?.call(this,r),this.requestUpdate(e,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??bs}static _$Ei(){if(this.hasOwnProperty(Fe("elementProperties")))return;let e=Gn(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(Fe("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Fe("properties"))){let t=this.properties,i=[...Yn(t),...Jn(t)];for(let a of i)this.createProperty(a,t[a])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,a]of t)this.elementProperties.set(i,a)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let a=this._$Eu(t,i);a!==void 0&&this._$Eh.set(a,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let a of i)t.unshift(Ci(a))}else e!==void 0&&t.push(Ci(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return vs(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),a=this.constructor._$Eu(e,i);if(a!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:Me).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(a):this.setAttribute(a,n),this._$Em=null}}_$AK(e,t){let i=this.constructor,a=i._$Eh.get(e);if(a!==void 0&&this._$Em!==a){let n=i.getPropertyOptions(a),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:Me;this._$Em=a;let c=r.fromAttribute(t,n.type);this[a]=c??this._$Ej?.get(a)??c,this._$Em=null}}requestUpdate(e,t,i,a=!1,n){if(e!==void 0){let r=this.constructor;if(a===!1&&(n=this[e]),i??=r.getPropertyOptions(e),!((i.hasChanged??ot)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:a,wrapped:n},r){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),n!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),a===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[a,n]of this._$Ep)this[a]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[a,n]of i){let{wrapped:r}=n,c=this[a];r!==!0||this._$AL.has(a)||c===void 0||this.C(a,void 0,n,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};G.elementStyles=[],G.shadowRootOptions={mode:"open"},G[Fe("elementProperties")]=new Map,G[Fe("finalized")]=new Map,Qn?.({ReactiveElement:G}),(rt.reactiveElementVersions??=[]).push("2.1.2");var ki=globalThis,ys=s=>s,lt=ki.trustedTypes,$s=lt?lt.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ai="$lit$",Z=`lit$${Math.random().toFixed(9).slice(2)}$`,_i="?"+Z,er=`<${_i}>`,pe=document,Ie=()=>pe.createComment(""),ze=s=>s===null||typeof s!="object"&&typeof s!="function",Ei=Array.isArray,_s=s=>Ei(s)||typeof s?.[Symbol.iterator]=="function",Si=`[ 	
\f\r]`,Te=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,xs=/-->/g,Cs=/>/g,ce=RegExp(`>|${Si}(?:([^\\s"'>=/]+)(${Si}*=${Si}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ss=/'/g,ks=/"/g,Es=/^(?:script|style|textarea|title)$/i,Li=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),o=Li(1),Ls=Li(2),Ps=Li(3),B=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),As=new WeakMap,de=pe.createTreeWalker(pe,129);function Ds(s,e){if(!Ei(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return $s!==void 0?$s.createHTML(e):e}var Rs=(s,e)=>{let t=s.length-1,i=[],a,n=e===2?"<svg>":e===3?"<math>":"",r=Te;for(let c=0;c<t;c++){let l=s[c],p,u,h=-1,f=0;for(;f<l.length&&(r.lastIndex=f,u=r.exec(l),u!==null);)f=r.lastIndex,r===Te?u[1]==="!--"?r=xs:u[1]!==void 0?r=Cs:u[2]!==void 0?(Es.test(u[2])&&(a=RegExp("</"+u[2],"g")),r=ce):u[3]!==void 0&&(r=ce):r===ce?u[0]===">"?(r=a??Te,h=-1):u[1]===void 0?h=-2:(h=r.lastIndex-u[2].length,p=u[1],r=u[3]===void 0?ce:u[3]==='"'?ks:Ss):r===ks||r===Ss?r=ce:r===xs||r===Cs?r=Te:(r=ce,a=void 0);let m=r===ce&&s[c+1].startsWith("/>")?" ":"";n+=r===Te?l+er:h>=0?(i.push(p),l.slice(0,h)+Ai+l.slice(h)+Z+m):l+Z+(h===-2?c:m)}return[Ds(s,n+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},qe=class s{constructor({strings:e,_$litType$:t},i){let a;this.parts=[];let n=0,r=0,c=e.length-1,l=this.parts,[p,u]=Rs(e,t);if(this.el=s.createElement(p,i),de.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(a=de.nextNode())!==null&&l.length<c;){if(a.nodeType===1){if(a.hasAttributes())for(let h of a.getAttributeNames())if(h.endsWith(Ai)){let f=u[r++],m=a.getAttribute(h).split(Z),g=/([.?@])?(.*)/.exec(f);l.push({type:1,index:n,name:g[2],strings:m,ctor:g[1]==="."?dt:g[1]==="?"?pt:g[1]==="@"?ut:he}),a.removeAttribute(h)}else h.startsWith(Z)&&(l.push({type:6,index:n}),a.removeAttribute(h));if(Es.test(a.tagName)){let h=a.textContent.split(Z),f=h.length-1;if(f>0){a.textContent=lt?lt.emptyScript:"";for(let m=0;m<f;m++)a.append(h[m],Ie()),de.nextNode(),l.push({type:2,index:++n});a.append(h[f],Ie())}}}else if(a.nodeType===8)if(a.data===_i)l.push({type:2,index:n});else{let h=-1;for(;(h=a.data.indexOf(Z,h+1))!==-1;)l.push({type:7,index:n}),h+=Z.length-1}n++}}static createElement(e,t){let i=pe.createElement("template");return i.innerHTML=e,i}};function ue(s,e,t=s,i){if(e===B)return e;let a=i!==void 0?t._$Co?.[i]:t._$Cl,n=ze(e)?void 0:e._$litDirective$;return a?.constructor!==n&&(a?._$AO?.(!1),n===void 0?a=void 0:(a=new n(s),a._$AT(s,t,i)),i!==void 0?(t._$Co??=[])[i]=a:t._$Cl=a),a!==void 0&&(e=ue(s,a._$AS(s,e.values),a,i)),e}var ct=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,a=(e?.creationScope??pe).importNode(t,!0);de.currentNode=a;let n=de.nextNode(),r=0,c=0,l=i[0];for(;l!==void 0;){if(r===l.index){let p;l.type===2?p=new we(n,n.nextSibling,this,e):l.type===1?p=new l.ctor(n,l.name,l.strings,this,e):l.type===6&&(p=new ht(n,this,e)),this._$AV.push(p),l=i[++c]}r!==l?.index&&(n=de.nextNode(),r++)}return de.currentNode=pe,a}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},we=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,a){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=a,this._$Cv=a?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=ue(this,e,t),ze(e)?e===d||e==null||e===""?(this._$AH!==d&&this._$AR(),this._$AH=d):e!==this._$AH&&e!==B&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):_s(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==d&&ze(this._$AH)?this._$AA.nextSibling.data=e:this.T(pe.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,a=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=qe.createElement(Ds(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===a)this._$AH.p(t);else{let n=new ct(a,this),r=n.u(this.options);n.p(t),this.T(r),this._$AH=n}}_$AC(e){let t=As.get(e.strings);return t===void 0&&As.set(e.strings,t=new qe(e)),t}k(e){Ei(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,a=0;for(let n of e)a===t.length?t.push(i=new s(this.O(Ie()),this.O(Ie()),this,this.options)):i=t[a],i._$AI(n),a++;a<t.length&&(this._$AR(i&&i._$AB.nextSibling,a),t.length=a)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=ys(e).nextSibling;ys(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},he=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,a,n){this.type=1,this._$AH=d,this._$AN=void 0,this.element=e,this.name=t,this._$AM=a,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=d}_$AI(e,t=this,i,a){let n=this.strings,r=!1;if(n===void 0)e=ue(this,e,t,0),r=!ze(e)||e!==this._$AH&&e!==B,r&&(this._$AH=e);else{let c=e,l,p;for(e=n[0],l=0;l<n.length-1;l++)p=ue(this,c[i+l],t,l),p===B&&(p=this._$AH[l]),r||=!ze(p)||p!==this._$AH[l],p===d?e=d:e!==d&&(e+=(p??"")+n[l+1]),this._$AH[l]=p}r&&!a&&this.j(e)}j(e){e===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},dt=class extends he{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===d?void 0:e}},pt=class extends he{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==d)}},ut=class extends he{constructor(e,t,i,a,n){super(e,t,i,a,n),this.type=5}_$AI(e,t=this){if((e=ue(this,e,t,0)??d)===B)return;let i=this._$AH,a=e===d&&i!==d||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,n=e!==d&&(i===d||a);a&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ht=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){ue(this,e)}},Fs={M:Ai,P:Z,A:_i,C:1,L:Rs,R:ct,D:_s,V:ue,I:we,H:he,N:pt,U:ut,B:dt,F:ht},tr=ki.litHtmlPolyfillSupport;tr?.(qe,we),(ki.litHtmlVersions??=[]).push("3.3.3");var be=(s,e,t)=>{let i=t?.renderBefore??e,a=i._$litPart$;if(a===void 0){let n=t?.renderBefore??null;i._$litPart$=a=new we(e.insertBefore(Ie(),n),n,void 0,t??{})}return a._$AI(s),a};var Pi=globalThis,F=class extends G{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=be(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return B}};F._$litElement$=!0,F.finalized=!0,Pi.litElementHydrateSupport?.({LitElement:F});var ir=Pi.litElementPolyfillSupport;ir?.({LitElement:F});(Pi.litElementVersions??=[]).push("4.2.2");var Oe=class extends Error{constructor(t,i,a){super(t);this.deviceCode=i;this.outcomeUnknown=a}},sr="Restart outcome is unknown. Check the device before trying again.",Di="Firmware operation outcome is unknown. Check the device before trying again.",ar="Application action outcome is unknown. Check the application before trying again.",ft="Installation outcome is unknown. Check applications before trying again.",nr="Policy change outcome is unknown. Check the policy before trying again.",Ms="License change outcome is unknown. Check the application before trying again.",rr="PIR sensitivity change outcome is unknown. Refresh before trying again.";function or(s){return!s||typeof s!="object"||!("type"in s)?!1:s.type==="cache-cleared"?!0:(s.type==="device-changed"||s.type==="device-removed")&&"serial"in s&&typeof s.serial=="string"&&s.serial.length>0}var mt=class{constructor(e,t=()=>{},i=()=>{},a=()=>{}){this.onStatus=e;this.onIdentityUpdated=t;this.onFirmwareUpdates=i;this.onCacheChanged=a;this.socket=null;this.connected=!1;this.token="";this.nextId=0;this.pending=new Map;this.eventStream=null}connect(e){this.disconnect(),this.onStatus("connecting"),this.openSocket(e)}openSocket(e){this.token=e;let t=location.protocol==="https:"?"wss":"ws",i=new WebSocket(`${t}://${location.host}/api/websocket`);this.socket=i,i.onopen=()=>{this.socket===i&&i.send(JSON.stringify({token:e}))},i.onmessage=a=>{if(this.socket!==i)return;let n=JSON.parse(a.data);if(n.type==="ready"){if(this.build&&n.build&&n.build!==this.build){location.reload();return}this.build??=n.build,this.connected=!0,this.onStatus("connected");return}if(n.type==="device/identity-updated"){this.onIdentityUpdated();return}if(n.type==="firmware/updates-changed"){this.onFirmwareUpdates(n.result);return}if(n.type==="cache/changed"){or(n.result)&&this.onCacheChanged(n.result);return}if(n.id===void 0)return;if(n.id===this.eventStream?.id){if(n.type==="events/event")this.eventStream.onEvent(n.result);else if(n.type==="events/ready")this.eventStream.onReady();else if(n.type==="events/reconnecting")this.eventStream.onReconnecting?.();else if(n.type==="events/transport")(n.result==="websocket"||n.result==="rtsp")&&this.eventStream.onTransport?.(n.result);else if(n.type==="events/dropped")typeof n.result=="number"&&this.eventStream.onDropped?.(n.result);else if(n.error){let c=this.eventStream;this.eventStream=null,c.onError(n.error.message)}return}let r=this.pending.get(n.id);if(r){if(n.type==="discovery/device"){n.device&&r.onDiscovered?.(n.device);return}if(n.type==="discovery/warning"){n.message&&r.onWarning?.(n.message);return}clearTimeout(r.timer),this.pending.delete(n.id),n.error?r.reject(new Error(n.error.message)):(n.cache_warning&&r.onWarning?.(n.cache_warning),r.resolve(n.result))}},i.onclose=a=>{if(this.socket===i){if(this.disconnect(),a.code===1008){this.onStatus("denied");return}this.onStatus("reconnecting"),this.reconnectTimer=setTimeout(()=>this.openSocket(e),2e3)}}}disconnect(){clearTimeout(this.reconnectTimer);let e=this.socket;this.socket=null,this.connected=!1,this.eventStream=null,this.token="",e?.close();for(let t of this.pending.values())clearTimeout(t.timer),t.reject(new Error(t.unknownMessage??"Connection lost. Try again once reconnected."));this.pending.clear()}startEvents(e,t){this.stopEvents();let i=this.socket;if(i?.readyState!==WebSocket.OPEN||!this.connected){t.onError("Not connected.");return}let a=++this.nextId;this.eventStream={...t,id:a},i.send(JSON.stringify({id:a,type:"device/events-start",device:e}))}stopEvents(){let e=this.eventStream;this.eventStream=null,e&&this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"device/events-stop",stream:e.id}))}notifyCache(e){this.socket?.readyState===WebSocket.OPEN&&this.connected&&this.socket.send(JSON.stringify({id:++this.nextId,type:"cache/notify",change:e}))}async installApplication(e,t){return this.uploadFile("/api/application-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name)},ft)}async upgradeFirmware(e,t,i){return this.uploadFile("/api/firmware-upload",e,t,{"X-Axis-Filename":encodeURIComponent(t.name),"X-Axis-Firmware-Options":encodeURIComponent(JSON.stringify(i))},Di)}async upgradeCatalogFirmware(e,t,i){return this.requestWrite("/api/firmware-catalog-upgrade",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.filename,digest:t.digest,options:i,confirmed:!0}),Di)}async uploadLicense(e,t,i){return this.uploadFile("/api/application-license",e,i,{"X-Axis-Package":encodeURIComponent(t.name),"X-Axis-Version":encodeURIComponent(t.version),"X-Axis-Status":encodeURIComponent(t.status),"X-Axis-License-Status":encodeURIComponent(t.license_status)},Ms)}async updateApplication(e,t,i){return this.requestWrite("/api/application-update",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,confirmed:!0}),ft)}async replaceApplication(e,t,i,a){if(!i.replacement)throw new Error("Installation review is unavailable.");return this.requestWrite("/api/application-replace",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:i.package.filename,digest:i.package.digest,version:t.version,status:t.status,vendor:t.vendor,warnings:i.warnings,install_warnings:i.replacement.warnings,remove:a,confirmed:!0}),ft)}async installCatalogApplication(e,t){return this.requestWrite("/api/application-catalog-install",{"Content-Type":"application/json"},JSON.stringify({device:e,filename:t.package.filename,digest:t.package.digest,warnings:t.warnings,confirmed:!0}),ft)}async uploadFile(e,t,i,a,n){return this.requestWrite(e,{"X-Axis-Device":encodeURIComponent(t),...a,"X-Axis-Confirmed":"true","Content-Type":"application/octet-stream"},i,n)}async requestWrite(e,t,i,a){if(!this.connected||!this.token)throw new Error("Not connected.");let n;try{n=await fetch(e,{method:"POST",redirect:"error",headers:{"X-Axis-Token":this.token,...t},body:i})}catch{throw new Error(a)}let r;try{r=await n.json()}catch{throw new Error(a)}if(!n.ok){let c=r?.error?.message;throw new Oe(typeof c=="string"?c:a,typeof r.error?.device_code=="number"?r.error.device_code:null,r.error?.outcome_unknown===!0)}if(r?.result!==null)throw new Error(a)}callWS(e,t,i,a){let n=this.socket;if(n?.readyState!==WebSocket.OPEN||!this.connected)return Promise.reject(new Error("Not connected."));let r=++this.nextId,c=e==="device/restart"?sr:e==="device/firmware-action"?Di:e==="device/mdnssd-setting"?"mDNS-SD change outcome is unknown. Refresh before trying again.":e==="device/mdnssd-discover"?"mDNS-SD discovery outcome is unknown. Check the device before retrying.":e==="device/pir-sensitivity-set"?rr:e==="device/port-configuration-set"?"Port configuration outcome is unknown. Refresh before trying again.":e==="device/port-state-set"?"Output change outcome is unknown. Refresh before trying again.":e==="device/managed-port-set"?"I/O port change outcome is unknown. Refresh before trying again.":e==="device/application-action"?ar:e==="device/application-policy-set"?nr:e==="device/application-license-remove"?Ms:e==="device/siren-start"?"Start outcome is unknown. Refresh the siren status before trying again.":e==="device/siren-stop"?"Stop outcome is unknown. Refresh the siren status before trying again.":e==="device/siren-config"?"Siren and light change outcome is unknown. Refresh the configuration before trying again.":void 0;return new Promise((l,p)=>{let u=setTimeout(()=>{this.pending.delete(r),p(new Error(c??"Request timed out."))},65e3);this.pending.set(r,{resolve:h=>l(h),reject:p,timer:u,onDiscovered:i,onWarning:a,unknownMessage:c}),n.send(JSON.stringify({id:r,type:e,...t}))})}};var Ts=(s,e)=>s.callWS("device/requests",{device:e}),Is=(s,e)=>s.callWS("device/requests-clear",{device:e}),zs=s=>s.callWS("devices/list",{}),qs=(s,e,t)=>s.callWS("devices/discover",{stream:!0},e,t),Os=(s,e)=>s.callWS("devices/save",e),Us=(s,e)=>s.callWS("device/settings",{device:e}),Vs=(s,e,t)=>s.callWS("device/configure",{device:e,...t}),Ns=(s,e,t)=>s.callWS("device/health",{device:e},void 0,t),Hs=(s,e,t)=>s.callWS("device/cache",{device:e},void 0,t),Bs=(s,e)=>s.callWS("device/architecture",{device:e}),js=(s,e,t)=>s.callWS("device/apis",{device:e},void 0,t),Ws=(s,e,t)=>s.callWS("device/interfaces",{device:e},void 0,t),Ks=(s,e,t)=>s.callWS("device/read",{device:e,name:t}),Xs=(s,e,t)=>s.callWS("device/probe",{device:e,...t}),Ys=(s,e,t,i,a)=>s.callWS("device/configuration-resource",{device:e,api_id:t,version:i,resource:a}),Js=(s,e,t,i)=>s.callWS("device/mdnssd-discover",{device:e,services:t,scan_seconds:i,confirmed:!0}),Ri=(s,e,t)=>s.callWS("device/siren-start",{device:e,...t,confirmed:!0}),Gs=(s,e,t)=>s.callWS("device/siren-stop",{device:e,...t,confirmed:!0}),Zs=(s,e,t)=>s.callWS("device/siren-config",{device:e,...t,confirmed:!0}),Qs=(s,e)=>s.callWS("device/restart",{device:e,confirmed:!0}),ea=(s,e)=>s.callWS("device/firmware",{device:e}),ta=(s,e,t,i,a)=>s.callWS("device/firmware-action",{device:e,action:t,previous:i,mode:a,confirmed:!0}),ia=(s,e,t,i,a)=>s.callWS("device/pir-sensitivity-set",{device:e,sensor_id:t,previous:i,sensitivity:a,confirmed:!0}),sa=(s,e,t,i,a)=>s.callWS("device/mdnssd-setting",{device:e,field:t,previous:i,value:a,confirmed:!0}),aa=(s,e,t,i,a,n)=>s.callWS("device/port-configuration-set",{device:e,port_id:t,previous:i,configurable:a,settings:n,confirmed:!0}),Fi=(s,e,t,i,a)=>s.callWS("device/managed-port-set",{device:e,port_id:t,previous:i,settings:a,confirmed:!0}),na=(s,e)=>s.callWS("device/port-states",{device:e}),ra=(s,e,t,i)=>s.callWS("device/port-state-set",{device:e,port_id:t,previous:i,active:!i,confirmed:!0}),gt=(s,e,t)=>s.callWS("device/applications",{device:e},void 0,t),oa=(s,e)=>s.callWS("device/application-support",{device:e}),la=(s,e,t)=>s.callWS("device/acap-updates",{device:e},void 0,t),ca=(s,e)=>s.callWS("device/acap-install-candidates",{device:e}),da=(s,e,t)=>s.installCatalogApplication(e,t),pa=(s,e,t,i)=>s.updateApplication(e,t,i),ua=(s,e)=>s.callWS("device/application-sdks",{device:e}),ha=(s,e,t)=>s.callWS("device/application-policy",{device:e},void 0,t),fa=(s,e,t,i)=>s.callWS("device/application-policy-set",{device:e,previous:t,value:i,confirmed:!0}),ma=(s,e,t)=>s.callWS("device/application-license-remove",{device:e,package:t.name,version:t.version,status:t.status,license_status:t.license_status,confirmed:!0}),ga=(s,e,t,i)=>s.uploadLicense(e,t,i),va=(s,e,t)=>s.installApplication(e,t),wa=(s,e,t,i)=>s.callWS("device/application-action",{device:e,action:i,package:t.name,version:t.version,status:t.status,confirmed:!0});function A(s,e,t){for(let i of e){let a=s[i];Object.defineProperty(s,i,{configurable:!0,enumerable:!0,get:()=>a,set:n=>{Object.is(a,n)||(a=n,t())}})}}var x=class{constructor(){this.generation=0}start(){let e=++this.generation;return()=>e===this.generation}watch(){let e=this.generation;return()=>e===this.generation}cancel(){this.generation++}},Ue=class{constructor(){this.requests=new Map}start(e){let t=this.requests.get(e);return t||(t=new x,this.requests.set(e,t)),t.start()}cancel(e){this.requests.get(e)?.cancel()}cancelAll(){for(let e of this.requests.values())e.cancel()}keys(){return this.requests.keys()}};var vt=class{constructor(e,t,i){this.host=e;this.connection=t;this.cacheCleared=i;this.state={open:!1,group:null,settings:null,loading:!1,pending:!1,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,automatic:!0,firmwareDaily:!1,selection:[],folder:"",folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:"",catalog:null,catalogError:"",firmwareCatalog:null,firmwareCatalogError:""};this.settingsRequest=new x;this.folderBrowserRequest=new x;this.catalogRequest=new x;this.firmwareCatalogRequest=new x;this.open=async()=>{let e=this.settingsRequest.start();this.catalogRequest.cancel(),this.closeFolderBrowser(),this.update({open:!0,group:null,settings:null,catalog:null,catalogError:"",error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,loading:!0,pending:!1});try{let t=await this.connection.callWS("server/settings",{});if(!e()||!this.state.open)return;this.update({settings:t,...this.draft(t)}),t.acap_folder&&this.loadAcapCatalog()}catch(t){e()&&this.state.open&&this.update({error:t.message})}finally{e()&&this.update({loading:!1})}};this.openServerSettingsGroup=e=>{let{settings:t,pending:i}=this.state;!t||i||this.update({group:e,error:"",cacheClearConfirming:!1,cacheClearSucceeded:!1,...this.draft(t),folder:e==="Firmware images"?t.firmware_folder??"":t.acap_folder??""})};this.closeServerSettingsGroup=()=>{if(this.state.pending)return;let e=this.state.group;this.update({group:null,error:""}),this.closeFolderBrowser(),this.host.updateComplete.then(()=>[...this.host.renderRoot.querySelectorAll(".server-setting-trigger")].find(t=>t.textContent?.trim()===e)?.focus())};this.closeFolderBrowser=()=>{this.folderBrowserRequest.cancel(),this.update({folderBrowserOpen:!1,folderBrowser:null,folderBrowserPending:!1,folderBrowserError:""})};this.browseFolders=async e=>{let t=this.folderBrowserRequest.start();this.update({folderBrowserOpen:!0,folderBrowserPending:!0,folderBrowserError:""});try{let i=await this.connection.callWS("server/browse-folders",{path:e});t()&&this.state.open&&this.update({folderBrowser:i})}catch(i){t()&&this.state.open&&this.update({folderBrowserError:i.message})}finally{t()&&this.update({folderBrowserPending:!1})}};this.loadAcapCatalog=async(e=!1)=>{let t=this.catalogRequest.start();this.update({catalogError:""});try{let i=await this.connection.callWS(e?"acap/scan":"acap/catalog",{});t()&&this.state.open&&this.update({catalog:i,catalogError:i.error})}catch(i){t()&&this.state.open&&this.update({catalogError:i.message})}};this.loadFirmwareCatalog=async(e=!1)=>{let t=this.firmwareCatalogRequest.start();this.update({firmwareCatalogError:""});try{let i=await this.connection.callWS(e?"firmware/scan":"firmware/catalog",{});t()&&this.update({firmwareCatalog:i,firmwareCatalogError:i.error})}catch(i){t()&&this.update({firmwareCatalog:null,firmwareCatalogError:i.message})}};this.saveServerSettings=async e=>{e.preventDefault();let{group:t,settings:i,pending:a,folderBrowserOpen:n}=this.state;if(a||n||!i||t!=="Discovery network interfaces"&&t!=="ACAP packages"&&t!=="Firmware images"&&t!=="Online firmware checks")return;if(t==="Discovery network interfaces"&&!this.state.automatic&&!this.state.selection.length){this.update({error:"Select at least one interface, or use automatic discovery."});return}let r=this.settingsRequest.start();t==="ACAP packages"&&this.catalogRequest.cancel(),this.update({pending:!0,error:""});try{let c=await this.connection.callWS("server/configure",{...t==="Discovery network interfaces"?{interfaces:this.state.automatic?null:this.state.selection}:t==="Online firmware checks"?{firmware_daily:this.state.firmwareDaily}:t==="ACAP packages"?{acap_folder:this.state.folder.trim()||null}:{firmware_folder:this.state.folder.trim()||null}});if(!r()||!this.state.open)return;this.update({settings:c,pending:!1}),this.closeServerSettingsGroup(),t==="ACAP packages"&&this.loadAcapCatalog(),t==="Firmware images"&&(this.clearFirmwareCatalog(),this.loadFirmwareCatalog())}catch(c){r()&&this.state.open&&this.update({error:c.message})}finally{r()&&this.update({pending:!1})}};this.clearCachedData=async()=>{if(!this.state.cacheClearConfirming||this.state.pending)return;let e=this.settingsRequest.start();this.update({pending:!0,error:"",cacheClearSucceeded:!1});try{await this.connection.callWS("server/cache-clear",{confirmed:!0}),this.cacheCleared(),e()&&this.state.open&&this.update({cacheClearConfirming:!1,cacheClearSucceeded:!0})}catch(t){e()&&this.state.open&&this.update({error:t.message})}finally{e()&&this.update({pending:!1})}};A(this,["state"],()=>e.requestUpdate())}update(e){this.state={...this.state,...e}}close(){this.settingsRequest.cancel(),this.catalogRequest.cancel(),this.closeFolderBrowser(),this.update({open:!1,group:null,loading:!1,pending:!1})}syncDialog(){this.host.renderRoot.querySelector("axis-dialog.server-settings-group")?.syncOpen(this.state.open&&this.state.group!==null)}draft(e){return{firmwareDaily:e.firmware_daily??!1,folder:e.acap_folder??"",automatic:e.selected===null,selection:e.selected??e.interfaces.filter(t=>t.up&&t.addresses.length).map(t=>t.name)}}clearFirmwareCatalog(){this.firmwareCatalogRequest.cancel(),this.update({firmwareCatalog:null,firmwareCatalogError:""})}};var wt=class{constructor(e){this.host=e;this.state=null;this.warning="";this.scan=async()=>{if(!this.host.canScan()||this.state?.status==="scanning")return;this.host.clearRegistration();let e={status:"scanning",devices:this.state?.devices??[]};this.state=e,this.warning="";try{let t=await qs(this.host.connection,i=>{if(this.state!==e)return;let a=new Map(e.devices.map(n=>[n.host,n]));a.set(i.host,i),e={status:"scanning",devices:[...a.values()]},this.state=e},i=>{this.state===e&&(this.warning=i)});if(this.state===e){let i=new Map(t.map(n=>[n.host,n])),a=e.devices.flatMap(({host:n})=>{let r=i.get(n);return i.delete(n),r?[r]:[]});this.state={status:"complete",devices:[...a,...i.values()]}}}catch(t){this.state===e&&(this.state={status:"error",devices:e.devices,message:t.message})}};A(this,["state","warning"],()=>e.requestUpdate())}interrupt(){this.state&&(this.state={status:"interrupted",devices:this.state.devices})}};function M(s){return s.alias.trim()||s.discovery?.name.trim()||s.model.trim()||s.serial}var bt=class{constructor(e,t,i){this.connection=e;this.downloaded=i;this.result=null;this.error="";this.pending=!1;this.releasesDevice=null;this.releases=null;this.releasesModel="";this.releasesInstalled=[];this.toggledTracks=new Set;this.listingError="";this.releasesTrigger=null;this.connected=!1;this.latest=new x;this.listing=new x;this.load=()=>this.request(()=>this.connection.callWS("firmware/online",{}));this.check=e=>this.request(()=>this.connection.callWS("firmware/check-online",e?{device:e}:{}));this.download=(e,t)=>this.request(()=>this.connection.callWS("firmware/download",{device:e,version:t}),!0);this.openReleases=async(e,t,i,a=null)=>{if(this.resetReleases(),!this.connected)return;this.releasesDevice=e,this.releasesModel=t,this.releasesInstalled=i.filter(Boolean),this.releasesTrigger=a;let n=this.listing.start();try{let r=await this.connection.callWS("firmware/releases",{device:e});n()&&(this.releases=r)}catch(r){n()&&(this.listingError=r.message)}};this.closeReleases=()=>{let e=this.releasesTrigger;this.resetReleases(),e?.focus()};A(this,["result","error","pending","releasesDevice","releases","releasesModel","releasesInstalled","toggledTracks","listingError"],t)}connectionChanged(e){this.connected=e,this.latest.cancel(),e||this.resetReleases(),clearTimeout(this.timer),this.pending=!1,e&&this.load()}dispose(){this.connectionChanged(!1)}clear(){this.result=null,this.error="",this.resetReleases(),this.connectionChanged(this.connected)}job(e,t){return this.result?.devices[e]?.downloads.find(i=>i.version===t)??null}get isConnected(){return this.connected}toggleTrack(e){let t=new Set(this.toggledTracks);t.delete(e)||t.add(e),this.toggledTracks=t}resetReleases(){this.listing.cancel(),this.releasesDevice=null,this.releases=null,this.releasesModel="",this.releasesInstalled=[],this.toggledTracks=new Set,this.releasesTrigger=null,this.listingError=""}async request(e,t=!1){if(!this.connected||this.pending&&!t)return;let i=this.latest.start();clearTimeout(this.timer),this.pending=!0,this.error="";try{let a=await e();if(i()){let n=Object.entries(a.devices).some(([r,c])=>c.downloads.some(l=>l.stage==="downloaded"&&(this.result?.folder!==a.folder||this.job(r,l.version)?.filename!==l.filename||this.job(r,l.version)?.stage!=="downloaded")));this.result=a,n&&await this.downloaded?.()}}catch(a){i()&&(this.error=a.message)}finally{i()&&(this.pending=!1,this.connected&&(this.timer=setTimeout(()=>{this.load()},!this.error&&(this.result?.checking||Object.values(this.result?.devices??{}).some(a=>a.downloads.some(n=>n.stage==="queued"||n.stage==="downloading")))?1e3:6e4)))}}};function ba(s){return/^\d+(\.\d+)*$/.test(s)?s.split(".").map(BigInt):null}function Q(s,e){let t=ba(s),i=ba(e);if(!t||!i)return t?-1:i?1:s.localeCompare(e,void 0,{numeric:!0});for(let a=0;a<Math.max(t.length,i.length);a++){let n=(i[a]??0n)-(t[a]??0n);if(n)return n>0n?1:-1}return 0}function ya(s){return s.split(".").slice(0,2).join(".")}var ye=new Set(["updated","awaiting_commit","failed","unknown","skipped"]);function $a(s){return s.filter(e=>e.comparison==="newer").map(e=>e.image).sort((e,t)=>Q(e.version,t.version)||e.filename.localeCompare(t.filename))[0]??null}function lr(s){return s.replace(/^AXIS /,"").replaceAll("_"," ").toLowerCase().split(/\s+/).filter(Boolean).join(" ")}var yt=class{constructor(e,t){this.host=e;this.connection=t;this.open=!1;this.connected=!1;this.showAll=!1;this.mode="sequential";this.limit="2";this.pending=!1;this.error="";this.progressError="";this.review=null;this.reviewConcurrency=1;this.progress=null;this.choices=new Map;this.latest=new x;this.clockOffset=0;this.uncertain=!1;this.polledAt=0;this.progressRead=null;this.revision=-1;this.selection=!1;this.acknowledged="";this.back=()=>{this.running||(this.acknowledged=this.batchKey,this.selection=!0,this.error="",this.refresh())};this.park=async(e,t)=>{if(this.connected){this.error="";try{await this.connection.callWS("firmware/park",{device:e,version:t?this.newestKnown(e):""}),t&&this.include(e,!1),await this.host.refreshCatalog()}catch(i){this.error=i.message}}};this.show=async()=>{this.open=!0,this.uncertain=!0,this.error="",await this.refresh()};this.close=()=>{this.pending||(this.open=!1,this.review=null,this.host.focusTrigger())};this.refresh=async()=>{if(!this.connected||this.pending)return;await Promise.all([this.host.refreshCatalog(),this.loadProgress(),this.online.load()]);let e=this.host.devices().filter(t=>!this.choices.has(t.serial));if(e.length){let t=new Map(this.choices);for(let i of e){let a=$a(this.matches(i.serial));t.set(i.serial,{image:a,included:a!==null&&!this.isParked(i.serial)})}this.choices=t}};this.progressChanged=e=>{this.connected&&(this.accept(e),this.schedule())};this.loadProgress=()=>{if(!this.connected)return Promise.resolve();if(this.progressRead)return this.progressRead;let e=this.readProgress().finally(()=>{this.progressRead=null});return this.progressRead=e,e};this.readProgress=async()=>{if(!this.connected)return;let e=this.latest.watch(),t=this.revision;clearTimeout(this.timer);try{let i=await this.connection.callWS("firmware/updates",{});e()&&this.accept(i)}catch(i){e()&&t===this.revision&&(this.progressError=i.message,this.uncertain=!0)}finally{this.polledAt=Date.now(),this.schedule()}};this.prepare=async(e=this.selected)=>{if(this.locked||!e.length)return;let t=this.mode==="sequential"?1:this.limit==="all"?e.length:Number(this.limit);if(!Number.isInteger(t)||t<1){this.error="Choose a positive whole number of parallel updates.";return}let i=this.latest.watch();this.pending=!0,this.error="";try{let a=[];for(let n of e){let r=this.image(n);if(!r)throw new Error("Firmware selection changed. Refresh updates.");let c=await this.connection.callWS("device/firmware",{device:n});if(!i())return;if(c.status.is_committed===!1)throw new Error(`Commit the active firmware on ${this.name(n)} before upgrading.`);let l={active_firmware_version:c.status.active_firmware_version,active_firmware_part:c.status.active_firmware_part,inactive_firmware_version:c.status.inactive_firmware_version,is_committed:c.status.is_committed,pending_commit:c.status.pending_commit,last_upgrade_at:c.status.last_upgrade_at};a.push({device:n,filename:r.filename,digest:r.digest,previous:l})}this.review=a,this.reviewConcurrency=Math.min(t,a.length)}catch(a){i()&&(this.error=a.message)}finally{this.pending=!1}};this.confirm=async()=>{if(!this.review||this.locked)return;let e=this.latest.start();this.pending=!0,this.error="";try{let t=await this.connection.callWS("firmware/updates-start",{devices:this.review,concurrency:this.reviewConcurrency,confirmed:!0});if(!e())return;this.accept(t),this.review=null}catch(t){if(!e())return;this.error=`${t.message} Refresh progress before submitting again; the server may have received the batch.`,this.uncertain=!0,this.review=null}finally{this.pending=!1,this.loadProgress()}};this.skip=async e=>{if(!this.connected||this.pending)return;let t=this.latest.start();this.pending=!0,this.error="";try{let i=await this.connection.callWS("firmware/updates-skip",{job:e});t()&&this.accept(i)}catch(i){t()&&(this.error=i.message)}finally{this.pending=!1}};this.recheck=async()=>{if(!this.connected||this.pending||this.running||this.uncertain)return;this.pending=!0,this.error="";let e=this.latest.start();try{let t=await this.connection.callWS("firmware/updates-recheck",{});e()&&this.accept(t)}catch(t){e()&&(this.error=t.message,this.uncertain=!0)}finally{this.pending=!1,this.schedule()}};this.online=new bt(t,()=>e.requestUpdate(),()=>this.host.refreshCatalog()),A(this,["open","connected","showAll","mode","limit","pending","error","progressError","review","reviewConcurrency","progress","choices","clockOffset","uncertain","polledAt","selection","acknowledged"],()=>e.requestUpdate())}get batchKey(){return this.progress?.jobs.map(e=>e.id).join(",")??""}get batchView(){return!!this.batchKey&&(this.running||!this.selection)}get finished(){return this.progress?.jobs.filter(e=>ye.has(e.stage)).length??0}get indicator(){if(!this.connected||this.uncertain)return"unavailable";if(this.running)return"running";let e=this.progress?.jobs??[];if(!e.length||this.acknowledged===this.batchKey)return"idle";let t=e.filter(i=>i.stage!=="skipped");return t.length?t.every(i=>i.stage==="updated")?"completed":t.every(i=>i.stage==="failed")?"failed":"attention":"skipped"}get progressLabel(){let e=this.progress?.jobs.length??0;return this.indicator==="running"?`Updates: ${this.finished} of ${e} finished`:`Updates: ${this.indicator==="idle"?"no unacknowledged results":this.indicator==="unavailable"?"status unavailable":this.indicator==="attention"?"attention needed":this.indicator}`}get canRecheck(){return this.progress?.jobs.some(e=>e.stage==="unknown"||e.stage==="awaiting_commit")??!1}get duration(){let e=this.progress?.jobs??[],t=e.flatMap(a=>a.started_at===null?[]:[a.started_at]),i=e.flatMap(a=>a.finished_at===null?[]:[a.finished_at]);return t.length&&i.length?this.formatElapsed(Math.max(...i)-Math.min(...t)):"00:00"}count(e){return this.progress?.jobs.filter(t=>t.stage===e).length??0}registered(e){return this.host.devices().find(t=>t.serial===e)}get devices(){return this.host.devices().filter(e=>this.showAll||this.needsAttention(e.serial))}newestKnown(e){let t=this.online.result?.devices[e];return[...t?.comparison==="newer"?[t.version]:[],...this.matches(e).filter(i=>i.comparison==="newer").map(i=>i.image.version)].sort(Q)[0]??""}parked(e){return this.catalog?.devices[e]?.parked??""}needsAttention(e){let t=this.newestKnown(e),i=this.parked(e);return t!==""&&(!i||Q(t,i)<0)}isParked(e){return this.parked(e)!==""&&!this.needsAttention(e)}get parkedCount(){return this.host.devices().filter(e=>this.isParked(e.serial)).length}get groups(){let e=new Map;for(let i of this.devices){let a=this.model(i.serial),n=lr(a),r=e.get(n);r?r.devices.push(i):e.set(n,{model:a,devices:[i]})}let t=e.get("");return e.delete(""),t?[...e.values(),t]:[...e.values()]}model(e){let t=this.registered(e);return this.online.result?.devices[e]?.model||this.catalog?.devices[e]?.model||t?.model||t?.discovery?.model||""}installed(e){return this.catalog?.devices[e]?.firmware_version||this.online.result?.devices[e]?.installed||this.registered(e)?.discovery?.firmware||""}get catalog(){return this.host.catalog()}get running(){return this.progress?.jobs.some(e=>!ye.has(e.stage)||e.started_at!==null&&e.finished_at===null)??!1}get locked(){return!this.connected||this.pending||this.running||this.uncertain||this.progress===null}get selected(){return this.host.devices().filter(e=>this.choices.get(e.serial)?.included&&this.image(e.serial)!==null).map(e=>e.serial)}matches(e){return(this.catalog?.matches[e]??[]).filter(t=>t.comparison!=="older").sort((t,i)=>Q(t.image.version,i.image.version))}unavailable(e){if(this.catalog?.matches[e]?.length)return"No newer image in folder";let t=(this.catalog?.devices[e]?.model||this.model(e)).trim().toLowerCase(),i=this.catalog?.devices[e]?.hardware_id??"",a=(this.catalog?.images??[]).flatMap(n=>n.products).filter(n=>t&&n.model.toLowerCase()===t).map(n=>n.hardware_id);return a.length&&i?`Folder image is for hardware ${[...new Set(a)].join(", ")}, not ${i}`:"No image in folder"}image(e){let t=this.choices.get(e)?.image;return this.matches(e).find(i=>i.image.filename===t?.filename&&i.image.digest===t.digest)?.image??null}name(e){let t=this.host.devices().find(i=>i.serial===e);return t?M(t):e}elapsed(e){return e.started_at===null?"Not started":this.formatElapsed((e.finished_at??Date.now()+this.clockOffset)-e.started_at)}formatElapsed(e){let t=Math.max(0,Math.floor(e/1e3));return`${Math.floor(t/60).toString().padStart(2,"0")}:${(t%60).toString().padStart(2,"0")}`}connectionChanged(e){this.online.connectionChanged(e),this.connected=e,this.uncertain=!0,this.latest.cancel(),clearTimeout(this.timer),this.review=null,this.revision=-1,e&&this.refresh()}dispose(){this.online.dispose(),this.open=!1,this.connected=!1,this.latest.cancel(),clearTimeout(this.timer)}accept(e){if(e.revision<this.revision)return;let t=this.running,i=this.batchKey;this.progress=e,this.revision=e.revision,i!==this.batchKey&&(this.selection=!1,this.acknowledged=""),this.clockOffset=e.server_time-Date.now(),this.progressError="",this.uncertain=!1,t&&!this.running&&this.host.refreshCatalog()}schedule(){clearTimeout(this.timer),this.connected&&(this.open||this.running||this.uncertain)&&(this.timer=setTimeout(()=>{this.loadProgress()},1e3))}select(e,t){let i=this.matches(e).find(a=>a.image.filename===t)?.image??null;this.choices=new Map(this.choices).set(e,{image:i,included:i!==null})}include(e,t){let i=this.choices.get(e);i&&(this.choices=new Map(this.choices).set(e,{...i,included:t}))}selectEligible(e){let t=new Map(this.choices);for(let i of this.host.devices()){let a=$a(this.matches(i.serial)),n=t.get(i.serial);e?t.set(i.serial,{image:a,included:a!==null&&!this.isParked(i.serial)}):n&&t.set(i.serial,{...n,included:!1})}this.choices=t}};function xa(s,e,t,i,a){let n=s.result?.devices[e],r=n?.comparison==="newer"&&n.version!=="";return o`<section class="firmware-online" aria-label="Online firmware">
    <p class="application-meta">
      Latest published:
      ${n?.version||"Not checked"}${r?" \xB7 Newer available online":n?.version&&n.comparison==="not_newer"?" \xB7 No newer release":""}
    </p>
    <div class="firmware-online-line">
      <axis-button
        ?disabled=${!a||s.pending||s.result?.checking}
        @click=${()=>s.check(e)}
        >Check online</axis-button
      >
      ${Mi(s,e,t,[i],a)}
      ${r?$t(s,e,n.version,a):d}
    </div>
    ${n?.error?o`<p role="alert">${n.error}${n.checked_at!=null?` Last checked ${new Date(n.checked_at*1e3).toLocaleString()}.`:""}</p>`:d}
    ${s.error||s.result?.error?o`<p role="alert">${s.error||s.result?.error}</p>`:d}
    ${r&&s.result&&!s.result.folder?o`<p>Choose a firmware folder in Server settings to download.</p>`:d}
    ${s.result?.checking?o`<p role="status">Checking online…</p>`:d}
  </section>`}function $t(s,e,t,i){let a=s.job(e,t);if(a&&(a.stage==="queued"||a.stage==="downloading")){let n=Math.floor(a.received/1048576),r=a.total?Math.ceil(a.total/1048576):null;return o`<span class="release-progress">
      <progress
        aria-label="Downloading ${t}"
        value=${a.stage==="downloading"&&a.total?a.received:d}
        max=${a.total||1}
      ></progress>
      <span role="status"
        >${a.stage==="queued"?"Queued":r?`${n} / ${r} MB \xB7 ${Math.floor(a.received/a.total*100)}%`:`${n} MB`}</span
      >
    </span>`}return a?.stage==="downloaded"?o`<span class="release-progress" role="status">Downloaded</span>`:o`<span class="release-progress">
    ${a?.stage==="failed"?o`<span role="alert">${a.error||"Download failed"}</span>`:d}
    <axis-button
      aria-label="${a?.stage==="failed"?"Retry":"Download"} ${t}"
      ?disabled=${!i||!s.result?.folder}
      @click=${()=>s.download(e,t)}
      >${a?.stage==="failed"?"Retry":"Download"}</axis-button
    >
  </span>`}function Mi(s,e,t,i,a){return o`<axis-button
    class="published-releases-trigger"
    ?disabled=${!a}
    @click=${n=>s.openReleases(e,t,i,n.currentTarget)}
    >Published releases</axis-button
  >`}function Ca(s,e){let t=s.releasesDevice,i=t?s.releases:null,a=s.isConnected,n=[...i?.releases??[]].sort((u,h)=>Q(u.version,h.version)),r=new Set(s.releasesInstalled),c=n[0]?.version,l=new Map;for(let u of n){let h=ya(u.version);l.set(h,[...l.get(h)??[],u])}let p=(u,h=d)=>o`<div
      class="release-row"
      data-installed=${r.has(u.version)?u.version===c?"latest":"behind":d}
    >
      <span class="application-info">
        <span
          >${u.version}
          ${r.has(u.version)?o`<span
                  class="firmware-badge"
                  data-kind=${u.version===c?"success":"warning"}
                  >Installed</span
                >`:d}</span
        >
        <span class="application-meta"
          >${u.published}${u.version===c?" \xB7 Latest":""}</span
        >
      </span>
      ${h}
      ${t?$t(s,t,u.version,a):d}
    </div>`;return o`<axis-dialog
    class="published-releases"
    .eventContext=${e}
    .dialogClass=${"published-releases-dialog"}
    .heading=${`Published releases for ${i?.model||s.releasesModel||"this model"}`}
    @axis-close=${s.closeReleases}
    @axis-cancel=${s.closeReleases}
    .content=${t?o`
            ${s.listingError?o`<p role="alert">${s.listingError}</p>`:d}
            ${!i&&!s.listingError?o`<p role="status">Listing releases…</p>`:d}
            ${i?.error?o`<p role="alert">${i.error}</p>`:d}
            ${i&&!i.error&&!n.length?o`<p>No releases are published for ${i.model}.</p>`:d}
            ${i&&!s.result?.folder?o`<p>Choose a firmware folder in Server settings to download.</p>`:d}
            ${i?.url?o`<p class="application-meta">
                    The latest release of each track is shown first. Source:
                    <a
                      href=${i.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      >Release folder</a
                    >
                  </p>`:d}
            ${l.size?o`<ul class="release-list" aria-label="Release tracks">
                    ${[...l].map(([u,[h,...f]])=>{let g=f.some($=>r.has($.version))!==s.toggledTracks.has(u),b=f.length?o`<axis-button
                            class="release-toggle"
                            .expanded=${g}
                            aria-label="${g?"Hide":"Show"} ${f.length} older ${u} ${f.length===1?"release":"releases"}"
                            @click=${()=>s.toggleTrack(u)}
                            ><span aria-hidden="true"
                              >${g?"\u25BE":"\u25B8"}</span
                            >
                            ${f.length} older</axis-button
                          >`:d;return o`<li class="release-track">
                        ${p(h,b)}
                        ${g?o`<ul
                                class="release-older"
                                aria-label="Older ${u} releases"
                              >
                                ${f.map($=>o`<li>${p($)}</li>`)}
                              </ul>`:d}
                      </li>`})}
                  </ul>`:d}
          `:d}
  ></axis-dialog>`}function K(s){let e=s?.trim().toLowerCase().replace(/\*+$/,"").replace(/[:-]/g,"");return e&&/^[0-9a-f]{12}$/.test(e)?e:void 0}function Sa(s,...e){let[t,...i]=e.map(a=>a?.trim()??"");return[t===s?"":t,...i].filter(Boolean).join(" \xB7 ")}function xt(s,e,t){let i=s.discovery?.macaddress||K(s.serial)?.match(/../g)?.join(":")||s.serial;return Sa(M(s),t||s.model||s.discovery?.model,e||s.discovery?.firmware,s.host,i)}function ka(s){return[s.host,s.discovery?.macaddress||K(s.serial)?.match(/../g)?.join(":")||s.serial].filter(Boolean).join(" \xB7 ")}function Aa(s){return Sa(s.name||s.host,s.model,s.firmware,s.name?s.host:"",s.macaddress)}var _a={queued:"Queued",checking:"Checking device",uploading:"Uploading firmware",waiting:"Waiting for device",responding:"Device responding",verifying:"Verifying firmware",updated:"Updated",awaiting_commit:"Awaiting commit",failed:"Update failed",unknown:"Could not verify",skipped:"Skipped"};function Ti(s){return o`<span
    class="firmware-state"
    data-state=${s}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <path d=${s==="completed"?"m5 12 4 4 10-10":s==="failed"?"m7 7 10 10M17 7 7 17":s==="attention"||s==="unavailable"?"M12 6v7m0 4h.01":s==="skipped"?"M6 12h12":""}></path>
    </svg>
  </span>`}var Ea=k`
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
`;function cr(s){let e=s.progress?.jobs??[];return o`
    <p role="status">${s.finished} of ${e.length} finished</p>
    ${e.map(t=>{let i=s.registered(t.device),a=ye.has(t.stage)?t.stage==="updated"?"completed":t.stage==="failed"?"failed":t.stage==="skipped"?"skipped":"attention":t.stage==="queued"?"idle":"running";return o`<section
        class="firmware-update-row"
        aria-label=${s.name(t.device)}
      >
        <h3>${s.name(t.device)}</h3>
        <p>
          ${i?xt(i,t.stage==="updated"||t.stage==="awaiting_commit"?t.version:t.previous_version??void 0,s.catalog?.devices[t.device]?.model):t.device}
        </p>
        <p>
          ${t.previous_version??"Unknown version"} →
          ${t.version||"Unknown version"}
        </p>
        <div class="firmware-update-progress" role="status">
          ${Ti(a)}
          <span>${_a[t.stage]}</span>
          <span
            class="firmware-update-timer"
            role="timer"
            aria-live="off"
            aria-label="Elapsed execution time"
            >${!ye.has(t.stage)&&t.started_at!==null?s.elapsed(t):d}</span
          >
        </div>
        ${t.stage==="queued"?o`<axis-button
                ?disabled=${!s.connected||s.pending}
                @click=${()=>s.skip(t.id)}
                >Exclude queued ${s.name(t.device)}</axis-button
              >`:d}
        <details>
          <summary>Details</summary>
          <p>${t.filename}</p>
          ${t.message?o`<p>${t.message}</p>`:d}
          ${t.upload_message?o`<p>${t.upload_message}</p>`:d}
          ${t.responded_at!==null?o`<p>Last response: ${new Date(t.responded_at).toLocaleTimeString()}</p>`:d}
          ${t.started_at!==null&&ye.has(t.stage)?o`<p>Elapsed time: ${s.elapsed(t)}</p>`:d}
        </details>
      </section>`})}
    ${s.running?e.some(t=>t.stage==="queued")?o`<axis-button
              ?disabled=${!s.connected||s.pending}
              @click=${()=>s.skip(null)}
              >Stop remaining queue</axis-button
            >`:d:o`<section
            class="firmware-update-summary"
            aria-label="Update summary"
          >
            <h3>
              ${s.count("failed")||s.canRecheck?"Updates finished \u2014 attention needed":s.count("updated")?"Updates complete":"Updates finished"}
            </h3>
            <p>
              ${["updated","awaiting_commit","failed","unknown","skipped"].filter(t=>s.count(t)).map(t=>`${s.count(t)} ${_a[t].toLowerCase()}`).join(" \xB7 ")}
            </p>
            <p>Total elapsed time: ${s.duration}</p>
            ${s.canRecheck?o`<axis-button
                    ?disabled=${!s.connected||s.pending||s.progressError!==""}
                    @click=${s.recheck}
                    >Check unresolved devices</axis-button
                  >`:d}
            <axis-button
              ?disabled=${!s.connected||s.pending}
              @click=${s.back}
              >Back to available updates</axis-button
            >
          </section>`}
    <p>
      Updates continue when you close this window. Keep the local server
      running.
    </p>
  `}function dr(s){return o`<section aria-label="Review firmware updates">
    <h3>Confirm firmware updates</h3>
    <p role="alert">
      Devices reboot and may become unavailable. Modern upgrades remove previous
      firmware even if the upgrade fails. No factory reset is requested;
      automatic commit and rollback use device defaults where supported.
    </p>
    ${s.reviewConcurrency>1?o`<p role="alert">
            Up to ${s.reviewConcurrency} devices will update
            simultaneously and may all become unavailable together.
          </p>`:o`<p>Devices will update sequentially, one at a time.</p>`}
    <p>
      Compatibility and signatures are not verified; each device validates its
      image.
    </p>
    <ul>
      ${s.review?.map(e=>o`<li>${s.name(e.device)} (${e.device}): ${e.previous.active_firmware_version} → ${e.filename}</li>`)}
    </ul>
    <axis-button ?disabled=${s.locked} @click=${s.confirm}
      >Confirm updates (${s.review?.length})</axis-button
    >
    <axis-button
      ?disabled=${s.pending}
      @click=${()=>{s.review=null}}
      >Back to selection</axis-button
    >
  </section>`}function pr(s,e){let t=s.online,i=e.devices[0].serial,a=t.result?.devices[i],n=a?.version??"",r=n!==""&&e.devices.some(p=>(s.catalog?.matches[p.serial]??[]).some(u=>u.image.version===n)),c=e.devices.some(p=>t.result?.devices[p.serial]?.comparison==="newer"),l=e.devices.length;return o`<section
    class="firmware-model"
    aria-label=${e.model||"Unknown model"}
  >
    <div class="firmware-model-header">
      <div class="firmware-model-title">
        <h3>${e.model||"Unknown model"}</h3>
        <p class="firmware-model-meta">
          ${l}
          ${l===1?"device":"devices"}${e.model?n?` \xB7 latest published ${n}${r?" \xB7 in firmware folder":""}`:a?.checked_at==null?" \xB7 not checked online":"":" \xB7 online checks need the model"}
        </p>
        ${a?.error?o`<p role="alert">${a.error}${a.checked_at!=null?` Last checked ${new Date(a.checked_at*1e3).toLocaleString()}.`:""}</p>`:d}
      </div>
      <div class="firmware-model-actions">
        ${e.model&&n&&c&&!r?$t(t,i,n,s.connected):d}
        ${e.model?Mi(t,i,e.model,e.devices.map(p=>s.installed(p.serial)),s.connected):d}
      </div>
    </div>
    <ul class="firmware-device-list" aria-label="Devices">
      ${e.devices.map(p=>ur(s,p))}
    </ul>
  </section>`}function ur(s,e){let t=e.serial,i=s.name(t),a=s.image(t),n=s.matches(t),r=s.locked;return o`<li class="firmware-device" aria-label=${i}>
    <input
      type="checkbox"
      aria-label=${`Include ${i}`}
      .checked=${s.choices.get(t)?.included??!1}
      ?disabled=${r||!a}
      @change=${c=>s.include(t,c.target.checked)}
    />
    <span class="firmware-device-name">
      <span>${i}</span>
      <span class="firmware-model-meta">${ka(e)}</span>
    </span>
    <span class="firmware-device-target">
      <span class="firmware-device-installed"
        >${s.installed(t)||"Unknown"} →</span
      >
      <select
        aria-label=${`Firmware for ${i}`}
        .value=${a?.filename??""}
        ?disabled=${r||!n.length}
        @change=${c=>s.select(t,c.target.value)}
      >
        ${n.length?a?d:o`<option value="" disabled hidden selected>
                  Choose an image
                </option>`:o`<option value="">${s.unavailable(t)}</option>`}
        ${n.map(c=>o`<option value=${c.image.filename} ?selected=${c.image.filename===a?.filename}>${c.image.version||c.image.filename}</option>`)}
      </select>
    </span>
    <axis-button
      aria-label=${`Update ${i}`}
      ?disabled=${r||!a}
      @click=${()=>s.prepare([t])}
      >Update</axis-button
    >
    ${s.isParked(t)?o`<span class="firmware-device-parked">
            <span class="firmware-model-meta"
              >Parked until newer than ${s.parked(t)}</span
            >
            <axis-button
              aria-label=${`Unpark ${i}`}
              ?disabled=${r||!s.connected}
              @click=${()=>s.park(t,!1)}
              >Unpark</axis-button
            >
          </span>`:s.needsAttention(t)?o`<axis-button
              aria-label=${`Park ${i} until newer firmware`}
              ?disabled=${r||!s.connected}
              @click=${()=>s.park(t,!0)}
              >Park</axis-button
            >`:d}
  </li>`}function hr(s){let e=s.locked,t=Object.values(s.online.result?.devices??{}).filter(i=>i.error).length;return o`
    <div class="firmware-update-toolbar">
      <div class="firmware-filter" role="group" aria-label="Show">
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
      <axis-button
        ?disabled=${!s.connected||s.pending}
        @click=${s.refresh}
        >Refresh</axis-button
      >
      <axis-button
        ?disabled=${!s.connected||s.online.pending||s.online.result?.checking}
        @click=${()=>s.online.check()}
        >Check online</axis-button
      >
    </div>
    ${s.online.result?.checking?o`<p role="status">Checking online…</p>`:d}
    ${s.online.error||s.online.result?.error?o`<p role="alert">${s.online.error||s.online.result?.error}</p>`:d}
    ${s.catalog?.error?o`<p class="error" role="alert">${s.catalog.error}</p>`:d}
    ${!s.catalog?.folder||s.online.result&&!s.online.result.folder?o`<p>Configure a firmware folder in Server settings to find and download images.</p>`:d}
    ${!s.showAll&&s.parkedCount?o`<p class="firmware-model-meta">${s.parkedCount} parked ${s.parkedCount===1?"device is":"devices are"} hidden until newer firmware is known. Show All devices to unpark.</p>`:d}
    ${t&&!s.showAll?o`<p role="alert">Online checks failed for ${t} device${t===1?"":"s"}. Show All devices for details.</p>`:d}
    ${s.groups.length?s.groups.map(i=>pr(s,i)):o`<p>
            No devices need attention. Show All devices to see every registered
            device.
          </p>`}
    <div class="firmware-bulk-bar">
      <span class="firmware-bulk-count"
        >${s.selected.length} selected</span
      >
      <axis-button
        ?disabled=${e}
        @click=${()=>s.selectEligible(!0)}
        >Select all eligible</axis-button
      >
      <axis-button
        ?disabled=${e||!s.selected.length}
        @click=${()=>s.selectEligible(!1)}
        >Clear selection</axis-button
      >
      <select
        aria-label="Update mode"
        .value=${s.mode}
        ?disabled=${e}
        @change=${i=>{s.mode=i.target.value==="parallel"?"parallel":"sequential"}}
      >
        <option value="sequential">One at a time</option>
        <option value="parallel">In parallel</option>
      </select>
      ${s.mode==="parallel"?o`<select
                aria-label="Simultaneous updates"
                .value=${s.limit==="all"?"all":"limit"}
                ?disabled=${e}
                @change=${i=>{s.limit=i.target.value==="all"?"all":"2"}}
              >
                <option value="limit">At most…</option>
                <option value="all">All at once</option>
              </select>
              ${s.limit!=="all"?o`<input
                      class="firmware-bulk-limit"
                      type="number"
                      min="1"
                      max="1000"
                      aria-label="Maximum simultaneous updates"
                      .value=${s.limit}
                      ?disabled=${e}
                      @input=${i=>{s.limit=i.target.value}}
                    />`:d}`:d}
      <axis-button
        variant="brand"
        ?disabled=${e||!s.selected.length}
        @click=${()=>s.prepare()}
        >Update selected (${s.selected.length})</axis-button
      >
    </div>
  `}function La(s,e){return o`<axis-dialog
    class="firmware-updates"
    .eventContext=${e}
    .dialogClass=${"firmware-updates-dialog"}
    .heading=${"Updates"}
    .closeDisabled=${s.pending}
    @axis-close=${s.close}
    @axis-cancel=${s.close}
    .content=${s.open?o`
            ${s.connected?d:o`<p role="alert">Disconnected. Progress may be out of date; reconnect to check the server.</p>`}
            ${s.error?o`<p class="error" role="alert">${s.error}</p>`:d}
            ${s.progressError?o`<p class="error" role="alert">Could not refresh update progress: ${s.progressError}</p>`:d}
            ${s.pending?o`<p role="status">Preparing request…</p>`:d}
            ${s.batchView?cr(s):s.review?dr(s):hr(s)}
          `:d}
  ></axis-dialog>`}var fr=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;function Ii(s){let e=fr.exec(s);if(!e||e[0]!==s)return null;let t=e[4]?.split(".")??[];return t.some(i=>/^0\d+$/.test(i))?null:{numbers:e.slice(1,4).map(BigInt),prerelease:t}}function Pa(s){return Ii(s)!==null}function Ct(s,e){let t=Ii(s),i=Ii(e);if(!t||!i)return t?-1:i?1:0;for(let a=0;a<3;a++)if(t.numbers[a]!==i.numbers[a])return t.numbers[a]>i.numbers[a]?-1:1;if(!t.prerelease.length||!i.prerelease.length)return t.prerelease.length?1:i.prerelease.length?-1:0;for(let a=0;a<Math.min(t.prerelease.length,i.prerelease.length);a++){let n=t.prerelease[a],r=i.prerelease[a];if(n===r)continue;let c=/^\d+$/.test(n),l=/^\d+$/.test(r);return c!==l?c?1:-1:c?BigInt(n)>BigInt(r)?-1:1:n>r?-1:1}return i.prerelease.length-t.prerelease.length}var St=class{constructor(e){this.applications=e;this.open=!1;this.file=null;this.error="";this.dragging=!1;this.candidates=null;this.candidatesLoading=!1;this.candidatesError="";this.appsExpanded=!1;this.expandedApp="";this.candidatesExpanded=!1;this.candidate=null;this.detail=null;this.candidatesRequest=new x;this.architecture="";this.sdks="";this.architectureRequest=new x;A(this,["open","file","error","dragging","candidates","candidatesLoading","candidatesError","appsExpanded","expandedApp","candidatesExpanded","candidate","detail","architecture","sdks"],()=>e.host.requestUpdate())}async loadArchitecture(e){let t=this.architectureRequest.start();this.architecture="Loading\u2026";try{let i=await Bs(this.applications.host.connection,e);t()&&this.applications.applicationsOpen&&(this.architecture=i)}catch(i){t()&&this.applications.applicationsOpen&&(this.architecture=`Unavailable: ${i.message}`)}}async loadSdks(e){let t=this.applications.applicationInfoRequest.start();this.sdks="Loading\u2026";try{let i=await ua(this.applications.host.connection,e);t()&&this.open&&(this.sdks=i.length?i.join(", "):"None reported")}catch(i){t()&&this.open&&(this.sdks=`Unavailable: ${i.message}`)}}async loadCandidates(e){this.detail=null;let t=this.candidatesRequest.start();this.candidatesLoading=!0,this.candidates=null,this.candidatesError="",this.candidate=null;try{let i=await this.applications.host.connection.callWS("acap/catalog",{});if(i.error)throw new Error(i.error);let a=i.folder&&i.packages.length?await ca(this.applications.host.connection,e):[];t()&&this.open&&this.applications.host.state.selected===e&&(this.candidates=[...a].sort((n,r)=>Ct(n.package.version,r.package.version)),i.errors.length&&(this.candidatesError="Some packages could not be inspected. Check Server settings."))}catch(i){t()&&this.open&&(this.candidatesError=i.message)}finally{t()&&(this.candidatesLoading=!1)}}show(e){this.applications.applicationMessage="",this.error="",this.open=!0,this.appsExpanded=!1,this.expandedApp="",this.candidatesExpanded=!1,this.loadArchitecture(e),this.loadSdks(e),this.loadCandidates(e)}close(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.detail=null,this.architectureRequest.cancel(),this.applications.applicationInfoRequest.cancel(),this.open=!1,this.file=null,this.candidatesRequest.cancel(),this.candidates=null,this.candidatesLoading=!1,this.candidatesError="",this.candidate=null,this.error="",this.dragging=!1,this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".installation-trigger")?.focus()))}selectFile(e){if(!e||e.length===0||this.applications.applicationPending)return;if(this.file=null,this.candidate=null,this.error="",e.length!==1){this.error="Choose one application package.";return}let t=e[0];if(!t.name.toLowerCase().endsWith(".eap")||t.size===0||t.size>1024*1024*1024){this.error="Choose a non-empty .eap file up to 1 GiB.";return}this.file=t}async apply(e){let t=this.file,i=this.candidate,a=this.applications.applications??[];if(!(!t&&!i||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{i?await da(this.applications.host.connection,e.serial,i):t&&await va(this.applications.host.connection,e.serial,t),this.open=!1,this.file=null,this.candidate=null,this.candidatesRequest.cancel(),await this.applications.verifyApplicationWrite(e,"Installed",i,a)}catch(n){this.file=null,this.candidate=null,this.applications.applicationFailed=!0,this.applications.applicationMessage=n.message,this.error=n.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".installation-trigger")?.focus())}}}};var kt=class{constructor(e){this.applications=e;this.selection=null;this.open=!1;this.appName="";this.file=null;this.error="";this.dragging=!1;A(this,["selection","open","appName","file","error","dragging"],()=>e.host.requestUpdate())}async apply(e){let t=this.selection;if(!(!t||this.appName!==t.name||!this.applications.applications?.includes(t)||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{await ma(this.applications.host.connection,e.serial,t),this.selection=null,this.open=!1,this.appName="",this.file=null,this.applications.applicationFailed=!1,this.applications.applicationMessage="License change accepted.",this.applications.invalidateDeviceViews(e.serial),await this.applications.loadApplications(e.serial)}catch(i){this.selection=null,this.appName="",this.file=null,this.error=i.message,this.applications.applicationFailed=!0,this.applications.applicationMessage=i.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".license-trigger")?.focus())}}}close(e){e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending&&(this.open=!1,this.selection=null,this.appName="",this.file=null,this.error="",this.dragging=!1,this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".license-trigger")?.focus()))}selectFile(e){if(!e||e.length===0||this.applications.applicationPending)return;if(this.file=null,this.error="",e.length!==1){this.error="Choose one license file.";return}let t=e[0];if(!t.size||t.size>1024*1024){this.error="Choose a non-empty license file up to 1 MiB.";return}this.file=t}async upload(e){let t=this.file,i=this.applications.applications?.find(a=>a.name===this.appName);if(!(!t||!i||this.selection||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="",this.error="";try{await ga(this.applications.host.connection,e.serial,i,t),this.open=!1,this.file=null,this.appName="",this.applications.applicationFailed=!1,this.applications.applicationMessage="License change accepted.",this.applications.invalidateDeviceViews(e.serial),await this.applications.loadApplications(e.serial)}catch(a){this.file=null,this.appName="",this.error=a.message,this.applications.applicationFailed=!0,this.applications.applicationMessage=a.message,this.applications.applications=null,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1,this.open||this.applications.host.updateComplete().then(()=>this.applications.host.root().querySelector(".license-trigger")?.focus())}}}};function R(s,e,t){s.then(()=>{let i=e();if(typeof t=="string"){i.querySelector(t)?.focus();return}(Array.from(i.querySelectorAll(t.selector)).find(n=>n.getAttribute(t.attribute)===t.value)??(t.fallback?i.querySelector(t.fallback):null))?.focus()})}var At=class{constructor(e){this.applications=e;this.app=null;this.expanded=!1;this.confirmation=null;this.recovery=null;this.recoveryRequest=new x;A(this,["app","expanded","confirmation","recovery"],()=>e.host.requestUpdate())}async apply(e){let t=this.confirmation;if(!(!t||!this.applications.applications?.includes(t.app)||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||this.applications.applicationUpdatesError||!this.applications.applicationUpdates.some(i=>i.name===t.app.name&&i.version===t.app.version&&i.status===t.app.status&&i.candidates.includes(t.candidate))||this.applications.applicationPending||this.applications.host.state.status!=="connected")){this.applications.applicationPending=!0,this.applications.applicationMessage="";try{await pa(this.applications.host.connection,e.serial,t.app,t.candidate),this.confirmation=null,this.app=null,await this.applications.verifyApplicationWrite(e,"Updated",t.candidate)}catch(i){this.confirmation=null,this.applications.applicationsStale=!0,this.recovery={...t,message:i.message,eligible:i instanceof Oe&&i.deviceCode===27,status:this.applications.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1}this.recovery&&await this.refreshRecovery(e.serial)}}async refreshRecovery(e){if(!this.recovery||this.applications.host.state.status!=="connected")return;this.applications.applicationsStale=!0;let t=this.recovery={...this.recovery,status:"checking",confirming:!1,refreshError:""},i=this.recoveryRequest.start();this.applications.applicationLoading=!0;try{let a=await gt(this.applications.host.connection,e);if(!i()||this.recovery!==t)return;let n=a.find(r=>r.name===t.app.name);this.applications.applications=a,this.applications.applicationsStale=!1,this.recovery={...t,status:n?n.version===t.app.version&&n.status===t.app.status&&n.vendor===t.app.vendor?"installed":"changed":"missing"}}catch(a){i()&&this.recovery===t&&(this.recovery={...t,status:"unavailable",refreshError:a.message})}finally{i()&&(this.applications.applicationLoading=!1)}}async applyReplacement(e){let t=this.recovery;if(!(!t||!t.confirming||!t.eligible||!t.candidate.replacement||!["installed","missing"].includes(t.status)||this.applications.applicationPending||this.applications.host.state.status!=="connected"||this.applications.applicationsStale)){this.applications.applicationPending=!0;try{await this.applications.host.connection.replaceApplication(e.serial,t.app,t.candidate,t.status==="installed"),this.recovery=null,this.app=null,await this.applications.verifyApplicationWrite(e,"Installed",t.candidate)}catch(i){this.recovery={...t,message:i.message,status:this.applications.host.state.status==="connected"?"checking":"unavailable",confirming:!1,refreshError:""},this.applications.applicationsStale=!0,this.applications.invalidateDeviceViews(e.serial)}finally{this.applications.applicationPending=!1}this.recovery&&await this.refreshRecovery(e.serial)}}close(e){if(e?.preventDefault(),e?.stopPropagation(),!this.applications.applicationPending){if(e?.type==="cancel"&&this.confirmation){this.backToVersions();return}this.recovery&&!this.applications.applicationsStale&&!this.applications.applications?.some(t=>t.name===this.recovery?.app.name)?this.applications.selectedApplication=null:this.recovery&&!this.applications.applicationsStale&&(this.applications.selectedApplication=this.applications.applications?.find(t=>t.name===this.recovery?.app.name)??null),this.recovery=null,this.app=null,this.confirmation=null,this.expanded=!1,R(this.applications.host.updateComplete(),()=>this.applications.host.root(),".versions-trigger")}}backToVersions(){let e=this.confirmation?.candidate.package.filename;this.confirmation=null,R(this.applications.host.updateComplete(),()=>this.applications.host.root(),{selector:".update-dialog axis-button[data-package-file]",attribute:"data-package-file",value:e})}};function fe(s){s.refreshRequest.cancel(),s.listRequest.cancel(),s.policyRequest.cancel(),s.updatesRequest.cancel()}function mr(){return{refreshRequest:new x,listRequest:new x,policyRequest:new x,updatesRequest:new x,supported:null,supportError:"",supportRequest:new x,supportPending:null,applications:null,applicationsStale:!1,listError:"",updates:[],updatesError:"",updatesLoading:!1,updatesStale:!1,policy:null,policyStale:!1,policyError:""}}var gr=["refresh","supported","supportError","supportPending","cachedSummary","cachedUpdates","applications","applicationsStale","listError","updates","updatesError","updatesLoading","updatesStale","policy","policyStale","policyError"];function zi(s,e){return s?Object.values(s.parts).includes("pending")?"fetching":Object.values(s.parts).includes("failed")?"error":s.parts.support==="fresh"&&(e===!1||Object.values(s.parts).every(t=>t==="fresh"))?"fresh":s.hasData?"cached":"none":"none"}var _t=class{constructor(e){this.changed=e;this.byDevice=new Map;A(this,["byDevice"],e)}record(e){let t=this.byDevice.get(e);return t||(t=mr(),A(t,gr,this.changed),this.byDevice.set(e,t)),t}get(e){return this.byDevice.get(e)}has(e){return this.byDevice.has(e)}delete(e){if(!this.byDevice.has(e))return;let t=new Map(this.byDevice);t.delete(e),this.byDevice=t}retain(e){[...this.byDevice.keys()].every(t=>e.has(t))||(this.byDevice=new Map([...this.byDevice].filter(([t])=>e.has(t))))}values(){return this.byDevice.values()}[Symbol.iterator](){return this.byDevice.entries()}hydrate(e,t,i){let a=this.record(e),n=a.refresh,r=[];if(t.applications&&!a.applications&&(a.cachedSummary=t.applications.data,i&&(a.applicationsStale=!0),r.push({part:"list",refreshedAt:t.applications.refreshed_at})),t.policy&&a.policy===null&&(a.policy=t.policy.data,a.policyStale=!0,r.push({part:"policy",refreshedAt:t.policy.refreshed_at})),t.updates&&!a.updates.length&&n?.parts.updates!=="fresh"&&(a.cachedUpdates=t.updates.data,i&&(a.updatesStale=!0),r.push({part:"updates",refreshedAt:t.updates.refreshed_at})),r.length){let c={...n?.parts??{support:"missing",list:"missing",policy:"missing",updates:"missing"}};for(let{part:l}of r)c[l]==="missing"&&(c[l]="stale");a.refresh={parts:c,hasData:!0,refreshedAt:n?.refreshedAt??Math.min(...r.map(({refreshedAt:l})=>l)),persisted:!Object.values(c).includes("pending")}}}status(e){let t=this.record(e);return zi(t.refresh,t.supported)}setPart(e,t,i,a=!1){let n=this.record(e),r=n.refresh;if(!r)return;let c={...r,parts:{...r.parts,[t]:i},hasData:r.hasData||a};(i==="pending"||i==="fresh")&&(c.persisted=!1),zi(r,n.supported)!=="fresh"&&zi(c,n.supported)==="fresh"&&(c.refreshedAt=Date.now()),n.refresh=c}begin(e){let t=this.record(e),i=t.refresh;t.refresh={parts:{support:"pending",list:"pending",policy:"pending",updates:"pending"},hasData:i?.hasData??(t.applications!==null||t.cachedSummary!==void 0||t.policy!==null||t.cachedUpdates!==void 0),refreshedAt:i?.refreshedAt??null,persisted:!1}}stale(e){this.replaceParts(e,t=>t==="fresh"||t==="pending"?"stale":t)}stop(e){this.replaceParts(e,t=>t==="pending"?"stale":t)}staleParts(e,t){this.replaceParts(e,(i,a)=>t.includes(a)?"stale":i)}clearPersisted(e){let t=this.record(e);t.refresh?.persisted&&(t.refresh={...t.refresh,persisted:!1})}replaceParts(e,t){let i=this.record(e),a=i.refresh;if(!a)return;let n={...a.parts};for(let r of Object.keys(n))n[r]=t(n[r],r);i.refresh={...a,parts:n}}};var Et=class{constructor(e){this.host=e;this.records=new _t(()=>this.host.requestUpdate());this.applicationsOpen=!1;this.applicationContextSerial="";this.selectedApplication=null;this.applicationLoading=!1;this.applicationPending=!1;this.applicationConfirmation=null;this.applicationMessage="";this.applicationResult=null;this.applicationFailed=!1;this.policyConfirmation=null;this.applicationInfoRequest=new x;this.license=new kt(this);this.updates=new At(this);this.installation=new St(this);A(this,["applicationsOpen","selectedApplication","applicationLoading","applicationPending","applicationConfirmation","applicationMessage","applicationResult","applicationFailed","policyConfirmation"],()=>this.host.requestUpdate())}record(e=this.host.state.selected){return this.records.record(e)}applicationStatus(e){return this.records.status(e)}get applicationSupported(){return this.record().supported}set applicationSupported(e){this.record().supported=e}get applicationSupportError(){return this.record().supportError}set applicationSupportError(e){this.record().supportError=e}get applicationSupportPending(){return this.record().supportPending}set applicationSupportPending(e){this.record().supportPending=e}get applications(){return this.record().applications}set applications(e){this.record().applications=e}get applicationsStale(){return this.record().applicationsStale}set applicationsStale(e){this.record().applicationsStale=e}get applicationListError(){return this.record().listError}set applicationListError(e){this.record().listError=e}get applicationUpdates(){return this.record().updates}set applicationUpdates(e){this.record().updates=e}get applicationUpdatesError(){return this.record().updatesError}set applicationUpdatesError(e){this.record().updatesError=e}get applicationUpdatesLoading(){return this.record().updatesLoading}set applicationUpdatesLoading(e){this.record().updatesLoading=e}get applicationUpdatesStale(){return this.record().updatesStale}set applicationUpdatesStale(e){this.record().updatesStale=e}get applicationPolicy(){return this.record().policy}set applicationPolicy(e){this.record().policy=e}get applicationPolicyStale(){return this.record().policyStale}set applicationPolicyStale(e){this.record().policyStale=e}get applicationPolicyError(){return this.record().policyError}set applicationPolicyError(e){this.record().policyError=e}summary(e){return this.record(e).cachedSummary}savedUpdates(e){return this.record(e).cachedUpdates}refresh(e){return this.records.get(e)?.refresh}clearCachedApplicationViews(e){let t=this.record(e);t.cachedSummary=void 0,t.cachedUpdates=void 0}preventsFileDrop(){return this.installation.open||this.license.open}markStale(e){this.records.stale(e);let t=this.record(e);(t.applications||t.cachedSummary)&&(t.applicationsStale=!0),t.policy!==null&&(t.policyStale=!0),(t.updates.length||t.cachedUpdates)&&(t.updatesStale=!0),this.host.capabilities.delete(e),this.host.state.selected===e&&(this.applicationsStale=this.applications!==null||t.cachedSummary!==void 0,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0)}refreshActive(e){if(!(this.host.state.selected!==e||!this.applicationsOpen)){if(this.updates.recovery){this.updates.refreshRecovery(e);return}this.refreshApplications(e)}}forget(e){this.clearCachedApplicationViews(e),this.host.capabilities.delete(e);let t=this.record(e);this.applicationContextSerial===e&&(this.applicationContextSerial="",fe(t),this.updates.recoveryRequest.cancel(),this.applicationLoading=!1,this.applicationUpdatesLoading=!1),this.records.delete(e)}prune(e){this.records.retain(e)}hydrate(e,t,i){i&&this.records.hydrate(e,t,this.applicationContextSerial===e)}dismiss(){if(this.applicationPending)return;let e=this.host.state.selected;this.updates.recoveryRequest.cancel(),e&&this.clearCachedApplicationViews(e);let t=this.records.has(e),i=this.record(e);fe(i),t?this.records.stop(e):i.refresh=void 0,this.applicationLoading=!1,this.applicationsOpen=!1,this.resetApplicationSupport(),this.applications=null,this.applicationContextSerial="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication=null,this.clearApplicationUpdates(),this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.installation.architecture="",this.installation.sdks="",this.applicationPolicy=null,this.license.selection=null,this.license.open=!1,this.license.appName="",this.license.file=null,this.license.error="",this.license.dragging=!1,this.applicationConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="",this.installation.dragging=!1,this.applicationMessage=""}disconnect(e){this.updates.recoveryRequest.cancel();for(let[t,i]of this.records)fe(i),i.refresh&&this.records.stale(t);if(e==="reconnecting")for(let t of this.records.values())t.applicationsStale=!0,t.policyStale=!0,t.updatesStale=!0;else for(let t of this.records.values())t.refresh=void 0;this.applicationsStale=this.applications!==null,this.applicationPolicyStale=this.applicationPolicy!==null,this.applicationUpdatesStale=!0,this.resetApplicationSupport(),this.applicationLoading=!1,this.applicationConfirmation=null,this.policyConfirmation=null,this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.updates.recovery?(this.applicationsStale=!0,this.updates.recovery={...this.updates.recovery,status:"unavailable",confirming:!1}):(!this.applicationPending||!this.updates.confirmation)&&this.clearApplicationUpdates(!0),this.installation.candidatesRequest.cancel(),this.installation.detail=null,this.installation.candidatesLoading=!1,this.installation.candidate=null,this.installation.open&&(this.installation.candidatesError="Connection lost. Reconnect to check catalog packages.")}reconnect(){if(!this.applicationsOpen||!this.host.state.selected)return;let e=this.host.state.selected,i=this.record(e).refreshRequest.start();this.records.begin(e);let a=this.ensureApplicationSupport(e),n=this.record(e).supportRequest.watch();a.then(()=>{if(!(!n()||!i())&&(this.finishApplicationSupport(e),!(this.host.state.selected!==e||this.applicationSupported!==!0))){if(this.applicationPending){this.records.stop(e);return}this.loadApplicationInfo(e),this.updates.recovery?this.updates.refreshRecovery(e):this.loadApplications(e),this.installation.open&&(this.installation.loadArchitecture(e),this.installation.loadSdks(e),this.installation.loadCandidates(e))}})}resetApplicationSupport(e=this.host.state.selected){let t=this.record(e);t.supportRequest.cancel(),t.supportPending=null,t.supported=null,t.supportError=""}async ensureApplicationSupport(e){let t=this.record(e);if(t.supported!==null)return;if(t.supportPending?.serial===e)return t.supportPending.promise;let i=t.supportRequest.start();t.supportError="";let a=oa(this.host.connection,e).then(({apis:n,supported:r})=>{if(!i()||this.host.state.selected!==e)return;t.supported=r;let c=n!==null&&!this.host.deviceViews.data(e).apis&&!this.host.deviceViews.refresh(e,"APIs")&&!(this.host.state.deviceView==="APIs"&&this.host.state.loading==="view");n&&c&&(this.host.deviceViews.setRefresh(e,"APIs",{refreshedAt:Date.now(),stale:!1,error:""}),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),apis:n}))},n=>{i()&&this.host.state.selected===e&&(t.supportError=n.message)}).finally(()=>{i()&&(t.supportPending=null)});return t.supportPending={serial:e,promise:a},a}finishApplicationSupport(e){if(!this.record(e).refresh||this.host.state.selected!==e)return;let i=this.record(e).supported;i!==!0&&this.records.staleParts(e,["list","policy","updates"]),this.records.setPart(e,"support",i===null?"failed":"fresh",i===!1)}async openApplications(e,t=!1){if(this.applicationPending)return;this.host.loadDeviceCache(e),this.updates.recoveryRequest.cancel(),this.host.state.loading=null,this.applicationsOpen=!0,this.host.clearRestartConfirmation(),this.applicationContextSerial!==e&&(this.applicationContextSerial=e),this.selectedApplication=null,this.host.state.error="",this.applicationMessage="",this.applicationConfirmation=null,this.policyConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="";let i=this.record(e).refresh;if(!t&&i&&!i.persisted)return;this.records.clearPersisted(e);let a=this.record(e);fe(a);let n=a.refreshRequest.start();this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.records.begin(e),t&&this.applicationSupported!==!0&&this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(!n()||this.host.state.selected!==e)&&(this.finishApplicationSupport(e),this.applicationSupported===!0&&(this.loadApplicationInfo(e),await this.loadApplications(e)))}async refreshApplications(e){if(this.applicationPending||this.host.state.selected!==e||!this.applicationsOpen)return;let t=this.record(e);fe(t);let i=t.refreshRequest.start();if(this.applicationConfirmation=null,this.policyConfirmation=null,this.updates.confirmation=null,this.applicationLoading=!0,this.applicationUpdatesLoading=!1,this.records.stale(e),this.records.begin(e),this.resetApplicationSupport(),await this.ensureApplicationSupport(e),!(!i()||this.host.state.selected!==e)){if(this.finishApplicationSupport(e),this.applicationSupported!==!0){this.applicationLoading=!1;return}this.loadApplicationInfo(e),await this.loadApplications(e)}}invalidateDeviceViews(e,t=!1){let i=this.record(e);this.host.broadcastCacheMessage({type:"device-changed",serial:e}),this.applicationResult=null,this.host.deviceViews.clearData(e),this.clearCachedApplicationViews(e),fe(i),this.applicationLoading=!1,this.applicationUpdatesLoading=!1,this.records.stale(e),this.host.capabilities.delete(e),this.host.state.selected===e&&!t&&this.host.setSelectedInterface(null)}invalidateDeviceReadData(e,t){this.host.deviceViews.clearData(e,!0,t)}async loadApplications(e){let t=this.record(e),i=t.listRequest.start(),a=this.applicationPending;t.updatesRequest.cancel(),this.applicationUpdatesLoading=!1,this.records.setPart(e,"list","pending"),this.records.setPart(e,"updates","pending"),this.applicationLoading=!0;try{let n=await this.host.deviceViews.readCached(e,"Applications",r=>gt(this.host.connection,e,r),"list");if(i()&&this.host.state.selected===e&&(!this.applicationPending||a)){let r=this.record(e);return r.applications=n,r.cachedSummary=void 0,r.applicationsStale=!1,r.listError="",this.applicationsStale=!1,this.applicationListError="",this.selectedApplication&&(this.selectedApplication=n.find(c=>c.name===this.selectedApplication?.name)??null),this.records.setPart(e,"list","fresh",!0),this.loadAcapUpdates(e),n}}catch(n){if(i()&&this.host.state.selected===e&&(!this.applicationPending||a)){let r=this.record(e);r.applicationsStale=r.applications!==null||r.cachedSummary!==void 0,r.listError=n.message,this.selectedApplication=null,this.records.setPart(e,"list","failed"),this.records.setPart(e,"updates","stale")}}finally{i()&&(this.applicationLoading=!1)}return null}async verifyApplicationWrite(e,t,i,a=[]){this.applicationFailed=!1,this.applicationMessage="Upload accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let n=await this.loadApplications(e.serial);if(!n)return;let r=i?n.find(c=>c.name===i.package.name):null;if(i){if(!r||r.version!==i.package.version){this.applicationFailed=!0,this.applicationMessage=`Upload accepted, but the requested version could not be verified. ${r?`The device reports ${r.nice_name||r.name} ${r.version||"unknown version"} \u2014 ${r.status||"Unknown"}.`:"The device does not report this application installed."} Refresh and review device state before trying again.`;return}this.applicationResult=r,this.applicationMessage=`${t} ${r.nice_name||r.name} ${r.version} \u2014 ${r.status||"Unknown"}.`}else{let c=n.filter(l=>!a.some(p=>p.name===l.name&&p.version===l.version));this.applicationResult=c.length===1?c[0]:null,this.applicationMessage=c.length?`Upload accepted. Device now reports: ${c.map(l=>`${l.nice_name||l.name} ${l.version||"unknown version"} \u2014 ${l.status||"Unknown"}`).join("; ")}.`:"Upload accepted. Application list refreshed; verify the uploaded package's version and status below."}}clearApplicationUpdates(e=!1){this.record().updatesRequest.cancel(),e||(this.applicationUpdates=[],this.applicationUpdatesError="",this.applicationUpdatesStale=!1),this.applicationUpdatesLoading=!1,this.updates.app=null,this.updates.expanded=!1,this.updates.confirmation=null,this.updates.recovery=null}async loadAcapUpdates(e){let t=this.record(e),i=t.updatesRequest.start();this.records.setPart(e,"updates","pending"),this.applicationUpdatesLoading=!0;try{let a=await this.host.connection.callWS("acap/catalog",{});if(a.error)throw new Error(a.error);let n=a.folder&&a.packages.length?await this.host.deviceViews.readCached(e,"Applications",r=>la(this.host.connection,e,r),"updates"):[];if(i()&&this.host.state.selected===e){let r=n.map(c=>({...c,candidates:[...c.candidates].sort((l,p)=>Ct(l.package.version,p.package.version))}));t.updates=r,t.cachedUpdates=void 0,t.updatesStale=!1,t.updatesError="",this.records.setPart(e,"updates","fresh",!0)}}catch(a){i()&&this.host.state.selected===e&&(t.updatesError=a.message,t.updatesStale=!0,this.records.setPart(e,"updates","failed"))}finally{i()&&(this.applicationUpdatesLoading=!1)}}async loadApplicationInfo(e){let i=this.record(e).policyRequest.start();this.records.setPart(e,"policy","pending"),this.applicationPolicy===null&&(this.applicationPolicyError="Loading\u2026");try{let a=await this.host.deviceViews.readCached(e,"Applications",n=>ha(this.host.connection,e,n),"policy");if(i()&&this.host.state.selected===e){let n=this.record(e);a!==n.policy&&(this.policyConfirmation=null),n.policy=a,n.policyStale=!1,n.policyError="",this.records.setPart(e,"policy","fresh",!0)}}catch(a){if(i()&&this.host.state.selected===e){let n=this.record(e);n.policyStale=!0,this.policyConfirmation=null,n.policyError=`Unavailable: ${a.message}`,this.records.setPart(e,"policy","failed")}}}async applyPolicy(e){let t=this.policyConfirmation;if(!(t===null||this.applicationPolicy!==t||this.applicationPolicyStale||this.applicationsStale||this.applicationSupported!==!0||this.applicationPending||this.host.state.status!=="connected")){this.record(e.serial).policyRequest.cancel(),this.records.setPart(e.serial,"policy","stale"),this.applicationPending=!0,this.policyConfirmation=null;try{await fa(this.host.connection,e.serial,t,!t),this.applicationPolicy=!t,this.applicationPolicyStale=!1,this.applicationPolicyError="",this.records.setPart(e.serial,"policy","fresh",!0)}catch(i){this.applicationPolicy=null,this.applicationPolicyStale=!0,this.applicationPolicyError=i.message,this.records.setPart(e.serial,"policy","failed")}finally{this.host.broadcastCacheMessage({type:"device-changed",serial:e.serial}),this.applicationPending=!1}}}closeApplications(){this.applicationPending||(this.updates.recoveryRequest.cancel(),this.applicationsOpen=!1,this.updates.app=null,this.updates.expanded=!1,this.updates.confirmation=null,this.updates.recovery=null,this.installation.architectureRequest.cancel(),this.applicationInfoRequest.cancel(),this.installation.architecture="",this.installation.sdks="",this.license.selection=null,this.license.open=!1,this.license.appName="",this.license.file=null,this.license.error="",this.license.dragging=!1,this.selectedApplication=null,this.applicationConfirmation=null,this.installation.open=!1,this.installation.file=null,this.installation.error="",this.installation.dragging=!1,this.applicationMessage="")}async applyApplicationAction(e,t=this.applicationConfirmation){if(!(!t||!this.applications?.includes(t.app)||this.applicationsStale||this.applicationSupported!==!0||this.host.state.status!=="connected"||this.host.state.selected!==e.serial||this.applicationPending)){this.applicationPending=!0,this.applicationFailed=!1,this.applicationMessage=`${{start:"Starting",stop:"Stopping",restart:"Restarting",remove:"Uninstalling"}[t.action]} ${t.app.nice_name||t.app.name}\u2026`;try{await wa(this.host.connection,e.serial,t.app,t.action),this.applicationConfirmation=null,this.applicationFailed=!1,this.applicationMessage="Application action accepted; outcome not yet verified. Checking device applications\u2026",this.invalidateDeviceViews(e.serial);let i=await this.loadApplications(e.serial);if(i){let a=i.find(c=>c.name===t.app.name),n=t.action==="stop"?"Stopped":"Running",r=t.action==="remove"?!a:a?.status===n&&a.version===t.app.version&&a.vendor===t.app.vendor;this.applicationFailed=!r,this.applicationMessage=t.action==="remove"&&r?`Uninstalled ${t.app.nice_name||t.app.name}.`:`${r?"Device reports":"Action accepted, but the expected state was not observed:"} ${a?`${a.nice_name||a.name} ${a.version||"unknown version"} \u2014 ${a.status||"Unknown"}.`:"The application is not reported installed."}`}}catch(i){this.applicationConfirmation=null,this.applicationFailed=!0,this.applicationMessage=i.message,this.applicationsStale=!0,this.invalidateDeviceViews(e.serial)}finally{this.applicationPending=!1}}}};function E(s,e){return[...s].sort((t,i)=>e(t).localeCompare(e(i),void 0,{numeric:!0}))}var Lt=k`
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
`,qi=class extends HTMLElement{constructor(){super(...arguments);this.rows=[];this.listLabel="";this.eventHost=null}set eventContext(t){this.eventHost=t,this.renderList()}set items(t){this.rows=t,this.renderList()}set label(t){this.listLabel=t,this.renderList()}connectedCallback(){this.renderList()}renderList(){!this.isConnected||!this.eventHost||be(o`<ul class="button-list" role="list" aria-label=${this.listLabel}>
        ${this.rows}
      </ul>`,this,{host:this.eventHost})}};customElements.define("axis-button-list",qi);var ie=s=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(s,e)}):customElements.define(s,e)};var vr={attribute:!0,type:String,converter:Me,reflect:!1,hasChanged:ot},wr=(s=vr,e,t)=>{let{kind:i,metadata:a}=t,n=globalThis.litPropertyMetadata.get(a);if(n===void 0&&globalThis.litPropertyMetadata.set(a,n=new Map),i==="setter"&&((s=Object.create(s)).wrapped=!0),n.set(t.name,s),i==="accessor"){let{name:r}=t;return{set(c){let l=e.get.call(this);e.set.call(this,c),this.requestUpdate(r,l,s,!0,c)},init(c){return c!==void 0&&this.C(r,void 0,s,c),c}}}if(i==="setter"){let{name:r}=t;return function(c){let l=this[r];e.call(this,c),this.requestUpdate(r,l,s,!0,c)}}throw Error("Unsupported decorator location: "+i)};function w(s){return(e,t)=>typeof t=="object"?wr(s,e,t):((i,a,n)=>{let r=a.hasOwnProperty(n);return a.constructor.createProperty(n,i),r?Object.getOwnPropertyDescriptor(a,n):void 0})(s,e,t)}function Ve(s){return w({...s,state:!0,attribute:!1})}var me=(s,e,t)=>(t.configurable=!0,t.enumerable=!0,Reflect.decorate&&typeof e!="object"&&Object.defineProperty(s,e,t),t);function Oi(s,e){return(t,i,a)=>{let n=r=>r.renderRoot?.querySelector(s)??null;if(e){let{get:r,set:c}=typeof i=="object"?t:a??(()=>{let l=Symbol();return{get(){return this[l]},set(p){this[l]=p}}})();return me(t,i,{get(){let l=r.call(this);return l===void 0&&(l=n(this),(l!==null||this.hasUpdated)&&c.call(this,l)),l}})}return me(t,i,{get(){return n(this)}})}}var Pt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},$e=s=>(...e)=>({_$litDirective$:s,values:e}),se=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var Ne=$e(class extends se{constructor(s){if(super(s),s.type!==Pt.ATTRIBUTE||s.name!=="class"||s.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(s){return" "+Object.keys(s).filter(e=>s[e]).join(" ")+" "}update(s,[e]){if(this.st===void 0){this.st=new Set,s.strings!==void 0&&(this.nt=new Set(s.strings.join(" ").split(/\s/).filter(i=>i!=="")));for(let i in e)e[i]&&!this.nt?.has(i)&&this.st.add(i);return this.render(e)}let t=s.element.classList;for(let i of this.st)i in e||(t.remove(i),this.st.delete(i));for(let i in e){let a=!!e[i];a===this.st.has(i)||this.nt?.has(i)||(a?(t.add(i),this.st.add(i)):(t.remove(i),this.st.delete(i)))}return B}});var V=s=>s??d;var Ra=Symbol.for(""),br=s=>{if(s?.r===Ra)return s?._$litStatic$};var Ui=(s,...e)=>({_$litStatic$:e.reduce((t,i,a)=>t+(n=>{if(n._$litStatic$!==void 0)return n._$litStatic$;throw Error(`Value passed to 'literal' function must be a 'literal' result: ${n}. Use 'unsafeStatic' to pass non-literal values, but
            take care to ensure page security.`)})(i)+s[a+1],s[0]),r:Ra}),Da=new Map,Vi=s=>(e,...t)=>{let i=t.length,a,n,r=[],c=[],l,p=0,u=!1;for(;p<i;){for(l=e[p];p<i&&(n=t[p],(a=br(n))!==void 0);)l+=a+e[++p],u=!0;p!==i&&c.push(n),r.push(l),p++}if(p===i&&r.push(e[i]),u){let h=r.join("$$lit$$");(e=Da.get(h))===void 0&&(r.raw=r,Da.set(h,e=r)),t=c}return s(e,...t)},Dt=Vi(o),Mc=Vi(Ls),Tc=Vi(Ps);var xe=class extends Event{constructor(){super("wa-invalid",{bubbles:!0,cancelable:!1,composed:!0})}};var Fa={small:"s",medium:"m",large:"l"};var Ma=new Set;function Ta(s,e){e in Fa&&!Ma.has(`${s}:${e}`)&&(Ma.add(`${s}:${e}`),console.warn(`[${s}] size="${e}" is deprecated. Use size="${Fa[e]}" instead. The long-form value will be removed in the next major version.`))}var Ce=class{constructor(e,...t){this.slotNames=[],this.handleSlotChange=i=>{let a=i.target;(this.slotNames.includes("[default]")&&!a.name||a.name&&this.slotNames.includes(a.name))&&this.host.requestUpdate()},(this.host=e).addController(this),this.slotNames=t}hasDefaultSlot(){return this.host.childNodes?[...this.host.childNodes].some(e=>{if(e.nodeType===Node.TEXT_NODE&&e.textContent.trim()!=="")return!0;if(e.nodeType===Node.ELEMENT_NODE){let t=e;if(t.tagName.toLowerCase()==="wa-visually-hidden")return!1;if(!t.hasAttribute("slot"))return!0}return!1}):!1}hasNamedSlot(e){return this.host.querySelector?.(`:scope > [slot="${e}"]`)!==null}test(e,t){return t&&this.host.didSSR&&!this.host.hasUpdated?!!this.host[t]:e==="[default]"?this.hasDefaultSlot():this.hasNamedSlot(e)}hostConnected(){let e=this.host.shadowRoot;e&&"addEventListener"in e&&e.addEventListener("slotchange",this.handleSlotChange)}hostDisconnected(){let e=this.host.shadowRoot;e&&"removeEventListener"in e&&e.removeEventListener("slotchange",this.handleSlotChange)}};var Ia=()=>({checkValidity(s){let e=s.input,t={message:"",isValid:!0,invalidKeys:[]};if(!e)return t;let i=!0;if("checkValidity"in e&&(i=e.checkValidity()),i)return t;if(t.isValid=!1,"validationMessage"in e&&(t.message=e.validationMessage),!("validity"in e))return t.invalidKeys.push("customError"),t;for(let a in e.validity){if(a==="valid")continue;let n=a;e.validity[n]&&t.invalidKeys.push(n)}return t}});function ae(s,e){let t={waitUntilFirstUpdate:!1,...e};return(i,a)=>{let{update:n}=i,r=Array.isArray(s)?s:[s];i.update=function(c){r.forEach(l=>{let p=l;if(c.has(p)){let u=c.get(p),h=this[p];u!==h&&(!t.waitUntilFirstUpdate||this.hasUpdated)&&this[a](u,h)}}),n.call(this,c)}}}var za=()=>({observedAttributes:["custom-error"],checkValidity(s){let e={message:"",isValid:!0,invalidKeys:[]};return s.customError&&(e.message=s.customError,e.isValid=!1,e.invalidKeys=["customError"]),e}});var qa=k`:host {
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
`;var Rt=class extends Set{constructor(e,t=null){super(),this._existing=null,this._el=e,this._existing=t}add(e){super.add(e);let t=this._existing;if(t)try{t.add(e)}catch{t.add(`--${e}`)}else this._el.setAttribute(`state-${e}`,"");return this}delete(e){super.delete(e);let t=this._existing;return t?(t.delete(e),t.delete(`--${e}`)):this._el.removeAttribute(`state-${e}`),!0}has(e){return super.has(e)}clear(){for(let e of this)this.delete(e)}};if(typeof CSSStyleSheet<"u"){let s=CSSStyleSheet.prototype.replaceSync;Object.defineProperty(CSSStyleSheet.prototype,"replaceSync",{value:function(e){e=e.replace(/:state\(([^)]+)\)/g,":is(:state($1), :--$1, [state-$1])"),s.call(this,e)}})}var yr=Object.defineProperty,$r=Object.getOwnPropertyDescriptor,Ua=s=>{throw TypeError(s)},Ni=(s,e,t,i)=>{for(var a=i>1?void 0:i?$r(e,t):e,n=s.length-1,r;n>=0;n--)(r=s[n])&&(a=(i?r(e,t,a):r(a))||a);return i&&a&&yr(e,t,a),a},Va=(s,e,t)=>e.has(s)||Ua("Cannot "+t),xr=(s,e,t)=>(Va(s,e,"read from private field"),t?t.call(s):e.get(s)),Cr=(s,e,t)=>e.has(s)?Ua("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(s):e.set(s,t),Sr=(s,e,t,i)=>(Va(s,e,"write to private field"),i?i.call(s,t):e.set(s,t),t),kr=/;\s+$/;function Ar(s){return s.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}function Oa(s){let{property:e,value:t,element:i}=s;if(t){let a=i.getAttribute("style")||"";a&&(a.match(kr)||(a+=";"),a+=" ");let n=`${e}: ${t}`;return a.includes(n)?void 0:`${a}${n};`}return null}var Ft,O=class extends F{constructor(){super(),Cr(this,Ft,!1),this.initialReflectedProperties=new Map,this.didSSR=!!this.shadowRoot,this.customStates={set:(t,i)=>{if(this.internals?.states)try{i?this.internals.states.add(t):this.internals.states.delete(t)}catch(a){if(String(a).includes("must start with '--'"))console.error("Your browser implements an outdated version of CustomStateSet. Consider using a polyfill");else throw a}},has:t=>{if(!this.internals?.states)return!1;try{return this.internals.states.has(t)}catch{return!1}}};try{this.internals=this.attachInternals()}catch{console.error("Element internals are not supported in your browser. Consider using a polyfill")}this.customStates.set("wa-defined",!0);let e=this.constructor;for(let[t,i]of e.elementProperties)i.default==="inherit"&&i.initial!==void 0&&typeof t=="string"&&this.customStates.set(`initial-${t}-${i.initial}`,!0)}static get styles(){let e=Array.isArray(this.css)?this.css:this.css?[this.css]:[];return[qa,...e]}attachInternals(){let e=super.attachInternals();return Object.defineProperty(e,"states",{value:new Rt(this,e.states)}),e}connectedCallback(){super.connectedCallback(),this.didSSR||this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `)),this.didSSR&&this.updateComplete.then(()=>{this.shadowRoot?.prepend(document.createComment(` Web Awesome: https://webawesome.com/docs/components/${this.localName.replace("wa-","")} `))})}attributeChangedCallback(e,t,i){xr(this,Ft)||(this.constructor.elementProperties.forEach((a,n)=>{a.reflect&&this[n]!=null&&this.initialReflectedProperties.set(n,this[n])}),Sr(this,Ft,!0)),super.attributeChangedCallback(e,t,i)}willUpdate(e){super.willUpdate(e),this.initialReflectedProperties.forEach((t,i)=>{e.has(i)&&this[i]==null&&(this[i]=t)})}firstUpdated(e){super.firstUpdated(e),this.didSSR&&this.shadowRoot?.querySelectorAll("slot").forEach(t=>{t.dispatchEvent(new Event("slotchange",{bubbles:!0,composed:!1,cancelable:!1}))})}update(e){try{super.update(e)}catch(t){if(this.didSSR&&!this.hasUpdated){let i=new Event("lit-hydration-error",{bubbles:!0,composed:!0,cancelable:!1});i.error=t,this.dispatchEvent(i)}throw t}}setStyle(e,t){if(!this.style){let i=Oa({property:Ar(e),value:t,element:this});i&&this.setAttribute("style",i);return}this.style[e]=t}setStyleProperty(e,t){if(!this.style){let i=Oa({property:e,value:t,element:this});i&&this.setAttribute("style",i);return}this.style.setProperty(e,t)}relayNativeEvent(e,t){e.stopImmediatePropagation(),this.dispatchEvent(new e.constructor(e.type,{...e,...t}))}};Ft=new WeakMap;Ni([w()],O.prototype,"dir",2);Ni([w()],O.prototype,"lang",2);Ni([w({type:Boolean,reflect:!0,attribute:"did-ssr"})],O.prototype,"didSSR",2);var _r=Object.defineProperty,Er=Object.getOwnPropertyDescriptor,Se=(s,e,t,i)=>{for(var a=i>1?void 0:i?Er(e,t):e,n=s.length-1,r;n>=0;n--)(r=s[n])&&(a=(i?r(e,t,a):r(a))||a);return i&&a&&_r(e,t,a),a},N=class extends O{constructor(){super(),this.name=null,this.disabled=!1,this.required=!1,this.assumeInteractionOn=["input"],this.validators=[],this.valueHasChanged=!1,this.hasInteracted=!1,this.customError=null,this.emittedEvents=[],this.emitInvalid=e=>{e.target===this&&(this.hasInteracted=!0,this.dispatchEvent(new xe))},this.handleInteraction=e=>{let t=this.emittedEvents;t.includes(e.type)||t.push(e.type),t.length===this.assumeInteractionOn?.length&&(this.hasInteracted=!0)},"addEventListener"in this&&this.addEventListener("invalid",this.emitInvalid)}static get validators(){return[za()]}static get observedAttributes(){let e=new Set(super.observedAttributes||[]);for(let t of this.validators)if(t.observedAttributes)for(let i of t.observedAttributes)e.add(i);return[...e]}connectedCallback(){super.connectedCallback(),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.updateValidity()}):this.updateValidity(),this.assumeInteractionOn.forEach(e=>{this.addEventListener?.(e,this.handleInteraction)})}firstUpdated(...e){super.firstUpdated(...e),this.updateValidity()}willUpdate(e){if(!!1&&e.has("customError")&&(this.customError||(this.customError=null),this.setCustomValidity(this.customError||"")),e.has("value")||e.has("disabled")||e.has("defaultValue")){let t=this.value;this.updateFormValue(t)}e.has("disabled")&&(this.customStates.set("disabled",this.disabled),(this.hasAttribute("disabled")||!!1&&!this.matches(":disabled"))&&this.toggleAttribute("disabled",this.disabled)),super.willUpdate(e),this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>this.updateValidity()):this.updateValidity()}updateFormValue(e){if(Array.isArray(e)){if(this.name){let t=new FormData;for(let i of e)t.append(this.name,i);this.setValue(t,t)}}else this.setValue(e,e)}get labels(){return this.internals.labels}getForm(){return this.internals.form}set form(e){e?this.setAttribute("form",e):this.removeAttribute("form")}get form(){return this.internals.form}get validity(){return this.internals.validity}get willValidate(){return this.internals.willValidate}get validationMessage(){return this.internals.validationMessage}checkValidity(){return this.updateValidity(),this.internals.checkValidity()}reportValidity(){return this.updateValidity(),this.hasInteracted=!0,this.internals.reportValidity()}get validationTarget(){return this.input||void 0}setValidity(...e){let t=e[0],i=e[1],a=e[2];a||(a=this.validationTarget),this.internals.setValidity(t,i,a||void 0),this.requestUpdate("validity"),this.setCustomStates()}setCustomStates(){let e=!!this.required,t=this.internals.validity.valid,i=this.hasInteracted;this.customStates.set("required",e),this.customStates.set("optional",!e),this.customStates.set("invalid",!t),this.customStates.set("valid",t),this.customStates.set("user-invalid",!t&&i),this.customStates.set("user-valid",t&&i)}setCustomValidity(e){if(!e){this.customError=null,this.setValidity({});return}this.customError=e,this.setValidity({customError:!0},e,this.validationTarget)}formResetCallback(){this.resetValidity(),this.hasInteracted=!1,this.valueHasChanged=!1,this.emittedEvents=[],this.updateValidity()}formDisabledCallback(e){this.disabled=e,this.updateValidity()}formStateRestoreCallback(e,t){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity()}):(this.value=e,t==="restore"&&this.resetValidity(),this.updateValidity())}setValue(...e){let[t,i]=e;this.internals.setFormValue(t,i)}get allValidators(){let e=this.constructor.validators||[],t=this.validators||[];return[...e,...t]}resetValidity(){this.setCustomValidity(""),this.setValidity({})}updateValidity(){if(this.disabled||this.hasAttribute("disabled")||!this.willValidate){this.resetValidity();return}let e=this.allValidators;if(!e?.length)return;let t={customError:!!this.customError},i=this.validationTarget||this.input||void 0,a="";for(let n of e){let{isValid:r,message:c,invalidKeys:l}=n.checkValidity(this);r||(a||(a=c),l?.length>=0&&l.forEach(p=>t[p]=!0))}a||(a=this.validationMessage),this.setValidity(t,a,i)}};N.formAssociated=!0;Se([w({reflect:!0})],N.prototype,"name",2);Se([w({type:Boolean})],N.prototype,"disabled",2);Se([w({state:!0,attribute:!1})],N.prototype,"valueHasChanged",2);Se([w({state:!0,attribute:!1})],N.prototype,"hasInteracted",2);Se([w({attribute:"custom-error",reflect:!0})],N.prototype,"customError",2);Se([w({attribute:!1,state:!0,type:Object})],N.prototype,"validity",1);var Mt=k`:host([size="xs"]) {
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
`;var Na=k`:where(:root),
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
`;var Hi=new Set,ke=new Map,ee,Bi="ltr",ji="en",Ha=typeof MutationObserver<"u"&&typeof document<"u"&&typeof document.documentElement<"u";if(Ha){let s=new MutationObserver(Ba);Bi=document.documentElement.dir||"ltr",ji=document.documentElement.lang||navigator.language,s.observe(document.documentElement,{attributes:!0,attributeFilter:["dir","lang"]})}function Be(...s){s.map(e=>{let t=e.$code.toLowerCase();ke.has(t)?ke.set(t,Object.assign(Object.assign({},ke.get(t)),e)):ke.set(t,e),ee||(ee=e)}),Ba()}function Ba(){Ha&&(Bi=document.documentElement.dir||"ltr",ji=document.documentElement.lang||navigator.language),[...Hi.keys()].map(s=>{typeof s.requestUpdate=="function"&&s.requestUpdate()})}var Tt=class{constructor(e){this.host=e,this.host.addController(this)}hostConnected(){Hi.add(this.host)}hostDisconnected(){Hi.delete(this.host)}dir(){return`${this.host.dir||Bi}`.toLowerCase()}lang(){let e=`${this.host.lang||ji}`.toLowerCase().replace(/_/g,"-");try{return new Intl.Locale(e),e}catch{return ee?ee.$code.toLowerCase():"en"}}getTranslationData(e){var t,i;let a;try{a=new Intl.Locale(e.replace(/_/g,"-"))}catch{return{locale:void 0,language:"",region:"",primary:void 0,secondary:void 0}}let n=a.language.toLowerCase(),r=(i=(t=a.region)===null||t===void 0?void 0:t.toLowerCase())!==null&&i!==void 0?i:"",c=ke.get(`${n}-${r}`),l=ke.get(n);return{locale:a,language:n,region:r,primary:c,secondary:l}}exists(e,t){var i;let{primary:a,secondary:n}=this.getTranslationData((i=t.lang)!==null&&i!==void 0?i:this.lang());return t=Object.assign({includeFallback:!1},t),!!(a&&a[e]||n&&n[e]||t.includeFallback&&ee&&ee[e])}term(e,...t){let{primary:i,secondary:a}=this.getTranslationData(this.lang()),n;if(i&&i[e])n=i[e];else if(a&&a[e])n=a[e];else if(ee&&ee[e])n=ee[e];else return console.error(`No translation found for: ${String(e)}`),String(e);return typeof n=="function"?n(...t):n}date(e,t){return e=new Date(e),new Intl.DateTimeFormat(this.lang(),t).format(e)}number(e,t){return e=Number(e),isNaN(e)?"":new Intl.NumberFormat(this.lang(),t).format(e)}relativeTime(e,t,i){return new Intl.RelativeTimeFormat(this.lang(),i).format(e,t)}};var ja={$code:"en",$name:"English",$dir:"ltr",allTagsRemoved:"All tags removed",am:"AM",autosizeColumn:"Autosize column",captions:"Captions",carousel:"Carousel",chooseDate:"Choose date",chooseDecade:"Choose decade",chooseMonth:"Choose month",chooseTime:"Choose time",chooseYear:"Choose year",clearEntry:"Clear entry",clearFilter:"Clear filter",clearSort:"Clear sort",close:"Close",closeCalendar:"Close calendar",closeTimeInput:"Close time picker",collapseRow:"Collapse row",columnMenu:"Column options",columnMovedToPosition:(s,e,t)=>`${s} moved to position ${e} of ${t}`,columns:"Columns",compactPageXOfY:(s,e)=>`${s} of ${e}`,completed:"Completed",copied:"Copied",copy:"Copy",createOption:s=>`Create "${s}"`,currentlyPlaying:"currently playing",currentValue:"Current value",date:"Date",datePickerKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the calendar.",day:"Day",dayPeriod:"AM/PM",decrement:"Decrement",deselectAllRows:"Deselect all rows",disabled:"Disabled",dropFileHere:"Drop file here or click to browse",dropFilesHere:"Drop files here or click to browse",empty:"Empty",endDate:"End date",enterFullscreen:"Enter fullscreen",error:"Error",exitFullscreen:"Exit fullscreen",expandRow:"Expand row",filterByColumn:s=>`Filter by ${s}`,filterFrom:"From",filterMax:"Max",filterMin:"Min",filterTo:"To",firstPage:"First page",goToSlide:(s,e)=>`Go to slide ${s} of ${e}`,hideColumn:"Hide column",hidePassword:"Hide password",hour:"Hour",incompleteDate:"Enter a valid date.",increment:"Increment",jumpBackwardX:s=>`Jump back ${s} pages`,jumpForwardX:s=>`Jump forward ${s} pages`,lastPage:"Last page",loading:"Loading",locked:"Locked",minute:"Minute",month:"Month",moreOptions:"More Options",mute:"Mute",nextDecade:"Next decade",nextMonth:"Next month",nextPage:"Next page",nextSlide:"Next slide",nextVideo:"Next Video",nextYear:"Next year",noData:"No data",noOptions:"No options",noResults:"No matching results",notCompleted:"Not completed",now:"Now",numCharacters:s=>s===1?"1 character":`${s} characters`,numCharactersRemaining:s=>s===1?"1 character remaining":`${s} characters remaining`,numOptionsAvailable:s=>s===0?"No options available":s===1?"1 option available":`${s} options available`,numOptionsSelected:s=>s===0?"No options selected":s===1?"1 option selected":`${s} options selected`,numRowsCopied:s=>s===1?"1 row copied":`${s} rows copied`,numRowsSelected:s=>s===1?"1 row selected":`${s} rows selected`,optionPosition:(s,e,t)=>`${s}, ${e} of ${t}`,optionsLoadError:"Options could not be loaded",pageXOfY:(s,e)=>`Page ${s} of ${e}`,pagination:"Pagination",pause:"Pause",pauseAnimation:"Pause animation",pictureInPicture:"Picture in picture",pinLeft:"Pin left",pinRight:"Pin right",play:"Play",playAnimation:"Play animation",playbackSpeed:"Playback speed",playlist:"Playlist",pm:"PM",previousDecade:"Previous decade",previousMonth:"Previous month",previousPage:"Previous page",previousSlide:"Previous slide",previousVideo:"Previous video",previousYear:"Previous year",progress:"Progress",rangeTooLong:s=>s===1?"Select a range no longer than 1 day":`Select a range no longer than ${s} days`,rangeTooShort:s=>s===1?"Select a range at least 1 day long":`Select a range at least ${s} days long`,readonly:"Read-only",remove:"Remove",resetColumns:"Reset columns",resize:"Resize",resizeColumn:"Resize column",rowsPerPage:"Rows per page",scrollableRegion:"Scrollable region",scrollToEnd:"Scroll to end",scrollToStart:"Scroll to start",search:"Search",second:"Second",seek:"Seek",seekProgress:(s,e)=>`${s} of ${e}`,selectAColorFromTheScreen:"Select a color from the screen",selectAllRows:"Select all rows",selected:"Selected",selectedDateLabel:s=>`Selected: ${s}`,selectedRangeLabel:s=>`Selected range: ${s}`,selectGroup:"Select group",selectionCleared:"Selection cleared",selectRow:"Select row",showingNofMRows:(s,e)=>`Showing ${s} of ${e} rows`,showingXtoYofZ:(s,e,t)=>`${s}\u2013${e} of ${t}`,showPassword:"Show password",slideNum:s=>`Slide ${s}`,sortAscending:"Sort ascending",sortColumn:"Sort column",sortDescending:"Sort descending",startDate:"Start date",steps:"Steps",stepXOfY:(s,e)=>`Step ${s} of ${e}`,tagAdded:s=>`${s} added`,tagAlreadyAdded:s=>`${s} is already added`,tagInputKeyboardHelp:"Press Backspace or Delete to remove this tag.",tagRemoved:s=>`${s} removed`,time:"Time",timeInputKeyboardHelp:"Use arrow keys to change values; press Alt+Down Arrow to open the time picker.",today:"Today",toggleColorFormat:"Toggle color format",tooFewTags:s=>s===1?"Add at least 1 tag":`Add at least ${s} tags`,tooManyTags:s=>s===1?"Add no more than 1 tag":`Add no more than ${s} tags`,unmute:"Unmute",unpin:"Unpin",unpinColumn:"Unpin column",videoPlayer:"Video player",volume:"Volume",year:"Year",zoomIn:"Zoom in",zoomOut:"Zoom out"};Be(ja);var Wa=ja;var Ae=class extends Tt{lang(){return this.host.didSSR&&!this.host.hasUpdated?this.host.lang||"en":super.lang()}};Be(Wa);var{I:Lr}=Fs,Ka=s=>s;var Ya=(s,e)=>e===void 0?s?._$litType$!==void 0:s?._$litType$===e;var Xa=()=>document.createComment(""),_e=(s,e,t)=>{let i=s._$AA.parentNode,a=e===void 0?s._$AB:e._$AA;if(t===void 0){let n=i.insertBefore(Xa(),a),r=i.insertBefore(Xa(),a);t=new Lr(n,r,s,s.options)}else{let n=t._$AB.nextSibling,r=t._$AM,c=r!==s;if(c){let l;t._$AQ?.(s),t._$AM=s,t._$AP!==void 0&&(l=s._$AU)!==r._$AU&&t._$AP(l)}if(n!==a||c){let l=t._$AA;for(;l!==n;){let p=Ka(l).nextSibling;Ka(i).insertBefore(l,a),l=p}}}return t},ne=(s,e,t=s)=>(s._$AI(e,t),s),Pr={},It=(s,e=Pr)=>s._$AH=e,Ja=s=>s._$AH,zt=s=>{s._$AR(),s._$AA.remove()};var qt=class extends Event{constructor(){super("wa-error",{bubbles:!0,cancelable:!1,composed:!0})}};var Ot=class extends Event{constructor(){super("wa-load",{bubbles:!0,cancelable:!1,composed:!0})}};var Ga=k`:host {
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
`;var Dr="",Wi="";function Za(){return Dr.replace(/\/$/,"")}function Rr(s){Wi=s}function Qa(){if(!Wi){let s=document.querySelector("[data-fa-kit-code]");s&&Rr(s.getAttribute("data-fa-kit-code")||"")}return Wi}var en="7.3.0";function Fr(s,e,t){let i="solid";return e==="chisel"&&(i="chisel-regular"),e==="etch"&&(i="etch-solid"),e==="graphite"&&(i="graphite-thin"),e==="jelly"&&(i="jelly-regular",t==="duo-regular"&&(i="jelly-duo-regular"),t==="fill-regular"&&(i="jelly-fill-regular")),e==="jelly-duo"&&(i="jelly-duo-regular"),e==="jelly-fill"&&(i="jelly-fill-regular"),e==="notdog"&&(t==="solid"&&(i="notdog-solid"),t==="duo-solid"&&(i="notdog-duo-solid")),e==="notdog-duo"&&(i="notdog-duo-solid"),e==="slab"&&((t==="solid"||t==="regular")&&(i="slab-regular"),t==="press-regular"&&(i="slab-press-regular")),e==="slab-press"&&(i="slab-press-regular"),e==="slab-duo"&&(i="slab-duo-regular"),e==="slab-press-duo"&&(i="slab-press-duo-regular"),e==="thumbprint"&&(i="thumbprint-light"),e==="utility"&&(i="utility-semibold"),e==="utility-duo"&&(i="utility-duo-semibold"),e==="utility-fill"&&(i="utility-fill-semibold"),e==="whiteboard"&&(i="whiteboard-semibold"),e==="mosaic"&&(i="mosaic-solid"),e==="pixel"&&(i="pixel-regular"),e==="vellum"&&(i="vellum-solid"),e==="classic"&&(t==="thin"&&(i="thin"),t==="light"&&(i="light"),t==="regular"&&(i="regular"),t==="solid"&&(i="solid")),e==="duotone"&&(t==="thin"&&(i="duotone-thin"),t==="light"&&(i="duotone-light"),t==="regular"&&(i="duotone-regular"),t==="solid"&&(i="duotone")),e==="sharp"&&(t==="thin"&&(i="sharp-thin"),t==="light"&&(i="sharp-light"),t==="regular"&&(i="sharp-regular"),t==="solid"&&(i="sharp-solid")),e==="sharp-duotone"&&(t==="thin"&&(i="sharp-duotone-thin"),t==="light"&&(i="sharp-duotone-light"),t==="regular"&&(i="sharp-duotone-regular"),t==="solid"&&(i="sharp-duotone-solid")),e==="brands"&&(i="brands"),i}function Mr(s,e,t){let i=Fr(s,e,t),a=Za();if(a)return`${a}/${i}/${s}.svg`;let n=Qa();return n.length>0?`https://ka-p.fontawesome.com/releases/v${en}/svgs/${i}/${s}.svg?token=${encodeURIComponent(n)}`:`https://ka-f.fontawesome.com/releases/v${en}/svgs/${i}/${s}.svg`}var Tr={name:"default",resolver:(s,e="classic",t="solid")=>Mr(s,e,t),mutator:(s,e)=>{if(s.hasAttribute("fill")||s.setAttribute("fill","currentColor"),e?.family&&!s.hasAttribute("data-duotone-initialized")){let{family:t,variant:i}=e;if(t==="duotone"||t==="sharp-duotone"||t==="notdog-duo"||t==="notdog"&&i==="duo-solid"||t==="jelly-duo"||t==="jelly"&&i==="duo-regular"||t==="utility-duo"||t==="slab-duo"||t==="slab-press-duo"||t==="thumbprint"){let a=[...s.querySelectorAll("path")],n=a.find(c=>!c.hasAttribute("opacity")),r=a.find(c=>c.hasAttribute("opacity"));if(!n||!r)return;if(n.setAttribute("data-duotone-primary",""),r.setAttribute("data-duotone-secondary",""),e.swapOpacity&&n&&r){let c=r.getAttribute("opacity")||"0.4";n.style.setProperty("--path-opacity",c),r.style.setProperty("--path-opacity","1")}s.setAttribute("data-duotone-initialized","")}}}},tn=Tr;function Ir(s){return`data:image/svg+xml,${encodeURIComponent(s)}`}var Ki={solid:{"arrow-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M169.4 502.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 402.7 224 32c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 370.7-105.4-105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z"/></svg>',"arrow-up":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M214.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 109.3 160 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-370.7 105.4 105.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z"/></svg>',backward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M236.3 107.1C247.9 96 265 92.9 279.7 99.2C294.4 105.5 304 120 304 136L304 272.3L476.3 107.2C487.9 96 505 92.9 519.7 99.2C534.4 105.5 544 120 544 136L544 504C544 520 534.4 534.5 519.7 540.8C505 547.1 487.9 544 476.3 532.9L304 367.7L304 504C304 520 294.4 534.5 279.7 540.8C265 547.1 247.9 544 236.3 532.9L44.3 348.9C36.5 341.3 32 330.9 32 320C32 309.1 36.5 298.7 44.3 291.1L236.3 107.1z"/></svg>',"backward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M491 100.8C478.1 93.8 462.3 94.5 450 102.6L192 272.1L192 128C192 110.3 177.7 96 160 96C142.3 96 128 110.3 128 128L128 512C128 529.7 142.3 544 160 544C177.7 544 192 529.7 192 512L192 367.9L450 537.5C462.3 545.6 478 546.3 491 539.3C504 532.3 512 518.8 512 504.1L512 136.1C512 121.4 503.9 107.9 491 100.9z"/></svg>',bars:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2026 Fonticons, Inc. --><path d="M0 96C0 78.3 14.3 64 32 64l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 128C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32L32 448c-17.7 0-32-14.3-32-32s14.3-32 32-32l384 0c17.7 0 32 14.3 32 32z"/></svg>',"angles-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M77.3 256 214.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256zm192 0L406.7 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L269.3 256z"/></svg>',"angles-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.7 256 297.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L434.7 256zm-192 0L105.3 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256z"/></svg>',check:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"/></svg>',"chevron-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M201.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 338.7 54.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"/></svg>',"chevron-left":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z"/></svg>',"chevron-right":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M311.1 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L243.2 256 73.9 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z"/></svg>',circle:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"/></svg>',"closed-captioning":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 192C64 156.7 92.7 128 128 128L512 128C547.3 128 576 156.7 576 192L576 448C576 483.3 547.3 512 512 512L128 512C92.7 512 64 483.3 64 448L64 192zM216 272L248 272C252.4 272 256 275.6 256 280C256 293.3 266.7 304 280 304C293.3 304 304 293.3 304 280C304 249.1 278.9 224 248 224L216 224C185.1 224 160 249.1 160 280L160 360C160 390.9 185.1 416 216 416L248 416C278.9 416 304 390.9 304 360C304 346.7 293.3 336 280 336C266.7 336 256 346.7 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 280C208 275.6 211.6 272 216 272zM384 280C384 275.6 387.6 272 392 272L424 272C428.4 272 432 275.6 432 280C432 293.3 442.7 304 456 304C469.3 304 480 293.3 480 280C480 249.1 454.9 224 424 224L392 224C361.1 224 336 249.1 336 280L336 360C336 390.9 361.1 416 392 416L424 416C454.9 416 480 390.9 480 360C480 346.7 469.3 336 456 336C442.7 336 432 346.7 432 360C432 364.4 428.4 368 424 368L392 368C387.6 368 384 364.4 384 360L384 280z"/></svg>',"closed-captioning-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M39 39.1C48.4 29.7 63.6 29.7 72.9 39.1L161.8 128L512 128C547.3 128 576 156.7 576 192L576 448C576 473.5 561.1 495.4 539.6 505.8L601 567.1C610.4 576.5 610.4 591.7 601 601C591.6 610.3 576.4 610.4 567.1 601L39 73.1C29.7 63.7 29.7 48.5 39 39.1zM384 350.1L384 279.9C384 275.5 387.6 271.9 392 271.9L424 271.9C428.4 271.9 432 275.5 432 279.9C432 293.2 442.7 303.9 456 303.9C469.3 303.9 480 293.2 480 279.9C480 249 454.9 223.9 424 223.9L392 223.9C361.1 223.9 336 249 336 279.9L336 302.1L384 350.1zM445.5 411.6C465.7 403.2 480 383.2 480 359.9C480 346.6 469.3 335.9 456 335.9C442.7 335.9 432 346.6 432 359.9C432 364.3 428.4 367.9 424 367.9L401.8 367.9L445.5 411.6zM162.3 264.1C160.8 269.1 160 274.5 160 280L160 360C160 390.9 185.1 416 216 416L248 416C266.1 416 282.1 407.5 292.4 394.2L410.2 512L128 512C92.7 512 64 483.3 64 448L64 192C64 184.2 65.4 176.7 68 169.8L162.3 264.1zM256.1 357.9C256 358.6 256 359.3 256 360C256 364.4 252.4 368 248 368L216 368C211.6 368 208 364.4 208 360L208 309.8L256.1 357.9z"/></svg>',compress:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M160 64c0-17.7-14.3-32-32-32S96 46.3 96 64l0 64-64 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l96 0c17.7 0 32-14.3 32-32l0-96zM32 320c-17.7 0-32 14.3-32 32s14.3 32 32 32l64 0 0 64c0 17.7 14.3 32 32 32s32-14.3 32-32l0-96c0-17.7-14.3-32-32-32l-96 0zM352 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-64 0 0-64zM320 320c-17.7 0-32 14.3-32 32l0 96c0 17.7 14.3 32 32 32s32-14.3 32-32l0-64 64 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0z"/></svg>',ellipsis:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M96 320C96 289.1 121.1 264 152 264C182.9 264 208 289.1 208 320C208 350.9 182.9 376 152 376C121.1 376 96 350.9 96 320zM264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320zM488 264C518.9 264 544 289.1 544 320C544 350.9 518.9 376 488 376C457.1 376 432 350.9 432 320C432 289.1 457.1 264 488 264z"/></svg>',"ellipsis-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M320 208C289.1 208 264 182.9 264 152C264 121.1 289.1 96 320 96C350.9 96 376 121.1 376 152C376 182.9 350.9 208 320 208zM320 432C350.9 432 376 457.1 376 488C376 518.9 350.9 544 320 544C289.1 544 264 518.9 264 488C264 457.1 289.1 432 320 432zM376 320C376 350.9 350.9 376 320 376C289.1 376 264 350.9 264 320C264 289.1 289.1 264 320 264C350.9 264 376 289.1 376 320z"/></svg>',expand:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 96C110.3 96 96 110.3 96 128L96 224C96 241.7 110.3 256 128 256C145.7 256 160 241.7 160 224L160 160L224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L128 96zM160 416C160 398.3 145.7 384 128 384C110.3 384 96 398.3 96 416L96 512C96 529.7 110.3 544 128 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480L160 416zM416 96C398.3 96 384 110.3 384 128C384 145.7 398.3 160 416 160L480 160L480 224C480 241.7 494.3 256 512 256C529.7 256 544 241.7 544 224L544 128C544 110.3 529.7 96 512 96L416 96zM544 416C544 398.3 529.7 384 512 384C494.3 384 480 398.3 480 416L480 480L416 480C398.3 480 384 494.3 384 512C384 529.7 398.3 544 416 544L512 544C529.7 544 544 529.7 544 512L544 416z"/></svg>',eyedropper:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M341.6 29.2l-101.6 101.6-9.4-9.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-9.4-9.4 101.6-101.6c39-39 39-102.2 0-141.1s-102.2-39-141.1 0zM55.4 323.3c-15 15-23.4 35.4-23.4 56.6l0 42.4-26.6 39.9c-8.5 12.7-6.8 29.6 4 40.4s27.7 12.5 40.4 4l39.9-26.6 42.4 0c21.2 0 41.6-8.4 56.6-23.4l109.4-109.4-45.3-45.3-109.4 109.4c-3 3-7.1 4.7-11.3 4.7l-36.1 0 0-36.1c0-4.2 1.7-8.3 4.7-11.3l109.4-109.4-45.3-45.3-109.4 109.4z"/></svg>',filter:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 64C19.1 64 7.4 71.8 2.4 83.8S.2 109.5 9.4 118.6L192 301.3 192 416c0 8.5 3.4 16.6 9.4 22.6l64 64c9.2 9.2 22.9 11.9 34.9 6.9S320 492.9 320 480l0-178.7 182.6-182.6c9.2-9.2 11.9-22.9 6.9-34.9S492.9 64 480 64L32 64z"/></svg>',forward:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M403.7 107.1C392.1 96 375 92.9 360.3 99.2C345.6 105.5 336 120 336 136L336 272.3L163.7 107.2C152.1 96 135 92.9 120.3 99.2C105.6 105.5 96 120 96 136L96 504C96 520 105.6 534.5 120.3 540.8C135 547.1 152.1 544 163.7 532.9L336 367.7L336 504C336 520 345.6 534.5 360.3 540.8C375 547.1 392.1 544 403.7 532.9L595.7 348.9C603.6 341.4 608 330.9 608 320C608 309.1 603.5 298.7 595.7 291.1L403.7 107.1z"/></svg>',file:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 64C156.7 64 128 92.7 128 128L128 512C128 547.3 156.7 576 192 576L448 576C483.3 576 512 547.3 512 512L512 234.5C512 217.5 505.3 201.2 493.3 189.2L386.7 82.7C374.7 70.7 358.5 64 341.5 64L192 64zM453.5 240L360 240C346.7 240 336 229.3 336 216L336 122.5L453.5 240z"/></svg>',"file-audio":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM389.8 307.7C380.7 301.4 368.3 303.6 362 312.7C355.7 321.8 357.9 334.2 367 340.5C390.9 357.2 406.4 384.8 406.4 416C406.4 447.2 390.8 474.9 367 491.5C357.9 497.8 355.7 510.3 362 519.3C368.3 528.3 380.8 530.6 389.8 524.3C423.9 500.5 446.4 460.8 446.4 416C446.4 371.2 424 331.5 389.8 307.7zM208 376C199.2 376 192 383.2 192 392L192 440C192 448.8 199.2 456 208 456L232 456L259.2 490C262.2 493.8 266.8 496 271.7 496L272 496C280.8 496 288 488.8 288 480L288 352C288 343.2 280.8 336 272 336L271.7 336C266.8 336 262.2 338.2 259.2 342L232 376L208 376zM336 448.2C336 458.9 346.5 466.4 354.9 459.8C367.8 449.5 376 433.7 376 416C376 398.3 367.8 382.5 354.9 372.2C346.5 365.5 336 373.1 336 383.8L336 448.3z"/></svg>',"file-code":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM282.2 359.6C290.8 349.5 289.7 334.4 279.6 325.8C269.5 317.2 254.4 318.3 245.8 328.4L197.8 384.4C190.1 393.4 190.1 406.6 197.8 415.6L245.8 471.6C254.4 481.7 269.6 482.8 279.6 474.2C289.6 465.6 290.8 450.4 282.2 440.4L247.6 400L282.2 359.6zM394.2 328.4C385.6 318.3 370.4 317.2 360.4 325.8C350.4 334.4 349.2 349.6 357.8 359.6L392.4 400L357.8 440.4C349.2 450.5 350.3 465.6 360.4 474.2C370.5 482.8 385.6 481.7 394.2 471.6L442.2 415.6C449.9 406.6 449.9 393.4 442.2 384.4L394.2 328.4z"/></svg>',"file-excel":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM292 330.7C284.6 319.7 269.7 316.7 258.7 324C247.7 331.3 244.7 346.3 252 357.3L291.2 416L252 474.7C244.6 485.7 247.6 500.6 258.7 508C269.8 515.4 284.6 512.4 292 501.3L320 459.3L348 501.3C355.4 512.3 370.3 515.3 381.3 508C392.3 500.7 395.3 485.7 388 474.7L348.8 416L388 357.3C395.4 346.3 392.4 331.4 381.3 324C370.2 316.6 355.4 319.6 348 330.7L320 372.7L292 330.7z"/></svg>',"file-image":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM256 320C256 302.3 241.7 288 224 288C206.3 288 192 302.3 192 320C192 337.7 206.3 352 224 352C241.7 352 256 337.7 256 320zM220.6 512L419.4 512C435.2 512 448 499.2 448 483.4C448 476.1 445.2 469 440.1 463.7L343.3 361.9C337.3 355.6 328.9 352 320.1 352L319.8 352C311 352 302.7 355.6 296.6 361.9L199.9 463.7C194.8 469 192 476.1 192 483.4C192 499.2 204.8 512 220.6 512z"/></svg>',"file-pdf":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 64C92.7 64 64 92.7 64 128L64 512C64 547.3 92.7 576 128 576L208 576L208 464C208 428.7 236.7 400 272 400L448 400L448 234.5C448 217.5 441.3 201.2 429.3 189.2L322.7 82.7C310.7 70.7 294.5 64 277.5 64L128 64zM389.5 240L296 240C282.7 240 272 229.3 272 216L272 122.5L389.5 240zM272 444C261 444 252 453 252 464L252 592C252 603 261 612 272 612C283 612 292 603 292 592L292 564L304 564C337.1 564 364 537.1 364 504C364 470.9 337.1 444 304 444L272 444zM304 524L292 524L292 484L304 484C315 484 324 493 324 504C324 515 315 524 304 524zM400 444C389 444 380 453 380 464L380 592C380 603 389 612 400 612L432 612C460.7 612 484 588.7 484 560L484 496C484 467.3 460.7 444 432 444L400 444zM420 572L420 484L432 484C438.6 484 444 489.4 444 496L444 560C444 566.6 438.6 572 432 572L420 572zM508 464L508 592C508 603 517 612 528 612C539 612 548 603 548 592L548 548L576 548C587 548 596 539 596 528C596 517 587 508 576 508L548 508L548 484L576 484C587 484 596 475 596 464C596 453 587 444 576 444L528 444C517 444 508 453 508 464z"/></svg>',"file-powerpoint":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM280 320C266.7 320 256 330.7 256 344L256 488C256 501.3 266.7 512 280 512C293.3 512 304 501.3 304 488L304 464L328 464C367.8 464 400 431.8 400 392C400 352.2 367.8 320 328 320L280 320zM328 416L304 416L304 368L328 368C341.3 368 352 378.7 352 392C352 405.3 341.3 416 328 416z"/></svg>',"file-video":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM208 368L208 464C208 481.7 222.3 496 240 496L336 496C353.7 496 368 481.7 368 464L368 440L403 475C406.2 478.2 410.5 480 415 480C424.4 480 432 472.4 432 463L432 368.9C432 359.5 424.4 351.9 415 351.9C410.5 351.9 406.2 353.7 403 356.9L368 391.9L368 367.9C368 350.2 353.7 335.9 336 335.9L240 335.9C222.3 335.9 208 350.2 208 367.9z"/></svg>',"file-word":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM263.4 338.8C260.5 325.9 247.7 317.7 234.8 320.6C221.9 323.5 213.7 336.3 216.6 349.2L248.6 493.2C250.9 503.7 260 511.4 270.8 512C281.6 512.6 291.4 505.9 294.8 495.6L320 419.9L345.2 495.6C348.6 505.8 358.4 512.5 369.2 512C380 511.5 389.1 503.8 391.4 493.2L423.4 349.2C426.3 336.3 418.1 323.4 405.2 320.6C392.3 317.8 379.4 325.9 376.6 338.8L363.4 398.2L342.8 336.4C339.5 326.6 330.4 320 320 320C309.6 320 300.5 326.6 297.2 336.4L276.6 398.2L263.4 338.8z"/></svg>',"file-zipper":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M128 128C128 92.7 156.7 64 192 64L341.5 64C358.5 64 374.8 70.7 386.8 82.7L493.3 189.3C505.3 201.3 512 217.6 512 234.6L512 512C512 547.3 483.3 576 448 576L192 576C156.7 576 128 547.3 128 512L128 128zM336 122.5L336 216C336 229.3 346.7 240 360 240L453.5 240L336 122.5zM192 136C192 149.3 202.7 160 216 160L264 160C277.3 160 288 149.3 288 136C288 122.7 277.3 112 264 112L216 112C202.7 112 192 122.7 192 136zM192 232C192 245.3 202.7 256 216 256L264 256C277.3 256 288 245.3 288 232C288 218.7 277.3 208 264 208L216 208C202.7 208 192 218.7 192 232zM256 304L224 304C206.3 304 192 318.3 192 336L192 384C192 410.5 213.5 432 240 432C266.5 432 288 410.5 288 384L288 336C288 318.3 273.7 304 256 304zM240 368C248.8 368 256 375.2 256 384C256 392.8 248.8 400 240 400C231.2 400 224 392.8 224 384C224 375.2 231.2 368 240 368z"/></svg>',"forward-step":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M21 36.8c12.9-7 28.7-6.3 41 1.8L320 208.1 320 64c0-17.7 14.3-32 32-32s32 14.3 32 32l0 384c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-144.1-258 169.6c-12.3 8.1-28 8.8-41 1.8S0 454.7 0 440L0 72C0 57.3 8.1 43.8 21 36.8z"/></svg>',gauge:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm320 96c0-26.9-16.5-49.9-40-59.3L280 120c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 172.7c-23.5 9.5-40 32.5-40 59.3 0 35.3 28.7 64 64 64s64-28.7 64-64zM144 176a32 32 0 1 0 0-64 32 32 0 1 0 0 64zm-16 80a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64zM400 144a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"/></svg>',gear:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"/></svg>',"grip-vertical":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M128 40c0-22.1-17.9-40-40-40L40 0C17.9 0 0 17.9 0 40L0 88c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zm0 192c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM0 424l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 40c0-22.1-17.9-40-40-40L232 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48zM192 232l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40zM320 424c0-22.1-17.9-40-40-40l-48 0c-22.1 0-40 17.9-40 40l0 48c0 22.1 17.9 40 40 40l48 0c22.1 0 40-17.9 40-40l0-48z"/></svg>',indeterminate:'<svg part="indeterminate-icon" class="icon" viewBox="0 0 16 16"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" stroke-linecap="round"><g stroke="currentColor" stroke-width="2"><g transform="translate(2.285714 6.857143)"><path d="M10.2857143,1.14285714 L1.14285714,1.14285714"/></g></g></g></svg>',"magnifying-glass":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>',minus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"/></svg>',pause:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M48 32C21.5 32 0 53.5 0 80L0 432c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48L48 32zm224 0c-26.5 0-48 21.5-48 48l0 352c0 26.5 21.5 48 48 48l64 0c26.5 0 48-21.5 48-48l0-352c0-26.5-21.5-48-48-48l-64 0z"/></svg>',"picture-in-picture":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M448 32c35.3 0 64 28.7 64 64l0 112-64 0 0-112-384 0 0 320 144 0 0 64-144 0-6.5-.3c-30.1-3.1-54.1-27-57.1-57.1L0 416 0 96C0 62.9 25.2 35.6 57.5 32.3L64 32 448 32zm16 224c26.5 0 48 21.5 48 48l0 128c0 26.5-21.5 48-48 48l-160 0c-26.5 0-48-21.5-48-48l0-128c0-26.5 21.5-48 48-48l160 0z"/></svg>',play:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M91.2 36.9c-12.4-6.8-27.4-6.5-39.6 .7S32 57.9 32 72l0 368c0 14.1 7.5 27.2 19.6 34.4s27.2 7.5 39.6 .7l336-184c12.8-7 20.8-20.5 20.8-35.1s-8-28.1-20.8-35.1l-336-184z"/></svg>',"play-circle":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zM188.3 147.1c-7.6 4.2-12.3 12.3-12.3 20.9l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88c-7.4-4.5-16.7-4.7-24.3-.5z"/></svg>',plus:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128L288 288L128 288C110.3 288 96 302.3 96 320C96 337.7 110.3 352 128 352L288 352L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 352L512 352C529.7 352 544 337.7 544 320C544 302.3 529.7 288 512 288L352 288L352 128z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M309.5-18.9c-4.1-8-12.4-13.1-21.4-13.1s-17.3 5.1-21.4 13.1L193.1 125.3 33.2 150.7c-8.9 1.4-16.3 7.7-19.1 16.3s-.5 18 5.8 24.4l114.4 114.5-25.2 159.9c-1.4 8.9 2.3 17.9 9.6 23.2s16.9 6.1 25 2L288.1 417.6 432.4 491c8 4.1 17.7 3.3 25-2s11-14.2 9.6-23.2L441.7 305.9 556.1 191.4c6.4-6.4 8.6-15.8 5.8-24.4s-10.1-14.9-19.1-16.3L383 125.3 309.5-18.9z"/></svg>',"table-columns":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M0 96C0 60.7 28.7 32 64 32l320 0c35.3 0 64 28.7 64 64l0 320c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96zm64 64l0 256 128 0 0-256-128 0zm320 0l-128 0 0 256 128 0 0-256z"/></svg>',thumbtack:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M32 32C32 14.3 46.3 0 64 0L320 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-29.5 0 10.3 134.1c37.1 21.2 65.8 56.4 78.2 99.7l3.8 13.4c2.8 9.7 .8 20-5.2 28.1S362 352 352 352L32 352c-10 0-19.5-4.7-25.5-12.7s-8-18.4-5.2-28.1L5 297.8c12.4-43.3 41-78.5 78.2-99.7L93.5 64 64 64C46.3 64 32 49.7 32 32zM160 400l64 0 0 112c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-112z"/></svg>',"up-down":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M406.6 502.6l96-96c9.2-9.2 11.9-22.9 6.9-34.9S492.9 352 480 352l-64 0 0-320c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 320-64 0c-12.9 0-24.6 7.8-29.6 19.8s-2.2 25.7 6.9 34.9l96 96c12.5 12.5 32.8 12.5 45.3 0zM150.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-96 96c-9.2 9.2-11.9 22.9-6.9 34.9S19.1 160 32 160l64 0 0 320c0 17.7 14.3 32 32 32s32-14.3 32-32l0-320 64 0c12.9 0 24.6-7.8 29.6-19.8s2.2-25.7-6.9-34.9l-96-96z"/></svg>',upload:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M352 173.3L352 384C352 401.7 337.7 416 320 416C302.3 416 288 401.7 288 384L288 173.3L246.6 214.7C234.1 227.2 213.8 227.2 201.3 214.7C188.8 202.2 188.8 181.9 201.3 169.4L297.3 73.4C309.8 60.9 330.1 60.9 342.6 73.4L438.6 169.4C451.1 181.9 451.1 202.2 438.6 214.7C426.1 227.2 405.8 227.2 393.3 214.7L352 173.3zM320 464C364.2 464 400 428.2 400 384L480 384C515.3 384 544 412.7 544 448L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 448C96 412.7 124.7 384 160 384L240 384C240 428.2 275.8 464 320 464zM464 488C477.3 488 488 477.3 488 464C488 450.7 477.3 440 464 440C450.7 440 440 450.7 440 464C440 477.3 450.7 488 464 488z"/></svg>',user:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M224 248a120 120 0 1 0 0-240 120 120 0 1 0 0 240zm-29.7 56C95.8 304 16 383.8 16 482.3 16 498.7 29.3 512 45.7 512l356.6 0c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3l-59.4 0z"/></svg>',volume:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM441.1 107c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C443.3 170.7 464 210.9 464 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149zm-60.5 74.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-low":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM380.6 181.5c-10.3-8.4-25.4-6.8-33.8 3.5s-6.8 25.4 3.5 33.8C361.1 227.6 368 241 368 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C402.1 312.9 416 286.1 416 256s-13.9-56.9-35.5-74.5z"/></svg>',"volume-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M48 352l48 0 134.1 119.2c6.4 5.7 14.6 8.8 23.1 8.8 19.2 0 34.8-15.6 34.8-34.8l0-378.4c0-19.2-15.6-34.8-34.8-34.8-8.5 0-16.7 3.1-23.1 8.8L96 160 48 160c-26.5 0-48 21.5-48 48l0 96c0 26.5 21.5 48 48 48zM367 175c-9.4 9.4-9.4 24.6 0 33.9l47 47-47 47c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l47-47 47 47c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-47-47 47-47c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-47 47-47-47c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',xmark:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"/></svg>'},regular:{calendar:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M216 64C229.3 64 240 74.7 240 88L240 128L400 128L400 88C400 74.7 410.7 64 424 64C437.3 64 448 74.7 448 88L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 88C192 74.7 202.7 64 216 64zM216 176L160 176C151.2 176 144 183.2 144 192L144 240L496 240L496 192C496 183.2 488.8 176 480 176L216 176zM144 288L144 480C144 488.8 151.2 496 160 496L480 496C488.8 496 496 488.8 496 480L496 288L144 288z"/></svg>',"circle-question":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M464 256a208 208 0 1 0 -416 0 208 208 0 1 0 416 0zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0zm256-80c-17.7 0-32 14.3-32 32 0 13.3-10.7 24-24 24s-24-10.7-24-24c0-44.2 35.8-80 80-80s80 35.8 80 80c0 47.2-36 67.2-56 74.5l0 3.8c0 13.3-10.7 24-24 24s-24-10.7-24-24l0-8.1c0-20.5 14.8-35.2 30.1-40.2 6.4-2.1 13.2-5.5 18.2-10.3 4.3-4.2 7.7-10 7.7-19.6 0-17.7-14.3-32-32-32zM224 368a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',"circle-xmark":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 1 0 0 512zM167 167c-9.4 9.4-9.4 24.6 0 33.9l55 55-55 55c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l55-55 55 55c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-55-55 55-55c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-55 55-55-55c-9.4-9.4-24.6-9.4-33.9 0z"/></svg>',clock:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.2.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M528 320C528 434.9 434.9 528 320 528C205.1 528 112 434.9 112 320C112 205.1 205.1 112 320 112C434.9 112 528 205.1 528 320zM64 320C64 461.4 178.6 576 320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320zM296 184L296 320C296 328 300 335.5 306.7 340L402.7 404C413.7 411.4 428.6 408.4 436 397.3C443.4 386.2 440.4 371.4 429.3 364L344 307.2L344 184C344 170.7 333.3 160 320 160C306.7 160 296 170.7 296 184z"/></svg>',copy:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l133.5 0c4.2 0 8.3 1.7 11.3 4.7l58.5 58.5c3 3 4.7 7.1 4.7 11.3L400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-197.5c0-17-6.7-33.3-18.7-45.3L370.7 18.7C358.7 6.7 342.5 0 325.5 0L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-16-48 0 0 16c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l16 0 0-48-16 0z"/></svg>',eye:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288 80C222.8 80 169.2 109.6 128.1 147.7 89.6 183.5 63 226 49.4 256 63 286 89.6 328.5 128.1 364.3 169.2 402.4 222.8 432 288 432s118.8-29.6 159.9-67.7C486.4 328.5 513 286 526.6 256 513 226 486.4 183.5 447.9 147.7 406.8 109.6 353.2 80 288 80zM95.4 112.6C142.5 68.8 207.2 32 288 32s145.5 36.8 192.6 80.6c46.8 43.5 78.1 95.4 93 131.1 3.3 7.9 3.3 16.7 0 24.6-14.9 35.7-46.2 87.7-93 131.1-47.1 43.7-111.8 80.6-192.6 80.6S142.5 443.2 95.4 399.4c-46.8-43.5-78.1-95.4-93-131.1-3.3-7.9-3.3-16.7 0-24.6 14.9-35.7 46.2-87.7 93-131.1zM288 336c44.2 0 80-35.8 80-80 0-29.6-16.1-55.5-40-69.3-1.4 59.7-49.6 107.9-109.3 109.3 13.8 23.9 39.7 40 69.3 40zm-79.6-88.4c2.5 .3 5 .4 7.6 .4 35.3 0 64-28.7 64-64 0-2.6-.2-5.1-.4-7.6-37.4 3.9-67.2 33.7-71.1 71.1zm45.6-115c10.8-3 22.2-4.5 33.9-4.5 8.8 0 17.5 .9 25.8 2.6 .3 .1 .5 .1 .8 .2 57.9 12.2 101.4 63.7 101.4 125.2 0 70.7-57.3 128-128 128-61.6 0-113-43.5-125.2-101.4-1.8-8.6-2.8-17.5-2.8-26.6 0-11 1.4-21.8 4-32 .2-.7 .3-1.3 .5-1.9 11.9-43.4 46.1-77.6 89.5-89.5z"/></svg>',"eye-slash":'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M41-24.9c-9.4-9.4-24.6-9.4-33.9 0S-2.3-.3 7 9.1l528 528c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-96.4-96.4c2.7-2.4 5.4-4.8 8-7.2 46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6-56.8 0-105.6 18.2-146 44.2L41-24.9zM176.9 111.1c32.1-18.9 69.2-31.1 111.1-31.1 65.2 0 118.8 29.6 159.9 67.7 38.5 35.7 65.1 78.3 78.6 108.3-13.6 30-40.2 72.5-78.6 108.3-3.1 2.8-6.2 5.6-9.4 8.4L393.8 328c14-20.5 22.2-45.3 22.2-72 0-70.7-57.3-128-128-128-26.7 0-51.5 8.2-72 22.2l-39.1-39.1zm182 182l-108-108c11.1-5.8 23.7-9.1 37.1-9.1 44.2 0 80 35.8 80 80 0 13.4-3.3 26-9.1 37.1zM103.4 173.2l-34-34c-32.6 36.8-55 75.8-66.9 104.5-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6 37.3 0 71.2-7.9 101.5-20.6L352.2 422c-20 6.4-41.4 10-64.2 10-65.2 0-118.8-29.6-159.9-67.7-38.5-35.7-65.1-78.3-78.6-108.3 10.4-23.1 28.6-53.6 54-82.8z"/></svg>',star:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><!--! Font Awesome Free 7.0.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc. --><path d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"/></svg>'}},zr={name:"system",resolver:(s,e="classic",t="solid")=>{let a=Ki[t][s]??Ki.regular[s]??Ki.regular["circle-question"];return a?Ir(a):""},mutator:s=>{s.hasAttribute("fill")||s.setAttribute("fill","currentColor")}},sn=zr;var qr="classic",Or=[tn,sn],an=new Set;function nn(s){an.add(s)}function rn(s){an.delete(s)}function Ut(s){return Or.find(e=>e.name===s)}function on(){return qr}var Ur=Object.defineProperty,Vr=Object.getOwnPropertyDescriptor,T=(s,e,t,i)=>{for(var a=i>1?void 0:i?Vr(e,t):e,n=s.length-1,r;n>=0;n--)(r=s[n])&&(a=(i?r(e,t,a):r(a))||a);return i&&a&&Ur(e,t,a),a},je=Symbol(),Vt=Symbol(),Xi,Yi=new Map,D=class extends O{constructor(){super(...arguments),this.svg=null,this.autoWidth=!1,this.swapOpacity=!1,this.label="",this.library="default",this.rotate=0,this.resolveIcon=async(s,e)=>{let t;if(e?.spriteSheet){this.hasUpdated||await this.updateComplete,this.svg=o`<svg part="svg">
        <use part="use" href="${s}"></use>
      </svg>`,await this.updateComplete;let i=this.shadowRoot.querySelector("[part='svg']");return typeof e.mutator=="function"&&e.mutator(i,this),this.svg}try{if(t=await fetch(s,{mode:"cors"}),!t.ok)return t.status===410?je:Vt}catch{return Vt}try{let i=document.createElement("div");i.innerHTML=await t.text();let a=i.firstElementChild;if(a?.tagName?.toLowerCase()!=="svg")return je;Xi||(Xi=new DOMParser);let r=Xi.parseFromString(a.outerHTML,"text/html").body.querySelector("svg");return r?(r.part.add("svg"),document.adoptNode(r)):je}catch{return je}}}connectedCallback(){super.connectedCallback(),nn(this)}firstUpdated(s){super.firstUpdated(s),this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`),this.setIcon()}disconnectedCallback(){super.disconnectedCallback(),rn(this)}async getIconSource(){let s=Ut(this.library),e=this.family||on();if(this.name&&s){let t=this.canvas==="auto"||this.autoWidth,i;try{i=await s.resolver(this.name,e,this.variant,t)}catch{i=void 0}return{url:i,fromLibrary:!0}}return{url:this.src,fromLibrary:!1}}handleLabelChange(){typeof this.label=="string"&&this.label.length>0?(this.setAttribute("role","img"),this.setAttribute("aria-label",this.label),this.removeAttribute("aria-hidden")):(this.removeAttribute("role"),this.removeAttribute("aria-label"),this.setAttribute("aria-hidden","true"))}async setIcon(){let{url:s,fromLibrary:e}=await this.getIconSource(),t=e?Ut(this.library):void 0;if(!s){this.svg=null;return}let i=Yi.get(s);i||(i=this.resolveIcon(s,t),Yi.set(s,i));let a=await i;a===Vt&&Yi.delete(s);let n=await this.getIconSource();if(s===n.url){if(Ya(a)){this.svg=a;return}switch(a){case Vt:case je:this.svg=null,this.dispatchEvent(new qt);break;default:this.svg=a.cloneNode(!0),t?.mutator?.(this.svg,this),this.dispatchEvent(new Ot)}}}willUpdate(s){return this.style||this.setStyleProperty("--rotate-angle",`${this.rotate}deg`),super.willUpdate(s)}updated(s){super.updated(s);let e=Ut(this.library);this.hasAttribute("rotate")&&this.style.setProperty("--rotate-angle",`${this.rotate}deg`);let t=this.shadowRoot?.querySelector("svg");t&&e?.mutator?.(t,this)}render(){return this.hasUpdated?this.svg:o`<svg part="svg" width="16" height="16" viewBox="0 0 16 16"></svg>`}};D.css=Ga;T([Ve()],D.prototype,"svg",2);T([w({reflect:!0})],D.prototype,"name",2);T([w({reflect:!0})],D.prototype,"family",2);T([w({reflect:!0})],D.prototype,"variant",2);T([w({reflect:!0})],D.prototype,"canvas",2);T([w({attribute:"auto-width",type:Boolean,reflect:!0})],D.prototype,"autoWidth",2);T([w({attribute:"swap-opacity",type:Boolean,reflect:!0})],D.prototype,"swapOpacity",2);T([w()],D.prototype,"src",2);T([w()],D.prototype,"label",2);T([w({reflect:!0})],D.prototype,"library",2);T([w({type:Number,reflect:!0})],D.prototype,"rotate",2);T([w({type:String,reflect:!0})],D.prototype,"flip",2);T([w({type:String,reflect:!0})],D.prototype,"animation",2);T([ae("label")],D.prototype,"handleLabelChange",1);T([ae(["family","name","library","variant","src","autoWidth","canvas","swapOpacity"],{waitUntilFirstUpdate:!0})],D.prototype,"setIcon",1);D=T([ie("wa-icon")],D);var ln=k`:host {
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
`;var Nr=Object.defineProperty,Hr=Object.getOwnPropertyDescriptor,Br=(s,e,t,i)=>{for(var a=i>1?void 0:i?Hr(e,t):e,n=s.length-1,r;n>=0;n--)(r=s[n])&&(a=(i?r(e,t,a):r(a))||a);return i&&a&&Nr(e,t,a),a},Ji=class extends O{constructor(){super(...arguments),this.localize=new Ae(this)}render(){return o`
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
    `}};Ji.css=ln;Ji=Br([ie("wa-spinner")],Ji);var cn=k`@layer wa-component {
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
`;var jr=Object.defineProperty,Wr=Object.getOwnPropertyDescriptor,_=(s,e,t,i)=>{for(var a=i>1?void 0:i?Wr(e,t):e,n=s.length-1,r;n>=0;n--)(r=s[n])&&(a=(i?r(e,t,a):r(a))||a);return i&&a&&jr(e,t,a),a},C=class extends N{constructor(){super(...arguments),this.assumeInteractionOn=["click"],this.hasSlotController=new Ce(this,"[default]","start","end"),this.localize=new Ae(this),this.invalid=!1,this.isIconButton=!1,this.title="",this.accessibleLabel="",this.ariaLabel=null,this.variant="neutral",this.appearance="accent",this.size="m",this.withCaret=!1,this.withStart=!1,this.withEnd=!1,this.disabled=!1,this.loading=!1,this.pill=!1,this.type="button",this.iconTag="wa-icon"}static get validators(){return[...super.validators,Ia()]}handleSizeChange(){Ta(this.localName,this.size)}constructLightDOMButton(){let s=document.createElement("button");for(let e of this.attributes)e.name!=="style"&&s.setAttribute(e.name,e.value);return s.type=this.type,s.style.position="absolute !important",s.style.width="0 !important",s.style.height="0 !important",s.style.clipPath="inset(50%) !important",s.style.overflow="hidden !important",s.style.whiteSpace="nowrap !important",this.name&&(s.name=this.name),s.value=this.value||"",s}handleClick(s){if(this.disabled||this.loading){s.preventDefault(),s.stopImmediatePropagation();return}if(this.type!=="submit"&&this.type!=="reset"||!this.getForm())return;let t=this.constructLightDOMButton();this.parentElement?.append(t),t.click(),t.remove()}handleInvalid(){this.dispatchEvent(new xe)}handleLabelSlotChange(){let s=this.labelSlot.assignedNodes({flatten:!0}),e=!1,t=!1,i=!1,a=!1,n=this.iconTag==="wa-icon";[...s].forEach(r=>{if(r.nodeType===Node.ELEMENT_NODE){let c=r;r.localName===this.iconTag&&(t=!0,e||(e=r.hasAttribute(n?"label":"aria-label"))),c.localName==="wa-icon"?(t=!0,e||(e=c.label!==void 0)):a=!0}else r.nodeType===Node.TEXT_NODE&&(r.textContent?.trim()||"").length>0&&(i=!0)}),this.isIconButton=t&&!i&&!a,this.customStates.set("icon-button",this.isIconButton),this.isIconButton&&!e&&!this.accessibleLabel&&!this.ariaLabel&&console.warn(`Icon buttons must have a label for screen readers. Add <${this.iconTag} ${n?"label":"aria-label"}="..."> to remove this warning.`,this)}isButton(){return!this.href}isLink(){return!!this.href}handleDisabledChange(){this.customStates.set("disabled",this.disabled),this.updateValidity()}handleHrefChange(){this.customStates.set("link",this.isLink())}handleLoadingChange(){this.customStates.set("loading",this.loading)}setValue(...s){}click(){this.button.click()}focus(s){this.button.focus(s)}blur(){this.button.blur()}render(){let s=this.isLink(),e=s?Ui`a`:Ui`button`;return Dt`
      <${e}
        part="base button"
        class=${Ne({button:!0,caret:this.withCaret,disabled:this.disabled,loading:this.loading,rtl:this.localize.dir()==="rtl","has-label":this.hasSlotController.test("[default]"),"has-start":this.hasSlotController.test("start","withStart"),"has-end":this.hasSlotController.test("end","withEnd"),"is-icon-button":this.isIconButton})}
        ?disabled=${V(s?void 0:this.disabled)}
        type=${V(s?void 0:this.type)}
        title=${this.title}
        name=${V(s?void 0:this.name)}
        value=${V(s?void 0:this.value)}
        href=${V(s?this.href:void 0)}
        target=${V(s?this.target:void 0)}
        download=${V(s?this.download:void 0)}
        rel=${V(s&&this.rel?this.rel:void 0)}
        role=${V(s?void 0:"button")}
        aria-disabled=${V(s&&this.disabled?"true":void 0)}
        aria-label=${V(this.accessibleLabel||this.ariaLabel||void 0)}
        aria-busy=${this.loading?"true":"false"}
        tabindex=${this.disabled?"-1":"0"}
        @invalid=${this.isButton()?this.handleInvalid:null}
        @click=${this.handleClick}
      >
        <slot name="start" part="start" class="start"></slot>
        <slot part="label" class="label" @slotchange=${this.handleLabelSlotChange}></slot>
        <slot name="end" part="end" class="end"></slot>
        ${this.withCaret?Dt`
                <wa-icon part="caret" class="caret" library="system" name="chevron-down" variant="solid"></wa-icon>
              `:""}
        ${this.loading?Dt`<wa-spinner part="spinner"></wa-spinner>`:""}
      </${e}>
    `}};C.shadowRootOptions={...N.shadowRootOptions,delegatesFocus:!0};C.css=[cn,Na,Mt];_([Oi(".button")],C.prototype,"button",2);_([Oi("slot:not([name])")],C.prototype,"labelSlot",2);_([Ve()],C.prototype,"invalid",2);_([Ve()],C.prototype,"isIconButton",2);_([w()],C.prototype,"title",2);_([w({attribute:"accessible-label"})],C.prototype,"accessibleLabel",2);_([w({attribute:"aria-label"})],C.prototype,"ariaLabel",2);_([w({reflect:!0})],C.prototype,"variant",2);_([w({reflect:!0})],C.prototype,"appearance",2);_([w({reflect:!0})],C.prototype,"size",2);_([ae("size")],C.prototype,"handleSizeChange",1);_([w({attribute:"with-caret",type:Boolean,reflect:!0})],C.prototype,"withCaret",2);_([w({attribute:"with-start",type:Boolean})],C.prototype,"withStart",2);_([w({attribute:"with-end",type:Boolean})],C.prototype,"withEnd",2);_([w({type:Boolean})],C.prototype,"disabled",2);_([w({type:Boolean,reflect:!0})],C.prototype,"loading",2);_([w({type:Boolean,reflect:!0})],C.prototype,"pill",2);_([w()],C.prototype,"type",2);_([w({reflect:!0})],C.prototype,"name",2);_([w({reflect:!0})],C.prototype,"value",2);_([w({reflect:!0})],C.prototype,"href",2);_([w()],C.prototype,"target",2);_([w()],C.prototype,"rel",2);_([w()],C.prototype,"download",2);_([w({attribute:"formaction"})],C.prototype,"formAction",2);_([w({attribute:"formenctype"})],C.prototype,"formEnctype",2);_([w({attribute:"formmethod"})],C.prototype,"formMethod",2);_([w({attribute:"formnovalidate",type:Boolean})],C.prototype,"formNoValidate",2);_([w({attribute:"formtarget"})],C.prototype,"formTarget",2);_([w()],C.prototype,"iconTag",2);_([ae("disabled",{waitUntilFirstUpdate:!0})],C.prototype,"handleDisabledChange",1);_([ae("href")],C.prototype,"handleHrefChange",1);_([ae("loading",{waitUntilFirstUpdate:!0})],C.prototype,"handleLoadingChange",1);C=_([ie("wa-button")],C);C.disableWarning?.("change-in-update");var Gi=class extends C{constructor(){super(...arguments);this.appearance="outlined";this.expanded=void 0;this.pressed=void 0;this.busy=!1}static{this.properties={expanded:{type:Boolean,reflect:!0},pressed:{type:Boolean,reflect:!0},busy:{type:Boolean,reflect:!0}}}updated(t){super.updated(t),this.expanded===void 0?this.button.removeAttribute("aria-expanded"):this.button.setAttribute("aria-expanded",String(this.expanded)),this.pressed===void 0?this.button.removeAttribute("aria-pressed"):this.button.setAttribute("aria-pressed",String(this.pressed)),this.busy?this.button.setAttribute("aria-busy","true"):this.button.removeAttribute("aria-busy")}render(){return o`
      ${super.render()}
      ${this.busy?o`<svg class="busy-outline" aria-hidden="true">
              <rect pathLength="100"></rect>
            </svg>`:d}
    `}static get styles(){return[C.styles,k`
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
      `]}};customElements.define("axis-button",Gi);var Zi=class extends HTMLElement{constructor(){super(...arguments);this.confirms="";this.root=null;this.cancelOnEscape=t=>{let i=this.querySelector("[data-cancel]");t.key!=="Escape"||!i||i.hasAttribute("disabled")||(t.preventDefault(),t.stopPropagation(),i.click())}}connectedCallback(){this.root=this.getRootNode(),this.addEventListener("keydown",this.cancelOnEscape),this.focus()}disconnectedCallback(){this.removeEventListener("keydown",this.cancelOnEscape);let{root:t,confirms:i}=this;requestAnimationFrame(()=>{!t||t.activeElement||t.querySelector(`[data-confirms="${CSS.escape(i)}"]`)?.focus()})}};customElements.define("axis-confirmation",Zi);function U(s){let e=s.details??d,t=`${s.id.replaceAll(/\W+/g,"-")}-details`;return o`<axis-confirmation
    class="group"
    role="group"
    tabindex="-1"
    aria-label=${s.question}
    aria-describedby=${e===d?d:t}
    .confirms=${s.id}
  >
    <p>${s.question}</p>
    ${e===d?d:o`<div class="stack" id=${t}>${e}</div>`}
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
  </axis-confirmation>`}function L(s,e){return e?o`<p class=${s} role=${s==="error"?"alert":"status"}>
    ${e}
  </p>`:d}function We(s){return s.error?o`${L("error",s.error)}
    <div class="actions">
      <axis-button ?disabled=${s.disabled} @click=${s.onRetry}
        >${s.retry}</axis-button
      >
    </div>`:d}function dn(s){if(s==null||s==="")return"";let e=new Date(s);return Number.isNaN(e.getTime())?String(s):e.toLocaleString()}function P(...s){return s.filter(Boolean).join(" \xB7 ")}function X(s){return s==="present_unverified"?"present, not verified":s==="not_detected"?"not detected":"unknown"}function pn(s){return s.charAt(0).toUpperCase()+s.slice(1)}function Ke(s){if(!s||typeof s!="object"||!("status"in s)||!("versions"in s)||!Array.isArray(s.versions)||!s.versions.every(t=>typeof t=="string")||!s.status||typeof s.status!="object")return!1;let e=s.status;return typeof e.active_firmware_version=="string"&&(e.active_firmware_part===null||typeof e.active_firmware_part=="string")&&["inactive_firmware_version","pending_commit","last_upgrade_at"].every(t=>e[t]===null||typeof e[t]=="string")&&(e.is_committed===null||typeof e.is_committed=="boolean")&&(e.time_to_rollback===null||typeof e.time_to_rollback=="number")}var Nt=class{constructor(e){this.context=e;this.firmwareActionRequest=new x;this.start=async(e,t)=>{let i="firmware_management",{host:a}=this.context;if(await a.showView(e,"Interfaces"),a.state.selected!==e||a.state.deviceView!=="Interfaces")return;await this.context.show(e,i,!0);let{state:n,views:r}=this.context,c=r.data(e).interfaceResults?.get(i);a.state.selected!==e||!n.detailsOpen||n.selected!==i||r.resultStatus(e,i)!=="fresh"||!Ke(c)||(t==="upgrade"?c.status.is_committed!==!1&&this.openUpgrade():c.status.active_firmware_part===null?this.context.update({firmwareMessage:"Factory default needs the firmware management API, which this device does not offer.",firmwareFailed:!0}):this.context.update({firmwareConfirm:t,firmwareMessage:""}))};this.openUpgrade=()=>{this.context.update({firmwareUpgradeOpen:!0,firmwareConfirm:null,firmwareMessage:"",firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDowngrade:!1,firmwareOptionsOpen:!1,firmwareDragging:!1})};this.chooseImage=e=>{if(this.context.state.firmwarePending)return;let t=e.comparison==="older";this.context.update({firmwareImage:e.image,firmwareFile:null,firmwareFileError:"",firmwareDowngrade:t,...t?{firmwareMode:"hard"}:this.context.state.firmwareDowngrade?{firmwareMode:"none"}:{}})};this.closeUpgrade=()=>{this.context.state.firmwarePending||(this.context.update({firmwareUpgradeOpen:!1,firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareDragging:!1}),this.context.host.updateComplete().then(()=>this.context.host.root().querySelector(".firmware-upgrade-trigger")?.focus()))};this.write=async e=>{let t=this.context.state.firmwareConfirm,i=this.context.views.data(e).interfaceResults?.get("firmware_management");if(!t||this.context.state.firmwarePending||!Ke(i)||t==="upgrade"&&i.status.is_committed===!1||this.context.views.resultStatus(e,"firmware_management")!=="fresh")return;let a={active_firmware_version:i.status.active_firmware_version,active_firmware_part:i.status.active_firmware_part,inactive_firmware_version:i.status.inactive_firmware_version,is_committed:i.status.is_committed,pending_commit:i.status.pending_commit,last_upgrade_at:i.status.last_upgrade_at},n=this.context.state.firmwareFile,r=this.context.state.firmwareImage,c=this.firmwareActionRequest.watch();if(t==="upgrade"&&(!r&&(!n||!n.name.toLowerCase().endsWith(".bin")||!n.size||n.size>1024*1024*1024)||!/^(default|never|[0-9]+)$/.test(this.context.state.firmwareRollback))){this.context.update({firmwareFileError:"Choose a non-empty .bin file up to 1 GiB and a valid rollback value."});return}this.context.update({firmwarePending:!0,firmwareMessage:""});try{if(t==="upgrade"&&(n||r)){let l={previous:a,factory_default_mode:this.context.state.firmwareMode,auto_commit:this.context.state.firmwareCommit,auto_rollback:this.context.state.firmwareRollback};r?await this.context.connection.upgradeCatalogFirmware(e,r,l):n&&await this.context.connection.upgradeFirmware(e,n,l)}else t!=="upgrade"&&await ta(this.context.connection,e,t,a,this.context.state.firmwareMode==="hard"?"hard":"soft");c()&&this.context.update({firmwareMessage:"Firmware operation requested. Check the device status after it reconnects.",firmwareFailed:!1})}catch(l){c()&&this.context.update({firmwareMessage:l.message,firmwareFailed:!0})}finally{this.context.host.invalidate(e,!0),this.context.views.invalidateResult(e,"firmware_management"),this.context.update({firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwarePending:!1,firmwareUpgradeOpen:!1,firmwareDragging:!1}),await this.context.read(e,"firmware_management"),t==="upgrade"&&this.context.host.updateComplete().then(()=>this.context.host.root().querySelector(".firmware-upgrade-trigger")?.focus())}}}discard(){return this.firmwareActionRequest.cancel(),{firmwareConfirm:null,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMessage:""}}selectFile(e){if(!e||e.length===0||this.context.state.firmwarePending)return;let t=e[0];if(e.length!==1||!t.name.toLowerCase().endsWith(".bin")||t.size===0||t.size>1024*1024*1024){this.context.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Choose one non-empty .bin file up to 1024 MB (1 GiB)."});return}this.context.update({firmwareFile:t,firmwareImage:null,firmwareFileError:"",firmwareDowngrade:!1,...this.context.state.firmwareDowngrade?{firmwareMode:"none"}:{}})}};function Qi(s){if(!s||typeof s!="object"||!("0"in s))return null;let e=s[0];return!e||typeof e!="object"||!("enabled"in e)||!("friendly_name"in e)||typeof e.enabled!="boolean"||typeof e.friendly_name!="string"?null:{enabled:e.enabled,friendly_name:e.friendly_name}}var Ht=class{constructor(e){this.context=e;this.mdnsScanRequest=new x;this.cancel=()=>{let e=this.context.state.mdnsEdit,t=e&&e.values.enabled!==e.previous.enabled?"enabled":"friendly_name";this.context.update({mdnsEdit:null,mdnsMessage:""}),this.context.host.updateComplete().then(()=>this.context.host.root().querySelector(`[data-mdns-field="${t}"]`)?.focus())}}discard(){return this.mdnsScanRequest.cancel(),{mdnsEdit:null,mdnsMessage:"",mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null}}change(e,t,i){let a=this.context.state.mdnsEdit?.serial===e?this.context.state.mdnsEdit:null,n=a?.previous??{...t},r={...a?.values??n,[i.field]:i.value};this.context.update({mdnsEdit:r.enabled===n.enabled&&r.friendly_name===n.friendly_name?null:{serial:e,previous:n,values:r,conflict:!1},mdnsMessage:""})}async save(e){let t=this.context.state.mdnsEdit,i="device_configuration.mdnssd";if(!(!t||t.conflict||t.values[e]===t.previous[e]||this.context.state.mdnsPending)){if(this.context.views.resultStatus(t.serial,i)!=="fresh"){this.context.update({mdnsMessage:"Refresh mDNS-SD settings before saving.",mdnsFailed:!0});return}this.context.update({mdnsPending:!0,mdnsMessage:""});try{await sa(this.context.connection,t.serial,e,t.previous,t.values[e]),this.context.state.mdnsEdit===t&&this.context.update({mdnsMessage:"mDNS-SD change accepted.",mdnsFailed:!1})}catch(a){this.context.state.mdnsEdit===t&&this.context.update({mdnsMessage:a.message,mdnsFailed:!0})}finally{if(this.context.views.invalidateResult(t.serial,i),await this.context.read(t.serial,i),this.context.state.mdnsEdit===t){let a=e==="enabled"?"friendly_name":"enabled",n=t.values[a]!==t.previous[a],r=Qi(this.context.views.data(t.serial).interfaceResults?.get(i));n?r&&this.context.views.resultStatus(t.serial,i)==="fresh"&&r[a]===t.previous[a]?this.context.update({mdnsEdit:{serial:t.serial,previous:{...r},values:{...r,[a]:t.values[a]},conflict:!1}}):this.context.update({mdnsEdit:{...t,values:r?{...r,[a]:t.values[a]}:t.values,conflict:!0},mdnsMessage:`${this.context.state.mdnsFailed?`${this.context.state.mdnsMessage} `:""}Another unsaved change needs review. Discard it and review the current settings before editing again.`,mdnsFailed:!0}):this.context.update({mdnsEdit:null})}this.context.update({mdnsPending:!1})}}}async scan(e){let t=Number(this.context.state.mdnsScanSeconds);if(this.context.state.mdnsScanPending||!this.context.state.mdnsScanConfirming||!/^\d+$/.test(this.context.state.mdnsScanSeconds)||!Number.isInteger(t)||t<1||t>15)return;let i=this.context.state.mdnsScanServices.split(",").map(n=>n.trim()).filter(Boolean),a=this.mdnsScanRequest.start();this.context.update({mdnsScanPending:!0,mdnsScanSerial:e,mdnsScanConfirming:!1,mdnsScanError:"",mdnsScanResults:null});try{let n=await Js(this.context.connection,e,i,t);a()&&this.context.update({mdnsScanResults:n})}catch(n){a()&&this.context.update({mdnsScanError:n.message})}finally{this.context.update({mdnsScanPending:!1,mdnsScanSerial:null})}}};function Xe(s){return String(Number(s.toFixed(2)))}var Bt=class{constructor(e){this.context=e}discard(){return{pirEdit:null,pirMessage:""}}edit(e,t,i){this.context.update({pirEdit:{serial:e,id:t,previous:i,value:Xe(i)},pirMessage:""}),this.context.host.updateComplete().then(()=>this.context.host.root().querySelector("[data-pir-slider]")?.focus())}cancel(){let e=this.context.state.pirEdit?.id;this.context.update({pirEdit:null,pirMessage:""}),R(this.context.host.updateComplete(),()=>this.context.host.root(),{selector:"[data-pir-edit]",attribute:"data-pir-edit",value:e})}change(e,t=!1){let i=this.context.state.pirEdit;i&&this.context.update({pirEdit:{...i,value:e},pirMessage:t?"Sensitivity rounded to two decimal places.":"",pirFailed:!1})}async save(){let e=this.context.state.pirEdit;if(!e||this.context.state.pirPending)return;let t=Number(e.value);if(!e.value.trim()||!Number.isFinite(t)||t<0||t>1){this.context.update({pirMessage:"Enter a sensitivity from 0 to 1.",pirFailed:!0});return}if(this.context.views.resultStatus(e.serial,"pir_sensor_configuration")!=="fresh"){this.context.update({pirMessage:"Refresh the sensor before saving.",pirFailed:!0});return}this.context.update({pirPending:!0,pirMessage:""});try{await ia(this.context.connection,e.serial,Number(e.id),e.previous,t),this.context.state.pirEdit===e&&this.context.update({pirEdit:null,pirMessage:"Sensitivity change accepted. The device may round the value.",pirFailed:!1})}catch(i){this.context.state.pirEdit===e&&this.context.update({pirEdit:null,pirMessage:i.message,pirFailed:!0})}finally{this.context.views.invalidateResult(e.serial,"pir_sensor_configuration"),await this.context.read(e.serial,"pir_sensor_configuration"),this.context.update({pirPending:!1})}}};var es="siren_and_light",is={pattern:"",intensity:"",duration:"",priority:""},j=s=>!!s&&typeof s=="object"&&!Array.isArray(s),Ye=s=>typeof s=="number"&&Number.isFinite(s)?s:null,Kr=s=>Array.isArray(s)?s.filter(e=>Ye(e)!==null):[];function ts(s){return j(s)?{possible:Kr(s.possible),default:Ye(s.default)}:{possible:[],default:null}}function un(s){if(!j(s)||!j(s.capabilities)||!j(s.profiles)||!Array.isArray(s.status))return null;let{capabilities:e}=s,t=String(e.poe_class??""),i=j(e.patterns)?e.patterns:{},a=(Array.isArray(i.siren)?i.siren:[]).filter(j).filter(c=>typeof c.name=="string").map(c=>{let l=j(c.intensity)?ts(c.intensity[t]):ts(null),p=ts(c.priority);return{name:c.name,intensities:l.possible,defaultIntensity:l.default,priorities:p.possible,defaultPriority:p.default}}),n=Object.entries(s.profiles).filter(([,c])=>j(c)).map(([c,l])=>{let p=l;return{name:c,description:typeof p.description=="string"?p.description:"",functions:j(p.signals)?Object.keys(p.signals):[]}}),r=s.status.filter(j).flatMap(c=>{let l=j(c.signal)?c.signal:{};return typeof c.function!="string"||typeof c.id!="number"&&typeof c.id!="string"||typeof l.pattern!="string"?[]:[{function:c.function,id:c.id,pattern:l.pattern,intensity:Ye(l.intensity),priority:Ye(l.priority),durationLeft:Ye(c.duration_left),profile:typeof c.profile=="string"?c.profile:null}]});return{patterns:a,profiles:n,status:r}}function Xr(s){return s.pattern?s.duration.trim()&&!/^\d+$/.test(s.duration.trim())?"Enter the duration as whole seconds, or leave it empty.":{pattern:s.pattern,...s.intensity?{intensity:Number(s.intensity)}:{},...s.duration.trim()?{duration:Number(s.duration.trim())}:{},...s.priority?{priority:Number(s.priority)}:{}}:"Choose a pattern."}var jt=class{constructor(e){this.context=e;this.start=e=>{let t=Xr(this.context.state.sirenDraft);return typeof t=="string"?(this.context.update({sirenMessage:t,sirenFailed:!0}),Promise.resolve()):this.write(e,"Started",()=>Ri(this.context.connection,e,t))};this.startProfile=(e,t)=>this.write(e,`Started profile ${t}`,()=>Ri(this.context.connection,e,{profile:t}));this.stop=(e,t,i)=>this.write(e,i,()=>Gs(this.context.connection,e,t))}discard(){return{sirenDraft:is,sirenMessage:"",sirenFailed:!1}}change(e,t){let i={...this.context.state.sirenDraft,[e]:t};e==="pattern"&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenDraft:i,sirenMessage:"",sirenFailed:!1})}async write(e,t,i){if(!this.context.state.sirenPending){if(this.context.views.resultStatus(e,es)!=="fresh"){this.context.update({sirenMessage:"Refresh the status before starting or stopping.",sirenFailed:!0});return}this.context.update({sirenPending:!0,sirenMessage:""});try{await i(),this.context.update({sirenMessage:`${t}.`,sirenFailed:!1})}catch(a){this.context.update({sirenMessage:a.message,sirenFailed:!0})}finally{this.context.views.invalidateResult(e,es),await this.context.read(e,es),this.context.update({sirenPending:!1})}}}};var ss="device_configuration.siren_and_light",Kt={name:"",description:"",resumeOnStartup:!1},Je={profile:"",function:"",pattern:"",intensity:"",priority:""},as={function:"",pattern:"",intensity:"",priority:"",duration:""},W=s=>!!s&&typeof s=="object"&&!Array.isArray(s),re=s=>typeof s=="number"&&Number.isFinite(s)?s:null,hn=s=>Array.isArray(s)?s.filter(e=>re(e)!==null):[],te=s=>typeof s=="string"?s:null,Wt=s=>W(s)?Object.values(s).filter(W):[];function Yr(s,e){let t=e&&Array.isArray(s.intensities_limited);return{name:s.name,intensities:hn(t?s.intensities_limited:s.intensities),defaultIntensity:re(t?s.default_intensity_limited:s.default_intensity),priorities:hn(s.priorities),defaultPriority:re(s.default_priority)}}function Jr(s){let e=te(s.id),t=te(s.pattern);return e===null||t===null?[]:[{id:e,pattern:t,beamShape:te(s.beam_shape),intensity:re(s.intensity),priority:re(s.priority),durationLeft:re(s.duration_left),profile:te(s.profile)}]}function fn(s){let e=W(s)?s[0]:null;if(!W(e)||!W(e.functions)||!W(e.profiles))return null;let t=Wt(e.functions).filter(n=>typeof n.name=="string").map(n=>{let r=![void 0,null,"FULL"].includes(n.power_mode),c=W(n.beam_shape)?n.beam_shape:null;return{name:n.name,functionClass:te(n.function_class)??"",limitedPower:r,healthCheck:n.health_check_supported===!0,beamShape:c?{current:te(c.default),shapes:Array.isArray(c.shapes)?c.shapes.filter(l=>typeof l=="string"):[]}:null,patterns:Wt(n.patterns).filter(l=>typeof l.name=="string").map(l=>Yr(l,r)),tasks:Wt(n.tasks).flatMap(Jr)}}),i=Wt(e.profiles).filter(n=>typeof n.name=="string").map(n=>({name:n.name,description:te(n.description)??"",functions:Object.entries(W(n.functions)?n.functions:{}).map(([r,c])=>{let l=W(c)?c:{};return{function:r,pattern:te(l.pattern)??"",intensity:re(l.intensity),priority:re(l.priority),beamShape:te(l.beam_shape_override)}}),resumeOnStartup:n.resume_on_startup===!0})),a=W(e.maintenance_mode)?e.maintenance_mode:{};return{functions:t,profiles:i,maintenance:{supported:a.supported===!0,running:a.running===!0}}}function Gr(s){if(!s.function||!s.pattern)return"Choose a function and pattern.";let e=s.duration.trim();if(e&&!/^[1-9]\d*$/.test(e))return"Enter the duration as whole seconds, or leave it empty.";let t={...s.intensity?{intensity:Number(s.intensity)}:{},...s.priority?{priority:Number(s.priority)}:{},...e?{duration:{unit:"SECONDS",value:Number(e)}}:{}};return{action:"start-pattern",function:s.function,pattern:s.pattern,...Object.keys(t).length?{settings:t}:{}}}function Zr(s){let e=s.name.trim();if(!e)return"Enter a profile name.";let t=s.description.trim();return{action:"add-profile",profile:e,...t?{description:t}:{},resume_on_startup:s.resumeOnStartup}}function Qr(s){if(!s.function||!s.pattern)return"Choose a function and pattern.";let e={...s.intensity?{intensity:Number(s.intensity)}:{},...s.priority?{priority:Number(s.priority)}:{}};return{action:"add-profile-function",profile:s.profile,function:s.function,pattern:s.pattern,...Object.keys(e).length?{settings:e}:{}}}function eo(s,e){return W(e)&&"healthy"in e?e.healthy?`${s}: healthy.`:`${s}: the function reports a problem.`:`${s}.`}var Xt=class{constructor(e){this.context=e;this.addProfile=async e=>{let t=this.context.state.sirenConfigProfileDraft,i=Zr(t);if(typeof i=="string"){this.context.update({sirenConfigMessage:i,sirenConfigFailed:!0});return}await this.send(e,i,`Added profile ${t.name.trim()}`),this.context.state.sirenConfigFailed||this.context.update({sirenConfigProfileDraft:Kt})};this.addProfileFunction=async e=>{let t=this.context.state.sirenConfigFunctionDraft,i=Qr(t);if(typeof i=="string"){this.context.update({sirenConfigMessage:i,sirenConfigFailed:!0});return}await this.send(e,i,`Added ${t.function} to profile ${t.profile}`),this.context.state.sirenConfigFailed||this.context.update({sirenConfigFunctionDraft:Je})};this.start=e=>{let t=Gr(this.context.state.sirenConfigDraft);return typeof t=="string"?(this.context.update({sirenConfigMessage:t,sirenConfigFailed:!0}),Promise.resolve()):this.send(e,t,"Started")};this.send=async(e,t,i)=>{if(!this.context.state.sirenConfigPending){if(this.context.views.resultStatus(e,ss)!=="fresh"){this.context.update({sirenConfigMessage:"Refresh the configuration before changing it.",sirenConfigFailed:!0});return}this.context.update({sirenConfigPending:!0,sirenConfigMessage:""});try{let a=await Zs(this.context.connection,e,t);this.context.update({sirenConfigMessage:eo(i,a),sirenConfigFailed:!1})}catch(a){this.context.update({sirenConfigMessage:a.message,sirenConfigFailed:!0})}finally{this.context.views.invalidateResult(e,ss),await this.context.read(e,ss),this.context.update({sirenConfigPending:!1,sirenConfigSetting:null,sirenConfigRemoving:null})}}}}discard(){return{sirenConfigDraft:as,sirenConfigSetting:null,sirenConfigProfileDraft:Kt,sirenConfigFunctionDraft:Je,sirenConfigRemoving:null,sirenConfigMessage:"",sirenConfigFailed:!1}}change(e,t){let i={...this.context.state.sirenConfigDraft,[e]:t};e==="function"&&Object.assign(i,{pattern:""}),(e==="function"||e==="pattern")&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenConfigDraft:i,sirenConfigMessage:"",sirenConfigFailed:!1})}edit(e,t){this.context.update({sirenConfigSetting:{key:e,value:t},sirenConfigMessage:"",sirenConfigFailed:!1})}value(e,t){let i=this.context.state.sirenConfigSetting;return i?.key===e?i.value:t}changeProfile(e,t){this.context.update({sirenConfigProfileDraft:{...this.context.state.sirenConfigProfileDraft,[e]:t},sirenConfigMessage:"",sirenConfigFailed:!1})}openFunctionForm(e){this.context.update({sirenConfigFunctionDraft:{...Je,profile:e},sirenConfigMessage:"",sirenConfigFailed:!1})}changeFunction(e,t){let i={...this.context.state.sirenConfigFunctionDraft,[e]:t};e==="function"&&Object.assign(i,{pattern:""}),(e==="function"||e==="pattern")&&Object.assign(i,{intensity:"",priority:""}),this.context.update({sirenConfigFunctionDraft:i,sirenConfigMessage:"",sirenConfigFailed:!1})}confirmRemove(e){this.context.update({sirenConfigRemoving:e,sirenConfigMessage:"",sirenConfigFailed:!1})}};var Ge=[{key:"direction",label:"Direction",options:["input","output"]},{key:"usage",label:"Usage"},{key:"input_name",label:"Input name"},{key:"input_trigger",label:"Input trigger condition",options:["open","closed"]},{key:"output_name",label:"Output name"},{key:"output_active",label:"Active output condition",options:["open","closed"]},{key:"output_button",label:"Output button",options:["none","pulse","actinact"]},{key:"output_delay_time",label:"Output delay (seconds)",integer:!0},{key:"output_mode",label:"Output mode",options:["monostable","bistable"]},{key:"output_pulse_time",label:"Output pulse time",integer:!0}],ns=[{key:"name",label:"Name"},{key:"usage",label:"Usage"},{key:"direction",label:"Direction",options:["input","output"]},{key:"normal_state",label:"Normal circuit state",options:["open","closed"]}];function Jt(s){return Object.fromEntries(Object.entries(s.values).filter(([e,t])=>t!==s.previous[e]))}function rs(s){return Object.entries(Jt(s)).every(([e,t])=>{let i=(s.managedPrevious?ns:Ge).find(a=>a.key===e);return!!i&&Object.hasOwn(s.previous,e)&&(s.configurable||e!=="direction"&&(s.managedPrevious||e!=="usage"))&&(!i.options||i.options.includes(t))&&(!("integer"in i)||!i.integer||/^-?\d+$/.test(t))})}var Yt=class{constructor(e){this.context=e;this.portActionRequest=new x}discard(){return this.portActionRequest.cancel(),{portEdit:null,portMessage:""}}edit(e,t,i,a,n){this.context.update({portEdit:{serial:e,id:t,configurable:i,previous:{...a},values:{...a},managedPrevious:n},portMessage:""}),this.context.host.updateComplete().then(()=>this.context.host.root().querySelector("[data-port-field]")?.focus())}cancel(){let e=this.context.state.portEdit?.id;this.context.update({portEdit:null,portMessage:""}),R(this.context.host.updateComplete(),()=>this.context.host.root(),{selector:"[data-port-edit]",attribute:"data-port-edit",value:e})}change(e,t){let i=this.context.state.portEdit;i&&this.context.update({portEdit:{...i,values:{...i.values,[e]:t}},portMessage:"",portFailed:!1})}async save(){let e=this.context.state.portEdit;if(!e||this.context.state.portPending)return;let t=Jt(e);if(!Object.keys(t).length||!rs(e)){this.context.update({portMessage:"Enter valid port settings.",portFailed:!0});return}let i=e.managedPrevious?"io_port_management":"port_cgi";if(this.context.views.resultStatus(e.serial,i)!=="fresh"){this.context.update({portMessage:"Refresh the port before saving.",portFailed:!0});return}this.context.update({portPending:!0,portMessage:""});try{e.managedPrevious?await Fi(this.context.connection,e.serial,e.id,e.managedPrevious,t):await aa(this.context.connection,e.serial,e.id,e.previous,e.configurable,t),this.context.state.portEdit===e&&this.context.update({portEdit:null,portMessage:"Port configuration change accepted.",portFailed:!1})}catch(a){this.context.state.portEdit===e&&this.context.update({portEdit:null,portMessage:a.message,portFailed:!0})}finally{this.context.views.invalidateResult(e.serial,i),await this.context.read(e.serial,i),this.context.update({portPending:!1})}}async toggle(e,t,i){if(this.context.state.portPending||this.context.state.portEdit||this.context.views.resultStatus(e,"port_cgi")!=="fresh"||this.context.views.data(e).portStates?.[t]!==i)return;let a=this.portActionRequest.start();this.context.update({portPending:!0,portMessage:""});try{await ra(this.context.connection,e,t,i),a()&&this.context.update({portMessage:"Output change accepted.",portFailed:!1})}catch(n){a()&&this.context.update({portMessage:n.message,portFailed:!0})}finally{this.context.views.invalidateResult(e,"port_cgi"),await this.context.read(e,"port_cgi"),this.context.update({portPending:!1})}}async toggleManaged(e,t,i){if(this.context.state.portPending||this.context.state.portEdit||this.context.views.resultStatus(e,"io_port_management")!=="fresh"||i.readonly||i.direction!=="output"||!["open","closed"].includes(i.state)||!["open","closed"].includes(i.normal_state))return;let a=this.portActionRequest.start();this.context.update({portPending:!0,portMessage:""});try{await Fi(this.context.connection,e,t,i,{state:i.state==="open"?"closed":"open"}),a()&&this.context.update({portMessage:"Output change accepted.",portFailed:!1})}catch(n){a()&&this.context.update({portMessage:n.message,portFailed:!0})}finally{this.context.views.invalidateResult(e,"io_port_management"),await this.context.read(e,"io_port_management"),this.context.update({portPending:!1})}}};function Zt(s){return s==="applications"?"Applications":s==="api_discovery"?"APIs":s==="basic_device_info"?"Health":null}function oe(s){return s==="mdnssd"?"mDNS-SD":s==="basic-device-info"?"Basic Device Info":s.split(/[-_.]+/).filter(Boolean).map(e=>e.charAt(0).toUpperCase()+e.slice(1)).join(" ")||s}function Ee(s,e){if(s==="basic_device_info")return{title:"Basic Device Info",description:"Device information",source:"CGI"};if(s==="device_configuration.basic_device_info")return{title:"Basic Device Info configuration",description:"Anonymous access (read-only)",source:"Device Configuration"};if(s==="device_configuration.mdnssd")return{title:"mDNS-SD",source:"Device Configuration"};if(s==="device_configuration.siren_and_light")return{title:"Siren and light configuration",source:"Device Configuration"};if(s==="device_configuration")return{title:"Device Configuration APIs"};if(e||s.startsWith("device_configuration.")){let t=e||s.slice(21);return{title:oe(t)||s,source:"Device Configuration"}}return{title:s}}function mn(s){let e=Ee(s.name,s.configuration_api_id),t=s.configuration_api_id||s.api_id,i=s.api_version?`v${s.api_version}`:"";return[e.description,e.source,[t,i].filter(Boolean).join(" ")].filter(Boolean).join(" \xB7 ")}function gn(s){let e=Ee(s.name,s.configuration_api_id),t=s.configuration_api_id||s.api_id,i=s.api_version?`v${s.api_version}`:"",a=t?[t,i].filter(Boolean).join(" "):["No API reported",i].filter(Boolean).join(" \xB7 "),n=s.items===null||s.items===void 0?"items unknown":`${s.items} ${s.items===1?"item":"items"}`,r=s.name==="firmware_management"&&!s.supported?"Legacy upgrades available; modern firmware controls are not advertised.":[e.description,e.source,a,n].filter(Boolean).join(" \xB7 "),c=s.availability==="unknown",l=[];return c&&l.push({state:"unknown",text:s.discovery_error==="authentication"?"Availability unknown; authentication required":s.discovery_error==="permission"?"Availability unknown; discovery permission denied":"Availability unknown"}),l.push(s.initialized?{state:"yes",text:"Initialized"}:{state:"no",text:"Not initialized"},c?{state:"unknown",text:"Advertisement unknown"}:s.listed?{state:"yes",text:"Advertised"}:{state:"no",text:"Not advertised"},s.probe_attempted?s.probe_succeeded?{state:"yes",text:"Probe succeeded"}:{state:"failed",text:"Probe failed"}:{state:"no",text:"Not probed"}),{identity:r,facts:l}}var Gt=class{constructor(e,t,i,a=()=>[]){this.connection=e;this.views=t;this.host=i;this.firmwareMatches=a;this.configurationResourceRequest=new x;this.state={selected:null,detailsOpen:!1,eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,showDiscoveryApis:!0,showConfigurationApis:!0,configurationSearch:"",configurationResource:null,restartConfirming:!1,restartPending:!1,restartMessage:"",restartFailed:!1,mdnsEdit:null,mdnsPending:!1,mdnsMessage:"",mdnsFailed:!1,mdnsScanServices:"",mdnsScanSeconds:"5",mdnsScanConfirming:!1,mdnsScanPending:!1,mdnsScanSerial:null,mdnsScanError:"",mdnsScanResults:null,pirEdit:null,pirPending:!1,pirMessage:"",pirFailed:!1,portEdit:null,portPending:!1,portMessage:"",portFailed:!1,sirenDraft:is,sirenPending:!1,sirenMessage:"",sirenFailed:!1,sirenConfigDraft:as,sirenConfigSetting:null,sirenConfigProfileDraft:Kt,sirenConfigFunctionDraft:Je,sirenConfigRemoving:null,sirenConfigPending:!1,sirenConfigMessage:"",sirenConfigFailed:!1,firmwarePending:!1,firmwareConfirm:null,firmwareMessage:"",firmwareFailed:!1,firmwareFile:null,firmwareImage:null,firmwareFileError:"",firmwareUpgradeOpen:!1,firmwareDragging:!1,firmwareMode:"none",firmwareCommit:"default",firmwareRollback:"default",firmwareDowngrade:!1,firmwareOptionsOpen:!1};this.openEvent=e=>{this.update({eventTopic:e})};this.closeEvent=()=>{let e=this.state.eventTopic;this.update({eventTopic:null}),R(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-event-topic]",attribute:"data-event-topic",value:e,fallback:"axis-dialog.interface-details axis-button"})};this.openConfigurationApi=e=>{this.configurationResourceRequest.cancel(),this.update({configurationApi:e,configurationResource:null})};this.openConfigurationApiFromPage=e=>{this.openConfigurationApi(e),this.update({configurationApiPage:!0})};this.closeConfigurationApi=()=>{let e=this.state.configurationApi,t=this.state.configurationApiPage;this.configurationResourceRequest.cancel(),this.update({configurationApi:null,configurationApiPage:!1,configurationResource:null}),R(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-configuration-api]",attribute:"data-configuration-api",value:e,fallback:t?".api-source-filters input":"axis-dialog.interface-details axis-button"})};this.show=async(e,t,i=!1)=>{let a=Zt(t);if(a){let c=a==="Applications"?this.host.openApplications(e):this.host.showView(e,a,i);return this.host.updateComplete().then(()=>this.host.root().querySelector(".device-views axis-button.active")?.focus()),c}let n=i||this.state.detailsOpen&&this.state.selected===t;this.host.state.selected=e,this.host.state.deviceView=this.host.state.deviceView==="APIs"?"APIs":"Interfaces",this.update({selected:t,detailsOpen:!0});let r=this.readKey(t);if(!(!n&&this.views.pending(e,r))){if(!n&&(this.views.data(e).interfaceResults?.has(t)||this.views.resultRefresh(e,t)?.error)){this.host.state.error="";return}this.host.state.error="",await this.read(e,t)}};this.close=()=>{let e=this.state.selected;this.hide(),R(this.host.updateComplete(),()=>this.host.root(),{selector:"axis-button[data-interface]",attribute:"data-interface",value:e})};this.restart=async e=>{if(!(this.state.restartPending||!this.state.restartConfirming)){this.update({restartPending:!0,restartMessage:""}),this.host.state.loading=null;try{await Qs(this.connection,e.serial),this.update({restartMessage:"Restart requested.",restartFailed:!1})}catch(t){this.update({restartMessage:t.message,restartFailed:!0})}finally{this.host.invalidate(e.serial),this.update({selected:null,restartConfirming:!1,restartPending:!1})}}};A(this,["state"],()=>i.requestUpdate()),this.mdns=new Ht(this),this.pir=new Bt(this),this.ports=new Yt(this),this.siren=new jt(this),this.sirenConfig=new Xt(this),this.firmware=new Nt(this)}update(e){let t={};(e.detailsOpen===!1||"selected"in e&&e.selected!==this.state.selected)&&(this.configurationResourceRequest.cancel(),t={eventTopic:null,eventSearch:"",configurationApi:null,configurationApiPage:!1,configurationSearch:"",configurationResource:null,...this.mdns.discard(),...this.pir.discard(),...this.ports.discard(),...this.siren.discard(),...this.sirenConfig.discard(),...this.firmware.discard()}),this.state={...this.state,...t,...e},this.host.syncLoading()}readKey(e){return`interface:${e}`}hide(){this.update({detailsOpen:!1})}reset(){this.update({selected:null,detailsOpen:!1,restartConfirming:!1,restartMessage:""})}syncDialog(e){let t=!!(e&&this.state.detailsOpen&&this.state.selected&&(this.host.state.deviceView==="Interfaces"||this.host.state.deviceView==="APIs"));this.host.root().querySelector("axis-dialog.interface-details")?.syncOpen(t),this.host.root().querySelector("axis-dialog.event-instance-details")?.syncOpen(t&&this.state.selected==="event_instances"&&this.state.eventTopic!==null),this.host.root().querySelector("axis-dialog.configuration-api-details")?.syncOpen(!!(e&&this.state.configurationApi!==null&&(t&&this.state.selected==="device_configuration"||this.host.state.deviceView==="APIs"&&this.state.configurationApiPage))),this.host.root().querySelector("axis-dialog.firmware-upgrade")?.syncOpen(t&&this.state.selected==="firmware_management"&&this.state.firmwareUpgradeOpen)}refreshConfigurationCatalog(e){return this.read(e,"device_configuration")}async readConfigurationResource(e,t,i,a){let n=this.configurationResourceRequest.start();this.update({configurationResource:{kind:a,pending:!0}});try{let r=await Ys(this.connection,e,t,i,a);n()&&this.update({configurationResource:{kind:a,pending:!1,result:r}})}catch(r){n()&&this.update({configurationResource:{kind:a,pending:!1,error:r.message}})}}async read(e,t){let i,a="";await this.views.read(e,this.readKey(t),async()=>{let n=t==="firmware_management"?await ea(this.connection,e):await Ks(this.connection,e,t);if(t==="port_cgi"&&n!==null&&typeof n=="object"&&!Array.isArray(n)&&Object.values(n).some(r=>r!==null&&typeof r=="object"&&"direction"in r&&r.direction==="output"))try{let r=await na(this.connection,e);if(r===null||typeof r!="object"||Array.isArray(r)||Object.values(r).some(c=>typeof c!="boolean"))throw new Error("Invalid output state response.");i=r}catch(r){a=r.message}else t==="port_cgi"&&(i={});return n},n=>{let r=new Map(this.views.data(e).interfaceResults);r.set(t,n),this.views.setData(e,{...this.views.data(e),interfaceResults:r,...t==="port_cgi"?{portStates:i,portStateError:a}:{}})},()=>this.host.exists(e))}};function Y(s){let e=s.indexOf("tnsaxis:"),t=s.indexOf("tns1:"),i=r=>r.replace(/\b(?:tnsaxis|tns1):/g,"").replace(/([A-Z]+)([A-Z][a-z])/g,"$1 $2").replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/\//g," ").replace(/\s+/g," ").trim(),a=i(e>=0?s.slice(e+8):t>=0?s.slice(t+5):s),n=e>=0&&t>=0?i(s.slice(t+5,e>t?e:void 0)):"";return{title:a||s,subtitle:n}}function bn(s,e,t,i,a,n){if(!s||typeof s!="object"||Array.isArray(s))return o`<pre>${JSON.stringify(s,null,2)}</pre>`;let r=Object.entries(s);if(!r.length)return o`<p>No event instances reported.</p>`;let c=a.trim().toLocaleLowerCase(),l=r.filter(([p,u])=>{let{title:h,subtitle:f}=Y(p),m=vn(u);return[p,h,f,m].some(g=>g.toLocaleLowerCase().includes(c))});return o`
    <p>Select a topic to see its event definition.</p>
    <label>
      Search events
      <input
        type="search"
        .value=${a}
        @input=${p=>n(p.target.value)}
      />
    </label>
    ${l.length===0?o`<p>No matching event topics.</p>`:d}
    <axis-button-list
      .eventContext=${i}
      .label=${"Event topics"}
      .items=${E(l,([p])=>Y(p).title).map(([p,u])=>{let{title:h,subtitle:f}=Y(p),m=vn(u);return o`<li>
          <axis-button
            data-event-topic=${p}
            .pressed=${t===p}
            @click=${()=>e(p)}
            ><span class="row-text">
              <span>${h}</span>
              ${f?o`<span class="meta">${f}</span>`:d}
              ${m?o`<span class="meta">${m}</span>`:d}
            </span></axis-button
          >
        </li>`})}
    ></axis-button-list>
  `}function Ze(s){return!!s&&typeof s=="object"&&!Array.isArray(s)&&"api_id"in s&&typeof s.api_id=="string"&&"major_version"in s&&typeof s.major_version=="string"}function yn(s,e,t,i,a,n){let r=s&&typeof s=="object"&&!Array.isArray(s)?s:null,c=r?Object.entries(r):[],l=c.flatMap(([h,f])=>Ze(f)?[{id:h,api:f}]:[]),p=t.trim().toLocaleLowerCase(),u=l.filter(({api:h})=>[h.api_id,oe(h.api_id),h.major_version,h.version,h.state].some(f=>typeof f=="string"&&f.toLocaleLowerCase().includes(p)));return o`
    <p>Select an API to see its discovery details.</p>
    ${l.length?o`<label>
            Search APIs
            <input
              type="search"
              .value=${t}
              @input=${h=>a(h.target.value)}
            />
          </label>`:d}
    ${!r||l.length!==c.length?o`<p>
            Some API data could not be displayed; inspect the raw data.
          </p>`:d}
    ${r&&!c.length?o`<p>No Device Configuration APIs reported.</p>`:d}
    ${l.length&&!u.length?o`<p>No matching APIs.</p>`:d}
    ${u.length?o`<axis-button-list
            .eventContext=${n}
            .label=${"Device Configuration APIs"}
            .items=${E(u,({api:h})=>oe(h.api_id)).map(({id:h,api:f})=>o`<li>
                  <axis-button
                    data-configuration-api=${h}
                    .pressed=${e===h}
                    @click=${()=>i(h)}
                  >
                    <span class="row-text">
                      <span>${oe(f.api_id)}</span>
                      <span class="meta">
                        ${f.major_version}${typeof f.version=="string"&&f.version?` \xB7 ${f.version}`:""}${typeof f.state=="string"&&f.state?` \xB7 ${f.state}`:""}
                      </span>
                    </span>
                  </axis-button>
                </li>`)}
          ></axis-button-list>`:d}
    <details>
      <summary>Raw data</summary>
      <p>Raw library result; sensitive fields may be omitted.</p>
      <pre>${JSON.stringify(s,null,2)}</pre>
    </details>
  `}function $n(s,e,t,i){let a=[["API ID","api_id"],["Major version","major_version"],["Version","version"],["State","state"],["REST API","rest_api","rest_api"],["Documentation","doc","doc"],["Model","model","model"],["OpenAPI","rest_openapi","rest_openapi"]];return o`
    <p>
      Discovery details from the last catalog read. Fetching checks the device's
      current advertised paths.
    </p>
    <dl>
      ${a.map(([n,r,c])=>o`<dt>${n}</dt>
            <dd>
              ${typeof s[r]=="string"&&s[r]?s[r]:"Not reported"}
              ${c&&typeof s[r]=="string"&&s[r]?o`<div>
                      <axis-button
                        ?disabled=${!e}
                        .busy=${t?.pending&&t.kind===c}
                        @click=${()=>i(c)}
                        >Fetch ${n}</axis-button
                      >
                    </div>`:d}
            </dd>`)}
    </dl>
    ${t?o`<section aria-label="Fetched resource">
            <h3>${a.find(([,,n])=>n===t.kind)?.[0]}</h3>
            ${t.pending?o`<p role="status">Reading from device…</p>`:t.error?o`<p class="error" role="alert">${t.error}</p>`:o`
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
      <pre>${JSON.stringify(s,null,2)}</pre>
    </details>
  `}function vn(s){return s&&typeof s=="object"&&"name"in s&&typeof s.name=="string"?s.name:""}function wn(s,e){return e==null?o`<section>
      <h3>${s}</h3>
      <p>Not reported.</p>
    </section>`:typeof e!="object"||!("items"in e)||!Array.isArray(e.items)?o`<section>
      <h3>${s}</h3>
      <p>Unexpected format; see the raw event definition.</p>
    </section>`:e.items.length?o`
    <section>
      <h3>${s}</h3>
      <ul class="group-list" role="list" aria-label=${s}>
        ${e.items.map(t=>{if(!t||typeof t!="object"||Array.isArray(t))return o`<li class="group">
              Unexpected item format; see the raw event definition.
            </li>`;let i=Object.fromEntries(Object.entries(t)),a=r=>typeof r=="string"&&r?r:"Not reported",n=i.values;return o`<li class="group">
            <h4>${a(i.nice_name||i.name)}</h4>
            <dl>
              <dt>Name</dt>
              <dd>${a(i.name)}</dd>
              <dt>Type</dt>
              <dd>${a(i.value_type)}</dd>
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
      <h3>${s}</h3>
      <p>None reported.</p>
    </section>`}function xn(s){if(!s||typeof s!="object"||Array.isArray(s))return o`<pre>${JSON.stringify(s,null,2)}</pre>`;let e=Object.fromEntries(Object.entries(s)),t=a=>typeof a=="string"&&a?a:"Not reported",i=a=>typeof a=="boolean"?a?"Yes":"No":"Not reported";return o`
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
    ${wn("Sources",e.source)}
    ${wn("Data",e.data)}
    <details>
      <summary>Raw data</summary>
      <pre>${JSON.stringify(s,null,2)}</pre>
    </details>
  `}function Cn(s){if(!s||typeof s!="object"||Array.isArray(s))return o`<pre>${JSON.stringify(s,null,2)}</pre>`;let e=Object.entries(s);if(e.some(([n,r])=>{let c=n.startsWith("Sensor.");if(!c&&!/^(Heater|Fan)\./.test(n)||!r||typeof r!="object"||Array.isArray(r))return!0;let l=c?{id:"string",name:"string",celsius:"number",fahrenheit:"number"}:{id:"string",status:"string",status_raw:"string",intensity:"number",time_until_stop:"number"};return Object.entries(r).some(([p,u])=>!Object.hasOwn(l,p)||u!==null&&typeof u!==l[p])}))return o`<pre>${JSON.stringify(s,null,2)}</pre>`;if(!e.length)return o`<p>No temperature devices reported.</p>`;let t=[["Sensor","Sensors"],["Heater","Heaters"],["Fan","Fans"]],i=n=>typeof n=="string"&&n?n:"Not reported",a=(n,r)=>typeof n=="number"&&Number.isFinite(n)?`${n} ${r}`:"Not reported";return o`${t.map(([n,r])=>{let c=E(e.filter(([l])=>l.startsWith(`${n}.`)),([l,p])=>n==="Sensor"&&p&&typeof p=="object"&&"name"in p&&typeof p.name=="string"&&p.name?p.name:l);return c.length?o`
      <section>
        <h3>${r}</h3>
        <ul class="group-list" role="list" aria-label=${r}>
          ${c.map(([l,p])=>{let u=p;return o`<li class="group">
              <h4>
                ${n==="Sensor"&&u.name?i(u.name):l}
              </h4>
              <dl>
                ${n==="Sensor"?o`
                        <dt>ID</dt>
                        <dd>${l}</dd>
                        <dt>Celsius</dt>
                        <dd>${a(u.celsius,"\xB0C")}</dd>
                        <dt>Fahrenheit</dt>
                        <dd>${a(u.fahrenheit,"\xB0F")}</dd>
                      `:o`
                        <dt>Status</dt>
                        <dd>${i(u.status_raw||u.status)}</dd>
                        <dt>Time until stop after manual activation</dt>
                        <dd>${a(u.time_until_stop,"seconds")}</dd>
                      `}
              </dl>
            </li>`})}
        </ul>
      </section>
    `:d})}`}function Sn(s){try{let e=new URL(s);if((e.protocol==="https:"||e.protocol==="http:")&&!e.username&&!e.password)return e}catch{return null}return null}function J(s,e){return L(e?"error":"status",s)}var Qt=class{constructor(e){this.host=e}renderAcapFindings(e){let t={incompatible:"Incompatible",unknown:"Unknown",not_checked:"Not checked",review:"Review"};return e.findings.map(i=>o`<p class=${i.kind==="not_checked"?"":"warning"}>
          ${t[i.kind]}: ${i.message}
        </p>`)}renderAcapCandidates(e,t,i,a,n,r,c){return o`
      <axis-button-list
        .eventContext=${this.host.eventContext}
        .label=${"Package versions"}
        .items=${(t?e:e.slice(0,5)).map(l=>o`<li>
              <axis-button
                data-package-file=${l.package.filename}
                ?disabled=${i}
                .pressed=${a==="install"?l===c:void 0}
                @click=${()=>n(l)}
              >
                <span class="row-text">
                  <span>Version ${l.package.version||"Unknown"}</span>
                  <span class="meta"
                    >${P(l.package.vendor||"Unknown vendor",`Signature ${X(l.package.signature)}`)}</span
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
    `}renderCandidateBadges(e,t=!1){let i=e.findings.some(n=>n.kind==="incompatible"),a=e.findings.some(n=>n.kind==="unknown");return o`
      ${t&&Pa(e.package.version)?o`<span class="meta">Newest</span>`:d}
      ${e.downgrade?o`<span class="meta warning">Downgrade</span>`:d}
      ${i?o`<span class="meta warning">Declared incompatibility</span>`:d}
      ${a?o`<span class="meta warning">Verification incomplete</span>`:d}
      ${e.warnings.length&&!i&&!a&&!e.downgrade?o`<span class="meta warning">Review needed</span>`:d}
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
        <dd>${pn(X(t.signature))}</dd>
        <dt>Compatible AXIS OS</dt>
        <dd>
          ${t.os_ranges?.length?t.os_ranges.map(([i,a])=>`${i||"?"}\u2013${a||"?"}`).join(", "):"Unknown"}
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
    `}};function ei(s){return o`<div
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
  </div>`}var ti=class{constructor(e,t,i){this.applications=e;this.host=t;this.candidates=i}render(e,t){let i=new Map;for(let n of this.applications.installation.candidates??[]){let r=n.package.name,c=i.get(r);c?c.push(n):i.set(r,[n])}let a=E([...i.entries()],([,n])=>n[0].package.friendly_name||n[0].package.name);return o`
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
          ${this.applications.installation.candidatesLoading?o`<p role="status">Checking server packages…</p>`:d}
          ${this.applications.installation.candidatesError?o`<p class="error" role="alert">${this.applications.installation.candidatesError}</p>`:d}
          ${this.applications.installation.candidates?.length===0?o`<p>No new applications found in the server catalog.</p>`:d}
          <axis-button-list
            .eventContext=${this.host.eventContext}
            .label=${"Suggested applications"}
            .items=${(this.applications.installation.appsExpanded?a:a.slice(0,5)).map(([n,r])=>{let c=r[0],l=c.package.friendly_name||n,p=l===n?n:`${l} (${n})`;return o`
                <li class="stack">
                  <axis-button
                    ?disabled=${!t||this.applications.applicationPending}
                    .expanded=${this.applications.installation.expandedApp===n}
                    @click=${()=>{this.applications.installation.expandedApp=this.applications.installation.expandedApp===n?"":n,this.applications.installation.candidatesExpanded=!1}}
                  >
                    <span class="row-text">
                      <span>${p}</span>
                      <span class="meta">
                        ${P(c.package.vendor||"Unknown vendor",`Version ${c.package.version||"unknown"}`,`Signature ${X(c.package.signature)}`)}
                      </span>
                      <span class="meta">
                        ${r.length}
                        ${r.length===1?"version":"versions"}
                        available
                      </span>
                      ${this.candidates.renderCandidateBadges(c)}
                    </span>
                  </axis-button>
                  ${this.applications.installation.expandedApp===n?o`<section
                          class="install-versions"
                          aria-label=${`Versions of ${p}`}
                        >
                          <p>Choose a version of ${l}</p>
                          ${this.candidates.renderAcapCandidates(r,this.applications.installation.candidatesExpanded,!t||this.applications.applicationPending,"install",u=>{this.applications.installation.detail=u},()=>this.applications.installation.candidatesExpanded=!this.applications.installation.candidatesExpanded,this.applications.installation.candidate)}
                        </section>`:d}
                </li>
              `})}
          ></axis-button-list>
          ${a.length>5?o`
                  <div class="actions">
                    <axis-button
                      ?disabled=${!t||this.applications.applicationPending}
                      .expanded=${this.applications.installation.appsExpanded}
                      @click=${()=>this.applications.installation.appsExpanded=!this.applications.installation.appsExpanded}
                      >${this.applications.installation.appsExpanded?"Show fewer applications":`Show ${a.length-5} more ${a.length===6?"application":"applications"}`}</axis-button
                    >
                  </div>
                `:d}
          <h3>Choose a package file</h3>
          ${ei({label:"Application package drop area",title:this.applications.installation.file?.name??"Upload an .eap file",hint:"Drop a file here or choose one \xB7 up to 1 GiB",accept:".eap",disabled:!t||this.applications.applicationPending,dragging:this.applications.installation.dragging,selected:this.applications.installation.file!==null,onDragging:n=>{this.applications.installation.dragging=n},onFiles:n=>this.applications.installation.selectFile(n),onOther:()=>{this.applications.installation.file=null,this.applications.installation.candidate=null,this.applications.installation.error="Drop one application package."}})}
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
                    ${this.applications.installation.file?o`<p>Package metadata and compatibility have not been checked locally. The device validates the uploaded package.</p>`:d}
                    <div class="actions">
                      <axis-button
                        ?disabled=${!t||this.applications.applicationPending}
                        @click=${()=>{let n=this.applications.installation.candidate?.package.filename;this.applications.installation.candidate=null,this.applications.installation.file=null,this.applications.installation.error="",R(this.host.updateComplete(),()=>this.host.root(),{selector:".installation-dialog axis-button[data-package-file]",attribute:"data-package-file",value:n,fallback:".installation-dialog .choose-file"})}}
                        >Change selection</axis-button
                      >
                    </div>
                  `:d}
            ${this.applications.installation.candidate?o`
                    <p>
                      Signature:
                      ${X(this.applications.installation.candidate.package.signature)}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${this.candidates.renderAcapFindings(this.applications.installation.candidate)}
                    ${this.applications.installation.candidate.warnings.length?o`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:d}
                  `:d}
          </section>
          ${this.applications.installation.error?o`<p class="error" role="alert">
                  ${this.applications.installation.error}
                </p>`:d}
          ${this.applications.applicationPending?o`<p role="status">Uploading and installing application…</p>`:d}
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
      .subheading=${P("Package",i?.version&&`version ${i.version}`)}
      @axis-close=${this.closeInstallDetail.bind(this)}
      @axis-cancel=${a=>this.closeInstallDetail(a.detail)}
      .content=${t&&i?o`
              ${this.candidates.renderPackageDetails(t)}
              <div class="actions">
                <axis-button
                  variant="brand"
                  ?disabled=${!e||this.applications.applicationPending||!this.applications.installation.candidates?.includes(t)}
                  @click=${()=>{this.applications.installation.candidate=t,this.applications.installation.file=null,this.applications.installation.error="",this.applications.installation.detail=null,this.host.updateComplete().then(()=>this.host.root().querySelector(".installation-selection")?.focus())}}
                  >Select package</axis-button
                >
              </div>
            `:d}
    ></axis-dialog>`}};var ii=class{constructor(e,t){this.applications=e;this.host=t}render(e,t){let i=this.applications.applications?.find(a=>a.name===this.applications.license.appName);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"license-dialog"}
        .heading=${"Manage licenses"}
        .closeDisabled=${this.applications.applicationPending}
        .preventDrops=${!0}
        @axis-close=${this.applications.license.close.bind(this.applications.license)}
        @axis-cancel=${a=>this.applications.license.close(a.detail)}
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
              @change=${a=>{this.applications.license.appName=a.currentTarget.value,this.applications.license.selection=null}}
            >
              <option value="">Select an application</option>
              ${this.applications.applications?.map(a=>o`<option value=${a.name}>${a.nice_name||a.name} (${a.name})</option>`)}
            </select>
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
                  ${this.applications.license.selection===i?U({id:"license",question:`Remove the license for ${i.nice_name||i.name}?`,confirm:"Confirm license removal",variant:"danger",busy:this.applications.applicationPending,disabled:!t,onConfirm:()=>{this.applications.license.apply(e)},onCancel:()=>this.applications.license.selection=null}):d}`:d}
          ${ei({label:"License file drop area",title:this.applications.license.file?.name??"Upload an .xml file",hint:"Drop a file here or choose one \xB7 up to 1 MiB",accept:".xml",disabled:!t||this.applications.applicationPending||this.applications.license.selection!==null,dragging:this.applications.license.dragging,selected:this.applications.license.file!==null,onDragging:a=>{this.applications.license.dragging=a},onFiles:a=>this.applications.license.selectFile(a),onOther:()=>{this.applications.license.file=null,this.applications.license.error="Drop one license file."}})}
          ${this.applications.license.error?o`<p class="error" role="alert">${this.applications.license.error}</p>`:d}
          ${this.applications.applicationPending?o`<p role="status">${this.applications.license.selection?"Removing license\u2026":"Uploading license file\u2026"}</p>`:d}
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
    `}};var si=class{constructor(e,t,i){this.applications=e;this.host=t;this.candidates=i}render(e,t){let i=this.applications.updates.app,a=this.applications.updates.confirmation,n=this.applications.updates.recovery,r=this.applications.applicationUpdates.find(c=>c.name===i?.name&&c.version===i.version&&c.status===i.status);return o`
      <axis-dialog
        .eventContext=${this.host.eventContext}
        .dialogClass=${"update-dialog"}
        .heading=${"Application versions"}
        .subheading=${P(i?.nice_name||i?.name,i?.version&&`installed ${i.version}`)}
        .closeDisabled=${this.applications.applicationPending}
        @axis-close=${this.applications.updates.close.bind(this.applications.updates)}
        @axis-cancel=${c=>this.applications.updates.close(c.detail)}
        .content=${o`
          ${n?o`
                  <p class="error" role="alert">${n.message}</p>
                  <p>
                    Package: ${n.candidate.package.filename}
                    (${n.candidate.package.version||"unknown version"})
                  </p>
                  ${n.status==="checking"?o`<p role="status">
                          Checking installed applications…
                        </p>`:n.status==="unavailable"?o`<p class="error" role="alert">
                              Could not check installed
                              applications${n.refreshError?`: ${n.refreshError}`:"."}
                            </p>
                            <axis-button
                              ?disabled=${!t||this.applications.applicationPending}
                              @click=${()=>this.applications.updates.refreshRecovery(e.serial)}
                              >Check applications</axis-button
                            >`:n.status==="changed"?o`<p class="error" role="alert">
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
                            >`:d}
                `:a&&i?o`
                    ${this.candidates.renderPackageDetails(a.candidate)}
                    <p>
                      Change ${i.nice_name||i.name} from
                      ${i.version||"unknown version"} to
                      ${a.candidate.package.version||"unknown version"}
                      using ${a.candidate.package.filename}? An
                      interrupted or failed upgrade can remove both versions.
                      Signature status:
                      ${X(a.candidate.package.signature)}.
                      The device makes the final vendor ID and signature checks.
                    </p>
                    ${a.candidate.warnings.length?o`<p>Confirming acknowledges these findings; the device may still reject the package.</p>`:d}
                    <div class="actions">
                      <axis-button
                        variant="brand"
                        .busy=${this.applications.applicationPending}
                        ?disabled=${!t||this.applications.applicationPending||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                        @click=${()=>this.applications.updates.apply(e)}
                        >Confirm
                        ${a.candidate.downgrade?"downgrade":"update"}</axis-button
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
    `}};var ai=class{constructor(e,t){this.applications=e;this.host=t;this.candidates=new Qt(t),this.installation=new ti(e,t,this.candidates),this.updates=new si(e,t,this.candidates),this.license=new ii(e,t)}syncDialogs(){let e=this.host.root(),t=(i,a)=>{let n=e.querySelector(i);n&&(a&&!n.open?n.showModal():!a&&n.open&&n.close())};t(".installation-dialog",this.applications.installation.open),e.querySelector("axis-dialog.package-detail")?.syncOpen(!!(this.applications.installation.detail&&this.applications.installation.open)),t(".application-dialog",this.applications.selectedApplication!==null),t(".update-dialog",this.applications.updates.app!==null),t(".license-dialog",this.applications.license.open)}renderDialogs(e,t){return o`
      ${this.installation.render(e,t)}
      ${this.installation.renderDetail(t)}
      ${this.renderApplicationDialog(e,t)}
      ${this.updates.render(e,t)}
      ${this.license.render(e,t)}
    `}applicationUrl(e,t){let i=t.configuration_page;if(!i||i.includes("\\")||!/^\/?local\//.test(i))return null;try{let a=e.port?`:${e.port}`:"",n=new URL(`${e.web_proto}://${e.host}${a}`);if(n.protocol!=="http:"&&n.protocol!=="https:"||n.username||n.password)return null;let r=new URL(i.startsWith("/")?i:`/${i}`,n);return r.origin===n.origin&&r.pathname.startsWith("/local/")?r.href:null}catch{return null}}renderApplications(e,t){let i=this.applications.summary(e.serial),a=this.applications.savedUpdates(e.serial);if(this.applications.applicationSupported===!1||this.applications.applicationSupported===null&&this.applications.applications===null&&this.applications.applicationPolicy===null&&i===void 0)return o`<axis-card>
        <h3>Installed applications</h3>
        ${this.applications.applicationSupportError?L("error",this.applications.applicationSupportError):this.applications.applicationSupported===!1?o`<p>Applications are not supported by this device.</p>`:o`<p role="status">Checking application support…</p>`}
        ${this.applications.applicationSupportError||this.applications.applicationSupported===!1?o`<axis-button
                ?disabled=${!t||this.applications.applicationSupportPending!==null}
                @click=${()=>this.applications.openApplications(e.serial,!0)}
                >Retry support check</axis-button
              >`:d}
      </axis-card>`;let n=!t||this.applications.applicationsStale||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.policyConfirmation!==null||this.applications.applicationConfirmation!==null||this.applications.updates.app!==null||this.applications.updates.confirmation!==null||this.applications.license.selection!==null||this.applications.installation.open||this.applications.license.open||this.applications.applicationSupported!==!0,r=this.applications.applicationResult,c=r&&this.applications.applications?.find(p=>p.name===r.name&&p.version===r.version&&p.vendor===r.vendor&&p.status==="Stopped"),l=this.applications.applications?E(this.applications.applications,p=>p.nice_name||p.name).map(p=>{let h=this.applications.applicationUpdates.find(g=>g.name===p.name&&g.version===p.version&&g.status===p.status)?.candidates.find(g=>!g.downgrade&&g.warnings.length===0),f=h?.findings.some(g=>g.kind==="not_checked"),m=a?.find(g=>g.name===p.name&&g.version===p.version&&g.status===p.status);return o`
            <li>
              <axis-button
                data-application=${p.name}
                ?disabled=${n}
                @click=${()=>{this.applications.applicationMessage="",this.applications.selectedApplication=p}}
              >
                <span class="row-text">
                  <span>${p.nice_name||p.name}</span>
                  <span class="meta">
                    ${P(p.status||"Status unknown",`Version ${p.version||"unknown"}`,`Signature ${(p.signature_status||"unknown").toLowerCase()}`)}
                  </span>
                  ${h?o`<span
                          class="meta ${f?"warning":"success"}"
                          >${f?"Update candidate":"Update available"}:
                          ${h.package.version}${f?" \xB7 verification incomplete":""}</span
                        >`:m?.candidate_versions.length?o`<span class="meta warning"
                            >Saved update candidates:
                            ${m.candidate_versions.join(", ")} ·
                            refresh to review</span
                          >`:d}
                </span>
              </axis-button>
            </li>
          `}):E(i??[],p=>p.nice_name||p.name).map(p=>{let u=a?.find(h=>h.name===p.name&&h.version===p.version&&h.status===p.status);return o`
            <li>
              <axis-button disabled>
                <span class="row-text">
                  <span>${p.nice_name||p.name}</span>
                  <span class="meta">
                    ${P(p.status||"Status unknown",`Version ${p.version||"unknown"}`,`Signature ${(p.signature_status||"unknown").toLowerCase()}`)}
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
        ${this.applications.applicationSupported!==!0?o`${this.applications.applicationSupportError?L("error",this.applications.applicationSupportError):L("status","Application support must be checked before making changes.")}
                <axis-button
                  ?disabled=${!t||this.applications.applicationSupportPending!==null}
                  @click=${()=>this.applications.openApplications(e.serial,!0)}
                  >Retry support check</axis-button
                >`:d}
        <div class="split">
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
              </p>`:d}
        <div class="stack">
          <label>
            <input
              type="checkbox"
              role="switch"
              data-confirms="policy"
              .checked=${this.applications.applicationPolicy===!0}
              ?disabled=${n||this.applications.applicationPolicy===null||this.applications.applicationPolicyStale}
              @change=${p=>{let u=p.currentTarget;u.checked=this.applications.applicationPolicy===!0,this.applications.policyConfirmation=this.applications.applicationPolicy}}
            />
            Allow unsigned applications (AllowUnsigned)
          </label>
          ${this.applications.policyConfirmation!==null?U({id:"policy",question:this.applications.policyConfirmation?"Disallow unsigned applications on this device?":"Allow unsigned applications on this device?",details:this.applications.policyConfirmation?d:o`<p>This weakens application security.</p>`,confirm:"Confirm policy change",variant:this.applications.policyConfirmation?"brand":"danger",disabled:!t||this.applications.applicationsStale||this.applications.applicationPending||this.applications.applicationPolicy===null||this.applications.applicationPolicyStale,onConfirm:()=>{this.applications.applyPolicy(e)},onCancel:()=>this.applications.policyConfirmation=null}):d}
          ${this.applications.applicationPolicy===null||this.applications.applicationPolicyStale?o`<p role="status">
                    Policy:
                    ${this.applications.applicationPolicyError||"Refresh required."}
                  </p>
                  <axis-button
                    ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationPending||this.applications.installation.open||this.applications.license.open}
                    @click=${()=>this.applications.loadApplicationInfo(e.serial)}
                    >Refresh application information</axis-button
                  >`:d}
        </div>
        ${this.applications.applicationMessage?o`${L(this.applications.applicationFailed||this.applications.applicationListError?"error":"status",o`${this.applications.applicationMessage}
                ${this.applications.applicationListError?`Refresh failed: ${this.applications.applicationListError}`:d}`)}
              ${!this.applications.applicationFailed&&c?o`<axis-button
                      .busy=${this.applications.applicationPending}
                      ?disabled=${n}
                      @click=${()=>{this.applications.selectedApplication=c,this.applications.applyApplicationAction(e,{app:c,action:"start"})}}
                      >Start ${c.nice_name||c.name}</axis-button
                    >`:d}`:d}
        ${this.applications.applicationsStale||this.applications.applicationListError||this.applications.applicationFailed&&this.applications.applications!==null?o`${this.applications.applicationListError&&!this.applications.applicationMessage?L("error",this.applications.applicationListError):d}
                ${this.applications.applicationsStale?o`<p role="status">Application list may be out of date.</p>`:d}
                <axis-button
                  ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updates.app!==null}
                  @click=${()=>this.applications.loadApplications(e.serial)}
                  >Refresh applications</axis-button
                >`:d}
        ${this.applications.applications?.length===0?o`<p>No applications installed.</p>`:d}
        ${this.applications.applicationUpdatesError||this.applications.applicationUpdatesStale?o`${this.applications.applicationUpdatesError?L("error",`Update check failed: ${this.applications.applicationUpdatesError}`):o`<p role="status">
                        Update information may be out of date.
                      </p>`}
                <axis-button
                  ?disabled=${!t||this.applications.applicationSupported!==!0||this.applications.applicationUpdatesLoading||this.applications.applicationPending}
                  @click=${()=>this.applications.loadAcapUpdates(e.serial)}
                  >Retry update check</axis-button
                >`:d}
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Applications"}
          .items=${l}
        ></axis-button-list>
      </axis-card>
    `}closeApplicationDialog(e){if(e?.preventDefault(),e?.stopPropagation(),this.applications.applicationPending)return;let t=this.applications.selectedApplication?.name;this.applications.selectedApplication=null,this.applications.applicationConfirmation=null,R(this.host.updateComplete(),()=>this.host.root(),{selector:"[data-application]",attribute:"data-application",value:t})}renderApplicationDialog(e,t){let i=this.applications.selectedApplication,a=this.applications.applicationConfirmation,n=i&&a?.app===i?a:null,r=this.applications.applicationUpdates.find(u=>u.name===i?.name&&u.version===i.version&&u.status===i.status),c=!t||this.applications.applicationsStale||this.applications.applicationSupported!==!0||this.applications.applicationLoading&&this.applications.applications===null||this.applications.applicationPending||this.applications.updates.app!==null,l=i?this.applicationUrl(e,i):null,p=i?.status==="Running"&&!c;return o`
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
                  ${this.applications.applicationMessage?o`${J(this.applications.applicationMessage,this.applications.applicationFailed)}`:d}
                  ${this.applications.applicationsStale?o`<p role="status">
                            Application details may be out of date.
                          </p>
                          <axis-button
                            ?disabled=${!t||this.applications.applicationLoading||this.applications.applicationPending||this.applications.updates.app!==null}
                            @click=${()=>this.applications.loadApplications(e.serial)}
                            >Refresh applications</axis-button
                          >`:d}
                  ${this.applications.applicationSupportError?o`<p class="error" role="alert">${this.applications.applicationSupportError} Close this dialog to retry the support check.</p>`:this.applications.applicationSupported===!1?o`<p class="error" role="alert">Applications are not supported by this device. Close this dialog to retry the support check.</p>`:d}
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
                            .busy=${this.applications.applicationPending&&!n}
                            ?disabled=${c||n!==null}
                            @click=${()=>{this.applications.applicationMessage="",this.applications.applyApplicationAction(e,{app:i,action:i.status==="Running"?"stop":"start"})}}
                            >${i.status==="Running"?"Stop":"Start"}</axis-button
                          >`:d}
                    ${i.status==="Running"?o`<axis-button
                            data-confirms="application-restart"
                            ?disabled=${c||n!==null}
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
                            ?disabled=${c||n!==null||this.applications.applicationUpdatesLoading||this.applications.applicationUpdatesStale||!!this.applications.applicationUpdatesError}
                            @click=${()=>{this.applications.applicationMessage="",this.applications.updates.app=i,this.applications.updates.expanded=!1}}
                            >View versions
                            (${r.candidates.length})</axis-button
                          >`:d}
                    <axis-button
                      data-confirms="application-remove"
                      variant="danger"
                      ?disabled=${c||n!==null}
                      @click=${()=>{this.applications.applicationMessage="",this.applications.applicationConfirmation={app:i,action:"remove"}}}
                      >Uninstall</axis-button
                    >
                  </div>
                  ${n?U({id:`application-${n.action}`,question:n.action==="remove"?`Uninstall ${i.nice_name||i.name} and remove its data?`:`Restart ${i.nice_name||i.name}?`,confirm:n.action==="remove"?"Confirm uninstall":"Confirm restart",variant:n.action==="remove"?"danger":"brand",busy:this.applications.applicationPending,disabled:c,onConfirm:()=>{this.applications.applyApplicationAction(e)},onCancel:()=>this.applications.applicationConfirmation=null}):d}
                `:d}
        `}
      ></axis-dialog>
    `}};var kn=k`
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
  .application-meta {
    font-size: var(--axis-font-size-small);
    font-weight: var(--axis-font-weight-normal);
    opacity: 0.9;
  }
  .update-warning {
    color: var(--axis-color-warning);
  }
  .install-versions {
    padding-inline-start: var(--axis-space-3);
    border-inline-start: 2px solid var(--axis-color-primary);
  }
`;function An(s){return o`
    <axis-dialog
      class="server-settings-group"
      .eventContext=${s}
      .dialogClass=${"server-settings-group-dialog"}
      .heading=${s.state.group??"Server settings"}
      .closeDisabled=${s.state.pending}
      @axis-close=${s.closeServerSettingsGroup}
      @axis-cancel=${s.closeServerSettingsGroup}
      .content=${s.state.group?to(s):d}
    ></axis-dialog>
  `}function _n(s){return o`
    ${L("error",!s.state.group&&s.state.error)}
    ${L("status",s.state.loading&&"Reading server settings\u2026")}
    <axis-button-list
      .eventContext=${s}
      .label=${"Server settings"}
      .items=${E(["Discovery network interfaces","ACAP packages","Firmware images","Online firmware checks","Saved device-view data"],e=>e).map(e=>o`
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
  `}function to(s){let e=s.state.settings;return o`
    ${L("error",s.state.error)}
    ${e?o`
            <form @submit=${s.saveServerSettings}>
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
                    `:d}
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
                                @change=${i=>{let a=i.target.checked;s.update({selection:a?[...s.state.selection,t.name]:s.state.selection.filter(n=>n!==t.name)})}}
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
                                ${s.state.folderBrowser?o`<p>Current folder: ${s.state.folderBrowser.path}</p>`:d}
                                ${s.state.folderBrowserPending?o`<p role="status">Reading folders…</p>`:d}
                                ${s.state.folderBrowserError?o`<p class="error" role="alert">${s.state.folderBrowserError}</p>`:d}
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
                                  .items=${E(s.state.folderBrowser?.directories??[],t=>t.name).map(t=>o`<li>
                                        <axis-button
                                          type="button"
                                          ?disabled=${s.state.folderBrowserPending}
                                          @click=${()=>s.browseFolders(t.path)}
                                          >Open ${t.name}</axis-button
                                        >
                                      </li>`)}
                                ></axis-button-list>
                                ${s.state.folderBrowser&&!s.state.folderBrowserPending&&!s.state.folderBrowser.directories.length?o`<p>No subfolders.</p>`:d}
                                <div class="actions">
                                  <axis-button
                                    type="button"
                                    variant="brand"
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
                            `:d}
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
                              ${s.state.catalogError?o`<p class="error" role="alert">${s.state.catalogError}</p>`:d}
                              ${s.state.catalog?.errors.map(t=>o`<p class="error" role="alert">${t.filename}: ${t.message}</p>`)}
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
                                                >${P(`Version ${t.version||"unknown"}`,t.name,t.vendor,t.vendor_id&&`vendor ID ${t.vendor_id}`)}</span
                                              >
                                              <span class="meta"
                                                >${P(t.architecture,t.sdk&&`SDK ${t.sdk}`,t.os_ranges.length>0&&`AXIS OS ${t.os_ranges.map(([i,a])=>`${i||"?"}\u2013${a||"?"}`).join(", ")}`,`${t.size} bytes`,`signature ${X(t.signature)}`)}</span
                                              >
                                            </li>`)}
                                      </ul>
                                      <p class="meta">
                                        The device verifies the signature,
                                        vendor ID and other requirements.
                                      </p>`:d}
                            `:d}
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
                              ${s.state.firmwareCatalogError?o`<p class="error" role="alert">${s.state.firmwareCatalogError}</p>`:d}
                              ${s.state.firmwareCatalog?.errors.map(t=>o`<p class="error" role="alert">${t.filename}: ${t.message}</p>`)}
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
                                                >${P(`Version ${t.version||"unknown"}`,`metadata from ${t.source}`,"signature not verified")}</span
                                              >
                                            </li>`)}
                                      </ul>`:d}
                            `:d}
                    `:d}
              ${s.state.group==="Saved device-view data"?o`
                      <p>
                        Clear persisted view data for all devices. This does not
                        remove saved devices, credentials, or ACAP package
                        files. Views already open may keep their in-memory
                        content.
                      </p>
                      ${s.state.cacheClearSucceeded?o`<p role="status">
                              Saved device-view data has been cleared.
                            </p>`:d}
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
                      ${s.state.cacheClearConfirming?U({id:"cache",question:"Clear all saved device-view data?",details:o`<p>This cannot be undone.</p>`,confirm:"Confirm clear cached data",variant:"danger",busy:s.state.pending,onConfirm:()=>{s.clearCachedData()},onCancel:()=>s.update({cacheClearConfirming:!1})}):d}
                    `:d}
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
                    </div>`:d}
            </form>
          `:d}
  `}function io(s){if(!s.trim())return{};try{let e=JSON.parse(s);if(e&&typeof e=="object"&&!Array.isArray(e))return{params:e}}catch{}return"Parameters must be a JSON object, such as {}."}var ni=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.path="";this.method="getSupportedVersions";this.apiVersion="1.0";this.params="";this.pending=!1;this.error="";this.reply=null;this.request=new x;this.show=()=>{this.open=!0,this.error=""};this.close=e=>{e?.preventDefault(),this.reset(),this.host.updateComplete().then(()=>this.host.root().querySelector(".api-probe-trigger")?.focus())};A(this,["open","path","method","apiVersion","params","pending","error","reply"],()=>t.requestUpdate())}reset(){this.request.cancel(),this.open=!1,this.pending=!1,this.error="",this.reply=null}async send(e){let t=io(this.params);if(typeof t=="string"){this.error=t;return}let i=this.request.start();this.pending=!0,this.error="",this.reply=null;try{let a=await Xs(this.connection,e,{path:this.path.trim(),method:this.method.trim(),api_version:this.apiVersion.trim(),...t});i()&&(this.reply={value:a})}catch(a){i()&&(this.error=a.message)}finally{i()&&(this.pending=!1)}}};function En(s,e,t,i){let a=n=>r=>{s[n]=r.currentTarget.value};return o`
    <axis-dialog
      class="api-probe"
      .eventContext=${i}
      .dialogClass=${"api-probe-dialog"}
      .heading=${"Probe an API"}
      .autofocusClose=${!0}
      @axis-close=${s.close}
      @axis-cancel=${n=>s.close(n.detail)}
      .content=${o`
        <p>
          Send one read to a VAPIX JSON API on this device with its saved login,
          and see the reply as the device sends it. Only methods whose names
          start with get are sent, so a probe never changes the device.
        </p>
        <form
          @submit=${n=>{n.preventDefault(),s.pending||s.send(e.serial)}}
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
                .value=${s.path}
                @input=${a("path")}
            /></label>
            <label
              >Method
              <input
                name="method"
                required
                autocomplete="off"
                spellcheck="false"
                .value=${s.method}
                @input=${a("method")}
            /></label>
            <label
              >API version
              <input
                name="api-version"
                required
                autocomplete="off"
                .value=${s.apiVersion}
                @input=${a("apiVersion")}
            /></label>
            <label
              >Parameters (optional JSON object)
              <textarea
                name="params"
                rows="3"
                spellcheck="false"
                placeholder="{}"
                .value=${s.params}
                @input=${a("params")}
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
        ${s.pending?o`<p role="status">Waiting for the device…</p>`:d}
        ${s.error?o`<p class="error" role="alert">${s.error}</p>`:d}
        ${s.reply?o`<h3>Reply</h3>
                <pre>${JSON.stringify(s.reply.value,null,2)}</pre>`:d}
      `}
    ></axis-dialog>
  `}function so(s){if(s&&typeof s=="object"&&!Array.isArray(s)){if("topic_base"in s&&typeof s.topic_base=="string"&&s.topic_base&&s.topic_base!=="unknown")return s.topic_base;if("topic"in s&&typeof s.topic=="string"&&s.topic)return s.topic}return"Unknown topic"}var ao=1e3;function H(s,e){return s&&typeof s=="object"&&!Array.isArray(s)?s[e]:void 0}function ge(s){return typeof s=="string"||typeof s=="number"?String(s):""}function Ln(s){return s.charAt(0).toLocaleUpperCase()+s.slice(1)}function no(s){let e=ge(H(s,"source")),t=ge(H(s,"id"));return t?`${e?Ln(e):"Source"} ${t}`:e?Ln(e):"No source"}function ro(s){let e=H(s,"library"),t=H(e,"support");if(t==="unsupported")return{support:t,reading:"Not supported by the library"};if(t==="filtered")return{support:t,reading:"Filtered by the library"};if(t!=="supported")return{support:"",reading:""};let i=H(e,"active");if(typeof i!="boolean")return{support:t,reading:"Library reading hidden"};let a=H(e,"rule")==="topic"?"topic mapping":"from value";return{support:t,reading:`Library: ${i?"active":"inactive"} (${a})`}}function Pn(s){switch(s){case"supported":return"Supported: the library passes these events to subscribers whose topic filters match, such as the Home Assistant integration.";case"unsupported":return"Not supported: the library does not recognise this topic and drops its events, so integrations never receive them.";case"filtered":return"Filtered: the library recognises this topic but drops its events on purpose.";default:return""}}var ri=(s,e=2)=>String(s).padStart(e,"0");function ve(s){let e=new Date(s);return`${ri(e.getHours())}:${ri(e.getMinutes())}:${ri(e.getSeconds())}.${ri(e.getMilliseconds(),3)}`}var oo=s=>typeof requestAnimationFrame=="function"?requestAnimationFrame(()=>s()):setTimeout(s,16),oi=class{constructor(e,t,i=oo){this.connection=e;this.changed=t;this.schedule=i;this.open=!1;this.serial="";this.state="connecting";this.error="";this.entries=[];this.groups=new Set;this.sources=new Map;this.selection=null;this.received=!1;this.transport=null;this.fellBack=!1;this.dropped=0;this.active=!1;this.sequence=0;this.frameRequested=!1;A(this,["open","serial","state","error","selection","transport","fellBack","dropped"],t),A(this,["entries","groups","sources","received"],()=>this.renderNextFrame())}get events(){return this.entries.map(e=>e.event)}newestFirst(e){let t=[];for(let i=this.entries.length-1;i>=0;i--){let a=this.entries[i];(e===null||a.group===e)&&t.push(a)}return t}groupSources(e){return[...this.sources.get(e)??[]]}groupStatus(e){let t=new Set([...this.sources.get(e)?.values()??[]].map(i=>i.latest.support));return t.size===1&&t.has("unsupported")?"Not supported by the library":t.size===1&&t.has("filtered")?"Filtered by the library":t.has("unsupported")||t.has("filtered")?"Some sources are not delivered by the library":""}selectedSource(){let{topic:e=null,source:t=null}=this.selection??{},i=e===null?void 0:this.sources.get(e);if(!i?.size)return null;let a=t===null?void 0:i.get(t);return t!==null&&a?[t,a]:i.entries().next().value??null}sourceHistory(e,t){return this.newestFirst(e).filter(i=>i.source===t)}add(e){let t=so(e),i=`${ge(H(e,"topic"))}\0${ge(H(e,"id"))}`,a=H(e,"received_at"),n={sequence:this.sequence++,group:t,source:i,sourceLabel:no(e),topic:ge(H(e,"topic")),received:typeof a=="number"?a:Date.now(),state:ge(H(e,"state")),operation:ge(H(e,"operation")),...ro(e),text:JSON.stringify(e,null,2),event:e},r=this.entries.length+1-ao;this.entries=[...r>0?this.entries.slice(r):this.entries,n],this.groups.has(t)||(this.groups=new Set(this.groups).add(t));let c=new Map(this.sources.get(t)),l=c.get(i)?.count??0;c.set(i,{latest:n,count:l+1}),this.sources=new Map(this.sources).set(t,c),this.received=!0}renderNextFrame(){this.frameRequested||(this.frameRequested=!0,this.schedule(()=>{this.frameRequested=!1,this.changed()}))}show(e){if(this.open&&this.serial===e){this.active||this.start();return}this.close(),this.open=!0,this.serial=e,this.start()}start(){this.open&&(this.state="connecting",this.error="",this.received=!1,this.transport=null,this.fellBack=!1,this.dropped=0,this.active=!0,this.connection.startEvents(this.serial,{onEvent:e=>this.add(e),onReady:()=>{this.state="live"},onError:e=>{this.active=!1,this.state="error",this.error=e},onReconnecting:()=>{this.state="connecting",this.received=!1,this.fellBack=!0},onTransport:e=>{this.transport=e},onDropped:e=>{this.dropped=e}}))}droppedMessage(){if(!this.dropped)return"";let e=this.dropped.toLocaleString("en-US"),t=this.dropped===1?"event was":"events were";return`${e} ${t} dropped because events arrived faster than they could be shown.`}status(){if(this.state==="error")return this.error;let e=this.transport==="websocket"?" via WebSocket":this.transport==="rtsp"?this.fellBack?" via RTSP (WebSocket failed)":" via RTSP":"";return this.state==="connecting"?`Connecting to event stream${e}\u2026`:`Live events${e}`}select(e){this.selection={topic:e,source:null}}selectSource(e){this.selection&&(this.selection={...this.selection,source:e})}closeSelection(){this.selection=null}suspend(){this.connection.stopEvents(),this.active=!1,this.received=!1,this.open&&(this.state="connecting")}close(){this.connection.stopEvents(),this.open=!1,this.active=!1,this.serial="",this.entries.length&&(this.entries=[]),this.groups.size&&(this.groups=new Set),this.sources.size&&(this.sources=new Map),this.selection=null,this.error="",this.received=!1}};var lo=2e3,li=class{constructor(e,t){this.connection=e;this.host=t;this.open=!1;this.serial="";this.entries=[];this.error="";this.request=new x;A(this,["open","serial","entries","error"],()=>t.requestUpdate())}toggle(e,t){e!==this.serial&&this.reset(),this.serial=e,this.open=t,t?this.load():this.stop()}resume(){this.open&&this.serial&&this.load()}reset(){this.stop(),this.open=!1,this.serial="",this.entries=[],this.error=""}async clear(){let e=this.serial;if(!e||!this.host.connected())return;let t=this.request.start();try{await Is(this.connection,e),t()&&(this.entries=[],this.error="")}catch(i){t()&&(this.error=i.message)}finally{t()&&this.schedule()}}async load(){this.stop();let e=this.serial;if(!this.host.connected())return;let t=this.request.start();try{let i=await Ts(this.connection,e);t()&&(this.entries=i.slice().reverse(),this.error="")}catch(i){t()&&(this.error=i.message)}finally{t()&&this.schedule()}}schedule(){clearTimeout(this.timer),this.open&&this.host.connected()&&(this.timer=setTimeout(()=>{this.load()},lo))}stop(){clearTimeout(this.timer),this.timer=void 0,this.request.cancel()}};var Dn=(s,e,t)=>{let i=new Map;for(let a=e;a<=t;a++)i.set(s[a],a);return i},Qe=$e(class extends se{constructor(s){if(super(s),s.type!==Pt.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,e,t){let i;t===void 0?t=e:e!==void 0&&(i=e);let a=[],n=[],r=0;for(let c of s)a[r]=i?i(c,r):r,n[r]=t(c,r),r++;return{values:n,keys:a}}render(s,e,t){return this.dt(s,e,t).values}update(s,[e,t,i]){let a=Ja(s),{values:n,keys:r}=this.dt(e,t,i);if(!Array.isArray(a))return this.ut=r,n;let c=this.ut??=[],l=[],p,u,h=0,f=a.length-1,m=0,g=n.length-1;for(;h<=f&&m<=g;)if(a[h]===null)h++;else if(a[f]===null)f--;else if(c[h]===r[m])l[m]=ne(a[h],n[m]),h++,m++;else if(c[f]===r[g])l[g]=ne(a[f],n[g]),f--,g--;else if(c[h]===r[g])l[g]=ne(a[h],n[g]),_e(s,l[g+1],a[h]),h++,g--;else if(c[f]===r[m])l[m]=ne(a[f],n[m]),_e(s,a[h],a[f]),f--,m++;else if(p===void 0&&(p=Dn(r,m,g),u=Dn(c,h,f)),p.has(c[h]))if(p.has(c[f])){let b=u.get(r[m]),$=b!==void 0?a[b]:null;if($===null){let v=_e(s,a[h]);ne(v,n[m]),l[m]=v}else l[m]=ne($,n[m]),_e(s,a[h],$),a[b]=null;m++}else zt(a[f]),f--;else zt(a[h]),h++;for(;m<=g;){let b=_e(s,l[g+1]);ne(b,n[m]),l[m++]=b}for(;h<=f;){let b=a[h++];b!==null&&zt(b)}return this.ut=r,It(s,l),B}});function co(s){return s.status===null?s.error:`HTTP ${s.status}`}function po(s){return s.status===null||s.status>=400}function uo(s){let e=o`<time>${ve(s.started_at*1e3)}</time>
    <code>${s.method} ${s.path}</code> ·
    <span class=${po(s)?"request-failed":""}
      >${co(s)}</span
    >
    · ${s.duration_ms} ms`;return o`<li>
    ${s.body||s.response?o`<details>
            <summary>${e}</summary>
            ${s.body?o`<p>Sent</p>
                    <pre>${s.body}</pre>`:d}
            ${s.response?o`<p>Received</p>
                    <pre>${s.response}</pre>`:d}
          </details>`:o`<div class="request-line">${e}</div>`}
  </li>`}function Rn(s,e,t){let i=s.open&&s.serial===e,a=i?s.entries:[];return o`<details
    class="device-requests"
    ?open=${i}
    @toggle=${n=>{let r=n.currentTarget;r.open!==i&&s.toggle(e,r.open)}}
  >
    <summary>Device requests</summary>
    <p>
      The latest requests this server sent to the device, newest first.
      Passwords and tokens are redacted.
    </p>
    ${i&&s.error?o`<p class="error" role="alert">${s.error}</p>`:d}
    ${i&&!a.length&&!s.error?o`<p>No requests recorded yet.</p>`:d}
    <ol class="device-request-list">
      ${Qe(a,n=>`${n.started_at}:${n.method}:${n.path}`,uo)}
    </ol>
    <div class="actions">
      <axis-button
        ?disabled=${!t||!a.length}
        @click=${()=>{s.clear()}}
        >Clear requests</axis-button
      >
    </div>
  </details>`}var Fn=k`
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
`;var ci=class{constructor(e){this.host=e}key(e){return`view:${e}`}loadCache(e){return this.host.deviceViews.loadCache(e,t=>Hs(this.host.connection,e,t),t=>this.hydrate(e,t),()=>this.host.devices().some(t=>t.serial===e))}hydrate(e,t){let i=this.host.devices().find(n=>n.serial===e);if(!i)return;let a=this.host.deviceViews.hydrate(i,t);this.host.applications.hydrate(e,t,a)}syncLoading(){if(this.host.events.open){this.host.state.loading=null;return}let e=this.key(this.host.state.deviceView),t=!this.host.interfaces.state.detailsOpen||this.host.interfaces.state.selected===null?null:this.host.interfaces.readKey(this.host.interfaces.state.selected),i=this.host.deviceViews.pending(this.host.state.selected,e)?e:t&&this.host.deviceViews.pending(this.host.state.selected,t)?t:null;this.host.state.loading=i===null?null:i===e?"view":"interface"}async read(e,t,i,a){return this.host.state.error="",this.host.deviceViews.read(e,t,i,a,()=>this.host.devices().some(n=>n.serial===e))}async show(e,t,i=!1){if(this.host.applications.applicationPending)return;if(this.host.interfaces.hide(),t==="Events"){this.host.applications.applicationsOpen&&this.host.applications.closeApplications(),this.host.state.selected=e,this.host.state.error="",this.host.state.loading=null,this.host.events.show(e);return}if(this.host.events.close(),t==="Applications")return this.host.applications.openApplications(e,i);if(this.host.applications.applicationsOpen&&this.host.applications.closeApplications(),this.host.state.selected!==e&&(this.host.state.selected=e,this.host.interfaces.update({selected:null})),this.host.state.deviceView!==t){let l=this.host.root().querySelector(".dialog-content");l&&(l.scrollTop=0)}this.host.state.selected=e,this.host.state.deviceView=t,this.loadCache(e);let a=this.key(t);if(this.syncLoading(),!i&&this.host.deviceViews.pending(e,a)){this.syncLoading();return}let n=this.host.deviceViews.refresh(e,t),r=this.host.deviceViews.data(e),c=t==="Health"?!!r.health:t==="APIs"?!!r.apis:!!r.interfaces;if(!i&&n?.error){this.host.deviceViews.clearPersisted(e,t),this.useCached();return}if(!i&&c&&!n?.persisted){t==="APIs"&&r.apis?.some(l=>l.id==="device-config")&&!r.interfaceResults?.has("device_configuration")&&!this.host.deviceViews.pending(e,"interface:device_configuration")&&!this.host.deviceViews.resultRefresh(e,"device_configuration")?.error&&this.host.interfaces.refreshConfigurationCatalog(e),this.useCached();return}return!i&&c&&n?.persisted&&this.host.deviceViews.clearPersisted(e,t),t==="Health"?this.read(e,a,()=>this.host.deviceViews.readCached(e,"Health",l=>Ns(this.host.connection,e,l)),l=>{let u=this.host.deviceViews.data(e).health,h=l.firmware_version.trim(),f=l.serial===e&&!!h&&!["unknown","<unknown>","none","n/a"].includes(h.toLowerCase()),m=this.host.capabilities.get(e),g=!f||m&&m.firmware!==l.firmware_version||u&&(u.serial!==l.serial||u.product!==l.product||u.model!==l.model||u.firmware_version!==l.firmware_version);g&&(f&&u&&(u.serial!==l.serial||u.product!==l.product||u.model!==l.model||u.firmware_version!==l.firmware_version)&&this.host.broadcastCacheMessage({type:"device-changed",serial:e}),this.host.applications.invalidateDeviceReadData(e,a),this.host.capabilities.delete(e),this.host.applications.forget(e),m=void 0,this.host.state.selected===e&&this.host.interfaces.update({selected:null})),f&&!m&&(m={firmware:l.firmware_version},this.host.capabilities.set(e,m)),f&&!g&&m?.firmware===l.firmware_version&&this.host.deviceViews.restoreCapabilities(e),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),health:l}),this.host.serverSettings.loadFirmwareCatalog(),this.host.state.selected===e&&this.host.applications.applicationSupported===null&&this.host.applications.ensureApplicationSupport(e)}):t==="APIs"?this.read(e,a,()=>this.host.deviceViews.readCached(e,"APIs",l=>js(this.host.connection,e,l)),l=>{this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),apis:l}),l.some(p=>p.id==="device-config")?this.host.interfaces.refreshConfigurationCatalog(e):this.host.deviceViews.invalidateResult(e,"device_configuration")}):this.read(e,a,()=>this.host.deviceViews.readCached(e,"Interfaces",l=>Ws(this.host.connection,e,l)),l=>{let p=new Set(l.filter(h=>h.supported&&h.name!=="applications").map(h=>h.name)),u=new Map(this.host.deviceViews.data(e).interfaceResults);for(let h of u.keys())p.has(h)||u.delete(h);this.host.deviceViews.retainResults(e,p),this.host.deviceViews.setData(e,{...this.host.deviceViews.data(e),interfaces:l,interfaceResults:u}),i&&this.host.state.selected===e&&this.host.state.deviceView==="Interfaces"&&this.host.interfaces.update({selected:null})})}useCached(){this.host.state.error="",this.syncLoading()}};function it(s){return s==="Health"?"Device information":s}var ho=["data","views","withheld","results","pendingReads","warnings"];function os(s,e,t){s.views={...s.views,[e]:t}}function Mn(s,e,t){s.results=new Map(s.results).set(e,t)}function et(s,e,t){if(s.pendingReads.has(e)===t)return;let i=new Set(s.pendingReads);t?i.add(e):i.delete(e),s.pendingReads=i}function tt(s,e,t){if(s.warnings.get(e)===t)return;let i=new Map(s.warnings);t===void 0?i.delete(e):i.set(e,t),s.warnings=i}var di=class{constructor(e){this.changed=e;this.devices=new Map;A(this,["devices"],e)}state(e){let t=this.devices.get(e);return t||(t={data:{},views:{},results:new Map,reads:new Ue,pendingReads:new Set,cacheRequest:new x,cacheLoaded:!1,warnings:new Map,warningRequests:new Ue},A(t,ho,this.changed),this.devices.set(e,t)),t}data(e){return this.state(e).data}setData(e,t){this.state(e).data=t}refresh(e,t){return this.state(e).views[t]}setRefresh(e,t,i){os(this.state(e),t,i)}clearPersisted(e,t){let i=this.state(e).views[t];i?.persisted&&os(this.state(e),t,{...i,persisted:!1})}resultRefresh(e,t){return this.state(e).results.get(t)}invalidateResult(e,t){let i=this.state(e),a=`interface:${t}`;i.reads.cancel(a),et(i,a,!1);let n=i.results.get(t);n&&Mn(i,t,{...n,stale:!0})}retainResults(e,t){let i=this.state(e);[...i.results.keys()].some(a=>!t.has(a))&&(i.results=new Map([...i.results].filter(([a])=>t.has(a))));for(let a of i.reads.keys())a.startsWith("interface:")&&!t.has(a.slice(10))&&(i.reads.cancel(a),et(i,a,!1))}pending(e,t){return this.state(e).pendingReads.has(t)}status(e,t){if(this.pending(e,`view:${t}`))return"fetching";let i=this.state(e),a=t==="Health"?i.data.health:t==="APIs"?i.data.apis:i.data.interfaces,n=i.views[t];return n?.error?"error":a===void 0?"none":n&&!n.stale?"fresh":"cached"}resultStatus(e,t){if(this.pending(e,`interface:${t}`))return"fetching";let i=this.state(e),a=i.results.get(t);return a?.error?"error":i.data.interfaceResults?.has(t)?a&&!a.stale?"fresh":"cached":"none"}async read(e,t,i,a,n){let r=this.state(e),c=r.reads.start(t);et(r,t,!0);let l=()=>this.devices.get(e)===r&&c()&&n(),p=t.startsWith("view:")?t.slice(5):void 0,u=t.startsWith("interface:")?t.slice(10):void 0,h=()=>p?r.views[p]:u===void 0?void 0:r.results.get(u),f=m=>{p?os(r,p,m):u!==void 0&&Mn(r,u,m)};try{let m=await i();l()&&(a(m),f({refreshedAt:Date.now(),stale:!1,error:"",persisted:!1}))}catch(m){l()&&f({refreshedAt:h()?.refreshedAt??null,stale:!0,error:m.message,persisted:!1})}finally{this.devices.get(e)===r&&c()&&et(r,t,!1)}}cancel(e,t){for(let[i,a]of this.devices)if(!(e!==void 0&&i!==e))for(let n of a.reads.keys())n!==t&&(a.reads.cancel(n),et(a,n,!1),n.startsWith("view:")&&a.warningRequests.cancel(n.slice(5)))}markStale(e){this.cancel(e);for(let[t,i]of this.devices)e!==void 0&&t!==e||(i.views=Object.fromEntries(Object.entries(i.views).map(([a,n])=>[a,{...n,stale:!0}])),i.results=new Map([...i.results].map(([a,n])=>[a,{...n,stale:!0}])),i.withheld=void 0)}clearData(e,t=!1,i){this.cancel(e,i),this.invalidateCache(e);let a=this.state(e);a.data={},a.withheld=void 0,a.views=t&&a.views.Health?{Health:a.views.Health}:{},a.results=new Map}dismiss(e,t){this.cancel(e),this.invalidateCache(e);let i=this.state(e);i.withheld=t?{apis:i.data.apis??i.withheld?.apis,interfaces:i.data.interfaces??i.withheld?.interfaces,apiRefresh:i.data.apis===void 0?i.withheld?.apiRefresh:i.views.APIs,interfaceRefresh:i.data.interfaces===void 0?i.withheld?.interfaceRefresh:i.views.Interfaces}:void 0,i.data={},i.views={},i.results=new Map}restoreCapabilities(e){let t=this.state(e),i=t.withheld;if(!i)return;let a={...t.data},n={...t.views};a.apis===void 0&&i.apis!==void 0&&(a.apis=i.apis,i.apiRefresh&&(n.APIs=i.apiRefresh)),a.interfaces===void 0&&i.interfaces!==void 0&&(a.interfaces=i.interfaces,i.interfaceRefresh&&(n.Interfaces=i.interfaceRefresh)),t.data=a,t.views=n,t.withheld=void 0}remove(e){if(!this.devices.has(e))return;let t=new Map(this.devices);t.delete(e),this.devices=t}clear(){this.devices=new Map}retain(e){[...this.devices.keys()].some(t=>!e.has(t))&&(this.devices=new Map([...this.devices].filter(([t])=>e.has(t))))}invalidateCache(e){let t=this.state(e);t.cacheRequest.cancel(),t.cacheLoad=void 0,t.cacheLoaded=!1,t.warnings.size&&(t.warnings=new Map),t.warningRequests.cancelAll()}warnings(e,t){return[...this.state(e).warnings.entries()].filter(([i])=>i==="cache"||i===t||i.startsWith(`${t}:`)).map(([,i])=>i)}async readCached(e,t,i,a=""){let n=this.state(e),r=a?`${t}:${a}`:t,c=n.warningRequests.start(r),l=()=>this.devices.get(e)===n&&c(),p=!1,u=await i(h=>{p=!0,l()&&tt(n,r,h)});return!p&&l()&&tt(n,r,void 0),u}loadCache(e,t,i,a){let n=this.state(e);if(n.cacheLoaded)return Promise.resolve();if(n.cacheLoad)return n.cacheLoad;let r=n.cacheRequest.start(),c=()=>this.devices.get(e)===n&&r()&&a(),l=!1,p=t(u=>{l=!0,c()&&tt(n,"cache",u)}).then(({views:u})=>{c()&&(n.cacheLoaded=!0,l||tt(n,"cache",void 0),i(u))}).catch(u=>{c()&&tt(n,"cache",`Saved view data is unavailable: ${u.message}`)}).finally(()=>{c()&&(n.cacheLoad=void 0)});return n.cacheLoad=p,p}hydrate(e,t){let i=this.state(e.serial),a={...i.data},n={...i.views},r=t.health?.data,c=!a.health||!r||r.serial===e.serial&&r.firmware_version===a.health.firmware_version;return t.health&&!a.health&&(a.health={...t.health.data,target:e},n.Health={refreshedAt:t.health.refreshed_at,stale:!0,error:n.Health?.error??"",persisted:!0}),c&&t.apis&&!a.apis&&(a.apis=t.apis.data,n.APIs={refreshedAt:t.apis.refreshed_at,stale:!0,error:n.APIs?.error??"",persisted:!0}),c&&t.interfaces&&!a.interfaces&&(a.interfaces=t.interfaces.data,n.Interfaces={refreshedAt:t.interfaces.refreshed_at,stale:!0,error:n.Interfaces?.error??"",persisted:!0}),i.data=a,i.views=n,c}};var Tn=[{key:"admin",label:"Administrator",type:"boolean"},{key:"operator",label:"Operator",type:"boolean"},{key:"viewer",label:"Viewer",type:"boolean"},{key:"ptz",label:"PTZ access",type:"boolean"}],In={io_port_management:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"state",label:"Circuit state",type:"string"},{key:"normal_state",label:"Normal circuit state",type:"string"},{key:"usage",label:"Usage",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"},{key:"readonly",label:"Read-only",type:"boolean"}]},light_control:{label:"Lights",singular:"Light",empty:"No lights reported.",fields:[{key:"light_type",label:"Type",type:"string"},{key:"enabled",label:"Enabled",type:"boolean"},{key:"light_state",label:"Light state",type:"boolean",onOff:!0},{key:"number_of_leds",label:"Number of LEDs",type:"number"},{key:"automatic_intensity_mode",label:"Automatic intensity",type:"boolean"},{key:"automatic_angle_of_illumination_mode",label:"Automatic illumination angle",type:"boolean"},{key:"synchronize_day_night_mode",label:"Synchronize with day/night mode",type:"boolean"},{key:"error",label:"Error reported",type:"boolean"},{key:"error_info",label:"Error details",type:"string"}]},pir_sensor_configuration:{label:"PIR sensors",singular:"Sensor",empty:"No PIR sensors reported.",fields:[{key:"sensitivity",label:"Sensitivity",type:"number"},{key:"configurable",label:"Sensitivity configurable",type:"boolean"}]},port_cgi:{label:"I/O ports",singular:"Port",empty:"No I/O ports reported.",named:!0,fields:[{key:"direction",label:"Direction",type:"string"},{key:"input_trigger",label:"Input trigger condition",type:"string"},{key:"output_active",label:"Active output condition",type:"string"},{key:"configurable",label:"Configurable",type:"boolean"}]},users:{label:"Users",singular:"User",empty:"No users reported.",idAsTitle:!0,fields:Tn},user_groups:{label:"Current account",singular:"User",empty:"No current account reported.",idAsTitle:!0,keyIsNotId:!0,fields:Tn}};function st(s){return s!==null&&typeof s=="object"&&!Array.isArray(s)}function zn(s,e){return s==null||s===""?"Not reported":typeof s=="boolean"?e.onOff?s?"On":"Off":s?"Yes":"No":String(s)}function qn(s,e,t,i){let a=Object.hasOwn(In,s)?In[s]:void 0;if(!a)return null;if(!st(e))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;let n=[],r={id:"string"};a.named&&(r.name="string");for(let{key:l,type:p}of a.fields)r[l]=p;for(let[l,p]of Object.entries(e)){if(!st(p)||typeof p.id!="string"||!a.keyIsNotId&&p.id!==l||Object.entries(p).some(([u,h])=>u==="port_settings"&&s==="port_cgi"?!st(h)||Object.values(h).some(f=>typeof f!="string"):!Object.hasOwn(r,u)||h!==null&&(typeof h!==r[u]||typeof h=="number"&&!Number.isFinite(h))))return o`<pre>${JSON.stringify(e,null,2)}</pre>`;n.push([l,p])}if(!n.length)return o`<p>${a.empty}</p>`;let c=(l,p)=>a.idAsTitle&&typeof p.id=="string"&&p.id?p.id:a.named&&typeof p.name=="string"&&p.name?p.name:`${a.singular} ${l}`;return o`
    <h3>${a.label}</h3>
    <ul class="group-list" role="list" aria-label=${a.label}>
      ${E(n,([l,p])=>c(l,p)).map(([l,p])=>{let u=p.sensitivity,h=o`<dl>
            ${a.idAsTitle?null:o`<dt>ID</dt>
                    <dd>${l}</dd>`}
            ${a.fields.map(m=>o`
                <dt>${m.label}</dt>
                <dd>
                  ${s==="pir_sensor_configuration"&&m.key==="sensitivity"&&typeof u=="number"?Xe(u):zn(p[m.key],m)}
                </dd>
              `)}
            ${s==="port_cgi"&&st(p.port_settings)?Ge.filter(m=>!["direction","input_trigger","output_active"].includes(m.key)&&Object.hasOwn(p.port_settings,m.key)).map(m=>o`<dt>${m.label}</dt>
                          <dd>
                            ${zn(p.port_settings[m.key],{...m,type:"string"})}
                          </dd>`):null}
          </dl>`,f=s==="io_port_management"&&typeof p.direction=="string"&&typeof p.name=="string"&&typeof p.normal_state=="string"&&typeof p.state=="string"&&typeof p.usage=="string"&&typeof p.configurable=="boolean"&&typeof p.readonly=="boolean"?{direction:p.direction,name:p.name,normal_state:p.normal_state,state:p.state,usage:p.usage,configurable:p.configurable,readonly:p.readonly}:void 0;if(i&&(f||s==="port_cgi"&&typeof p.configurable=="boolean"&&(p.port_settings===void 0||st(p.port_settings))&&Object.entries(p.port_settings??{}).every(([m,g])=>Ge.some(b=>b.key===m)&&typeof g=="string")&&/^(0|[1-9]\d*)$/.test(l))){let m=f?{name:f.name,usage:f.usage,direction:f.direction,normal_state:f.normal_state}:p.port_settings??{},g=(f?ns:Ge).filter(({key:S})=>Object.hasOwn(m,S)&&(f||p.configurable||S!=="direction"&&S!=="usage")),b=p.direction==="output",$=f?["open","closed"].includes(f.state)&&["open","closed"].includes(f.normal_state)?f.state!==f.normal_state:void 0:i.states?.[l],v=i.enabled&&!f?.readonly;if(!g.length&&!b)return o`<li class="group">
                <h4>${c(l,p)}</h4>
                ${h}
              </li>`;let y=i.edit?.id===l?i.edit:null,z=y?rs(y):!0;return o`<li class="edit-pair">
              <div class="group">
                <div class="split">
                  <h4>${c(l,p)}</h4>
                  <div class="actions">
                    ${b?o`<label>
                            <input
                              type="checkbox"
                              role="switch"
                              .checked=${$===!0}
                              ?disabled=${!v||!!i.edit||typeof $!="boolean"}
                              @change=${S=>{let I=S.currentTarget,De=$;I.checked=De===!0,typeof De=="boolean"&&(f?i.toggleManaged(l,f):i.toggle(l,De))}}
                            />
                            ${typeof $=="boolean"?"Output active":"Output state unavailable"}
                          </label>`:null}
                    ${!y&&g.length?o`<axis-button
                            data-port-edit=${l}
                            ?disabled=${!v||!!i.edit}
                            @click=${()=>i.start(l,p.configurable===!0,m,f)}
                            >Edit configuration</axis-button
                          >`:null}
                  </div>
                </div>
                ${h}
              </div>
              ${y?o`<section
                      class="group"
                      aria-label=${`Port ${l} configuration controls`}
                    >
                      <h4>Configure port</h4>
                      ${f?o`<p>Changing direction or normal circuit state cancels a running sequence. Changing an output's normal state may also change its circuit.</p>`:null}
                      ${g.map(S=>S.options?o`<label
                              >${S.label}
                              <select
                                data-port-field
                                ?disabled=${!v||f&&S.key==="direction"&&!f.configurable}
                                @change=${I=>i.change(S.key,I.target.value)}
                              >
                                ${S.options.includes(y.values[S.key])?null:o`<option
                                        value=${y.values[S.key]}
                                        selected
                                      >
                                        ${y.values[S.key]}
                                      </option>`}
                                ${S.options.map(I=>o`<option value=${I} ?selected=${I===y.values[S.key]}>${I}</option>`)}
                              </select>
                            </label>`:o`<label
                              >${S.label}
                              <input
                                data-port-field
                                type="text"
                                inputmode=${"integer"in S&&S.integer?"numeric":"text"}
                                .value=${y.values[S.key]}
                                ?disabled=${!v}
                                aria-invalid=${"integer"in S&&S.integer&&!/^-?\d+$/.test(y.values[S.key])}
                                @input=${I=>i.change(S.key,I.target.value)}
                              />
                            </label>`)}
                      ${z?null:o`<p class="error" role="alert">Enter valid port settings.</p>`}
                      <div class="actions">
                        <axis-button
                          variant="brand"
                          ?disabled=${!v||!z||!Object.keys(Jt(y)).length}
                          @click=${i.save}
                          >Save configuration</axis-button
                        >
                        <axis-button ?disabled=${!v} @click=${i.cancel}
                          >Cancel</axis-button
                        >
                      </div>
                    </section>`:null}
            </li>`}if(s==="pir_sensor_configuration"&&t&&p.configurable===!0&&typeof u=="number"&&u>=0&&u<=1&&Number.isSafeInteger(Number(l))&&String(Number(l))===l){let m=t.edit?.id===l?t.edit:null,g=Number(m?.value),b=!!m?.value.trim()&&Number.isFinite(g)&&g>=0&&g<=1;return o`<li class="edit-pair">
              <div class="group">
                <div class="split">
                  <h4>${c(l,p)}</h4>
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
                      class="group"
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
                          @input=${$=>t.change($.target.value)}
                        />
                      </label>
                      <label>
                        Value
                        <input
                          type="text"
                          inputmode="decimal"
                          .value=${m.value}
                          ?disabled=${!t.enabled}
                          aria-invalid=${!b}
                          @input=${$=>{let v=$.target,y=/^[+-]?\d*\.\d{3,}(?:e[+-]?\d+)?$/i.test(v.value)&&Number.isFinite(Number(v.value));y&&(v.value=Xe(Number(v.value))),t.change(v.value,y)}}
                        />
                      </label>
                      ${b?null:o`<p class="error" role="alert">Enter a sensitivity from 0 to 1.</p>`}
                      <div class="actions">
                        <axis-button
                          variant="brand"
                          ?disabled=${!t.enabled||!b||g===Number(Xe(m.previous))}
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
            </li>`}return o`<li class="group">
            <h4>${c(l,p)}</h4>
            ${h}
          </li>`})}
    </ul>
  `}var pi=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i}renderFirmware(e,t,i){if(!Ke(i))return o`<p class="error" role="alert">
        Invalid firmware status response.
      </p>`;let a=this.interfaces.state,n=i.status,r=n.active_firmware_part===null,c=t&&!a.firmwarePending&&this.views.resultStatus(e.serial,"firmware_management")==="fresh",l=n.inactive_firmware_version,p=a.firmwareConfirm,u=(m,g,b,$)=>o`<div class="firmware-action">
          <axis-button
            ?disabled=${!c}
            @click=${()=>this.interfaces.update({firmwareConfirm:g,firmwareMessage:""})}
            >${m}</axis-button
          >
          <span class="application-info">
            <span>${$}</span>
            <span class="api-method">firmware_management · ${b}</span>
          </span>
        </div>
        ${p===g?this.renderConfirm(e,c):d}`,h=[["Previous firmware",l??""],["Last upgrade",n.last_upgrade_at??""],["Pending commit",n.pending_commit??""]].filter(m=>m[1]!==""),f=!r&&n.is_committed===!1;return o`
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
                    >`:d}
        </div>
        ${h.length?o`<dl class="firmware-facts">
                ${h.map(([m,g])=>o`<dt>${m}</dt>
                      <dd>${g}</dd>`)}
              </dl>`:d}
        ${r?d:o`<details>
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
        ${xa(this.host.online,e.serial,this.host.online.result?.devices[e.serial]?.model||e.model,n.active_firmware_version,t)}
      </section>
      <p class="application-meta">
        Firmware actions require administrator access. Refresh status before
        making changes.
      </p>
      ${f?o`<section class="firmware-actions" aria-label="Commit">
              <h3>Commit</h3>
              ${u("Commit firmware","commit","commit",`Keep ${n.active_firmware_version} as the running firmware.`)}
              ${n.time_to_rollback!==null?u("Stop automatic rollback","stop_auto","stopAuto","Stop the rollback timer without committing."):d}
            </section>`:d}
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
            </section>`:d}
      ${r?d:o`<section
              class="firmware-actions firmware-danger"
              aria-label="Danger zone"
            >
              <h3>Danger zone</h3>
              ${l!==null&&n.is_committed===!0?u("Purge previous firmware","purge","purge",`Remove ${l}; rolling back is no longer possible.`):d}
              ${u("Factory default","factory_default","factoryDefault","Reset settings and applications. A hard reset also resets the network address.")}
            </section>`}
    `}renderConfirm(e,t){let i=this.interfaces.state,a=i.firmwareConfirm;return o`<div class="firmware-confirm">
      <p role="alert">
        Confirm ${a?.replace("_"," ")} for ${M(e)}
        (${e.serial}).
        ${a==="rollback"?"The device reboots and restores the previous configuration; application data is not rolled back.":""}
        ${a==="purge"?"The previous firmware is removed and rollback will no longer be possible.":""}
        ${a==="stop_auto"?"Stopping the timer does not commit the firmware.":""}
        ${a==="factory_default"?"The device reboots and removes or resets applications. Hard reset also resets the network address.":""}
      </p>
      ${a==="factory_default"?o`<label
              >Reset mode
              <select
                .value=${i.firmwareMode==="hard"?"hard":"soft"}
                ?disabled=${i.firmwarePending}
                @change=${n=>this.interfaces.update({firmwareMode:n.currentTarget.value==="hard"?"hard":"soft"})}
              >
                <option value="soft">Soft</option>
                <option value="hard">Hard</option>
              </select></label
            >`:d}
      <div class="actions">
        <axis-button
          variant=${a==="factory_default"||a==="purge"?"danger":"brand"}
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
    </div>`}renderFirmwareUpgrade(e,t){let i=this.interfaces.state,a=this.interfaces.firmware,n=this.views.data(e.serial).interfaceResults?.get("firmware_management"),r=Ke(n)?n.status:null,c=r?.active_firmware_part===null,l=t&&!i.firmwarePending&&r!==null&&r.is_committed!==!1&&this.views.resultStatus(e.serial,"firmware_management")==="fresh",p=[...this.interfaces.firmwareMatches(e.serial)].sort((v,y)=>Q(v.image.version,y.image.version)),u=i.firmwareImage?p.find(v=>v.image.filename===i.firmwareImage?.filename)??null:null,h=i.firmwareImage?i.firmwareImage.version||i.firmwareImage.filename:i.firmwareFile?.name??"",f=["default","never"].includes(i.firmwareRollback)?i.firmwareRollback:"minutes",m={none:"Keep settings",soft:"Soft factory default",hard:"Hard factory default"}[i.firmwareMode],g={default:"commit by device default",never:"commit manually",boot:"commit on boot",started:"commit after startup"}[i.firmwareCommit],b=f==="default"?"default rollback":f==="never"?"no automatic rollback":`roll back after ${i.firmwareRollback||"?"} minutes`,$=v=>v==="newer"?o`<span class="firmware-badge" data-kind="success">Newer</span>`:v==="older"?o`<span class="firmware-badge" data-kind="warning"
              >Older · downgrade</span
            >`:o`<span class="firmware-badge">Version unknown</span>`;return o`
      <axis-dialog
        class="firmware-upgrade"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"firmware-upgrade-dialog"}
        .heading=${`Upgrade ${M(e)}`}
        .closeDisabled=${i.firmwarePending}
        .preventDrops=${!0}
        @axis-close=${a.closeUpgrade}
        @axis-cancel=${a.closeUpgrade}
        .content=${o`
          <p class="firmware-upgrade-device">
            ${[e.model,e.serial,r?`running ${r.active_firmware_version}`:""].filter(Boolean).join(" \xB7 ")}
          </p>
          ${!l&&!i.firmwarePending?o`<p class="error" role="alert">Firmware status is not fresh, the device is disconnected, or the active firmware needs to be committed. Close this dialog and refresh the interface before upgrading.</p>`:d}
          <fieldset class="firmware-step" ?disabled=${!l}>
            <legend>1 · Choose an image</legend>
            ${p.map(v=>o`<label
                  class="firmware-choice"
                  ?data-selected=${v===u}
                >
                  <input
                    type="radio"
                    name="firmware-image"
                    .checked=${v===u}
                    @change=${()=>a.chooseImage(v)}
                  />
                  <span class="firmware-choice-text">
                    <span>${v.image.version||"Unknown version"}</span>
                    <span class="firmware-choice-meta"
                      >${v.image.filename} · server folder</span
                    >
                  </span>
                  ${$(v.comparison)}
                </label>`)}
            ${p.length?d:o`<p>No images for this model are in the firmware folder. Download one from Published releases, or upload a file.</p>`}
            <div
              class="firmware-choice firmware-upload"
              role="region"
              aria-label="Firmware file drop area"
              ?data-selected=${i.firmwareFile!==null}
              ?data-dragging=${i.firmwareDragging}
              @dragover=${v=>{v.preventDefault(),l&&v.dataTransfer?.types.includes("Files")&&(v.dataTransfer.dropEffect="copy",this.interfaces.update({firmwareDragging:!0}))}}
              @dragleave=${v=>{(!(v.relatedTarget instanceof Node)||!v.currentTarget.contains(v.relatedTarget))&&this.interfaces.update({firmwareDragging:!1})}}
              @drop=${v=>{if(v.preventDefault(),this.interfaces.update({firmwareDragging:!1}),!!l){if(!v.dataTransfer?.files.length){this.interfaces.update({firmwareFile:null,firmwareImage:null,firmwareFileError:"Drop one firmware file."});return}a.selectFile(v.dataTransfer.files)}}}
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
                @change=${v=>{let y=v.currentTarget;a.selectFile(y.files),y.value=""}}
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
                    ${!c&&r?.inactive_firmware_version?o`<li>The previous firmware (${r.inactive_firmware_version}) is removed, even if the upgrade fails.</li>`:d}
                    ${i.firmwareDowngrade&&i.firmwareMode!=="hard"?o`<li class="update-warning">Keeping settings is not supported when downgrading; a hard factory default is recommended.</li>`:d}
                    <li>
                      ${i.firmwareMode==="none"?"Settings are kept.":i.firmwareMode==="soft"?"Settings are reset except the network address; applications are removed or reset.":"All settings are reset, including the network address; applications are removed."}
                    </li>
                  </ul>
                </section>`:d}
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
                      @change=${v=>{let y=v.currentTarget.value;(y==="none"||y==="soft"||y==="hard")&&this.interfaces.update({firmwareMode:y})}}
                    >
                      <option value="none">Keep settings</option>
                      <option value="soft" ?disabled=${c}>
                        Soft factory default
                      </option>
                      <option value="hard">Hard factory default</option>
                    </select>
                    ${c?d:o`<label for="firmware-commit">Commit</label>
                            <select
                              id="firmware-commit"
                              ?disabled=${!l}
                              .value=${i.firmwareCommit}
                              @change=${v=>{let y=v.currentTarget.value;(y==="default"||y==="never"||y==="boot"||y==="started")&&this.interfaces.update({firmwareCommit:y})}}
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
                                @change=${v=>{let y=v.currentTarget.value;this.interfaces.update({firmwareRollback:y==="minutes"?"":y,firmwareFileError:""})}}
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
                                    />`:d}
                            </span>`}
                  </div>`:d}
          </section>
          ${i.firmwareFileError?o`<p class="error" role="alert">${i.firmwareFileError}</p>`:d}
          ${i.firmwarePending?o`<p role="status">Uploading firmware and requesting upgrade…</p>`:d}
          <div class="firmware-upgrade-footer">
            <span class="api-method">firmware_management · upgrade</span>
            <div class="actions">
              <axis-button
                ?disabled=${i.firmwarePending}
                @click=${a.closeUpgrade}
                >Cancel</axis-button
              >
              <axis-button
                variant="brand"
                .busy=${i.firmwarePending}
                ?disabled=${!l||!h}
                @click=${()=>{this.interfaces.update({firmwareConfirm:"upgrade"}),a.write(e.serial)}}
                >${i.firmwareImage?`${i.firmwareDowngrade?"Downgrade":"Upgrade"} to ${h}`:i.firmwareFile?"Upgrade with file":"Choose an image"}</axis-button
              >
            </div>
          </div>
        `}
      ></axis-dialog>
    `}};var ui=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i}renderMdnsSd(e,t,i){let a=Qi(i);if(!a)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let n=this.interfaces.state,r=n.mdnsEdit?.serial===e.serial?n.mdnsEdit:null,c=r&&!n.mdnsPending&&(a.enabled!==r.previous.enabled||a.friendly_name!==r.previous.friendly_name),l=t&&!n.mdnsPending&&!n.mdnsScanPending&&!n.mdnsScanConfirming&&!r?.conflict&&!c&&this.views.resultStatus(e.serial,"device_configuration.mdnssd")==="fresh",p=Number(n.mdnsScanSeconds),u=/^\d+$/.test(n.mdnsScanSeconds)&&p>=1&&p<=15;return o`
      <p>
        Settings from the last interface read. Changes are not sent until saved.
      </p>
      <label>
        <input
          type="checkbox"
          data-mdns-field="enabled"
          .checked=${r&&r.values.enabled!==r.previous.enabled?r.values.enabled:a.enabled}
          ?disabled=${!l}
          @change=${h=>this.interfaces.mdns.change(e.serial,a,{field:"enabled",value:h.target.checked})}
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
      <div class="field-action">
        <label>
          Friendly name
          <input
            type="text"
            data-mdns-field="friendly_name"
            .value=${r&&r.values.friendly_name!==r.previous.friendly_name?r.values.friendly_name:a.friendly_name}
            ?disabled=${!l}
            @input=${h=>this.interfaces.mdns.change(e.serial,a,{field:"friendly_name",value:h.target.value})}
          />
        </label>
        ${r&&r.values.friendly_name!==r.previous.friendly_name?o`<axis-button
                variant="brand"
                ?disabled=${!l}
                @click=${()=>this.interfaces.mdns.save("friendly_name")}
                >Save friendly name</axis-button
              >`:d}
      </div>
      ${r?o`<div class="actions">
              <axis-button
                ?disabled=${n.mdnsPending}
                @click=${this.interfaces.mdns.cancel}
                >Discard changes</axis-button
              >
            </div>`:d}
      ${c&&!r?.conflict?o`<p class="error" role="alert">
              Settings changed since editing. Discard changes and review the
              latest values before trying again.
            </p>`:d}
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
        ${L("error",!u&&"Enter a whole number from 1 to 15 seconds.")}
        <div class="actions">
          <axis-button
            data-confirms="mdns-scan"
            ?disabled=${!t||n.mdnsPending||n.mdnsScanPending||n.mdnsScanConfirming||!!r||!u}
            @click=${()=>this.interfaces.update({mdnsScanConfirming:!0,mdnsScanError:""})}
            >Review scan</axis-button
          >
        </div>
        ${n.mdnsScanConfirming?U({id:"mdns-scan",question:`Scan for ${p} seconds for ${n.mdnsScanServices.trim()||"an empty service list"}?`,confirm:"Confirm scan",disabled:!t||n.mdnsScanPending,onConfirm:()=>{this.interfaces.mdns.scan(e.serial)},onCancel:()=>this.interfaces.update({mdnsScanConfirming:!1})}):d}
        ${n.mdnsScanPending?o`<p role="status">
                ${n.mdnsScanSerial===e.serial?"The device is scanning\u2026":"A scan on another device is still running\u2026"}
              </p>`:d}
        ${n.mdnsScanError?o`<p class="error" role="alert">${n.mdnsScanError}</p>`:d}
        ${n.mdnsScanResults?n.mdnsScanResults.length?o`<ul class="group-list" role="list">
                  ${n.mdnsScanResults.map(h=>o`<li class="group">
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
                                ${h.device_services.map(f=>o`<li class="group">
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
                </ul>`:o`<p>No devices found.</p>`:d}
      </section>
    `}};var hi=class{constructor(e){this.interfaces=e}renderSirenConfiguration(e,t,i){let a=fn(i);if(!a)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let n=this.interfaces.sirenConfig,r=a.functions.flatMap(c=>c.tasks.map(l=>({function:c,task:l})));return o`
      <h3>Running now</h3>
      <p>As of the last read; Refresh reads it again.</p>
      ${r.length?o`<ul class="group-list" role="list" aria-label="Running now">
              ${r.map(({function:c,task:l})=>this.task(e,t,c,l))}
            </ul>`:o`<p>Nothing is running.</p>`}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          @click=${()=>{n.send(e.serial,{action:"stop",stop_all:!0},"Stopped every task")}}
          >Stop all</axis-button
        >
      </div>
      ${this.startForm(e,t,a.functions)}
      <h3>Functions</h3>
      <ul class="group-list" role="list" aria-label="Functions">
        ${a.functions.map(c=>this.function(e,t,c))}
      </ul>
      ${a.maintenance.supported?o`<h3>Maintenance mode</h3>
              <p>
                ${a.maintenance.running?"Maintenance mode is on.":"Maintenance mode is off."}
              </p>
              <div class="actions">
                <axis-button
                  ?disabled=${!t}
                  @click=${()=>{n.send(e.serial,{action:"maintenance",running:!a.maintenance.running},a.maintenance.running?"Stopped maintenance mode":"Started maintenance mode")}}
                  >${a.maintenance.running?"Stop maintenance mode":"Start maintenance mode"}</axis-button
                >
              </div>`:d}
      <h3>Profiles</h3>
      ${a.profiles.length?o`<ul class="group-list" role="list" aria-label="Profiles">
              ${a.profiles.map(c=>this.profile(e,t,c,a.functions))}
            </ul>`:o`<p>No profiles are stored on the device.</p>`}
      ${this.profileForm(e,t)}
    `}setting(e,t,i){let a=this.interfaces.sirenConfig,n=a.value(i.key,i.current),r=i.current===""||i.options.some(([c])=>c===i.current)?i.options:[[i.current,i.current],...i.options];return o`<div class="field-action">
      <label
        >${i.label}
        <select
          ?disabled=${!t}
          @change=${c=>a.edit(i.key,c.currentTarget.value)}
        >
          ${i.empty!==void 0||i.current===""?o`<option value="" ?selected=${n===""}>
                  ${i.empty??"Not reported"}
                </option>`:d}
          ${r.map(([c,l])=>o`<option value=${c} ?selected=${c===n}>${l}</option>`)}
        </select>
      </label>
      <axis-button
        ?disabled=${!t||n===i.current||n===""&&i.empty===void 0}
        aria-label=${`Change ${i.label.toLowerCase()} of ${i.target}`}
        @click=${()=>{a.send(e.serial,i.change(n),`Changed ${i.label.toLowerCase()} of ${i.target}`)}}
        >Change</axis-button
      >
    </div>`}task(e,t,i,a){let n=i.name,r=`${n} task ${a.id}`,l=i.patterns.find(p=>p.name===a.pattern)?.intensities??[];return o`<li class="group">
      <h4>${a.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${n}</dd>
        <dt>Task ID</dt>
        <dd>${a.id}</dd>
        <dt>Intensity</dt>
        <dd>${a.intensity??"Not reported"}</dd>
        <dt>Priority</dt>
        <dd>${a.priority??"Not reported"}</dd>
        <dt>Left</dt>
        <dd>${a.durationLeft??"Not reported"}</dd>
        <dt>Profile</dt>
        <dd>${a.profile??"None"}</dd>
      </dl>
      ${l.length?this.setting(e,t,{key:`task:${n}:${a.id}:intensity`,label:"Intensity",target:r,current:a.intensity===null?"":String(a.intensity),options:l.map(p=>[String(p),String(p)]),change:p=>({action:"change-task",function:n,task_id:a.id,setting:"intensity",value:Number(p)})}):d}
      ${i.beamShape?.shapes.length?this.setting(e,t,{key:`task:${n}:${a.id}:beam`,label:"Beam shape",target:r,current:a.beamShape??"",options:i.beamShape.shapes.map(p=>[p,p]),change:p=>({action:"change-task",function:n,task_id:a.id,setting:"beam_shape",value:p})}):d}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          aria-label=${`Stop ${r}`}
          @click=${()=>{this.interfaces.sirenConfig.send(e.serial,{action:"stop",function:n,task_id:a.id},`Stopped ${r}`)}}
          >Stop</axis-button
        >
      </div>
    </li>`}function(e,t,i){let a=this.interfaces.sirenConfig;return o`<li class="group">
      <h4>${i.name}</h4>
      <dl>
        <dt>Kind</dt>
        <dd>${i.functionClass||"Not reported"}</dd>
        <dt>Power</dt>
        <dd>${i.limitedPower?"Limited; fewer intensities":"Full"}</dd>
        <dt>Patterns</dt>
        <dd>${i.patterns.length}</dd>
      </dl>
      ${i.beamShape?.shapes.length?this.setting(e,t,{key:`beam:${i.name}`,label:"Default beam shape",target:i.name,current:i.beamShape.current??"",options:i.beamShape.shapes.map(n=>[n,n]),change:n=>({action:"set-default-beam-shape",function:i.name,beam_shape:n})}):d}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          aria-label=${`Stop all on ${i.name}`}
          @click=${()=>{a.send(e.serial,{action:"stop",function:i.name},`Stopped ${i.name}`)}}
          >Stop</axis-button
        >
        ${i.healthCheck?o`<axis-button
                ?disabled=${!t}
                aria-label=${`Run the health check of ${i.name}`}
                title="The check may sound or light up the function."
                @click=${()=>{a.send(e.serial,{action:"health-check",function:i.name},`${i.name} health check`)}}
                >Health check</axis-button
              >`:d}
      </div>
    </li>`}remove(e,t,i){let a=this.interfaces.sirenConfig;return o`<axis-button
      data-confirms=${t}
      variant="danger"
      ?disabled=${!e||this.interfaces.state.sirenConfigRemoving===t}
      aria-label=${`Remove ${i}`}
      @click=${()=>a.confirmRemove(t)}
      >Remove</axis-button
    >`}removing(e,t,i,a,n){let r=this.interfaces.sirenConfig;return this.interfaces.state.sirenConfigRemoving!==i?d:U({id:i,question:`Remove ${a} from the device?`,confirm:"Confirm removal",variant:"danger",disabled:!t,onConfirm:()=>{r.send(e.serial,n,`Removed ${a}`)},onCancel:()=>r.confirmRemove(null)})}profile(e,t,i,a){let n=this.interfaces.sirenConfig,r=this.interfaces.state.sirenConfigFunctionDraft.profile===i.name,c=a.filter(l=>l.patterns.length&&!i.functions.some(p=>p.function===l.name));return o`<li class="group">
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
              ${i.functions.map(l=>this.profileFunction(e,t,i.name,l,a))}
            </ul>`:o`<p>The profile uses no functions yet.</p>`}
      ${r?this.functionForm(e,t,i.name,c):d}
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
              >`:d}
        ${this.remove(t,`profile:${i.name}`,`profile ${i.name}`)}
      </div>
      ${this.removing(e,t,`profile:${i.name}`,`profile ${i.name}`,{action:"remove-profile",profile:i.name})}
    </li>`}profileFunction(e,t,i,a,n){let r=n.find(p=>p.name===a.function),c=r?.patterns.find(p=>p.name===a.pattern)?.intensities??[],l=`${a.function} in ${i}`;return o`<li class="group">
      <h5>${a.function}: ${a.pattern||"Not reported"}</h5>
      <dl>
        <dt>Priority</dt>
        <dd>${a.priority??"Pattern default"}</dd>
      </dl>
      ${c.length?this.setting(e,t,{key:`profile:${i}:${a.function}:intensity`,label:"Intensity",target:l,current:a.intensity===null?"":String(a.intensity),options:c.map(p=>[String(p),String(p)]),change:p=>({action:"change-profile-function",profile:i,function:a.function,setting:"intensity",value:Number(p)})}):d}
      ${r?.beamShape?.shapes.length?this.setting(e,t,{key:`profile:${i}:${a.function}:beam`,label:"Beam shape",target:l,current:a.beamShape??"",empty:"The light's default",options:r.beamShape.shapes.map(p=>[p,p]),change:p=>({action:"change-profile-function",profile:i,function:a.function,setting:"beam_shape_override",value:p||null})}):d}
      <div class="actions">
        ${this.remove(t,`function:${i}:${a.function}`,`${a.function} from profile ${i}`)}
      </div>
      ${this.removing(e,t,`function:${i}:${a.function}`,`${a.function} from profile ${i}`,{action:"remove-profile-function",profile:i,function:a.function})}
    </li>`}functionForm(e,t,i,a){let n=this.interfaces.state.sirenConfigFunctionDraft,r=this.interfaces.sirenConfig,c=a.find(f=>f.name===n.function),l=c?.patterns.find(f=>f.name===n.pattern),p=(f,m,g)=>o`<option value=${f} ?selected=${f===g}>
        ${m}
      </option>`,u=f=>f===null?"Default":`Default (${f})`,h=f=>m=>r.changeFunction(f,m.currentTarget.value);return o`<div
      class="stack"
      role="group"
      aria-label=${`Add a function to ${i}`}
    >
      <label
        >Function
        <select ?disabled=${!t} @change=${h("function")}>
          ${p("","Choose a function",n.function)}
          ${a.map(f=>p(f.name,f.name,n.function))}
        </select>
      </label>
      <label
        >Pattern
        <select ?disabled=${!t||!c} @change=${h("pattern")}>
          ${p("","Choose a pattern",n.pattern)}
          ${(c?.patterns??[]).map(f=>p(f.name,f.name,n.pattern))}
        </select>
      </label>
      <label
        >Intensity
        <select
          ?disabled=${!t||!l?.intensities.length}
          @change=${h("intensity")}
        >
          ${p("",u(l?.defaultIntensity??null),n.intensity)}
          ${(l?.intensities??[]).map(f=>p(String(f),String(f),n.intensity))}
        </select>
      </label>
      <label
        >Priority
        <select
          ?disabled=${!t||!l?.priorities.length}
          @change=${h("priority")}
        >
          ${p("",u(l?.defaultPriority??null),n.priority)}
          ${(l?.priorities??[]).map(f=>p(String(f),String(f),n.priority))}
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
    </div>`}profileForm(e,t){let i=this.interfaces.state.sirenConfigProfileDraft,a=this.interfaces.sirenConfig;return o`<h3>Add a profile</h3>
      <div class="stack" role="group" aria-label="Add a profile">
        <label
          >Name
          <input
            .value=${i.name}
            maxlength="50"
            ?disabled=${!t}
            @input=${n=>a.changeProfile("name",n.currentTarget.value)}
          />
        </label>
        <label
          >Description (optional)
          <input
            .value=${i.description}
            maxlength="250"
            ?disabled=${!t}
            @input=${n=>a.changeProfile("description",n.currentTarget.value)}
          />
        </label>
        <label
          ><input
            type="checkbox"
            .checked=${i.resumeOnStartup}
            ?disabled=${!t}
            @change=${n=>a.changeProfile("resumeOnStartup",n.currentTarget.checked)}
          />
          Start the profile again when the device starts</label
        >
        <p>A new profile is empty; add its functions afterwards.</p>
        <div class="actions">
          <axis-button
            variant="brand"
            ?disabled=${!t||!i.name.trim()}
            @click=${()=>{a.addProfile(e.serial)}}
            >Add profile</axis-button
          >
        </div>
      </div>`}startForm(e,t,i){let a=i.filter(f=>f.patterns.length);if(!a.length)return d;let n=this.interfaces.state.sirenConfigDraft,r=this.interfaces.sirenConfig,c=a.find(f=>f.name===n.function),l=c?.patterns.find(f=>f.name===n.pattern),p=(f,m,g)=>o`<option value=${f} ?selected=${f===g}>
        ${m}
      </option>`,u=f=>f===null?"Default":`Default (${f})`,h=f=>m=>r.change(f,m.currentTarget.value);return o`
      <h3>Start a pattern</h3>
      <div class="stack" role="group" aria-label="Start a pattern">
        <label
          >Function
          <select ?disabled=${!t} @change=${h("function")}>
            ${p("","Choose a function",n.function)}
            ${a.map(f=>p(f.name,f.name,n.function))}
          </select>
        </label>
        <label
          >Pattern
          <select ?disabled=${!t||!c} @change=${h("pattern")}>
            ${p("","Choose a pattern",n.pattern)}
            ${(c?.patterns??[]).map(f=>p(f.name,f.name,n.pattern))}
          </select>
        </label>
        <label
          >Intensity
          <select
            ?disabled=${!t||!l?.intensities.length}
            @change=${h("intensity")}
          >
            ${p("",u(l?.defaultIntensity??null),n.intensity)}
            ${(l?.intensities??[]).map(f=>p(String(f),String(f),n.intensity))}
          </select>
        </label>
        <label
          >Priority
          <select
            ?disabled=${!t||!l?.priorities.length}
            @change=${h("priority")}
          >
            ${p("",u(l?.defaultPriority??null),n.priority)}
            ${(l?.priorities??[]).map(f=>p(String(f),String(f),n.priority))}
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
            variant="brand"
            ?disabled=${!t||!n.pattern}
            @click=${()=>{r.start(e.serial)}}
            >Start</axis-button
          >
        </div>
      </div>
    `}};var fo={light:"Light",siren:"Siren"},ls=s=>fo[s]??s,fi=class{constructor(e){this.interfaces=e}renderSirenAndLight(e,t,i){let a=un(i);if(!a)return o`<pre>${JSON.stringify(i,null,2)}</pre>`;let n=this.interfaces.siren;return o`
      <h3>Running now</h3>
      <p>As of the last read; Refresh reads it again.</p>
      ${a.status.length?o`<ul class="group-list" role="list" aria-label="Running now">
              ${a.status.map(r=>this.operation(e,t,r))}
            </ul>`:o`<p>Nothing is running.</p>`}
      <div class="actions">
        <axis-button
          ?disabled=${!t}
          @click=${()=>{n.stop(e.serial,{all:!0},"Stopped every siren and light")}}
          >Stop all</axis-button
        >
      </div>
      ${this.startForm(e,t,a.patterns)}
      <h3>Profiles</h3>
      ${a.profiles.length?o`<ul class="group-list" role="list" aria-label="Profiles">
              ${a.profiles.map(r=>o`<li class="group">
                    <h4>${r.name}</h4>
                    <dl>
                      <dt>Description</dt>
                      <dd>${r.description||"Not reported"}</dd>
                      <dt>Uses</dt>
                      <dd>
                        ${r.functions.map(ls).join(", ")||"Not reported"}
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
    `}operation(e,t,i){let a=`${ls(i.function)} ${i.id}`,n=i.function==="light"?{light_id:i.id}:i.function==="siren"?{siren_id:i.id}:null;return o`<li class="group">
      <h4>${i.pattern}</h4>
      <dl>
        <dt>Function</dt>
        <dd>${ls(i.function)}</dd>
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
                aria-label=${`Stop ${a}`}
                @click=${()=>{this.interfaces.siren.stop(e.serial,n,`Stopped ${a}`)}}
                >Stop</axis-button
              >
            </div>`:d}
    </li>`}startForm(e,t,i){if(!i.length)return d;let n=this.interfaces.state.sirenDraft,r=this.interfaces.siren,c=i.find(u=>u.name===n.pattern),l=(u,h,f)=>o`<option value=${u} ?selected=${u===f}>
        ${h}
      </option>`,p=u=>u===null?"Device default":`Device default (${u})`;return o`
      <h3>Sound the siren</h3>
      <div class="stack" role="group" aria-label="Sound the siren">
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
            ${l("",p(c?.defaultIntensity??null),n.intensity)}
            ${(c?.intensities??[]).map(u=>l(String(u),String(u),n.intensity))}
          </select>
        </label>
        <label
          >Priority
          <select
            ?disabled=${!t||!c?.priorities.length}
            @change=${u=>r.change("priority",u.currentTarget.value)}
          >
            ${l("",p(c?.defaultPriority??null),n.priority)}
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
            variant="brand"
            ?disabled=${!t||!n.pattern}
            @click=${()=>{r.start(e.serial)}}
            >Start</axis-button
          >
        </div>
      </div>
    `}};var mo={yes:"\u2713",no:"\u2013",failed:"\u2717",unknown:"?"},Le={description:"Read-only device interface data.",opens:"Opens read-only details"},mi=class{constructor(e,t,i){this.views=e;this.interfaces=t;this.host=i;this.mdnsSd=new ui(this.views,this.interfaces,this.host);this.siren=new fi(this.interfaces);this.sirenConfig=new hi(this.interfaces);this.firmware=new pi(this.views,this.interfaces,this.host);this.renderItems=({name:e,result:t},i={})=>qn(e,t,i.pir,i.ports)??o`<pre>${JSON.stringify(t,null,2)}</pre>`;this.portDefinition={description:"Configure I/O ports and control outputs. Output state is shown as last read; refresh to check for external changes.",opens:"Opens port controls",notices:()=>J(this.interfaces.state.portMessage,this.interfaces.state.portFailed),render:e=>this.renderItems(e,{ports:this.portControls(e)})};this.definitions={device_configuration:{...Le,covered:()=>this.interfaces.state.configurationApi!==null,render:({result:e})=>yn(e,this.interfaces.state.configurationApi,this.interfaces.state.configurationSearch,this.interfaces.openConfigurationApi,t=>this.interfaces.update({configurationSearch:t}),this.host.eventContext)},"device_configuration.mdnssd":{description:"View and configure mDNS-SD settings.",opens:"Opens mDNS-SD settings",notices:()=>J(this.interfaces.state.mdnsMessage,this.interfaces.state.mdnsFailed),render:({device:e,connected:t,result:i})=>this.mdnsSd.renderMdnsSd(e,t,i)},"device_configuration.siren_and_light":{description:"See what the sirens and lights are doing, start or stop them, and run health checks.",opens:"Opens siren and light controls",notices:()=>J(this.interfaces.state.sirenConfigMessage,this.interfaces.state.sirenConfigFailed),render:e=>this.sirenConfig.renderSirenConfiguration(e.device,this.editable(e,this.interfaces.state.sirenConfigPending),e.result)},event_instances:{description:"Read-only event definitions, not live events.",opens:"Opens read-only details",covered:()=>this.interfaces.state.eventTopic!==null,render:({result:e})=>bn(e,this.interfaces.openEvent,this.interfaces.state.eventTopic,this.host.eventContext,this.interfaces.state.eventSearch,t=>this.interfaces.update({eventSearch:t}))},firmware_management:{description:"Read and manage the device firmware.",opens:"Opens firmware upgrades",notices:()=>J(this.interfaces.state.firmwareMessage,this.interfaces.state.firmwareFailed),covered:()=>this.interfaces.state.firmwareUpgradeOpen,render:({device:e,connected:t,result:i})=>this.firmware.renderFirmware(e,t,i)},io_port_management:this.portDefinition,pir_sensor_configuration:{description:"View and configure PIR sensor sensitivity.",opens:"Opens PIR sensor settings",notices:()=>J(this.interfaces.state.pirMessage,this.interfaces.state.pirFailed),render:e=>this.renderItems(e,{pir:{enabled:this.editable(e,this.interfaces.state.pirPending),edit:this.interfaces.state.pirEdit?.serial===e.device.serial?this.interfaces.state.pirEdit:null,start:(t,i)=>this.interfaces.pir.edit(e.device.serial,t,i),change:(t,i)=>this.interfaces.pir.change(t,i),save:()=>{this.interfaces.pir.save()},cancel:()=>this.interfaces.pir.cancel()}})},port_cgi:{...this.portDefinition,notices:e=>{let t=this.views.data(e.serial).portStateError;return o`${L("error",t&&`Could not read output states: ${t}`)}${this.portDefinition.notices?.(e)}`}},siren_and_light:{description:"See what the sirens and lights are doing, and start or stop them.",opens:"Opens siren and light controls",notices:()=>J(this.interfaces.state.sirenMessage,this.interfaces.state.sirenFailed),render:e=>this.siren.renderSirenAndLight(e.device,this.editable(e,this.interfaces.state.sirenPending),e.result)},temperature_control:{...Le,render:({result:e})=>Cn(e)}}}definition(e){return Object.hasOwn(this.definitions,e)?this.definitions[e]:Le}editable({device:e,connected:t,pending:i,name:a},n){return t&&!i&&!n&&this.views.resultStatus(e.serial,a)==="fresh"}portControls(e){let{device:t}=e;return{states:this.views.data(t.serial).portStates,enabled:this.editable(e,this.interfaces.state.portPending),edit:this.interfaces.state.portEdit?.serial===t.serial?this.interfaces.state.portEdit:null,start:(i,a,n,r)=>this.interfaces.ports.edit(t.serial,i,a,n,r),change:(i,a)=>this.interfaces.ports.change(i,a),save:()=>{this.interfaces.ports.save()},cancel:()=>this.interfaces.ports.cancel(),toggle:(i,a)=>{this.interfaces.ports.toggle(t.serial,i,a)},toggleManaged:(i,a)=>{this.interfaces.ports.toggleManaged(t.serial,i,a)}}}renderInterfaceDialog(e,t){let i=this.interfaces.state.selected,a=this.views.data(e.serial).interfaces?.find(z=>z.name===i),n=i?Ee(i,a?.configuration_api_id).title:"",r=i?this.views.pending(e.serial,this.interfaces.readKey(i)):!1,c=i?this.views.resultRefresh(e.serial,i)?.error:"",l=this.views.data(e.serial).interfaceResults,p=this.interfaces.state.eventTopic,u=l?.get("event_instances"),h=p!==null&&u!==null&&typeof u=="object"&&!Array.isArray(u)&&Object.hasOwn(u,p),f=h?Object.entries(u).find(([z])=>z===p)?.[1]:void 0,m=p!==null?Y(p):null,g=this.interfaces.state.configurationApi,b=l?.get("device_configuration"),$=g!==null&&b&&typeof b=="object"&&!Array.isArray(b)?Object.entries(b).find(([z])=>z===g)?.[1]:void 0,v=Ze($)?$:null,y=i?this.definition(i):Le;return o`
      <axis-dialog
        class="interface-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"interface-details-dialog"}
        .heading=${n||"Interface details"}
        .subheading=${i?P("Interface",a&&mn(a)):""}
        .covered=${y.covered?.()??!1}
        .autofocusClose=${!0}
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
          <p>${y.description}</p>
          ${y.notices?.(e)??d}
          ${L("status",r&&!(i&&l?.has(i))&&"Reading interface\u2026")}
          ${We({error:c,retry:`Retry ${n}`,disabled:!t||r,onRetry:()=>i&&void this.interfaces.show(e.serial,i,!0)})}
          ${i&&l?.has(i)?(y.render??this.renderItems)({device:e,connected:t,pending:r,name:i,result:l.get(i)}):d}
        `}
      ></axis-dialog>
      <axis-dialog
        class="configuration-api-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"configuration-api-details-dialog"}
        .heading=${v?oe(v.api_id):"API details"}
        .subheading=${v?P("Device Configuration API",`${v.api_id} ${v.major_version}`):""}
        .autofocusClose=${!0}
        @axis-close=${this.interfaces.closeConfigurationApi}
        @axis-cancel=${this.interfaces.closeConfigurationApi}
        .content=${v?$n(v,t,this.interfaces.state.configurationResource,z=>{this.interfaces.readConfigurationResource(e.serial,v.api_id,v.major_version,z)}):o`<p>This API is no longer reported.</p>`}
      ></axis-dialog>
      ${this.firmware.renderFirmwareUpgrade(e,t)}
      <axis-dialog
        class="event-instance-details"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-instance-details-dialog"}
        .heading=${m?.title??"Event details"}
        .subheading=${m?P("Event definition",m.subtitle):""}
        .autofocusClose=${!0}
        @axis-close=${this.interfaces.closeEvent}
        @axis-cancel=${this.interfaces.closeEvent}
        .content=${h?o`<p>Read-only event definition, not a live event.</p>
                ${xn(f)}`:o`<p>This event is no longer reported.</p>`}
      ></axis-dialog>
    `}renderDeviceActions(e,t){let i=this.interfaces.state,a=!t||i.restartPending||i.firmwarePending;return o`<axis-card>
      <h3>Device actions</h3>
      <div class="actions">
        <axis-button
          data-confirms="restart"
          ?disabled=${a||i.restartConfirming}
          @click=${()=>this.interfaces.update({restartMessage:"",restartConfirming:!0})}
          >Restart device</axis-button
        >
        <axis-button
          ?disabled=${a||i.restartConfirming}
          @click=${()=>{this.interfaces.firmware.start(e.serial,"upgrade")}}
          >Upgrade firmware…</axis-button
        >
        <axis-button
          variant="danger"
          ?disabled=${a||i.restartConfirming}
          @click=${()=>{this.interfaces.firmware.start(e.serial,"factory_default")}}
          >Factory default…</axis-button
        >
      </div>
      ${i.restartConfirming?U({id:"restart",question:`Restart ${M(e)} (${e.serial})?`,confirm:"Confirm restart",busy:i.restartPending,disabled:!t,onConfirm:()=>{this.interfaces.restart(e)},onCancel:()=>this.interfaces.update({restartConfirming:!1})}):d}
      ${J(i.restartMessage,i.restartFailed)}
    </axis-card>`}renderSavedView(e,t){if(this.host.state.deviceView==="Health"){let g=this.views.refresh(e.serial,"Health")?.error,b=this.views.data(e.serial).health??null;return o`
        <axis-card>
          <h3>Device information</h3>
          ${We({error:g,retry:"Retry device information",disabled:!t||this.host.state.loading==="view",onRetry:()=>{this.host.showView(e.serial,"Health",!0)}})}
          ${g&&!b?d:o`<axis-device-health
                  .device=${e}
                  .health=${b}
                  .loading=${this.host.state.loading==="view"}
                ></axis-device-health>`}
        </axis-card>
        ${this.renderDeviceActions(e,t)}
      `}let{apis:i,interfaces:a}=this.views.data(e.serial),n=i?.some(g=>g.id==="device-config"),r=this.views.data(e.serial).interfaceResults?.get("device_configuration"),c=n&&r&&typeof r=="object"&&!Array.isArray(r)?Object.entries(r):[],l=this.views.resultRefresh(e.serial,"device_configuration")?.error,p=[...this.interfaces.state.showDiscoveryApis?(i??[]).map(g=>({source:"discovery",name:g.name||g.id,api:g})):[],...this.interfaces.state.showConfigurationApis?c.flatMap(([g,b])=>Ze(b)?[{source:"configuration",name:oe(b.api_id),id:g,api:b}]:[]):[]],u=E(a??[],g=>Ee(g.name,g.configuration_api_id).title),h=u.filter(g=>g.supported||g.availability==="unknown"||g.name==="firmware_management"),f=u.filter(g=>!g.supported&&g.availability!=="unknown"&&g.name!=="firmware_management"),m=g=>{let b=Ee(g.name,g.configuration_api_id),$=Zt(g.name),v=g.availability==="unknown",{identity:y,facts:z}=gn(g),S=$?`Opens ${it($)}`:this.definition(g.name).opens;return o`<li>
        <axis-button
          data-interface=${g.name}
          title=${S===Le.opens?S:d}
          class=${g.name==="applications"?"application-trigger":g.name==="api_discovery"?"api-trigger":""}
          .pressed=${this.interfaces.state.selected===g.name}
          .busy=${this.views.pending(e.serial,this.interfaces.readKey(g.name))}
          ?disabled=${!t||!g.supported&&!v&&g.name!=="firmware_management"||this.interfaces.state.restartPending}
          @click=${()=>this.interfaces.show(e.serial,g.name)}
        >
          <span class="row-text">
            <span class="view-label">
              ${b.title}
              ${$?d:o`<axis-view-status
                      aria-hidden="true"
                      .state=${this.views.resultStatus(e.serial,g.name)}
                      .refreshedAt=${this.views.resultRefresh(e.serial,g.name)?.refreshedAt??null}
                    ></axis-view-status>`}
            </span>
            <span class="meta">${y}</span>
            <span class="meta"
              >${z.map((I,De)=>o`${De?" \xB7 ":""}<span aria-hidden="true"
                      >${mo[I.state]}</span
                    >
                    ${I.text}`)}</span
            >
            ${S===Le.opens?d:o`<span class="meta">${S}</span>`}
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
        ${We({error:this.host.state.deviceView==="APIs"?this.views.refresh(e.serial,"APIs")?.error:"",retry:"Retry APIs",disabled:!t||this.host.state.loading==="view",onRetry:()=>{this.host.showView(e.serial,"APIs",!0)}})}
        ${this.host.state.deviceView==="APIs"&&i?.length===0?o`<p>No APIs reported by the device.</p>`:d}
        ${this.host.state.deviceView==="APIs"&&!this.interfaces.state.showDiscoveryApis&&!this.interfaces.state.showConfigurationApis?o`<p>Enable a source to see its APIs.</p>`:d}
        ${this.host.state.deviceView==="APIs"&&n&&l?o`<p class="error" role="alert">
                  Device Configuration discovery failed: ${l}
                </p>
                <axis-button
                  ?disabled=${!t||this.views.pending(e.serial,this.interfaces.readKey("device_configuration"))}
                  @click=${()=>this.interfaces.refreshConfigurationCatalog(e.serial)}
                  >Retry Device Configuration</axis-button
                >`:d}
        ${this.host.state.deviceView==="APIs"&&n&&this.views.pending(e.serial,this.interfaces.readKey("device_configuration"))?o`<p role="status">Reading Device Configuration APIs…</p>`:d}
        ${this.host.state.deviceView==="APIs"&&n&&r!==void 0&&(!r||typeof r!="object"||Array.isArray(r)||c.some(([,g])=>!Ze(g)))?o`<p>
                Some Device Configuration API data could not be displayed. Open
                Device Configuration APIs in Interfaces to inspect the raw data.
              </p>`:d}
        ${We({error:this.host.state.deviceView==="Interfaces"?this.views.refresh(e.serial,"Interfaces")?.error:"",retry:"Retry interfaces",disabled:!t||this.host.state.loading==="view"||this.interfaces.state.restartPending,onRetry:()=>{this.host.showView(e.serial,"Interfaces",!0)}})}
        ${this.host.state.deviceView==="Interfaces"&&a?.length===0?o`<p>No interfaces reported by the device.</p>`:d}
        ${this.host.state.deviceView==="Interfaces"&&h.length?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"Interfaces"}
                .items=${h.map(m)}
              ></axis-button-list>`:d}
        ${this.host.state.deviceView==="Interfaces"&&f.length?o`<details class="unsupported-interfaces">
                <summary>
                  Unsupported interfaces (${f.length})
                </summary>
                <axis-button-list
                  .eventContext=${this.host.eventContext}
                  .label=${"Unsupported interfaces"}
                  .items=${f.map(m)}
                ></axis-button-list>
              </details>`:d}
        ${this.host.state.deviceView==="APIs"&&i?o`<axis-button-list
                .eventContext=${this.host.eventContext}
                .label=${"APIs"}
                .items=${E(p,g=>g.name).map(g=>{if(g.source==="configuration"){let{api:S,id:I}=g;return o`<li>
                      <axis-button
                        data-configuration-api=${I}
                        @click=${()=>this.interfaces.openConfigurationApiFromPage(I)}
                      >
                        <span class="row-text">
                          <span>${g.name}</span>
                          <span class="meta">
                            ${P("Device Configuration",`${S.api_id} v${(typeof S.version=="string"&&S.version?S.version:S.major_version).replace(/^v/,"")}`,typeof S.state=="string"&&S.state)}
                          </span>
                          <span class="meta">Opens discovery details</span>
                        </span>
                      </axis-button>
                    </li>`}let{api:b}=g,$=b.interface_name||(b.id?a?.find(S=>S.api_id===b.id&&S.supported)?.name:void 0),v=$?Zt($):null,y=Sn(b.doc_link),z=$?v?`Opens ${it(v)}`:$==="io_port_management"?`Opens port controls: ${$}`:`Opens read-only details: ${$}`:y?b.doc_link:"Documentation unavailable";return o`<li>
                    <axis-button
                      data-interface=${$??d}
                      href=${!$&&y?y.href:d}
                      target=${!$&&y?"_blank":d}
                      rel=${!$&&y?"noopener noreferrer":d}
                      .busy=${!!($&&this.views.pending(e.serial,this.interfaces.readKey($)))}
                      ?disabled=${$?!t||this.interfaces.state.restartPending:!y}
                      @click=${()=>$&&this.interfaces.show(e.serial,$)}
                    >
                      <span class="row-text">
                        <span class="view-label">
                          ${b.name||b.id}
                          ${$&&!v?o`<axis-view-status
                                  aria-hidden="true"
                                  .state=${this.views.resultStatus(e.serial,$)}
                                  .refreshedAt=${this.views.resultRefresh(e.serial,$)?.refreshedAt??null}
                                ></axis-view-status>`:d}
                        </span>
                        <span class="meta">
                          ${P("API Discovery",[b.id,b.version&&`v${b.version}`].filter(Boolean).join(" "),b.status)}
                        </span>
                        <span class="meta"> ${z} </span>
                      </span>
                    </axis-button>
                  </li>`})}
              ></axis-button-list>`:d}
      </axis-card>
    `}};var On=k`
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
`;var Un=k`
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
`;var gi=class{constructor(e,t){this.events=e;this.host=t;this.closeEventLog=()=>{let e=this.events.selection;this.events.closeSelection(),e&&R(this.host.updateComplete(),()=>this.host.root(),{selector:"[data-live-event-topic]",attribute:"data-live-event-topic",value:e.topic,fallback:e.topic===null?"[data-event-all]":void 0})}}renderEvents(){return o`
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
              >`:d}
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
            </li>`,...E([...this.events.groups],e=>Y(e).title).map(e=>{let{title:t,subtitle:i}=Y(e),a=this.events.groupSources(e),n=a.reduce((l,[,{latest:p}])=>!l||p.sequence>l.sequence?p:l,null),r=a.reduce((l,[,p])=>l+p.count,0),c=this.events.groupStatus(e);return o`<li>
                <axis-button
                  data-live-event-topic=${e}
                  @click=${()=>this.events.select(e)}
                >
                  <span class="application-info"
                    ><span>${t}</span
                    >${i?o`<span class="application-meta">${i}</span>`:d}${n?o`<span class="application-meta"
                            >${r.toLocaleString("en-US")}
                            ${r===1?"event":"events"}, last at
                            ${ve(n.received)}</span
                          >`:d}${c?o`<span class="application-meta event-unsupported"
                            >${c}</span
                          >`:d}</span
                  >
                </axis-button>
              </li>`})]}
        ></axis-button-list>
      </section>
    `}renderEventRow(e,t){let i=[t?Y(e.group).title:"",e.sourceLabel,e.state?`state "${e.state}"`:"",e.operation,e.reading].filter(Boolean);return o`<li>
      <details>
        <summary>
          <time>${ve(e.received)}</time> ${i.join(" \xB7 ")}
        </summary>
        <pre>${e.text}</pre>
      </details>
    </li>`}renderEventLog(){let t=this.events.selection?.topic??null;return o`
      <axis-dialog
        class="event-log"
        .eventContext=${this.host.eventContext}
        .dialogClass=${"event-log-dialog"}
        .heading=${t===null?"All events":Y(t).title}
        .autofocusClose=${!0}
        @axis-close=${this.closeEventLog}
        @axis-cancel=${this.closeEventLog}
        .content=${t===null?this.renderAllEvents():this.renderTopicEvents(t)}
      ></axis-dialog>
    `}renderAllEvents(){let e=this.events.newestFirst(null);return o`
      ${e.length===0?o`<p>No events received yet.</p>`:d}
      <ol class="live-events">
        ${Qe(e,t=>t.sequence,t=>this.renderEventRow(t,!0))}
      </ol>
    `}renderTopicEvents(e){let t=this.events.groupSources(e),i=this.events.selectedSource();if(!i)return o`<p>No events received yet.</p>`;let[a,{latest:n}]=i,r=this.events.sourceHistory(e,a).filter(l=>l.sequence!==n.sequence),c=Pn(n.support);return o`
      <div class="event-sources">
        <axis-button-list
          .eventContext=${this.host.eventContext}
          .label=${"Event sources"}
          .items=${t.map(([l,{latest:p,count:u}])=>o`<li>
                <axis-button
                  data-event-source=${p.sourceLabel}
                  .pressed=${l===a}
                  @click=${()=>this.events.selectSource(l)}
                  ><span class="application-info">
                    <span>${p.sourceLabel}</span>
                    ${p.reading?o`<span class="application-meta">${p.reading}</span>`:d}
                    <span class="application-meta"
                      >${[p.state?`state "${p.state}"`:"",p.operation].filter(Boolean).join(" \xB7 ")}</span
                    >
                    <span class="application-meta"
                      >${ve(p.received)} ·
                      ${u.toLocaleString("en-US")}
                      ${u===1?"event":"events"}</span
                    >
                  </span></axis-button
                >
              </li>`)}
        ></axis-button-list>
      </div>
      ${c?o`<p class="event-support">${c}</p>`:d}
      <p>Topic: <code>${n.topic||e}</code></p>
      <section class="event-raw" aria-label="Latest event">
        <h3>Latest event from ${n.sourceLabel}</h3>
        <p>Received at <time>${ve(n.received)}</time></p>
        <pre>${n.text}</pre>
      </section>
      ${r.length?o`<section aria-label="Earlier events">
              <h3>Earlier events from ${n.sourceLabel}</h3>
              <ol class="live-events">
                ${Qe(r,l=>l.sequence,l=>this.renderEventRow(l,!1))}
              </ol>
            </section>`:d}
    `}};var bi=s=>s==="https"?443:80;function go(s,e){let t=Number(s.get("port")),i=String(s.get("web_proto")??"");return e?.web_proto===i&&e.port===t?t:t===bi(i)?0:t}function vi(s,e){let t=i=>String(s.get(i)??"");return{host:t("host"),port:go(s,e),username:t("username"),password:t("password"),web_proto:t("web_proto"),verify_ssl:s.has("verify_ssl")}}var wi=class{constructor(e){this.host=e;this.registration=null;this.saving=!1;this.saveError="";this.settings=null;this.settingsPending=!1;this.settingsError="";this.connectionEdited=!1;this.connectionTest=null;this.portDrafts=new WeakMap;A(this,["registration","saving","saveError","settings","settingsPending","settingsError","connectionEdited","connectionTest"],()=>e.requestUpdate())}openRegistration(e){this.host.events.close(),this.connectionTest=null,this.registration=e,this.saveError="",this.host.state.selected=""}registrationBlock(e){let t=this.host.discovery();if(t?.status==="scanning")return"Wait for discovery to finish before testing the connection.";let i=K(e.macaddress)??e.macaddress;return t?.status==="complete"&&t.devices.some(n=>n.host===e.host&&(K(n.macaddress)??n.macaddress)===i)?"":"This device was not confirmed. Close this form and run discovery again."}async submitRegistration(e){e.preventDefault();let t=e.currentTarget;t instanceof HTMLFormElement&&await this.saveRegistration(new FormData(t),()=>{let i=t.querySelector('input[name="password"]');i&&(i.value="")})}async saveRegistration(e,t=()=>{}){let i=this.registration;if(!i||this.registrationBlock(i)||this.saving||this.connectionTest?.pending)return;let a=vi(e);if(this.connectionVerified(a)){t(),this.connectionTest=null,this.saving=!0,this.saveError="";try{let n=await Os(this.host.connection,{...a,host:i.host,alias:String(e.get("alias")??"")});if(this.registration!==i)return;this.registration=null,this.saving=!1,this.host.state.selected=n,this.host.state.deviceView="Health";let r=this.host.root().querySelector(".dialog-content");r&&(r.scrollTop=0),await this.host.refreshDevices()}catch(n){this.registration===i&&(this.saveError=n.message)}finally{this.registration===i&&(this.saving=!1)}}}async openSettings(e){let t=this.host.events;t.selection&&t.closeSelection(),t.suspend(),this.connectionTest=null,this.connectionEdited=!1;let i={serial:e};this.settingsError="",this.settings=i;try{let a=await Us(this.host.connection,e);if(this.settings!==i)return;this.settings={serial:e,value:a},await this.host.updateComplete(),this.host.root().querySelector(".settings-form input")?.focus()}catch(a){this.settings===i&&(this.settingsError=a.message)}}async closeSettings(){this.settings=null,this.connectionTest=null,this.host.events.open&&this.host.state.status==="connected"&&this.host.events.start(),await this.host.updateComplete(),this.host.root().querySelector(".settings-trigger")?.focus()}async submitSettings(e){e.preventDefault();let t=e.currentTarget;t instanceof HTMLFormElement&&await this.saveSettings(new FormData(t))}async saveSettings(e){let t=this.settings;if(!t?.value||this.settingsPending||this.connectionTest?.pending)return;let i=vi(e,t.value.device);if(!(this.needsConnectionTest(i,t.value)&&!this.connectionVerified(i))){this.settingsError="",this.settingsPending=!0;try{let a=await Vs(this.host.connection,t.serial,{...i,alias:String(e.get("alias")??"")});if(this.settings!==t)return;this.host.replaceDevice(t.serial,a.device),this.settingsPending=!1,this.closeSettings(),a.connection_changed&&this.host.connectionChanged(t.serial)}catch(a){this.settings===t&&(this.settingsError=a.message)}finally{this.settings===t&&(this.settingsPending=!1)}}}async testConnection(e){let t=e.currentTarget,i=t instanceof HTMLElement?t.closest("form"):null;!i||this.connectionTest?.pending||!i.reportValidity()||await this.runConnectionTest(new FormData(i))}async runConnectionTest(e){if(this.connectionTest?.pending)return;let t=this.registration,i=this.settings?.value?.device;if(!t&&!i||t&&this.registrationBlock(t))return;let a=vi(e,i),n={pending:!0};this.connectionTest=n,this.settingsError="",this.saveError="";try{let r=i?await this.host.connection.callWS("device/test-connection",{...a,device:i.serial}):await this.host.connection.callWS("devices/test-connection",a);this.connectionTest===n&&(this.connectionTest={pending:!1,draft:a,message:`Connection successful (serial: ${r}).`})}catch(r){this.connectionTest===n&&(this.connectionTest={pending:!1,failed:!0,message:r.message})}}connectionVerified(e){let t=this.connectionTest?.draft;return t!==void 0&&JSON.stringify(t)===JSON.stringify(e)}needsConnectionTest(e,t){let{device:i,username:a}=t;return e.host.trim()!==i.host||e.port!==i.port||e.web_proto!==i.web_proto||e.verify_ssl!==i.verify_ssl||e.username.trim()!==a||e.password!==""}updateConnectionTest(e){this.connectionTest?.pending||!(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)||e.target.name==="alias"||!(e.currentTarget instanceof HTMLFormElement)||e.type==="input"&&e.target instanceof HTMLSelectElement||this.connectionFieldsChanged(new FormData(e.currentTarget))}connectionFieldsChanged(e){this.connectionTest=null,this.saveError="",this.settingsError="";let t=this.settings?.value;t&&(this.connectionEdited=this.needsConnectionTest(vi(e,t.device),t))}switchPortProtocol(e,t){let i=e.currentTarget;if(!(i instanceof HTMLSelectElement))return;let a=i.form?.elements.namedItem("port");if(!(a instanceof HTMLInputElement))return;let n=this.portDrafts.get(i)??{protocol:t,ports:new Map};n.ports.set(n.protocol,a.value),n.protocol=i.value,a.value=n.ports.get(n.protocol)??String(bi(n.protocol)),this.portDrafts.set(i,n)}};var Vn=$e(class extends se{constructor(){super(...arguments),this.key=d}render(s,e){return this.key=s,e}update(s,[e,t]){return e!==this.key&&(It(s),this.key=e),t}});var yi=class{constructor(e,t){this.controller=e;this.host=t}renderSettings(){let e=this.controller.settings?.value;return o`
      <axis-card>
        <h3>Device settings</h3>
        <p>These settings affect how Axis connects, not the device itself.</p>
        ${!e&&this.controller.settingsError?o`<p class="error" role="alert">${this.controller.settingsError}</p>`:d}
        ${e?this.renderSettingsForm(e):this.controller.settingsError?o`<div class="actions">
                  <axis-button @click=${()=>this.controller.closeSettings()}
                    >Back</axis-button
                  >
                </div>`:o`<p role="status">Reading settings…</p>`}
      </axis-card>
    `}renderRegistration(e){let t=this.controller.registrationBlock(e);return Vn(e.host,o`
        <axis-card>
          <h3>Save discovered device</h3>
          <p>
            ${t&&this.host.discovery()?.status!=="scanning"?t:"Enter the device credentials to read its identity and save it locally."}
          </p>
          ${this.renderSettingsForm(e,t)}
        </axis-card>
      `)}connectionStatus(e){let t=this.controller.connectionTest;return t?.pending?"Testing the connection\u2026":t?.failed?"":t?.draft?t.message??"":e?"Test the connection before saving.":""}renderSettingsForm(e,t=""){let i=!("device"in e),a=i?this.controller.saving:this.controller.settingsPending,n=this.controller.connectionTest?.pending??!1,r=i?"Save device":"Save settings",c=this.controller.connectionTest,l=(i||this.controller.connectionEdited)&&!c?.draft,p=i?this.controller.saveError:this.controller.settingsError,u=i?e.name.trim()||e.host:M({...e.device,alias:""}),h=i?"https":e.device.web_proto,f=(i?0:e.device.port)||bi(h);return o`
      <form
        class="settings-form"
        method="post"
        @submit=${m=>i?this.controller.submitRegistration(m):this.controller.submitSettings(m)}
        @input=${m=>this.controller.updateConnectionTest(m)}
        @change=${m=>this.controller.updateConnectionTest(m)}
        @keydown=${m=>{m.key!=="Enter"||m.isComposing||!(m.target instanceof HTMLInputElement)||m.target.type==="checkbox"||(m.preventDefault(),!a&&!n&&!t&&!l&&m.currentTarget instanceof HTMLFormElement&&m.currentTarget.requestSubmit())}}
      >
        <fieldset ?disabled=${a||n}>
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
        <fieldset ?disabled=${a||n}>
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
              placeholder=${i?d:"Keep current password"}
              ?required=${i}
            />
          </label>
        </fieldset>
        <fieldset ?disabled=${a||n}>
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
            .busy=${a}
            ?disabled=${a||n||l||!!t}
          >
            ${r}
          </axis-button>
          <axis-button
            type="button"
            .busy=${n}
            ?disabled=${a||n||!!t}
            @click=${m=>this.controller.testConnection(m)}
          >
            Test connection
          </axis-button>
          <axis-button
            type="button"
            ?disabled=${a}
            @click=${m=>i?this.host.dismissDevice(m):this.controller.closeSettings()}
          >
            Cancel
          </axis-button>
        </div>
        ${L("error",p||(c?.failed?c.message:""))}
        ${L("status",t||this.connectionStatus(l))}
      </form>
    `}};var vo=k`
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
`,Nn=document.createElement("style");Nn.textContent=vo.cssText;document.head.append(Nn);var Pe=k`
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
`;var Hn=k`:host {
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
`;var wo=Object.defineProperty,bo=Object.getOwnPropertyDescriptor,le=(s,e,t,i)=>{for(var a=i>1?void 0:i?bo(e,t):e,n=s.length-1,r;n>=0;n--)(r=s[n])&&(a=(i?r(e,t,a):r(a))||a);return i&&a&&wo(e,t,a),a},q=class extends O{constructor(){super(...arguments),this.hasSlotController=new Ce(this,"footer","header","media","header-actions","footer-actions","actions"),this.appearance="outlined",this.withHeader=!1,this.withMedia=!1,this.withFooter=!1,this.withHeaderActions=!1,this.withFooterActions=!1,this.orientation="vertical"}willUpdate(s){this.withHeader=this.hasSlotController.test("header","withHeader"),this.withMedia=this.hasSlotController.test("media","withMedia"),this.withFooter=this.hasSlotController.test("footer","withFooter"),super.willUpdate(s)}render(){if(this.orientation==="horizontal")return o`
        <slot name="media" part="media" class="media"></slot>
        <div part="body" class="body"><slot></slot></div>
        <slot name="actions" part="actions" class="actions"></slot>
      `;let s=this.hasSlotController.test("header-actions","withHeaderActions"),e=this.hasSlotController.test("footer-actions","withFooterActions");return o`
      <slot name="media" part="media" class="media"></slot>

      <div
        part="header"
        class=${Ne({header:!0,"has-actions":s})}
      >
        <slot name="header"></slot>
        <slot name="header-actions"></slot>
      </div>

      <div part="body" class="body"><slot></slot></div>

      <div
        part="footer"
        class=${Ne({footer:!0,"has-actions":e})}
      >
        <slot name="footer"></slot>
        <slot name="footer-actions"></slot>
      </div>
    `}};q.css=[Mt,Hn];le([w({reflect:!0})],q.prototype,"appearance",2);le([w({attribute:"with-header",type:Boolean,reflect:!0})],q.prototype,"withHeader",2);le([w({attribute:"with-media",type:Boolean,reflect:!0})],q.prototype,"withMedia",2);le([w({attribute:"with-footer",type:Boolean,reflect:!0})],q.prototype,"withFooter",2);le([w({attribute:"with-header-actions",type:Boolean,reflect:!0})],q.prototype,"withHeaderActions",2);le([w({attribute:"with-footer-actions",type:Boolean,reflect:!0})],q.prototype,"withFooterActions",2);le([w({reflect:!0})],q.prototype,"orientation",2);q=le([ie("wa-card")],q);q.disableWarning?.("change-in-update");var cs=class extends q{static get styles(){return[q.styles,k`
        :host {
          --spacing: var(--axis-space-4);
          --wa-panel-border-radius: var(--axis-radius-card);
          --wa-panel-border-width: var(--axis-border-width);
          --wa-panel-border-style: solid;
          --wa-shadow-s: none;
          min-inline-size: 0;
        }
      `]}};customElements.define("axis-card",cs);var yo=[["architecture","Architecture"],["brand","Brand"],["build_date","Build date"],["hardware_id","Hardware ID"],["product_short_name","Product short name"],["product_type","Product type"],["product_variant","Product variant"],["soc","SoC"],["soc_serial_number","SoC serial number"],["web_url","Web URL"]],ds=class extends F{constructor(){super(...arguments);this.device=null;this.health=null;this.loading=!1}static{this.properties={device:{attribute:!1},health:{attribute:!1},loading:{type:Boolean}}}static{this.styles=Pe}render(){if(!this.device)return d;let t=this.health?.serial===this.device.serial,i=this.health?.device_information;return o`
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
                ${i?yo.map(([a,n])=>o`
                          <dt>${n}</dt>
                          <dd>${i[a]||"Not reported"}</dd>
                        `):d}
                <dt>Read at</dt>
                <dd>${dn(this.health.observed_at)}</dd>
              </dl>
            `:d}
    `}};customElements.define("axis-device-health",ds);function Bn(s,e,t,i=!1){return o`
    <span class="row-text">
      <span class="device-heading">
        <span class="device-name">${s||e}</span>
        ${i?o`<span class="badge" data-kind="warning">Discovered</span>`:d}
      </span>
      ${t?o`<span class="meta">${t}</span>`:d}
    </span>
  `}function $o(s,e){let t=K(s.macaddress);return e.some(i=>i.serial===s.serial||t!==void 0&&(t===K(i.serial)||t===K(i.discovery?.macaddress)))}var ps=class extends F{constructor(){super(...arguments);this.devices=[];this.discovery=null;this.selected="";this.connected=!1;this.warning="";this.firmwareCatalog=null;this.firmwareCatalogError=""}static{this.properties={devices:{attribute:!1},discovery:{attribute:!1},selected:{},connected:{type:Boolean},warning:{},firmwareCatalog:{attribute:!1},firmwareCatalogError:{}}}static{this.styles=[Pe,Lt,k`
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
    `]}render(){let t=this.discovery,i=t?.devices??[],a=i.filter(p=>!$o(p,this.devices)),n=t?.status==="scanning",r=t?.status==="error",c=n?"Discovering devices\u2026":r?"Retry discovery":"Discover devices",l=r?t.message:n?"Looking for Axis devices on the local network\u2026":t?.status==="interrupted"?"Discovery was interrupted.":t?.status==="complete"?a.length?`${a.length} new ${a.length===1?"device":"devices"} found.`:i.length?"All discovered devices are already saved.":"No Axis devices found.":"";return o`
      <axis-card>
        ${this.devices.length||a.length?o`
                <axis-button-list
                  .eventContext=${this}
                  .label=${"Devices"}
                  .items=${[...E(this.devices,M).map(p=>{let u=this.firmwareCatalog?.devices[p.serial];return o`
                        <li>
                          <axis-button
                            .pressed=${p.serial===this.selected}
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-select",{detail:p.serial}))}
                          >
                            ${Bn(M(p),p.host,xt(p,u?.firmware_version,u?.model))}
                          </axis-button>
                        </li>
                      `}),...E(a,p=>p.name||p.host).map(p=>o`
                        <li>
                          <axis-button
                            class="discovered"
                            ?disabled=${!this.connected}
                            @click=${()=>this.dispatchEvent(new CustomEvent("axis-register",{detail:p}))}
                          >
                            ${Bn(p.name,p.host,Aa(p),!0)}
                          </axis-button>
                        </li>
                      `)]}
                ></axis-button-list>
              `:d}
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
        ${this.warning?o`<p class="warning" role="status">${this.warning}</p>`:d}
        ${this.firmwareCatalogError?o`<p class="warning" role="alert">Firmware catalog: ${this.firmwareCatalogError}</p>`:d}
        ${this.devices.length===0?o`<p>No saved devices. Use Discover devices to find devices on the local network.</p>`:""}
      </axis-card>
    `}};customElements.define("axis-device-list",ps);var us=class extends HTMLElement{constructor(){super(...arguments);this.titleText="";this.subtitleText="";this.body=d;this.kind="";this.disabled=!1;this.isCovered=!1;this.preventFileDrops=!1;this.controls=d;this.header=d;this.bodyClass="";this.focusClose=!1;this.eventHost=null;this.requestClose=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new Event("axis-close"))};this.requestCancel=t=>{t.preventDefault(),t.stopPropagation(),this.dispatchEvent(new CustomEvent("axis-cancel",{detail:t}))};this.preventDrop=t=>{this.preventFileDrops&&t.preventDefault()}}set eventContext(t){this.eventHost=t,this.renderDialog()}set heading(t){this.titleText=t,this.renderDialog()}set subheading(t){this.subtitleText=t,this.renderDialog()}set content(t){this.body=t,this.renderDialog()}set dialogClass(t){this.kind=t,this.renderDialog()}set closeDisabled(t){this.disabled=t,this.renderDialog()}set covered(t){this.isCovered=t,this.renderDialog()}set preventDrops(t){this.preventFileDrops=t,this.renderDialog()}set extraControls(t){this.controls=t,this.renderDialog()}set extraHeader(t){this.header=t,this.renderDialog()}set contentClass(t){this.bodyClass=t,this.renderDialog()}set autofocusClose(t){this.focusClose=t,this.renderDialog()}connectedCallback(){this.renderDialog()}syncOpen(t){let i=this.querySelector("dialog");i&&(t&&!i.open?i.showModal():!t&&i.open&&i.close())}renderDialog(){!this.isConnected||!this.eventHost||be(o`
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
      `,this,{host:this.eventHost})}};customElements.define("axis-dialog",us);var hs=class extends F{constructor(){super(...arguments);this.state="none";this.refreshedAt=null}static{this.properties={state:{reflect:!0},refreshedAt:{attribute:!1}}}static{this.styles=k`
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
  `}updated(){this.refreshedAt===null?this.removeAttribute("title"):this.title=`Last refreshed: ${new Date(this.refreshedAt).toLocaleString()}`}};customElements.define("axis-view-status",hs);var $i=class{constructor(e){this.status="connecting";this.selected="";this.deviceView="Health";this.loading=null;this.error="";A(this,["status","selected","deviceView","loading","error"],e)}};var xo=["Health","Applications","APIs","Interfaces","Events"];function jn(s,e){let t=s.getBoundingClientRect();return e.clientX<t.left||e.clientX>=t.right||e.clientY<t.top||e.clientY>=t.bottom}var Co={connecting:"Connecting to Axis\u2026",connected:"Connected to Axis",reconnecting:"Reconnecting to Axis\u2026",denied:"Access link rejected","link-required":"Access link required"},fs=class extends F{constructor(){super(...arguments);this.state=new $i(()=>this.requestUpdate());this.devices=[];this.deviceViews=new di(()=>{this.deviceViewReads?.syncLoading(),this.requestUpdate()});this.capabilities=new Map;this.devicesRequest=new x;this.backdropPressed=!1;this.revealedTab=null;this.connection=new mt(t=>this.connectionChanged(t),()=>{clearTimeout(this.identityUpdateTimer),this.identityUpdateTimer=setTimeout(()=>{this.serverSettings.loadFirmwareCatalog(),this.firmwareUpdates.online.load()},150)},t=>this.firmwareUpdates.progressChanged(t),t=>this.receiveCacheChange(t));this.discovery=new wt({connection:this.connection,canScan:()=>this.state.status==="connected"&&!this.deviceSettings.saving,clearRegistration:()=>{this.deviceSettings.registration=null},requestUpdate:()=>this.requestUpdate()});this.events=new oi(this.connection,()=>this.requestUpdate());this.eventsView=new gi(this.events,{state:this.state,eventContext:this,updateComplete:()=>this.updateComplete,root:()=>this.renderRoot});this.deviceSettings=new wi({connection:this.connection,state:this.state,events:this.events,requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,discovery:()=>this.discovery.state,refreshDevices:()=>this.refreshDevices(),replaceDevice:(t,i)=>{this.devices=this.devices.map(a=>a.serial===t?i:a)},connectionChanged:t=>{this.applications.invalidateDeviceViews(t),this.applications.forget(t),this.interfaces.update({selected:null}),this.events.open?this.events.start():this.deviceViewReads.show(t,this.applications.applicationsOpen?"Applications":this.state.deviceView,!0)}});this.deviceSettingsView=new yi(this.deviceSettings,{discovery:()=>this.discovery.state,dismissDevice:t=>this.dismissDevice(t)});this.serverSettings=new vt(this,this.connection,()=>{this.firmwareUpdates.online.clear(),this.broadcastCacheMessage({type:"cache-cleared"}),this.serverSettings.loadFirmwareCatalog()});this.firmwareUpdates=new yt({requestUpdate:()=>this.requestUpdate(),devices:()=>this.devices,catalog:()=>this.serverSettings.state.firmwareCatalog,refreshCatalog:()=>this.serverSettings.loadFirmwareCatalog(),focusTrigger:()=>{this.updateComplete.then(()=>this.renderRoot.querySelector(".updates-trigger")?.focus())}},this.connection);this.applications=new Et({connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,state:this.state,root:()=>this.renderRoot,selectedInterface:()=>this.interfaces.state.selected,setSelectedInterface:t=>{this.interfaces.update({selected:t})},requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,clearRestartConfirmation:()=>{this.interfaces.update({restartConfirming:!1})},broadcastCacheMessage:t=>this.broadcastCacheMessage(t),loadDeviceCache:t=>this.deviceViewReads.loadCache(t)});this.applicationsView=new ai(this.applications,{root:()=>this.renderRoot,eventContext:this,updateComplete:()=>this.updateComplete});this.apiProbe=new ni(this.connection,{requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot});this.deviceRequests=new li(this.connection,{requestUpdate:()=>this.requestUpdate(),connected:()=>this.state.status==="connected"});this.interfaces=new Gt(this.connection,this.deviceViews,{state:this.state,exists:t=>this.devices.some(i=>i.serial===t),requestUpdate:()=>this.requestUpdate(),updateComplete:()=>this.updateComplete,root:()=>this.renderRoot,syncLoading:()=>this.deviceViewReads.syncLoading(),openApplications:t=>this.applications.openApplications(t),showView:(t,i,a)=>this.deviceViewReads.show(t,i,a),invalidate:(t,i)=>this.applications.invalidateDeviceViews(t,i)},t=>this.serverSettings.state.firmwareCatalog?.matches[t]??[]);this.deviceViewReads=new ci({state:this.state,connection:this.connection,deviceViews:this.deviceViews,capabilities:this.capabilities,events:this.events,applications:this.applications,interfaces:this.interfaces,serverSettings:this.serverSettings,devices:()=>this.devices,root:()=>this.renderRoot,broadcastCacheMessage:t=>this.broadcastCacheMessage(t)});this.deviceViewsView=new mi(this.deviceViews,this.interfaces,{online:this.firmwareUpdates.online,state:this.state,showView:(t,i,a)=>this.deviceViewReads.show(t,i,a),openApiProbe:()=>this.apiProbe.show(),eventContext:this});this.preventInstallationDrop=t=>{this.applications.preventsFileDrop()&&t.preventDefault()};this.openAccessLink=()=>{let t=location.hash.slice(1)||sessionStorage.getItem("axis-token")||"";if(location.hash&&(sessionStorage.setItem("axis-token",t),history.replaceState(null,"",location.pathname)),!t){this.connection.disconnect(),this.state.status="link-required",this.state.error="Open the private URL printed when the server starts.";return}this.connection.connect(t)};this.alignDeviceDialog=()=>{let t=this.renderRoot.querySelector("dialog"),i=this.renderRoot.querySelector("axis-device-list");if(t&&i){let a=i.getBoundingClientRect().top+window.scrollY;t.style.setProperty("--axis-dialog-top",`${a}px`)}}}static{this.properties={devices:{state:!0}}}static{this.styles=[Pe,Lt,kn,On,Ea,Fn,Un]}connectedCallback(){super.connectedCallback(),window.addEventListener("hashchange",this.openAccessLink),window.addEventListener("resize",this.alignDeviceDialog),window.addEventListener("dragover",this.preventInstallationDrop),window.addEventListener("drop",this.preventInstallationDrop),this.openAccessLink()}disconnectedCallback(){this.events.close(),this.firmwareUpdates.dispose(),window.removeEventListener("hashchange",this.openAccessLink),window.removeEventListener("resize",this.alignDeviceDialog),window.removeEventListener("dragover",this.preventInstallationDrop),window.removeEventListener("drop",this.preventInstallationDrop),this.connection.disconnect(),super.disconnectedCallback()}receiveCacheChange(t){if(t.type==="cache-cleared"){this.firmwareUpdates.online.clear(),this.serverSettings.loadFirmwareCatalog();for(let i of this.devices)this.deviceViews.invalidateCache(i.serial),this.markDeviceViewsStale(i.serial);this.state.selected&&this.refreshActiveDeviceView(this.state.selected);return}if(t.type==="device-removed"){this.forgetRemovedDevice(t.serial);return}this.devices.some(i=>i.serial===t.serial)&&(this.serverSettings.loadFirmwareCatalog(),this.deviceViews.invalidateCache(t.serial),this.markDeviceViewsStale(t.serial),this.refreshActiveDeviceView(t.serial))}broadcastCacheMessage(t){this.connection.notifyCache(t)}markDeviceViewsStale(t){this.deviceViews.markStale(t),this.applications.markStale(t)}refreshActiveDeviceView(t){this.state.selected!==t||this.state.status!=="connected"||this.serverSettings.state.open||this.deviceSettings.registration||this.applications.applicationPending||this.events.open||(this.applications.applicationsOpen?this.applications.refreshActive(t):this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?this.interfaces.show(t,this.interfaces.state.selected,!0):this.deviceViewReads.show(t,this.state.deviceView,!0))}forgetRemovedDevice(t){this.devices=this.devices.filter(i=>i.serial!==t),this.state.selected===t&&this.dismissDevice(),this.applications.forget(t),this.deviceViews.remove(t)}willUpdate(){let t=this.deviceRequests.serial;t&&t!==this.state.selected&&this.deviceRequests.reset()}updated(){let t=this.renderRoot.querySelector("dialog");if(!t)return;let i=this.serverSettings.state.open||this.deviceSettings.registration!==null||this.state.selected!=="";this.toggleAttribute("modal-open",i||this.firmwareUpdates.open),i?(this.alignDeviceDialog(),t.open||t.showModal()):t.open&&(t.close(),this.shadowRoot?.activeElement||this.renderRoot.querySelector("h1")?.focus()),this.interfaces.syncDialog(!this.deviceSettings.settings&&!this.applications.applicationsOpen),this.serverSettings.syncDialog(),this.applicationsView.syncDialogs(),this.renderRoot.querySelector("axis-dialog.event-log")?.syncOpen(this.events.open&&!this.deviceSettings.settings&&this.events.selection!==null),this.renderRoot.querySelector("axis-dialog.firmware-updates")?.syncOpen(this.firmwareUpdates.open),this.renderRoot.querySelector("axis-dialog.published-releases")?.syncOpen(this.firmwareUpdates.online.releasesDevice!==null),this.renderRoot.querySelector("axis-dialog.api-probe")?.syncOpen(this.apiProbe.open),this.revealActiveTab()}revealActiveTab(){let t=this.renderRoot.querySelector(".device-views"),i=t?.querySelector("axis-button.active")??null;if(i===this.revealedTab||(this.revealedTab=i,!t||!i))return;let a=t.getBoundingClientRect(),n=i.getBoundingClientRect();n.left<a.left?t.scrollLeft-=a.left-n.left:n.right>a.right&&(t.scrollLeft+=n.right-a.right)}dismissDevice(t){if(t?.preventDefault(),this.deviceSettings.saving||this.deviceSettings.settingsPending||this.serverSettings.state.pending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending)return;let i=this.serverSettings.state.open;this.events.close();let a=this.state.selected;a&&this.deviceViews.dismiss(a,this.capabilities.has(a)),this.applications.dismiss(),this.deviceSettings.registration=null,this.serverSettings.close(),this.apiProbe.reset(),this.deviceRequests.reset(),this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.state.selected="",this.interfaces.reset(),this.state.loading=null,this.state.error="",i&&this.updateComplete.then(()=>this.renderRoot.querySelector(".server-settings-trigger")?.focus())}connectionChanged(t){if(this.state.status===t&&t==="reconnecting")return;let i=this.state.status==="reconnecting"&&t==="connected";if(this.state.status=t,this.firmwareUpdates.connectionChanged(t==="connected"),this.state.error=t==="denied"?"Open the private URL printed by the running server.":"",t==="connected"){this.events.open&&this.events.start(),this.deviceRequests.resume(),this.refreshDevices(i),this.discovery.scan(),this.applications.reconnect();return}this.events.suspend(),this.applications.disconnect(t),clearTimeout(this.identityUpdateTimer),this.serverSettings.clearFirmwareCatalog(),this.devicesRequest.cancel(),this.deviceViews.markStale(),this.capabilities.clear(),this.discovery.interrupt(),this.deviceSettings.registration=null,this.serverSettings.close(),this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.deviceSettings.settingsPending=!1,this.deviceSettings.saving=!1,this.deviceSettings.saveError="",t!=="reconnecting"&&(this.deviceViews.clear(),this.interfaces.update({selected:null})),this.state.loading=null}async refreshDevices(t=!1){let i=this.devicesRequest.start();try{let a=await zs(this.connection);if(!i())return;for(let n of this.devices.filter(r=>!a.some(c=>c.serial===r.serial)))this.broadcastCacheMessage({type:"device-removed",serial:n.serial});this.devices=a,this.serverSettings.loadFirmwareCatalog();for(let n of this.capabilities.keys())a.some(r=>r.serial===n)||this.capabilities.delete(n);this.deviceViews.retain(new Set(a.map(n=>n.serial))),this.applications.prune(new Set(a.map(n=>n.serial))),this.state.error="",this.state.selected&&this.devices.some(n=>n.serial===this.state.selected)?!this.events.open&&!this.applications.applicationPending&&!this.applications.applicationsOpen&&(t&&this.interfaces.state.detailsOpen&&this.interfaces.state.selected!==null?await this.interfaces.show(this.state.selected,this.interfaces.state.selected,!0):await this.deviceViewReads.show(this.state.selected,this.state.deviceView,t&&(this.state.deviceView==="Health"||this.state.deviceView==="APIs"||this.state.deviceView==="Interfaces"&&!this.interfaces.state.detailsOpen))):this.applications.applicationPending||(this.events.close(),this.state.selected="",this.interfaces.update({selected:null}),this.state.loading=null)}catch(a){i()&&(this.state.error=a.message)}}renderConnectionStatus(t){return o`
      <span class="connection-status" data-state=${this.state.status}>
        <span role="status">${t}</span>
      </span>
    `}renderCacheWarnings(t){if(this.events.open)return d;let i=this.applications.applicationsOpen?"Applications":this.state.deviceView,a=this.deviceViews.warnings(t,i);return a.length?a.map(n=>o`<p class="cache-warning" role="status">${n}</p>`):d}viewStatus(t,i){return this.deviceViews.status(i,t)}get deviceWritePending(){return this.deviceSettings.settingsPending||this.interfaces.state.restartPending||this.interfaces.state.firmwarePending||this.applications.applicationPending}get deviceDialogCovered(){return!!(this.events.open&&!this.deviceSettings.settings&&this.events.selection||this.interfaces.state.detailsOpen&&this.interfaces.state.selected||this.apiProbe.open||this.serverSettings.state.group||this.applications.installation.open||this.applications.selectedApplication||this.applications.updates.app||this.applications.license.open)}viewOpen(t){return this.deviceSettings.settings?!1:t==="Events"?this.events.open:this.events.open?!1:t==="Applications"?this.applications.applicationsOpen:!this.applications.applicationsOpen&&this.state.deviceView===t}refreshOnSelect(t){return this.deviceSettings.settings?!1:t==="Events"?this.events.open:t==="Applications"?this.applications.applicationsOpen:!this.events.open&&!this.applications.applicationsOpen&&this.state.deviceView===t}viewBusy(t,i){return t==="Events"?this.events.open&&this.events.state==="connecting":t==="Applications"?this.applications.applicationStatus(i)==="fetching":this.deviceViews.pending(i,this.deviceViewReads.key(t))}navigationStatus(t,i){return t==="Events"?this.events.open?this.events.state==="error"?"error":this.events.state==="live"&&this.events.received?"fresh":"fetching":"none":t==="Applications"?this.applications.applicationStatus(i):this.viewStatus(t,i)}navigationRefreshedAt(t,i){return t==="Events"?null:t==="Applications"?this.applications.refresh(i)?.refreshedAt??null:this.deviceViews.refresh(i,t)?.refreshedAt??null}render(){let t=this.devices.find(c=>c.serial===this.state.selected),i=this.state.status==="connected",a=Co[this.state.status],n=this.serverSettings.state.open||this.deviceSettings.registration!==null||this.state.selected!=="",r=this.state.error?o`<p class="error" role="alert">${this.state.error}</p>`:d;return o`
      <main>
        <header class="app-heading">
          <div class="connection-heading" title=${a}>
            <h1 tabindex="-1">Axis devices</h1>
            ${this.renderConnectionStatus(a)}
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
              >${Ti(this.firmwareUpdates.indicator)} Updates</span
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
        ${n?d:r}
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
        .heading=${this.serverSettings.state.open?"Server settings":this.deviceSettings.registration?this.deviceSettings.registration.name.trim()||this.deviceSettings.registration.host:t?M(t):"Device details"}
        .covered=${this.deviceDialogCovered}
        .closeDisabled=${this.deviceSettings.saving||this.serverSettings.state.pending||this.deviceWritePending}
        .autofocusClose=${!0}
        @axis-close=${this.dismissDevice}
        @pointerdown=${c=>{let l=c.target;this.backdropPressed=!1,l instanceof HTMLDialogElement&&(this.backdropPressed=jn(l,c))}}
        @pointercancel=${()=>{this.backdropPressed=!1}}
        @click=${c=>{let l=c.target;this.backdropPressed&&l instanceof HTMLDialogElement&&jn(l,c)&&this.dismissDevice(c),this.backdropPressed=!1}}
        @axis-cancel=${c=>{let l=c.detail;if(this.deviceSettings.settings){l.preventDefault(),this.deviceSettings.settingsPending||this.deviceSettings.closeSettings();return}this.dismissDevice(l)}}
        .extraControls=${t?o`<axis-button
                class="settings-trigger"
                .pressed=${this.deviceSettings.settings!==null}
                ?disabled=${!i||this.deviceWritePending}
                @click=${()=>this.deviceSettings.settings?this.deviceSettings.closeSettings():this.deviceSettings.openSettings(t.serial)}
              >
                Settings
              </axis-button>`:d}
        .extraHeader=${t?o`<nav class="actions device-views" aria-label="Device views">
                ${xo.map(c=>o`
                    <axis-button
                      class=${this.viewOpen(c)?"active":""}
                      variant="neutral"
                      .pressed=${this.viewOpen(c)}
                      .busy=${this.viewBusy(c,t.serial)}
                      ?disabled=${!i||this.deviceWritePending}
                      @click=${()=>{let l=this.refreshOnSelect(c);this.deviceSettings.settings=null,this.deviceSettings.connectionTest=null,this.interfaces.update({restartConfirming:!1}),this.deviceViewReads.show(t.serial,c,l)}}
                      >${o`<span class="view-label"
                        >${it(c)}<axis-view-status
                          aria-hidden="true"
                          .state=${this.navigationStatus(c,t.serial)}
                          .refreshedAt=${this.navigationRefreshedAt(c,t.serial)}
                        ></axis-view-status
                      ></span>`}</axis-button
                    >
                  `)}
              </nav>`:d}
        .content=${o`
          ${n?r:d}
          ${t&&!this.deviceSettings.settings?this.renderCacheWarnings(t.serial):d}
          ${this.serverSettings.state.open?o`<axis-card>${_n(this.serverSettings)}</axis-card>`:d}
          ${this.deviceSettings.registration?this.deviceSettingsView.renderRegistration(this.deviceSettings.registration):d}
          ${this.deviceSettings.settings?this.deviceSettingsView.renderSettings():t&&this.events.open?this.eventsView.renderEvents():t&&this.applications.applicationsOpen?this.applicationsView.renderApplications(t,i):t?this.deviceViewsView.renderSavedView(t,i):d}
          ${t&&!this.deviceSettings.settings?Rn(this.deviceRequests,t.serial,i):d}
        `}
      ></axis-dialog>
      ${t?this.deviceViewsView.renderInterfaceDialog(t,i):d}
      ${t?En(this.apiProbe,t,i,this):d}
      ${t&&this.events.open?this.eventsView.renderEventLog():d}
      ${An(this.serverSettings)}
      ${La(this.firmwareUpdates,this)}
      ${Ca(this.firmwareUpdates.online,this)}
      ${t&&this.applications.applicationsOpen?this.applicationsView.renderDialogs(t,i):d}
    `}};customElements.define("axis-app",fs);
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
