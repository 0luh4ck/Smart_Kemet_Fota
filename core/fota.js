/**
 * Industrial FOTA Logic
 * Communication système entre Admin et Cockpit via localStorage
 */

// === Storage Keys ===
const STORAGE_KEYS = {
    UPDATES: 'kemet_fota_updates',
    NOTIFICATIONS: 'kemet_fota_notifications',
    FORCED_UPDATES: 'kemet_fota_forced',
    SYSTEM_LOGS: 'kemet_fota_logs'
};

// === Update Management ===
const IndustrialFOTA = {
    // Publier une mise à jour
    publishUpdate(update) {
        const updates = this.getUpdates();
        update.id = update.id || `update-${Date.now()}`;
        update.createdAt = new Date().toISOString();
        update.status = 'active';
        updates.push(update);
        localStorage.setItem(STORAGE_KEYS.UPDATES, JSON.stringify(updates));
        
        // Si obligatoire, ajouter aux mises à jour forcées
        if (update.type === 'mandatory') {
            this.addForcedUpdate(update.id);
        }
        
        // Envoyer notification aux cockpits
        this.sendNotification({
            type: update.type === 'mandatory' ? 'forced' : 'optional',
            updateId: update.id,
            title: update.name,
            message: update.description,
            version: update.version
        });
        
        return update;
    },
    
    // Obtenir toutes les mises à jour
    getUpdates() {
        const stored = localStorage.getItem(STORAGE_KEYS.UPDATES);
        return stored ? JSON.parse(stored) : [];
    },
    
    // Obtenir les mises à jour forcées
    getForcedUpdates() {
        const stored = localStorage.getItem(STORAGE_KEYS.FORCED_UPDATES);
        return stored ? JSON.parse(stored) : [];
    },
    
    // Ajouter une mise à jour forcée
    addForcedUpdate(updateId) {
        const forced = this.getForcedUpdates();
        if (!forced.includes(updateId)) {
            forced.push(updateId);
            localStorage.setItem(STORAGE_KEYS.FORCED_UPDATES, JSON.stringify(forced));
        }
    },
    
    // Envoyer une notification
    sendNotification(notification) {
        const notifications = this.getNotifications();
        notification.id = `notif-${Date.now()}`;
        notification.timestamp = new Date().toISOString();
        notifications.push(notification);
        localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
        
        // Déclencher un événement personnalisé pour les cockpits
        window.dispatchEvent(new CustomEvent('fota-notification', { detail: notification }));
    },
    
    // Obtenir les notifications pour un VIN
    getNotifications(vin = null) {
        const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
        const notifications = stored ? JSON.parse(stored) : [];
        
        if (vin) {
            return notifications.filter(n => !n.vin || n.vin === vin);
        }
        return notifications;
    },
    
    // Marquer une notification comme lue
    markNotificationRead(notificationId) {
        const notifications = this.getNotifications();
        const index = notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
            notifications[index].read = true;
            localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
        }
    },
    
    // Ajouter un log système
    addSystemLog(type, message, data = null) {
        const logs = this.getSystemLogs();
        const log = {
            id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString(),
            time: new Date().toLocaleTimeString('fr-FR'),
            type,
            message,
            data
        };
        logs.unshift(log);
        
        // Garder seulement les 100 derniers logs
        if (logs.length > 100) {
            logs.splice(100);
        }
        
        localStorage.setItem(STORAGE_KEYS.SYSTEM_LOGS, JSON.stringify(logs));
        
        // Déclencher un événement pour mettre à jour l'UI
        window.dispatchEvent(new CustomEvent('system-log', { detail: log }));
        
        return log;
    },
    
    // Obtenir les logs système
    getSystemLogs() {
        const stored = localStorage.getItem(STORAGE_KEYS.SYSTEM_LOGS);
        return stored ? JSON.parse(stored) : [];
    },
    
    // Vérifier si un véhicule a une mise à jour forcée
    hasForcedUpdate(vin) {
        const forced = this.getForcedUpdates();
        const updates = this.getUpdates();
        const activeForced = updates.filter(u => 
            u.status === 'active' && 
            u.type === 'mandatory' && 
            forced.includes(u.id)
        );
        return activeForced.length > 0;
    },
    
    // Compléter une mise à jour forcée
    completeForcedUpdate(updateId, vin) {
        const forced = this.getForcedUpdates();
        const index = forced.indexOf(updateId);
        if (index !== -1) {
            forced.splice(index, 1);
            localStorage.setItem(STORAGE_KEYS.FORCED_UPDATES, JSON.stringify(forced));
        }
    }
};

// === Export global ===
if (typeof window !== 'undefined') {
    window.IndustrialFOTA = IndustrialFOTA;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = IndustrialFOTA;
}
