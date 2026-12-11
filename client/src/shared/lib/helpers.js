import { APP_NAME } from '@/shared/lib/constants';

// VSMov returns absolute image URLs; this base only resolves the odd relative path.
export const IMAGE_CDN_BASE = 'https://vsmov.com/storage/images';
export const IMAGE_PLACEHOLDER = '/movie-placeholder.svg';
export const SECTION_PADDING = 'px-6 md:px-8 lg:px-12';
export const PAGE_PADDING = 'px-6 pt-24 pb-12 md:px-8 lg:px-12';
export const CONTENT_WRAP = 'mx-auto w-full max-w-[1500px]';
export const MOVIE_GRID_CLASS = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
export const RETRY_BUTTON_CLASS = 'fill-ramp inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold';

export const getImageUrl = (path, cdnBase = IMAGE_CDN_BASE) => {
  if (!path || typeof path !== 'string') {
    return IMAGE_PLACEHOLDER;
  }

  if (path.startsWith('http:') || path.startsWith('https:')) {
    return path;
  }

  const finalBase = (cdnBase || IMAGE_CDN_BASE).replace(/\/+$/, '');
  const cleanPath = path.replace(/^\/+/, '');

  if (finalBase.endsWith('/uploads/movies') && cleanPath.startsWith('uploads/movies/')) {
    return `${finalBase}/${cleanPath.slice('uploads/movies/'.length)}`;
  }

  return `${finalBase}/${cleanPath}`;
};

// VSMov follows the OPhim naming, which is the reverse of what the names suggest:
// `thumb_url` is the portrait poster (2:3) and `poster_url` the landscape backdrop (16:9).

/** Portrait 2:3 artwork, for movie cards. */
export const getPosterUrl = (movie, cdnBase) =>
  getImageUrl(movie?.thumb_url || movie?.poster_url || '', cdnBase);

/** Landscape 16:9 artwork, for hero and banner backgrounds. */
export const getThumbUrl = (movie, cdnBase) =>
  getImageUrl(movie?.poster_url || movie?.thumb_url || '', cdnBase);

export const slugToTitle = (slug = '') =>
  slug
    .split('-')
    .filter(Boolean)
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
    .join(' ');

export const createPagination = (pagination = {}) => {
  const currentPage = Number(pagination.currentPage || 1);
  const totalItems = Number(pagination.totalItems || 0);
  const perPage = Number(pagination.totalItemsPerPage || 24);
  const explicitTotalPages = Number(pagination.totalPages || 0);
  const totalPages = explicitTotalPages || Math.max(1, Math.ceil(totalItems / perPage));

  return {
    currentPage,
    totalPages,
    totalItems,
    perPage,
  };
};

export const normalizeListPayload = (payload) => {
  const data = payload?.data || payload || {};
  const pagination = data.params?.pagination || data.pagination || payload?.pagination || {};

  return {
    items: Array.isArray(data.items) ? data.items : [],
    pagination: createPagination(pagination),
    titlePage: data.titlePage || '',
    typeList: data.type_list || '',
    seo: data.seoOnPage || null,
    cdn: data.APP_DOMAIN_CDN_IMAGE || data.pathImage || payload?.pathImage || IMAGE_CDN_BASE,
  };
};

const cleanText = (value) => String(value || '').replace(/\s+/g, ' ').trim();

// Server names arrive as e.g. "Vietsub\r\n                        #1".
const normalizeEpisodes = (servers = []) =>
  (Array.isArray(servers) ? servers : [])
    .map((server) => ({
      ...server,
      server_name: cleanText(server?.server_name),
      server_data: Array.isArray(server?.server_data) ? server.server_data : [],
    }))
    .filter((server) => server.server_data.length);

export const normalizeMoviePayload = (payload) => {
  const data = payload?.data || payload || {};
  const movie = data.item || data.movie || payload?.movie || null;

  // VSMov returns episodes at root level, not inside the movie object
  const episodes = normalizeEpisodes(data.episodes || payload?.episodes || movie?.episodes || []);

  return {
    movie: movie ? { ...movie, episodes } : null,
    cdn: data.APP_DOMAIN_CDN_IMAGE || data.pathImage || payload?.pathImage || IMAGE_CDN_BASE,
    seo: data.seoOnPage || null,
  };
};

/** Catalog endpoints (/the-loai, /quoc-gia, /nam) answer { data: { items: [{ _id, name, slug }] } }. */
export const normalizeCatalogItems = (payload) => {
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.items)
      ? payload.items
      : payload?.data?.items || [];

  return items
    .filter((item) => item?.slug)
    .map((item) => ({ ...item, name: cleanText(item.name) || item.slug }));
};

/**
 * /nam lists placeholder years far in the future (2050, 2031...). Keep real
 * release years, newest first, as { name, slug, year }.
 */
export const normalizeYearItems = (payload) => {
  const latestYear = new Date().getFullYear() + 1;

  return normalizeCatalogItems(payload)
    .map((item) => ({ ...item, year: String(item.slug) }))
    .filter((item) => /^\d{4}$/.test(item.year) && Number(item.year) <= latestYear)
    .sort((a, b) => Number(b.year) - Number(a.year));
};

export const handleImageError = (event) => {
  const target = event.currentTarget;
  target.onerror = null;
  target.src = IMAGE_PLACEHOLDER;
};

export const buildMetaText = (movie) => {
  const parts = [movie?.quality, movie?.lang, movie?.time].filter(Boolean);
  return parts.join(' • ');
};

export const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'instant' });
};

export const makePageTitle = (title) => {
  if (!title) {
    return APP_NAME;
  }
  return `${title} | ${APP_NAME}`;
};

export const getYearFromMovie = (movie) => {
  const year = Number(movie?.year || 0);
  if (!Number.isFinite(year) || year <= 0) {
    return '';
  }
  return String(year);
};
