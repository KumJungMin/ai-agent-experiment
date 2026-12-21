import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
// Pattern and vocabulary checksum from openai/tiktoken, tiktoken_ext/openai_public.py (MIT).
export function counter(path) {
 const data=fs.readFileSync(path)
 assert.equal(createHash('sha256').update(data).digest('hex'),'446a9538cb6c348e3516120d7c08b09f57c36495e2acfffe59a5bf8b0cfb1a2d')
 const ranks=new Map(data.toString().trim().split('\n').map(line=>{
  const [bytes,n]=line.split(' ')
  return [Buffer.from(bytes,'base64').toString('latin1'),Number(n)]
 }))
 const pattern=/[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?i:'s|'t|'re|'ve|'m|'ll|'d)?|[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]+[\p{Ll}\p{Lm}\p{Lo}\p{M}]*(?i:'s|'t|'re|'ve|'m|'ll|'d)?|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n/]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu
 function count(text) {
  let total=0
  for (const [part] of text.matchAll(pattern)){
   const bytes=Buffer.from(part).toString('latin1')
   if(ranks.has(bytes)){total++;continue}
   const pieces=bytes.split('')
   while(pieces.length>1){
    let min=Infinity, pos=-1
    for(let j=1;j<pieces.length;j++){
     const rank=ranks.get(pieces[j-1]+pieces[j])
     if(rank<min){min=rank;pos=j}
    }
    if(pos<0) break
    pieces.splice(pos-1,2,pieces[pos-1]+pieces[pos])
   }
   total+=pieces.length
  }
  return total
 }
 assert.equal(count('hello world'),2)
 assert.equal(count('お誕生日おめでとう'),8)
 return count
}
