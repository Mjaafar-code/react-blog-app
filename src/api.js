// All calls to the JSONPlaceholder API live in this file, so every page
// uses the same base URL and the same error handling.
import { englishComments, englishPosts } from './data/englishPosts.js';

const API_URL = 'https://jsonplaceholder.typicode.com';

// fetch() only rejects on network failures, so we also check response.ok
// and turn 404 / 500 responses into errors the pages can show.
async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// ---------- English text ----------
// The API's posts and comments are Latin placeholder text. We keep everything
// the API sends (id, userId, postId, email, ...) and only swap the Latin
// title/body for the English version in data/englishPosts.js.
function toEnglishPost(post) {
  const english = englishPosts[post.id];
  if (!english) return post; // no English version: keep the original
  const [title, body] = english;
  return { ...post, title, body };
}

// Commenter name from their email: "Jayne_Kuhic@sydney.com" -> "Jayne Kuhic"
function nameFromEmail(email) {
  return email
    .split('@')[0]
    .split(/[._]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function toEnglishComment(comment) {
  return {
    ...comment,
    name: nameFromEmail(comment.email),
    body: englishComments[(comment.id - 1) % englishComments.length],
  };
}

// ---------- Posts ----------
// GET https://jsonplaceholder.typicode.com/posts
export async function getPosts(signal) {
  const posts = await request('/posts', { signal });
  return posts.map(toEnglishPost);
}

// GET .../posts?_limit=10 (used by the Navbar's Posts menu and the homepage)
export async function getLatestPosts(limit, signal) {
  const posts = await request(`/posts?_limit=${limit}`, { signal });
  return posts.map(toEnglishPost);
}

// GET .../posts?userId={userId} (the logged-in user's posts on the profile page)
export async function getPostsByUser(userId, signal) {
  const posts = await request(`/posts?userId=${userId}`, { signal });
  return posts.map(toEnglishPost);
}

// GET https://jsonplaceholder.typicode.com/posts/{postId}
export async function getPost(postId, signal) {
  const post = await request(`/posts/${postId}`, { signal });
  return toEnglishPost(post);
}

// ---------- Users ----------
// GET https://jsonplaceholder.typicode.com/users
export function getUsers(signal) {
  return request('/users', { signal });
}

// GET https://jsonplaceholder.typicode.com/users/{userId}
export function getUser(userId, signal) {
  return request(`/users/${userId}`, { signal });
}

// ---------- Comments ----------
// GET https://jsonplaceholder.typicode.com/posts/{postId}/comments
export async function getComments(postId, signal) {
  const comments = await request(`/posts/${postId}/comments`, { signal });
  return comments.map(toEnglishComment);
}

// POST https://jsonplaceholder.typicode.com/posts/{postId}/comments
// JSONPlaceholder pretends to save the comment and sends it back with an id.
export function createComment(postId, { name, email, body }) {
  return request(`/posts/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify({ postId: Number(postId), name, email, body }),
  });
}

// True when a request was cancelled because the component unmounted
// or the URL changed. Those are not real errors, so we ignore them.
export function isAbortError(error) {
  return error.name === 'AbortError';
}
