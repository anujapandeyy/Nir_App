import numpy as np

_yolo_model = None

def _load_yolo_model(model_path="backend/best.pt"):
    """Loads the YOLO model into memory if it hasn't been already."""
    global _yolo_model
    if _yolo_model is None:
        from ultralytics import YOLO
        _yolo_model = YOLO(model_path)
        print("✅ YOLO model loaded successfully.")

def _yolo_classify(pil_img):
    """
    Performs classification and returns the overall result, confidence,
    a list of detections, and the raw results object for drawing.
    """
    res = _yolo_model.predict(pil_img, conf=0.1, verbose=False)
    # Ensure there are results and names before proceeding
    names = res[0].names if res else {}
    
    recyclable_hits = 0
    total_hits = 0
    detections = []

    for r in res:
        if r.boxes is None:
            continue
        
        boxes = r.boxes.xyxy.cpu().numpy().astype(int)
        confidences = r.boxes.conf.cpu().numpy().astype(float)
        class_ids = r.boxes.cls.cpu().numpy().astype(int)

        for i, cls_id in enumerate(class_ids):
            total_hits += 1
            cls_name = names.get(cls_id, "").lower()
            
            # UPDATED: Simplified logic for determining recyclables
            is_recyclable = 'recyclable' in cls_name

            if is_recyclable:
                recyclable_hits += 1
            
            # UPDATED: Added the original class_name for the new bar chart
            detections.append({
                "box": boxes[i].tolist(),
                "label": "recyclable" if is_recyclable else "trash",
                "confidence": float(confidences[i]),
                "class_name": cls_name 
            })

    if total_hits == 0:
        return "Trash", 0.30, [], res

    ratio = recyclable_hits / total_hits
    overall_classification = "Recyclable" if ratio >= 0.5 else "Trash"
    overall_confidence = ratio if overall_classification == "Recyclable" else 1 - ratio
    
    return overall_classification, float(overall_confidence), detections, res

def classify_image(pil_img):
    """Main function to classify an image."""
    try:
        return _yolo_classify(pil_img)
    except Exception as e:
        print(f"YOLO classification failed: {e}")
        return "Trash", 0.30, [], None