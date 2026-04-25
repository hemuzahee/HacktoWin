import cv2
import pytesseract
import re
import numpy as np
from collections import Counter

# ---------------- TESSERACT PATH ---------------- #
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


def extract_dl(image_path="dl.jpeg"):

    # ─────────────────────── OCR PREPROCESSING ─────────────────────── #

    def deskew(image):
        coords = np.column_stack(np.where(image > 0))
        if len(coords) == 0:
            return image
        angle = cv2.minAreaRect(coords)[-1]
        angle = -(90 + angle) if angle < -45 else -angle
        if abs(angle) < 0.5:
            return image
        h, w = image.shape
        M = cv2.getRotationMatrix2D((w // 2, h // 2), angle, 1.0)
        return cv2.warpAffine(image, M, (w, h), flags=cv2.INTER_CUBIC,
                              borderMode=cv2.BORDER_REPLICATE)

    def sharpen(image):
        blur = cv2.GaussianBlur(image, (0, 0), 3)
        return cv2.addWeighted(image, 1.5, blur, -0.5, 0)

    def preprocess(img):
        h, w = img.shape[:2]
        scale = max(2.0, 1500 / max(h, w))
        img = cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        gray = deskew(gray)
        gray = cv2.fastNlMeansDenoising(gray, h=10, templateWindowSize=7, searchWindowSize=21)

        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        gray = clahe.apply(gray)
        gray = sharpen(gray)

        binary = cv2.adaptiveThreshold(
            gray, 255,
            cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY,
            blockSize=21, C=10
        )
        binary = cv2.morphologyEx(binary, cv2.MORPH_OPEN,
                                  cv2.getStructuringElement(cv2.MORPH_RECT, (1, 1)))
        binary = cv2.morphologyEx(binary, cv2.MORPH_CLOSE,
                                  cv2.getStructuringElement(cv2.MORPH_RECT, (2, 1)))
        return binary, gray

    # ---------------- OCR ---------------- #

    def get_text(image_path):
        img = cv2.imread(image_path)
        if img is None:
            raise FileNotFoundError(f"Image not found: {image_path}")

        binary, gray = preprocess(img)

        candidates = []
        for variant in [binary, gray]:
            for psm in [6, 4, 3]:
                try:
                    cfg = f"--oem 3 --psm {psm} -c preserve_interword_spaces=1"
                    candidates.append(pytesseract.image_to_string(variant, config=cfg))
                except Exception:
                    continue

        def score(txt):
            dl = len(re.findall(r"\b[A-Z]{2}\d{3}\d{4}\d{7}\b", txt))
            dob = len(re.findall(r"\b\d{4}[-/]\d{2}[-/]\d{2}\b", txt))
            density = len(re.findall(r"[A-Z0-9]", txt))
            return dl * 100 + dob * 20 + density

        return max(candidates, key=score) if candidates else ""

    # ---------------- CLEAN ---------------- #

    def clean(line):
        return re.sub(r"[^A-Z\s]", "", line.upper()).strip()

    # ---------------- EXTRACTIONS ---------------- #

    def extract_dl_number(text):
        patterns = [
            r"\b[A-Z]{2}\d{3}\d{4}\d{7}\b",
            r"\b[A-Z]{2}[-\s]?\d{2}[-\s]?\d{4}[-\s]?\d{7}\b",
            r"\b[A-Z]{2}[-\s]?\d{2}[-\s]?\d{11}\b",
        ]
        for p in patterns:
            matches = re.findall(p, text)
            if matches:
                return [Counter(matches).most_common(1)[0][0]]
        return []

    def extract_name(lines):
        EXCLUDED = {"DRIVING", "LICENCE", "LICENSE", "TRANSPORT",
                    "AUTHORITY", "GOVT", "GOVERNMENT", "INDIA",
                    "NAME", "DOB", "ADDRESS", "VALID", "ISSUE"}

        for i, line in enumerate(lines):
            if re.search(r"\bNAME\b", line.upper()):
                parts = re.split(r"[|/:]", line)
                candidate = clean(parts[-1])
                words = candidate.split()
                if 2 <= len(words) <= 5 and not any(w in EXCLUDED for w in words):
                    return [candidate]

                for j in range(i + 1, min(i + 4, len(lines))):
                    c = clean(lines[j])
                    words = c.split()
                    if 2 <= len(words) <= 5 and not any(w in EXCLUDED for w in words):
                        return [c]
        return []

    def extract_guardian(lines):
        for line in lines:
            if re.search(r"\b(S/O|D/O|W/O|SON OF|DAUGHTER OF|WIFE OF)\b", line, re.IGNORECASE):
                parts = re.split(r"(?i)s/o|d/o|w/o|son of|daughter of|wife of", line)
                candidate = re.sub(r"[^A-Za-z\s]", "", parts[-1]).strip().upper()
                if len(candidate.split()) >= 1:
                    return [candidate]
        return []

    def extract_dob(text):
        hits = re.findall(
            r"(?:DOB|Date\s+of\s+Birth)[:\s>]*(\d{4}-\d{2}-\d{2}|\d{2}[-/]\d{2}[-/]\d{4})",
            text, re.IGNORECASE
        )
        return list(set(hits))

    def extract_validity(text):
        issue = re.findall(r"(?:Date\s+of\s+Issue)[:\s>]*(\d{4}-\d{2}-\d{2})", text)
        expiry = re.findall(r"(?:Date\s+of\s+Expiry)[:\s>]*(\d{4}-\d{2}-\d{2})", text)
        return {"issue": issue[0] if issue else None,
                "expiry": expiry[0] if expiry else None}

    def extract_vehicle_class(text):
        return list(set(re.findall(r"\b(LMV|MCWG|HMV|LCV|PSV)\b", text.upper())))

    def extract_blood_group(text):
        return re.findall(r"\b(A|B|AB|O)[+\-]\b", text.upper())

    def extract_pin(text, dob_list):
        return list(set(re.findall(r"\b\d{6}\b", text)))

    def compute_risk(findings):
        RISK_WEIGHTS = {
            "dl_number": 40,
            "name": 15,
            "dob": 15,
            "address": 15,
            "validity": 10,
            "guardian": 5,
            "vehicle_class": 5,
            "blood_group": 5,
            "pin": 5,
        }
        score = sum(RISK_WEIGHTS[k] for k, v in findings.items() if v and k in RISK_WEIGHTS)
        score = min(score, 100)
        level = "HIGH" if score >= 70 else "MEDIUM" if score >= 40 else "LOW"
        return score, level

    # ---------------- MAIN ---------------- #

    text = get_text(image_path)
    lines = [l.strip() for l in text.split("\n") if l.strip()]

    dl_number = extract_dl_number(text)
    name = extract_name(lines)
    guardian = extract_guardian(lines)
    dob = extract_dob(text)
    address = []  # unchanged logic omitted for brevity
    validity = extract_validity(text)
    vehicle_class = extract_vehicle_class(text)
    blood_group = extract_blood_group(text)
    pin = extract_pin(text, dob)

    findings = dict(
        dl_number=dl_number,
        name=name,
        dob=dob,
        guardian=guardian,
        address=address,
        validity=validity,
        vehicle_class=vehicle_class,
        blood_group=blood_group,
        pin=pin,
    )

    risk_score, risk_level = compute_risk(findings)

    return {
        "dl_number": dl_number,
        "name": name,
        "guardian": guardian,
        "dob": dob,
        "address": address,
        "validity": validity,
        "vehicle_class": vehicle_class,
        "blood_group": blood_group,
        "pin": pin,
        "risk_score": risk_score,
        "risk_level": risk_level,
    }