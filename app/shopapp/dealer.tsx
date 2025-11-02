import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    TextInput,
    FlatList,
    Alert,
    StyleSheet,
    Platform,
    StatusBar,
    KeyboardAvoidingView,
    Modal,
    ActivityIndicator
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { footerStyles } from '../../constants/footer';
import { styles } from '../../constants/shopapp/dealer.styles';

const API_BASE_URL = `http://192.168.1.3:3000`;

export interface Dealer {
    id?: string;
    code: string;
    dealerType: 'person' | 'company';
    companyName: string;
    contactPerson: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    bankName: string;
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    remarks: string;
    createdAt?: string;
    updatedAt?: string;
}

export default function DealerPage() {
    const [dealers, setDealers] = useState<Dealer[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingDealer, setEditingDealer] = useState<Dealer | null>(null);
    const [selectedDealer, setSelectedDealer] = useState<Dealer | null>(null);
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('primary');
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [dealerTypeFilter, setDealerTypeFilter] = useState<string>('ALL');
    const [formData, setFormData] = useState<Omit<Dealer, 'id' | 'createdAt' | 'updatedAt' | 'code'>>({
        dealerType: 'company',
        companyName: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        bankName: '',
        accountHolderName: '',
        accountNumber: '',
        ifscCode: '',
        remarks: ''
    });

    useEffect(() => {
        fetchDealers();
    }, []);

    const fetchDealers = async () => {
        try {
            setIsLoading(true);
            const response = await fetch(`${API_BASE_URL}/dealer`);
            const data = await response.json();
            if (data.success) {
                setDealers(data.dealers);
            } else {
                Alert.alert('Error', data.message || 'Failed to fetch dealers');
            }
        } catch (error) {
            console.error('Error fetching dealers:', error);
            Alert.alert('Error', 'Failed to fetch dealers. Make sure the server is running.');
        } finally {
            setIsLoading(false);
        }
    };

    const getFilteredDealers = () => {
        let filtered = filteredDealers;

        if (dealerTypeFilter === 'COMPANY') {
            filtered = filtered.filter(dealer => dealer.dealerType === 'company');
        } else if (dealerTypeFilter === 'PERSON') {
            filtered = filtered.filter(dealer => dealer.dealerType === 'person');
        }

        return filtered;
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData({
            ...formData,
            [field]: value
        });

        if (errors[field]) {
            setErrors({
                ...errors,
                [field]: ''
            });
        }
    };

    const handleDealerTypeChange = (type: 'person' | 'company') => {
        setFormData({
            ...formData,
            dealerType: type
        });
    };

    const validateForm = () => {
        let valid = true;
        const newErrors: { [key: string]: string } = {};

        if (formData.dealerType === 'company' && !formData.companyName.trim()) {
            newErrors.companyName = 'Company Name is required';
            valid = false;
        }

        if (!formData.contactPerson.trim()) {
            newErrors.contactPerson = 'Contact Person is required';
            valid = false;
        }

        if (!formData.phone.trim() || !/^[0-9]{10}$/.test(formData.phone)) {
            newErrors.phone = 'Invalid phone number (10 digits required)';
            valid = false;
        }

        if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Invalid email address';
            valid = false;
        }

        if (formData.accountNumber.trim() && !/^[0-9]{9,18}$/.test(formData.accountNumber)) {
            newErrors.accountNumber = 'Account number should be 9-18 digits';
            valid = false;
        }

        if (formData.ifscCode.trim()) {
            const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
            if (!ifscRegex.test(formData.ifscCode.toUpperCase())) {
                newErrors.ifscCode = 'Invalid IFSC code format';
                valid = false;
            }
        }

        if (formData.accountNumber.trim() && !formData.accountHolderName.trim()) {
            newErrors.accountHolderName = 'Account holder name is required when account number is provided';
            valid = false;
        }

        if (formData.ifscCode.trim() && !formData.bankName.trim()) {
            newErrors.bankName = 'Bank name is required when IFSC code is provided';
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };

    const resetForm = () => {
        setFormData({
            dealerType: 'company',
            companyName: '',
            contactPerson: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            state: '',
            pincode: '',
            bankName: '',
            accountHolderName: '',
            accountNumber: '',
            ifscCode: '',
            remarks: ''
        });
        setErrors({});
        setActiveTab('primary');
        setEditingDealer(null);
    };


    const handleSubmit = async () => {
        if (validateForm()) {
            setIsLoading(true);
            try {
                const url = editingDealer
                    ? `${API_BASE_URL}/dealer/${editingDealer.id}`
                    : `${API_BASE_URL}/dealer`;

                const method = editingDealer ? 'PUT' : 'POST';

                const response = await fetch(url, {
                    method,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData),
                });

                const data = await response.json();

                if (data.success) {
                    Alert.alert('Success', editingDealer ? 'Dealer updated successfully' : 'Dealer added successfully');
                    fetchDealers();
                    setIsFormVisible(false);
                    resetForm();
                } else {
                    Alert.alert('Error', data.message || 'Operation failed');
                }
            } catch (error) {
                console.error('Error saving dealer:', error);
                Alert.alert('Error', 'Failed to save dealer. Check your connection.');
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleDeleteDealer = async (dealer: Dealer) => {
        Alert.alert(
            'Delete Dealer',
            `Are you sure you want to delete ${dealer.dealerType === 'company' ? dealer.companyName : dealer.contactPerson}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const response = await fetch(`${API_BASE_URL}/dealer/${dealer.id}`, {
                                method: 'DELETE',
                            });

                            const data = await response.json();

                            if (data.success) {
                                Alert.alert('Success', 'Dealer deleted successfully');
                                fetchDealers();
                                if (isDetailModalVisible) {
                                    setIsDetailModalVisible(false);
                                }
                            } else {
                                Alert.alert('Error', data.message || 'Failed to delete dealer');
                            }
                        } catch (error) {
                            console.error('Error deleting dealer:', error);
                            Alert.alert('Error', 'Failed to delete dealer');
                        }
                    },
                },
            ],
            { cancelable: true }
        );
    };

    const startEditing = (dealer: Dealer) => {
        setFormData({
            dealerType: dealer.dealerType,
            companyName: dealer.companyName,
            contactPerson: dealer.contactPerson,
            email: dealer.email,
            phone: dealer.phone,
            address: dealer.address || '',
            city: dealer.city || '',
            state: dealer.state || '',
            pincode: dealer.pincode || '',
            bankName: dealer.bankName || '',
            accountHolderName: dealer.accountHolderName || '',
            accountNumber: dealer.accountNumber || '',
            ifscCode: dealer.ifscCode || '',
            remarks: dealer.remarks || ''
        });
        setEditingDealer(dealer);
        setIsFormVisible(true);
        setIsDetailModalVisible(false);
    };

    const showDealerDetails = (dealer: Dealer) => {
        setSelectedDealer(dealer);
        setIsDetailModalVisible(true);
    };

    const toggleFormVisibility = () => {
        setIsFormVisible(!isFormVisible);
        if (!isFormVisible) {
            resetForm();
            setEditingDealer(null);
        }
    };

    const formatToAmPm = (dateString: string): string => {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid date';
        const options: Intl.DateTimeFormatOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        };
        return date.toLocaleString(undefined, options);
    };

    const filteredDealers = dealers.filter(dealer =>
        dealer.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (dealer.companyName && dealer.companyName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        dealer.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dealer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dealer.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dealer.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dealer.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dealer.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dealer.remarks.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderDealerItem = ({ item }: { item: Dealer }) => (
        <TouchableOpacity
            style={styles.dealerCard}
            onPress={() => showDealerDetails(item)}
        >
            <View style={styles.dealerCardHeader}>
                <View style={styles.dealerInfo}>
                    <View style={styles.codeAndStatus}>
                        <Text style={styles.dealerCode}>{item.code}</Text>
                        <View style={[
                            styles.statusBadge,
                            item.dealerType === 'company' ? styles.companyBadge : styles.personBadge
                        ]}>
                            <Text style={styles.statusText}>
                                {item.dealerType === 'company' ? 'Company' : 'Person'}
                            </Text>
                        </View>
                    </View>
                    <Text style={styles.dealerName}>
                        {item.dealerType === 'company' ? item.companyName : item.contactPerson}
                    </Text>
                    {item.dealerType === 'company' && (
                        <Text style={styles.contactPerson}>{item.contactPerson}</Text>
                    )}
                </View>
            </View>

            <View style={styles.dealerDetails}>
                <View style={styles.detailRow}>
                    <Ionicons name="call-outline" size={16} color="#718096" />
                    <Text style={styles.phone}>{item.phone}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="mail-outline" size={16} color="#718096" />
                    <Text style={styles.email} numberOfLines={1}>{item.email}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderFormContent = () => {
        switch (activeTab) {
            case 'primary':
                return (
                    <>
                        <Text style={styles.inputLabel}>Dealer Type</Text>
                        <View style={styles.radioGroup}>
                            <TouchableOpacity
                                style={[styles.radioOption, formData.dealerType === 'company' && styles.radioOptionSelected]}
                                onPress={() => handleDealerTypeChange('company')}
                            >
                                <Text style={[styles.radioText, formData.dealerType === 'company' && styles.radioTextSelected]}>
                                    Company
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.radioOption, formData.dealerType === 'person' && styles.radioOptionSelected]}
                                onPress={() => handleDealerTypeChange('person')}
                            >
                                <Text style={[styles.radioText, formData.dealerType === 'person' && styles.radioTextSelected]}>
                                    Person
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {formData.dealerType === 'company' && (
                            <>
                                <Text style={styles.inputLabel}>Company Name <Text style={{ color: "#D6141D" }}>*</Text></Text>
                                <TextInput
                                    style={[styles.input, errors.companyName && styles.inputError]}
                                    placeholder="Enter company name"
                                    value={formData.companyName}
                                    onChangeText={(text) => handleInputChange('companyName', text)}
                                />
                                {errors.companyName && <Text style={styles.errorText}>{errors.companyName}</Text>}
                            </>
                        )}

                        <Text style={styles.inputLabel}>Contact Person Name <Text style={{ color: "#D6141D" }}>*</Text></Text>
                        <TextInput
                            style={[styles.input, errors.contactPerson && styles.inputError]}
                            placeholder="Enter contact person name"
                            value={formData.contactPerson}
                            onChangeText={(text) => handleInputChange('contactPerson', text)}
                        />
                        {errors.contactPerson && <Text style={styles.errorText}>{errors.contactPerson}</Text>}

                        <Text style={styles.inputLabel}>Email Address <Text style={{ color: "#D6141D" }}>*</Text></Text>
                        <TextInput
                            style={[styles.input, errors.email && styles.inputError]}
                            placeholder="email@example.com"
                            keyboardType="email-address"
                            value={formData.email}
                            onChangeText={(text) => handleInputChange('email', text)}
                        />
                        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

                        <Text style={styles.inputLabel}>Phone Number <Text style={{ color: "#D6141D" }}>*</Text></Text>
                        <TextInput
                            style={[styles.input, errors.phone && styles.inputError]}
                            placeholder="Enter phone number"
                            keyboardType="phone-pad"
                            value={formData.phone}
                            onChangeText={(text) => {
                                const numbersOnly = text.replace(/[^0-9]/g, '');
                                if (numbersOnly.length <= 10) {
                                    handleInputChange('phone', numbersOnly);
                                }
                            }}
                            maxLength={10}
                        />
                        {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
                    </>
                );
            case 'address':
                return (
                    <>
                        <Text style={styles.inputLabel}>Address</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter full address"
                            value={formData.address}
                            onChangeText={(text) => handleInputChange('address', text)}
                        />

                        <Text style={styles.inputLabel}>City</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter city"
                            value={formData.city}
                            onChangeText={(text) => handleInputChange('city', text)}
                        />

                        <Text style={styles.inputLabel}>State</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter state"
                            value={formData.state}
                            onChangeText={(text) => handleInputChange('state', text)}
                        />

                        <Text style={styles.inputLabel}>PIN Code</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter PIN code"
                            keyboardType="numeric"
                            value={formData.pincode}
                            onChangeText={(text) => handleInputChange('pincode', text)}
                        />
                    </>
                );
            case 'bank':
                return (
                    <>
                        <Text style={styles.inputLabel}>Bank Name</Text>
                        <TextInput
                            style={[styles.input, errors.bankName && styles.inputError]}
                            placeholder="Enter bank name"
                            value={formData.bankName}
                            onChangeText={(text) => handleInputChange('bankName', text)}
                        />
                        {errors.bankName && <Text style={styles.errorText}>{errors.bankName}</Text>}

                        <Text style={styles.inputLabel}>Account Holder's Name</Text>
                        <TextInput
                            style={[styles.input, errors.accountHolderName && styles.inputError]}
                            placeholder="Enter account holder name"
                            value={formData.accountHolderName}
                            onChangeText={(text) => handleInputChange('accountHolderName', text)}
                        />
                        {errors.accountHolderName && <Text style={styles.errorText}>{errors.accountHolderName}</Text>}

                        <Text style={styles.inputLabel}>Account Number</Text>
                        <TextInput
                            style={[styles.input, errors.accountNumber && styles.inputError]}
                            placeholder="Enter account number"
                            keyboardType="numeric"
                            value={formData.accountNumber}
                            onChangeText={(text) => handleInputChange('accountNumber', text)}
                        />
                        {errors.accountNumber && <Text style={styles.errorText}>{errors.accountNumber}</Text>}

                        <View style={styles.column}>
                            <Text style={styles.inputLabel}>IFSC Code</Text>
                            <TextInput
                                style={[styles.input, errors.ifscCode && styles.inputError]}
                                placeholder="Enter IFSC code"
                                value={formData.ifscCode}
                                onChangeText={(text) => handleInputChange('ifscCode', text)}
                                autoCapitalize="characters"
                            />
                            {errors.ifscCode && <Text style={styles.errorText}>{errors.ifscCode}</Text>}
                        </View>
                    </>
                );
            case 'remarks':
                return (
                    <>
                        <Text style={styles.inputLabel}>Remarks</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Enter remarks"
                            value={formData.remarks}
                            onChangeText={(text) => handleInputChange('remarks', text)}
                            multiline
                            numberOfLines={4}
                        />
                    </>
                );
            default:
                return null;
        }
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#385998ff" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => router.push('/shopapp/home')} style={styles.backButton}>
                        <Feather name="arrow-left" size={25} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Dealer Management</Text>
                </View>
                <View style={styles.headerCount}>
                    <Text style={styles.headerCountText}>{getFilteredDealers().length}</Text>
                </View>
            </View>

            <KeyboardAvoidingView
                style={styles.keyboardAvoidingView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView style={styles.scrollContainer}>
                    {isFormVisible ? (
                        <View style={[styles.formContainer, styles.inputGroupWithSpacer]}>
                            <View style={styles.formHeader}>
                                <Text style={styles.formTitle}>
                                    {editingDealer ? 'Update Dealer' : 'Add New Dealer'}
                                </Text>
                                <TouchableOpacity
                                    onPress={() => {
                                        setIsFormVisible(false);
                                        resetForm();
                                    }}
                                    style={styles.closeButton}
                                >
                                    <Ionicons name="close" size={24} color="#4A5568" />
                                </TouchableOpacity>
                            </View>

                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.tabContainer}
                                contentContainerStyle={styles.tabContent}
                            >
                                <TouchableOpacity
                                    style={[styles.tab, activeTab === 'primary' && styles.activeTab]}
                                    onPress={() => setActiveTab('primary')}
                                >
                                    <Ionicons
                                        name="person"
                                        size={16}
                                        color={activeTab === 'primary' ? '#385998' : '#718096'}
                                        style={styles.tabIcon}
                                    />
                                    <Text style={[styles.tabText, activeTab === 'primary' && styles.activeTabText]}>
                                        Primary
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.tab, activeTab === 'address' && styles.activeTab]}
                                    onPress={() => setActiveTab('address')}
                                >
                                    <Ionicons
                                        name="location"
                                        size={16}
                                        color={activeTab === 'address' ? '#385998' : '#718096'}
                                        style={styles.tabIcon}
                                    />
                                    <Text style={[styles.tabText, activeTab === 'address' && styles.activeTabText]}>
                                        Address
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.tab, activeTab === 'bank' && styles.activeTab]}
                                    onPress={() => setActiveTab('bank')}
                                >
                                    <Ionicons
                                        name="card"
                                        size={16}
                                        color={activeTab === 'bank' ? '#385998' : '#718096'}
                                        style={styles.tabIcon}
                                    />
                                    <Text style={[styles.tabText, activeTab === 'bank' && styles.activeTabText]}>
                                        Bank
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.tab, activeTab === 'remarks' && styles.activeTab]}
                                    onPress={() => setActiveTab('remarks')}
                                >
                                    <Ionicons
                                        name="document-text"
                                        size={16}
                                        color={activeTab === 'remarks' ? '#385998' : '#718096'}
                                        style={styles.tabIcon}
                                    />
                                    <Text style={[styles.tabText, activeTab === 'remarks' && styles.activeTabText]}>
                                        Remarks
                                    </Text>
                                </TouchableOpacity>
                            </ScrollView>

                            <View style={styles.formContent}>
                                {renderFormContent()}
                            </View>

                            <View style={styles.formActions}>
                                <TouchableOpacity
                                    style={styles.submitButton}
                                    onPress={handleSubmit}
                                >
                                    <Text style={styles.submitButtonText}>
                                        {editingDealer ? 'Update Dealer' : 'Add Dealer'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <>
                            <View style={styles.searchContainer}>
                                <Ionicons name="search" size={20} color="#718096" style={styles.searchIcon} />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search dealers by code, name..."
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                                {searchQuery.length > 0 && (
                                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                                        <Ionicons name="close-circle" size={20} color="#718096" />
                                    </TouchableOpacity>
                                )}
                            </View>

                            <View style={styles.filterContainer}>
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.filterContent}
                                >
                                    <TouchableOpacity
                                        style={[styles.filterButton, dealerTypeFilter === 'ALL' && styles.activeFilter]}
                                        onPress={() => setDealerTypeFilter('ALL')}
                                    >
                                        <Text style={[styles.filterText, dealerTypeFilter === 'ALL' && styles.activeFilterText]}>
                                            All
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.filterButton, dealerTypeFilter === 'COMPANY' && styles.activeFilter]}
                                        onPress={() => setDealerTypeFilter('COMPANY')}
                                    >
                                        <Text style={[styles.filterText, dealerTypeFilter === 'COMPANY' && styles.activeFilterText]}>
                                            Company
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.filterButton, dealerTypeFilter === 'PERSON' && styles.activeFilter]}
                                        onPress={() => setDealerTypeFilter('PERSON')}
                                    >
                                        <Text style={[styles.filterText, dealerTypeFilter === 'PERSON' && styles.activeFilterText]}>
                                            Person
                                        </Text>
                                    </TouchableOpacity>
                                </ScrollView>
                            </View>

                            <View style={[styles.listContainer, styles.inputGroupWithSpacer]}>
                                {getFilteredDealers().length === 0 ? (
                                    <View style={styles.emptyState}>
                                        <Ionicons name="business-outline" size={50} color="#A0AEC0" />
                                        <Text style={styles.emptyText}>No dealers found</Text>
                                        <Text style={styles.emptySubtext}>Try changing your filters or add a new dealer</Text>
                                    </View>
                                ) : (
                                    <FlatList
                                        data={getFilteredDealers()}
                                        renderItem={renderDealerItem}
                                        keyExtractor={item => item.id || ''}
                                        scrollEnabled={false}
                                        contentContainerStyle={styles.listContent}
                                    />
                                )}
                            </View>
                        </>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>

            <Modal
                visible={isDetailModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsDetailModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Dealer Details</Text>
                            <TouchableOpacity
                                onPress={() => setIsDetailModalVisible(false)}
                            >
                                <Ionicons name="close" size={24} color="#2D3748" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalContent}>
                            {selectedDealer && (
                                <View style={styles.detailsContainer}>
                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailSectionTitle}>Basic Information</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Dealer Code:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.code}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Dealer Type:</Text>
                                            <Text style={styles.detailValue}>
                                                {selectedDealer.dealerType === 'company' ? 'Company' : 'Person'}
                                            </Text>
                                        </View>
                                        {selectedDealer.dealerType === 'company' && (
                                            <View style={styles.detailRow}>
                                                <Text style={styles.detailLabel}>Company Name:</Text>
                                                <Text style={styles.detailValue}>{selectedDealer.companyName}</Text>
                                            </View>
                                        )}
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Contact Person:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.contactPerson}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Email:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.email}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Phone:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.phone}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailSectionTitle}>Location Information</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Address:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.address}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>City:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.city}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>State:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.state}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>PIN Code:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.pincode}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailSectionTitle}>Bank Details</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Bank Name:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.bankName}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Account Holder:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.accountHolderName}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Account Number:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.accountNumber}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>IFSC Code:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.ifscCode}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.detailSection1}>
                                        <Text style={styles.detailSectionTitle}>Additional Information</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Remarks:</Text>
                                            <Text style={styles.detailValue}>{selectedDealer.remarks}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Created At:</Text>
                                            <Text style={styles.detailValue}>
                                                {selectedDealer.createdAt ? formatToAmPm(selectedDealer.createdAt) : 'N/A'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            )}
                        </ScrollView>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={[styles.actionButton, styles.editButton]}
                                onPress={() => selectedDealer && startEditing(selectedDealer)}
                            >
                                <Feather name="edit" size={20} color="#FFF" />
                                <Text style={styles.actionButtonText}>Update</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.actionButton, styles.deleteButton]}
                                onPress={() => selectedDealer && handleDeleteDealer(selectedDealer)}
                            >
                                <Feather name="trash-2" size={20} color="#FFF" />
                                <Text style={styles.actionButtonText}>Delete</Text>
                            </TouchableOpacity>

                        </View>
                    </View>
                </View>
            </Modal>

            <TouchableOpacity
                style={styles.fab}
                onPress={toggleFormVisibility}
            >
                <Feather name={isFormVisible ? 'x' : 'plus'} size={24} color="#FFF" />
            </TouchableOpacity>

            <View style={footerStyles.bottomBar}>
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
                    style={footerStyles.bottomButton}
                    onPress={() => router.push('/shopapp/home')}
                >
                    <View style={footerStyles.bottomButtonIcon}>
                        <Feather name="home" size={20} color="#385998ff" />
                    </View>
                    <Text style={footerStyles.bottomButtonText}>Home</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[footerStyles.bottomButton, footerStyles.bottomButtonActive]}
                    onPress={() => router.push('/shopapp/dealer')}
                >
                    <View style={[footerStyles.bottomButtonIcon, footerStyles.bottomButtonIconActive]}>
                        <Ionicons name="people" size={25} color="#fff" />
                    </View>
                    <Text style={[footerStyles.bottomButtonText, footerStyles.bottomButtonTextActive]}>Dealer</Text>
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
