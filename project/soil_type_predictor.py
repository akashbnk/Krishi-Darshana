#!/usr/bin/env python3
"""
Soil Type Prediction using Moisture Pattern Analysis
Analyzes soil moisture retention and drainage patterns to predict soil type
"""

import numpy as np
from datetime import datetime, timedelta
import json

class SoilTypePredictor:
    def __init__(self):
        # Soil type characteristics based on moisture behavior
        self.soil_profiles = {
            'clay': {
                'moisture_retention': 0.85,  # High water retention
                'drainage_rate': 0.1,        # Slow drainage
                'moisture_range': [70, 95],  # Stays wet longer
                'variability': 0.05          # Low variability
            },
            'sandy': {
                'moisture_retention': 0.3,   # Low water retention
                'drainage_rate': 0.8,        # Fast drainage
                'moisture_range': [10, 40],  # Dries quickly
                'variability': 0.3           # High variability
            },
            'loamy': {
                'moisture_retention': 0.6,   # Moderate retention
                'drainage_rate': 0.4,        # Moderate drainage
                'moisture_range': [40, 70],  # Balanced moisture
                'variability': 0.15          # Moderate variability
            },
            'silty': {
                'moisture_retention': 0.75,  # Good retention
                'drainage_rate': 0.25,       # Slow-moderate drainage
                'moisture_range': [60, 85],  # Holds moisture well
                'variability': 0.1           # Low-moderate variability
            }
        }
    
    def analyze_moisture_pattern(self, moisture_readings, timestamps):
        """
        Analyze soil moisture patterns to predict soil type
        """
        if len(moisture_readings) < 10:
            return {"error": "Need at least 10 readings for analysis"}
        
        # Convert analog readings to percentage
        moisture_percent = [((4095 - reading) / 4095) * 100 for reading in moisture_readings]
        
        # Calculate pattern characteristics
        avg_moisture = np.mean(moisture_percent)
        moisture_variability = np.std(moisture_percent) / np.mean(moisture_percent)
        
        # Analyze drainage rate (if we have irrigation events)
        drainage_rate = self.estimate_drainage_rate(moisture_percent)
        
        # Calculate retention capacity
        retention_score = self.calculate_retention_score(moisture_percent)
        
        # Score each soil type
        soil_scores = {}
        for soil_type, profile in self.soil_profiles.items():
            score = 0
            
            # Moisture range score
            if profile['moisture_range'][0] <= avg_moisture <= profile['moisture_range'][1]:
                score += 40
            else:
                # Penalty for being outside range
                distance = min(abs(avg_moisture - profile['moisture_range'][0]), 
                             abs(avg_moisture - profile['moisture_range'][1]))
                score += max(0, 40 - distance * 2)
            
            # Variability score
            variability_diff = abs(moisture_variability - profile['variability'])
            score += max(0, 30 - variability_diff * 100)
            
            # Retention score
            retention_diff = abs(retention_score - profile['moisture_retention'])
            score += max(0, 30 - retention_diff * 50)
            
            soil_scores[soil_type] = min(100, score)
        
        # Find best match
        best_soil = max(soil_scores, key=soil_scores.get)
        confidence = soil_scores[best_soil]
        
        return {
            "predicted_soil_type": best_soil,
            "confidence": round(confidence, 1),
            "all_scores": soil_scores,
            "analysis": {
                "avg_moisture": round(avg_moisture, 1),
                "variability": round(moisture_variability, 3),
                "retention_score": round(retention_score, 2),
                "drainage_rate": round(drainage_rate, 2)
            }
        }
    
    def estimate_drainage_rate(self, moisture_readings):
        """Estimate how quickly soil drains"""
        if len(moisture_readings) < 5:
            return 0.5  # Default moderate drainage
        
        # Look for moisture decline patterns
        declines = []
        for i in range(1, len(moisture_readings)):
            if moisture_readings[i] < moisture_readings[i-1]:
                decline_rate = (moisture_readings[i-1] - moisture_readings[i]) / moisture_readings[i-1]
                declines.append(decline_rate)
        
        return np.mean(declines) if declines else 0.5
    
    def calculate_retention_score(self, moisture_readings):
        """Calculate how well soil retains moisture"""
        if len(moisture_readings) < 3:
            return 0.5
        
        # Higher values indicate better retention
        max_moisture = max(moisture_readings)
        min_moisture = min(moisture_readings)
        
        if max_moisture == 0:
            return 0
        
        retention = min_moisture / max_moisture
        return retention

