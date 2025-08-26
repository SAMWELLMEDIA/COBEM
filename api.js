const API_BASE = (window.API_BASE || 'http://localhost:4000') + '/api';

function getAuthToken() {
	return localStorage.getItem('auth_token');
}

function setAuthToken(token) {
	if (token) localStorage.setItem('auth_token', token);
}

function clearAuthToken() {
	localStorage.removeItem('auth_token');
}

async function apiFetch(path, options = {}) {
	const headers = options.headers ? { ...options.headers } : {};
	if (!headers['Content-Type'] && options.body) headers['Content-Type'] = 'application/json';
	const token = getAuthToken();
	if (token) headers['Authorization'] = `Bearer ${token}`;

	const resp = await fetch(`${API_BASE}${path}`, {
		method: options.method || 'GET',
		headers,
		body: options.body,
	});
	if (!resp.ok) {
		let errMsg = 'Request failed';
		try {
			const data = await resp.json();
			errMsg = data.error || errMsg;
		} catch {}
		const error = new Error(errMsg);
		error.status = resp.status;
		throw error;
	}
	const contentType = resp.headers.get('content-type') || '';
	if (contentType.includes('application/json')) {
		return resp.json();
	}
	return resp.text();
}

window.cobemApi = { apiFetch, getAuthToken, setAuthToken, clearAuthToken };