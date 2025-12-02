// Главный клиентский скрипт
import { initValidation } from './modules/validation.js';
import { initUI } from './modules/ui.js';
import { initAPI } from './modules/api.js';

document.addEventListener('DOMContentLoaded', function() {
    console.log('Q&A App initialized');
    
    // Инициализация модулей
    initValidation();
    initUI();
    initAPI();
    
    // Обработка flash-сообщений
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.style.opacity = '0';
            alert.style.transition = 'opacity 0.5s';
            setTimeout(() => alert.remove(), 500);
        }, 5000);
    });
    
    // Подтверждение опасных действий
    const dangerousForms = document.querySelectorAll('form[class*="delete"], form[class*="danger"]');
    dangerousForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!confirm('Вы уверены, что хотите выполнить это действие?')) {
                e.preventDefault();
            }
        });
    });
});
