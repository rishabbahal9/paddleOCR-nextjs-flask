from flask import Flask, request, jsonify
from paddleocr import PaddleOCR
import numpy as np
import cv2
import io

app = Flask(__name__)

# Cache for PaddleOCR instances
ocr_cache = {}
supported_langs = {'ch', 'en', 'korean', 'japan', 'chinese_cht', 'ta', 'te', 'ka', 'latin', 'arabic', 'cyrillic', 'devanagari'}

def get_ocr_instance(lang='en'):
    if lang not in supported_langs:
        # Fallback to English for unsupported languages
        lang = 'en'
    
    if lang not in ocr_cache:
        print(f"Initializing PaddleOCR for language: {lang}...")
        ocr_cache[lang] = PaddleOCR(use_angle_cls=True, lang=lang)
        print(f"PaddleOCR for {lang} initialized.")
    return ocr_cache[lang]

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
            # Get language from request, default to 'en'
            lang = request.form.get('lang', 'en')
            ocr = get_ocr_instance(lang)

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