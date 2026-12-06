"""Browser agents choose actions read-only; every action still uses the visible UI."""
from pathlib import Path
policy=Path(__file__).with_name('policy.mjs').read_text()
policy='\n'.join(line for line in policy.splitlines() if not line.startswith('import ')).replace('export function','function')
POLICY_JS="""async s=>{const {actionAvailability,currentNode,intent,knownSpells,primarySkill}=await import('./src/engine.js');const {SKILLS,TALENTS,rewardInfo,skillLevel}=await import('./src/skills.js');"""+policy+"return choosePolicy(s,1,{rerolls:'free'}); }"

def start_talent(page,talent='mage'):
    page.get_by_role('button',name='새로운 여정',exact=True).click()
    page.locator('.talent-option[data-talent="'+talent+'"]').click()
    page.locator('#start-talent').click()

def deterministic_seed(context,seed=3014):
    context.add_init_script("crypto.getRandomValues = array => {array.fill("+str(seed)+");return array;};")
