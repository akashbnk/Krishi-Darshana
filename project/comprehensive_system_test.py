#!/usr/bin/env python3
"""
Comprehensive system test to identify and report any issues
"""

import requests
import json
import time

def comprehensive_system_test():
    """Run comprehensive tests to identify any system issues"""
    
    print("🔍 Comprehensive System Diagnostic")
    print("=" * 60)
    
    issues_found = []
    warnings = []
    
    # Test 1: Flask Server Health
    print("\n1. Testing Flask Server Health...")
    try:
        response = requests.get("http://localhost:5000/api/v1/health", timeout=5)
        if response.status_code == 200:
            health_data = response.json()
            print(f"✅ Flask server healthy - {len(health_data['endpoints'])} endpoints")
        else:
            issues_found.append(f"Flask server returned status {response.status_code}")
    except Exception as e:
        issues_found.append(f"Flask server not accessible: {e}")
    
    # Test 2: ESP32 Data Reception
    print("\n2. Testing ESP32 Data Reception...")
    try:
        response = requests.get("http://localhost:5000/api/v1/latest", timeout=5)
        if response.status_code == 200:
            data = response.json()
            if data['status'] == 'success' and data['data']:
                latest = data['data']
                print(f"✅ ESP32 data flowing - T:{latest['temperature']}°C, H:{latest['humidity']}%")
                
                # Check for reasonable sensor values
                temp = latest['temperature']
                humidity = latest['humidity']
                soil = latest['soil_moisture']
                
                if not (0 <= temp <= 60):
                    warnings.append(f"Temperature seems unusual: {temp}°C")
                if not (0 <= humidity <= 100):
                    warnings.append(f"Humidity seems unusual: {humidity}%")
                if not (0 <= soil <= 4095):
                    warnings.append(f"Soil moisture reading unusual: {soil}")
            else:
                issues_found.append("No ESP32 data available")
        else:
            issues_found.append(f"Latest data API returned status {response.status_code}")
    except Exception as e:
        issues_found.append(f"ESP32 data test failed: {e}")
    
    # Test 3: AI Soil Analysis
    print("\n3. Testing AI Soil Analysis...")
    try:
        response = requests.get("http://localhost:5000/api/v1/soil-analysis", timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data['status'] == 'success':
                soil_data = data['data']
                print(f"✅ AI analysis working - {soil_data['data_points']} data points processed")
                
                # Check confidence levels
                ph_confidence = soil_data['ph_estimation']['confidence']
                rainfall_confidence = soil_data['rainfall_estimation']['confidence']
                soil_confidence = soil_data['soil_type']['confidence']
                
                if ph_confidence < 50:
                    warnings.append(f"Low pH prediction confidence: {ph_confidence}%")
                if rainfall_confidence < 50:
                    warnings.append(f"Low rainfall prediction confidence: {rainfall_confidence}%")
                if soil_confidence < 30:
                    warnings.append(f"Low soil type confidence: {soil_confidence}%")
                    
                print(f"   🧪 pH: {soil_data['ph_estimation']['estimated_ph']} ({ph_confidence}% confidence)")
                print(f"   🌧️  Rainfall: {soil_data['rainfall_estimation']['estimated_annual_rainfall_mm']}mm ({rainfall_confidence}% confidence)")
                print(f"   🏔️  Soil: {soil_data['soil_type']['predicted_soil_type']} ({soil_confidence}% confidence)")
            else:
                issues_found.append("AI soil analysis failed")
        else:
            issues_found.append(f"Soil analysis API returned status {response.status_code}")
    except Exception as e:
        issues_found.append(f"AI soil analysis test failed: {e}")
    
    # Test 4: React App Accessibility
    print("\n4. Testing React App Accessibility...")
    pages_to_test = [
        ("Home", "http://localhost:3000/"),
        ("Crop Recommendation", "http://localhost:3000/crop-recommendation"),
        ("Yield Prediction", "http://localhost:3000/yield-prediction"),
        ("Soil Analysis", "http://localhost:3000/soil-analysis"),
        ("Live Dashboard", "http://localhost:3000/live-dashboard")
    ]
    
    for page_name, url in pages_to_test:
        try:
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                print(f"   ✅ {page_name} page accessible")
            else:
                warnings.append(f"{page_name} page returned status {response.status_code}")
        except Exception as e:
            warnings.append(f"{page_name} page not accessible: {e}")
    
    # Test 5: API Response Times
    print("\n5. Testing API Response Times...")
    api_endpoints = [
        ("Latest Data", "http://localhost:5000/api/v1/latest"),
        ("Recent Data", "http://localhost:5000/api/v1/recent/esp32?limit=5"),
        ("Statistics", "http://localhost:5000/api/v1/stats"),
        ("Soil Analysis", "http://localhost:5000/api/v1/soil-analysis")
    ]
    
    for endpoint_name, url in api_endpoints:
        try:
            start_time = time.time()
            response = requests.get(url, timeout=10)
            response_time = (time.time() - start_time) * 1000  # Convert to ms
            
            if response.status_code == 200:
                if response_time > 5000:  # More than 5 seconds
                    warnings.append(f"{endpoint_name} API slow: {response_time:.0f}ms")
                else:
                    print(f"   ✅ {endpoint_name}: {response_time:.0f}ms")
            else:
                warnings.append(f"{endpoint_name} API returned status {response.status_code}")
        except Exception as e:
            warnings.append(f"{endpoint_name} API test failed: {e}")
    
    # Test 6: Data Consistency
    print("\n6. Testing Data Consistency...")
    try:
        # Get data from multiple endpoints and check consistency
        latest_response = requests.get("http://localhost:5000/api/v1/latest", timeout=5)
        recent_response = requests.get("http://localhost:5000/api/v1/recent/esp32?limit=1", timeout=5)
        
        if latest_response.status_code == 200 and recent_response.status_code == 200:
            latest_data = latest_response.json()['data']
            recent_data = recent_response.json()['data'][0] if recent_response.json()['data'] else None
            
            if recent_data:
                # Check if timestamps are close (within 30 seconds)
                latest_temp = latest_data['temperature']
                recent_temp = recent_data['temperature']
                
                if abs(latest_temp - recent_temp) > 5:  # Temperature difference > 5°C
                    warnings.append(f"Temperature inconsistency: latest={latest_temp}°C, recent={recent_temp}°C")
                else:
                    print("   ✅ Data consistency check passed")
            else:
                warnings.append("No recent data available for consistency check")
        else:
            warnings.append("Could not perform data consistency check")
    except Exception as e:
        warnings.append(f"Data consistency test failed: {e}")
    
    # Test 7: Memory and Performance
    print("\n7. Testing System Performance...")
    try:
        # Check if CSV file is growing too large
        import os
        csv_file = "sensor_data.csv"
        if os.path.exists(csv_file):
            file_size = os.path.getsize(csv_file) / (1024 * 1024)  # Size in MB
            if file_size > 50:  # More than 50MB
                warnings.append(f"CSV file getting large: {file_size:.1f}MB")
            else:
                print(f"   ✅ CSV file size reasonable: {file_size:.1f}MB")
        else:
            warnings.append("CSV file not found")
    except Exception as e:
        warnings.append(f"Performance test failed: {e}")
    
    # Test 8: Network Connectivity
    print("\n8. Testing Network Connectivity...")
    try:
        # Test if ESP32 is still sending data by checking recent timestamps
        response = requests.get("http://localhost:5000/api/v1/latest", timeout=5)
        if response.status_code == 200:
            data = response.json()['data']
            timestamp_str = data['timestamp']
            
            # Parse timestamp and check if it's recent (within last 2 minutes)
            from datetime import datetime
            timestamp = datetime.strptime(timestamp_str, "%Y-%m-%d %H:%M:%S")
            now = datetime.now()
            time_diff = (now - timestamp).total_seconds()
            
            if time_diff > 120:  # More than 2 minutes old
                warnings.append(f"ESP32 data seems stale: {time_diff:.0f} seconds old")
            else:
                print(f"   ✅ ESP32 data fresh: {time_diff:.0f} seconds old")
        else:
            warnings.append("Could not check ESP32 connectivity")
    except Exception as e:
        warnings.append(f"Network connectivity test failed: {e}")
    
    # Report Results
    print("\n" + "=" * 60)
    print("🔍 DIAGNOSTIC RESULTS")
    print("=" * 60)
    
    if not issues_found and not warnings:
        print("🎉 NO ISSUES FOUND - SYSTEM RUNNING PERFECTLY!")
        print("\n✅ All systems operational:")
        print("   • ESP32 hardware sending live data")
        print("   • Flask server processing requests")
        print("   • AI analysis working with high confidence")
        print("   • React frontend fully accessible")
        print("   • All APIs responding quickly")
        print("   • Data consistency maintained")
        return True
    
    if issues_found:
        print(f"\n❌ CRITICAL ISSUES FOUND ({len(issues_found)}):")
        for i, issue in enumerate(issues_found, 1):
            print(f"   {i}. {issue}")
    
    if warnings:
        print(f"\n⚠️  WARNINGS ({len(warnings)}):")
        for i, warning in enumerate(warnings, 1):
            print(f"   {i}. {warning}")
    
    print(f"\n📊 SYSTEM HEALTH SCORE: {max(0, 100 - len(issues_found) * 20 - len(warnings) * 5)}%")
    
    if issues_found:
        print("\n🔧 RECOMMENDED ACTIONS:")
        if any("Flask server" in issue for issue in issues_found):
            print("   • Restart Flask server: python server.py")
        if any("ESP32" in issue for issue in issues_found):
            print("   • Check ESP32 connection and power")
        if any("React" in issue for issue in issues_found):
            print("   • Restart React app: npm start")
        if any("API" in issue for issue in issues_found):
            print("   • Check network connectivity")
    
    return len(issues_found) == 0

if __name__ == "__main__":
    comprehensive_system_test()