from flask import Flask, request, jsonify
from paddleocr import PaddleOCR
import numpy as np
import cv2
import io

app = Flask(__name__)

# Defer PaddleOCR initialization
ocr_instance = None

def initialize_ocr():
    global ocr_instance
    if ocr_instance is None:
        print("Initializing PaddleOCR...")
        ocr_instance = PaddleOCR(use_angle_cls=True, lang='en')
        print("PaddleOCR initialized.")
    return ocr_instance

@app.route("/api/python")
def hello_world():
    return "<p>Hello, World!</p>"

@app.route("/api/ocr", methods=['POST'])
def process_ocr():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    if file:
        try:
            # Initialize OCR on first use
            ocr = initialize_ocr()

            # Read image using OpenCV
            img_bytes = file.read()
            nparr = np.frombuffer(img_bytes, np.uint8)
            img_np = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            # Perform OCR
            result = ocr.ocr(img_np)
            
            # Extract text
            texts = []
            if result and result[0]:
                texts = [line[1][0] for line in result[0]]
            
            return jsonify({"text": " ".join(texts)})
        except Exception as e:
            return jsonify({"error": str(e)}), 500