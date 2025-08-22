import cv2
import os
import uuid
import json
import math
import shutil

_BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))

def draw_boxes(image_path, result):
    output_dir = os.path.join(_BACKEND_DIR, "uploads")
    os.makedirs(output_dir, exist_ok=True)

    if result is None:
        out_filename = f"result_{uuid.uuid4().hex}.jpg"
        out_path = os.path.join(output_dir, out_filename)
        shutil.copy(image_path, out_path)
        return f"/uploads/{out_filename}"
        
    img = cv2.imread(image_path)
    names = result.names
    
    for box in result.boxes:
        xyxy = box.xyxy[0].cpu().numpy().astype(int)
        conf = float(box.conf[0])
        cls_id = int(box.cls[0])
        label = names[cls_id]

        cv2.rectangle(img, xyxy[:2], xyxy[2:], (0, 255, 0), 2)
        cv2.putText(img, f"{label} {conf:.2f}", (xyxy[0], xyxy[1] - 10),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)

    out_filename = f"result_{uuid.uuid4().hex}.jpg"
    out_path = os.path.join(output_dir, out_filename)
    cv2.imwrite(out_path, img)
    
    return f"/uploads/{out_filename}"

class DirtinessIndex:
    def __init__(self, data_path=os.path.join(_BACKEND_DIR, "data", "dirtiness_points.json")):
        self.data_path = data_path
        with open(self.data_path, "r") as f:
            points_data = json.load(f)
        
        self.points = [[float(p["lat"]), float(p["lng"]), float(p["score"])] for p in points_data]

    def get_points(self):
        with open(self.data_path, "r") as f:
            return json.load(f)

    @staticmethod
    def _haversine(lat1, lon1, lat2, lon2):
        R = 6371.0
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = (math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c + 1e-6

    def get_index(self, lat, lon):
        k = 3
        dists = []
        for (plat, plon, val) in self.points:
            d = self._haversine(lat, lon, plat, plon)
            dists.append((d, val))
            
        dists.sort(key=lambda x: x[0])
        use = dists[:min(k, len(dists))]
        if use and use[0][0] < 0.25:
            return max(0.0, min(1.0, use[0][1]))
        num, den = 0.0, 0.0
        for d, v in use:
            w = 1.0 / (d ** 2)
            num += w * v
            den += w
        if den == 0:
            return 0.5
        return max(0.0, min(1.0, num / den))