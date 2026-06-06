"""
Local tag extraction — no external API required.

Derives candidate tags from article structure: title, headings, proper nouns,
code spans, and technical identifiers, then ranks them with tag_selector.
"""

import re

from services.tag_selector import (
    GENERIC_TAGS,
    MAX_TAGS,
    STOPWORDS,
    _extract_headings,
    _extract_proper_nouns,
    _extract_title,
    select_distinctive_tags,
)

LOCAL_MODEL = "local-extractor"

HEADING_PREFIX = re.compile(
    r"^(?:"
    r"configuring|setting up|setup|how to|introduction to|overview of|"
    r"using|working with|troubleshooting|resolving|fixing|deploying|"
    r"installing|managing|understanding|getting started with|"
    r"implementing|enabling|disabling|migrating|upgrading|integrating"
    r")\s+",
    re.IGNORECASE,
)

SEGMENT_SPLIT = re.compile(r"\s+(?:on|for|with|in|using|via|through|from|into)\s+", re.IGNORECASE)

GENERIC_PHRASE_WORDS = GENERIC_TAGS | STOPWORDS | {
    "the", "and", "or", "your", "this", "that", "these", "those",
}

GENERIC_TAG_PREFIXES = {
    "configuring", "setting", "setup", "installing", "install", "using",
    "working", "troubleshooting", "resolving", "fixing", "deploying",
    "managing", "understanding", "getting", "implementing", "enabling",
    "disabling", "migrating", "upgrading", "integrating", "introduction",
    "overview", "how", "howto",
}


def _normalize_tag(raw: str) -> str:
    tag = raw.strip().lower()
    tag = re.sub(r"\s+", "-", tag)
    tag = re.sub(r"[^a-z0-9-]", "", tag)
    tag = re.sub(r"-+", "-", tag).strip("-")
    return tag


def _words_to_tag(words: list[str], max_words: int = 3) -> str | None:
    filtered = [
        w for w in words
        if w not in GENERIC_PHRASE_WORDS and len(w) > 1 and not w.isdigit()
    ]
    if not filtered:
        return None
    tag = _normalize_tag("-".join(filtered[:max_words]))
    if not tag or tag in GENERIC_TAGS:
        return None
    first = tag.split("-")[0]
    if first in GENERIC_TAG_PREFIXES:
        return None
    if len(tag.split("-")) > max_words:
        return None
    return tag


def _phrase_to_tags(phrase: str) -> list[str]:
    cleaned = HEADING_PREFIX.sub("", phrase.strip())
    if not cleaned:
        return []

    candidates: list[str] = []
    segments = SEGMENT_SPLIT.split(cleaned)

    for segment in segments:
        segment = HEADING_PREFIX.sub("", segment.strip())
        words = re.findall(r"[a-z0-9]+", segment.lower())
        if not words:
            continue

        full = _words_to_tag(words)
        if full:
            candidates.append(full)

        if len(words) >= 3:
            tail = _words_to_tag(words[-3:])
            if tail:
                candidates.append(tail)

        if len(words) >= 2:
            pair = _words_to_tag(words[-2:])
            if pair:
                candidates.append(pair)

    return candidates


def _extract_backtick_terms(article: str) -> list[str]:
    terms: list[str] = []
    for match in re.finditer(r"`([^`\n]{2,60})`", article):
        raw = match.group(1).strip()
        words = re.findall(r"[a-z0-9]+", raw.lower())
        tag = _words_to_tag(words)
        if tag:
            terms.append(tag)
    return terms


def _extract_identifiers(article: str) -> list[str]:
    tags: list[str] = []

    for cve in re.findall(r"CVE-\d{4}-\d+", article, re.IGNORECASE):
        tags.append(_normalize_tag(cve))

    for product, version in re.findall(
        r"\b(OpenShift|RHEL|Kubernetes|Ansible|Linux)\s+(\d+(?:\.\d+)+)\b",
        article,
        re.IGNORECASE,
    ):
        tag = _normalize_tag(f"{product}-{version.replace('.', '-')}")
        if tag:
            tags.append(tag)

    for command in re.findall(r"\b(oc|kubectl|rpm|dnf|yum)\s+[a-z][a-z0-9-]*(?:\s+[a-z][a-z0-9-]*){0,2}", article, re.IGNORECASE):
        words = re.findall(r"[a-z0-9]+", command.lower())
        tag = _words_to_tag(words)
        if tag:
            tags.append(tag)

    return tags


def _extract_proper_noun_phrases(article: str) -> list[str]:
    tags: list[str] = []
    pattern = re.compile(r"\b([A-Z][a-zA-Z0-9]*(?:[-_][A-Za-z0-9]+)*(?:\s+[A-Z][a-zA-Z0-9]*(?:[-_][A-Za-z0-9]+)*){0,2})\b")

    for match in pattern.finditer(article):
        phrase = match.group(1)
        words = re.findall(r"[a-z0-9]+", phrase.lower())
        tag = _words_to_tag(words)
        if tag and len(tag.split("-")) >= 2:
            tags.append(tag)

    return tags


def _extract_noun_pairs(proper_nouns: set[str], article: str) -> list[str]:
    """Build product-feature pairs when both terms appear close together."""
    tags: list[str] = []
    noun_list = sorted(proper_nouns, key=len, reverse=True)[:12]

    for i, a in enumerate(noun_list):
        for b in noun_list[i + 1:]:
            if a == b:
                continue
            pattern = re.compile(rf"\b{re.escape(a)}\b.{{0,40}}\b{re.escape(b)}\b", re.IGNORECASE)
            reverse = re.compile(rf"\b{re.escape(b)}\b.{{0,40}}\b{re.escape(a)}\b", re.IGNORECASE)
            if pattern.search(article) or reverse.search(article):
                tag = _words_to_tag([a, b])
                if tag:
                    tags.append(tag)

    return tags


def generate_tags_local(article: str) -> tuple[list[str], str, list[str]]:
    title = _extract_title(article)
    headings = _extract_headings(article)
    proper_nouns = _extract_proper_nouns(article)

    candidates: list[str] = []

    if title:
        candidates.extend(_phrase_to_tags(title))

    for heading in headings:
        if heading != title:
            candidates.extend(_phrase_to_tags(heading))

    candidates.extend(_extract_backtick_terms(article))
    candidates.extend(_extract_identifiers(article))
    candidates.extend(_extract_proper_noun_phrases(article))
    candidates.extend(_extract_noun_pairs(proper_nouns, article))

    tags, warnings = select_distinctive_tags(candidates, article, max_tags=MAX_TAGS)

    info = "Tags generated locally using article structure (no external API)."
    if not tags:
        warnings = [info, "Could not extract distinctive tags automatically — add tags manually."]
    else:
        warnings = [info, *warnings]

    return tags, LOCAL_MODEL, warnings
