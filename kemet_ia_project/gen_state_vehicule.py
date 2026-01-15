"""
Générateur d'états de véhicules électriques et connectés
Permet de simuler les comportements de conduite, l'état du véhicule 
et les données de connectivité pour les véhicules électriques et connectés
"""

import random
import json
import csv
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta
from enum import Enum
from typing import List, Dict, Optional, Tuple


class VehicleType(Enum):
    """Type de véhicule"""
    ELECTRIC = "électrique"
    HYBRID = "hybride"
    COMBUSTION = "thermique"


class ChargingStatus(Enum):
    """Statut de charge"""
    IDLE = "inactif"
    CHARGING = "en charge"
    FAST_CHARGING = "charge rapide"
    DISCHARGING = "décharge"


class ConnectivityStatus(Enum):
    """Statut de connectivité"""
    CONNECTED = "connecté"
    SEARCHING = "recherche"
    DISCONNECTED = "déconnecté"
    LOW_SIGNAL = "signal faible"


class DriverBehavior(Enum):
    """Énumération des comportements de conduite"""
    CAUTIOUS = "prudent"  # Accélération lente, freinage doux
    NORMAL = "normal"      # Conduite équilibrée
    AGGRESSIVE = "agressif"  # Accélération rapide, freinage brusque
    DISTRACTED = "distrait"  # Comportement imprévisible


class RoadCondition(Enum):
    """Conditions de route"""
    DRY = "sec"
    WET = "mouillé"
    ICY = "verglaçé"
    SNOWY = "enneigé"


class TrafficLevel(Enum):
    """Niveau de trafic"""
    LOW = "faible"
    MODERATE = "modéré"
    HEAVY = "dense"
    CONGESTED = "embouteillage"


@dataclass
class BatteryStatus:
    """État de la batterie pour véhicules électriques"""
    state_of_charge_percent: float  # État de charge (0-100%)
    state_of_health_percent: float  # Santé de la batterie (0-100%)
    temperature_c: float  # Température de la batterie
    voltage_v: float  # Tension de la batterie
    current_a: float  # Courant (négatif = décharge, positif = charge)
    available_energy_kwh: float  # Énergie disponible
    estimated_range_km: float  # Autonomie estimée
    cycles_count: int  # Nombre de cycles de charge/décharge
    cell_imbalance_percent: float  # Déséquilibre des cellules


@dataclass
class ChargingInfo:
    """Informations de charge"""
    status: ChargingStatus
    current_power_kw: float  # Puissance de charge actuelle
    voltage_v: float  # Tension
    current_a: float  # Courant
    estimated_time_remaining_minutes: float  # Temps restant estimé
    total_energy_charged_kwh: float  # Énergie totale chargée
    charger_type: str  # Type de chargeur (AC/DC)
    location: Optional[str]  # Localisation de la station


@dataclass
class ConnectivityData:
    """Données de connectivité et télémetrie"""
    connection_status: ConnectivityStatus
    signal_strength_dbm: float  # Puissance du signal (-120 à -50 dBm)
    network_type: str  # Type réseau (4G, 5G, WiFi)
    last_sync_timestamp: str  # Dernière synchronisation
    gps_latitude: float  # Latitude
    gps_longitude: float  # Longitude
    gps_accuracy_meters: float  # Précision GPS
    vehicle_vin: str  # Numéro d'identification du véhicule
    software_version: str  # Version du logiciel embarqué
    pending_updates: List[str]  # Mises à jour en attente
    telemetry_events: List[Dict]  # Événements de télémétrie


@dataclass
class VehicleState:
    """État du véhicule électrique/connecté"""
    timestamp: str
    vehicle_type: VehicleType
    speed_kmh: float  # Vitesse en km/h
    engine_rpm: int  # Tours par minute du moteur (0 pour électrique)
    motor_power_kw: float  # Puissance du moteur en kW
    regenerative_braking_percent: float  # Efficacité du freinage régénératif
    fuel_level_percent: float  # Niveau de carburant en % (pour hybride/thermique)
    battery_status: Optional[BatteryStatus]  # État batterie (si électrique/hybride)
    battery_voltage: float  # Voltage batterie
    engine_temperature_c: float  # Température moteur en °C
    tire_pressure_bar: List[float]  # Pression des 4 pneus
    brake_pedal_percent: float  # Pression sur la pédale de frein (0-100)
    acceleration_pedal_percent: float  # Pression sur accélérateur (0-100)
    steering_angle_degrees: float  # Angle du volant
    distance_traveled_km: float  # Distance totale parcourue
    fault_codes: List[str]  # Codes d'erreur détectés
    charging_info: Optional[ChargingInfo]  # Info de charge
    connectivity_data: ConnectivityData  # Données de connectivité
    energy_consumption_wh_km: float  # Consommation énergétique (Wh/km)


