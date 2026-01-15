import streamlit as st
import pandas as pd
import joblib
import numpy as np
import matplotlib.pyplot as plt

# Configuration de la page
st.set_page_config(
    page_title="IA Prédiction de Maintenance - Kemet Project",
    page_icon="🚗",
    layout="wide"
)

# --- LOGIQUE MÉTIER & CONFIGURATION ---

# Seuils critiques pour les recommandations (basés sur le notebook)
CRITICAL_THRESHOLDS = {
    'engine_rpm': {'threshold': 5500, 'type': 'high', 'msg': 'Mise à jour ECU (Optimisation Régime)'},
    'engine_temperature_c': {'threshold': 110, 'type': 'high', 'msg': 'Mise à jour Gestion Thermique'},
    'battery_soc_percent': {'threshold': 20, 'type': 'low', 'msg': 'Mise à jour BMS (Energy Saver)'},
    'battery_health_percent': {'threshold': 70, 'type': 'low', 'msg': 'Mise à jour BMS (Calibration SOH)'},
    'battery_temperature_c': {'min': 5, 'max': 45, 'type': 'range', 'msg': 'Mise à jour Pilotage Refroidissement Batterie'},
    'tire_pressure_bar_avg': {'min': 2.0, 'max': 3.0, 'type': 'range', 'msg': 'Mise à jour Seuils TPMS'},
    'brake_pedal_percent': {'threshold': 90, 'type': 'high', 'msg': 'Mise à jour ABS/ESP (Sensibilité)'},
    'vibration_level': {'threshold': 5, 'type': 'high', 'msg': 'Mise à jour Suspension Active'},
     # Ajoutez d'autres seuils pertinents ici
}

def get_smart_recommendations(row):
    """Génère des recommandations basées sur les valeurs des capteurs."""
    recos = []
    
    for sensor, config in CRITICAL_THRESHOLDS.items():
        if sensor not in row:
            continue
            
        val = row[sensor]
        if pd.isna(val):
            continue
            
        if config['type'] == 'high':
            if val > config['threshold']:
                recos.append(f"⚠️ {config['msg']} ({val:.1f} > {config['threshold']})")
        elif config['type'] == 'low':
            if val < config['threshold']:
                recos.append(f"⚠️ {config['msg']} ({val:.1f} < {config['threshold']})")
        elif config['type'] == 'range':
            if val < config['min'] or val > config['max']:
                recos.append(f"⚠️ {config['msg']} (Val: {val:.1f})")
                
    if not recos:
        recos.append("🔄 Mise à jour Logicielle Générale (Pack Sécurité)")
        
    return recos

@st.cache_resource
def load_artifacts():
    try:
        return joblib.load('model_artifacts.pkl')
    except FileNotFoundError:
        return None

# --- INTERFACE UTILISATEUR ---

artifacts = load_artifacts()

if not artifacts:
    st.error("Le fichier 'model_artifacts.pkl' est introuvable. Veuillez exécuter 'train_model.py' d'abord.")
