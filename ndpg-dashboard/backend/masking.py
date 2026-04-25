import cv2
import pytesseract
import re
import os
import platform
from PIL import Image
from collections import defaultdict

if platform.system() == "Windows":
    pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

AADHAAR_PATTERN = r"\b\d{4}[\s]?\d{4}[\s]?\d{4}\b"
VID_PATTERN     = r"\b\d{4}[\s]?\d{4}[\s]?\d{4}[\s]?\d{4}\b"
PHONE_PATTERN   = r"\b[6-9]\d{9}\b"
DOB_PATTERN     = r"\b\d{2}[/\-]\d{2}[/\-]\d{4}\b"
PINCODE_PATTERN = r"\b[1-9]\d{5}\b"


def mask_text(text: str) -> str:
    text = re.sub(AADHAAR_PATTERN, lambda m: "XXXX XXXX " + re.sub(r"\D", "", m.group())[-4:], text)
    text = re.sub(VID_PATTERN,     lambda m: "XXXX XXXX XXXX " + re.sub(r"\D", "", m.group())[-4:], text)
    text = re.sub(PHONE_PATTERN,   lambda m: "XXXXXX" + m.group()[-4:], text)
    text = re.sub(DOB_PATTERN,     "XX/XX/XXXX", text)
    text = re.sub(PINCODE_PATTERN, "XXX***", text)
    return text


def blur_box(image, x, y, w, h, padding: int = 8):
    H, W = image.shape[:2]
    x1 = max(0, x - padding)
    y1 = max(0, y - padding)
    x2 = min(W, x + w + padding)
    y2 = min(H, y + h + padding)
    roi = image[y1:y2, x1:x2]
    if roi.size == 0:
        return
    image[y1:y2, x1:x2] = cv2.GaussianBlur(roi, (61, 61), 0)


def blur_word_list(image, words: list, padding: int = 10):
    if not words:
        return
    x1 = min(w["x"] for w in words)
    y1 = min(w["y"] for w in words)
    x2 = max(w["x"] + w["w"] for w in words)
    y2 = max(w["y"] + w["h"] for w in words)
    blur_box(image, x1, y1, x2 - x1, y2 - y1, padding=padding)


def is_digit_word(word: str) -> bool:
    return bool(re.fullmatch(r"\d+", word))


def get_all_words(rgb_image) -> list:
    seen = set()
    words = []
    for psm in [3, 6, 11]:
        data = pytesseract.image_to_data(
            rgb_image,
            config=f"--psm {psm}",
            output_type=pytesseract.Output.DICT
        )
        for i in range(len(data["text"])):
            word = data["text"][i].strip()
            if not word or int(data["conf"][i]) < 10:
                continue
            key = (data["left"][i] // 15, data["top"][i] // 15)
            if key in seen:
                continue
            seen.add(key)
            words.append({
                "text":  word,
                "x":     data["left"][i],
                "y":     data["top"][i],
                "w":     data["width"][i],
                "h":     data["height"][i],
                "line":  data["line_num"][i],
                "block": data["block_num"][i],
                "conf":  int(data["conf"][i]),
            })
    return words


def mask_aadhaar_image(image_path: str, output_path: str) -> bool:
    image = cv2.imread(image_path)
    if image is None:
        print(f"❌ Cannot read: {image_path}")
        return False

    rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    all_words = get_all_words(rgb)

    # Group words into lines
    lines: dict = defaultdict(list)
    for w in all_words:
        lines[(w["block"], w["line"])].append(w)
    for key in lines:
        lines[key].sort(key=lambda w: w["x"])

    for key, words in lines.items():
        line_text        = " ".join(w["text"] for w in words)
        line_digits_only = re.sub(r"\D", "", line_text)

        # ── Aadhaar: 12 digits ── #
        if len(line_digits_only) == 12 and re.search(AADHAAR_PATTERN, line_text):
            digit_words = [w for w in words if is_digit_word(w["text"]) and len(w["text"]) <= 4]
            if digit_words:
                blur_word_list(image, digit_words, padding=12)
            else:
                for w in words:
                    if re.sub(r"\D", "", w["text"]) == line_digits_only:
                        blur_box(image, w["x"], w["y"], w["w"], w["h"], padding=12)

        # ── VID: 16 digits ── #
        elif len(line_digits_only) >= 16:
            vid_match = re.search(r"\d[\d\s]{14,18}\d", line_text)
            if vid_match:
                digit_words = [w for w in words if is_digit_word(w["text"])]
                if digit_words:
                    blur_word_list(image, digit_words, padding=10)
                else:
                    for w in words:
                        if len(re.sub(r"\D", "", w["text"])) >= 4:
                            blur_box(image, w["x"], w["y"], w["w"], w["h"], padding=10)

        # ── DOB ── #
        elif re.search(DOB_PATTERN, line_text):
            for w in words:
                if re.search(DOB_PATTERN, w["text"]):
                    blur_box(image, w["x"], w["y"], w["w"], w["h"])

        # ── Pincode: exactly 6 digits standalone ── #
        elif re.search(PINCODE_PATTERN, line_text) and len(line_digits_only) == 6:
            for w in words:
                if re.fullmatch(r"[1-9]\d{5}", w["text"]):
                    blur_box(image, w["x"], w["y"], w["w"], w["h"])

        # ── Phone ── #
        elif re.search(PHONE_PATTERN, line_text):
            for w in words:
                if re.fullmatch(r"[6-9]\d{9}", w["text"]):
                    blur_box(image, w["x"], w["y"], w["w"], w["h"])

    cv2.imwrite(output_path, image)
    print(f"✅ Saved: {output_path}")
    return True


def process_images_masking(image_paths: list, output_folder: str):
    os.makedirs(output_folder, exist_ok=True)
    combined_text = ""
    output_paths  = []

    for path in image_paths:
        try:
            raw = pytesseract.image_to_string(Image.open(path))
            combined_text += raw + "\n"
        except Exception as e:
            print(f"OCR error on {path}: {e}")

        out = os.path.join(output_folder, "masked_" + os.path.basename(path))
        if mask_aadhaar_image(path, out):
            output_paths.append(out)

    return mask_text(combined_text), output_paths