@dataclass
class DriverHabits:
    """Habitudes du conducteur"""
    behavior_type: DriverBehavior
    vehicle_type: VehicleType
    avg_acceleration_time_0_100_s: float  # Temps 0-100 km/h moyen
    max_speed_preference_kmh: float  # Vitesse maximale préférée
    harsh_braking_events: int  # Nombre de freinages brusques
    rapid_acceleration_events: int  # Nombre d'accélérations rapides
    cornering_aggressiveness: float  # Agressivité en virage (0.0-1.0)
    following_distance_meters: float  # Distance de sécurité maintenue
    fuel_consumption_l_100km: float  # Consommation moyenne (L/100km pour thermique)
    energy_consumption_wh_km: float  # Consommation énergétique (Wh/km pour électrique)
    daily_driving_hours: float  # Heures de conduite par jour
    preferred_driving_hours: List[int]  # Heures préférées (0-23)
    road_preferences: Dict[str, float]  # Préférences de type de route
    eco_mode_usage_percent: float  # Utilisation du mode économe (0-100%)
    regenerative_braking_preference: float  # Préférence freinage régénératif (0.0-1.0)
    charging_preferences: Dict[str, float]  # Préférences de charge (rapide, normal, etc)


@dataclass
class EnvironmentalConditions:
    """Conditions environnementales"""
    road_condition: RoadCondition
    traffic_level: TrafficLevel
    ambient_temperature_c: float
    humidity_percent: float
    visibility_meters: float
    weather_description: str


