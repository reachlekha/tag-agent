from fastapi import APIRouter, HTTPException

from models import (
    FinalizeRequest,
    FinalizeResponse,
    GenerateTagsRequest,
    GenerateTagsResponse,
    SubmitArticleResponse,
)
from services.frontmatter import insert_tags
from services.tag_service import generate_tags

router = APIRouter(prefix="/api", tags=["tags"])


@router.post("/submit", response_model=SubmitArticleResponse)
def submit_article(body: GenerateTagsRequest) -> SubmitArticleResponse:
    article = body.article.strip()
    if not article:
        raise HTTPException(status_code=400, detail="Article cannot be empty")
    return SubmitArticleResponse(article=article)


@router.post("/generate-tags", response_model=GenerateTagsResponse)
def generate_tags_endpoint(body: GenerateTagsRequest) -> GenerateTagsResponse:
    if len(body.article.strip()) < 50:
        raise HTTPException(status_code=400, detail="Article must be at least 50 characters")

    try:
        tags, model, warnings = generate_tags(body.article)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Tag generation failed: {exc}") from exc

    return GenerateTagsResponse(tags=tags, model=model, warnings=warnings)


@router.post("/finalize", response_model=FinalizeResponse)
def finalize_endpoint(body: FinalizeRequest) -> FinalizeResponse:
    if len(body.tags) > 15:
        raise HTTPException(status_code=400, detail="Maximum 15 tags allowed")

    updated = insert_tags(body.article, body.tags)
    return FinalizeResponse(updated_article=updated)
