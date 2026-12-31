'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search, ShoppingBag, ShoppingCart, Clock, ThermometerSnowflake, Plus, Minus, Trash2,
  LogOut, MapPin, Upload, ShieldAlert, Store, CalendarClock,
  Bike, FileText, X, Sun, CloudSun, Moon, RotateCcw, LayoutDashboard, Package, CheckCircle2, XCircle,
} from 'lucide-react';
import { type UserProfile, useStoredUser, saveUserSession } from './login';
import LiveRiderMap, { CancelOrderModal, type ActiveOrderTrackingInfo } from './live-rider-map';

export interface Medicine {
  id: string;
  name: string;
  salt: string;
  category: 'Fever & Pain' | 'Cold & Immunity' | 'Diabetes & Heart' | 'First Aid & Devices' | 'Digestive Care';
  packSize: string;
  price: number;
  mrp: number;
  requiresRx: boolean;
  coldChain: boolean;
  etaMinutes: number;
  /** Tablets or capsules in one pack. Only these can be added to the timetable. */
  unitsPerPack?: number;
}

const MEDICINES: Medicine[] = [
  { id: 'med-1', name: 'Dolo 650mg Tablet', salt: 'Paracetamol (650mg)', category: 'Fever & Pain', packSize: 'Strip of 15 Tablets', price: 31, mrp: 36, requiresRx: false, coldChain: false, etaMinutes: 28, unitsPerPack: 15 },
  { id: 'med-2', name: 'Augmentin 625 Duo Tablet', salt: 'Amoxycillin (500mg) + Clavulanic Acid (125mg)', category: 'Cold & Immunity', packSize: 'Strip of 10 Tablets', price: 201, mrp: 223, requiresRx: true, coldChain: false, etaMinutes: 34, unitsPerPack: 10 },
  { id: 'med-3', name: 'Lantus Solostar Insulin Pen', salt: 'Insulin Glargine (100 IU/ml)', category: 'Diabetes & Heart', packSize: '1 Pre-filled Pen (3ml)', price: 645, mrp: 715, requiresRx: true, coldChain: true, etaMinutes: 38 },
  { id: 'med-4', name: 'Omron HEM-7120 Automatic BP Monitor', salt: 'IntelliSense Blood Pressure Device', category: 'First Aid & Devices', packSize: '1 Unit with Cuff', price: 1899, mrp: 2340, requiresRx: false, coldChain: false, etaMinutes: 42 },
  { id: 'med-5', name: 'Pan-D Capsule PR', salt: 'Pantoprazole (40mg) + Domperidone (30mg)', category: 'Digestive Care', packSize: 'Strip of 15 Capsules', price: 178, mrp: 199, requiresRx: true, coldChain: false, etaMinutes: 25, unitsPerPack: 15 },
  { id: 'med-6', name: 'Allegra 120mg Tablet', salt: 'Fexofenadine (120mg)', category: 'Cold & Immunity', packSize: 'Strip of 10 Tablets', price: 198, mrp: 218, requiresRx: false, coldChain: false, etaMinutes: 30, unitsPerPack: 10 },
  { id: 'med-7', name: 'Ecosprin 75mg Tablet', salt: 'Aspirin Gastro-resistant (75mg)', category: 'Diabetes & Heart', packSize: 'Strip of 14 Tablets', price: 12, mrp: 15, requiresRx: true, coldChain: false, etaMinutes: 29, unitsPerPack: 14 },
  { id: 'med-8', name: 'Digene Acidity & Gas Relief Gel Mint', salt: 'Magaldrate + Simethicone', category: 'Digestive Care', packSize: 'Bottle of 200ml Syrup', price: 139, mrp: 155, requiresRx: false, coldChain: false, etaMinutes: 26 },
];

const CATEGORIES = ['All', 'Fever & Pain', 'Cold & Immunity', 'Diabetes & Heart', 'First Aid & Devices', 'Digestive Care'] as const;

const SLOTS = [
  { key: 'morning', label: 'Morning', Icon: Sun },
  { key: 'afternoon', label: 'Afternoon', Icon: CloudSun },
  { key: 'night', label: 'Night', Icon: Moon },
] as const;

type SlotKey = (typeof SLOTS)[number]['key'];
type Tab = 'home' | 'shop' | 'schedule' | 'orders' | 'track';
type FoodTiming = 'Before food' | 'After food' | 'With food' | 'Any time';

const DEFAULT_SLOT_TIMES: Record<SlotKey, string> = {
  morning: '08:00',
  afternoon: '14:00',
  night: '21:00',
};

const FOOD_TIMINGS: FoodTiming[] = ['Before food', 'After food', 'With food', 'Any time'];

function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

interface CustomMedicine {
  id: string;
  name: string;
  dosage?: string;
  fromRx?: boolean;
  rxFileName?: string;
}

interface ScheduleEntry {
  medId: string;
  slots: SlotKey[];
  slotTimes?: Partial<Record<SlotKey, string>>;
  perDose: number;
  days: number;
  food: FoodTiming;
  notes?: string;
  fromRx?: boolean;
  rxFileName?: string;
}

type OrderStatus = 'active' | 'delivered' | 'cancelled';

interface PastOrder {
  id: string;
  placedAt: number;
  items: Record<string, number>;
  total: number;
  rxFileName?: string;
  rxNote?: string;
  status?: OrderStatus;
  cancelReason?: string;
  cancelledAt?: number;
  deliveredAt?: number;
}

interface UserData {
  schedule: ScheduleEntry[];
  customMeds: CustomMedicine[];
  taken: Record<string, boolean>;
  orders: PastOrder[];
}

const EMPTY_DATA: UserData = { schedule: [], customMeds: [], taken: {}, orders: [] };
const STORAGE_CHANGE_EVENT = 'sb_data_change';

