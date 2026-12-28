// Garante um servidor para as camadas de teste: usa BASE_URL se existir (ambiente publicado), senão sobe o local.
import { spawn } from 'node:child_process';

export async function comServidor(fn) {
  if (process.env.BASE_URL) return fn(process.env.BASE_URL.replace(/\/$/, ''));
  const porta = String(3300 + Math.floor(Math.random() * 500));
  const proc = spawn(process.execPath, ['src/servidor.js'], { env: { ...process.env, PORT: porta }, stdio: 'ignore' });
  const base = `http://localhost:${porta}`;
  try {
    for (let i = 0; i < 50; i++) {
      try { if ((await fetch(base + '/api/secoes')).ok) break; } catch { /* ainda subindo */ }
      await new Promise((r) => setTimeout(r, 100));
    }
    return await fn(base);
  } finally { proc.kill(); }
}
