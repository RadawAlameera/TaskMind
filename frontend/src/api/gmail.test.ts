import test from "node:test"
import assert from "node:assert/strict"
import {importantEmails} from "./gmail.ts"

test("Gmail metadata is ranked without retrieving message bodies",async t=>{
 const get=t.mock.method(globalThis,'fetch',async (url:string)=>{
  const id=url.includes('/messages/first?')?'first':'second'
  if(url.includes('labelIds=INBOX'))return Response.json({messages:[{id:'first'},{id:'second'}]})
  assert.match(url,/format=metadata/)
  return Response.json({id,threadId:id,internalDate:'1700000000000',labelIds:id==='first'?[]:['STARRED','IMPORTANT'],payload:{headers:[{name:'Subject',value:'Sunum'},{name:'From',value:'Test <test@example.org>'}]}})
 })
 const rows=await importantEmails('mock')
 assert.equal(get.mock.callCount(),3)
 assert.equal(rows[0].tier,'critical')
 assert.equal(rows[0].fromEmail,'test@example.org')
 assert.equal(rows[0].suggestedTaskTitle,'Sunum')
 assert.equal(rows[1].tier,'low')
})
test("Empty inbox",async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({}))
 assert.deepEqual(await importantEmails('mock'),[])
})
