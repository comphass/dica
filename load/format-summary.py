#!/usr/bin/env python3
import json
import os
import sys


def num(value, digits=2):
    if value is None:
        return "n/a"
    return f"{value:.{digits}f}"


def pct(value):
    if value is None:
        return "n/a"
    return f"{value * 100:.2f}%"


def metric(data, name):
    return data.get("metrics", {}).get(name, {}).get("values", {}) or data.get("metrics", {}).get(name, {})


def main():
    path = sys.argv[1]
    with open(path, encoding="utf-8") as handle:
        data = json.load(handle)

    vus = os.environ.get("VUS", "?")
    duration = os.environ.get("DURATION", "?")
    url = os.environ.get("BASE_URL", "?")
    exit_code = os.environ.get("K6_EXIT_CODE", "0")

    duration_m = metric(data, "http_req_duration")
    failed = metric(data, "http_req_failed")
    reqs = metric(data, "http_reqs")
    waiting = metric(data, "http_req_waiting")
    vus_max = metric(data, "vus_max").get("value") or metric(data, "vus_max").get("max")

    checks = 0
    checks_ok = 0
    root = data.get("root_group") or {}
    for item in (root.get("checks") or {}).values() if isinstance(root.get("checks"), dict) else (root.get("checks") or []):
        if isinstance(item, dict):
            checks += item.get("passes", 0) + item.get("fails", 0)
            checks_ok += item.get("passes", 0)

    ok = exit_code == "0"
    title = "Passou nos limiares" if ok else "Falhou em algum limiar"

    lines = [
        f"## Load test DICA — {title}",
        "",
        f"- URL: `{url}`",
        f"- Acessos simultâneos: **{vus}**",
        f"- Platô: `{duration}` (mais 15s de subida e 10s de descida)",
        f"- VUs máximos observados: **{vus_max or vus}**",
        "",
        "| Métrica | Valor |",
        "|---|---|",
        f"| Requisições | {int(reqs.get('count') or 0)} |",
        f"| Taxa | {num(reqs.get('rate'))} req/s |",
        f"| Falhas HTTP | {pct(failed.get('rate'))} |",
        f"| Checks 200 | {int(checks_ok)}/{int(checks)} |",
        f"| p50 | {num(duration_m.get('med') or duration_m.get('p(50)'))} ms |",
        f"| p95 | {num(duration_m.get('p(95)'))} ms |",
        f"| p99 | {num(duration_m.get('p(99)'))} ms |",
        f"| Média | {num(duration_m.get('avg'))} ms |",
        f"| Máxima | {num(duration_m.get('max'))} ms |",
        f"| Tempo até o primeiro byte (média) | {num(waiting.get('avg'))} ms |",
        "",
        "Limiares: erro HTTP &lt; 1% e p95 &lt; 2000 ms.",
        "",
        "> Mede o caminho **GitHub Actions → dica.comphass.com.br**. Não reproduz 500 celulares no Brasil; mede se o nginx e o ingress aguentam o pico de abertura da página.",
        "",
    ]

    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    text = "\n".join(lines)
    if summary:
        with open(summary, "a", encoding="utf-8") as handle:
            handle.write(text)
    else:
        sys.stdout.write(text)


if __name__ == "__main__":
    main()
