// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const {themes: prismThemes} = require('prism-react-renderer');

/**
 * Latest release of backmon, e.g. `6.1.0`; shown on the landing page (src/pages/index.js).
 * `BACKMON_VERSION` overrides the lookup. If the lookup fails, e.g. when working offline, the version is left out.
 *
 * @returns {Promise<string>}
 */
async function latestBackmonVersion() {
  if (process.env.BACKMON_VERSION) {
    return process.env.BACKMON_VERSION.replace(/^v/, '');
  }

  try {
    /** @type {Record<string, string>} */
    const headers = {Accept: 'application/vnd.github+json'};

    // unauthenticated requests share a low rate limit, which runners of GitHub Actions regularly exceed
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const response = await fetch('https://api.github.com/repos/dreitier/backmon/releases/latest', {
      headers,
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const tagName = (await response.json()).tag_name;

    if (typeof tagName !== 'string' || tagName === '') {
      throw new Error('response contains no tag_name');
    }

    return tagName.replace(/^v/, '');
  } catch (err) {
    console.warn(`[WARNING] Unable to look up the latest release of backmon, the landing page shows no version: ${err}`);
    return '';
  }
}

/** @returns {Promise<import('@docusaurus/types').Config>} */
module.exports = async function createConfig() {
  return {
  customFields: {
    backmonVersion: await latestBackmonVersion(),
  },
  title: 'backmon',
  tagline: 'Monitoring of backup files in filesystems and object storages',
  url: 'https://backmon.dreitier.com',
  baseUrl: '/',
  // broken links fail the build
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'throw',
      onBrokenMarkdownImages: 'throw',
    },
  },
  favicon: 'img/favicon.svg',
  // legacy .ico fallback and iOS home-screen icon
  headTags: [
    {tagName: 'link', attributes: {rel: 'alternate icon', href: '/img/favicon.ico', sizes: 'any'}},
    {tagName: 'link', attributes: {rel: 'apple-touch-icon', href: '/img/apple-touch-icon.png'}},
  ],

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'dreitier', // Usually your GitHub org/user name.
  projectName: 'backmon', // Usually your repo name.

  // Even if you don't use internalization, you can use this field to set useful
  // metadata like html lang. For example, if your site is Chinese, you may want
  // to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: 'docs',
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/dreitier/backmon-docs/tree/main/docs/',
        },
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
		sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
          ignorePatterns: ['/tags/**', '/docs/category/**'],
          filename: 'sitemap.xml',
        },
      }),
    ],
  ],

  plugins: [
    [
      '@docusaurus/plugin-client-redirects',
      {
        // old docs lived at the site root; keep those URLs working (intro is now the landing page)
        createRedirects(existingPath) {
          if (existingPath.startsWith('/docs/') && existingPath !== '/docs/intro') {
            return [existingPath.replace('/docs', '')];
          }
        },
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/social-card.png',
      navbar: {
        title: 'backmon',
        logo: {alt: '', src: 'img/logo.svg'},
        items: [
          {to: '/#features', label: 'Features', position: 'left', activeBaseRegex: '^$'},
          {to: '/#install', label: 'Installation', position: 'left', activeBaseRegex: '^$'},
          {
            type: 'doc',
            docId: 'intro',
            position: 'left',
            label: 'Documentation',
          },
          {
            href: 'https://github.com/dreitier/backmon',
            label: 'GitHub',
            position: 'right',
          },
          {
            href: 'https://dreitier.com',
            label: 'dreitier',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {title: 'Docs', items: [
            {label: 'Introduction', to: '/docs/intro'},
            {label: 'Concept', to: '/docs/concept'},
            {label: 'Metrics', to: '/docs/reference/metrics'},
          ]},
          {title: 'Project', items: [
            {label: 'GitHub', href: 'https://github.com/dreitier/backmon'},
            {label: 'Docker Hub', href: 'https://hub.docker.com/r/dreitier/backmon'},
            {label: 'Helm charts', href: 'https://github.com/dreitier/helm-charts/tree/main/charts/backmon'},
          ]},
          {title: 'dreitier', items: [
            {label: 'Website', href: 'https://dreitier.com'},
            {label: 'GitHub organization', href: 'https://github.com/dreitier'},
          ]},
        ],
        copyright: `Made by <a href="https://dreitier.com">dreitier</a>. Sharing experience.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
	  metadata: [
	    {name: 'google-site-verification', content: 'iff1yw0ykLoAP7Z_BKK-S4XDRckQps3kLvK0byz-5WE'},
	    {name: 'msvalidate.01', content: 'FF94065F279E18FFAB402CDF11131567'},
	  ],
    }),
  };
};
