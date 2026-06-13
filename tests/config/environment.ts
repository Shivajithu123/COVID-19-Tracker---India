declare const process: {
  env: Record<string, string | undefined>;
};

export const PRODUCTION_URL = process.env.PRODUCTION_URL ?? 'https://inerg-test.web.app/';
