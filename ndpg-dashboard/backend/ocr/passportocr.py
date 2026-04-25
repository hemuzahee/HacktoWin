import cv2
import pytesseract
import re

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


# ---------------- OCR PREPROCESS ---------------- #
def preprocess(image_path):
    img = cv2.imread(image_path)
    if img is None:
        raise FileNotFoundError("Passport image not found!")

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)

    thresh = cv2.adaptiveThreshold(
        gray, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        31, 5
    )
    return thresh


# ---------------- OCR TEXT ---------------- #
def extract_text(image_path):
    img = preprocess(image_path)
    config = "--oem 3 --psm 6"
    text = pytesseract.image_to_string(img, config=config)
    return text


# ---------------- MRZ EXTRACTION ---------------- #
def extract_mrz_lines(text):
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    mrz_lines = []

    for line in lines:
        clean = re.sub(r"[^A-Z0-9<]", "", line.upper())
        if len(clean) >= 40 and "<" in clean:
            mrz_lines.append(clean)

    if len(mrz_lines) >= 2:
        return mrz_lines[-2], mrz_lines[-1]

    return None, None


def format_date(yymmdd):
    yy = int(yymmdd[0:2])
    mm = yymmdd[2:4]
    dd = yymmdd[4:6]

    year = 1900 + yy if yy > 30 else 2000 + yy
    return f"{dd}/{mm}/{year}"


def parse_mrz(mrz1, mrz2):
    result = {}

    # Line 1 -> Name
    name_part = mrz1[5:]
    name_part = name_part.split("<<")

    surname = name_part[0].replace("<", " ").strip()
    given_name = name_part[1].replace("<", " ").strip()

    result["name"] = f"{given_name} {surname}".strip()

    # Line 2 -> Passport details
    passport_no = mrz2[0:9].replace("<", "")
    nationality = mrz2[10:13].replace("<", "")
    dob_raw = mrz2[13:19]
    gender = mrz2[20]
    expiry_raw = mrz2[21:27]

    result["passport_no"] = passport_no
    result["nationality"] = "INDIAN" if nationality == "IND" else nationality
    result["dob"] = format_date(dob_raw)
    result["expiry"] = format_date(expiry_raw)
    result["gender"] = "MALE" if gender == "M" else "FEMALE" if gender == "F" else gender

    return result


# ---------------- MAIN FUNCTION ---------------- #
def extract_passport(image_path):
    text = extract_text(image_path)
    mrz1, mrz2 = extract_mrz_lines(text)

    if mrz1 is None or mrz2 is None:
        return {"error": "MRZ Not Found. Image is not clear."}

    data = parse_mrz(mrz1, mrz2)

    return data