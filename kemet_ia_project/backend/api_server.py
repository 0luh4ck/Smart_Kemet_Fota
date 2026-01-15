"""
API Server FastAPI pour exposer les services IA
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
from ai_service import predict_vehicle_problems, analyze_fleet_health, get_update_recommendations
from schemas import VehicleTelemetry

app = FastAPI(
    title="KEMET AI Service",
    description="API pour les services d'IA prédictive FOTA",
    version="2.0.0"
)

# CORS pour permettre les appels depuis Node.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class VehicleData(BaseModel):
    """Format simplifié pour les données véhicule depuis Node.js"""
    vin: str
    health: Optional[float] = 100.0
    battery: Optional[float] = 100.0
    status: Optional[str] = "OPTIMAL"
    networkCoverage: Optional[float] = 100.0
    isOnline: Optional[bool] = True
    isCharging: Optional[bool] = False
    isMoving: Optional[bool] = False
    totalKm: Optional[float] = 0.0
    drivingHours: Optional[float] = 0.0
    lifetime: Optional[float] = 100.0
    type: Optional[str] = "EZO"

class FleetAnalysisRequest(BaseModel):
    vehicles: List[VehicleData]

@app.get("/")
def root():
    return {"message": "KEMET AI Service", "version": "2.0.0"}

@app.post("/predict/vehicle")
def predict_vehicle(vehicle: VehicleData):
    """
    Prédit les problèmes d'un véhicule en convertissant les données Node.js
    vers le format VehicleTelemetry
    """
    try:
        # Convertir les données Node.js vers VehicleTelemetry
        telemetry = VehicleTelemetry(
            vehicle_id=vehicle.vin,
            vehicle_type=vehicle.type or "unknown",
            battery_soc_percent=vehicle.battery,
            battery_health_percent=vehicle.health,
            estimated_range_km=vehicle.totalKm * 0.1 if vehicle.totalKm else 300.0,
            signal_strength_dbm=-70 if vehicle.networkCoverage > 50 else -100,
            connectivity_status="connected" if vehicle.isOnline else "disconnected",
            charging_status="charging" if vehicle.isCharging else "not_charging",
            # Valeurs par défaut pour les autres champs
            engine_rpm=0.0,
            throttle_percent=0.0,
            engine_load_percent=0.0,
            battery_temp_celsius=25.0,
            ambient_temp_celsius=20.0,
            brake_temp_celsius=20.0,
            motor_temp_celsius=40.0,
            regenerative_percent=0.0,
            visibility_meters=10000.0,
            bms_error_count=1 if vehicle.health < 70 else 0,
            fault_codes_count=1 if vehicle.status == "CRITIQUE" else 0,
            regenerative_braking_anomalies=0,
            charging_issues=1 if vehicle.battery < 20 and vehicle.isCharging else 0,
            service_events=1 if vehicle.health < 80 else 0
        )
        
        result = predict_vehicle_problems(telemetry)
        return {"success": True, "prediction": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze/fleet")
def analyze_fleet(request: FleetAnalysisRequest):
    """
    Analyse la santé globale de la flotte
    """
    try:
        vehicles_data = [v.dict() for v in request.vehicles]
        result = analyze_fleet_health(vehicles_data)
        return {"success": True, "analysis": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/recommendations/vehicle")
def get_recommendations(vehicle: VehicleData):
    """
    Obtient les recommandations de mise à jour pour un véhicule
    """
    try:
        telemetry = VehicleTelemetry(
            vehicle_id=vehicle.vin,
            vehicle_type=vehicle.type or "unknown",
            battery_soc_percent=vehicle.battery,
            battery_health_percent=vehicle.health,
            estimated_range_km=vehicle.totalKm * 0.1 if vehicle.totalKm else 300.0,
            signal_strength_dbm=-70 if vehicle.networkCoverage > 50 else -100,
            connectivity_status="connected" if vehicle.isOnline else "disconnected",
            charging_status="charging" if vehicle.isCharging else "not_charging",
            engine_rpm=0.0,
            throttle_percent=0.0,
            engine_load_percent=0.0,
            battery_temp_celsius=25.0,
            ambient_temp_celsius=20.0,
            brake_temp_celsius=20.0,
            motor_temp_celsius=40.0,
            regenerative_percent=0.0,
            visibility_meters=10000.0,
            bms_error_count=1 if vehicle.health < 70 else 0,
            fault_codes_count=1 if vehicle.status == "CRITIQUE" else 0,
            regenerative_braking_anomalies=0,
            charging_issues=1 if vehicle.battery < 20 and vehicle.isCharging else 0,
            service_events=1 if vehicle.health < 80 else 0
        )
        
        recommendations = get_update_recommendations(telemetry)
        return {"success": True, "recommendations": recommendations}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
