import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import {
  Product,
  ProductCategory,
  Order,
  CartItem,
  MerchantPaymentSettings,
  OrderPaymentDetails,
} from '../types';

const PRODUCTS_COL = 'products';
const ORDERS_COL = 'orders';
const SETTINGS_COL = 'storeSettings';
const PAYMENT_SETTINGS_ID = 'payment';

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  return cleaned && ID_PATTERN.test(cleaned) ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

function clampString(val: string | undefined, max: number, fallback = ''): string {
  const str = (val ?? fallback).trim();
  return str.slice(0, max);
}

function clampNumber(val: number | undefined, min: number, max: number, fallback = 0): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.min(max, Math.max(min, num));
}

function serializeProduct(prod: Product) {
  const id = sanitizeId(prod.id, 'prod');
  const payload: Record<string, unknown> = {
    id,
    name: clampString(prod.name, 140, 'Untitled Garment'),
    category: prod.category,
    price: clampNumber(prod.price, 0, 1000000, 0),
    description: clampString(prod.description, 2000),
    images: (prod.images.length > 0 ? prod.images : ['']).slice(0, 10).map((u) => u.slice(0, 1000)),
    sizes: (prod.sizes.length > 0 ? prod.sizes : ['M']).slice(0, 15).map((s) => s.slice(0, 20)),
    stock: clampNumber(prod.stock, 0, 100000, 0),
    rating: clampNumber(prod.rating, 0, 5, 5),
    reviewsCount: clampNumber(prod.reviewsCount, 0, 1000000, 1),
    material: clampString(prod.material, 200),
    careInstructions: clampString(prod.careInstructions, 300),
    fit: clampString(prod.fit, 200),
    updatedAt: serverTimestamp(),
  };

  if (typeof prod.originalPrice === 'number' && prod.originalPrice > 0) {
    payload.originalPrice = clampNumber(prod.originalPrice, 0, 1000000, 0);
  }
  if (typeof prod.isNewArrival === 'boolean') {
    payload.isNewArrival = prod.isNewArrival;
  }
  if (typeof prod.isBestSeller === 'boolean') {
    payload.isBestSeller = prod.isBestSeller;
  }
  return { id, payload };
}

function serializePaymentDetails(pd?: OrderPaymentDetails): Record<string, string> | undefined {
  if (!pd) return undefined;
  const out: Record<string, string> = {};
  if (pd.upiId) out.upiId = clampString(pd.upiId, 120);
  if (pd.upiApp) out.upiApp = clampString(pd.upiApp, 60);
  if (pd.bankName) out.bankName = clampString(pd.bankName, 100);
  if (pd.cardLast4) out.cardLast4 = clampString(pd.cardLast4, 10);
  if (pd.transactionRef) out.transactionRef = clampString(pd.transactionRef, 120);
  if (pd.merchantUpiId) out.merchantUpiId = clampString(pd.merchantUpiId, 120);
  if (pd.paymentStatus) out.paymentStatus = pd.paymentStatus;
  if (pd.paymentReceiptUrl) out.paymentReceiptUrl = clampString(pd.paymentReceiptUrl, 500);
  if (pd.paidAt) out.paidAt = clampString(pd.paidAt, 64);
  return Object.keys(out).length > 0 ? out : undefined;
}

interface StoredOrderItem {
  id: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  selectedSize: string;
  quantity: number;
  category: ProductCategory;
}

