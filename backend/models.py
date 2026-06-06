from pydantic import BaseModel, Field


class GenerateTagsRequest(BaseModel):
    article: str = Field(..., min_length=1)


class SubmitArticleResponse(BaseModel):
    article: str


class GenerateTagsResponse(BaseModel):
    tags: list[str]
    model: str
    warnings: list[str] = []


class FinalizeRequest(BaseModel):
    article: str = Field(..., min_length=1)
    tags: list[str] = Field(..., min_length=1)


class FinalizeResponse(BaseModel):
    updated_article: str
