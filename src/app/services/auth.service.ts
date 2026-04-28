import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: string;
  username: string;
  name: string;
  photoUrl?: string;
  provider: 'local';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _storage: Storage | null = null;
  private authState = new BehaviorSubject<boolean>(false);
  private currentUser = new BehaviorSubject<User | null>(null);

  constructor(private storage: Storage) {
    this.init();
  }

  async init() {
    const storage = await this.storage.create();
    this._storage = storage;
    
    const user = await this._storage.get('user');
    if (user) {
      this.currentUser.next(user);
      this.authState.next(true);
    }
  }

  isAuthenticated(): Observable<boolean> {
    return this.authState.asObservable();
  }

  getUser(): Observable<User | null> {
    return this.currentUser.asObservable();
  }

  async login(username: string, password: string): Promise<boolean> {
    // Mock login logic
    if (username === 'admin' && password === 'password123') {
      const mockUser: User = {
        id: '1',
        username: 'admin',
        name: 'Administrator',
        provider: 'local'
      };
      await this.saveUser(mockUser);
      return true;
    }

    if (username === 'tester' && password === 'tester123') {
      const testerUser: User = {
        id: 'tester_id',
        username: 'tester',
        name: 'Google Review Tester',
        provider: 'local'
      };
      await this.saveUser(testerUser);
      return true;
    }
    
    // Check if user exists in local storage (mock registered users)
    const users = await this._storage?.get('registered_users') || [];
    const foundUser = users.find((u: any) => u.username === username && u.password === password);
    
    if (foundUser) {
      const user: User = {
        id: foundUser.id,
        username: foundUser.username,
        name: foundUser.name,
        provider: 'local'
      };
      await this.saveUser(user);
      return true;
    }

    return false;
  }

  async register(name: string, username: string, password: string): Promise<boolean> {
    // Mock register logic
    const users = await this._storage?.get('registered_users') || [];
    
    if (users.find((u: any) => u.username === username)) {
      return false; // User already exists
    }

    const newUser = {
      id: Date.now().toString(),
      name,
      username,
      password
    };

    users.push(newUser);
    await this._storage?.set('registered_users', users);
    
    return true;
  }

  async logout() {
    await this._storage?.remove('user');
    this.currentUser.next(null);
    this.authState.next(false);
  }

  private async saveUser(user: User) {
    await this._storage?.set('user', user);
    // Also update user_profile to keep Profile page in sync
    await this._storage?.set('user_profile', {
      name: user.name,
      username: user.username,
      avatarUrl: user.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=a78bfa&color=fff&size=128`
    });
    this.currentUser.next(user);
    this.authState.next(true);
  }
}
