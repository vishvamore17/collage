import React, { useState, useEffect } from "react";
import { Alert, RefreshControl, View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar } from "react-native";
import { Ionicons, MaterialIcons, Feather, AntDesign } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { router } from 'expo-router';
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { footerStyles } from '../../constants/footer';

const YOUR_BACKEND_URL = `http://192.168.1.3:3000`;

export default function HomePage() {
  const [todayRevenue, setTodayRevenue] = useState(0);
  const [pendingDues, setPendingDues] = useState(0);
  const navigation = useNavigation();
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const [isLoading, setIsLoading] = useState(true);
  const isServiceApp = true;
  const [pendingRevenue, setPendingRevenue] = useState(0);
  // Add this to your existing state declarations
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      await Promise.all([
        fetchTodayRevenue(),
        fetchMonthlyRevenue(),
        fetchPendingRevenue(),
        fetchPendingOrdersCount() // Add this line
      ]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const fetchPendingOrdersCount = async () => {
    try {
      console.log('🔍 Fetching pending orders count...');
      const apiUrl = `${YOUR_BACKEND_URL}/purchase/status/PENDING`;
      console.log('📡 API URL:', apiUrl);

      const response = await fetch(apiUrl);

      console.log('📊 Response status:', response.status);
      console.log('📊 Response ok:', response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log('📦 Full response data:', JSON.stringify(data, null, 2));

        if (data.success && Array.isArray(data.purchases)) {
          console.log(`✅ Found ${data.purchases.length} pending orders`);
          setPendingOrdersCount(data.purchases.length);
        } else {
          console.log('❌ No purchases array found in response');
          setPendingOrdersCount(0);
        }
      } else {
        console.error('❌ HTTP Error:', response.status);
        // Try to read the error response
        try {
          const errorText = await response.text();
          console.error('❌ Error response:', errorText);
        } catch (e) {
          console.error('❌ Could not read error response');
        }
        setPendingOrdersCount(0);
      }
    } catch (error) {
      console.error('💥 Network error:', error);
      setPendingOrdersCount(0);
    }
  };

  const fetchTodayRevenue = async () => {
    try {
      const response = await fetch(`${YOUR_BACKEND_URL}/sell/today-revenue`);

      if (response.ok) {
        const data = await response.json();
        console.log('Today revenue response:', data);

        if (data.success) {
          setTodayRevenue(data.revenue || 0);
        } else {
          setTodayRevenue(0);
        }
      } else {
        console.error('Failed to fetch today revenue:', response.status);
        setTodayRevenue(0);
      }
    } catch (error) {
      console.error('Error fetching today revenue:', error);
      setTodayRevenue(0);
    }
  };

  const fetchMonthlyRevenue = async () => {
    try {
      const currentDate = new Date();
      const year = currentDate.getFullYear();

      const response = await fetch(`${YOUR_BACKEND_URL}/sell/monthly-revenue?year=${year}`);

      if (response.ok) {
        const data = await response.json();
        console.log('Monthly revenue API response:', data);

        if (data.success && Array.isArray(data.monthlyTotals)) {
          const currentMonth = currentDate.getMonth() + 1;
          const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
          ];
          const currentMonthName = monthNames[currentMonth - 1];

          const currentMonthData = data.monthlyTotals.find(
            (item: any) => item.month === currentMonthName && item.year === year
          );

          if (currentMonthData) {
            setMonthlyRevenue(currentMonthData.total);
          } else {
            setMonthlyRevenue(0);
          }
        } else {
          setMonthlyRevenue(0);
        }
      } else {
        setMonthlyRevenue(0);
      }
    } catch (error) {
      console.error('Error fetching monthly revenue:', error);
      setMonthlyRevenue(0);
    }
  };

  const fetchPendingRevenue = async () => {
    try {
      const response = await fetch(`${YOUR_BACKEND_URL}/sell/pending-revenue`);

      if (response.ok) {
        const data = await response.json();
        console.log('Pending revenue response:', data);

        if (data.success) {
          setPendingRevenue(data.pendingRevenue || 0);
        } else {
          setPendingRevenue(0);
        }
      } else {
        console.error('Failed to fetch pending revenue:', response.status);
        setPendingRevenue(0);
      }
    } catch (error) {
      console.error('Error fetching pending revenue:', error);
      setPendingRevenue(0);
    }
  };


  const onRefresh = () => {
    setRefreshing(true);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove(['userData', 'userToken', 'sessionData']);

              try {
                await fetch(`${YOUR_BACKEND_URL}/api/auth/logout`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                });
              } catch (apiError) {
                console.log('Logout API not available, proceeding with local logout');
              }

              router.replace('/login');
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.switchIcon}
            onPress={() => router.push('/appchoicetab')}
          >
            <Ionicons name="grid-outline" size={20} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Buy & Sell</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            style={styles.logoutIcon}
            onPress={handleLogout}
          >
            <Feather name="log-out" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContainer, { paddingBottom: 150 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#385998ff']}
            tintColor={'#385998ff'}
          />
        }
      >

        <TouchableOpacity
          style={styles.switchAppCard}
          onPress={() => router.push(isServiceApp ? '/serviceapp/home' : '/shopapp/home')}
        >
          <View style={styles.switchAppContent}>
            <View style={styles.switchAppIcon}>
              <Ionicons
                name={isServiceApp ? "construct-outline" : "cart-outline"}
                size={28}
                color="#385998"
              />
            </View>
            <View style={styles.switchAppText}>
              <Text style={styles.switchAppTitle}>
                Switch to {isServiceApp ? "Service" : "Shop"} App
              </Text>
              <Text style={styles.switchAppSubtitle}>
                Go to {isServiceApp ? "service management" : "purchase & selling"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#385998" />
          </View>
        </TouchableOpacity>

        <View style={styles.revenueRow}>
          <View style={[styles.card, styles.dailyCard]}>
            <View style={styles.cardBackgroundPattern}>
              <View style={styles.largeCircle1}></View>
              <View style={styles.mediumCircle1}></View>
              <View style={styles.smallBubble1}></View>
              <View style={styles.smallBubble2}></View>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.cardIconContainer}>
                <MaterialIcons name="today" size={25} color="#FFF" />
              </View>
              <Text style={styles.cardTitle}>Today's Revenue</Text>
              <Text style={styles.cardAmount}>
                ₹{todayRevenue.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.card, styles.monthlyCard]}
            onPress={() => router.push('/shopapp/revenuehistory')}
          >
            <View style={styles.cardBackgroundPattern}>
              <View style={styles.largeCircle2}></View>
              <View style={styles.mediumCircle2}></View>
              <View style={styles.smallBubble2}></View>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.cardIconContainer}>
                <MaterialIcons name="date-range" size={25} color="#FFF" />
              </View>
              <Text style={styles.cardTitle}>Monthly Revenue</Text>
              <Text style={styles.cardAmount}>
                ₹{monthlyRevenue.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </Text>
              <View style={styles.viewHistoryLink}>
                <Text style={styles.viewHistoryText}>View History</Text>
                <AntDesign name="right" size={14} color="#FFF" />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.revenueRow}>
          <View style={[styles.card, styles.pendingCard]}>
            <View style={styles.cardBackgroundPattern}>
              <View style={styles.largeCircle3}></View>
              <View style={styles.smallBubble3}></View>
              <View style={styles.smallBubble4}></View>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.cardIconContainer}>
                <Feather name="clock" size={25} color="#FFF" />
              </View>
              <Text style={styles.cardTitle}>Due Revenue</Text>
              <Text style={styles.cardAmount}>
                ₹{pendingRevenue.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.card, styles.pendingOrdersCard]}
          >
            <View style={styles.cardBackgroundPattern}>
              <View style={styles.largeCircle4}></View>
              <View style={styles.mediumCircle3}></View>
              <View style={styles.smallBubble7}></View>
              <View style={styles.smallBubble8}></View>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.cardIconContainer}>
                <Ionicons name="time-outline" size={25} color="#FFF" />
              </View>
              <Text style={styles.cardTitle}>Pending Orders</Text>
              <Text style={styles.cardAmount}>{pendingOrdersCount}</Text>
            </View>
          </TouchableOpacity>
        </View>



      </ScrollView>

      {/* Footer with Purchase and Sale buttons */}
      <View style={[footerStyles.bottomBar, { paddingBottom: insets.bottom || 20, marginTop: 40 }]}>
        <TouchableOpacity
          style={footerStyles.bottomButton}
          onPress={() => router.push('/shopapp/purchase')}
        >
          <View style={footerStyles.bottomButtonIcon}>
            <MaterialIcons name="shopping-cart" size={20} color="#385998ff" />
          </View>
          <Text style={footerStyles.bottomButtonText}>Purchase</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={footerStyles.bottomButton}
          onPress={() => router.push('/shopapp/transaction-history')}
        >
          <View style={footerStyles.bottomButtonIcon}>
            <MaterialIcons name="receipt" size={20} color="#385998ff" />
          </View>
          <Text style={footerStyles.bottomButtonText}>History</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[footerStyles.bottomButton, footerStyles.bottomButtonActive]}
        >
          <View style={[footerStyles.bottomButtonIcon, footerStyles.bottomButtonIconActive]}>
            <Feather name="home" size={25} color="#FFF" />
          </View>
          <Text style={[footerStyles.bottomButtonText, footerStyles.bottomButtonTextActive]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={footerStyles.bottomButton}
          onPress={() => router.push('/shopapp/dealer')}
        >
          <View style={footerStyles.bottomButtonIcon}>
            <Ionicons name="people" size={20} color="#385998ff" />
          </View>
          <Text style={footerStyles.bottomButtonText}>Dealer</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={footerStyles.bottomButton}
          onPress={() => router.push('/shopapp/sell')}
        >
          <View style={footerStyles.bottomButtonIcon}>
            <MaterialIcons name="point-of-sale" size={20} color="#385998ff" />
          </View>
          <Text style={footerStyles.bottomButtonText}>Sell</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7FAFC",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7FAFC",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 40,
    paddingBottom: 20,
    backgroundColor: "#385998ff",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFF",
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  switchIcon: {
    padding: 5,
    borderRadius: 20,
    marginRight: 10,
  },
  notificationIcon: {
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#F56565",
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationBadgeText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  logoutIcon: {
    padding: 5,
    borderRadius: 20,
    marginLeft: 5,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  revenueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
    gap: 15,
    flexWrap: 'wrap', // Add this
  },

  servicesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 15,
  },
  card: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    // remove padding right
    paddingLeft: 15,
    paddingRight: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
    overflow: "hidden",
    minHeight: 160,
  },
  cardBackgroundPattern: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.12,
  },
  // Large circles
  largeCircle1: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255, 255, 255, 0.38)",
    top: -40,
    right: -40,
  },
  largeCircle2: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255, 255, 255, 0.46)",
    bottom: -40,
    left: -30,
  },
  largeCircle3: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(255, 255, 255, 1)",
    top: -25,
    left: -25,
  },
  largeCircle4: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255, 255, 255, 0.89)",
    bottom: -20,
    right: -20,
  },
  // Medium circles
  mediumCircle1: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
    top: 20,
    right: 20,
  },
  mediumCircle2: {
    position: "absolute",
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255, 255, 255, 0.49)",
    bottom: 30,
    left: 95,
  },
  // Small bubbles
  smallBubble1: {
    position: "absolute",
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 1)",
    top: 25,
    left: 25,
  },
  smallBubble2: {
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "rgba(255, 255, 255, 1)",
    bottom: 35,
    right: 35,
  },
  smallBubble3: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "rgba(255, 255, 255, 1)",
    top: 40,
    right: 40,
  },
  smallBubble4: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "rgba(255, 255, 255, 1)",
    bottom: 25,
    left: 25,
  },
  smallBubble5: {
    position: "absolute",
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "rgba(255, 255, 255, 1)",
    top: 15,
    right: 15,
  },
  smallBubble6: {
    position: "absolute",
    width: 13,
    height: 13,
    borderRadius: 6.5,
    backgroundColor: "rgba(255, 255, 255, 1)",
    bottom: 20,
    left: 20,
  },
  smallBubble7: {
    position: "absolute",
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: "rgba(255, 255, 255, 0.33)",
    top: 50,
    left: 30,
  },
  smallBubble8: {
    position: "absolute",
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    bottom: 45,
    right: 25,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  menuRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  menuButton: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    marginHorizontal: 6,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  menuIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  menuText: {
    color: "#333",
    fontWeight: "600",
    textAlign: "center",
    fontSize: 14,
  },
  activityCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  activityIcon: {
    marginRight: 12,
  },
  activityDetails: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#888',
  },
  activityAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  cardIconContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    color: "#FFF",
    opacity: 0.9,
    marginBottom: 5,
    fontWeight: "500",
  },
  cardAmount: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 15,
  },
  cardContent: {
    zIndex: 1,
  },
  dailyCard: {
    backgroundColor: "#385998",
  },
  monthlyCard: {
    backgroundColor: "#4C8DCC",
  },
  viewHistoryLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  viewHistoryText: {
    color: '#FFF',
    fontSize: 13,
    marginRight: 4,
    fontWeight: '500',
  },
  // Footer styles
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 12,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  footerButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginHorizontal: 6,
  },
  purchaseButton: {
    backgroundColor: '#385998',
  },
  saleButton: {
    backgroundColor: '#28C76F',
  },
  footerButtonText: {
    color: '#FFF',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 16,
  },
  switchAppCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  switchAppContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchAppIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#EBF4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  switchAppText: {
    flex: 1,
  },
  switchAppTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#385998',
    marginBottom: 4,
  },
  switchAppSubtitle: {
    fontSize: 14,
    color: '#718096',
  },
  pendingCard: {
    backgroundColor: "#FF9F43",
  },
  pendingOrdersCard: {
    backgroundColor: "#ED8936", // Orange color for pending orders
  },
  mediumCircle3: {
    position: "absolute",
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: "rgba(255, 255, 255, 0.42)",
    top: 15,
    left: 15,
  },
});