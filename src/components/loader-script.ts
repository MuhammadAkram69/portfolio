/** If the app has not started the intro by now, show the page without it. */
const START_LIMIT = 4000;

/**
 * Runs in <head> before first paint and sets flags on <html>:
 * - data-loader: the intro overlay is showing ("playing" once the app runs it)
 * - data-intro: "full" on the first load of a session, then "short"
 * - data-particles: hides the static portrait while the particles load
 *
 * There is no intro with reduced motion, or when the page opens further down.
 */
export const loaderScript = `(function(){try{
var d=document.documentElement,s=sessionStorage;
addEventListener("pagehide",function(){s.setItem("scroll-y",String(scrollY))});
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
if(window.WebGL2RenderingContext)d.dataset.particles="loading";
var n=performance.getEntriesByType("navigation")[0];
var restored=n&&n.type!=="navigate"&&Number(s.getItem("scroll-y"))>100;
var intro=!restored&&(!location.hash||location.hash==="#home");
if(intro){
d.dataset.intro=s.getItem("loader-seen")?"short":"full";
s.setItem("loader-seen","1");
d.dataset.loader="waiting";
}
function drop(){if(d.dataset.loader==="waiting")delete d.dataset.loader}
addEventListener("keydown",drop,{once:true});
addEventListener("pointerdown",drop,{once:true});
setTimeout(function(){drop();if(d.dataset.particles==="loading")delete d.dataset.particles},${START_LIMIT});
}catch(e){}})()`;
