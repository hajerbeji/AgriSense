import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { RootComponent } from './root.component';
import { authInterceptor } from './app.service';
import { routes } from './app.routes';

bootstrapApplication(RootComponent, { providers: [provideHttpClient(withInterceptors([authInterceptor])), provideRouter(routes)] });
