export class AuthManager {
    constructor() {
        this.usersKey = 'rfm_users';
        this.currentUserKey = 'rfm_current_user';
    }

    signup(name, email, password) {
        const users = this.getAllUsers();
        
        // Check if user already exists
        if (users.some(user => user.email === email)) {
            throw new Error('User already exists');
        }
        
        // Create new user (in a real app, password would be hashed)
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password, // Note: In a real app, never store plain text passwords
            isPremium: false,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem(this.usersKey, JSON.stringify(users));
        
        // Automatically log in the new user
        this.setCurrentUser(newUser);
        
        return newUser;
    }

    login(email, password) {
        const users = this.getAllUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            this.setCurrentUser(user);
            return user;
        }
        
        return null;
    }

    logout() {
        localStorage.removeItem(this.currentUserKey);
    }

    getCurrentUser() {
        const userJson = localStorage.getItem(this.currentUserKey);
        return userJson ? JSON.parse(userJson) : null;
    }

    setCurrentUser(user) {
        localStorage.setItem(this.currentUserKey, JSON.stringify(user));
    }

    getAllUsers() {
        const usersJson = localStorage.getItem(this.usersKey);
        return usersJson ? JSON.parse(usersJson) : [];
    }

    upgradeUser(userId) {
        const users = this.getAllUsers();
        const userIndex = users.findIndex(u => u.id === userId);
        
        if (userIndex !== -1) {
            users[userIndex].isPremium = true;
            localStorage.setItem(this.usersKey, JSON.stringify(users));
            
            // Update current user if it's the same user
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                currentUser.isPremium = true;
                this.setCurrentUser(currentUser);
            }
            
            return true;
        }
        
        return false;
    }
}