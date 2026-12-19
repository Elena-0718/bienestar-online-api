import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-video-call-widget',
  templateUrl: './video-call-widget.component.html',
  styleUrls: ['./video-call-widget.component.scss']
})
export class VideoCallWidgetComponent {

  @Input() title = '';
  @Input() url!: string;

  @Output() closed = new EventEmitter<void>();

  safeUrl!: SafeResourceUrl;

  constructor(private sanitizer: DomSanitizer) {}

  ngOnChanges() {
    if (this.url) {
      this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.url);
    }
  }

  close() {
    this.closed.emit();
  }
}