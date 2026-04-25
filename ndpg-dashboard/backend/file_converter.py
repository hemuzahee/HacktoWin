import os
from pdf2image import convert_from_path
from PIL import Image

# IMPORTANT: Poppler path
POPPLER_PATH = r"C:\poppler\poppler-25.12.0\Library\bin"


def convert_to_images(file_path, output_folder="output_images"):
    if not os.path.exists(output_folder):
        os.makedirs(output_folder)

    ext = os.path.splitext(file_path)[1].lower()
    image_paths = []

    # ---------------- IMAGE FILE ---------------- #
    if ext in [".jpg", ".jpeg", ".png"]:
        image_paths.append(file_path)
        return image_paths

    # ---------------- PDF FILE ---------------- #
    elif ext == ".pdf":
        pages = convert_from_path(file_path, poppler_path=POPPLER_PATH)

        for i, page in enumerate(pages):
            img_path = os.path.join(output_folder, f"page_{i+1}.png")
            page.save(img_path, "PNG")
            image_paths.append(img_path)

        return image_paths

    # ---------------- TIFF FILE ---------------- #
    elif ext in [".tif", ".tiff"]:
        img = Image.open(file_path)
        i = 0

        while True:
            img_path = os.path.join(output_folder, f"page_{i+1}.png")
            img.save(img_path, "PNG")
            image_paths.append(img_path)

            i += 1
            try:
                img.seek(i)
            except:
                break

        return image_paths

    else:
        raise ValueError("Unsupported format! Only PDF, TIFF, JPG, PNG supported.")