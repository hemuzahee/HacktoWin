from .adhaar_ocr import extract_aadhaar
from .pan_ocr import extract_pan
from .passportocr import extract_passport
from .voterocr import extract_voter
from .drivinglisence import extract_dl
from .passbook_ocr import extract_passbook

__all__ = [
    "extract_aadhaar",
    "extract_pan",
    "extract_passport",
    "extract_voter",
    "extract_dl",
    "extract_passbook"
]