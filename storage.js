// ========================================
// API CONFIGURATION - MongoDB Backend on Render
// ========================================

// Configure your Render backend URL here
// After deploying to Render, replace this with your actual Render URL
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8000'  // Local development
    : 'https://backendraspberry.onrender.com';  // Production

const API_ENDPOINT = `${API_BASE_URL}/api/announcements`;

// ========================================
// STORAGE FUNCTIONS - MongoDB Backend
// ========================================

/**
 * Get all announcements from MongoDB
 */
async function getAnnouncements() {
    try {
        const response = await fetch(API_ENDPOINT, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            console.warn('⚠️ API Error (Status ' + response.status + '). Fallback to localStorage.');
            throw new Error('API_ERROR');
        }

        const data = await response.json();
        
        // Cache in localStorage as backup
        localStorage.setItem('announcements_cache', JSON.stringify(data));
        
        return data;
    } catch (error) {
        console.log('🔧 Using cached data (localStorage)');
        const cache = localStorage.getItem('announcements_cache');
        return cache ? JSON.parse(cache) : [];
    }
}

/**
 * Create new announcement
 */
async function createAnnouncement(announcement) {
    try {
        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(announcement)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('✅ Announcement created:', result);
        return result;
    } catch (error) {
        console.error('❌ Error creating announcement:', error);
        
        // Fallback: Save to localStorage
        console.log('🔧 Fallback Create (LocalStorage)');
        const list = JSON.parse(localStorage.getItem('announcements_cache')) || [];
        announcement.id = Date.now().toString();
        announcement.timestamp = announcement.timestamp || new Date().toISOString();
        list.unshift(announcement);
        localStorage.setItem('announcements_cache', JSON.stringify(list));
        return { success: true, id: announcement.id };
    }
}

/**
 * Update existing announcement
 */
async function updateAnnouncement(announcement) {
    try {
        const response = await fetch(API_ENDPOINT, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(announcement)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('✅ Announcement updated:', result);
        return result;
    } catch (error) {
        console.error('❌ Error updating announcement:', error);
        
        // Fallback: Update localStorage
        console.log('🔧 Fallback Update (LocalStorage)');
        const list = JSON.parse(localStorage.getItem('announcements_cache')) || [];
        const index = list.findIndex(a => a.id == announcement.id);
        if (index !== -1) {
            list[index] = announcement;
            localStorage.setItem('announcements_cache', JSON.stringify(list));
            return { success: true };
        }
        throw new Error('Announcement not found in local cache');
    }
}

/**
 * Delete announcement
 */
async function deleteAnnouncement(id) {
    try {
        const response = await fetch(`${API_ENDPOINT}?id=${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('✅ Announcement deleted:', result);
        return result;
    } catch (error) {
        console.error('❌ Error deleting announcement:', error);
        
        // Fallback: Delete from localStorage
        console.log('🔧 Fallback Delete (LocalStorage)');
        const list = JSON.parse(localStorage.getItem('announcements_cache')) || [];
        const newList = list.filter(a => a.id != id);
        localStorage.setItem('announcements_cache', JSON.stringify(newList));
        return { success: true };
    }
}

// Export for use in other scripts
window.announcementAPI = {
    getAll: getAnnouncements,
    create: createAnnouncement,
    update: updateAnnouncement,
    delete: deleteAnnouncement
};

// Backward compatibility
window.announcementStorage = {
    get: getAnnouncements,
    save: async (announcements) => {
        console.warn('Direct save is deprecated. Use create/update methods instead.');
        return true;
    }
};
