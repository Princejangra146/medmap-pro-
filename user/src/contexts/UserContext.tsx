import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '@/services/api';
import { toast } from '@/hooks/use-toast';

interface UserData {
  _id?: string;
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
  bloodType?: string;
  allergies?: string;
  medications?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  medicalConditions?: string;
  insuranceProvider?: string;
  policyNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  location?: {
    type: string;
    coordinates: [number, number];
  };
  isActive?: boolean;
  isVerified?: boolean;
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface UserContextType {
  user: UserData | null;
  isLoggedIn: boolean;
  isFirstTime: boolean;
  isLoading: boolean;
  login: (userData: UserData, token: string) => void;
  logout: () => void;
  updateUser: (userData: Partial<UserData>) => void;
  setFirstTime: (value: boolean) => void;
  loginWithCredentials: (email: string, password: string) => Promise<boolean>;
  registerUser: (userData: { firstName: string; lastName: string; email: string; password: string }) => Promise<boolean>;
  completeUserProfile: (profileData: any) => Promise<boolean>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = apiService.getToken();
        if (token) {
          const response = await apiService.verifyToken(token);
          if (response.data?.user) {
            setUser(response.data.user);
            setIsFirstTime(false);
          } else {
            apiService.clearToken();
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        apiService.clearToken();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = (userData: UserData, token: string) => {
    setUser(userData);
    apiService.setToken(token);
    localStorage.setItem('medmap_first_time', 'false');
    setIsFirstTime(false);
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      apiService.clearToken();
    }
  };

  const updateUser = (userData: Partial<UserData>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
    }
  };

  const setFirstTime = (value: boolean) => {
    setIsFirstTime(value);
    localStorage.setItem('medmap_first_time', value ? 'true' : 'false');
  };

  const loginWithCredentials = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await apiService.login({ email, password });
      if (response.data) {
        login(response.data.user, response.data.token);
        toast({
          title: "Login successful",
          description: "Welcome back to MedMap",
        });
        return true;
      } else {
        toast({
          title: "Login failed",
          description: response.error || "Invalid credentials",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Login failed",
        description: "An error occurred during login",
        variant: "destructive",
      });
      return false;
    }
  };

  const registerUser = async (userData: { firstName: string; lastName: string; email: string; password: string }): Promise<boolean> => {
    try {
      const response = await apiService.register(userData);
      if (response.data) {
        login(response.data.user, response.data.token);
        toast({
          title: "Registration successful",
          description: "Welcome to MedMap",
        });
        return true;
      } else {
        const description = response.details && Array.isArray(response.details)
          ? response.details.map((d: any) => `${d.field}: ${d.message}`).join('; ')
          : (response.error || "Failed to create account");

        toast({
          title: "Registration failed",
          description,
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Registration failed",
        description: "An error occurred during registration",
        variant: "destructive",
      });
      return false;
    }
  };

  const completeUserProfile = async (profileData: any): Promise<boolean> => {
    try {
      const response = await apiService.completeProfile(profileData);
      if (response.data) {
        updateUser(response.data.user);
        toast({
          title: "Profile updated",
          description: "Your profile has been completed successfully",
        });
        return true;
      } else {
        toast({
          title: "Profile update failed",
          description: response.error || "Failed to update profile",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Profile update failed",
        description: "An error occurred while updating your profile",
        variant: "destructive",
      });
      return false;
    }
  };

  return (
    <UserContext.Provider value={{
      user,
      isLoggedIn: !!user,
      isFirstTime,
      isLoading,
      login,
      logout,
      updateUser,
      setFirstTime,
      loginWithCredentials,
      registerUser,
      completeUserProfile
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};