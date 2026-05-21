// Credenciais padrão do sistema
const DEFAULT_USER = "admin";
const DEFAULT_PASS = "1234";

// Elementos do DOM
const loginScreen = document.getElementById('login-screen');
const desktopScreen = document.getElementById('desktop-screen');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');
const clockElement = document.getElementById('clock');

// Elementos da Janela Notas
const iconNotes = document.getElementById('icon-notes');
const windowNotes = document.getElementById('window-notes');
const closeNotes = document.getElementById('close-notes');
const notesTextarea = document.getElementById('notes-textarea');

// --- 1. GERENCIAMENTO DE SESSÃO (LOCALSTORAGE) ---

function checkSession() {
    const isLogged = localStorage.getItem('os_logged');
    if (isLogged === 'true') {
        showDesktop();
    } else {
        showLogin();
    }
}

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = usernameInput.value.trim();
    const pass = passwordInput.value;

    if (user === DEFAULT_USER && pass === DEFAULT_PASS) {
        localStorage.setItem('os_logged', 'true');
        loginError.textContent = "";
        showDesktop();
    } else {
        loginError.textContent = "Usuário ou senha incorretos.";
        passwordInput.value = "";
    }
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('os_logged');
    showLogin();
});

function showDesktop() {
    loginScreen.classList.add('hidden');
    desktopScreen.classList.remove('hidden');
    initClock();
    loadNotes();
}

function showLogin() {
    desktopScreen.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    usernameInput.value = "";
    passwordInput.value = "";
}

// --- 2. RELÓGIO DO SISTEMA ---

function initClock() {
    function updateClock() {
        const now = new Date();
        clockElement.textContent = now.toLocaleTimeString('pt-BR');
    }
    updateClock();
    setInterval(updateClock, 1000);
}

// --- 3. CONTROLE DE JANELAS E PERSISTÊNCIA ---

// Abrir e fechar bloco de notas
iconNotes.addEventListener('click', () => {
    windowNotes.classList.remove('hidden');
    windowNotes.style.zIndex = "50";
});

closeNotes.addEventListener('click', () => {
    windowNotes.classList.add('hidden');
});

// Auto-salvamento das notas no LocalStorage
notesTextarea.addEventListener('input', (e) => {
    localStorage.setItem('os_notes', e.target.value);
});

function loadNotes() {
    const savedNotes = localStorage.getItem('os_notes');
    if (savedNotes) {
        notesTextarea.value = savedNotes;
    }
}

// --- 4. LÓGICA DE ARRASTAR JANELAS (DRAG & DROP) ---

makeDraggable(windowNotes);

function makeDraggable(winElement) {
    const header = winElement.querySelector('.window-header');
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

    header.onmousedown = dragMouseDown;

    function dragMouseDown(e) {
        e.preventDefault();
        // Foca a janela colocando-a na frente
        winElement.style.zIndex = "50";
        
        // Posição inicial do mouse
        pos3 = e.clientX;
        pos4 = e.clientY;
        
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
        e.preventDefault();
        // Calcula a nova posição do cursor
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        
        // Define a nova posição da janela no desktop
        let newTop = winElement.offsetTop - pos2;
        let newLeft = winElement.offsetLeft - pos1;

        // Limita a movimentação para não sumir da tela
        if (newTop < 30) newTop = 30; // Não passa da barra superior
        
        winElement.style.top = newTop + "px";
        winElement.style.left = newLeft + "px";
    }

    function closeDragElement() {
        // Para de mover quando solta o mouse
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

// Inicializa checando se já estava logado antes
document.addEventListener('DOMContentLoaded', checkSession);