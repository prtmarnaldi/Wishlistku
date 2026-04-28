import { Component, OnInit } from '@angular/core';
import { NavController, AlertController, LoadingController, ToastController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {

  showPassword = false;
  username = '';
  password = '';

  constructor(
    private navCtrl: NavController, 
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private authService: AuthService
  ) { }

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.username = '';
    this.password = '';
  }

  async onForgotPassword() {
    const toast = await this.toastCtrl.create({
      message: 'Fitur Reset Password akan segera hadir!',
      duration: 3000,
      position: 'bottom',
      color: 'secondary'
    });
    await toast.present();
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  async onLogin() {
    if (!this.username || !this.password) {
      const alert = await this.alertCtrl.create({
        header: 'Error',
        message: 'Username dan password harus diisi.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    if (this.password.length < 6) {
      const alert = await this.alertCtrl.create({
        header: 'Error',
        message: 'Password harus minimal 6 karakter.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Mengecek kredensial...',
      spinner: 'circles'
    });
    await loading.present();

    try {
      const success = await this.authService.login(this.username, this.password);
      await loading.dismiss();

      if (success) {
        this.navCtrl.navigateRoot('/tabs/home');
      } else {
        const alert = await this.alertCtrl.create({
          header: 'Login Gagal',
          message: 'Username atau password salah. Silakan coba lagi.',
          buttons: ['OK']
        });
        await alert.present();
      }
    } catch (error) {
      await loading.dismiss();
      console.error(error);
    }
  }

  goToRegister() {
    this.navCtrl.navigateForward('/register');
  }

}
