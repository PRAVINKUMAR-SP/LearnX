// Live Render + MongoDB Atlas API endpoint
export const API_BASE_URL = 'https://learnx-j4xy.onrender.com/api';

const TIMEOUT_MS = 10000;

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
