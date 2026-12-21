# Fieldwork
These two static studies share their interaction code and CSS. Next rewrites /infi and /constellation to HTML files under public/fieldwork. Keep the script, templates and assets on the same origin.

Rebuild from the repository root using the Three.js release used for the original study. The checked-in ES module is ready to serve.

    npm install --prefix /tmp/field-build three@0.180.0 esbuild@0.28.2
    cp -R studies/fieldwork /tmp/field-build/src
    /tmp/field-build/node_modules/.bin/esbuild /tmp/field-build/src/main.js --bundle --format=esm --minify --outfile=public/fieldwork/app.js

To regenerate the point cloud, run python studies/fieldwork/atlas.py with the path to mni_icbm152_gm_tal_nlin_sym_09a_converted.nii.gz from Nilearn 0.14.1. Requires numpy, scipy and nibabel. Credits and licenses are in public/fieldwork/licenses.txt.

Check both routes at mobile and desktop widths. Scrub and add a note, export the session log, then run the robot demo, replay it and try a manual miss, alignment, grasp and placement.