function readStoredUserData(storageKey: string): string | null {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function createOrderRecord(
  etaMinutes: number,
  total: number,
  itemCount: number,
  address: string,
  coldChain: boolean,
  items: Record<string, number>,
  rxFileName?: string,
  rxNote?: string,
): { active: ActiveOrderTrackingInfo; past: PastOrder } {
  const now = Date.now();
  const arrival = new Date(now + etaMinutes * 60000).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const orderId = `SB-${Math.floor(100000 + Math.random() * 900000)}`;
  return {
    active: { orderId, etaTime: arrival, etaMinutes, total, itemCount, address, coldChain },
    past: {
      id: orderId,
      placedAt: now,
      items,
      total,
      status: 'active',
      ...(rxFileName ? { rxFileName } : {}),
      ...(rxNote ? { rxNote } : {}),
    },
  };
}

const MAX_RX_BYTES = 5 * 1024 * 1024;

const discountOf = (m: Medicine) => Math.round(((m.mrp - m.price) / m.mrp) * 100);
const findMed = (id: string) => MEDICINES.find((m) => m.id === id);

export interface DashboardProps {
  user?: UserProfile | null;
  onRequireLogin?: () => void;
  onLogout?: () => void;
  onBackToLanding?: () => void;
}

export default function DashboardPage({ user: propUser, onRequireLogin, onLogout, onBackToLanding }: DashboardProps = {}) {
  const router = useRouter();
  const storedUser = useStoredUser();
  const [manualUser, setManualUser] = useState<UserProfile | null | undefined>(undefined);
  const user = propUser !== undefined ? propUser : manualUser !== undefined ? manualUser : storedUser;

  const [tab, setTab] = useState<Tab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [otcOnly, setOtcOnly] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [rxFile, setRxFile] = useState<File | null>(null);
  const [rxError, setRxError] = useState('');
  const [rxNote, setRxNote] = useState('');
  const [rxSelectedIds, setRxSelectedIds] = useState<Record<string, boolean>>({});
  const [checkoutError, setCheckoutError] = useState('');
  const [activeOrder, setActiveOrder] = useState<ActiveOrderTrackingInfo | null>(null);
  const [cancelTargetOrderId, setCancelTargetOrderId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Add-medicine-to-timetable form state
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedSelectedCatalogId, setNewMedSelectedCatalogId] = useState<string | null>(null);
  const [showMedSuggestions, setShowMedSuggestions] = useState(false);
  const [newMedSlots, setNewMedSlots] = useState<SlotKey[]>(['morning']);
  const [newMedSlotTimes, setNewMedSlotTimes] = useState<Record<SlotKey, string>>({ ...DEFAULT_SLOT_TIMES });
  const [newMedPerDose, setNewMedPerDose] = useState<number>(1);
  const [newMedDays, setNewMedDays] = useState<number>(5);
  const [newMedFood, setNewMedFood] = useState<FoodTiming>('After food');
  const [newMedNotes, setNewMedNotes] = useState('');
  const [scheduleError, setScheduleError] = useState('');
  const [scheduleSuccess, setScheduleSuccess] = useState('');

  // Timetable, dose ticks and order history, saved in this browser per user
  const storageKey = `sb-data:${user?.name ?? 'guest'}`;
  const rawStored = useSyncExternalStore(
    (callback) => {
      window.addEventListener('storage', callback);
      window.addEventListener(STORAGE_CHANGE_EVENT, callback);
      return () => {
        window.removeEventListener('storage', callback);
        window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
      };
    },
    () => readStoredUserData(storageKey),
    () => null,
  );
  const [memoryFallback, setMemoryFallback] = useState<{ key: string; data: UserData } | null>(null);
  const data = useMemo<UserData>(() => {
    if (memoryFallback && memoryFallback.key === storageKey) return memoryFallback.data;
    if (!rawStored) return EMPTY_DATA;
    try {
      return { ...EMPTY_DATA, ...JSON.parse(rawStored) };
    } catch {
      return EMPTY_DATA;
    }
  }, [memoryFallback, rawStored, storageKey]);
  const { schedule, customMeds, taken, orders } = data;

  const save = (patch: Partial<UserData>) => {
    const next = { ...data, ...patch };
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setMemoryFallback(null);
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      setMemoryFallback({ key: storageKey, data: next });
    }
  };
  const saveSchedule = (entries: ScheduleEntry[]) => save({ schedule: entries });

  const visibleMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MEDICINES.filter(
      (m) =>
        (category === 'All' || m.category === category) &&
        (!otcOnly || !m.requiresRx) &&
        (m.name.toLowerCase().includes(q) || m.salt.toLowerCase().includes(q)),
    );
  }, [searchQuery, category, otcOnly]);

  const cartItems = Object.entries(cart).flatMap(([id, qty]) => {
    const med = findMed(id);
    return med ? [{ ...med, qty }] : [];
  });
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const savings = cartItems.reduce((sum, i) => sum + (i.mrp - i.price) * i.qty, 0);
  const totalUnits = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const needsRx = cartItems.some((i) => i.requiresRx);
  const etaMinutes = cartItems.length ? Math.max(...cartItems.map((i) => i.etaMinutes)) : 35;

  const setQty = (id: string, qty: number) => {
    setCheckoutError('');
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  };

  const handleRxFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allows picking the same file again
    if (!file) return;
    if (!(file.type.startsWith('image/') || file.type === 'application/pdf')) {
      setRxError('Please choose a photo or a PDF.');
    } else if (file.size > MAX_RX_BYTES) {
      setRxError('File is larger than 5 MB.');
    } else {
      setRxError('');
      setCheckoutError('');
      setRxFile(file);
    }
  };

  const resolveMed = (medId: string) => {
    const catalog = findMed(medId);
    if (catalog) {
      return {
        id: catalog.id,
        name: catalog.name,
        subtitle: catalog.packSize,
        isCatalog: true,
        requiresRx: catalog.requiresRx,
        unitsPerPack: catalog.unitsPerPack,
        catalogMed: catalog,
      };
    }
    const custom = customMeds.find((c) => c.id === medId);
    if (custom) {
      return {
        id: custom.id,
        name: custom.name,
        subtitle: custom.dosage || 'Custom medicine',
        isCatalog: false,
        requiresRx: Boolean(custom.fromRx),
        unitsPerPack: undefined,
        catalogMed: undefined,
      };
    }
    return null;
  };

  const toggleSlot = (medId: string, slot: SlotKey) => {
    const entry = schedule.find((e) => e.medId === medId);
    if (!entry) {
      saveSchedule([
        ...schedule,
        {
          medId,
          slots: [slot],
          slotTimes: { [slot]: DEFAULT_SLOT_TIMES[slot] },
          perDose: 1,
          days: 5,
          food: 'After food',
        },
      ]);
      return;
    }
    const removing = entry.slots.includes(slot);
    const slots = removing ? entry.slots.filter((s) => s !== slot) : [...entry.slots, slot];
    if (!slots.length) {
      saveSchedule(schedule.filter((e) => e.medId !== medId));
      return;
    }
    const slotTimes = { ...(entry.slotTimes ?? {}) };
    if (!removing && !slotTimes[slot]) {
      slotTimes[slot] = DEFAULT_SLOT_TIMES[slot];
    }
    saveSchedule(schedule.map((e) => (e.medId === medId ? { ...e, slots, slotTimes } : e)));
  };

  const updateEntry = (medId: string, patch: Partial<ScheduleEntry>) =>
    saveSchedule(schedule.map((e) => (e.medId === medId ? { ...e, ...patch } : e)));

  const updateSlotTime = (medId: string, slot: SlotKey, timeValue: string) => {
    const entry = schedule.find((e) => e.medId === medId);
    if (!entry) return;
    updateEntry(medId, { slotTimes: { ...(entry.slotTimes ?? {}), [slot]: timeValue } });
  };

  const removeFromSchedule = (medId: string) => {
    const isCustom = customMeds.some((c) => c.id === medId);
    save({
      schedule: schedule.filter((e) => e.medId !== medId),
      ...(isCustom ? { customMeds: customMeds.filter((c) => c.id !== medId) } : {}),
    });
  };

  const toggleNewMedSlot = (slot: SlotKey) => {
    setScheduleError('');
    setNewMedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handleAddMedicineToSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    setScheduleError('');
    setScheduleSuccess('');

    if (newMedSlots.length === 0) {
      setScheduleError('Please select at least one time slot (Morning, Afternoon, or Night).');
      return;
    }

    const slotTimes: Partial<Record<SlotKey, string>> = {};
    newMedSlots.forEach((slot) => {
      slotTimes[slot] = newMedSlotTimes[slot] || DEFAULT_SLOT_TIMES[slot];
    });

    const linkToRx = Boolean(rxFile);
    const trimmedNotes = newMedNotes.trim();
    const days = Math.min(180, Math.max(1, Math.floor(Number(newMedDays)) || 1));

    if (newMedSelectedCatalogId) {
      const pickedMed = findMed(newMedSelectedCatalogId);
      if (pickedMed) {
        const entry: ScheduleEntry = {
          medId: pickedMed.id,
          slots: newMedSlots,
          slotTimes,
          perDose: newMedPerDose,
          days,
          food: newMedFood,
          ...(trimmedNotes ? { notes: trimmedNotes } : {}),
          ...(linkToRx ? { fromRx: true, rxFileName: rxFile!.name } : {}),
        };
        const exists = schedule.some((s) => s.medId === pickedMed.id);
        saveSchedule(
          exists ? schedule.map((s) => (s.medId === pickedMed.id ? entry : s)) : [...schedule, entry],
        );
        setNewMedName('');
        setNewMedDosage('');
        setNewMedSelectedCatalogId(null);
        setShowMedSuggestions(false);
        setNewMedNotes('');
        setScheduleSuccess(`${exists ? 'Updated' : 'Added'} "${pickedMed.name}" in your timetable.`);
        return;
      }
    }

    const trimmedName = newMedName.trim();
    if (trimmedName.length < 2) {
      setScheduleError('Please search or enter a medicine name (at least 2 characters).');
      return;
    }
    const newId = `custom-${Date.now()}`;
    const newCustomMed: CustomMedicine = {
      id: newId,
      name: trimmedName,
      ...(newMedDosage.trim() ? { dosage: newMedDosage.trim() } : {}),
      ...(linkToRx ? { fromRx: true, rxFileName: rxFile!.name } : {}),
    };
    const newEntry: ScheduleEntry = {
      medId: newId,
      slots: newMedSlots,
      slotTimes,
      perDose: newMedPerDose,
      days,
      food: newMedFood,
      ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      ...(linkToRx ? { fromRx: true, rxFileName: rxFile!.name } : {}),
    };
    save({
      customMeds: [...customMeds, newCustomMed],
      schedule: [...schedule, newEntry],
    });
    setNewMedName('');
    setNewMedDosage('');
    setShowMedSuggestions(false);
    setNewMedNotes('');
    setScheduleSuccess(`Added "${trimmedName}" to your timetable.`);
  };

  const requireLogin = () => (onRequireLogin ? onRequireLogin() : router.push('/login?mode=signin'));

  const handleLogout = () => {
    setManualUser(null);
    saveUserSession(null);
    setCart({});
    setRxFile(null);
    setRxNote('');
    setRxSelectedIds({});
    setActiveOrder(null);
    setTab('home');
    if (onLogout) onLogout();
    else router.push('/');
  };

  const toggleRxMedicine = (id: string) => {
    setRxSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const rxSelectedMeds = MEDICINES.filter((m) => m.requiresRx && rxSelectedIds[m.id]);

  const addRxSelectedToCart = () => {
    if (rxSelectedMeds.length === 0) return;
    setCart((prev) => {
      const next = { ...prev };
      rxSelectedMeds.forEach((m) => {
        next[m.id] = (next[m.id] ?? 0) + 1;
      });
      return next;
    });
    setRxSelectedIds({});
    setIsCartOpen(true);
  };

  const placeRxOrder = () => {
    if (!user) return requireLogin();
    if (!rxFile) {
      setRxError('Please upload your doctor prescription first.');
      return;
    }
    if (activeOrder && !window.confirm('This will replace the order you are tracking now. Continue?')) return;

    const orderItems: Record<string, number> = {};
    rxSelectedMeds.forEach((m) => {
      orderItems[m.id] = 1;
    });
    Object.entries(cart).forEach(([id, qty]) => {
      if (qty > 0) orderItems[id] = (orderItems[id] ?? 0) + qty;
    });

    const medsInOrder = Object.entries(orderItems).flatMap(([id, qty]) => {
      const med = findMed(id);
      return med ? [{ ...med, qty }] : [];
    });

    const orderTotal = medsInOrder.reduce((sum, m) => sum + m.price * m.qty, 0);
    const orderUnits = medsInOrder.reduce((sum, m) => sum + m.qty, 0) || 1;
    const orderEta = medsInOrder.length ? Math.max(...medsInOrder.map((m) => m.etaMinutes)) : 35;
    const hasColdChain = medsInOrder.some((m) => m.coldChain);

    const { active, past } = createOrderRecord(
      orderEta,
      orderTotal,
      orderUnits,
      user.address,
      hasColdChain,
      orderItems,
      rxFile.name,
      rxNote.trim() || undefined,
    );
    setActiveOrder(active);
    setStatusNotice(null);
    save({ orders: [past, ...orders].slice(0, 20) });
    if (medsInOrder.length > 0) setCart({});
    setRxFile(null);
    setRxNote('');
    setRxSelectedIds({});
    setRxError('');
    setTab('track');
    window.scrollTo({ top: 0 });
  };

  const placeOrder = () => {
    if (!user) return requireLogin();
    if (needsRx && !rxFile) {
      setCheckoutError('Attach your prescription to order the Rx items.');
      return;
    }
    if (activeOrder && !window.confirm('This will replace the order you are tracking now. Continue?')) return;
    const { active, past } = createOrderRecord(
      etaMinutes,
      subtotal,
      totalUnits,
      user.address,
      cartItems.some((i) => i.coldChain),
      cart,
    );
    setActiveOrder(active);
    setStatusNotice(null);
    save({ orders: [past, ...orders].slice(0, 20) });
    setCart({});
    setRxFile(null); // each order needs its own prescription check
    setIsCartOpen(false);
    setTab('track');
    window.scrollTo({ top: 0 });
  };

  const handleOrderDelivered = (orderId: string) => {
    const existing = orders.find((o) => o.id === orderId);
    if (!existing || existing.status === 'delivered' || existing.status === 'cancelled') return;
    save({
      orders: orders.map((o) =>
        o.id === orderId ? { ...o, status: 'delivered', deliveredAt: Date.now() } : o,
      ),
    });
  };

  const handleCancelOrder = (orderId: string, reason: string) => {
    const existing = orders.find((o) => o.id === orderId);
    if (existing?.status === 'delivered') return;
    save({
      orders: orders.map((o) =>
        o.id === orderId
          ? { ...o, status: 'cancelled', cancelReason: reason, cancelledAt: Date.now() }
          : o,
      ),
    });
    if (activeOrder?.orderId === orderId) {
      setActiveOrder(null);
    }
    setCancelTargetOrderId(null);
    setStatusNotice(`Order ${orderId} was cancelled. Reason: ${reason}`);
    setTab('orders');
    window.scrollTo({ top: 0 });
  };

  const activeOrderRecord = activeOrder ? orders.find((o) => o.id === activeOrder.orderId) : undefined;
  const activeOrderStatus: OrderStatus = activeOrderRecord?.status ?? 'active';
  const isActiveOrderDelivered = activeOrderStatus === 'delivered';

  const TABS = [
    { key: 'home', label: 'Home', Icon: LayoutDashboard },
    { key: 'shop', label: 'Shop', Icon: Store },
    { key: 'schedule', label: 'Timetable', Icon: CalendarClock },
    { key: 'orders', label: 'Orders', Icon: Package },
    { key: 'track', label: 'Track Order', Icon: Bike },
  ] as const;

  const tabButtons = (mobile: boolean) =>
    TABS.map(({ key, label, Icon }) => (
      <button
        key={key}
        onClick={() => setTab(key)}
        aria-current={tab === key ? 'page' : undefined}
        className={`relative cursor-pointer font-bold transition ${
          mobile
            ? `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] ${tab === key ? 'text-emerald-700' : 'text-slate-500'}`
            : `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${tab === key ? 'bg-emerald-50 text-emerald-800' : 'text-slate-600 hover:bg-slate-100'}`
        }`}
      >
        <Icon className="h-4 w-4" />
        {label}
        {key === 'track' && activeOrder && <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />}
      </button>
    ));

  const stepper = (med: Medicine, qty: number) => (
    <div className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-1.5 py-1 text-xs font-bold text-white">
      <button aria-label={`Remove one ${med.name}`} onClick={() => setQty(med.id, qty - 1)} className="cursor-pointer p-1.5">
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-5 text-center">{qty}</span>
      <button aria-label={`Add one ${med.name}`} onClick={() => setQty(med.id, qty + 1)} className="cursor-pointer p-1.5">
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  const rxBox = (
    <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          {rxFile ? <FileText className="h-5 w-5 shrink-0 text-emerald-700" /> : <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700" />}
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900">{rxFile ? 'Prescription attached' : "Doctor's prescription"}</p>
            <p className="truncate text-xs text-slate-600">{rxFile ? rxFile.name : 'Photo or PDF, up to 5 MB'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white focus-within:ring-2 focus-within:ring-emerald-500">
            <Upload className="h-4 w-4" /> {rxFile ? 'Replace' : 'Upload'}
            <input type="file" accept="image/*,application/pdf" onChange={handleRxFile} className="sr-only" />
          </label>
          {rxFile && (
            <button aria-label="Remove prescription" onClick={() => setRxFile(null)} className="cursor-pointer rounded-lg p-2 text-slate-500 hover:text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      {rxError && <p role="alert" className="mt-2 text-xs font-bold text-red-700">{rxError}</p>}
    </div>
  );

  const today = useSyncExternalStore(
    () => () => {},
    () => new Date().toDateString(),
    () => '',
  );
  const formattedToday = today
    ? new Date(today).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
    : '';

  const todayList = (
    <>
      {schedule.length === 0 && <p className="text-xs text-slate-500">Add a medicine or pick a time slot to build your day.</p>}
      {SLOTS.map(({ key, label, Icon }) => {
        const due = schedule
          .filter((e) => e.slots.includes(key))
          .sort((a, b) => {
            const ta = a.slotTimes?.[key] ?? DEFAULT_SLOT_TIMES[key];
            const tb = b.slotTimes?.[key] ?? DEFAULT_SLOT_TIMES[key];
            return ta.localeCompare(tb);
          });
        if (!due.length) return null;
        return (
          <div key={key} className="space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
              <Icon className="h-3.5 w-3.5" /> {label}
            </p>
            {due.map((e) => {
              const info = resolveMed(e.medId);
              if (!info) return null;
              const id = `${today}|${e.medId}|${key}`;
              const timeLabel = formatTime12h(e.slotTimes?.[key] ?? DEFAULT_SLOT_TIMES[key]);
              return (
                <label key={id} className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                  <input
                    type="checkbox"
                    checked={!!taken[id]}
                    onChange={(ev) => save({ taken: { ...taken, [id]: ev.target.checked } })}
                    className="mt-0.5 h-4 w-4 accent-emerald-600"
                  />
                  <span className={`min-w-0 flex-1 ${taken[id] ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <b>{info.name}</b>
                      <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        {timeLabel}
                      </span>
                      {e.fromRx && (
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          Rx
                        </span>
                      )}
                    </span>
                    <span className="block text-slate-600">
                      {e.perDose} dose · {e.food} · {e.days}d
                    </span>
                    {e.notes && <span className="mt-0.5 block italic text-slate-500">{e.notes}</span>}
                  </span>
                </label>
              );
            })}
          </div>
        );
      })}
    </>
  );

  const dosesLeft = schedule.reduce((n, e) => n + e.slots.filter((slot) => !taken[`${today}|${e.medId}|${slot}`]).length, 0);

  const reorder = (items: Record<string, number>) => {
    setCheckoutError('');
    setCart((prev) => ({ ...prev, ...items }));
    setIsCartOpen(true);
  };

  const orderRow = (o: PastOrder) => {
    const itemsSummary = Object.entries(o.items)
      .map(([id, qty]) => `${findMed(id)?.name ?? id} × ${qty}`)
      .join(', ');
    const hasItems = Object.keys(o.items).length > 0;
    const isLiveOrder = activeOrder?.orderId === o.id;
    const status: OrderStatus = o.status ?? (isLiveOrder ? 'active' : 'delivered');
    const canTrackOrder = isLiveOrder && status !== 'cancelled';
    const canCancelOrder = isLiveOrder && status === 'active';

    return (
      <div key={o.id} className="flex flex-wrap items-start justify-between gap-3 border-t border-slate-100 py-3 first:border-t-0">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold">
              {o.id} · {o.total > 0 ? `₹${o.total}` : 'Pharmacist Rx Billing'}
            </p>
            {status === 'active' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                In Transit
              </span>
            )}
            {status === 'delivered' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                Delivered
              </span>
            )}
            {status === 'cancelled' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700 border border-red-200">
                <XCircle className="h-3 w-3" />
                Cancelled
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {new Date(o.placedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </p>
          {itemsSummary && <p className="text-xs text-slate-500">{itemsSummary}</p>}
          {o.rxFileName && (
            <p className="text-xs font-medium text-emerald-700">
              Rx: {o.rxFileName}{o.rxNote ? ` · ${o.rxNote}` : ''}
            </p>
          )}
          {status === 'cancelled' && o.cancelReason && (
            <p className="text-xs font-medium text-red-700">
              Reason: {o.cancelReason}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canTrackOrder && (
            <button onClick={() => setTab('track')} className="flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">
              <Bike className="h-3.5 w-3.5" /> Track
            </button>
          )}
          {canCancelOrder && (
            <button onClick={() => setCancelTargetOrderId(o.id)} className="flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100">
              <XCircle className="h-3.5 w-3.5" /> Cancel
            </button>
          )}
          {hasItems && (
            <button onClick={() => reorder(o.items)} className="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-emerald-700">
              <RotateCcw className="h-3.5 w-3.5" /> Reorder
            </button>
          )}
        </div>
      </div>
    );
  };

  const stats = [
    { label: 'Active order', value: activeOrder ? (isActiveOrderDelivered ? 'Delivered' : `By ${activeOrder.etaTime}`) : 'None', to: 'track', Icon: Bike },
    { label: 'Doses left today', value: String(dosesLeft), to: 'schedule', Icon: CalendarClock },
    { label: 'Orders placed', value: String(orders.length), to: 'orders', Icon: Package },
    { label: 'Prescription', value: rxFile ? 'Attached' : 'Not added', to: 'schedule', Icon: FileText },
  ] as const;

  const card = 'rounded-2xl border border-slate-200 bg-white p-5';

  return (
    <div className="min-h-screen bg-slate-50 pb-36 text-slate-900 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="flex w-full flex-wrap items-center gap-3 px-4 py-3 sm:px-6 md:gap-6 lg:px-8">
          <Link
            href="/"
            onClick={(e) => {
              if (onBackToLanding) {
                e.preventDefault();
                onBackToLanding();
              }
            }}
            className="flex shrink-0 items-center gap-2 md:w-56"
          >
            <img src="/sasta-bazar.png" alt="" className="h-9 w-9 rounded-xl object-contain" />
            <span className="text-lg font-black">Emergency</span>
          </Link>

          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <>
                <div className="hidden text-right text-xs lg:block">
                  <p className="font-bold">{user.name}</p>
                  {user.address && (
                    <p className="flex max-w-[240px] items-center justify-end gap-1 truncate text-slate-500">
                      <MapPin className="h-3 w-3 shrink-0" /> <span className="truncate">{user.address}</span>
                    </p>
                  )}
                </div>
                <button onClick={handleLogout} aria-label="Sign out" className="cursor-pointer rounded-lg p-2 text-slate-400 hover:text-red-600">
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <button onClick={requireLogin} className="cursor-pointer rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
                Sign In
              </button>
            )}
            <button
              onClick={() => setIsCartOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white"
            >
              <ShoppingBag className="h-4 w-4" /> ₹{subtotal}
              {totalUnits > 0 && <span className="rounded-full bg-white px-1.5 text-[10px] text-emerald-800">{totalUnits}</span>}
            </button>
          </div>
        </div>
      </header>

      <div className="flex w-full gap-6 px-4 sm:px-6 lg:px-8">
        <aside className="sticky top-20 hidden h-fit w-56 shrink-0 py-6 md:block">
          <nav aria-label="Dashboard" className="space-y-1">{tabButtons(false)}</nav>
        </aside>
        <main className="min-w-0 flex-1 space-y-6 py-6">
        {statusNotice && (
          <div role="status" className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-800">
            <span className="flex items-center gap-2">
              <XCircle className="h-4 w-4 shrink-0 text-red-600" />
              {statusNotice}
            </span>
            <button onClick={() => setStatusNotice(null)} aria-label="Dismiss notice" className="cursor-pointer rounded-lg p-1 hover:bg-red-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeOrder && tab !== 'track' && (
          <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 p-4 text-left text-white">
            <button
              onClick={() => setTab('track')}
              className="flex cursor-pointer items-center gap-3 text-sm font-bold"
            >
              <Bike className="h-5 w-5 text-emerald-400" />
              {isActiveOrderDelivered
                ? `Order ${activeOrder.orderId} delivered`
                : `Order ${activeOrder.orderId} arriving by ${activeOrder.etaTime}`}
            </button>
            <div className="flex items-center gap-2">
              {!isActiveOrderDelivered && (
                <button
                  onClick={() => setCancelTargetOrderId(activeOrder.orderId)}
                  className="cursor-pointer rounded-lg border border-red-400/50 bg-red-500/20 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/30"
                >
                  Cancel
                </button>
              )}
              <button
                onClick={() => setTab('track')}
                className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Track
              </button>
            </div>
          </div>
        )}

        {tab === 'home' && (
          <>
            <div>
              <h1 className="text-2xl font-extrabold">{user ? `Hello, ${user.name}` : 'Welcome to Emergency'}</h1>
              <p className="text-sm text-slate-500">
                {formattedToday}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {stats.map(({ label, value, to, Icon }) => (
                <button key={label} onClick={() => setTab(to)} className={`${card} cursor-pointer text-left hover:border-emerald-400`}>
                  <Icon className="h-5 w-5 text-emerald-600" />
                  <span className="mt-3 block text-xs text-slate-500">{label}</span>
                  <span className="block text-lg font-extrabold">{value}</span>
                </button>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <section className={`${card} space-y-3`}>
                  <h2 className="font-extrabold">Today&apos;s medicines</h2>
                  {todayList}
                  <button onClick={() => setTab('schedule')} className="cursor-pointer text-xs font-bold text-emerald-700">Edit timetable</button>
                </section>
                <section className={card}>
                  <div className="flex items-center justify-between">
                    <h2 className="font-extrabold">Recent orders</h2>
                    {orders.length > 0 && <button onClick={() => setTab('orders')} className="cursor-pointer text-xs font-bold text-emerald-700">View all</button>}
                  </div>
                  {orders.length === 0 ? <p className="mt-2 text-xs text-slate-500">Your orders will appear here.</p> : orders.slice(0, 3).map(orderRow)}
                </section>
              </div>

              <div className="space-y-6">
                <section className={`${card} space-y-2`}>
                  <h2 className="font-extrabold">Quick actions</h2>
                  <button onClick={() => setTab('shop')} className="flex w-full cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white">
                    <Store className="h-4 w-4" /> Order medicines
                  </button>
                  <button onClick={() => setTab('shop')} className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold">
                    <Upload className="h-4 w-4" /> Upload prescription
                  </button>
                  <button onClick={() => setTab('track')} className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold">
                    <Bike className="h-4 w-4" /> Track rider
                  </button>
                </section>
                <section className={`${card} space-y-2`}>
                  <h2 className="font-extrabold">Delivery details</h2>
                  {user ? (
                    <>
                      <p className="text-sm font-bold">{user.name}</p>
                      <p className="flex items-start gap-1.5 text-xs text-slate-600">
                        <MapPin className="h-4 w-4 shrink-0 text-emerald-600" /> {user.address || 'No delivery address saved'}
                      </p>
                    </>
                  ) : (
                    <button onClick={requireLogin} className="cursor-pointer text-xs font-bold text-emerald-700">Sign in to see your details</button>
                  )}
                </section>
              </div>
            </div>
          </>
        )}

        {tab === 'orders' && (
          <section className={card}>
            <h2 className="text-lg font-extrabold">Order history</h2>
            {orders.length === 0 ? <p className="mt-2 text-xs text-slate-500">No orders yet.</p> : orders.map(orderRow)}
          </section>
        )}

        {tab === 'shop' && (
          <>
            {/* Upload Prescription & Order Section */}
            <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">Order Medicines with Prescription</h2>
                    <p className="text-xs text-slate-500">
                      Upload your doctor&apos;s Rx photo or PDF to order directly — our pharmacist verifies and dispatches in under 1 hour.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-white transition focus-within:ring-2 focus-within:ring-emerald-500">
                    <Upload className="h-4 w-4" />
                    <span>{rxFile ? 'Change Prescription' : 'Upload Prescription'}</span>
                    <input type="file" accept="image/*,application/pdf" onChange={handleRxFile} className="sr-only" />
                  </label>
                  {rxFile && (
                    <button
                      type="button"
                      aria-label="Remove prescription"
                      onClick={() => {
                        setRxFile(null);
                        setRxNote('');
                        setRxSelectedIds({});
                      }}
                      className="cursor-pointer rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {rxError && (
                <p role="alert" className="text-xs font-bold text-red-700">
                  {rxError}
                </p>
              )}

              {rxFile && (
                <div className="space-y-4 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-bold text-emerald-900">
                      <FileText className="h-4 w-4 text-emerald-700" />
                      {rxFile.name}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      Rx Attached &amp; Ready
                    </span>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-bold text-slate-700">
                      Optional: Select prescribed medicines from catalog (or leave blank for pharmacist verification)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {MEDICINES.filter((m) => m.requiresRx).map((med) => {
                        const selected = !!rxSelectedIds[med.id];
                        return (
                          <button
                            key={med.id}
                            type="button"
                            onClick={() => toggleRxMedicine(med.id)}
                            aria-pressed={selected}
                            className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                              selected
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                            }`}
                          >
                            {selected ? '✓ ' : '+ '}
                            {med.name} (₹{med.price})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={rxNote}
                      onChange={(e) => setRxNote(e.target.value)}
                      placeholder="Add note for pharmacist (e.g., 1 strip each, call before dispatch)"
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs focus:border-emerald-500 focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {rxSelectedMeds.length > 0 && (
                        <button
                          type="button"
                          onClick={addRxSelectedToCart}
                          className="cursor-pointer rounded-xl border border-emerald-600 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                        >
                          Add to Cart ({rxSelectedMeds.length})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={placeRxOrder}
                        className="cursor-pointer rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs"
                      >
                        {user ? 'Order Medicines via Prescription' : 'Sign In & Order via Prescription'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                aria-label="Search medicines"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by medicine or salt, e.g. Paracetamol"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  aria-pressed={category === c}
                  className={`cursor-pointer whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold ${category === c ? 'bg-emerald-600 text-white' : 'border border-slate-200 bg-white text-slate-600'}`}
                >
                  {c} ({c === 'All' ? MEDICINES.length : MEDICINES.filter((m) => m.category === c).length})
                </button>
              ))}
            </div>

            <div className="flex items-center text-xs">
              <label className="flex cursor-pointer items-center gap-2 font-bold text-slate-600">
                <input type="checkbox" checked={otcOnly} onChange={(e) => setOtcOnly(e.target.checked)} className="accent-emerald-600" />
                No prescription needed
              </label>
            </div>

            {visibleMedicines.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-sm font-bold">No medicines match</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setCategory('All');
                    setOtcOnly(false);
                  }}
                  className="mt-2 cursor-pointer text-xs font-bold text-emerald-700"
                >
                  Clear search and filters
                </button>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {visibleMedicines.map((med) => (
                <article key={med.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 hover:shadow-md">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700">
                        <Clock className="h-3 w-3" /> {med.etaMinutes} mins
                      </span>
                      {med.requiresRx && <span className="rounded-md bg-amber-100 px-2 py-0.5 text-amber-800">Rx</span>}
                      {med.coldChain && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-blue-100 px-2 py-0.5 text-blue-800">
                          <ThermometerSnowflake className="h-3 w-3" /> 2–8°C
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold leading-snug">{med.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">{med.salt}</p>
                    <p className="text-xs text-slate-400">{med.packSize}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div>
                      <span className="text-lg font-extrabold">₹{med.price}</span>{' '}
                      <span className="text-xs text-slate-400 line-through">₹{med.mrp}</span>
                      <span className="block text-[10px] font-bold text-emerald-600">{discountOf(med)}% OFF</span>
                    </div>
                    {cart[med.id] ? (
                      stepper(med, cart[med.id])
                    ) : (
                      <button onClick={() => setQty(med.id, 1)} className="cursor-pointer rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
                        + Add
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {tab === 'schedule' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Timetable</h1>
              <p className="text-sm text-slate-500">
                Add your medicines and set your daily schedule, or upload a prescription to organize them.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-5">
              <section className="space-y-5 lg:col-span-3">
                {/* Feature 2: Upload Prescription */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
                        <Upload className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-slate-900">Upload Prescription</h2>
                        <p className="text-xs text-slate-500">
                          Upload your doctor&apos;s photo or PDF (up to 5 MB), then add those medicines and timings below.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 focus-within:ring-2 focus-within:ring-emerald-500">
                        <Upload className="h-4 w-4" />
                        <span>{rxFile ? 'Replace' : 'Upload Rx'}</span>
                        <input type="file" accept="image/*,application/pdf" onChange={handleRxFile} className="sr-only" />
                      </label>
                      {rxFile && (
                        <button
                          type="button"
                          aria-label="Remove prescription"
                          onClick={() => setRxFile(null)}
                          className="cursor-pointer rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  {rxError && <p role="alert" className="text-xs font-bold text-red-700">{rxError}</p>}
                  {rxFile && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                      <FileText className="h-4 w-4 shrink-0 text-emerald-700" />
                      <span className="truncate">
                        Attached: <b>{rxFile.name}</b> — medicines added now will link to this prescription.
                      </span>
                    </div>
                  )}
                </div>

                {/* Feature 1: Add Medicine & Set Timetable */}
                <form onSubmit={handleAddMedicineToSchedule} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">Add Medicine &amp; Set Timetable</h2>
                    <p className="text-xs text-slate-500">
                      Search a medicine or enter any custom name, then set its exact daily timings.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="relative">
                      <label htmlFor="sched-med-name" className="mb-1 block text-xs font-bold text-slate-700">
                        Medicine Name *
                      </label>
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <input
                          id="sched-med-name"
                          type="search"
                          value={newMedName}
                          onFocus={() => setShowMedSuggestions(true)}
                          onChange={(e) => {
                            setNewMedName(e.target.value);
                            setNewMedSelectedCatalogId(null);
                            setShowMedSuggestions(true);
                            setScheduleError('');
                          }}
                          placeholder="Search medicine or type your own..."
                          className="w-full rounded-xl border border-slate-300 bg-slate-50/80 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                        {newMedName && (
                          <button
                            type="button"
                            aria-label="Clear medicine search"
                            onClick={() => {
                              setNewMedName('');
                              setNewMedSelectedCatalogId(null);
                              setNewMedDosage('');
                              setShowMedSuggestions(false);
                            }}
                            className="absolute right-2.5 top-2.5 cursor-pointer rounded-md p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {newMedSelectedCatalogId && (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Selected: {newMedName}
                        </p>
                      )}

                      {showMedSuggestions && newMedName.trim().length > 0 && !newMedSelectedCatalogId && (() => {
                        const q = newMedName.trim().toLowerCase();
                        const matches = MEDICINES.filter(
                          (m) => m.name.toLowerCase().includes(q) || m.salt.toLowerCase().includes(q),
                        );
                        return (
                          <div className="absolute z-20 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                            {matches.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  setNewMedName(m.name);
                                  setNewMedDosage(m.packSize);
                                  setNewMedSelectedCatalogId(m.id);
                                  setShowMedSuggestions(false);
                                  setScheduleError('');
                                }}
                                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition hover:bg-emerald-50"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-slate-900">{m.name}</p>
                                  <p className="truncate text-[11px] text-slate-500">
                                    {m.salt} · {m.packSize}
                                  </p>
                                </div>
                                <span className="shrink-0 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                  Select
                                </span>
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => setShowMedSuggestions(false)}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2 text-left text-xs font-bold text-emerald-700 hover:bg-slate-50"
                            >
                              <Plus className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                Use &ldquo;{newMedName.trim()}&rdquo;
                              </span>
                            </button>
                          </div>
                        );
                      })()}
                    </div>

                    {!newMedSelectedCatalogId && (
                      <div>
                        <label htmlFor="sched-med-dosage" className="mb-1 block text-xs font-bold text-slate-700">
                          Strength / Form (optional)
                        </label>
                        <input
                          id="sched-med-dosage"
                          type="text"
                          value={newMedDosage}
                          onChange={(e) => setNewMedDosage(e.target.value)}
                          placeholder="e.g. 500mg Tablet, 5ml Syrup"
                          className="w-full rounded-xl border border-slate-300 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Time Slots & Exact Timing */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-700">Time Slots &amp; Exact Timing *</p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {SLOTS.map(({ key, label, Icon }) => {
                        const active = newMedSlots.includes(key);
                        return (
                          <div
                            key={key}
                            className={`rounded-xl border p-2.5 transition ${
                              active ? 'border-emerald-500 bg-emerald-50/60' : 'border-slate-200 bg-slate-50/60'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleNewMedSlot(key)}
                              aria-pressed={active}
                              className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold ${
                                active ? 'bg-emerald-600 text-white' : 'text-slate-700 hover:bg-slate-200/70'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" /> {label}
                            </button>
                            {active && (
                              <input
                                type="time"
                                aria-label={`${label} time`}
                                value={newMedSlotTimes[key]}
                                onChange={(e) =>
                                  setNewMedSlotTimes((prev) => ({ ...prev, [key]: e.target.value }))
                                }
                                className="mt-2 w-full rounded-lg border border-emerald-200 bg-white px-2 py-1 text-center text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dosage, Days, Food Timing */}
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="sched-per-dose" className="mb-1 block text-xs font-bold text-slate-700">
                        Per Dose
                      </label>
                      <select
                        id="sched-per-dose"
                        value={newMedPerDose}
                        onChange={(e) => setNewMedPerDose(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/80 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      >
                        {[0.5, 1, 1.5, 2, 3].map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sched-days" className="mb-1 block text-xs font-bold text-slate-700">
                        Duration (Days)
                      </label>
                      <input
                        id="sched-days"
                        type="number"
                        min={1}
                        max={180}
                        value={newMedDays}
                        onChange={(e) =>
                          setNewMedDays(Math.min(180, Math.max(1, Math.floor(Number(e.target.value)) || 1)))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/80 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="sched-food" className="mb-1 block text-xs font-bold text-slate-700">
                        Food Timing
                      </label>
                      <select
                        id="sched-food"
                        value={newMedFood}
                        onChange={(e) => setNewMedFood(e.target.value as FoodTiming)}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/80 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      >
                        {FOOD_TIMINGS.map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Optional Note */}
                  <input
                    type="text"
                    value={newMedNotes}
                    onChange={(e) => setNewMedNotes(e.target.value)}
                    placeholder="Optional instruction (e.g., take with warm water)"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />

                  {scheduleError && (
                    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                      {scheduleError}
                    </p>
                  )}
                  {scheduleSuccess && (
                    <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                      {scheduleSuccess}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add to Timetable</span>
                  </button>
                </form>

                {/* Saved Timetable Entries */}
                <div className="space-y-3">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Scheduled Medicines ({schedule.length})
                  </h2>

                  {schedule.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
                      No medicines in your timetable yet. Add one above or upload a prescription first.
                    </div>
                  ) : (
                    schedule.map((entry) => {
                      const info = resolveMed(entry.medId);
                      if (!info) return null;
                      return (
                        <div key={entry.medId} className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-sm font-bold text-slate-900">{info.name}</p>
                                {entry.rxFileName && (
                                  <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                    Rx
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500">
                                {info.subtitle}
                                {entry.rxFileName ? ` · ${entry.rxFileName}` : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromSchedule(entry.medId)}
                              aria-label={`Remove ${info.name} from timetable`}
                              className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-3">
                            {SLOTS.map(({ key, label, Icon }) => {
                              const active = entry.slots.includes(key);
                              return (
                                <div key={key} className="space-y-1">
                                  <button
                                    type="button"
                                    onClick={() => toggleSlot(entry.medId, key)}
                                    aria-pressed={active}
                                    className={`flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                                      active
                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                  >
                                    <Icon className="h-3.5 w-3.5" /> {label}
                                  </button>
                                  {active && (
                                    <input
                                      type="time"
                                      aria-label={`${info.name} ${label} time`}
                                      value={entry.slotTimes?.[key] ?? DEFAULT_SLOT_TIMES[key]}
                                      onChange={(e) => updateSlotTime(entry.medId, key, e.target.value)}
                                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-center text-xs font-bold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs text-slate-700">
                            <label className="flex items-center gap-1.5">
                              Per dose
                              <select
                                value={entry.perDose}
                                onChange={(e) => updateEntry(entry.medId, { perDose: Number(e.target.value) })}
                                className="rounded-md border border-slate-300 bg-white px-1.5 py-1 text-slate-900"
                              >
                                {[0.5, 1, 1.5, 2, 3].map((n) => (
                                  <option key={n} value={n}>{n}</option>
                                ))}
                              </select>
                            </label>
                            <label className="flex items-center gap-1.5">
                              Days
                              <input
                                type="number"
                                min={1}
                                max={180}
                                value={entry.days}
                                onChange={(e) =>
                                  updateEntry(entry.medId, {
                                    days: Math.min(180, Math.max(1, Math.floor(Number(e.target.value)) || 1)),
                                  })
                                }
                                className="w-16 rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-900"
                              />
                            </label>
                            <select
                              aria-label="Food timing"
                              value={entry.food}
                              onChange={(e) => updateEntry(entry.medId, { food: e.target.value as FoodTiming })}
                              className="rounded-md border border-slate-300 bg-white px-1.5 py-1 text-slate-900"
                            >
                              {FOOD_TIMINGS.map((f) => (
                                <option key={f} value={f}>{f}</option>
                              ))}
                            </select>
                          </div>

                          <input
                            type="text"
                            value={entry.notes ?? ''}
                            onChange={(e) => updateEntry(entry.medId, { notes: e.target.value })}
                            placeholder="Add instruction note (optional)"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                          />
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-20 lg:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">Today</h2>
                  {schedule.length > 0 && (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      {dosesLeft} left
                    </span>
                  )}
                </div>
                {todayList}
                {schedule.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Clear your entire timetable?')) {
                        save({ schedule: [], customMeds: [] });
                        setScheduleSuccess('');
                        setScheduleError('');
                      }
                    }}
                    className="w-full cursor-pointer rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    Clear timetable
                  </button>
                )}
              </aside>
            </div>
          </div>
        )}

        {tab === 'track' && !activeOrder && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Bike className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-bold">No active order</p>
            <button onClick={() => setTab('shop')} className="mt-2 cursor-pointer text-xs font-bold text-emerald-700">Browse medicines</button>
          </div>
        )}

        {/* Stays mounted (moved off screen) so switching tabs does not restart tracking */}
        {activeOrder && (
          <div className={tab === 'track' ? '' : 'invisible fixed -left-[200vw] top-0 w-full'}>
            <LiveRiderMap
              key={activeOrder.orderId}
              order={activeOrder}
              isDelivered={isActiveOrderDelivered}
              onDelivered={() => handleOrderDelivered(activeOrder.orderId)}
              onCancelOrder={(reason) => handleCancelOrder(activeOrder.orderId, reason)}
              onDismiss={() => {
                setActiveOrder(null);
                setTab('shop');
              }}
            />
          </div>
        )}
        </main>
      </div>

      {/* Floating right-side cart button (activates when at least one item is added) */}
      {!isCartOpen && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          disabled={totalUnits === 0}
          aria-label={totalUnits > 0 ? `Open cart with ${totalUnits} item(s), total ₹${subtotal}` : 'Cart is empty'}
          title={totalUnits > 0 ? `View cart · ₹${subtotal}` : 'Add a product to activate cart'}
          className={`fixed right-4 bottom-20 z-40 flex items-center gap-2.5 rounded-full border p-3.5 transition-all duration-200 sm:right-6 md:bottom-8 ${
            totalUnits > 0
              ? 'cursor-pointer border-emerald-500/40 bg-gradient-to-r from-emerald-600 to-teal-700 px-4 text-white shadow-xl shadow-emerald-700/30 hover:scale-105 hover:from-emerald-700 hover:to-teal-800 active:scale-95'
              : 'cursor-not-allowed border-slate-200 bg-white/90 text-slate-400 opacity-65 shadow-sm'
          }`}
        >
          <span className="relative flex items-center justify-center">
            <ShoppingCart className="h-5 w-5" />
            {totalUnits > 0 && (
              <span className="absolute -right-2.5 -top-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-black text-emerald-800 shadow-xs">
                {totalUnits}
              </span>
            )}
          </span>
          {totalUnits > 0 && (
            <span className="text-xs font-extrabold tracking-tight">₹{subtotal}</span>
          )}
        </button>
      )}

      {/* Mobile: bottom navigation */}
      <div className="fixed inset-x-0 bottom-0 z-30 md:hidden">
        <nav className="flex border-t border-slate-200 bg-white">{tabButtons(true)}</nav>
      </div>

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60" onClick={() => setIsCartOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Cart" onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-md flex-col bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h3 className="text-lg font-extrabold">Your cart</h3>
                {cartItems.length > 0 && <p className="text-xs font-semibold text-emerald-600">Delivery in about {etaMinutes} mins</p>}
              </div>
              <button aria-label="Close cart" onClick={() => setIsCartOpen(false)} className="cursor-pointer rounded-lg bg-slate-100 p-2">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {cartItems.length === 0 && <p className="py-16 text-center text-sm font-bold text-slate-500">Your cart is empty</p>}
              {needsRx && rxBox}
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3.5">
                  <div>
                    <h4 className="text-xs font-bold">{item.name}</h4>
                    <p className="text-[11px] text-slate-500">₹{item.price} × {item.qty} = ₹{item.price * item.qty}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {stepper(item, item.qty)}
                    <button aria-label={`Delete ${item.name}`} onClick={() => setQty(item.id, 0)} className="cursor-pointer p-2 text-slate-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {cartItems.length > 0 && (
              <div className="space-y-3 border-t border-slate-200 bg-slate-50 p-5">
                <div className="space-y-1 text-xs text-slate-500">
                  <p className="flex justify-between"><span>Deliver to</span><span className="max-w-[60%] truncate">{user?.address || 'Sign in to add address'}</span></p>
                  <p className="flex justify-between"><span>Delivery fee</span><span className="font-bold text-emerald-600">FREE</span></p>
                  <p className="flex justify-between"><span>You save on MRP</span><span className="font-bold text-emerald-600">₹{savings}</span></p>
                  <p className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900"><span>Total</span><span>₹{subtotal}</span></p>
                </div>
                {checkoutError && <p role="alert" className="text-xs font-bold text-red-700">{checkoutError}</p>}
                <button onClick={placeOrder} className="w-full cursor-pointer rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white">
                  {user ? `Place order · ₹${subtotal}` : 'Sign in to order'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {cancelTargetOrderId && (
        <CancelOrderModal
          isOpen={true}
          orderId={cancelTargetOrderId}
          onClose={() => setCancelTargetOrderId(null)}
          onConfirm={(reason) => handleCancelOrder(cancelTargetOrderId, reason)}
        />
      )}
    </div>
  );
}