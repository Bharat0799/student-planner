/* ==========================================
   Student Study Planner - Complete JavaScript
   ========================================== */

// ==========================================
// 1. DOM Element References
// ==========================================
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const tasksList = document.getElementById('tasksList');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const progressBar = document.getElementById('progressBar');
const progressPercentage = document.getElementById('progressPercentage');
const emptyState = document.getElementById('emptyState');
const themeToggle = document.getElementById('themeToggle');
const currentDateEl = document.getElementById('currentDate');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const motivationText = document.getElementById('motivationText');

// ==========================================
// 2. State Management
// ==========================================
let tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];

const motivationalMessages = [
  "Keep going! You're doing great.",
  "Every task completed is a step forward!",
  "Stay focused, stay determined!",
  "Small progress is still progress.",
  "You're building great study habits!",
  "One task at a time. You've got this!",
  "Your future self will thank you!",
  "Progress, not perfection.",
  "Make today count!",
  "Success is the sum of small efforts."
];

// ==========================================
// 3. Initialize the Application
// ==========================================
function init() {
  displayCurrentDate();
  loadThemePreference();
  initParticleSystem();
  renderTasks();
  updateStats();
  setupEventListeners();
  updateMotivationMessage();
}

// ==========================================
// 4. Date Display
// ==========================================
function displayCurrentDate() {
  const today = new Date();
  const options = { weekday: 'long', month: 'short', day: 'numeric' };
  currentDateEl.textContent = today.toLocaleDateString('en-US', options);
}

// ==========================================
// 5. Theme Management
// ==========================================
function loadThemePreference() {
  const savedTheme = localStorage.getItem('studyPlannerTheme');
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('studyPlannerTheme', newTheme);
}

// ==========================================
// 6. Particle System
// ==========================================
function initParticleSystem() {
  const container = document.createElement('div');
  container.className = 'particle-container';
  document.body.appendChild(container);
  
  setInterval(() => createParticle(container), 4000);
  
  for (let i = 0; i < 5; i++) {
    setTimeout(() => createParticle(container), i * 800);
  }
}

function createParticle(container) {
  const particle = document.createElement('div');
  particle.className = 'particle';
  
  const size = Math.random() * 6 + 2;
  const left = Math.random() * 100;
  const duration = Math.random() * 15 + 10;
  const delay = Math.random() * 2;
  
  particle.style.cssText = `
    width: ${size}px;
    height: ${size}px;
    left: ${left}%;
    animation-duration: ${duration}s;
    animation-delay: ${delay}s;
  `;
  
  container.appendChild(particle);
  
  setTimeout(() => {
    if (particle.parentNode === container) {
      particle.remove();
    }
  }, (duration + delay) * 1000);
}

// ==========================================
// 7. Task CRUD Operations
// ==========================================
function addTask(taskText) {
  const newTask = {
    id: Date.now(),
    text: taskText.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };
  
  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  updateStats();
  updateMotivationMessage();
  
  addBtn.style.transform = 'scale(0.95)';
  setTimeout(() => {
    addBtn.style.transform = '';
  }, 150);
}

function toggleTask(taskId) {
  const taskIndex = tasks.findIndex(task => task.id === taskId);
  
  if (taskIndex !== -1) {
    tasks[taskIndex].completed = !tasks[taskIndex].completed;
    
    if (tasks[taskIndex].completed) {
      const taskEl = document.querySelector(`[data-task-id="${taskId}"]`);
      if (taskEl) {
        taskEl.classList.add('just-completed');
        createCelebrationParticles(taskEl);
      }
    }
    
    saveTasks();
    renderTasks();
    updateStats();
    updateMotivationMessage();
  }
}

function createCelebrationParticles(element) {
  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  
  for (let i = 0; i < 8; i++) {
    const particle = document.createElement('div');
    particle.style.cssText = `
      position: fixed;
      width: 6px;
      height: 6px;
      background: var(--success);
      border-radius: 50%;
      left: ${centerX}px;
      top: ${centerY}px;
      pointer-events: none;
      z-index: 9999;
      animation: celebrateParticle 0.6s ease-out forwards;
      --angle: ${(i / 8) * 360}deg;
    `;
    
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 600);
  }
  
  if (!document.getElementById('celebrate-particle-style')) {
    const style = document.createElement('style');
    style.id = 'celebrate-particle-style';
    style.textContent = `
      @keyframes celebrateParticle {
        0% { transform: translate(-50%, -50%) rotate(var(--angle)) translateY(0); opacity: 1; }
        100% { transform: translate(-50%, -50%) rotate(var(--angle)) translateY(-50px); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

function deleteTask(taskId) {
  const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
  
  if (taskElement) {
    taskElement.classList.add('removing');
    
    setTimeout(() => {
      tasks = tasks.filter(task => task.id !== taskId);
      saveTasks();
      renderTasks();
      updateStats();
      updateMotivationMessage();
    }, 300);
  }
}

function clearCompletedTasks() {
  const hasCompleted = tasks.some(task => task.completed);
  if (!hasCompleted) return;
  
  const completedElements = document.querySelectorAll('.task-item.completed');
  completedElements.forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.05}s`;
    el.classList.add('removing');
  });
  
  setTimeout(() => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
    updateStats();
    updateMotivationMessage();
  }, 300 + completedElements.length * 50);
}

