#!/usr/bin/env python3
"""Prepare a surgical Lumina portal update from a verified local HTML copy."""
import argparse
from pathlib import Path

def update(html: str) -> str:
    replacements = [
        ('https://api.mcsrvstat.us/bedrock/3/${conf.host}:${conf.port}',
         'https://api.mcstatus.io/v2/status/bedrock/${conf.host}:${conf.port}'),
        ('https://api.mcsrvstat.us/3/${conf.host}:${conf.port}',
         'https://api.mcstatus.io/v2/status/java/${conf.host}:${conf.port}'),
        ("const version = data.version || data.protocol?.name || '';",
         "const version = data.version?.name_clean || data.version?.name || '';"),
        ('Launcher herunterladen ↓</a>',
         'Launcher herunterladen ↓</a><a class="btn" href="https://nachtblau-minecraft.bloodyangel0295.chatgpt.site/downloads/Lumina-Android.apk">Android-App 2.0.0 ↓</a>'),
    ]
    for old, new in replacements:
        if html.count(old) != 1:
            raise ValueError(f"Expected exactly one occurrence of {old!r}; inspect the current page first.")
        html = html.replace(old, new, 1)
    return html

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.source.resolve() == args.output.resolve():
        parser.error("Use a separate output file.")
    result = update(args.source.read_text(encoding="utf-8"))
    with args.output.open("x", encoding="utf-8") as out:
        out.write(result)
