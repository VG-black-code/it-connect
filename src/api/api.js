const API_BASE = process.env.REACT_APP_API_URL || '';

async function jsonFetch(url, opts = {}) {
  const full = (API_BASE ? API_BASE.replace(/\/$/, '') : '') + url;
  const res = await fetch(full, opts);
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || res.statusText);
  }
  return res.json();
}

export async function fetchPosts(page = 0, limit = 20) {
  return jsonFetch(`/api/posts?page=${page}&limit=${limit}`);
}

export async function uploadPost({ userId, title, description, imageFile }) {
  // If imageFile is a File, send multipart; otherwise allow imageUrl in body
  if (imageFile && imageFile instanceof File) {
    const form = new FormData();
    form.append('image', imageFile);
    form.append('userId', userId);
    form.append('title', title || '');
    form.append('description', description || '');
    const full = (API_BASE ? API_BASE.replace(/\/$/, '') : '') + '/api/posts';
    const res = await fetch(full, { method: 'POST', body: form });
    if (!res.ok) throw new Error('upload failed');
    return res.json();
  }
  return jsonFetch('/api/posts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId, title, description, imageUrl: imageFile }) });
}

export async function likePost(postId, userId) {
  return jsonFetch(`/api/posts/${postId}/like`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ userId }) });
}

export async function followUserApi(targetId, followerId) {
  return jsonFetch(`/api/users/${targetId}/follow`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ followerId }) });
}

export async function getFollowersApi(userId) {
  return jsonFetch(`/api/users/${userId}/followers`);
}

export async function getFollowingApi(userId) {
  return jsonFetch(`/api/users/${userId}/following`);
}

export default { fetchPosts, uploadPost, likePost, followUserApi, getFollowersApi, getFollowingApi };
