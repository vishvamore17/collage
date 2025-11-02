// app/transaction-history.tsx
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    SafeAreaView,
    FlatList,
    TouchableOpacity,
    Alert,
    StyleSheet,
    Platform,
    StatusBar,
    ActivityIndicator
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons,MaterialIcons, Feather } from '@expo/vector-icons';
import { purchaseApi } from '../services/purchaseapi';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { footerStyles } from '../../constants/footer';

// Define a more comprehensive Payment type
type Payment = {
    id: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    referenceNumber: string;
    remarks: string;
    createdAt: string;
    // Additional fields for all payments
    purchaseId?: string;
    billNumber?: string;
    dealerName?: string;
    customerName?: string;
    status?: string;
};

export default function TransactionHistoryPage() {
    const params = useLocalSearchParams();
    const [payments, setPayments] = useState<Payment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const insets = useSafeAreaInsets();
    const billId = params.billId as string;

    useEffect(() => {
        if (billId) {
            // Fetch payments for specific bill
            fetchPaymentsByBill(billId);
        } else {
            // Fetch all payments
            fetchAllPayments();
        }
    }, [billId]);

    // Fetch payments for a specific bill// Fetch payments for a specific bill
    const fetchPaymentsByBill = async (billId: string) => {
        try {
            setIsLoading(true);
            const purchaseData = await purchaseApi.getPurchaseById(billId);

            // Get payments from purchase data and include dealer/customer info
            const billPayments: Payment[] = (purchaseData.payments || []).map(payment => ({
                ...payment,
                dealerName: purchaseData.dealerName, // Add dealer name from purchase data
                purchaseId: purchaseData.id // Add purchase ID for reference
            }));

            setPayments(billPayments);

        } catch (error) {
            console.error('Error fetching bill payments:', error);
            Alert.alert('Error', 'Failed to load payment history for this bill');
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    // Fetch ALL payments from the system
    const fetchAllPayments = async () => {
        try {
            setIsLoading(true);

            // You'll need to create this API method
            const allPayments = await purchaseApi.getAllPayments();

            // If API doesn't exist yet, you can simulate it by fetching all purchases and combining payments
            // const allPurchases = await purchaseApi.getAllPurchases();
            // const allPayments = allPurchases.flatMap(purchase => 
            //     (purchase.payments || []).map(payment => ({
            //         ...payment,
            //         purchaseId: purchase.id,
            //         billNumber: purchase.purchaseId,
            //         dealerName: purchase.dealerName
            //     }))
            // );

            setPayments(allPayments);

        } catch (error) {
            console.error('Error fetching all payments:', error);
            Alert.alert('Error', 'Failed to load payment history');
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        if (billId) {
            fetchPaymentsByBill(billId);
        } else {
            fetchAllPayments();
        }
    };

    const formatCurrency = (amount: number) => {
        return `₹${amount.toLocaleString('en-IN')}`;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getPaymentMethodIcon = (method: string) => {
        switch (method.toLowerCase()) {
            case 'cash':
                return '💵';
            case 'card':
                return '💳';
            case 'upi':
                return '📱';
            case 'bank_transfer':
                return '🏦';
            case 'cheque':
                return '📄';
            default:
                return '💰';
        }
    };

    const getPaymentMethodColor = (method: string) => {
        switch (method.toLowerCase()) {
            case 'cash':
                return '#48BB78';
            case 'card':
                return '#4299E1';
            case 'upi':
                return '#9F7AEA';
            case 'bank_transfer':
                return '#ED8936';
            case 'cheque':
                return '#38B2AC';
            default:
                return '#718096';
        }
    };

    const getTotalPaymentsAmount = () => {
        return payments.reduce((total, payment) => total + payment.amount, 0);
    };

    const handleAddPayment = () => {
        router.back();
    };

    const renderPaymentItem = ({ item, index }: { item: Payment; index: number }) => (
        <View style={styles.paymentCard}>
            <View style={styles.paymentHeader}>
                <View style={styles.paymentInfo}>
                    {/* Dealer/Customer Name */}
                    <Text style={styles.dealerName}>
                        {item.dealerName || item.customerName || 'Unknown Dealer'}
                    </Text>

                    {/* Payment Details Row */}
                    <View style={styles.paymentDetailsRow}>
                        <View style={styles.paymentMeta}>
                            <Text style={styles.paymentDate}>
                                {formatDate(item.paymentDate)}
                            </Text>
                        </View>
                    </View>

                    {/* Reference Number if available */}
                    {item.referenceNumber && (
                        <Text style={styles.referenceNumber}>
                            Ref: {item.referenceNumber}
                        </Text>
                    )}
                </View>

                {/* Amount */}
                <View style={styles.amountSection}>
                    <Text style={styles.paymentAmount}>
                        {formatCurrency(item.amount)}
                    </Text>
                </View>
            </View>

            {/* Remarks if available */}
            {item.remarks && (
                <View style={styles.remarksSection}>
                    <Text style={styles.remarksLabel}>Remarks: </Text>
                    <Text style={styles.remarksText}>{item.remarks}</Text>
                </View>
            )}
        </View>
    );

    const renderHeader = () => (
        <View style={styles.headerSection}>


            <View style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>Total Transactions</Text>
                        <Text style={styles.summaryValue}>{payments.length}</Text>
                    </View>

                    <View style={styles.summaryDivider} />

                    <View style={styles.summaryItem}>
                        <Text style={styles.summaryLabel}>Total Amount</Text>
                        <Text style={[styles.summaryValue, styles.totalAmount]}>
                            {formatCurrency(getTotalPaymentsAmount())}
                        </Text>
                    </View>
                </View>

            </View>

            <View style={styles.paymentsHeader}>
                <Text style={styles.paymentsTitle}>
                    Recent Transactions
                </Text>
                <Text style={styles.paymentsCount}>
                    {payments.length} {payments.length === 1 ? 'payment' : 'payments'}
                </Text>
            </View>
        </View>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={80} color="#E2E8F0" />
            <Text style={styles.emptyStateTitle}>No Payments Found</Text>
            <Text style={styles.emptyStateText}>
                {billId
                    ? 'No payment transactions have been recorded for this bill yet.'
                    : 'No payment transactions found in the system.'
                }
            </Text>
            {billId && (
                <TouchableOpacity
                    style={styles.addPaymentButton}
                    onPress={handleAddPayment}
                >
                    <Ionicons name="add-circle-outline" size={20} color="#FFF" />
                    <Text style={styles.addPaymentButtonText}>Add First Payment</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#385998" />
                <Text style={styles.loadingText}>
                    {billId ? 'Loading payment history...' : 'Loading transactions...'}
                </Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.appHeader}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.backButton}
                    >
                        <Feather name="arrow-left" size={24} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>
                        {billId ? 'Payment History' : 'Transactions History'}
                    </Text>
                </View>
            </View>

            <FlatList
                data={payments}
                renderItem={renderPaymentItem}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmptyState}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshing={refreshing}
                onRefresh={onRefresh}
            />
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
                    style={[footerStyles.bottomButton, footerStyles.bottomButtonActive]}
                    onPress={() => router.push('/shopapp/transaction-history')}
                >
                    <View style={[footerStyles.bottomButtonIcon, footerStyles.bottomButtonIconActive]}>
                        <MaterialIcons name="receipt" size={25} color="#FFF" />
                    </View>
                    <Text style={[footerStyles.bottomButtonText, footerStyles.bottomButtonTextActive]}>History</Text>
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
        backgroundColor: '#F8FAFC',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#64748B',
        fontWeight: '500',
    },
    appHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 40,
        paddingBottom: 20,
        backgroundColor: '#385998',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButton: {
        padding: 5,
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#FFF',
    },
    downloadButton: {
        padding: 8,
    },
    listContent: {
        padding: 16,
        paddingBottom: 20,
    },
    headerSection: {
        marginBottom: 16,
    },
    pageTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 20,
        textAlign: 'center',
    },
    summaryCard: {
        backgroundColor: '#FFF',
        padding: 20,
        borderRadius: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    summaryItem: {
        alignItems: 'center',
        flex: 1,
    },
    summaryDivider: {
        width: 1,
        height: 40,
        backgroundColor: '#E2E8F0',
    },
    summaryLabel: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1E293B',
    },
    totalAmount: {
        color: '#059669',
        fontSize: 20,
    },
    paymentsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingHorizontal: 4,
    },
    paymentsTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1E293B',
    },
    paymentsCount: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    paymentCard: {
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    paymentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    paymentInfo: {
        flex: 1,
        marginRight: 12,
    },
    dealerName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 6,
    },
    paymentDetailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    paymentMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    paymentDate: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '500',
    },
    billNumber: {
        fontSize: 13,
        color: '#3B82F6',
        fontWeight: '500',
        marginLeft: 4,
    },
    referenceNumber: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '400',
        marginTop: 2,
    },
    amountSection: {
        alignItems: 'flex-end',
    },
    paymentAmount: {
        fontSize: 18,
        fontWeight: '700',
        color: '#059669',
    },
    methodBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        marginLeft: 8,
    },
    methodText: {
        fontSize: 11,
        fontWeight: '600',
    },
    remarksSection: {
        flexDirection: 'row',
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    remarksLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    remarksText: {
        fontSize: 12,
        color: '#475569',
        fontWeight: '400',
        flex: 1,
        fontStyle: 'italic',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 80,
        paddingHorizontal: 20,
    },
    emptyStateTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#475569',
        marginTop: 16,
        marginBottom: 8,
    },
    emptyStateText: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 24,
    },
    addPaymentButton: {
        backgroundColor: '#385998',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
        marginTop: 8,
    },
    addPaymentButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
});