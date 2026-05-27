import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Board, BoardMember, List
from app.schemas import ListCreate, ListUpdate, ListResponse
from app.auth import get_current_user

logger = logging.getLogger("kanban.lists")
router = APIRouter(prefix="/api/lists", tags=["lists"])


def _check_board_access(board_id: int, user_id: int, db: Session):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    membership = db.query(BoardMember).filter(
        BoardMember.board_id == board_id, BoardMember.user_id == user_id
    ).first()
    if not membership:
        raise HTTPException(status_code=403, detail="Not a member of this board")
    return board


@router.post("", response_model=ListResponse)
def create_list(list_data: ListCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    _check_board_access(list_data.board_id, current_user.id, db)
    if list_data.position is None:
        max_pos = db.query(List.position).filter(List.board_id == list_data.board_id).order_by(List.position.desc()).first()
        position = (max_pos[0] + 1) if max_pos and max_pos[0] is not None else 0
    else:
        position = list_data.position
    lst = List(board_id=list_data.board_id, title=list_data.title, position=position)
    db.add(lst)
    db.commit()
    db.refresh(lst)
    logger.info(f"List created | id={lst.id} title={lst.title} board_id={lst.board_id} by_user={current_user.username}")
    return lst


@router.patch("/{list_id}", response_model=ListResponse)
def update_list(list_id: int, list_data: ListUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    lst = db.query(List).filter(List.id == list_id).first()
    if not lst:
        raise HTTPException(status_code=404, detail="List not found")
    _check_board_access(lst.board_id, current_user.id, db)
    if list_data.title is not None:
        lst.title = list_data.title
    if list_data.position is not None:
        lst.position = list_data.position
    db.commit()
    db.refresh(lst)
    logger.info(f"List updated | id={lst.id} title={lst.title} board_id={lst.board_id} by_user={current_user.username}")
    return lst


@router.delete("/{list_id}")
def delete_list(list_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    lst = db.query(List).filter(List.id == list_id).first()
    if not lst:
        raise HTTPException(status_code=404, detail="List not found")
    _check_board_access(lst.board_id, current_user.id, db)
    db.delete(lst)
    db.commit()
    logger.info(f"List deleted | id={list_id} title={lst.title} board_id={lst.board_id} by_user={current_user.username}")
    return {"detail": "List deleted"}
