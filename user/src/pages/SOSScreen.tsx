import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Ambulance, MapPin, Phone, Clock, User, Droplets, Wind } from 'lucide-react';
import Navigation from '@/components/Navigation';
import { toast } from '@/hooks/use-toast';
import { useUser } from '@/contexts/UserContext';
import apiService from '@/services/api';

const SOSScreen = () => {
  const { user } = useUser();
  const [emergencyStep, setEmergencyStep] = useState<'initial' | 'details' | 'tracking'>('initial');
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [emergencyData, setEmergencyData] = useState({
    location: 'current',
    customAddress: '',
    forSomeoneElse: false,
    patientName: '',
    patientAge: '',
    bloodType: '',
    needsOxygen: false,
    needsBlood: false,
    emergencyType: '',
    additionalInfo: '',
  });
  const [addressConfirmed, setAddressConfirmed] = useState(false);
  const [activeEmergency, setActiveEmergency] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const nearbyAmbulances = [
    { id: 1, distance: '2.3 miles', eta: '8 mins', driver: 'John Martinez', phone: '+1 (555) 0123' },
    { id: 2, distance: '3.1 miles', eta: '12 mins', driver: 'Sarah Johnson', phone: '+1 (555) 0456' },
    { id: 3, distance: '4.0 miles', eta: '15 mins', driver: 'Mike Chen', phone: '+1 (555) 0789' },
  ];

  const hospitals = [
    { name: 'New York Presbyterian', distance: '1.2 miles', specialties: ['Cardiology', 'Emergency'] },
    { name: 'Mount Sinai Hospital', distance: '2.1 miles', specialties: ['Trauma', 'ICU'] },
  ];

  useEffect(() => {
    // Get current location when component mounts
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          toast({
            title: "Location access denied",
            description: "Please enable location access for emergency services",
            variant: "destructive",
          });
        }
      );
    }
  }, []);

  const handleEmergencyRequest = () => {
    if (emergencyData.location === 'custom' && !emergencyData.customAddress) {
      toast({
        title: "Please provide address",
        variant: "destructive",
      });
      return;
    }
    setEmergencyStep('details');
  };

  const handleSubmitDetails = async () => {
    if (!user) {
      toast({
        title: "User not found",
        description: "Please log in to request emergency services",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      let locationData;
      
      if (emergencyData.location === 'current' && currentLocation) {
        locationData = {
          coordinates: [currentLocation.longitude, currentLocation.latitude]
        };
      } else if (emergencyData.location === 'custom' && emergencyData.customAddress) {
        // Geocode the custom address
              const geocodeResponse = await apiService.geocodeAddress(emergencyData.customAddress);
      if (geocodeResponse.data && typeof geocodeResponse.data === 'object' && 'coordinates' in geocodeResponse.data) {
        locationData = {
          coordinates: geocodeResponse.data.coordinates as [number, number],
          address: emergencyData.customAddress
        };
      } else {
        throw new Error('Failed to geocode address');
      }
      } else {
        throw new Error('Invalid location data');
      }

      const emergencyRequestData = {
        location: locationData,
        emergencyType: emergencyData.emergencyType || 'medical',
        patientInfo: emergencyData.forSomeoneElse ? {
          name: emergencyData.patientName,
          age: emergencyData.patientAge ? parseInt(emergencyData.patientAge) : undefined,
          bloodType: emergencyData.bloodType
        } : undefined,
        medicalRequirements: {
          needsOxygen: emergencyData.needsOxygen,
          needsBlood: emergencyData.needsBlood
        },
        additionalInfo: emergencyData.additionalInfo
      };

      const response = await apiService.createEmergencyRequest(emergencyRequestData);
      
      if (response.data && typeof response.data === 'object' && 'emergency' in response.data) {
        setActiveEmergency(response.data.emergency);
        setEmergencyStep('tracking');
        toast({
          title: "Emergency request sent!",
          description: "Ambulance is on the way",
          variant: "success",
        });
      } else {
        throw new Error(response.error || 'Failed to create emergency request');
      }
    } catch (error) {
      console.error('Emergency request error:', error);
      toast({
        title: "Emergency request failed",
        description: "Please try again or contact emergency services directly",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEmergency = async () => {
    if (activeEmergency?.id) {
      try {
        await apiService.cancelEmergency(activeEmergency.id);
        toast({
          title: "Emergency request cancelled",
          description: "Your emergency request has been cancelled",
          variant: "info",
        });
      } catch (error) {
        console.error('Cancel emergency error:', error);
        toast({
          title: "Failed to cancel emergency",
          description: "Please contact emergency services directly",
          variant: "destructive",
        });
      }
    }
    
    setEmergencyStep('initial');
    setActiveEmergency(null);
    setEmergencyData({
      location: 'current',
      customAddress: '',
      forSomeoneElse: false,
      patientName: '',
      patientAge: '',
      bloodType: '',
      needsOxygen: false,
      needsBlood: false,
      emergencyType: '',
      additionalInfo: '',
    });
  };

  if (emergencyStep === 'tracking') {
    return (
      <div className="min-h-screen bg-gradient-surface pb-24">
        {/* Header */}
        <div className="p-6 pb-4 pt-12">
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-t-lg border-4 border-red-500 p-6 shadow-sm">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse mr-3"></div>
              <div>
                <h1 className="text-xl font-bold text-red-600">Emergency Active</h1>
                <p className="text-red-700 text-sm">Ambulance dispatched</p>
              </div>
            </div>
          </div>
        </div>

        {/* Ambulance Info */}
        <div className="p-6">
          <Card className="card-medmap mb-6 rounded-lg shadow-md border-2 border-red-500" style={{
            background: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 50%, #FECACA 100%)'
          }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Ambulance className="w-8 h-8 text-destructive mr-3" />
                <div>
                  <h3 className="font-semibold text-foreground">Ambulance #001</h3>
                  <p className="text-sm text-medmap-gray">Driver: {nearbyAmbulances[0].driver}</p>
                </div>
              </div>
              <Button size="sm" variant="outline" className="border-destructive/30">
                <Phone className="w-4 h-4 mr-2" />
                Call Driver
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-medmap-gray">ETA:</span>
                <span className="ml-2 font-semibold text-destructive">{nearbyAmbulances[0].eta}</span>
              </div>
              <div>
                <span className="text-medmap-gray">Distance:</span>
                <span className="ml-2 font-semibold">{nearbyAmbulances[0].distance}</span>
              </div>
            </div>
          </Card>

          {/* Map Placeholder */}
          <Card className="card-medmap mb-6 rounded-lg shadow-md border-2 border-red-500" style={{
            background: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 50%, #FECACA 100%)'
          }}>
            <div className="h-48 bg-gradient-to-br from-red-50 to-red-100 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-12 h-12 text-red-600 mx-auto mb-2" />
                <p className="text-gray-700 font-medium">Live tracking map</p>
                <p className="text-sm text-gray-600">Ambulance en route to your location</p>
              </div>
            </div>
          </Card>

          {/* Hospital Destination */}
          <Card className="card-medmap rounded-lg shadow-md border-2 border-red-500" style={{
            background: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 50%, #FECACA 100%)'
          }}>
            <h3 className="font-semibold text-gray-800 mb-3">Destination Hospital</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-800">{hospitals[0].name}</h4>
                  <p className="text-sm text-gray-600">{hospitals[0].distance} away</p>
                </div>
                <Button size="sm" variant="outline" className="border-red-300 text-red-600 hover:bg-red-50">
                  <MapPin className="w-4 h-4 mr-2" />
                  Directions
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {hospitals[0].specialties.map((specialty) => (
                  <span key={specialty} className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                    {specialty}
                  </span>
                ))}
              </div>
            </div>
          </Card>
        </div>

        <Navigation />
      </div>
    );
  }

  if (emergencyStep === 'details') {
    return (
      <div className="min-h-screen bg-gradient-surface pb-24">
        <div className="p-6">
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-t-lg border-4 border-red-500 p-6 shadow-sm mb-6">
            <h1 className="text-2xl font-bold text-red-600 mb-2">Emergency Details</h1>
            <p className="text-red-700 text-sm">Please provide additional information</p>
          </div>

          <div className="space-y-6">
            {/* Patient Information */}
            <Card className="card-medmap" style={{
              background: 'linear-gradient(135deg, hsl(var(--destructive) / 0.6) 0%, hsl(var(--destructive) / 0.4) 50%, hsl(var(--destructive) / 0.5) 100%)'
            }}>
              <h3 className="font-semibold text-foreground mb-4">Patient Information</h3>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch 
                    className="switch-purple"
                    checked={emergencyData.forSomeoneElse}
                    onCheckedChange={(checked) => 
                      setEmergencyData(prev => ({ ...prev, forSomeoneElse: checked }))
                    }
                  />
                  <Label>This emergency is for someone else</Label>
                </div>

                {emergencyData.forSomeoneElse && (
                  <>
                    <div>
                      <Label htmlFor="patientName">Patient Name</Label>
                      <Input
                        id="patientName"
                        value={emergencyData.patientName}
                        onChange={(e) => setEmergencyData(prev => ({ ...prev, patientName: e.target.value }))}
                        placeholder="Enter patient name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="patientAge">Age</Label>
                      <Input
                        id="patientAge"
                        type="number"
                        value={emergencyData.patientAge}
                        onChange={(e) => setEmergencyData(prev => ({ ...prev, patientAge: e.target.value }))}
                        placeholder="Enter age"
                      />
                    </div>
                    <div>
                      <Label htmlFor="bloodType">Blood Type</Label>
                      <div className="grid grid-cols-4 gap-2 mt-2">
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setEmergencyData(prev => ({ ...prev, bloodType: type }))}
                            className={`p-3 rounded-lg border-2 transition-all duration-200 text-sm font-medium ${
                              emergencyData.bloodType === type
                                ? 'bg-purple-500 text-white border-purple-500 shadow-lg scale-105'
                                : 'bg-white/10 text-gray-700 border-gray-300 hover:bg-purple-50 hover:border-purple-300'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Medical Requirements */}
            <Card className="card-medmap" style={{
              background: 'linear-gradient(135deg, hsl(var(--destructive) / 0.6) 0%, hsl(var(--destructive) / 0.4) 50%, hsl(var(--destructive) / 0.5) 100%)'
            }}>
              <h3 className="font-semibold text-foreground mb-4">Medical Requirements</h3>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch 
                    className="switch-purple"
                    checked={emergencyData.needsOxygen}
                    onCheckedChange={(checked) => 
                      setEmergencyData(prev => ({ ...prev, needsOxygen: checked }))
                    }
                  />
                  <Wind className="w-4 h-4" />
                  <Label>Oxygen support needed</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch 
                    className="switch-purple"
                    checked={emergencyData.needsBlood}
                    onCheckedChange={(checked) => 
                      setEmergencyData(prev => ({ ...prev, needsBlood: checked }))
                    }
                  />
                  <Droplets className="w-4 h-4" />
                  <Label>Blood transfusion may be needed</Label>
                </div>
              </div>
            </Card>

            <Button onClick={handleSubmitDetails} className="w-full btn-emergency text-lg font-semibold py-6">
              <Ambulance className="w-5 h-5 mr-2" />
              Confirm Emergency Request
            </Button>
            
            <Button 
              onClick={handleCancelEmergency} 
              variant="outline" 
              className="w-full border-red-500 border-2 text-red-700 hover:bg-red-50 font-medium rounded-2xl px-8 py-4"
            >
              Cancel
            </Button>
          </div>
        </div>
        <Navigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-surface pb-24">
      {/* Emergency Header */}
      <div className="p-6 pb-4 pt-12">
        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-t-lg border-4 border-red-500 p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Emergency SOS</h1>
          <p className="text-red-700 text-sm">Request immediate medical assistance</p>
        </div>
      </div>

      {/* Location Selection */}
      <div className="px-6 pt-0">
        <Card className="card-medmap mb-6 rounded-t-none" style={{
          background: 'linear-gradient(135deg, hsl(var(--destructive) / 0.6) 0%, hsl(var(--destructive) / 0.4) 50%, hsl(var(--destructive) / 0.5) 100%)'
        }}>
          <h3 className="font-semibold text-foreground mb-4">Emergency Location</h3>
          
          <div className="space-y-4">
            <div className="space-y-3">
              <Label>Location</Label>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setEmergencyData(prev => ({ ...prev, location: 'current' }))}
                  className={`flex items-center gap-3 p-4 rounded-lg border-2 transition-all duration-200 ${
                    emergencyData.location === 'current'
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <MapPin className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-medium">Use Current Location</div>
                    <div className="text-sm opacity-70">Automatically detect your location</div>
                  </div>
                </button>
                
                <button
                  onClick={() => setEmergencyData(prev => ({ ...prev, location: 'custom' }))}
                  className={`flex items-center gap-3 p-4 rounded-lg border-2 transition-all duration-200 ${
                    emergencyData.location === 'custom'
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <MapPin className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-medium">Enter Custom Address</div>
                    <div className="text-sm opacity-70">Manually specify emergency location</div>
                  </div>
                </button>
              </div>
            </div>

            <div className={`overflow-hidden transition-all duration-300 ease-out ${
              emergencyData.location === 'custom' ? 'max-h-32 opacity-100' : 'max-h-0 opacity-0'
            }`}>
              <div className="pt-4">
                <Label htmlFor="customAddress" className="mb-3 block">Custom Address</Label>
                <div className="relative">
                  <Input
                    id="customAddress"
                    value={emergencyData.customAddress}
                    onChange={(e) => setEmergencyData(prev => ({ ...prev, customAddress: e.target.value }))}
                    placeholder="Enter emergency location address"
                    className="pr-20"
                  />
                  {emergencyData.customAddress.trim() && !addressConfirmed && (
                    <>
                                              <button
                          onClick={() => {
                            setAddressConfirmed(true);
                            toast({
                              title: "Address confirmed",
                              description: "Custom address has been set",
                              variant: "success",
                            });
                          }}
                        className="absolute right-10 top-1/2 transform -translate-y-1/2 p-1 rounded-full bg-green-500 text-white hover:bg-green-600 transition-all duration-200 active:scale-95"
                        title="Confirm address"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12l4 4L18 8" />
                        </svg>
                      </button>
                                              <button
                          onClick={() => {
                            setEmergencyData(prev => ({ ...prev, customAddress: '' }));
                            setAddressConfirmed(false);
                          }}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                        title="Clear address"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Available Ambulances */}
        <Card className="card-medmap mb-6" style={{
          background: 'linear-gradient(135deg, hsl(var(--destructive) / 0.6) 0%, hsl(var(--destructive) / 0.4) 50%, hsl(var(--destructive) / 0.5) 100%)'
        }}>
          <h3 className="font-semibold text-foreground mb-4">Nearby Ambulances</h3>
          
          <div className="space-y-3">
            {nearbyAmbulances.map((ambulance) => (
              <div key={ambulance.id} className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
                <div className="flex items-center">
                  <Ambulance className="w-5 h-5 text-destructive mr-3" />
                  <div>
                    <p className="font-medium text-sm">Driver: {ambulance.driver}</p>
                    <p className="text-xs text-medmap-gray">{ambulance.distance} • ETA {ambulance.eta}</p>
                  </div>
                </div>
                <div className="flex items-center text-sm">
                  <Clock className="w-4 h-4 mr-1 text-medmap-gray" />
                  <span className="font-semibold text-destructive">{ambulance.eta}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Emergency Request Button */}
        <Button 
          onClick={handleEmergencyRequest}
          className="w-full btn-emergency text-lg py-6"
        >
          <Ambulance className="w-6 h-6 mr-3" />
          Request Emergency Ambulance
        </Button>
      </div>

      <Navigation />
    </div>
  );
};

export default SOSScreen;