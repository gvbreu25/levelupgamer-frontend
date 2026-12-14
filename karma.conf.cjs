const webpack = require('webpack');
module.exports = function (config) {
  config.set({
    frameworks: ['jasmine', 'webpack'],
    files: [
      'src/tests/*.spec.jsx',
      { pattern: 'public/images/*.svg', included: false, served: true },
      { pattern: 'public/*.webm', included: false, served: true, nocache: true },
    ],
    proxies: { '/images/': '/base/public/images/', '/recorrido.webm': '/base/public/recorrido.webm' },
    preprocessors: { 'src/tests/*.spec.jsx': ['webpack'] },
    webpack: {
      mode: 'development',
      plugins: [
        new webpack.DefinePlugin({
          'import.meta.env.VITE_API_URL': JSON.stringify('http://localhost:8080/api/v1'),
        }),
      ],
      devtool: 'inline-source-map',
      resolve: { extensions: ['.js', '.jsx'] },
      module: {
        rules: [
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              options: {
                presets: [['@babel/preset-react', { runtime: 'automatic' }]],
                plugins: [['istanbul', { exclude: ['**/tests/**'] }]],
              },
            },
          },
        ],
      },
    },
    reporters: ['progress', 'coverage'],
    coverageReporter: {
      dir: 'coverage',
      reporters: [
        { type: 'html' },
        { type: 'text-summary' },
        { type: 'lcovonly' },
        { type: 'json' },
        { type: 'text' },
      ],
    },
    browsers: ['ChromeHeadless'],
    singleRun: true,
  });
};
