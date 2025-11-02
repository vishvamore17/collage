import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, Modal, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons, AntDesign, Feather, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { styles } from '../../constants/ServicePage.styles';
import { footerStyles } from '../../constants/footer';

const BASE_URL = `${Constants.expoConfig?.extra?.apiUrl}/engineer`;

type ServiceKey = 'AC' | 'Washing Machine' | 'Fridge' | 'Microwave' | 'Electrical' | 'RO Filter';
type Engineer = {
  id: string;
  engineerName: string;
  email: string;
  contactNumber: string;
  serviceType: ServiceKey[];
};

const ServicePage = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [allEngineers, setAllEngineers] = useState<Engineer[]>([]);
  const [selectedServiceType, setSelectedServiceType] = useState<ServiceKey>('AC');
  const [selectedServiceboyName, setSelectedServiceboyName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const fetchAllEngineers = async () => {
      try {
        const response = await fetch(BASE_URL);
        if (!response.ok) {
          throw new Error('Failed to fetch engineers');
        }
        const data = await response.json();

        if (data.result && Array.isArray(data.result)) {
          setAllEngineers(data.result.map((engineer: any) => ({
            id: engineer.id,
            engineerName: engineer.engineerName,
            email: engineer.email,
            contactNumber: engineer.contactNumber,
            serviceType: engineer.serviceType || ['AC'] 
          })));
        } else if (Array.isArray(data)) {
          setAllEngineers(data.map((engineer: any) => ({
            id: engineer.id,
            engineerName: engineer.engineerName,
            email: engineer.email,
            contactNumber: engineer.contactNumber,
            serviceType: engineer.serviceType || ['AC'] 
          })));
        } else {
          throw new Error('Unexpected API response format');
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching engineers:', error);
        Alert.alert('Error', 'Failed to load engineers');
        setLoading(false);
      }
    };
    fetchAllEngineers();
  }, []);

  const handleServicePress = (serviceKey: ServiceKey) => {
    setSelectedServiceType(serviceKey);
    setModalVisible(true);
  };

  const handleEngineerPress = async (
    engineerId: string,
    engineerName: string,
    engineerEmail: string,
    engineerPhone: string
  ) => {
    setModalVisible(false);
    setSelectedServiceboyName(engineerName);
    try {
      router.push({
        pathname: '/serviceapp/order',
        params: {
          applicantId: engineerId,
          applicantName: engineerName,
          serviceType: selectedServiceType,
          applicantEmail: engineerEmail,
          applicantPhone: engineerPhone
        },
      });
    } catch (error) {
      console.error('Error handling engineer press:', error);
      Alert.alert('Error', 'Failed to assign service engineer');
    }
  };

  const getServiceIcon = (serviceType: ServiceKey) => {
    switch (serviceType) {
      case 'AC':
        return <FontAwesome5 name="fan" size={30} color="#385998ff" />;
      case 'Washing Machine':
        return <Ionicons name="water" size={30} color="#385998ff" />;
      case 'Fridge':
        return <MaterialIcons name="kitchen" size={30} color="#385998ff" />;
      case 'Microwave':
        return <MaterialIcons name="microwave" size={30} color="#385998ff" />;
      case 'Electrical':
        return <MaterialIcons name="electrical-services" size={30} color="#385998ff" />;
      case 'RO Filter':
        return <MaterialIcons name="filter-alt" size={30} color="#385998ff" />;
      default:
        return <MaterialIcons name="handyman" size={30} color="#385998ff" />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.push('/serviceapp/home')} style={styles.backButton}>
            <Feather name="arrow-left" size={25} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Service Selection</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContainer, { paddingBottom: 170 }]}>
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingText}>Hello Admin,</Text>
          <Text style={styles.questionText}>
            Please select a service to assign an engineer.
          </Text>
        </View>

        <View style={styles.servicesContainer}>
          <View style={styles.serviceRow}>
            <TouchableOpacity
              style={styles.serviceCard}
              onPress={() => handleServicePress('AC')}
            >
              <View style={styles.serviceIconContainer}>
                {getServiceIcon('AC')}
              </View>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceTitle}>AC Service</Text>
                <View style={styles.serviceButton}>
                  <Text style={styles.serviceButtonText}>Select</Text>
                  <AntDesign name="right" size={15} color="#385998ff" />
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceCard}
              onPress={() => handleServicePress('Washing Machine')}
            >
              <View style={styles.serviceIconContainer}>
                {getServiceIcon('Washing Machine')}
              </View>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceTitle}>Washing Machine</Text>
                <View style={styles.serviceButton}>
                  <Text style={styles.serviceButtonText}>Select</Text>
                  <AntDesign name="right" size={16} color="#385998ff" />
                </View>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.serviceRow}>
            <TouchableOpacity
              style={styles.serviceCard}
              onPress={() => handleServicePress('Fridge')}
            >
              <View style={styles.serviceIconContainer}>
                {getServiceIcon('Fridge')}
              </View>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceTitle}>Fridge Service</Text>
                <View style={styles.serviceButton}>
                  <Text style={styles.serviceButtonText}>Select</Text>
                  <AntDesign name="right" size={16} color="#385998ff" />
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceCard}
              onPress={() => handleServicePress('Microwave')}
            >
              <View style={styles.serviceIconContainer}>
                {getServiceIcon('Microwave')}
              </View>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceTitle}>Microwave Service</Text>
                <View style={styles.serviceButton}>
                  <Text style={styles.serviceButtonText}>Select</Text>
                  <AntDesign name="right" size={16} color="#385998ff" />
                </View>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.serviceRow}>
            <TouchableOpacity
              style={styles.serviceCard}
              onPress={() => handleServicePress('Electrical')}
            >
              <View style={styles.serviceIconContainer}>
                {getServiceIcon('Electrical')}
              </View>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceTitle}>Electrical Service</Text>
                <View style={styles.serviceButton}>
                  <Text style={styles.serviceButtonText}>Select</Text>
                  <AntDesign name="right" size={16} color="#385998ff" />
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.serviceCard}
              onPress={() => handleServicePress('RO Filter')}
            >
              <View style={styles.serviceIconContainer}>
                {getServiceIcon('RO Filter')}
              </View>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceTitle}>RO Filter Service</Text>
                <View style={styles.serviceButton}>
                  <Text style={styles.serviceButtonText}>Select</Text>
                  <AntDesign name="right" size={16} color="#385998ff" />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Service Engineer</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={25} color="#2D3748" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#385998ff" />
                </View>
              ) : allEngineers.length > 0 ? (
                allEngineers.map((engineer, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleEngineerPress(
                      engineer.id,
                      engineer.engineerName,
                      engineer.email,
                      engineer.contactNumber
                    )}
                    style={styles.applicantItem}
                  >
                    <View style={styles.applicantAvatar}>
                      <MaterialIcons name="engineering" size={25} color="#385998ff" />
                    </View>
                    <View style={styles.applicantInfo}>
                      <Text style={styles.applicantName}>{engineer.engineerName}</Text>
                      <Text style={styles.applicantEmail}>{engineer.email}</Text>

                    </View>
                    <AntDesign name="right" size={16} color="#A0AEC0" />
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.noApplicants}>
                  <MaterialIcons name="people-outline" size={40} color="#CBD5E0" />
                  <Text style={styles.noApplicantsText}>No engineers available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <View style={[footerStyles.bottomBar, { paddingBottom: insets.bottom || 20, marginTop: 40 }]}>
        <TouchableOpacity
          style={[footerStyles.bottomButton, footerStyles.bottomButtonActive]}
          onPress={() => router.push('/serviceapp/service')}
        >
          <View style={[footerStyles.bottomButtonIcon, footerStyles.bottomButtonIconActive]}>
            <MaterialIcons name="construction" size={25} color="#FFF" />
          </View>
          <Text style={[footerStyles.bottomButtonText, footerStyles.bottomButtonTextActive]}>Service</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={footerStyles.bottomButton}
          onPress={() => router.push('/serviceapp/user')}
        >
          <View style={footerStyles.bottomButtonIcon}>
            <MaterialIcons name="engineering" size={20} color="#385998ff" />
          </View>
          <Text style={footerStyles.bottomButtonText}>Engineers</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[footerStyles.bottomButton]}
          onPress={() => router.push('/serviceapp/home')}
        >
          <View style={[footerStyles.bottomButtonIcon]}>
            <Feather name="home" size={20} color="#385998ff" />
          </View>
          <Text style={[footerStyles.bottomButtonText]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={footerStyles.bottomButton}
          onPress={() => router.push('/serviceapp/userphotos')}
        >
          <View style={footerStyles.bottomButtonIcon}>
            <MaterialIcons name="photo-library" size={20} color="#385998ff" />
          </View>
          <Text style={footerStyles.bottomButtonText}>Photos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={footerStyles.bottomButton}
          onPress={() => router.push('/serviceapp/bill')}
        >
          <View style={footerStyles.bottomButtonIcon}>
            <Feather name="file-text" size={20} color="#385998ff" />
          </View>
          <Text style={footerStyles.bottomButtonText}>Bills</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};



export default ServicePage;