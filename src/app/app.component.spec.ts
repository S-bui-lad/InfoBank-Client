import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService, ExtractResponse } from './gemini.service';

@Component({
  selector: 'app-banking-extract',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class BankingExtractComponent {
  private geminiService = inject(GeminiService);

  // Signals
  status = signal<string>('');
  raw = signal<string>('');
  result = signal<ExtractResponse | null>(null);
  error = signal<string>('');
  showRaw = signal<boolean>(false);

  onFile(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.status.set('Đang xử lý PDF...');
    this.error.set('');
    this.result.set(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        // Giả lập việc đọc PDF (trong thực tế bạn cần thư viện PDF parser)
        const text = await this.extractTextFromPDF(file);
        this.raw.set(text);
        
        if (text.length < 10) {
          this.error.set('Nội dung PDF quá ngắn. Cần ít nhất 10 ký tự.');
          this.status.set('Lỗi: Nội dung quá ngắn');
          return;
        }

        this.status.set('Đang trích xuất thông tin...');
        const response = await this.geminiService.extract(text).toPromise();
        
        if (response) {
          this.result.set(response);
          this.status.set('Hoàn thành!');
        } else {
          this.error.set('Không nhận được phản hồi từ server');
          this.status.set('Lỗi: Không có phản hồi');
        }
      } catch (err: any) {
        this.error.set(err?.message || 'Lỗi không xác định');
        this.status.set('Lỗi: ' + (err?.message || 'Không xác định'));
      }
    };

    reader.readAsArrayBuffer(file);
  }

  onCheckboxChange(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.showRaw.set(checked);
  }

  // Giả lập việc trích xuất text từ PDF
  private async extractTextFromPDF(file: File): Promise<string> {
    // Trong thực tế, bạn cần sử dụng thư viện như pdf.js hoặc pdf-parse
    // Đây chỉ là giả lập để demo
    return new Promise((resolve) => {
      setTimeout(() => {
        // Giả lập nội dung PDF tiếng Pháp
        resolve(`Voici un document bancaire français.
        
Le titulaire de la carte est Jean Dupont.
Le numéro IBAN est FR7630006000011234567890189.
Le numéro de compte est 12345678901.
Le code BIC/SWIFT est BNPAFRPP.
Le nom de la banque est BNP Paribas.

Ce document contient les informations bancaires nécessaires pour le traitement.`);
      }, 1000);
    });
  }

  // Helper methods cho confidence
  getConfidenceClass(confidence?: number): string {
    if (!confidence) return 'confidence-low';
    if (confidence >= 0.8) return 'confidence-high';
    if (confidence >= 0.5) return 'confidence-medium';
    return 'confidence-low';
  }

  getConfidenceText(confidence?: number): string {
    if (!confidence) return 'Không xác định';
    if (confidence >= 0.8) return 'Cao';
    if (confidence >= 0.5) return 'Trung bình';
    return 'Thấp';
  }
}
