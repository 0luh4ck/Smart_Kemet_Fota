from fastapi import FastAPI, HTTPException
from schemas import VehicleTelemetry, UpdateResponse
from services import calculate_risk_score, get_risk_category, analyze_needs_update

app = FastAPI(title="FOTA Backend System", description="API pour la gestion des mises à jour FOTA des véhicules", version="1.0.0")

@app.get("/")
def read_root():
    return {"message": "Bienvenue sur l'API FOTA Kemet"}

@app.post("/check-update", response_model=UpdateResponse)
def check_for_update(telemetry: VehicleTelemetry):
    """
    Analyse les données de télémetrie du véhicule et détermine si une mise à jour est nécessaire.
    """
    try:
        # 1. Calculer le score de risque
        risk_score = calculate_risk_score(telemetry)
        risk_category = get_risk_category(risk_score)
        
        # 2. Identifier les mises à jour recommandées
        updates = analyze_needs_update(telemetry)
        
        # 3. Décision finale
        update_needed = len(updates) > 0 or risk_score > 75
        
        return UpdateResponse(
            vehicle_id=telemetry.vehicle_id,
            update_needed=update_needed,
            risk_score=round(risk_score, 2),
            risk_category=risk_category,
            recommended_updates=updates
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
