import { LocationItem, ReturnHistoryItem, BoxDetail, ReturnRequest } from './types';

export const INITIAL_LOCATIONS: LocationItem[] = [
  { id: 'Container 102', boxCount: 0, productCount: 8, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: 'Mar 5, 2026 11:09 AM', lastReturnedAt: 'Jun 10, 2026 3:51 PM', lastReturnedBy: 'Tech', type: 'Container' },
  { id: 'Container 10', boxCount: 174, productCount: 11026, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: 'May 15, 2024 9:52 AM', lastReturnedAt: 'Jun 16, 2026 9:59 AM', lastReturnedBy: 'Tech', type: 'Container' },
  { id: 'Container 3', boxCount: 86, productCount: 3851, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: 'Nov 4, 2025 1:56 PM', lastReturnedAt: 'Jun 11, 2026 11:34 AM', lastReturnedBy: 'Tech', type: 'Container' },
  { id: 'Container 4', boxCount: 64, productCount: 2934, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'Jun 10, 2026 1:54 PM', lastReturnedBy: 'Tech', type: 'Container' },
  { id: 'Container 6', boxCount: 71, productCount: 5064, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'Jun 10, 2026 10:50 AM', lastReturnedBy: 'Tech', type: 'Container' },
  { id: 'Container 7', boxCount: 88, productCount: 4911, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'Jun 10, 2026 5:45 PM', lastReturnedBy: 'Tech', type: 'Container' },
  { id: 'Container 8', boxCount: 56, productCount: 3688, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'Jun 15, 2026 2:12 PM', lastReturnedBy: 'Tech', type: 'Container' },
  { id: 'Container 9', boxCount: 104, productCount: 5196, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'Jun 15, 2026 1:44 PM', lastReturnedBy: 'Tech', type: 'Container' },
  { id: 'Container 11', boxCount: 51, productCount: 3598, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: 'May 15, 2024 9:52 AM', lastReturnedAt: '-', lastReturnedBy: '-', type: 'Container' },
  { id: 'Container 13', boxCount: 219, productCount: 12269, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: 'Dec 15, 2025 11:21 AM', lastReturnedAt: '-', lastReturnedBy: '-', type: 'Container' },
  { id: 'RTN 14', boxCount: 0, productCount: 32, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: 'May 27, 2026 6:51 AM', lastReturnedAt: 'Jun 1, 2026 9:44 AM', lastReturnedBy: 'Tech', type: 'RTN' },
  { id: 'WAREHOUSE 2', boxCount: 93, productCount: 6660, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: '-', lastReturnedBy: '-', type: 'Warehouse' },
  { id: '101A1B', boxCount: 0, productCount: 0, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: '-', lastReturnedBy: '-', type: 'Shelf' },
  { id: '101A1F', boxCount: 22, productCount: 778, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'Jun 11, 2026 5:11 PM', lastReturnedBy: 'Tech', type: 'Shelf' },
  { id: '101A2B', boxCount: 13, productCount: 804, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'Jun 2, 2026 11:58 AM', lastReturnedBy: 'Tech', type: 'Shelf' },
  { id: '101A2F', boxCount: 10, productCount: 420, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'Jun 4, 2026 1:55 PM', lastReturnedBy: 'Tech', type: 'Shelf' },
  { id: '101A3B', boxCount: 17, productCount: 865, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'Jun 11, 2026 2:22 PM', lastReturnedBy: 'Tech', type: 'Shelf' },
  { id: '101A3F', boxCount: 9, productCount: 55, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: '-', lastReturnedBy: '-', type: 'Shelf' },
  { id: 'WAREHOUSE 6', boxCount: 81, productCount: 2888, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: 'May 28, 2026 5:43 PM', lastReturnedBy: 'Tech', type: 'Warehouse' },
  { id: 'WAREHOUSE 5', boxCount: 663, productCount: 19536, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: '-', lastReturnedBy: '-', type: 'Warehouse' },
  { id: 'WAREHOUSE 4', boxCount: 2234, productCount: 65630, createdAt: 'Mar 6, 2022 11:00 PM', updatedAt: '-', lastReturnedAt: '-', lastReturnedBy: '-', type: 'Warehouse' }
];

