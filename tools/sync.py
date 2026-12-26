# -*- coding: utf-8 -*-
"""把 boss/ 同步到 podcast-collection 的 site/admin/boss/ 並推上去，那邊的 site.yml 會自動部署到 fiveminute.today/admin/boss/
平常不用跑：推上 main 由 .github/workflows/sync.yml 自動同步，這支是 Actions 出問題時的手動備援
podcast-collection 的工作副本放在 .sync/podcast-collection（不進 git），用這台電腦的 GitHub 登入推"""
import os, shutil, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PC = os.path.join(ROOT, '.sync', 'podcast-collection')
SRC, DST = os.path.join(ROOT, 'boss'), os.path.join(PC, 'site', 'admin', 'boss')
def git(*a, cwd=PC, check=True):
    return subprocess.run(['git', *a], cwd=cwd, check=check, capture_output=True, text=True, encoding='utf-8')
def main():
    if not os.path.isdir(os.path.join(PC, '.git')):
        os.makedirs(os.path.dirname(PC), exist_ok=True)
        subprocess.run(['git', 'clone', '-q', '--depth', '50', 'https://github.com/Shawn0604/podcast-collection.git', PC], check=True)
    git('fetch', '-q', 'origin', 'main'); git('reset', '-q', '--hard', 'origin/main')
    shutil.rmtree(DST, ignore_errors=True); shutil.copytree(SRC, DST)
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'stamp.py'), DST], check=True)  # 小檔加版本號
    sha = git('rev-parse', '--short', 'HEAD', cwd=ROOT).stdout.strip()
    msg = git('log', '-1', '--format=%s', cwd=ROOT).stdout.strip()
    git('add', '-A', 'site/admin/boss')
    if git('diff', '--cached', '--quiet', check=False).returncode == 0:
        print('後台 App：podcast-collection 已經是最新，不用同步'); return
    git('-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', '後台 App：同步自 Integration ' + sha, '-m', msg)
    for _ in range(3):
        if git('-c', 'core.hooksPath=/dev/null', 'push', '-q', 'origin', 'HEAD:main', check=False).returncode == 0:
            print('後台 App：已同步到 podcast-collection，部署約 3 分鐘'); return
        git('pull', '-q', '--rebase', 'origin', 'main')
    sys.exit('後台 App：同步推不上 podcast-collection')
main()