function deserializeOrderDoc(data: Record<string, unknown>, docId: string): Order {
  const rawCreated = data.createdAt;
  const createdAtIso =
    rawCreated instanceof Timestamp
      ? rawCreated.toDate().toISOString()
      : typeof rawCreated === 'string'
      ? rawCreated
      : new Date().toISOString();

  const rawItems = Array.isArray(data.items) ? (data.items as StoredOrderItem[]) : [];
  const items: CartItem[] = rawItems.map((it) => ({
    id: String(it.id || `${it.productId}_${it.selectedSize}`),
    selectedSize: String(it.selectedSize || 'M'),
    quantity: Number(it.quantity || 1),
    product: {
      id: String(it.productId || 'prod'),
      name: String(it.name || 'Garment'),
      category: (it.category || 'Casual') as ProductCategory,
      price: Number(it.price || 0),
      description: '',
      images: [String(it.image || '')],
      sizes: [String(it.selectedSize || 'M')],
      stock: 0,
      rating: 5,
      reviewsCount: 0,
      material: '',
      careInstructions: '',
      fit: '',
    },
  }));

  const rawCustomer = (data.customer || {}) as Record<string, unknown>;
  return {
    id: docId,
    orderNumber: String(data.orderNumber || docId),
    createdAt: createdAtIso,
    customerUid: typeof data.customerUid === 'string' ? data.customerUid : undefined,
    customer: {
      fullName: String(rawCustomer.fullName || ''),
      email: String(rawCustomer.email || ''),
      phone: String(rawCustomer.phone || ''),
      address: String(rawCustomer.address || ''),
      city: String(rawCustomer.city || ''),
      state: typeof rawCustomer.state === 'string' ? rawCustomer.state : undefined,
      postalCode: String(rawCustomer.postalCode || ''),
      country: String(rawCustomer.country || 'India'),
    },
    items,
    subtotal: Number(data.subtotal || 0),
    discount: Number(data.discount || 0),
    discountCode: typeof data.discountCode === 'string' ? data.discountCode : undefined,
    shippingFee: Number(data.shippingFee || 0),
    total: Number(data.total || 0),
    status: (data.status as Order['status']) || 'Pending',
    paymentMethod: (data.paymentMethod as Order['paymentMethod']) || 'upi',
    paymentDetails: (data.paymentDetails as OrderPaymentDetails | undefined) || undefined,
  };
}

