export const styles=`
:host{display:block;color-scheme:dark;--ink:#ffe0a4;--rim:1px solid #f3ecd43b;color:#fffaf0;
font:14px/1.34 system-ui,sans-serif}
*{box-sizing:border-box}
[hidden]{display:none!important}
.world{position:relative;isolation:isolate;height:var(--world-height,clamp(420px,88svh,1100px));min-height:350px;
background:#20252b;overflow:hidden;container-type:size;touch-action:manipulation}
canvas{display:block;width:100%;height:100%;outline:none;cursor:grab;touch-action:none}
canvas:active{cursor:grabbing}
.bar,.card,.marker,.badge,.pad,.key{background:linear-gradient(125deg,#13232af2,#121920e6);
border:var(--rim);box-shadow:0 4px 16px #0d1c2521;border-radius:10px}
.bar,.card,.badge,.pad,.key{position:absolute;z-index:3}
.bar, .set, .line{display:flex;gap:4px;align-items:center}
.bar{padding:5px;left:18px;top:16px}
.right{left:auto;right:18px}
.set+.set{border-left:var(--rim);padding-left:6px;margin-left:3px}
button,input{color:inherit;font:inherit;border-radius:6px;padding:8px 11px}
button{cursor:pointer;background:none;border:0;white-space:nowrap}
button:hover{background:#faf1c821}
:focus-visible{outline:2px solid #ffdb83;outline-offset:1px}
button[aria-pressed=true],button.primary{background:var(--ink);color:#1f2223}
button[aria-expanded=true]{color:var(--ink);background:#ffffff18}
svg{display:block;width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.badge{left:18px;top:75px;padding:7px 12px;font-size:12px;letter-spacing:.025em;pointer-events:none}
.badge b{color:var(--ink);font-weight:500}
.time{top:auto;bottom:17px;left:50%;transform:translateX(-50%);max-width:calc(100% - 28px);font-variant-numeric:tabular-nums}
.time input{cursor:pointer;width:clamp(105px,20cqw,320px);accent-color:#ffda95;margin:0 8px;padding:0}
.time .clock{font-size:17px;letter-spacing:.04em;color:var(--ink)}
.card{top:76px;right:18px;width:min(365px,calc(100% - 36px));overflow:auto;overscroll-behavior:contain;
max-height:calc(100% - 160px);padding:14px 16px 16px}
h2{font:normal 24px/1.2 Georgia,serif;margin:0 0 7px}
h3,small{display:block;color:var(--ink);font-size:12px;letter-spacing:.02em;font-weight:500;margin:10px 0 6px}
p{margin:7px 0}
input:not([type=range]){background:#131c23;min-width:0;width:100%;border:var(--rim)}
.card button{border:var(--rim)}
.card .entry{white-space:normal;flex:1;text-align:left;overflow-wrap:anywhere}
.card .line{margin-top:6px;flex-wrap:wrap}
.card .entry small{margin:3px 0 0}
.card .close{float:right;padding:6px;border:0}
.marker{position:absolute;z-index:1;transform:translate(-50%,-50%);border-radius:24px;font-size:12px;
display:flex;align-items:center;gap:6px;min-height:32px;padding:6px 10px;max-width:44%;white-space:normal}
.marker:hover,.key:hover{background:#10212a}
.marker:before{content:'';flex:none;border:1px solid var(--ink);width:7px;height:7px;transform:rotate(45deg);background:#f9c577ab}
.pad{bottom:17px;left:18px;display:grid;grid-template-columns:repeat(3,37px);gap:2px;padding:3px;touch-action:none}
.pad button{font-size:18px;user-select:none;touch-action:none;padding:7px 4px}
.pad button:first-child{grid-column:2}.pad button:nth-child(2){grid-column:1}
.key{bottom:17px;right:18px;color:#fbe2af}
@container(width<860px){
 .bar{left:9px;top:10px}.right{left:auto;right:9px}
 .bar button{padding:8px}
 .badge{left:10px;top:66px}
 .pad{left:10px;bottom:72px}
 .key{right:10px;bottom:72px}
 .time{top:auto;left:50%;bottom:10px}
}
@container(width<660px){
 .bar{max-width:calc(100% - 18px);flex-wrap:wrap;gap:2px}
 .bar button{padding:8px 6px;font-size:13px}
 .right{top:63px}
 .badge{top:65px;font-size:11px;padding:5px 8px;max-width:calc(100% - 170px)}
 .badge b{display:block}
 .card{top:115px;right:9px;width:calc(100% - 18px);max-height:calc(100% - 184px);z-index:4}
 .bar.time{flex-wrap:nowrap}.time input{min-width:45px;flex:1;margin:0 4px}
 .time .clock{font-size:15px}
 .pad{grid-template-columns:repeat(3,40px)}
 .marker{font-size:11px}
}
@container(width<370px){.bar button{padding:7px 4px;font-size:12px}.set+.set{padding-left:2px;margin-left:1px}.set{gap:1px}}
@container(height<490px){.key{display:none}.card{top:62px;max-height:calc(100% - 128px)}.pad{bottom:67px}}
`;