export const INITIAL_RETURN_HISTORY: ReturnHistoryItem[] = [
  {
    id: 'RET-2026-0042',
    locationId: 'Container 10',
    boxes: ['B-1042', 'B-1099'],
    products: [
      { sku: 'SKU-TEE-BLK-S', qty: 25, name: 'Classic Crew Tee (Black / S)' },
      { sku: 'SKU-HD-GRY-M', qty: 12, name: 'Premium Heavyweight Hoodie (Grey / M)' }
    ],
    operator: 'Alex Carter (Tech)',
    date: 'Jun 16, 2026 9:59 AM',
    status: 'Returned',
    reason: 'Excess Inventory Return to Main Depot',
    isUrgent: false,
    notes: 'Bulk stock consolidation to make room for summer releases.'
  },
  {
    id: 'RET-2026-0041',
    locationId: 'Container 8',
    boxes: ['B-3921'],
    products: [
      { sku: 'SKU-BAG-CAN-OS', qty: 40, name: 'Canvas Shopping Tote (Natural / One Size)' }
    ],
    operator: 'Sarah Jenkins (Tech)',
    date: 'Jun 15, 2026 2:12 PM',
    status: 'Returned',
    reason: 'Damaged / Water Damage Audit',
    isUrgent: true,
    notes: 'Slight box dampness found on inspection. Stock transferred for repackaging.'
  },
  {
    id: 'RET-2026-0040',
    locationId: 'Container 9',
    boxes: ['B-0112'],
    products: [
      { sku: 'SKU-CAP-NVY-OS', qty: 15, name: 'Structured Trucker Cap (Navy / One Size)' }
    ],
    operator: 'Michael Vance (Tech)',
    date: 'Jun 15, 2026 1:44 PM',
    status: 'Returned',
    reason: 'Quality Control Re-inspection',
    isUrgent: false,
    notes: 'Batch #492 requested for stitch-level review.'
  },
  {
    id: 'RET-2026-0039',
    locationId: 'Container 3',
    boxes: ['B-0086'],
    products: [
      { sku: 'SKU-JKT-DEN-XL', qty: 8, name: 'Raw Denim Trucker Jacket (Indigo / XL)' }
    ],
    operator: 'Alex Carter (Tech)',
    date: 'Jun 11, 2026 11:34 AM',
    status: 'Returned',
    reason: 'Store Return Processing',
    isUrgent: false,
    notes: 'Customer returned overstock units.'
  },
  {
    id: 'RET-2026-0038',
    locationId: '101A1F',
    boxes: ['B-0221'],
    products: [
      { sku: 'SKU-SND-BRW-10', qty: 5, name: 'Leather Footwear Sandals (Brown / 10)' }
    ],
    operator: 'Sarah Jenkins (Tech)',
    date: 'Jun 11, 2026 5:11 PM',
    status: 'Returned',
    reason: 'Product Recategorization',
    isUrgent: false,
    notes: 'Moved sandals to season-end clearance shelf.'
  },
  {
    id: 'RET-2026-0037',
    locationId: 'Container 102',
    boxes: ['B-0012'],
    products: [
      { sku: 'SKU-TEE-WHT-M', qty: 8, name: 'Classic Crew Tee (White / M)' }
    ],
    operator: 'David Smith (Tech)',
    date: 'Jun 10, 2026 3:51 PM',
    status: 'Returned',
    reason: 'Deduction Request',
    isUrgent: false,
    notes: 'Adjusting misplaced products.'
  },
  {
    id: 'RET-2026-0036',
    locationId: 'Container 4',
    boxes: ['B-0064'],
    products: [
      { sku: 'SKU-TEE-WHT-L', qty: 14, name: 'Classic Crew Tee (White / L)' }
    ],
    operator: 'Alex Carter (Tech)',
    date: 'Jun 10, 2026 1:54 PM',
    status: 'Returned',
    reason: 'Store Return Processing',
    isUrgent: false
  },
  {
    id: 'RET-2026-0035',
    locationId: 'Container 6',
    boxes: ['B-0071'],
    products: [
      { sku: 'SKU-HD-BLK-L', qty: 10, name: 'Premium Heavyweight Hoodie (Black / L)' }
    ],
    operator: 'David Smith (Tech)',
    date: 'Jun 10, 2026 10:50 AM',
    status: 'Returned',
    reason: 'Excess Inventory Return to Main Depot',
    isUrgent: false
  },
  {
    id: 'RET-2026-0034',
    locationId: 'Container 7',
    boxes: ['B-0088'],
    products: [
      { sku: 'SKU-TEE-BLK-XL', qty: 12, name: 'Classic Crew Tee (Black / XL)' }
    ],
    operator: 'Sarah Jenkins (Tech)',
    date: 'Jun 10, 2026 5:45 PM',
    status: 'Returned',
    reason: 'Product Recategorization',
    isUrgent: false
  },
  {
    id: 'RET-2026-0033',
    locationId: 'Container 10',
    boxes: ['B-0174'],
    products: [
      { sku: 'SKU-SND-BRW-11', qty: 15, name: 'Leather Footwear Sandals (Brown / 11)' }
    ],
    operator: 'David Smith (Tech)',
    date: 'Jun 2, 2026 11:58 AM',
    status: 'Processing',
    isUrgent: true,
    reason: 'Damaged / Water Damage Audit',
    notes: 'Awaiting pallet pick-up from Container 10.'
  },
  {
    id: 'RET-2026-0032',
    locationId: 'RTN 14',
    boxes: ['B-0014'],
    products: [
      { sku: 'SKU-HD-BLK-M', qty: 6, name: 'Premium Heavyweight Hoodie (Black / M)' }
    ],
    operator: 'David Smith (Tech)',
    date: 'Jun 1, 2026 9:44 AM',
    status: 'Approved',
    isUrgent: false,
    reason: 'Store Return Processing'
  },
  {
    id: 'RET-2026-0031',
    locationId: '101A2B',
    boxes: ['B-0130'],
    products: [
      { sku: 'SKU-TEE-WHT-S', qty: 20, name: 'Classic Crew Tee (White / S)' }
    ],
    operator: 'Michael Vance (Tech)',
    date: 'May 27, 2026 8:48 AM',
    status: 'Pending',
    isUrgent: false,
    reason: 'Excess Inventory Return to Main Depot',
    notes: 'Shelf 101A2B has exceeded target storage capacity.'
  }
];

