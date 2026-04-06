const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();

    console.log('API Request:', {
      url,
      method: options.method || 'GET',
      hasToken: !!token,
      apiBaseUrl: API_BASE_URL
    });

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      console.log('API Response:', {
        status: response.status,
        ok: response.ok,
        data
      });

      if (!response.ok) {
        return {
          error: data.error || `HTTP ${response.status}: ${response.statusText}`,
          message: data.message,
          details: data.details,
        };
      }

      return { data };
    } catch (error) {
      console.error('API request failed:', error);
      return {
        error: 'Network error. Please check your connection.',
      };
    }
  }

  // Authentication endpoints
  async register(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials: { email: string; password: string }) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getProfile() {
    return this.request('/auth/me');
  }

  async verifyToken(token: string) {
    return this.request('/auth/verify-token', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  async logout() {
    const result = await this.request('/auth/logout', {
      method: 'POST',
    });
    this.clearToken();
    return result;
  }

  // User management endpoints
  async updateProfile(profileData: any) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async completeProfile(profileData: any) {
    return this.request('/users/complete-profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async updateLocation(coordinates: [number, number]) {
    return this.request('/users/location', {
      method: 'PUT',
      body: JSON.stringify({ coordinates }),
    });
  }

  async getEmergencyInfo() {
    return this.request('/users/emergency-info');
  }

  async deactivateAccount() {
    return this.request('/users/account', {
      method: 'DELETE',
    });
  }

  // Emergency endpoints
  async createEmergencyRequest(emergencyData: {
    location: {
      coordinates: [number, number];
      address?: string;
      city?: string;
      state?: string;
      zipCode?: string;
    };
    emergencyType?: string;
    patientInfo?: {
      name?: string;
      age?: number;
      bloodType?: string;
    };
    medicalRequirements?: {
      needsOxygen?: boolean;
      needsBlood?: boolean;
    };
    additionalInfo?: string;
  }) {
    return this.request('/emergency/request', {
      method: 'POST',
      body: JSON.stringify(emergencyData),
    });
  }

  async getActiveEmergencies() {
    return this.request('/emergency/active');
  }

  async getEmergency(id: string) {
    return this.request(`/emergency/${id}`);
  }

  async updateEmergencyStatus(id: string, status: string) {
    return this.request(`/emergency/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async cancelEmergency(id: string) {
    return this.request(`/emergency/${id}`, {
      method: 'DELETE',
    });
  }

  async getEmergencyHistory(page = 1, limit = 10) {
    return this.request(`/emergency/history?page=${page}&limit=${limit}`);
  }

  async getNearbyEmergencies(longitude: number, latitude: number, maxDistance = 10000) {
    return this.request(
      `/emergency/nearby?longitude=${longitude}&latitude=${latitude}&maxDistance=${maxDistance}`
    );
  }

  // Location endpoints
  async geocodeAddress(address: string) {
    return this.request('/location/geocode', {
      method: 'POST',
      body: JSON.stringify({ address }),
    });
  }

  async reverseGeocode(coordinates: [number, number]) {
    return this.request('/location/reverse-geocode', {
      method: 'POST',
      body: JSON.stringify({ coordinates }),
    });
  }

  async getNearbyHospitals(latitude: number, longitude: number, radius = 5000) {
    return this.request(
      `/location/nearby-hospitals?latitude=${latitude}&longitude=${longitude}&radius=${radius}`
    );
  }

  async getRoute(origin: string, destination: string, mode = 'driving') {
    return this.request(
      `/location/route?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(
        destination
      )}&mode=${mode}`
    );
  }

  async updateCurrentLocation(latitude: number, longitude: number) {
    return this.request('/location/current', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude }),
    });
  }

  async validateAddress(address: string) {
    return this.request(`/location/validate-address?address=${encodeURIComponent(address)}`);
  }
}

// Create a singleton instance
const apiService = new ApiService();

export default apiService;
