const webpack = require('webpack');
module.exports = function (config) {
    config.set({
        frameworks: ['jasmine', 'webpack'],
        files: ['src/tests/*.spec.jsx'],
        preprocessors: { 'src/tests/*.spec.jsx': ['webpack'] },
        webpack: {
            mode: 'development',
            plugins: [new webpack.DefinePlugin({ 'import.meta.env.VITE_API_URL': JSON.stringify('http://localhost:8080/api/v1') })],
            devtool: 'inline-source-map',
            resolve: { extensions: ['.js', '.jsx'] },
            module: { rules: [{ test: /\.jsx?$/, exclude: /node_modules/, use: { loader: 'babel-loader', options: { presets: [['@babel/preset-react', { runtime: 'automatic' }]], plugins: [['istanbul', { exclude: ['**/tests/**'] }]] } } }] }
        },
        reporters: ['progress', 'coverage'],
        coverageReporter: { dir: 'coverage', reporters: [{ type: 'html' }, { type: 'text-summary' }, { type: 'lcovonly' }] },
        browsers: ['ChromeHeadless'],
        singleRun: true
    });
};
