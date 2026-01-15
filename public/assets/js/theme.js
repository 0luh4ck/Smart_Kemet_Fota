// Gestion du thème (mode sombre/clair)
class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'dark';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.createToggle();
    }

    createToggle() {
        // Créer le toggle si il n'existe pas
        if (!document.getElementById('theme-toggle')) {
            const toggle = document.createElement('button');
            toggle.id = 'theme-toggle';
            toggle.className = 'theme-toggle';
            toggle.innerHTML = this.currentTheme === 'dark' ? '☀️' : '🌙';
            toggle.title = this.currentTheme === 'dark' ? 'Mode clair' : 'Mode sombre';
            toggle.onclick = () => this.toggle();
            
            // Ajouter dans la nav
            const nav = document.querySelector('nav .nav-links');
            if (nav) {
                nav.insertBefore(toggle, nav.firstChild);
            }
        }
    }

    toggle() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
        
        const toggle = document.getElementById('theme-toggle');
        if (toggle) {
            toggle.innerHTML = this.currentTheme === 'dark' ? '☀️' : '🌙';
            toggle.title = this.currentTheme === 'dark' ? 'Mode clair' : 'Mode sombre';
        }
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        
        if (theme === 'light') {
            document.documentElement.style.setProperty('--dark-bg', '#ffffff');
            document.documentElement.style.setProperty('--darker-bg', '#f5f5f5');
            document.documentElement.style.setProperty('--text-primary', '#000000');
            document.documentElement.style.setProperty('--text-secondary', '#333333');
            document.documentElement.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.9)');
            document.documentElement.style.setProperty('--glass-border', 'rgba(0, 0, 0, 0.1)');
        } else {
            document.documentElement.style.setProperty('--dark-bg', '#000000');
            document.documentElement.style.setProperty('--darker-bg', '#050505');
            document.documentElement.style.setProperty('--text-primary', '#ffffff');
            document.documentElement.style.setProperty('--text-secondary', '#cccccc');
            document.documentElement.style.setProperty('--glass-bg', 'rgba(13, 40, 24, 0.7)');
            document.documentElement.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.15)');
        }
    }
}

// Initialiser le gestionnaire de thème
const themeManager = new ThemeManager();
