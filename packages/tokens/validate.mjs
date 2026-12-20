import fs from "node:fs";
import { amber, amberDark, blue, blueDark, green, greenDark, red, redDark, sand, sandDark, teal, tealDark } from "@radix-ui/colors";
const t = JSON.parse(fs.readFileSync(new URL("./src/tokens.json", import.meta.url), "utf8"));
const palettes = { sand, sandDark, teal, tealDark, red, redDark, amber, amberDark, green, greenDark, blue, blueDark };
const resolve = (value) => {
  if (typeof value !== "string") throw new Error("Color tokens must be strings");
  const match = value.match(/^@([A-Za-z]+)\.(\d{1,2})$/);
  if (!match) {
    if (!/^#[0-9a-f]{6}$/i.test(value)) throw new Error("Invalid color token: " + value);
    return value;
  }
  const [, family, step] = match;
  const color = palettes[family]?.[family + step];
  if (!color) throw new Error("Unknown Radix reference: " + value);
  return color;
};
const luminance = (hex) => {
  const c = hex.replace("#","");
  const channel = (i) => { const v = parseInt(c.slice(i,i+2),16)/255; return v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4; };
  return .2126*channel(0)+.7152*channel(2)+.0722*channel(4);
};
const contrast = (a,b) => { const [hi,lo]=[luminance(a),luminance(b)].sort((x,y)=>y-x); return (hi+.05)/(lo+.05); };
const sizes=["micro","small","medium","large","hero"];
for (let i=0;i<sizes.length;i++) {
  const g=t.scale[sizes[i]];
  if (!g || g.radius<0 || g.radius>12 || ![0,.5,1].includes(g.border)) throw new Error("Scale contract failed: "+sizes[i]);
  if (g.elevation!==0) throw new Error("Physical scale elevation must remain zero; use semantic shadow tokens");
  if (i && (g.radius<t.scale[sizes[i-1]].radius || g.border<t.scale[sizes[i-1]].border)) throw new Error("Scale order regresses at "+sizes[i]);
}
if (t.scale.micro.radius!==0) throw new Error("Micro radius must be zero");
for (const family of t.radix.families) for (const palette of [family,family+"Dark"]) for(let step=1;step<=12;step++) resolve("@"+palette+"."+step);
for (const theme of ["light","dark"]) {
  const s=t.semantic[theme];
  const surfaces=["surfacePage","surfaceDefault","surfaceRaised","surfaceSubtle","surfaceHover","surfaceSelected"].map(k=>resolve(s[k]));
  for (const role of ["textPrimary","textSecondary"]) for (const surface of surfaces) if(contrast(resolve(s[role]),surface)<4.5) throw new Error(theme+" "+role+" fails text contrast on a surface");
  for (const key of ["actionPrimary","actionHover"]) if(contrast(resolve(s.actionForeground),resolve(s[key]))<4.5) throw new Error(theme+" action foreground fails contrast on "+key);
  if(contrast(resolve(s.focusRing),resolve(s.surfacePage))<3) throw new Error(theme+" focus ring fails 3:1 contrast");
  for(const key of ["statusError","statusWarning","statusSuccess","statusInfo"]) {
    const bg=resolve(s[key+"Background"]), fg=resolve(s[key]), strong=resolve(s[key+"Strong"]), accent=resolve(s[key+"Accent"]), border=resolve(s[key+"Border"]);
    for(const surface of [resolve(s.surfacePage),resolve(s.surfaceDefault),resolve(s.surfaceSubtle),bg]) {
      if(contrast(fg,surface)<4.5 || contrast(strong,surface)<4.5) throw new Error(theme+" "+key+" text contrast fails");
    }
    if(contrast(accent,bg)<3 || contrast(accent,resolve(s.surfacePage))<3) throw new Error(theme+" "+key+" accent contrast fails");
    if(contrast(border,bg)<2) throw new Error(theme+" "+key+" border contrast fails");
  }
  for(const value of Object.values(t.syntax[theme])) if(contrast(resolve(value),resolve(s.surfaceSubtle))<4.5) throw new Error(theme+" syntax contrast fails");
  for(const [name,value] of Object.entries(t.accent[theme])) {
    const c=resolve(value);
    if(name==="link") for(const surface of surfaces) if(contrast(c,surface)<4.5) throw new Error(theme+" accent link contrast fails");
    if(name==="focus" && contrast(c,resolve(s.surfacePage))<3) throw new Error(theme+" accent focus contrast fails");
  }
  const shadowKeys=Object.keys(t.shadow[theme]).sort().join(",");
  if(shadowKeys!=="card,modal,popover") throw new Error("Elevation tokens must define card, popover and modal for "+theme);
}
for(const name of ["standard","enter","exit"]) if(!/^cubic-bezier\\(/.test(t.ease?.[name]??"")) throw new Error("Missing motion easing: "+name);
if(!t.fontsUrl?.startsWith("https://fonts.googleapis.com/")) throw new Error("Fonts must load from Google Fonts");
for(const role of ["serif","sans","mono"]) if(!t.font[role]) throw new Error("Missing font role: "+role);
console.log("STRATA Radix token contract passed");
