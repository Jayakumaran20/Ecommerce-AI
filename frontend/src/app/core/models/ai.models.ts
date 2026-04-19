export interface ChatRequest { message: string; sessionId?: string; }
export interface ProductSuggestion { id: number; name: string; price: number; imageUrl?: string; averageRating: number; }
export interface ChatResponse { response: string; sessionId: string; productSuggestions: ProductSuggestion[]; timestamp: string; }
export interface ChatMessage { role: 'user' | 'assistant'; content: string; timestamp: Date; suggestions?: ProductSuggestion[]; }
export interface RecommendationResponse { recommendations: ProductSuggestion[]; recommendationReason: string; }
