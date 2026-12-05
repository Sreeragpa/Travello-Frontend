import { AfterViewInit, Component, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { initFlowbite } from 'flowbite';
import { SidebarComponent } from "./shared/widgets/sidebar/sidebar.component";
import { AuthService } from './core/services/auth.service';
import { NotificationService } from './core/services/notification.service';
import { SocketioService } from './core/services/socketio.service';
import { MytoastComponent } from "./shared/widgets/mytoast/mytoast.component";


@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.css',
    imports: [RouterOutlet, MytoastComponent]
})
export class AppComponent implements AfterViewInit {
  title = 'Travello-Frontend';
  private readonly document = inject(DOCUMENT);
  readonly darkmode = signal(this.readTheme());

  private readTheme(): boolean {
    try {
      return this.document.defaultView?.localStorage.getItem('travello-theme') === 'dark';
    } catch {
      return false;
    }
  }

  toggleTheme(): void {
    this.darkmode.update(dark => !dark);
    this.applyTheme();
    try {
      this.document.defaultView?.localStorage.setItem('travello-theme', this.darkmode() ? 'dark' : 'light');
    } catch {
      // Theme switching still works when storage is unavailable.
    }
  }

  private applyTheme(): void {
    this.document.documentElement.classList.toggle('dark', this.darkmode());
    this.document.documentElement.classList.toggle('light', !this.darkmode());
  }
  constructor(private authService: AuthService,private socketIOService: SocketioService){
    this.applyTheme();
  }
  ngAfterViewInit(): void {
    initFlowbite();
  }
}
