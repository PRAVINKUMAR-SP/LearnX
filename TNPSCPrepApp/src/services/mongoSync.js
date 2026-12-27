// Point this to your deployed Node/Express + MongoDB backend URL.
// Android Emulator reaches host machine localhost via 10.0.2.2
// Physical phone on same Wi-Fi: use your PC's LAN IP (e.g. http://192.168.1.5:5000/api)
export const API_BASE_URL = 'http://10.0.2.2:5000/api';

const TIMEOUT_MS = 2500;

async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : {};
    if (!res.ok) {
      throw new Error(json.error || `HTTP ${res.status}`);
    }
    return { ok: true, data: json };
  } catch (err) {
    return { ok: false, error: err?.message || 'Network unavailable' };
  } finally {
    clearTimeout(timer);
  }
}

export const mongoSync = {
  registerUser(profile) {
    return request('/users/register', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  },

  fetchUserBundle(email) {
    return request(`/users/${encodeURIComponent(email.toLowerCase())}`);
  },

  updateUser(email, patch) {
    return request(`/users/${encodeURIComponent(email.toLowerCase())}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  saveAnswer(email, questionId, selectedOption, isCorrect) {
    return request(
      `/users/${encodeURIComponent(email.toLowerCase())}/progress`,
      {
        method: 'POST',
        body: JSON.stringify({ questionId, selectedOption, isCorrect }),
      },
    );
  },

  saveTestResult(email, result) {
    return request(
      `/users/${encodeURIComponent(email.toLowerCase())}/results`,
      {
        method: 'POST',
        body: JSON.stringify(result),
      },
    );
  },

  toggleBookmark(email, questionId) {
    return request(
      `/users/${encodeURIComponent(email.toLowerCase())}/bookmarks`,
      {
        method: 'POST',
        body: JSON.stringify({ questionId }),
      },
    );
  },

  resetUserData(email) {
    return request(
      `/users/${encodeURIComponent(email.toLowerCase())}/reset`,
      { method: 'DELETE' },
    );
  },

  fetchLeaderboard() {
    return request('/leaderboard');
  },
};
