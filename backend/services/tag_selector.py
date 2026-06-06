import re
from collections import Counter

MAX_TAGS = 4
MAX_WORDS_PER_TAG = 3

STOPWORDS = {
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with",
    "by", "from", "as", "is", "was", "are", "were", "be", "been", "being", "have", "has",
    "had", "do", "does", "did", "will", "would", "could", "should", "may", "might", "must",
    "shall", "can", "need", "this", "that", "these", "those", "it", "its", "they", "them",
    "their", "we", "you", "your", "our", "not", "no", "if", "when", "where", "how", "what",
    "which", "who", "whom", "why", "all", "each", "every", "both", "few", "more", "most",
    "other", "some", "such", "than", "too", "very", "just", "also", "into", "through",
    "during", "before", "after", "above", "below", "between", "under", "again", "then",
    "once", "here", "there", "about", "over", "out", "up", "down", "off", "only", "same",
    "so", "any", "both", "own", "used", "using", "use", "make", "made", "get", "set",
}

GENERIC_TAGS = {
    "article", "documentation", "guide", "overview", "introduction", "summary", "abstract",
    "configuration", "configure", "setup", "install", "installation", "troubleshooting",
    "issue", "issues", "problem", "problems", "solution", "solutions", "fix", "fixes",
    "error", "errors", "warning", "warnings", "how-to", "howto", "tutorial", "walkthrough",
    "management", "service", "services", "system", "systems", "server", "servers",
    "linux", "network", "networking", "security", "information", "details", "steps",
    "process", "procedure", "getting-started", "best-practices", "faq", "reference",
    "update", "updates", "upgrade", "upgrades", "support", "help", "product", "products",
    "feature", "features", "user", "users", "admin", "administrator", "administration",
    "cluster", "clusters", "deployment", "deploy", "deployments", "resource", "resources",
    "api", "web", "application", "applications", "app", "apps", "data", "file", "files",
    "access", "account", "accounts", "policy", "policies", "setting", "settings",
    "example", "examples", "note", "notes", "tip", "tips", "important", "content",
    "knowledge-base", "kb", "internal", "general", "basic", "advanced", "common",
    "default", "manual", "readme", "doc", "docs",
}


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def _word_frequencies(article: str) -> Counter[str]:
    tokens = [t for t in _tokenize(article) if t not in STOPWORDS and len(t) > 2]
    return Counter(tokens)


def _extract_headings(article: str) -> list[str]:
    headings: list[str] = []
    for line in article.splitlines():
        stripped = line.strip()
        if stripped.startswith("#"):
            heading = re.sub(r"^#+\s*", "", stripped)
            headings.append(heading.lower())
    return headings


def _extract_title(article: str) -> str:
    for line in article.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        if stripped.startswith("#"):
            return re.sub(r"^#+\s*", "", stripped).lower()
        return stripped.lower()
    return ""


def _extract_proper_nouns(article: str) -> set[str]:
    """Tokens that appear capitalized in the source — likely product or feature names."""
    nouns: set[str] = set()
    for match in re.finditer(r"\b[A-Z][a-zA-Z0-9]*(?:[-_][A-Za-z0-9]+)*\b", article):
        token = match.group(0).lower()
        if token not in STOPWORDS and len(token) > 2:
            nouns.add(token)
            for part in re.split(r"[-_]", token):
                if len(part) > 2:
                    nouns.add(part)
    return nouns


def _is_frequency_only_tag(
    tag: str,
    frequencies: Counter[str],
    headings: list[str],
    title: str,
) -> bool:
    """
    Reject tags that look like they were picked only because a word repeats often,
    without appearing in headings or forming a specific compound.
    """
    parts = tag.split("-")
    heading_text = " ".join(headings)
    title_and_headings = f"{title} {heading_text}"

    if tag in GENERIC_TAGS:
        return True

    if len(parts) == 1:
        top_words = {word for word, _ in frequencies.most_common(5)}
        in_prominent_text = (
            tag in title_and_headings or tag.replace("-", " ") in title_and_headings
        )
        if tag in top_words:
            return True
        if not in_prominent_text and tag in {word for word, _ in frequencies.most_common(8)}:
            return True

    top_ten = {word for word, _ in frequencies.most_common(10)}
    parts_in_top = sum(1 for part in parts if part in top_ten)
    in_prominent = any(
        part in title_and_headings for part in parts
    )
    if parts_in_top == len(parts) and len(parts) <= 2 and not in_prominent:
        return True

    return False


