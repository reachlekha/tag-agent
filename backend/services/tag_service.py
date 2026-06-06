"""Unified tag generation — local by default, OpenAI optional."""

import os

from services.local_tag_generator import generate_tags_local
from services.openai_client import generate_tags_openai


def generate_tags(article: str) -> tuple[list[str], str, list[str]]:
    mode = os.getenv("TAG_GENERATOR", "local").strip().lower()

    if mode == "openai":
        api_key = os.getenv("OPENAI_API_KEY", "").strip()
        if not api_key:
            raise ValueError(
                "TAG_GENERATOR=openai but OPENAI_API_KEY is not set. "
                "Set TAG_GENERATOR=local or add an API key."
            )
        return generate_tags_openai(article)

    return generate_tags_local(article)
