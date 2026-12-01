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

// 🎯 VERIFIED SERVER IPs - Updated with your current IP!
const char* server_primary = "http://192.168.1.5:5000/data";     // Your current WiFi IP
const char* server_secondary = "http://10.80.150.161:5000/data"; // Alternative WiFi IP

// Current active server
String activeServer = "";

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("🚀 ESP32 IoT Sensor Starting...");
  Serial.println("📡 Target Server: " + String(server));
  
  dht.begin();
  
  // Connect to WiFi
  connectToWiFi();
  
  // Test server connection
  testServerConnection();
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
    Serial.println("🌐 Gateway: " + WiFi.gatewayIP().toString());
    Serial.println("📶 Signal Strength: " + String(WiFi.RSSI()) + " dBm");
  } else {
    Serial.println();
    Serial.println("❌ WiFi Connection Failed!");
    Serial.println("🔧 Check WiFi credentials and try again");
  }
}

void testServerConnection() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ No WiFi connection");
    return;
  }
  
  Serial.println("🧪 Testing server connections...");
  
  // Test primary server
  if (testSingleServer(server_primary)) {
    activeServer = server_primary;
    Serial.println("✅ Primary server active: " + String(server_primary));
    return;
  }
  
  // Test secondary server
  if (testSingleServer(server_secondary)) {
    activeServer = server_secondary;
    Serial.println("✅ Secondary server active: " + String(server_secondary));
    return;
  }
  
  Serial.println("❌ No servers responding!");
  Serial.println("🔧 Troubleshooting:");
  Serial.println("   1. Make sure Flask server is running: python server.py");
  Serial.println("   2. Check Windows Firewall settings");
  Serial.println("   3. Verify ESP32 and PC are on same network");
  Serial.println("   4. Your ESP32 IP: " + WiFi.localIP().toString());
}

bool testSingleServer(const char* serverURL) {
  HTTPClient http;
  String testURL = String(serverURL).substring(0, String(serverURL).lastIndexOf('/')) + "/api/v1/health";
  
  Serial.println("   Testing: " + testURL);
  
  http.begin(testURL);
  http.setTimeout(3000);
  
  int httpCode = http.GET();
  http.end();
  
  if (httpCode == 200) {
    Serial.println("   ✅ Success!");
    return true;
  } else {
    Serial.println("   ❌ Failed (Code: " + String(httpCode) + ")");
    return false;
  }
}

void loop() {
  // Check WiFi connection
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
    Serial.println("🔧 Check connections:");
    Serial.println("   VCC → 3.3V");
    Serial.println("   GND → GND");
    Serial.println("   DATA → GPIO 4");
    delay(5000);
    return;
  }
  
  // Print sensor readings
  Serial.println("📊 Sensors: T=" + String(temperature, 1) + "°C | H=" + String(humidity, 1) + "% | Soil=" + String(soilValue));
  
  // Send data to server
  sendSensorData(temperature, humidity, soilValue);
  
  delay(5000); // Send data every 5 seconds
}

void sendSensorData(float temp, float hum, int soil) {
  if (activeServer == "") {
    Serial.println("❌ No active server - testing connections...");
    testServerConnection();
    return;
  }
  
  HTTPClient http;
  
  // Create URL with parameters
  String url = activeServer + "?temp=" + String(temp, 2) + "&hum=" + String(hum, 2) + "&soil=" + String(soil);
  
  Serial.println("📤 Sending to: " + activeServer);
  
  http.begin(url);
  http.setTimeout(5000);
  http.addHeader("User-Agent", "ESP32-Krishi-Darshana");
  
  int httpCode = http.GET();
  
  if (httpCode > 0) {
    if (httpCode == 200) {
      String response = http.getString();
      Serial.println("✅ Data sent successfully!");
      
      // Print short server response
      if (response.length() > 0) {
        String shortResponse = response.substring(0, min(80, (int)response.length()));
        Serial.println("📨 Server: " + shortResponse + "...");
      }
    } else {
      Serial.println("⚠️ Server error - HTTP " + String(httpCode));
    }
  } else {
    Serial.println("❌ Connection failed - Error: " + String(httpCode));
    Serial.println("🔄 Will test servers again...");
    activeServer = ""; // Reset to test servers again
  }
  
  http.end();
}

// Optional: Function to scan for available networks
void scanNetworks() {
  Serial.println("🔍 Scanning for WiFi networks...");
  int n = WiFi.scanNetworks();
  
  if (n == 0) {
    Serial.println("❌ No networks found");
  } else {
    Serial.println("✅ Found " + String(n) + " networks:");
    for (int i = 0; i < n; ++i) {
      Serial.println("  " + String(i + 1) + ": " + WiFi.SSID(i) + " (" + String(WiFi.RSSI(i)) + " dBm)");
    }
  }
}