#!/usr/bin/env python3
"""
Production IoT Sensor API Server
Runs without matplotlib plotting for better performance
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import csv
import pandas as pd
from datetime import datetime

app = Flask(__name__)
CORS(app)

FULL_DATA_FILE = "sensor_data.csv"
TEMP_HUM_FILE = "temp_humidity_data.csv"

# CSV creation with timestamps
if not os.path.exists(FULL_DATA_FILE):
    with open(FULL_DATA_FILE, "w") as f:
        f.write("Temperature,Humidity,Soil,Timestamp\n")

if not os.path.exists(TEMP_HUM_FILE):
    with open(TEMP_HUM_FILE, "w") as f:
        f.write("Temperature,Humidity,Timestamp\n")

# Store latest data in memory for quick access
latest_data = {"temp": [], "hum": [], "soil": []}

@app.route("/data", methods=["GET"])
def receive_data():
    temp = request.args.get("temp")
    hum = request.args.get("hum")
    soil = request.args.get("soil")

    if temp and hum and soil:
        try:
            # Convert to float for validation
            temp_val = float(temp)
            hum_val = float(hum)
            soil_val = float(soil)
            
            print(f"[ESP32] Temp={temp}°C | Hum={hum}% | Soil={soil}")

            # Add timestamp
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            
            # save to csv with timestamp
            with open(FULL_DATA_FILE, "a") as f:
                f.write(f"{temp},{hum},{soil},{timestamp}\n")

            with open(TEMP_HUM_FILE, "a") as f:
                f.write(f"{temp},{hum},{timestamp}\n")

            # store for quick access
            latest_data["temp"].append(temp_val)
            latest_data["hum"].append(hum_val)
            latest_data["soil"].append(soil_val)

            # keep last 50 samples
            for key in latest_data:
                if len(latest_data[key]) > 50:
                    latest_data[key].pop(0)

            # Return JSON response
            return jsonify({
                "status": "success",
                "message": "Data received successfully",
                "data": {
                    "temperature": temp_val,
                    "humidity": hum_val,
                    "soil": soil_val,
                    "timestamp": timestamp
                }
            }), 200
            
        except ValueError:
            return jsonify({"error": "Invalid data format. All values must be numeric."}), 400
    
    return jsonify({"error": "Missing required parameters: temp, hum, soil"}), 400


@app.route("/api/v1/recent/<device>", methods=["GET"])
def get_recent_data(device):
    """Get recent sensor data for a specific device"""
    try:
        limit = request.args.get("limit", 10, type=int)
        
        # Read recent data from CSV
        recent_readings = []
        
        if os.path.exists(FULL_DATA_FILE):
            with open(FULL_DATA_FILE, "r") as f:
                reader = csv.reader(f)
                rows = list(reader)
                
                # Skip header and get last 'limit' rows
                data_rows = rows[1:] if len(rows) > 1 else []
                recent_rows = data_rows[-limit:] if len(data_rows) >= limit else data_rows
                
                for row in recent_rows:
                    if len(row) >= 3:  # Ensure we have temp, hum, soil
                        try:
                            reading = {
                                "temperature": float(row[0]),
                                "humidity": float(row[1]),
                                "soil_moisture": float(row[2]),
                                "timestamp": row[3] if len(row) > 3 else datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                                "device_id": device
                            }
                            recent_readings.append(reading)
                        except (ValueError, IndexError):
                            continue
        
        return jsonify({
            "status": "success",
            "device": device,
            "count": len(recent_readings),
            "data": recent_readings
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Failed to fetch data: {str(e)}"}), 500


@app.route("/api/v1/latest", methods=["GET"])
def get_latest_data():
    """Get the latest sensor readings"""
    try:
        if latest_data["temp"] and latest_data["hum"] and latest_data["soil"]:
            return jsonify({
                "status": "success",
                "data": {
                    "temperature": latest_data["temp"][-1],
                    "humidity": latest_data["hum"][-1],
                    "soil_moisture": latest_data["soil"][-1],
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                }
            }), 200
        else:
            return jsonify({
                "status": "success",
                "data": None,
                "message": "No data available yet"
            }), 200
            
    except Exception as e:
        return jsonify({"error": f"Failed to fetch latest data: {str(e)}"}), 500


@app.route("/api/v1/stats", methods=["GET"])
def get_statistics():
    """Get statistical summary of sensor data"""
    try:
        if not (latest_data["temp"] and latest_data["hum"] and latest_data["soil"]):
            return jsonify({
                "status": "success",
                "data": None,
                "message": "No data available for statistics"
            }), 200
        
        stats = {
            "temperature": {
                "current": latest_data["temp"][-1],
                "min": min(latest_data["temp"]),
                "max": max(latest_data["temp"]),
                "avg": round(sum(latest_data["temp"]) / len(latest_data["temp"]), 2)
            },
            "humidity": {
                "current": latest_data["hum"][-1],
                "min": min(latest_data["hum"]),
                "max": max(latest_data["hum"]),
                "avg": round(sum(latest_data["hum"]) / len(latest_data["hum"]), 2)
            },
            "soil_moisture": {
                "current": latest_data["soil"][-1],
                "min": min(latest_data["soil"]),
                "max": max(latest_data["soil"]),
                "avg": round(sum(latest_data["soil"]) / len(latest_data["soil"]), 2)
            },
            "sample_count": len(latest_data["temp"]),
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        return jsonify({
            "status": "success",
            "data": stats
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Failed to calculate statistics: {str(e)}"}), 500


@app.route("/api/v1/soil-analysis", methods=["GET"])
def get_soil_analysis():
    """Get comprehensive soil analysis using current sensor data"""
    try:
        # Import soil analysis functions
        from soil_type_predictor import analyze_soil_comprehensive
        
        # Check if we have enough data
        if not os.path.exists(FULL_DATA_FILE):
            return jsonify({
                "status": "error",
                "message": "No sensor data available for analysis"
            }), 404
        
        # Run comprehensive soil analysis
        analysis_result = analyze_soil_comprehensive(FULL_DATA_FILE)
        
        if "error" in analysis_result:
            return jsonify({
                "status": "error",
                "message": analysis_result["error"]
            }), 400
        
        return jsonify({
            "status": "success",
            "data": analysis_result
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error", 
            "message": f"Failed to analyze soil: {str(e)}"
        }), 500

@app.route("/api/v1/soil-type", methods=["GET"])
def get_soil_type():
    """Get soil type prediction only"""
    try:
        from soil_type_predictor import predict_soil_type_from_csv
        
        if not os.path.exists(FULL_DATA_FILE):
            return jsonify({
                "status": "error",
                "message": "No sensor data available"
            }), 404
        
        result = predict_soil_type_from_csv(FULL_DATA_FILE)
        
        return jsonify({
            "status": "success",
            "data": result
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to predict soil type: {str(e)}"
        }), 500

@app.route("/api/v1/rainfall-estimate", methods=["GET"])
def get_rainfall_estimate():
    """Get rainfall estimation using temperature and humidity"""
    try:
        from soil_type_predictor import RainfallEstimator
        import pandas as pd
        
        if not os.path.exists(FULL_DATA_FILE):
            return jsonify({
                "status": "error",
                "message": "No sensor data available"
            }), 404
        
        df = pd.read_csv(FULL_DATA_FILE)
        temp_readings = df['Temperature'].tolist()
        humidity_readings = df['Humidity'].tolist()
        
        estimator = RainfallEstimator()
        result = estimator.estimate_annual_rainfall(temp_readings, humidity_readings)
        
        return jsonify({
            "status": "success",
            "data": result
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to estimate rainfall: {str(e)}"
        }), 500

@app.route("/api/v1/ph-estimate", methods=["GET"])
def get_ph_estimate():
    """Get soil pH estimation"""
    try:
        from soil_type_predictor import SoilPHEstimator
        import pandas as pd
        
        if not os.path.exists(FULL_DATA_FILE):
            return jsonify({
                "status": "error",
                "message": "No sensor data available"
            }), 404
        
        df = pd.read_csv(FULL_DATA_FILE)
        temp_readings = df['Temperature'].tolist()
        soil_readings = df['Soil'].tolist()
        
        estimator = SoilPHEstimator()
        result = estimator.estimate_soil_ph(soil_readings, temp_readings)
        
        return jsonify({
            "status": "success",
            "data": result
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to estimate pH: {str(e)}"
        }), 500

@app.route("/api/v1/weather", methods=["GET"])
def get_weather_data():
    """Get weather analysis from sensor data"""
    try:
        if not (latest_data["temp"] and latest_data["hum"]):
            return jsonify({
                "status": "error",
                "message": "No weather data available"
            }), 404
        
        current_temp = latest_data["temp"][-1]
        current_humidity = latest_data["hum"][-1]
        
        # Weather classification
        if current_temp > 35:
            weather_condition = "Hot"
            recommendation = "Increase irrigation frequency"
        elif current_temp < 15:
            weather_condition = "Cold"
            recommendation = "Protect crops from frost"
        else:
            weather_condition = "Moderate"
            recommendation = "Optimal growing conditions"
        
        # Humidity analysis
        if current_humidity > 80:
            humidity_status = "High"
            humidity_advice = "Risk of fungal diseases, ensure good ventilation"
        elif current_humidity < 40:
            humidity_status = "Low"
            humidity_advice = "Consider increasing irrigation"
        else:
            humidity_status = "Optimal"
            humidity_advice = "Good humidity levels for crop growth"
        
        return jsonify({
            "status": "success",
            "data": {
                "current_temperature": current_temp,
                "current_humidity": current_humidity,
                "weather_condition": weather_condition,
                "humidity_status": humidity_status,
                "recommendations": {
                    "temperature": recommendation,
                    "humidity": humidity_advice
                },
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to analyze weather: {str(e)}"
        }), 500

@app.route("/api/v1/irrigation", methods=["GET"])
def get_irrigation_recommendations():
    """Get irrigation recommendations based on soil moisture"""
    try:
        if not latest_data["soil"]:
            return jsonify({
                "status": "error",
                "message": "No soil moisture data available"
            }), 404
        
        current_soil = latest_data["soil"][-1]
        soil_percentage = ((4095 - current_soil) / 4095) * 100
        
        # Irrigation recommendations
        if soil_percentage < 30:
            irrigation_status = "Critical"
            recommendation = "Immediate irrigation required"
            urgency = "High"
        elif soil_percentage < 50:
            irrigation_status = "Low"
            recommendation = "Schedule irrigation within 24 hours"
            urgency = "Medium"
        elif soil_percentage < 70:
            irrigation_status = "Moderate"
            recommendation = "Monitor and irrigate if needed"
            urgency = "Low"
        else:
            irrigation_status = "Adequate"
            recommendation = "No irrigation needed currently"
            urgency = "None"
        
        return jsonify({
            "status": "success",
            "data": {
                "soil_moisture_percentage": round(soil_percentage, 1),
                "irrigation_status": irrigation_status,
                "recommendation": recommendation,
                "urgency": urgency,
                "next_check": "6 hours",
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to analyze irrigation needs: {str(e)}"
        }), 500

@app.route("/api/v1/crop-health", methods=["GET"])
def get_crop_health():
    """Analyze crop health based on environmental conditions"""
    try:
        if not (latest_data["temp"] and latest_data["hum"] and latest_data["soil"]):
            return jsonify({
                "status": "error",
                "message": "Insufficient data for crop health analysis"
            }), 404
        
        temp = latest_data["temp"][-1]
        humidity = latest_data["hum"][-1]
        soil = latest_data["soil"][-1]
        soil_percentage = ((4095 - soil) / 4095) * 100
        
        # Health scoring (0-100)
        temp_score = 100 if 20 <= temp <= 30 else max(0, 100 - abs(temp - 25) * 3)
        humidity_score = 100 if 50 <= humidity <= 70 else max(0, 100 - abs(humidity - 60) * 2)
        soil_score = 100 if 60 <= soil_percentage <= 80 else max(0, 100 - abs(soil_percentage - 70) * 2)
        
        overall_health = round((temp_score + humidity_score + soil_score) / 3, 1)
        
        # Health status
        if overall_health >= 80:
            health_status = "Excellent"
            color = "green"
        elif overall_health >= 60:
            health_status = "Good"
            color = "lightgreen"
        elif overall_health >= 40:
            health_status = "Fair"
            color = "yellow"
        else:
            health_status = "Poor"
            color = "red"
        
        return jsonify({
            "status": "success",
            "data": {
                "overall_health_score": overall_health,
                "health_status": health_status,
                "status_color": color,
                "factors": {
                    "temperature_score": round(temp_score, 1),
                    "humidity_score": round(humidity_score, 1),
                    "soil_moisture_score": round(soil_score, 1)
                },
                "recommendations": [
                    "Monitor temperature regularly" if temp_score < 80 else "Temperature optimal",
                    "Adjust humidity levels" if humidity_score < 80 else "Humidity optimal",
                    "Check irrigation system" if soil_score < 80 else "Soil moisture optimal"
                ],
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to analyze crop health: {str(e)}"
        }), 500

@app.route("/api/v1/alerts", methods=["GET"])
def get_alerts():
    """Get system alerts and warnings"""
    try:
        alerts = []
        
        if latest_data["temp"] and latest_data["hum"] and latest_data["soil"]:
            temp = latest_data["temp"][-1]
            humidity = latest_data["hum"][-1]
            soil = latest_data["soil"][-1]
            soil_percentage = ((4095 - soil) / 4095) * 100
            
            # Temperature alerts
            if temp > 40:
                alerts.append({
                    "type": "critical",
                    "category": "temperature",
                    "message": f"Extreme heat detected: {temp}°C",
                    "action": "Provide shade and increase irrigation"
                })
            elif temp < 5:
                alerts.append({
                    "type": "critical",
                    "category": "temperature",
                    "message": f"Frost risk: {temp}°C",
                    "action": "Protect crops from freezing"
                })
            
            # Humidity alerts
            if humidity > 90:
                alerts.append({
                    "type": "warning",
                    "category": "humidity",
                    "message": f"Very high humidity: {humidity}%",
                    "action": "Improve ventilation to prevent fungal diseases"
                })
            elif humidity < 20:
                alerts.append({
                    "type": "warning",
                    "category": "humidity",
                    "message": f"Very low humidity: {humidity}%",
                    "action": "Consider misting or increasing irrigation"
                })
            
            # Soil moisture alerts
            if soil_percentage < 20:
                alerts.append({
                    "type": "critical",
                    "category": "soil_moisture",
                    "message": f"Critical soil dryness: {soil_percentage:.1f}%",
                    "action": "Immediate irrigation required"
                })
            elif soil_percentage > 90:
                alerts.append({
                    "type": "warning",
                    "category": "soil_moisture",
                    "message": f"Soil waterlogged: {soil_percentage:.1f}%",
                    "action": "Improve drainage and reduce irrigation"
                })
        
        return jsonify({
            "status": "success",
            "data": {
                "alert_count": len(alerts),
                "alerts": alerts,
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to generate alerts: {str(e)}"
        }), 500

@app.route("/api/v1/fertilizer", methods=["GET"])
def get_fertilizer_recommendations():
    """Get fertilizer recommendations based on soil and crop conditions"""
    try:
        crop_type = request.args.get("crop", "general")
        
        # Basic fertilizer recommendations based on crop type
        fertilizer_db = {
            "rice": {
                "nitrogen": "120-150 kg/ha",
                "phosphorus": "60-80 kg/ha",
                "potassium": "40-60 kg/ha",
                "timing": "Split application: 50% at planting, 25% at tillering, 25% at panicle initiation"
            },
            "wheat": {
                "nitrogen": "100-120 kg/ha",
                "phosphorus": "50-60 kg/ha",
                "potassium": "30-40 kg/ha",
                "timing": "Split application: 50% at sowing, 50% at crown root initiation"
            },
            "maize": {
                "nitrogen": "150-200 kg/ha",
                "phosphorus": "60-80 kg/ha",
                "potassium": "40-60 kg/ha",
                "timing": "Split application: 25% at planting, 50% at V6 stage, 25% at tasseling"
            },
            "general": {
                "nitrogen": "100-150 kg/ha",
                "phosphorus": "50-75 kg/ha",
                "potassium": "40-60 kg/ha",
                "timing": "Split application based on crop growth stages"
            }
        }
        
        recommendation = fertilizer_db.get(crop_type, fertilizer_db["general"])
        
        return jsonify({
            "status": "success",
            "data": {
                "crop_type": crop_type,
                "fertilizer_recommendation": recommendation,
                "additional_notes": [
                    "Conduct soil test for precise nutrient requirements",
                    "Adjust based on previous crop residues",
                    "Consider organic matter content",
                    "Monitor plant growth and adjust accordingly"
                ],
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to generate fertilizer recommendations: {str(e)}"
        }), 500

@app.route("/api/v1/pest-disease", methods=["GET"])
def get_pest_disease_risk():
    """Assess pest and disease risk based on environmental conditions"""
    try:
        if not (latest_data["temp"] and latest_data["hum"]):
            return jsonify({
                "status": "error",
                "message": "Insufficient data for pest/disease analysis"
            }), 404
        
        temp = latest_data["temp"][-1]
        humidity = latest_data["hum"][-1]
        
        risks = []
        
        # Fungal disease risk
        if humidity > 80 and 20 <= temp <= 30:
            risks.append({
                "type": "Fungal Diseases",
                "risk_level": "High",
                "conditions": f"High humidity ({humidity}%) and moderate temperature ({temp}°C)",
                "prevention": "Improve air circulation, avoid overhead irrigation, apply fungicides if necessary"
            })
        
        # Bacterial disease risk
        if humidity > 85 and temp > 25:
            risks.append({
                "type": "Bacterial Diseases",
                "risk_level": "Medium",
                "conditions": f"Very high humidity ({humidity}%) and warm temperature ({temp}°C)",
                "prevention": "Reduce leaf wetness, use copper-based bactericides, improve drainage"
            })
        
        # Insect pest risk
        if 25 <= temp <= 35 and 60 <= humidity <= 80:
            risks.append({
                "type": "Insect Pests",
                "risk_level": "Medium",
                "conditions": f"Optimal temperature ({temp}°C) and humidity ({humidity}%) for pest activity",
                "prevention": "Regular monitoring, use pheromone traps, apply appropriate insecticides"
            })
        
        # Viral disease risk (vector-borne)
        if temp > 30 and humidity < 60:
            risks.append({
                "type": "Viral Diseases",
                "risk_level": "Low-Medium",
                "conditions": f"Hot, dry conditions ({temp}°C, {humidity}%) favor insect vectors",
                "prevention": "Control insect vectors, use resistant varieties, remove infected plants"
            })
        
        overall_risk = "High" if any(r["risk_level"] == "High" for r in risks) else "Medium" if risks else "Low"
        
        return jsonify({
            "status": "success",
            "data": {
                "overall_risk_level": overall_risk,
                "risk_factors": risks,
                "general_recommendations": [
                    "Regular field monitoring",
                    "Maintain field hygiene",
                    "Use integrated pest management (IPM)",
                    "Keep records of pest/disease occurrences"
                ],
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to assess pest/disease risk: {str(e)}"
        }), 500

@app.route("/api/v1/growth-stage", methods=["GET"])
def get_growth_stage_analysis():
    """Analyze optimal conditions for different crop growth stages"""
    try:
        crop = request.args.get("crop", "general")
        stage = request.args.get("stage", "vegetative")
        
        # Growth stage requirements
        stage_requirements = {
            "germination": {
                "temperature": [15, 25],
                "humidity": [70, 90],
                "soil_moisture": [80, 95],
                "duration": "7-14 days"
            },
            "vegetative": {
                "temperature": [20, 30],
                "humidity": [60, 80],
                "soil_moisture": [60, 80],
                "duration": "30-60 days"
            },
            "flowering": {
                "temperature": [18, 28],
                "humidity": [50, 70],
                "soil_moisture": [70, 85],
                "duration": "15-30 days"
            },
            "fruiting": {
                "temperature": [22, 32],
                "humidity": [55, 75],
                "soil_moisture": [65, 80],
                "duration": "30-90 days"
            },
            "maturity": {
                "temperature": [20, 30],
                "humidity": [40, 60],
                "soil_moisture": [40, 60],
                "duration": "15-30 days"
            }
        }
        
        requirements = stage_requirements.get(stage, stage_requirements["vegetative"])
        
        # Check current conditions if data available
        current_status = "No data"
        if latest_data["temp"] and latest_data["hum"] and latest_data["soil"]:
            temp = latest_data["temp"][-1]
            humidity = latest_data["hum"][-1]
            soil_percentage = ((4095 - latest_data["soil"][-1]) / 4095) * 100
            
            temp_ok = requirements["temperature"][0] <= temp <= requirements["temperature"][1]
            hum_ok = requirements["humidity"][0] <= humidity <= requirements["humidity"][1]
            soil_ok = requirements["soil_moisture"][0] <= soil_percentage <= requirements["soil_moisture"][1]
            
            if temp_ok and hum_ok and soil_ok:
                current_status = "Optimal"
            elif (temp_ok and hum_ok) or (temp_ok and soil_ok) or (hum_ok and soil_ok):
                current_status = "Good"
            else:
                current_status = "Needs adjustment"
        
        return jsonify({
            "status": "success",
            "data": {
                "crop": crop,
                "growth_stage": stage,
                "requirements": requirements,
                "current_status": current_status,
                "recommendations": [
                    f"Maintain temperature between {requirements['temperature'][0]}-{requirements['temperature'][1]}°C",
                    f"Keep humidity at {requirements['humidity'][0]}-{requirements['humidity'][1]}%",
                    f"Ensure soil moisture is {requirements['soil_moisture'][0]}-{requirements['soil_moisture'][1]}%",
                    f"Expected duration: {requirements['duration']}"
                ],
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to analyze growth stage: {str(e)}"
        }), 500

@app.route("/api/v1/data-export", methods=["GET"])
def export_sensor_data():
    """Export sensor data in various formats"""
    try:
        format_type = request.args.get("format", "json")
        days = request.args.get("days", 7, type=int)
        
        if not os.path.exists(FULL_DATA_FILE):
            return jsonify({
                "status": "error",
                "message": "No data available for export"
            }), 404
        
        # Read data
        import pandas as pd
        df = pd.read_csv(FULL_DATA_FILE)
        
        # Filter by days if specified
        if days > 0:
            df['Timestamp'] = pd.to_datetime(df['Timestamp'])
            cutoff_date = datetime.now() - pd.Timedelta(days=days)
            df = df[df['Timestamp'] >= cutoff_date]
        
        if format_type.lower() == "csv":
            return df.to_csv(index=False), 200, {
                'Content-Type': 'text/csv',
                'Content-Disposition': f'attachment; filename=sensor_data_{days}days.csv'
            }
        else:
            # JSON format
            return jsonify({
                "status": "success",
                "data": {
                    "export_info": {
                        "format": format_type,
                        "days_included": days,
                        "total_records": len(df),
                        "date_range": {
                            "start": df['Timestamp'].min() if not df.empty else None,
                            "end": df['Timestamp'].max() if not df.empty else None
                        }
                    },
                    "sensor_data": df.to_dict('records')
                }
            }), 200
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Failed to export data: {str(e)}"
        }), 500

@app.route("/api/v1/health", methods=["GET"])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "message": "IoT Sensor API is running",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "endpoints": [
            "/data - Receive sensor data",
            "/api/v1/recent/<device> - Get recent data",
            "/api/v1/latest - Get latest reading",
            "/api/v1/stats - Get statistics",
            "/api/v1/soil-analysis - Complete soil analysis",
            "/api/v1/soil-type - Soil type prediction",
            "/api/v1/rainfall-estimate - Rainfall estimation",
            "/api/v1/ph-estimate - Soil pH estimation",
            "/api/v1/weather - Weather analysis",
            "/api/v1/irrigation - Irrigation recommendations",
            "/api/v1/crop-health - Crop health analysis",
            "/api/v1/alerts - System alerts",
            "/api/v1/fertilizer - Fertilizer recommendations",
            "/api/v1/pest-disease - Pest/disease risk assessment",
            "/api/v1/growth-stage - Growth stage analysis",
            "/api/v1/data-export - Export sensor data",
            "/api/v1/health - Health check"
        ]
    }), 200


if __name__ == "__main__":
    import socket
    
    # Get local IP address
    hostname = socket.gethostname()
    local_ip = socket.gethostbyname(hostname)
    
    print("🚀 Starting IoT Sensor API Server (Enhanced Mode)...")
    print("📡 Core Endpoints:")
    print("   - POST/GET /data - Receive sensor data")
    print("   - GET /api/v1/latest - Get latest reading")
    print("   - GET /api/v1/recent/<device> - Get recent data")
    print("   - GET /api/v1/stats - Get statistics")
    print("🤖 AI/ML Endpoints:")
    print("   - GET /api/v1/soil-analysis - Complete soil analysis")
    print("   - GET /api/v1/soil-type - Soil type prediction")
    print("   - GET /api/v1/rainfall-estimate - Rainfall estimation")
    print("   - GET /api/v1/ph-estimate - Soil pH estimation")
    print("🌾 Agricultural Endpoints:")
    print("   - GET /api/v1/weather - Weather analysis")
    print("   - GET /api/v1/irrigation - Irrigation recommendations")
    print("   - GET /api/v1/crop-health - Crop health analysis")
    print("   - GET /api/v1/fertilizer - Fertilizer recommendations")
    print("   - GET /api/v1/pest-disease - Pest/disease risk assessment")
    print("   - GET /api/v1/growth-stage - Growth stage analysis")
    print("🔔 System Endpoints:")
    print("   - GET /api/v1/alerts - System alerts")
    print("   - GET /api/v1/data-export - Export sensor data")
    print("   - GET /api/v1/health - Health check")
    print(f"🌐 Server running at: http://localhost:5000")
    print(f"🌐 Network access at: http://{local_ip}:5000")
    print(f"🏷️  Fixed hostname: http://iotserver.local:5000")
    print("💡 Press Ctrl+C to stop the server")
    
    try:
        app.run(host="0.0.0.0", port=5000, debug=False)
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")