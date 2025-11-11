import { Component, signal, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Subscription, filter, take } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { sanitizeInput, isValidEmail } from '../../utils/sanitize.util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule, MatIconModule, MatButtonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit, OnDestroy {
  email = signal('');
  password = signal('');
  error = signal('');
  isLoading = signal(false);
  hidePassword = signal(true);
  private subscriptions = new Subscription();
  private snackBar = inject(MatSnackBar);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Clear any pre-filled values
    this.email.set('');
    this.password.set('');
    this.error.set('');
    this.isLoading.set(false);

    // Subscribe to auth state changes - only navigate on successful login
    const authSub = this.authService.isAuthenticated$.pipe(
      filter(isAuth => isAuth === true),
      take(1)
    ).subscribe(() => {
      // Show success message
      this.snackBar.open('Login successful! Welcome!', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['success-snackbar']
      });
      this.router.navigate(['/tasks']);
    });

    const errorSub = this.authService.error$.subscribe(error => {
      if (error) {
        this.error.set(error);
        this.isLoading.set(false);
        this.snackBar.open(error, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
      }
    });

    const loadingSub = this.authService.isLoading$.subscribe(loading => {
      this.isLoading.set(loading);
    });

    this.subscriptions.add(authSub);
    this.subscriptions.add(errorSub);
    this.subscriptions.add(loadingSub);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  onEmailChange(value: string): void {
    this.email.set(value);
    this.error.set('');
  }

  onPasswordChange(value: string): void {
    this.password.set(value);
    this.error.set('');
  }

  togglePasswordVisibility(): void {
    this.hidePassword.set(!this.hidePassword());
  }

  onSubmit(): void {
    // Sanitize inputs
    const sanitizedEmail = sanitizeInput(this.email().trim());
    const sanitizedPassword = sanitizeInput(this.password().trim());

    // Clear previous errors
    this.error.set('');

    // Validate email format first
    if (!sanitizedEmail) {
      this.error.set('Please enter your email address');
      this.snackBar.open('Please enter your email address', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      return;
    }

    if (!isValidEmail(sanitizedEmail)) {
      this.error.set('Please enter a valid email address');
      this.snackBar.open('Invalid email format. Please enter a valid email address.', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      return;
    }

    // Validate password
    if (!sanitizedPassword || sanitizedPassword.length < 1) {
      this.error.set('Please enter your password');
      this.snackBar.open('Please enter your password', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      return;
    }

    // Minimum password length validation
    if (sanitizedPassword.length < 3) {
      this.error.set('Password must be at least 3 characters');
      this.snackBar.open('Password must be at least 3 characters long', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.isLoading.set(true);
    this.error.set('');

    // Attempt login
    this.authService.login({
      username: sanitizedEmail,
      password: sanitizedPassword
    });
  }
}

