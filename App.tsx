import React, { useState, useMemo, useRef } from 'react';
import { 
  Search, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Filter, 
  ArrowLeft, 
  Plus, 
  Download, 
  Upload, 
  X, 
  Check, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Layers, 
  Clock, 
  User, 
  MapPin, 
  MoreHorizontal, 
  Package, 
  Printer, 
  RotateCcw, 
  FileSpreadsheet, 
  AlertCircle, 
  Inbox, 
  TrendingUp, 
  ShoppingCart, 
  Truck, 
  Settings, 
  HelpCircle, 
  Activity,
  Calendar,
  FileCheck,
  CheckCircle,
  Eye,
  EyeOff,
  Trash2,
  ExternalLink,
  Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LocationItem, ReturnHistoryItem, ReturnRequest, BoxDetail, ReturnStatus, LocationType, ModalProductRow } from './types';
import { INITIAL_LOCATIONS, INITIAL_RETURN_HISTORY, INITIAL_RETURN_REQUESTS, getBoxDetailsForLocation, REASON_OPTIONS } from './data';

function parseSkuDetails(sku: string, qty: number) {
  const cleanSku = sku.toUpperCase();
  let style = '2000';
  let color = 'BLACK';
  let size = 'M';
  let price = 5.14; // default base price
  
  if (cleanSku.includes('TEE')) {
    style = '2000';
    price = 3.10;
  } else if (cleanSku.includes('HD')) {
    style = '5000';
    price = 16.20;
  } else if (cleanSku.includes('JKT')) {
    style = '18500';
    price = 45.50;
  } else if (cleanSku.includes('SND')) {
    style = '8000';
    price = 12.00;
  } else if (cleanSku.includes('CAP')) {
    style = '4000';
    price = 8.50;
  } else if (cleanSku.includes('BAG')) {
    style = '3000';
    price = 4.00;
  } else if (cleanSku.startsWith('UNGU')) {
    style = '2000';
    color = 'ORANGE';
    size = '4XL';
    price = 3.10;
  } else if (cleanSku.startsWith('UNGT')) {
    style = '5000';
    color = 'FOREST GREEN';
    size = '3XL';
    price = 5.40;
  } else if (cleanSku.startsWith('UNGH')) {
    style = '18500';
    color = 'BLACK';
    size = '5XL';
    price = 5.18;
  }

  // extract color/size from SKU of format SKU-TEE-BLK-S or similar
  const parts = cleanSku.split('-');
  if (parts.length >= 4) {
    color = parts[2];
    size = parts[3];
  } else if (parts.length === 3) {
    color = parts[2];
    size = 'OS';
  }

  if (color === 'BLK') color = 'BLACK';
  if (color === 'WHT') color = 'WHITE';
  if (color === 'GRY') color = 'GREY';
  if (color === 'NVY') color = 'NAVY';
  if (color === 'BRW') color = 'BROWN';
  if (color === 'CAN') color = 'CANVAS';

  const value = qty * price;
  
  const getStandardSize = (rawSize: string): string => {
    const s = rawSize.toUpperCase().trim();
    const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
    if (validSizes.includes(s)) return s;
    if (s === 'OS' || s === 'O/S') return 'L';
    if (s === '09') return 'S';
    if (s === '10') return 'M';
    if (s === '11') return 'L';
    return 'M';
  };
  
  return { style, color, size: getStandardSize(size), value: `$${value.toFixed(2)}` };
}

const STYLE_OPTIONS = [
  { value: 'TEE', label: 'TEE (Classic Crew Tee)' },
  { value: 'HD', label: 'HD (Premium Heavyweight Hoodie)' },
  { value: 'BAG', label: 'BAG (Canvas Shopping Tote)' },
  { value: 'CAP', label: 'CAP (Structured Trucker Cap)' },
  { value: 'JKT', label: 'JKT (Raw Denim Trucker Jacket)' },
  { value: 'SND', label: 'SND (Sandals)' }
];

const COLOR_OPTIONS = [
  { value: 'BLK', label: 'BLK (Black)' },
  { value: 'GRY', label: 'GRY (Grey)' },
  { value: 'CAN', label: 'CAN (Canvas)' },
  { value: 'NVY', label: 'NVY (Navy)' },
  { value: 'DEN', label: 'DEN (Indigo/Denim)' },
  { value: 'BRW', label: 'BRW (Brown)' },
  { value: 'WHT', label: 'WHT (White)' }
];

const SIZE_OPTIONS = [
  { value: 'XS', label: 'XS' },
  { value: 'S', label: 'S' },
  { value: 'M', label: 'M' },
  { value: 'L', label: 'L' },
  { value: 'XL', label: 'XL' },
  { value: 'XXL', label: 'XXL' },
  { value: '3XL', label: '3XL' },
  { value: '4XL', label: '4XL' },
  { value: '5XL', label: '5XL' }
];

