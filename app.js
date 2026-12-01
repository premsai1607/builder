import('./Backend/index.js').catch((err) => {
  console.error('[Plesk Boot] Failed to start backend:', err);
  process.exit(1);
});