export const MOCK_BOX_DETAILS: Record<string, BoxDetail[]> = {
  'Container 102': [
    {
      id: 'B-0012',
      skuCount: 1,
      totalQty: 8,
      products: [
        { sku: 'SKU-TEE-WHT-M', name: 'Classic Crew Tee (White / M)', qty: 8 }
      ]
    }
  ],
  'Container 10': [
    {
      id: 'B-1042',
      skuCount: 2,
      totalQty: 150,
      products: [
        { sku: 'SKU-TEE-BLK-S', name: 'Classic Crew Tee (Black / S)', qty: 100 },
        { sku: 'SKU-TEE-BLK-M', name: 'Classic Crew Tee (Black / M)', qty: 50 }
      ]
    },
    {
      id: 'B-1099',
      skuCount: 1,
      totalQty: 120,
      products: [
        { sku: 'SKU-HD-GRY-M', name: 'Premium Heavyweight Hoodie (Grey / M)', qty: 120 }
      ]
    }
  ],
  'Container 3': [
    {
      id: 'B-0086',
      skuCount: 3,
      totalQty: 75,
      products: [
        { sku: 'SKU-JKT-DEN-XL', name: 'Raw Denim Trucker Jacket (Indigo / XL)', qty: 25 },
        { sku: 'SKU-JKT-DEN-L', name: 'Raw Denim Trucker Jacket (Indigo / L)', qty: 30 },
        { sku: 'SKU-JKT-DEN-M', name: 'Raw Denim Trucker Jacket (Indigo / M)', qty: 20 }
      ]
    }
  ],
  'RTN 14': [
    {
      id: 'B-0014',
      skuCount: 1,
      totalQty: 32,
      products: [
        { sku: 'SKU-HD-BLK-M', name: 'Premium Heavyweight Hoodie (Black / M)', qty: 32 }
      ]
    }
  ],
  '101A1F': [
    {
      id: 'B-0221',
      skuCount: 1,
      totalQty: 22,
      products: [
        { sku: 'SKU-SND-BRW-10', name: 'Leather Footwear Sandals (Brown / 10)', qty: 22 }
      ]
    }
  ],
  '101A2B': [
    {
      id: 'B-0130',
      skuCount: 2,
      totalQty: 50,
      products: [
        { sku: 'SKU-TEE-WHT-S', name: 'Classic Crew Tee (White / S)', qty: 30 },
        { sku: 'SKU-TEE-BLK-XS', name: 'Classic Crew Tee (Black / XS)', qty: 20 }
      ]
    }
  ]
};

