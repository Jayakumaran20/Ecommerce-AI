export interface CartItem { id: number; productId: number; productName: string; productImage?: string; unitPrice: number; quantity: number; totalPrice: number; availableStock: number; }
export interface Cart { id: number; userId: number; items: CartItem[]; subTotal: number; totalItems: number; updatedAt: string; }
export interface AddToCartDto { productId: number; quantity: number; }
export interface UpdateCartItemDto { quantity: number; }
