import pandas as pd
import numpy as np
from schemas import VehicleTelemetry

def calculate_risk_score(data: VehicleTelemetry) -> float:
    """
    Calcule le score de risque basé sur la logique du notebook.
    """
    # Convertir en dictionnaire pour faciliter l'accès
    telemetry = data.dict()
    
    # Configuration des seuils (from notebook)
    critical_thresholds = {
        'engine_rpm': {'type': 'high', 'threshold': 5500, 'weight': 1.5},
        'throttle_percent': {'type': 'high', 'threshold': 90, 'weight': 1.2},
        'engine_load_percent': {'type': 'high', 'threshold': 85, 'weight': 1.3},
        'battery_soc_percent': {'type': 'low', 'threshold': 20, 'weight': 2.0},
        'battery_health_percent': {'type': 'low', 'threshold': 70, 'weight': 2.0},
        'estimated_range_km': {'type': 'low', 'threshold': 50, 'weight': 1.5},
        'battery_temp_celsius': {'type': 'extreme', 'min': 5, 'max': 50, 'weight': 1.8},
        'ambient_temp_celsius': {'type': 'extreme', 'min': -20, 'max': 45, 'weight': 1.0},
        'brake_temp_celsius': {'type': 'high', 'threshold': 200, 'weight': 1.4},
        'motor_temp_celsius': {'type': 'high', 'threshold': 120, 'weight': 1.6},
        'regenerative_percent': {'type': 'low', 'threshold': 10, 'weight': 0.8},
        'signal_strength_dbm': {'type': 'low', 'threshold': -100, 'weight': 1.0},
        'visibility_meters': {'type': 'low', 'threshold': 100, 'weight': 1.1}
    }

    weighted_scores = []
    
    for col, config in critical_thresholds.items():
        val = telemetry.get(col)
        if val is None:
            continue
            
        weight = config.get('weight', 1.0)
        score = 0.0
        
        if config['type'] == 'high':
            # Plus c'est haut, plus c'est risqué
            threshold = config['threshold']
            normalized = min((val / threshold), 2.0)
            score = (min(normalized, 1.0)) ** 1.2
            
        elif config['type'] == 'low':
            # Plus c'est bas, plus c'est risqué
            threshold = config['threshold']
            normalized = min((threshold / max(val, 0.1)), 3.0)
            score = (min(normalized / 3.0, 1.0)) ** 1.2
            
        elif config['type'] == 'extreme':
            # Valeurs hors limites = risque
            min_val, max_val = config.get('min'), config.get('max')
            if val < min_val or val > max_val:
                score = 1.0
            else:
                # Simplification de la logique de marge pour le backend
                score = 0.0
        
        weighted_scores.append(score * weight)

    if not weighted_scores:
        return 0.0
        
    final_score = (sum(weighted_scores) / len(weighted_scores)) * 100
    return min(max(final_score, 0), 100)

def get_risk_category(score: float) -> str:
    if score <= 25: return 'Faible'
    if score <= 50: return 'Moyen'
    if score <= 75: return 'Élevé'
    return 'Critique'

def analyze_needs_update(data: VehicleTelemetry):
    """
    Détermine si une mise à jour est nécessaire et laquelle.
    Basé sur 'get_update_recommendations' du notebook.
    """
    updates = []
    telemetry = data.dict()
    
    # Mapping problèmes -> mises à jour recommandées
    if telemetry['bms_error_count'] > 0:
        updates.append({
            'type': 'BMS Update',
            'description': 'Mise à jour gestion batterie (BMS)',
            'severity': 'CRITIQUE',
            'details': f"Erreurs BMS détectées: {telemetry['bms_error_count']}"
        })
    
    if telemetry['fault_codes_count'] > 0:
        updates.append({
            'type': 'Diagnostic',
            'description': 'Diagnostic et correction défauts',
            'severity': 'HAUTE',
            'details': f"Codes de défaut: {telemetry['fault_codes_count']}"
        })
    
    if telemetry['regenerative_braking_anomalies'] > 0:
        updates.append({
            'type': 'Regenerative System',
            'description': 'Mise à jour freinage régénératif',
            'severity': 'MOYENNE',
            'details': f"Anomalies détectées: {telemetry['regenerative_braking_anomalies']}"
        })
    
    if telemetry['charging_issues'] > 0:
        updates.append({
            'type': 'Charging System',
            'description': 'Mise à jour système de charge',
            'severity': 'MOYENNE',
            'details': f"Problèmes de charge: {telemetry['charging_issues']}"
        })
    
    if telemetry['service_events'] > 1:
        updates.append({
            'type': 'General Service',
            'description': 'Maintenance et service général',
            'severity': 'BASSE',
            'details': f"Événements service: {telemetry['service_events']}"
        })
        
    return updates
