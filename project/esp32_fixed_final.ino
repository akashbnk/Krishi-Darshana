#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

#define DHTPIN 4
#define DHTTYPE DHT22
#define SOIL_PIN 32

DHT dht(DHTPIN, DHTTYPE);

// 🔧 UPDATE THESE WITH YOUR WIFI CREDENTIALS
const char* ssid = "YOUR_WIFI_NAME";        // ← Change this to your WiFi name
const char* password = "YOUR_WIFI_PASSWORD"; // ← Change this to your WiFi password

// 🎯 SERVER CONFIGURATIONS - Multiple options for connection
const char* server_local = "http://192.168.1.100:5000/data";    // ← Update with your PC's IP
const char* server_localhost = "http://127.0.0.1:5000/data";
const char* server_network = "http://10.218.199.201:5000/data";

// Current active server
String activeServer = "";

void setup() {
  Serial.begin(115200);
  delay(2000);
  
  Serial.println("🚀 ESP32 IoT Sensor Starting...");
  Serial.println("📡 Krishi Darshana Agricultural System");
  Serial.println("=====================================");
  
  dht.begin();
  
  // Connect to WiFi
  connectToWiFi();
  
  // Find working server
  findWorkingServer();
}

void connectToWiFi() {
  Serial.println("📶 Connecting to WiFi: " + String(ssid));
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(1000);
    Serial.print(".");
    attempts++;
    
    if (attempts % 10 == 0) {
      Serial.println();
      Serial.println("🔄 Still trying... (" + String(attempts) + "/30)");
    }
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println();
    Serial.println("✅ WiFi Connected Successfully!");
    Serial.println("📍 ESP32 IP Address: " + WiFi.localIP().toString());
    Serial.println("🌐 Gateway IP: " + WiFi.gatewayIP().toString());
    Serial.println("📶 Signal Strength: " + String(WiFi.RSSI()) + " dBm");
    Serial.println("🔗 Subnet Mask: " + WiFi.subnetMask().toString());
  } else {
    Serial.println();
    Serial.println("❌ WiFi Connection Failed!");
    Serial.println("🔧 Please check:");
    Serial.println("   - WiFi name (SSID): " + String(ssid));
    Serial.println("   - WiFi password");
    Serial.println("   - WiFi signal strength");
    Serial.println("🔄 Will retry in main loop...");
  }
}

void findWorkingServer() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ No WiFi connection - cannot test servers");
    return;
  }
  
  Serial.println("🔍 Testing server connections...");
  
  // Get your PC's IP address from ESP32's network info
  IPAddress localIP = WiFi.localIP();
  String networkBase = String(localIP[0]) + "." + String(localIP[1]) + "." + String(localIP[2]) + ".";
  
  // Test different server configurations
  String servers[] = {
    "http://" + WiFi.gatewayIP().toString() + ":5000/data",  // Router IP
    "http://" + networkBase + "1:5000/data",                 // Network .1
    "http://" + networkBase + "100:5000/data",               // Network .100
    "http://" + networkBase + "101:5000/data",               // Network .101
    "http://192.168.1.100:5000/data",                        // Common IP
    "http://192.168.0.100:5000/data",                        // Common IP
    "http://10.218.199.201:5000/data",                       // Your original IP
    server_network
  };
  
  for (int i = 0; i < 8; i++) {
    if (testServer(servers[i])) {
      activeServer = servers[i];
      Serial.println("✅ Found working server: " + activeServer);
      return;
    }
  }
  
  Serial.println("❌ No working server found!");
  Serial.println("🔧 Manual Setup Required:");
  Serial.println("   1. Find your PC's IP address");
  Serial.println("   2. Make sure Flask server is running");
  Serial.println("   3. Update server IP in this code");
  Serial.println("   4. Your ESP32 IP: " + WiFi.localIP().toString());
}

