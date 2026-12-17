import requirejs from 'requirejs';
import { copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

copyFileSync(`${root}node_modules/mustache/mustache.min.js`, `${root}assets/admin/js/mustache.min.js`);

requirejs.optimize({
	baseUrl: root,
	mainConfigFile: `${root}assets/js/main.js`,
	optimize: 'uglify',
	preserveLicenseComments: false,
	useStrict: true,
	wrap: true,
	name: 'node_modules/almond/almond',
	include: 'assets/js/main',
	out: `${root}assets/js/main.min.js`,
}, (output) => {
	console.log(output);
}, (error) => {
	console.error(error);
	process.exit(1);
});
