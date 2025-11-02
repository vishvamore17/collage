import React, { useState, useEffect } from 'react';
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
    ActivityIndicator,
    Animated
} from 'react-native';
import Checkbox from 'expo-checkbox';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { footerStyles } from '../../constants/footer';
import DateTimePicker from '@react-native-community/datetimepicker';
import Svg, { Circle } from 'react-native-svg';

const YOUR_BACKEND_URL = `http://192.168.1.3:3000`;

type Dealer = {
    id: string;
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
    status: string;
    createdAt: string;
    updatedAt: string;
};

type PurchaseItem = {
    id: string;
    itemTypes: string;
    pipeDimension: string;
    tonUnit: string;
    brandName: string;
    modelNumber: string;
    quantity: string;
    unitPrice: string;
    totalAmount: string;
};

type Payment = {
    id: string;
    amount: string;
    paymentDate: string;
    paymentMethod: string;
    referenceNumber: string;
    remarks: string;
    createdAt: string;
};

type Purchase = {
    billedDate: React.JSX.Element;
    id: string;
    purchaseId: string;
    purchaseDate: string;
    dealerId: string;
    dealerCode: string;
    dealerName: string;
    dealerContact: string;
    dealerEmail: string;
    dealerAddress: string;
    dealerType: 'person' | 'company';
    companyName?: string;
    contactPerson: string;
    items: PurchaseItem[];
    totalAmount: string;
    paidAmount: string;
    dueAmount: string;
    dueDate?: string;
    arrivalDate?: string;
    remarks: string;
    status: 'PENDING' | 'RECEIVED' | 'PARTIAL' | 'PAID';
    receivedDate?: string;
    payments?: Payment[];
    inspection?: any;
    createdAt: string;
    updatedAt: string;
};

