// ==================== MODEL (Camada de Dados) ====================
class TaskModel {
    constructor() {
        // Inicializa o array de tarefas, recuperando do localStorage se existir
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    }

    // Adiciona uma nova tarefa
    addTask(taskText) {
        const newTask = {
            id: Date.now(), // ID único baseado no timestamp
            text: taskText.trim(),
            completed: false,
            createdAt: new Date().toLocaleString('pt-BR')
        };
        
        this.tasks.push(newTask);
        this.saveToLocalStorage();
        return newTask;
    }

    // Remove uma tarefa pelo ID
    removeTask(taskId) {
        const taskIndex = this.tasks.findIndex(task => task.id === taskId);
        if (taskIndex > -1) {
            this.tasks.splice(taskIndex, 1);
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    // Retorna todas as tarefas
    getAllTasks() {
        return this.tasks;
    }

    // Salva no localStorage para persistência
    saveToLocalStorage() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
}

// ==================== VIEW (Camada de Visualização) ====================
class TaskView {
    constructor() {
        this.taskForm = document.getElementById('taskForm');
        this.taskInput = document.getElementById('taskInput');
        this.tasksList = document.getElementById('tasksList');
    }

    // Exibe todas as tarefas na tela
    displayTasks(tasks) {
        this.tasksList.innerHTML = '';

        if (tasks.length === 0) {
            this.tasksList.innerHTML = '<p>Nenhuma tarefa cadastrada.</p>';
            return;
        }

        tasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.tasksList.appendChild(taskElement);
        });
    }

    // Cria o elemento HTML para uma tarefa
    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = 'task-item';
        taskDiv.innerHTML = `
            <div>
                <strong>${task.text}</strong>
                <br>
                <small>Criado em: ${task.createdAt}</small>
            </div>
            <button class="delete-btn" data-id="${task.id}">Remover</button>
        `;
        return taskDiv;
    }

    // Limpa o campo de input após adicionar tarefa
    clearInput() {
        this.taskInput.value = '';
    }

    // Retorna o texto da tarefa digitada pelo usuário
    getTaskText() {
        return this.taskInput.value;
    }

    // Exibe mensagem de erro
    showError(message) {
        alert(message); // Em uma aplicação real, poderia ser um toast ou modal
    }
}

// ==================== CONTROLLER (Camada de Controle) ====================
class TaskController {
    constructor(model, view) {
        this.model = model;
        this.view = view;

        // Inicializa a aplicação
        this.init();
    }

    // Inicializa os event listeners
    init() {
        // Evento para adicionar tarefa
        this.view.taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddTask();
        });

        // Evento delegado para remover tarefas
        this.view.tasksList.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-btn')) {
                const taskId = parseInt(e.target.getAttribute('data-id'));
                this.handleRemoveTask(taskId);
            }
        });

        // Carrega as tarefas ao inicializar
        this.loadTasks();
    }

    // Manipula a adição de tarefas
    handleAddTask() {
        const taskText = this.view.getTaskText();

        if (!taskText) {
            this.view.showError('Por favor, digite uma tarefa.');
            return;
        }

        // Chama o Model para adicionar a tarefa
        this.model.addTask(taskText);
        
        // Atualiza a View
        this.loadTasks();
        this.view.clearInput();
    }

    // Manipula a remoção de tarefas
    handleRemoveTask(taskId) {
        if (confirm('Tem certeza que deseja remover esta tarefa?')) {
            // Chama o Model para remover a tarefa
            const removed = this.model.removeTask(taskId);
            
            if (removed) {
                // Atualiza a View
                this.loadTasks();
            }
        }
    }

    // Carrega e exibe todas as tarefas
    loadTasks() {
        const tasks = this.model.getAllTasks();
        this.view.displayTasks(tasks);
    }
}

// ==================== INICIALIZAÇÃO DA APLICAÇÃO ====================
document.addEventListener('DOMContentLoaded', () => {
    const model = new TaskModel();
    const view = new TaskView();
    const controller = new TaskController(model, view);
});