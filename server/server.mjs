#!/usr/bin/env node
// 업그레이드 지킴이 — 로컬 서버 (의존성 0)
// 정적 웹 화면 + HITL API: /api/health · /api/scenarios · /api/analyze · /api/compare · /api/decide · /api/rules · /api/reset
// 상태(학습된 규칙 · 승인/거절 기록)는 .state/rules.json 에만 쓴다.

import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, dirname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENARIOS, LEARNING_EPISODES } from '../data/scenarios.js';
import { analyzeUpgrade, VERSION } from '../engine/triage.js';
import { baselineAnalyze } from '../engine/baseline.js';
import { buildRuleCandidate, validateCandidate, learnFromEpisodes } from '../engine/policy.js';
import { evaluate, predictionsFromResult, predictionsFromBaseline } from '../engine/evaluate.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 8787);
const STATE_DIR = join(ROOT, '.state');
const STATE_FILE = join(STATE_DIR, 'rules.json');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
};

function seedState() {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  const blocked = learned.log.filter((l) => l.rule && !l.accepted).map((l) => l.rule);
  return { active: learned.activeRules, blocked, decisions: [] };
}

let state = null;
async function loadState() {
  try {
    if (existsSync(STATE_FILE)) {
      state = JSON.parse(await readFile(STATE_FILE, 'utf8'));
      if (!state.active || !state.blocked) state = seedState();
    } else state = seedState();
  } catch { state = seedState(); }
}
async function saveState() {
  await mkdir(STATE_DIR, { recursive: true });
  await writeFile(STATE_FILE, JSON.stringify(state, null, 2) + '\n');
}

function send(res, code, body, type = 'application/json; charset=utf-8') {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(data);
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 1_000_000) throw new Error('body too large');
    chunks.push(c);
  }
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function scenarioInput(body) {
  if (body.scenarioId) {
    const sc = SCENARIOS.find((s) => s.id === body.scenarioId);
    if (!sc) throw Object.assign(new Error('시나리오를 찾지 못함'), { code: 404 });
    return sc;
  }
  if (body.upgrade && Array.isArray(body.calls)) {
    return { id: 'adhoc', title: body.title || '직접 입력', repo: body.repo || '', upgrade: body.upgrade, calls: body.calls, mustFlag: [] };
  }
  throw Object.assign(new Error('scenarioId 또는 upgrade+calls 가 필요합니다'), { code: 400 });
}