export default function App() {
  // Navigation & Workspace State
  const [currentWorkspace, setCurrentWorkspace] = useState<'Locations' | string>('Locations');
  const [activeTab, setActiveTab] = useState<'list' | 'request' | 'history'>('request');
  const [selectedBranch, setSelectedBranch] = useState('San Jose');
  const [currentUser] = useState('admin1');

  // Core Data States
  const [locations, setLocations] = useState<LocationItem[]>(INITIAL_LOCATIONS);
  const [returnHistory, setReturnHistory] = useState<ReturnHistoryItem[]>(INITIAL_RETURN_HISTORY);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>(() =>
    INITIAL_RETURN_REQUESTS.map((req, idx) => ({
      ...req,
      destination: idx % 3 === 0 
        ? 'Nike Global Services' 
        : idx % 3 === 1 
          ? 'Adidas Group Logistics' 
          : 'Puma Warehouse'
    }))
  );

  // Notifications/Toasts
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const triggerToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ==========================================
  // TAB 1: LIST STATE & FILTERS
  // ==========================================
  const [searchLocation, setSearchLocation] = useState('');
  const [searchProductSku, setSearchProductSku] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [appliedFilters, setAppliedFilters] = useState({
    location: '',
    sku: '',
    type: 'All'
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(25);

  const handleApplyFilters = () => {
    setAppliedFilters({
      location: searchLocation,
      sku: searchProductSku,
      type: filterType
    });
    setCurrentPage(1);
    triggerToast('Filters applied successfully', 'info');
  };

  const handleResetFilters = () => {
    setSearchLocation('');
    setSearchProductSku('');
    setFilterType('All');
    setAppliedFilters({
      location: '',
      sku: '',
      type: 'All'
    });
    setCurrentPage(1);
    triggerToast('Filters reset', 'info');
  };

  // Filter Locations Data
  const filteredLocations = useMemo(() => {
    return locations.filter(loc => {
      // Filter by location id
      if (appliedFilters.location && !loc.id.toLowerCase().includes(appliedFilters.location.toLowerCase())) {
        return false;
      }
      // Filter by type
      if (appliedFilters.type !== 'All') {
        if (appliedFilters.type === 'Container' && loc.type !== 'Container') return false;
        if (appliedFilters.type === 'RTN' && loc.type !== 'RTN') return false;
        if (appliedFilters.type === 'Warehouse' && loc.type !== 'Warehouse') return false;
        if (appliedFilters.type === 'Shelf' && loc.type !== 'Shelf') return false;
      }
      // Filter by SKU: matches if the location has boxes with that SKU (calculated dynamically)
      if (appliedFilters.sku) {
        const details = getBoxDetailsForLocation(loc.id);
        const hasSku = details.some(box => 
          box.products.some(p => p.sku.toLowerCase().includes(appliedFilters.sku.toLowerCase()) || p.name.toLowerCase().includes(appliedFilters.sku.toLowerCase()))
        );
        if (!hasSku) return false;
      }
      return true;
    });
  }, [locations, appliedFilters]);

  // Paginated Locations
  const totalItems = filteredLocations.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const paginatedLocations = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLocations.slice(start, start + itemsPerPage);
  }, [filteredLocations, currentPage, itemsPerPage]);

  // Modal and pagination states for simple request creation
  const [isAddRequestModalOpen, setIsAddRequestModalOpen] = useState(false);
  const [modalLocationId, setModalLocationId] = useState('');
  const [modalBoxId, setModalBoxId] = useState('');
  const [modalSku, setModalSku] = useState('');
  const [modalStyle, setModalStyle] = useState('');
  const [modalColor, setModalColor] = useState('');
  const [modalSize, setModalSize] = useState('');
  const [modalQty, setModalQty] = useState(1);
  const [modalAddMode, setModalAddMode] = useState<'sku' | 'custom'>('sku');
  const [modalBoxQty, setModalBoxQty] = useState(1);
  const [modalItemQty, setModalItemQty] = useState(72);
  const [hasValidated, setHasValidated] = useState(false);
  const [modalReason, setModalReason] = useState('Vendor Return');
  const [modalRequestedBy, setModalRequestedBy] = useState('Tech');
  const [isEmployeeLoggedIn, setIsEmployeeLoggedIn] = useState(true);
  const [modalIsUrgent, setModalIsUrgent] = useState(false);
  const [modalNotes, setModalNotes] = useState('');
  const [modalVendor, setModalVendor] = useState('');
  const [modalSearchBoxId, setModalSearchBoxId] = useState('');
  const [modalProducts, setModalProducts] = useState<ModalProductRow[]>([]);
  const [modalSeconds, setModalSeconds] = useState(0);
  const [isModalDragging, setIsModalDragging] = useState(false);
  const [requestSearchBoxSku, setRequestSearchBoxSku] = useState('');
  const [requestSearchDate, setRequestSearchDate] = useState('');
  const [selectedOperator, setSelectedOperator] = useState('');
  const [operatorSearchQuery, setOperatorSearchQuery] = useState('');
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isOperatorPickerOpen, setIsOperatorPickerOpen] = useState(false);
  const [pickerMonth, setPickerMonth] = useState(5); // June (0-indexed)
  const [pickerYear, setPickerYear] = useState(2026);
  const [requestPage, setRequestPage] = useState(1);
  const requestItemsPerPage = 25;

  // Fulfill Request states
  const [isFulfillModalOpen, setIsFulfillModalOpen] = useState(false);
  const [fulfillTargetRequest, setFulfillTargetRequest] = useState<ReturnRequest | null>(null);
  const [fulfillEmployeeId, setFulfillEmployeeId] = useState('');
  const [isFulfillEmployeeLoggedIn, setIsFulfillEmployeeLoggedIn] = useState(false);
  const [fulfillScannedBoxId, setFulfillScannedBoxId] = useState('');
  const [fulfillScannedBoxes, setFulfillScannedBoxes] = useState<{
    id: string;
    boxId: string;
    styleDesc: string;
    itemQty: number;
    isRequested: boolean;
  }[]>([]);
  const [savedFulfillProgress, setSavedFulfillProgress] = useState<Record<string, {
    id: string;
    boxId: string;
    styleDesc: string;
    itemQty: number;
    isRequested: boolean;
  }[]>>({});

  // Modal elapsed timer
  React.useEffect(() => {
    if (!isAddRequestModalOpen) {
      setModalSeconds(0);
      return;
    }
    const interval = setInterval(() => {
      setModalSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isAddRequestModalOpen]);

  // Load default products when location changes
  React.useEffect(() => {
    if (!isAddRequestModalOpen) return;
    const locId = modalLocationId || 'Container 6';
    const boxes = getBoxDetailsForLocation(locId);
    const flattened: ModalProductRow[] = [];
    let idx = 1;
    boxes.forEach(box => {
      box.products.forEach(p => {
        const parsed = parseSkuDetails(p.sku, p.qty);
        // We only want 1 or 2 cases of incomplete quantities.
        // Let's set the first 2 rows to 25 and 20 respectively, and all subsequent rows to 72.
        const isFirstTwo = idx <= 2;
        const finalQty = isFirstTwo ? (idx === 1 ? 25 : 20) : 72;
        flattened.push({
          id: `row-${idx++}-${Date.now()}`,
          selected: true,
          boxId: box.id,
          sku: p.sku,
          style: parsed.style,
          color: parsed.color,
          size: parsed.size,
          quantity: finalQty,
          boxQty: 1
        });
      });
    });
    setModalProducts(flattened);
    if (!modalVendor) {
      setModalVendor('SSActivewear');
    }
  }, [isAddRequestModalOpen, modalLocationId]);

  // Unique operators for filter dropdown
  const uniqueOperators = useMemo(() => {
    const ops = new Set<string>();
    returnRequests.forEach(req => {
      if (req.requestedBy) {
        ops.add(req.requestedBy.trim());
      }
    });
    return Array.from(ops);
  }, [returnRequests]);

  // Filter and paginated Return Requests for Tab 2
  const filteredRequests = useMemo(() => {
    return returnRequests.filter(req => {
      const matchBoxSku = !requestSearchBoxSku
        ? true
        : req.boxNumber.toLowerCase().includes(requestSearchBoxSku.toLowerCase()) ||
          req.productSku.toLowerCase().includes(requestSearchBoxSku.toLowerCase());
      
      const reqDateOnly = req.createdAt.split(' ').slice(0, 3).join(' ').toLowerCase();
      const matchDate = !requestSearchDate
        ? true
        : reqDateOnly.includes(requestSearchDate.toLowerCase()) ||
          req.createdAt.toLowerCase().includes(requestSearchDate.toLowerCase());

      const matchOperator = !selectedOperator
        ? true
        : req.requestedBy.trim().toLowerCase() === selectedOperator.trim().toLowerCase();

      return matchBoxSku && matchDate && matchOperator;
    });
  }, [returnRequests, requestSearchBoxSku, requestSearchDate, selectedOperator]);

  const paginatedRequests = useMemo(() => {
    const start = (requestPage - 1) * requestItemsPerPage;
    return filteredRequests.slice(start, start + requestItemsPerPage);
  }, [filteredRequests, requestPage]);

  const totalRequestPages = Math.ceil(filteredRequests.length / requestItemsPerPage) || 1;

  // Modals & Panels States
  const [selectedBoxLocation, setSelectedBoxLocation] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [activeHistoryFilter, setActiveHistoryFilter] = useState<'All' | ReturnStatus>('All');
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<ReturnHistoryItem | null>(null);

  // Return History Cloned Screen States
  const [historySearchId, setHistorySearchId] = useState('');
  const [historyLocation, setHistoryLocation] = useState('All');
  const [historyStartDate, setHistoryStartDate] = useState('');
  const [historyEndDate, setHistoryEndDate] = useState('');

  // Applied filter states
  const [appliedHistoryFilters, setAppliedHistoryFilters] = useState({
    searchId: '',
    location: 'All',
    startDate: '',
    endDate: ''
  });

  const [historyPage, setHistoryPage] = useState(1);
  const [historyItemsPerPage, setHistoryItemsPerPage] = useState<number>(25);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [simulatedImportData, setSimulatedImportData] = useState<{
    locations: any[];
    isValid: boolean;
  } | null>(null);

  // ==========================================
  // TAB 2: RETURN REQUEST FORM STATE
  // ==========================================
  const [reqLocationId, setReqLocationId] = useState('');
  const [locationSearchOpen, setLocationSearchOpen] = useState(false);
  const [selectedBoxId, setSelectedBoxId] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<{ [sku: string]: { qty: number; name: string; checked: boolean; max: number } }>({});
  const [reqReason, setReqReason] = useState('');
  const [reqNotes, setReqNotes] = useState('');
  const [reqIsUrgent, setReqIsUrgent] = useState(false);
  const [uploadedRequestFiles, setUploadedRequestFiles] = useState<string[]>([]);

  // New Creation Form states
  const [isCreatingRequest, setIsCreatingRequest] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [vendor, setVendor] = useState('');
  const [importMethod, setImportMethod] = useState<'csv' | 'manual'>('csv');
  const [manualSku, setManualSku] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualQty, setManualQty] = useState(1);
  const [importedProducts, setImportedProducts] = useState<{ sku: string; name: string; qty: number }[]>([]);

  // Get current available boxes for Tab 2 form based on selected Location
  const availableBoxes = useMemo(() => {
    if (!reqLocationId) return [];
    return getBoxDetailsForLocation(reqLocationId);
  }, [reqLocationId]);

  // Handle Box change in Tab 2 Form
  const handleBoxSelect = (boxId: string) => {
    setSelectedBoxId(boxId);
    const box = availableBoxes.find(b => b.id === boxId);
    if (box) {
      const initialProds: typeof selectedProducts = {};
      box.products.forEach(p => {
        initialProds[p.sku] = {
          qty: p.qty,
          name: p.name,
          checked: true,
          max: p.qty
        };
      });
      setSelectedProducts(initialProds);
    } else {
      setSelectedProducts({});
    }
  };

  // Modal computations
  const modalAvailableBoxes = useMemo(() => {
    if (!modalLocationId) return [];
    return getBoxDetailsForLocation(modalLocationId);
  }, [modalLocationId]);

  const modalAvailableSkus = useMemo(() => {
    if (!modalLocationId || !modalBoxId) return [];
    const box = modalAvailableBoxes.find(b => b.id === modalBoxId);
    return box ? box.products : [];
  }, [modalLocationId, modalBoxId, modalAvailableBoxes]);

  // Submit Simple Return Request from Modal
  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedProducts = modalProducts;
    if (selectedProducts.length === 0) {
      triggerToast('Please add at least one box to return.', 'error');
      return;
    }
    
    // Check for any incomplete boxes (quantity < boxQty * 72)
    const hasIncompleteBox = selectedProducts.some(p => p.quantity < p.boxQty * 72);
    if (hasIncompleteBox && !hasValidated) {
      setHasValidated(true);
      triggerToast('Warning: Incomplete quantities detected. Some items do not have a full box (72 items/box). Please review the highlighted rows and click Confirm again to submit anyway.', 'info');
      return;
    }

    if (!modalReason) {
      triggerToast('Please specify a reason', 'error');
      return;
    }

    // Generate consecutive ID
    const nextId = String(Math.max(...returnRequests.map(r => parseInt(r.id) || 100)) + 1);

    const firstProduct = selectedProducts[0];
    const newRequest: ReturnRequest = {
      id: nextId,
      locationId: modalLocationId || 'Container 6',
      boxNumber: Array.from(new Set(selectedProducts.map(p => p.boxId))).join(', '),
      productSku: firstProduct.sku,
      productName: firstProduct.sku + ` (${firstProduct.style} / ${firstProduct.color} / ${firstProduct.size})` + (selectedProducts.length > 1 ? ` (+${selectedProducts.length - 1} items)` : ''),
      style: firstProduct.style,
      color: firstProduct.color,
      size: firstProduct.size,
      quantity: selectedProducts.reduce((sum, p) => sum + p.quantity, 0),
      value: '$' + (selectedProducts.reduce((sum, p) => sum + (p.quantity * 5.14), 0)).toFixed(2),
      reason: modalReason,
      status: 'Pending',
      requestedBy: modalRequestedBy || 'Tech',
      createdAt: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }),
      isUrgent: modalIsUrgent,
      notes: modalNotes,
      destination: modalVendor || 'SSActivewear',
      products: selectedProducts.map(p => ({ ...p }))
    };

    setReturnRequests([newRequest, ...returnRequests]);

    // Sync return history state too
    const newHistoryItem: ReturnHistoryItem = {
      id: `RET-2026-${String(returnHistory.length + 43).padStart(4, '0')}`,
      locationId: modalLocationId || 'Container 6',
      boxes: Array.from(new Set(selectedProducts.map(p => p.boxId))),
      products: selectedProducts.map(p => ({ sku: p.sku, qty: p.quantity, name: `${p.sku} (${p.style} / ${p.color} / ${p.size})` })),
      operator: `${modalRequestedBy || 'Tech'} (Operator)`,
      date: newRequest.createdAt,
      status: 'Pending',
      reason: modalReason,
      isUrgent: modalIsUrgent,
      notes: modalNotes
    };
    setReturnHistory([newHistoryItem, ...returnHistory]);

    // Reset Modal fields
    setModalLocationId('');
    setModalBoxId('');
    setModalSku('');
    setModalStyle('');
    setModalColor('');
    setModalSize('');
    setModalQty(1);
    setModalAddMode('sku');
    setModalBoxQty(1);
    setModalItemQty(72);
    setHasValidated(false);
    setModalReason('Vendor Return');
    setModalRequestedBy('Tech');
    setIsEmployeeLoggedIn(true);
    setModalIsUrgent(false);
    setModalNotes('');
    setModalVendor('');
    setModalSearchBoxId('');
    setModalProducts([]);
    
    setIsAddRequestModalOpen(false);
    triggerToast(`Request #${nextId} added successfully!`, 'success');
  };

  const handleToggleRowSelection = (rowId: string) => {
    setModalProducts(prev => prev.map(p => {
      if (p.id === rowId) {
        return { ...p, selected: !p.selected };
      }
      return p;
    }));
  };

  const handleToggleAllRows = (checked: boolean) => {
    setModalProducts(prev => prev.map(p => ({ ...p, selected: checked })));
  };

  const handleAddRowManually = () => {
    let cleanSku = '';
    let style = '';
    let color = '';
    let size = '';

    if (modalAddMode === 'sku') {
      if (!modalSku.trim()) {
        triggerToast('Please enter a SKU.', 'error');
        return;
      }
      cleanSku = modalSku.trim().toUpperCase();
      const parts = cleanSku.split('-');
      
      // Parse style, color, size from SKU
      // e.g. SKU-BAG-CAN-OS
      style = 'N/A';
      color = 'N/A';
      size = 'O/S';
      
      if (parts.length >= 4) {
        style = parts[1];
        color = parts[2];
        size = parts[3];
      } else if (parts.length === 3) {
        style = parts[0];
        color = parts[1];
        size = parts[2];
      } else if (parts.length === 2) {
        style = parts[0];
        color = parts[1];
      } else if (parts.length === 1) {
        style = parts[0];
      }
    } else {
      if (!modalStyle.trim()) {
        triggerToast('Please select a Style.', 'error');
        return;
      }
      if (!modalColor.trim()) {
        triggerToast('Please select a Color.', 'error');
        return;
      }
      if (!modalSize.trim()) {
        triggerToast('Please select a Size.', 'error');
        return;
      }
      style = modalStyle.trim().toUpperCase();
      color = modalColor.trim().toUpperCase();
      size = modalSize.trim().toUpperCase();
      cleanSku = `SKU-${style}-${color}-${size}`;
    }

    const getStandardSize = (rawSize: string): string => {
      const s = rawSize.toUpperCase().trim();
      const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
      if (validSizes.includes(s)) return s;
      if (s === 'OS' || s === 'O/S') return 'L';
      if (s === '09') return 'S';
      if (s === '10') return 'M';
      if (s === '11') return 'L';
      return 'M';
    };

    const standardSize = getStandardSize(size);
    
    // update cleanSku if we built it manually
    if (modalAddMode !== 'sku') {
      cleanSku = `SKU-${style}-${color}-${standardSize}`;
    }

    const calculatedQty = modalBoxQty * 72;
    const newId = `row-manual-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setModalProducts(prev => [
      ...prev,
      {
        id: newId,
        selected: true,
        boxId: 'B-NEW',
        sku: cleanSku,
        style: style,
        color: color,
        size: standardSize,
        quantity: calculatedQty,
        boxQty: modalBoxQty
      }
    ]);
    triggerToast('Added row to Return list!', 'success');
    
    // Clear inputs except defaults
    setModalSku('');
    setModalStyle('');
    setModalColor('');
    setModalSize('');
    setModalBoxQty(1);
    setModalItemQty(72);
  };

  const handleDeleteRow = (rowId: string) => {
    setModalProducts(prev => prev.filter(p => p.id !== rowId));
    triggerToast('Product row deleted', 'info');
  };

  const parseFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;
      
      const lines = text.split(/\r?\n/);
      const parsedRows: ModalProductRow[] = [];
      let index = Date.now();
      
      lines.forEach((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        
        // Skip headers
        const lower = trimmed.toLowerCase();
        if (lineIdx === 0 && (lower.includes('box') || lower.includes('sku') || lower.includes('quantity') || lower.includes('qty'))) {
          return;
        }
        
        const cols = trimmed.split(/[,\t;]+/);
        if (cols.length >= 2) {
          const boxId = cols[0]?.replace(/^["']|["']$/g, '').trim() || 'A026818';
          const sku = cols[1]?.replace(/^["']|["']$/g, '').trim() || 'UNPT9B00S';
          const style = cols[2]?.replace(/^["']|["']$/g, '').trim() || '3001';
          const color = cols[3]?.replace(/^["']|["']$/g, '').trim() || 'SOLID BLACK';
          const size = cols[4]?.replace(/^["']|["']$/g, '').trim() || 'M';
          const quantity = parseInt(cols[5]?.replace(/^["']|["']$/g, '').trim() || '72') || 72;
          
          parsedRows.push({
            id: `row-csv-${index++}`,
            selected: true,
            boxId,
            sku,
            style,
            color,
            size,
            quantity,
            boxQty: Math.max(1, Math.ceil(quantity / 72))
          });
        }
      });
      
      if (parsedRows.length > 0) {
        setModalProducts(prev => [...prev, ...parsedRows]);
        triggerToast(`Spreadsheet imported! Added ${parsedRows.length} items.`, 'success');
      } else {
        triggerToast('No valid rows found. Format must be: Box ID, SKU, Style, Color, Size, Quantity', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleSpreadsheetUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    parseFile(file);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsModalDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      parseFile(file);
    }
  };

  const modalFilteredProducts = useMemo(() => {
    return modalProducts.filter(p => {
      if (!modalSearchBoxId) return true;
      const q = modalSearchBoxId.toLowerCase();
      return p.boxId.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }, [modalProducts, modalSearchBoxId]);

  const modalSelectedCount = useMemo(() => modalProducts.filter(p => p.selected).length, [modalProducts]);
  const modalTotalCount = useMemo(() => modalProducts.length, [modalProducts]);
  const modalSelectedQty = useMemo(() => modalProducts.filter(p => p.selected).reduce((sum, p) => sum + p.quantity, 0), [modalProducts]);

  const getRequestProducts = (req: ReturnRequest | null): ModalProductRow[] => {
    if (!req) return [];
    if (req.products && req.products.length > 0) {
      return req.products;
    }
    
    // Split boxNumber by comma to support multiple expected boxes
    const boxIds = req.boxNumber ? req.boxNumber.split(',').map(b => b.trim()).filter(Boolean) : ['N/A'];
    
    // Distribute quantity across boxes
    const totalQty = req.quantity;
    const qtyPerBox = Math.ceil(totalQty / boxIds.length);
    
    return boxIds.map((bId, idx) => {
      // Last box gets the remaining quantity
      const boxQty = idx === boxIds.length - 1 ? (totalQty - (qtyPerBox * idx)) : qtyPerBox;
      return {
        id: `fallback-${req.id}-${bId}`,
        selected: true,
        boxId: bId,
        sku: req.productSku,
        style: req.style,
        color: req.color,
        size: req.size,
        quantity: boxQty,
        boxQty: 1
      };
    });
  };

  const handleOpenFulfillModal = (item: ReturnRequest) => {
    setFulfillTargetRequest(item);
    
    // Auto login if already logged in in main employee field
    if (isEmployeeLoggedIn && modalRequestedBy.trim()) {
      setFulfillEmployeeId(modalRequestedBy);
      setIsFulfillEmployeeLoggedIn(true);
    } else {
      setFulfillEmployeeId('');
      setIsFulfillEmployeeLoggedIn(false);
    }
    
    setFulfillScannedBoxes(savedFulfillProgress[item.id] || []);
    setFulfillScannedBoxId('');
    setIsFulfillModalOpen(true);
  };

  const handleSaveProgress = () => {
    if (fulfillTargetRequest) {
      setSavedFulfillProgress(prev => ({
        ...prev,
        [fulfillTargetRequest.id]: fulfillScannedBoxes
      }));
      triggerToast(`Saved progress for Request #${fulfillTargetRequest.id}`, 'success');
    }
    setIsFulfillModalOpen(false);
    setFulfillTargetRequest(null);
    setFulfillScannedBoxes([]);
    setFulfillScannedBoxId('');
  };

  const handleCloseFulfillModal = () => {
    setIsFulfillModalOpen(false);
    setFulfillTargetRequest(null);
    setFulfillScannedBoxes([]);
    setFulfillScannedBoxId('');
  };

  const getBoxStatus = (scanned: { boxId: string; itemQty: number }) => {
    const requested = getRequestProducts(fulfillTargetRequest);
    // Find expected product row that matches this boxId
    const matched = requested.find(
      r => r.boxId.toUpperCase() === scanned.boxId.toUpperCase()
    );

    if (!matched) {
      // Unrequested box is considered excess (Yellow)
      return {
        code: 'yellow' as const,
        label: 'Excess / Unrequested (Thừa)',
        desc: 'Unrequested box ID scanned. Staff needs to delete this box.'
      };
    }

    const expectedQty = matched.quantity;
    if (scanned.itemQty === expectedQty) {
      return {
        code: 'green' as const,
        label: 'OK (Đủ qty)',
        desc: 'Quantity matches expected requested quantity exactly.'
      };
    } else if (scanned.itemQty > expectedQty) {
      return {
        code: 'yellow' as const,
        label: 'Excess / Over (Thừa)',
        desc: `Scanned ${scanned.itemQty} items, exceeds expected ${expectedQty}. Staff needs to delete/adjust.`
      };
    } else {
      return {
        code: 'red' as const,
        label: 'Deficit / Under (Thiếu)',
        desc: `Scanned ${scanned.itemQty} items, less than expected ${expectedQty}. Staff needs to delete/adjust.`
      };
    }
  };

  const handleUpdateScannedBoxQty = (id: string, newQty: number) => {
    setFulfillScannedBoxes(prev =>
      prev.map(box =>
        box.id === id ? { ...box, itemQty: newQty } : box
      )
    );
  };

  const handleScanBox = () => {
    if (!fulfillScannedBoxId.trim()) {
      triggerToast('Please scan or enter a Box ID.', 'error');
      return;
    }

    const cleanBoxId = fulfillScannedBoxId.trim().toUpperCase();
    const requested = getRequestProducts(fulfillTargetRequest);
    
    // Check if this Box ID is matching any requested product's boxId
    const matchingProducts = requested.filter(r => r.boxId.toUpperCase() === cleanBoxId);
    const isRequested = matchingProducts.length > 0;

    if (!isRequested) {
      triggerToast(`Warning: Box ID ${cleanBoxId} is not requested in this return request.`, 'info');
    }

    // See if already in scanned list
    setFulfillScannedBoxes(prev => {
      const exists = prev.some(box => box.boxId.toUpperCase() === cleanBoxId);
      if (exists) {
        triggerToast(`Box ID ${cleanBoxId} is already scanned!`, 'info');
        return prev;
      }

      // Determine contents description and total qty inside this box
      let styleDesc = '';
      let itemQty = 0;

      if (isRequested) {
        styleDesc = matchingProducts.map(p => `${p.sku} (${p.size})`).join(', ');
        itemQty = matchingProducts.reduce((sum, p) => sum + p.quantity, 0);
      } else {
        // Try looking up in the database / mock details
        const details = getBoxDetailsForLocation(fulfillTargetRequest?.locationId || '');
        const foundBox = details.find(b => b.id.toUpperCase() === cleanBoxId);
        if (foundBox) {
          styleDesc = foundBox.products.map(p => `${p.sku}`).join(', ');
          itemQty = foundBox.totalQty;
        } else {
          styleDesc = 'Custom Box / Non-standard items';
          itemQty = 72;
        }
      }

      triggerToast(`Scanned Box ID: ${cleanBoxId}`, 'success');
      return [
        ...prev,
        {
          id: `scan-box-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          boxId: cleanBoxId,
          styleDesc,
          itemQty,
          isRequested
        }
      ];
    });

    setFulfillScannedBoxId('');

    // Auto-focus input after a tiny timeout
    setTimeout(() => {
      const inp = document.getElementById('fulfill-box-id-input');
      if (inp) inp.focus();
    }, 50);
  };

  const handleDeleteScannedBox = (id: string) => {
    setFulfillScannedBoxes(prev => prev.filter(box => box.id !== id));
    triggerToast('Scanned Box ID removed.', 'info');
  };

  const handleSubmitFulfill = () => {
    if (!fulfillTargetRequest) return;
    if (!isFulfillEmployeeLoggedIn || !fulfillEmployeeId.trim()) {
      triggerToast('Please scan or enter an Employee ID to fulfill.', 'error');
      return;
    }
    if (fulfillScannedBoxes.length === 0) {
      triggerToast('Please scan/add at least one Box ID to fulfill.', 'error');
      return;
    }

    // Validate if there are any Yellow or Red boxes
    const hasInvalid = fulfillScannedBoxes.some(box => {
      const status = getBoxStatus(box);
      return status.code !== 'green';
    });

    if (hasInvalid) {
      triggerToast('Please delete or correct any Red or Yellow boxes before completing fulfillment.', 'error');
      return;
    }

    // Set return request status to 'Returned'
    setReturnRequests(prev =>
      prev.map(r => r.id === fulfillTargetRequest.id ? { ...r, status: 'Returned' } : r)
    );

    triggerToast(`Request #${fulfillTargetRequest.id} successfully fulfilled and completed!`, 'success');
    handleCloseFulfillModal();
  };

  // Submit Return Request
  const handleSubmitReturnRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId) {
      triggerToast('Please scan or enter a valid Employee ID', 'error');
      return;
    }
    if (!vendor) {
      triggerToast('Please select a vendor', 'error');
      return;
    }
    if (!reqLocationId) {
      triggerToast('Please select a valid location', 'error');
      return;
    }
    if (!selectedBoxId) {
      triggerToast('Please select a box', 'error');
      return;
    }
    
    const productsToReturn = importedProducts.length > 0
      ? importedProducts
      : (Object.entries(selectedProducts) as [string, { qty: number; name: string; checked: boolean; max: number }][])
          .filter(([_, data]) => data.checked && data.qty > 0)
          .map(([sku, data]) => ({
            sku,
            qty: data.qty,
            name: data.name
          }));

    if (productsToReturn.length === 0) {
      triggerToast('Please import or select at least one product with quantity > 0', 'error');
      return;
    }

    if (!reqReason) {
      triggerToast('Please specify a reason for return', 'error');
      return;
    }

    const newRequestId = `RET-2026-${String(returnHistory.length + 43).padStart(4, '0')}`;
    const newHistoryItem: ReturnHistoryItem = {
      id: newRequestId,
      locationId: reqLocationId,
      boxes: [selectedBoxId],
      products: productsToReturn,
      operator: `${employeeId} (${vendor})`,
      date: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }),
      status: 'Pending',
      reason: reqReason,
      isUrgent: reqIsUrgent,
      notes: reqNotes
    };

    // Update return history state
    setReturnHistory([newHistoryItem, ...returnHistory]);

    // Update locations list to reflect new "Last returned" info
    setLocations(prevLocs => prevLocs.map(loc => {
      if (loc.id === reqLocationId) {
        return {
          ...loc,
          lastReturnedAt: newHistoryItem.date,
          lastReturnedBy: employeeId
        };
      }
      return loc;
    }));

    // Reset Form
    setReqLocationId('');
    setSelectedBoxId('');
    setSelectedProducts({});
    setReqReason('');
    setReqNotes('');
    setReqIsUrgent(false);
    setUploadedRequestFiles([]);
    setEmployeeId('');
    setVendor('');
    setImportedProducts([]);
    setIsCreatingRequest(false);

    // Show success & redirect
    triggerToast(`Request ${newRequestId} submitted successfully!`, 'success');
    setActiveTab('history');
  };

  // Drag and drop handlers for Import
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImportFile(e.dataTransfer.files[0]);
    }
  };

  const processImportFile = (file: File) => {
    setImportFile(file);
    // Simulate reading & validating file
    const mockImported = [
      { id: 'Container 150', boxCount: 12, productCount: 420, type: 'Container', status: 'Valid' },
      { id: 'Container 151', boxCount: 8, productCount: 310, type: 'Container', status: 'Valid' },
      { id: 'RTN 22', boxCount: 2, productCount: 64, type: 'RTN', status: 'Valid' },
      { id: '101B4A', boxCount: 0, productCount: 0, type: 'Shelf', status: 'Valid' },
      { id: 'INVALID-LOC-ID-999', boxCount: -1, productCount: 0, type: 'Container', status: 'Error (Invalid ID format)' }
    ];
    setSimulatedImportData({
      locations: mockImported,
      isValid: true
    });
    triggerToast(`Loaded ${file.name} for validation`, 'info');
  };

  const executeImport = () => {
    if (!simulatedImportData) return;
    
    const validItems = simulatedImportData.locations
      .filter(item => !item.status.includes('Error'))
      .map(item => ({
        id: item.id,
        boxCount: item.boxCount < 0 ? 0 : item.boxCount,
        productCount: item.productCount,
        createdAt: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }),
        updatedAt: '-',
        lastReturnedAt: '-',
        lastReturnedBy: '-',
        type: item.type as LocationType
      }));

    setLocations([...validItems, ...locations]);
    triggerToast(`Successfully imported ${validItems.length} locations!`, 'success');
    setIsImportModalOpen(false);
    setImportFile(null);
    setSimulatedImportData(null);
  };

  // Return History Cloned Screen Memoized Computations
  const parseCreatedAtDate = (dateStr: string): Date | null => {
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) return d;
    } catch (e) {}
    return null;
  };

  const historyItems = useMemo(() => {
    return returnRequests.filter(req => req.status === 'Returned');
  }, [returnRequests]);

  const uniqueHistoryLocations = useMemo(() => {
    const locs = new Set<string>();
    historyItems.forEach(item => {
      if (item.locationId) {
        locs.add(item.locationId);
      }
    });
    return Array.from(locs).sort();
  }, [historyItems]);

  const filteredHistoryItems = useMemo(() => {
    return historyItems.filter(req => {
      // 1. Search Request ID
      if (appliedHistoryFilters.searchId) {
        if (!req.id.toLowerCase().includes(appliedHistoryFilters.searchId.toLowerCase())) {
          return false;
        }
      }

      // 2. Location
      if (appliedHistoryFilters.location !== 'All') {
        if (req.locationId !== appliedHistoryFilters.location) {
          return false;
        }
      }

      // 3. Date Range
      if (appliedHistoryFilters.startDate || appliedHistoryFilters.endDate) {
        const reqDate = parseCreatedAtDate(req.createdAt);
        if (reqDate) {
          const reqTime = new Date(reqDate.getFullYear(), reqDate.getMonth(), reqDate.getDate()).getTime();
          if (appliedHistoryFilters.startDate) {
            const startTime = new Date(appliedHistoryFilters.startDate).getTime();
            if (reqTime < startTime) return false;
          }
          if (appliedHistoryFilters.endDate) {
            const endTime = new Date(appliedHistoryFilters.endDate).getTime();
            if (reqTime > endTime) return false;
          }
        }
      }

      return true;
    });
  }, [historyItems, appliedHistoryFilters]);

  const paginatedHistoryItems = useMemo(() => {
    const start = (historyPage - 1) * historyItemsPerPage;
    return filteredHistoryItems.slice(start, start + historyItemsPerPage);
  }, [filteredHistoryItems, historyPage, historyItemsPerPage]);

  const totalHistoryPages = Math.ceil(filteredHistoryItems.length / historyItemsPerPage) || 1;

  const handleApplyHistoryFilters = () => {
    setAppliedHistoryFilters({
      searchId: historySearchId,
      location: historyLocation,
      startDate: historyStartDate,
      endDate: historyEndDate
    });
    setHistoryPage(1);
  };

  const handleClearHistoryFilters = () => {
    setHistorySearchId('');
    setHistoryLocation('All');
    setHistoryStartDate('');
    setHistoryEndDate('');
    setAppliedHistoryFilters({
      searchId: '',
      location: 'All',
      startDate: '',
      endDate: ''
    });
    setHistoryPage(1);
  };

  return (
    <div id="swiftpod-app" className="min-h-screen bg-zinc-50/50 font-sans text-zinc-900 flex flex-col antialiased">
      {/* Top Navbar */}
      <header id="app-header" className="bg-white border-b border-zinc-200 px-6 py-3 flex items-center justify-between sticky top-0 z-40 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2.5">
            <div className="bg-blue-600 text-white font-bold w-8 h-8 flex items-center justify-center rounded-lg text-sm tracking-wider shadow">S</div>
            <div>
              <h1 className="font-bold text-zinc-900 tracking-tight leading-none text-sm">SWIFTPOD</h1>
              <span className="text-[10px] text-zinc-400 font-mono tracking-wider">LOCATIONS ENGINE</span>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-2 border-l pl-6 border-zinc-200">
            <span className="text-xs font-semibold text-zinc-500 bg-zinc-100 px-2.5 py-1 rounded-full">
              Inventory Workspace
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-bold text-xs">
              AD
            </div>
            <div className="hidden md:block">
              <div className="text-xs font-semibold text-zinc-800 leading-none">admin1</div>
              <div className="text-[10px] text-zinc-400 font-medium">Administrator</div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside id="sidebar" className="w-64 bg-white border-r border-zinc-200 flex flex-col shrink-0 hidden md:flex">
          {/* Warehouse Dropdown */}
          <div className="p-4 border-b border-zinc-100">
            <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-50 border border-zinc-100">
              <div className="flex items-center space-x-2 text-zinc-700">
                <MapPin className="w-4 h-4 text-zinc-950" />
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-800">{selectedBranch}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
            </div>
          </div>

          {/* Sidebar Navigation */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            <button
              onClick={() => {}}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold bg-blue-50/80 text-blue-700 hover:bg-blue-100/80 transition-colors"
            >
              <div className="flex items-center space-x-2.5">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>Locations</span>
              </div>
            </button>
          </div>

          <div className="p-4 border-t border-slate-100 text-center">
            <span className="text-[10px] text-slate-400 font-mono">System connected &bull; Online</span>
          </div>
        </aside>

        {/* Main Work Space */}
        <main className="flex-1 bg-slate-50 overflow-y-auto p-6">
          {/* Notifications component */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="fixed top-20 right-6 z-50 shadow-xl rounded-xl border p-4 flex items-center space-x-3 max-w-md bg-white border-slate-200"
              >
                {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />}
                {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />}
                {toast.type === 'info' && <Activity className="w-5 h-5 text-blue-500 shrink-0" />}
                <div>
                  <p className="text-xs font-semibold text-slate-800">{toast.message}</p>
                </div>
                <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Section Header */}
          <div className="mb-6 border-b border-zinc-200">
            <div className="flex items-center space-x-3 mb-5">
              <div>
                <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Locations</h2>
              </div>
            </div>

            {/* Underline Tabs */}
            <div className="flex space-x-8 -mb-px">
              <button
                onClick={() => {
                  triggerToast('Coming soon!', 'info');
                }}
                className={`flex items-center space-x-2 pb-3.5 text-sm font-semibold transition-all border-b-2 focus:outline-none ${
                  activeTab === 'list'
                    ? 'border-blue-600 text-blue-600 font-bold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 hover:border-zinc-200'
                }`}
              >
                <span>List</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('request');
                }}
                className={`flex items-center space-x-2 pb-3.5 text-sm font-semibold transition-all border-b-2 focus:outline-none ${
                  activeTab === 'request'
                    ? 'border-blue-600 text-blue-600 font-bold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 hover:border-zinc-200'
                }`}
              >
                <span>Return Request</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('history');
                }}
                className={`flex items-center space-x-2 pb-3.5 text-sm font-semibold transition-all border-b-2 focus:outline-none ${
                  activeTab === 'history'
                    ? 'border-blue-600 text-blue-600 font-bold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 hover:border-zinc-200'
                }`}
              >
                <span>Return History</span>
              </button>
            </div>
          </div>

          {/* TAB CONTENT AREA */}
          <AnimatePresence mode="wait">
            {/* ========================================== */}
            {/* TAB 1: LIST VIEW - Coming Soon */}
            {/* ========================================== */}
            {activeTab === 'list' && (
              <motion.div
                key="list-tab-coming-soon"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="py-16 flex flex-col items-center justify-center text-center bg-white border border-zinc-200 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
              >
                <div className="w-16 h-16 rounded-2xl bg-zinc-100 flex items-center justify-center text-zinc-400 mb-6 border border-zinc-200/60 shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
                  <Layers className="w-8 h-8 text-zinc-500" />
                </div>
                <h3 className="text-xl font-bold text-zinc-900 mb-2">Locations List Dashboard</h3>
                <p className="text-sm text-zinc-500 max-w-md mb-8 leading-relaxed px-4">
                  We're currently polishing the Locations Inventory management views. Feel free to explore our 
                  <strong className="text-zinc-800"> Return Request </strong> and 
                  <strong className="text-zinc-800"> Return History </strong> systems on the tabs above!
                </p>
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => {
                      setActiveTab('request');
                      triggerToast('Redirected to Return Request', 'success');
                    }}
                    className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-zinc-950 text-white rounded-lg shadow-sm hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Create Return Request
                  </button>
                  <button 
                    onClick={() => {
                      setActiveTab('history');
                      triggerToast('Redirected to Return History', 'success');
                    }}
                    className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-white text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer"
                  >
                    View Return History
                  </button>
                </div>
              </motion.div>
            )}

            {/* ========================================== */}
            {/* TAB 2: RETURN REQUEST FORM */}
            {/* ========================================== */}
            {activeTab === 'request' && (
              <motion.div
                key="request-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                {/* RETURN REQUESTS LIST VIEW WITH ADD REQUEST BUTTON */}
                <div className="space-y-4">
                  {/* Table Control Header */}
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1">
                    {/* Search Filters */}
                    <div className="flex flex-1 flex-col sm:flex-row gap-3 max-w-2xl">
                      {/* Search Box ID / SKU */}
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Box ID / SKU..."
                          value={requestSearchBoxSku}
                          onChange={(e) => {
                            setRequestSearchBoxSku(e.target.value);
                            setRequestPage(1);
                          }}
                          className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-8 py-2 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 min-h-[34px] shadow-xs"
                        />
                        {requestSearchBoxSku && (
                          <button
                            onClick={() => setRequestSearchBoxSku('')}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Search Requested Date Popover */}
                      <div className="relative flex-1">
                        <button
                          onClick={() => {
                            setIsDatePickerOpen(!isDatePickerOpen);
                            setIsOperatorPickerOpen(false); // close other
                          }}
                          className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-8 py-2 text-xs text-left focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 flex items-center justify-between cursor-pointer shadow-xs min-h-[34px]"
                        >
                          <div className="flex items-center">
                            <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                            <span className={requestSearchDate ? "text-slate-800 font-semibold" : "text-slate-400"}>
                              {requestSearchDate ? `Date: ${requestSearchDate}` : "Select Date..."}
                            </span>
                          </div>
                          {requestSearchDate && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRequestSearchDate('');
                                setRequestPage(1);
                              }}
                              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 z-10"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </button>

                        {/* Custom Single Date Picker Popover */}
                        {isDatePickerOpen && (
                          <div className="absolute left-0 mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-3 text-xs">
                            <div className="flex items-center justify-between mb-3">
                              <button
                                type="button"
                                onClick={() => {
                                  if (pickerMonth === 0) {
                                    setPickerMonth(11);
                                    setPickerYear(prev => prev - 1);
                                  } else {
                                    setPickerMonth(prev => prev - 1);
                                  }
                                }}
                                className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <span className="font-bold text-slate-800">
                                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][pickerMonth]} {pickerYear}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  if (pickerMonth === 11) {
                                    setPickerMonth(0);
                                    setPickerYear(prev => prev + 1);
                                  } else {
                                    setPickerMonth(prev => prev + 1);
                                  }
                                }}
                                className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Days of week */}
                            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase mb-1">
                              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                                <div key={day} className="py-1">{day}</div>
                              ))}
                            </div>

                            {/* Days grid */}
                            <div className="grid grid-cols-7 gap-1 text-center">
                              {Array.from({ length: new Date(pickerYear, pickerMonth, 1).getDay() }).map((_, i) => (
                                <div key={`empty-${i}`} className="py-1"></div>
                              ))}
                              {Array.from({ length: new Date(pickerYear, pickerMonth + 1, 0).getDate() }).map((_, i) => {
                                const dayNum = i + 1;
                                const mStr = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][pickerMonth];
                                const formatted = `${mStr} ${dayNum}, ${pickerYear}`;
                                const isSelected = requestSearchDate.toLowerCase() === formatted.toLowerCase();

                                return (
                                  <button
                                    key={`day-${dayNum}`}
                                    type="button"
                                    onClick={() => {
                                      setRequestSearchDate(formatted);
                                      setIsDatePickerOpen(false);
                                      setRequestPage(1);
                                    }}
                                    className={`py-1.5 text-[11px] font-semibold transition-colors cursor-pointer rounded-lg ${
                                      isSelected
                                        ? 'bg-blue-600 text-white font-black'
                                        : 'text-slate-700 hover:bg-slate-100'
                                    }`}
                                  >
                                    {dayNum}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Clear option */}
                            {requestSearchDate && (
                              <div className="border-t border-slate-100 mt-2.5 pt-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRequestSearchDate('');
                                    setIsDatePickerOpen(false);
                                    setRequestPage(1);
                                  }}
                                  className="text-xs font-bold text-blue-600 hover:text-blue-800 tracking-wider uppercase cursor-pointer"
                                >
                                  Clear Filter
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Taken by Filter Popover */}
                      <div className="relative flex-1">
                        <button
                          onClick={() => {
                            setIsOperatorPickerOpen(!isOperatorPickerOpen);
                            setIsDatePickerOpen(false); // close other
                          }}
                          className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-8 py-2 text-xs text-left focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 flex items-center justify-between cursor-pointer shadow-xs min-h-[34px]"
                        >
                          <div className="flex items-center">
                            <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                            <span className={selectedOperator ? "text-slate-800 font-semibold" : "text-slate-400"}>
                              {selectedOperator ? `Taken by: ${selectedOperator}` : "Taken by..."}
                            </span>
                          </div>
                          {selectedOperator && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOperator('');
                                setRequestPage(1);
                              }}
                              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 z-10"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </button>

                        {/* User Search Picker Popover */}
                        {isOperatorPickerOpen && (
                          <div className="absolute left-0 mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-3 text-xs">
                            {/* Internal search input */}
                            <div className="relative mb-2">
                              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                              <input
                                type="text"
                                placeholder="Search user..."
                                value={operatorSearchQuery}
                                onChange={(e) => setOperatorSearchQuery(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700"
                              />
                            </div>

                            {/* Operators list */}
                            <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                              {uniqueOperators
                                .filter(op => op.toLowerCase().includes(operatorSearchQuery.toLowerCase()))
                                .map(op => (
                                  <button
                                    key={op}
                                    onClick={() => {
                                      setSelectedOperator(op);
                                      setIsOperatorPickerOpen(false);
                                      setRequestPage(1);
                                    }}
                                    className={`w-full px-2.5 py-1.5 rounded-lg text-left transition-colors flex items-center justify-between cursor-pointer ${
                                      selectedOperator.toLowerCase() === op.toLowerCase()
                                        ? 'bg-blue-50 text-blue-700 font-bold'
                                        : 'hover:bg-slate-50 text-slate-600'
                                    }`}
                                  >
                                    <span>{op}</span>
                                  </button>
                                ))}
                              {uniqueOperators.filter(op => op.toLowerCase().includes(operatorSearchQuery.toLowerCase())).length === 0 && (
                                <div className="text-center py-4 text-slate-400 font-medium">No users found</div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Add Request Button */}
                    <button
                      onClick={() => {
                        // Reset form fields
                        setModalLocationId('');
                        setModalBoxId('');
                        setModalSku('');
                        setModalStyle('');
                        setModalColor('');
                        setModalSize('');
                        setModalQty(1);
                        setModalReason('Vendor Return');
                        setModalRequestedBy('Tech');
                        setModalIsUrgent(false);
                        setModalNotes('');
                        setIsAddRequestModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center space-x-2 bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-bold text-xs transition-colors shadow-xs hover:shadow-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-blue-600" />
                      <span>Add Request</span>
                    </button>
                  </div>

                  {/* Return Requests Table */}
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                            <th className="px-4 py-3">Request No</th>
                            <th className="px-4 py-3 text-right">Boxes</th>
                            <th className="px-4 py-3 text-right">Qty</th>
                            <th className="px-4 py-3 w-32"></th> {/* Virtual blank column */}
                            <th className="px-4 py-3">Requested By</th>
                            <th className="px-4 py-3">Requested At</th>
                            <th className="px-4 py-3 text-right"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                          {paginatedRequests.length === 0 ? (
                             <tr>
                              <td colSpan={7} className="px-5 py-16 text-center text-slate-400">
                                <Inbox className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                                <p className="font-semibold text-slate-500 text-sm">No return requests found</p>
                              </td>
                            </tr>
                          ) : (
                            paginatedRequests.map((item) => (
                              <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-4 py-3.5 font-bold text-slate-600">
                                  <div className="flex items-center space-x-1.5">
                                    <span>{item.id}</span>
                                    {item.isUrgent && (
                                      <span className="bg-rose-100 text-rose-800 text-[8px] font-black px-1 py-0.5 rounded uppercase tracking-wider">Urgent</span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-3.5 text-right font-semibold text-slate-600">
                                  {item.boxNumber ? item.boxNumber.split(/[\s,;]+/).filter(Boolean).length : 0}
                                </td>
                                <td className="px-4 py-3.5 text-right font-black text-slate-600">{item.quantity}</td>
                                <td className="px-4 py-3.5"></td> {/* Virtual blank cell */}
                                <td className="px-4 py-3.5 text-slate-600">{item.requestedBy}</td>
                                <td className="px-4 py-3.5 text-slate-600">
                                  {item.createdAt.split(' ').slice(0, 3).join(' ')}
                                </td>
                                <td className="px-4 py-3.5 text-right">
                                  <button
                                    onClick={() => handleOpenFulfillModal(item)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer shadow-xs hover:shadow-md"
                                  >
                                    Fulfill
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Table Footer / Pagination */}
                    <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-medium select-none">
                      <div className="flex items-center space-x-2">
                        <span>Total: <strong className="text-slate-800">{filteredRequests.length}</strong> items</span>
                      </div>

                      {/* Pages control */}
                      {totalRequestPages > 1 && (
                        <div className="flex items-center space-x-1.5">
                          <button
                            onClick={() => setRequestPage(prev => Math.max(1, prev - 1))}
                            disabled={requestPage === 1}
                            className="p-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <div className="font-mono text-slate-700">
                            Page <strong className="text-slate-900">{requestPage}</strong> of <strong>{totalRequestPages}</strong>
                          </div>
                          <button
                            onClick={() => setRequestPage(prev => Math.min(totalRequestPages, prev + 1))}
                            disabled={requestPage === totalRequestPages}
                            className="p-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-center space-x-1">
                        <button className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="Export as CSV">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ADD REQUEST MODAL (POPUP) */}
                <AnimatePresence>
                  {isAddRequestModalOpen && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl overflow-hidden text-left flex flex-col max-h-[90vh]"
                      >
                        {/* Title Bar */}
                        <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between bg-white">
                          <h3 className="text-base font-bold text-slate-900">
                            Add return request
                          </h3>
                          <button
                            onClick={() => setIsAddRequestModalOpen(false)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Modal Body with Scroll */}
                        <div className="flex-1 overflow-y-auto p-5 text-xs">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Left Column */}
                            <div className="lg:col-span-1 space-y-4 border-b lg:border-b-0 lg:border-r border-slate-100 pb-4 lg:pb-0 lg:pr-6">
                               {/* Scan Employee */}
                               <div className="space-y-1 h-[58px]">
                                 {isEmployeeLoggedIn ? (
                                   <>
                                     <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider leading-none mb-1">
                                       WELCOM BACK
                                     </label>
                                     <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5 h-9">
                                       <div className="flex items-center space-x-2">
                                         <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                         <span className="font-bold text-emerald-800 text-xs font-mono">Hi {modalRequestedBy}</span>
                                       </div>
                                       <button
                                         type="button"
                                         onClick={() => {
                                           setModalRequestedBy('');
                                           setIsEmployeeLoggedIn(false);
                                         }}
                                         className="text-rose-600 hover:text-rose-800 text-[10px] font-bold uppercase tracking-wider cursor-pointer hover:underline"
                                       >
                                         Logout
                                       </button>
                                     </div>
                                   </>
                                 ) : (
                                   <>
                                     <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider leading-none mb-1">
                                       Scan Employee ID <span className="text-rose-500">*</span>
                                     </label>
                                     <div className="relative flex items-center h-9">
                                       <input
                                         type="text"
                                         required
                                         placeholder="Scan or Enter Employee ID..."
                                         value={modalRequestedBy}
                                         onChange={(e) => setModalRequestedBy(e.target.value)}
                                         onKeyDown={(e) => {
                                           if (e.key === 'Enter' && modalRequestedBy.trim()) {
                                             setIsEmployeeLoggedIn(true);
                                           }
                                         }}
                                         className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-16 py-2 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold h-9"
                                       />
                                       <button
                                         type="button"
                                         onClick={() => {
                                           if (modalRequestedBy.trim()) {
                                             setIsEmployeeLoggedIn(true);
                                           }
                                         }}
                                         className="absolute right-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-md cursor-pointer transition-colors"
                                       >
                                         Login
                                       </button>
                                     </div>
                                   </>
                                 )}
                               </div>

                              {/* Select Vendor */}
                              <div className="space-y-1.5">
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                                  Select Vendor Partner <span className="text-rose-500">*</span>
                                </label>
                                <select
                                  required
                                  value={modalVendor}
                                  onChange={(e) => setModalVendor(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold cursor-pointer"
                                >
                                  <option value="SSActivewear">SSActivewear</option>
                                  <option value="Nike Global Services">Nike Global Services</option>
                                  <option value="Adidas Group Logistics">Adidas Group Logistics</option>
                                  <option value="Puma Warehouse">Puma Warehouse Logistics</option>
                                  <option value="Samsung Logistics">Samsung Logistics</option>
                                  <option value="Apple Distribution">Apple Distribution</option>
                                  <option value="Zara Inditex Retail">Zara Inditex Retail</option>
                                </select>
                              </div>

                              {/* Upload CSV */}
                              <div className="space-y-1.5">
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                                  Upload CSV
                                </label>
                                <label
                                  onDragOver={(e) => { e.preventDefault(); setIsModalDragging(true); }}
                                  onDragLeave={() => setIsModalDragging(false)}
                                  onDrop={handleFileDrop}
                                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all flex flex-col justify-center items-center cursor-pointer ${
                                    isModalDragging 
                                      ? 'border-blue-500 bg-blue-50/50 text-blue-700' 
                                      : 'border-slate-200 hover:border-slate-300 text-slate-500 bg-slate-50/50 hover:bg-slate-50 transition-colors'
                                  }`}
                                >
                                  <FileSpreadsheet className="w-10 h-10 text-blue-600 mb-3 shrink-0" />
                                  <span className="font-bold text-slate-700 text-xs mb-1.5">Import CSV Spreadsheet</span>
                                  <span className="text-[10px] text-slate-400 leading-normal max-w-[200px]">
                                    Drag and drop your CSV file here or click anywhere inside to browse
                                  </span>
                                  <input
                                    type="file"
                                    accept=".csv,.txt"
                                    onChange={handleSpreadsheetUpload}
                                    className="hidden"
                                  />
                                </label>
                              </div>
                            </div>

                            {/* Right Column: Return list & Manual Entry */}
                            <div className="lg:col-span-2 space-y-4 flex flex-col">
                              <div className="space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                  <div className="flex items-center space-x-3">
                                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                                      Return list
                                    </h4>
                                  </div>
                                </div>

                                {/* Dynamic Entry Inputs */}
                                <motion.div layout className="flex flex-col xl:flex-row items-stretch xl:items-center gap-3 pt-1">
                                  {/* Toggle Button Group at the beginning */}
                                  <motion.div layout className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 shrink-0 select-none h-9 items-center">
                                    <button
                                      type="button"
                                      onClick={() => setModalAddMode('sku')}
                                      className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-all h-full flex items-center cursor-pointer ${
                                        modalAddMode === 'sku'
                                          ? 'bg-white text-slate-800 shadow-2xs'
                                          : 'text-slate-500 hover:text-slate-700'
                                      }`}
                                    >
                                      SKU
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setModalAddMode('custom')}
                                      className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-all h-full flex items-center cursor-pointer ${
                                        modalAddMode === 'custom'
                                          ? 'bg-white text-slate-800 shadow-2xs'
                                          : 'text-slate-500 hover:text-slate-700'
                                      }`}
                                    >
                                      Style/Color/Size
                                    </button>
                                  </motion.div>

                                  <AnimatePresence mode="wait">
                                    {modalAddMode === 'sku' ? (
                                      <motion.div
                                        key="sku-mode-input"
                                        initial={{ opacity: 0, x: -8 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -8 }}
                                        transition={{ duration: 0.15 }}
                                        className="flex-1 min-w-[180px]"
                                      >
                                        <input
                                          id="modal-sku-input"
                                          type="text"
                                          required
                                          placeholder="e.g. SKU-BAG-CAN-OS"
                                          value={modalSku}
                                          onChange={(e) => {
                                            const val = e.target.value;
                                            setModalSku(val);
                                            const parts = val.toUpperCase().split('-');
                                            if (parts.length >= 4) {
                                              setModalStyle(parts[1]);
                                              setModalColor(parts[2]);
                                              setModalSize(parts[3]);
                                            }
                                          }}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              e.preventDefault();
                                              handleAddRowManually();
                                            }
                                          }}
                                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 h-9"
                                        />
                                      </motion.div>
                                    ) : (
                                      <motion.div
                                        key="custom-mode-input"
                                        initial={{ opacity: 0, x: 8 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 8 }}
                                        transition={{ duration: 0.15 }}
                                        className="flex-1 flex gap-2 min-w-[280px]"
                                      >
                                        <div className="flex-1">
                                          <select
                                            value={modalStyle}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setModalStyle(val);
                                              if (val && modalColor && modalSize) {
                                                setModalSku(`SKU-${val}-${modalColor}-${modalSize}`);
                                              }
                                            }}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-[11px] font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 h-9 cursor-pointer"
                                          >
                                            <option value="">Style</option>
                                            {STYLE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                          </select>
                                        </div>
                                        <div className="flex-1">
                                          <select
                                            value={modalColor}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setModalColor(val);
                                              if (modalStyle && val && modalSize) {
                                                setModalSku(`SKU-${modalStyle}-${val}-${modalSize}`);
                                              }
                                            }}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-[11px] font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 h-9 cursor-pointer"
                                          >
                                            <option value="">Color</option>
                                            {COLOR_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                          </select>
                                        </div>
                                        <div className="flex-1">
                                          <select
                                            value={modalSize}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setModalSize(val);
                                              if (modalStyle && modalColor && val) {
                                                setModalSku(`SKU-${modalStyle}-${modalColor}-${val}`);
                                              }
                                            }}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 text-[11px] font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 h-9 cursor-pointer"
                                          >
                                            <option value="">Size</option>
                                            {SIZE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                          </select>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>

                                  {/* Quantities */}
                                  <motion.div
                                    layout
                                    className={`${modalAddMode === 'custom' ? 'w-24' : 'w-32'} shrink-0`}
                                    transition={{ duration: 0.2 }}
                                  >
                                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-2 h-9 focus-within:ring-2 focus-within:ring-blue-500 focus-within:bg-white transition-all">
                                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider select-none pr-1 shrink-0">
                                        Box Qty:
                                      </span>
                                      <input
                                        type="number"
                                        min="1"
                                        value={modalBoxQty}
                                        onChange={(e) => {
                                          const bQty = parseInt(e.target.value) || 1;
                                          setModalBoxQty(bQty);
                                          setModalItemQty(bQty * 72);
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleAddRowManually();
                                          }
                                        }}
                                        className="w-full bg-transparent border-0 p-0 text-xs font-semibold focus:outline-none focus:ring-0 text-slate-800 h-full"
                                      />
                                    </div>
                                  </motion.div>

                                  {/* White "Enter" button at the end of the row */}
                                  <motion.button
                                    layout
                                    type="button"
                                    onClick={handleAddRowManually}
                                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg h-9 px-4 text-xs font-bold transition-all cursor-pointer flex items-center justify-center shrink-0 shadow-2xs"
                                    transition={{ duration: 0.2 }}
                                  >
                                    Enter
                                  </motion.button>
                                </motion.div>
                              </div>

                              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex-1 max-h-[42vh] overflow-y-auto">
                                <table className="w-full border-collapse text-left text-xs">
                                  <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 tracking-wider uppercase">
                                      <th className="px-4 py-3">SKU</th>
                                      <th className="px-4 py-3">Style</th>
                                      <th className="px-4 py-3">Color</th>
                                      <th className="px-4 py-3">Size</th>
                                      <th className="px-4 py-3 text-right">Box Qty</th>
                                      <th className="px-4 py-3 text-right">Item Qty</th>
                                      <th className="px-4 py-3 text-right w-12"></th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                                    {modalProducts.length === 0 ? (
                                      <tr>
                                        <td colSpan={7} className="px-4 py-16 text-center text-slate-400">
                                          <div className="flex flex-col items-center justify-center space-y-1">
                                            <p className="font-semibold text-slate-500 text-xs">No items in return yet</p>
                                            <p className="text-[10px] text-slate-400">Upload a CSV or add products manually above to start.</p>
                                          </div>
                                        </td>
                                      </tr>
                                    ) : (
                                      modalProducts.map((p) => {
                                        const isIncomplete = p.quantity < p.boxQty * 72;
                                        const showError = hasValidated && isIncomplete;
                                        
                                        return (
                                          <tr key={p.id} className={`hover:bg-slate-50/30 transition-colors ${showError ? 'bg-rose-50/30' : ''}`}>
                                            <td className="px-4 py-3 font-mono font-bold text-slate-900">{p.sku}</td>
                                            <td className="px-4 py-3 text-slate-600">{p.style}</td>
                                            <td className="px-4 py-3 text-slate-600">{p.color}</td>
                                            <td className="px-4 py-3 font-bold text-slate-800">{p.size}</td>
                                            
                                            {/* Read-only Box Qty */}
                                            <td className="px-4 py-3 text-right font-semibold text-slate-700">
                                              {p.boxQty}
                                            </td>

                                            {/* Read-only Item Qty */}
                                            <td className="px-4 py-3 text-right">
                                              <div className="flex items-center justify-end space-x-1.5">
                                                {showError && (
                                                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-pulse shrink-0" />
                                                )}
                                                <span className={`font-bold font-mono ${showError ? 'text-rose-600' : 'text-slate-800'}`}>
                                                  {p.quantity}
                                                </span>
                                              </div>
                                            </td>

                                            <td className="px-4 py-3 text-right">
                                              <button
                                                type="button"
                                                onClick={() => handleDeleteRow(p.id)}
                                                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer inline-flex items-center"
                                                title="Delete Row"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            </td>
                                          </tr>
                                        );
                                      })
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Submit & Cancel Buttons */}
                        <div className="flex items-center justify-end space-x-3 p-6 border-t border-slate-100 bg-white">
                          <button
                            type="button"
                            onClick={() => setIsAddRequestModalOpen(false)}
                            className="bg-slate-250 hover:bg-slate-200 text-slate-700 px-5 py-2 rounded-xl font-bold transition-all cursor-pointer border border-slate-200 text-xs"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleModalSubmit}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-black transition-all shadow-md flex items-center justify-center cursor-pointer text-xs"
                          >
                            <span>Confirm</span>
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

                {/* FULFILL RETURN REQUEST MODAL */}
                <AnimatePresence>
                  {isFulfillModalOpen && fulfillTargetRequest && (() => {
                    const requestedItems = getRequestProducts(fulfillTargetRequest);
                    const totalExpectedQty = requestedItems.reduce((sum, item) => sum + item.quantity, 0);
                    const expectedBoxesCount = requestedItems.length;
                    
                    const scannedBoxesCount = fulfillScannedBoxes.length;
                    const totalScannedQty = fulfillScannedBoxes.reduce((sum, item) => sum + item.itemQty, 0);
                    
                    const isBoxesComplete = scannedBoxesCount === expectedBoxesCount;
                    const isQtyComplete = totalScannedQty === totalExpectedQty;
                    const hasInvalid = fulfillScannedBoxes.some(b => getBoxStatus(b).code !== 'green');

                    return (
                      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-slate-50 rounded-2xl shadow-2xl border border-slate-200 w-full max-w-6xl overflow-hidden text-left flex flex-col max-h-[95vh]"
                        >
                          {/* Title Bar */}
                          <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between bg-white">
                            <h3 className="text-base font-bold text-slate-800">
                              Fulfill Request
                            </h3>
                            <button
                              onClick={handleCloseFulfillModal}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>

                          {/* Modal Body: Side-by-side columns */}
                          <div className="flex-1 overflow-y-auto p-6 text-xs bg-slate-50/50">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                              
                              {/* LEFT COLUMN */}
                              <div className="flex flex-col space-y-4">
                                
                                {/* CARD 1: Operator & Request Details */}
                                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
                                  {/* Employee ID */}
                                  <div className="space-y-1.5">
                                    <label className="block text-xs font-bold text-slate-700">
                                      Employee ID <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative flex items-center">
                                      <input
                                        type="text"
                                        placeholder="Scan Employee Code"
                                        value={fulfillEmployeeId}
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          setFulfillEmployeeId(val);
                                          if (val.trim()) {
                                            setIsFulfillEmployeeLoggedIn(true);
                                          } else {
                                            setIsFulfillEmployeeLoggedIn(false);
                                          }
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            e.preventDefault();
                                            if (fulfillEmployeeId.trim()) {
                                              setIsFulfillEmployeeLoggedIn(true);
                                              triggerToast(`Authenticated operator: ${fulfillEmployeeId}`, 'success');
                                            }
                                          }
                                        }}
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-lg pl-3 pr-10 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold h-10 text-slate-800 transition-all"
                                      />
                                      <div className="absolute right-3 text-slate-400">
                                        <EyeOff className="w-4 h-4" />
                                      </div>
                                    </div>
                                  </div>

                                  {/* From, To, Request Number */}
                                  <div className="space-y-3.5 pt-4 border-t border-slate-100 text-xs">
                                    <div className="flex justify-between items-center">
                                      <span className="text-slate-500 font-bold">From:</span>
                                      <span className="text-slate-800 font-black">{fulfillTargetRequest.locationId}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span className="text-slate-500 font-bold">To:</span>
                                      <span className="text-slate-800 font-black">{fulfillTargetRequest.destination || 'Dallas'}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span className="text-slate-500 font-bold">Request Number:</span>
                                      <span className="text-slate-800 font-black font-mono">{fulfillTargetRequest.id}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* CARD 2: Requested Products Table */}
                                <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col flex-1 shadow-sm min-h-[350px]">
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                      <thead>
                                        <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                          <th className="pb-3 text-left font-black">Product Name</th>
                                          <th className="pb-3 text-left font-black">Rack Location</th>
                                          <th className="pb-3 text-right font-black">Box(es)</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100">
                                        {requestedItems.map((reqItem) => {
                                          const isScanned = fulfillScannedBoxes.some(
                                            b => b.boxId.toUpperCase() === reqItem.boxId.toUpperCase()
                                          );
                                          
                                          return (
                                            <tr key={reqItem.id} className="text-xs hover:bg-slate-50/30 transition-colors">
                                              <td className="py-4 text-left pr-3">
                                                <div className="font-bold text-slate-800 text-[11px] leading-snug">
                                                  {reqItem.style} / {reqItem.color} / {reqItem.size}
                                                </div>
                                                <div className="text-[10px] text-slate-400 font-bold mt-1 uppercase font-mono">
                                                  SKU : {reqItem.sku}
                                                </div>
                                              </td>
                                              <td className="py-4 text-left text-slate-600 font-bold">
                                                {fulfillTargetRequest.locationId}
                                              </td>
                                              <td className="py-4 text-right font-black text-slate-800 font-mono">
                                                {isScanned ? '1/1' : '0/1'}
                                              </td>
                                            </tr>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </div>

                              {/* RIGHT COLUMN */}
                              <div className="flex flex-col">
                                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-full shadow-sm min-h-[480px]">
                                  
                                  {/* Box ID Input */}
                                  <div className="space-y-1.5">
                                    <label className="block text-xs font-bold text-slate-700">
                                      Box ID <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                      type="text"
                                      disabled={!isFulfillEmployeeLoggedIn}
                                      placeholder=""
                                      value={fulfillScannedBoxId}
                                      onChange={(e) => setFulfillScannedBoxId(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                          handleScanBox();
                                        }
                                      }}
                                      className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold font-mono h-10 text-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    />
                                  </div>

                                  {/* Stats row with colors */}
                                  <div className="flex justify-between items-center text-[11px] font-bold mt-4 pb-2 border-b border-slate-100">
                                    <span className={isBoxesComplete ? "text-emerald-600" : "text-rose-500"}>
                                      Scanned box(es): {scannedBoxesCount} / {expectedBoxesCount}
                                    </span>
                                    <span className={isQtyComplete ? "text-emerald-600" : "text-rose-500"}>
                                      Quantity: {totalScannedQty} / {totalExpectedQty}
                                    </span>
                                  </div>

                                  {/* Scanned List Table area */}
                                  <div className="flex-1 overflow-y-auto mt-2 min-h-[350px]">
                                    {fulfillScannedBoxes.length === 0 ? (
                                      <div className="h-full flex flex-col items-center justify-center py-24 text-slate-400">
                                        <span className="font-bold text-xs uppercase tracking-wider text-slate-400">No Data</span>
                                      </div>
                                    ) : (
                                      <table className="w-full text-left border-collapse">
                                        <thead>
                                          <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                            <th className="pb-3 text-left font-black pl-3">Box ID</th>
                                            <th className="pb-3 text-left font-black">Product Name</th>
                                            <th className="pb-3 text-right font-black pr-3">Box(es)</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100/50">
                                          {fulfillScannedBoxes.map((scanned) => {
                                            const status = getBoxStatus(scanned);
                                            const expectedQty = requestedItems.find(
                                              r => r.boxId.toUpperCase() === scanned.boxId.toUpperCase()
                                            )?.quantity || 0;

                                            // Determine row background color based on status code
                                            let rowBgClass = "";
                                            if (status.code === 'green') {
                                              rowBgClass = "bg-emerald-50/70 hover:bg-emerald-100/70 transition-colors text-emerald-900";
                                            } else if (status.code === 'yellow') {
                                              rowBgClass = "bg-amber-50/70 hover:bg-amber-100/70 transition-colors text-amber-900";
                                            } else if (status.code === 'red') {
                                              rowBgClass = "bg-rose-50/70 hover:bg-rose-100/70 transition-colors text-rose-900";
                                            }

                                            return (
                                              <tr key={scanned.id} className={`text-xs ${rowBgClass}`}>
                                                {/* Box ID */}
                                                <td className="py-3 pl-3 font-mono font-black text-xs shrink-0">
                                                  {scanned.boxId}
                                                </td>

                                                {/* Product Name */}
                                                <td className="py-3 text-left font-bold px-2 max-w-[180px] truncate" title={scanned.styleDesc}>
                                                  {scanned.styleDesc}
                                                </td>

                                                {/* Box(es) controls and stats */}
                                                <td className="py-3 pr-3 text-right font-mono">
                                                  <div className="flex items-center justify-end space-x-2">
                                                    {/* Alert icon for Yellow or Red status */}
                                                    {(status.code === 'yellow' || status.code === 'red') && (
                                                      <AlertTriangle
                                                        className={`w-4 h-4 shrink-0 cursor-help ${status.code === 'yellow' ? 'text-amber-500' : 'text-rose-500'}`}
                                                        title={status.desc}
                                                      />
                                                    )}

                                                    {/* Qty controller buttons */}
                                                    <div className="flex items-center space-x-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-2xs">
                                                      <button
                                                        type="button"
                                                        onClick={() => handleUpdateScannedBoxQty(scanned.id, Math.max(0, scanned.itemQty - 1))}
                                                        className="w-4 h-4 rounded hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 font-bold text-xs select-none cursor-pointer"
                                                      >
                                                        -
                                                      </button>
                                                      <span className="w-8 text-center font-black text-slate-800 text-xs">
                                                        {scanned.itemQty}
                                                      </span>
                                                      <button
                                                        type="button"
                                                        onClick={() => handleUpdateScannedBoxQty(scanned.id, scanned.itemQty + 1)}
                                                        className="w-4 h-4 rounded hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 font-bold text-xs select-none cursor-pointer"
                                                      >
                                                        +
                                                      </button>
                                                    </div>

                                                    {/* Expected quantity indicator */}
                                                    {expectedQty > 0 && (
                                                      <span className="text-[10px] text-slate-400 font-black shrink-0">
                                                        / {expectedQty}
                                                      </span>
                                                    )}

                                                    {/* Delete button */}
                                                    <button
                                                      type="button"
                                                      onClick={() => handleDeleteScannedBox(scanned.id)}
                                                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer shrink-0"
                                                      title="Delete box"
                                                    >
                                                      <Trash2 className="w-4 h-4" />
                                                    </button>
                                                  </div>
                                                </td>
                                              </tr>
                                            );
                                          })}
                                        </tbody>
                                      </table>
                                    )}
                                  </div>

                                  {/* Operator warning indicator inside right panel if unauthenticated */}
                                  {!isFulfillEmployeeLoggedIn && (
                                    <div className="mt-4 p-3 bg-amber-50 text-amber-800 rounded-lg text-[11px] font-bold flex items-center">
                                      <AlertTriangle className="w-4 h-4 mr-2 text-amber-600 shrink-0" />
                                      Please scan or enter Operator Employee ID on the left to begin scanning boxes.
                                    </div>
                                  )}

                                </div>
                              </div>

                            </div>
                          </div>

                          {/* Submit & Cancel Buttons */}
                          <div className="flex items-center justify-end space-x-3 p-6 border-t border-slate-100 bg-white">
                            <button
                              type="button"
                              onClick={handleSaveProgress}
                              className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-6 py-2.5 rounded-xl font-bold transition-all cursor-pointer text-xs"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              disabled={
                                !isFulfillEmployeeLoggedIn || 
                                fulfillScannedBoxes.length === 0 ||
                                hasInvalid
                              }
                              onClick={handleSubmitFulfill}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-2.5 rounded-xl font-black transition-all shadow-md flex items-center justify-center cursor-pointer text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              Fulfill
                            </button>
                          </div>
                        </motion.div>
                      </div>
                    );
                  })()}
                </AnimatePresence>
              </motion.div>
            )}

            {/* ========================================== */}
            {/* TAB 3: RETURN HISTORY */}
            {/* ========================================== */}
            {activeTab === 'history' && (
              <motion.div
                key="history-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                {/* Custom Filters Row matching the image exactly */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Filter search by Request ID */}
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Request ID..."
                        value={historySearchId}
                        onChange={(e) => {
                          setHistorySearchId(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleApplyHistoryFilters();
                          }
                        }}
                        className="bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 min-h-[34px] shadow-2xs w-44"
                      />
                    </div>

                    {/* All locations dropdown */}
                    <div className="relative">
                      <select
                        value={historyLocation}
                        onChange={(e) => setHistoryLocation(e.target.value)}
                        className="bg-white border border-slate-200 rounded-lg pl-3 pr-8 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 min-h-[34px] shadow-2xs cursor-pointer appearance-none"
                      >
                        <option value="All">All locations</option>
                        {uniqueHistoryLocations.map(loc => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
                    </div>

                    {/* Date picker inputs with "To" text */}
                    <div className="flex items-center space-x-2">
                      <div className="relative">
                        <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input
                          type="date"
                          value={historyStartDate}
                          onChange={(e) => setHistoryStartDate(e.target.value)}
                          className="bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 min-h-[34px] shadow-2xs cursor-pointer text-slate-500 font-mono"
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-400">To</span>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input
                          type="date"
                          value={historyEndDate}
                          onChange={(e) => setHistoryEndDate(e.target.value)}
                          className="bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 min-h-[34px] shadow-2xs cursor-pointer text-slate-500 font-mono"
                        />
                      </div>
                    </div>

                    {/* Filter button */}
                    <button
                      type="button"
                      onClick={handleApplyHistoryFilters}
                      className="inline-flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg font-bold text-xs transition-colors shadow-2xs hover:shadow-xs cursor-pointer min-h-[34px]"
                    >
                      <Filter className="w-3.5 h-3.5" />
                      <span>Filter</span>
                    </button>

                    {/* Clear text link */}
                    <button
                      type="button"
                      onClick={handleClearHistoryFilters}
                      className="text-xs font-bold text-rose-500 hover:text-rose-700 px-2 py-1.5 cursor-pointer hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Returned List Table cloned exactly like the image, without the ID column and with the Request ID column */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                          <th className="px-4 py-3 font-black text-slate-400">Request ID</th>
                          <th className="px-4 py-3 font-black text-slate-400">Box ID</th>
                          <th className="px-4 py-3 font-black text-slate-400">Location</th>
                          <th className="px-4 py-3 font-black text-slate-400">SKU</th>
                          <th className="px-4 py-3 font-black text-slate-400">Style</th>
                          <th className="px-4 py-3 font-black text-slate-400">Color</th>
                          <th className="px-4 py-3 font-black text-slate-400">Size</th>
                          <th className="px-4 py-3 font-black text-slate-400">Quantity</th>
                          <th className="px-4 py-3 font-black text-slate-400">Value</th>
                          <th className="px-4 py-3 font-black text-slate-400">Returned by</th>
                          <th className="px-4 py-3 font-black text-slate-400">Returned at</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-medium">
                        {paginatedHistoryItems.length === 0 ? (
                          <tr>
                            <td colSpan={11} className="px-4 py-16 text-center text-slate-400">
                              <Inbox className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                              <p className="font-semibold text-slate-500 text-sm">No returned items matching your search filters</p>
                            </td>
                          </tr>
                        ) : (
                          paginatedHistoryItems.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                              {/* Request ID */}
                              <td className="px-4 py-3.5 text-slate-500 font-mono font-medium">
                                {item.id}
                              </td>
                              
                              {/* Box ID */}
                              <td className="px-4 py-3.5 font-semibold text-slate-700 font-mono">
                                {item.boxNumber}
                              </td>

                              {/* Location */}
                              <td className="px-4 py-3.5 font-mono text-slate-600">
                                {item.locationId}
                              </td>

                              {/* SKU */}
                              <td className="px-4 py-3.5 font-mono text-slate-600 font-semibold">
                                {item.productSku}
                              </td>

                              {/* Style */}
                              <td className="px-4 py-3.5 text-slate-600 font-mono">
                                {item.style}
                              </td>

                              {/* Color */}
                              <td className="px-4 py-3.5 text-slate-600">
                                {item.color}
                              </td>

                              {/* Size */}
                              <td className="px-4 py-3.5 text-slate-600 font-mono">
                                {item.size}
                              </td>

                              {/* Quantity */}
                              <td className="px-4 py-3.5 font-mono font-bold text-slate-700">
                                {item.quantity}
                              </td>

                              {/* Value */}
                              <td className="px-4 py-3.5 font-mono text-slate-600">
                                {item.value || '-'}
                              </td>

                              {/* Returned by */}
                              <td className="px-4 py-3.5 text-slate-600 font-medium">
                                {item.requestedBy}
                              </td>

                              {/* Returned at */}
                              <td className="px-4 py-3.5 text-slate-500 font-medium font-mono">
                                {item.createdAt}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Cloned Pagination and Total view at the bottom of the table */}
                  <div className="bg-white px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-semibold select-none">
                    <div className="flex items-center">
                      <span>Total: <strong className="text-slate-800">{filteredHistoryItems.length}</strong></span>
                    </div>

                    {/* Centered page controls */}
                    {totalHistoryPages > 1 && (
                      <div className="flex items-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => setHistoryPage(prev => Math.max(1, prev - 1))}
                          disabled={historyPage === 1}
                          className="p-1 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        
                        {Array.from({ length: totalHistoryPages }).map((_, index) => {
                          const pNum = index + 1;
                          return (
                            <button
                              key={pNum}
                              type="button"
                              onClick={() => setHistoryPage(pNum)}
                              className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                historyPage === pNum
                                  ? 'bg-blue-600 text-white'
                                  : 'border border-slate-200 hover:bg-slate-50 text-slate-600'
                              }`}
                            >
                              {pNum}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => setHistoryPage(prev => Math.min(totalHistoryPages, prev + 1))}
                          disabled={historyPage === totalHistoryPages}
                          className="p-1 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Right pagination options: Change items count & Export button */}
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <select
                          value={historyItemsPerPage}
                          onChange={(e) => {
                            setHistoryItemsPerPage(Number(e.target.value));
                            setHistoryPage(1);
                          }}
                          className="bg-white border border-slate-200 rounded-lg pl-3 pr-8 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-600 cursor-pointer appearance-none min-h-[30px]"
                        >
                          <option value={10}>Show 10 items</option>
                          <option value={25}>Show 25 items</option>
                          <option value={50}>Show 50 items</option>
                          <option value={100}>Show 100 items</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
                      </div>

                      <button 
                        type="button" 
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer" 
                        title="Export as CSV"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* ========================================== */}
      {/* BOX DETAILS DRAWER/MODAL (RIGHT-SIDE SLIDE OVER) */}
      {/* ========================================== */}
      <AnimatePresence>
        {selectedBoxLocation && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBoxLocation(null)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            {/* Slide-over */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-lg bg-white shadow-2xl z-50 flex flex-col overflow-hidden text-xs border-l border-slate-200"
            >
              {/* Header */}
              <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">BOX & SKU DETAILS</div>
                  <h3 className="text-base font-bold font-mono text-white mt-1">{selectedBoxLocation}</h3>
                </div>
                <button 
                  onClick={() => setSelectedBoxLocation(null)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Box Info Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {getBoxDetailsForLocation(selectedBoxLocation).map((box, index) => (
                  <div key={box.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <div className="flex items-center space-x-2">
                        <Package className="w-5 h-5 text-blue-600" />
                        <span className="font-bold text-slate-800 font-mono text-sm">{box.id}</span>
                        {index === 0 && (
                          <span className="bg-blue-100 text-blue-800 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Primary Box</span>
                        )}
                      </div>
                      <div className="text-right text-[11px] font-medium text-slate-500">
                        {box.skuCount} SKUs &bull; <span className="font-bold font-mono text-slate-700">{box.totalQty}</span> units total
                      </div>
                    </div>

                    {/* Product Lists inside box */}
                    <div className="space-y-2">
                      {box.products.map(p => (
                        <div key={p.sku} className="bg-white p-3 rounded-lg border border-slate-100 flex items-center justify-between shadow-sm">
                          <div>
                            <span className="font-bold font-mono text-slate-800 text-xs block">{p.sku}</span>
                            <span className="text-slate-500 text-[10px] mt-0.5 block">{p.name}</span>
                          </div>
                          <div className="text-right">
                            <span className="bg-slate-100 text-slate-800 font-black font-mono px-2.5 py-1 rounded text-xs">
                              {p.qty}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-end space-x-2 pt-2">
                      <button
                        onClick={() => {
                          setReqLocationId(selectedBoxLocation);
                          setSelectedBoxId(box.id);
                          // Trigger population of quantities
                          const initialProds: typeof selectedProducts = {};
                          box.products.forEach(p => {
                            initialProds[p.sku] = {
                              qty: p.qty,
                              name: p.name,
                              checked: true,
                              max: p.qty
                            };
                          });
                          setSelectedProducts(initialProds);
                          setSelectedBoxLocation(null);
                          setActiveTab('request');
                          triggerToast(`Configuring return request for Box ${box.id}`, 'info');
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md font-bold text-[11px] transition-all flex items-center space-x-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Request Return for Box</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wide">
                  SWIFTPOD &bull; SECURED AUDIT REPORT
                </span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ========================================== */}
      {/* RETURN HISTORY DETAILED REVIEW DRAWER */}
      {/* ========================================== */}
      <AnimatePresence>
        {selectedHistoryItem && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedHistoryItem(null)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            {/* Slide-over */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-xl bg-white shadow-2xl z-50 flex flex-col overflow-hidden text-xs border-l border-slate-200"
            >
              {/* Header */}
              <div className="bg-slate-950 text-white p-5 flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Order Return Audit</span>
                    {selectedHistoryItem.isUrgent && (
                      <span className="bg-rose-600 text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded tracking-wide uppercase">Urgent priority</span>
                    )}
                  </div>
                  <h3 className="text-base font-bold font-mono text-white mt-1">{selectedHistoryItem.id}</h3>
                </div>
                <button 
                  onClick={() => setSelectedHistoryItem(null)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Main detailed audit layout */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {/* Visual Status Step Indicator */}
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">OPERATIONAL PIPELINE STATUS</div>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { label: 'Pending Approval', active: true, done: ['Approved', 'Processing', 'Returned'].includes(selectedHistoryItem.status) || selectedHistoryItem.status === 'Pending' },
                      { label: 'Approved', active: ['Approved', 'Processing', 'Returned'].includes(selectedHistoryItem.status), done: ['Processing', 'Returned'].includes(selectedHistoryItem.status) || selectedHistoryItem.status === 'Approved' },
                      { label: 'Processing', active: ['Processing', 'Returned'].includes(selectedHistoryItem.status), done: ['Returned'].includes(selectedHistoryItem.status) || selectedHistoryItem.status === 'Processing' },
                      { label: 'Returned', active: selectedHistoryItem.status === 'Returned', done: selectedHistoryItem.status === 'Returned' },
                    ].map((step, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className={`h-2 rounded-full transition-all ${
                          selectedHistoryItem.status === 'Cancelled' ? 'bg-slate-200' :
                          step.done ? 'bg-emerald-500' :
                          step.active ? 'bg-blue-500' : 'bg-slate-200'
                        }`} />
                        <span className={`text-[10px] block font-semibold truncate ${
                          selectedHistoryItem.status === 'Cancelled' ? 'text-slate-400' :
                          step.done || step.active ? 'text-slate-800' : 'text-slate-400'
                        }`}>{step.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Simulated PDF Printable Return Slip Card */}
                <div className="bg-white rounded-xl border border-slate-300 p-6 space-y-4 shadow-md font-mono relative overflow-hidden text-[11px] text-slate-700">
                  <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between">
                    <div>
                      <h4 className="font-black text-slate-900 text-xs">SWIFTPOD LOGISTICS LTD.</h4>
                      <p className="text-[9px] text-slate-400 mt-0.5">Automated Inventory Management Portal</p>
                    </div>
                    <div className="text-right">
                      <span className="bg-slate-100 px-2 py-1 rounded font-bold text-slate-800 text-[10px]">INTERNAL USE ONLY</span>
                    </div>
                  </div>

                  {/* Core Details Grid */}
                  <div className="grid grid-cols-2 gap-y-2.5 gap-x-4">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Request ID</span>
                      <span className="text-slate-900 font-bold">{selectedHistoryItem.id}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Location Code</span>
                      <span className="text-slate-900 font-bold">{selectedHistoryItem.locationId}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Designated Box</span>
                      <span className="text-slate-900 font-bold">{selectedHistoryItem.boxes.join(', ')}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Submission Date</span>
                      <span className="text-slate-900 font-bold">{selectedHistoryItem.date}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Requested By</span>
                      <span className="text-slate-900 font-bold">{selectedHistoryItem.operator}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Classification Reason</span>
                      <span className="text-slate-900 font-bold truncate max-w-[150px] block">{selectedHistoryItem.reason}</span>
                    </div>
                  </div>

                  {/* Products Table list */}
                  <div className="border-t border-b border-slate-200 py-3 mt-4 space-y-2">
                    <div className="flex justify-between font-bold text-slate-900 text-[10px] uppercase">
                      <span>Product SKU</span>
                      <span>Returned Qty</span>
                    </div>
                    {selectedHistoryItem.products.map(p => (
                      <div key={p.sku} className="flex justify-between items-center text-[11px]">
                        <div>
                          <span className="font-bold text-slate-800">{p.sku}</span>
                          <span className="text-slate-500 text-[10px] block font-sans mt-0.5">{p.name}</span>
                        </div>
                        <span className="font-bold font-mono text-slate-950 text-right">x {p.qty}</span>
                      </div>
                    ))}
                  </div>

                  {selectedHistoryItem.notes && (
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold mb-1">Operator Notes</span>
                      <p className="bg-slate-50 p-2.5 rounded border border-slate-100 font-sans text-xs text-slate-600 leading-relaxed italic">
                        "{selectedHistoryItem.notes}"
                      </p>
                    </div>
                  )}

                  {/* Barcode Simulator */}
                  <div className="text-center pt-3 border-t border-dashed border-slate-200">
                    <div className="bg-slate-50 p-2 rounded inline-block mx-auto">
                      <div className="flex space-x-[1px] h-6 justify-center items-center bg-slate-900 p-1.5 rounded">
                        {[1,3,2,1,4,1,2,3,1,1,2,4,2,1,1,3,2,1,2,3,1,2,1,4,1,2].map((w, idx) => (
                          <div key={idx} className="h-full bg-white" style={{ width: `${w}px` }}></div>
                        ))}
                      </div>
                      <span className="text-[8px] text-slate-400 tracking-widest mt-1 block font-bold">*{selectedHistoryItem.id}*</span>
                    </div>
                  </div>
                </div>

                {/* State Controls Actions in Audit */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">ADMIN ACTION CONSOLE</span>
                  
                  {selectedHistoryItem.status === 'Pending' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          setReturnHistory(prev => prev.map(item => item.id === selectedHistoryItem.id ? { ...item, status: 'Approved' } : item));
                          setSelectedHistoryItem(null);
                          triggerToast(`Approved request ${selectedHistoryItem.id}!`, 'success');
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center space-x-1.5 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve Request</span>
                      </button>
                      <button
                        onClick={() => {
                          setReturnHistory(prev => prev.map(item => item.id === selectedHistoryItem.id ? { ...item, status: 'Cancelled' } : item));
                          setSelectedHistoryItem(null);
                          triggerToast(`Cancelled request ${selectedHistoryItem.id}`, 'error');
                        }}
                        className="bg-slate-200 hover:bg-rose-50 hover:text-rose-700 text-slate-700 font-bold py-2 px-4 rounded-lg flex items-center justify-center space-x-1.5 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Cancel Request</span>
                      </button>
                    </div>
                  )}

                  {selectedHistoryItem.status === 'Approved' && (
                    <button
                      onClick={() => {
                        setReturnHistory(prev => prev.map(item => item.id === selectedHistoryItem.id ? { ...item, status: 'Processing' } : item));
                        setSelectedHistoryItem(null);
                        triggerToast(`Dispatched Request ${selectedHistoryItem.id} to Warehouse Floor`, 'info');
                      }}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg flex items-center justify-center space-x-1.5 transition-colors"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Start Processing Pickups</span>
                    </button>
                  )}

                  {selectedHistoryItem.status === 'Processing' && (
                    <button
                      onClick={() => {
                        setReturnHistory(prev => prev.map(item => item.id === selectedHistoryItem.id ? { ...item, status: 'Returned' } : item));
                        setSelectedHistoryItem(null);
                        triggerToast(`Request ${selectedHistoryItem.id} fully completed and updated!`, 'success');
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-lg flex items-center justify-center space-x-1.5 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mark as Fully Returned</span>
                    </button>
                  )}

                  {['Returned', 'Cancelled'].includes(selectedHistoryItem.status) && (
                    <div className="text-center text-slate-500 py-1 font-semibold text-xs flex items-center justify-center space-x-2">
                      <FileCheck className="w-4 h-4 text-emerald-500" />
                      <span>Audit closed. No further transitions permitted for completed files.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* PDF Slip Download Simulator Footer Actions */}
              <div className="bg-slate-50 border-t border-slate-200 p-4 flex items-center justify-between">
                <button
                  onClick={() => triggerToast(`Simulating Print PDF for ${selectedHistoryItem.id}`, 'success')}
                  className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold py-2 px-4 rounded-lg flex items-center space-x-1.5 transition-all text-xs"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Slip</span>
                </button>
                <button
                  onClick={() => triggerToast(`Downloaded Return Order CSV data`, 'success')}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-1.5 transition-all text-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Manifest</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ========================================== */}
      {/* IMPORT MODAL DIALOG */}
      {/* ========================================== */}
      <AnimatePresence>
        {isImportModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsImportModalOpen(false)}
              className="fixed inset-0 bg-black"
            />
            
            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden text-xs text-slate-800"
            >
              {/* Header */}
              <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="text-base font-bold">Import Locations</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Upload a CSV or Excel sheet containing new container or shelf coordinates.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsImportModalOpen(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content body */}
              <div className="p-6 space-y-5">
                {/* Drag and Drop Zone */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => {
                    // Click trigger file selection simulation
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = '.csv,.xlsx,.xls';
                    input.onchange = (e: any) => {
                      if (e.target.files && e.target.files[0]) {
                        processImportFile(e.target.files[0]);
                      }
                    };
                    input.click();
                  }}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2 ${
                    isDragging 
                      ? 'border-blue-500 bg-blue-50/50 scale-[1.01]' 
                      : importFile 
                      ? 'border-emerald-500 bg-emerald-50/10' 
                      : 'border-slate-300 hover:border-blue-500 hover:bg-slate-50/50'
                  }`}
                >
                  <FileSpreadsheet className={`w-8 h-8 ${importFile ? 'text-emerald-500' : 'text-slate-400'}`} />
                  {importFile ? (
                    <div>
                      <p className="font-bold text-slate-800 text-sm">Loaded: {importFile.name}</p>
                      <p className="text-[10px] text-slate-500 mt-1">Size: {(importFile.size / 1024).toFixed(2)} KB &bull; Validation check complete</p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-slate-700 text-sm">Drag & Drop template sheet here, or click to choose file</p>
                      <p className="text-[10px] text-slate-400 mt-1">Compatible with CSV, XLS, XLSX formats. Headers: ID, type, boxCount, productCount.</p>
                    </div>
                  )}
                </div>

                {/* Validation Output Preview */}
                {simulatedImportData && (
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 font-bold text-slate-700 uppercase tracking-wide text-[10px]">
                      DATA PRE-IMPORT VALIDATION REPORT ({simulatedImportData.locations.length} ROWS DETECTED)
                    </div>
                    <div className="max-h-[140px] overflow-y-auto divide-y divide-slate-100">
                      {simulatedImportData.locations.map((item, idx) => (
                        <div key={idx} className="px-4 py-2 flex items-center justify-between text-[11px]">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold font-mono text-slate-800">{item.id}</span>
                            <span className="text-[9px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded font-bold uppercase">{item.type}</span>
                          </div>
                          <div className="flex items-center space-x-4">
                            <span className="text-slate-500 font-mono">Boxes: {item.boxCount < 0 ? '-' : item.boxCount} &bull; Qty: {item.productCount}</span>
                            {item.status === 'Valid' ? (
                              <span className="text-emerald-600 font-bold flex items-center space-x-0.5">
                                <Check className="w-3.5 h-3.5" />
                                <span>Valid</span>
                              </span>
                            ) : (
                              <span className="text-rose-600 font-bold flex items-center space-x-0.5">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>{item.status}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      // Trigger download of mock template
                      triggerToast('Mock template downloaded!', 'success');
                    }}
                    className="text-blue-600 hover:text-blue-800 font-bold flex items-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download XLS template</span>
                  </button>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsImportModalOpen(false);
                        setImportFile(null);
                        setSimulatedImportData(null);
                      }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-bold transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!simulatedImportData}
                      onClick={executeImport}
                      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-5 py-2 rounded-lg font-bold transition-all shadow-sm"
                    >
                      Commit Import
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
