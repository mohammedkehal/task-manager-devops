const API_URL = 'http://localhost:8080/api/tasks';
const ACTUATOR_URL = 'http://localhost:8080/actuator/health';

document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    checkBackendHealth();
    
    // Rafraîchir le statut toutes les 30 sec
    setInterval(checkBackendHealth, 30000);
});

// 1. Récupérer et afficher les tâches
async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        renderTasks(tasks);
        updateStats(tasks);
    } catch (error) {
        console.error('Erreur:', error);
        alert('Impossible de charger les tâches. Le backend est-il allumé ?');
    }
}

// 2. Afficher les tâches dans le tableau
function renderTasks(tasks) {
    const tbody = document.getElementById('tasks-table-body');
    tbody.innerHTML = '';

    tasks.forEach(task => {
        const row = document.createElement('tr');
        const isDone = task.status === 'DONE';
        
        row.innerHTML = `
            <td>#${task.id}</td>
            <td style="${isDone ? 'text-decoration: line-through; color: #9ca3af;' : ''}">
                ${task.title}
            </td>
            <td>
                <span class="badge ${isDone ? 'badge-done' : 'badge-todo'}">
                    ${task.status}
                </span>
            </td>
            <td style="text-align: right;">
                <button onclick="toggleTask(${task.id}, '${task.title}', '${task.status}')" class="btn-toggle">
                    ${isDone ? '↺' : '✓'}
                </button>
                <button onclick="deleteTask(${task.id})" class="btn-delete">🗑</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// 3. Calculer les statistiques
function updateStats(tasks) {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'DONE').length;
    const todo = total - done;

    document.getElementById('total-tasks').textContent = total;
    document.getElementById('done-tasks').textContent = done;
    document.getElementById('todo-tasks').textContent = todo;
}

// 4. Ajouter une tâche
document.getElementById('task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const titleInput = document.getElementById('task-title');
    const statusInput = document.getElementById('task-status');

    const newTask = {
        title: titleInput.value,
        status: statusInput.value
    };

    try {
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask)
        });
        titleInput.value = ''; // Vider le champ
        fetchTasks(); // Recharger la liste
    } catch (error) {
        console.error('Erreur ajout:', error);
    }
});

// 5. Changer le statut (TODO <-> DONE)
async function toggleTask(id, title, currentStatus) {
    const newStatus = currentStatus === 'TODO' ? 'DONE' : 'TODO';
    
    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: title, status: newStatus })
        });
        fetchTasks();
    } catch (error) {
        console.error('Erreur update:', error);
    }
}

// 6. Supprimer une tâche
async function deleteTask(id) {
    if (!confirm('Voulez-vous vraiment supprimer cette tâche ?')) return;

    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchTasks();
    } catch (error) {
        console.error('Erreur suppression:', error);
    }
}

// 7. Vérifier la santé du backend (Footer)
async function checkBackendHealth() {
    const indicator = document.getElementById('api-status-indicator');
    const text = document.getElementById('api-status-text');

    try {
        const response = await fetch(ACTUATOR_URL);
        const data = await response.json();
        
        if (data.status === 'UP') {
            indicator.className = 'status-indicator status-up';
            text.textContent = 'En ligne (UP)';
            text.style.color = '#10b981';
        } else {
            throw new Error('Status not UP');
        }
    } catch (error) {
        indicator.className = 'status-indicator status-down';
        text.textContent = 'Hors ligne';
        text.style.color = '#ef4444';
    }
}