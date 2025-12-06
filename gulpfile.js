const gulp = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const uglify = require('gulp-uglify');
const fileinclude = require('gulp-file-include');

function buildStyles() {
    return gulp.src('./src/base/scss/style.scss')
        .pipe(sass({ outputStyle: 'expanded' }).on('error', sass.logError))
        .pipe(gulp.dest('./css'));
}

function minifyScripts() {
    return gulp.src(['./src/components/organisms/slider/slider.js', './src/base/js/index.js'])
        .pipe(uglify())
        .pipe(gulp.dest('./js'));
}

function includeHTML() {
    return gulp.src(['./src/*.html'])
        .pipe(fileinclude({
            prefix: '@@',
            basepath: '@file'
        }))
        .pipe(gulp.dest('./'));
}

function watch() {
    gulp.watch('./src/**/*.scss', buildStyles);
    gulp.watch(['./src/components/organisms/slider/slider.js', './src/base/js/index.js'], minifyScripts);
    gulp.watch('./src/**/*.html', includeHTML);
}

exports.build = buildStyles;
exports.scripts = minifyScripts;
exports.html = includeHTML;
exports.watch = watch;
exports.default = gulp.series(gulp.parallel(buildStyles, minifyScripts, includeHTML), watch);