async function handleApi(req, res, url) {
  const path = url.pathname;
  if (req.method === 'GET' && path === '/api/health') {
    return send(res, 200, { ok: true, service: 'upgrade-impact-agent', version: VERSION, scenarios: SCENARIOS.length, activeRules: state.active.length });
  }
  if (req.method === 'GET' && path === '/api/scenarios') {
    return send(res, 200, {
      count: SCENARIOS.length,
      scenarios: SCENARIOS.map((s) => ({
        id: s.id, title: s.title, category: s.category, repo: s.repo,
        upgrade: s.upgrade, calls: s.calls, mustFlag: s.mustFlag,
      })),
    });
  }
  if (req.method === 'GET' && path === '/api/rules') {
    return send(res, 200, { active: state.active, blocked: state.blocked, decisions: state.decisions });
  }
  if (req.method === 'GET' && path === '/api/benchmark') {
    try {
      const raw = await readFile(join(ROOT, 'reports', 'benchmark.json'), 'utf8');
      return send(res, 200, raw, 'application/json; charset=utf-8');
    } catch { return send(res, 404, { error: 'reports/benchmark.json 없음 — npm run bench 먼저' }); }
  }
  if (req.method === 'POST' && path === '/api/analyze') {
    const body = await readBody(req);
    const input = scenarioInput(body);
    const result = analyzeUpgrade({ ...input, id: input.id || 'adhoc' }, { rules: state.active });
    return send(res, 200, result);
  }
  if (req.method === 'POST' && path === '/api/compare') {
    const body = await readBody(req);
    const input = scenarioInput(body);
    const result = analyzeUpgrade({ ...input, id: input.id || 'adhoc' }, { rules: state.active });
    const base = baselineAnalyze(input);
    const truth = input.mustFlag || [];
    return send(res, 200, {
      scenarioId: input.id,
      agent: { ...result, score: evaluate(predictionsFromResult(result), truth) },
      baseline: { ...base, score: evaluate(predictionsFromBaseline(base), truth) },
    });
  }
  if (req.method === 'POST' && path === '/api/decide') {
    const body = await readBody(req);
    const input = scenarioInput(body);
    const result = analyzeUpgrade({ ...input, id: input.id || 'adhoc' }, { rules: state.active });
    const finding = result.findings.find((f) => f.id === body.findingId);
    if (!finding) return send(res, 404, { error: '알림을 찾지 못함(이미 규칙으로 조용해졌을 수 있음)', findingId: body.findingId || null });
    const decision = body.decision === 'reject' ? 'reject' : 'approve';
    if (decision === 'approve') {
      state.decisions.push({
        scenarioId: input.id, findingId: finding.id, callId: finding.callId, reasonType: finding.reasonType,
        title: finding.title, decision: 'approve', at: new Date().toISOString(),
      });
      await saveState();
      return send(res, 200, { ok: true, decision: 'approve', findingId: finding.id, message: '패치 타당 확인 — 최소 패치를 적용 목록에 담았습니다(자동 수정 없음)' });
    }
    const existing = [...state.active, ...state.blocked];
    const candidate = buildRuleCandidate(finding, body.reasonCode, body.reasonText, input.id, existing);
    const validation = validateCandidate(candidate, SCENARIOS, state.active);
    candidate.validation = validation;
    candidate.status = validation.passed ? 'active' : 'blocked';
    state.decisions.push({
      scenarioId: input.id, findingId: finding.id, callId: finding.callId, reasonType: finding.reasonType,
      title: finding.title, decision: 'reject', reasonCode: candidate.reasonCode, reasonText: candidate.reasonText,
      ruleId: candidate.id, accepted: validation.passed, at: new Date().toISOString(),
    });
    if (validation.passed) state.active.push(candidate); else state.blocked.push(candidate);
    await saveState();
    return send(res, 200, {
      ok: true, decision: 'reject', findingId: finding.id,
      message: validation.passed ? `규칙 ${candidate.id} 활성화 — ${validation.reason}` : `규칙 ${candidate.id} 차단 — ${validation.reason}`,
      rule: candidate, validation,
    });
  }
  if (req.method === 'POST' && path === '/api/reset') {
    state = seedState();
    await saveState();
    return send(res, 200, { ok: true, message: '학습 초기 상태로 되돌림', activeRules: state.active.length, blocked: state.blocked.length });
  }
  return send(res, 404, { error: '알 수 없는 API', path });
}

async function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const file = normalize(join(ROOT, rel));
  if (!file.startsWith(ROOT + sep)) return send(res, 403, 'forbidden', 'text/plain; charset=utf-8');
  try {
    const data = await readFile(file);
    return send(res, 200, data, MIME[extname(file).toLowerCase()] || 'application/octet-stream');
  } catch {
    return send(res, 404, 'not found', 'text/plain; charset=utf-8');
  }
}

export function createServer() {
  return http.createServer(async (req, res) => {  // nextsast:ignore ULTRA-TLS-002 — 127.0.0.1 로컬 전용 HTTP 서버(기본 HOST=127.0.0.1)
    try {
      const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
      if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'method not allowed', 'text/plain; charset=utf-8');
      return await serveStatic(req, res, url);
    } catch (err) {
      return send(res, err.code || 500, { error: String(err.message || err) });
    }
  });
}

if (process.argv[1] && process.argv[1].endsWith('server.mjs')) {
  await loadState();
  const server = createServer();
  server.listen(PORT, HOST, () => {
    console.log(`upgrade-impact-agent listening on http://${HOST}:${PORT} (scenarios ${SCENARIOS.length}, active rules ${state.active.length})`);
  });
}
