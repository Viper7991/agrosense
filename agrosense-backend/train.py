import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib

print("1. Loading dataset...")
df = pd.read_csv('Crop_recommendation.csv')

print("2. Preparing data...")
X = df[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
y = df['label']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print("3. Training the Random Forest AI...")
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

print("4. Testing the AI...")
predictions = model.predict(X_test)
print(f"   Accuracy: {accuracy_score(y_test, predictions) * 100:.2f}%")

print("5. Saving the brain to a file...")
joblib.dump(model, 'crop_model.pkl')
print("✅ Done! 'crop_model.pkl' is ready to use.")