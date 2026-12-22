import React, { createContext, useState, useEffect, useContext } from 'react';
import { User, Parcel, Route, Notification, Chat } from '../types';
import { authApi } from '../api/authApi';
import { parcelApi } from '../api/parcelApi';
import { routeApi } from '../api/routeApi';
import { applicationApi } from '../api/applicationApi';
import { deliveryApi } from '../api/deliveryApi';
import { notificationApi } from '../api/notificationApi';
import { chatApi } from '../api/chatApi';
import { userApi } from '../api/userApi';

interface AppContextType {
  currentUser: User | null;
  currentRole: string;
  darkMode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
  login: (emailOrMobile: string, password: string) => Promise<{ success: boolean; user?: User; message?: string }>;
  setAuthenticatedUser: (user: User | null) => void;
  signup: (name: string, email: string, mobile: string, password: string, roleId: number) => Promise<{ success: boolean; user?: User; message?: string }>;
  logout: () => void;
  switchRole: (newRole: string) => void;
  updateProfile: (profileData: Partial<User>) => Promise<void>;
  createOrder: (orderData: any) => Promise<any>;
  addRoute: (routeData: any) => Promise<any>;
  routes: Route[];
  orders: Parcel[];
  notifications: Notification[];
  chats: Chat[];
  loadInitialData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const getRoleNameFromId = (roleId: unknown): string | undefined => {
  const roleNames: Record<number, string> = {
    1: 'SENDER',
    2: 'TRAVELER',
    3: 'ADMIN',
    4: 'SUPER_ADMIN'
  };
  const id = typeof roleId === 'number' || typeof roleId === 'string' ? Number(roleId) : NaN;
  return Number.isInteger(id) ? roleNames[id] : undefined;
};

const getDefaultRoleForUser = (user: User | null): string => {
  if (!user) return 'SENDER';
  const roleFromId = getRoleNameFromId(user.roleId);
  if (roleFromId) return roleFromId;
  if (user.roles.includes('SUPER_ADMIN')) return 'SUPER_ADMIN';
  if (user.roles.includes('ADMIN')) return 'ADMIN';
  if (user.roles.includes('TRAVELER')) return 'TRAVELER';
  if (user.roles.includes('SENDER')) return 'SENDER';
  return 'SENDER';
};

export const hasRole = (user: User | null, roleName: string): boolean => {
  if (!user) return false;
  if (user.roles) {
    return user.roles.some(r => r.toUpperCase().includes(roleName.toUpperCase()));
  }
  return false;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('roadie_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentRole, setCurrentRole] = useState<string>(() => {
    const saved = localStorage.getItem('roadie_current_role');
    const storedUser = localStorage.getItem('roadie_current_user');

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser) as User | null;
        const preferredRole = getDefaultRoleForUser(parsedUser);
        if (saved && ['SUPER_ADMIN', 'ADMIN', 'TRAVELER', 'SENDER'].includes(saved)) {
          return saved;
        }
        return preferredRole;
      } catch {
        return saved || 'SENDER';
      }
    }

    return saved || 'SENDER';
  });

  const [routes, setRoutes] = useState<Route[]>([]);
  const [orders, setOrders] = useState<Parcel[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('roadie_dark_mode') === 'true';
  });

  const loadInitialData = async () => {
    if (!currentUser) return;
    try {
      if (currentRole === 'SENDER') {
        const myParcels = await parcelApi.getMine();
        setOrders(myParcels);
      } else if (currentRole === 'TRAVELER') {
        const myRoutes = await routeApi.getMyRoutes();
        setRoutes(myRoutes);
        
        // Fetch active assigned deliveries
        const deliveries = await deliveryApi.getMyDeliveries();
        setOrders(deliveries.map((d: any) => d.parcel));
      }
      
      const notifs = await notificationApi.getNotifications();
      setNotifications(notifs);

      const userChats = await chatApi.getChats();
      setChats(userChats);
    } catch (err) {
      console.warn("Error loading initial data:", err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadInitialData();
    } else {
      setOrders([]);
      setRoutes([]);
      setNotifications([]);
      setChats([]);
    }
  }, [currentUser, currentRole]);

  useEffect(() => {
    localStorage.setItem('roadie_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('roadie_current_role', currentRole);
    const html = document.documentElement;
    html.classList.remove('role-sender', 'role-traveler', 'role-admin', 'role-super-admin');
    if (currentRole === 'SENDER') {
      html.classList.add('role-sender');
    } else if (currentRole === 'TRAVELER') {
      html.classList.add('role-traveler');
    } else if (currentRole === 'ADMIN') {
      html.classList.add('role-admin');
    } else if (currentRole === 'SUPER_ADMIN') {
      html.classList.add('role-super-admin');
    }
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('roadie_dark_mode', String(darkMode));
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [darkMode]);

  const login = async (emailOrMobile: string, password: string) => {
    try {
      const res = await authApi.login(emailOrMobile, password);
      const token = res.token || res.accessToken;
      localStorage.setItem('roadie_token', token);

      const details = await authApi.getCurrentUser();
      const roleId = details.roleId ?? details.role_id ?? res.roleId ?? res.role_id;
      const roleFromId = getRoleNameFromId(roleId);
      const backendRoles: string[] = Array.isArray(details.roles) ? details.roles : [];
      const user: User = {
        id: details.id,
        username: details.username,
        email: details.email,
        displayName: details.displayName || details.username,
        mobile: details.mobile,
        base_location: details.base_location,
        photoURL: details.photoURL,
        roles: roleFromId
          ? [roleFromId, ...backendRoles.filter((role) => role !== roleFromId)]
          : backendRoles.length ? backendRoles : ['SENDER'],
        roleId
      };

      setCurrentUser(user);
      const defaultRole = getDefaultRoleForUser(user);
      setCurrentRole(defaultRole);
      return { success: true, user };
    } catch (err: any) {
      return { success: false, message: err.response?.data?.message || err.message || 'Login failed' };
    }
  };

  const signup = async (name: string, email: string, mobile: string, password: string, roleId: number) => {
    try {
      const res = await authApi.signup({ name, email, phone: mobile, password, roleId });
      const token = res.token || res.accessToken;
      localStorage.setItem('roadie_token', token);

      const user: User = {
        id: res.id,
        username: res.email,
        email: res.email,
        displayName: res.displayName || name,
        mobile: res.mobile,
        base_location: res.base_location,
        roles: res.roles || [getRoleNameFromId(res.roleId ?? res.role_id ?? roleId) || 'SENDER'],
        roleId: res.roleId ?? res.role_id ?? roleId
      };

      setCurrentUser(user);
      setCurrentRole('SENDER');
      return { success: true, user };
    } catch (err: any) {
      return { success: false, message: err.response?.data?.message || err.message || 'Signup failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('roadie_token');
    localStorage.removeItem('roadie_current_user');
    localStorage.removeItem('roadie_current_role');
    setCurrentUser(null);
    setCurrentRole('SENDER');
  };

  const switchRole = async (newRole: string) => {
    if (!currentUser) return;
    try {
      if (newRole === 'TRAVELER' && !currentUser.roles.includes('TRAVELER')) {
        await userApi.registerAsTraveler();
        const updatedUser = await authApi.getCurrentUser();
        setCurrentUser({
          ...currentUser,
          roles: updatedUser.roles
        });
      } else if (newRole === 'SENDER' && !currentUser.roles.includes('SENDER')) {
        await userApi.registerAsSender();
        const updatedUser = await authApi.getCurrentUser();
        setCurrentUser({
          ...currentUser,
          roles: updatedUser.roles
        });
      }
      setCurrentRole(newRole);
    } catch (err) {
      console.warn("Failed to switch/register role:", err);
      setCurrentRole(newRole);
    }
  };

  const setAuthenticatedUser = (user: User | null) => {
    setCurrentUser(user);
    if (user) {
      setCurrentRole(getDefaultRoleForUser(user));
    }
  };

  const updateProfile = async (profileData: Partial<User>) => {
    if (!currentUser) return;
    try {
      await userApi.updateDetails({
        userId: currentUser.id,
        displayName: profileData.displayName,
        photoURL: profileData.photoURL,
        mobile: profileData.mobile,
        email: profileData.email,
        base_location: profileData.base_location
      });
      setCurrentUser({
        ...currentUser,
        ...profileData
      });
    } catch (err) {
      console.error("Failed to update profile details:", err);
      throw err;
    }
  };

  const createOrder = async (orderData: any) => {
    try {
      const res = await parcelApi.create({
        pickupRegion: orderData.pickupRegion,
        pickupAddress: orderData.pickupAddress,
        pickupLocation: orderData.pickupLocation || orderData.pickupAddress,
        deliveryRegion: orderData.deliveryRegion,
        deliveryAddress: orderData.deliveryAddress,
        deliveryLocation: orderData.deliveryLocation || orderData.deliveryAddress,
        receiverName: orderData.receiverName,
        receiverMobile: orderData.receiverMobile,
        title: orderData.title,
        size: orderData.size,
        packageType: orderData.packageType,
        parcelType: orderData.parcelType || orderData.packageType,
        weight: Number(orderData.weight),
        description: orderData.description,
        deliveryDate: orderData.deliveryDate,
        specialInstructions: orderData.specialInstructions
      });
      await loadInitialData();
      return res;
    } catch (err) {
      console.error("Failed to create order:", err);
      throw err;
    }
  };

  const addRoute = async (routeData: any) => {
    try {
      const res = await routeApi.create({
        fromRegion: routeData.fromRegion,
        toRegion: routeData.toRegion,
        travelDate: routeData.travelDate,
        availableWeight: Number(routeData.availableWeight)
      });
      await loadInitialData();
      return res;
    } catch (err) {
      console.error("Failed to add route:", err);
      throw err;
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      currentRole,
      darkMode,
      setDarkMode,
      login,
      setAuthenticatedUser,
      signup,
      logout,
      switchRole,
      updateProfile,
      createOrder,
      addRoute,
      routes,
      orders,
      notifications,
      chats,
      loadInitialData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
