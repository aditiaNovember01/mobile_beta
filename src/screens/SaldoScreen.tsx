import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {databaseService} from '../database/database';
import {authService} from '../services/authService';

interface SaldoScreenProps {
  navigation: any;
}

const SaldoScreen: React.FC<SaldoScreenProps> = ({navigation}) => {
  const [balanceDetails, setBalanceDetails] = useState({
    totalMasuk: 0,
    totalKeluar: 0,
    saldo: 0,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const userId = await authService.getCurrentUserId();
      if (!userId) {
        Alert.alert('Error', 'User tidak ditemukan. Silakan login ulang.');
        return;
      }

      await databaseService.initDB();
      const details = await databaseService.getBalanceDetails(userId);
      setBalanceDetails(details);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Gagal memuat data saldo');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });

    return unsubscribe;
  }, [navigation, loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Saldo</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Memuat...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saldo</Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <View style={styles.saldoCard}>
          <View style={styles.saldoIconContainer}>
            <Icon name="account-balance-wallet" size={64} color="#2196F3" />
          </View>
          <Text style={styles.saldoLabel}>Saldo Anda</Text>
          <Text
            style={[
              styles.saldoAmount,
              {color: balanceDetails.saldo >= 0 ? '#4CAF50' : '#F44336'},
            ]}>
            {formatCurrency(balanceDetails.saldo)}
          </Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, {backgroundColor: '#E8F5E9'}]}>
              <Icon name="arrow-downward" size={32} color="#4CAF50" />
            </View>
            <Text style={styles.statLabel}>Total Pemasukan</Text>
            <Text style={[styles.statAmount, {color: '#4CAF50'}]}>
              {formatCurrency(balanceDetails.totalMasuk)}
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, {backgroundColor: '#FFEBEE'}]}>
              <Icon name="arrow-upward" size={32} color="#F44336" />
            </View>
            <Text style={styles.statLabel}>Total Pengeluaran</Text>
            <Text style={[styles.statAmount, {color: '#F44336'}]}>
              {formatCurrency(balanceDetails.totalKeluar)}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Icon name="info" size={20} color="#2196F3" />
            <Text style={styles.infoText}>
              Saldo = Total Pemasukan - Total Pengeluaran
            </Text>
          </View>
        </View>

        {balanceDetails.totalMasuk === 0 && balanceDetails.totalKeluar === 0 && (
          <View style={styles.emptyContainer}>
            <Icon name="account-balance-wallet" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Belum ada transaksi</Text>
            <Text style={styles.emptySubtext}>
              Mulai tambahkan transaksi untuk melihat saldo
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  saldoCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  saldoIconContainer: {
    marginBottom: 16,
  },
  saldoLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  saldoAmount: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  statAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1976D2',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
});

export default SaldoScreen;

