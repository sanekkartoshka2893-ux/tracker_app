let notes = [];
let currentNoteId = null;
let isTrashMode = false;
let autoSaveTimeout = null;

// Элементы DOM
const els = {
    list: document.getElementById('notes-list'),
    searchInput: document.getElementById('search-input'),
    statusFilter: document.getElementById('status-filter'),
    addBtn: document.getElementById('add-btn'),
    trashBtn: document.getElementById('trash-btn'),
    deleteSelectedBtn: document.getElementById('delete-selected-btn'),
    emptyState: document.getElementById('empty-state'),
    editor: document.getElementById('note-editor'),
    saveBtn: document.getElementById('save-btn'),
    saveStatus: document.getElementById('save-status'),
    urlBtn: document.getElementById('note-url-btn'),
    inputs: {
        title: document.getElementById('note-title'),
        season: document.getElementById('note-season'),
        episode: document.getElementById('note-episode'),
        timecode: document.getElementById('note-timecode'),
        url: document.getElementById('note-url'),
        status: document.getElementById('note-status')
    }
};

// Инициализация
async function init() {
    await fetchNotes();
    setupEventListeners();
}

// API Запросы
async function fetchNotes() {
    const res = await fetch('/api/notes');
    notes = await res.json();
    renderSidebar();
}

async function createNote() {
    const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Новая заметка' })
    });
    const newNote = await res.json();
    notes.push(newNote);
    renderSidebar();
    selectNote(newNote.id);
}

async function updateNote(id, data, silent = false) {
    const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    const updated = await res.json();
    const index = notes.findIndex(n => n.id === id);
    if (index !== -1) notes[index] = updated;
    
    renderSidebar(); // Обновляем список (названия могли измениться)
    if (!silent) {
        els.saveStatus.textContent = 'Сохранено ✓';
        setTimeout(() => els.saveStatus.textContent = '', 2000);
    }
}

async function deleteNotes(ids) {
    await fetch('/api/notes', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ids)
    });
    notes = notes.filter(n => !ids.includes(n.id));
    if (ids.includes(currentNoteId)) {
        currentNoteId = null;
        showEmptyState();
    }
    renderSidebar();
}

// Отрисовка
function renderSidebar() {
    els.list.innerHTML = '';
    const query = els.searchInput.value.toLowerCase();
    const status = els.statusFilter.value;

    const filtered = notes.filter(n => {
        const matchTitle = n.title.toLowerCase().includes(query);
        const matchStatus = status === 'Все' || n.status === status;
        return matchTitle && matchStatus;
    });

    filtered.forEach(note => {
        const li = document.createElement('li');
        if (note.id === currentNoteId && !isTrashMode) li.classList.add('active');
        
        if (isTrashMode) {
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.className = 'note-checkbox';
            cb.value = note.id;
            cb.onclick = (e) => e.stopPropagation();
            li.appendChild(cb);
        }

        const text = document.createElement('span');
        text.textContent = note.title || 'Без названия';
        li.appendChild(text);

        li.onclick = () => {
            if (!isTrashMode) selectNote(note.id);
            else li.querySelector('input').click();
        };
        els.list.appendChild(li);
    });
}

function selectNote(id) {
    currentNoteId = id;
    const note = notes.find(n => n.id === id);
    if (!note) return;

    els.emptyState.classList.add('hidden');
    els.editor.classList.remove('hidden');

    els.inputs.title.value = note.title;
    els.inputs.season.value = note.season;
    els.inputs.episode.value = note.episode;
    els.inputs.timecode.value = note.timecode;
    els.inputs.url.value = note.url;
    els.inputs.status.value = note.status;

    updateUrlButton();
    renderSidebar(); // Обновляем подсветку активного
}

function showEmptyState() {
    els.editor.classList.add('hidden');
    els.emptyState.classList.remove('hidden');
}

// Утилиты интерфейса
function updateUrlButton() {
    const url = els.inputs.url.value.trim();
    if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
        els.urlBtn.href = url;
        els.urlBtn.classList.remove('disabled');
    } else {
        els.urlBtn.removeAttribute('href');
        els.urlBtn.classList.add('disabled');
    }
}

function toggleTrashMode() {
    isTrashMode = !isTrashMode;
    els.trashBtn.classList.toggle('active');
    els.deleteSelectedBtn.classList.toggle('hidden');
    renderSidebar();
}

function gatherFormData() {
    return {
        title: els.inputs.title.value,
        season: els.inputs.season.value,
        episode: els.inputs.episode.value,
        timecode: els.inputs.timecode.value,
        url: els.inputs.url.value,
        status: els.inputs.status.value
    };
}

// Автосохранение
function triggerAutoSave() {
    if (!currentNoteId) return;
    els.saveStatus.textContent = 'Сохранение...';
    clearTimeout(autoSaveTimeout);
    autoSaveTimeout = setTimeout(() => {
        updateNote(currentNoteId, gatherFormData(), true);
        els.saveStatus.textContent = 'Сохранено (авто)';
    }, 1000); // Сохраняем через секунду после окончания ввода
}

// Слушатели событий
function setupEventListeners() {
    els.addBtn.addEventListener('click', createNote);
    els.searchInput.addEventListener('input', renderSidebar);
    els.statusFilter.addEventListener('change', renderSidebar);
    
    els.trashBtn.addEventListener('click', toggleTrashMode);
    els.deleteSelectedBtn.addEventListener('click', () => {
        const checked = Array.from(document.querySelectorAll('.note-checkbox:checked')).map(cb => cb.value);
        if (checked.length > 0) {
            deleteNotes(checked);
            toggleTrashMode(); // Закрываем режим корзины после удаления
        }
    });

    els.saveBtn.addEventListener('click', () => {
        if (currentNoteId) {
            clearTimeout(autoSaveTimeout);
            updateNote(currentNoteId, gatherFormData());
        }
    });

    els.inputs.url.addEventListener('input', updateUrlButton);

    // Вешаем автосохранение на все инпуты формы
    Object.values(els.inputs).forEach(input => {
        input.addEventListener('input', triggerAutoSave);
        input.addEventListener('change', triggerAutoSave); // Для select
    });
}

init();