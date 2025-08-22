import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService, ExtractResponse } from './gemini.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  private geminiService = inject(GeminiService);

  // Signals
  status = signal<string>('');
  result = signal<ExtractResponse | null>(null);
  error = signal<string>('');

  onFile(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.status.set('Đang tải PDF lên...');
    this.error.set('');
    this.result.set(null);

    this.geminiService.extractPdf(file).subscribe({
      next: (response) => {
        this.result.set(response);
        this.status.set('Hoàn thành!');
      },
      error: (err) => {
        this.error.set(err?.error?.message || err?.message || 'Lỗi khi tải PDF');
        this.status.set('Lỗi: ' + (err?.error?.message || err?.message || 'Không xác định'));
      }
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