// ==========================================
// 8. LocalStorage Operations
// ==========================================
function saveTasks() {
  localStorage.setItem('studyTasks', JSON.stringify(tasks));
}

// ==========================================
// 9. UI Rendering
// ==========================================
function renderTasks() {
  tasksList.innerHTML = '';
  
  if (tasks.length === 0) {
    emptyState.classList.add('visible');
    return;
  } else {
    emptyState.classList.remove('visible');
  }
  
  tasks.forEach((task, index) => {
    const taskElement = createTaskElement(task, index);
    tasksList.appendChild(taskElement);
  });
}

function createTaskElement(task, index) {
  const taskItem = document.createElement('div');
  taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
  taskItem.setAttribute('data-task-id', task.id);
  taskItem.style.animationDelay = `${index * 0.05}s`;
  
  taskItem.innerHTML = `
    <button class="complete-btn" aria-label="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    </button>
    <span class="task-text">${escapeHTML(task.text)}</span>
    <button class="delete-btn" aria-label="Delete task">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        <line x1="10" y1="11" x2="10" y2="17"></line>
        <line x1="14" y1="11" x2="14" y2="17"></line>
      </svg>
    </button>
  `;
  
  const completeBtn = taskItem.querySelector('.complete-btn');
  const deleteBtn = taskItem.querySelector('.delete-btn');
  
  completeBtn.addEventListener('click', () => toggleTask(task.id));
  deleteBtn.addEventListener('click', () => deleteTask(task.id));
  
  return taskItem;
}

function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==========================================
// 10. Statistics & Progress
// ==========================================
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  animateValue(totalTasksEl, parseInt(totalTasksEl.textContent) || 0, total, 300);
  animateValue(completedTasksEl, parseInt(completedTasksEl.textContent) || 0, completed, 300);
  
  progressBar.style.width = `${percentage}%`;
  
  const progressGlow = document.querySelector('.progress-glow');
  if (progressGlow) {
    progressGlow.style.width = `${percentage}%`;
  }
  
  progressPercentage.textContent = `${percentage}%`;
  
  if (percentage === 100 && total > 0) {
    progressBar.style.background = 'linear-gradient(90deg, #22c55e 0%, #4ade80 100%)';
  } else {
    progressBar.style.background = 'linear-gradient(90deg, var(--accent) 0%, #fbbf24 100%)';
  }
  
  clearCompletedBtn.style.display = completed > 0 ? 'block' : 'none';
}

function animateValue(element, start, end, duration) {
  if (start === end) {
    element.textContent = end;
    return;
  }
  
  const range = end - start;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 2);
    const current = Math.round(start + range * easeOut);
    
    element.textContent = current;
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}

// ==========================================
// 11. Motivation Messages
// ==========================================
function updateMotivationMessage() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  
  let message;
  
  if (total === 0) {
    message = "Ready to start your study session?";
  } else if (completed === 0) {
    message = "Let's get started! Check off your first task.";
  } else if (completed === total) {
    message = "Amazing! You've completed all tasks today!";
  } else {
    const progress = completed / total;
    if (progress >= 0.75) {
      message = "Almost there! You're crushing it!";
    } else if (progress >= 0.5) {
      message = "Halfway there! Keep pushing!";
    } else {
      const randomIndex = Math.floor(Math.random() * motivationalMessages.length);
      message = motivationalMessages[randomIndex];
    }
  }
  
  motivationText.style.opacity = '0';
  motivationText.style.transition = 'opacity 0.2s ease';
  
  setTimeout(() => {
    motivationText.textContent = message;
    motivationText.style.opacity = '1';
  }, 200);
}

// ==========================================
// 12. Event Listeners Setup
// ==========================================
function setupEventListeners() {
  addBtn.addEventListener('click', handleAddTask);
  
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  });
  
  themeToggle.addEventListener('click', toggleTheme);
  clearCompletedBtn.addEventListener('click', clearCompletedTasks);
  
  taskInput.addEventListener('focus', () => {
    taskInput.closest('.input-card').classList.add('focused');
  });
  
  taskInput.addEventListener('blur', () => {
    taskInput.closest('.input-card').classList.remove('focused');
  });
  
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('studyPlannerTheme')) {
      document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    }
  });
}

function handleAddTask() {
  const taskText = taskInput.value.trim();
  
  if (taskText === '') {
    taskInput.classList.add('shake');
    taskInput.focus();
    
    setTimeout(() => {
      taskInput.classList.remove('shake');
    }, 500);
    
    return;
  }
  
  addTask(taskText);
  taskInput.value = '';
  taskInput.focus();
}

// ==========================================
// 13. Initialize App When DOM is Ready
// ==========================================
document.addEventListener('DOMContentLoaded', init);