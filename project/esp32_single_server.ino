#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define SOIL_PIN 32

DHT dht(DHTPIN, DHTTYPE);

// 🔧 WiFi credentials - UPDATE THESE WITH YOUR WIFI
const char* ssid = "YOUR_WIFI_NAME";        // ← Change this to your WiFi name
const char* password = "YOUR_WIFI_PASSWORD"; // ← Change this to your WiFi password

// 🎯 SINGLE SERVER IP - Your working server
const char* server = "http://192.168.1.5:5000/data";

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("🚀 ESP32 IoT Sensor Starting...");
  Serial.println("📡 Server: " + String(server));
  
  dht.begin();
  
  // Connect to WiFi
  connectToWiFi();
  
  // Test server connection
  testServer();
}

void connectToWiFi() {
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(1000);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println();
    Serial.println("✅ WiFi Connected!");
    Serial.println("📍 ESP32 IP: " + WiFi.localIP().toString());
  } else {
    Serial.println();
    Serial.println("❌ WiFi Connection Failed!");
  }
}

void testServer() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    String testURL = "http://192.168.1.5:5000/api/v1/health";
    
    Serial.println("🧪 Testing server: " + testURL);
    
    http.begin(testURL);
    http.setTimeout(3000);
    
    int httpCode = http.GET();
    
    if (httpCode == 200) {
      Serial.println("✅ Server connection successful!");
    } else {
      Serial.println("❌ Server connection failed! Code: " + String(httpCode));
    }
    
    http.end();
  }
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ WiFi Disconnected! Reconnecting...");
    connectToWiFi();
    delay(5000);
    return;
  }
  
  // Read sensors
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  int soilValue = analogRead(SOIL_PIN);
  
  // Check if readings are valid
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("❌ DHT22 sensor error!");
    delay(5000);
    return;
  }
  
  // Print sensor readings
  Serial.println("📊 T=" + String(temperature, 1) + "°C | H=" + String(humidity, 1) + "% | Soil=" + String(soilValue));
  
  // Send data to server
  sendData(temperature, humidity, soilValue);
  
  delay(5000); // Send data every 5 seconds
}

void sendData(float temp, float hum, int soil) {
  HTTPClient http;
  
  // Create URL with sensor data
  String url = String(server) + "?temp=" + String(temp, 2) + "&hum=" + String(hum, 2) + "&soil=" + String(soil);
  
  Serial.println("📤 Sending to: " + String(server));
  
  http.begin(url);
  http.setTimeout(5000);
  
  int httpCode = http.GET();
  
  if (httpCode > 0) {
    if (httpCode == 200) {
      Serial.println("✅ Data sent successfully!");
      String response = http.getString();
      Serial.println("📨 Server: " + response.substring(0, 50) + "...");
    } else {
      Serial.println("⚠️ Server error - HTTP " + String(httpCode));
    }
  } else {
    Serial.println("❌ Connection failed - Error: " + String(httpCode));
  }
  
  http.end();
}