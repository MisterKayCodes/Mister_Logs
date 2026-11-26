from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import JSONResponse, PlainTextResponse
from sqlalchemy.orm import Session

from data.database import get_db
from data.models import Note
from data.schemas import NoteCreate, NoteOut, NoteUpdate

router = APIRouter(prefix="/api/notes", tags=["Notes"])


@router.get("", response_model=list[NoteOut])
def list_notes(folder: str | None = None, db: Session = Depends(get_db)):
    q = db.query(Note)
    if folder:
        q = q.filter(Note.folder == folder)
    return q.order_by(Note.updated_at.desc(), Note.id.desc()).all()


@router.post("", response_model=NoteOut, status_code=201)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    note = Note(**payload.model_dump())
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.patch("/{note_id}", response_model=NoteOut)
def update_note(note_id: int, payload: NoteUpdate, db: Session = Depends(get_db)):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(note, field, value)
    db.commit()
    db.refresh(note)
    return note


@router.delete("/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db)):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return {"deleted": True, "id": note_id}


@router.get("/export")
def export_notes(
    format: Literal["txt", "json"] = Query("txt"),
    db: Session = Depends(get_db),
):
    notes = db.query(Note).order_by(Note.updated_at.desc(), Note.id.desc()).all()
    if format == "json":
        data = [NoteOut.model_validate(n).model_dump(mode="json") for n in notes]
        return JSONResponse(
            content=data,
            headers={"Content-Disposition": "attachment; filename=mister_log_notes.json"},
        )

    blocks = [f"# {n.title}\n({n.updated_at.isoformat()})\n\n{n.content}\n" for n in notes]
    text = "\n---\n\n".join(blocks)
    return PlainTextResponse(
        content=text,
        headers={"Content-Disposition": "attachment; filename=mister_log_notes.txt"},
    )


from data.models import NoteFolder
from data.schemas import FolderCreate, FolderOut


@router.get("/folders", response_model=list[FolderOut])
def list_folders(db: Session = Depends(get_db)):
    return db.query(NoteFolder).order_by(NoteFolder.id.asc()).all()


@router.post("/folders", response_model=FolderOut, status_code=201)
def create_folder(payload: FolderCreate, db: Session = Depends(get_db)):
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Folder name required")
    if db.query(NoteFolder).filter(NoteFolder.name == name).first():
        raise HTTPException(status_code=400, detail="Folder already exists")
    f = NoteFolder(name=name)
    db.add(f)
    db.commit()
    db.refresh(f)
    return f


@router.patch("/folders/{folder_id}", response_model=FolderOut)
def rename_folder(folder_id: int, payload: FolderCreate, db: Session = Depends(get_db)):
    f = db.query(NoteFolder).filter(NoteFolder.id == folder_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Folder not found")
    new_name = payload.name.strip()
    if not new_name:
        raise HTTPException(status_code=400, detail="Folder name required")
    db.query(Note).filter(Note.folder == f.name).update({"folder": new_name})
    f.name = new_name
    db.commit()
    db.refresh(f)
    return f


@router.delete("/folders/{folder_id}")
def delete_folder(folder_id: int, db: Session = Depends(get_db)):
    f = db.query(NoteFolder).filter(NoteFolder.id == folder_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Folder not found")
    if f.name == "General":
        raise HTTPException(status_code=400, detail="Cannot delete General folder")
    db.query(Note).filter(Note.folder == f.name).update({"folder": "General"})
    db.delete(f)
    db.commit()
    return {"deleted": True, "id": folder_id}
