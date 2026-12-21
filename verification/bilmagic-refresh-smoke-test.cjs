const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const landing = fs.readFileSync(path.join(root, 'bilmagic-landing.html'), 'utf8');
const game = fs.readFileSync(path.join(root, 'bilmagic-pack-and-ship.html'), 'utf8');

assert.match(landing,/NIGHT SHIFT ACTIVE/);
assert.match(landing,/id="jump-to-trailer" href="#gameplay-trailer"/);
for(const id of ['gameplay-trailer','play-trailer','trailer-end','replay-trailer','trailer-end-training-link','trailer-training-link','watch-trailer'])
  assert.equal(landing.split('id="'+id+'"').length,2,id);
const cards=[...landing.matchAll(/<a class="mode" href="([^"]+)".*?<\/a>/gs)];
assert.equal(cards.length,5);
for(const [card] of cards)assert.match(card,/<svg .*?aria-hidden="true"/);
assert.deepEqual(cards.map(([,href])=>href),[
  ...['training','timed','free','daily'].map(mode=>'bilmagic-pack-and-ship.html?mode='+mode),
  'bilmagic-classic.html'
]);
const vm=require('node:vm');
const source=landing.match(/<script id="landing-progress">([\s\S]+?)<\/script>/)?.[1];
assert.ok(source,'landing progress logic missing');
function render(data){
  const nodes={};
  const getElementById=id=>nodes[id]??={classList:{toggle(){}},hidden:true,textContent:''};
  const localStorage={...data,getItem:key=>data[key]??null};
  vm.runInNewContext(source,{localStorage,document:{getElementById},window:{addEventListener(){}}});
  return nodes;
}
const career='bill-magic-career-v1', recap='bill-magic-recap-v1-';
const best=JSON.stringify({timeMs:65000,accuracy:973});
for(const raw of [null,'{','{}','{"cleared":0,"credits":0}','{"cleared":"2"}'])
  assert.equal(render({[career]:raw})['continue-link'].hidden,true);
const saved=render({[career]:'{"cleared":2}',[recap+'timed-main-2']:best,[recap+'training']:'bad'});
assert.equal(saved['continue-link'].hidden,false);
assert.match(saved['continue-link'].textContent,/Shift 3/);
assert.match(saved['timed-best'].textContent,/97\.3%/);
const profile=render({[career]:JSON.stringify({cleared:4,credits:85,gear:{scanner:2,tools:1}}),[recap+'timed-main-2']:best});
assert.equal(profile['career-summary']?.textContent,'Shift 5 · 85 credits · 3/4 warehouses · Scanner 2 · Tools 1 · Best 97.3%');
assert.equal(render({})['career-summary'].hidden,true);
assert.equal(render({[career]:'{"cleared":6,"credits":"99"}'})['career-summary'].textContent,'Shift 7 · 4/4 warehouses');
assert.ok(/<details id="whats-new">\s*<summary>What’s new/.test(landing));
assert.ok(/@keyframes sweep/.test(landing));
assert.ok(/@keyframes seal-carton/.test(landing));
assert.ok(/#replay-trailer:is\(:hover,:focus-visible\):before/.test(landing),'replay icon feedback');
assert.match(cards[1][0],/class="cargo"/,'timed shift preview moves a parcel');
assert.equal(render({[career]:'{"gear":{"tools":1}}'})['continue-link'].hidden,false);
assert.match(render({['bill-magic-daily-v1-'+new Date().toISOString().slice(0,10)]:best})['career-summary'].textContent,/Today 65\.0 s/);
assert.equal(render({[recap+'training']:best})['continue-link'].hidden,false);
assert.equal(render({'bill-magic-pack-and-ship-best':'100'})['continue-link'].hidden,true);

assert.ok(game.includes('Shift best</span><strong id="dispatch-performance"'), 'show a real shift best, not career clears as a streak');
assert.match(game, /function updateDispatchPerformance\(\)/, 'game should update dispatch performance deterministically');
assert.match(game, /id="notice" role="status" aria-live="polite" aria-atomic="true"/, 'game toast should be accessible');
assert.match(game, /class="notice toast"/, 'game notice should use toast presentation');
assert.match(render({[recap+'free-main']:best})['free-best'].textContent,/97\.3%/);
const today=new Date().toISOString().slice(0,10);
assert.match(render({['bill-magic-daily-v1-'+today]:best})['daily-best'].textContent,/65\.0 s/);
assert.equal(render({[recap+'training']:'{"timeMs":1,"accuracy":1001}'})['continue-link'].hidden,true);
assert.match(landing,/html\[data-motion="static"\]/);
assert.match(landing,/html\[data-motion="reduced"\]/);

const mixer=fs.readFileSync(path.join(root,'bilmagic-media','mixer.js'),'utf8');
assert.match(game,/src="bilmagic-media\/mixer\.js"/);
assert.match(mixer,/function activate\(event\)\s*\{\s*if\(!event.isTrusted.*document.hidden\)return;/,'audio requires trusted interaction');
assert.match(mixer,/if\(!activated\|\|document.hidden\)return;/,'audio activation must stop while hidden');
assert.match(mixer,/if\(!audio\|\|document.hidden\)return;/,'audio scheduling must stop while hidden');
assert.match(mixer,/audioSettings.music&&!trailer/,'music must yield to gameplay footage');
assert.match(game, /prefers-reduced-motion:reduce/, 'game feedback polish should respect reduced motion');

for (const file of ['bilmagic-landing.html', 'bilmagic-pack-and-ship.html', 'bilmagic-classic.html']) {
  assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /bill-magic-/, `${file} should retain legacy storage compatibility`);
}

console.log('BILMAGIC refresh smoke checks passed.');
