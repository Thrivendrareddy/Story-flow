#!/usr/bin/env python3
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
TMP_PDF_DEPS = ROOT.parent / "tmp" / "pdfdeps"
if TMP_PDF_DEPS.exists():
    sys.path.insert(0, str(TMP_PDF_DEPS))

try:
    from pypdf import PdfReader
except Exception as exc:  # pragma: no cover - user-facing guard
    raise SystemExit(
        "Missing pypdf. Install it with: "
        "python3 -m pip install --target '../tmp/pdfdeps' pypdf"
    ) from exc


MANIFEST_PATH = ROOT / "data" / "licensed_books_manifest.json"
OUTPUT_PATH = ROOT / "data" / "licensed_books_content.json"
ARCHIVE_OUTPUT_PATH = ROOT / "data" / "licensed_books_archive.json"
DEFAULT_BOOKS_DIR = Path("/Users/harsha/Downloads/books")
TARGET_MIN_WORDS = 34
TARGET_MAX_WORDS = 56
MAX_SENTENCES_PER_CHUNK = 3
CONTENT_ID_BASE = 2_000_000


def word_count(value: str) -> int:
    return len(re.findall(r"[A-Za-z0-9']+", value))


def clean_text(value: str) -> str:
    value = value.replace("\x00", " ")
    value = value.replace("\r", "\n")
    value = re.sub(r"[ \t]+", " ", value)
    value = re.sub(r"\n{2,}", "\n\n", value)
    value = re.sub(r"(?<=\w)-\n(?=\w)", "", value)
    value = re.sub(r"(?<!\n)\n(?!\n)", " ", value)
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def split_sentences(text: str) -> list[str]:
    raw_parts = re.split(r"(?<=[.!?])\s+", text)
    sentences: list[str] = []
    for part in raw_parts:
        cleaned = part.strip()
        if not cleaned:
            continue
        if word_count(cleaned) < 4:
            continue
        sentences.append(cleaned)
    return sentences


def split_long_text(value: str, max_words: int) -> list[str]:
    words = value.split()
    pieces: list[str] = []
    for index in range(0, len(words), max_words):
        piece = " ".join(words[index : index + max_words]).strip()
        if piece:
            pieces.append(piece)
    return pieces


def normalize_chunks(chunks: list[str]) -> list[str]:
    normalized: list[str] = []

    for chunk in chunks:
        chunk = chunk.strip()
        if not chunk:
            continue

        count = word_count(chunk)
        if count > TARGET_MAX_WORDS:
            pieces = split_long_text(chunk, TARGET_MAX_WORDS)
            for piece in pieces:
                piece_count = word_count(piece)
                if piece_count < 18:
                    if normalized:
                        normalized[-1] = f"{normalized[-1]} {piece}".strip()
                    continue
                normalized.append(piece)
            continue

        if count < 18:
            if normalized:
                normalized[-1] = f"{normalized[-1]} {chunk}".strip()
            continue

        normalized.append(chunk)

    final_chunks: list[str] = []
    for chunk in normalized:
        chunk = re.sub(r"\s+", " ", chunk).strip()
        count = word_count(chunk)
        if count > TARGET_MAX_WORDS:
            for piece in split_long_text(chunk, TARGET_MAX_WORDS):
                if word_count(piece) >= 18:
                    final_chunks.append(piece)
            continue
        if count >= 18:
            final_chunks.append(chunk)

    return final_chunks


def chunk_sentences(sentences: list[str]) -> list[str]:
    chunks: list[str] = []
    current: list[str] = []
    current_words = 0

    for sentence in sentences:
        sentence_words = word_count(sentence)
        if sentence_words < 4:
            continue

        would_exceed = current_words + sentence_words > TARGET_MAX_WORDS
        too_many_sentences = len(current) >= MAX_SENTENCES_PER_CHUNK

        if current and (would_exceed or too_many_sentences):
            chunk = " ".join(current).strip()
            if word_count(chunk) >= TARGET_MIN_WORDS:
                chunks.append(chunk)
                current = []
                current_words = 0
            elif sentence_words > TARGET_MAX_WORDS:
                chunks.append(chunk)
                current = []
                current_words = 0

        if sentence_words > TARGET_MAX_WORDS:
            words = sentence.split()
            for index in range(0, len(words), TARGET_MAX_WORDS):
                piece = " ".join(words[index : index + TARGET_MAX_WORDS]).strip()
                if word_count(piece) >= TARGET_MIN_WORDS:
                    chunks.append(piece)
            continue

        current.append(sentence)
        current_words += sentence_words

        if current_words >= TARGET_MIN_WORDS and len(current) >= 2:
            chunk = " ".join(current).strip()
            chunks.append(chunk)
            current = []
            current_words = 0

    if current:
        chunk = " ".join(current).strip()
        if word_count(chunk) >= 18:
            chunks.append(chunk)

    return normalize_chunks(chunks)