class VehicleStateGenerator:
    """Générateur d'états de véhicules électriques et connectés réalistes"""
    
    def __init__(self, vehicle_id: str = "VEH001", vehicle_type: VehicleType = VehicleType.ELECTRIC):
        self.vehicle_id = vehicle_id
        self.vehicle_type = vehicle_type
        self.current_state = None
        self.driver_habits = None
        self.environmental_conditions = None
        self.distance_traveled = 0.0
        self.battery_soc = 100.0  # État de charge batterie
        self.charging_active = False
        
        # Caractéristiques du véhicule
        self.battery_capacity_kwh = 75.0 if vehicle_type == VehicleType.ELECTRIC else 50.0
        self.motor_power_kw = 150.0
        self.vin = f"VEVEH{vehicle_id[-3:]}{random.randint(1000, 9999)}"
        self.software_version = f"v2.{random.randint(0, 5)}.{random.randint(0, 9)}"
        
        # ⚡ INDICATEURS DE MISE À JOUR - Données réelles d'usage
        self.battery_health_degradation_rate = random.uniform(0.05, 0.15)  # % par 1000 km
        self.bms_error_count = 0  # Erreurs BMS détectées
        self.soc_estimation_errors = 0  # Erreurs d'estimation SOC
        self.regenerative_braking_anomalies = 0  # Freinage régénératif incohérent
        self.thermal_warnings = 0  # Alertes thermiques
        self.service_events_count = 0  # Passage en SAV
        self.energy_consumption_trend = []  # Historique consommation
        self.temperature_extremes_count = 0  # Extrêmes de température
        self.charging_issues = 0  # Problèmes de charge
        self.update_triggers = []  # Déclencheurs d'update détectés
        
    def generate_driver_profile(self) -> DriverHabits:
        """Génère un profil de conducteur aléatoire adapté au type de véhicule"""
        behavior = random.choice(list(DriverBehavior))
        
        # Paramètres basés sur le comportement
        if behavior == DriverBehavior.AGGRESSIVE:
            acc_time = random.uniform(5.0, 8.0)
            max_speed = random.uniform(140, 180)
            harsh_braking = random.randint(5, 15)
            rapid_accel = random.randint(5, 15)
            cornering = random.uniform(0.7, 1.0)
            consumption_l = random.uniform(8.5, 11.0)
            consumption_wh = random.uniform(220, 280)
            eco_mode = random.uniform(0, 20)
            regen = random.uniform(0.3, 0.5)
        elif behavior == DriverBehavior.CAUTIOUS:
            acc_time = random.uniform(12.0, 16.0)
            max_speed = random.uniform(90, 110)
            harsh_braking = random.randint(0, 3)
            rapid_accel = random.randint(0, 3)
            cornering = random.uniform(0.2, 0.4)
            consumption_l = random.uniform(5.5, 7.0)
            consumption_wh = random.uniform(140, 180)
            eco_mode = random.uniform(50, 100)
            regen = random.uniform(0.8, 1.0)
        else:  # NORMAL or DISTRACTED
            acc_time = random.uniform(9.0, 11.0)
            max_speed = random.uniform(110, 130)
            harsh_braking = random.randint(2, 8)
            rapid_accel = random.randint(2, 8)
            cornering = random.uniform(0.4, 0.6)
            consumption_l = random.uniform(6.5, 8.0)
            consumption_wh = random.uniform(180, 220)
            eco_mode = random.uniform(30, 60)
            regen = random.uniform(0.5, 0.8)
        
        preferred_hours = self._generate_preferred_hours()
        
        self.driver_habits = DriverHabits(
            behavior_type=behavior,
            vehicle_type=self.vehicle_type,
            avg_acceleration_time_0_100_s=acc_time,
            max_speed_preference_kmh=max_speed,
            harsh_braking_events=harsh_braking,
            rapid_acceleration_events=rapid_accel,
            cornering_aggressiveness=cornering,
            following_distance_meters=random.uniform(30, 80),
            fuel_consumption_l_100km=consumption_l,
            energy_consumption_wh_km=consumption_wh,
            daily_driving_hours=random.uniform(0.5, 8.0),
            preferred_driving_hours=preferred_hours,
            road_preferences={
                "highway": random.uniform(0.3, 1.0),
                "urban": random.uniform(0.3, 1.0),
                "rural": random.uniform(0.3, 1.0)
            },
            eco_mode_usage_percent=eco_mode,
            regenerative_braking_preference=regen,
            charging_preferences={
                "fast_charge": random.uniform(0, 0.5),
                "normal_charge": random.uniform(0.3, 1.0),
                "scheduled_charge": random.uniform(0, 1.0)
            }
        )
        return self.driver_habits
    
    def generate_battery_status(self, is_charging: bool = False, ambient_temp: float = 25.0) -> BatteryStatus:
        """Génère l'état de la batterie avec dégradation réaliste et déclencheurs d'update"""
        
        # 🔋 DÉGRADATION BATTERIE RÉALISTE
        if not is_charging:
            # Décharge + dégradation progressive
            consumption = self.driver_habits.energy_consumption_wh_km
            self.battery_soc = max(0.0, self.battery_soc - random.uniform(0.5, 2))
            
            # Dégradation de SOH (State of Health) basée sur cycles et température
            soh = 100.0 - (self.distance_traveled * self.battery_health_degradation_rate / 1000)
            soh = max(50, min(100, soh))  # Clamp entre 50-100%
            
            # 🌡 ANOMALIES THERMIQUES (déclencheur d'update)
            if ambient_temp > 35 or ambient_temp < 0:
                self.thermal_warnings += 1
                if self.thermal_warnings > 5:
                    self.update_triggers.append("thermal_management_update")
        else:
            # Charge
            self.battery_soc = min(100.0, self.battery_soc + random.uniform(2, 5))
            soh = 100.0 - (self.distance_traveled * self.battery_health_degradation_rate / 1000)
            soh = max(50, min(100, soh))
        
        available_energy = (self.battery_soc / 100.0) * self.battery_capacity_kwh
        
        # 📊 CONSOMMATION ÉNERGÉTIQUE RÉELLE (historique)
        actual_consumption = self.driver_habits.energy_consumption_wh_km * random.uniform(0.85, 1.15)
        self.energy_consumption_trend.append(actual_consumption)
        if len(self.energy_consumption_trend) > 100:
            self.energy_consumption_trend.pop(0)
        
        # Déterminer si consommation s'est dégradée (anomalie)
        if len(self.energy_consumption_trend) > 50:
            avg_recent = sum(self.energy_consumption_trend[-10:]) / 10
            avg_old = sum(self.energy_consumption_trend[:20]) / 20
            degradation_pct = (avg_recent - avg_old) / avg_old * 100
            if degradation_pct > 15:  # 15% de dégradation anormale
                self.update_triggers.append("energy_efficiency_update")
        
        # Calcul autonomie réelle vs annoncée (écart = BUG)
        estimated_range_realistic = (available_energy * 1000) / actual_consumption
        estimated_range_nominal = (available_energy * 1000) / self.driver_habits.energy_consumption_wh_km
        range_error_pct = abs(estimated_range_realistic - estimated_range_nominal) / estimated_range_nominal * 100
        
        # 🧠 ERREURS D'ESTIMATION SOC (déclencheur)
        if range_error_pct > 20:
            self.soc_estimation_errors += 1
            if self.soc_estimation_errors > 10:
                self.update_triggers.append("soc_estimation_fix")
        
        # 🔌 PROBLÈMES DE CHARGE (déclencheur)
        if is_charging and random.random() < 0.05:  # 5% de chance de détecteur un problème
            self.charging_issues += 1
            if self.charging_issues > 3:
                self.update_triggers.append("charging_optimization_update")
        
        # Température batterie réaliste
        temp_base = 25.0
        temp_shift = (ambient_temp - 20) * 0.5  # Ambient influence
        battery_temp = temp_base + temp_shift + random.uniform(-2, 8)
        
        # Extrêmes thermiques
        if battery_temp > 55 or battery_temp < 0:
            self.temperature_extremes_count += 1
        
        # 🧪 DÉSÉQUILIBRE CELLULAIRE (signe de problème matériel ou logiciel)
        cell_imbalance = random.uniform(0.5, 5.0)
        if soh < 80 and cell_imbalance > 3:
            self.update_triggers.append("battery_management_update")
        
        return BatteryStatus(
            state_of_charge_percent=round(self.battery_soc, 2),
            state_of_health_percent=round(soh, 2),
            temperature_c=round(battery_temp, 1),
            voltage_v=round(350 + (self.battery_soc / 100 * 70), 2),
            current_a=round(random.uniform(-100, 200) if not is_charging else random.uniform(100, 200), 2),
            available_energy_kwh=round(available_energy, 2),
            estimated_range_km=round(estimated_range_realistic, 1),
            cycles_count=int(self.distance_traveled / 400),  # ~400 km par cycle
            cell_imbalance_percent=round(cell_imbalance, 2)
        )
    
    def generate_charging_info(self) -> Optional[ChargingInfo]:
        """Génère les informations de charge"""
        if not self.charging_active or self.battery_soc >= 95:
            return None
        
        charge_type = "DC" if random.random() < 0.3 else "AC"
        if charge_type == "DC":
            power = random.uniform(50, 150)  # kW
            current = power * 1000 / 400
            time_to_80 = (80 - self.battery_soc) / (power * 1000 / self.battery_capacity_kwh / 60)
        else:
            power = random.uniform(3, 22)  # kW
            current = power * 1000 / 230
            time_to_80 = (80 - self.battery_soc) / (power * 1000 / self.battery_capacity_kwh / 60)
        
        return ChargingInfo(
            status=ChargingStatus.FAST_CHARGING if charge_type == "DC" else ChargingStatus.CHARGING,
            current_power_kw=round(power, 2),
            voltage_v=400 if charge_type == "DC" else 230,
            current_a=round(current, 2),
            estimated_time_remaining_minutes=round(time_to_80, 1),
            total_energy_charged_kwh=round(random.uniform(20, 60), 2),
            charger_type=charge_type,
            location=random.choice([
                "Supercharger Paris", "Ionity Lyon", "Station Shell Marseille",
                "Domicile", "Bureau", "Centre commercial"
            ]) if self.charging_active else None
        )
    
    def detect_anomalies(self, is_driving: bool, speed: float, brake_pedal: float) -> Tuple[List[str], float, float]:
        """
        Détecte les anomalies logicielles et matérielles
        Retourne: (codes_erreur, regen_efficiency, regenerative_braking_percent)
        """
        fault_codes = []
        regen_efficiency = self.driver_habits.regenerative_braking_preference
        regenerative_braking_percent = 0.0
        
        # 🛑 ANOMALIES FREINAGE RÉGÉNÉRATIF (déclencheur d'update)
        if is_driving and brake_pedal > 20:  # Freinage actif
            expected_regen = regen_efficiency * brake_pedal * (speed / 100)
            
            # 30% de chance de petite anomalie
            if random.random() < 0.30:
                actual_regen = expected_regen * random.uniform(0.6, 1.0)  # Moins efficace
                self.regenerative_braking_anomalies += 1
                
                if actual_regen < expected_regen * 0.7:
                    fault_codes.append("P0A80")  # Hybrid System Communication Fault
                    if self.regenerative_braking_anomalies > 15:
                        self.update_triggers.append("regenerative_braking_fix")
            else:
                actual_regen = expected_regen
            
            regenerative_braking_percent = min(100, actual_regen * 100)
        
        # ⚠️ ERREURS BMS (Battery Management System) - Déclencheur d'update
        if random.random() < 0.08:  # 8% de chance par appel
            bms_error_type = random.choice([
                ("P0A9F", "Battery Pack Cell Imbalance"),  # Déséquilibre cellulaire
                ("P0A7E", "Battery Voltage Sensor Range"),  # Capteur tension
                ("P0A15", "Battery Pack Not Detected"),     # Détection batterie
                ("P0A98", "Battery Heater Control Circuit"),  # Chauffage batterie
            ])
            fault_codes.append(bms_error_type[0])
            self.bms_error_count += 1
            
            if self.bms_error_count > 10:
                self.update_triggers.append("bms_firmware_update")
        
        # 🔧 ERREURS CAPTEURS
        if random.random() < 0.05:
            fault_codes.append(random.choice([
                "P0A7C",  # Capteur température batterie
                "P0A9B",  # Température batterie
                "P060A",  # PCM/ECM Communication
            ]))
        
        # ❌ Supprimer les doublons et limiter
        fault_codes = list(set(fault_codes))[:5]
        
        return fault_codes, regen_efficiency, regenerative_braking_percent
    
    def update_service_history(self):
        """Simule les passages en SAV (déclencheur d'update)"""
        if random.random() < 0.05:  # 5% de chance par appel
            self.service_events_count += 1
            
            service_type = random.choice([
                "battery_recalibration",
                "bms_update",
                "thermal_management_fix",
                "software_diagnostic"
            ])
            
            # Après 3 passages SAV pour la même raison → update
            if self.service_events_count > 3:
                self.update_triggers.append(f"sav_driven_{service_type}")
    
    
    def generate_connectivity_data(self) -> ConnectivityData:
        """Génère les données de connectivité"""
        is_connected = random.random() > 0.1  # 90% connecté
        signal = random.uniform(-120, -50) if is_connected else random.uniform(-120, -90)
        
        # Événements de télémétrie
        telemetry_events = []
        if random.random() > 0.8:
            telemetry_events.append({
                "type": random.choice(["speed_alert", "battery_low", "maintenance_due"]),
                "timestamp": datetime.now().isoformat(),
                "severity": random.choice(["info", "warning", "error"])
            })
        
        pending_updates = []
        if random.random() > 0.85:
            pending_updates = [
                f"firmware_v2.{random.randint(1, 5)}.{random.randint(0, 9)}",
                "map_update_2026"
            ]
        
        return ConnectivityData(
            connection_status=ConnectivityStatus.CONNECTED if is_connected else ConnectivityStatus.LOW_SIGNAL,
            signal_strength_dbm=round(signal, 1),
            network_type=random.choice(["4G", "5G", "WiFi"]),
            last_sync_timestamp=datetime.now().isoformat(),
            gps_latitude=round(random.uniform(41.8, 48.9), 6),  # France
            gps_longitude=round(random.uniform(-5.5, 8.5), 6),
            gps_accuracy_meters=round(random.uniform(1, 20), 1),
            vehicle_vin=self.vin,
            software_version=self.software_version,
            pending_updates=pending_updates,
            telemetry_events=telemetry_events
        )
    
    def generate_vehicle_state(self, is_driving: bool = True, is_charging: bool = False) -> VehicleState:
        """Génère l'état du véhicule électrique/connecté"""
        timestamp = datetime.now().isoformat()
        
        if not self.driver_habits:
            self.generate_driver_profile()
        
        if is_charging:
            self.charging_active = True
        
        if not is_driving:
            # Véhicule à l'arrêt
            speed = 0.0
            engine_rpm = 0  # Électrique = 0 RPM
            motor_power = 0.0
            brake_percent = 50.0 if not is_charging else 0.0
            accel_percent = 0.0
            regen_braking = 0.0
        else:
            # Véhicule en mouvement
            speed = random.uniform(20, self.driver_habits.max_speed_preference_kmh)
            engine_rpm = 0 if self.vehicle_type == VehicleType.ELECTRIC else int(speed * 40 + random.randint(100, 500))
            
            # Puissance moteur proportionnelle à la vitesse et l'accélération
            motor_power = (speed / self.driver_habits.max_speed_preference_kmh) * self.motor_power_kw
            
            brake_percent = random.uniform(0, 30) if random.random() > 0.7 else 0.0
            accel_percent = random.uniform(30, 100) if brake_percent == 0.0 else 0.0
            
            # Freinage régénératif (seulement en électrique)
            if self.vehicle_type in [VehicleType.ELECTRIC, VehicleType.HYBRID]:
                regen_braking = brake_percent * self.driver_habits.regenerative_braking_preference if brake_percent > 0 else 0.0
            else:
                regen_braking = 0.0
        
        # État du moteur
        engine_temp = 85 + random.uniform(-10, 20) if self.vehicle_type != VehicleType.ELECTRIC else 45 + random.uniform(-5, 15)
        
        # Pression des pneus
        tire_pressure = [
            2.2 + random.uniform(-0.3, 0.3),
            2.2 + random.uniform(-0.3, 0.3),
            2.2 + random.uniform(-0.3, 0.3),
            2.2 + random.uniform(-0.3, 0.3)
        ]
        
        # Angle de volant
        max_steering = 90 if speed < 20 else (45 if speed < 60 else 20)
        steering_angle = random.uniform(-max_steering, max_steering)
        
        # Distance parcourue
        if is_driving:
            self.distance_traveled += speed / 3600
        
        # Batterie
        battery_status = None
        if self.vehicle_type in [VehicleType.ELECTRIC, VehicleType.HYBRID]:
            battery_status = self.generate_battery_status(is_charging=is_charging)
        
        # Charge
        charging_info = None
        if self.vehicle_type in [VehicleType.ELECTRIC, VehicleType.HYBRID]:
            charging_info = self.generate_charging_info()
        
        # Connectivité
        connectivity = self.generate_connectivity_data()
        
        # 🧠 DÉTECTION D'ANOMALIES - Déclencheurs réels d'update
        fault_codes, regen_efficiency, regenerative_braking_percent = self.detect_anomalies(
            is_driving=is_driving, 
            speed=speed, 
            brake_pedal=brake_percent
        )
        
        # 🔧 UPDATE SERVICE HISTORY
        self.update_service_history()
        
        # Consommation énergétique
        energy_consumption = (self.driver_habits.energy_consumption_wh_km if self.vehicle_type == VehicleType.ELECTRIC 
                            else self.driver_habits.fuel_consumption_l_100km)
        
        # Codes de défaut
        # (fault_codes proviennent maintenant de detect_anomalies)
        
        self.current_state = VehicleState(
            timestamp=timestamp,
            vehicle_type=self.vehicle_type,
            speed_kmh=round(speed, 2),
            engine_rpm=engine_rpm,
            motor_power_kw=round(motor_power, 2),
            regenerative_braking_percent=round(regenerative_braking_percent, 1),
            fuel_level_percent=max(0, min(100, random.uniform(10, 100))) if self.vehicle_type == VehicleType.COMBUSTION else 0.0,
            battery_status=battery_status,
            battery_voltage=round(12.0 + random.uniform(-0.5, 1.5), 2),
            engine_temperature_c=round(engine_temp, 1),
            tire_pressure_bar=[round(p, 2) for p in tire_pressure],
            brake_pedal_percent=round(brake_percent, 1),
            acceleration_pedal_percent=round(accel_percent, 1),
            steering_angle_degrees=round(steering_angle, 1),
            distance_traveled_km=round(self.distance_traveled, 2),
            fault_codes=fault_codes,
            charging_info=charging_info,
            connectivity_data=connectivity,
            energy_consumption_wh_km=round(energy_consumption, 2)
        )
        return self.current_state
    
    def generate_environmental_conditions(self) -> EnvironmentalConditions:
        """Génère les conditions environnementales"""
        road_condition = random.choice(list(RoadCondition))
        traffic_level = random.choice(list(TrafficLevel))
        
        # Température selon la saison
        temp = random.uniform(-5, 35)
        
        # Visibilité affectée par les conditions
        if road_condition == RoadCondition.DRY:
            visibility = random.uniform(1000, 10000)
        elif road_condition == RoadCondition.WET:
            visibility = random.uniform(500, 3000)
        elif road_condition == RoadCondition.ICY:
            visibility = random.uniform(200, 1500)
        else:  # SNOWY
            visibility = random.uniform(100, 1000)
        
        weather_map = {
            RoadCondition.DRY: "Dégagé",
            RoadCondition.WET: "Pluie",
            RoadCondition.ICY: "Verglas",
            RoadCondition.SNOWY: "Neige"
        }
        
        self.environmental_conditions = EnvironmentalConditions(
            road_condition=road_condition,
            traffic_level=traffic_level,
            ambient_temperature_c=temp,
            humidity_percent=random.uniform(30, 95),
            visibility_meters=visibility,
            weather_description=weather_map[road_condition]
        )
        return self.environmental_conditions
    
    def generate_driving_session(self, duration_minutes: int = 60) -> List[VehicleState]:
        """Génère une session de conduite complète"""
        session_states = []
        
        # Générer le profil du conducteur une fois
        self.generate_driver_profile()
        self.generate_environmental_conditions()
        
        # Nombre d'états à générer (1 par seconde simulé)
        num_states = duration_minutes * 60
        
        # Simulation de charge au démarrage (5% de chance)
        is_charging = random.random() < 0.05
        
        for i in range(num_states):
            # Simulation simple de variation de vitesse
            is_driving = random.random() > 0.1 or i > 10
            
            # Fin de charge après 30-60 min
            if is_charging and i > random.randint(30*60, 60*60):
                is_charging = False
            
            state = self.generate_vehicle_state(is_driving=is_driving, is_charging=is_charging)
            session_states.append(state)
        
        return session_states
    
    @staticmethod
    def _generate_preferred_hours() -> List[int]:
        """Génère les heures préférées de conduite"""
        preferred = []
        # Pics typiques: matin (7-9), midi (12-14), soir (17-20)
        for hour in range(24):
            if hour in range(7, 10) or hour in range(12, 15) or hour in range(17, 21):
                if random.random() > 0.2:
                    preferred.append(hour)
        return preferred if preferred else [random.randint(0, 23)]
    
    def export_to_json(self, filename: str = "vehicle_data.json"):
        """Exporte les données actuelles en JSON"""
        data = {
            "vehicle_id": self.vehicle_id,
            "vehicle_type": self.vehicle_type.value,
            "vin": self.vin,
            "driver_habits": asdict(self.driver_habits) if self.driver_habits else None,
            "current_state": asdict(self.current_state) if self.current_state else None,
            "environmental_conditions": asdict(self.environmental_conditions) if self.environmental_conditions else None,
            "total_distance_km": self.distance_traveled
        }
        
        # Conversion des enums en strings
        if data["driver_habits"]:
            data["driver_habits"]["behavior_type"] = self.driver_habits.behavior_type.value
            data["driver_habits"]["vehicle_type"] = self.driver_habits.vehicle_type.value
        
        if data["current_state"]:
            data["current_state"]["vehicle_type"] = self.current_state.vehicle_type.value
            if self.current_state.battery_status:
                data["current_state"]["battery_status"] = asdict(self.current_state.battery_status)
            if self.current_state.charging_info:
                data["current_state"]["charging_info"] = asdict(self.current_state.charging_info)
                data["current_state"]["charging_info"]["status"] = self.current_state.charging_info.status.value
            if self.current_state.connectivity_data:
                data["current_state"]["connectivity_data"] = asdict(self.current_state.connectivity_data)
                data["current_state"]["connectivity_data"]["connection_status"] = self.current_state.connectivity_data.connection_status.value
        
        if data["environmental_conditions"]:
            data["environmental_conditions"]["road_condition"] = self.environmental_conditions.road_condition.value
            data["environmental_conditions"]["traffic_level"] = self.environmental_conditions.traffic_level.value
        
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
    
    def to_csv_row(self) -> Dict:
        """Convertit l'état du véhicule en dictionnaire pour export CSV"""
        row = {
            "timestamp": self.current_state.timestamp if self.current_state else "",
            "vehicle_id": self.vehicle_id,
            "vehicle_type": self.vehicle_type.value,
            "vin": self.vin,
            "driver_behavior": self.driver_habits.behavior_type.value if self.driver_habits else "",
            "speed_kmh": self.current_state.speed_kmh if self.current_state else 0,
            "engine_rpm": self.current_state.engine_rpm if self.current_state else 0,
            "motor_power_kw": self.current_state.motor_power_kw if self.current_state else 0,
            "fuel_level_percent": self.current_state.fuel_level_percent if self.current_state else 0,
            "engine_temperature_c": self.current_state.engine_temperature_c if self.current_state else 0,
            "tire_pressure_bar_avg": sum(self.current_state.tire_pressure_bar) / 4 if self.current_state else 0,
            "brake_pedal_percent": self.current_state.brake_pedal_percent if self.current_state else 0,
            "acceleration_pedal_percent": self.current_state.acceleration_pedal_percent if self.current_state else 0,
            "steering_angle_degrees": self.current_state.steering_angle_degrees if self.current_state else 0,
            "distance_traveled_km": self.current_state.distance_traveled_km if self.current_state else 0,
            "eco_mode_usage_percent": self.driver_habits.eco_mode_usage_percent if self.driver_habits else 0,
            "regenerative_braking_percent": self.current_state.regenerative_braking_percent if self.current_state else 0,
        }
        
        # Ajouter données batterie si applicable
        if self.current_state and self.current_state.battery_status:
            row.update({
                "battery_soc_percent": self.current_state.battery_status.state_of_charge_percent,
                "battery_health_percent": self.current_state.battery_status.state_of_health_percent,
                "battery_temperature_c": self.current_state.battery_status.temperature_c,
                "battery_voltage_v": self.current_state.battery_status.voltage_v,
                "estimated_range_km": self.current_state.battery_status.estimated_range_km,
                "battery_cycles": self.current_state.battery_status.cycles_count,
            })
        else:
            row.update({
                "battery_soc_percent": None,
                "battery_health_percent": None,
                "battery_temperature_c": None,
                "battery_voltage_v": None,
                "estimated_range_km": None,
                "battery_cycles": None,
            })
        
        # Ajouter données charge si applicable
        if self.current_state and self.current_state.charging_info:
            row.update({
                "charging_status": self.current_state.charging_info.status.value,
                "charging_power_kw": self.current_state.charging_info.current_power_kw,
                "charger_type": self.current_state.charging_info.charger_type,
            })
        else:
            row.update({
                "charging_status": "inactif",
                "charging_power_kw": 0,
                "charger_type": None,
            })
        
        # Ajouter données connectivité
        if self.current_state and self.current_state.connectivity_data:
            row.update({
                "connectivity_status": self.current_state.connectivity_data.connection_status.value,
                "signal_strength_dbm": self.current_state.connectivity_data.signal_strength_dbm,
                "network_type": self.current_state.connectivity_data.network_type,
                "gps_latitude": self.current_state.connectivity_data.gps_latitude,
                "gps_longitude": self.current_state.connectivity_data.gps_longitude,
                "gps_accuracy_meters": self.current_state.connectivity_data.gps_accuracy_meters,
                "software_version": self.current_state.connectivity_data.software_version,
            })
        
        # Ajouter données environnementales
        if self.environmental_conditions:
            row.update({
                "road_condition": self.environmental_conditions.road_condition.value,
                "traffic_level": self.environmental_conditions.traffic_level.value,
                "ambient_temperature_c": self.environmental_conditions.ambient_temperature_c,
                "humidity_percent": self.environmental_conditions.humidity_percent,
                "visibility_meters": self.environmental_conditions.visibility_meters,
            })
        
        return row
    
    @staticmethod
    def generate_fleet_csv(num_vehicles: int, output_filename: str = "fleet_vehicles.csv"):
        """Génère les données pour une flotte de véhicules et les exporte en CSV"""
        print(f"\n📊 Génération de {num_vehicles} véhicules...")
        
        all_rows = []
        
        for vehicle_num in range(1, num_vehicles + 1):
            # Créer une variété de types de véhicules
            vehicle_type = random.choice(list(VehicleType))
            vehicle_id = f"VEH{vehicle_num:05d}"
            
            generator = VehicleStateGenerator(vehicle_id, vehicle_type)
            generator.generate_driver_profile()
            generator.generate_environmental_conditions()
            
            # Générer 3 états par véhicule (avant, pendant, après conduite)
            for state_num in range(3):
                is_driving = (state_num == 1)
                is_charging = (state_num == 2 and vehicle_type != VehicleType.COMBUSTION 
                              and random.random() < 0.3)
                
                state = generator.generate_vehicle_state(is_driving=is_driving, is_charging=is_charging)
                row = generator.to_csv_row()
                all_rows.append(row)
            
            # Afficher la progression
            if vehicle_num % 100 == 0:
                print(f"  ✓ {vehicle_num} véhicules traités...")
        
        # Écrire en CSV
        if all_rows:
            fieldnames = list(all_rows[0].keys())
            
            with open(output_filename, 'w', newline='', encoding='utf-8') as csvfile:
                writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
                writer.writeheader()
                writer.writerows(all_rows)
            
            print(f"✅ {len(all_rows)} entrées exportées dans {output_filename}")
            return output_filename
        
        return None
    
    def get_summary(self) -> str:
        """Retourne un résumé lisible de l'état actuel"""
        icon_vehicle = "⚡" if self.vehicle_type == VehicleType.ELECTRIC else "🔄" if self.vehicle_type == VehicleType.HYBRID else "🚗"
        
        summary = f"""
╔══════════════════════════════════════════════════════════════╗
║      RÉSUMÉ ÉTAT VÉHICULE {icon_vehicle} - {self.vehicle_id}             ║
║      Type: {self.vehicle_type.value:<40}║
╚══════════════════════════════════════════════════════════════╝

📊 PROFIL CONDUCTEUR:
  • Type: {self.driver_habits.behavior_type.value}
  • Vitesse préférée: {self.driver_habits.max_speed_preference_kmh:.0f} km/h
  • Mode éco: {self.driver_habits.eco_mode_usage_percent:.0f}%
  • Freinage régénératif: {self.driver_habits.regenerative_braking_preference:.1f}/1.0

🚗 ÉTAT ACTUEL:
  • Vitesse: {self.current_state.speed_kmh:.1f} km/h
  • Puissance moteur: {self.current_state.motor_power_kw:.2f} kW"""
        
        if self.vehicle_type == VehicleType.ELECTRIC:
            summary += f"\n  • Consommation: {self.current_state.energy_consumption_wh_km:.0f} Wh/km"
        else:
            summary += f"\n  • RPM: {self.current_state.engine_rpm} tr/min"
        
        summary += f"\n  • Température moteur: {self.current_state.engine_temperature_c:.1f}°C"
        summary += f"\n  • Pression pneus: {[f'{p:.2f}' for p in self.current_state.tire_pressure_bar]}"
        
        if self.current_state.battery_status:
            summary += f"""

🔋 BATTERIE:
  • État de charge: {self.current_state.battery_status.state_of_charge_percent:.1f}%
  • Santé batterie: {self.current_state.battery_status.state_of_health_percent:.1f}%
  • Température: {self.current_state.battery_status.temperature_c:.1f}°C
  • Autonomie estimée: {self.current_state.battery_status.estimated_range_km:.1f} km
  • Énergie disponible: {self.current_state.battery_status.available_energy_kwh:.2f} kWh"""
        
        if self.current_state.charging_info:
            summary += f"""

⚡ CHARGE EN COURS:
  • Statut: {self.current_state.charging_info.status.value}
  • Puissance: {self.current_state.charging_info.current_power_kw:.2f} kW
  • Type: {self.current_state.charging_info.charger_type}
  • Temps estimé: {self.current_state.charging_info.estimated_time_remaining_minutes:.0f} min
  • Station: {self.current_state.charging_info.location}"""
        
        connectivity = self.current_state.connectivity_data
        summary += f"""

📡 CONNECTIVITÉ:
  • Statut: {connectivity.connection_status.value}
  • Signal: {connectivity.signal_strength_dbm:.1f} dBm
  • Réseau: {connectivity.network_type}
  • GPS: ({connectivity.gps_latitude:.4f}, {connectivity.gps_longitude:.4f}) ±{connectivity.gps_accuracy_meters:.1f}m
  • VIN: {connectivity.vehicle_vin}
  • Software: {connectivity.software_version}"""
        
        if connectivity.pending_updates:
            summary += f"\n  • Mises à jour en attente: {', '.join(connectivity.pending_updates)}"
        
        if connectivity.telemetry_events:
            summary += f"\n  • Événements: {len(connectivity.telemetry_events)} événement(s) détecté(s)"
        
        if self.current_state.fault_codes:
            summary += f"\n\n⚠️  DÉFAUTS: {', '.join(self.current_state.fault_codes)}\n"
        
        summary += f"\n📍 Distance totale: {self.current_state.distance_traveled_km:.2f} km\n"
        summary += "═" * 62 + "\n"
        
        return summary


