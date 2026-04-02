import os
# Force legacy Keras behavior before any other imports
os.environ['TF_USE_LEGACY_KERAS'] = '1'

from fastapi import FastAPI, HTTPException, File, UploadFile, Form
from pydantic import BaseModel
from typing import Optional
import joblib
import requests
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import io
from PIL import Image

# Unified TensorFlow/Keras imports
import tensorflow as tf
import tf_keras as keras
from tensorflow.keras.preprocessing.image import img_to_array

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Load the Crop AI Brain
try:
    model = joblib.load('crop_model.pkl')
    print("✅ Crop Model loaded successfully!")
except Exception as e:
    print(f"❌ Error loading crop model: {e}")

# 2. Load the Disease AI Brain 
try:
    # We use keras (which is tf_keras) instead of tf.keras for legacy compatibility
    vision_model = keras.models.load_model('model.h5', compile=False)
    print("✅ Vision Model loaded successfully using TF-Keras Bridge!")
except Exception as e:
    print(f"❌ Error loading vision model: {e}")

DISEASE_CLASSES = [
    'Apple (Scab)', 'Apple (Black rot)', 'Apple (Cedar apple rust)', 'Apple (Healthy)',
    'Blueberry (Healthy)', 'Cherry (Powdery mildew)', 'Cherry (Healthy)',
    'Corn (Cercospora leaf spot)', 'Corn (Common rust)', 'Corn (Northern Leaf Blight)', 'Corn (Healthy)', 
    'Grape (Black rot)', 'Grape (Esca Black Measles)', 'Grape (Leaf blight)', 'Grape (Healthy)',
    'Orange (Citrus greening)', 'Peach (Bacterial spot)', 'Peach (Healthy)',
    'Pepper bell (Bacterial spot)', 'Pepper bell (Healthy)', 'Potato (Early blight)',
    'Potato (Late blight)', 'Potato (Healthy)', 'Raspberry (Healthy)', 'Soybean (Healthy)',
    'Squash (Powdery mildew)', 'Strawberry (Leaf scorch)', 'Strawberry (Healthy)',
    'Tomato (Bacterial spot)', 'Tomato (Early blight)', 'Tomato (Late blight)', 'Tomato (Leaf Mold)',
    'Tomato (Septoria leaf spot)', 'Tomato (Spider mites)', 'Tomato (Target Spot)',
    'Tomato (Yellow Leaf Curl Virus)', 'Tomato (Mosaic virus)', 'Tomato (Healthy)'
]

class CropRequest(BaseModel):
    nitrogen: int
    phosphorus: int
    potassium: int
    ph: float
    latitude: float
    longitude: float
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    rainfall: Optional[float] = None

CROP_CATEGORIES = {
    "grains": ["rice", "maize", "lentil", "blackgram", "mungbean", "mothbeans", "pigeonpeas", "kidneybeans", "chickpea"],
    "fruits": ["papaya", "orange", "apple", "muskmelon", "watermelon", "grapes", "mango", "banana", "pomegranate"],
    "others": ["jute", "cotton", "coconut", "coffee"]
}

