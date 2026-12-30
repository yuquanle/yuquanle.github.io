"""Report external publication and profile links without changing the site."""
from __future__ import annotations
import argparse
import json
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).resolve().parents[1]


def collect_urls() -> list[str]:
    profile = json.loads((ROOT / "_data/profile.json").read_bytes())
    papers = json.loads((ROOT / "_data/publications.json").read_bytes())
    urls: set[str] = set()
    for value in profile.values():
        if isinstance(value, str) and urlsplit(value).scheme in {"http", "https"}:
            urls.add(value)
    for paper in papers:
        for key, value in paper.items():
            if (key.endswith("_url") or key == "image_source") and isinstance(value, str):
                if urlsplit(value).scheme in {"http", "https"}:
                    urls.add(value)
    return sorted(urls)


def probe(url: str, timeout: float) -> tuple[str, str]:
    headers = {"User-Agent": "Yuquan-Le-homepage-link-check/1.0"}
    try:
        request = Request(url, headers=headers, method="HEAD")
        with urlopen(request, timeout=timeout) as response:
            return str(response.status), response.headers.get("Content-Type", "")
    except HTTPError as error:
        if error.code not in {403, 405, 429, 500, 501}:
            return str(error.code), error.reason
    except (URLError, TimeoutError, OSError):
        pass
    else:
        first_error = ""
    try:
        headers["Range"] = "bytes=0-1023"
        request = Request(url, headers=headers, method="GET")
        with urlopen(request, timeout=timeout) as response:
            response.read(1)
            return str(response.status), response.headers.get("Content-Type", "")
    except HTTPError as error:
        return str(error.code), error.reason
    except (URLError, TimeoutError, OSError) as error:
        return "ERR", str(error.reason if isinstance(error, URLError) else error)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=ROOT.parent / "checks" / "external-links.txt")
    parser.add_argument("--timeout", type=float, default=15)
    parser.add_argument("--strict", action="store_true")
    args = parser.parse_args()
    rows = []
    failures = 0
    urls = collect_urls()
    def check(url: str) -> tuple[str, str, str]:
        status, detail = probe(url, args.timeout)
        return status, detail.replace("\n", " "), url
    with ThreadPoolExecutor(max_workers=8) as pool:
        rows = list(pool.map(check, urls))
    for status, detail, url in rows:
        if not (status.isdigit() and int(status) < 400):
            failures += 1
    rows.sort(key=lambda row: row[2])
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        "status\tcontent-type-or-error\turl\n"
        + "\n".join("\t".join(row) for row in rows)
        + "\n",
        encoding="utf-8",
    )
    print(f"Checked {len(rows)} unique URLs. {failures} returned an error or were blocked.")
    print(f"Report written to {args.output}")
    return int(args.strict and failures)


if __name__ == "__main__":
    raise SystemExit(main())
