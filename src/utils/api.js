export class API {
    constructor() {
        // In a real app, this would be your backend API base URL
        this.baseUrl = 'https://api.royaltyfreemusic.example.com/v1';
        this.simulatedDelay = 500; // Simulate network delay in ms
    }

    /**
     * Simulate API call with delay
     * @private
     */
    async _simulateApiCall(data, success = true) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (success) {
                    resolve({ data, status: 'success' });
                } else {
                    reject({ error: 'API request failed', status: 'error' });
                }
            }, this.simulatedDelay);
        });
    }

    /**
     * User login
     * @param {string} email 
     * @param {string} password 
     * @returns {Promise<Object>} User data
     */
    async login(email, password) {
        // In a real app, this would be a POST request to /auth/login
        return this._simulateApiCall({
            id: 'user-123',
            name: 'Demo User',
            email,
            isPremium: false,
            token: 'simulated-jwt-token',
            dailyGenerationsLeft: 3,
            lastGenerationDate: new Date().toISOString()
        });
    }

    /**
     * User signup
     * @param {string} name 
     * @param {string} email 
     * @param {string} password 
     * @returns {Promise<Object>} User data
     */
    async signup(name, email, password) {
        // In a real app, this would be a POST request to /auth/signup
        return this._simulateApiCall({
            id: 'user-' + Math.floor(Math.random() * 1000),
            name,
            email,
            isPremium: false,
            token: 'simulated-jwt-token',
            dailyGenerationsLeft: 3,
            lastGenerationDate: new Date().toISOString()
        });
    }

    /**
     * Get user's playlist
     * @param {string} userId 
     * @returns {Promise<Array>} List of tracks
     */
    async getPlaylist(userId) {
        // In a real app, this would be a GET request to /users/{userId}/playlist
        return this._simulateApiCall([
            {
                id: 'track-1',
                title: 'Ambient Instrumental',
                genre: 'ambient',
                duration: 2,
                createdAt: new Date(Date.now() - 86400000).toISOString(),
                audioData: { format: 'generated' }
            },
            {
                id: 'track-2',
                title: 'Pop Instrumental',
                genre: 'pop',
                duration: 3,
                createdAt: new Date().toISOString(),
                audioData: { format: 'generated' }
            }
        ]);
    }

    /**
     * Save track to playlist
     * @param {string} userId 
     * @param {Object} trackData 
     * @returns {Promise<Object>} Saved track data
     */
    async saveToPlaylist(userId, trackData) {
        // In a real app, this would be a POST request to /users/{userId}/playlist
        const newTrack = {
            id: 'track-' + Date.now(),
            ...trackData,
            createdAt: new Date().toISOString()
        };
        return this._simulateApiCall(newTrack);
    }

    /**
     * Delete track from playlist
     * @param {string} userId 
     * @param {string} trackId 
     * @returns {Promise<Object>} Delete confirmation
     */
    async deleteFromPlaylist(userId, trackId) {
        // In a real app, this would be a DELETE request to /users/{userId}/playlist/{trackId}
        return this._simulateApiCall({
            userId,
            trackId,
            deleted: true,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Log music generation event
     * @param {string} userId 
     * @param {Object} generationData 
     * @returns {Promise<Object>} Generation record
     */
    async logGeneration(userId, generationData) {
        // In a real app, this would be a POST request to /generations
        return this._simulateApiCall({
            generationId: 'gen-' + Date.now(),
            userId,
            ...generationData,
            timestamp: new Date().toISOString(),
            remainingGenerations: 2 // Simulated remaining generations
        });
    }

    /**
     * Upgrade user to premium
     * @param {string} userId 
     * @param {string} paymentToken 
     * @returns {Promise<Object>} Updated user data
     */
    async upgradeToPremium(userId, paymentToken) {
        // In a real app, this would be a POST request to /users/{userId}/upgrade
        return this._simulateApiCall({
            userId,
            isPremium: true,
            premiumSince: new Date().toISOString(),
            paymentToken,
            dailyGenerationsLeft: 'unlimited'
        });
    }

    /**
     * Get user's generation history
     * @param {string} userId 
     * @returns {Promise<Array>} List of generations
     */
    async getGenerationHistory(userId) {
        // In a real app, this would be a GET request to /users/{userId}/generations
        return this._simulateApiCall([
            {
                id: 'gen-1',
                genre: 'pop',
                duration: 2,
                timestamp: new Date(Date.now() - 86400000).toISOString()
            },
            {
                id: 'gen-2',
                genre: 'jazz',
                duration: 3,
                timestamp: new Date().toISOString()
            }
        ]);
    }

    /**
     * Check user's generation limit
     * @param {string} userId 
     * @returns {Promise<Object>} Limit information
     */
    async checkGenerationLimit(userId) {
        // In a real app, this would be a GET request to /users/{userId}/limits
        return this._simulateApiCall({
            userId,
            dailyLimit: 3,
            usedToday: 1,
            remainingToday: 2,
            isPremium: false,
            resetTime: new Date(Date.now() + 86400000).toISOString() // Next day
        });
    }
}

// Singleton instance
export const api = new API();