import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {launchImageLibrary, ImagePickerResponse} from 'react-native-image-picker';
import {databaseService} from '../database/database';
import {authService} from '../services/authService';
import {Transaction} from '../types';

interface AddTransactionScreenProps {
  navigation: any;
  route: any;
}

const AddTransactionScreen: React.FC<AddTransactionScreenProps> = ({
  navigation,
  route,
}) => {
  const transactionId = route?.params?.transactionId;
  const isEdit = !!transactionId;

  const [tanggal2220026, setTanggal2220026] = useState<string>('');
  const [uang2220026, setUang2220026] = useState<string>('');
  const [keterangan2220026, setKeterangan2220026] = useState<string>('');
  const [gambar2220026, setGambar2220026] = useState<string | null>(null);
  const [status2220026, setStatus2220026] = useState<'masuk' | 'keluar'>(
    'masuk'
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadTransaction();
    } else {
      // Set default date to today
      const today = new Date().toISOString().split('T')[0];
      setTanggal2220026(today);
    }
  }, [isEdit, transactionId]);

  const loadTransaction = async () => {
    try {
      const userId = await authService.getCurrentUserId();
      if (!userId) {
        Alert.alert('Error', 'User tidak ditemukan');
        return;
      }

      const transaction = await databaseService.getTransactionById(
        transactionId,
        userId
      );
      if (transaction) {
        setTanggal2220026(transaction.tanggal2220026);
        setUang2220026(transaction.uang2220026.toString());
        setKeterangan2220026(transaction.keterangan2220026);
        setGambar2220026(transaction.gambar2220026);
        setStatus2220026(transaction.status2220026);
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal memuat data transaksi');
    }
  };

  const handleImagePicker = () => {
    const options = {
      mediaType: 'photo' as const,
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel) {
        return;
      }
      if (response.errorCode) {
        Alert.alert('Error', 'Gagal memilih gambar');
        return;
      }
      if (response.assets && response.assets[0]) {
        setGambar2220026(response.assets[0].uri || null);
      }
    });
  };

  const handleSave = async () => {
    if (!tanggal2220026 || !uang2220026 || !keterangan2220026) {
      Alert.alert('Error', 'Harap lengkapi semua field');
      return;
    }

    const amount = parseFloat(uang2220026);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Jumlah uang harus lebih dari 0');
      return;
    }

    setLoading(true);
    try {
      const userId = await authService.getCurrentUserId();
      if (!userId) {
        Alert.alert('Error', 'User tidak ditemukan');
        setLoading(false);
        return;
      }

      const transactionData = {
        tanggal2220026,
        uang2220026: amount,
        keterangan2220026,
        gambar2220026,
        status2220026,
      };

      if (isEdit) {
        await databaseService.updateTransaction(transactionId, userId, transactionData);
        Alert.alert('Sukses', 'Transaksi berhasil diupdate', [
          {text: 'OK', onPress: () => navigation.goBack()},
        ]);
      } else {
        await databaseService.addTransaction({
          ...transactionData,
          user_id2220026: userId,
        });
        Alert.alert('Sukses', 'Transaksi berhasil ditambahkan', [
          {text: 'OK', onPress: () => navigation.goBack()},
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan transaksi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEdit ? 'Edit Transaksi' : 'Tambah Transaksi'}
        </Text>
        <View style={{width: 24}} />
      </View>

      <View style={styles.form}>
        <View style={styles.statusContainer}>
          <TouchableOpacity
            style={[
              styles.statusButton,
              status2220026 === 'masuk' && styles.statusButtonActive,
            ]}
            onPress={() => setStatus2220026('masuk')}>
            <Icon
              name="arrow-downward"
              size={20}
              color={status2220026 === 'masuk' ? '#fff' : '#4CAF50'}
            />
            <Text
              style={[
                styles.statusButtonText,
                status2220026 === 'masuk' && styles.statusButtonTextActive,
              ]}>
              Pemasukan
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.statusButton,
              status2220026 === 'keluar' && styles.statusButtonActive,
            ]}
            onPress={() => setStatus2220026('keluar')}>
            <Icon
              name="arrow-upward"
              size={20}
              color={status2220026 === 'keluar' ? '#fff' : '#F44336'}
            />
            <Text
              style={[
                styles.statusButtonText,
                status2220026 === 'keluar' && styles.statusButtonTextActive,
              ]}>
              Pengeluaran
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tanggal</Text>
          <TextInput
            style={styles.input}
            value={tanggal2220026}
            onChangeText={setTanggal2220026}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Jumlah Uang</Text>
          <TextInput
            style={styles.input}
            value={uang2220026}
            onChangeText={setUang2220026}
            placeholder="0"
            keyboardType="numeric"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Keterangan</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={keterangan2220026}
            onChangeText={setKeterangan2220026}
            placeholder="Masukkan keterangan"
            multiline
            numberOfLines={4}
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Gambar</Text>
          {gambar2220026 && (
            <Image source={{uri: gambar2220026}} style={styles.imagePreview} />
          )}
          <TouchableOpacity
            style={styles.imageButton}
            onPress={handleImagePicker}>
            <Icon
              name={gambar2220026 ? 'edit' : 'add-photo-alternate'}
              size={24}
              color="#2196F3"
            />
            <Text style={styles.imageButtonText}>
              {gambar2220026 ? 'Ganti Gambar' : 'Pilih Gambar'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={loading}>
          <Text style={styles.saveButtonText}>
            {loading ? 'Menyimpan...' : isEdit ? 'Update' : 'Simpan'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 16,
    paddingTop: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  form: {
    padding: 16,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    gap: 8,
  },
  statusButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  statusButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  statusButtonTextActive: {
    color: '#fff',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
    resizeMode: 'cover',
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderStyle: 'dashed',
    gap: 8,
  },
  imageButtonText: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default AddTransactionScreen;

