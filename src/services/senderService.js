import { ParcelService } from './parcelService';
import { PaymentService } from './paymentService';
import { LocationService } from './locationService';
import { PackageService } from './packageService';

export const mapParcelToOrder = (parcelObj) => {
  if (!parcelObj) return null;
  const responseData = parcelObj.data || parcelObj;
  const parcel = responseData.parcel || responseData.order || responseData;
  let databaseId = parcel?.id || responseData.id || parcelObj.id || null;
  if (!databaseId) {
    const parcelIdStr = parcel?.parcelId || responseData?.parcelId || parcelObj?.parcelId || '';
    if (parcelIdStr) {
      const match = parcelIdStr.match(/^PAR\d{8}(\d+)$/);
      if (match) {
        databaseId = parseInt(match[1], 10);
      }
    }
  }

  const totalPrice = parcel?.price || 0;
  const serviceFee = Math.round(totalPrice * 0.1) || 20;
  const basePrice = Math.round(totalPrice * 0.3) || 50;
  const distanceCharge = totalPrice - serviceFee - basePrice;

  let status = parcel?.status || 'CREATED';
  if (status === 'CREATED') {
    status = 'PENDING';
  }

  let deliveryStatus = 'Order Confirmed';
  if (status === 'TRAVELER_ACCEPTED' || status === 'ACCEPTED' || status === 'MATCHED') {
    deliveryStatus = 'Order Confirmed';
  } else if (status === 'SENDER_VERIFIED' || status === 'VERIFIED') {
    deliveryStatus = 'Traveler at Pickup';
  } else if (status === 'PICKED_UP') {
    deliveryStatus = 'Package Received';
  } else if (status === 'IN_TRANSIT') {
    deliveryStatus = 'In Transit';
  } else if (status === 'DELIVERED' || status === 'COMPLETED') {
    deliveryStatus = 'Delivered';
  }

  const senderContact = parcel?.sender?.mobile || parcel?.sender?.phone || '';
  const receiverContact = parcel?.receiverPhone || parcel?.receiverMobile || (parcel?.receiverName ? `${parcel?.receiverName} (${parcel?.receiverPhone || ''})` : '');

  return {
    ...parcel,
    id: parcel?.parcelId || parcel?.orderNumber || (parcel?.id ? String(parcel.id) : ''),
    dbId: databaseId,
    senderId: parcel?.senderId || parcel?.sender?.id || parcel?.sender?.user_id || parcel?.sender?.userId || (parcel?.sender && typeof parcel.sender === 'object' ? String(parcel.sender.id || '') : null),
    travelerId: parcel?.travelerId || parcel?.traveler?.id || parcel?.traveler?.user_id || parcel?.traveler?.userId || (parcel?.traveler && typeof parcel.traveler === 'object' ? String(parcel.traveler.id || '') : null),
    distance: parcel?.distance || '',
    pickup: { 
      address: parcel?.pickupLocation || '',
      landmark: parcel?.pickupLandmark || '',
      contact: senderContact
    },
    delivery: { 
      address: parcel?.receiverAddress || parcel?.destinationLocation || '',
      landmark: parcel?.deliveryLandmark || '',
      contact: receiverContact
    },
    package: {
      description: parcel?.receiverName ? `Delivery for ${parcel.receiverName}` : 'Parcel Package',
      weight: String(parcel?.weight || '1.0'),
      size: parcel?.preferredTransportMode || 'Medium',
      photos: [],
      specialInstructions: []
    },
    priceDetails: parcel?.priceDetails || {
      basePrice,
      distanceCharge: distanceCharge > 0 ? distanceCharge : 0,
      serviceFee,
      total: totalPrice
    },
    status,
    deliveryStatus: parcel?.deliveryStatus || deliveryStatus
  };
};

const toCreateParcelRequest = (orderData) => {
  const parcelType = orderData.package?.size || orderData.size || 'Medium';
  const deliveryDate = orderData.deliveryDate || orderData.delivery?.date || new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return {
    pickupLocation: orderData.pickup?.address || 'Pickup Location',
    deliveryLocation: orderData.delivery?.address || 'Delivery Location',
    parcelType: parcelType.toUpperCase(),
    weight: parseFloat(orderData.package?.weight || orderData.weight) || 1.0,
    description: orderData.package?.description || orderData.description || 'Parcel Package',
    receiverName: orderData.receiverName || 'Receiver',
    receiverMobile: orderData.receiverMobile || orderData.receiverPhone || '9999999999',
    deliveryDate: deliveryDate
  };
};

export const SAMPLE_SENDER_PACKAGE = {
  package: {
    description: 'Engineering books',
    size: 'Medium',
    weight: '2',
    photos: [],
    specialInstructions: ['Keep Dry']
  },
  pickup: {
    address: 'Salem, Tamil Nadu',
    landmark: 'Near Salem Bus Stand',
    contact: 'I will be there'
  },
  delivery: {
    address: 'Chennai, Tamil Nadu',
    landmark: 'Near Chennai Central',
    contact: 'Sample Receiver (9876543210)'
  },
  distance: 336,
  priceDetails: PackageService.calculatePrice(336, 2, 'Medium'),
  paymentMethod: 'UPI',
  receiverName: 'Sample Receiver',
  receiverPhone: '9876543210'
};

export const SenderService = {
  autocompleteLocation: (query) => LocationService.autocomplete(query),

  calculatePackagePrice: (distanceKm, weightKg, size) =>
    PackageService.calculatePrice(distanceKm, weightKg, size),

  createOrder: async (orderData, appState) => {
    const parcel = await ParcelService.create(toCreateParcelRequest(orderData));
    const mapped = mapParcelToOrder(parcel);
    if (appState?.addOrderToState) {
      appState.addOrderToState(mapped);
    }
    return { success: true, order: mapped };
  },

  createSampleOrder: (appState) => SenderService.createOrder(SAMPLE_SENDER_PACKAGE, appState),

  payForOrder: async (orderId, amount, method, appState) => {
    const payload = {
      paymentMethod: method,
      amount: parseFloat(amount) || 0,
      transactionReference: `TXN_${Math.random().toString(36).substring(2, 10).toUpperCase()}`
    };
    const order = appState?.orders?.find(item => String(item.id) === String(orderId) || String(item.dbId) === String(orderId));
    const targetId = order?.dbId || orderId;
    if (!/^\d+$/.test(String(targetId))) {
      throw new Error('Payment requires the numeric parcel ID returned by the create parcel API.');
    }
    const payment = await PaymentService.create(targetId, payload);
    if (appState?.confirmPayment) appState.confirmPayment(orderId, method);
    return { success: true, transactionId: payment.transactionReference || payload.transactionReference };
  },

  getOrder: async (orderId, appState) => {
    try {
      const parcel = await ParcelService.getById(orderId);
      return { success: true, order: mapParcelToOrder(parcel) };
    } catch (error) {
      const order = appState?.orders?.find(item => String(item.id) === String(orderId));
      if (order) {
        return { success: true, order };
      }
      throw error;
    }
  }
};
