const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export const isLocalOrigin = (origin: string | undefined): origin is string =>
  origin !== undefined && LOCAL_ORIGIN.test(origin);
