class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Carregar usuário da sessionStorage
        const savedUser = sessionStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
        }
    }

    register(username, password, name) {
        const users = this.getUsers();
        
        // Verificar se usuário já existe
        if (users.find(user => user.username === username)) {
            return false;
        }

        // Criar novo usuário
        const newUser = {
            id: Date.now(),
            username: username,
            password: btoa(password), // Base64 encoding (simples)
            name: name,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        this.saveUsers(users);
        
        // Logar automaticamente
        this.login(username, password);
        return true;
    }

    login(username, password) {
        const users = this.getUsers();
        const user = users.find(u => u.username === username && u.password === btoa(password));
        
        if (user) {
            this.currentUser = {
                id: user.id,
                username: user.username,
                name: user.name
            };
            sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            return true;
        }
        return false;
    }

    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');
    }

    isLoggedIn() {
        return this.currentUser !== null;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getUsers() {
        const database = this.getDatabase();
        return database.users || [];
    }

    saveUsers(users) {
        const database = this.getDatabase();
        database.users = users;
        this.saveDatabase(database);
    }

    getDatabase() {
        try {
            const dbJson = localStorage.getItem('todoAppDatabase');
            return dbJson ? JSON.parse(dbJson) : { users: [], tasks: [] };
        } catch (error) {
            console.error('Erro ao carregar database:', error);
            return { users: [], tasks: [] };
        }
    }

    saveDatabase(database) {
        localStorage.setItem('todoAppDatabase', JSON.stringify(database));
    }
}

// Instância global do sistema de autenticação
const auth = new AuthSystem();