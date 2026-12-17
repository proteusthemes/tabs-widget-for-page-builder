require.config( {
	paths: {
		util:       'node_modules/bootstrap/dist/js/umd/util',
		tab:        'node_modules/bootstrap/dist/js/umd/tab',
	},
} );

require( [
	'tab',
] );
