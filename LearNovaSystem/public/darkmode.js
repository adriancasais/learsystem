/**
 * LearNova System - Dark Mode Handler
 * Manages dark mode toggle and persistence across all pages
 */

(function() {
    'use strict';

    const DarkModeManager = {
        STORAGE_KEY: 'learnova_dark_mode',

        /**
         * Initialize dark mode on page load
         */
        init: function() {
            // Check if user is logged in
            const currentUser = this.getCurrentUser();
            if (!currentUser || !currentUser.username) {
                // Apply local storage preference for non-logged in users
                const localPreference = localStorage.getItem(this.STORAGE_KEY);
                if (localPreference === 'true') {
                    this.enableDarkMode();
                }
                return;
            }

            // For logged in users, fetch from server
            this.loadUserPreference(currentUser.username);
        },

        /**
         * Get current user from localStorage
         */
        getCurrentUser: function() {
            try {
                return JSON.parse(localStorage.getItem('currentUser') || '{}');
            } catch (e) {
                console.error('Error parsing currentUser:', e);
                return {};
            }
        },

        /**
         * Load dark mode preference from server
         */
        loadUserPreference: async function(username) {
            try {
                const response = await fetch(`/api/user_preferences/${username}`);
                const prefs = await response.json();

                if (prefs.dark_mode === true) {
                    this.enableDarkMode();
                } else {
                    this.disableDarkMode();
                }
            } catch (err) {
                console.error('Error loading dark mode preference:', err);
                // Fallback to localStorage
                const localPreference = localStorage.getItem(this.STORAGE_KEY);
                if (localPreference === 'true') {
                    this.enableDarkMode();
                }
            }
        },

        /**
         * Enable dark mode
         */
        enableDarkMode: function() {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem(this.STORAGE_KEY, 'true');
            this.updateToggleState(true);
        },

        /**
         * Disable dark mode
         */
        disableDarkMode: function() {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem(this.STORAGE_KEY, 'false');
            this.updateToggleState(false);
        },

        /**
         * Toggle dark mode on/off
         */
        toggle: function() {
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            if (isDark) {
                this.disableDarkMode();
            } else {
                this.enableDarkMode();
            }
            return !isDark;
        },

        /**
         * Update toggle checkbox state (for settings page)
         */
        updateToggleState: function(isDark) {
            const darkModeToggle = document.getElementById('darkMode');
            if (darkModeToggle) {
                darkModeToggle.checked = isDark;
            }
        },

        /**
         * Check if dark mode is currently active
         */
        isDarkMode: function() {
            return document.documentElement.getAttribute('data-theme') === 'dark';
        }
    };

    // Initialize on DOM content loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            DarkModeManager.init();
        });
    } else {
        DarkModeManager.init();
    }

    // Expose to global scope for use in HTML
    window.DarkModeManager = DarkModeManager;
})();


function validateUsername(username) {
    if (!username) return { valid: false, error: "Username required" };
    // Allow email (gmail) OR alphanumeric usernames (legacy)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const simpleRegex = /^[a-zA-Z0-9._-]{3,}$/;
    if (emailRegex.test(username)) {
        if (!username.endsWith('@gmail.com')) return { valid:false, error: "Only Gmail addresses allowed" };
        return { valid: true };
    }
    if (!simpleRegex.test(username)) {
        return { valid: false, error: "Invalid username format" };
    }
    return { valid: true };
}
