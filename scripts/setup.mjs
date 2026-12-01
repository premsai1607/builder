import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.BUILDPRO_SETUP_RUNNING === '1') {
  process.exit(0);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'Backend');
const frontendDir = path.join(rootDir, 'Frontend');

const nodeBin = process.execPath;
const npmCli = process.env.npm_execpath;

function runNpm(args, cwd) {
  const env = { ...process.env, BUILDPRO_SETUP_RUNNING: '1' };
  if (npmCli && fs.existsSync(npmCli)) {
    execFileSync(nodeBin, [npmCli, ...args], { cwd, env, stdio: 'inherit' });
  } else {
    execFileSync('npm', args, { cwd, env, stdio: 'inherit', shell: true });
  }
}

const prismaDll = path.join(
  backendDir,
  'node_modules',
  '.prisma',
  'client',
  'query_engine-windows.dll.node'
);
const prismaAlreadyGenerated = fs.existsSync(prismaDll);

console.log('[Setup] Installing Backend dependencies...');
// Skip Backend postinstall if Prisma DLL already exists (it may be locked by running IISNode process)
const backendInstallArgs = prismaAlreadyGenerated
  ? ['install', '--ignore-scripts', '--no-audit', '--no-fund']
  : ['install', '--no-audit', '--no-fund'];
runNpm(backendInstallArgs, backendDir);

if (!prismaAlreadyGenerated) {
  console.log('[Setup] Generating Prisma Client...');
  execFileSync(
    nodeBin,
    ['./node_modules/prisma/build/index.js', 'generate', '--schema=./prisma/schema.prisma'],
    { cwd: backendDir, stdio: 'inherit' }
  );
} else {
  try {
    console.log('[Setup] Updating Prisma Client...');
    execFileSync(
      nodeBin,
      ['./node_modules/prisma/build/index.js', 'generate', '--schema=./prisma/schema.prisma'],
      { cwd: backendDir, stdio: 'inherit' }
    );
  } catch {
    console.log('[Setup] Prisma DLL is locked by running app — keeping existing Prisma Client.');
  }
}

console.log('[Setup] Installing Frontend dependencies...');
runNpm(['install', '--include=dev', '--no-audit', '--no-fund'], frontendDir);

console.log('[Setup] Building Frontend production bundle...');
execFileSync(nodeBin, ['./node_modules/vite/bin/vite.js', 'build'], {
  cwd: frontendDir,
  stdio: 'inherit',
});

// Copy Frontend/dist static files (assets, favicon.svg, etc.) to ./ and ./public/ so IIS static file handler serves them directly
const distDir = path.join(frontendDir, 'dist');
const distAssets = path.join(distDir, 'assets');
const rootAssets = path.join(rootDir, 'assets');
const publicAssets = path.join(rootDir, 'public', 'assets');
if (fs.existsSync(distAssets)) {
  fs.rmSync(rootAssets, { recursive: true, force: true });
  fs.cpSync(distAssets, rootAssets, { recursive: true });
  fs.rmSync(publicAssets, { recursive: true, force: true });
  fs.cpSync(distAssets, publicAssets, { recursive: true });
  console.log('[Setup] Synced Frontend/dist/assets -> ./assets and ./public/assets for IIS.');
}
for (const entry of fs.existsSync(distDir) ? fs.readdirSync(distDir) : []) {
  if (entry === 'index.html' || entry === 'assets') continue;
  const srcPath = path.join(distDir, entry);
  if (fs.statSync(srcPath).isFile()) {
    fs.copyFileSync(srcPath, path.join(rootDir, entry));
    fs.mkdirSync(path.join(rootDir, 'public'), { recursive: true });
    fs.copyFileSync(srcPath, path.join(rootDir, 'public', entry));
  }
}

console.log('[Setup] Complete.');