@app.post("/predict-crop")
async def predict_crop(request: CropRequest):
    try:
        weather_source = "Live API"
        if request.temperature is not None and request.humidity is not None and request.rainfall is not None:
            temp, humidity, rain = request.temperature, request.humidity, request.rainfall
            weather_source = "Manual Simulation"
        else:
            # Note: Hardcoded API keys are fine for local testing, but remember to hide this if pushing to public GitHub!
            API_KEY = "f81616e35137eaec17e8aaee5d019988" 
            weather_url = f"https://api.openweathermap.org/data/2.5/weather?lat={request.latitude}&lon={request.longitude}&units=metric&appid={API_KEY}"
            weather_res = requests.get(weather_url)
            if weather_res.status_code != 200:
                raise HTTPException(status_code=400, detail="Weather API Error")
            weather_data = weather_res.json()
            temp, humidity = weather_data['main']['temp'], weather_data['main']['humidity']
            rain = weather_data.get('rain', {}).get('1h', 100.0)

        elevation_url = f"https://api.open-meteo.com/v1/elevation?latitude={request.latitude}&longitude={request.longitude}"
        altitude_res = requests.get(elevation_url).json()
        altitude = altitude_res.get('elevation', [0])[0]

        features = [[request.nitrogen, request.phosphorus, request.potassium, temp, humidity, request.ph, rain]]
        probabilities = model.predict_proba(features)[0]
        ranked_predictions = sorted(zip(model.classes_, probabilities), key=lambda x: x[1], reverse=True)

        categorized_results = {"grains": [], "fruits": [], "others": []}
        max_prob = ranked_predictions[0][1] if ranked_predictions else 1.0

        for crop, confidence in ranked_predictions:
            if confidence < 0.005: continue
            if crop in ['coffee', 'apple'] and altitude < 800: continue
            if crop == 'coconut' and altitude > 500: continue

            score = min(99, int((confidence / max_prob) * 96)) if max_prob > 0 else 0
            crop_data = {"name": crop.capitalize(), "match_score": score, "advisory": "Monitor soil and pests."}

            if crop in CROP_CATEGORIES["grains"] and len(categorized_results["grains"]) < 5:
                categorized_results["grains"].append(crop_data)
            elif crop in CROP_CATEGORIES["fruits"] and len(categorized_results["fruits"]) < 5:
                categorized_results["fruits"].append(crop_data)
            elif crop in CROP_CATEGORIES["others"] and len(categorized_results["others"]) < 5:
                categorized_results["others"].append(crop_data)

        return {
            "categories": categorized_results,
            "weather_context": {"temperature": temp, "humidity": humidity, "rainfall": rain, "altitude_detected": f"{altitude} meters", "source": weather_source}
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict-disease")
async def predict_disease(file: UploadFile = File(...), latitude: float = Form(...), longitude: float = Form(...)):
    try:
        # 1. Fetch live weather data
        API_KEY = "f81616e35137eaec17e8aaee5d019988" 
        weather_url = f"https://api.openweathermap.org/data/2.5/weather?lat={latitude}&lon={longitude}&units=metric&appid={API_KEY}"
        weather_res = requests.get(weather_url)
        weather_data = weather_res.json()
        temp = weather_data['main']['temp'] if weather_res.status_code == 200 else 25
        humidity = weather_data['main']['humidity'] if weather_res.status_code == 200 else 50

        # 2. REAL IMAGE PROCESSING
        image_bytes = await file.read()
        
        # Safety Net: Ensure the file isn't empty or corrupted
        if len(image_bytes) == 0:
            raise HTTPException(status_code=400, detail="The uploaded image file is empty.")

        try:
            image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        except Exception as img_err:
            print(f"🚨 IMAGE PARSING ERROR: {img_err}")
            raise HTTPException(status_code=400, detail="Invalid image format. Please upload a standard JPG or PNG.")
        
        # Crucial Shape Fix: Model requires exactly 224x224
        image = image.resize((224, 224)) 
        
        img_array = img_to_array(image)
        img_array = img_array / 255.0 
        img_array = np.expand_dims(img_array, axis=0)

        # Prediction
        predictions = vision_model.predict(img_array)[0]
        
        # Crucial Missing Variable Fix
        max_index = int(np.argmax(predictions))
        
        # X-Ray Debugging Prints for the Terminal
        print("\n" + "="*40)
        print("🤖 AI BRAIN SCAN RESULTS:")
        print(f"Total diseases this model was trained on: {len(predictions)}")
        print(f"Highest Confidence Index: {max_index}")
        print("="*40 + "\n")

        # Fallback safety check just in case the model has fewer than 38 outputs
        if max_index >= len(DISEASE_CLASSES):
            diagnosis_name = "Unknown Disease"
        else:
            diagnosis_name = DISEASE_CLASSES[max_index]
            
        confidence_score = round(float(predictions[max_index]) * 100, 1)

        # 3. Risk Assessment
        weather_risk = "Low"
        weather_context = f"Current conditions ({temp}°C, {humidity}% humidity) are typical."
        action = "Maintain standard care routine."

        if "Healthy" not in diagnosis_name and "Unknown" not in diagnosis_name:
            if humidity > 75 and temp > 22:
                weather_risk = "High"
                weather_context = f"High humidity ({humidity}%) and warmth ({temp}°C) favor rapid disease spread!"
                action = "URGENT: Isolate affected plants and apply appropriate treatment."
            elif humidity > 60:
                weather_risk = "Moderate"
                weather_context = f"Moderate humidity ({humidity}%). Progression is possible."
                action = "Apply preventative treatments."

        return {
            "diagnosis": diagnosis_name,
            "confidence": confidence_score,
            "weatherRisk": weather_risk if "Healthy" not in diagnosis_name else "None",
            "weatherContext": weather_context,
            "action": action
        }

    except HTTPException as http_e:
        # Pass HTTP exceptions (like our custom image format error) straight to the frontend
        raise http_e
    except Exception as e:
        print(f"🚨 CRASH DETAILS: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal Server Error during analysis.")