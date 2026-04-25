def extract_pan(image_path):
    import cv2
    import pytesseract
    import re
    import numpy as np
    from collections import Counter

    pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

    # ---------------- OCR PREPROCESSING ---------------- #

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
        img   = cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)

        gray  = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        gray  = deskew(gray)
        gray  = cv2.fastNlMeansDenoising(gray, h=10, templateWindowSize=7, searchWindowSize=21)

        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        gray  = clahe.apply(gray)
        gray  = sharpen(gray)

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
            pan  = len(re.findall(r"\b[A-Z]{5}[0-9]{4}[A-Z]\b", txt))
            dob  = len(re.findall(r"\b\d{2}[/\-]\d{2}[/\-]\d{4}\b", txt))
            density = len(re.findall(r"[A-Z0-9]", txt))
            return pan * 100 + dob * 20 + density

        return max(candidates, key=score) if candidates else ""

    # ---------------- CLEAN ---------------- #

    def clean(line):
        return re.sub(r"[^A-Z\s]", "", line.upper()).strip()

    # ---------------- PAN ---------------- #

    def extract_pan_local(text):
        matches = re.findall(r"\b[A-Z]{5}[0-9]{4}[A-Z]\b", text)
        return [Counter(matches).most_common(1)[0][0]] if matches else []

    # ---------------- DOB ---------------- #

    def extract_dob(text):
        hits = re.findall(
            r"(?:DOB|Date\s+of\s+Birth)[:\s]*(\d{2}[/\-]\d{2}[/\-]\d{4})",
            text, re.IGNORECASE
        )
        if not hits:
            hits = re.findall(r"\b(\d{2}[/\-]\d{2}[/\-]\d{4})\b", text)
        return list(set(hits))

    # ---------------- NAME ---------------- #

    def extract_name(lines):
        for line in lines:
            if "NAME" in line.upper() and "FATHER" not in line.upper():
                parts = re.split(r"[|/]", line)
                candidate = clean(parts[-1])
                words = candidate.split()
                if 1 <= len(words) <= 5:
                    return candidate
        return []

    # ---------------- FATHER ---------------- #

    def extract_father(lines):
        for line in lines:
            if "FATHER" in line.upper():
                cleaned = re.sub(r"(?i).*father['\s]*s?\s*name\s*[|/]?\s*", "", line).strip()
                cleaned = clean(cleaned)
                words = cleaned.split()
                if 1 <= len(words) <= 5:
                    return cleaned
        return []

    # ---------------- PAN TYPE ---------------- #

    TYPE_MAP = {
        "P": "Individual",
        "C": "Company",
        "H": "Hindu Undivided Family (HUF)",
        "F": "Firm",
        "A": "Association of Persons (AOP)",
        "B": "Body of Individuals (BOI)",
        "G": "Government",
        "J": "Artificial Juridical Person",
        "L": "Local Authority",
        "T": "Trust",
    }

    def extract_pan_type(pan):
        if not pan:
            return []
        code = pan[0][3].upper()
        return [TYPE_MAP.get(code, "Unknown")]

    # ---------------- AUTHORITY ---------------- #

    def extract_authority(text):
        if "INCOME TAX DEPARTMENT" in text.upper():
            return ["Income Tax Department, Govt. of India"]
        return []

    # ---------------- QR ---------------- #

    def extract_qr(text):
        return "QR" in text.upper()

    # ---------------- RISK ---------------- #

    RISK_WEIGHTS = {
        "pan": 40,
        "dob": 15,
        "name": 15,
        "father": 15,
        "pan_type": 5,
        "authority": 5,
        "qr": 20,
    }

    def compute_risk(findings):
        score = sum(RISK_WEIGHTS[k] for k, v in findings.items() if v and k in RISK_WEIGHTS)
        score = min(score, 100)
        level = "HIGH" if score >= 70 else "MEDIUM" if score >= 40 else "LOW"
        return score, level

    # ---------------- MAIN ---------------- #

    text = get_text(image_path)
    lines = [l.strip() for l in text.split("\n") if l.strip()]

    pan       = extract_pan_local(text)
    dob       = extract_dob(text)
    name      = extract_name(lines)
    father    = extract_father(lines)
    pan_type  = extract_pan_type(pan)
    authority = extract_authority(text)
    qr        = extract_qr(text)

    findings = dict(
        pan=pan,
        dob=dob,
        name=name,
        father=father,
        pan_type=pan_type,
        authority=authority,
        qr=qr
    )

    risk_score, risk_level = compute_risk(findings)

    return {
        "pan": pan,
        "name": name,
        "father": father,
        "dob": dob,
        "pan_type": pan_type,
        "authority": authority,
        "qr": qr,
        "risk_score": risk_score,
        "risk_level": risk_level
    }