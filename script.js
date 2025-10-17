const apiUrl = 'http://localhost:3000/items'; // Ajuste para a API local

document.addEventListener('DOMContentLoaded', () => {
    const itemForm = document.getElementById('item-form');
    const itemIdInput = document.getElementById('item-id');
    const itemNameInput = document.getElementById('item-name');
    const btnSave = document.getElementById('btn-save');
    const btnCancel = document.getElementById('btn-cancel');
    const itemList = document.getElementById('item-list');

    // Carrega itens inicialmente
    loadItems();

    // Submissão do formulário: cria ou atualiza
    itemForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = itemIdInput.value.trim();
        const name = itemNameInput.value.trim();
        if (!name) return alert('Informe o nome do item.');

        if (id) {
            // Atualiza (PUT)
            fetch(`${apiUrl}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            })
            .then(handleFetchErrors)
            .then(() => {
                resetForm();
                loadItems();
            })
            .catch(err => console.error(err));
        } else {
            // Cria (POST)
            fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            })
            .then(handleFetchErrors)
            .then(() => {
                resetForm();
                loadItems();
            })
            .catch(err => console.error(err));
        }
    });

    btnCancel.addEventListener('click', (e) => {
        resetForm();
    });

    // Carrega itens da API e renderiza
    function loadItems() {
        fetch(apiUrl)
            .then(handleFetchErrors)
            .then(response => response.json())
            .then(data => renderList(data))
            .catch(err => {
                console.error('Erro ao carregar itens:', err);
                itemList.innerHTML = '<li class="error">Não foi possível carregar os itens. Verifique se a API está executando.</li>';
            });
    }

    function renderList(items) {
        if (!Array.isArray(items)) items = [];
        itemList.innerHTML = '';
        if (items.length === 0) {
            itemList.innerHTML = '<li class="empty">Nenhum item cadastrado.</li>';
            return;
        }
        items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'item';
            li.dataset.id = item.id ?? item._id ?? '';

            const nameSpan = document.createElement('span');
            nameSpan.textContent = item.name || '';

            const actions = document.createElement('div');
            actions.className = 'actions';

            const btnEdit = document.createElement('button');
            btnEdit.textContent = 'Editar';
            btnEdit.className = 'btn btn-edit';
            btnEdit.addEventListener('click', () => startEdit(item));

            const btnDel = document.createElement('button');
            btnDel.textContent = 'Excluir';
            btnDel.className = 'btn btn-delete';
            btnDel.addEventListener('click', () => deleteItem(item.id ?? item._id));

            actions.appendChild(btnEdit);
            actions.appendChild(btnDel);

            li.appendChild(nameSpan);
            li.appendChild(actions);
            itemList.appendChild(li);
        });
    }

    function startEdit(item) {
        itemIdInput.value = item.id ?? item._id ?? '';
        itemNameInput.value = item.name || '';
        btnSave.textContent = 'Atualizar Item';
        btnCancel.classList.remove('hidden');
        itemNameInput.focus();
    }

    function deleteItem(id) {
        if (!id) return alert('ID inválido para exclusão.');
        if (!confirm('Tem certeza que deseja excluir este item?')) return;
        fetch(`${apiUrl}/${id}`, { method: 'DELETE' })
            .then(handleFetchErrors)
            .then(() => loadItems())
            .catch(err => console.error(err));
    }

    function resetForm() {
        itemIdInput.value = '';
        itemNameInput.value = '';
        btnSave.textContent = 'Adicionar Item';
        btnCancel.classList.add('hidden');
    }

    function handleFetchErrors(response) {
        if (!response.ok) {
            return response.text().then(text => {
                const err = new Error('Erro na requisição');
                err.status = response.status;
                err.body = text;
                throw err;
            });
        }
        return response;
    }
});