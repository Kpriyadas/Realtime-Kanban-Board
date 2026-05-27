from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel


class UserCreate(BaseModel):
    username: str
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class LoginRequest(BaseModel):
    username: str
    password: str


class BoardCreate(BaseModel):
    name: str


class BoardResponse(BaseModel):
    id: int
    name: str
    owner_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class BoardMemberResponse(BaseModel):
    id: int
    board_id: int
    user_id: int
    role: str
    username: Optional[str] = None

    class Config:
        from_attributes = True


class InviteMember(BaseModel):
    username: str


class ListCreate(BaseModel):
    board_id: int
    title: str
    position: Optional[int] = None


class ListUpdate(BaseModel):
    title: Optional[str] = None
    position: Optional[int] = None


class ListResponse(BaseModel):
    id: int
    board_id: int
    title: str
    position: int

    class Config:
        from_attributes = True


class TaskCreate(BaseModel):
    list_id: int
    title: str
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    due_date: Optional[date] = None
    position: Optional[int] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    due_date: Optional[date] = None
    position: Optional[int] = None
    list_id: Optional[int] = None


class TaskMove(BaseModel):
    list_id: int
    position: int


class TaskResponse(BaseModel):
    id: int
    list_id: int
    title: str
    description: Optional[str] = None
    assigned_to: Optional[int] = None
    due_date: Optional[date] = None
    position: int
    created_at: datetime
    assignee_username: Optional[str] = None

    class Config:
        from_attributes = True
