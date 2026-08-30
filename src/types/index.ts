export interface User {
  id: number | string;
  username: string;
  email: string;
  displayName: string;
  mobile: string;
  photoURL?: string;
  emailVerifiedStatus?: string;
  mobileVerifiedStatus?: string;
  roles: string[];
  role?: string;
  joined?: string;
  rating?: number;
}

export interface Parcel {
  parcelId: string;
  pickupLocation: string;
  deliveryLocation: string;
  parcelType: string;
  weight: number;
  description?: string;
  receiverName: string;
  receiverMobile: string;
  deliveryDate: string;
  status: string;
  senderId: string;
}

export interface Route {
  routeId: string;
  travelerId: number | string;
  fromRegion: string;
  toRegion: string;
  travelDate: string;
  availableWeight: number;
  status: string;
  createdAt?: string;
}

export interface DeliveryApplication {
  applicationId: string;
  parcelId: string;
  routeId: string;
  travelerId: number | string;
  travelerName: string;
  travelerPhoto?: string;
  rating?: number;
  completedDeliveries?: number;
  routeFrom: string;
  routeTo: string;
  travelDate: string;
  status: string;
  appliedAt?: string;
}

export interface Delivery {
  deliveryId: string;
  parcelId: string;
  travelerId: string;
  travelerName: string;
  travelerMobile: string;
  routeId: string;
  applicationId: string;
  status: string;
  pickupTime?: string;
  startTime?: string;
  completedTime?: string;
  createdAt: string;
  parcel: Parcel;
}

export interface Chat {
  chatId: string;
  parcelId: string;
  senderName: string;
  travelerName: string;
  receiverName: string;
  lastMessage?: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: number;
  senderName: string;
  messageText: string;
  isRead: boolean;
  createdAt: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  status: string; // READ, UNREAD
  createdAt: string;
}

export interface TrackingEvent {
  status: string;
  description: string;
  createdAt: string;
}

export interface TrackingResponse {
  parcelId: string;
  status: string;
  events: TrackingEvent[];
}

export interface CreateParcelRequest {
  pickupRegion: string;
  pickupAddress: string;
  pickupLocation?: string;
  deliveryRegion: string;
  deliveryAddress: string;
  deliveryLocation?: string;
  receiverName: string;
  receiverMobile: string;
  packageType: string;
  parcelType?: string;
  weight: number;
  description?: string;
  deliveryDate: string;
  specialInstructions?: string;
}

export interface CreateRouteRequest {
  fromRegion: string;
  toRegion: string;
  travelDate: string;
  availableWeight: number;
}
