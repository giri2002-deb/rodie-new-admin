import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const initialUsers = [
  {
    id: 'user_sender',
    name: 'Raj Kumar',
    email: 'sender@roadie.com',
    mobile: '9876543210',
    password: 'password',
    role: 'SENDER',
    profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    verified: true,
    rating: 4.5,
    joined: '2026-01-10'
  },
  {
    id: 'user_traveler',
    name: 'Dinesh Kumar',
    email: 'traveler@roadie.com',
    mobile: '9988776655',
    password: 'password',
    role: 'TRAVELER',
    profileImage: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=150',
    verified: true,
    rating: 3.5,
    joined: '2026-02-15'
  },
  {
    id: 'user_admin',
    name: 'Admin Controller',
    email: 'admin@roadie.com',
    mobile: '9000000000',
    password: 'password',
    role: 'ADMIN',
    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    verified: true,
    rating: 5.0,
    joined: '2025-12-01'
  }
];

const initialOrders = [
  {
    id: 'P7SKfa2YMeVEMsTJL',
    senderId: 'user_sender',
    travelerId: null,
    package: {
      description: '10 Engineering Textbooks for semester reference',
      size: 'Medium',
      weight: '4.0',
      photos: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400'],
      specialInstructions: ['Fragile', 'Keep Dry']
    },
    pickup: {
      address: '12, Gandhi Road, Salem, Tamil Nadu',
      landmark: 'Opposite Town Hall',
      contact: 'I will be there'
    },
    delivery: {
      address: '45, Anna Salai, Chennai, Tamil Nadu',
      landmark: 'Near Metro Station',
      contact: 'Someone else (Ramesh - 9444123456)'
    },
    distance: '336',
    priceDetails: {
      basePrice: 350,
      distanceCharge: 100,
      serviceFee: 15,
      total: 465
    },
    paymentMethod: 'UPI',
    status: 'PAID', // PENDING, PAID, MATCHED, PICKED_UP, IN_TRANSIT, DELIVERED, CANCELLED
    deliveryStatus: 'Order Confirmed', // 'Order Confirmed', 'Traveler at Pickup', 'Package Received', 'In Transit', 'Delivered'
    deliveryOtp: '4829',
    pickupOtp: '1205',
    createdAt: '2026-08-13T09:00:00.000Z',
    applications: [] // Traveler IDs who applied
  },
  {
    id: 'P8HKza7YJevEMsTKM',
    senderId: 'user_sender',
    travelerId: 'user_traveler',
    package: {
      description: 'Leather laptop messenger bag',
      size: 'Medium',
      weight: '2.5',
      photos: ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400'],
      specialInstructions: ['Handle With Care']
    },
    pickup: {
      address: '102, Nehru Street, Coimbatore, Tamil Nadu',
      landmark: 'Behind Clock Tower',
      contact: 'I will be there'
    },
    delivery: {
      address: '67, Outer Ring Road, Bangalore, Karnataka',
      landmark: 'Next to Tech Park Gate 3',
      contact: 'I will be there'
    },
    distance: '365',
    priceDetails: {
      basePrice: 400,
      distanceCharge: 120,
      serviceFee: 20,
      total: 540
    },
    paymentMethod: 'Card',
    status: 'MATCHED',
    deliveryStatus: 'Traveler at Pickup',
    deliveryOtp: '7721',
    pickupOtp: '9155',
    createdAt: '2026-08-12T14:30:00.000Z',
    applications: ['user_traveler']
  }
];

const initialRoutes = [
  {
    id: 'route_1',
    travelerId: 'user_traveler',
    starting: 'Salem',
    destination: 'Chennai',
    date: '2026-08-14',
    time: '13:30',
    capacity: 'Medium',
    maxWeight: '10'
  }
];

