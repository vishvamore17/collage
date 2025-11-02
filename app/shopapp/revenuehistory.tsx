import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
    SafeAreaView,
    Platform,
    StatusBar
} from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { styles } from '../../constants/shopapp/revenuehistory.styles';

const API_BASE_URL = `http://192.168.1.3:3000`;

interface MonthlyRevenue {
    month: string;
    year: number;
    total: number;
}

export default function RevenueHistoryPage() {
    const [monthlyRevenues, setMonthlyRevenues] = useState<MonthlyRevenue[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const insets = useSafeAreaInsets();

    const fetchMonthlyRevenueHistory = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const currentYear = new Date().getFullYear();
            const years = [currentYear, currentYear - 1, currentYear - 2]; 

            const allRevenues: MonthlyRevenue[] = [];

            for (const year of years) {
                const response = await fetch(`${API_BASE_URL}/sell/monthly-revenue?year=${year}`);

                if (!response.ok) {
                    throw new Error(`Failed to fetch data for ${year}`);
                }

                const data = await response.json();

                if (data.success && Array.isArray(data.monthlyTotals)) {
                    const yearRevenues = data.monthlyTotals
                        .filter((revenue: MonthlyRevenue) => revenue.total > 0)
                        .map((revenue: MonthlyRevenue) => ({
                            ...revenue,
                            year: year
                        }));

                    allRevenues.push(...yearRevenues);
                }
            }

            const sortedRevenues = allRevenues.sort((a, b) => {
                if (a.year !== b.year) return b.year - a.year;
                return getMonthNumber(b.month) - getMonthNumber(a.month);
            });

            setMonthlyRevenues(sortedRevenues);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch revenue history';
            console.error('Error fetching revenue history:', errorMessage);
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const getMonthNumber = (monthName: string): number => {
        const months: { [key: string]: number } = {
            'January': 1, 'February': 2, 'March': 3, 'April': 4, 'May': 5, 'June': 6,
            'July': 7, 'August': 8, 'September': 9, 'October': 10, 'November': 11, 'December': 12
        };
        return months[monthName] || 0;
    };

    const formatCurrency = (amount: number): string => {
        return `₹${amount.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    const getTotalRevenue = (): number => {
        return monthlyRevenues.reduce((total, revenue) => total + revenue.total, 0);
    };

    useEffect(() => {
        fetchMonthlyRevenueHistory();
    }, []);

    const handleRetry = () => {
        fetchMonthlyRevenueHistory();
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#385998ff" />
                <Text style={styles.loadingText}>Loading revenue history...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Feather name="arrow-left" size={25} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Monthly Revenue History</Text>
                </View>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 20 }]}
            >
                {error ? (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>Error: {error}</Text>
                        <TouchableOpacity onPress={handleRetry} style={styles.retryButton}>
                            <Text style={styles.retryButtonText}>Retry</Text>
                        </TouchableOpacity>
                    </View>
                ) : monthlyRevenues.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Feather name="trending-up" size={50} color="#A0AEC0" />
                        <Text style={styles.emptyTitle}>No Revenue History</Text>
                        <Text style={styles.emptyText}>No revenue data available for the past 3 years</Text>
                        <Text style={styles.emptySubtext}>Create some sell bills to see revenue history</Text>
                    </View>
                ) : (
                    <>
                        <View style={styles.summaryCard}>
                            <Text style={styles.summaryTitle}>Total Revenue</Text>
                            <Text style={styles.summaryAmount}>{formatCurrency(getTotalRevenue())}</Text>
                            <Text style={styles.summarySubtitle}>
                                {monthlyRevenues.length} month{monthlyRevenues.length !== 1 ? 's' : ''} of data
                            </Text>
                        </View>

                        <View style={styles.revenueList}>
                            <Text style={styles.sectionTitle}>Monthly Breakdown</Text>

                            {monthlyRevenues.map((revenue, index) => (
                                <View key={`${revenue.month}-${revenue.year}`} style={styles.revenueCard}>
                                    <View style={styles.revenueInfo}>
                                        <View style={styles.monthYearContainer}>
                                            <Text style={styles.revenueMonth}>{revenue.month}</Text>
                                            <Text style={styles.revenueYear}>{revenue.year}</Text>
                                        </View>
                                        <Text style={styles.revenueAmount}>
                                            {formatCurrency(revenue.total)}
                                        </Text>
                                    </View>

                                    <View style={styles.progressBarContainer}>
                                        <View
                                            style={[
                                                styles.progressBar,
                                                {
                                                    width: `${Math.min((revenue.total / getTotalRevenue()) * 100, 100)}%`
                                                }
                                            ]}
                                        />
                                    </View>
                                </View>
                            ))}
                        </View>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}