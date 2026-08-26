const path = require('path');
const gulp = require('gulp');
const concat = require('gulp-concat');

const prismScripts = [
  'prismjs/components/prism-core',
  'prismjs/components/prism-markup',
  'prismjs/components/prism-clike',
  'prismjs/components/prism-c',
  'prismjs/components/prism-javascript',
  'prismjs/components/prism-css',
  'prismjs/components/prism-ruby',
  'prismjs/components/prism-cpp',
].map(require.resolve);

const prismComponentsDir = path.dirname(require.resolve('prismjs/components/prism-core'));

// Every other language grammar goes to a separate file that the app loads
// lazily, off the boot critical path (prism-core must not be re-run there).
const prismExtraScripts = [
  path.join(prismComponentsDir, 'prism-!(*.min).js'),
  `!${path.join(prismComponentsDir, 'prism-core.js')}`,
];

gulp.task('build-prism-base', () => gulp.src(prismScripts)
  .pipe(concat('prism.js'))
  .pipe(gulp.dest(path.dirname(require.resolve('prismjs')))));

gulp.task('build-prism-extra', () => gulp.src(prismExtraScripts)
  .pipe(concat('prism-extra.js'))
  .pipe(gulp.dest(path.dirname(require.resolve('prismjs')))));

gulp.task('build-prism', gulp.parallel('build-prism-base', 'build-prism-extra'));
