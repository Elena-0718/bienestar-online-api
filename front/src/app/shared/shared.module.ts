import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

// ✅ TU PIPE Y COMPONENTE COMPARTIDOS
import { SafeUrlPipe } from 'src/app/pages/safe-url.pipe';
import { VideoCallWidgetComponent } from 'src/app/pages/video-call-widget/video-call-widget.component';

import { DragDropModule } from '@angular/cdk/drag-drop';

@NgModule({
  imports: [
    CommonModule,
    DragDropModule, // ✅ porque tu widget es movible
  ],
  declarations: [
    SafeUrlPipe,
    VideoCallWidgetComponent,
  ],
  exports: [
    SafeUrlPipe,
    VideoCallWidgetComponent,
  ],
})
export class SharedModule {}