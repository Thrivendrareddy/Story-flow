from pydantic import BaseModel


class LearningContentResponse(BaseModel):
    content_id: int
    theme: str
    paragraph_text: str
    difficulty_level: str
