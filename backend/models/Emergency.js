const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  // User who initiated the emergency
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Emergency location
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    },
    address: {
      type: String,
      trim: true
    },
    city: {
      type: String,
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    zipCode: {
      type: String,
      trim: true
    }
  },

  // Emergency details
  emergencyType: {
    type: String,
    enum: ['medical', 'trauma', 'cardiac', 'respiratory', 'other'],
    default: 'medical'
  },
  
  // Patient information (if different from user)
  patientInfo: {
    name: {
      type: String,
      trim: true
    },
    age: {
      type: Number
    },
    bloodType: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    }
  },

  // Medical requirements
  medicalRequirements: {
    needsOxygen: {
      type: Boolean,
      default: false
    },
    needsBlood: {
      type: Boolean,
      default: false
    }
  },

  // Additional information
  additionalInfo: {
    type: String,
    trim: true
  },

  // Emergency status
  status: {
    type: String,
    enum: ['pending', 'dispatched', 'en_route', 'arrived', 'completed', 'cancelled'],
    default: 'pending'
  },

  // Emergency services response
  emergencyResponse: {
    ambulanceId: {
      type: String,
      trim: true
    },
    driverName: {
      type: String,
      trim: true
    },
    driverPhone: {
      type: String,
      trim: true
    },
    eta: {
      type: Date
    },
    hospitalDestination: {
      name: {
        type: String,
        trim: true
      },
      address: {
        type: String,
        trim: true
      },
      distance: {
        type: Number
      }
    }
  },

  // Timestamps for tracking
  dispatchedAt: {
    type: Date
  },
  arrivedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },

  // Priority level
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  }
}, {
  timestamps: true
});

// Index for geospatial queries
emergencySchema.index({ location: '2dsphere' });

// Index for status queries
emergencySchema.index({ status: 1, createdAt: -1 });

// Method to update status
emergencySchema.methods.updateStatus = function(newStatus) {
  this.status = newStatus;
  
  switch (newStatus) {
    case 'dispatched':
      this.dispatchedAt = new Date();
      break;
    case 'arrived':
      this.arrivedAt = new Date();
      break;
    case 'completed':
      this.completedAt = new Date();
      break;
    case 'cancelled':
      this.cancelledAt = new Date();
      break;
  }
  
  return this.save();
};

// Static method to find nearby emergencies
emergencySchema.statics.findNearby = function(coordinates, maxDistance = 10000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates
        },
        $maxDistance: maxDistance
      }
    },
    status: { $in: ['pending', 'dispatched', 'en_route'] }
  }).populate('userId', 'firstName lastName phone bloodType');
};

module.exports = mongoose.model('Emergency', emergencySchema);
