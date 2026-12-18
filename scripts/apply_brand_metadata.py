#!/usr/bin/env python3
"""Align page-level MODULOS metadata and social previews without rewriting page markup."""
from __future__ import annotations

from pathlib import Path
from urllib.parse import urlsplit, urlunsplit
import html
import re

PROJECT_ROOT = Path(__file__).resolve().parents[1]
ROOT = PROJECT_ROOT / "src" if (PROJECT_ROOT / "src").is_dir() else PROJECT_ROOT
PAGES = [
    "404.html", "about.html", "admin.html", "blog.html",
    "careers.html", "contact.html", "dashboard.html", "designing.html",
    "development.html", "gaming-support.html", "index.html", "login.html",
    "privacy.html", "social-media-marketing.html", "terms.html",
    "video-editing.html", "work.html", "youtube-production.html",
]
OG_IMAGE = "https://modulos.in/assets/brand/social/modulos-og-image.png"
BRAND_ALT = "MODULOS — An Independent Digital Company"

META_TAG = re.compile(r"<meta\b[^>]*>", re.I)
ATTR = re.compile(r"(?<![\w:-])([\w:-]+)\s*=\s*([\"'])(.*?)\2", re.S)


def get_attr(tag: str, name: str) -> str | None:
    for match in ATTR.finditer(tag):
        if match.group(1).lower() == name.lower():
            return html.unescape(match.group(3))
    return None


def set_attr(tag: str, name: str, value: str) -> str:
    escaped = html.escape(value, quote=True)
    pattern = re.compile(rf"(\s{re.escape(name)}\s*=\s*)([\"'])(.*?)\2", re.I | re.S)
    if pattern.search(tag):
        return pattern.sub(lambda m: f"{m.group(1)}{m.group(2)}{escaped}{m.group(2)}", tag, count=1)
    return tag[:-1] + f' {name}="{escaped}">'


def normalize_brand_words(value: str) -> str:
    """Standardize visible brand text without rewriting URL paths or email names."""
    token_pattern = re.compile(
        r"https?://[^\s\"'<>]+|[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}",
        re.I,
    )
    parts: list[str] = []
    cursor = 0
    for match in token_pattern.finditer(value):
        parts.append(re.sub(r"(?i)\bmodulos\b", "MODULOS", value[cursor:match.start()]))
        token = match.group()
        if "://" in token:
            parsed = urlsplit(token)
            token = urlunsplit((parsed.scheme.lower(), parsed.netloc.lower(), parsed.path, parsed.query, parsed.fragment))
        elif "@" in token:
            local_part, domain = token.rsplit("@", 1)
            token = f"{local_part}@{domain.lower()}"
        parts.append(token)
        cursor = match.end()
    parts.append(re.sub(r"(?i)\bmodulos\b", "MODULOS", value[cursor:]))
    return "".join(parts)


def upsert_meta(head: str, key: str, value: str, *, attr: str = "name", extra: dict[str, str] | None = None) -> str:
    matches = []
    for match in META_TAG.finditer(head):
        if (get_attr(match.group(), attr) or "").lower() == key.lower():
            matches.append(match)
    if matches:
        first = matches[0]
        tag = set_attr(first.group(), "content", value)
        if extra:
            for name, extra_value in extra.items():
                tag = set_attr(tag, name, extra_value)
        head = head[:first.start()] + tag + head[first.end():]
        # Remove duplicate copies of this key, if any.
        duplicate_spans = []
        for match in META_TAG.finditer(head):
            if match.start() == first.start():
                continue
            if (get_attr(match.group(), attr) or "").lower() == key.lower():
                duplicate_spans.append((match.start(), match.end()))
        for start, end in reversed(duplicate_spans):
            head = head[:start] + head[end:]
        return head
    tag = f'<meta {attr}="{html.escape(key, quote=True)}" content="{html.escape(value, quote=True)}">'
    if extra:
        for name, extra_value in extra.items():
            tag = set_attr(tag, name, extra_value)
    return re.sub(r"</head\s*>", tag + "\n</head>", head, count=1, flags=re.I)


def update_page(path: Path) -> bool:
    original = path.read_text(encoding="utf-8")
    text = original
    head_match = re.search(r"<head\b[^>]*>.*?</head\s*>", text, re.I | re.S)
    if not head_match:
        raise ValueError(f"No head section: {path.name}")
    head = head_match.group()

    head = re.sub(
        r"(<title\b[^>]*>)(.*?)(</title\s*>)",
        lambda m: m.group(1) + normalize_brand_words(m.group(2)) + m.group(3),
        head, count=1, flags=re.I | re.S,
    )

    # Normalize the displayed name in existing page descriptions and social copy only.
    def normalize_meta(match: re.Match[str]) -> str:
        tag = match.group()
        key = get_attr(tag, "name") or get_attr(tag, "property") or ""
        if key.lower() in {"description", "og:title", "og:description", "twitter:title", "twitter:description"}:
            content = get_attr(tag, "content")
            if content is not None:
                tag = set_attr(tag, "content", normalize_brand_words(content))
        return tag
    head = META_TAG.sub(normalize_meta, head)

    # Keep JSON-LD brand names aligned with visible metadata while preserving canonical URLs.
    def normalize_jsonld(match: re.Match[str]) -> str:
        opening, body, closing = match.groups()
        if re.search(r"\btype\s*=\s*([\"'])application/ld\+json\1", opening, re.I):
            body = normalize_brand_words(body)
        return opening + body + closing
    head = re.sub(r"(<script\b[^>]*>)(.*?)(</script\s*>)", normalize_jsonld, head, flags=re.I | re.S)

    # One approved share image for the entire site, with complete Open Graph/Twitter fields.
    head = upsert_meta(head, "og:site_name", "MODULOS", attr="property")
    head = upsert_meta(head, "og:image", OG_IMAGE, attr="property")
    head = upsert_meta(head, "og:image:width", "1200", attr="property")
    head = upsert_meta(head, "og:image:height", "630", attr="property")
    head = upsert_meta(head, "og:image:alt", BRAND_ALT, attr="property")
    head = upsert_meta(head, "twitter:card", "summary_large_image")
    head = upsert_meta(head, "twitter:image", OG_IMAGE)
    head = upsert_meta(head, "application-name", "MODULOS")

    og_title_match = next((m for m in META_TAG.finditer(head) if get_attr(m.group(), "property") == "og:title"), None)
    og_desc_match = next((m for m in META_TAG.finditer(head) if get_attr(m.group(), "property") == "og:description"), None)
    title_value = get_attr(og_title_match.group(), "content") if og_title_match else None
    desc_value = get_attr(og_desc_match.group(), "content") if og_desc_match else None
    if title_value:
        head = upsert_meta(head, "twitter:title", title_value)
    if desc_value:
        head = upsert_meta(head, "twitter:description", desc_value)

    text = text[:head_match.start()] + head + text[head_match.end():]
    # Service-page structured data can be placed near the document body rather than in <head>.
    text = re.sub(r"(<script\b[^>]*>)(.*?)(</script\s*>)", normalize_jsonld, text, flags=re.I | re.S)
    if text != original:
        path.write_text(text, encoding="utf-8")
    return text != original


if __name__ == "__main__":
    changed = []
    for name in PAGES:
        path = ROOT / name
        if path.exists() and update_page(path):
            changed.append(name)
    print(f"Updated brand metadata on {len(changed)} page(s): {', '.join(changed)}")
