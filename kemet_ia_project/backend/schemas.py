from pydantic import BaseModel
from typing import Optional

class VehicleTelemetry(BaseModel):
    vehicle_id: str
    vehicle_type: Optional[str] = "unknown"
    
    # Textual Status (from notebook)
    driver_behavior: Optional[str] = "normal"
    charging_status: Optional[str] = "not_charging"
    charger_type: Optional[str] = "none"
    connectivity_status: Optional[str] = "connected"
    network_type: Optional[str] = "4G"
    road_condition: Optional[str] = "normal"
    traffic_level: Optional[str] = "low"
    software_version: Optional[str] = "1.0.0"
    
    # Critical Sensor Data (from critical_thresholds in notebook)
    engine_rpm: Optional[float] = 0.0
    throttle_percent: Optional[float] = 0.0
    engine_load_percent: Optional[float] = 0.0
    battery_soc_percent: Optional[float] = 100.0
    battery_health_percent: Optional[float] = 100.0
    estimated_range_km: Optional[float] = 300.0
    battery_temp_celsius: Optional[float] = 25.0
    ambient_temp_celsius: Optional[float] = 20.0
    brake_temp_celsius: Optional[float] = 20.0
    motor_temp_celsius: Optional[float] = 40.0
    regenerative_percent: Optional[float] = 0.0
    signal_strength_dbm: Optional[float] = -70.0
    visibility_meters: Optional[float] = 10000.0
    
    # Error Counts (for detection logic)
    bms_error_count: int = 0
    fault_codes_count: int = 0
    regenerative_braking_anomalies: int = 0
    charging_issues: int = 0
    service_events: int = 0

class UpdateResponse(BaseModel):
    vehicle_id: str
    update_needed: bool
    risk_score: float
    risk_category: str
    recommended_updates: list[dict]
