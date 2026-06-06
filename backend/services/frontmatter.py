import frontmatter


def insert_tags(article: str, tags: list[str]) -> str:
    normalized = [t.strip().lower() for t in tags if t.strip()]
    post = frontmatter.loads(article)
    post.metadata["tags"] = normalized
    return frontmatter.dumps(post)
