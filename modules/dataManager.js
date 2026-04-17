// modules/dataManager.js - Manages data persistence using Backend API

const BASE_URL = window.location.origin;

/**
 * Central fetch wrapper for API calls.
 */
async function apiRequest(endpoint, method = 'GET', body = null) {
    const url = `${BASE_URL}${endpoint}`;
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API Request Error (${method} ${endpoint}):`, error);
        throw error;
    }
}

/**
 * Legacy support for history (Keep using localStorage as requested).
 */
function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        console.log(`Data for '${key}' saved to localStorage.`);
    } catch (error) {
        console.error(`Error saving data for '${key}':`, error);
    }
}

function loadData(key) {
    try {
        const dataString = localStorage.getItem(key);
        if (dataString) {
            return JSON.parse(dataString);
        }
    } catch (error) {
        console.error(`Error loading data for '${key}':`, error);
    }
    return [];
}