const initialNotifications = [
  {
    id: 'n_1',
    userId: 'user_sender',
    title: 'New Application! 📦',
    text: 'Dinesh Kumar applied to deliver your order (P7SKfa2YMeVEMsTJL).',
    time: '2 min ago',
    read: false,
    type: 'application',
    orderId: 'P7SKfa2YMeVEMsTJL'
  },
  {
    id: 'n_2',
    userId: 'user_sender',
    title: '✓ Payment Successful',
    text: 'Your payment of ₹465 was successful for order P7SKfa2YMeVEMsTJL.',
    time: '10 min ago',
    read: true,
    type: 'payment',
    orderId: 'P7SKfa2YMeVEMsTJL'
  },
  {
    id: 'n_3',
    userId: 'user_sender',
    title: '🚚 Package Received',
    text: 'Your traveler has picked up the package.',
    time: '1 hour ago',
    read: true,
    type: 'transit',
    orderId: 'P8HKza7YJevEMsTKM'
  }
];

const initialMessages = [
  {
    id: 'msg_1',
    orderId: 'P8HKza7YJevEMsTKM',
    senderId: 'user_traveler',
    text: "I'm arriving at the pickup location.",
    time: '11:40 AM',
    timestamp: '2026-08-13T11:40:00Z'
  },
  {
    id: 'msg_2',
    orderId: 'P8HKza7YJevEMsTKM',
    senderId: 'user_sender',
    text: "Okay, I'll be there.",
    time: '11:42 AM',
    timestamp: '2026-08-13T11:42:00Z'
  }
];

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('roadie_users');
    return saved ? JSON.parse(saved) : initialUsers;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('roadie_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentRole, setCurrentRole] = useState(() => {
    const saved = localStorage.getItem('roadie_current_role');
    return saved ? saved : 'SENDER'; // SENDER, TRAVELER, ADMIN
  });

  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('roadie_orders');
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [routes, setRoutes] = useState(() => {
    const saved = localStorage.getItem('roadie_routes');
    return saved ? JSON.parse(saved) : initialRoutes;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('roadie_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('roadie_messages');
    return saved ? JSON.parse(saved) : initialMessages;
  });

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('roadie_dark_mode');
    return saved === 'true';
  });

  // Persist State
  useEffect(() => {
    localStorage.setItem('roadie_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('roadie_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('roadie_current_role', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('roadie_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('roadie_routes', JSON.stringify(routes));
  }, [routes]);

  useEffect(() => {
    localStorage.setItem('roadie_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('roadie_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('roadie_dark_mode', darkMode);
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [darkMode]);

  // Auth Operations
  const login = (emailOrMobile, password) => {
    const foundUser = users.find(
      u => (u.email === emailOrMobile || u.mobile === emailOrMobile) && u.password === password
    );
    if (foundUser) {
      setCurrentUser(foundUser);
      setCurrentRole(foundUser.role);
      return { success: true, user: foundUser };
    }
    return { success: false, message: 'Invalid credentials. Try sender@roadie.com or traveler@roadie.com with password.' };
  };

  const signup = (name, email, mobile, password) => {
    if (users.some(u => u.email === email || u.mobile === mobile)) {
      return { success: false, message: 'User already exists with this email or mobile.' };
    }
    const newUser = {
      id: 'user_' + Date.now(),
      name,
      email,
      mobile,
      password,
      role: 'SENDER',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150', // placeholder
      verified: false,
      rating: 5.0,
      joined: new Date().toISOString().split('T')[0]
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setCurrentRole('SENDER');
    return { success: true, user: newUser };
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentRole('SENDER');
  };

  const switchRole = (newRole) => {
    setCurrentRole(newRole);
  };

  const updateProfile = (profileData) => {
    setUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, ...profileData } : u));
    setCurrentUser(prev => ({ ...prev, ...profileData }));
  };

  // Sender Order Creation Flow
  const createOrder = (orderData) => {
    const orderId = 'P' + Math.random().toString(36).substring(2, 9).toUpperCase() + 'ROADIE';
    const deliveryOtp = Math.floor(1000 + Math.random() * 9000).toString();
    const pickupOtp = Math.floor(1000 + Math.random() * 9000).toString();
    const newOrder = {
      id: orderId,
      senderId: currentUser.id,
      travelerId: null,
      ...orderData,
      status: 'PENDING',
      deliveryStatus: 'Order Confirmed',
      deliveryOtp,
      pickupOtp,
      createdAt: new Date().toISOString(),
      applications: []
    };
    setOrders(prev => [newOrder, ...prev]);
    return newOrder;
  };

  // Payment Confirmation
  const confirmPayment = (orderId, paymentMethod) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'PAID' } : o));
    
    // Add transaction alert notification
    addNotification(
      currentUser.id,
      '✓ Payment Successful',
      `Your payment was successful for order ${orderId}.`,
      'payment',
      orderId
    );
  };

  // Traveler Operations
  const applyForOrder = (orderId, travelerId) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const apps = o.applications || [];
        if (!apps.includes(travelerId)) {
          return { ...o, applications: [...apps, travelerId] };
        }
      }
      return o;
    }));

    const order = orders.find(o => o.id === orderId);
    if (order) {
      addNotification(
        order.senderId,
        'New Application! 📦',
        `${currentUser.name} applied to deliver your order.`,
        'application',
        orderId
      );
    }
  };

  const acceptTraveler = (orderId, travelerId) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, travelerId, status: 'MATCHED' };
      }
      return o;
    }));

    // Send notifications to traveler and sender
    addNotification(
      travelerId,
      '🎉 Application Accepted!',
      `Sender accepted your offer to deliver package ${orderId}.`,
      'transit',
      orderId
    );
  };

  const rejectTraveler = (orderId, travelerId) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, applications: o.applications.filter(id => id !== travelerId) };
      }
      return o;
    }));
  };

  const postRoute = (starting, destination, date, time, capacity, maxWeight) => {
    const newRoute = {
      id: 'route_' + Date.now(),
      travelerId: currentUser.id,
      starting,
      destination,
      date,
      time,
      capacity,
      maxWeight
    };
    setRoutes(prev => [newRoute, ...prev]);
    return newRoute;
  };

  // Delivery Tracking Flow
  const updateDeliveryStatus = (orderId, nextStatus) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        let orderStatus = o.status;
        if (nextStatus === 'Package Received') {
          orderStatus = 'PICKED_UP';
        } else if (nextStatus === 'In Transit') {
          orderStatus = 'IN_TRANSIT';
        } else if (nextStatus === 'Delivered') {
          orderStatus = 'DELIVERED';
        }
        return { ...o, status: orderStatus, deliveryStatus: nextStatus };
      }
      return o;
    }));

    const order = orders.find(o => o.id === orderId);
    if (order) {
      const recipientId = order.senderId;
      addNotification(
        recipientId,
        `🚚 Status Update: ${nextStatus}`,
        `Your package ${orderId} is now: ${nextStatus}.`,
        'transit',
        orderId
      );
    }
  };

  // Messenger logic
  const sendChatMessage = (orderId, text) => {
    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: 'msg_' + Date.now(),
      orderId,
      senderId: currentUser.id,
      text,
      time: timeString,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, newMsg]);
  };

  const addNotification = (userId, title, text, type, orderId = null) => {
    const newNotif = {
      id: 'n_' + Date.now(),
      userId,
      title,
      text,
      time: 'Just now',
      read: false,
      type,
      orderId
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationsRead = () => {
    if (!currentUser) return;
    setNotifications(prev => prev.map(n => n.userId === currentUser.id ? { ...n, read: true } : n));
  };

  // Admin Controls
  const toggleUserVerification = (userId, field) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, verified: !u.verified };
      }
      return u;
    }));
  };

  const blockUser = (userId) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, status: u.status === 'blocked' ? 'active' : 'blocked' };
      }
      return u;
    }));
  };

  const deleteUser = (userId) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  };

  const updateOrderStatusAdmin = (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  return (
    <AppContext.Provider value={{
      users,
      currentUser,
      currentRole,
      orders,
      routes,
      notifications,
      messages,
      darkMode,
      setDarkMode,
      login,
      signup,
      logout,
      switchRole,
      updateProfile,
      createOrder,
      confirmPayment,
      applyForOrder,
      acceptTraveler,
      rejectTraveler,
      postRoute,
      updateDeliveryStatus,
      sendChatMessage,
      addNotification,
      markNotificationsRead,
      toggleUserVerification,
      blockUser,
      deleteUser,
      updateOrderStatusAdmin
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
