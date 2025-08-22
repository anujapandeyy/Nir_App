import os
import pickle
import numpy as np

def load_reward_model(model_path="backend/reward/model.pkl"):
    if os.path.exists(model_path):
        try:
            with open(model_path, "rb") as f:
                model = pickle.load(f)
            return model
        except Exception:
            return None
    return None

def _encode_features_for_bonus(citizen_type, dirtiness_index, item_count):
    is_taxpayer = 1 if citizen_type.lower().startswith("tax") else 0
    return np.array([[is_taxpayer, float(dirtiness_index), int(item_count)]])

def _fallback_rule(base_reward, dirtiness_index):
    bonus = base_reward * float(dirtiness_index)
    return bonus

def compute_reward(model, citizen_type, classification, dirtiness_index, item_count):
    label = "Tax Credit" if citizen_type.lower().startswith("tax") else "Ration Subsidy"
    
    base_per_item = 2 if classification.lower().startswith("recycl") else 1
    base_reward = base_per_item * item_count
    
    cleanliness_bonus = 0
    
    try:
        X = _encode_features_for_bonus(citizen_type, dirtiness_index, item_count)
        bonus_multiplier = model.predict(X)[0]
        cleanliness_bonus = base_reward * bonus_multiplier
    except Exception as e:
        print(f"Model prediction failed or model not found, using fallback rule. Error: {e}")
        cleanliness_bonus = _fallback_rule(base_reward, dirtiness_index)
        
    total_value = base_reward + cleanliness_bonus
            
    return max(0, total_value), max(0, base_reward), max(0, cleanliness_bonus), label