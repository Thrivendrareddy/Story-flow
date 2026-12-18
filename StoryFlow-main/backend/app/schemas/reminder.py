from pydantic import BaseModel, EmailStr, Field


class PushTokenRequest(BaseModel):
    token: str = Field(min_length=30, max_length=512)


class EmailReminderRequest(BaseModel):
    email: EmailStr
    enabled: bool = True
    preferred_hour: int = Field(default=20, ge=0, le=23)
