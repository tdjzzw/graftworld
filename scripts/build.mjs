import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const modules=[
  'world','data/orchards','data/contracts','simulation','render','ui','staging','sound','app'
];
const index=new URL('../game/index.html',import.meta.url);
export function renderHtml(){
  const source=modules.map(name=>readFileSync(new URL('../game/src/'+name+'.js',import.meta.url),'utf8')).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<title>GRAFTWORLD · Every tree you graft fruits on another island</title>
<link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#111929}
body{display:grid;place-items:center}
canvas{display:block;width:min(100vw,177.7778vh);height:auto;aspect-ratio:16/9;touch-action:none}
#status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
</style>
</head>
<body>
<canvas id="game" width="1280" height="720" aria-label="GRAFTWORLD orchard archipelago"></canvas>
<div id="status" role="status" aria-live="polite"></div>
<script>
${source}</script>
</body>
</html>
`;
}
if(process.argv[1]===fileURLToPath(import.meta.url))writeFileSync(index,renderHtml());
