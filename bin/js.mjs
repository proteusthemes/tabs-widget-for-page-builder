import requirejs from 'requirejs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

requirejs.optimize({
	baseUrl: root,
	mainConfigFile: `${root}assets/js/main.js`,
	optimize: 'uglify',
	preserveLicenseComments: false,
	useStrict: true,
	wrap: true,
	name: 'bower_components/almond/almond',
	include: 'assets/js/main',
	out: `${root}assets/js/main.min.js`,
}, (output) => {
	console.log(output);
}, (error) => {
	console.error(error);
	process.exit(1);
});
