import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";

const YOUR_BACKEND_URL = `${Constants.expoConfig?.extra?.apiUrl}`;

export default function AdminChoice() {
  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove([
                "userData",
                "userToken",
                "sessionData",
              ]);

              try {
                await fetch(`${YOUR_BACKEND_URL}/api/auth/logout`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                });
              } catch {
                console.log("Logout API not available, proceeding with local logout");
              }

              router.replace("/login");
            } catch (error) {
              console.error("Logout error:", error);
              Alert.alert("Error", "Failed to logout");
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Portal</Text>
        <TouchableOpacity
          onPress={handleLogout}
          style={styles.logoutButtonContainer}
        >
          <Ionicons name="log-out-outline" size={22} color="#385998" />
          <Text style={styles.logoutButton}>Logout</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/serviceapp/home")}
      >
        <LinearGradient
          colors={["#4C3D91", "#2d4373"]}
          style={styles.gradient}
        >
          <View style={styles.patternContainer}>
            <View style={[styles.patternCircle2, { bottom: -32.5, right: -32.5 }]} />
            <View style={[styles.patternCircle, { bottom: -70, right: -70 }]} />
          </View>
          <View style={styles.cardContent}>
            <View style={styles.iconContainer}>
              <MaterialIcons name="construction" size={36} color="#FFF" />
            </View>
            <Text style={styles.cardText}>Service Management</Text>
            <Text style={styles.cardDescription}>
              Manage services, engineers, and commissions
            </Text>
            <View style={styles.cardAction}>
              <Text style={styles.cardActionText}>Open Service App</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" />
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push("/shopapp/home")}
      >
        <LinearGradient
          colors={["#2C7AC9", "#23365a"]}
          style={styles.gradient}
        >
          <View style={styles.patternContainer}>
            <View style={[styles.patternCircle2, { bottom: -32.5, right: -32.5 }]} />
            <View style={[styles.patternCircle, { bottom: -70, right: -70 }]} />
          </View>
          <View style={styles.cardContent}>
            <View style={styles.iconContainer}>
              <MaterialIcons name="handshake" size={36} color="#FFF" />
            </View>
            <Text style={styles.cardText}>Buy & Sell Management</Text>
            <Text style={styles.cardDescription}>
              Manage products, purchases, and sales
            </Text>
            <View style={styles.cardAction}>
              <Text style={styles.cardActionText}>Open Buy & Sell App</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFF" />
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 40,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#385998",
  },
  logoutButtonContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#385998",
    borderRadius: 8,
  },
  logoutButton: {
    fontSize: 14,
    fontWeight: "600",
    color: "#385998",
    marginLeft: 6,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
    color: "#555",
  },
  card: {
    flex: 1,
    borderRadius: 18,
    marginBottom: 25,
    overflow: "hidden",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
  },
  gradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  cardContent: {
    alignItems: "center",
  },
  iconContainer: {
    marginBottom: 15,
  },
  cardText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    textAlign: "center",
    marginBottom: 20,
  },
  cardAction: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  cardActionText: {
    color: "#FFF",
    fontWeight: "600",
    marginRight: 8,
  },
  patternContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  patternCircle: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  patternCircle2: {
    position: "absolute",
    width: 225,
    height: 225,
    borderRadius: 112.5,
    backgroundColor: "rgba(255, 255, 255, 0.10)",
  },

});