def extract_pages(pdf_path: Path, start_page: int) -> list[dict[str, Any]]:
    reader = PdfReader(str(pdf_path))
    parts: list[dict[str, Any]] = []
    next_page_number = 1
    for pdf_page_index, page in enumerate(reader.pages[start_page:], start=start_page):
        extracted = page.extract_text() or ""
        cleaned = clean_text(extracted)
        if cleaned:
            parts.append(
                {
                    "page_number": next_page_number,
                    "pdf_page_index": pdf_page_index,
                    "page_text": cleaned,
                    "word_count": word_count(cleaned),
                }
            )
            next_page_number += 1
    return parts


def load_manifest() -> list[dict[str, Any]]:
    return json.loads(MANIFEST_PATH.read_text())


def main() -> None:
    books_dir = Path(os.environ.get("STORYFLOW_BOOKS_DIR", str(DEFAULT_BOOKS_DIR)))
    manifest = load_manifest()
    items: list[dict[str, Any]] = []
    next_content_id = CONTENT_ID_BASE
    book_summaries: list[dict[str, Any]] = []
    archive_books: list[dict[str, Any]] = []
    archive_pages: list[dict[str, Any]] = []

    for book in manifest:
        pdf_path = books_dir / book["filename"]
        if not pdf_path.exists():
            raise SystemExit(f"Missing PDF: {pdf_path}")

        raw_pages = extract_pages(pdf_path, int(book.get("start_page", 0)))
        raw_text = "\n\n".join(page["page_text"] for page in raw_pages)
        sentences = split_sentences(raw_text)
        chunks = chunk_sentences(sentences)
        chunk_words = sum(word_count(chunk) for chunk in chunks)
        raw_words = sum(page["word_count"] for page in raw_pages)

        for chunk_index, chunk in enumerate(chunks):
            items.append(
                {
                    "content_id": next_content_id,
                    "theme": book["theme"],
                    "paragraph_text": chunk,
                    "difficulty_level": book.get("difficulty_level", "B2-C1"),
                    "source_id": book["id"],
                    "source_title": book["title"],
                    "source_author": book.get("author"),
                    "licensed": True,
                    "chunk_index": chunk_index,
                }
            )
            next_content_id += 1

        book_summaries.append(
            {
                "id": book["id"],
                "title": book["title"],
                "theme": book["theme"],
                "chunks": len(chunks),
                "words": chunk_words,
            }
        )
        archive_books.append(
            {
                "id": book["id"],
                "title": book["title"],
                "author": book.get("author"),
                "theme": book["theme"],
                "difficulty_level": book.get("difficulty_level", "B2-C1"),
                "filename": book["filename"],
                "start_page": int(book.get("start_page", 0)),
                "page_count": len(raw_pages),
                "raw_word_count": raw_words,
                "chunk_count": len(chunks),
                "chunk_word_count": chunk_words,
            }
        )
        for page in raw_pages:
            archive_pages.append(
                {
                    "source_id": book["id"],
                    "page_number": page["page_number"],
                    "pdf_page_index": page["pdf_page_index"],
                    "page_text": page["page_text"],
                    "word_count": page["word_count"],
                }
            )

    payload = {
        "books_dir": str(books_dir),
        "book_count": len(book_summaries),
        "chunk_count": len(items),
        "books": book_summaries,
        "items": items,
    }
    archive_payload = {
        "books_dir": str(books_dir),
        "book_count": len(archive_books),
        "page_count": len(archive_pages),
        "total_word_count": sum(book["raw_word_count"] for book in archive_books),
        "books": archive_books,
        "pages": archive_pages,
    }
    OUTPUT_PATH.write_text(json.dumps(payload, ensure_ascii=True, indent=2))
    ARCHIVE_OUTPUT_PATH.write_text(json.dumps(archive_payload, ensure_ascii=True, indent=2))
    print(f"Wrote {len(items)} chunks from {len(book_summaries)} books to {OUTPUT_PATH}")
    print(f"Wrote {len(archive_pages)} raw pages from {len(archive_books)} books to {ARCHIVE_OUTPUT_PATH}")


if __name__ == "__main__":
    main()
