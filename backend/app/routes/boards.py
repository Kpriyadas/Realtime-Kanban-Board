import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Board, BoardMember, List, Task
from app.schemas import BoardCreate, BoardResponse, BoardMemberResponse, InviteMember, ListResponse
from app.auth import get_current_user

logger = logging.getLogger("kanban.boards")
router = APIRouter(prefix="/api/boards", tags=["boards"])


@router.post("", response_model=BoardResponse)
def create_board(board_data: BoardCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    board = Board(name=board_data.name, owner_id=current_user.id)
    db.add(board)
    db.flush()
    membership = BoardMember(board_id=board.id, user_id=current_user.id, role="admin")
    db.add(membership)
    db.commit()
    db.refresh(board)
    logger.info(f"Board created | id={board.id} name={board.name} by_user={current_user.username}")
    return board


@router.get("")
def list_boards(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    board_ids = [m.board_id for m in db.query(BoardMember).filter(BoardMember.user_id == current_user.id).all()]
    boards = db.query(Board).filter(Board.id.in_(board_ids)).order_by(Board.created_at.desc()).all()
    logger.info(f"Boards listed | user={current_user.username} count={len(boards)}")
    return boards


@router.get("/{board_id}")
def get_board(board_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        logger.warning(f"Board view failed - not found | board_id={board_id} user={current_user.username}")
        raise HTTPException(status_code=404, detail="Board not found")
    membership = db.query(BoardMember).filter(
        BoardMember.board_id == board_id, BoardMember.user_id == current_user.id
    ).first()
    if not membership:
        logger.warning(f"Board view failed - no access | board_id={board_id} user={current_user.username}")
        raise HTTPException(status_code=403, detail="Not a member of this board")

    lists = db.query(List).filter(List.board_id == board_id).order_by(List.position).all()
    result_lists = []
    for lst in lists:
        tasks = db.query(Task).filter(Task.list_id == lst.id).order_by(Task.position).all()
        task_list = []
        for task in tasks:
            assignee = db.query(User).filter(User.id == task.assigned_to).first() if task.assigned_to else None
            task_list.append({
                "id": task.id,
                "list_id": task.list_id,
                "title": task.title,
                "description": task.description,
                "assigned_to": task.assigned_to,
                "due_date": str(task.due_date) if task.due_date else None,
                "position": task.position,
                "created_at": str(task.created_at),
                "assignee_username": assignee.username if assignee else None,
            })
        result_lists.append({
            "id": lst.id,
            "board_id": lst.board_id,
            "title": lst.title,
            "position": lst.position,
            "tasks": task_list,
        })

    members = db.query(BoardMember).filter(BoardMember.board_id == board_id).all()
    member_list = []
    for m in members:
        user = db.query(User).filter(User.id == m.user_id).first()
        member_list.append({
            "id": m.id,
            "board_id": m.board_id,
            "user_id": m.user_id,
            "role": m.role,
            "username": user.username if user else None,
        })

    logger.info(f"Board viewed | id={board.id} name={board.name} by_user={current_user.username}")
    return {
        "id": board.id,
        "name": board.name,
        "owner_id": board.owner_id,
        "created_at": str(board.created_at),
        "members": member_list,
        "lists": result_lists,
    }


@router.post("/{board_id}/members", response_model=BoardMemberResponse)
def invite_member(board_id: int, invite: InviteMember, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    membership = db.query(BoardMember).filter(
        BoardMember.board_id == board_id, BoardMember.user_id == current_user.id
    ).first()
    if not membership or membership.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can invite members")

    user = db.query(User).filter(User.username == invite.username).first()
    if not user:
        logger.warning(f"Invite failed - user not found | invited_username={invite.username} board_id={board_id} by={current_user.username}")
        raise HTTPException(status_code=404, detail="User not found")
    existing = db.query(BoardMember).filter(
        BoardMember.board_id == board_id, BoardMember.user_id == user.id
    ).first()
    if existing:
        logger.warning(f"Invite failed - already member | user_id={user.id} board_id={board_id}")
        raise HTTPException(status_code=400, detail="User is already a member")

    new_member = BoardMember(board_id=board_id, user_id=user.id, role="member")
    db.add(new_member)
    db.commit()
    db.refresh(new_member)
    logger.info(f"Member invited | board_id={board_id} invited_user={user.username} by={current_user.username}")
    return BoardMemberResponse(
        id=new_member.id,
        board_id=new_member.board_id,
        user_id=new_member.user_id,
        role=new_member.role,
        username=user.username,
    )


@router.delete("/{board_id}/members/{user_id}")
def remove_member(board_id: int, user_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    membership = db.query(BoardMember).filter(
        BoardMember.board_id == board_id, BoardMember.user_id == current_user.id
    ).first()
    if not membership or membership.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can remove members")
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot remove yourself")

    target = db.query(BoardMember).filter(
        BoardMember.board_id == board_id, BoardMember.user_id == user_id
    ).first()
    if not target:
        raise HTTPException(status_code=404, detail="Member not found")
    removed_user = db.query(User).filter(User.id == user_id).first()
    db.delete(target)
    db.commit()
    logger.info(f"Member removed | board_id={board_id} removed_user={removed_user.username if removed_user else user_id} by={current_user.username}")
    return {"detail": "Member removed"}
