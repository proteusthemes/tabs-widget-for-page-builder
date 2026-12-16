# Development

## Setup

Build tooling needs Node.js and npm. The build is checked on Node.js 26.

```bash
npm install --legacy-peer-deps
npx bower install
```

`bin/install-deps.sh` does the same with Bower and grunt-cli installed globally, which is what the release workflow uses.

## Build

The compiled CSS and JS under `assets/` are committed, and the release ships them as they are.

- `npx grunt copy:build` copies the files that ship into `tabs-widget-for-page-builder/`, the folder to install on a test site. That includes three files from `bower_components/`, so run `npx bower install` first. From inside that folder, `../bin/test-critical-files.sh` checks that the required files are there.
- `npx grunt readme` regenerates `readme.md` from `readme.txt`. Edit `readme.txt`, not the Markdown.

The other Gruntfile tasks are not expected to run:

- `build` and `build_new_version` stop at `compass:build`, which needs the Ruby Compass gem. Run on its own, `requirejs:build` rewrites `assets/js/main.min.js` with output that differs from the committed file.
- `plugin_i18n` and `makepot` fail on PHP 8, because the bundled `grunt-wp-i18n` calls `create_function()`. `plugin_i18n` runs `addtextdomain` before it fails.

`plugin_i18n` and `addtextdomain` rewrite the text domain in every PHP file in the plugin root and `inc/`. Review the diff before committing after running either.

## Release

Pushing a `v` tag publishes the plugin to wordpress.org. The release workflow (`.github/workflows/release.yml`) packages the committed files, checks that the tag matches the plugin version, and runs `bin/deploy-plugin.sh`, which commits the package to the plugin's SVN repository as `trunk` and `tags/<version>`. It does not rebuild the CSS or JS.

1. In a pull request, set the new version in the `Version` header and `PT_TABS_VERSION` in `tabs-widget-for-page-builder.php` and in `Stable tag` in `readme.txt`, add a changelog entry to `readme.txt`, and regenerate `readme.md`. The workflow runs on pull requests too, up to the package check.
2. Test the package from `npx grunt copy:build` on a WordPress site.
3. After the merge, tag master and push the tag:

   ```bash
   git tag -a v1.2.5 -m "Release v1.2.5"
   git push origin v1.2.5
   ```

4. Watch the workflow run, then confirm that the [plugin page](https://wordpress.org/plugins/tabs-widget-for-page-builder/) shows the new version. It can take a few minutes.

The workflow signs in to SVN as `proteusthemes` with the `SVN_PASSWORD` repository secret. wordpress.org rejects the account password there; it needs the separate SVN password generated in the wordpress.org profile. To replace the secret, pipe the new password to `gh secret set SVN_PASSWORD`.
