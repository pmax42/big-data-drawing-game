import os
import argparse
import urllib.request

from utils import get_labels

BASE_URL = "https://storage.googleapis.com/quickdraw_dataset/full/"
URL_NPY = BASE_URL + "numpy_bitmap/"
URL_NDJSON = BASE_URL + "simplified/"

CLASSES = get_labels()

DATA_DIR = "../data/"
NPY_DIR = DATA_DIR + "/npy"
NDJSON_DIR = DATA_DIR + "/ndjson"


def download_class(class_name, data_type):
    if data_type == "npy":
        file_url = f"{URL_NPY}{class_name}.npy"
        data_dir = NPY_DIR
        ext = "npy"
    else:
        file_url = f"{URL_NDJSON}{class_name}.ndjson"
        data_dir = NDJSON_DIR
        ext = "ndjson"

    os.makedirs(data_dir, exist_ok=True)
    file_path = os.path.join(data_dir, f"{class_name}.{ext}")

    if not os.path.exists(file_path):
        print(f"⬇️  Downloading {class_name}.{ext}...")
        urllib.request.urlretrieve(file_url, file_path)
        print(f"✅ Saved to {file_path}")
    else:
        print(f"✔️  {class_name}.{ext} already exists. Skipping.")


def main():
    os.makedirs(DATA_DIR, exist_ok=True)
    parser = argparse.ArgumentParser(description="Download QuickDraw data")
    parser.add_argument(
        "--type",
        choices=["npy", "ndjson"],
        required=True,
        help="Type of data to download",
    )
    args = parser.parse_args()

    for class_name in CLASSES:
        download_class(class_name, args.type)


if __name__ == "__main__":
    main()
