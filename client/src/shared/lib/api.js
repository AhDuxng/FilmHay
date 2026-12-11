import axios from 'axios';

/**
 * VSMov public API (https://vsmov.com/api-document). Every endpoint is a
 * plain GET, needs no token and answers with `Access-Control-Allow-Origin: *`,
 * so the browser calls it directly.
 *
 * Response shapes:
 * - movie lists:   { status, items, pagination, pathImage? }
 * - catalogs:      { status, message, data: { items: [{ _id, name, slug }] } }
 * - movie detail:  { status, msg, movie, episodes }
 * Unknown slugs answer with an nginx 404 HTML page, not JSON.
 */
const API_BASE_URL = (import.meta.env.VITE_VSMOV_API_URL || 'https://vsmov.com/api').replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    accept: 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error?.response?.status;

    if (status === 404) {
      return Promise.reject(new Error('Không tìm thấy dữ liệu yêu cầu.'));
    }

    if (status >= 500) {
      return Promise.reject(new Error('Máy chủ phim đang bận. Vui lòng thử lại.'));
    }

    if (error?.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Máy chủ phim phản hồi quá chậm. Vui lòng thử lại.'));
    }

    // VSMov's 404 page carries no CORS header, so the browser reports an
    // unknown slug exactly like a dropped connection: say both.
    if (!error?.response) {
      return Promise.reject(new Error('Không tìm thấy dữ liệu hoặc không thể kết nối tới máy chủ phim. Vui lòng thử lại.'));
    }

    const message = error?.response?.data?.message || error?.response?.data?.msg;
    return Promise.reject(new Error(message || 'Yêu cầu thất bại'));
  }
);

// Filters VSMov understands on /danh-sach and /tim-kiem. Anything else
// (sort_field, sort_type, ...) is silently ignored by the API, so it is dropped here.
const SUPPORTED_FILTERS = ['category', 'country', 'year', 'type', 'status', 'limit'];

const pickFilters = (filters = {}) =>
  Object.fromEntries(
    Object.entries(filters).filter(([key, value]) => SUPPORTED_FILTERS.includes(key) && value !== '' && value != null)
  );

const enc = (value) => encodeURIComponent(String(value));

const withPage = (page = 1, extra = {}) => ({
  params: {
    page,
    ...extra,
  },
});

export const movieApi = {
  getHome: () => api.get('/danh-sach/phim-moi-cap-nhat', withPage(1)),

  // Named lists: phim-moi-cap-nhat, phim-bo, phim-le, phim-chieu-rap, subteam.
  getMovieList: (slug = 'phim-moi-cap-nhat', page = 1) => api.get(`/danh-sach/${enc(slug)}`, withPage(page)),

  // The bare /danh-sach endpoint is the only list that honours the filters.
  getBrowseList: (page = 1, filters = {}) => api.get('/danh-sach', withPage(page, pickFilters(filters))),

  searchMovies: (keyword, page = 1, filters = {}) =>
    api.get('/tim-kiem', withPage(page, { keyword, ...pickFilters(filters) })),

  getGenreList: () => api.get('/the-loai'),
  getMoviesByGenre: (slug, page = 1) => api.get(`/the-loai/${enc(slug)}`, withPage(page)),

  getCountryList: () => api.get('/quoc-gia'),
  getMoviesByCountry: (slug, page = 1) => api.get(`/quoc-gia/${enc(slug)}`, withPage(page)),

  getYearList: () => api.get('/nam'),
  getMoviesByYear: (year, page = 1) => api.get(`/nam/${enc(year)}`, withPage(page)),

  getMovieDetail: (slug) => api.get(`/phim/${enc(slug)}`),
};

export default api;