export default function PurchasePage() {
    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [dealers, setDealers] = useState<Dealer[]>([]);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingDealers, setIsLoadingDealers] = useState(true);
    const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showDealerModal, setShowDealerModal] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [activeTab, setActiveTab] = useState('dealer');
    const [selectedItemType, setSelectedItemType] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [selectedPurchaseForPayment, setSelectedPurchaseForPayment] = useState<Purchase | null>(null);
    const [paymentData, setPaymentData] = useState({
        amount: '',
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMethod: 'CASH',
        referenceNumber: '',
        remarks: ''
    });
    const [currentItem, setCurrentItem] = useState<PurchaseItem>({
        id: '',
        itemTypes: '',
        pipeDimension: '',
        tonUnit: '',
        brandName: '',
        modelNumber: '',
        quantity: '1',
        unitPrice: '',
        totalAmount: '0',
    });
    const [itemTypes, setItemTypes] = useState({
        indoor: false,
        outdoor: false,
        pipe: false,
        plate: false,
        remote: false
    });
    const [items, setItems] = useState<PurchaseItem[]>([]);
    const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
    const [isInspectionModalVisible, setIsInspectionModalVisible] = useState(false);
    const [selectedPurchaseForInspection, setSelectedPurchaseForInspection] = useState<Purchase | null>(null);
    const [inspectionData, setInspectionData] = useState({
        inspectionName: '',
        condition: 'good' as 'good' | 'damaged',
        description: ''
    });
    const [formData, setFormData] = useState({
        dealerId: '',
        dealerCode: '',
        dealerName: '',
        dealerContact: '',
        dealerEmail: '',
        dealerAddress: '',
        dealerType: 'person' as 'person' | 'company',
        companyName: '',
        contactPerson: '',
        dueDate: '',
        arrivalDate: '',
        remarks: '',
        totalAmount: '0'
    });

    const fetchPurchases = async () => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase`);
            const data = await response.json();
            if (data.success) {
                const purchasesWithInspection = data.Purchases.map((purchase: any) => ({
                    ...purchase,
                    inspection: purchase.inspection ?
                        (typeof purchase.inspection === 'string' ?
                            JSON.parse(purchase.inspection) :
                            purchase.inspection
                        ) : null
                }));
                setPurchases(purchasesWithInspection);
            } else {
                Alert.alert('Error', data.message || 'Failed to fetch purchases');
            }
        } catch (error) {
            console.error('Error fetching purchases:', error);
            Alert.alert('Error', 'Failed to fetch purchases. Make sure the server is running.');
        }
    };

    const getFilteredPurchases = () => {
        if (statusFilter === 'ALL') {
            return filteredPurchases;
        }
        return filteredPurchases.filter(purchase => purchase.status === statusFilter);
    };

    const filteredPurchases = purchases.filter(purchase => {
        const searchLower = searchQuery.toLowerCase();

        const safeSearch = (value: any) => {
            if (value === null || value === undefined) return false;
            return String(value).toLowerCase().includes(searchLower);
        };

        return (
            safeSearch(purchase.purchaseId) ||
            safeSearch(purchase.dealerCode) ||
            safeSearch(purchase.dealerName) ||
            safeSearch(purchase.companyName) ||
            safeSearch(purchase.contactPerson) ||
            safeSearch(purchase.dealerContact) ||
            safeSearch(purchase.dealerEmail) ||
            safeSearch(purchase.dealerAddress) ||
            safeSearch(purchase.remarks) ||
            safeSearch(purchase.totalAmount) ||
            (purchase.items && purchase.items.some(item =>
                safeSearch(item.itemTypes) ||
                safeSearch(item.brandName) ||
                safeSearch(item.modelNumber)
            ))
        );
    });

    const createPurchase = async (purchaseData: any) => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(purchaseData),
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error creating purchase:', error);
            throw error;
        }
    };

    const updatePurchase = async (id: string, purchaseData: any) => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(purchaseData),
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error updating purchase:', error);
            throw error;
        }
    };

    const updatePurchaseStatus = async (id: string, status: Purchase['status']) => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status }),
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error updating purchase status:', error);
            throw error;
        }
    };

    const getPurchasesByStatus = async (status: string) => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase/status/${status}`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching purchases by status:', error);
            throw error;
        }
    };

    const deletePurchase = async (id: string) => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase/${id}`, {
                method: 'DELETE',
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error deleting purchase:', error);
            throw error;
        }
    };

    const updatePayment = async (id: string, paidAmount: string, status: Purchase['status']) => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase/${id}/payment`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    paidAmount,
                    status,
                    dueAmount: (parseFloat(purchases.find(p => p.id === id)?.totalAmount || '0') - parseFloat(paidAmount)).toString()
                }),
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error updating payment:', error);
            throw error;
        }
    };

    const addPayment = async (id: string, paymentData: any) => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase/${id}/payments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(paymentData),
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error adding payment:', error);
            throw error;
        }
    };

    useEffect(() => {
        fetchDealers();
        fetchPurchases();
    }, []);

    const grandTotal = items.reduce((total, item) => total + parseFloat(item.totalAmount || '0'), 0).toFixed(2);

    useEffect(() => {
        setFormData(prev => ({
            ...prev,
            totalAmount: grandTotal
        }));
    }, [grandTotal]);

    const fetchDealers = async () => {
        try {
            setIsLoadingDealers(true);
            const response = await fetch(`${YOUR_BACKEND_URL}/dealer`);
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
            setIsLoadingDealers(false);
        }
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

    const handleItemInputChange = (field: string, value: string) => {
        setCurrentItem({
            ...currentItem,
            [field]: value
        });

        if (field === 'quantity' || field === 'unitPrice') {
            const quantity = parseFloat(field === 'quantity' ? value : currentItem.quantity) || 0;
            const unitPrice = parseFloat(field === 'unitPrice' ? value : currentItem.unitPrice) || 0;
            const totalAmount = (quantity * unitPrice).toFixed(2);

            setCurrentItem(prev => ({
                ...prev,
                totalAmount
            }));
        }
    };

    const handleItemTypeChange = (type: string) => {
        const newItemTypes = {
            ...itemTypes,
            [type]: !itemTypes[type as keyof typeof itemTypes]
        };

        setItemTypes(newItemTypes);

        // Update current item types as array
        const selectedTypes = Object.entries(newItemTypes)
            .filter(([_, isSelected]) => isSelected)
            .map(([type, _]) => type);

        setCurrentItem({
            ...currentItem,
            itemTypes: selectedTypes.join(', ')
        });

        // If pipe is being unchecked, clear pipe dimension
        if (type === 'pipe' && !newItemTypes.pipe) {
            setCurrentItem({
                ...currentItem,
                pipeDimension: '',
                itemTypes: selectedTypes.filter(t => t !== 'pipe').join(', ')
            });
        }
    };

    const validateForm = () => {
        let valid = true;
        const newErrors: { [key: string]: string } = {};

        if (!formData.dealerId) {
            newErrors.dealerId = 'Please select a dealer';
            valid = false;
        }

        if (items.length === 0) {
            newErrors.items = 'Please add at least one item';
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };

    const validateItem = () => {
        let valid = true;
        const newErrors: { [key: string]: string } = {};

        if (!currentItem.itemTypes.trim()) {
            newErrors.itemTypes = 'Please select at least one item type';
            valid = false;
        }
        if (!currentItem.brandName.trim()) {
            newErrors.brandName = 'Brand name is required';
            valid = false;
        }

        if (!currentItem.quantity || parseFloat(currentItem.quantity) <= 0) {
            newErrors.quantity = 'Valid quantity is required';
            valid = false;
        }

        if (!currentItem.unitPrice || parseFloat(currentItem.unitPrice) <= 0) {
            newErrors.unitPrice = 'Valid unit price is required';
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };

    const resetForm = () => {
        setFormData({
            dealerId: '',
            dealerCode: '',
            dealerName: '',
            dealerContact: '',
            dealerEmail: '',
            dealerAddress: '',
            dealerType: 'person',
            companyName: '',
            contactPerson: '',
            dueDate: '',
            arrivalDate: '',
            remarks: '',
            totalAmount: '0'
        });

        setCurrentItem({
            id: '',
            itemTypes: '',
            pipeDimension: '',
            tonUnit: '',
            brandName: '',
            modelNumber: '',
            quantity: '1',
            unitPrice: '',
            totalAmount: '0',
        });

        setItems([]);
        setItemTypes({
            indoor: false,
            outdoor: false,
            pipe: false,
            plate: false,
            remote: false
        });
        setSelectedItemType('');
        setErrors({});
        setEditingPurchase(null);
        setEditingItemIndex(null);
        setActiveTab('dealer');
        setShowDatePicker(false); // Add this line
    };

    const addOrUpdateItem = () => {
        if (validateItem()) {
            if (editingItemIndex !== null) {
                const updatedItems = [...items];
                updatedItems[editingItemIndex] = currentItem;
                setItems(updatedItems);
            } else {
                setItems([...items, { ...currentItem, id: Date.now().toString() }]);
            }

            setCurrentItem({
                id: '',
                itemTypes: '',
                pipeDimension: '',
                tonUnit: '',
                brandName: '',
                modelNumber: '',
                quantity: '1',
                unitPrice: '',
                totalAmount: '0',
            });

            setItemTypes({
                indoor: false,
                outdoor: false,
                pipe: false,
                plate: false,
                remote: false
            });

            setEditingItemIndex(null);
        }
    };

    const editItem = (index: number) => {
        const item = items[index];
        setCurrentItem(item);
        setEditingItemIndex(index);

        // Reset all item types to false first
        const initialTypes = {
            indoor: false,
            outdoor: false,
            pipe: false,
            plate: false,
            remote: false
        };

        // Set the appropriate types to true based on the item's itemTypes
        if (item.itemTypes) {
            const typesArray = item.itemTypes.split(', ').filter(type => type.trim() !== '');
            const updatedTypes = typesArray.reduce((acc, type) => {
                if (type in initialTypes) {
                    acc[type as keyof typeof initialTypes] = true;
                }
                return acc;
            }, { ...initialTypes });

            setItemTypes(updatedTypes);
        } else {
            setItemTypes(initialTypes);
        }
    };

    const removeItem = (index: number) => {
        const updatedItems = [...items];
        updatedItems.splice(index, 1);
        setItems(updatedItems);
    };

    const handleDateChange = (_event: any, date?: Date) => {
        setShowDatePicker(false);
        if (date) {
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            const formattedDate = `${day}/${month}/${year}`;
            handleInputChange('arrivalDate', formattedDate); // Use handleInputChange for form data
        }
    };

    const showDatePickerModal = () => {
        setShowDatePicker(true);
    };

    const clearArrivalDate = () => {
        handleItemInputChange('arrivalDate', '');
    };

    const markAsReceived = async (id: string) => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase/${id}/received`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error marking as received:', error);
            throw error;
        }
    };

    const handleMarkAsReceived = (purchase: Purchase) => {
        // If purchase is already received but no inspection, open inspection modal
        if (purchase.status === 'RECEIVED' && !purchase.inspection) {
            setSelectedPurchaseForInspection(purchase);
            setInspectionData({
                inspectionName: '',
                condition: 'good',
                description: ''
            });
            setIsInspectionModalVisible(true);
            setIsDetailModalVisible(false);
        }
        // If purchase is pending, mark as received first without inspection
        else if (purchase.status === 'PENDING') {
            Alert.alert(
                'Mark as Received',
                'Do you want to add inspection details now?',
                [
                    {
                        text: 'Later',
                        style: 'cancel',
                        onPress: () => markAsReceivedWithoutInspection(purchase.id)
                    },
                    {
                        text: 'Add Inspection',
                        onPress: () => {
                            setSelectedPurchaseForInspection(purchase);
                            setInspectionData({
                                inspectionName: '',
                                condition: 'good',
                                description: ''
                            });
                            setIsInspectionModalVisible(true);
                            setIsDetailModalVisible(false);
                        }
                    }
                ]
            );
        }
    };

    const markAsReceivedWithoutInspection = async (id: string) => {
        try {
            const response = await fetch(`${YOUR_BACKEND_URL}/purchase/${id}/received`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    status: 'RECEIVED',
                    receivedDate: new Date().toISOString().split('T')[0]
                }),
            });
            const data = await response.json();
            if (data.success) {
                Alert.alert('Success', 'Purchase marked as received');
                // Update local state immediately
                setPurchases(prevPurchases =>
                    prevPurchases.map(purchase =>
                        purchase.id === id
                            ? { ...purchase, status: 'RECEIVED', receivedDate: new Date().toISOString().split('T')[0] }
                            : purchase
                    )
                );
            } else {
                Alert.alert('Error', data.message || 'Failed to update status');
            }
        } catch (error) {
            console.error('Error marking as received:', error);
            Alert.alert('Error', 'Failed to update status. Please try again.');
        }
    };

    const handleSubmitInspection = async () => {
        if (!inspectionData.inspectionName || !selectedPurchaseForInspection) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        try {
            // Send inspection data along with the mark as received request
            const result = await markAsReceived(selectedPurchaseForInspection.id, inspectionData);

            if (result.success) {
                Alert.alert('Success', 'Purchase marked as received and inspection recorded');

                // Update local state immediately with inspection data
                setPurchases(prevPurchases =>
                    prevPurchases.map(purchase =>
                        purchase.id === selectedPurchaseForInspection.id
                            ? {
                                ...purchase,
                                status: 'RECEIVED',
                                receivedDate: new Date().toISOString().split('T')[0],
                                inspection: inspectionData
                            }
                            : purchase
                    )
                );

                // Reset inspection modal
                setIsInspectionModalVisible(false);
                setInspectionData({
                    inspectionName: '',
                    condition: 'good',
                    description: ''
                });
                setSelectedPurchaseForInspection(null);
            } else {
                Alert.alert('Error', result.message || 'Failed to update status');
            }
        } catch (error) {
            console.error('Error submitting inspection:', error);
            Alert.alert('Error', 'Failed to update status. Please try again.');
        }
    };

    const handleCreateBill = (purchase: Purchase) => {
        const purchaseData = {
            id: purchase.id,
            purchaseId: purchase.purchaseId,
            dealerId: purchase.dealerId,
            dealerName: purchase.dealerName,
            dealerContact: purchase.dealerContact,
            dealerEmail: purchase.dealerEmail,
            dealerAddress: purchase.dealerAddress,
            items: purchase.items,
            totalAmount: purchase.totalAmount,
            paidAmount: purchase.paidAmount,
            dueAmount: purchase.dueAmount,
            remarks: purchase.remarks,
            purchaseDate: purchase.purchaseDate,
            dueDate: purchase.dueDate,
            status: purchase.status,
            payments: purchase.payments
        };

        router.push({
            pathname: '/shopapp/purchasebill',
            params: {
                purchaseData: JSON.stringify(purchaseData)
            }
        });
    };

    const handleAddPayment = (purchase: Purchase) => {
        setSelectedPurchaseForPayment(purchase);
        setPaymentData({
            amount: '',
            paymentDate: new Date().toISOString().split('T')[0],
            paymentMethod: 'CASH',
            referenceNumber: '',
            remarks: ''
        });
        setIsPaymentModalVisible(true);
    };



    const renderStatusBadge = (status: Purchase['status']) => {
        let backgroundColor, text;

        switch (status) {
            case 'PENDING':
                backgroundColor = '#ECC94B';
                text = 'Pending';
                break;
            case 'RECEIVED':
                backgroundColor = '#4299E1';
                text = 'Received';
                break;
            case 'PARTIAL':
                backgroundColor = '#ED8936';
                text = 'Partial';
                break;
            case 'PAID':
                backgroundColor = '#48BB78';
                text = 'Paid';
                break;
            default:
                backgroundColor = '#718096';
                text = 'Unknown';
        }

        return (
            <View style={[styles.statusBadge, { backgroundColor }]}>
                <Text style={styles.statusText}>{text}</Text>
            </View>
        );
    };

    const renderStatusActions = (purchase: Purchase) => {
        const dueAmount = parseFloat(purchase.dueAmount || purchase.totalAmount);

        return (
            <>
                {/* Mark as Received button for pending purchases */}
                {purchase.status === 'PENDING' && (
                    <TouchableOpacity
                        style={[styles.actionButton, styles.receivedButton]}
                        onPress={() => handleMarkAsReceived(purchase)}
                    >
                        <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                        <Text style={styles.actionButtonText}>Received</Text>
                    </TouchableOpacity>
                )}

                {purchase.status === 'RECEIVED' && !purchase.inspection && (
                    <TouchableOpacity
                        style={[styles.actionButton, styles.inspectionButton]}
                        onPress={() => handleMarkAsReceived(purchase)}
                    >
                        <Ionicons name="clipboard-outline" size={20} color="#FFF" />
                        <Text style={styles.actionButtonText}>Inspection</Text>
                    </TouchableOpacity>
                )}
                {/* Create Bill button for all purchases */}
                <TouchableOpacity
                    style={[styles.actionButton, styles.createBillButton]}
                    onPress={() => handleCreateBill(purchase)}
                >
                    <Ionicons name="receipt" size={20} color="#FFF" />
                    <Text style={styles.actionButtonText}>Create Bill</Text>
                </TouchableOpacity>
            </>
        );
    };

    const renderFormContent = () => {
        switch (activeTab) {
            case 'dealer':
                return (
                    <>
                        <Text style={styles.inputLabel}>Select Dealer <Text style={{ color: "#D6141D" }}>*</Text></Text>
                        <TouchableOpacity
                            style={[styles.input, styles.dealerSelect, !formData.dealerId && styles.inputError]}
                            onPress={() => setShowDealerModal(true)}
                        >
                            <Text style={formData.dealerId ? styles.inputText : styles.placeholderText}>
                                {formData.dealerId ? formData.dealerName : 'Tap to select dealer'}
                            </Text>
                            <Ionicons name="chevron-down" size={20} color="#718096" />
                        </TouchableOpacity>
                        {errors.dealerId && <Text style={styles.errorText}>{errors.dealerId}</Text>}

                        {formData.dealerId && (
                            <>
                                <Text style={styles.inputLabel}>Dealer Code</Text>
                                <TextInput
                                    style={styles.input1}
                                    value={formData.dealerCode}
                                    editable={false}
                                />
                                {formData.dealerType === 'company' && (
                                    <>
                                        <Text style={styles.inputLabel}>Company Name</Text>
                                        <TextInput
                                            style={styles.input1}
                                            value={formData.companyName} // Change this line
                                            editable={false}
                                        />
                                    </>
                                )}
                                <Text style={styles.inputLabel}>Contact Person</Text>
                                <TextInput
                                    style={styles.input1}
                                    value={formData.contactPerson} // Change this line
                                    editable={false}
                                />

                                <Text style={styles.inputLabel}>Dealer Contact</Text>
                                <TextInput
                                    style={styles.input1}
                                    value={formData.dealerContact}
                                    editable={false}
                                />
                                <Text style={styles.inputLabel}>Dealer Address</Text>
                                <TextInput
                                    style={styles.input1}
                                    value={formData.dealerAddress}
                                    editable={false}
                                    multiline
                                />
                                <Text style={styles.inputLabel}>Dealer Email</Text>
                                <TextInput
                                    style={styles.input1}
                                    value={formData.dealerEmail}
                                    editable={false}
                                    multiline
                                />
                            </>
                        )}
                    </>
                );
            case 'items':
                return (
                    <>
                        <Text style={styles.inputLabel1}>Item Types <Text style={{ color: "#D6141D" }}>*</Text></Text>
                        <View style={styles.radioGroup}>
                            {['indoor', 'outdoor', 'pipe', 'plate', 'remote'].map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={[
                                        styles.radioOption,
                                        itemTypes[type as keyof typeof itemTypes] && styles.radioOptionSelected
                                    ]}
                                    onPress={() => handleItemTypeChange(type)}
                                >
                                    <Text style={[
                                        styles.radioText,
                                        itemTypes[type as keyof typeof itemTypes] && styles.radioTextSelected
                                    ]}>
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        {errors.itemTypes && <Text style={styles.errorText}>{errors.itemTypes}</Text>}

                        {itemTypes.pipe && (
                            <>
                                <Text style={styles.inputLabel}>Pipe Dimension (feet)</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter pipe dimension"
                                    keyboardType="numeric"
                                    value={currentItem.pipeDimension}
                                    onChangeText={(text) => handleItemInputChange('pipeDimension', text)}
                                />
                            </>
                        )}

                        <Text style={styles.inputLabel}>Ton Unit (for AC)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter ton unit (e.g., 1.5 Ton)"
                            keyboardType="numeric"
                            value={currentItem.tonUnit}
                            onChangeText={(text) => handleItemInputChange('tonUnit', text)}
                        />

                        <View style={styles.row}>
                            <View style={styles.column}>
                                <Text style={styles.inputLabel}>Brand Name <Text style={{ color: "#D6141D" }}>*</Text></Text>
                                <TextInput
                                    style={[styles.input, errors.brandName && styles.inputError]}
                                    placeholder="Enter brand"
                                    value={currentItem.brandName}
                                    onChangeText={(text) => handleItemInputChange('brandName', text)}
                                />
                                {errors.brandName && <Text style={styles.errorText}>{errors.brandName}</Text>}
                            </View>
                            <View style={styles.column}>
                                <Text style={styles.inputLabel}>Model No.</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter model number"
                                    value={currentItem.modelNumber}
                                    onChangeText={(text) => handleItemInputChange('modelNumber', text)}
                                />
                            </View>
                        </View>

                        <View style={styles.row}>
                            <View style={styles.column}>
                                <Text style={styles.inputLabel}>Quantity <Text style={{ color: "#D6141D" }}>*</Text></Text>
                                <TextInput
                                    style={[styles.input, errors.quantity && styles.inputError]}
                                    placeholder="Quantity"
                                    keyboardType="numeric"
                                    value={currentItem.quantity}
                                    onChangeText={(text) => handleItemInputChange('quantity', text)}
                                />
                                {errors.quantity && <Text style={styles.errorText}>{errors.quantity}</Text>}
                            </View>
                            <View style={styles.column}>
                                <Text style={styles.inputLabel}>Unit Price (₹) <Text style={{ color: "#D6141D" }}>*</Text></Text>
                                <TextInput
                                    style={[styles.input, errors.unitPrice && styles.inputError]}
                                    placeholder="0.00"
                                    keyboardType="numeric"
                                    value={currentItem.unitPrice}
                                    onChangeText={(text) => handleItemInputChange('unitPrice', text)}
                                />
                                {errors.unitPrice && <Text style={styles.errorText}>{errors.unitPrice}</Text>}
                            </View>
                        </View>

                        <View style={styles.amountSummary1}>
                            <Text style={styles.summaryLabel}>Total:</Text>
                            <Text style={styles.summaryValue}>₹{parseFloat(currentItem.totalAmount).toLocaleString('en-IN')}</Text>
                        </View>

                        <TouchableOpacity
                            style={styles.addItemButton}
                            onPress={addOrUpdateItem}
                        >
                            <Ionicons name={editingItemIndex !== null ? "checkmark" : "add"} size={20} color="#FFF" />
                            <Text style={styles.addItemButtonText}>
                                {editingItemIndex !== null ? 'Update Item' : 'Add Item'}
                            </Text>
                        </TouchableOpacity>

                        {errors.items && <Text style={styles.errorText}>{errors.items}</Text>}

                        {items.length > 0 && (
                            <View style={styles.itemsList}>
                                <Text style={styles.itemsListTitle}>Added Items ({items.length})</Text>
                                {items.map((item, index) => (
                                    <View key={item.id || index} style={styles.itemCard}>
                                        <View style={styles.itemCardHeader}>
                                            <View style={styles.itemMainInfo}>
                                                <Text style={styles.itemName1}>
                                                    {item.itemTypes
                                                        .split(',')
                                                        .map(type => type.trim())
                                                        .filter(type => type.length > 0)
                                                        .map(type => type.charAt(0).toUpperCase() + type.slice(1))
                                                        .join(', ')
                                                    }
                                                </Text>
                                                <Text style={styles.itemBrandModel}>
                                                    {item.brandName} {item.modelNumber ? `- ${item.modelNumber}` : ''}
                                                </Text>
                                            </View>
                                            <View style={styles.itemActions}>
                                                <TouchableOpacity onPress={() => editItem(index)}>
                                                    <Ionicons name="create-outline" size={18} color="#385998" />
                                                </TouchableOpacity>
                                                <TouchableOpacity onPress={() => removeItem(index)}>
                                                    <Ionicons name="trash-outline" size={18} color="#E53E3E" />
                                                </TouchableOpacity>
                                            </View>
                                        </View>

                                        <View style={styles.itemDetailsGrid}>
                                            {item.tonUnit && (
                                                <Text style={styles.itemDetail}>
                                                    <Text style={styles.detailLabel1}>Ton Unit: </Text>
                                                    {item.tonUnit} Ton
                                                </Text>
                                            )}
                                            {item.pipeDimension && (
                                                <Text style={styles.itemDetail}>
                                                    <Text style={styles.detailLabel1}>Pipe Dim: </Text>
                                                    {item.pipeDimension} ft
                                                </Text>
                                            )}
                                            <Text style={styles.itemDetail}>
                                                <Text style={styles.detailLabel1}>Qty: </Text>
                                                {item.quantity}
                                            </Text>
                                            <Text style={styles.itemDetail}>
                                                <Text style={styles.detailLabel1}>Unit Price: </Text>
                                                ₹{parseFloat(item.unitPrice).toLocaleString('en-IN')}
                                            </Text>
                                            <Text style={styles.itemDetail}>
                                                <Text style={styles.detailLabel1}>Total: </Text>
                                                ₹{parseFloat(item.totalAmount).toLocaleString('en-IN')}
                                            </Text>
                                        </View>
                                    </View>
                                ))}

                                <View style={styles.dateInputContainer}>
                                    <Text style={styles.inputLabel2}>Arrival Date (Optional)</Text>
                                    <View style={styles.dateInputRow}>
                                        <TouchableOpacity
                                            style={[styles.input, styles.dateInput]}
                                            onPress={showDatePickerModal}
                                        >
                                            <Text style={formData.arrivalDate ? styles.inputText : styles.placeholderText}>
                                                {formData.arrivalDate || 'Select arrival date'}
                                            </Text>
                                        </TouchableOpacity>
                                        {formData.arrivalDate && (
                                            <TouchableOpacity
                                                style={styles.clearDateButton}
                                                onPress={() => handleInputChange('arrivalDate', '')}
                                            >
                                                <Ionicons name="close-circle" size={20} color="#718096" />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>

                                {showDatePicker && (
                                    <DateTimePicker
                                        value={formData.arrivalDate ?
                                            (() => {
                                                const [day, month, year] = formData.arrivalDate.split('/');
                                                return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                                            })() : new Date()}
                                        mode="date"
                                        display="default"
                                        onChange={handleDateChange}
                                        minimumDate={new Date()}
                                    />
                                )}

                                <View style={styles.amountSummary1}>
                                    <Text style={[styles.summaryLabel, styles.boldText]}>Grand Total:</Text>
                                    <Text style={[styles.summaryValue, styles.boldText]}>
                                        ₹{items.reduce((total, item) => total + parseFloat(item.totalAmount || '0'), 0).toLocaleString('en-IN')}
                                    </Text>
                                </View>
                            </View>
                        )}
                    </>
                );
            case 'additional':
                return (
                    <>
                        <Text style={styles.inputLabel}>Remarks</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Enter remarks"
                            value={formData.remarks}
                            onChangeText={(text) => handleInputChange('remarks', text)}
                            multiline
                            numberOfLines={3}
                        />
                    </>
                );
            default:
                return null;
        }
    };

    const handleSubmit = async () => {
        if (validateForm()) {
            setIsLoading(true);

            const grandTotal = items.reduce((total, item) => total + parseFloat(item.totalAmount || '0'), 0).toFixed(2);
            const purchaseId = `PO-${Date.now().toString().slice(-5)}`;
            const purchaseDate = new Date().toISOString().split('T')[0];

            const purchaseData = {
                purchaseId,
                purchaseDate,
                dealerId: formData.dealerId,
                dealerCode: formData.dealerCode,
                dealerName: formData.dealerName,
                dealerContact: formData.dealerContact,
                dealerEmail: formData.dealerEmail,
                dealerAddress: formData.dealerAddress,
                dealerType: formData.dealerType,
                companyName: formData.companyName,
                contactPerson: formData.contactPerson,
                items: items,
                totalAmount: grandTotal,
                paidAmount: '0',
                dueAmount: grandTotal,
                dueDate: formData.dueDate,
                arrivalDate: formData.arrivalDate,
                remarks: formData.remarks,
                status: 'PENDING'
            };

            try {
                let result;
                if (editingPurchase) {
                    result = await updatePurchase(editingPurchase.id, purchaseData);
                } else {
                    result = await createPurchase(purchaseData);
                }

                if (result.success) {
                    Alert.alert('Success', editingPurchase ? 'Purchase updated successfully' : 'Purchase created successfully');
                    fetchPurchases();
                    setIsFormVisible(false);
                    resetForm();
                } else {
                    Alert.alert('Error', result.message || 'Operation failed');
                }
            } catch (error) {
                Alert.alert('Error', 'Failed to save purchase. Please try again.');
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleDeletePurchase = async (purchase: Purchase) => {
        Alert.alert(
            'Delete Purchase',
            `Are you sure you want to delete purchase ${purchase.purchaseId}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const result = await deletePurchase(purchase.id);
                            if (result.success) {
                                Alert.alert('Success', 'Purchase deleted successfully');
                                fetchPurchases();
                                if (isDetailModalVisible) {
                                    setIsDetailModalVisible(false);
                                }
                            } else {
                                Alert.alert('Error', result.message || 'Failed to delete purchase');
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete purchase. Please try again.');
                        }
                    },
                },
            ],
            { cancelable: true }
        );
    };

    const startEditing = (purchase: Purchase) => {
        setFormData({
            dealerId: purchase.dealerId,
            dealerCode: purchase.dealerCode,
            dealerName: purchase.dealerName,
            dealerContact: purchase.dealerContact,
            dealerEmail: purchase.dealerEmail,
            dealerAddress: purchase.dealerAddress,
            dealerType: purchase.dealerType,
            companyName: purchase.companyName ?? '',
            contactPerson: purchase.contactPerson,
            dueDate: purchase.dueDate || '',
            arrivalDate: purchase.arrivalDate || '',
            remarks: purchase.remarks || '',
            totalAmount: purchase.totalAmount
        });

        setItems(purchase.items);
        setEditingPurchase(purchase);
        setIsFormVisible(true);
        setIsDetailModalVisible(false);
    };

    const showPurchaseDetails = (purchase: Purchase) => {
        setSelectedPurchase(purchase);
        setIsDetailModalVisible(true);
    };

    const toggleFormVisibility = () => {
        setIsFormVisible(!isFormVisible);
        if (!isFormVisible) {
            resetForm();
        }
    };

    const selectDealer = (dealer: Dealer) => {
        const dealerName = dealer.dealerType === 'company'
            ? dealer.companyName || ''
            : dealer.contactPerson;

        setFormData({
            ...formData,
            dealerId: dealer.id,
            dealerCode: dealer.code,
            dealerName: dealerName,
            dealerContact: dealer.phone,
            dealerEmail: dealer.email || '',
            dealerAddress: `${dealer.address || ''}, ${dealer.city || ''}, ${dealer.state || ''} - ${dealer.pincode || ''}`,
            dealerType: dealer.dealerType,
            companyName: dealer.dealerType === 'company' ? dealer.companyName || '' : '',
            contactPerson: dealer.contactPerson,
        });
        setShowDealerModal(false);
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
    const formatDateToDDMMYYYY = (dateString: string): string => {
        if (!dateString) return 'N/A';

        try {
            let date: Date;

            if (dateString.includes('/')) {
                // Already in dd/mm/yyyy format
                return dateString;
            } else {
                // Try to parse the date
                date = new Date(dateString);
                if (isNaN(date.getTime())) return 'Invalid date';

                const day = String(date.getDate()).padStart(2, '0');
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const year = date.getFullYear();
                return `${day}/${month}/${year}`;
            }
        } catch (error) {
            return 'Invalid date';
        }
    };
    const formatCurrency = (amount: string) => {
        return `₹${parseFloat(amount).toLocaleString('en-IN')}`;
    };

    const renderPurchaseItem = ({ item }: { item: Purchase }) => {
        const totalAmount = parseFloat(item.totalAmount);
        const paidAmount = parseFloat(item.paidAmount || '0');
        const progress = totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0;

        const getStatusIcon = (status: Purchase['status'], progress: number) => {
            if (status === 'RECEIVED' && progress < 100) return 'checkmark-circle-outline';
            if (status === 'PAID' || progress >= 100) return 'checkmark-done-circle';
            if (progress > 0) return 'ellipsis-horizontal-circle';
            return 'time-outline';
        };

        const formatDateToDDMMYYYY = (dateString: string): string => {
            if (!dateString) return 'N/A';

            try {
                let date: Date;

                if (dateString.includes('/')) {
                    // Already in dd/mm/yyyy format
                    return dateString;
                } else {
                    // Try to parse the date
                    date = new Date(dateString);
                    if (isNaN(date.getTime())) return 'Invalid date';

                    const day = String(date.getDate()).padStart(2, '0');
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const year = date.getFullYear();
                    return `${day}/${month}/${year}`;
                }
            } catch (error) {
                return 'Invalid date';
            }
        };

        const getStatusColor = (status: Purchase['status'], progress: number) => {
            if (status === 'PAID' || progress >= 100) return '#48BB78';
            if (progress > 0) return '#ED8936';
            if (status === 'RECEIVED') return '#4299E1';
            return '#ECC94B';
        };

        return (
            <TouchableOpacity
                style={styles.purchaseCard}
                onPress={() => showPurchaseDetails(item)}
            >
                <View style={styles.purchaseCardHeader}>
                    <View style={styles.purchaseInfo}>
                        <View style={styles.codeAndStatus}>
                            <Text style={styles.purchaseId}>{item.purchaseId}</Text>

                            {/* Show inspection status if available */}
                            {item.inspection ? (
                                <View style={[
                                    styles.inspectionBadge,
                                    item.inspection.condition === 'good' ? styles.goodCondition : styles.damagedCondition
                                ]}>
                                    <Ionicons
                                        name={item.inspection.condition === 'good' ? 'checkmark-circle' : 'warning'}
                                        size={12}
                                        color="#FFF"
                                    />
                                    <Text style={styles.inspectionText}>
                                        {item.inspection.condition === 'good' ? 'Good' : 'Damaged'}
                                    </Text>
                                </View>
                            ) : item.status === 'RECEIVED' ? (
                                // Show received status with inspection pending
                                <View style={[styles.statusBadge, { backgroundColor: '#4299E1' }]}>
                                    <Text style={styles.statusText}>Received</Text>
                                </View>
                            ) : (
                                // Show normal status badge
                                renderStatusBadge(item.status)
                            )}
                        </View>
                        <Text style={styles.dealerName}>{item.dealerName}</Text>
                    </View>

                </View>

                <View style={styles.purchaseDetails}>
                    <View style={styles.detailRow}>
                        <Ionicons name="cube-outline" size={16} color="#718096" />
                        <Text style={styles.itemName}>{item.items.length} item(s) - {formatCurrency(item.totalAmount)}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Ionicons name="calendar-outline" size={16} color="#718096" />
                        <Text style={styles.purchaseDate}>{formatDateToDDMMYYYY(item.purchaseDate)}</Text>
                    </View>

                    {/* Payment Status with Progress */}
                    <View style={styles.detailRow}>
                        <Ionicons name="cash-outline" size={16} color="#718096" />
                        <View style={styles.paymentProgressInfo}>
                            <Text style={[
                                styles.paymentStatus,
                                progress < 100 ? styles.pendingText : styles.paidText
                            ]}>
                                {progress >= 100 ? 'Fully Paid' : `Due: ${formatCurrency(item.dueAmount || item.totalAmount)}`}
                            </Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderDealerItem = ({ item }: { item: Dealer }) => (
        <TouchableOpacity
            style={styles.dealerItem}
            onPress={() => selectDealer(item)}
        >
            <View style={styles.dealerInfo}>
                <Text style={styles.dealerCompanyName}>{item.code} - {item.dealerType === 'company' ? item.companyName : item.contactPerson}</Text>
                <Text style={styles.dealerContact}>{item.contactPerson} - {item.phone}</Text>
                <Text style={styles.dealerEmail}>{item.email}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#718096" />
        </TouchableOpacity>
    );

    const renderPaymentItem = ({ item }: { item: Payment }) => (
        <View style={styles.paymentItem}>
            <View style={styles.paymentHeader}>
                <Text style={styles.paymentAmount}>{formatCurrency(item.amount)}</Text>
                <Text style={styles.paymentMethod}>{item.paymentMethod}</Text>
            </View>
            <Text style={styles.paymentDate}>
                Date: {new Date(item.paymentDate).toLocaleDateString()}
            </Text>
            {item.referenceNumber && (
                <Text style={styles.paymentReference}>Ref: {item.referenceNumber}</Text>
            )}
            {item.remarks && (
                <Text style={styles.paymentRemarks}>Remarks: {item.remarks}</Text>
            )}
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#385998ff" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => router.push('/shopapp/home')} style={styles.backButton}>
                        <Feather name="arrow-left" size={25} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Purchase Management</Text>
                </View>
                <View style={styles.headerCount}>
                    <Text style={styles.headerCountText}>{getFilteredPurchases().length}</Text>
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
                                    {editingPurchase ? 'Update Purchase Order' : 'Create New Purchase Order'}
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

                            {/* Horizontal Tabs */}
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                style={styles.tabContainer}
                                contentContainerStyle={styles.tabContent}
                            >
                                <TouchableOpacity
                                    style={[styles.tab, activeTab === 'dealer' && styles.activeTab]}
                                    onPress={() => setActiveTab('dealer')}
                                >
                                    <Ionicons
                                        name="business"
                                        size={16}
                                        color={activeTab === 'dealer' ? '#385998' : '#718096'}
                                        style={styles.tabIcon}
                                    />
                                    <Text style={[styles.tabText, activeTab === 'dealer' && styles.activeTabText]}>
                                        Dealer
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.tab, activeTab === 'items' && styles.activeTab]}
                                    onPress={() => setActiveTab('items')}
                                >
                                    <Ionicons
                                        name="cube"
                                        size={16}
                                        color={activeTab === 'items' ? '#385998' : '#718096'}
                                        style={styles.tabIcon}
                                    />
                                    <Text style={[styles.tabText, activeTab === 'items' && styles.activeTabText]}>
                                        Items ({items.length})
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.tab, activeTab === 'additional' && styles.activeTab]}
                                    onPress={() => setActiveTab('additional')}
                                >
                                    <Ionicons
                                        name="document-text"
                                        size={16}
                                        color={activeTab === 'additional' ? '#385998' : '#718096'}
                                        style={styles.tabIcon}
                                    />
                                    <Text style={[styles.tabText, activeTab === 'additional' && styles.activeTabText]}>
                                        Remarks
                                    </Text>
                                </TouchableOpacity>
                            </ScrollView>

                            {/* Form Content */}
                            <View style={styles.formContent}>
                                {renderFormContent()}
                            </View>

                            {/* Form Actions */}
                            <View style={styles.formActions}>
                                {activeTab !== 'dealer' && (
                                    <TouchableOpacity
                                        style={styles.backButtonForm}
                                        onPress={() => {
                                            const tabs = ['dealer', 'items', 'additional'];
                                            const currentIndex = tabs.indexOf(activeTab);
                                            if (currentIndex > 0) {
                                                setActiveTab(tabs[currentIndex - 1]);
                                            }
                                        }}
                                    >
                                        <Text style={styles.backButtonText}>Back</Text>
                                    </TouchableOpacity>
                                )}
                                {activeTab !== 'additional' ? (
                                    <TouchableOpacity
                                        style={styles.nextButton}
                                        onPress={() => {
                                            const tabs = ['dealer', 'items', 'additional'];
                                            const currentIndex = tabs.indexOf(activeTab);
                                            if (currentIndex < tabs.length - 1) {
                                                setActiveTab(tabs[currentIndex + 1]);
                                            }
                                        }}
                                    >
                                        <Text style={styles.nextButtonText}>Save & Next</Text>
                                    </TouchableOpacity>
                                ) : (
                                    <TouchableOpacity
                                        style={styles.submitButton}
                                        onPress={handleSubmit}
                                    >
                                        <Text style={styles.submitButtonText}>
                                            {editingPurchase ? 'Update Purchase' : 'Create Purchase'}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ) : (
                        <>
                            {/* Search Bar */}
                            <View style={styles.searchContainer}>
                                <Ionicons name="search" size={20} color="#718096" style={styles.searchIcon} />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search purchases by ID, dealer, items"
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                                {searchQuery.length > 0 && (
                                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                                        <Ionicons name="close-circle" size={20} color="#718096" />
                                    </TouchableOpacity>
                                )}
                            </View>

                            {/* Status Filter */}
                            <View style={styles.filterContainer}>
                                <ScrollView
                                    horizontal
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.filterContent}
                                >
                                    <TouchableOpacity
                                        style={[styles.filterButton, statusFilter === 'ALL' && styles.activeFilter]}
                                        onPress={() => setStatusFilter('ALL')}
                                    >
                                        <Text style={[styles.filterText, statusFilter === 'ALL' && styles.activeFilterText]}>
                                            All
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.filterButton, statusFilter === 'PENDING' && styles.activeFilter]}
                                        onPress={() => setStatusFilter('PENDING')}
                                    >
                                        <Text style={[styles.filterText, statusFilter === 'PENDING' && styles.activeFilterText]}>
                                            Pending
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.filterButton, statusFilter === 'RECEIVED' && styles.activeFilter]}
                                        onPress={() => setStatusFilter('RECEIVED')}
                                    >
                                        <Text style={[styles.filterText, statusFilter === 'RECEIVED' && styles.activeFilterText]}>
                                            Received
                                        </Text>
                                    </TouchableOpacity>

                                </ScrollView>
                            </View>

                            {/* Purchases List */}
                            <View style={[styles.listContainer, styles.inputGroupWithSpacer]}>
                                {getFilteredPurchases().length === 0 ? (
                                    <View style={styles.emptyState}>
                                        <Ionicons name="receipt-outline" size={50} color="#A0AEC0" />
                                        <Text style={styles.emptyText}>No purchases yet</Text>
                                        <Text style={styles.emptySubtext}>Tap the + button to create a new purchase</Text>
                                    </View>
                                ) : (
                                    <FlatList
                                        data={getFilteredPurchases()}
                                        renderItem={renderPurchaseItem}
                                        keyExtractor={item => item.id}
                                        scrollEnabled={false}
                                        contentContainerStyle={styles.listContent}
                                    />
                                )}
                            </View>
                        </>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Purchase Details Modal */}
            <Modal
                visible={isDetailModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsDetailModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Purchase Details</Text>
                            <TouchableOpacity
                                onPress={() => setIsDetailModalVisible(false)}
                            >
                                <Ionicons name="close" size={24} color="#2D3748" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalContent}>
                            {selectedPurchase && (
                                <View style={styles.detailsContainer}>
                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailSectionTitle}>Basic Information</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Purchase ID:</Text>
                                            <Text style={styles.detailValue}>{selectedPurchase.purchaseId}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Status:</Text>
                                            {renderStatusBadge(selectedPurchase.status)}
                                        </View>
                                        {selectedPurchase.receivedDate && (
                                            <View style={styles.detailRow}>
                                                <Text style={styles.detailLabel}>Received Date:</Text>
                                                <Text style={styles.detailValue}>
                                                    {formatDateToDDMMYYYY(selectedPurchase.receivedDate)}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailSectionTitle}>Dealer Information</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Dealer Code:</Text>
                                            <Text style={styles.detailValue}>{selectedPurchase.dealerCode}</Text>
                                        </View>
                                        {selectedPurchase.dealerType === 'company' && (
                                            <View style={styles.detailRow}>
                                                <Text style={styles.detailLabel}>Company Name:</Text>
                                                <Text style={styles.detailValue}>{selectedPurchase.companyName}</Text>
                                            </View>
                                        )}
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Contact Person:</Text>
                                            <Text style={styles.detailValue}>{selectedPurchase.contactPerson}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Phone:</Text>
                                            <Text style={styles.detailValue}>{selectedPurchase.dealerContact}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Address:</Text>
                                            <Text style={styles.detailValue}>{selectedPurchase.dealerAddress}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Email:</Text>
                                            <Text style={styles.detailValue}>{selectedPurchase.dealerEmail}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailSectionTitle}>Items ({selectedPurchase.items.length})</Text>
                                        {selectedPurchase.items.map((item, index) => (
                                            <View key={index} style={styles.itemDetailCard}>
                                                {item.itemTypes && (
                                                    <View style={styles.itemDetailRow}>
                                                        <Text style={styles.itemDetailLabel}>Item Types:</Text>
                                                        <Text style={styles.itemDetailValue}>{item.itemTypes}</Text>
                                                    </View>
                                                )}
                                                <View style={styles.itemDetailRow}>
                                                    <Text style={styles.itemDetailLabel}>Brand:</Text>
                                                    <Text style={styles.itemDetailValue}>{item.brandName}</Text>
                                                </View>
                                                {item.modelNumber && (
                                                    <View style={styles.itemDetailRow}>
                                                        <Text style={styles.itemDetailLabel}>Model:</Text>
                                                        <Text style={styles.itemDetailValue}>{item.modelNumber}</Text>
                                                    </View>
                                                )}
                                                {item.tonUnit && (
                                                    <View style={styles.itemDetailRow}>
                                                        <Text style={styles.itemDetailLabel}>Ton Unit:</Text>
                                                        <Text style={styles.itemDetailValue}>{item.tonUnit} Ton</Text>
                                                    </View>
                                                )}
                                                {item.pipeDimension && (
                                                    <View style={styles.itemDetailRow}>
                                                        <Text style={styles.itemDetailLabel}>Pipe Dimension:</Text>
                                                        <Text style={styles.itemDetailValue}>{item.pipeDimension} feet</Text>
                                                    </View>
                                                )}
                                                <View style={styles.itemDetailRow}>
                                                    <Text style={styles.itemDetailLabel}>Quantity:</Text>
                                                    <Text style={styles.itemDetailValue}>{item.quantity}</Text>
                                                </View>
                                                <View style={styles.itemDetailRow}>
                                                    <Text style={styles.itemDetailLabel}>Unit Price:</Text>
                                                    <Text style={styles.itemDetailValue}>{formatCurrency(item.unitPrice)}</Text>
                                                </View>
                                                <View style={styles.itemDetailRow}>
                                                    <Text style={styles.itemDetailLabel}>Total:</Text>
                                                    <Text style={[styles.itemDetailValue, styles.boldText]}>
                                                        {formatCurrency(item.totalAmount)}
                                                    </Text>
                                                </View>
                                            </View>
                                        ))}
                                        {selectedPurchase.arrivalDate && (
                                            <View style={styles.detailRow}>
                                                <Text style={styles.detailLabel}>Arrival Date:</Text>
                                                <Text style={styles.detailValue}>{selectedPurchase.arrivalDate}</Text>
                                            </View>
                                        )}
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Grand Total:</Text>
                                            <Text style={[styles.detailValue, styles.boldText1]}>
                                                {formatCurrency(selectedPurchase.totalAmount)}
                                            </Text>
                                        </View>
                                    </View>
                                    {selectedPurchase.inspection && (
                                        <View style={styles.detailSection}>
                                            <Text style={styles.detailSectionTitle}>Inspection Details</Text>
                                            <View style={styles.detailRow}>
                                                <Text style={styles.detailLabel}>Inspector:</Text>
                                                <Text style={styles.detailValue}>{selectedPurchase.inspection.inspectionName}</Text>
                                            </View>
                                            <View style={styles.detailRow}>
                                                <Text style={styles.detailLabel}>Condition:</Text>
                                                <View style={[
                                                    styles.inspectionBadge,
                                                    selectedPurchase.inspection.condition === 'good' ? styles.goodCondition : styles.damagedCondition
                                                ]}>
                                                    <Ionicons
                                                        name={selectedPurchase.inspection.condition === 'good' ? 'checkmark-circle' : 'warning'}
                                                        size={14}
                                                        color="#FFF"
                                                    />
                                                    <Text style={styles.inspectionText}>
                                                        {selectedPurchase.inspection.condition === 'good' ? 'Good Condition' : 'Damaged'}
                                                    </Text>
                                                </View>
                                            </View>
                                            {selectedPurchase.inspection.description && (
                                                <View style={styles.detailRow}>
                                                    <Text style={styles.detailLabel}>Description:</Text>
                                                    <Text style={[
                                                        styles.detailValue,
                                                        selectedPurchase.inspection.condition === 'damaged' && styles.damageText
                                                    ]}>
                                                        {selectedPurchase.inspection.description}
                                                    </Text>
                                                </View>
                                            )}
                                            {selectedPurchase.receivedDate && (
                                                <View style={styles.detailRow}>
                                                    <Text style={styles.detailLabel}>Inspected Date:</Text>
                                                    <Text style={styles.detailValue}>
                                                        {formatDateToDDMMYYYY(selectedPurchase.receivedDate)}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    )}
                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailSectionTitle}>Payment Details</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Total Amount:</Text>
                                            <Text style={[styles.detailValue, styles.boldText]}>
                                                {formatCurrency(selectedPurchase.totalAmount)}
                                            </Text>
                                        </View>

                                        {/* Add Paid Amount */}
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Paid Amount:</Text>
                                            <Text style={[styles.detailValue, styles.paidAmountText]}>
                                                {formatCurrency(selectedPurchase.paidAmount ?? 0)}
                                            </Text>
                                        </View>

                                        {/* Show Due Amount only if > 0 */}
                                        {(parseFloat(
                                            selectedPurchase.dueAmount ??
                                            (parseFloat(selectedPurchase.totalAmount) - parseFloat(selectedPurchase.paidAmount))
                                        ) > 0) && (
                                                <View style={styles.detailRow}>
                                                    <Text style={styles.detailLabel}>Due Amount:</Text>
                                                    <Text style={[styles.detailValue, styles.dueAmountText, styles.boldText]}>
                                                        {formatCurrency(
                                                            selectedPurchase.dueAmount ??
                                                            (parseFloat(selectedPurchase.totalAmount) - parseFloat(selectedPurchase.paidAmount))
                                                        )}
                                                    </Text>
                                                </View>
                                            )}

                                        {/* Show Payment Status */}
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Payment Status:</Text>
                                            <View style={[
                                                styles.statusBadge,
                                                {
                                                    backgroundColor: selectedPurchase.status === 'PAID' ? '#48BB78' :
                                                        selectedPurchase.status === 'PARTIAL' ? '#ED8936' :
                                                            selectedPurchase.status === 'PENDING' ? '#ECC94B' : '#48BB78'
                                                }
                                            ]}>
                                                <Text style={styles.statusText}>
                                                    {selectedPurchase.status === 'PAID' ? 'Paid' :
                                                        selectedPurchase.status === 'PARTIAL' ? 'Partial' :
                                                            selectedPurchase.status === 'PENDING' ? 'Pending' : 'Received'}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

                                    {/* Payment History */}
                                    {selectedPurchase.payments && selectedPurchase.payments.length > 0 && (
                                        <View style={styles.detailSection}>
                                            <Text style={styles.detailSectionTitle}>Payment History</Text>
                                            <FlatList
                                                data={selectedPurchase.payments}
                                                renderItem={renderPaymentItem}
                                                keyExtractor={(item) => item.id}
                                                scrollEnabled={false}
                                            />
                                        </View>
                                    )}

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailSectionTitle}>Additional Information</Text>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Remarks:</Text>
                                            <Text style={styles.detailValue}>{selectedPurchase.remarks}</Text>
                                        </View>
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Created At:</Text>
                                            <Text style={styles.detailValue}>
                                                {selectedPurchase.createdAt ? formatToAmPm(selectedPurchase.createdAt) : 'N/A'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            )}

                        </ScrollView>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={[styles.actionButton, styles.editButton]}
                                onPress={() => selectedPurchase && startEditing(selectedPurchase)}
                            >
                                <Feather name="edit" size={20} color="#FFF" />
                                <Text style={styles.actionButtonText}>Update</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.actionButton, styles.deleteButton]}
                                onPress={() => selectedPurchase && handleDeletePurchase(selectedPurchase)}
                            >
                                <Feather name="trash-2" size={20} color="#FFF" />
                                <Text style={styles.actionButtonText}>Delete</Text>
                            </TouchableOpacity>
                            {selectedPurchase && renderStatusActions(selectedPurchase)}
                        </View>
                    </View>
                </View>
            </Modal>

            <Modal
                visible={isInspectionModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsInspectionModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Item Inspection</Text>
                            <TouchableOpacity onPress={() => setIsInspectionModalVisible(false)}>
                                <Ionicons name="close" size={24} color="#2D3748" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalContent}>
                            {selectedPurchaseForInspection && (
                                <View style={styles.inspectionItems}>
                                    <Text style={styles.inputLabel}>Items to Inspect:</Text>
                                    {selectedPurchaseForInspection.items.map((item, index) => (
                                        <View key={index} style={styles.inspectionItem}>
                                            <Text style={styles.inspectionItemText}>
                                                {item.itemTypes} - {item.brandName} {item.modelNumber}
                                            </Text>
                                            <Text style={styles.inspectionItemDetail}>
                                                Qty: {item.quantity} | Total: ₹{parseFloat(item.totalAmount).toLocaleString('en-IN')}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            )}
                            
                            <Text style={styles.inputLabel}>Inspection Name <Text style={{ color: "#D6141D" }}>*</Text></Text>
                            <TextInput
                                style={[styles.input, !inspectionData.inspectionName && styles.inputError]}
                                placeholder="Enter inspection name"
                                value={inspectionData.inspectionName}
                                onChangeText={(text) => setInspectionData(prev => ({ ...prev, inspectionName: text }))}
                            />

                            <Text style={styles.inputLabel}>Item Condition <Text style={{ color: "#D6141D" }}>*</Text></Text>
                            <View style={styles.radioGroup}>
                                <TouchableOpacity
                                    style={[
                                        styles.radioOption,
                                        inspectionData.condition === 'good' && styles.radioOptionSelected
                                    ]}
                                    onPress={() => setInspectionData(prev => ({ ...prev, condition: 'good' }))}
                                >
                                    <Text style={[
                                        styles.radioText,
                                        inspectionData.condition === 'good' && styles.radioTextSelected
                                    ]}>
                                        Good
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.radioOption,
                                        inspectionData.condition === 'damaged' && styles.radioOptionSelected
                                    ]}
                                    onPress={() => setInspectionData(prev => ({ ...prev, condition: 'damaged' }))}
                                >
                                    <Text style={[
                                        styles.radioText,
                                        inspectionData.condition === 'damaged' && styles.radioTextSelected
                                    ]}>
                                        Damaged
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.inputLabel}>Description</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Enter inspection details..."
                                value={inspectionData.description}
                                onChangeText={(text) => setInspectionData(prev => ({ ...prev, description: text }))}
                                multiline
                                numberOfLines={4}
                            />


                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                style={[styles.actionButton, styles.cancelPaymentButton]}
                                onPress={() => {
                                    setIsInspectionModalVisible(false);
                                    setInspectionData({
                                        inspectionName: '',
                                        condition: 'good',
                                        description: ''
                                    });
                                }}
                            >
                                <Text style={styles.actionButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.actionButton,
                                    styles.submitPaymentButton,
                                    !inspectionData.inspectionName && styles.submitButtonDisabled
                                ]}
                                onPress={handleSubmitInspection}
                                disabled={!inspectionData.inspectionName}
                            >
                                <Text style={styles.actionButtonText}>Submit Inspection</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Dealer Selection Modal */}
            <Modal
                visible={showDealerModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowDealerModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Dealer</Text>
                            <TouchableOpacity
                                onPress={() => setShowDealerModal(false)}
                            >
                                <Ionicons name="close" size={24} color="#2D3748" />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={styles.createDealerButton}
                            onPress={() => {
                                setShowDealerModal(false);
                                router.push('/shopapp/dealer?create=new');
                            }}
                        >
                            <Ionicons name="add-circle" size={20} color="#FFF" />
                            <Text style={styles.createDealerButtonText}>Create New Dealer</Text>
                        </TouchableOpacity>

                        {isLoadingDealers ? (
                            <ActivityIndicator size="large" color="#385998" style={styles.loadingIndicator} />
                        ) : (
                            <FlatList
                                data={dealers}
                                renderItem={renderDealerItem}
                                keyExtractor={item => item.id}
                                contentContainerStyle={styles.modalContent1}
                            />
                        )}

                    </View>
                </View>
            </Modal>

            {/* FAB Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={toggleFormVisibility}
            >
                <Feather name={isFormVisible ? 'x' : 'plus'} size={24} color="#FFF" />
            </TouchableOpacity>

            {/* Footer */}
            <View style={footerStyles.bottomBar}>
                <TouchableOpacity
                    style={[footerStyles.bottomButton, footerStyles.bottomButtonActive]}
                    onPress={() => router.push('/shopapp/purchase')}
                >
                    <View style={[footerStyles.bottomButtonIcon, footerStyles.bottomButtonIconActive]}>
                        <MaterialIcons name="shopping-cart" size={25} color="#fff" />
                    </View>
                    <Text style={[footerStyles.bottomButtonText, footerStyles.bottomButtonTextActive]}>Purchase</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={footerStyles.bottomButton}
                    onPress={() => router.push('/shopapp/transaction-history')}
                >
                    <View style={footerStyles.bottomButtonIcon}>
                        <MaterialIcons name="receipt" size={20} color="#385998ff" />
                    </View>
                    <Text style={footerStyles.bottomButtonText}>Transaction</Text>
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
        backgroundColor: '#F7FAFC',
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
    backButton: {
        padding: 5,
        borderRadius: 20,
        backgroundColor: '#385998ff',
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#FFF",
    },
    headerCount: {
        backgroundColor: "rgba(255, 255, 255, 0.2)",
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    headerCountText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#FFF",
    },
    keyboardAvoidingView: {
        flex: 1,
    },
    scrollContainer: {
        flex: 1,
        padding: 16,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#2D3748',
    },
    formContainer: {
        backgroundColor: '#FFF',
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    formHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    formTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2D3748',
    },
    closeButton: {
        padding: 4,
    },
    tabContainer: {
        marginBottom: 16,
    },
    tabContent: {
        paddingHorizontal: 4,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        backgroundColor: '#F7FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    activeTab: {
        backgroundColor: '#EBF4FF',
        borderColor: '#385998',
    },
    tabIcon: {
        marginRight: 4,
    },
    tabText: {
        fontSize: 14,
        color: '#718096',
        fontWeight: '500',
    },
    activeTabText: {
        color: '#385998',
    },
    formContent: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#4A5568',
        marginBottom: 4,
    },
    input: {
        backgroundColor: '#F7FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 6,
        padding: 12,
        fontSize: 16,
        color: '#2D3748',
        marginBottom: 12,
    },
    input1: {
        backgroundColor: '#F3F4F6',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 6,
        padding: 12,
        fontSize: 16,
        color: '#2D3748',
        marginBottom: 12,
    },
    inputError: {
        borderColor: '#E53E3E',
    },
    dealerSelect: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    inputText: {
        color: '#2D3748',
    },
    placeholderText: {
        color: '#A0AEC0',
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    column: {
        flex: 1,
    },
    formActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 15,
    },
    cancelButton: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    cancelButtonText: {
        color: '#4A5568',
        fontWeight: '500',
    },
    submitButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 6,
        backgroundColor: '#385998',
    },
    submitButtonText: {
        color: '#FFF',
        fontSize: 16,
        textAlign: 'center',
        fontWeight: '500',
    },
    listContainer: {
        marginBottom: 16,
    },
    listContent: {
        gap: 14,
        paddingBottom: 12,
    },
    purchaseCard: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    purchaseCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    purchaseInfo: {
        flex: 1,
    },
    codeAndStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    purchaseId: {
        fontSize: 14,
        fontWeight: '600',
        color: '#385998',
        backgroundColor: '#EBF4FF',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '500',
    },
    dealerName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
        marginBottom: 4,
    },
    amountContainer: {
        alignItems: 'flex-end',
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
    },
    purchaseDetails: {
    },
    itemName: {
        fontSize: 14,
        color: '#4A5568',
    },
    itemName1: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
    },
    purchaseDate: {
        fontSize: 14,
        color: '#4A5568',
    },
    paymentStatus: {
        fontSize: 14,
        fontWeight: '500',
    },
    pendingText: {
        color: '#E53E3E',
    },
    paidText: {
        color: '#48BB78',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContainer: {
        backgroundColor: "#FFF",
        borderRadius: 15,
        width: "90%",
        maxHeight: "80%",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },
    modalContent: {
        padding: 20,
    },
    modalContent1: {
        padding: 20,
        paddingTop: 0,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#2D3748",
    },
    detailsContainer: {
    },
    detailSection: {
        marginBottom: 20,
    },
    detailSectionTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#2D3748",
        marginBottom: 15,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 8,
    },
    detailLabel: {
        fontSize: 14,
        fontWeight: "500",
        color: "#4A5568",
        flex: 1,
    },
    detailValue: {
        fontSize: 14,
        color: "#2D3748",
        flex: 1,
        textAlign: "right",
    },
    boldText: {
        fontWeight: '600',
    },
    dueAmountText: {
        color: '#E53E3E',
        fontWeight: '600',
    },
    paidAmountText: {
        color: '#48BB78',
        fontWeight: '600',
    },
    inputGroupWithSpacer: {
        marginBottom: 120,
    },
    modalActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 15,
        gap: 3,
        marginBottom: 10,
        marginHorizontal: 5,
        flexWrap: 'wrap',
    },
    actionButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: 12,
        borderRadius: 10,
        flex: 1,
        minWidth: '45%',
        marginHorizontal: 4,
        marginBottom: 7,
    },
    actionButtonText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "600",
    },
    deleteButton: {
        backgroundColor: "#E53E3E",
    },
    editButton: {
        backgroundColor: "#385998",
    },
    receivedButton: {
        backgroundColor: "#4299E1",
    },
    paymentButton: {
        backgroundColor: "#48BB78",
    },
    createBillButton: {
        backgroundColor: "#ED8936",
    },
    cancelPaymentButton: {
        backgroundColor: "#718096",
    },
    submitPaymentButton: {
        backgroundColor: "#385998",
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    errorText: {
        color: "#E53E3E",
        fontSize: 12,
        marginTop: 4,
        marginBottom: 8,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
        backgroundColor: '#FFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#4A5568',
        marginTop: 16,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: 14,
        color: '#718096',
        marginTop: 8,
        textAlign: 'center',
    },
    fab: {
        position: "absolute",
        right: 20,
        bottom: 150,
        backgroundColor: "#385998ff",
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#385998ff",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    dealerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    dealerInfo: {
        flex: 1,
    },
    dealerCompanyName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
        marginBottom: 4,
    },
    dealerContact: {
        fontSize: 14,
        color: '#718096',
    },
    dealerEmail: {
        fontSize: 12,
        color: '#718096',
        marginTop: 2,
    },
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 12,
        gap: 8,
    },
    quickActionButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: '#F7FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    createDealerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#385998',
        padding: 12,
        margin: 16,
        borderRadius: 8,
        gap: 8,
    },
    createDealerButtonText: {
        color: '#FFF',
        fontWeight: '600',
    },
    loadingIndicator: {
        padding: 20,
    },
    checkboxGroup: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 16,
        gap: 20,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    checkboxLabel: {
        marginLeft: 8,
        fontSize: 16,
        color: '#4A5568',
    },
    radioGroup: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 16,
        gap: 8,
    },
    radioOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        backgroundColor: '#F7FAFC',
    },
    radioOptionSelected: {
        backgroundColor: '#EBF4FF',
        borderColor: '#385998',
    },
    radioText: {
        color: '#718096',
        fontWeight: '500',
    },
    radioTextSelected: {
        color: '#385998',
    },
    radioCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#385998',
        marginRight: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#385998',
    },
    radioLabel: {
        fontSize: 14,
        color: '#2D3748',
    },
    amountSummary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
        marginBottom: 12,
    },
    amountSummary1: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
        marginBottom: 18,
    },
    summaryLabel: {
        fontSize: 16,
        fontWeight: '500',
        color: '#4A5568',
    },
    summaryValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
    },
    addItemButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#385998',
        padding: 12,
        borderRadius: 6,
        marginBottom: 16,
        gap: 8,
    },
    addItemButtonText: {
        color: '#FFF',
        fontWeight: '600',
    },
    itemsList: {
    },
    itemsListTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
        marginBottom: 12,
    },
    itemCard: {
        backgroundColor: '#F7FAFC',
        borderRadius: 6,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    itemCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    itemActions: {
        flexDirection: 'row',
        gap: 12,
    },
    itemDetails: {
        fontSize: 14,
        color: '#718096',
    },
    itemDetailCard: {
        backgroundColor: '#F7FAFC',
        borderRadius: 6,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    itemDetailName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
        marginBottom: 8,
    },
    itemDetailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    itemDetailLabel: {
        fontSize: 14,
        color: '#4A5568',
        flex: 1,
    },
    itemDetailValue: {
        fontSize: 14,
        color: '#2D3748',
        flex: 1,
        textAlign: 'right',
    },
    dateInputContainer: {
    },
    dateInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateInput: {
        flex: 1,
        marginRight: 8,
    },
    clearDateButton: {
        marginBottom: 10,
        padding: 8,
    },
    filterContainer: {
        marginBottom: 16,
    },
    filterContent: {
        paddingHorizontal: 8,
        gap: 8,
    },
    filterButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F7FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    activeFilter: {
        backgroundColor: '#EBF4FF',
        borderColor: '#385998',
    },
    filterText: {
        fontSize: 14,
        color: '#718096',
        fontWeight: '500',
    },
    activeFilterText: {
        color: '#385998',
    },
    textInput: {
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#FFF',
        marginBottom: 12,
    },
    modalFooter: {
        flexDirection: "row",
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: "#E2E8F0",
        gap: 12,
    },
    paymentItem: {
        backgroundColor: '#F7FAFC',
        padding: 12,
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    paymentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    paymentAmount: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
    },
    paymentMethod: {
        fontSize: 12,
        color: '#718096',
        backgroundColor: '#EDF2F7',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    paymentDate: {
        fontSize: 12,
        color: '#718096',
        marginBottom: 2,
    },
    paymentReference: {
        fontSize: 12,
        color: '#718096',
        marginBottom: 2,
    },
    paymentRemarks: {
        fontSize: 12,
        color: '#718096',
        fontStyle: 'italic',
    },
    progressContainer: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    progressStatus: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginLeft: -8,
        marginTop: -8,
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 2,
    },
    paymentProgressInfo: {
        flex: 1,
    },
    dueAmount: {
        fontSize: 12,
        color: '#E53E3E',
        marginTop: 2,
    },
    linearProgressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    linearProgressBackground: {
        flex: 1,
        height: 6,
        backgroundColor: '#E2E8F0',
        borderRadius: 3,
        overflow: 'hidden',
        marginRight: 8,
    },
    linearProgressFill: {
        height: '100%',
        borderRadius: 3,
        backgroundColor: '#385998',
    },
    progressText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#4A5568',
        minWidth: 30,
    },
    itemMainInfo: {
        flex: 1,
        marginRight: 10,
    },
    itemBrandModel: {
        fontSize: 14,
        color: '#4A5568',
        marginTop: 2,
    },
    itemDetailsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 8,
        gap: 8,
    },
    itemDetail: {
        fontSize: 12,
        color: '#718096',
        backgroundColor: '#EDF2F7',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    detailLabel1: {
        fontWeight: '500',
        color: '#4A5568',
    },
    inputLabel1: {
        fontSize: 14,
        fontWeight: '500',
        color: '#4A5568',
        marginBottom: 10,
    },
    inputLabel2: {
        fontSize: 14,
        fontWeight: '500',
        color: '#4A5568',
        marginTop: 4,
        marginBottom: 4,
    },
    nextButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 6,
        backgroundColor: '#385998',
    },
    nextButtonText: {
        color: '#FFF',
        fontSize: 16,
        textAlign: 'center',
        fontWeight: '500',
    },
    backButtonForm: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    backButtonText: {
        color: '#4A5568',
        fontWeight: '500',
    },
    boldText1: {
        fontWeight: '700',
        fontSize: 18,
    },
    inspectionItems: {
        marginBottom: 12,
        padding: 12,
        backgroundColor: '#F7FAFC',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    inspectionItem: {
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    inspectionItemText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#2D3748',
        marginBottom: 4,
    },
    inspectionItemDetail: {
        fontSize: 12,
        color: '#718096',
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    inspectionBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    goodCondition: {
        backgroundColor: '#48BB78',
    },
    damagedCondition: {
        backgroundColor: '#E53E3E',
    },
    inspectionText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: '500',
    },
    damageDescription: {
        fontSize: 12,
        color: '#2D3748',
        flex: 1,
        fontStyle: 'italic',
    },
    damageText: {
        color: '#E53E3E',
        fontStyle: 'italic',
    },
    inspectionButton: {
        backgroundColor: "#8B5CF6", // Purple color for inspection
    },
    pendingInspection: {
        backgroundColor: "#ED8936", // Orange for pending inspection
    },
});