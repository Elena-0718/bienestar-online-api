import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SupportService {
  // ✅ Puedes mover esto a environment si quieres
  private readonly WHATSAPP_NUMBER = '573186844954';
  private readonly SUPPORT_EMAIL = 'noridarueda37@gmail.com';

  constructor() {}

  buildMessage(data: {
    issueType: string;
    productUuid?: string;
    description: string;
    userLabel?: string; // opcional (ej: email o nombre si lo tienes en localstorage)
  }): string {
    const lines: string[] = [];

    lines.push('🧾 Bienestar Online - Solicitud de Soporte');
    if (data.userLabel) lines.push(`👤 Usuario: ${data.userLabel}`);
    lines.push(`📌 Categoría: ${data.issueType}`);

    if (data.productUuid?.trim()) {
      lines.push(`🆔 Producto UUID: ${data.productUuid.trim()}`);
    }

    lines.push('------------------------------');
    lines.push(data.description?.trim() || '(Sin descripción)');
    lines.push('------------------------------');
    lines.push(`⏱ Fecha: ${new Date().toLocaleString()}`);

    return lines.join('\n');
  }

  openWhatsApp(message: string): void {
    const text = encodeURIComponent(message);
    window.open(`https://wa.me/${this.WHATSAPP_NUMBER}?text=${text}`, '_blank');
  }

  openEmail(subject: string, body: string): void {
    const s = encodeURIComponent(subject);
    const b = encodeURIComponent(body);
    window.location.href = `mailto:${this.SUPPORT_EMAIL}?subject=${s}&body=${b}`;
  }

  getWhatsappNumber(): string {
    return this.WHATSAPP_NUMBER;
  }

  getSupportEmail(): string {
    return this.SUPPORT_EMAIL;
  }
}