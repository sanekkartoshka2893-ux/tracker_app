from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List
import json
import os
import uuid

app = FastAPI()
DATA_FILE = "data.json"

# Создаем файл JSON, если его нет
if not os.path.exists(DATA_FILE):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump([], f)

# Модель данных для заметки
class NoteBase(BaseModel):
    title: str
    season: str = ""
    episode: str = ""
    timecode: str = ""
    url: str = ""
    status: str = "Смотрю"

class Note(NoteBase):
    id: str

def read_data():
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def write_data(data):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)

# --- API Эндпоинты ---

@app.get("/api/notes", response_model=List[Note])
def get_notes():
    return read_data()

@app.post("/api/notes", response_model=Note)
def create_note(note: NoteBase):
    data = read_data()
    new_note = note.model_dump()
    new_note["id"] = str(uuid.uuid4())
    data.append(new_note)
    write_data(data)
    return new_note

@app.put("/api/notes/{note_id}", response_model=Note)
def update_note(note_id: str, updated_note: NoteBase):
    data = read_data()
    for i, note in enumerate(data):
        if note["id"] == note_id:
            data[i] = {**updated_note.model_dump(), "id": note_id}
            write_data(data)
            return data[i]
    raise HTTPException(status_code=404, detail="Заметка не найдена")

@app.delete("/api/notes")
def delete_notes(ids: List[str]):
    data = read_data()
    new_data = [note for note in data if note["id"] not in ids]
    write_data(new_data)
    return {"message": "Успешно удалено"}

# Раздача статики (HTML, CSS, JS) - должно быть в самом конце!
app.mount("/", StaticFiles(directory="static", html=True), name="static")