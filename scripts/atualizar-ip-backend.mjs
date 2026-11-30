#!/usr/bin/env node
/**
 * Troca o IP do backend (EC2) em todos os lugares onde ele está fixo:
 *   apps/{landing,mae,psicologo,rh}/vercel.json  (proxy /api-backend e /api na Vercel)
 *   packages/shared/src/appLinks.js              (fallback usado em localhost)
 *
 * Uso:  npm run ip:backend -- 1.2.3.4
 * Depois: git commit + push na main para a Vercel republicar os 4 projetos.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const novoIp = (process.argv[2] || '').trim();
const ipv4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;

if (!ipv4.test(novoIp)) {
  console.error('Informe um IPv4 válido. Ex.: npm run ip:backend -- 54.12.34.56');
  process.exit(1);
}

const arquivos = [
  'apps/landing/vercel.json',
  'apps/mae/vercel.json',
  'apps/psicologo/vercel.json',
  'apps/rh/vercel.json',
  'packages/shared/src/appLinks.js',
];

// Só troca IPs que aparecem como host do backend (http://<ip>:8080 ou "(<ip>:8080)" em comentário).
const padrao = /(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})(?=:8080)/g;

let total = 0;
for (const rel of arquivos) {
  const arq = path.join(root, rel);
  if (!fs.existsSync(arq)) {
    console.warn(`! não encontrado: ${rel}`);
    continue;
  }
  const antes = fs.readFileSync(arq, 'utf8');
  const antigos = new Set(antes.match(padrao) || []);
  const depois = antes.replace(padrao, novoIp);
  const trocas = (antes.match(padrao) || []).length;
  if (depois !== antes) fs.writeFileSync(arq, depois, 'utf8');
  total += trocas;
  console.log(`${rel}: ${trocas} ocorrência(s) ${[...antigos].join(', ') || '-'} -> ${novoIp}`);
}

console.log(`\nTotal: ${total} substituição(ões).`);
console.log('Próximo passo: git add -A && git commit -m "chore(infra): atualiza IP do backend" && git push');