export async function fetchProductsFromCloud(): Promise<Product[] | null> {
  try {
    const q = query(collection(db, PRODUCTS_COL), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        name: String(data.name || ''),
        category: data.category as ProductCategory,
        price: Number(data.price || 0),
        originalPrice: typeof data.originalPrice === 'number' ? data.originalPrice : undefined,
        description: String(data.description || ''),
        images: Array.isArray(data.images) ? (data.images as string[]) : [],
        sizes: Array.isArray(data.sizes) ? (data.sizes as string[]) : ['M'],
        stock: Number(data.stock || 0),
        rating: Number(data.rating || 5),
        reviewsCount: Number(data.reviewsCount || 0),
        isNewArrival: Boolean(data.isNewArrival),
        isBestSeller: Boolean(data.isBestSeller),
        material: String(data.material || ''),
        careInstructions: String(data.careInstructions || ''),
        fit: String(data.fit || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRODUCTS_COL);
  }
}

export async function saveProductToCloud(prod: Product): Promise<void> {
  const { id, payload } = serializeProduct(prod);
  const path = `${PRODUCTS_COL}/${id}`;
  try {
    await setDoc(doc(db, PRODUCTS_COL, id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromCloud(productId: string): Promise<void> {
  const id = sanitizeId(productId, 'prod');
  const path = `${PRODUCTS_COL}/${id}`;
  try {
    await deleteDoc(doc(db, PRODUCTS_COL, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedProductsToCloud(products: Product[]): Promise<void> {
  // Batch write catalog items (chunked safely under Firestore's 500-op batch limit)
  const batch = writeBatch(db);
  for (const prod of products.slice(0, 50)) {
    const { id, payload } = serializeProduct(prod);
    batch.set(doc(db, PRODUCTS_COL, id), payload);
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PRODUCTS_COL);
  }
}

export async function fetchStorePaymentSettings(): Promise<MerchantPaymentSettings | null> {
  const path = `${SETTINGS_COL}/${PAYMENT_SETTINGS_ID}`;
  try {
    const snap = await getDoc(doc(db, SETTINGS_COL, PAYMENT_SETTINGS_ID));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      upiId: String(data.upiId || ''),
      payeeName: String(data.payeeName || ''),
      merchantPhone: String(data.merchantPhone || ''),
      bankAccountNumber: String(data.bankAccountNumber || ''),
      accountHolderName: String(data.accountHolderName || ''),
      bankName: String(data.bankName || ''),
      ifscCode: String(data.ifscCode || ''),
      branchName: typeof data.branchName === 'string' ? data.branchName : undefined,
      instructionsNote: typeof data.instructionsNote === 'string' ? data.instructionsNote : undefined,
      customQrUrl: typeof data.customQrUrl === 'string' ? data.customQrUrl : undefined,
      allowCod: Boolean(data.allowCod),
      allowCard: Boolean(data.allowCard),
      allowNetBanking: Boolean(data.allowNetBanking),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStorePaymentSettings(settings: MerchantPaymentSettings): Promise<void> {
  const path = `${SETTINGS_COL}/${PAYMENT_SETTINGS_ID}`;
  const payload: Record<string, unknown> = {
    upiId: clampString(settings.upiId, 100),
    payeeName: clampString(settings.payeeName, 120, 'Atelier Homme Menswear'),
    merchantPhone: clampString(settings.merchantPhone, 32),
    bankAccountNumber: clampString(settings.bankAccountNumber, 40),
    accountHolderName: clampString(settings.accountHolderName, 120),
    bankName: clampString(settings.bankName, 100),
    ifscCode: clampString(settings.ifscCode, 20),
    allowCod: Boolean(settings.allowCod),
    allowCard: Boolean(settings.allowCard),
    allowNetBanking: Boolean(settings.allowNetBanking),
    updatedAt: serverTimestamp(),
  };
  if (settings.branchName) payload.branchName = clampString(settings.branchName, 120);
  if (settings.instructionsNote) payload.instructionsNote = clampString(settings.instructionsNote, 600);
  if (settings.customQrUrl) payload.customQrUrl = clampString(settings.customQrUrl, 500);
  try {
    await setDoc(doc(db, SETTINGS_COL, PAYMENT_SETTINGS_ID), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrderInCloud(order: Order): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with Google to place your order.');
  }
  const id = sanitizeId(order.id, 'ord');
  const orderNumber = order.orderNumber.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 32);

  const items: StoredOrderItem[] = order.items.slice(0, 25).map((item) => ({
    id: clampString(item.id, 160, `${item.product.id}_${item.selectedSize}`),
    productId: sanitizeId(item.product.id, 'prod'),
    name: clampString(item.product.name, 140, 'Garment'),
    image: clampString(item.product.images[0], 1000),
    price: clampNumber(item.product.price, 0, 1000000, 0),
    selectedSize: clampString(item.selectedSize, 20, 'M'),
    quantity: clampNumber(item.quantity, 1, 99, 1),
    category: item.product.category,
  }));

  const customerPayload: Record<string, string> = {
    fullName: clampString(order.customer.fullName, 120, 'Customer'),
    email: clampString(order.customer.email || auth.currentUser?.email || '', 254),
    phone: clampString(order.customer.phone, 32),
    address: clampString(order.customer.address, 400),
    city: clampString(order.customer.city, 100),
    postalCode: clampString(order.customer.postalCode, 20),
    country: clampString(order.customer.country, 80, 'India'),
  };
  if (order.customer.state) {
    customerPayload.state = clampString(order.customer.state, 100);
  }

  const payload: Record<string, unknown> = {
    id,
    orderNumber,
    customerUid: uid,
    customer: customerPayload,
    items,
    subtotal: clampNumber(order.subtotal, 0, 5000000, 0),
    discount: clampNumber(order.discount, 0, 5000000, 0),
    shippingFee: clampNumber(order.shippingFee, 0, 100000, 0),
    total: clampNumber(order.total, 0, 5000000, 0),
    status: order.status === 'Processing' ? 'Processing' : 'Pending',
    paymentMethod: order.paymentMethod,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (order.discountCode) {
    payload.discountCode = clampString(order.discountCode, 32);
  }
  const paymentDetails = serializePaymentDetails(order.paymentDetails);
  if (paymentDetails) {
    payload.paymentDetails = paymentDetails;
  }

  const path = `${ORDERS_COL}/${id}`;
  try {
    await setDoc(doc(db, ORDERS_COL, id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderInCloud(
  orderId: string,
  updates: { status?: Order['status']; paymentDetails?: OrderPaymentDetails }
): Promise<void> {
  const id = sanitizeId(orderId, 'ord');
  const path = `${ORDERS_COL}/${id}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.status) payload.status = updates.status;
  const serializedPd = serializePaymentDetails(updates.paymentDetails);
  if (serializedPd) payload.paymentDetails = serializedPd;
  try {
    await updateDoc(doc(db, ORDERS_COL, id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToOrders(
  options: { isAdmin: boolean; uid: string },
  onOrders: (orders: Order[]) => void,
  onError?: (err: Error) => void
): () => void {
  const ordersQuery = options.isAdmin
    ? query(collection(db, ORDERS_COL), orderBy('createdAt', 'desc'), limit(100))
    : query(
        collection(db, ORDERS_COL),
        where('customerUid', '==', options.uid),
        limit(50)
      );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const parsed = snapshot.docs.map((d) =>
        deserializeOrderDoc(d.data() as Record<string, unknown>, d.id)
      );
      if (!options.isAdmin) {
        parsed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
      onOrders(parsed);
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
      handleFirestoreError(error, OperationType.LIST, ORDERS_COL);
    }
  );
}