def _is_subsumed_by_compound(tag: str, other_tags: list[str]) -> bool:
    """Drop broad single-word tags when a more specific compound tag covers them."""
    if "-" in tag:
        return False
    for other in other_tags:
        if other != tag and len(other.split("-")) > 1 and tag in other.split("-"):
            return True
    return False


def _score_tag(
    tag: str,
    article: str,
    headings: list[str],
    title: str,
    proper_nouns: set[str],
    frequencies: Counter[str],
) -> float:
    if tag in GENERIC_TAGS:
        return -1000.0

    if _is_frequency_only_tag(tag, frequencies, headings, title):
        return -500.0

    score = 0.0
    parts = tag.split("-")
    heading_text = " ".join(headings)
    tag_spaced = tag.replace("-", " ")

    if tag in title or tag_spaced in title:
        score += 60
    elif any(part in title for part in parts):
        score += 35

    if tag in heading_text or tag_spaced in heading_text:
        score += 45
    elif any(part in heading_text for part in parts):
        score += 25

    score += min(len(parts) - 1, 2) * 20

    if re.search(r"\d", tag):
        score += 25

    proper_hits = sum(1 for part in parts if part in proper_nouns)
    score += proper_hits * 15

    if len(parts) == 1 and len(tag) > 8:
        score += 10

    total_freq = sum(frequencies.get(part, 0) for part in parts)
    if total_freq <= 3 and len(parts) >= 2:
        score += 15

    return score


def select_distinctive_tags(
    raw_tags: list[str],
    article: str,
    max_tags: int = MAX_TAGS,
) -> tuple[list[str], list[str]]:
    """
    Rank AI-suggested tags by article-specific distinctiveness and return at most
    max_tags (default 4, i.e. fewer than 5).
    """
    frequencies = _word_frequencies(article)
    headings = _extract_headings(article)
    title = _extract_title(article)
    proper_nouns = _extract_proper_nouns(article)

    seen: set[str] = set()
    scored: list[tuple[float, str]] = []
    warnings: list[str] = []

    for raw in raw_tags:
        tag = raw.strip().lower()
        tag = re.sub(r"\s+", "-", tag)
        tag = re.sub(r"[^a-z0-9-]", "", tag)

        if not tag:
            warnings.append(f"Skipped empty tag: {raw!r}")
            continue

        if len(tag.split("-")) > MAX_WORDS_PER_TAG:
            warnings.append(f"Skipped tag with too many words: {tag}")
            continue

        if tag in seen:
            warnings.append(f"Skipped duplicate tag: {tag}")
            continue

        seen.add(tag)
        score = _score_tag(tag, article, headings, title, proper_nouns, frequencies)

        if score < 0:
            warnings.append(f"Filtered non-distinctive tag: {tag}")
            continue

        scored.append((score, tag))

    scored.sort(key=lambda item: item[0], reverse=True)
    ranked_tags = [tag for _, tag in scored]

    filtered: list[tuple[float, str]] = []
    for score, tag in scored:
        if _is_subsumed_by_compound(tag, ranked_tags):
            warnings.append(f"Filtered broad tag subsumed by a more specific tag: {tag}")
            continue
        filtered.append((score, tag))

    selected = [tag for _, tag in filtered[:max_tags]]

    if len(filtered) > max_tags:
        dropped = [tag for _, tag in filtered[max_tags:]]
        warnings.append(f"Trimmed to {max_tags} tags; dropped lower-ranked: {', '.join(dropped)}")

    if not selected and raw_tags:
        warnings.append("All suggested tags were too generic; no distinctive tags selected")

    return selected, warnings
