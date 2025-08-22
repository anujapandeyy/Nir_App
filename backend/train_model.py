import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
import pickle
import os

def build_example_dataset():
    rows = []
    types = ["Taxpayer", "Ration Card Holder"]
    classes = ["Recyclable", "Trash"]
    for _ in range(500):
        ct = np.random.choice(types)
        cl = np.random.choice(classes)
        di = np.clip(np.random.normal(0.6, 0.2), 0, 1)
        item_count = np.random.randint(1, 15)
        
        base_per_item = 2 if cl == "Recyclable" else 1
        base_reward = base_per_item * item_count
        
        # The target for our model is the bonus multiplier.
        # It's primarily driven by dirtiness, with a small bump for taxpayers.
        bonus_multiplier = di + (0.1 if ct == "Taxpayer" else 0) + np.random.normal(0, 0.05)
        
        rows.append([ct, cl, di, item_count, max(0, bonus_multiplier)])
        
    return pd.DataFrame(rows, columns=["citizen_type", "classification", "dirtiness_index", "item_count", "bonus_multiplier"])

def encode(df):
    df = df.copy()
    df["is_taxpayer"] = (df["citizen_type"].str.lower().str.startswith("tax")).astype(int)
    
    # The model now predicts the multiplier based on these features
    X = df[["is_taxpayer", "dirtiness_index", "item_count"]].values
    y = df["bonus_multiplier"].values
    return X, y

def main():
    df = build_example_dataset()
    X, y = encode(df)

    model = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
    model.fit(X, y)

    os.makedirs("reward", exist_ok=True)
    with open(os.path.join("reward", "model.pkl"), "wb") as f:
        pickle.dump(model, f)

    print("✅ ML Bonus Calculator model (model.pkl) saved in reward/")

if __name__ == "__main__":
    main()