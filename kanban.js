const taskInput = document.getElementById('task-input');
const startDateInput = document.getElementById('start-date');
const endDateInput = document.getElementById('end-date');
const addBtn = document.getElementById('add-btn');
const taskLists = document.querySelectorAll('.task-list');

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});

// Formata AAAA-MM-DD para DD/MM/AAAA
function formatDate(dateString) {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
}

function addTask() {
  const text = taskInput.value.trim();
  const startDate = startDateInput.value;
  const endDate = endDateInput.value;

  if (text === '') return;

  // Validação simples de datas
  if (startDate && endDate && endDate < startDate) {
    alert('A data final não pode ser anterior à data de início.');
    return;
  }

  const task = createTaskElement(text, startDate, endDate);
  document.querySelector('#todo .task-list').appendChild(task);

  // Limpa os campos após adicionar
  taskInput.value = '';
  startDateInput.value = '';
  endDateInput.value = '';
}

function createTaskElement(text, startDate, endDate) {
  const task = document.createElement('div');
  task.classList.add('task');
  task.setAttribute('draggable', 'true');

  const content = document.createElement('div');
  content.classList.add('task-content');

  // Título da tarefa
  const span = document.createElement('span');
  span.classList.add('task-text');
  span.textContent = text;
  span.title = 'Clique duas vezes para editar';

  // Edição com clique duplo
  span.addEventListener('dblclick', () => {
    const input = document.createElement('input');
    input.type = 'text';
    input.value = span.textContent;
    input.classList.add('edit-input');

    task.setAttribute('draggable', 'false');
    content.replaceChild(input, span);
    input.focus();

    const saveEdit = () => {
      const newText = input.value.trim();
      if (newText !== '') {
        span.textContent = newText;
      }
      content.replaceChild(span, input);
      task.setAttribute('draggable', 'true');
    };

    input.addEventListener('blur', saveEdit);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') input.blur();
    });
  });

  content.appendChild(span);

  // Exibição das datas (apenas se forem preenchidas)
  if (startDate || endDate) {
    const datesDiv = document.createElement('div');
    datesDiv.classList.add('task-dates');

    if (startDate) {
      const startSpan = document.createElement('span');
      startSpan.textContent = `Início: ${formatDate(startDate)}`;
      datesDiv.appendChild(startSpan);
    }

    if (endDate) {
      const endSpan = document.createElement('span');
      endSpan.textContent = `Fim: ${formatDate(endDate)}`;
      datesDiv.appendChild(endSpan);
    }

    content.appendChild(datesDiv);
  }

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = '×';
  deleteBtn.classList.add('delete-btn');
  deleteBtn.onclick = () => {
    task.remove();
    atualizarContadores();
};

  task.appendChild(content);
  task.appendChild(deleteBtn);

  task.addEventListener('dragstart', () => {
    task.classList.add('dragging');
  });

  task.addEventListener('dragend', () => {
    task.classList.remove('dragging');
  });

  return task;
}

function atualizarContadores() {
    document.querySelectorAll('.column').forEach((coluna) => {
        const lista = coluna.querySelector('.task-list');
        const titulo = coluna.querySelector('h2');

        if (!lista || !titulo) return;

        let contador = titulo.querySelector('.contador');

        if (!contador) {
            contador = document.createElement('span');
            contador.classList.add('contador');
            titulo.appendChild(contador);
        }

        contador.textContent = lista.querySelectorAll('.task').length;
    });
}

// Atualiza quando alguma tarefa é adicionada,
// removida ou movimentada.
document.querySelectorAll('.task-list').forEach((lista) => {
    new MutationObserver(atualizarContadores).observe(lista, {
        childList: true
    });
});

atualizarContadores();

taskLists.forEach((list) => {
  list.addEventListener('dragover', (e) => {
    e.preventDefault();
    const draggingTask = document.querySelector('.dragging');
    if (draggingTask) {
      list.appendChild(draggingTask);
    }
  });
});
