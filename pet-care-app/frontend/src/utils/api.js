const rawBaseUrl = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";
const normalizedBaseUrl = rawBaseUrl.replace(/\/+$/, "");

export const API_BASE_URL = normalizedBaseUrl;

export const buildApiUrl = (path = "") => {
  if (!path) return normalizedBaseUrl;
  if (/^https?:\/\//i.test(path)) return path;
  const ensuredPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBaseUrl}${ensuredPath}`;
};

export const apiFetch = (path, options) => {
  return fetch(buildApiUrl(path), options);
};

export const buildImageUrl = (url) => {
  if (!url) return "";
  if (/^data:/i.test(url)) return url;
  if (/^(https?:)?\/\//i.test(url)) {
    if (url.startsWith("//")) {
      const protocol = typeof window !== "undefined" ? window.location.protocol : "https:";
      return `${protocol}${url}`;
    }
    return url;
  }
  return buildApiUrl(url);
};

