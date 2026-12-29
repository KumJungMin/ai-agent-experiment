import fs from 'node:fs'
import os from 'node:os'
import {spawnSync} from 'node:child_process'
import {here,file} from './common.mjs'
export function withDir(n,lib,f){const d=fs.mkdtempSync(os.tmpdir()+'/edd12-')
 try{fs.writeFileSync(d+'/lib.js',lib);const dep=file(n,'dep.js');if(dep)fs.writeFileSync(d+'/dep.js',dep);return f(d)}finally{fs.rmSync(d,{recursive:true,force:true})}}
export const behaviour=(n,lib)=>withDir(n,lib,d=>{const r=spawnSync(process.execPath,[here+'grade.cjs',d,String(n)],{encoding:'utf8',timeout:20000});try{return JSON.parse(r.stdout.trim().split('\n').at(-1))}catch{return null}})
// Same execution as the participants' `run`: CommonJS on stdin, host time zone.
export const testPasses=(n,lib,tests)=>withDir(n,lib,d=>spawnSync(process.execPath,['-'],{cwd:d,input:tests,encoding:'utf8',timeout:8000}).status===0)
