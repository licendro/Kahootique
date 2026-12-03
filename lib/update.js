/* Mise à jour depuis GitHub, sans taper de commandes :
   - check() regarde s'il y a des nouveautés sur GitHub ;
   - apply() sauvegarde les données, récupère la nouvelle version (même si package-lock.json a bougé sur le VPS),
     installe les dépendances si besoin, puis redémarre proprement (pm2 relance le serveur tout seul).
   Avec AUTO_MAJ=1 dans le .env, c'est fait automatiquement dès qu'aucune partie n'est en cours. */
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

function run(cmd, args, cwd, timeout = 120000) {
  return new Promise((resolve, reject) => execFile(cmd, args, { cwd, timeout, maxBuffer: 4 * 1024 * 1024 }, (e, out, err) => (
    e ? reject(new Error(String(err || e.message).trim().split('\n').slice(-3).join(' '))) : resolve(String(out).trim()))));
}

function createUpdater({ root, isBusy, beforeRestart, backup }) {
  const isRepo = fs.existsSync(path.join(root, '.git'));
  const underPm2 = process.env.pm_id !== undefined;
  const git = (...a) => run('git', a, root);
  let last = null, running = false, started = null;

  async function current() {
    if (!isRepo) return null;
    const [hash, date, subject] = (await git('log', '-1', '--format=%h%x09%ci%x09%s')).split('\t');
    return { hash, date, subject };
  }
  async function check() {
    if (!isRepo) return (last = { t: Date.now(), error: 'Le dossier n\'est pas un dépôt git' });
    const branch = await git('rev-parse', '--abbrev-ref', 'HEAD');
    await git('fetch', '--quiet', 'origin', branch);
    const behind = parseInt(await git('rev-list', '--count', `HEAD..origin/${branch}`), 10) || 0;
    const commits = behind ? (await git('log', '--format=%h %s', '-n', '15', `HEAD..origin/${branch}`)).split('\n').filter(Boolean) : [];
    return (last = { t: Date.now(), branch, behind, commits });
  }
  async function apply({ force = false } = {}) {
    if (running) throw Object.assign(new Error('Mise à jour déjà en cours'), { status: 409 });
    if (!force && isBusy()) throw Object.assign(new Error('Une partie ou un duel est en cours : réessaie après, ou force la mise à jour'), { status: 409 });
    running = true; started = Date.now();
    try {
      const info = await check();
      if (info.error) throw Object.assign(new Error(info.error), { status: 400 });
      if (!info.behind) { running = false; return { upToDate: true }; }
      try { backup.make('maj'); } catch (e) { console.error('[maj] sauvegarde avant mise à jour impossible :', e.message); }
      const old = await git('rev-parse', 'HEAD');
      await git('reset', '--hard', `origin/${info.branch}`);
      const changed = await git('diff', '--name-only', old, 'HEAD');
      if (/^package(-lock)?\.json$/m.test(changed)) await run('npm', ['install', '--omit=dev', '--no-audit', '--no-fund'], root, 600000);
      console.log(`[maj] ${old.slice(0, 7)} → ${(await git('rev-parse', '--short', 'HEAD'))} (${info.behind} nouveauté(s))`);
      if (!underPm2) { running = false; return { done: true, restartNeeded: true }; }
      setTimeout(() => Promise.resolve(beforeRestart('maj')).finally(() => process.exit(0)), 400);
      return { done: true, restarting: true, commits: info.commits };
    } catch (e) { running = false; throw e; }
  }
  function auto(minutes = 3) {
    if (!isRepo) return console.log('[maj] AUTO_MAJ ignoré : le dossier n\'est pas un dépôt git');
    console.log(`[maj] mise à jour automatique activée (vérification toutes les ${minutes} min)`);
    setInterval(async () => {
      if (running) return;
      try { const i = await check(); if (i.behind && !isBusy()) await apply(); } catch (e) { console.error('[maj auto]', e.message); }
    }, minutes * 60000).unref();
  }
  return { check, apply, auto, current, status: () => ({ isRepo, underPm2, running, started, last }) };
}

module.exports = { createUpdater };
