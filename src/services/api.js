// API-Ready Service Layer Abstraction for ROADIE Delivery Marketplace

const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

export const AuthService = {
  login: async (emailOrMobile, password, appState) => {
    await delay();
    return appState.login(emailOrMobile, password);
  },
  
  signup: async (name, email, mobile, password, appState) => {
    await delay();
    return appState.signup(name, email, mobile, password);
  },

  logout: async (appState) => {
    await delay(100);
    appState.logout();
    return { success: true };
  }
};

export const UserService = {
  updateProfile: async (profileData, appState) => {
    await delay(500);
    appState.updateProfile(profileData);
    return { success: true, profile: profileData };
  },

  getVerificationStatus: async (userId, appState) => {
    await delay(200);
    const user = appState.users.find(u => u.id === userId);
    return {
      success: true,
      verifications: {
        mobile: user ? user.verified : false,
        email: user ? user.verified : false,
        govId: user ? user.verified : false,
        bankAccount: user ? user.verified : false
      }
    };
  }
};

export const PackageService = {
  calculatePrice: (distanceKm, weightKg, size) => {
    const basePrice = size === 'Large' ? 500 : size === 'Medium' ? 350 : 200;
    const distanceCharge = Math.round(distanceKm * 0.3);
    const weightPremium = Math.round(weightKg * 10);
    const serviceFee = 15;
    const total = basePrice + distanceCharge + weightPremium + serviceFee;
    
    return {
      basePrice,
      distanceCharge: distanceCharge + weightPremium,
      serviceFee,
      total
    };
  }
};

export const OrderService = {
  create: async (orderData, appState) => {
    await delay(600);
    const order = appState.createOrder(orderData);
    return { success: true, order };
  },

  getById: async (orderId, appState) => {
    await delay(200);
    const order = appState.orders.find(o => o.id === orderId);
    if (order) return { success: true, order };
    return { success: false, message: 'Order not found' };
  },

  getByUser: async (userId, role, appState) => {
    await delay(300);
    const filtered = appState.orders.filter(o => 
      role === 'SENDER' ? o.senderId === userId : o.travelerId === userId
    );
    return { success: true, orders: filtered };
  }
};

export const TravelerService = {
  apply: async (orderId, travelerId, appState) => {
    await delay(500);
    appState.applyForOrder(orderId, travelerId);
    return { success: true };
  },

  postRoute: async (routeData, appState) => {
    await delay(500);
    const { starting, destination, date, time, capacity, maxWeight } = routeData;
    const route = appState.postRoute(starting, destination, date, time, capacity, maxWeight);
    return { success: true, route };
  },

  getRoutes: async (appState) => {
    await delay(200);
    return { success: true, routes: appState.routes };
  }
};

export const DeliveryService = {
  updateStatus: async (orderId, nextStatus, appState) => {
    await delay(400);
    appState.updateDeliveryStatus(orderId, nextStatus);
    return { success: true };
  },

  verifyOtp: async (orderId, otp, type, appState) => {
    await delay(400);
    const order = appState.orders.find(o => o.id === orderId);
    if (!order) return { success: false, message: 'Order not found' };
    
    const correctOtp = type === 'pickup' ? order.pickupOtp : order.deliveryOtp;
    if (otp === correctOtp) {
      const nextStatus = type === 'pickup' ? 'Package Received' : 'Delivered';
      appState.updateDeliveryStatus(orderId, nextStatus);
      return { success: true };
    }
    return { success: false, message: 'Invalid 4-digit verification code.' };
  }
};

export const PaymentService = {
  pay: async (orderId, amount, method, appState) => {
    await delay(1000); // Simulate bank gateway latency
    appState.confirmPayment(orderId, method);
    return { success: true, transactionId: 'TXN_' + Math.random().toString(36).substring(2, 10).toUpperCase() };
  }
};

export const NotificationService = {
  getNotifications: async (userId, appState) => {
    await delay(100);
    const list = appState.notifications.filter(n => n.userId === userId);
    return { success: true, notifications: list };
  },

  markAllRead: async (appState) => {
    appState.markNotificationsRead();
    return { success: true };
  }
};

export const MessageService = {
  getChat: async (orderId, appState) => {
    await delay(200);
    const list = appState.messages.filter(m => m.orderId === orderId);
    return { success: true, messages: list };
  },

  sendMessage: async (orderId, text, appState) => {
    await delay(100);
    appState.sendChatMessage(orderId, text);
    return { success: true };
  }
};

export const LocationService = {
  autocomplete: async (query) => {
    if (!query || query.length < 2) return [];
    await delay(150);
    const cities = [
      'Salem, Tamil Nadu',
      'Chennai, Tamil Nadu',
      'Coimbatore, Tamil Nadu',
      'Bangalore, Karnataka',
      'Madurai, Tamil Nadu',
      'Trichy, Tamil Nadu',
      'Vellore, Tamil Nadu',
      'Kochi, Kerala',
      'Hyderabad, Telangana'
    ];
    return cities.filter(c => c.toLowerCase().includes(query.toLowerCase()));
  }
};

export const AdminService = {
  getStats: (appState) => {
    const totalUsers = appState.users.length;
    const travelers = appState.users.filter(u => u.role === 'TRAVELER').length;
    const senders = appState.users.filter(u => u.role === 'SENDER').length;
    const totalOrders = appState.orders.length;
    const completed = appState.orders.filter(o => o.status === 'DELIVERED').length;
    const activeDeliveries = appState.orders.filter(o => ['MATCHED', 'PICKED_UP', 'IN_TRANSIT'].includes(o.status)).length;
    const pendingApps = appState.orders.reduce((acc, o) => acc + (o.applications ? o.applications.length : 0), 0);
    
    const revenue = appState.orders
      .filter(o => o.status !== 'PENDING' && o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + o.priceDetails.total, 0);

    return {
      totalUsers,
      travelers,
      senders,
      totalOrders,
      completed,
      activeDeliveries,
      pendingApps,
      revenue
    };
  },

  toggleUserVerification: async (userId, appState) => {
    await delay(200);
    appState.toggleUserVerification(userId);
    return { success: true };
  },

  blockUser: async (userId, appState) => {
    await delay(200);
    appState.blockUser(userId);
    return { success: true };
  },

  deleteUser: async (userId, appState) => {
    await delay(200);
    appState.deleteUser(userId);
    return { success: true };
  },

  updateOrderStatus: async (orderId, newStatus, appState) => {
    await delay(200);
    appState.updateOrderStatusAdmin(orderId, newStatus);
    return { success: true };
  }
};
