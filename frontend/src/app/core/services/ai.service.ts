import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ChatRequest, ChatResponse, RecommendationResponse } from '../models/ai.models';

@Injectable({ providedIn: 'root' })
export class AiService {
  private base = `${environment.apiUrl}/ai`;
  constructor(private http: HttpClient) {}

  chat(req: ChatRequest) { return this.http.post<ChatResponse>(`${this.base}/chat`, req); }
  getRecommendations(count = 5) { return this.http.get<RecommendationResponse>(`${this.base}/recommendations`, { params: { count } }); }
  semanticSearch(query: string, topK = 10) { return this.http.post<any>(`${this.base}/search`, { query, topK }); }
  generateDescription(productName: string, category: string, existingDescription?: string) {
    return this.http.post<any>(`${this.base}/generate-description`, { productName, category, existingDescription });
  }
}
