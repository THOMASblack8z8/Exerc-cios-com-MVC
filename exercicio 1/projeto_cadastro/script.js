// MODEL 
class ProductModel {
    constructor() {
        this.storageKey = 'products_data';
        this.products = this.loadFromStorage();
    }

    // Carrega produtos do localStorage
    loadFromStorage() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            return [];
        }
    }

    // Salva produtos no localStorage
    saveToStorage() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.products));
            return true;
        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            return false;
        }
    }

    // Cria um novo produto
    create(productData) {
        const newProduct = {
            id: this.generateId(),
            nome: productData.nome.trim(),
            preco: parseFloat(productData.preco),
            categoria: productData.categoria,
            estoque: parseInt(productData.estoque),
            descricao: productData.descricao ? productData.descricao.trim() : '',
            criadoEm: new Date().toISOString(),
            atualizadoEm: new Date().toISOString()
        };

        this.products.push(newProduct);
        const success = this.saveToStorage();
        
        return {
            success: success,
            product: success ? newProduct : null,
            message: success ? 'Produto criado com sucesso' : 'Erro ao salvar produto'
        };
    }

    // Lê todos os produtos
    read() {
        return {
            success: true,
            data: [...this.products].reverse() // Retorna do mais recente para o mais antigo
        };
    }

    // Atualiza um produto
    update(id, productData) {
        const index = this.products.findIndex(p => p.id === id);
        if (index === -1) {
            return { success: false, message: 'Produto não encontrado' };
        }

        this.products[index] = {
            ...this.products[index],
            ...productData,
            atualizadoEm: new Date().toISOString()
        };

        const success = this.saveToStorage();
        return {
            success: success,
            product: success ? this.products[index] : null,
            message: success ? 'Produto atualizado com sucesso' : 'Erro ao atualizar produto'
        };
    }

    // Deleta um produto
    delete(id) {
        const index = this.products.findIndex(p => p.id === id);
        if (index === -1) {
            return { success: false, message: 'Produto não encontrado' };
        }

        this.products.splice(index, 1);
        const success = this.saveToStorage();
        return {
            success: success,
            message: success ? 'Produto deletado com sucesso' : 'Erro ao deletar produto'
        };
    }

    // Gera ID único
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Estatísticas dos produtos
    getStats() {
        const totalProducts = this.products.length;
        const totalValue = this.products.reduce((sum, product) => sum + (product.preco * product.estoque), 0);
        const lowStock = this.products.filter(p => p.estoque < 10 && p.estoque > 0).length;
        const outOfStock = this.products.filter(p => p.estoque === 0).length;

        return {
            totalProducts,
            totalValue,
            lowStock,
            outOfStock
        };
    }
}
// VIEW 
class ProductView {
    constructor() {
        this.form = document.getElementById('productForm');
        this.productsList = document.getElementById('productsList');
        this.loadingMessage = document.getElementById('loadingMessage');
        this.emptyMessage = document.getElementById('emptyMessage');
        this.systemMessages = document.getElementById('systemMessages');
        this.totalProducts = document.getElementById('totalProducts');
        this.totalValue = document.getElementById('totalValue');
        this.descricaoCount = document.getElementById('descricaoCount');
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Contador de caracteres da descrição
        const descricao = document.getElementById('descricao');
        descricao.addEventListener('input', (e) => {
            this.descricaoCount.textContent = e.target.value.length;
        });

        // Validação em tempo real
        const inputs = this.form.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('blur', (e) => {
                this.validateField(e.target);
            });
        });
    }

    // Exibe produtos na tela
    displayProducts(products) {
        if (products.length === 0) {
            this.productsList.style.display = 'none';
            this.emptyMessage.style.display = 'block';
            return;
        }

        this.productsList.style.display = 'grid';
        this.emptyMessage.style.display = 'none';

        this.productsList.innerHTML = products.map(product => `
            <div class="product-card" data-product-id="${product.id}">
                <h3>${this.escapeHtml(product.nome)}</h3>
                <span class="product-category">${this.escapeHtml(product.categoria)}</span>
                <div class="product-price">R$ ${product.preco.toFixed(2)}</div>
                <div class="product-stock ${this.getStockClass(product.estoque)}">
                    ${this.getStockText(product.estoque)}
                </div>
                ${product.descricao ? `
                    <div class="product-description">
                        "${this.escapeHtml(product.descricao)}"
                    </div>
                ` : ''}
                <div class="product-id">
                    ID: ${product.id} | 
                    Criado: ${new Date(product.criadoEm).toLocaleDateString('pt-BR')}
                </div>
                <div class="product-actions">
                    <button class="btn-danger" onclick="productController.handleDeleteProduct('${product.id}')">
                         Excluir
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Atualiza estatísticas
    updateStats(stats) {
        this.totalProducts.textContent = stats.totalProducts;
        this.totalValue.textContent = `Valor total: R$ ${stats.totalValue.toFixed(2)}`;
    }

    // Mostra loading
    showLoading(show) {
        this.loadingMessage.style.display = show ? 'block' : 'none';
        if (show) {
            this.productsList.style.display = 'none';
            this.emptyMessage.style.display = 'none';
        }
    }

    // Mostra mensagem do sistema
    showMessage(message, type = 'success') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;
        
        this.systemMessages.appendChild(messageDiv);
        
        // Remove a mensagem após 5 segundos
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }

    // Limpa o formulário
    clearForm() {
        this.form.reset();
        this.descricaoCount.textContent = '0';
        this.clearErrors();
    }

    // Limpa mensagens de erro
    clearErrors() {
        const errors = this.form.querySelectorAll('.error');
        errors.forEach(error => error.textContent = '');
    }

    // Valida um campo individual
    validateField(field) {
        const errorElement = document.getElementById(field.name + 'Error');
        
        if (!field.value.trim()) {
            errorElement.textContent = 'Este campo é obrigatório';
            return false;
        }

        if (field.name === 'preco' && parseFloat(field.value) <= 0) {
            errorElement.textContent = 'O preço deve ser maior que zero';
            return false;
        }

        if (field.name === 'estoque' && parseInt(field.value) < 0) {
            errorElement.textContent = 'O estoque não pode ser negativo';
            return false;
        }

        errorElement.textContent = '';
        return true;
    }

    // Valida todo o formulário
    validateForm(formData) {
        let isValid = true;
        const fields = ['nome', 'preco', 'categoria', 'estoque'];

        fields.forEach(fieldName => {
            const field = this.form.querySelector(`[name="${fieldName}"]`);
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        return isValid;
    }

    // Utilitários
    getStockClass(estoque) {
        if (estoque === 0) return 'out';
        if (estoque < 10) return 'low';
        return '';
    }

    getStockText(estoque) {
        if (estoque === 0) return ' Fora de estoque';
        if (estoque < 10) return ` Baixo estoque: ${estoque} unidades`;
        return `Em estoque: ${estoque} unidades`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// ==================== CONTROLLER ====================
class ProductController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.init();
    }

    init() {
        this.loadProducts();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Evento de submit do formulário
        this.view.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit(e);
        });
    }

    // Manipula o envio do formulário
    handleFormSubmit(e) {
        const formData = new FormData(e.target);
        const productData = Object.fromEntries(formData);

        // Validação
        if (!this.view.validateForm(productData)) {
            this.view.showMessage('Por favor, corrija os erros no formulário', 'error');
            return;
        }

        // Cria o produto
        const result = this.model.create(productData);

        if (result.success) {
            this.view.showMessage(result.message, 'success');
            this.view.clearForm();
            this.loadProducts();
        } else {
            this.view.showMessage(result.message, 'error');
        }
    }

    // Manipula a exclusão de produto
    handleDeleteProduct(productId) {
        if (confirm('Tem certeza que deseja excluir este produto?')) {
            const result = this.model.delete(productId);
            
            if (result.success) {
                this.view.showMessage(result.message, 'success');
                this.loadProducts();
            } else {
                this.view.showMessage(result.message, 'error');
            }
        }
    }

    // Carrega e exibe os produtos
    loadProducts() {
        this.view.showLoading(true);

        // Simula um pequeno delay para melhor UX
        setTimeout(() => {
            const productsResult = this.model.read();
            const stats = this.model.getStats();

            if (productsResult.success) {
                this.view.displayProducts(productsResult.data);
                this.view.updateStats(stats);
            } else {
                this.view.showMessage('Erro ao carregar produtos', 'error');
            }

            this.view.showLoading(false);
        }, 500);
    }
}

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', () => {
    const model = new ProductModel();
    const view = new ProductView();
    const productController = new ProductController(model, view);

    // Torna o controller global para acesso pelos event handlers
    window.productController = productController;
});