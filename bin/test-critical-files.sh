#!/bin/bash -ex
#
# Exit codes:
# - 0: OK
# - 1: file missing
# - 2: folder missing

function testRequiredFiles {
	parentFolder="${1:-./}"
	requiredFiles=(
		tabs-widget-for-page-builder.php
		readme.txt
		LICENSE.txt
		assets/admin/css/admin.css
		assets/admin/js/admin.js
		assets/css/style.min.css
		assets/js/main.min.js
		bower_components/mustache.js/mustache.min.js
		bower_components/bootstrap/dist/js/umd/util.js
		bower_components/bootstrap/dist/js/umd/tab.js
		inc/class-tabs-widget.php
		languages/tabs-widget-for-page-builder.pot
	)
	requiredFolders=(
		assets/admin
		assets/css
		assets/js
		inc
		languages
	)

	# loop for files
	for file in "${requiredFiles[@]}"
	do
		filePath="$parentFolder/$file"
		if [[ ! -f $filePath ]]; then
			echo "File $filePath does not exist!"
			exit 1
		fi
	done

	# loop for directories
	for folder in "${requiredFolders[@]}"
	do
		folderPath="$parentFolder/$folder"
		if [[ ! -d $folderPath ]]; then
			echo "Directory $folderPath does not exist!"
			exit 2
		fi
	done
}

# call and unset
testRequiredFiles "$@"
unset testRequiredFiles
