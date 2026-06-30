export type LocationType = 'Container' | 'RTN' | 'Warehouse' | 'Shelf';

export interface LocationItem {
  id: string;
  boxCount: number;
  productCount: number;
  createdAt: string;
  updatedAt: string;
  lastReturnedAt: string;
  lastReturnedBy: string;
  type: LocationType;
}

export type ReturnStatus = 'Pending' | 'Approved' | 'Processing' | 'Returned' | 'Cancelled';

export interface ReturnRequest {
  id: string;
  locationId: string;
  boxNumber: string;
  productSku: string;
  productName: string;
  style: string;
  color: string;
  size: string;
  quantity: number;
  value: string;
  reason: string;
  status: ReturnStatus;
  requestedBy: string;
  createdAt: string;
  notes?: string;
  isUrgent: boolean;
  attachments?: string[];
  destination?: string;
  products?: ModalProductRow[];
}

export interface ReturnHistoryItem {
  id: string;
  locationId: string;
  boxes: string[];
  products: {
    sku: string;
    qty: number;
    name: string;
  }[];
  operator: string;
  date: string;
  status: ReturnStatus;
  reason: string;
  isUrgent: boolean;
  notes?: string;
}

export interface BoxDetail {
  id: string;
  skuCount: number;
  totalQty: number;
  products: {
    sku: string;
    name: string;
    qty: number;
    image?: string;
  }[];
}

export interface ModalProductRow {
  id: string;
  selected: boolean;
  boxId: string;
  sku: string;
  style: string;
  color: string;
  size: string;
  quantity: number;
  boxQty: number;
}

