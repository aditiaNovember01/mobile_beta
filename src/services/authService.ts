import AsyncStorage from '@react-native-async-storage/async-storage';
import {databaseService} from '../database/database';

const AUTH_TOKEN_KEY = '@auth_token';
const USER_ID_KEY = '@user_id';

export class AuthService {
  async login(username: string, password: string): Promise<{success: boolean; user?: any; error?: string}> {
    try {
      await databaseService.initDB();
      const user = await databaseService.getUserByUsername(username);

      if (!user) {
        return {success: false, error: 'Username tidak ditemukan'};
      }

      if (user.password2220026 !== password) {
        return {success: false, error: 'Password salah'};
      }

      // Save auth token and user id
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, 'authenticated');
      await AsyncStorage.setItem(USER_ID_KEY, user.id2220026.toString());

      // Return user without password
      const {password2220026, ...userWithoutPassword} = user;
      return {success: true, user: userWithoutPassword};
    } catch (error) {
      console.error('Login error:', error);
      return {success: false, error: 'Terjadi kesalahan saat login'};
    }
  }

  async register(userData: {
    username: string;
    email: string;
    password: string;
    nama: string;
  }): Promise<{success: boolean; user?: any; error?: string}> {
    try {
      await databaseService.initDB();

      // Check if username already exists
      const existingUser = await databaseService.getUserByUsername(userData.username);
      if (existingUser) {
        return {success: false, error: 'Username sudah digunakan'};
      }

      // Check if email already exists
      const existingEmail = await databaseService.getUserByEmail(userData.email);
      if (existingEmail) {
        return {success: false, error: 'Email sudah digunakan'};
      }

      // Register user
      const userId = await databaseService.registerUser({
        username2220026: userData.username,
        email2220026: userData.email,
        password2220026: userData.password,
        nama2220026: userData.nama,
      });

      // Get user data
      const user = await databaseService.getUserById(userId);

      // Save auth token and user id
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, 'authenticated');
      await AsyncStorage.setItem(USER_ID_KEY, userId.toString());

      return {success: true, user};
    } catch (error) {
      console.error('Register error:', error);
      return {success: false, error: 'Terjadi kesalahan saat registrasi'};
    }
  }

  async logout(): Promise<void> {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    await AsyncStorage.removeItem(USER_ID_KEY);
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    return token === 'authenticated';
  }

  async getCurrentUserId(): Promise<number | null> {
    const userId = await AsyncStorage.getItem(USER_ID_KEY);
    return userId ? parseInt(userId, 10) : null;
  }

  async getCurrentUser(): Promise<any | null> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        return null;
      }

      await databaseService.initDB();
      return await databaseService.getUserById(userId);
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }
}

export const authService = new AuthService();

