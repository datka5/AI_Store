export type StockStatus = "IN_STOCK" | "OUT_OF_STOCK" | "CONTACT";

export interface UserDTO {
  id: number;
  username: string;
  email: string;
  fullName: string;
  avatar: string;
  role: "user" | "admin" | string;
  status: "active" | "inactive" | string;
  balance: number;
  phone: string;
  telegram: string;
  occupation: string;
  hometown: string;
  isVerified: boolean;
  note: string;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface SessionUser {
  id: number;
  username: string;
  email: string;
  fullName: string;
  avatar: string;
  role: string;
  status: string;
  balance: number;
  phone: string;
  telegram: string;
  occupation: string;
  hometown: string;
  isVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface MemberTierInfo {
  currentTier: "Member" | "Silver" | "Gold" | "Diamond";
  nextTier: string | null;
  nextThreshold: number | null;
  remainingToNext: number;
  progressPercent: number;
}

export interface WalletTransactionDTO {
  id: number;
  userId: number;
  type: "DEPOSIT" | "PURCHASE" | "REFUND" | "ADJUST" | string;
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
}

export interface AccountStatsDTO {
  tier: MemberTierInfo;
  totalDeposited: number;
  depositCount: number;
  totalSpent: number;
  purchaseCount: number;
  totalRefunded: number;
  refundCount: number;
  last30DaysDeposit: number;
  last30DaysSpent: number;
  daysJoined: number;
  transactions: WalletTransactionDTO[];
}

export interface ChatPeerDTO {
  id: number;
  username: string;
  fullName: string;
  avatar: string;
  isVerified: boolean;
  role: string;
}

export interface ChatMessageDTO {
  id: number;
  conversationId: number;
  senderId: number;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface ConversationDTO {
  id: number;
  peer: ChatPeerDTO;
  lastMessage: {
    content: string;
    senderId: number;
    createdAt: string;
  } | null;
  unreadCount: number;
  lastMessageAt: string;
}

export interface OrderDTO {
  id: number;
  orderCode: string;
  userId: number;
  username?: string;
  userEmail?: string;
  productId: number | null;
  brandName: string;
  productName: string;
  price: number;
  status: "PENDING" | "COMPLETED" | "CANCELLED" | string;
  deliveryInfo: string;
  userNote: string;
  createdAt: string;
}

export interface ShopConfigDTO {
  id: number;
  storeName: string;
  slogan: string;
  announcement: string;
  zaloUrl: string;
  telegramUrl: string;
  facebookUrl: string;
  phone: string;
  supportNote: string;
  depositNote: string;
}

export interface ProductDTO {
  id: number;
  brandId: number;
  name: string;
  price: number;
  originalPrice: number | null;
  stockStatus: StockStatus | string;
  stockCount: number | null;
  features: string;
  warranty: string;
  badge: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface BrandDTO {
  id: number;
  categoryId: number;
  name: string;
  slug: string;
  color: string;
  badgeText: string;
  logoUrl: string;
  sortOrder: number;
  isVisible: boolean;
  products: ProductDTO[];
}

export interface CategoryDTO {
  id: number;
  name: string;
  slug: string;
  groupName: string;
  icon: string;
  description: string;
  sortOrder: number;
  isVisible: boolean;
  brands: BrandDTO[];
}
