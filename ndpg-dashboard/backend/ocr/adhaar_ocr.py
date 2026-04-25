import cv2
import pytesseract
import re
from collections import Counter
from datetime import datetime

# ---------------- Tesseract Path ----------------
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


# ---------------- DOB FILTER ----------------
def filter_dob(dobs):
    valid = []
    current_year = datetime.now().year

    for d in dobs:
        try:
            year = int(d.split("/")[-1])

            # Aadhaar DOB realistic range
            if 1900 <= year <= current_year - 5:
                valid.append(d)
        except:
            pass

    return list(set(valid))


# ---------------- MAIN FUNCTION ----------------
def extract_aadhaar(image_path: str):

    # ---------------- Load Image ----------------
    img = cv2.imread(image_path)
    if img is None:
        return {"error": "Invalid image path"}

    # ---------------- Preprocessing ----------------
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # ---------------- OCR ----------------
    text = pytesseract.image_to_string(gray)
    print("OCR Completed Successfully ✅")

    clean_text = re.sub(r"\s+", " ", text).strip()
    upper_text = clean_text.upper()

    # ---------------- Aadhaar ----------------
    aadhaar_pattern = r"\b\d{4}\s\d{4}\s\d{4}\b"
    aadhaar_list = re.findall(aadhaar_pattern, clean_text)

    aadhaar_filtered = []
    if aadhaar_list:
        aadhaar_filtered = [Counter(aadhaar_list).most_common(1)[0][0]]

    # ---------------- VID ----------------
    vid_pattern = r"\b\d{16}\b|\b\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\b"
    vid_list = re.findall(vid_pattern, clean_text)

    # normalize (remove spaces)
    vid_list = [v.replace(" ", "") for v in vid_list]

    vid_filtered = []
    for v in vid_list:
        if aadhaar_filtered and aadhaar_filtered[0].replace(" ", "") in v:
            continue
        vid_filtered.append(v)

    vid_filtered = list(set(vid_filtered))

    # ---------------- Mobile ----------------
    mobile_pattern = r"\b[6-9]\d{9}\b"
    mobile_filtered = list(set(re.findall(mobile_pattern, clean_text)))

    # ---------------- DOB ----------------
    dob_raw = re.findall(r"\d{2}/\d{2}/\d{4}", clean_text)

    dob_filtered = []
    for d in dob_raw:
        try:
            day, month, year = map(int, d.split("/"))

            # basic validation
            if 1 <= day <= 31 and 1 <= month <= 12 and 1900 <= year <= 2026:
                dob_filtered.append(d)

        except:
            continue

    # remove duplicates
    dob_filtered = list(set(dob_filtered))

    # ✅ NEW LOGIC: pick correct DOB
    if dob_filtered:
        # prefer DOB near "DOB" keyword
        for d in dob_filtered:
            if f"DOB {d}" in clean_text or f"DOB:{d}" in clean_text:
                dob_filtered = [d]
                break
        else:
            # fallback → pick earliest date
            from datetime import datetime
            dob_filtered = [min(dob_filtered, key=lambda x: datetime.strptime(x, "%d/%m/%Y"))]

        # remove duplicates
        dob_filtered = list(set(dob_filtered))

    # ---------------- Gender ----------------
    gender_found = []
    if "FEMALE" in upper_text:
        gender_found.append("FEMALE")
    elif "MALE" in upper_text:
        gender_found.append("MALE")

    # ---------------- PIN ----------------
    pin_pattern = r"\b\d{6}\b"
    pin_found = list(set(re.findall(pin_pattern, clean_text)))

    # ---------------- Enrolment ----------------
    enrol_pattern = r"\b\d{4}/\d{5}/\d{5}\b"
    enrol_found = list(set(re.findall(enrol_pattern, clean_text)))

    # ---------------- NAME EXTRACTION (FIXED) ----------------
    name_found = []
    lines = [l.strip() for l in text.split("\n") if l.strip()]

    ignore_words = ["GOVERNMENT", "INDIA", "AADHAAR", "DOB", "YEAR", "MALE", "FEMALE"]

    for i in range(len(lines)):
        line_upper = lines[i].upper()

        if "DOB" in line_upper or "YEAR" in line_upper:

            for j in range(1, 5):
                if i - j < 0:
                    continue

                candidate = re.sub(r"[^A-Za-z\s\.]", "", lines[i - j]).strip()

                if (
                    len(candidate) > 3 and
                    not any(word in candidate.upper() for word in ignore_words)
                ):
                    name_found = [candidate]
                    break

            break

    # ---------------- ADDRESS ----------------
    address_found = []
    if any(k in upper_text for k in ["DISTRICT", "STATE"]):
        address_found = ["Address block detected"]

    # ---------------- QR ----------------
    qr_present = "QR" in upper_text

    # ---------------- RISK ENGINE (BALANCED) ----------------
    risk_score = 0

    risk_score += 35 if aadhaar_filtered else 0
    risk_score += 15 if mobile_filtered else 0
    risk_score += 10 if dob_filtered else 0
    risk_score += 10 if vid_filtered else 0
    risk_score += 5 if pin_found else 0
    risk_score += 5 if enrol_found else 0
    risk_score += 10 if address_found else 0
    risk_score += 10 if qr_present else 0

    risk_score = min(risk_score, 100)

    if risk_score >= 70:
        risk_level = "HIGH"
    elif risk_score >= 40:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    # ---------------- FINAL OUTPUT ----------------
    result = {
        "name": name_found,
        "gender": gender_found,
        "aadhaar": aadhaar_filtered,
        "vid": vid_filtered,
        "mobile": mobile_filtered,
        "dob": dob_filtered,
        "pin": pin_found,
        "enrolment": enrol_found,
        "address": address_found,
        "qr": qr_present,
        "risk_score": risk_score,
        "risk_level": risk_level
    }

    print("\n--- DETECTED DATA ---")
    for k, v in result.items():
        print(f"{k}: {v}")

    return result