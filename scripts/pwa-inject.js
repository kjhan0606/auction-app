const fs = require('fs');
const path = require('path');

const htmlPath = path.join(__dirname, '..', 'dist', 'index.html');
let html = fs.readFileSync(htmlPath, 'utf-8');

const pwaTags = `
    <link rel="manifest" href="/manifest.json" />
    <link rel="apple-touch-icon" href="/pwa-icon-192.png" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="경매마스터" />`;

const swScript = `<script>if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js')})}</script>`;

// Inject PWA meta tags before </head>
html = html.replace('</head>', pwaTags + '\n  </head>');

// Inject SW registration before </body>
html = html.replace('</body>', swScript + '\n</body>');

// Fix lang
html = html.replace('lang="en"', 'lang="ko"');

fs.writeFileSync(htmlPath, html);
console.log('✅ PWA tags injected into dist/index.html');