// Generic generator for containers that are not explicitly detailed above
export function getBoxDetailsForLocation(locationId: string): BoxDetail[] {
  if (MOCK_BOX_DETAILS[locationId]) {
    return MOCK_BOX_DETAILS[locationId];
  }
  
  // Deterministic generation based on string hashes
  let hash = 0;
  for (let i = 0; i < locationId.length; i++) {
    hash = locationId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const boxNum = Math.abs(hash % 4) + 1;
  const boxes: BoxDetail[] = [];
  
  const productPool = [
    { sku: 'SKU-TEE-WHT-S', name: 'Classic Crew Tee (White / S)' },
    { sku: 'SKU-TEE-BLK-M', name: 'Classic Crew Tee (Black / M)' },
    { sku: 'SKU-HD-NVY-L', name: 'Premium Heavyweight Hoodie (Navy / L)' },
    { sku: 'SKU-SND-BRW-11', name: 'Leather Footwear Sandals (Brown / 11)' },
    { sku: 'SKU-CAP-NVY-OS', name: 'Structured Trucker Cap (Navy / One Size)' },
    { sku: 'SKU-BAG-CAN-OS', name: 'Canvas Shopping Tote (Natural / OS)' },
    { sku: 'SKU-SND-BLK-09', name: 'Athletic Sports Sandals (Black / 09)' }
  ];

  for (let b = 0; b < boxNum; b++) {
    const boxId = `B-${Math.abs((hash + b * 27) % 9000) + 1000}`;
    const pIndex1 = Math.abs((hash + b) % productPool.length);
    const pIndex2 = (pIndex1 + 1) % productPool.length;
    
    boxes.push({
      id: boxId,
      skuCount: 2,
      totalQty: 45,
      products: [
        { sku: productPool[pIndex1].sku, name: productPool[pIndex1].name, qty: 25 },
        { sku: productPool[pIndex2].sku, name: productPool[pIndex2].name, qty: 20 }
      ]
    });
  }
  
  return boxes;
}

export const REASON_OPTIONS = [
  { value: 'Excess Inventory Return to Main Depot', label: 'Excess Inventory Return' },
  { value: 'Damaged / Water Damage Audit', label: 'Damaged / Wet Stock Transfer' },
  { value: 'Quality Control Re-inspection', label: 'Quality Control Audit' },
  { value: 'Store Return Processing', label: 'Store Return Processing' },
  { value: 'Product Recategorization', label: 'Product Recategorization' },
  { value: 'Deduction Request', label: 'Deduction / Stock Correction' }
];

export const INITIAL_RETURN_REQUESTS: ReturnRequest[] = [
  {
    id: '114',
    boxNumber: 'A010638, A010639',
    locationId: '101A1F',
    productSku: 'UNGU104XL',
    productName: 'Unbranded Tee Orange 4XL',
    style: '2000',
    color: 'ORANGE',
    size: '4XL',
    quantity: 12,
    value: '$37.20',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '126',
    boxNumber: 'a052408',
    locationId: '101A1F',
    productSku: 'UNGT2F3XL',
    productName: 'Unbranded Tee Forest Green 3XL',
    style: '5000',
    color: 'FOREST GREEN',
    size: '3XL',
    quantity: 36,
    value: '$194.40',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '127',
    boxNumber: 'A060297, A060298, A060299',
    locationId: '101A1F',
    productSku: 'UNGT1B5XL',
    productName: 'Unbranded Tee Black 5XL',
    style: '5000',
    color: 'BLACK',
    size: '5XL',
    quantity: 12,
    value: '$62.16',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '128',
    boxNumber: 'A060298',
    locationId: '101A1F',
    productSku: 'UNGT1B5XL',
    productName: 'Unbranded Tee Black 5XL',
    style: '5000',
    color: 'BLACK',
    size: '5XL',
    quantity: 12,
    value: '$62.16',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '129',
    boxNumber: '101, 102',
    locationId: '101A1F',
    productSku: 'UNGT2F3XL',
    productName: 'Unbranded Tee Forest Green 3XL',
    style: '5000',
    color: 'FOREST GREEN',
    size: '3XL',
    quantity: 36,
    value: '$194.04',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '130',
    boxNumber: '102',
    locationId: '101A1F',
    productSku: 'UNGT2F5XL',
    productName: 'Unbranded Tee Forest Green 5XL',
    style: '5000',
    color: 'FOREST GREEN',
    size: '5XL',
    quantity: 264,
    value: '$1,367.52',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '131',
    boxNumber: 'test-box-1005, test-box-1006, test-box-1007, test-box-1008',
    locationId: '101A1F',
    productSku: 'UNGT4N00M',
    productName: 'Unbranded Tee Light Blue M',
    style: '5000',
    color: 'LIGHT BLUE',
    size: 'M',
    quantity: 10,
    value: '$18.90',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '132',
    boxNumber: 'A060295',
    locationId: '101A1F',
    productSku: 'UNGH1B5XL',
    productName: 'Unbranded Tee Black 5XL',
    style: '18500',
    color: 'BLACK',
    size: '5XL',
    quantity: 12,
    value: '$62.16',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '133',
    boxNumber: 'A060296',
    locationId: '101A1F',
    productSku: 'UNGH1B5XL',
    productName: 'Unbranded Tee Black 5XL',
    style: '18500',
    color: 'BLACK',
    size: '5XL',
    quantity: 12,
    value: '$62.16',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '134',
    boxNumber: 'A060300',
    locationId: '101A1F',
    productSku: 'UNGH1B5XL',
    productName: 'Unbranded Tee Black 5XL',
    style: '18500',
    color: 'BLACK',
    size: '5XL',
    quantity: 12,
    value: '$62.16',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '125',
    boxNumber: 'a052407',
    locationId: '101A1F',
    productSku: 'UNGT2F3XL',
    productName: 'Unbranded Tee Forest Green 3XL',
    style: '5000',
    color: 'FOREST GREEN',
    size: '3XL',
    quantity: 36,
    value: '$194.40',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '124',
    boxNumber: 'a052405',
    locationId: '101A1F',
    productSku: 'UNGT2F3XL',
    productName: 'Unbranded Tee Forest Green 3XL',
    style: '5000',
    color: 'FOREST GREEN',
    size: '3XL',
    quantity: 36,
    value: '$194.40',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '115',
    boxNumber: 'A010656',
    locationId: '101A1F',
    productSku: 'UNGU1Q4XL',
    productName: 'Unbranded Tee Purple 4XL',
    style: '2000',
    color: 'PURPLE',
    size: '4XL',
    quantity: 12,
    value: '$0.00',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '116',
    boxNumber: 'A010668',
    locationId: '101A1F',
    productSku: 'UNGU4H5XL',
    productName: 'Unbranded Tee Sport Grey 5XL',
    style: '2000',
    color: 'SPORT GREY',
    size: '5XL',
    quantity: 12,
    value: '$0.00',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '117',
    boxNumber: 'A021701',
    locationId: '101A1F',
    productSku: 'UNGU105XL',
    productName: 'Unbranded Tee Orange 5XL',
    style: '2000',
    color: 'ORANGE',
    size: '5XL',
    quantity: 12,
    value: '$0.00',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '118',
    boxNumber: 'A044782',
    locationId: '101A1F',
    productSku: 'UNGU4YOXL',
    productName: 'Unbranded Tee Sand XL',
    style: '2000',
    color: 'SAND',
    size: 'XL',
    quantity: 72,
    value: '$156.24',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '119',
    boxNumber: 'A044784',
    locationId: '101A1F',
    productSku: 'UNGU4YOXL',
    productName: 'Unbranded Tee Sand XL',
    style: '2000',
    color: 'SAND',
    size: 'XL',
    quantity: 72,
    value: '$156.24',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '120',
    boxNumber: 'A052396',
    locationId: '101A1F',
    productSku: 'UNGUON5XL',
    productName: 'Unbranded Tee Indigo Blue 5XL',
    style: '2000',
    color: 'INDIGO BLUE',
    size: '5XL',
    quantity: 12,
    value: '$76.20',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '121',
    boxNumber: 'a052397',
    locationId: '101A1F',
    productSku: 'UNGUON5XL',
    productName: 'Unbranded Tee Indigo Blue 5XL',
    style: '2000',
    color: 'INDIGO BLUE',
    size: '5XL',
    quantity: 12,
    value: '$76.20',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '122',
    boxNumber: 'a052403',
    locationId: '101A1F',
    productSku: 'UNGT2F3XL',
    productName: 'Unbranded Tee Forest Green 3XL',
    style: '5000',
    color: 'FOREST GREEN',
    size: '3XL',
    quantity: 36,
    value: '$194.40',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  },
  {
    id: '123',
    boxNumber: 'a052404',
    locationId: '101A1F',
    productSku: 'UNGT2F3XL',
    productName: 'Unbranded Tee Forest Green 3XL',
    style: '5000',
    color: 'FOREST GREEN',
    size: '3XL',
    quantity: 36,
    value: '$194.40',
    reason: 'Store Return Processing',
    status: 'Returned',
    requestedBy: 'Tech',
    createdAt: 'Jun 28, 2026 5:14 PM',
    isUrgent: false
  }
];
