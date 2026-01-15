"""
Service IA pour KEMET FOTA
Expose les fonctionnalités du modèle d'entraînement
"""
import os
import joblib
import numpy as np
from typing import Dict, List, Optional
from schemas import VehicleTelemetry, UpdateResponse
from services import calculate_risk_score, get_risk_category, analyze_needs_update

# Charger le modèle entraîné
MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'model_artifacts.pkl')
model_artifacts = None

def load_model():
    """Charge le modèle et les artefacts"""
    global model_artifacts
    if model_artifacts is None and os.path.exists(MODEL_PATH):
        try:
            model_artifacts = joblib.load(MODEL_PATH)
            print(f"[AI Service] Modèle chargé depuis {MODEL_PATH}")
        except Exception as e:
            print(f"[AI Service] Erreur chargement modèle: {e}")
    return model_artifacts

def predict_vehicle_problems(telemetry: VehicleTelemetry) -> Dict:
    """
    Prédit les problèmes du véhicule en utilisant le modèle entraîné
    """
    artifacts = load_model()
    if artifacts is None:
        # Fallback sur la logique simple si le modèle n'est pas disponible
        risk_score = calculate_risk_score(telemetry)
        risk_category = get_risk_category(risk_score)
        updates = analyze_needs_update(telemetry)
        return {
            'has_problems': len(updates) > 0 or risk_score > 75,
            'risk_score': round(risk_score, 2),
            'risk_category': risk_category,
            'confidence': 0.7,
            'recommended_updates': updates
        }
    
    model = artifacts['model']
    encoders = artifacts['encoders']
    imputer = artifacts['imputer']
    feature_names = artifacts['feature_names']
    
    # Préparer les données
    telemetry_dict = telemetry.dict()
    
    # Encoder les colonnes textuelles
    for col, encoder in encoders.items():
        if col in telemetry_dict:
            val = telemetry_dict[col]
            if val is None:
                val = 'unknown'
            try:
                # Essayer d'encoder la valeur
                if isinstance(val, str):
                    # Vérifier si la valeur existe dans les classes de l'encoder
                    if val in encoder.classes_:
                        telemetry_dict[col] = encoder.transform([val])[0]
                    else:
                        # Utiliser la classe la plus fréquente comme fallback
                        telemetry_dict[col] = encoder.transform(['unknown'])[0]
                else:
                    telemetry_dict[col] = encoder.transform([str(val)])[0]
            except:
                telemetry_dict[col] = encoder.transform(['unknown'])[0]
    
    # Créer le vecteur de features
    feature_vector = []
    for feat in feature_names:
        val = telemetry_dict.get(feat, 0.0)
        if val is None:
            val = 0.0
        feature_vector.append(float(val))
    
    feature_vector = np.array(feature_vector).reshape(1, -1)
    
    # Imputation
    feature_vector = imputer.transform(feature_vector)
    
    # Prédiction
    prediction = model.predict(feature_vector)[0]
    probabilities = model.predict_proba(feature_vector)[0]
    confidence = float(max(probabilities))
    
    # Calculer aussi le score de risque
    risk_score = calculate_risk_score(telemetry)
    risk_category = get_risk_category(risk_score)
    updates = analyze_needs_update(telemetry)
    
    return {
        'has_problems': bool(prediction == 1),
        'risk_score': round(risk_score, 2),
        'risk_category': risk_category,
        'confidence': round(confidence, 3),
        'recommended_updates': updates,
        'model_prediction': bool(prediction == 1),
        'model_confidence': round(confidence, 3)
    }

def analyze_fleet_health(vehicles_data: List[Dict]) -> Dict:
    """
    Analyse la santé globale de la flotte
    """
    if not vehicles_data:
        return {
            'total': 0,
            'average_health': 0,
            'average_battery': 0,
            'at_risk_count': 0,
            'critical_count': 0
        }
    
    total = len(vehicles_data)
    total_health = 0
    total_battery = 0
    at_risk = 0
    critical = 0
    
    for v in vehicles_data:
        health = v.get('health', 100)
        battery = v.get('battery', 100)
        total_health += health
        total_battery += battery
        
        if health < 70:
            at_risk += 1
        if health < 50 or v.get('status') == 'CRITIQUE':
            critical += 1
    
    return {
        'total': total,
        'average_health': round(total_health / total, 1),
        'average_battery': round(total_battery / total, 1),
        'at_risk_count': at_risk,
        'critical_count': critical,
        'at_risk_percentage': round((at_risk / total) * 100, 1)
    }

def get_update_recommendations(telemetry: VehicleTelemetry) -> List[Dict]:
    """
    Obtient les recommandations de mise à jour basées sur la télémetrie
    """
    return analyze_needs_update(telemetry)