class RainfallEstimator:
    """Estimate annual rainfall using temperature and humidity patterns"""
    
    def __init__(self):
        # Regional rainfall patterns based on temp/humidity
        self.rainfall_models = {
            'arid': {'temp_range': [25, 45], 'humidity_range': [10, 40], 'rainfall': [100, 300]},
            'semi_arid': {'temp_range': [20, 35], 'humidity_range': [30, 50], 'rainfall': [300, 600]},
            'temperate': {'temp_range': [15, 30], 'humidity_range': [50, 70], 'rainfall': [600, 1200]},
            'humid': {'temp_range': [20, 35], 'humidity_range': [70, 90], 'rainfall': [1200, 2500]},
            'tropical': {'temp_range': [25, 35], 'humidity_range': [80, 95], 'rainfall': [2000, 4000]}
        }
    
    def estimate_annual_rainfall(self, temp_readings, humidity_readings):
        """Estimate annual rainfall from temperature and humidity patterns"""
        if len(temp_readings) < 5 or len(humidity_readings) < 5:
            return {"error": "Need at least 5 readings for rainfall estimation"}
        
        avg_temp = np.mean(temp_readings)
        avg_humidity = np.mean(humidity_readings)
        
        # Score each climate type
        climate_scores = {}
        for climate, model in self.rainfall_models.items():
            temp_score = 0
            humidity_score = 0
            
            # Temperature scoring
            if model['temp_range'][0] <= avg_temp <= model['temp_range'][1]:
                temp_score = 100
            else:
                temp_distance = min(abs(avg_temp - model['temp_range'][0]), 
                                  abs(avg_temp - model['temp_range'][1]))
                temp_score = max(0, 100 - temp_distance * 5)
            
            # Humidity scoring
            if model['humidity_range'][0] <= avg_humidity <= model['humidity_range'][1]:
                humidity_score = 100
            else:
                hum_distance = min(abs(avg_humidity - model['humidity_range'][0]), 
                                 abs(avg_humidity - model['humidity_range'][1]))
                humidity_score = max(0, 100 - hum_distance * 2)
            
            climate_scores[climate] = (temp_score + humidity_score) / 2
        
        # Find best matching climate
        best_climate = max(climate_scores, key=climate_scores.get)
        confidence = climate_scores[best_climate]
        
        # Estimate rainfall range
        rainfall_range = self.rainfall_models[best_climate]['rainfall']
        
        # Fine-tune based on humidity (higher humidity = higher rainfall within range)
        humidity_factor = (avg_humidity - 20) / 80  # Normalize to 0-1
        humidity_factor = max(0, min(1, humidity_factor))
        
        estimated_rainfall = rainfall_range[0] + (rainfall_range[1] - rainfall_range[0]) * humidity_factor
        
        return {
            "estimated_annual_rainfall_mm": round(estimated_rainfall, 0),
            "climate_type": best_climate,
            "confidence": round(confidence, 1),
            "rainfall_range": rainfall_range,
            "analysis": {
                "avg_temperature": round(avg_temp, 1),
                "avg_humidity": round(avg_humidity, 1),
                "humidity_factor": round(humidity_factor, 2)
            }
        }

