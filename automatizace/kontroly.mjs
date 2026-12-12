// Node.js 22+ · čte funkce přímo z dodávaného místního dema
import {readFileSync} from "node:fs"
import vm from "node:vm"
import assert from "node:assert/strict"
const source=readFileSync(new URL("Prijem.html",import.meta.url),"utf8")
const engine=source.split("<script>")[1].split("// UI")[0]
const {cases,check,output}=vm.runInNewContext(engine+"\n;({cases,check,output})",{}, {timeout:1000})
const [p1,p2,p3,p4,p5]=cases
assert.deepEqual(Array.from(cases,x=>check(x,x.ai).code),["period","missing","range","ready","unit"])
for(const c of cases) {
 for(const v of [c.ref,c.ai]) {
  for(const action of ["wait","back"]) assert.ok(!("rocniSpotrebaKWh" in output(c,v,action)))
  if(check(c,v).code!=="ready")assert.ok(!("rocniSpotrebaKWh" in output(c,v,"ok")))
 }
}
assert.equal(output(p1,p1.ref,'ok').rocniSpotrebaKWh,15000)
assert.equal(check(p2,["980","kWh","rok"]).code,"missing")
assert.equal(check(p3,p3.ai).annual,15012)
assert.equal(check(p3,p1.ref).code,"amount")
assert.equal(output(p4,["14,4","MWh","rok"],"ok").rocniSpotrebaKWh,14400)
assert.equal(output(p5,p5.ref,"ok").rocniSpotrebaKWh,14400)
for(const v of ["","-2","1.2.3","1e3","0,0001","12 50"])assert.equal(check(p1,[v,"kWh","mesic"]).code,"number")
console.log("OK · 5 zpráv, opravy, kontrola limitu, neplatná čísla, schválení a vrácení.")
