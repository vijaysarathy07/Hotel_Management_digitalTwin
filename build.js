/**
 * Builds all 3 React apps and copies them into server/public
 * so Express can serve them in production.
 */
const { execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');

const ROOT   = __dirname;
const SERVER = path.join(ROOT, 'server');
const PUBLIC = path.join(SERVER, 'public');

function run(cmd, cwd) {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { cwd, stdio: 'inherit' });
}

function copyDir(src, dest) {
  if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true });
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
}

// Clean
if (fs.existsSync(PUBLIC)) fs.rmSync(PUBLIC, { recursive: true });
fs.mkdirSync(PUBLIC);

const apps = [
  { name: 'guest-app', dir: path.join(ROOT, 'client', 'guest-app'), out: 'guest-app' },
  { name: 'kds',       dir: path.join(ROOT, 'client', 'kds'),       out: 'kds'       },
  { name: 'dashboard', dir: path.join(ROOT, 'client', 'dashboard'), out: 'dashboard' },
];

for (const app of apps) {
  console.log(`\n📦  Building ${app.name}...`);
  run('npm run build', app.dir);
  copyDir(path.join(app.dir, 'build'), path.join(PUBLIC, app.out));
  console.log(`✓  ${app.name} → server/public/${app.out}`);
}

console.log('\n✅  All apps built. Run: NODE_ENV=production npm run server\n');
