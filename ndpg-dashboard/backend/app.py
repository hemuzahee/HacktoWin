import os
import shutil
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from file_converter import convert_to_images

from ocr import (
    extract_pan,
    extract_aadhaar,
    extract_dl,
    extract_voter,
    extract_passport,
    extract_passbook
)
from masking import process_images_masking

import pytesseract
from PIL import Image
import re

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_FOLDER = "uploads"
OUTPUT_FOLDER = "output_images"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

app.mount("/output_images", StaticFiles(directory=OUTPUT_FOLDER), name="output_images")


# ──────────────────────────────────────────
#  DOCUMENT TYPE DETECTOR
# ──────────────────────────────────────────

DOCUMENT_SIGNATURES = {
    "AADHAAR": [
        r"unique\s+identification",
        r"uidai",
        r"aadhaar",
        r"aadhar",
        r"भारतीय\s+विशिष्ट",          # Hindi
        r"ಭಾರತೀಯ\s+ವಿಶಿಷ್ಟ",         # Kannada
        r"\b\d{4}\s\d{4}\s\d{4}\b",   # 12-digit Aadhaar number pattern
        r"enrolment\s+no",
        r"vid\s*:",
    ],
    "PAN": [
        r"income\s+tax\s+department",
        r"permanent\s+account\s+number",
        r"\bpan\b",
        r"govt\.\s+of\s+india",
        r"[A-Z]{5}[0-9]{4}[A-Z]",     # PAN format
    ],
    "DL": [
        r"driving\s+licen[cs]e",
        r"driving\s+licence",
        r"\bdl\s+no\b",
        r"transport\s+department",
        r"motor\s+vehicles",
        r"validity",
        r"vehicle\s+class",
    ],
    "VOTER": [
        r"election\s+commission",
        r"electors\s+photo",
        r"epic",
        r"voter",
        r"polling\s+area",
        r"assembly\s+constituency",
    ],
    "PASSPORT": [
        r"republic\s+of\s+india",
        r"\bpassport\b",
        r"ministry\s+of\s+external",
        r"place\s+of\s+issue",
        r"nationality\s+indian",
        r"[A-Z]\d{7}",                 # Passport number format
    ],
    "PASSBOOK": [
        r"passbook",
        r"account\s+no",
        r"ifsc",
        r"micr",
        r"bank\s+of",
        r"savings\s+account",
        r"current\s+account",
        r"branch\s+name",
        r"account\s+holder",
    ],
}

def detect_document_type(image_paths: list) -> str:
    """
    OCR all pages lightly (no structure), score against keyword signatures.
    Returns the best-matching document type or 'UNKNOWN'.
    """
    combined_text = ""
    for path in image_paths:
        try:
            raw = pytesseract.image_to_string(Image.open(path), lang="eng+hin+kan")
            combined_text += raw.lower() + "\n"
        except Exception as e:
            print(f"[detect] OCR error on {path}: {e}")

    scores = {doc_type: 0 for doc_type in DOCUMENT_SIGNATURES}

    for doc_type, patterns in DOCUMENT_SIGNATURES.items():
        for pattern in patterns:
            if re.search(pattern, combined_text, re.IGNORECASE):
                scores[doc_type] += 1

    best_type = max(scores, key=lambda doc: scores[doc])
    best_score = scores[best_type]

    print(f"[detect] Scores: {scores}")
    print(f"[detect] Detected: {best_type} (score={best_score})")

    # Require at least 1 match to avoid false positives
    return best_type if best_score >= 1 else "UNKNOWN"


# ──────────────────────────────────────────
#  TARGETED OCR ROUTER
# ──────────────────────────────────────────

OCR_ROUTER = {
    "AADHAAR":  extract_aadhaar,
    "PAN":      extract_pan,
    "DL":       extract_dl,
    "VOTER":    extract_voter,
    "PASSPORT": extract_passport,
    "PASSBOOK": extract_passbook,
}

def run_targeted_ocr(doc_type: str, image_paths: list) -> dict:
    """Run only the relevant extractor for the detected document type."""
    extractor = OCR_ROUTER.get(doc_type)

    if extractor is None:
        return {"error": f"No extractor available for document type: {doc_type}"}

    result = {}
    for img_path in image_paths:
        try:
            data = extractor(img_path)
            if data:
                result.update(data)
        except Exception as e:
            print(f"[ocr] Error on {img_path}: {e}")

    return result


# ──────────────────────────────────────────
#  UPLOAD ENDPOINT
# ──────────────────────────────────────────

@app.get("/")
def home():
    return {"message": "FastAPI Backend is running"}


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):

    filename = file.filename or "uploaded_file"
    file_path = os.path.join(UPLOAD_FOLDER, filename)

    # 1. Save uploaded file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # 2. Convert to images (handles PDF, JPG, PNG, etc.)
    images = convert_to_images(file_path)

    if not images:
        return {"error": "Could not convert file to images. Check file format."}

    # 3. Detect document type
    doc_type = detect_document_type(images)

    # 4. Run ONLY the matching OCR extractor
    extracted_data = run_targeted_ocr(doc_type, images)
    
    risk_score = extracted_data.get("risk_score", 0)
    # 5. Mask PII in images
    masked_text, masked_images = process_images_masking(images, OUTPUT_FOLDER)

    # 6. Return structured response
    return {
        "message": "OCR + Masking completed successfully",
        "document_type": doc_type,
        "original_images": images,
        "extracted_data": extracted_data,
        "risk_score": risk_score,
        "masked_text": masked_text,
        "masked_images": masked_images,
    }