# Exemple d'utilisation
if __name__ == "__main__":
    print("\n" + "="*62)
    print("GÉNÉRATEUR VÉHICULES ÉLECTRIQUES ET CONNECTÉS")
    print("="*62 + "\n")
    
    # Générer une flotte de 1000 véhicules et exporter en CSV
    print("🚗 GÉNÉRATION FLOTTE DE 1000 VÉHICULES EN CSV")
    print("="*62)
    VehicleStateGenerator.generate_fleet_csv(1000, "fleet_vehicles_1000.csv")
    print("="*62 + "\n")
    
    # Tests individuels détaillés
    print("\n🔌 TEST DÉTAILLÉ: VÉHICULE ÉLECTRIQUE")
    print("-" * 62)
    generator_ev = VehicleStateGenerator("EV001", VehicleType.ELECTRIC)
    generator_ev.generate_driver_profile()
    generator_ev.generate_environmental_conditions()
    
    # Générer plusieurs états
    for i in range(3):
        state = generator_ev.generate_vehicle_state(is_driving=i < 2)
        print(f"\nÉtat {i+1}:")
        print(f"  Vitesse: {state.speed_kmh:.1f} km/h | Puissance: {state.motor_power_kw:.2f} kW")
        if state.battery_status:
            print(f"  Batterie: {state.battery_status.state_of_charge_percent:.1f}% | Autonomie: {state.battery_status.estimated_range_km:.1f} km")
        print(f"  Signal: {state.connectivity_data.connection_status.value} ({state.connectivity_data.signal_strength_dbm:.1f} dBm)")
    
    print(generator_ev.get_summary())
    generator_ev.export_to_json("vehicle_electric.json")
    print("✅ Données VE exportées dans vehicle_electric.json\n")
    
    # Test avec un véhicule hybride en charge
    print("\n🔄 TEST DÉTAILLÉ: VÉHICULE HYBRIDE AVEC CHARGE")
    print("-" * 62)
    generator_hybrid = VehicleStateGenerator("HYB001", VehicleType.HYBRID)
    generator_hybrid.generate_driver_profile()
    generator_hybrid.generate_environmental_conditions()
    
    # Simulation de charge
    for i in range(3):
        is_charging = (i == 1)  # Charge au 2e état
        state = generator_hybrid.generate_vehicle_state(is_driving=(i < 1), is_charging=is_charging)
        print(f"\nÉtat {i+1}:")
        print(f"  Vitesse: {state.speed_kmh:.1f} km/h | Freinage rég: {state.regenerative_braking_percent:.1f}%")
        if state.charging_info:
            print(f"  ⚡ Charge: {state.charging_info.current_power_kw:.2f} kW ({state.charging_info.charger_type})")
    
    print(generator_hybrid.get_summary())
    generator_hybrid.export_to_json("vehicle_hybrid.json")
    print("✅ Données hybride exportées dans vehicle_hybrid.json\n")
    
    # Test avec un véhicule thermique
    print("\n🚗 TEST DÉTAILLÉ: VÉHICULE THERMIQUE")
    print("-" * 62)
    generator_ice = VehicleStateGenerator("ICE001", VehicleType.COMBUSTION)
    generator_ice.generate_driver_profile()
    generator_ice.generate_environmental_conditions()
    
    state = generator_ice.generate_vehicle_state(is_driving=True)
    print(f"\nÉtat actuel:")
    print(f"  Vitesse: {state.speed_kmh:.1f} km/h | RPM: {state.engine_rpm} | Carburant: {state.fuel_level_percent:.1f}%")
    print(f"  Connectivité: {state.connectivity_data.connection_status.value}")
    
    print(generator_ice.get_summary())
    generator_ice.export_to_json("vehicle_combustion.json")
    print("✅ Données thermique exportées dans vehicle_combustion.json")
