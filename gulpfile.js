const gulp = require('gulp');
const sass = require('gulp-sass')(require('sass'));

function buildStyles() {
    return gulp.src('./src/base/scss/style.scss')
        .pipe(sass({ outputStyle: 'expanded' }).on('error', sass.logError))
        .pipe(gulp.dest('./css'));
}

function watch() {
    gulp.watch('./src/**/*.scss', buildStyles);
}

exports.build = buildStyles;
exports.watch = watch;
exports.default = gulp.series(buildStyles, watch);
