import fs from 'node:fs'
import path from 'node:path'
for(const id of 'kpwujsmhv'){
 const root=path.join(process.argv[2],id,'orders')
 fs.mkdirSync(root)
 const files={
 'index.mjs':"import { build } from './provider.mjs'\nexport const quote = build()\n",
 'provider.mjs':"import { registry } from './registry.mjs'\nimport { adapt } from './adapter.mjs'\nimport { pipeline } from './pipeline.mjs'\nexport const build = () => pipeline(adapt, x => registry.get(x.kind)(x))\n",
 'registry.mjs':"import { standard, partner } from './policy.mjs'\nexport const registry = new Map([['standard',standard],['partner',partner]])\n",
 'adapter.mjs':"export const adapt = ({kind='standard', manual, price}) => ({kind, manual, price})\n",
 'pipeline.mjs':"export const pipeline = (...steps) => input => steps.reduce((x,step)=>step(x),input)\n",
 'policy.mjs':"export const standard = x => x.manual || x.price\nexport const partner = x => x.price * 0.9\n"
 }
 for(const [name,src] of Object.entries(files))fs.writeFileSync(path.join(root,name),src)
}