bool testServer(String serverURL) {
  HTTPClient http;
  Serial.println("🧪 Testing: " + serverURL);
  
  http.begin(serverURL);
  http.setTimeout(3000);
  
  int httpCode = http.GET();
  http.end();
  
  if (httpCode > 0) {
    Serial.println("   ✅ Response code: " + String(httpCode));
    return true;
  } else {
    Serial.println("   ❌ Failed: " + String(httpCode));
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
  
  // Check if we have a working server
  if (activeServer == "") {
    Serial.println("⚠️ No active server - trying to find one...");
    findWorkingServer();
    delay(10000);
    return;
  }
  
  // Read sensors
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  int soilValue = analogRead(SOIL_PIN);
  
  // Validate sensor readings
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("❌ DHT22 sensor error - check wiring!");
    Serial.println("   - VCC to 3.3V");
    Serial.println("   - GND to GND");
    Serial.println("   - DATA to GPIO 4");
    delay(5000);
    return;
  }
  
  // Send data to server
  bool success = sendSensorData(temperature, humidity, soilValue);
  
  // Print sensor readings
  Serial.println("📊 Sensors: T=" + String(temperature, 1) + "°C | H=" + String(humidity, 1) + "% | Soil=" + String(soilValue));
  
  if (!success) {
    Serial.println("🔄 Will retry in next cycle...");
  }
  
  delay(5000); // Send data every 5 seconds
}

bool sendSensorData(float temp, float hum, int soil) {
  if (activeServer == "") {
    Serial.println("❌ No active server configured");
    return false;
  }
  
  HTTPClient http;
  
  // Create URL with sensor data
  String url = activeServer + "?temp=" + String(temp, 2) + "&hum=" + String(hum, 2) + "&soil=" + String(soil);
  
  Serial.println("📤 Sending to: " + activeServer);
  
  http.begin(url);
  http.setTimeout(5000);
  http.addHeader("Content-Type", "application/json");
  
  int httpCode = http.GET();
  
  if (httpCode > 0) {
    if (httpCode == 200) {
      String response = http.getString();
      Serial.println("✅ Data sent successfully!");
      
      // Print server response (first 100 chars)
      if (response.length() > 0) {
        String shortResponse = response.substring(0, min(100, (int)response.length()));
        Serial.println("📨 Server: " + shortResponse);
      }
      
      http.end();
      return true;
    } else {
      Serial.println("⚠️ Server error - HTTP " + String(httpCode));
    }
  } else {
    Serial.println("❌ Connection failed - Error: " + String(httpCode));
    Serial.println("🔧 Possible issues:");
    Serial.println("   - Server not running");
    Serial.println("   - Wrong IP address");
    Serial.println("   - Firewall blocking connection");
    Serial.println("   - Network connectivity issue");
    
    // Try to find working server again
    activeServer = "";
  }
  
  http.end();
  return false;
}

// Helper function to scan WiFi networks
void scanWiFiNetworks() {
  Serial.println("🔍 Scanning for WiFi networks...");
  int n = WiFi.scanNetworks();
  
  if (n == 0) {
    Serial.println("❌ No networks found");
  } else {
    Serial.println("✅ Found " + String(n) + " networks:");
    for (int i = 0; i < n; ++i) {
      Serial.println("   " + String(i + 1) + ": " + WiFi.SSID(i) + " (Signal: " + String(WiFi.RSSI(i)) + " dBm)");
    }
  }
}

// Helper function to print network diagnostics
void printNetworkDiagnostics() {
  Serial.println("🔧 Network Diagnostics:");
  Serial.println("   ESP32 IP: " + WiFi.localIP().toString());
  Serial.println("   Gateway: " + WiFi.gatewayIP().toString());
  Serial.println("   Subnet: " + WiFi.subnetMask().toString());
  Serial.println("   DNS: " + WiFi.dnsIP().toString());
  Serial.println("   Signal: " + String(WiFi.RSSI()) + " dBm");
}