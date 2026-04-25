import cv2
import pytesseract
import re
import numpy as np
from collections import Counter

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


def extract_passbook(image_path):

    def enhance_for_ocr(img):
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        gray = cv2.resize(gray, None, fx=1.5, fy=1.5, interpolation=cv2.INTER_CUBIC)

        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        gray = clahe.apply(gray)

        thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]

        return thresh


    def run_ocr(image):
        config = "--oem 3 --psm 6"
        return pytesseract.image_to_string(image, config=config, lang="eng")


    def clean_text(text):
        return re.sub(r"\s+", " ", text).strip()


    # ---------------- EXTRACTORS ---------------- #

    def extract_account(text):
        upper = text.upper()

        upper = re.sub(r"\b[A-Z]{4}0\d{6}\b", " ", upper)
        upper = re.sub(r"MICR\s*(CODE)?\s*[:\-]?\s*\d{9}", " ", upper)

        cif_match = re.search(r"CIF\s*NO\.?\s*[:\-]?\s*(\d{6,12})", upper)
        cif_no = cif_match.group(1) if cif_match else None

        match = re.search(r"(ACCOUNT|A\/C|AC)\s*(NO|NUMBER)?\s*[:\-]?\s*(\d{10,18})", upper)
        if match:
            acc = match.group(3)
            if cif_no and acc == cif_no:
                return None
            return acc

        numbers = re.findall(r"\b\d{10,18}\b", upper)

        filtered = []
        for num in numbers:
            if cif_no and num == cif_no:
                continue
            filtered.append(num)

        if filtered:
            return sorted(filtered, key=len, reverse=True)[0]

        return None


    def extract_cif(text):
        match = re.search(r"CIF\s*NO\.?\s*[:\-]?\s*(\d{6,12})", text.upper())
        return match.group(1) if match else None


    def extract_ifsc(text):
        upper = text.upper().replace("SBINO", "SBIN0").replace("O", "0")
        match = re.findall(r"\b[A-Z]{4}0\d{6}\b", upper)
        return match[0] if match else None


    def extract_micr(text):
        match = re.search(r"MICR\s*(CODE)?\s*[:\-]?\s*(\d{9})", text.upper())
        return match.group(2) if match else None


    def extract_name(text):
        match = re.search(r"(CUSTOMER\s*NAME|NAME)\s*[:\-]?\s*(MR\.?|MRS\.?|MS\.?)?\s*([A-Z\s]+)", text.upper())
        if match:
            name = match.group(3).strip()
            name = re.sub(r"[^A-Z\s]", "", name).strip()
            if len(name.split()) >= 2:
                return name
        return None


    def extract_bank(text):
        upper = text.upper()
        if "STATE BANK OF INDIA" in upper or "SBI" in upper:
            return "SBI"
        if "HDFC" in upper:
            return "HDFC"
        if "ICICI" in upper:
            return "ICICI"
        if "AXIS" in upper:
            return "AXIS"
        if "CANARA" in upper:
            return "CANARA"
        return None


    # ---------------- MAIN FLOW ---------------- #

    img = cv2.imread(image_path)
    if img is None:
        raise FileNotFoundError("passbook.jpeg not found!")

    enhanced = enhance_for_ocr(img)
    text = run_ocr(enhanced)
    cleaned = clean_text(text)

    print("OCR Completed Successfully ✅")

    bank = extract_bank(cleaned)
    name = extract_name(cleaned)
    cif = extract_cif(cleaned)
    account = extract_account(cleaned)
    ifsc = extract_ifsc(cleaned)
    micr = extract_micr(cleaned)

    print("\n--- DETECTED PASSBOOK DATA ---")
    print("Bank       :", bank)
    print("Name       :", name)
    print("CIF No     :", cif)
    print("Account No :", account)
    print("IFSC       :", ifsc)
    print("MICR       :", micr)

    return {
        "bank": bank,
        "name": name,
        "cif": cif,
        "account": account,
        "ifsc": ifsc,
        "micr": micr
    }