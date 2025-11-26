import os
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import io

from models import Base, User, Project, Section, Feedback, Revision, engine, SessionLocal
from sqlalchemy.orm import Session
from ai_engine import generate_outline, generate_section_content, refine_section_content

from docx import Document
from pptx import Presentation

app = FastAPI(title="AI Doc Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ProjectCreate(BaseModel):
    title: str
    doc_type: str
    topic: str

class SectionUpdate(BaseModel):
    heading: str
    content: str

class RefinementRequest(BaseModel):
    instruction: str

@app.post("/projects/", status_code=201)
def create_project(project: ProjectCreate, db: Session = Depends(get_db)):
    new_project = Project(title=project.title, doc_type=project.doc_type, topic=project.topic)
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    
    outline = generate_outline(project.topic, project.doc_type)
    
    for index, title in enumerate(outline):
        content = generate_section_content(title, project.topic, project.doc_type)
        
        db_section = Section(
            project_id=new_project.id,
            order_index=index,
            heading=title,
            content=content
        )
        db.add(db_section)
    
    db.commit()
    return {"id": new_project.id, "status": "created", "outline": outline}

@app.get("/projects/{project_id}")
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    sections = db.query(Section).filter(Section.project_id == project_id).order_by(Section.order_index).all()
    return {"project": project, "sections": sections}

@app.post("/sections/{section_id}/refine")
def refine_section(section_id: int, req: RefinementRequest, db: Session = Depends(get_db)):
    section = db.query(Section).filter(Section.id == section_id).first()
    if not section:
        raise HTTPException(404, "Section not found")
        
    revision = Revision(
        section_id=section.id,
        previous_content=section.content,
        prompt_used=req.instruction
    )
    db.add(revision)
    
    new_content = refine_section_content(section.content, section.heading, req.instruction)
    
    section.content = new_content
    db.commit()
    
    return {"id": section.id, "new_content": new_content}

@app.get("/projects/{project_id}/export")
def export_document(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    sections = db.query(Section).filter(Section.project_id == project_id).order_by(Section.order_index).all()
    
    if project.doc_type == 'docx':
        doc = Document()
        doc.add_heading(project.title, 0)
        for sec in sections:
            doc.add_heading(sec.heading, level=1)
            doc.add_paragraph(sec.content)
        
        file_stream = io.BytesIO()
        doc.save(file_stream)
        file_stream.seek(0)
        filename = f"{project.title}.docx"
        media_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        
    elif project.doc_type == 'pptx':
        prs = Presentation()
        for sec in sections:
            slide_layout = prs.slide_layouts[1]
            slide = prs.slides.add_slide(slide_layout)
            slide.shapes.title.text = sec.heading
            slide.placeholders[1].text = sec.content
            
        file_stream = io.BytesIO()
        prs.save(file_stream)
        file_stream.seek(0)
        filename = f"{project.title}.pptx"
        media_type = "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    
    return StreamingResponse(
        file_stream, 
        media_type=media_type, 
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )