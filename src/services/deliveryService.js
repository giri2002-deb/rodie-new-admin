import { ParcelService } from './parcelService';
import { TravelerService } from './travelerService';

export const DeliveryService = {
  updateStatus: async (orderId, nextStatus, appState) => {
    let result;
    if (nextStatus === 'IN_TRANSIT') {
      result = await ParcelService.completeHandover(orderId);
    } else if (nextStatus === 'COMPLETED') {
      result = await ParcelService.completeParcel(orderId);
    } else {
      const order = appState?.orders?.find(o => String(o.id) === String(orderId));
      const targetId = order?.dbId || orderId;
      result = await ParcelService.updateStatus(targetId, nextStatus);
    }
    if (appState?.updateDeliveryStatus) appState.updateDeliveryStatus(orderId, nextStatus);
    return { success: true, data: result };
  },
  verifyOtp: async (orderId, otp, type, appState) => {
    if (type === 'pickup') {
      const result = await ParcelService.verifyPickup(orderId, otp);
      if (appState?.updateDeliveryStatus) appState.updateDeliveryStatus(orderId, 'Package Received');
      return { success: true, data: result };
    }
    
    const result = await ParcelService.verifyDelivery(orderId, otp);
    if (appState?.updateDeliveryStatus) appState.updateDeliveryStatus(orderId, 'Delivered');
    return { success: true, data: result };
  }
};
