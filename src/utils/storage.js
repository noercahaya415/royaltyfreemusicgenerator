export class StorageManager {
    constructor() {
        this.playlistPrefix = 'rfm_playlist_';
        this.currentTrackPrefix = 'rfm_current_';
        this.dailyGenPrefix = 'rfm_daily_gen_';
    }

    saveToPlaylist(userId, track) {
        const playlist = this.getPlaylist(userId);
        playlist.push(track);
        localStorage.setItem(`${this.playlistPrefix}${userId}`, JSON.stringify(playlist));
    }

    getPlaylist(userId) {
        const playlistJson = localStorage.getItem(`${this.playlistPrefix}${userId}`);
        return playlistJson ? JSON.parse(playlistJson) : [];
    }

    removeFromPlaylist(userId, trackId) {
        let playlist = this.getPlaylist(userId);
        playlist = playlist.filter(track => track.id !== trackId);
        localStorage.setItem(`${this.playlistPrefix}${userId}`, JSON.stringify(playlist));
    }

    setCurrentTrack(userId, track) {
        localStorage.setItem(`${this.currentTrackPrefix}${userId}`, JSON.stringify(track));
    }

    getCurrentTrack(userId) {
        const trackJson = localStorage.getItem(`${this.currentTrackPrefix}${userId}`);
        return trackJson ? JSON.parse(trackJson) : null;
    }

    getDailyGenerations(userId) {
        const today = new Date().toISOString().split('T')[0];
        const dailyDataJson = localStorage.getItem(`${this.dailyGenPrefix}${userId}`);
        const dailyData = dailyDataJson ? JSON.parse(dailyDataJson) : {};
        
        if (dailyData.date === today) {
            return dailyData.count || 0;
        }
        return 0;
    }

    incrementDailyGenerations(userId) {
        const today = new Date().toISOString().split('T')[0];
        const dailyDataJson = localStorage.getItem(`${this.dailyGenPrefix}${userId}`);
        let dailyData = dailyDataJson ? JSON.parse(dailyDataJson) : { date: today, count: 0 };
        
        if (dailyData.date !== today) {
            dailyData = { date: today, count: 1 };
        } else {
            dailyData.count += 1;
        }
        
        localStorage.setItem(`${this.dailyGenPrefix}${userId}`, JSON.stringify(dailyData));
    }
}