class SoilPHEstimator:
    """Estimate soil pH using moisture and temperature correlation"""
    
    def __init__(self):
        # pH correlation patterns
        self.ph_indicators = {
            'acidic': {'moisture_range': [20, 60], 'temp_range': [15, 25], 'ph_range': [4.5, 6.0]},
            'neutral': {'moisture_range': [40, 80], 'temp_range': [20, 30], 'ph_range': [6.0, 7.5]},
            'alkaline': {'moisture_range': [10, 50], 'temp_range': [25, 40], 'ph_range': [7.5, 9.0]}
        }
    
    def estimate_soil_ph(self, moisture_readings, temp_readings):
        """Estimate soil pH from moisture and temperature patterns"""
        if len(moisture_readings) < 5 or len(temp_readings) < 5:
            return {"error": "Need at least 5 readings for pH estimation"}
        
        # Convert moisture readings to percentage
        moisture_percent = [((4095 - reading) / 4095) * 100 for reading in moisture_readings]
        avg_moisture = np.mean(moisture_percent)
        avg_temp = np.mean(temp_readings)
        
        # Score each pH category
        ph_scores = {}
        for ph_type, indicators in self.ph_indicators.items():
            moisture_score = 0
            temp_score = 0
            
            # Moisture scoring
            if indicators['moisture_range'][0] <= avg_moisture <= indicators['moisture_range'][1]:
                moisture_score = 100
            else:
                moisture_distance = min(abs(avg_moisture - indicators['moisture_range'][0]), 
                                      abs(avg_moisture - indicators['moisture_range'][1]))
                moisture_score = max(0, 100 - moisture_distance * 2)
            
            # Temperature scoring
            if indicators['temp_range'][0] <= avg_temp <= indicators['temp_range'][1]:
                temp_score = 100
            else:
                temp_distance = min(abs(avg_temp - indicators['temp_range'][0]), 
                                  abs(avg_temp - indicators['temp_range'][1]))
                temp_score = max(0, 100 - temp_distance * 3)
            
            ph_scores[ph_type] = (moisture_score + temp_score) / 2
        
        # Find best matching pH type
        best_ph_type = max(ph_scores, key=ph_scores.get)
        confidence = ph_scores[best_ph_type]
        
        # Estimate specific pH value within range
        ph_range = self.ph_indicators[best_ph_type]['ph_range']
        
        # Fine-tune based on moisture and temperature
        moisture_factor = (avg_moisture - 20) / 60  # Normalize
        temp_factor = (avg_temp - 15) / 25  # Normalize
        combined_factor = (moisture_factor + temp_factor) / 2
        combined_factor = max(0, min(1, combined_factor))
        
        estimated_ph = ph_range[0] + (ph_range[1] - ph_range[0]) * combined_factor
        
        return {
            "estimated_ph": round(estimated_ph, 1),
            "ph_category": best_ph_type,
            "confidence": round(confidence, 1),
            "ph_range": ph_range,
            "analysis": {
                "avg_moisture": round(avg_moisture, 1),
                "avg_temperature": round(avg_temp, 1),
                "moisture_factor": round(moisture_factor, 2),
                "temp_factor": round(temp_factor, 2)
            }
        }

# Comprehensive soil analysis function
def analyze_soil_comprehensive(csv_file):
    """Complete soil analysis: type, rainfall, and pH prediction"""
    import pandas as pd
    
    try:
        df = pd.read_csv(csv_file)
        
        # Extract sensor data
        temp_readings = df['Temperature'].tolist()
        humidity_readings = df['Humidity'].tolist()
        soil_readings = df['Soil'].tolist()
        timestamps = df['Timestamp'].tolist() if 'Timestamp' in df.columns else None
        
        # Initialize predictors
        soil_predictor = SoilTypePredictor()
        rainfall_estimator = RainfallEstimator()
        ph_estimator = SoilPHEstimator()
        
        # Run all analyses
        soil_analysis = soil_predictor.analyze_moisture_pattern(soil_readings, timestamps)
        rainfall_analysis = rainfall_estimator.estimate_annual_rainfall(temp_readings, humidity_readings)
        ph_analysis = ph_estimator.estimate_soil_ph(soil_readings, temp_readings)
        
        return {
            "soil_type": soil_analysis,
            "rainfall_estimation": rainfall_analysis,
            "ph_estimation": ph_analysis,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "data_points": len(temp_readings)
        }
    
    except Exception as e:
        return {"error": f"Failed to analyze soil: {str(e)}"}

# Example usage function
def predict_soil_type_from_csv(csv_file):
    """Read sensor data and predict soil type"""
    import pandas as pd
    
    try:
        df = pd.read_csv(csv_file)
        
        # Get soil moisture readings
        soil_readings = df['Soil'].tolist()
        timestamps = df['Timestamp'].tolist() if 'Timestamp' in df.columns else None
        
        predictor = SoilTypePredictor()
        result = predictor.analyze_moisture_pattern(soil_readings, timestamps)
        
        return result
    
    except Exception as e:
        return {"error": f"Failed to analyze: {str(e)}"}

if __name__ == "__main__":
    # Test comprehensive soil analysis
    result = analyze_soil_comprehensive("sensor_data.csv")
    print("🌱 Comprehensive Soil Analysis:")
    print(json.dumps(result, indent=2))