"""
Générateur de flotte de 1000 véhicules électriques
Exporte les données réelles d'usage et les déclencheurs de mise à jour dans un CSV
"""

import csv
import random
from datetime import datetime
from gen_state_vehicule import VehicleStateGenerator, VehicleType

def generate_fleet_dataset(num_vehicles=1000, interactions_per_vehicle=20, output_file="fleet_vehicles_1000.csv"):
    """
    Génère 1000 véhicules avec déclencheurs accumulés
    """
    
    print(f"\n🚗 GÉNÉRATION DE FLOTTE DE {num_vehicles} VÉHICULES")
    print("=" * 80)
    
    fieldnames = [
        'timestamp', 'vehicle_id', 'vehicle_type', 'vin', 'driver_behavior', 'software_version',
        'speed_kmh', 'engine_rpm', 'motor_power_kw', 'fuel_level_percent',
        'engine_temperature_c', 'tire_pressure_bar_avg', 'brake_pedal_percent',
        'acceleration_pedal_percent', 'steering_angle_degrees', 'distance_traveled_km',
        'eco_mode_usage_percent', 'regenerative_braking_percent',
        'battery_soc_percent', 'battery_health_percent', 'battery_temperature_c',
        'battery_voltage_v', 'estimated_range_km', 'battery_cycles',
        'cell_imbalance_percent',
        'charging_status', 'charging_power_kw', 'charger_type',
        'connectivity_status', 'signal_strength_dbm', 'network_type',
        'gps_latitude', 'gps_longitude', 'gps_accuracy_meters',
        'ambient_temperature_c', 'humidity_percent', 'visibility_meters',
        'road_condition', 'traffic_level',
        'fault_codes_count', 'fault_codes',
        'bms_error_count', 'soc_estimation_errors', 'regenerative_braking_anomalies',
        'thermal_warnings', 'service_events', 'charging_issues',
        'update_triggers', 'needs_update'
    ]
    
    rows = []
    vehicle_ids = [f"VEH{str(i).zfill(5)}" for i in range(1, num_vehicles + 1)]
    
    print(f"\n📊 Génération de {num_vehicles} véhicules avec {interactions_per_vehicle} interactions chacun...\n")
    
    for idx, vehicle_id in enumerate(vehicle_ids, 1):
        if idx % 100 == 0:
            print(f"   ✓ {idx}/{num_vehicles} véhicules générés...")
        
        vehicle_type = random.choice([VehicleType.ELECTRIC, VehicleType.HYBRID])
        generator = VehicleStateGenerator(vehicle_id, vehicle_type)
        generator.generate_driver_profile()
        env = generator.generate_environmental_conditions()
        
        # Accumulate triggers
        for _ in range(interactions_per_vehicle):
            is_driving = random.random() < 0.7
            is_charging = random.random() < 0.2 if not is_driving else False
            state = generator.generate_vehicle_state(is_driving=is_driving, is_charging=is_charging)
        
        # Final state
        state = generator.generate_vehicle_state(is_driving=True, is_charging=False)
        
        # Build row
        row = {
            'timestamp': state.timestamp,
            'vehicle_id': vehicle_id,
            'vehicle_type': state.vehicle_type.value,
            'vin': state.connectivity_data.vehicle_vin,
            'driver_behavior': generator.driver_habits.behavior_type.value,
            'software_version': state.connectivity_data.software_version,
            'speed_kmh': state.speed_kmh,
            'engine_rpm': state.engine_rpm,
            'motor_power_kw': state.motor_power_kw,
            'fuel_level_percent': state.fuel_level_percent,
            'engine_temperature_c': state.engine_temperature_c,
            'tire_pressure_bar_avg': round(sum(state.tire_pressure_bar) / len(state.tire_pressure_bar), 2),
            'brake_pedal_percent': state.brake_pedal_percent,
            'acceleration_pedal_percent': state.acceleration_pedal_percent,
            'steering_angle_degrees': state.steering_angle_degrees,
            'distance_traveled_km': state.distance_traveled_km,
            'eco_mode_usage_percent': generator.driver_habits.eco_mode_usage_percent,
            'regenerative_braking_percent': state.regenerative_braking_percent,
            'battery_soc_percent': state.battery_status.state_of_charge_percent if state.battery_status else '',
            'battery_health_percent': state.battery_status.state_of_health_percent if state.battery_status else '',
            'battery_temperature_c': state.battery_status.temperature_c if state.battery_status else '',
            'battery_voltage_v': state.battery_status.voltage_v if state.battery_status else '',
            'estimated_range_km': state.battery_status.estimated_range_km if state.battery_status else '',
            'battery_cycles': state.battery_status.cycles_count if state.battery_status else '',
            'cell_imbalance_percent': state.battery_status.cell_imbalance_percent if state.battery_status else '',
            'charging_status': state.charging_info.status.value if state.charging_info else 'inactif',
            'charging_power_kw': state.charging_info.current_power_kw if state.charging_info else 0,
            'charger_type': state.charging_info.charger_type if state.charging_info else '',
            'connectivity_status': state.connectivity_data.connection_status.value,
            'signal_strength_dbm': state.connectivity_data.signal_strength_dbm,
            'network_type': state.connectivity_data.network_type,
            'gps_latitude': state.connectivity_data.gps_latitude,
            'gps_longitude': state.connectivity_data.gps_longitude,
            'gps_accuracy_meters': state.connectivity_data.gps_accuracy_meters,
            'ambient_temperature_c': env.ambient_temperature_c,
            'humidity_percent': env.humidity_percent,
            'visibility_meters': env.visibility_meters,
            'road_condition': env.road_condition.value,
            'traffic_level': env.traffic_level.value,
            'fault_codes_count': len(state.fault_codes),
            'fault_codes': '|'.join(state.fault_codes) if state.fault_codes else '',
            'bms_error_count': generator.bms_error_count,
            'soc_estimation_errors': generator.soc_estimation_errors,
            'regenerative_braking_anomalies': generator.regenerative_braking_anomalies,
            'thermal_warnings': generator.thermal_warnings,
            'service_events': generator.service_events_count,
            'charging_issues': generator.charging_issues,
            'update_triggers': '|'.join(list(set(generator.update_triggers))) if generator.update_triggers else 'none',
            'needs_update': 1 if generator.update_triggers else 0
        }
        
        rows.append(row)
    
    # Write CSV
    print(f"\n💾 Écriture de {len(rows):,} lignes dans {output_file}...")
    
    with open(output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
    
    print(f"✅ Fichier créé avec succès: {output_file}")
    
    # Stats
    print("\n📈 STATISTIQUES DE LA FLOTTE")
    print("=" * 80)
    
    electric = sum(1 for r in rows if r['vehicle_type'] == 'électrique')
    hybrid = sum(1 for r in rows if r['vehicle_type'] == 'hybride')
    needs_update = sum(1 for r in rows if r['needs_update'] == 1)
    
    print(f"   Véhicules électriques: {electric} ({100*electric/len(rows):.1f}%)")
    print(f"   Véhicules hybrides: {hybrid} ({100*hybrid/len(rows):.1f}%)")
    print(f"\n   Nécessitant une mise à jour: {needs_update} ({100*needs_update/len(rows):.1f}%)")
    
    all_triggers = []
    for r in rows:
        if r['update_triggers'] != 'none':
            all_triggers.extend(r['update_triggers'].split('|'))
    
    if all_triggers:
        from collections import Counter
        print(f"\n🔧 TOP DÉCLENCHEURS DE MISE À JOUR:")
        for trigger, count in Counter(all_triggers).most_common(10):
            print(f"   • {trigger}: {count}")
    
    print("\n" + "=" * 80)
    print("✨ Dataset généré!")
    print(f"📌 {output_file}\n")
    

if __name__ == "__main__":
    generate_fleet_dataset(num_vehicles=1000, interactions_per_vehicle=20, output_file="fleet_vehicles_1000.csv")
