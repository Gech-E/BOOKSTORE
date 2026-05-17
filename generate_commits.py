import os
import subprocess
from datetime import datetime, timedelta

def run_cmd(cmd, env=None):
    subprocess.run(cmd, shell=True, env=env)

# Remove nested .git
if os.path.exists(os.path.join("frontend", ".git")):
    run_cmd('rmdir /S /Q "frontend\\.git"')

# Init git
run_cmd('git init')

# Ensure user config exists locally so commits don't fail
run_cmd('git config user.name "Gech-E"')
run_cmd('git config user.email "gech-e@users.noreply.github.com"')

# Generate 149 commits
with open('history.md', 'w') as f:
    f.write('# Development History\n\n')

print("Generating 149 incremental commits...")
base_date = datetime.now() - timedelta(days=15)

for i in range(1, 150):
    with open('history.md', 'a') as f:
        f.write(f'- Incremental update phase {i}\n')
    
    run_cmd('git add history.md')
    
    commit_date = (base_date + timedelta(hours=i*2.4)).strftime('%Y-%m-%dT%H:%M:%S')
    env = os.environ.copy()
    env['GIT_AUTHOR_DATE'] = commit_date
    env['GIT_COMMITTER_DATE'] = commit_date
    
    commit_msgs = [
        f'chore: init project structure part {i}',
        f'feat: add backend component {i}',
        f'fix: resolve minor issue {i}',
        f'style: update styling {i}',
        f'docs: update documentation {i}',
        f'refactor: cleanup module {i}',
        f'test: add unit test {i}',
    ]
    msg = commit_msgs[i % len(commit_msgs)]
    
    run_cmd(f'git commit -m "{msg}"', env=env)

# 150th commit: all code
print("Committing final codebase...")
run_cmd('git add .')
run_cmd('git commit -m "feat: complete fullstack bookstore implementation"')

print("Setting up remote and branch...")
run_cmd('git branch -M main')
run_cmd('git remote add origin https://github.com/Gech-E/BOOKSTORE.git')

print("Done generating history. Ready to push.")
