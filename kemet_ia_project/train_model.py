import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.impute import SimpleImputer
from sklearn.utils.class_weight import compute_class_weight
import joblib
import os

def train_and_save_model():
    print("Chargement des données...")
    if not os.path.exists('fleet_vehicles_1000.csv'):
        print("Erreur: fleet_vehicles_1000.csv introuvable.")
        return

    data = pd.read_csv('fleet_vehicles_1000.csv')

    # --- Preprocessing des colonnes textuelles ---
    print("Encodage des colonnes textuelles...")
    colonnes_textuelles = ['vehicle_type', 'driver_behavior', 'charging_status', 'charger_type', 
                            'connectivity_status', 'network_type', 'road_condition', 'traffic_level', 'software_version']
    
    colonnes_textuelles_existantes = [col for col in colonnes_textuelles if col in data.columns]
    
    encoders = {}
    for col in colonnes_textuelles_existantes:
        encoder = LabelEncoder()
        # Gérer les valeurs manquantes pour l'encodage
        data[col] = data[col].fillna('unknown').astype(str)
        data[col] = encoder.fit_transform(data[col])
        encoders[col] = encoder

    # --- Création de la target ---
    print("Création de la target (has_detected_problems)...")
    # Colonnes nécessaires pour la target (doivent exister)
    target_cols = ['bms_error_count', 'fault_codes_count', 'regenerative_braking_anomalies', 'charging_issues', 'service_events']
    
    # Vérifier si toutes les colonnes target existent, sinon on ne peut pas entraîner
    for col in target_cols:
        if col not in data.columns:
            print(f"Erreur: Colonne nécessaire pour la target manquante: {col}")
            return

    data['has_detected_problems'] = (
        (data['bms_error_count'] > 0) |
        (data['fault_codes_count'] > 0) |
        (data['regenerative_braking_anomalies'] > 0) |
        (data['charging_issues'] > 0) |
        (data['service_events'] > 1)
    ).astype(int)

    # --- Sélection des features ---
    colonnes_a_exclure = ['timestamp', 'vehicle_id', 'vin', 'gps_latitude', 'gps_longitude', 
                           'risk_score', 'risk_category', 'needs_update', 'has_detected_problems',
                           'bms_error_count', 'fault_codes_count', 'regenerative_braking_anomalies',
                           'charging_issues', 'service_events', 'thermal_warnings', 'soc_estimation_errors',
                           'problem_count']
    
    # Sélectionner colonnes numériques (déjà encodées inclues car int/float)
    features = [col for col in data.select_dtypes(include=['float64', 'int64', 'int32']).columns 
                if col not in colonnes_a_exclure]
    
    print(f"Features utilisées ({len(features)}): {features}")

    X = data[features]
    y = data['has_detected_problems']

    # --- Imputation des valeurs manquantes (Numérique) ---
    print("Imputation des valeurs manquantes...")
    imputer = SimpleImputer(strategy='median')
    X_imputed = imputer.fit_transform(X)
    
    # --- Split Train/Test ---
    X_train, X_test, y_train, y_test = train_test_split(X_imputed, y, test_size=0.2, random_state=42, stratify=y)

    # --- Calcul des poids de classes ---
    class_weights = compute_class_weight('balanced', classes=np.unique(y_train), y=y_train)
    class_weight_dict = {0: class_weights[0], 1: class_weights[1]}
    print(f"Poids des classes: {class_weight_dict}")

    # --- Entraînement ---
    print("Entraînement du modèle...")
    dt = DecisionTreeClassifier(max_depth=8, min_samples_split=10, min_samples_leaf=5, 
                               random_state=42, class_weight=class_weight_dict)
    dt.fit(X_train, y_train)

    score = dt.score(X_test, y_test)
    print(f"Accuracy sur le test set: {score:.4f}")

    # --- Sauvegarde ---
    print("Sauvegarde du modèle et des artefacts...")
    artifacts = {
        'model': dt,
        'encoders': encoders,
        'imputer': imputer,
        'feature_names': features,
        'target_classes': ['Pas de problème', 'Problème détecté']
    }
    
    joblib.dump(artifacts, 'model_artifacts.pkl')
    print("Terminé. Artefacts sauvegardés dans 'model_artifacts.pkl'")

if __name__ == "__main__":
    train_and_save_model()
