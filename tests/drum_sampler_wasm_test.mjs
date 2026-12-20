import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decodeSampleBank,encodeSampleBank,stageSample,emptySamples} from '../web/drums-sample-core.mjs';
import {DrumLibraryProtocol,RC} from '../web/emu/drums-library-protocol.mjs';
import {capture,currentRefs,renamed,KIND} from '../web/drums-library-core.mjs';
import {fullJSON,importFull,captureComplete,restoreComplete} from '../web/drum-sampler-backup.mjs';
const CAP=490496, wasm=readFileSync('build/emu/felucca.wasm'),data=new Uint8Array(readFileSync('build/emu/starter-samples.bin'));
const slots=decodeSampleBank(data,CAP);
async function boot(image){
 const {instance}=await WebAssembly.instantiate(wasm,{}),e=instance.exports;e._initialize();e.web_nor_erase();
 const nor=new Uint8Array(e.memory.buffer,e.web_nor(),e.web_nor_size());
 if(image)nor.set(image);else nor.set(data,0x71000);
 e.web_boot();let now=0;
 const p=new DrumLibraryProtocol(a=>{new Uint8Array(e.memory.buffer,e.web_ud_wire_in(),a.length).set(a);const n=e.web_ud_wire_call(a.length,++now,1);return new Uint8Array(e.memory.buffer,e.web_ud_wire_out(),n).slice();});
 assert.deepEqual((await p.connect()).sizes,[2892,1184,0]);
 assert.deepEqual(await p.sampleCapability(),{slots:32,writable:true,capacity:CAP});
 const validate=(k,d)=>{new Uint8Array(e.memory.buffer,e.web_ud_validate_buffer(),d.length).set(d);return !!e.web_ud_validate_record(k,d.length);};
 return {e,nor,p,validate};
}
let {e,nor,p,validate}=await boot();
assert.equal(e.web_ud_smp_slots(),32);
assert.equal(e.web_ud_library_read(0),0);
assert.equal(e.web_ud_track_ref(0),1);assert.equal(e.web_ud_track_ref(1),1);
assert.equal(e.web_ud_saved_rx(0),1);assert.equal(e.web_ud_saved_rx(1),2);
for(let i=1;i<8;i++)assert.equal(e.web_ud_library_read(i),3);
for(let i=0;i<32;i++){
 assert.equal(e.web_ud_smp_length(i),slots[i].pcm.length);
 assert.equal(e.web_ud_track_get(i>>4,i%16,0,3),i);
}
e.web_ud_init();
for(let i=0;i<32;i++){
 e.web_ud_panic();assert.equal(e.web_ud_hit_pad(i,100),1);
 let energy=0;for(let j=0;j<24;j++){e.web_ud_render(128);for(const v of new Float32Array(e.memory.buffer,e.web_out_l(),128))energy+=Math.abs(v);}
 assert.ok(energy>.1,'audible pad '+i);
}
e.web_ud_panic();
const before=await captureComplete(p,validate);
assert.deepEqual(currentRefs(before.kits.current),[0]);
assert.deepEqual(before.samples,data);
const desired=importFull(fullJSON(before.kits,before.samples),validate);
assert.deepEqual(desired.kits,before.kits);assert.deepEqual(desired.samples,before.samples);
desired.kits.kits[0]=renamed(KIND.KIT,desired.kits.kits[0],'SAMPLER TEST');
desired.samples=encodeSampleBank(stageSample(slots,31,{name:'USER FX',rate:8000,pcm:Int8Array.from([0,100,-100,0])}),CAP);
await assert.rejects(p.writeSampleBank(desired.samples,(before.fingerprint^1)>>>0),err=>err.code===RC.STALE);
const after=await restoreComplete(p,validate,before,desired);
assert.deepEqual(after.samples,desired.samples);assert.deepEqual(after.kits,desired.kits);
assert.equal(e.web_ud_smp_length(31),4);
const image=nor.slice();({e,nor,p,validate}=await boot(image));
assert.equal(e.web_ud_smp_length(31),4);
const rebooted=await capture(p,validate);assert.deepEqual(rebooted.kits[0],desired.kits.kits[0]);
// Model a same-version physical reflash. The validated loader clears both
// UDM1 markers and settings sectors before copying the new app/factory bank.
const flashed=nor.slice();flashed.fill(255,0x59000,0x93000);
flashed.set(data,0x71000);
for(const address of [0xD6000,0xD7000,0xFC000,0xFD000])flashed.fill(255,address,address+4096);
({e,nor,p,validate}=await boot(flashed));
assert.equal(e.web_ud_track_ref(0),1);assert.equal(e.web_ud_track_ref(1),1);
const clean=await captureComplete(p,validate);
assert.deepEqual(clean.samples,data);
assert.deepEqual(clean.kits,before.kits);
console.log('PASS: destructive same-version reflash resets saved kit, current performance and restores starter bank');
const replacement=await p.readSampleBank();
const empty=await p.writeSampleBank(encodeSampleBank(emptySamples(),CAP),replacement.fingerprint);
assert.equal(decodeSampleBank(empty.data,CAP).filter(Boolean).length,0);
const erased=nor.slice();({e,nor}=await boot(erased));assert.equal(e.web_ud_smp_length(31),0);
console.log('PASS: SMP4 browser protocol, two groups, 32 pads audible, backup and restore, slot 32 update and empty bank persist across boot');
