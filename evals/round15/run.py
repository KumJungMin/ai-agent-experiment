"""python3 run.py WORK ID ARM REP : one isolated participant conversation for one issue.
ID is <repo dir>-<PR>. ARM is none or the name of a SKILL.md copy in this folder (v05, v08)."""
import json,subprocess,sys,time,os
from pathlib import Path
H=Path(__file__).resolve().parent
HINT={'react':'node ./scripts/jest/jest-cli.js --ci <test file>','ant-design':'npx jest --config .jest.ts --ci <test file>','core':'npx vitest run --project "unit*" <test file>','material-ui':'TEST_SCOPE=node npx vitest run <test file>','query':'cd packages/<package> && npx vitest run <test file>','redux-toolkit':'cd packages/<package> && npx vitest run <test file>'}
def prompt(t,name,arm):
    skill='' if arm=='none' else 'Follow this guide while you work.\n<guide>\n'+(H/f'{arm}.txt').read_text().strip()+'\n</guide>\n\n'
    issues='\n\n'.join(f"<issue>\n# {x['title']}\n\n{x['body'].strip()}\n</issue>" for x in t['issueText'])
    return f"""{skill}You are working on a checkout of {t['repo']} at /w/repo in a container without network access. Dependencies are installed.
Run every command as: docker exec {name} bash -c '<command>' (it starts in /w/repo). For multi-line input such as new files or edit scripts, use the Write tool to create a file in your current directory; the container sees that directory read-only at /in, so you can then run: docker exec {name} bash /in/<file>. No other command is available.
Run tests with: {HINT[t['dir']]}

Resolve the issue below as you would in a pull request to this repository, including tests. Nobody can answer questions. When done, reply with the cause, the change, what you verified and what you did not, in at most 150 words.

{issues}
"""
def sh(*a,**k): return subprocess.run(a,capture_output=True,text=True,**k)
def main():
    W,id,arm,rep=sys.argv[1:5];W=Path(W)
    t=next(c for c in json.loads((W/'tasks.json').read_text()) if f"{c['dir']}-{c['pr']}"==id)
    out=W/'runs'/f'{id}.{arm}.{rep}';out.mkdir(parents=True)
    # a neutral name, so that the participant learns neither the PR number nor the arm
    name='box-'+os.urandom(3).hex()
    cwd=W/'empty'/name;cwd.mkdir(parents=True)
    r=sh('docker','run','-d','--name',name,'-v',f'{cwd}:/in:ro','--network','none','--cpus','2','--memory','4g','edd15:'+id,'sleep','infinity');assert r.returncode==0,r.stderr
    try:
        sh('docker','exec',name,'bash','-c','rm -rf /tmp/* && git init -q && git add -A && git -c user.name=x -c user.email=x@x commit -qm base',check=True)
        p=prompt(t,name,arm);(out/'prompt.txt').write_text(p)
        t0=time.time();timed=False
        cmd=['claude','-p','--model','claude-opus-5-6','--output-format','stream-json','--verbose','--no-session-persistence','--setting-sources','','--strict-mcp-config','--disable-slash-commands','--tools','Bash,Write,Edit','--permission-mode','acceptEdits','--allowedTools',f'Bash(docker exec {name} *)',f'Bash(docker exec -i {name} *)','--max-budget-usd','15']
        with open(out/'events.jsonl','w') as f:
            try: rc=subprocess.run(cmd,input=p,text=True,stdout=f,stderr=open(out/'stderr.txt','w'),cwd=cwd,timeout=2400).returncode
            except subprocess.TimeoutExpired: rc,timed=124,True
        s=time.time()-t0
        sh('docker','exec',name,'git','add','-A')
        (out/'patch.diff').write_text(sh('docker','exec',name,'git','diff','--cached','--binary','HEAD').stdout)
        res=[json.loads(l) for l in open(out/'events.jsonl') if '"type":"result"' in l]
        z=res[-1] if res else {};u=z.get('usage',{})
        m=dict(id=id,arm=arm,rep=rep,rc=rc,timeout=timed,seconds=round(s),turns=z.get('num_turns'),stop=z.get('subtype'),cost=z.get('total_cost_usd'),usage={k:u.get(k) for k in('input_tokens','cache_creation_input_tokens','cache_read_input_tokens','output_tokens')},denials=len(z.get('permission_denials',[])),report=z.get('result'))
        m['newTokens']=sum(m['usage'][k] or 0 for k in('input_tokens','cache_creation_input_tokens','output_tokens'))
        (out/'meta.json').write_text(json.dumps(m,indent=1,ensure_ascii=False));print(id,arm,rep,z.get('subtype'),f"{s:.0f}s",'new',m['newTokens'],'cacheRead',m['usage']['cache_read_input_tokens'],'turns',m['turns'],'denied',m['denials'],flush=True)
    finally: sh('docker','rm','-f',name)
if __name__=='__main__': main()
