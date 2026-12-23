// Gate against v216-room-bench.cjs output. Use counts rather than device-specific FPS.
// node verification/v216-room.cjs <bench JSON> [candidate port]
const assert=require('node:assert/strict'),fs=require('node:fs');
const port=Number(process.argv[3]||4291);
const rows=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).results.filter(r=>r.port===port);
assert(rows.length,'Missing candidate samples');
for(const {first,windows} of rows){
  const settled=windows.settled.samples,orbit=windows.orbit.samples;
  const still=settled.at(-1)[1];
  console.log({initial:+first.calls,still,bytes:+first.textureBytes,triangles:+first.triangles});
  assert.deepEqual(first.size,[1280,720]);
  assert.equal(first.actor,'maya');assert.equal(first.breed,'biscuit');
  assert.equal(+first.triangles,15904,'Keep complete Maya, Biscuit and environment geometry at the reference pose');
  assert(windows.highFive.samples.some(row=>row[2]==='contact')&&+windows.highFive.gap<.001);
  assert(orbit.some(row=>row[1]>still),'Camera motion must refresh the room');
  assert(+first.textureBytes>0&&+first.textureBytes<6400000,'Share repeat labels within a visit');
  assert(still>20&&still<100&&+first.calls<160,'Batch moving parts as well as the set');
}
