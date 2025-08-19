import { AudioGenerator } from '../../src/audio-engine/generator.js';
import { AuthManager } from '../../src/auth/auth.js';
import { Visualizer } from '../../src/components/visualizer.js';
import { StorageManager } from '../../src/utils/storage.js';
import { API } from '../../src/utils/api.js';
import { MusicPlayer } from '../src/components/player.js';
import { GeneratorControls } from '../src/components/generator-controls.js';

// Initialize the new components
const musicPlayer = new MusicPlayer(audioGenerator.audioContext, audioGenerator.analyser);
const generatorControls = new GeneratorControls(audioGenerator, visualizer);

// Call init after audioGenerator is ready
audioGenerator.init().then(() => {
    generatorControls.init();

// Initialize modules
const audioGenerator = new AudioGenerator();
const authManager = new AuthManager();
const storageManager = new StorageManager();
const api = new API();

// DOM Elements
const generateBtn = document.getElementById('generate-btn');
const stopBtn = document.getElementById('stop-btn');
const genreSelect = document.getElementById('genre-select');
const durationSlider = document.getElementById('duration-slider');
const durationValue = document.getElementById('duration-value');
const saveBtn = document.getElementById('save-btn');
const saveStatus = document.getElementById('save-status');
const trackInfo = document.getElementById('track-info');
const trackTitle = document.getElementById('track-title');
const playlistSection = document.getElementById('playlist-section');
const playlistContainer = document.getElementById('playlist-container');
const accountSection = document.getElementById('account-section');
const accountType = document.getElementById('account-type');
const generationsLeft = document.getElementById('generations-left');
const upgradeBtn = document.getElementById('upgrade-btn');
const authModal = document.getElementById('auth-modal');
const closeModalBtn = document.querySelector('.close-btn');
const loginBtn = document.getElementById('login-btn');
const signupBtn = document.getElementById('signup-btn');
const logoutBtn = document.getElementById('logout-btn');
const userProfile = document.getElementById('user-profile');
const usernameDisplay = document.getElementById('username-display');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const showSignup = document.getElementById('show-signup');
const showLogin = document.getElementById('show-login');
const submitLogin = document.getElementById('submit-login');
const submitSignup = document.getElementById('submit-signup');
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const signupName = document.getElementById('signup-name');
const signupEmail = document.getElementById('signup-email');
const signupPassword = document.getElementById('signup-password');

// Initialize visualizer
const visualizer = new Visualizer(document.getElementById('audio-visualizer'));

// Event Listeners
generateBtn.addEventListener('click', generateMusic);
stopBtn.addEventListener('click', stopMusic);
durationSlider.addEventListener('input', updateDuration);
saveBtn.addEventListener('click', saveToPlaylist);
upgradeBtn.addEventListener('click', upgradeAccount);
loginBtn.addEventListener('click', () => showAuthModal('login'));
signupBtn.addEventListener('click', () => showAuthModal('signup'));
logoutBtn.addEventListener('click', logout);
closeModalBtn.addEventListener('click', hideAuthModal);
showSignup.addEventListener('click', (e) => {
    e.preventDefault();
    showAuthForm('signup');
});
showLogin.addEventListener('click', (e) => {
    e.preventDefault();
    showAuthForm('login');
});
submitLogin.addEventListener('click', handleLogin);
submitSignup.addEventListener('click', handleSignup);

// Check auth state on load
document.addEventListener('DOMContentLoaded', initApp);

// Initialize the application
async function initApp() {
    // Check if user is logged in
    const user = authManager.getCurrentUser();
    
    if (user) {
        updateUIForLoggedInUser(user);
        loadUserData(user);
    } else {
        updateUIForLoggedOutUser();
    }
    
    // Initialize audio generator
    await audioGenerator.init();
    
    // Set up audio visualization
    audioGenerator.setVisualizerCallback((audioData) => {
        visualizer.update(audioData);
    });
    
    // Load playlist if user is logged in
    if (user) {
        loadPlaylist(user.id);
    }
}

function updateUIForLoggedInUser(user) {
    document.querySelector('.auth-nav').classList.add('hidden');
    userProfile.classList.remove('hidden');
    usernameDisplay.textContent = user.name;
    playlistSection.classList.remove('hidden');
    accountSection.classList.remove('hidden');
    
    // Update account info
    accountType.textContent = user.isPremium ? 'Premium' : 'Free';
    generationsLeft.textContent = user.isPremium ? 'Unlimited' : 
        Math.max(0, 3 - (storageManager.getDailyGenerations(user.id) || 0));
    
    upgradeBtn.classList.toggle('hidden', user.isPremium);
}

function updateUIForLoggedOutUser() {
    document.querySelector('.auth-nav').classList.remove('hidden');
    userProfile.classList.add('hidden');
    playlistSection.classList.add('hidden');
    accountSection.classList.add('hidden');
}

async function generateMusic() {
    const user = authManager.getCurrentUser();
    
    if (!user) {
        showAuthModal('login');
        return;
    }
    
    // Check generation limit for free users
    if (!user.isPremium) {
        const generationsToday = storageManager.getDailyGenerations(user.id) || 0;
        if (generationsToday >= 3) {
            alert('You have reached your daily limit of 3 generations. Upgrade to premium for unlimited generations.');
            return;
        }
    }
    
    const genre = genreSelect.value;
    const duration = parseInt(durationSlider.value) * 60; // Convert to seconds
    
    generateBtn.disabled = true;
    generateBtn.textContent = 'Generating...';
    
    try {
        const track = await audioGenerator.generate(genre, duration);
        
        // Update UI
        trackTitle.textContent = `${genre.charAt(0).toUpperCase() + genre.slice(1)} Instrumental`;
        trackInfo.classList.remove('hidden');
        stopBtn.classList.remove('hidden');
        generateBtn.textContent = 'Generate Music';
        generateBtn.disabled = false;
        
        // Update generation count for free users
        if (!user.isPremium) {
            storageManager.incrementDailyGenerations(user.id);
            generationsLeft.textContent = Math.max(0, 3 - (storageManager.getDailyGenerations(user.id) || 0));
        }
        
        // Store current track data
        storageManager.setCurrentTrack(user.id, {
            id: Date.now().toString(),
            title: trackTitle.textContent,
            genre,
            duration: durationSlider.value,
            audioData: track.audioData,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error generating music:', error);
        alert('Failed to generate music. Please try again.');
        generateBtn.textContent = 'Generate Music';
        generateBtn.disabled = false;
    }
}

function stopMusic() {
    audioGenerator.stop();
    stopBtn.classList.add('hidden');
}

function updateDuration() {
    durationValue.textContent = durationSlider.value;
}

async function saveToPlaylist() {
    const user = authManager.getCurrentUser();
    if (!user) return;
    
    const currentTrack = storageManager.getCurrentTrack(user.id);
    if (!currentTrack) return;
    
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';
    
    try {
        // Save to local storage
        storageManager.saveToPlaylist(user.id, currentTrack);
        
        // For a real app, you would save to a backend here
        // await api.saveToPlaylist(user.id, currentTrack);
        
        saveStatus.textContent = 'Saved to playlist!';
        setTimeout(() => {
            saveStatus.textContent = '';
        }, 2000);
        
        // Reload playlist
        loadPlaylist(user.id);
    } catch (error) {
        console.error('Error saving to playlist:', error);
        saveStatus.textContent = 'Failed to save. Try again.';
    } finally {
        saveBtn.textContent = 'Save to Playlist';
        saveBtn.disabled = false;
    }
}

function loadPlaylist(userId) {
    const playlist = storageManager.getPlaylist(userId) || [];
    playlistContainer.innerHTML = '';
    
    if (playlist.length === 0) {
        playlistContainer.innerHTML = '<p>Your playlist is empty. Generate some music to get started!</p>';
        return;
    }
    
    playlist.forEach(track => {
        const trackElement = document.createElement('div');
        trackElement.className = 'playlist-item';
        trackElement.innerHTML = `
            <h3>${track.title}</h3>
            <p>Genre: ${track.genre}</p>
            <p>Duration: ${track.duration} min</p>
            <p>Created: ${new Date(track.timestamp).toLocaleDateString()}</p>
            <div class="playlist-item-actions">
                <button class="play-btn" data-id="${track.id}">Play</button>
                <button class="delete-btn" data-id="${track.id}">Delete</button>
            </div>
        `;
        
        playlistContainer.appendChild(trackElement);
    });
    
    // Add event listeners to playlist buttons
    document.querySelectorAll('.play-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const trackId = e.target.getAttribute('data-id');
            playTrackFromPlaylist(userId, trackId);
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const trackId = e.target.getAttribute('data-id');
            deleteTrackFromPlaylist(userId, trackId);
        });
    });
}

function playTrackFromPlaylist(userId, trackId) {
    const playlist = storageManager.getPlaylist(userId) || [];
    const track = playlist.find(t => t.id === trackId);
    
    if (track) {
        audioGenerator.playFromData(track.audioData);
        trackTitle.textContent = track.title;
        trackInfo.classList.remove('hidden');
        stopBtn.classList.remove('hidden');
    }
}

function deleteTrackFromPlaylist(userId, trackId) {
    storageManager.removeFromPlaylist(userId, trackId);
    loadPlaylist(userId);
}

function upgradeAccount() {
    const user = authManager.getCurrentUser();
    if (!user) {
        showAuthModal('login');
        return;
    }
    
    // In a real app, this would connect to a payment system
    if (confirm('Upgrade to premium for $5/month? You will get unlimited generations and playlist storage.')) {
        // Simulate upgrade
        authManager.upgradeUser(user.id);
        updateUIForLoggedInUser({ ...user, isPremium: true });
        alert('Account upgraded to premium! Thank you!');
    }
}

// Auth Functions
function showAuthModal(formType) {
    authModal.classList.remove('hidden');
    showAuthForm(formType);
}

function hideAuthModal() {
    authModal.classList.add('hidden');
}

function showAuthForm(formType) {
    if (formType === 'login') {
        loginForm.classList.remove('hidden');
        signupForm.classList.add('hidden');
    } else {
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
    }
}

async function handleLogin() {
    const email = loginEmail.value;
    const password = loginPassword.value;
    
    if (!email || !password) {
        alert('Please enter both email and password');
        return;
    }
    
    try {
        // In a real app, this would call your backend
        // const user = await api.login(email, password);
        
        // For demo purposes, we'll use local storage
        const user = authManager.login(email, password);
        
        if (user) {
            updateUIForLoggedInUser(user);
            hideAuthModal();
            loadPlaylist(user.id);
            
            // Reset form
            loginEmail.value = '';
            loginPassword.value = '';
        } else {
            alert('Invalid email or password');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed. Please try again.');
    }
}

async function handleSignup() {
    const name = signupName.value;
    const email = signupEmail.value;
    const password = signupPassword.value;
    
    if (!name || !email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }
    
    try {
        // In a real app, this would call your backend
        // const user = await api.signup(name, email, password);
        
        // For demo purposes, we'll use local storage
        const user = authManager.signup(name, email, password);
        
        if (user) {
            updateUIForLoggedInUser(user);
            hideAuthModal();
            
            // Reset form
            signupName.value = '';
            signupEmail.value = '';
            signupPassword.value = '';
            
            // Show welcome message
            alert(`Welcome, ${name}! You can now generate royalty-free music for your business.`);
        }
    } catch (error) {
        console.error('Signup error:', error);
        alert('Signup failed. Please try again.');
    }
}

function logout() {
    authManager.logout();
    updateUIForLoggedOutUser();
}

// Register service worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(registration => {
            console.log('ServiceWorker registration successful with scope: ', registration.scope);
        }).catch(err => {
            console.log('ServiceWorker registration failed: ', err);
        });
    });
}