#include <WiFi.h>
#include <HTTPClient.h>

// 🔧 CHANGE THESE TO YOUR WIFI CREDENTIALS
const char* ssid = "YOUR_WIFI_NAME";        // ← Put your WiFi name here
const char* password = "YOUR_WIFI_PASSWORD"; // ← Put your WiFi password here

void setup() {
  Serial.begin(115200);
  delay(2000);
  
  Serial.println("🚀 ESP32 Simple Test - Krishi Darshana");
  Serial.println("=====================================");
  
  // Connect to WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.print(".");
  }
  
  Serial.println();
  Serial.println("✅ WiFi Connected!");
  Serial.println("📍 ESP32 IP: " + WiFi.localIP().toString());
  Serial.println("🌐 Gateway: " + WiFi.gatewayIP().toString());
  
  // Print network info to help you find the right IP
  IPAddress localIP = WiFi.localIP();
  String networkBase = String(localIP[0]) + "." + String(localIP[1]) + "." + String(localIP[2]) + ".";
  
  Serial.println();
  Serial.println("🔍 Your PC is likely at one of these IPs:");
  Serial.println("   " + networkBase + "1");
  Serial.println("   " + networkBase + "100");
  Serial.println("   " + networkBase + "101");
  Serial.println("   " + WiFi.gatewayIP().toString());
  Serial.println();
  Serial.println("🔧 To find your PC's IP:");
  Serial.println("   1. Open Command Prompt on your PC");
  Serial.println("   2. Type: ipconfig");
  Serial.println("   3. Look for 'IPv4 Address'");
  Serial.println("   4. Update the server IP below");
  Serial.println();
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    // Test different possible server IPs
    IPAddress localIP = WiFi.localIP();
    String networkBase = String(localIP[0]) + "." + String(localIP[1]) + "." + String(localIP[2]) + ".";
    
    String testIPs[] = {
      networkBase + "1",
      networkBase + "100", 
      networkBase + "101",
      WiFi.gatewayIP().toString(),
      "192.168.1.100",
      "192.168.0.100",
      "10.218.199.201"
    };
    
    Serial.println("🧪 Testing server connections...");
    
    for (int i = 0; i < 7; i++) {
      String serverURL = "http://" + testIPs[i] + ":5000/api/v1/health";
      
      HTTPClient http;
      http.begin(serverURL);
      http.setTimeout(3000);
      
      Serial.print("Testing " + testIPs[i] + ":5000 ... ");
      
      int httpCode = http.GET();
      
      if (httpCode > 0) {
        Serial.println("✅ SUCCESS! (Code: " + String(httpCode) + ")");
        Serial.println("🎉 Your server IP is: " + testIPs[i]);
        Serial.println("📝 Update your Arduino code with this IP:");
        Serial.println("   const char* server = \"http://" + testIPs[i] + ":5000/data\";");
        
        // Test sending actual data
        testSendData(testIPs[i]);
        
        http.end();
        delay(30000); // Wait 30 seconds before next test
        return;
      } else {
        Serial.println("❌ Failed (Error: " + String(httpCode) + ")");
      }
      
      http.end();
      delay(500);
    }
    
    Serial.println("❌ No server found. Make sure:");
    Serial.println("   1. Flask server is running (python server.py)");
    Serial.println("   2. PC and ESP32 are on same network");
    Serial.println("   3. Windows Firewall allows Python");
    
  } else {
    Serial.println("❌ WiFi disconnected!");
  }
  
  delay(10000); // Wait 10 seconds before retrying
}

void testSendData(String serverIP) {
  Serial.println("📤 Testing data transmission...");
  
  // Simulate sensor data
  float temp = 25.5;
  float hum = 65.2;
  int soil = 2048;
  
  String url = "http://" + serverIP + ":5000/data?temp=" + String(temp) + "&hum=" + String(hum) + "&soil=" + String(soil);
  
  HTTPClient http;
  http.begin(url);
  http.setTimeout(5000);
  
  int httpCode = http.GET();
  
  if (httpCode > 0) {
    String response = http.getString();
    Serial.println("✅ Data sent successfully!");
    Serial.println("📨 Server response: " + response.substring(0, 100));
  } else {
    Serial.println("❌ Data send failed: " + String(httpCode));
  }
  
  http.end();
}