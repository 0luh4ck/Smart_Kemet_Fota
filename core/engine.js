/**
 * Kemet OS Core Engine
 * Manages simulation logic and shared utilities
 */

const KemetEngine = {
    // === Simulation Logic ===
    simulator: {
        active: false,
        intervals: {},

        start(vehicleId, type = 'driving') {
            if (this.intervals[vehicleId]) return;

            console.log(`[Engine] Starting simulation for ${vehicleId} (${type})`);

            this.intervals[vehicleId] = setInterval(() => {
                const update = this.generateUpdate(vehicleId, type);
                window.dispatchEvent(new CustomEvent('engine-update', { detail: update }));
            }, 2000);
        },

        stop(vehicleId) {
            if (this.intervals[vehicleId]) {
                clearInterval(this.intervals[vehicleId]);
                delete this.intervals[vehicleId];
                console.log(`[Engine] Stopped simulation for ${vehicleId}`);
            }
        },

        generateUpdate(vehicleId, type) {
            // Simulation logic moved from vehicle-simulator.js
            const baseUpdate = {
                vin: vehicleId,
                timestamp: new Date().toISOString()
            };

            if (type === 'driving') {
                return {
                    ...baseUpdate,
                    speed: Math.floor(Math.random() * 120),
                    batteryConsumption: Math.random() * 0.5,
                    location: {
                        lat: 48.8566 + (Math.random() - 0.5) * 0.1,
                        lng: 2.3522 + (Math.random() - 0.5) * 0.1
                    }
                };
            } else if (type === 'charging') {
                return {
                    ...baseUpdate,
                    chargingRate: Math.floor(Math.random() * 50) + 10,
                    batteryLevel: Math.min(100, (Math.random() * 5) + 50) // Simplified
                };
            }

            return baseUpdate;
        }
    },

    // === Shared Utilities ===
    utils: {
        formatDate(date) {
            return new Date(date).toLocaleString('fr-FR');
        },

        generateId() {
            return `kemet-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        }
    }
};

// Export for both browser and Node.js
if (typeof window !== 'undefined') {
    window.KemetEngine = KemetEngine;
}
if (typeof module !== 'undefined') {
    module.exports = KemetEngine;
}