else:
    model = artifacts['model']
    encoders = artifacts['encoders']
    imputer = artifacts['imputer']
    feature_names = artifacts['feature_names']
    target_classes = artifacts['target_classes']

    st.title("🚗 Centre de Contrôle Kemet - Maintenance Prédictive")
    st.markdown("---")

    # Sidebar
    st.sidebar.header("Paramètres")
    mode = st.sidebar.radio("Mode d'analyse:", ["Tableau de Bord Flotte (Global)", "Diagnostic Véhicule (Unitaire)"])

    if mode == "Diagnostic Véhicule (Unitaire)":
        st.subheader("🔎 Diagnostic Approfondi")
        
        with st.form("input_form"):
            col1, col2, col3 = st.columns(3)
            input_data = {}
            
            # Distribution des champs dans les colonnes
            fields_per_col = len(feature_names) // 3 + 1
            
            for i, feature in enumerate(feature_names):
                col = [col1, col2, col3][i // fields_per_col]
                with col:
                    if feature in encoders:
                        classes = list(encoders[feature].classes_)
                        input_data[feature] = st.selectbox(feature, classes)
                    else:
                        # Valeurs par défaut intelligentes (moyennes/médianes approximatives)
                        default_val = 0.0
                        if 'temp' in feature: default_val = 25.0
                        if 'pressure' in feature: default_val = 2.4
                        if 'health' in feature: default_val = 95.0
                        if 'soc' in feature: default_val = 50.0
                        
                        input_data[feature] = st.number_input(feature, value=default_val)
            
            submit = st.form_submit_button("Lancer le Diagnostic", type="primary")

        if submit:
            # Traitement
            df_input = pd.DataFrame([input_data])
            for col, encoder in encoders.items():
                if col in df_input.columns:
                    df_input[col] = encoder.transform(df_input[col])
            
            X_input = imputer.transform(df_input[features_sorted := feature_names]) # Ensure order
            
            prediction = model.predict(X_input)[0]
            proba = model.predict_proba(X_input)[0][1]
            
            # Affichage Résultats
            st.markdown("### Rapport d'Analyse")
            
            res_col1, res_col2 = st.columns([1, 2])
            
            with res_col1:
                st.metric("Score de Risque", f"{proba:.1%}")
                if prediction == 1:
                    st.error("🚨 INTERVENTION REQUISE")
                else:
                    st.success("✅ VÉHICULE SAIN")
            
            with res_col2:
                st.markdown("#### Actions Recommandées")
                if prediction == 1:
                    recos = get_smart_recommendations(input_data)
                    for r in recos:
                        st.info(r, icon="🔧")
                else:
                    st.write("Aucune action immédiate nécessaire. Continuez le plan de maintenance standard.")

    elif mode == "Tableau de Bord Flotte (Global)":
        st.subheader("📊 Supervision de la Flotte")
        
        uploaded_file = st.sidebar.file_uploader("Charger les données de flotte (CSV)", type="csv")
        
        if uploaded_file:
            data = pd.read_csv(uploaded_file)
            
            if st.sidebar.button("Analyser la Flotte", type="primary"):
                with st.spinner('Analyse en cours...'):
                    # Preprocessing
                    df_proc = data.copy()
                    for col, encoder in encoders.items():
                        if col in df_proc.columns:
                            df_proc[col] = df_proc[col].fillna('unknown').astype(str)
                            # Fallback pour catégories inconnues
                            mask = ~df_proc[col].isin(encoder.classes_)
                            if mask.any():
                                df_proc.loc[mask, col] = encoder.classes_[0]
                            df_proc[col] = encoder.transform(df_proc[col])
                            
                    X_batch = imputer.transform(df_proc[feature_names])
                    preds = model.predict(X_batch)
                    probas = model.predict_proba(X_batch)[:, 1]
                    
                    # Enrichissement des données
                    data['Risque_Detecte'] = preds
                    data['Probabilite_Panne'] = probas
                    
                    # Génération des recommandations ligne par ligne
                    recommandations = []
                    for idx, row in data.iterrows():
                        if preds[idx] == 1:
                            recos = get_smart_recommendations(row)
                            recommandations.append(", ".join([r.replace('⚠️ ', '') for r in recos]))
                        else:
                            recommandations.append("")
                    data['Mises_a_Jour_Proposees'] = recommandations

                    # --- VUE SYNTHÉTIQUE ---
                    
                    # KPI
                    kpi1, kpi2, kpi3 = st.columns(3)
                    n_total = len(data)
                    n_risk = sum(preds)
                    
                    kpi1.metric("Véhicules Analysés", n_total)
                    kpi2.metric("Véhicules à Risque", n_risk, delta=f"{n_risk/n_total:.1%}", delta_color="inverse")
                    kpi3.metric("Santé Flotte", f"{(n_total-n_risk)/n_total:.1%}")

                    st.markdown("### 📋 Liste des Véhicules à Attention Prioritaire")
                    
                    # Filtrage automatique pour éviter la surcharge
                    risk_only = st.checkbox("Afficher uniquement les véhicules à risque", value=True)
                    
                    df_display = data.copy()
                    if risk_only:
                        df_display = df_display[df_display['Risque_Detecte'] == 1]
                        # Trier par probabilité décroissante
                        df_display = df_display.sort_values('Probabilite_Panne', ascending=False)
                    
                    # Sélection des colonnes pertinentes pour l'affichage
                    cols_to_show = ['vehicle_id', 'Probabilite_Panne', 'Mises_a_Jour_Proposees']
                    # Ajouter quelques infos contextuelles si dispo
                    optional_cols = ['vehicle_type', 'distance_traveled_km'] # Updated based on known columns in train_model output
                    for c in optional_cols:
                        if c in data.columns: cols_to_show.append(c)
                    
                    # Configuration de l'affichage du tableau
                    st.dataframe(
                        df_display[cols_to_show],
                        column_config={
                            "Probabilite_Panne": st.column_config.ProgressColumn(
                                "Niveau de Risque",
                                help="Probabilité d'une défaillance",
                                format="%.1f%%",
                                min_value=0,
                                max_value=1,
                            ),
                            "vehicle_id": "ID Véhicule",
                            "Mises_a_Jour_Proposees": st.column_config.TextColumn("Actions Recommandées", width="large"),
                        },
                        hide_index=True,
                        use_container_width=True
                    )
                    
                    # Export
                    csv = df_display.to_csv(index=False).encode('utf-8')
                    st.download_button("Télécharger le rapport filtré", csv, "rapport_maintenance.csv", "text/csv")

        else:
            st.info("Veuillez charger un fichier CSV pour commencer l'analyse.")
