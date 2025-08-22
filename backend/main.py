from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from PIL import Image
import shutil
import os
from yolo_infer import classify_image, _load_yolo_model
from reward_model import load_reward_model, compute_reward
from utils import DirtinessIndex, draw_boxes

app = FastAPI()
app.mount("/uploads", StaticFiles(directory="backend/uploads"), name="uploads")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- LOAD MODELS AND SERVICES ON STARTUP ---
yolo_model_path = "backend/best.pt"
reward_model_path = os.path.join("backend", "reward", "model.pkl")
dirtiness_data_path = os.path.join("backend", "data", "dirtiness_points.json")
UPLOAD_DIR = "backend/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)
_load_yolo_model(yolo_model_path)
reward_model = load_reward_model(model_path=reward_model_path)
try:
    dirtiness_service = DirtinessIndex(data_path=dirtiness_data_path)
except Exception as e:
    print(f"⚠️ Dirtiness service not loaded properly: {e}")
    dirtiness_service = None

@app.get("/api/dirtiness-points")
def get_dirtiness_points():
    if dirtiness_service:
        return dirtiness_service.get_points()
    return {"error": "Dirtiness service not available"}

@app.post("/predict/")
async def predict(
    file: UploadFile = File(...),
    citizen_type: str = Form(...),
    lat: float = Form(...),
    lng: float = Form(...)
):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    pil_img = Image.open(file_path)
    trash_type, confidence, detections, raw_results = classify_image(pil_img)
    result_image_url = draw_boxes(file_path, raw_results[0] if raw_results else None)
    
    cleanliness_score = 0.5
    if dirtiness_service and lat and lng:
        cleanliness_score = dirtiness_service.get_index(lat, lng)
    
    item_count = len(detections) if detections else 0
    total_reward_value, base_reward, cleanliness_bonus, reward_label_type = compute_reward(
        reward_model, citizen_type, trash_type, cleanliness_score, item_count
    )
    reward_label = f"₹{total_reward_value:.2f} {reward_label_type}"
    return {
        "reward": reward_label,
        "base_reward": round(base_reward, 2),
        "cleanliness_bonus": round(cleanliness_bonus, 2),
        "lat": lat,
        "lng": lng,
        "cleanliness_score": cleanliness_score,
        "trash_type": trash_type,
        "detections": detections,
        "result_image_url": result_image_url,
        "citizen_type": citizen_type
    }