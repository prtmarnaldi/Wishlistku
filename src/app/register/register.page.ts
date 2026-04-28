import { Component, OnInit } from '@angular/core';
import { NavController, AlertController, LoadingController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false,
})
export class RegisterPage implements OnInit {

  name = '';
  username = '';
  password = '';
  confirmPassword = '';
  showPassword = false;

  constructor(
    private navCtrl: NavController,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private authService: AuthService
  ) { }

  ngOnInit() {
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  async onRegister() {
    if (!this.name || !this.username || !this.password || !this.confirmPassword) {
      this.showAlert('Error', 'Semua field harus diisi.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.showAlert('Error', 'Password tidak cocok.');
      return;
    }

    if (this.password.length < 6) {
      this.showAlert('Error', 'Password harus minimal 6 karakter.');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Mendaftarkan akun...',
      spinner: 'circles'
    });
    await loading.present();

    try {
      const success = await this.authService.register(this.name, this.username, this.password);
      await loading.dismiss();

      if (success) {
        await this.showAlert('Registrasi Berhasil', 'Akun Anda telah terdaftar. Silakan login.');
        this.navCtrl.navigateRoot('/login');
      } else {
        this.showAlert('Registrasi Gagal', 'Username sudah terdaftar atau terjadi kesalahan.');
      }
    } catch (error) {
      await loading.dismiss();
      this.showAlert('Error', 'Terjadi kesalahan sistem.');
    }
  }

  goToLogin() {
    this.navCtrl.back();
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

}
