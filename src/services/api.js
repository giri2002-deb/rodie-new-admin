import { AdminService } from './adminService';
import { TravelerService } from './travelerService';
import { MessageService } from './messageService';
import { DeliveryService } from './deliveryService';
import { LocationService } from './locationService';
import { ParcelService } from './parcelService';
import { mapParcelToOrder } from './senderService';

export const OrderService = {
  getById: async (id, appState) => {
    try {
      const parcel = await ParcelService.getById(id);
      return { success: true, order: mapParcelToOrder(parcel) };
    } catch (error) {
      const order = appState?.orders?.find(item => String(item.id) === String(id));
      if (order) {
        return { success: true, order };
      }
      throw error;
    }
  }
};

export {
  AdminService,
  TravelerService,
  MessageService,
  DeliveryService,
  LocationService,
  ParcelService
};
