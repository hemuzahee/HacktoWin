def extract_voter(image_path):

    import cv2
    import pytesseract
    import re
    import numpy as np
    from collections import Counter

    # ---------------- TESSERACT PATH ---------------- #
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
            epic    = len(re.findall(r"\b[A-Z]{3}\d{7}\b", txt))
            dob     = len(re.findall(r"\b\d{2}[/\-]\d{2}[/\-]\d{4}\b", txt))
            density = len(re.findall(r"[A-Z0-9]", txt))
            return epic * 100 + dob * 20 + density

        return max(candidates, key=score) if candidates else ""

    # ---------------- CLEAN ---------------- #

    def clean(line):
        return re.sub(r"[^A-Z\s]", "", line.upper()).strip()

    # ---------------- EXTRACTION FUNCTIONS ---------------- #

    def extract_epic(text):
        matches = re.findall(r"\b[A-Z]{3}\d{7}\b", text)
        return [Counter(matches).most_common(1)[0][0]] if matches else []

    def extract_name(lines):
        EXCLUDED = {"ELECTION", "COMMISSION", "INDIA", "VOTER",
                    "IDENTITY", "CARD", "NAME", "FATHER",
                    "HUSBAND", "MOTHER", "DOB", "ADDRESS",
                    "ELECTOR", "PHOTO"}

        for i, line in enumerate(lines):
            if re.search(r"\b(ELECTOR.S NAME|VOTER.S NAME|NAME)\b",
                         line, re.IGNORECASE):

                parts = re.split(r"[|/:]", line)
                candidate = clean(parts[-1])
                words = candidate.split()

                if (2 <= len(words) <= 5
                        and not any(w in EXCLUDED for w in words)):
                    return [candidate]

                for j in range(i + 1, min(i + 4, len(lines))):
                    c = clean(lines[j])
                    words = c.split()
                    if (2 <= len(words) <= 5
                            and not any(w in EXCLUDED for w in words)):
                        return [c]
        return []

    def extract_relation(lines):
        for i, line in enumerate(lines):
            if re.search(r"\b(FATHER.S NAME|HUSBAND.S NAME|FATHER|HUSBAND)\b",
                         line, re.IGNORECASE):

                parts = re.split(r"[|/:]", line)
                candidate = clean(parts[-1])
                words = candidate.split()

                if (1 <= len(words) <= 5):
                    return [candidate]

                for j in range(i + 1, min(i + 3, len(lines))):
                    c = clean(lines[j])
                    words = c.split()
                    if (1 <= len(words) <= 5):
                        return [c]
        return []

    def extract_dob(text):
        hits = re.findall(
            r"(?:DOB|Date\s+of\s+Birth)[:\s>]*(\d{2}[-/]\d{2}[-/]\d{4})",
            text, re.IGNORECASE
        )
        if not hits:
            hits = re.findall(r"\b(\d{2}[-/]\d{2}[-/]\d{4})\b", text)
        return list(set(hits))

    def extract_gender(text):
        upper = text.upper()
        if "FEMALE" in upper:
            return ["FEMALE"]
        if "MALE" in upper:
            return ["MALE"]
        if "OTHER" in upper:
            return ["OTHER"]
        return []

    def extract_age(text):
        hits = re.findall(r"(?:AGE|Age)[:\s]*(\d{2,3})", text, re.IGNORECASE)
        return list(set(hits))

    def extract_address(lines):
        STOP_WORDS = {"EPIC", "COMMISSION", "ELECTION", "SIGN", "SIGNATURE"}
        address_lines = []
        capture = False

        for line in lines:
            if re.search(r"\b(ADDRESS|ADDR|RESIDENCE)\b", line, re.IGNORECASE):
                parts = re.split(r"[|/:]", line, maxsplit=1)
                if len(parts) > 1 and parts[-1].strip():
                    address_lines.append(parts[-1].strip())
                capture = True
                continue

            if capture:
                real_chars = re.sub(r"[^A-Za-z]", "", line)
                if len(real_chars) < 4:
                    break
                if any(w in line.upper() for w in STOP_WORDS):
                    break
                if re.search(r"\b\d{6}\b", line):
                    address_lines.append(line.strip())
                    break
                if line.strip():
                    address_lines.append(line.strip())

        return [" ".join(address_lines)] if address_lines else []

    def extract_part_serial(text):
        part = re.findall(r"(?:Part\s*No|Part\s*Number)[:\s]*(\d+)", text, re.IGNORECASE)
        serial = re.findall(r"(?:Serial\s*No|Sl\s*No|S\.No)[:\s]*(\d+)", text, re.IGNORECASE)

        result = {}
        if part:
            result["part"] = part[0]
        if serial:
            result["serial"] = serial[0]
        return [result] if result else []

    def extract_constituency(text):
        hits = re.findall(
            r"(?:Assembly\s+Constituency|Constituency|AC\s+Name)[:\s]*([A-Za-z\s]+)",
            text, re.IGNORECASE
        )
        cleaned = [h.strip().upper() for h in hits if len(h.strip()) > 2]
        return cleaned[:1] if cleaned else []

    def extract_state(text):
        hits = re.findall(r"(?:State)[:\s]*([A-Za-z\s]+)", text, re.IGNORECASE)
        cleaned = [h.strip().upper() for h in hits if len(h.strip()) > 2]
        return cleaned[:1] if cleaned else []

    # ---------------- RISK ---------------- #

    RISK_WEIGHTS = {
        "epic": 40,
        "name": 15,
        "dob": 15,
        "address": 15,
        "relation": 5,
        "gender": 5,
        "age": 3,
        "part_serial": 3,
        "constituency": 2,
        "state": 2,
    }

    def compute_risk(findings):
        score = sum(RISK_WEIGHTS[k] for k, v in findings.items() if v and k in RISK_WEIGHTS)
        score = min(score, 100)
        level = "HIGH" if score >= 70 else "MEDIUM" if score >= 40 else "LOW"
        return score, level

    # ---------------- MAIN ---------------- #

    text  = get_text(image_path)
    lines = [l.strip() for l in text.split("\n") if l.strip()]

    print("OCR Completed Successfully ✅")

    epic         = extract_epic(text)
    name         = extract_name(lines)
    relation     = extract_relation(lines)
    dob          = extract_dob(text)
    gender       = extract_gender(text)
    age          = extract_age(text)
    address      = extract_address(lines)
    part_serial  = extract_part_serial(text)
    constituency = extract_constituency(text)
    state        = extract_state(text)

    findings = dict(
        epic=epic,
        name=name,
        relation=relation,
        dob=dob,
        gender=gender,
        age=age,
        address=address,
        part_serial=part_serial,
        constituency=constituency,
        state=state,
    )

    print("\n--- DETECTED VOTER ID DATA ---")
    print("EPIC No       : ", epic or "Not found")
    print("Name          : ", name or "Not found")
    print("Relation      : ", relation or "Not found")
    print("DOB           : ", dob or "Not found")
    print("Gender        : ", gender or "Not found")
    print("Age           : ", age or "Not found")
    print("Address       : ", address or "Not found")
    print("Part / Serial : ", part_serial or "Not found")
    print("Constituency  : ", constituency or "Not found")
    print("State         : ", state or "Not found")

    risk_score, risk_level = compute_risk(findings)

    print("\n--- RISK SCORE ---")
    print("Risk Score : ", risk_score)
    print("Risk Level : ", risk_level)

    return findings, risk_score, risk_level