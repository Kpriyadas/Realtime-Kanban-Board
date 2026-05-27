import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Board, BoardMember, List, Task
from app.schemas import TaskCreate, TaskUpdate, TaskResponse
from app.auth import get_current_user

logger = logging.getLogger("kanban.tasks")
router = APIRouter(prefix="/api/tasks", tags=["tasks"])


def _check_list_access(list_id: int, user_id: int, db: Session):
    lst = db.query(List).filter(List.id == list_id).first()
    if not lst:
        raise HTTPException(status_code=404, detail="List not found")
    membership = db.query(BoardMember).filter(
        BoardMember.board_id == lst.board_id, BoardMember.user_id == user_id
    ).first()
    if not membership:
        raise HTTPException(status_code=403, detail="Not a member of this board")
    return lst


@router.post("", response_model=TaskResponse)
def create_task(task_data: TaskCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    lst = _check_list_access(task_data.list_id, current_user.id, db)
    if task_data.position is None:
        max_pos = db.query(Task.position).filter(Task.list_id == task_data.list_id).order_by(Task.position.desc()).first()
        position = (max_pos[0] + 1) if max_pos and max_pos[0] is not None else 0
    else:
        position = task_data.position

    task = Task(
        list_id=task_data.list_id,
        title=task_data.title,
        description=task_data.description,
        assigned_to=task_data.assigned_to,
        due_date=task_data.due_date,
        position=position,
    )
    db.add(task)
    db.commit()
    db.refresh(task)

    assignee = db.query(User).filter(User.id == task.assigned_to).first() if task.assigned_to else None
    logger.info(f"Task created | id={task.id} title={task.title} list_id={task.list_id} by_user={current_user.username}")
    return TaskResponse(
        id=task.id,
        list_id=task.list_id,
        title=task.title,
        description=task.description,
        assigned_to=task.assigned_to,
        due_date=task.due_date,
        position=task.position,
        created_at=task.created_at,
        assignee_username=assignee.username if assignee else None,
    )


@router.patch("/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, task_data: TaskUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    _check_list_access(task.list_id, current_user.id, db)

    if task_data.title is not None:
        task.title = task_data.title
    if task_data.description is not None:
        task.description = task_data.description
    if task_data.assigned_to is not None:
        task.assigned_to = task_data.assigned_to
    if task_data.due_date is not None:
        task.due_date = task_data.due_date
    if task_data.position is not None:
        task.position = task_data.position
    if task_data.list_id is not None:
        lst = db.query(List).filter(List.id == task_data.list_id).first()
        if not lst:
            raise HTTPException(status_code=404, detail="Target list not found")
        _check_list_access(task_data.list_id, current_user.id, db)
        task.list_id = task_data.list_id

    db.commit()
    db.refresh(task)

    assignee = db.query(User).filter(User.id == task.assigned_to).first() if task.assigned_to else None
    logger.info(f"Task updated | id={task.id} title={task.title} list_id={task.list_id} by_user={current_user.username}")
    return TaskResponse(
        id=task.id,
        list_id=task.list_id,
        title=task.title,
        description=task.description,
        assigned_to=task.assigned_to,
        due_date=task.due_date,
        position=task.position,
        created_at=task.created_at,
        assignee_username=assignee.username if assignee else None,
    )


@router.delete("/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    _check_list_access(task.list_id, current_user.id, db)
    logger.info(f"Task deleted | id={task_id} title={task.title} list_id={task.list_id} by_user={current_user.username}")
    db.delete(task)
    db.commit()
    return {"detail": "Task deleted"}
