/*! lg-engine.js — Liquid Glass engine for NBFC Brief (vanilla build, no React).
 * Ported from bilalgursen/liquid-glass: engine.ts and dom-snapshot.ts unchanged (one addition: engine.hold(on), which
 * parks the frame loop while the page scrolls or the lead slider glides; held frames run once on release); GlassLayer, GlassLens and
 * GlassCounter's effects moved out of React into mountGlassLayer / mountGlassLens / rollTo. Built once with esbuild.
 * MIT License. Copyright (c) 2026 Bilal Abdullah Gürşen. Full text: /LICENSES/liquid-glass-MIT.txt
 */
var LiquidGlass=(()=>{var fo=Object.defineProperty;var Mr=Object.getOwnPropertyDescriptor;var Sr=Object.getOwnPropertyNames;var Er=Object.prototype.hasOwnProperty;var Tr=(t,e)=>{for(var a in e)fo(t,a,{get:e[a],enumerable:!0})},Rr=(t,e,a,d)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of Sr(e))!Er.call(t,i)&&i!==a&&fo(t,i,{get:()=>e[i],enumerable:!(d=Mr(e,i))||d.enumerable});return t};var kr=t=>Rr(fo({},"__esModule",{value:!0}),t);var ga={};Tr(ga,{GLASS_CSS:()=>ar,REEL:()=>Ie,SPRINGS:()=>rt,drawAround:()=>In,drawDom:()=>jn,followGlass:()=>sr,getGlassEngine:()=>Cn,mountGlassLayer:()=>ir,mountGlassLens:()=>fr,rollTo:()=>yr,setGlassTempo:()=>No,stepSpring:()=>He,stopRoll:()=>vr,surfaceColorOf:()=>Dn});function He(t,e,{omega:a,zeta:d},i){let f=t.x-e;if(d>.9995){let u=t.v+a*f,w=Math.exp(-a*i);t.x=e+(f+u*i)*w,t.v=(t.v-a*u*i)*w}else{let u=a*Math.sqrt(1-d*d),w=(t.v+d*a*f)/u,c=Math.exp(-d*a*i),p=Math.cos(u*i),v=Math.sin(u*i),T=(f*p+w*v)*c;t.x=e+T,t.v=c*u*(w*p-f*v)-d*a*T}let M=Math.max(1,Math.abs(e)),m=Math.abs(t.x-e)<5e-4*M&&Math.abs(t.v)<.005*M;return m&&(t.x=e,t.v=0),!m}var Vn={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},me={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1,fade:600},po={...Vn,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},Cr={hold:.05,riseSpeed:90,fadeSpeed:11,spreadSpeed:10},Do={...Vn,stack:3.5,hold:.5},wa={...po,stack:Do.stack,hold:Do.hold},bt={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},rt={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},Fe={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},on={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function go(t){return on.on?Math.min(Math.max(on.reach*t,on.reachMin),Math.max(on.reachMin,on.reachMax)):0}var Zt={wait:.117,lead:.05,stagger:.02,from:.5,seed:.35,grown:.55,grownStep:.05,overshoot:.06,softness:.26},mo=new WeakSet;var Lr="default",Br=new Set;function No(t){Lr=t,typeof document<"u"&&(t==="quick"?document.documentElement.dataset.glassTempo="quick":delete document.documentElement.dataset.glassTempo),Br.forEach(e=>e())}var Oo=`[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;function Po(t,e,a=.55){return e>0?Math.sign(t)*e*(1-1/(Math.abs(t)*a/e+1)):0}var Re=(t,e,a)=>t+(e-t)*a,$=(t,e=0,a=1)=>Math.max(e,Math.min(a,t)),Qt=(t,e,a)=>{let d=$((a-t)/(e-t));return d*d*(3-2*d)},kn=(t,e,a)=>[Re(t[0],e[0],a),Re(t[1],e[1],a),Re(t[2],e[2],a)],Io=t=>`rgb(${Math.round(t[0]*255)} ${Math.round(t[1]*255)} ${Math.round(t[2]*255)})`,Ar=t=>!!t&&t!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(t)&&!/\/\s*0\)$/.test(t);function Dn(t){for(let e=t;e;e=e.parentElement){let a=getComputedStyle(e).backgroundColor;if(Ar(a))return a}return getComputedStyle(document.documentElement).colorScheme.includes("dark")?"black":"white"}var Pn=120,Go=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],Fr=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,Dr=`#version 300 es
precision highp float;
uniform sampler2D uWas, uNext;
uniform vec4 uMix;
out vec4 o;
void main() {
  vec2 st = gl_FragCoord.xy / vec2(textureSize(uNext, 0)) + uMix.xy;
  o = mix(textureLod(uWas, st, 0.0), texelFetch(uNext, ivec2(gl_FragCoord.xy), 0), uMix.z);
}
`,Pr=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir, uRoom;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, \xD7 this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (\xD7 its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + \u03A3 r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  // (uRoom: what the canvas keeps at its sides and top for the glass alone. The shadow ends before it.)
  float border = min(min(px.x - uRoom.x, px.y - uRoom.y), min(uSize.x - px.x - uRoom.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  // One glass over the other, the upper one's shadow falls across the line between the two, onto
  // the lower one's side, and the shared place (ny) there says "above my middle: no shadow": the
  // shadow would stop at the line. So stacked glasses each cast their own shadow whole, on both
  // sides of the line, as two that have not melted do (see share below). stacked: 0 for glasses
  // side by side, where nothing of this is done, to 1 for one right over the other.
  float stacked = 0.0;
  if (uNearCount > 0.0) {
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      vec4 n = uNear[i];
      float gapX = abs(n.x - uBodyX) - uHalf.x - n.z;
      float gapY = abs(n.y) - uHalf.y - n.w;
      stacked = max(stacked, smoothstep(0.0, 1.0, (gapY - gapX) / max(min(uHalf.y, n.w), 1e-3)));
    }
    if (stacked > 0.0) {
      bool alone = uBlobShape.y > 0.0 && uBlobLine.z > 0.5;
      vec2 nearAt = local - vec2(0.0, uShadowOffset);
      vec2 farAt = local - vec2(0.0, uShadowOffset * 1.6);
      float ownNear = 1.0 - smoothstep(-6.0, uShadowSoft, alone ? bodyShape(nearAt) : selfShape(nearAt));
      float ownFar = 1.0 - smoothstep(-10.0, uShadowSoft * 1.5, alone ? bodyShape(farAt) : selfShape(farAt));
      float ownFade = smoothstep(-0.1, 0.9, local.y / uHalf.y) * 0.92 + 0.08;
      float ownOutside = mix(smoothstep(-4.0, 14.0, mine), 1.0, uShadowFlush);
      float own = clamp((ownNear + ownFar) * uShadow * ownFade * ownOutside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
      sh = mix(sh, own, stacked);
    }
  }
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    // (Stacked, each casts its own shadow on both sides: see stacked above.)
    outsideCol *= stacked > 0.0 ? mix(share, 1.0, stacked) : share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function Gr(){let t=document.createElement("canvas"),e=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e)return null;let a=(n,o)=>{let s=e.createShader(n);return s?(e.shaderSource(s,o),e.compileShader(s),s):null},d=a(e.VERTEX_SHADER,Fr),i=a(e.FRAGMENT_SHADER,Pr),f=e.createProgram();if(!d||!i||!f)return null;if(e.attachShader(f,d),e.attachShader(f,i),e.linkProgram(f),!e.getProgramParameter(f,e.LINK_STATUS)){for(let n of[d,i])e.getShaderParameter(n,e.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",e.getShaderInfoLog(n));return null}e.useProgram(f),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let M=e.getAttribLocation(f,"a");e.enableVertexAttribArray(M),e.vertexAttribPointer(M,2,e.FLOAT,!1,0,0);let m=()=>{let n=document.createElement("canvas");return{canvas:n,ctx:n.getContext("2d")}},u=n=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,n?e.LINEAR_MIPMAP_LINEAR:e.LINEAR)},w=n=>{let o=e.createTexture();return e.bindTexture(e.TEXTURE_2D,o),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),u(n),n&&e.generateMipmap(e.TEXTURE_2D),o},c=m(),p=(n,o,s,l)=>n.tex&&n.w===o&&n.h===s?(e.bindTexture(e.TEXTURE_2D,n.tex),!1):(n.tex&&e.deleteTexture(n.tex),n.tex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,n.tex),u(l),e.texStorage2D(e.TEXTURE_2D,l?Math.floor(Math.log2(Math.max(o,s)))+1:1,e.RGBA8,o,s),n.w=o,n.h=s,!0),v=(n,o,s,l)=>{let b=o.width,h=o.height;if(p(n,b,h,s)&&(l=null),l&&c.ctx){let r=Math.min(b,Math.max(c.canvas.width,l.w)),C=Math.min(h,Math.max(c.canvas.height,l.h));(c.canvas.width!==r||c.canvas.height!==C)&&(c.canvas.width=r,c.canvas.height=C),l={x:Math.min(l.x,b-r),y:Math.min(l.y,h-C),w:r,h:C};let B=c.ctx;B.globalCompositeOperation="copy",B.imageSmoothingEnabled=!1,B.drawImage(o,l.x,l.y,l.w,l.h,0,0,l.w,l.h),e.texSubImage2D(e.TEXTURE_2D,0,l.x,h-l.y-l.h,e.RGBA,e.UNSIGNED_BYTE,c.canvas)}else l=null,e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,o);return s&&e.generateMipmap(e.TEXTURE_2D),l??null},T=m(),F=m();if(!T.ctx||!F.ctx)return null;let O=12,J=new Map,D=0,_=(n,o)=>{let s=m();return s.canvas.width=n,s.canvas.height=o,s},S=(n,o,s,l)=>{let b=`${n}x${o}|${s}x${l}`,h=J.get(b);if(!h){if(J.size>=O){let r="",C=1/0;for(let[z,Z]of J)Z.used<C&&([r,C]=[z,Z.used]);let B=J.get(r);for(let z of B?[B.back,B.front]:[])z&&(z.canvas.width=z.canvas.height=0);J.delete(r)}J.set(b,h={back:_(n,o),front:null,used:0})}return s&&!h.front&&(h.front=_(s,l)),h.used=++D,h},x={most:2},te=(n,o)=>{let s=n.refraction;if(!s||n.blob?.material||$(s.blurMix??1)<1)return 0;let l=Math.max(0,s.blur??0)*Math.min(1,Math.max(.05,n.tune?.frostEdge??1))*o;return l>0?$(Math.floor(Math.log2(l*.8)-.5),0,x.most):0},N=new Map,le=m();if(!le.ctx)return null;let ne=[],ge=new Map,ke=.5,ye=new Set,he=.25,ve=2,Ge=document.createElement("canvas"),Me=Ge.getContext("2d",{willReadFrequently:!0}),U=n=>{if(!Me)return null;let o=Math.max(1,Math.round(n.width*he)),s=Math.max(1,Math.round(n.height*he));return(Ge.width<o||Ge.height<s)&&(Ge.width=Math.max(Ge.width,o),Ge.height=Math.max(Ge.height,s)),Me.globalCompositeOperation="copy",Me.imageSmoothingQuality="high",Me.drawImage(n,0,0,n.width,n.height,0,0,o,s),Me.getImageData(0,0,o,s).data},G=(n,o)=>{if(n.length!==o.length)return!0;for(let s=0;s<n.length;s++)if(Math.abs(n[s]-o[s])>ve)return!0;return!1},ce,X=()=>{if(ce!==void 0)return ce;ce=null;let n=a(e.FRAGMENT_SHADER,Dr),o=e.createProgram(),s=e.createFramebuffer();return!n||!o||!s||(e.attachShader(o,d),e.attachShader(o,n),e.bindAttribLocation(o,M,"a"),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))?null:(e.useProgram(o),e.uniform1i(e.getUniformLocation(o,"uWas"),4),e.uniform1i(e.getUniformLocation(o,"uNext"),5),e.useProgram(f),ce={program:o,at:e.getUniformLocation(o,"uMix"),fbo:s,sure:!1})},ae=n=>{[n.pic,n.next]=[n.next,n.pic],n.since=0},j=(n,o,s,l)=>{let b=X();if(!b)return ae(n);if(e.activeTexture(e.TEXTURE4),e.bindTexture(e.TEXTURE_2D,n.was.tex),e.activeTexture(e.TEXTURE5),e.bindTexture(e.TEXTURE_2D,n.next.tex),e.activeTexture(e.TEXTURE2),p(n.pic,n.w,n.h,!0),e.bindFramebuffer(e.FRAMEBUFFER,b.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n.pic.tex,0),!b.sure&&(b.sure=!0,e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))return e.bindFramebuffer(e.FRAMEBUFFER,null),ce=null,ae(n);e.viewport(0,0,n.w,n.h),e.useProgram(b.program),e.uniform4f(b.at,n.dx,n.dy,o,0),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.useProgram(f),e.viewport(0,0,s,l),e.generateMipmap(e.TEXTURE_2D)},K=400,$e=2e3,Ze=!1,zt=!1,qe={back:w(!0),front:w(!1)};e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,qe.front),e.activeTexture(e.TEXTURE0);let Bt=120,at={reach:48,after:600};e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.uniform1i(e.getUniformLocation(f,"uBack"),0),e.uniform1i(e.getUniformLocation(f,"uFront"),1),e.uniform1i(e.getUniformLocation(f,"uAround"),2);let St={area:15e4,sigma:5,texel:2.5,most:3};e.uniform1i(e.getUniformLocation(f,"uFrostPic"),3);let en=e.getUniformLocation(f,"uFrostPass"),tn=0,Q={tex:null,fbo:null,w:0,h:0,broken:!1},Bn=(n,o)=>{if(Q.broken)return!1;if(Q.tex&&Q.w>=n&&Q.h>=o)return!0;let s=Math.max(Q.w,n),l=Math.max(Q.h,o);return Q.tex&&e.deleteTexture(Q.tex),Q.tex=e.createTexture(),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,Q.tex),u(!1),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,s,l),Q.fbo??(Q.fbo=e.createFramebuffer()),e.bindFramebuffer(e.FRAMEBUFFER,Q.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Q.tex,0),Q.broken=e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE,e.bindFramebuffer(e.FRAMEBUFFER,null),Q.w=s,Q.h=l,!Q.broken},At=new Map,_t=n=>(At.has(n)||At.set(n,e.getUniformLocation(f,n)),At.get(n)??null),je=[],ct=[],k=[],R=(n,o,s,l,b)=>{ct.push(n),k.push(s===void 0?1:l===void 0?2:b===void 0?3:4),je.push(o,s??0,l??0,b??0)},dt=new Map,Ft=()=>{for(let n=0;n<ct.length;n++){let o=n*4,s=je[o],l=je[o+1],b=je[o+2],h=je[o+3],r=dt.get(ct[n]);if(r&&r[0]===s&&r[1]===l&&r[2]===b&&r[3]===h)continue;r?[r[0],r[1],r[2],r[3]]=[s,l,b,h]:dt.set(ct[n],r=[s,l,b,h]);let C=_t(ct[n]);k[n]===1?e.uniform1f(C,s):k[n]===2?e.uniform2f(C,s,l):k[n]===3?e.uniform3f(C,s,l,b):e.uniform4f(C,s,l,b,h)}},Ht=new WeakMap,De=new Set,Se=window.matchMedia("(prefers-reduced-motion: reduce)"),$t=!1,cn=document.createElement("canvas");cn.width=cn.height=1;let Vt=cn.getContext("2d",{willReadFrequently:!0}),rn=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,Dt=new Map,dn=n=>{if(!Vt)return[1,1,1,1];let o=rn.test(n)&&!/currentcolor/i.test(n),s=o?Dt.get(n):void 0;if(s)return[s[0],s[1],s[2],s[3]];let l=document.createElement("span");l.style.color=n,document.body.appendChild(l);let b=getComputedStyle(l).color;l.remove(),Vt.clearRect(0,0,1,1),Vt.fillStyle=b,Vt.fillRect(0,0,1,1);let[h,r,C,B]=Vt.getImageData(0,0,1,1).data;return o&&(Dt.size>400&&Dt.clear(),Dt.set(n,[h/255,r/255,C/255,B/255])),[h/255,r/255,C/255,B/255]},y={x:0,y:0,active:!1,moved:!1,mix:0},L={x:0,y:0,over:null,id:-1},A=new Map,H=!1,V=n=>n.canvas.parentElement,Oe=n=>!!n.blob&&Math.abs(L.x-(n.sx-n.bodyX+n.blob.x))<=n.blob.hx&&Math.abs(L.y-(n.sy+n.blob.y))<=n.blob.hy,re=(n,o)=>{if((Math.abs(L.x-o.sx)>o.hx||Math.abs(L.y-o.sy)>o.hy)&&!Oe(o))return!1;if(o.free)return!0;let s=V(n);return!!s&&L.over instanceof Node&&s.contains(L.over)&&!s.matches(':disabled, [data-disabled], [aria-disabled="true"]')},ze=n=>{let o=V(n);for(let[s,l]of A){let b=V(s);if(s!==n&&!l.free&&s.visible&&o&&b&&b!==o&&o.contains(b)&&re(s,l))return!1}return!0},ht=(n,o,s)=>{let l=A.get(n);if(!l)return!1;let b=l.press||l.key,h=bt.on&&b?bt.press:0;if(s){let r=l.glow.x!==h;return l.glow.x=h,l.glow.v=0,r}return He(l.glow,h,b?{omega:2*Math.PI/Math.max(bt.rise,.01),zeta:$(1-bt.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(bt.fade,.01),zeta:1},o)},Et=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",Ue=new Map,Pt=(n,o=!1)=>{if(o)return{...Pt(n),...Cr};if(n<=0)return Vn;if(n>=1)return po;let s={...Vn};for(let l of Object.keys(s))s[l]=Re(Vn[l],po[l],n);return s},Tt=(n,o,s,l,b,h=!1,r=!1)=>{let C=V(n);if(!C)return null;let B=Ue.get(n);B||Ue.set(n,B={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1,halo:!1,brief:!1});let z=C.getBoundingClientRect();B.glow.x<.08&&(B.spread.x=B.spread.v=0),B.x=o===void 0?0:$(o-(z.left+z.width/2),-z.width/2,z.width/2),B.y=s===void 0?0:$(s-(z.top+z.height/2),-z.height/2,z.height/2),B.choice=!!l,B.halo=h,B.brief=r,B.height=(l??b??C).offsetHeight,B.small=l?0:1-Qt(2,2.4,(b??C).offsetWidth/Math.max(B.height,1));let Z=Pt(B.small,B.brief);return B.level=Math.min(Math.max(B.glow.x,0)+(l?Z.select:1),Z.stack),B.hold=Z.hold,Ae(),B},Ee=(n,o,s)=>{let l=Ue.get(n);if(!l)return!1;if(s){let z=l.glow.x!==0;return l.glow.x=l.glow.v=l.spread.x=l.spread.v=l.hold=0,z}let b=l.by!==-1||l.key||l.hold>0,h=l.hold>0;l.hold=Math.max(0,l.hold-o);let r=Pt(l.small,l.brief),C=He(l.glow,b?l.level:0,{omega:b?r.riseSpeed:r.fadeSpeed,zeta:1},o),B=He(l.spread,b||l.glow.x>.004?1:0,{omega:r.spreadSpeed,zeta:1},o);return h||C||B&&l.glow.x>.004},Ut=n=>{let o=Ue.get(n);if(!o||o.glow.x<=.004)return;let s=Pt(o.small,o.brief),l=Math.max(.5,n.grow??1),b=$(o.spread.x),h=o.choice?s.selectReach+s.selectSpread*b:s.reach+s.spread*b;return{x:o.x/l,y:o.y/l,r:o.height*h,amount:Math.max(0,o.glow.x)*s.amount,blob:1,halo:o.halo?{around:"body",amount:s.halo}:void 0}},Te=new Map,Wt=n=>{let o=Te.get(n);return o||Te.set(n,o={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),o},Gt=(n,o)=>{let s=n.getBoundingClientRect();return{x:s.left+s.width/2-o.x.x,y:s.top+s.height/2-o.y.x}},Nt=(n,o)=>{o.by=null,n.held=!1},Jn=(n,o,s)=>{let l=Te.get(n);if(!l&&n.grow===void 0)return!1;let b=V(n);if(!b)return!1;let h=l??Wt(n);h.by&&(n.pull!==!0||!Fe.on)&&Nt(n,h);let r=1,C=1,B=!1;if(s)h.x.x=h.x.v=h.y.x=h.y.v=h.driftX=h.driftY=0;else if(h.by||h.x.x!==0||h.y.x!==0||h.x.v!==0||h.y.v!==0||h.driftX!==0||h.driftY!==0){let pe=Math.max(b.offsetWidth,1),ee=Math.max(b.offsetHeight,1),Be=Math.max(pe,ee),xe=Be<=Fe.smallUntil,fe=0,de=0,Y=h.by;if(Y){let we=Gt(b,h),se=xe?Y.nowX-Y.x-(we.x-Y.cx):Y.nowX-$(Y.nowX,we.x-pe/2,we.x+pe/2),Je=xe?Y.nowY-Y.y-(we.y-Y.cy):Y.nowY-$(Y.nowY,we.y-ee/2,we.y+ee/2),qt=xe?Fe.smallReach+Fe.smallReachPerPx*Be:Math.min(Fe.reachMax,Fe.reach+Fe.reachPerPx*Be);fe=Po(se,qt,Fe.resistance),de=Po(Je,qt,Fe.resistance),o>0&&(h.driftX+=((we.x-Y.lastX)/o-h.driftX)*Math.min(1,o*Fe.driftIn),h.driftY+=((we.y-Y.lastY)/o-h.driftY)*Math.min(1,o*Fe.driftIn)),Y.lastX=we.x,Y.lastY=we.y}else h.driftX=Math.abs(h.driftX)<1?0:h.driftX*Math.exp(-o*Fe.driftOut),h.driftY=Math.abs(h.driftY)<1?0:h.driftY*Math.exp(-o*Fe.driftOut);let nt=Y?{omega:2*Math.PI/(Fe.follow+Fe.followPerPx*Y.size),zeta:1}:{omega:2*Math.PI/Fe.release,zeta:1-Fe.releaseBounce},ie=He(h.x,fe,nt,o),Pe=He(h.y,de,nt,o),_e=xe?Fe.smallStretchMax:Fe.stretchMax,be=(we,se,Je)=>Math.min(_e,Fe.stretch*Math.abs(we.x)/se+Fe.stretchPerSpeed*Math.abs(we.v)+Fe.stretchPerDrift*Math.abs(Je)),Ke=be(h.x,pe,h.driftX),ot=be(h.y,ee,h.driftY);r=(1+Ke)/Math.sqrt(1+ot),C=(1+ot)/Math.sqrt(1+Ke),B=!!Y||ie||Pe||h.driftX!==0||h.driftY!==0}let z=Math.abs(h.x.x)>.01||Math.abs(h.y.x)>.01,Z=`${h.x.x.toFixed(3)}px`,P=`${h.y.x.toFixed(3)}px`,g=z?h.own?`calc(${h.own[0]} + ${Z}) calc(${h.own[1]??"0px"} + ${P})`:`${Z} ${P}`:"",W=n.grow??1,oe=Math.abs(r-1)<1e-4&&Math.abs(C-1)<1e-4,I=oe?W===1?"":W.toFixed(4):`${(W*r).toFixed(5)} ${(W*C).toFixed(5)}`;(g!==h.moved||I!==h.scaled)&&(B=!0),g!==h.moved&&(b.style.translate=h.moved=g),I!==h.scaled&&(b.style.scale=h.scaled=I);let q=n.pulled??(n.pulled={x:0,y:0,sx:1,sy:1});return q.x=z?h.x.x:0,q.y=z?h.y.x:0,q.sx=oe?1:r,q.sy=oe?1:C,B},zn=n=>{let o=y.x-n.screenX,s=y.y-n.screenY,l=Math.hypot(o,s),b=n.cursorLight?y.mix:0;return{aim:b>0&&l>.5?Math.round(Math.atan2(s,o)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:b}},wt=(n,o)=>{let s=bt.on&&o.pointerLight!==!1?$(n.glow.x):0;if(s<=0)return null;let l=.2126*o.surface[0]+.7152*o.surface[1]+.0722*o.surface[2],b=n.onBlob&&n.blob?Math.max(n.blob.hx,n.blob.hy):Math.max(o.hx,o.hy),h=$(bt.size*2*b,bt.sizeMin,Math.max(bt.sizeMin,bt.sizeMax));return[n.x,n.y,h,s*$(Re(bt.strengthDark,bt.strength,Qt(.25,.6,l)))]},gn=4,Un=Array.from({length:gn},(n,o)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(s=>`${s}[${o}]`)),Qn=Array.from({length:gn},(n,o)=>`uNearPair[${o}]`),an=Un[0].length*4+2,ue=n=>n.refraction?n.strength*Math.max(0,n.tune?.mirror??1)*$((1-n.refraction.frost)/.4):0,Rt=n=>{let o=n.reflection?$(n.reflection.height*me.reach,me.reachMin,Math.max(me.reachMin,me.reachMax)):0;return{deep:Math.max(.01,me.depth)*Math.max(1,Math.min(n.hx,n.hy,o||1/0)),reach:ue(n)>0&&n.reflection?o:0,soft:Math.max(0,me.soft)*o}},Ce=new Map,Ve=new Set,tt=!1,xt=(n,o)=>{let s=V(n);if(!s||!o||o.width<2||o.height<2)return null;let l=o.scale&&o.scale>0?o.scale:1,b=Math.max(0,Math.min(o.radius,o.hx-.5,o.hy-.5)),h=o.refraction?(o.band??0)*o.unit:0;return{v:n,m:o,host:s,g:l,sx:o.screenX,sy:o.screenY,x:o.screenX+o.bodyX*l,y:o.screenY,hx:Math.max(o.hx,.5*o.unit)*l,hy:Math.max(o.hy,.5*o.unit)*l,r:b*l,fr:Math.min(Math.max(b,h),Math.max(0,Math.min(o.hx,o.hy)-.5))*l,rest:Pn*o.unit*l,du:o.unit*l}},kt=n=>Number.parseInt(getComputedStyle(n).zIndex)||0,bn=(n,o,s,l,b)=>{let h=1/n.du,r=o.m,C=r.refraction,B=r.border?Math.max(0,r.borderWidth??1):0,z=r.border??r.color;b.push((o.x-n.sx)*h,(o.y-n.sy)*h,o.hx*h,o.hy*h),b.push(o.r*h,o.fr*h,Math.max(s*h,.001),Math.max(r.bevel,2)*o.du*h),b.push(r.color[0],r.color[1],r.color[2],C?$(C.frost):0),b.push(z[0],z[1],z[2],B>0?$(r.borderAlpha??1):0),b.push((C?.refract??0)*o.du*h,C?1:0,B*o.g*h,zn(r).aim),b.push(r.shadow*r.strength,r.shadowSoftness*o.du*h,r.shadowOffset*o.du*h,o.du*h);let Z=Rt(r),P=ue(n.m);b.push(Z.deep*o.g*h,Z.reach*o.g*h,Z.soft*o.g*h,P>0?ue(r)/P:0);let g=r.glow??Ut(o.v);g?b.push((o.sx+g.x*o.g-n.sx)*h,(o.sy+g.y*o.g-n.sy)*h,g.r*o.g*h,Math.max(0,g.amount)):b.push(0,0,1,0);let W=A.get(o.v),oe=W?wt(W,r):null;oe?b.push((o.sx+oe[0]*o.g-n.sx)*h,(o.sy+oe[1]*o.g-n.sy)*h,oe[2]*o.g*h,oe[3]):b.push(0,0,1,0);let[I,q]=[kt(n.host),kt(o.host)];b.push((I!==q?q>I:n.host.compareDocumentPosition(o.host)&Node.DOCUMENT_POSITION_FOLLOWING)?1:0,l)},wn=n=>{let o=[],s=new Set;for(let r of De){if(r.button!==!0||!r.visible)continue;s.add(r);let C=n.get(r);C===void 0&&n.set(r,C=r.lens(!1));let B=xt(r,C);B&&o.push(B)}Ve=s;let l=new Set,b=new Set,h=new Set;for(let r of o){let C=[];for(let g of o){if(g===r||r.host.contains(g.host)||g.host.contains(r.host))continue;let W=go(Math.min(r.rest,g.rest));if(W<=0)continue;let oe=Math.max(Math.abs(g.x-r.x)-r.hx-g.hx,Math.abs(g.y-r.y)-r.hy-g.hy),I=W*(1-Qt(.5,1,oe/W));I>.05&&C.push({b:g,gap:oe,k:I,join:(1-Qt(W/4,W/2,oe))*$(on.light)})}C.sort((g,W)=>g.gap-W.gap);let B=[],z=[];for(let{b:g,k:W,join:oe}of C.slice(0,gn))bn(r,g,W,oe,B),z.push(g.host);let Z=Ce.get(r.v);((Z?.length??0)!==B.length||B.some((g,W)=>g!==Z[W]))&&l.add(r.v),B.length?(Ce.set(r.v,B),h.add(r.v)):Ce.delete(r.v);let P=r.v.near??[];(P.length!==z.length||z.some(g=>!P.includes(g)))&&(r.v.near=z.length?z:void 0,b.add(r.v))}for(let r of[...Ce.keys()])h.has(r)||(Ce.delete(r),l.add(r));return{changed:l,regrouped:b}},hn={grain:32,most:.85},Wn=(n,o,s,l,b,h)=>{let r=o.refraction;if(!r?.part||h||(r.blur??0)>0||(r.radial??0)>0||r.bezel&&r.bezel.depth>0||r.magnify<=-1||o.blob||o.droplet&&o.droplet.r>0||o.droplets?.length||n.button===!0&&on.on&&Ce.get(n)?.length)return null;let C=o.unit,B=r.magnify>=0?1:1/(1+r.magnify),z=Math.max(o.hx,C/2)+2,Z=Math.max(o.hy,C/2)+2,P=Math.abs(r.refract)*(1+.35*Math.abs(r.dispersion))*C,g=Math.max(r.blurCenter,r.blurEdge)+Math.log2(Math.max(C*s/2.27,.001)),W=2**(Math.ceil(Math.max(g,0))+2)+4,oe=(Be,xe,fe)=>{let de=Math.max(0,Math.floor($(Be*s,0,fe)-W)),Y=Math.min(fe,Math.ceil($(xe*s,0,fe)+W)),nt=Math.min(fe,Math.ceil((Y-de)/hn.grain)*hn.grain);return[Math.max(0,Math.min(de,fe-nt)),nt]},[I,q]=oe(o.cx+Math.min(0,B*(o.bodyX-z))-P,o.cx+Math.max(0,B*(o.bodyX+z))+P,l),[pe,ee]=oe(o.cy-B*Z-P,o.cy+B*Z+P,b);return q*ee<hn.most*l*b?{x:I,y:pe,w:q,h:ee}:null},ft=(n,o)=>!n||!!o&&n.x<=o.x&&n.y<=o.y&&n.x+n.w>=o.x+o.w&&n.y+n.h>=o.y+o.h,st={pad:3,most:.85},xn=(n,o,s,l,b,h)=>{if(b||h||n.blob||n.droplet&&n.droplet.r>0||n.droplets?.length)return null;let r=n.unit,C=Math.max(n.hx/r,.5),B=Math.max(n.hy/r,.5),z=C,Z=B,P=B;if(n.shadow*n.strength>0){let Be=n.shadowSoftness,xe=n.shadowOffset;if(!(Be>0)||!Number.isFinite(xe))return null;z=C+1.5*Be,Z=B+Math.max(0,Be-xe,1.5*Be-1.6*xe),P=B+Math.max(0,Be+xe,1.5*Be+1.6*xe)}let g=r*o,W=(n.cx+n.bodyX)/r,oe=n.cy/r,I=Math.max(0,Math.floor((W-z)*g)-st.pad),q=Math.min(s,Math.ceil((W+z)*g)+st.pad),pe=Math.max(0,Math.floor((oe-Z)*g)-st.pad),ee=Math.min(l,Math.ceil((oe+P)*g)+st.pad);return q>I&&ee>pe&&(q-I)*(ee-pe)<st.most*s*l?{x:I,y:pe,w:q-I,h:ee-pe}:null},fn=(n,o,s,l,b=!1,h=!1)=>{let r=l!==void 0?l:n.lens(o),C=Ht.get(n);if(C||Ht.set(n,C={sent:[],box:""}),!r||r.width<2||r.height<2){n.ctx.clearRect(0,0,n.canvas.width,n.canvas.height),C.sent.length=0;return}let B=`${r.left}|${r.top}|${r.width}|${r.height}`;if(B!==C.box){C.box=B;let E=n.canvas.style;E.left=`${r.left}px`,E.top=`${r.top}px`,E.width=`${r.width}px`,E.height=`${r.height}px`}let z=Math.min(window.devicePixelRatio||1,2),Z=Math.max(2,Math.round(r.width*z)),P=Math.max(2,Math.round(r.height*z));(n.canvas.width!==Z||n.canvas.height!==P)&&(n.canvas.width=Z,n.canvas.height=P,C.sent.length=0);let g=r.unit,W=r.refraction,oe=!0,I,q,pe=!!W&&W.paint.length>1,ee=te(r,z),Be=W?.part?Wn(n,r,z,Z,P,ee):null;if(W){I=N.get(n),I||N.set(n,I={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0,held:null,near:-1/0});let E=performance.now(),gt=I.w===Z&&I.h===P&&I.skip===ee,ut=ft(I.held,Be);y.active&&Math.abs(y.x-r.screenX)<=r.width/2+at.reach&&Math.abs(y.y-r.screenY)<=r.height/2+at.reach&&(I.near=E);let Lt=h&&E-I.near>at.after;if(oe=!s&&gt&&ut&&(b||Lt||E-I.at<Bt),!oe){let Kt=ee?Math.max(2,Math.ceil(Z/2**ee)):Z,Jt=ee?Math.max(2,Math.ceil(P/2**ee)):P,Ye=S(Kt,Jt,pe?Z:0,pe?P:0);Ye.back.ctx.setTransform(1,0,0,1,0,0),Ye.back.ctx.clearRect(0,0,Kt,Jt),ee?Ye.back.ctx.setTransform(Kt/r.width,0,0,Jt/r.height,0,0):Ye.back.ctx.setTransform(z,0,0,z,0,0),pe&&Ye.front&&(Ye.front.ctx.setTransform(1,0,0,1,0,0),Ye.front.ctx.clearRect(0,0,Z,P),Ye.front.ctx.setTransform(z,0,0,z,0,0)),oe=W.paint(Ye.back.ctx,(Ye.front??F).ctx)===!1&&gt&&ut,oe||(q=Ye,I.w=Z,I.h=P,I.skip=ee,I.at=E)}}je.length=ct.length=k.length=0;let xe=W?$((1-W.frost)/.4):0,fe=r.strength*Math.max(0,r.tune?.mirror??1)*xe,de=fe>.001?r.reflection:void 0;if(o&&r.reflection&&!de){let E=ge.get(n);E&&(E.due=!0)}let Y,nt=!1,ie,Pe=-1;if(de){let E=ge.get(n);E||(me.fade>0&&X(),ge.set(n,E={pic:{tex:null,w:0,h:0},was:{tex:null,w:0,h:0},next:{tex:null,w:0,h:0},since:0,over:0,even:!1,dx:0,dy:0,glance:null,w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1})),ie=E;let gt=E,ut=$(de.height*me.reach,me.reachMin,Math.max(me.reachMin,me.reachMax)),Lt=Math.max(2,Math.ceil((r.width+2*ut)*ke)),Kt=Math.max(2,Math.ceil((r.height+2*ut)*ke)),Jt=performance.now();if((o||de.live&&s||E.w!==Lt||E.h!==Kt||E.reach!==ut)&&(E.due=!0),!(E.due&&E.w&&n.around==="moving"&&!de.live)){if(E.due&&E.w&&Ze&&!de.live&&Jt-E.at<$e)E.busy=!0;else if(E.due&&E.w&&Jt-E.at<K)E.timer||(E.timer=window.setTimeout(()=>{gt.timer=0,ge.get(n)===gt&&(n.repaint=!0,Ae())},K-(Jt-E.at)));else if(E.due){E.due=!1,(le.canvas.width!==Lt||le.canvas.height!==Kt)&&(le.canvas.width=Lt,le.canvas.height=Kt);let Ye=le.ctx;Ye.setTransform(1,0,0,1,0,0),Ye.clearRect(0,0,Lt,Kt),Ye.setTransform(ke,0,0,ke,ut*ke,ut*ke),de.paint(Ye,ut),Y=E,E.since&&Jt-E.since>=E.over&&ae(E);let Ao=Math.max(0,de.live?Math.min(me.fade,K):me.fade),Fo=E.pic.tex!==null&&E.w===Lt&&E.h===Kt&&E.reach===ut,ho=Ao>0?U(le.canvas):null;Fo&&ho&&E.glance&&G(ho,E.glance)&&X()?(nt=!0,E.since=Jt,E.over=Ao,E.even=!!de.live,E.dx=(r.left-E.left)*ke/Lt,E.dy=-(r.top-E.top)*ke/Kt):Fo||(E.since=0),E.glance=ho,E.w=Lt,E.h=Kt,E.at=Jt,E.left=r.left,E.top=r.top,E.reach=ut,ne.push(E),oe=!1}}if(E.since){oe=!1;let Ye=(Jt-E.since)/E.over;Pe=Ye>=1?1:E.even?Ye:.5-.5*Math.cos(Math.PI*Ye),Ye<1&&ye.add(n)}R("uAroundBox",(E.left-r.left-E.reach)/g,(E.top-r.top-E.reach)/g,E.w/ke/g,E.h/ke/g),R("uAroundScale",ke*g),R("uReach",ut/g)}else R("uAroundBox",0,0,1,1),R("uAroundScale",1),R("uReach",0);R("uTextured",W?1:0),R("uRefract",W?.refract??0),R("uMag",W?.magnify??0),R("uDisp",W?.dispersion??0),R("uBlurCenter",W?.blurCenter??0),R("uBlurEdge",W?.blurEdge??0),R("uBlurShift",Math.log2(Math.max(g*z/2.27,.001))),R("uFrost",W?.frost??0),R("uBackSkip",ee),R("uFrostBlur",Math.max(0,W?.blur??0)/g),R("uFrostMix",$(W?.blurMix??1));let _e=Math.max(0,W?.radial??0);R("uRadial",_e*window.innerWidth/g,_e*window.innerHeight/g);let be=W?.bezel&&W.bezel.depth>0?W.bezel:void 0;R("uBezel",be?be.depth/g:0,be?be.bend/g:0,be?$(be.zoom??1,.25,8):1,be?Math.max(0,be.split??0):0),R("uBezelShine",be?$(be.shine??0):0),R("uCssPx",1/g),R("uSize",Z,P),R("uRoom",Math.max(0,r.room?.x??0)*z,Math.max(0,r.room?.top??0)*z),R("uUnit",g*z),R("uDevicePx",1/(g*z)),R("uCenter",r.cx/g,r.cy/g),R("uHalf",Math.max(r.hx/g,.5),Math.max(r.hy/g,.5));let Ke=Math.max(0,Math.min(r.radius,r.hx-.5,r.hy-.5)/g);R("uRadius",Ke);let ot=W?be?be.depth/g:r.band??0:0;R("uBand",ot);let we=E=>Math.min(Math.max(E,ot),Math.max(0,(Math.min(r.hx,r.hy)-.5)/g));R("uFieldRadius",we(Ke));let[se,Je,qt,En]=r.corners?r.corners.map(E=>Math.max(0,Math.min(E,r.hx-.5,r.hy-.5)/g)):[Ke,Ke,Ke,Ke];R("uCorners",se,Je,qt,En),R("uFieldCorners",we(se),we(Je),we(qt),we(En)),R("uBodyX",r.bodyX/g),R("uDrop",(r.droplet?.x??0)/g,(r.droplet?.r??0)/g,(r.droplet?.k??0)/g);let Xt=r.droplets,Tn=Xt?Math.min(Go.length,Xt.length):0;R("uDropCount",Tn);for(let E=0;E<Tn;E++)R(Go[E],Xt[E].x/g,Xt[E].y/g,Xt[E].r/g,Xt[E].k/g);let Ne=r.blob;R("uBlob",(Ne?.x??0)/g,(Ne?.y??0)/g,(Ne?.hx??0)/g,(Ne?.hy??0)/g),R("uBlobShape",(Ne?.r??0)/g,(Ne?.k??0)/g),R("uBlobNeck",(Ne?.neck?.x??0)/g,(Ne?.neck?.w??0)/g),R("uBlobFade",Ne?.fade?.amount??0,Ne?.fade?.reach??.5);let yt=Ne?.material;R("uBlobMat",$(yt?.frost??0),Math.max(0,yt?.blur??0)/g,Math.max(.05,yt?.bendCurve??1.6),.35*Math.max(.05,yt?.bendDepth??1)),R("uBlobLine",Math.max(0,yt?.borderWidth??0)/g,$(yt?.borderAlpha??0),yt?1:0,$(yt?.borderShade??1));let An=yt?.color??r.color;R("uBlobLook",An[0],An[1],An[2],Math.max(0,yt?.saturation??r.tune?.saturation??1)),R("uBevel",Math.max(r.bevel,2));let vt=r.tune??{};R("uRim",.55*r.strength*(vt.rim??1)),R("uCaustic",.08*r.strength*(vt.caustic??1)),R("uInner",.1*r.strength*(vt.inner??1)),R("uTopRefl",.3*r.strength*(vt.reflection??1)),R("uTopBase",.02*r.strength*(vt.reflection??1)),R("uRimWidth",Math.max(.05,vt.rimWidth??1)),R("uFresnel",.02*(vt.fresnel??1));let $n=r.reflection?$(r.reflection.height*me.reach,me.reachMin,Math.max(me.reachMin,me.reachMax)):0,eo=Math.max(.01,me.depth)*Math.max(1,Math.min(r.hx,r.hy,$n||1/0))/g;R("uMirror",$(me.line)*fe,me.band*fe,eo,$(me.dim)),R("uSoft",Math.max(0,me.soft)*$n/g);let Qe=Math.max(me.near+me.mid+me.far,.001);R("uSeen",me.near/Qe,me.mid/Qe,me.far/Qe,Math.max(0,me.gain)),R("uBounce",Math.max(0,me.bounce),$(me.tint)*xe),R("uFall",Math.max(.05,me.fall)),R("uUnder",Math.max(0,me.under),Math.max(me.under+.001,me.underFull)),R("uBendCurve",Math.max(.05,vt.bendCurve??1.6)),R("uEdgeBand",.35*Math.max(.05,vt.bendDepth??1)),R("uSaturation",Math.max(0,vt.saturation??1)),R("uFrostEdge",Math.max(.05,vt.frostEdge??1)),R("uShadow",r.shadow*r.strength),R("uShadowSoft",r.shadowSoftness),R("uShadowOffset",r.shadowOffset),R("uShadowFlush",r.shadowFlush?1:0),R("uSurface",...r.surface),R("uColor",...r.color),R("uEdgeClear",r.edgeClear),R("uBorder",...r.border??r.color);let pt=r.outline&&r.outline.alpha>0?Math.max(0,r.outline.width):0;R("uBorderWidth",r.border?(Math.max(0,r.borderWidth??1)+pt)/g:0),R("uOutline",...r.outline?.color??r.color,pt?$(r.outline.alpha):0),R("uOutlineWidth",pt/g),R("uBorderAlpha",$(r.borderAlpha??1));let{aim:Rn,mix:Fn}=zn(r);R("uLightDir",Math.cos(Rn),Math.sin(Rn)),R("uLightMix",Fn);let jt=r.glow??Ut(n);R("uGlow",(jt?.x??0)/g,(jt?.y??0)/g,(jt?.r??0)/g,Math.max(0,jt?.amount??0)),R("uGlowHalo",jt?.halo?jt.halo.around==="blob"&&Ne?2:1:0,$(jt?.halo?.amount??0)),R("uGlowBlob",$(jt?.blob??1));let Le=A.get(n),Ot=r.lightOf&&r.lightOf!==n?A.get(r.lightOf):void 0;if(Ot)Le={...Ot,x:Ot.x+Ot.sx-Ot.bodyX-r.screenX,y:Ot.y+Ot.sy-r.screenY};else if(bt.on&&r.pointerLight!==!1){if(!Le){let gt=V(n);Le={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!gt&&getComputedStyle(gt).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},A.set(n,Le)}Le.sx=r.screenX+r.bodyX,Le.sy=r.screenY,Le.hx=r.hx,Le.hy=r.hy,Le.bodyX=r.bodyX,Le.blob=Ne?{x:Ne.x,y:Ne.y,hx:Ne.hx,hy:Ne.hy}:null;let E=Le.press||L.id!==-1&&re(n,Le)&&ze(n);E!==Le.press&&(H=!0,E&&(Le.x=L.x-r.screenX,Le.y=L.y-r.screenY,Le.onBlob=Oe(Le)&&(Math.abs(L.x-Le.sx)>Le.hx||Math.abs(L.y-Le.sy)>Le.hy))),Le.press=E}let It=Le?wt(Le,r):null;It?R("uLight",It[0]/g,It[1]/g,It[2]/g,It[3]):R("uLight",0,0,1,0);let et=n.button===!0&&on.on?Ce.get(n):void 0,to=et?Math.min(gn,et.length/an):0;R("uNearCount",to),to&&R("uNearFade",Math.max(.01,on.lightFade));for(let E=0;E<to;E++){let gt=Un[E];for(let ut=0;ut<gt.length;ut++){let Lt=E*an+ut*4;R(gt[ut],et[Lt],et[Lt+1],et[Lt+2],et[Lt+3])}R(Qn[E],et[E*an+an-2],et[E*an+an-1])}if(oe&&C.sent.length===je.length&&je.every((E,gt)=>E===C.sent[gt]))return;C.sent=je.slice(),(t.width<Z||t.height<P)&&(t.width=Math.max(t.width,Z),t.height=Math.max(t.height,P)),e.viewport(0,0,Z,P),e.activeTexture(e.TEXTURE0),I&&q?I.held=v(I.back,q.back.canvas,!0,Be):e.bindTexture(e.TEXTURE_2D,I?.back.tex??qe.back),e.activeTexture(e.TEXTURE1),I&&q?.front&&pe?v(I.front,q.front.canvas,!1):e.bindTexture(e.TEXTURE_2D,pe&&I?.front.tex||qe.front),Y&&nt?([Y.pic,Y.was]=[Y.was,Y.pic],e.activeTexture(e.TEXTURE5),v(Y.next,le.canvas,!0)):Y&&(e.activeTexture(Y.since?e.TEXTURE5:e.TEXTURE2),v(Y.since?Y.next:Y.pic,le.canvas,!0)),ie?.since&&(Pe>=1?ae(ie):j(ie,Pe,Z,P)),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,ie?.pic.tex||qe.back),Ft();let Co=W&&!Ne?.material?Math.max(0,W.blur??0)*Math.min(1,Math.max(.05,vt.frostEdge??1))*z:0,sn=Co>=St.sigma&&4*r.hx*r.hy*z*z>=St.area?Math.min(St.most,Math.floor(Co/St.texel)):0,Lo=sn>=2?Math.ceil(Z/sn)+1:0,Bo=sn>=2?Math.ceil(P/sn)+1:0;if(sn>=2&&Bn(Lo,Bo)){let E=1/(sn*Q.w),gt=1/(sn*Q.h);e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,qe.front),e.bindFramebuffer(e.FRAMEBUFFER,Q.fbo),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.COLOR_ATTACHMENT0]),e.viewport(0,0,Lo,Bo),e.uniform4f(en,1,sn,E,gt),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,Z,P),e.bindTexture(e.TEXTURE_2D,Q.tex),e.uniform4f(en,2,sn,E,gt),tn=2}else tn&&(e.uniform4f(en,0,1,0,0),tn=0);let Mt=xn(r,z,Z,P,to,!!jt?.halo);Mt&&(e.enable(e.SCISSOR_TEST),e.scissor(Mt.x,P-Mt.y-Mt.h,Mt.w,Mt.h)),e.drawArrays(e.TRIANGLES,0,3),n.ctx.clearRect(0,0,Z,P),Mt?(e.disable(e.SCISSOR_TEST),n.ctx.drawImage(t,Mt.x,t.height-P+Mt.y,Mt.w,Mt.h,Mt.x,Mt.y,Mt.w,Mt.h)):n.ctx.drawImage(t,0,t.height-P,Z,P,0,0,Z,P),n.drawn?.()},nn=new Set,Xe=n=>{let o=!1;for(let s of[...nn])s(n)?o=!0:nn.delete(s);return o},it=!1,mn=0,Xn=n=>{let o=mn?Math.min((n-mn)/1e3,.03333333333333333):.016666666666666666;mn=n,it=Xe(o),it?requestAnimationFrame(Xn):mn=0},Ct=()=>{it||!nn.size||(it=!0,requestAnimationFrame(Xn))},yn=0,vn=0,Hd=!1,Hp=!1,co=n=>{if(yn=0,$t)return;if(Hd){Hp=!0;vn=0;return}let o=vn?Math.min((n-vn)/1e3,1/30):1/60;vn=n;let s=Se.matches,l=y.active&&!s?1:0,b=y.mix;y.mix+=(l-y.mix)*Math.min(1,o*6),Math.abs(y.mix-l)<.002&&(y.mix=l);let h=y.moved||y.mix!==b;y.moved=!1;let r=y.mix!==l;Ze=zt||r,Xe(o)&&(r=Ze=!0);let C=on.on;if(!C&&Ce.size){for(let g of Ce.keys())g.near=void 0,g.dirty=!0;Ce.clear()}let B=[],z=!1,Z=!1,P=tt;tt=!1;for(let g of De){let W=g.step(o,s),oe=Jn(g,o,s),I=W||oe,q=ht(g,o,s),pe=Ee(g,o,s),ee=q||pe;(I||ee)&&(r=Ze=!0);let Be=C&&g.button===!0;Be&&g.visible!==Ve.has(g)&&(P=!0);let xe=ye.delete(g);if(!g.visible)continue;let fe=g.repaint===!0;if(g.around==="changed"){let de=ge.get(g);de&&z?Z=!0:(g.around=void 0,de&&(z=xe=de.due=!0))}if(I||ee||g.dirty||fe||h||xe){let de=!(I||ee||g.dirty||fe||h),Y=g.dirty;g.dirty=!1,g.repaint=!1;let nt=!(I||ee||Y||fe);Be?B.push({v:g,refresh:Y,repaint:I||Y||fe,kept:de,lightOnly:nt}):fn(g,Y,I||Y||fe,void 0,de,nt)}}if(C&&(B.length||P)){let g=new Map;for(let I of B)g.set(I.v,I.v.lens(I.refresh));let{changed:W,regrouped:oe}=wn(g);for(let I of B)fn(I.v,I.refresh,I.repaint||oe.has(I.v),g.get(I.v),I.kept,I.lightOnly&&!W.has(I.v)&&!oe.has(I.v));for(let I of W)I.visible&&!B.some(q=>q.v===I)&&fn(I,!1,oe.has(I),g.get(I))}if(H&&(r=!0),H=!1,r)for(let g of ne)g.busy=!0;if(ne.length=0,zt=r,r)Ae();else{yn||(vn=0);let g=!1;for(let[W,oe]of ge)oe.busy&&(oe.busy=!1,oe.due=!0,oe.at=0,W.repaint=!0,g=!0);g&&Ae()}(ye.size||Z)&&Ae()},Ae=()=>{if(Hd){Hp=!0;return}!yn&&!$t&&(yn=requestAnimationFrame(co))},pn=()=>{for(let n of De)n.dirty=!0;Ae()},Mn=120,lt={at:0,timer:0,boxes:new Set,beside:new Set},_n=()=>{let n=Mn-(performance.now()-lt.at);if(n>1){lt.timer=window.setTimeout(_n,n);return}lt.timer=0,lt.boxes.clear();let o=!1;for(let s of lt.beside)De.has(s)&&(s.around="changed",o=!0);lt.beside.clear(),o&&Ae()};window.addEventListener("scroll",n=>{let o=n.target instanceof Element?n.target:null;if(!(!o||!ge.size)){if(!lt.boxes.has(o)){lt.boxes.add(o);let s;for(let[l,b]of ge){if(!l.visible||!b.w||lt.beside.has(l)||o.contains(l.canvas))continue;s??(s=o.getBoundingClientRect());let h=l.canvas.getBoundingClientRect();s.right>h.left-b.reach&&s.left<h.right+b.reach&&s.bottom>h.top-b.reach&&s.top<h.bottom+b.reach&&(lt.beside.add(l),l.around="moving")}}lt.at=n.timeStamp,lt.timer||(lt.timer=window.setTimeout(_n,Mn))}},{passive:!0,capture:!0}),window.addEventListener("pointermove",n=>{n.pointerType==="mouse"&&(y.x=n.clientX,y.y=n.clientY,y.active=!0,y.moved=!0,Ae())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{y.active=!1,y.moved=!0,Ae()}),window.addEventListener("pointerdown",n=>{if(!Fe.on||n.button!==0||Se.matches||!(n.target instanceof Node)||mo.has(n))return;let o=null,s=null;for(let h of De){let r=V(h);if(!(h.pull!==!0||!r||!r.contains(n.target)||r.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(Te.get(h)?.by)return;(!s||s.contains(r))&&(o=h,s=r)}}if(!o||!s)return;let l=Wt(o);if(!l.moved){let h=getComputedStyle(s).translate;l.own=!h||h==="none"?null:h.split(" ")}let b=Gt(s,l);l.by={id:n.pointerId,x:n.clientX,y:n.clientY,nowX:n.clientX,nowY:n.clientY,cx:b.x,cy:b.y,lastX:b.x,lastY:b.y,size:Math.max(s.offsetWidth,s.offsetHeight)},l.driftX=l.driftY=0,o.held=!0,Ae()},{passive:!0,capture:!0}),window.addEventListener("pointermove",n=>{for(let o of Te.values())o.by?.id===n.pointerId&&(o.by.nowX=n.clientX,o.by.nowY=n.clientY,Ae())},{passive:!0,capture:!0});let Hn=n=>{for(let[o,s]of Te)s.by?.id===n.pointerId&&(Nt(o,s),Ae())};window.addEventListener("pointerup",Hn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Hn,{passive:!0,capture:!0});let We=()=>{y.moved=!0,Ae()};window.addEventListener("pointermove",n=>{!bt.on||n.pointerId!==L.id||(L.x=n.clientX,L.y=n.clientY,L.over=n.target,We())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",n=>{!bt.on||n.button!==0||mo.has(n)||(L.x=n.clientX,L.y=n.clientY,L.over=n.target,L.id=n.pointerId,We())},{passive:!0,capture:!0});let Sn=n=>{if(n.pointerId===L.id){L.id=-1;for(let o of A.values())o.press=!1;We()}};window.addEventListener("pointerup",Sn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Sn,{passive:!0,capture:!0}),window.addEventListener("pointerdown",n=>{if(n.button!==0||mo.has(n)||!(n.target instanceof Node))return;let o=n.target instanceof Element?n.target.closest(Et):null,s=o&&!o.matches('[data-disabled], [aria-disabled="true"]')?o:null,l=null,b=null;for(let r of De){let C=V(r);!C||C.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(r.button===!0?!(r.pressArea??C).contains(n.target):!s||r.choices===!1||!r.visible||!C.contains(s))||(!b||b.contains(C))&&(l=r,b=C)}let h=l&&Tt(l,n.clientX,n.clientY,l.button===!0?void 0:s??void 0);h&&(h.by=n.pointerId)},{passive:!0,capture:!0});let Yt=n=>{for(let o of Ue.values())o.by===n.pointerId&&(o.by=-1,Ae())};window.addEventListener("pointerup",Yt,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Yt,{passive:!0,capture:!0});let mt=n=>{if(n.key!==" "&&n.key!=="Enter")return;let o=n.type==="keydown";if(o&&n.repeat)return;if(!o){for(let C of Ue.values())C.key=!1;return Ae()}let s=document.activeElement;if(!s)return;let l=s.closest(Et),b=l&&!l.matches('[data-disabled], [aria-disabled="true"]')?l:null,h=null,r=null;for(let C of De){let B=V(C);if(!(!B||B.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(C.button===!0){if(!s.contains(C.canvas))continue;let z=Tt(C);z&&(z.key=!0)}else b&&C.choices!==!1&&C.visible&&B.contains(b)&&(!r||r.contains(B))&&(h=C,r=B)}if(h&&b){let C=b.getBoundingClientRect(),B=Tt(h,C.left+C.width/2,C.top+C.height/2,b);B&&(B.key=!0)}Ae()};window.addEventListener("keydown",mt,!0),window.addEventListener("keyup",mt,!0),window.addEventListener("focusout",()=>{for(let n of Ue.values())n.key=!1;Ae()},!0);let Zn=n=>{if(n.key!==" "&&n.key!=="Enter")return;let o=n.type==="keydown";if(o&&(!bt.on||n.repeat))return;let s=document.activeElement;for(let[l,b]of A){let h=o&&!b.free&&!!s&&s.contains(l.canvas);h&&!b.key&&!b.press&&(b.x=b.bodyX,b.y=0),b.key=h}Ae()};return window.addEventListener("keydown",Zn,!0),window.addEventListener("keyup",Zn,!0),window.addEventListener("focusout",()=>{for(let n of A.values())n.key=!1;Ae()},!0),new MutationObserver(pn).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(pn).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",pn),window.addEventListener("resize",pn,{passive:!0}),t.addEventListener("webglcontextlost",()=>{$t=!0;for(let n of De)n.lost(),n.ctx.clearRect(0,0,n.canvas.width,n.canvas.height);for(let[n,o]of Te){let s=V(n);n.held=!1,s&&o.moved&&(s.style.translate=""),s&&o.scaled&&(s.style.scale="")}Te.clear(),Ct(),no=void 0}),{add:n=>{De.add(n),tt=!0,Ae()},remove:n=>{De.delete(n),A.delete(n),Ue.delete(n),n.button===!0&&(tt=!0,Ae()),Ce.delete(n),Ve.delete(n),n.near=void 0;let o=Te.get(n);if(o){Te.delete(n),n.held=!1;let b=V(n);b&&o.moved&&(b.style.translate=""),b&&o.scaled&&(b.style.scale="")}let s=ge.get(n);s&&(ge.delete(n),ye.delete(n),clearTimeout(s.timer),e.deleteTexture(s.pic.tex),e.deleteTexture(s.was.tex),e.deleteTexture(s.next.tex));let l=N.get(n);l&&(N.delete(n),e.deleteTexture(l.back.tex),e.deleteTexture(l.front.tex))},wake:Ae,hold:n=>{n=!!n;if(n===Hd)return;Hd=n;if(!n&&Hp){Hp=!1;vn=0;Ae()}},held:()=>Hd,light:(n,o)=>{n.button===!0||o?.press?Tt(n,void 0,void 0,void 0,o?.on,o?.press===!0&&n.button!==!0,o?.brief):Tt(n,void 0,void 0,o?.on??V(n)??void 0,void 0,!1,o?.brief)},lit:n=>(Ue.get(n)?.glow.x??0)>.004||(A.get(n)?.glow.x??0)>.004,drive:n=>(nn.add(n),$t?Ct():Ae(),()=>void nn.delete(n)),resolveColor:dn}}var no;function Cn(){return typeof window>"u"?null:(no===void 0&&(no=Gr()),no)}var Nr=["TopLeft","TopRight","BottomRight","BottomLeft"];function zo(t,e,a){let d=t.borderRadius;if(d&&!d.includes("%")&&!d.includes(" ")&&!d.includes("/"))return Math.min(parseFloat(d)||0,e/2,a/2);let i=t.borderTopLeftRadius;return!i.includes("%")&&!i.includes(" ")&&i===t.borderTopRightRadius&&i===t.borderBottomRightRadius&&i===t.borderBottomLeftRadius?Math.min(parseFloat(i)||0,e/2,a/2):Nr.map(f=>{let[M="0",m=M]=t[`border${f}Radius`].split(" ");return{x:Math.max(0,Ln(M,e)),y:Math.max(0,Ln(m,a))}})}var qo=t=>typeof t=="number"?t>0:t.some(e=>e.x>0&&e.y>0),Or=(t,e)=>typeof t=="number"?Math.max(0,t-e):t.map(a=>({x:Math.max(0,a.x-e),y:Math.max(0,a.y-e)})),qn=t=>!!t&&t!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(t)&&!/\/\s*0\)$/.test(t);function un(t,e){let a=[],d=0,i=0;for(let f=0;f<t.length;f++){let M=t[f];M==="("?d++:M===")"?d--:M===e&&d===0&&(a.push(t.slice(i,f)),i=f+1)}return a.push(t.slice(i)),a.map(f=>f.trim()).filter(Boolean)}var Ln=(t,e)=>t.endsWith("%")?e*parseFloat(t)/100:parseFloat(t)||0;function Gn(t,e){if(!t)return e/2;let a=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(t);return a?e*Number(a[1])/100+(a[2]==="-"?-1:1)*Number(a[3]):/^-?[\d.]/.test(t)?Ln(t,e):t==="left"||t==="top"?0:t==="right"||t==="bottom"?e:e/2}function yo(t,e,a){let[d,i,f,M]=un(t," ");return M?[d==="right"?e-Gn(i,e):Gn(i,e),f==="bottom"?a-Gn(M,a):Gn(M,a)]:((d==="top"||d==="bottom"||i==="left"||i==="right")&&([d,i]=[i,d]),[Gn(d,e),Gn(i,a)])}var Uo=new WeakMap;function On(t,e=""){let a=Uo.get(t);if(a&&a.key===e)return a.ok;let d=!1;try{let i=document.createElement("canvas");i.width=i.height=1;let f=i.getContext("2d",{willReadFrequently:!0});f&&(f.drawImage(t,0,0,1,1),f.getImageData(0,0,1,1),d=!0)}catch{}return Uo.set(t,{key:e,ok:d}),d}var bo=new WeakMap;function vo(t,e){if(t.complete)return t.naturalWidth>0;if(!e)return!1;let a=bo.get(t);if(!a){let d=a=new Set;bo.set(t,d),t.addEventListener("load",()=>{bo.delete(t),d.forEach(i=>i())},{once:!0})}return a.add(e),!1}var Ir=t=>{try{let e=new URL(t,location.href);return e.protocol==="data:"||e.protocol==="blob:"||e.origin===location.origin}catch{return!1}},oo=new Map;function jo(t){let e=oo.get(t);return e||(oo.size>200&&oo.clear(),e=new Image,Ir(t)||(e.crossOrigin="anonymous"),e.decoding="async",e.src=t,oo.set(t,e)),e}function Wo(t,e,a,d,i,f,M){let m=M.objectFit,u=i.w,w=i.h;if(m!=="fill"){let T=Math.min(i.w/a,i.h/d),F=m==="cover"?Math.max(i.w/a,i.h/d):m==="none"?1:m==="scale-down"?Math.min(1,T):T;u=a*F,w=d*F}let[c,p]=yo(M.objectPosition,i.w-u,i.h-w),v=qo(f)||u>i.w+.5||w>i.h+.5;v&&(t.save(),t.beginPath(),t.roundRect(i.x,i.y,i.w,i.h,f),t.clip()),t.drawImage(e,i.x+c,i.y+p,u,w),v&&t.restore()}var Xo=new WeakMap,_o=!1;function zr(t,e,a,d,i,f){if(_o)return;let M=`${a}|${f}|${Math.round(d.w)}x${Math.round(d.h)}`,m=Xo.get(e);if(!m||m.key!==M){let u=e.cloneNode(!0),w=[e,...e.querySelectorAll("*")],c=[u,...u.querySelectorAll("*")];w.forEach((v,T)=>{let F=getComputedStyle(v),O=c[T];O.removeAttribute("class"),O.style.fill=F.fill,O.style.stroke=F.stroke,O.style.animation="none"}),u.setAttribute("xmlns","http://www.w3.org/2000/svg"),u.setAttribute("width",String(d.w)),u.setAttribute("height",String(d.h)),u.style.color=a;let p=new Image;p.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(u))}`,m={key:M,image:p},Xo.set(e,m)}vo(m.image,i)&&(On(m.image)?t.drawImage(m.image,d.x,d.y,d.w,d.h):_o=!0)}function Ho(t,e){let a=[];for(let d of t){let i=un(d," "),f=[];for(;i.length&&/^-?[\d.]+(%|px)$/.test(i[i.length-1]);)f.unshift(i.pop());if(!i.length)continue;let M=i.join(" ").replace(/currentcolor/gi,e);f.length||a.push({color:M,at:null,px:!1});for(let m of f)a.push({color:M,at:parseFloat(m),px:m.endsWith("px")})}return a.length>1?a:null}function Ko(t,e){let a=/^url\((['"]?)(.*)\1\)$/.exec(t);if(a)return{kind:"url",src:a[2]};let d=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(t);if(!d)return null;let i=!!d[1],f=un(d[3],","),M=f[0]??"",m=M.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,"").trim(),u=m===""&&M!=="";if(d[2]==="linear"){let F=Math.PI,O="",J=u;if(/^to\s/.test(m)){let _=/top/.test(m)?"t":/bottom/.test(m)?"b":"",S=/left/.test(m)?"l":/right/.test(m)?"r":"";_&&S?O=_+S:F={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[_||S]??Math.PI,J=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(m)){let _=parseFloat(m);F=m.endsWith("turn")?_*Math.PI*2:m.endsWith("grad")?_*Math.PI/200:m.endsWith("rad")?_:_*Math.PI/180,J=!0}let D=Ho(J?f.slice(1):f,e);return D&&{kind:"linear",repeating:i,stops:D,angle:F,corner:O}}let w=u||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(m),[c="",p="center"]=w?m.split(/\s*\bat\s+/):[],v=c.match(/-?[\d.]+(px|%)/g)??[],T=Ho(w?f.slice(1):f,e);return T&&{kind:"radial",repeating:i,stops:T,circle:/circle/.test(c)||v.length===1,extent:/(closest|farthest)-(side|corner)/.exec(c)?.[0]??"farthest-corner",size:v,at:p}}var ro=new Map;function Ur(t){let e=t.backgroundImage,a=/currentcolor/i.test(e)?`${e}|${t.color}`:e,d=ro.get(a);return d||(ro.size>300&&ro.clear(),d=un(e,",").map(i=>Ko(i,t.color)),ro.set(a,d)),d}function $o(t){let e=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(t);if(e)return`rgba(${e[1]}, ${e[2]}, ${e[3]}, 0)`;let a=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(t);return a?`${a[1]} / 0)`:t}function Vo(t,e,a,d=1){let i=t.map(c=>c.at===null?null:c.px?c.at/Math.max(e,1e-6):c.at/100);i[0]===null&&(i[0]=0),i[i.length-1]===null&&(i[i.length-1]=1);for(let c=1;c<i.length;c++){if(i[c]===null){let p=c;for(;i[p]===null;)p++;let v=i[c-1],T=Math.max(i[p],v);for(let F=c;F<p;F++)i[F]=v+(T-v)*(F-c+1)/(p-c+1)}i[c]=Math.max(i[c],i[c-1])}let f=[];t.forEach((c,p)=>{let v=i[p],T=t[p-1],F=t[p+1],O=!qn(c.color),J=O&&!!T&&qn(T.color),D=O&&!!F&&qn(F.color);J&&f.push([v,$o(T.color)]),D&&f.push([v,$o(F.color)]),!J&&!D&&f.push([v,c.color])});let M=f[0][0],m=f[f.length-1][0],u=m-M;if(a&&u>1e-4){let c=Math.floor(-M/u),p=Math.ceil((d-M)/u)-c;if(p>200)return null;let v=f;f=[];for(let T=c;T<c+p;T++)for(let[F,O]of v)f.push([F+T*u,O]);M+=c*u,m=M+p*u}let w=Math.max(m-M,.02/Math.max(e,1e-6));return{from:M,to:M+w,stops:f.map(([c,p])=>[Math.min(1,Math.max(0,(c-M)/w)),p])}}function Jo(t,e,a,d){if(e.kind==="linear"){let F=e.angle;if(e.corner){let N=Math.atan2(d,a);F={tr:N,br:Math.PI-N,bl:Math.PI+N,tl:-N}[e.corner]??N}let O=Math.sin(F),J=Math.cos(F),D=Math.abs(a*O)+Math.abs(d*J),_=Vo(e.stops,D,e.repeating);if(!_)return;let S=N=>a/2+O*D*(N-.5),x=N=>d/2-J*D*(N-.5),te=t.createLinearGradient(S(_.from),x(_.from),S(_.to),x(_.to));for(let[N,le]of _.stops)te.addColorStop(N,le);t.fillStyle=te,t.fillRect(0,0,a,d);return}let[i,f]=yo(e.at,a,d),M=[Math.abs(i),Math.abs(a-i)],m=[Math.abs(f),Math.abs(d-f)],u=e.extent.startsWith("closest")?Math.min:Math.max,w=u(...M),c=u(...m);if(e.size.length?(w=Ln(e.size[0],a),c=e.size[1]?Ln(e.size[1],d):w):e.circle?w=c=e.extent.endsWith("corner")?Math.hypot(w,c):u(w,c):e.extent.endsWith("corner")&&(w*=Math.SQRT2,c*=Math.SQRT2),w<.01||c<.01)return;let p=Vo(e.stops,w,e.repeating,Math.hypot(Math.max(...M)/w,Math.max(...m)/c));if(!p)return;let v=Math.max(0,w*p.from),T=t.createRadialGradient(0,0,v,0,0,Math.max(w*p.to,v+.001));for(let[F,O]of p.stops)T.addColorStop(F,O);t.save(),t.translate(i,f),t.scale(1,c/w),t.fillStyle=T,t.fillRect(-i,-f*w/c,a,d*w/c),t.restore()}function Wr(t,e,a,d,i){let f=Ur(e),M=un(e.backgroundSize,","),m=un(e.backgroundPosition,","),u=un(e.backgroundRepeat,",");for(let w=f.length-1;w>=0;w--){let c=f[w];if(!c)continue;let p=null,v=a.w,T=a.h;if(c.kind==="url"){if(p=jo(c.src),!vo(p,i)||!On(p))continue;v=p.naturalWidth,T=p.naturalHeight}let F=M[w%M.length]??"auto";if(F==="cover"||F==="contain"){let he=(F==="cover"?Math.max:Math.min)(a.w/v,a.h/T);v*=he,T*=he}else{let[he="auto",ve="auto"]=un(F," "),Ge=v/T;he!=="auto"&&(v=Ln(he,a.w)),ve!=="auto"&&(T=Ln(ve,a.h)),p&&he!=="auto"&&ve==="auto"&&(T=v/Ge),p&&he==="auto"&&ve!=="auto"&&(v=T*Ge)}if(!(v>=.5&&T>=.5))continue;let[O,J]=yo(m[w%m.length]??"0% 0%",a.w-v,a.h-T),D=u[w%u.length]??"repeat",[_,S=_]=D.split(" "),x=D!=="repeat-y"&&_!=="no-repeat",te=D!=="repeat-x"&&S!=="no-repeat",N=a.x+O,le=a.y+J,ne=x?Math.floor((d.x-N)/v):0,ge=x?Math.floor((d.x+d.w-N-.01)/v):0,ke=te?Math.floor((d.y-le)/T):0,ye=te?Math.floor((d.y+d.h-le-.01)/T):0;if(!((ge-ne+1)*(ye-ke+1)>400))try{for(let he=ke;he<=ye;he++)for(let ve=ne;ve<=ge;ve++)t.save(),t.translate(N+ve*v,le+he*T),p?t.drawImage(p,0,0,v,T):Jo(t,c,v,T),t.restore()}catch{t.restore()}}}function Xr(t,e,a,d,i,f,M,m){let u=e.textContent??"",w=u.replace(/\s+/g," ").trim();if(!w)return;m.selectNodeContents(e);let c=[...m.getClientRects()].filter(S=>S.width>.5);if(!c.some(M))return;let p=a.textTransform;p==="uppercase"?w=w.toLocaleUpperCase(f):p==="lowercase"?w=w.toLocaleLowerCase(f):p==="capitalize"&&(w=w.replace(/(^|\s)(\S)/g,(S,x,te)=>x+te.toUpperCase()));let v=a.direction==="rtl";t.font=`${a.fontStyle} ${a.fontWeight} ${a.fontSize} ${a.fontFamily}`,"letterSpacing"in t&&(t.letterSpacing=a.letterSpacing==="normal"?"0px":a.letterSpacing),t.direction=v?"rtl":"ltr",t.textAlign="left",t.fillStyle=a.color,t.textBaseline="alphabetic";let T=t.measureText("Hg\u0130\u015F"),F=T.fontBoundingBoxAscent,O=T.fontBoundingBoxDescent,J=t.measureText(" ").width,D=w.split(" "),_=0;c.forEach((S,x)=>{let te="";if(x===c.length-1)te=D.slice(_).join(" ");else for(;_<D.length;){let ne=te?`${te} ${D[_]}`:D[_];if(te&&t.measureText(ne).width>S.width+1)break;te=ne,_++}if(!te||!M(S))return;let N=x===0&&!v&&/^\s/.test(u)&&S.width-t.measureText(te).width>J*.5?J:0,le=S.top-i+(S.height-(F+O))/2+F;t.fillText(te,S.left-d+N,le)})}var ln;function _r(t,e,a,d){let i=t.getTransform(),f=i.a,M=i.d,m=Math.max(0,Math.floor(e.x*f+i.e)),u=Math.max(0,Math.floor(e.y*M+i.f)),w=Math.min(t.canvas.width,Math.ceil((e.x+e.w)*f+i.e))-m,c=Math.min(t.canvas.height,Math.ceil((e.y+e.h)*M+i.f))-u;if(w<1||c<1)return;let p=Math.ceil(d*f*3);ln??(ln=document.createElement("canvas")),ln.width=w+2*p,ln.height=c+2*p;let v=ln.getContext("2d");v&&(v.imageSmoothingEnabled=!1,v.drawImage(t.canvas,m,u,w,c,p,p,w,c),v.drawImage(ln,p,p,1,c,0,p,p,c),v.drawImage(ln,p+w-1,p,1,c,p+w,p,p,c),v.drawImage(ln,0,p,w+2*p,1,0,0,w+2*p,p),v.drawImage(ln,0,p+c-1,w+2*p,1,0,p+c,w+2*p,p),t.save(),t.beginPath(),t.roundRect(e.x,e.y,e.w,e.h,a),t.clip(),t.setTransform(1,0,0,1,0,0),t.globalAlpha=1,t.clearRect(m,u,w,c),t.filter=`blur(${d*f}px)`,t.drawImage(ln,m-p,u-p),t.restore())}function Hr(t,e){let a=t.maskImage||t.webkitMaskImage;if(!a||a==="none"||!a.includes("gradient(")||un(a,",").length!==1)return null;let d=t.maskSize||"auto",i=t.maskPosition||"0% 0%";if(d!=="auto"&&d!=="auto auto"||!/^(0%|0px) (0%|0px)$/.test(i))return null;let M=/gradient\(\s*(to\s+(left|right)\s*,|(90|270|-90)deg)/.test(a)?e.w:e.h,m=a.replace(/calc\(\s*(-?[\d.]+)%\s*([+-])\s*([\d.]+)px\s*\)/g,(w,c,p,v)=>`${M*Number(c)/100+(p==="-"?-1:1)*Number(v)}px`);if(m.includes("calc("))return null;let u=Ko(m,t.color);return u&&u.kind!=="url"?u:null}var wo=[],Yn=0;function $r(t,e,a,d){let i=t.getTransform(),f=Math.max(0,Math.floor(e.x*i.a+i.e)),M=Math.max(0,Math.floor(e.y*i.d+i.f)),m=Math.min(t.canvas.width,Math.ceil((e.x+e.w)*i.a+i.e))-f,u=Math.min(t.canvas.height,Math.ceil((e.y+e.h)*i.d+i.f))-M;if(m<1||u<1)return;let w=wo[Yn]??(wo[Yn]=[document.createElement("canvas"),document.createElement("canvas")]),c=w.map(T=>(T.width=m,T.height=u,T.getContext("2d"))),[p,v]=c;if(!p||!v)return void d();p.drawImage(t.canvas,f,M,m,u,0,0,m,u),t.save(),t.beginPath(),t.rect(e.x,e.y,e.w,e.h),t.clip(),Yn++;try{d()}finally{Yn--,t.restore()}v.drawImage(t.canvas,f,M,m,u,0,0,m,u);try{for(let[T,F]of[[p,"destination-out"],[v,"destination-in"]])T.globalCompositeOperation=F,T.setTransform(i.a,0,0,i.d,i.e-f+e.x*i.a,i.f-M+e.y*i.d),Jo(T,a,e.w,e.h),T.setTransform(1,0,0,1,0,0),T.globalCompositeOperation="source-over"}catch{return}t.save(),t.setTransform(1,0,0,1,0,0),t.globalAlpha=1,t.filter="none",t.clearRect(f,M,m,u),t.drawImage(w[0],f,M),t.globalCompositeOperation="lighter",t.drawImage(w[1],f,M),t.restore()}function Vr(t,e){let a=t.position!=="static",d=(a||e)&&t.zIndex!=="auto"&&parseInt(t.zIndex,10)||0;return d?[d<0?0:3,d]:[a||t.opacity!=="1"||t.transform!=="none"||t.filter!=="none"||t.isolation==="isolate"||(t.backdropFilter||"none")!=="none"?2:1,0]}function Yr(t,e){if(!t||t==="none")return null;let a=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(t);if(a){let O=new Path2D;return O.addPath(new Path2D(a[1]),new DOMMatrix().translate(e.x,e.y)),O}let d=/^inset\((.*)\)$/s.exec(t);if(!d)return null;let[i,f=""]=d[1].split(/\s+round\s+/),M=(O,J)=>O.endsWith("%")?parseFloat(O)/100*J:parseFloat(O)||0,m=i.trim().split(/\s+/),u=M(m[0],e.h),w=M(m[1]??m[0],e.w),c=M(m[2]??m[0],e.h),p=M(m[3]??m[1]??m[0],e.w),v=Math.max(0,e.w-p-w),T=Math.max(0,e.h-u-c),F=new Path2D;return F.roundRect(e.x+p,e.y+u,v,T,Math.min(f?M(f.trim().split(/\s+/)[0],Math.min(v,T)):0,v/2,T/2)),F}var qr=["Top","Right","Bottom","Left"],Nn=(t,e)=>[2*t[0]-e[0],2*t[1]-e[1]],Yo=t=>t.width<=0||t.height<=0||t.width<=1&&t.height<=1,xo;function jr(t){if(xo?.of===t)return xo.is;let e;try{e=Intl.getCanonicalLocales(t)[0]}catch{}return xo={of:t,is:e},e}function jn(t,e,a){let{origin:d,region:i,pinnedIn:f,skip:M,onStale:m,cacheKey:u=document.documentElement.className,found:w}=a,c=d.left,p=d.top,v=[],T=S=>!i||S.right>i.left&&S.left<i.right&&S.bottom>i.top&&S.top<i.bottom,F=jr(document.documentElement.lang),O=document.createRange(),J=(S,x,te=!1,N=getComputedStyle(S),le)=>{if(M?.(S))return;let ne=N.display;if(ne==="none"||N.visibility==="hidden")return;let ge=x*Number(N.opacity);if(ge<.01)return;let ke=te||S===e?"":N.position;if(ke==="fixed"||ke==="sticky"){v.push({element:S,opacity:x}),w?.pinned.push(S);return}let ye=()=>{let Me=/flex|grid/.test(ne),U=[];if(N.contentVisibility==="hidden")return;let G=S instanceof HTMLDetailsElement&&!S.open?S.querySelector(":scope > summary"):void 0;for(let ce of S.childNodes){if(G!==void 0&&ce!==G)continue;if(!(ce instanceof Element)){U.push({node:ce,childStyle:null,layer:1,z:0});continue}let X=getComputedStyle(ce),ae,j=X.position;if(j!=="fixed"&&j!=="sticky"&&X.display!=="contents"&&(ae=ce.getBoundingClientRect(),Yo(ae)||!T(ae)))continue;let[K,$e]=Vr(X,Me);U.push({node:ce,childStyle:X,layer:K,z:$e,rect:ae})}U.sort((ce,X)=>ce.layer-X.layer||ce.z-X.z);for(let{node:ce,childStyle:X,rect:ae}of U)X?J(ce,ge,!1,X,ae):ce.nodeType===Node.TEXT_NODE&&(t.globalAlpha=ge,Xr(t,ce,N,c,p,F,T,O))};if(ne==="contents"){ye();return}let he=le??S.getBoundingClientRect();if(Yo(he)||!T(he))return;if(w){if(te)w.touched=!0;else if(!w.loose){let Me=S.style;w.loose=N.animationName!=="none"||N.backgroundImage!=="none"&&N.backgroundAttachment.includes("fixed")||!!Me&&!!(Me.transform||Me.translate||Me.rotate||Me.scale)}}let ve={x:he.left-c,y:he.top-p,w:he.width,h:he.height},Ge=Yr(N.clipPath,ve);Ge&&(t.save(),t.clip(Ge));try{let Me=Hr(N,ve);Me?$r(t,ve,Me,()=>_(S,N,he,ve,ge,ye,ne==="inline")):_(S,N,he,ve,ge,ye,ne==="inline")}finally{Ge&&t.restore()}},D=(S,x,te)=>{let N=S.backgroundClip!=="text",le=N?S.backgroundColor:"";if(N&&qn(le)&&(t.beginPath(),t.roundRect(x.x,x.y,x.w,x.h,te()),t.fillStyle=le,t.fill()),N&&S.backgroundImage!=="none"){let ne={...x};i&&(ne.x=Math.max(x.x,i.left-c),ne.y=Math.max(x.y,i.top-p),ne.w=Math.min(x.x+x.w,i.right-c)-ne.x,ne.h=Math.min(x.y+x.h,i.bottom-p)-ne.y);let ge=S.backgroundAttachment.includes("fixed")?{x:-c,y:-p,w:innerWidth,h:innerHeight}:x;t.save(),t.beginPath(),t.roundRect(x.x,x.y,x.w,x.h,te()),t.clip(),Wr(t,S,ge,ne,m),t.restore()}if(S.borderWidth!=="0px"){let ne=qr.map(U=>({width:parseFloat(S[`border${U}Width`])||0,line:S[`border${U}Style`],color:S[`border${U}Color`]})),[ge,ke,ye,he]=ne.map(U=>U.width),ve=ne.every(U=>U.width===ge&&U.line===ne[0].line&&U.color===ne[0].color),Ge=[[x.x,x.y],[x.x+x.w,x.y],[x.x+x.w,x.y+x.h],[x.x,x.y+x.h]],Me=[[x.x+he,x.y+ge],[x.x+x.w-ke,x.y+ge],[x.x+x.w-ke,x.y+x.h-ye],[x.x+he,x.y+x.h-ye]];ne.forEach(({width:U,line:G,color:ce},X)=>{if(!(!(U>0)||G==="none"||!qn(ce)||ve&&X>0)){if(t.save(),t.beginPath(),ve)t.roundRect(x.x+U/2,x.y+U/2,x.w-U,x.h-U,Or(te(),U/2));else{let[ae,j,K,$e]=[Ge[X],Ge[(X+1)%4],Me[(X+1)%4],Me[X]];qo(te())&&(t.roundRect(x.x,x.y,x.w,x.h,te()),t.clip(),t.beginPath());for(let[qe,Bt]of[Nn(ae,$e),Nn(j,K),Nn(K,j),Nn($e,ae)])t.lineTo(qe,Bt);t.clip(),t.beginPath();let Ze=[(ae[0]+$e[0])/2,(ae[1]+$e[1])/2],zt=[(j[0]+K[0])/2,(j[1]+K[1])/2];t.moveTo(...Nn(Ze,zt)),t.lineTo(...Nn(zt,Ze))}t.lineWidth=U,t.strokeStyle=ce,t.setLineDash(G==="dashed"?[4,3]:[]),t.stroke(),t.restore()}})}},_=(S,x,te,N,le,ne,ge)=>{let ke,ye=()=>ke??(ke=zo(x,te.width,te.height)),he=/blur\(([\d.]+)px\)/.exec(x.backdropFilter);he&&_r(t,N,ye(),Number(he[1])),t.globalAlpha=le;let ve=ge?S.getClientRects():void 0;if(ve&&ve.length>1){let Me=(x.boxDecorationBreak||x.getPropertyValue("-webkit-box-decoration-break"))==="clone",U=x.direction==="rtl",G=0;for(let X of ve)G+=X.width;let ce=0;for(let X of ve){let ae={x:X.left-c,y:X.top-p,w:X.width,h:X.height};t.save(),t.beginPath(),t.rect(ae.x,ae.y,ae.w,ae.h),t.clip(),Me||(ae.x-=U?G-ce-X.width:ce,ae.w=G),ce+=X.width;let j;D(x,ae,()=>j??(j=zo(x,ae.w,ae.h))),t.restore()}}else D(x,N,ye);if(S instanceof SVGSVGElement){zr(t,S,x.color,N,m,u);return}if(S instanceof HTMLCanvasElement){S.width&&S.height&&On(S)&&t.drawImage(S,N.x,N.y,N.w,N.h);return}if(S instanceof HTMLImageElement){let Me=S.currentSrc||S.src;if(!Me)return;let U=S.complete&&S.naturalWidth&&On(S,Me)?S:jo(Me);vo(U,m)&&On(U,Me)&&Wo(t,U,U.naturalWidth,U.naturalHeight,N,ye(),x);return}if(S instanceof HTMLVideoElement){S.readyState>=2&&S.videoWidth&&On(S,S.currentSrc)&&Wo(t,S,S.videoWidth,S.videoHeight,N,ye(),x);return}let Ge=S!==e&&x.overflow!=="visible"&&S!==document.body&&S!==document.documentElement;Ge&&(t.save(),t.beginPath(),t.roundRect(N.x,N.y,N.w,N.h,ye()),t.clip()),ne(),Ge&&t.restore()};J(e,1);for(let S=0;S<v.length;S++){if(f){let x=v[S].element.getBoundingClientRect();if(!(x.right>f.left&&x.left<f.right&&x.bottom>f.top&&x.top<f.bottom))continue}J(v[S].element,v[S].opacity,!0)}t.globalAlpha=1}function In(t,e,a,d,i){jn(t,e,{...i,origin:a,region:{left:a.left-d,top:a.top-d,right:a.left+a.width+d,bottom:a.top+a.height+d}})}var Qo=1.08,Kr=1.04,Zo=.08,Jr=6,Qr=.25,er=new WeakMap;var tr=.16,nr=.15,ao={x:24,y:20},Kn={amount:.5,in:30,out:5,even:4,back:12},so={after:120,apart:50},or=0,rr=0;function Zr(t,e){let a=()=>{let d=Math.max(or,rr+so.after)-performance.now();if(d>0)return t(window.setTimeout(a,d));or=performance.now()+so.apart,t(0),e()};t(window.setTimeout(a,so.after))}var Mo=24,So=128,ar=`
${Oo}
/* Layered, so a utility class on the host (absolute, fixed) still wins over relative. */
@layer components{:where([data-glass-host]){position:relative;isolation:isolate}}
/* Unlayered on purpose: once the glass draws, it must beat the host's own fill utilities. */
/* No grey flash on a tap: the glass answers the press itself. */
[data-glass-host],[data-glass-anchor]{-webkit-tap-highlight-color:transparent}
[data-glass-host][data-glass-ready]{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
@keyframes glass-marquee{to{transform:translateX(-50%)}}
[data-glass-marquee]{animation:glass-marquee var(--glass-marquee-duration,5s) linear infinite}
/* Swapped labels and icons rise from a soft blur; a check draws itself in. */
@keyframes glass-in{from{opacity:0;filter:blur(3px);transform:translateY(4px)}}
[data-glass-in]{animation:glass-in var(--glass-swap-time,.38s) var(--glass-swap-ease,cubic-bezier(.2,.8,.2,1)) both}
/* What a button says changes letter by letter, each letter out of a blur and the dark (GlassSwap). */
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-draw{from{stroke-dashoffset:25}}
[data-glass-draw]{stroke-dasharray:25;animation:glass-draw .42s cubic-bezier(.65,0,.35,1) .12s both}
@keyframes glass-spin{to{transform:rotate(1turn)}}
[data-glass-spin]{animation:glass-spin .8s linear infinite}
[data-glass-ready] [data-glass-fallback]{visibility:hidden}
/* A hidden fallback stops moving too. Its marquee ran on unseen, on the main thread, and made the browser work out the page's layers again on every frame of anything else on the page. */
[data-glass-ready] [data-glass-fallback] [data-glass-marquee]{animation:none}
/* Reduced motion keeps what is not movement: a swap fades, a spinner breathes instead of turning. */
@keyframes glass-fade{from{opacity:0}}
@keyframes glass-breathe{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){[data-glass-marquee],[data-glass-draw]{animation:none}[data-glass-in],[data-glass-letter]{animation:glass-fade .15s ease-out both}[data-glass-spin]{animation:glass-breathe 1.6s ease-in-out infinite}}
`,Eo=new WeakSet;function sr(t){let e=Cn();if(!e||Eo.has(t))return;Eo.add(t);let a=new Map,d=0;e.drive(i=>{let f=!1,M=t.querySelectorAll("[data-glass-host]");for(let m of t.matches("[data-glass-host]")?[t,...M]:M){let u=m.getBoundingClientRect(),w=`${u.left.toFixed(2)}|${u.top.toFixed(2)}|${u.width.toFixed(2)}|${u.height.toFixed(2)}`;w!==a.get(m)&&(a.set(m,w),m.dispatchEvent(new Event("glass-measure")),f=!0)}return d=f?0:d+i,d<.25&&t.isConnected?!0:(Eo.delete(t),!1)})}function ir(t,{material:e="clear",droplet:a="none",tint:d=.6,blur:i=0,backdrop:f,live:M=!1,slack:m=0,except:u,trigger:w,disabled:c=!1,swell:p=!0,pulse:v,pulseHold:T,pull:F=!0,restHeight:O,optics:J}){let D={current:t},_={current:a};_.current=a;let S=Math.max(0,typeof m=="number"?m:m.x??0),x=Math.max(0,typeof m=="number"?m:m.y??0),te=typeof m=="object"&&!!m.fixedWidth,N={current:{tint:d,blur:i,optics:J,restHeight:O}};N.current={tint:d,blur:i,optics:J,restHeight:O};let le={current:null},ne={current:null},ge={current:T};ge.current=T;let ke={current:null},ye={current:a},he=()=>{let U=ye.current;ye.current=a,U!==a&&U!=="none"&&a!=="none"&&ke.current?.()},ve={current:v},Ge=()=>{Object.is(ve.current,v)||(ve.current=v,ne.current?.())},Me=(()=>{let U=D.current,G=U?.parentElement,ce=U?.getContext("2d"),X=c?null:Cn();if(!U||!G||!ce||!X)return;let ae=e==="clear",j=0,K=0,$e=!1,Ze=null,zt=null,qe=[1,1,1],Bt=[[1,1,1],[1,1,1]],at=null,St=1,en=null,tn=!1,Q=1,Bn=!1,At=!1,_t=!1,je=!1,ct=!1,k={canvas:document.createElement("canvas"),ctx:null,key:"",at:0,stale:!0,fill:"",size:"",lx:0,ly:0,sx:0,sy:0,pinned:[],painted:[],pins:[],rigid:!1,ex:0,ey:0,a:1,d:1,e:0,f:0,box:{left:0,top:0,right:0,bottom:0},read:"",scrolled:!1,timer:0,near:void 0},R={x:0,v:0},dt={x:0,v:0},Ft={x:0,v:0},Ht={x:1,v:0},De={x:0,v:0},Se=[],$t=[],cn=(ue,Rt,Ce,Ve)=>{let tt=`${Rt.toFixed(1)}|${Ce.toFixed(3)}|${Ve.toFixed(3)}`;if($t[ue]===tt)return;$t[ue]=tt;let xt=Se[ue].el.style;xt.setProperty("--glass-drop-x",`${Rt.toFixed(1)}px`),xt.setProperty("--glass-drop-size",Ce.toFixed(3)),xt.setProperty("--glass-drop-out",Ve.toFixed(3))},Vt=0,rn=0,Dt=0,dn=0,y=[],L=0,A=0,H=0,V=!1,Oe=()=>{V=!1,je?(dt.v+=ao.x,Ft.v+=ao.y):H=tr},re=0,ze=0,ht="",Et="",Ue="",Pt=ue=>{ht!==ue&&(ht=ue,ue?G.style.setProperty("--glass-bend",ue):G.style.removeProperty("--glass-bend"))},Tt=()=>1+2*Jr/Math.max(j,1),Ee={canvas:U,ctx:ce,dirty:!0,visible:!1,button:p,pull:F&&p,grow:1,step:(ue,Rt)=>{if(Rt){R.x=dt.x=Ft.x=R.v=dt.v=Ft.v=0,De.x=$e&&_.current==="apart"?1:0,De.v=0;for(let Xe of y)Xe.x=De.x,Xe.v=0;return L=De.x?0:1,ze=je?1:0,A=H=re=0,V=!1,Pt(""),Ht.x=1,Ee.grow=1,Q!==1&&(Ee.dirty=!0),Q=1,!1}let Ce=A>0;A=Math.max(0,A-ue);let Ve=H>0;H=Math.max(0,H-ue);let tt=je||Ce||Ve?1:0,xt=_t||p&&Ee.held===!0||Ce,kt=xt?Math.min(Qo,Tt()):tt?Math.min(Kr,Tt()):1,bn=He(R,xt?1:0,rt.press,ue),wn=He(dt,tt,rt.hoverX,ue),hn=He(Ft,tt,rt.hoverY,ue),Wn=He(Ht,kt,rt.press,ue),ft=_.current==="apart"&&Ee.visible&&!_t,st=Se.length>0,xn=$e?He(De,ft?1:0,st?ft?rt.budBody:rt.budIn:ft?rt.dropletOut:rt.dropletIn,ue):!1;dn=st&&ft?dn+ue:0;for(let Xe=0;Xe<Se.length;Xe++){let it=ft&&dn>=Zt.wait+(Xe?Zt.lead+(Xe-1)*Zt.stagger:0);(He(y[Xe]??(y[Xe]={x:0,v:0}),it?1:0,it?rt.budOut:rt.budIn,ue)||ft&&!it)&&(xn=!0)}L=$(L+(ft?-1:1)*ue*12),V&&(ft||De.x<nr)&&Oe(),re=$(re+((Ce?1:0)-re)*Math.min(1,ue*(Ce?Kn.in:Kn.out))),!Ce&&re<.004&&(re=0),ze=$(ze+(tt-ze)*Math.min(1,ue*(tt>ze?Kn.even:Kn.back)));let fn=re*Kn.amount*2*Zo;Pt(re?`${(1+fn*(dt.x-ze)*K/Math.max(j,1)).toFixed(4)} ${(1+fn*(Ft.x-ze)).toFixed(4)}`:""),Ee.grow=Ht.x;let nn=1-Q>.004;return Q=nn?Q+(1-Q)*Math.min(1,ue*14):1,bn||wn||hn||Wn||xn||Ce||Ve||V||re>0||nn||ae&&M&&Ee.visible},lens:ue=>{if(ue){j=G.offsetWidth,K=G.offsetHeight;let q=getComputedStyle(G),pe=ie=>ie.endsWith("%")?Math.min(j,K)*parseFloat(ie)/100:parseFloat(ie)||0,ee=pe(q.borderTopLeftRadius);Ze=ee>=Math.min(j,K)/2-.5?null:ee;let Be=[ee,pe(q.borderTopRightRadius),pe(q.borderBottomRightRadius),pe(q.borderBottomLeftRadius)];zt=Ze!==null&&Be.some(ie=>Math.abs(ie-ee)>.01)?Be:null;let xe=$e,fe=_.current==="none"?[]:[...G.children].filter(ie=>ie.hasAttribute("data-glass-drop"));$e=fe.length>0;let de=fe.length===1?fe[0].dataset.glassDrop:"",Y=de==="above"||de==="beside";Se=fe.length>1||Y?fe.map(ie=>({x:ie.offsetLeft+G.clientLeft+ie.offsetWidth/2-j/2,y:ie.offsetTop+G.clientTop+ie.offsetHeight/2-K/2,r:ie.offsetWidth/2,el:ie})).sort((ie,Pe)=>ie.x-Pe.x).slice(0,4):[],$t.length=0,Vt=Se.length>1?Math.max(0,j/2-(Se[0].x-Se[0].r-Math.max(0,Se[1].x-Se[1].r-Se[0].x-Se[0].r))):0,rn=de==="above"?Math.max(0,-K/2-(Se[0].y-Se[0].r)):0,Dt=de!=="beside"?0:Se[0].x<0?-Math.max(0,-j/2-(Se[0].x-Se[0].r)):Math.max(0,Se[0].x+Se[0].r-j/2),$e!==xe&&X.wake();let nt=X.resolveColor(Dn(G.parentElement));if(qe=[nt[0],nt[1],nt[2]],ae){let ie=N.current.optics,Pe=.2126*qe[0]+.7152*qe[1]+.0722*qe[2],_e=ie?.tintColor||getComputedStyle(G).getPropertyValue("--glass-tint").trim()||(Pe>.5?"":ie?.dark?.tintColor??""),be=_e?X.resolveColor(_e):null,Ke=be?[be[0],be[1],be[2]]:Pe>.5?[1,1,1]:[0,0,0],ot=.2126*Ke[0]+.7152*Ke[1]+.0722*Ke[2]>.5?"light":"dark";G.dataset.glassTone!==ot&&(G.dataset.glassTone=ot),tn=ot==="dark",Bt=[Ke,Ke];let we=tn?{...ie,...ie?.dark}:ie,se=we?.borderColor&&(we.borderAlpha??0)>0?X.resolveColor(we.borderColor):null;at=se?[[se[0],se[1],se[2]],[se[0],se[1],se[2]]]:null,St=se?$((we?.borderAlpha??0)*se[3]):1;let Je=(we?.outlineAlpha??0)>0?X.resolveColor(we?.outlineColor||"#000000"):null;en=Je?{color:[Je[0],Je[1],Je[2]],alpha:$((we?.outlineAlpha??0)*Je[3])}:null,Q=1,At=!0}else{let ie="glassReady"in G.dataset,Pe=G.style.transition;G.style.transition="none",ie&&delete G.dataset.glassReady;let _e=getComputedStyle(G),be=X.resolveColor(_e.backgroundColor),Ke=_e.borderTopStyle==="solid"&&parseFloat(_e.borderTopWidth)||0,ot=X.resolveColor(_e.borderTopColor),we=_e.backgroundImage!=="none"||_e.borderTopStyle!=="solid"&&_e.borderTopStyle!=="none";ie&&(G.dataset.glassReady="",getComputedStyle(G).backgroundColor),G.style.transition=Pe;let se=kn(qe,[be[0],be[1],be[2]],be[3]),Je=Ke>0&&ot[3]>.02?kn(se,[ot[0],ot[1],ot[2]],ot[3]):null;Bn=we||be[3]<.02&&!Je;let qt=At?kn(Bt[0],Bt[1],Q):se,En=At&&at?kn(at[0],at[1],Q):Je??se,Xt=At&&(qt.some((Tn,Ne)=>Math.abs(Tn-se[Ne])>.004)||!!at!=!!Je);Bt=[qt,se],at=Je?[En,Je]:null,Q=Xt?0:1,At=!0,Xt&&X.wake()}}if(j<2||K<2)return null;if(Bn)return ct&&(ct=!1,delete G.dataset.glassReady),null;let Rt=$(R.x,-.12,1.15),Ce=Math.max(.5,Ht.x),Ve=Re(1,Math.min(Qo,Tt()),Rt)/Ce,tt=K*Zo/Ce,xt=Se.length>0,kt=$e?$(De.x,0,xt?1.2:1.06):0,bn=xt?Vt*kt:K*(1+Qr)*kt,wn=rn*(1-kt),hn=Math.abs(Dt)*(1-kt),Wn=Math.sign(Dt),ft=Math.max(1,N.current.restHeight??K),st=K/2*Ve+tt*Ft.x,xn=(j/2-K/2)*Ve+tt*Re(dt.x-Ft.x,dt.x*.5,Qt(0,.15,kt)),fn=xt?Math.ceil((Se[Se.length-1].x-(j/2-Vt))*Zt.overshoot)+2:0,nn=Math.max(j/2*Ve+tt*dt.x,!xt&&kt>.001?xn+st:0),Xe=Ee.pulled?.sx??1,it=Ee.pulled?.sy??1,mn=Xe===1&&it===1?0:Math.max(j,K)<=Fe.smallUntil?Fe.smallStretchMax:Fe.stretchMax,Xn=p?Math.ceil(go(K)/4)+3:0,Ct=N.current.optics,yn=(Ct?.shadow??1)>0,vn=(p?34:34*.6)*Math.max(.05,Ct?.shadowSoftness??1)*1.5,co=((p?22:22*.5)*Math.max(0,Ct?.shadowOffset??1)*1.6+vn)/Pn,Ae=yn&&(Ct?.shadowSoftness??1)>1?Math.ceil(ft*vn/Pn)+8:0,pn=Ct?.bendMode!=="bezel"?0:Ct.bendDepth===void 0?Math.min(.3*Math.min(j,K),36):$(Ct.bendDepth)*Math.min(j,K)/2,Mn=pn>0?{depth:pn,bend:(Ct?.refraction??2)*.5*pn,zoom:Ct?.zoom,split:.2*Math.max(0,Ct?.dispersion??.6),shine:Ct?.rimShine}:void 0,lt=Mn&&Mn.bend<0?Math.ceil(-Mn.bend)+2:0,_n=q=>Math.max(8,Math.ceil(nn*(1+q)-j/2+2),Xn,fn,Ae,lt,Dt?Math.ceil(Math.abs(Dt))+10:0),Hn=q=>Math.max(10,Math.ceil(st*(1+q)-K/2+2),Xn,Math.ceil(Ae/3),lt,rn?Math.ceil(rn)+10:0),We=_n(mn),Sn=Hn(mn),Yt=Math.max(yn?Math.round(ft*Math.max(.8,co+.08)+4)+(Ae?8:0):Sn,lt),mt=Sn+(S>0||x>0?(Mo-(Math.ceil(K)+Sn+Yt)%Mo)%Mo:0),Zn=mn?{x:We-_n(0),top:Sn-Hn(0)}:void 0,n=S>0&&!te?(So-(Math.ceil(j)+2*We)%So)%So:0,o=`${We+j/2}px ${mt+K/2}px`,s=Xe===1&&it===1?"":`${(1/Xe).toFixed(6)} ${(1/it).toFixed(6)}`;(s!==Et||s&&o!==Ue)&&(U.style.transformOrigin=Ue=o,U.style.scale=Et=s);let l=G.getBoundingClientRect(),b=$(R.x),h=ft/Pn,r=Re(Pn*.42,62,b),C=Ze===null?999:Ze*(st/(K/2)),B=zt?zt.map(q=>q*(st/(K/2))):void 0,{tint:z,blur:Z,optics:P}=N.current,g=Math.max($(P?.light??1,0,3),1e-4),W=K*.34*it*Qt(0,.15,kt)*(1-Qt(.8,1,kt)),oe=Math.hypot(st*it,bn*Ve*Xe/2)-st*it,I=xt?Se.flatMap((q,pe)=>{let ee=Math.min(y[pe]?.x??0,1+Zt.overshoot),Be=Re(Zt.seed,1,Qt(0,Math.min(1,Zt.grown+pe*Zt.grownStep),ee)),xe=Re(Re(Se[0].x,q.x,$(Zt.from)),q.x,ee);if(cn(pe,xe-q.x,Be,$(ee)),ee<=.001)return[];let fe=ft*Zt.softness*Qt(0,.15,ee)*(1-Qt(.8,1,ee));return[{x:xe,y:q.y+wn/2,r:q.r*Be,k:fe*(1-.6*L)}]}):void 0;return{left:-We-G.clientLeft,top:-mt-G.clientTop,width:j+2*We+n,height:K+mt+Yt,room:Zn,unit:h,cx:We+j/2,cy:mt+K/2-wn/2,hx:((j/2-bn/2)*Ve+tt*dt.x)*Xe+hn/2,hy:st*it+wn/2,radius:C,corners:B,bodyX:-bn/2*Ve*Xe+Wn*hn/2,droplets:I,droplet:!xt&&kt>.001?{x:xn*Xe,r:st*it,k:Re(W,Math.min(W,4*oe),L)}:void 0,bevel:(Ze===null?r:Math.min(r,C/h*1.2))*Math.max(.05,P?.bevel??1),band:Ze===null||$e?void 0:r*.35*Math.max(.05,P?.bendDepth??1),shadow:.12*Re(.55,1,b)*Math.max(0,P?.shadow??1)/g,shadowSoftness:34*Re(.6,1,b)*Math.max(.05,P?.shadowSoftness??1),shadowOffset:22*Re(.5,1,b)*Math.max(0,P?.shadowOffset??1),shadowFlush:P?.shadowFlush,strength:g,tune:P&&{rim:P.rim,rimWidth:P.rimWidth,fresnel:P.fresnel,inner:P.inner,reflection:P.reflection,caustic:P.caustic,mirror:P.mirror,bendCurve:P.bendCurve,bendDepth:P.bendDepth,saturation:P.saturation,frostEdge:P.frostEdge},color:kn(Bt[0],Bt[1],Q),border:at?kn(at[0],at[1],Q):void 0,borderAlpha:ae?St:void 0,borderWidth:ae?P?.borderWidth:void 0,outline:ae&&en?{...en,width:Math.max(0,P?.outlineWidth??1)}:void 0,surface:qe,edgeClear:.2,cursorLight:P?.cursorLight??!0,pointerLight:!0,reflection:ae?{height:ft,live:M,paint:(q,pe)=>{let ee=G.getBoundingClientRect(),Be={left:ee.left+(ee.width-j)/2-We,top:ee.top+(ee.height-K)/2-mt,width:j+2*We+n,height:K+mt+Yt};In(q,(f?G.closest(f):null)??document.body,Be,pe,{skip:xe=>xe===G||xe.hasAttribute("data-glass-skip")||!!u&&xe.matches(u),onStale:Te})}}:void 0,refraction:ae?{paint:q=>{q.translate(We,mt);let pe=Io(qe),ee=pe!==k.fill;k.fill=pe,q.fillStyle=pe,q.fillRect(-We,-mt,j+2*We+n,K+mt+Yt);let Be=(f?G.closest(f):null)??document.body,xe=G.getBoundingClientRect(),fe=xe.left+(xe.width-j)/2,de=xe.top+(xe.height-K)/2,Y=q.canvas,nt=`${Y.width}:${Y.height}:${Math.round(fe*2)}:${Math.round(de*2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`,ie=performance.now();k.ctx||(k.ctx=k.canvas.getContext("2d"));let Pe={left:fe-We,top:de-mt,right:fe+j+We,bottom:de+K+Yt},_e=fe-k.lx+scrollX-k.sx,be=de-k.ly+scrollY-k.sy,Ke=k.pinned.filter(Qe=>{let pt=Qe.getBoundingClientRect();return pt.width>0&&pt.height>0&&pt.right>Pe.left&&pt.left<Pe.right&&pt.bottom>Pe.top&&pt.top<Pe.bottom}),ot=scrollX===k.sx&&scrollY===k.sy?Ke.every(Qe=>k.painted.includes(Qe)):k.rigid&&!Ke.length&&!k.pins.some(Qe=>Qe.right>_e-We&&Qe.left<_e+j+We&&Qe.bottom>be-mt&&Qe.top<be+K+Yt),we=!M&&ot&&k.size===`${Y.width}:${Y.height}`&&Math.abs(_e)<.05&&Math.abs(be)<.05,se=q.getTransform(),Je=nt!==k.key,qt=!M&&k.ex+k.ey>0&&ot&&se.a===k.a&&se.d===k.d&&_e-We>k.box.left-.05&&be-mt>k.box.top-.05&&_e+j+We<k.box.right+.05&&be+K+Yt<k.box.bottom+.05,En=k.scrolled;k.scrolled=!1,k.near!==Ee.near&&(k.near=Ee.near,k.stale=!0);let Xt=ie-k.at>(M?12:120),Tn=we&&En,Ne=!!k.ctx&&(k.stale||(qt?ee:Je&&!we||Xt&&!Tn));if(clearTimeout(k.timer),k.timer=0,k.ctx&&Ne){k.stale=!1,k.key=nt,k.at=ie,k.size=`${Y.width}:${Y.height}`,k.lx=fe,k.ly=de,k.sx=scrollX,k.sy=scrollY;let Qe=M?0:S,pt=M?0:x,Rn=Math.round(Qe*se.a),Fn=Math.round(pt*se.d);k.ex=Rn,k.ey=Fn,k.a=se.a,k.d=se.d,k.e=se.e,k.f=se.f,k.box={left:-We-Qe,top:-mt-pt,right:j+We+Qe,bottom:K+Yt+pt};let jt={left:Pe.left-Qe,top:Pe.top-pt,right:Pe.right+Qe,bottom:Pe.bottom+pt};(k.canvas.width!==Y.width+2*Rn||k.canvas.height!==Y.height+2*Fn)&&(k.canvas.width=Y.width+2*Rn,k.canvas.height=Y.height+2*Fn);let Le=k.ctx;Le.setTransform(1,0,0,1,0,0),Le.clearRect(0,0,k.canvas.width,k.canvas.height),Le.setTransform(se.a,se.b,se.c,se.d,se.e+Rn,se.f+Fn);let Ot={pinned:[],touched:!1,loose:!1};jn(Le,Be,{origin:{left:fe,top:de},region:jt,pinnedIn:Pe,skip:It=>It===G||It.hasAttribute("data-glass-skip")||!!Ee.near?.includes(It)||!!u&&It.matches(u),onStale:()=>{k.stale=!0,Ee.dirty=!0,X.wake()},found:Ot}),k.pinned=Ot.pinned,k.rigid=!Ot.loose,k.painted=[],k.pins=[];for(let It of Ot.touched?Ot.pinned:[]){let et=It.getBoundingClientRect();et.width>0&&et.height>0&&et.right>Pe.left&&et.left<Pe.right&&et.bottom>Pe.top&&et.top<Pe.bottom&&(k.painted.push(It),k.pins.push({left:et.left-fe,top:et.top-de,right:et.right-fe,bottom:et.bottom-de}))}}q.save(),q.setTransform(1,0,0,1,0,0);let yt=qt&&!Ne,An=yt?-Math.round(k.ex+k.a*_e+k.e-se.e):-k.ex,vt=yt?-Math.round(k.ey+k.d*be+k.f-se.f):-k.ey;q.drawImage(k.canvas,An,vt),q.restore(),(yt?!we||!En&&ie-k.at>so.after:Tn&&Xt&&!Ne)&&Zr(Qe=>k.timer=Qe,()=>{k.stale=!0,Ee.repaint=!0,X.wake()});let $n=`${Y.width}:${Y.height}:${An}:${vt}`,eo=$n!==k.read;return k.read=$n,yt&&eo&&(rr=ie),Ne||ee||eo},refract:Re(44,37,b)*Math.max(0,P?.refraction??1),magnify:Math.max(0,P?.magnify??0),dispersion:Math.max(0,P?.dispersion??.12),blurCenter:Math.max(0,P?.clearBlur??.35),blurEdge:Math.max(0,P?.clearBlurEdge??2.2),frost:$(tn?P?.dark?.tint??z:z),blur:Z,blurMix:P?.frostMix,radial:P?.bendMode==="radial"?.065*Math.max(0,P?.refraction??1):void 0,bezel:Mn}:void 0,screenX:l.left+l.width/2,screenY:l.top+l.height/2,scale:l.width/Math.max(j*Xe,.001)}},drawn:()=>{ct||(ct=!0,G.dataset.glassReady="")},lost:()=>{delete G.dataset.glassReady,Ee.grow=1}},Ut=()=>G.matches(":disabled, [aria-disabled='true']"),Te=()=>{Ee.dirty=!0,X.wake()};le.current=Te,ke.current=()=>{!p||G.matches(":disabled")||($e&&_.current==="merged"&&De.x>=nr?V=!0:Oe(),Te())},ne.current=()=>{!p||G.matches(":disabled")||(je&&(dt.v+=ao.x,Ft.v+=ao.y),A=Math.max(0,ge.current??tr),X.light(Ee),Te())},er.set(G,()=>{X.light(Ee),Te()});let Wt=()=>er.delete(G),Gt=()=>{!p||Ut()||(_t=!0,X.wake())},Nt=()=>{_t=!1,X.wake()},Jn=ue=>{!p||ue.pointerType!=="mouse"||Ut()||(je=!0,Te())},zn=()=>{_t=!1,je=!1,Te()},wt=(w?G.closest(w):null)??G;wt!==G&&(Ee.pressArea=wt),wt.addEventListener("pointerdown",Gt),wt.addEventListener("pointerup",Nt),wt.addEventListener("pointercancel",Nt),wt.addEventListener("pointerenter",Jn),wt.addEventListener("pointerleave",zn);let gn=new IntersectionObserver(([ue])=>{Ee.visible=ue.isIntersecting,Te()});gn.observe(G);let Un=new ResizeObserver(Te);Un.observe(G),G.addEventListener("glass-measure",Te);let Qn=new MutationObserver(Te);Qn.observe(G,{childList:!0,attributes:!0,attributeFilter:["class","disabled","aria-pressed","aria-checked","aria-selected","aria-expanded","data-state"]});let an=ue=>{let Rt=ue.target instanceof Element?ue.target:null;if(!Rt)k.scrolled=!0;else if(Rt.contains(G))k.stale=!0;else{let Ce=Rt.getBoundingClientRect(),Ve=U.getBoundingClientRect();if(!(Ce.right>Ve.left&&Ce.left<Ve.right&&Ce.bottom>Ve.top&&Ce.top<Ve.bottom))return}Ee.repaint=!0,X.wake()};return ae&&addEventListener("scroll",an,{passive:!0,capture:!0}),X.add(Ee),()=>{X.remove(Ee),clearTimeout(k.timer),ce.clearRect(0,0,U.width,U.height),gn.disconnect(),Un.disconnect(),G.removeEventListener("glass-measure",Te),Qn.disconnect(),removeEventListener("scroll",an,{capture:!0}),wt.removeEventListener("pointerdown",Gt),wt.removeEventListener("pointerup",Nt),wt.removeEventListener("pointercancel",Nt),wt.removeEventListener("pointerenter",Jn),wt.removeEventListener("pointerleave",zn),delete G.dataset.glassReady,delete G.dataset.glassTone,G.style.removeProperty("--glass-bend");for(let ue of Se)for(let Rt of["--glass-drop-x","--glass-drop-size","--glass-drop-out"])ue.el.style.removeProperty(Rt);U.style.scale="",le.current=null,ne.current=null,ke.current=null,Wt()}})();return{destroy:()=>Me?.(),setDroplet:U=>{a=U,_.current=U,he(),le.current?.()},setPulse:U=>{v=U,Ge()},tune:U=>{Object.assign(N.current,U),le.current?.()},poke:()=>le.current?.()}}var lr='[role="radio"], [role="tab"], [data-glass-option]',To=80,io=To*1.35/120,ea=.12,ta=.35,na=100,oa=80;function ur(t,e,a){let d=getComputedStyle(t).borderTopLeftRadius;return d.endsWith("%")?Math.min(e,a)*parseFloat(d)/100:parseFloat(d)||0}var cr=new WeakMap;function dr(t,e,a,d,i,f,M,m){let u=cr.get(e);u||cr.set(e,u=new Map);let w=u.get(a);if(!w){let c=e.cloneNode(!0);c.removeAttribute("class"),c.setAttribute("xmlns","http://www.w3.org/2000/svg"),c.setAttribute("width",String(f)),c.setAttribute("height",String(M)),c.style.color=a,w=new Image,w.onload=m,w.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`,u.set(a,w)}w.complete&&w.naturalWidth&&t.drawImage(w,d,i,f,M)}var hr=t=>!!t&&t!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(t)&&!/\/\s*0\)$/.test(t);function ra(t,e,a,d,i,f){let M=a.getBoundingClientRect(),m;try{m=Intl.getCanonicalLocales(document.documentElement.lang)[0]}catch{}let u=w=>{if(w instanceof HTMLCanvasElement||w.hasAttribute("data-glass-highlight"))return;let c=getComputedStyle(w);if(c.display==="none"||c.visibility==="hidden")return;let p=w.getBoundingClientRect(),v=p.left-M.left,T=p.top-M.top;if(w instanceof SVGSVGElement){if(p.width<1||p.height<1)return;dr(t,w,i(c.color),v,T,p.width,p.height,f),dr(e,w,d,v,T,p.width,p.height,f);return}if(c.display!=="contents"&&p.width>1&&p.height>1){let F=Math.min(parseFloat(c.borderTopLeftRadius)||0,p.width/2,p.height/2);hr(c.backgroundColor)&&(t.beginPath(),t.roundRect(v,T,p.width,p.height,F),t.fillStyle=c.backgroundColor,t.fill());let O=parseFloat(c.borderTopWidth)||0;O>0&&c.borderTopStyle!=="none"&&hr(c.borderTopColor)&&(t.beginPath(),t.roundRect(v+O/2,T+O/2,p.width-O,p.height-O,Math.max(0,F-O/2)),t.lineWidth=O,t.strokeStyle=c.borderTopColor,t.stroke())}for(let F of w.childNodes)if(F instanceof Element)u(F);else if(F.nodeType===Node.TEXT_NODE&&F.textContent?.trim()){let O=document.createRange();O.selectNodeContents(F);let J=O.getBoundingClientRect();if(J.width<1)continue;let D=F.textContent.trim(),_=c.textTransform==="uppercase"?D.toLocaleUpperCase(m):c.textTransform==="lowercase"?D.toLocaleLowerCase(m):D;for(let[S,x]of[[t,i(c.color)],[e,d]]){S.font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`,S.letterSpacing=c.letterSpacing==="normal"?"0px":c.letterSpacing,S.textAlign="left",S.textBaseline="alphabetic";let te=S.measureText(_);S.fillStyle=x,S.fillText(_,J.left-M.left,J.top-M.top+(J.height-te.fontBoundingBoxAscent-te.fontBoundingBoxDescent)/2+te.fontBoundingBoxAscent)}}};u(a)}function fr(t,{value:e,orientation:a,disabled:d=!1}){let i={current:t},f={current:null},M=(()=>{let m=i.current,u=m?.parentElement,w=m?.getContext("2d"),c=d?null:Cn();if(!m||!u||!w||!c)return;let p=window.matchMedia("(prefers-reduced-motion: reduce)"),v=null,T=!1,F=!1,O=!1,J=-1,D=!1,_=null,S=null,x=!1,te=!1,N=0,le=0,ne=null,ge=[0,0,0],ke=[1,1,1],ye="white",he=[1,1,1],ve=y=>{let[L,A,H]=y.map(V=>V<=.04045?V/12.92:((V+.055)/1.055)**2.4);return .2126*L+.7152*A+.0722*H},Ge=y=>{let L=c.resolveColor(y),A=ve([0,1,2].map(V=>Re(he[V],L[V],L[3]))),H=ve(he);return(Math.max(A,H)+.05)/(Math.min(A,H)+.05)},Me=y=>Ge(ye)>=Ge(y)?ye:y,U={x:0,v:0},G={x:0,v:0},ce={x:0,v:0},X={x:0,v:0},ae={x:0,v:0},j={x:0,v:0},K={x:1,v:0},$e=y=>{U.x=y.x,G.x=y.y,ce.x=y.w,X.x=y.h,ae.x=y.r??Math.min(y.w,y.h)/2,U.v=G.v=ce.v=X.v=ae.v=0},Ze=()=>[...u.querySelectorAll(lr)].map(y=>{let L=u.getBoundingClientRect(),A=y.getBoundingClientRect();return{el:y,x:A.left-L.left+A.width/2,y:A.top-L.top+A.height/2,w:A.width,h:A.height}}),zt=y=>y.length>=2&&Math.min(...y.map(L=>L.x+L.w/2))>Math.max(...y.map(L=>L.x-L.w/2))&&Math.max(...y.map(L=>L.y))-Math.min(...y.map(L=>L.y))>.5,qe=()=>{if(a==="vertical"||a==="horizontal")F=a==="vertical";else{let y=u.getAttribute("aria-orientation")??u.getAttribute("data-orientation");F=y==="vertical"||y==="horizontal"?y==="vertical":zt(Ze())}u.style.touchAction=F?"pan-x":"pan-y"},Bt=(y,L,A,H,V)=>{if(F){let re=A.map(ze=>ze.y);return{x:H.x,y:$(L,Math.min(...re),Math.max(...re)),w:H.w,h:H.h,r:V}}let Oe=A.map(re=>re.x);return{x:$(y,Math.min(...Oe),Math.max(...Oe)),y:H.y,w:H.w,h:H.h,r:V}},at=(y,L,A=Ze())=>{let H=F&&zt(A),V=null,Oe=1/0;for(let re of A){let ze=F?Math.abs(re.y-L)+(H?0:Math.max(0,Math.abs(re.x-y)-re.w/2)*4):Math.abs(re.x-y)+Math.abs(re.y-L)*4;ze<Oe&&(Oe=ze,V=re)}return V},St=()=>{T=!1,j.x=j.v=0,x=te=!1,K.x=1,K.v=0,ne?.cancel(),ne=null,v&&$e(v),delete u.dataset.glassMoving,delete u.dataset.glassTraveling,Q.dirty=!0,setTimeout(()=>{let y=u.querySelector("[data-glass-highlight]")?.parentElement;!T&&y&&(ye=getComputedStyle(y).color)},400)},en=!1,tn=()=>{T||!v||($e(v),T=!0)},Q={canvas:m,ctx:w,dirty:!1,visible:!1,step:(y,L)=>{if(!T||!v)return!1;if(L)return St(),!1;let A=v,H=_!==null||S!==null;if(H){let Te=Ze(),Wt=_??U.x,Gt=S??G.x,Nt=at(Wt,Gt,Te);Nt&&Te.length&&(A=Bt(Wt,Gt,Te,Nt,v.r))}else x&&(A={x:U.x,y:G.x,w:ce.x,h:X.x,r:v.r});let V=H?rt.drag:rt.slide,Oe=He(U,A.x,V,y),re=He(G,A.y,V,y),ze=He(ce,A.w,V,y),ht=He(X,A.h,V,y),Et=A.r!==null&&He(ae,A.r,V,y),Ue=!H&&Math.hypot(U.x-A.x,G.x-A.y)>(F?v.h:v.w)*.06;en&&!Ue&&!O&&!x&&!te&&c.light(Q,{brief:!0}),en=Ue;let Pt=O||Ue||x;!Pt||te?delete u.dataset.glassTraveling:"glassMoving"in u.dataset&&(u.dataset.glassTraveling="");let Tt=He(j,Pt?1:0,rt.press,y),Ee=He(K,te?0:1,rt.press,y);if(te&&K.x<.02)return St(),!1;let Ut=Oe||re||ze||ht||Tt||Et||Ee;return!Ut&&!O&&!x&&!c.lit(Q)&&St(),Ut},lens:()=>{if(!T||!v)return null;let y=$(K.x,0,1.15);if(y<.02)return null;let L=$(j.x,-.12,1.15),A=$(j.x),H=1-A,V=16,Oe=Math.max(v.h,X.x),re=Math.round(Oe*.3+6),ze=Math.round(Oe*1.1+8),ht=u.getBoundingClientRect(),Et=X.x/To*y,Ue=1+ta*L,Pt=ce.x/2*(1+ea*L)*y,Tt=X.x/2*Ue*y,Ee=Re(To*.42,62*io,A),Ut=v.r===null,Te=Ut?999:Math.min(ae.x*Ue*y,Pt,Tt);return{left:-V,top:-re,width:u.offsetWidth+2*V,height:u.offsetHeight+re+ze,unit:Et,cx:V+U.x,cy:re+G.x,hx:Pt,hy:Tt,radius:Te,bodyX:0,bevel:Ut?Ee:Math.min(Ee,Te/Et*1.2),band:Ut?void 0:Ee*.35,shadow:.12*Re(.55,1,A),shadowSoftness:34*io*Re(.6,1,A),shadowOffset:22*io*Re(.5,1,A),strength:A,color:ge,surface:ke,edgeClear:0,refraction:{paint:(Wt,Gt)=>{Wt.translate(V,re),Gt.translate(V,re),ra(Wt,Gt,u,ye,Me,()=>{Q.dirty=!0,c.wake()})},refract:Re(6,37,A)*io*Re(.06,1,A),magnify:.12*A,dispersion:.12*A,blurCenter:Re(.35,4,H),blurEdge:Re(2.2,4,H),frost:H},cursorLight:!0,pointerLight:!0,reflection:{height:Oe,paint:(Wt,Gt)=>{In(Wt,document.body,{left:ht.left-V,top:ht.top-re,width:u.offsetWidth+2*V,height:u.offsetHeight+re+ze},Gt,{skip:Nt=>Nt===m||Nt.hasAttribute("data-glass-skip"),onStale:()=>{Q.dirty=!0,c.wake()}})}},screenX:ht.left+U.x,screenY:ht.top+G.x}},drawn:()=>{!T||"glassMoving"in u.dataset||(u.dataset.glassMoving="",u.dataset.glassTraveling="")},lost:()=>{clearTimeout(N),clearTimeout(le),O=!1,J=-1,_=S=null,St()}},Bn=()=>{let y=u.querySelector("[data-glass-highlight]"),L=y?.parentElement;if(!y||!L)return null;let A=u.getBoundingClientRect(),H=L.getBoundingClientRect();if(H.width<2||H.height<2)return null;let V=c.resolveColor(getComputedStyle(y).backgroundColor);ge=[V[0],V[1],V[2]];let Oe=c.resolveColor(Dn(u.parentElement));ke=[Oe[0],Oe[1],Oe[2]];let re=c.resolveColor(getComputedStyle(u).backgroundColor);he=[Re(Oe[0],re[0],re[3]),Re(Oe[1],re[1],re[3]),Re(Oe[2],re[2],re[3])];let ze=getComputedStyle(L);T||(ye=ze.color);let ht=ur(y,H.width,H.height);(ze.overflowX!=="visible"||ze.overflowY!=="visible")&&(ht=Math.max(ht,ur(L,H.width,H.height)));let Et=H.width,Ue=H.height;return{x:H.left-A.left+Et/2,y:H.top-A.top+Ue/2,w:Et,h:Ue,r:ht>=Math.min(Et,Ue)/2-.5?null:ht}},At=y=>{let L=ye,A=v,H=Bn();if(!(H&&A&&Math.abs(H.x-A.x)<.5&&Math.abs(H.y-A.y)<.5&&Math.abs(H.w-A.w)<.5&&Math.abs(H.h-A.h)<.5&&H.r===A.r)){if(x&&(x=te=!1,clearTimeout(le),ne?.cancel(),ne=null),!y||D||!H||!A||!Q.visible||p.matches){v=H,T&&!O&&St();return}ye=L,tn(),v=H,c.wake()}};f.current=At,At(!1);let _t=0,je=0,ct=!1,k=y=>y.clientX-u.getBoundingClientRect().left,R=y=>y.clientY-u.getBoundingClientRect().top,dt=()=>{if(N=0,!O||T||!v||!Q.visible)return;let y=Ze();if(!y.length)return;let L=_??_t,A=S??je,H=at(L,A,y);if(!H)return;$e(Bt(L,A,y,H,v.r)),K.x=K.v=0,j.x=1,j.v=0,x=T=!0,_=L,S=A;let V=u.querySelector("[data-glass-highlight]");ne=V?.animate([{opacity:getComputedStyle(V).opacity},{opacity:0}],{duration:140,easing:"ease-out",fill:"both"})??null,c.wake()},Ft=()=>{le=0,!(!x||O)&&(te=!0,ne?.reverse(),c.wake())},Ht=y=>{if(y.pointerId!==J)return;let L=k(y),A=R(y);!ct&&Math.abs(F?A-je:L-_t)<4||(ct=!0,F?S=A:_=L,N&&(clearTimeout(N),dt()),c.wake())},De=y=>{if(y.pointerId===J){if(J=-1,removeEventListener("pointermove",Ht),removeEventListener("pointerup",De),removeEventListener("pointercancel",De),clearTimeout(N),N=0,O=!1,ct&&(_!==null||S!==null)&&y.type==="pointerup"){let L=at(_??U.x,S??G.x);L&&!L.el.querySelector("[data-glass-highlight]")?(L.el.dispatchEvent(new MouseEvent("mousedown",{bubbles:!0,cancelable:!0,button:0})),L.el.click()):x=!1}x&&(y.type==="pointercancel"?Ft():le=window.setTimeout(Ft,oa)),_=S=null,c.wake()}},Se=y=>{if(D=!1,y.button!==0||J!==-1||p.matches||!v||!Q.visible)return;let L=y.target instanceof Element?y.target.closest(lr):null;if(!L)return;clearTimeout(N),clearTimeout(le),te&&St(),qe(),O=!0,J=y.pointerId,ct=!1,_t=k(y),je=R(y),!T&&!L.querySelector("[data-glass-highlight]")&&!L.matches(':disabled, [aria-disabled="true"], [data-disabled]')?N=window.setTimeout(dt,na):tn(),addEventListener("pointermove",Ht),addEventListener("pointerup",De),addEventListener("pointercancel",De),c.wake()},$t=()=>{D=!0},cn=y=>{J!==-1&&y.preventDefault()};u.addEventListener("pointerdown",Se),u.addEventListener("keydown",$t,{capture:!0}),u.addEventListener("dragstart",cn);let Vt=u.style.touchAction;qe();let rn=new MutationObserver(()=>qe());rn.observe(u,{attributes:!0,attributeFilter:["aria-orientation","data-orientation"]});let Dt=new IntersectionObserver(([y])=>{Q.visible=y.isIntersecting});Dt.observe(u);let dn=new ResizeObserver(()=>{qe(),T||At(!1)});return dn.observe(u),c.add(Q),()=>{c.remove(Q),w.clearRect(0,0,m.width,m.height),Dt.disconnect(),dn.disconnect(),rn.disconnect(),u.removeEventListener("pointerdown",Se),u.removeEventListener("keydown",$t,{capture:!0}),u.removeEventListener("dragstart",cn),removeEventListener("pointermove",Ht),removeEventListener("pointerup",De),removeEventListener("pointercancel",De),clearTimeout(N),clearTimeout(le),ne?.cancel(),u.style.touchAction=Vt,f.current=null,delete u.dataset.glassMoving,delete u.dataset.glassTraveling}})();return{sync:(m=!0)=>f.current?.(m),destroy:()=>M?.()}}var Ie={stepDur:130,stagger:90,ease:[.35,-.02,.43,1],sideScale:.7,sideOffset:.52,sideOpacity:.17,centerScale:.9,centerBlur:.042,anticDur:100,anticScale:.94,anticLift:.125,landDur:740,landPeak:1.03},aa=t=>Math.max(.067*t,.171*t-2.1),lo=50*Math.PI/180,sa=120,br=1.8,ia=.6,la=.29,ua=200,ca=`
.t-reel{--reel-cell:1.2em;display:inline-flex;align-items:center;height:var(--reel-cell);font-variant-numeric:tabular-nums;white-space:pre}
.t-reel-col{position:relative;display:inline-block;height:var(--reel-cell);line-height:var(--reel-cell)}
.t-reel-sizer{visibility:hidden}
.t-reel-digit{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;will-change:transform,filter,opacity}
.t-reel-sep{display:inline-block;height:var(--reel-cell);line-height:var(--reel-cell)}
@media (prefers-reduced-motion:reduce){.t-reel-digit{filter:none!important}}
`;function da([t,e,a,d]){let i=(f,M,m)=>3*f*m*(1-m)*(1-m)+3*M*m*m*(1-m)+m*m*m;return f=>{if(f<=0)return 0;if(f>=1)return 1;let M=0,m=1,u=f;for(let w=0;w<20;w++)i(t,a,u)<f?M=u:m=u,u=(M+m)/2;return i(e,d,u)}}var ha=da(Ie.ease);function mr(t){return t=Math.max(0,Math.min(1,t)),t*t*(3-2*t)}function wr(t){return t>=1?0:Math.exp(-3*t)*Math.cos(3*Math.PI*t)*(1-t)}var fa=(()=>{let t=0;for(let e=1;e<400;e++)t=Math.min(t,wr(e/400));return-t})(),ma=t=>t>="0"&&t<="9";function pr(t,e){t.replaceChildren();let a=[];for(let d of e){if(!ma(d)){let m=document.createElement("span");m.className="t-reel-sep",m.textContent=d,t.appendChild(m);continue}let i=document.createElement("span");i.className="t-reel-col";let f=document.createElement("span");f.className="t-reel-sizer",f.textContent="0",i.appendChild(f);let M=[];for(let m=0;m<10;m++){let u=document.createElement("span");u.className="t-reel-digit",u.textContent=String(m),i.appendChild(u),M.push(u)}t.appendChild(i),a.push({cells:M,digit:+d,pos:+d,from:+d,total:0,dir:1,start:0,carried:!1,done:!0})}return a}function uo(t,e){t.pos=e,t.cells.forEach((a,d)=>{a.style.transform="none",a.style.filter="none",a.style.zIndex="",a.style.opacity=d===e?"1":"0"})}function xr(t,e){let a=Math.min(t*lo,Math.PI/2),d=(Math.cos(a)-Math.cos(lo))/(1-Math.cos(lo));return{angle:a,scale:Ie.sideScale+(e-Ie.sideScale)*d,back:t<=1?1+(Ie.sideOpacity-1)*t:Ie.sideOpacity*(1-(t-1)/(br-1))}}function pa(t,e,a,d,i,f){let M=i.offset/Math.sin(lo);t.cells.forEach((m,u)=>{let w=((u-e)%10+10)%10;w>5&&(w-=10);let c=Math.abs(w);if(c>=br){m.style.opacity="0";return}let p=xr(c,d),v=(w<0?1:-1)*M*Math.sin(p.angle),T=(i.centerBlur+(i.sideBlur-i.centerBlur)*Math.min(c,1))*a,F=Math.max(0,Math.min(1,(c-.3)/.5)),O=p.back*(1-(1-a)*F),J=p.scale,D=100-Math.round(c*10);f&&u===t.digit&&(v=v*f.arrive+f.lift,J=f.scale,O=f.opacity,D=200),m.style.transform=`translateY(${v.toFixed(2)}px) scale(${J.toFixed(4)})`,m.style.filter=T>.01?`blur(${T.toFixed(2)}px)`:"none",m.style.opacity=O.toFixed(3),m.style.zIndex=String(D)})}function Ro(t,e,a){if(t.done)return!1;let d=e-t.start;if(d<=0)return!0;let i=t.total>0?d/(t.total*Ie.stepDur):1,f=t.total*(1-(t.carried?Math.min(1,i):ha(i))),M=t.from+t.dir*(t.total-f);t.pos=M;let m=t.carried?1:Math.min(1,d/sa);t.landAt===void 0&&f<ia&&(t.landAt=e);let u=t.landAt===void 0?-1:e-t.landAt;if(u>=Ie.anticDur+Ie.landDur)return uo(t,t.digit),t.done=!0,!1;let w=1+(Ie.centerScale-1)*m,c=m,p=null;if(u>=0){t.landFrom||(t.landFrom=xr(f,w));let v=1-mr(u/(Ie.anticDur+Ie.landDur*la));if(u<Ie.anticDur){let T=mr(u/Ie.anticDur);p={scale:t.landFrom.scale+(Ie.anticScale-t.landFrom.scale)*T,lift:-a.anticLift*T,opacity:t.landFrom.back+(1-t.landFrom.back)*T,arrive:v}}else{let T=u-Ie.anticDur,F=T/Ie.landDur,O=wr(F);p={scale:F<1/6?1+(Ie.anticScale-1)*O:1-(Ie.landPeak-1)*O/fa,lift:-a.anticLift*O,opacity:1,arrive:v},c=1-Math.min(1,T/ua)}}return pa(t,M,c,w,a,p),!0}var ko=new WeakMap,gr=!1;function yr(t,e,a=0,d=!1,i){if(!gr){gr=!0;let D=document.createElement("style");D.dataset.glassCounter="",D.textContent=ca,document.head.appendChild(D)}let f=t.querySelector(":scope > .t-reel");f||(f=document.createElement("span"),f.className="t-reel",f.setAttribute("aria-hidden","true"),f.textContent=i??e,t.appendChild(f));let M=ko.get(t);M||(M={text:i??e,value:a,cols:null,raf:0},ko.set(t,M),i!==void 0&&i!==e&&(M.cols=pr(f,i)));let u={current:M}.current;if(u.cols&&e===u.text){u.value=a;return}cancelAnimationFrame(u.raf);let w=u.cols,c=pr(f,e),p=d&&a<u.value?-1:1,v=u.text.replace(/\D/g,"");if(u.cols=c,u.text=e,u.value=a,!w||matchMedia("(prefers-reduced-motion: reduce)").matches){c.forEach(D=>uo(D,D.digit));return}let T=parseFloat(getComputedStyle(f).fontSize)||16,F={offset:Ie.sideOffset*T,sideBlur:aa(T),centerBlur:Ie.centerBlur*T,anticLift:Ie.anticLift*T},O=performance.now();c.forEach((D,_)=>{let S=c.length-1-_,x=w[w.length-1-S];if(D.carried=!!x&&!x.done,x&&D.carried&&x.digit===D.digit&&x.start<=O){Object.assign(D,{from:x.from,total:x.total,dir:x.dir,start:x.start,carried:x.carried,landAt:x.landAt,landFrom:x.landFrom,done:!1}),Ro(D,O,F);return}D.from=D.carried?(x.pos%10+10)%10:+(v[v.length-1-S]??0),D.dir=p,D.total=((D.digit-D.from)*p%10+10)%10,D.carried&&D.total>9.5&&(D.dir=-p,D.total=10-D.total),D.start=D.carried?O:O+_*Ie.stagger,D.done=!D.carried&&D.from===D.digit,D.done?uo(D,D.digit):D.carried?Ro(D,O+.01,F):uo(D,D.from)});let J=()=>{let D=performance.now(),_=!1;for(let S of c)Ro(S,D,F)&&(_=!0);_&&(u.raf=requestAnimationFrame(J))};J()}function vr(t){let e=ko.get(t);e&&cancelAnimationFrame(e.raf)}return kr(ga);})();
