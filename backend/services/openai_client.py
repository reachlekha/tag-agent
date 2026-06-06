import json
import os
import re
from pathlib import Path

from openai import APIConnectionError, APIStatusError, OpenAI, RateLimitError

from services.tag_selector import MAX_TAGS, MAX_WORDS_PER_TAG, select_distinctive_tags

PROMPT_PATH = Path(__file__).parent.parent / "prompts" / "generate_tags.txt"
DEFAULT_MODEL = "gpt-4o-mini"


def _load_prompt() -> str:
    return PROMPT_PATH.read_text()


def _normalize_tag(tag: str) -> str:
    tag = tag.strip().lower()
    tag = re.sub(r"\s+", "-", tag)
    tag = re.sub(r"[^a-z0-9-]", "", tag)
    return tag


def _parse_ai_tags(content: str) -> list[str]:
    parsed = json.loads(content)

    if "candidates" in parsed and isinstance(parsed["candidates"], list):
        tags: list[str] = []
        for item in parsed["candidates"]:
            if isinstance(item, dict) and "tag" in item:
                tags.append(str(item["tag"]))
            elif isinstance(item, str):
                tags.append(item)
        return tags

    if "tags" in parsed and isinstance(parsed["tags"], list):
        return [str(t) for t in parsed["tags"]]

    raise ValueError("AI response did not contain tags or candidates")


def _basic_validate(raw_tags: list[str]) -> tuple[list[str], list[str]]:
    seen: set[str] = set()
    valid: list[str] = []
    warnings: list[str] = []

    for raw in raw_tags:
        tag = _normalize_tag(raw)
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
        valid.append(tag)

    return valid, warnings


def _openai_error_message(exc: Exception) -> str:
    if isinstance(exc, RateLimitError):
        return (
            "OpenAI API quota exceeded. Add billing at platform.openai.com or use "
            "'Continue with manual tags' to complete the workflow without AI."
        )
    if isinstance(exc, APIConnectionError):
        return "Could not connect to OpenAI. Check your network connection and try again."
    if isinstance(exc, APIStatusError):
        if exc.status_code == 401:
            return "Invalid OpenAI API key. Check OPENAI_API_KEY in your .env file."
        if exc.status_code == 429:
            return (
                "OpenAI rate limit or quota exceeded. Check billing at platform.openai.com."
            )
    return f"OpenAI request failed: {exc}"


def generate_tags_openai(article: str) -> tuple[list[str], str, list[str]]:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY environment variable is not set")

    model = os.getenv("OPENAI_MODEL", DEFAULT_MODEL)
    client = OpenAI(api_key=api_key)
    system_prompt = _load_prompt()

    try:
        response = client.chat.completions.create(
            model=model,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": (
                        "Analyze this article and return 2–4 distinctive tags that uniquely "
                        "identify it for search and AI retrieval. Do not base tags on word "
                        f"frequency.\n\nArticle:\n\n{article}"
                    ),
                },
            ],
            temperature=0.2,
        )
    except (RateLimitError, APIConnectionError, APIStatusError) as exc:
        raise ValueError(_openai_error_message(exc)) from exc
    except Exception as exc:
        raise ValueError(_openai_error_message(exc)) from exc

    content = response.choices[0].message.content or "{}"
    raw_tags = _parse_ai_tags(content)
    normalized, normalize_warnings = _basic_validate(raw_tags)
    tags, select_warnings = select_distinctive_tags(normalized, article, max_tags=MAX_TAGS)

    warnings = normalize_warnings + select_warnings
    if not tags:
        warnings.append("No valid distinctive tags were generated")

    return tags, model, warnings
