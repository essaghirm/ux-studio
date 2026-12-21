import {start,openLauncher} from './studio.mjs'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
const root=fs.realpathSync(os.tmpdir())
const dir=fs.mkdtempSync(path.join(root,'site-studio-'))
const file=path.join(dir,'gallery.html')
fs.copyFileSync(new URL('../assets/example/index.html',import.meta.url),file)
const {origin,launch,close}=await start(file,{singlePage:true,dataRoot:path.join(dir,'private')})
console.log('Site Studio demo · '+origin+'\nOpen local file  '+launch+'\nEditable sample: '+file+'\nPress Ctrl-C to stop.')
if(!process.argv.includes('--no-open'))openLauncher(launch)
for(const sig of ['SIGTERM','SIGINT'])process.once(sig,()=>{close();process.exit(0)})
