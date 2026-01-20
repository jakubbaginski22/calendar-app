const path = require('path');

// Ta linijka wyświetli się w terminalu, jeśli Webpack załaduje ten plik
console.log('>>> ŁADUJĘ PLIK KONFIGURACYJNY WEBPACKA <<<');

module.exports = {
  mode: 'development',
  entry: './src/index.js',
  output: {
    filename: 'main.js',
    path: path.resolve(__dirname, 'dist'),
  },
  module: {
    rules: [
      {
        test: /\.scss$/,
        use: [
          'style-loader', // Wstrzykuje style do DOM
          'css-loader',   // Zamienia CSS na JS
          'sass-loader'   // Kompiluje Sass na CSS
        ],
      },
    ],
  },
};