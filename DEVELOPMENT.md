# Development

## Setup

Build tooling requires Node.js 26, npm, PHP, and WP-CLI 2.12 with the bundled i18n commands. WP-CLI 3 rewrites `PO-Revision-Date` in every PO file on each build, so the release workflow pins 2.12.0. Install WP-CLI using the [official instructions](https://make.wordpress.org/cli/handbook/guides/installing/). No WordPress installation or database is needed for the build commands.

Run `bash bin/install-deps.sh` to check WP-CLI and run `npm ci`, which is what the release workflow does.

## Build

Run `npm run build` to compile the CSS and JS, regenerate translations and `readme.md`, create the plugin directory, and check its required files. The output is `tabs-widget-for-page-builder/`, the directory expected by the existing SVN deployment script and the folder to install on a test site. Building does not deploy or contact WordPress.org.

Individual commands:

- `npm run css`: compile `assets/sass/style.scss` to `assets/css/style.css` with Sass, importing Bootstrap's Sass from `node_modules/bootstrap/scss`, then minify it to `assets/css/style.min.css` with PostCSS and cssnano.
- `npm run js`: copy Bootstrap's `util.js` and `tab.js` from `node_modules/` to `assets/js/bootstrap/` and the minified Mustache to `assets/admin/js/mustache.min.js`, then bundle `assets/js/main.js`, those two Bootstrap scripts, and the almond loader from `node_modules/` into `assets/js/main.min.js` with the RequireJS optimizer.
- `npm run i18n`: extract PHP strings into the tracked POT, update existing PO translations, and compile MO files with WP-CLI. POT timestamps are blank to avoid changes from running the build again. Keep human-edited PO files tracked; compiled MO files are ignored and included in the package when present.
- `npm run readme`: regenerate `readme.md` from `readme.txt`. Edit `readme.txt` rather than the generated Markdown.
- `npm run package`: replace the output directory using root PHP files, `readme.txt`, `LICENSE.txt`, `THIRD-PARTY-LICENSES.txt`, `assets/admin/`, `assets/css/`, `assets/js/`, `inc/`, and `languages/`. Hidden files, the Sass source, the screenshots, and development tooling are excluded. Run the full build before preparing a release.
- `npm test`: run build-tool regression tests.
- `npm run lint`: check build-script syntax.
- `npm run test:package`: check the packaged plugin's required files.

The compiled CSS and JS under `assets/` and the copies of Mustache and Bootstrap's scripts are committed, and the plugin loads `style.min.css`, `main.min.js`, and `mustache.min.js`. `assets/js/main.js` and `assets/js/bootstrap/` ship as the readable source of `main.min.js`. Commit the rebuilt files with any change to the Sass or JS source.

Sass stays on the 1.x line because Bootstrap 4 alpha's Sass uses `/` for division, which Sass 2 removed. The `css` script silences the deprecation warnings that Bootstrap's Sass and the stylesheet's `@import` rules emit. The almond loader is pinned to 0.3.1 in `package.json` because later 0.3 releases normalize module names differently, which changes `main.min.js`.

`THIRD-PARTY-LICENSES.txt` holds the license texts of Mustache, Bootstrap, and almond, whose code ships in the plugin. Update it when one of those packages changes version.

Translation extraction uses the explicit `tabs-widget-for-page-builder` slug so worktree names cannot change the text domain. New PHP translation calls must include that domain; builds don't rewrite PHP source to add or replace domains.

The POT is tracked. The release workflow regenerates it during the build, and the package check requires it. Source extraction is limited to root PHP files and `inc/` so generated packages and test fixtures cannot add duplicate or unrelated messages. WP-CLI's `*.php` include also matches nested paths, so the extraction script explicitly excludes every root directory except `inc/`.

## Release

Pushing a `v` tag publishes the plugin to wordpress.org. The release workflow (`.github/workflows/release.yml`) runs `npm run build`, `npm test` and `npm run lint`, checks that the tag matches the plugin version, and runs `bin/deploy-plugin.sh`, which commits the package to the plugin's SVN repository as `trunk` and `tags/<version>`.

1. In a pull request, set the new version in the `Version` header and `PT_TABS_VERSION` in `tabs-widget-for-page-builder.php` and in `Stable tag` in `readme.txt`, add a changelog entry to `readme.txt`, and run `npm run build` to regenerate `readme.md`, the POT, and the compiled assets. The workflow runs on pull requests too, up to the package checks, tests and lint.
2. Test the package from `npm run build` on a WordPress site.
3. After the merge, tag master and push the tag:

   ```bash
   git tag -a v1.2.5 -m "Release v1.2.5"
   git push origin v1.2.5
   ```

4. Watch the workflow run, then confirm that the [plugin page](https://wordpress.org/plugins/tabs-widget-for-page-builder/) shows the new version. It can take a few minutes.

The workflow signs in to SVN as `proteusthemes` with the `SVN_PASSWORD` repository secret. wordpress.org rejects the account password there; it needs the separate SVN password generated in the wordpress.org profile. To replace the secret, pipe the new password to `gh secret set SVN_PASSWORD`.
