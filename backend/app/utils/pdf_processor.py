import os
import hashlib
import docx
import pptx
from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter


def extract_text_from_pdf(file_path: str) -> tuple[str, int]:
    """Extract text from a PDF file. Returns (text, page_count)."""
    reader = PdfReader(file_path)
    pages = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            pages.append(text)
    return "\n\n".join(pages), len(reader.pages)


def extract_text_from_txt(file_path: str) -> tuple[str, int]:
    """Extract text from a plain text or markdown file."""
    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
        text = f.read()
    # Estimate pages (roughly 3000 chars per page)
    page_count = max(1, len(text) // 3000)
    return text, page_count


def extract_text_from_docx(file_path: str) -> tuple[str, int]:
    """Extract text from a DOCX file. Returns (text, page_count)."""
    doc = docx.Document(file_path)
    paragraphs = []
    for para in doc.paragraphs:
        if para.text.strip():
            paragraphs.append(para.text)
    # Also extract text from tables
    for table in doc.tables:
        for row in table.rows:
            row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if row_text:
                paragraphs.append(" | ".join(row_text))
    text = "\n\n".join(paragraphs)
    page_count = max(1, len(text) // 3000)
    return text, page_count


def extract_text_from_pptx(file_path: str) -> tuple[str, int]:
    """Extract text from a PPTX file. Returns (text, slide_count)."""
    prs = pptx.Presentation(file_path)
    slides_text = []
    for i, slide in enumerate(prs.slides):
        slide_parts = []
        for shape in slide.shapes:
            if hasattr(shape, "text") and shape.text.strip():
                slide_parts.append(shape.text.strip())
        if slide_parts:
            slides_text.append(f"--- Slide {i+1} ---\n" + "\n".join(slide_parts))
    text = "\n\n".join(slides_text)
    return text, len(prs.slides)


def chunk_text(text: str, chunk_size: int = 1000, chunk_overlap: int = 200) -> list[str]:
    """Split text into overlapping chunks for embedding."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    return splitter.split_text(text)


def generate_doc_id(filename: str, content_hash: str) -> str:
    """Generate a unique document ID."""
    return hashlib.sha256(f"{filename}:{content_hash}".encode()).hexdigest()[:16]


def get_content_hash(text: str) -> str:
    """Generate a hash of document content."""
    return hashlib.sha256(text.encode()).hexdigest()[:12]


def get_file_extension(filename: str) -> str:
    """Get lowercase file extension."""
    return os.path.splitext(filename)[1].lower()


SUPPORTED_EXTENSIONS = {".pdf", ".txt", ".docx", ".doc", ".pptx", ".md"}


def is_supported_file(filename: str) -> bool:
    """Check if file type is supported."""
    return get_file_extension(filename) in SUPPORTED_EXTENSIONS
