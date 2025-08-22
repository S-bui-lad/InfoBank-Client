import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type ExtractResponse = {
  cardholder_name?: string;
  iban?: string;
  account_number?: string;
  bic_swift?: string;
  bank_name?: string;
  _confidence?: number;
  _source?: 'gemini';
};

@Injectable({ providedIn: 'root' })
export class GeminiService {
  private http = inject(HttpClient);
  base = 'http://localhost:8787/api/gemini';

  extract(text: string, model = 'gemini-2.5-flash'): Observable<ExtractResponse> {
    return this.http.post<ExtractResponse>(`${this.base}/extract`, { text, model });
  }

  // Upload PDF file directly to backend for extraction
  extractPdf(file: File, model = 'gemini-2.5-flash'): Observable<ExtractResponse> {
    const form = new FormData();
    form.append('file', file);
    form.append('model', model);
    return this.http.post<ExtractResponse>(`${this.base}/extract-pdf`, form);
  }
}
