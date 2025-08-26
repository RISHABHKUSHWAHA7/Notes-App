from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from sqlmodel import Session, select
from ..database import get_session
from ..models import Note, NoteCreate, NoteRead, NoteUpdate
from ..auth import get_current_user

router = APIRouter(prefix="/notes", tags=["notes"])

@router.get("", response_model=List[NoteRead])
def list_notes(session: Session = Depends(get_session), current = Depends(get_current_user)):
    notes = session.exec(select(Note).where(Note.owner_id == current.id).order_by(Note.updated_at.desc())).all()
    return notes

@router.post("", response_model=NoteRead, status_code=201)
def create_note(payload: NoteCreate, session: Session = Depends(get_session), current = Depends(get_current_user)):
    note = Note(title=payload.title, content=payload.content, owner_id=current.id)
    session.add(note)
    session.commit()
    session.refresh(note)
    return note

@router.get("/{note_id}", response_model=NoteRead)
def get_note(note_id: int, session: Session = Depends(get_session), current = Depends(get_current_user)):
    note = session.get(Note, note_id)
    if not note or note.owner_id != current.id:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.put("/{note_id}", response_model=NoteRead)
def update_note(note_id: int, payload: NoteUpdate, session: Session = Depends(get_session), current = Depends(get_current_user)):
    note = session.get(Note, note_id)
    if not note or note.owner_id != current.id:
        raise HTTPException(status_code=404, detail="Note not found")
    # Optimistic concurrency control: require matching version
    if payload.version != note.version:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Version conflict. Please refresh and try again.")
    if payload.title is not None:
        note.title = payload.title
    if payload.content is not None:
        note.content = payload.content
    note.version += 1
    note.updated_at = datetime.utcnow()
    session.add(note)
    session.commit()
    session.refresh(note)
    return note

@router.delete("/{note_id}", status_code=204)
def delete_note(note_id: int, session: Session = Depends(get_session), current = Depends(get_current_user)):
    note = session.get(Note, note_id)
    if not note or note.owner_id != current.id:
        raise HTTPException(status_code=404, detail="Note not found")
    session.delete(note)
    session.commit()
    return
