class TaskManager {
    constructor() {
        this.databaseKey = 'todoAppDatabase';
    }

    getDatabase() {
        try {
            const dbJson = localStorage.getItem(this.databaseKey);
            return dbJson ? JSON.parse(dbJson) : { users: [], tasks: [] };
        } catch (error) {
            console.error('Erro ao carregar database:', error);
            return { users: [], tasks: [] };
        }
    }

    saveDatabase(database) {
        localStorage.setItem(this.databaseKey, JSON.stringify(database));
    }

    createTask(title, description, userId, priority = 'medium') {
        const database = this.getDatabase();
        
        const newTask = {
            id: Date.now(),
            title: title,
            description: description,
            completed: false,
            priority: priority,
            userId: userId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        database.tasks.push(newTask);
        this.saveDatabase(database);
        return newTask;
    }

    getUserTasks(userId) {
        const database = this.getDatabase();
        return database.tasks.filter(task => task.userId === userId);
    }

    getTask(taskId, userId) {
        const database = this.getDatabase();
        return database.tasks.find(task => task.id === taskId && task.userId === userId);
    }

    updateTask(taskId, userId, updates) {
        const database = this.getDatabase();
        const taskIndex = database.tasks.findIndex(task => task.id === taskId && task.userId === userId);
        
        if (taskIndex !== -1) {
            database.tasks[taskIndex] = {
                ...database.tasks[taskIndex],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.saveDatabase(database);
            return database.tasks[taskIndex];
        }
        return null;
    }

    toggleTask(taskId, userId) {
        const task = this.getTask(taskId, userId);
        if (task) {
            return this.updateTask(taskId, userId, { completed: !task.completed });
        }
        return null;
    }

    deleteTask(taskId, userId) {
        const database = this.getDatabase();
        const initialLength = database.tasks.length;
        database.tasks = database.tasks.filter(task => !(task.id === taskId && task.userId === userId));
        
        if (database.tasks.length < initialLength) {
            this.saveDatabase(database);
            return true;
        }
        return false;
    }

    exportData() {
        const database = this.getDatabase();
        const dataStr = JSON.stringify(database, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `todo-app-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    exportUserTasks(userId) {
        const userTasks = this.getUserTasks(userId);
        const user = auth.getCurrentUser();
        const exportData = {
            exportDate: new Date().toISOString(),
            user: user,
            tasks: userTasks
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `minhas-tarefas-${user.username}-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    importData(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                
                if (importedData.tasks && importedData.user) {
                    // Importação de tarefas de usuário
                    const currentUser = auth.getCurrentUser();
                    const database = this.getDatabase();
                    
                    // Remover tarefas existentes do usuário
                    database.tasks = database.tasks.filter(task => task.userId !== currentUser.id);
                    
                    // Adicionar novas tarefas com novo userId
                    importedData.tasks.forEach(task => {
                        database.tasks.push({
                            ...task,
                            id: Date.now() + Math.random(), // Novo ID único
                            userId: currentUser.id
                        });
                    });
                    
                    this.saveDatabase(database);
                    alert('Tarefas importadas com sucesso!');
                    location.reload();
                } else if (importedData.users && importedData.tasks) {
                    // Importação completa do database
                    if (confirm('Isso irá substituir todos os dados atuais. Continuar?')) {
                        this.saveDatabase(importedData);
                        alert('Database importado com sucesso!');
                        location.reload();
                    }
                } else {
                    alert('Arquivo de importação inválido!');
                }
            } catch (error) {
                console.error('Erro na importação:', error);
                alert('Erro ao importar arquivo!');
            }
        };
        
        reader.readAsText(file);
    }
}