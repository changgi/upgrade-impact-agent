#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""verify_doc_sync.py — 문서에 적은 수치가 reports/benchmark.json 실측과 같은지 대조한다.

    python3 scripts/verify_doc_sync.py --gate     # 어긋남이 있으면 종료코드 1
    python3 scripts/verify_doc_sync.py --json out.json

검사:
  1) BENCHMARK_REPORT.md 의 비교표 행 · 회차별 표 · 학습 표가 benchmark.json 과 글자까지 같다
  2) README.md · docs/PRODUCT.md 의 핵심 수치(F1·정밀도·재현율·시나리오·정답 수)가 같다
  3) 코드·레시피에 적은 시나리오 수·테스트 수가 실제 파일과 맞는다
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def p3(x: float) -> str:
    return f"{x:.3f}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--gate", action="store_true")
    ap.add_argument("--json", default="")
    args = ap.parse_args()

    b = json.loads((ROOT / "reports" / "benchmark.json").read_text(encoding="utf-8"))
    report = (ROOT / "BENCHMARK_REPORT.md").read_text(encoding="utf-8")
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    product = (ROOT / "docs" / "PRODUCT.md").read_text(encoding="utf-8")
    sysd = b["systems"]
    base, a0, a1 = sysd["baseline"], sysd["agentBase"], sysd["agentLearned"]

    checks: list[tuple[str, bool, str]] = []

    def has(text: str, needle: str, where: str) -> None:
        checks.append((f"{where} — {needle!r}", needle in text, "" if needle in text else "찾지 못함"))

    # 1) BENCHMARK_REPORT.md 비교표 행 (정확한 문자열)
    row_base = f"| 단순 Baseline (체인지로그 이름 매칭) | {p3(base['precision'])} | {p3(base['recall'])} | {p3(base['f1'])} | {base['tp']} | {base['fp']} | {base['fn']} | {base['falseAlarmRate']*100:.1f}% | {base['latencyMs']['median']:.2f} | {base['latencyMs']['p95']:.2f} |"
    row_a0 = f"| 에이전트 · 기본 규칙 | {p3(a0['precision'])} | {p3(a0['recall'])} | {p3(a0['f1'])} | {a0['tp']} | {a0['fp']} | {a0['fn']} | {a0['falseAlarmRate']*100:.1f}% | {a0['latencyMs']['median']:.2f} | {a0['latencyMs']['p95']:.2f} |"
    row_a1 = f"| **에이전트 · 학습 규칙 후** | **{p3(a1['precision'])}** | **{p3(a1['recall'])}** | **{p3(a1['f1'])}** | **{a1['tp']}** | **{a1['fp']}** | **{a1['fn']}** | **{a1['falseAlarmRate']*100:.1f}%** | **{a1['latencyMs']['median']:.2f}** | **{a1['latencyMs']['p95']:.2f}** |"
    for row in (row_base, row_a0, row_a1):
        has(report, row, "BENCHMARK_REPORT 표")

    # 2) 회차별 표
    for i, r in enumerate(a1["perRun"], 1):
        has(report, f"| {i} | {p3(r['precision'])} | {p3(r['recall'])} | {p3(r['f1'])} | {r['tp']} | {r['fp']} | {r['fn']} | {r['meanLatencyMs']:.3f} |", "BENCHMARK_REPORT 회차별")

    # 3) 학습 표
    for e in b["learning"]["episodes"]:
        v = e["validation"]
        if e["accepted"]:
            status = "활성화"
            fp_txt = f"오탐 {v['fpBefore']} → {v['fpAfter']} (−{v['fpReduced']}) · 미탐 {v['misses']}"
        else:
            status = "**차단**"
            fp_txt = f"오탐 {v['fpBefore']} → {v['fpAfter']} (변화 없음) · **미탐 {v['misses']}**"
        has(report, f"| {e['scenarioId']} | {e['callId']} |", "BENCHMARK_REPORT 학습 표")
        has(report, f"| {status} |", "BENCHMARK_REPORT 학습 판정")
        has(report, fp_txt, "BENCHMARK_REPORT 회귀시험 수치")

    # 4) 코퍼스 수
    c = b["corpus"]
    has(report, f"**시나리오 {c['scenarios']}개 · 정답 깨짐 {c['mustFlag']}건 · 호출부 {c['calls']}건 · 조용히 통과 {c['quietCalls']}건 · 판단 갈림 {c['grayAlerts']}건**", "BENCHMARK_REPORT 코퍼스")
    has(report, f"7회 × {c['scenarios']}건", "BENCHMARK_REPORT 반복")
    # 5) README · PRODUCT 핵심 수치
    for doc, name in ((readme, "README"), (product, "PRODUCT")):
        must = [p3(a1["f1"]), p3(a1["precision"]), p3(a1["recall"]), p3(base["f1"]), p3(base["precision"]), p3(base["recall"]), p3(a0["f1"]), p3(a0["precision"]), p3(a0["recall"])]
        for m in must:
            has(doc, m, name)
        for n in (f"{c['scenarios']}개", f"{c['mustFlag']}건", f"{b['repeat']}회"):
            has(doc, n, name)

    # 6) 코드·레시피 정합 — 시나리오 수·테스트 이름
    recipe = json.loads((ROOT / ".claude" / "skills" / "verify" / "verify.recipe.json").read_text(encoding="utf-8"))
    scen_js = (ROOT / "data" / "scenarios.js").read_text(encoding="utf-8")
    n_scen = len(re.findall(r'^\s{4}"id": "U\d+",', scen_js, re.M))
    checks.append(("scenarios.js 시나리오 수 == benchmark.corpus.scenarios", n_scen == c["scenarios"], f"{n_scen} vs {c['scenarios']}"))
    names = [x["name"] for x in recipe["checks"]]
    for need in ("unit-tests", "benchmark-gate", "doc-sync", "index-200", "health-ok"):
        checks.append((f"verify.recipe checks 에 {need}", need in names, ",".join(names)))
    checks.append(("레시피 budgets 에 ready_ms", any(k.endswith("_ms") for k in recipe["budgets"]), json.dumps(recipe["budgets"])))
    # 시험 수 · E2E 수 대조
    ut = next((x for x in recipe["checks"] if x["name"] == "unit-tests"), None)
    if ut:
        mm = re.search(r"pass (\d+)", ut["expect"]["contains"])
        if mm:
            has(report, f"단위 시험 ({mm.group(1)}개)", "BENCHMARK_REPORT 단위 시험")
            checks.append(("recipe unit-tests pass 수 == BENCHMARK_REPORT 표기", f"단위 시험 ({mm.group(1)}개)" in report, mm.group(1)))
    e2e_json = ROOT / "docs" / "screenshots" / "e2e-results.json"
    if e2e_json.exists():
        e2e = json.loads(e2e_json.read_text(encoding="utf-8"))
        checks.append(("E2E 결과 total == BENCHMARK_REPORT E2E 표기", f"화면 E2E (Chromium, {e2e['total']}개 검사)" in report, f"{e2e['total']} / {e2e['passed']}"))

    failed = [x for x in checks if not x[1]]
    for name, ok, detail in checks:
        if not ok:
            print(f"FAIL  {name} {detail}")
    print(f"문서-수치 대조: {len(checks) - len(failed)}/{len(checks)} 통과 · 어긋남 {len(failed)}")
    if args.json:
        Path(args.json).write_text(json.dumps({"total": len(checks), "failed": len(failed), "failures": [x[0] for x in failed]}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if args.gate and failed:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
