const fs = require('fs');
const path = require('path');
function updateFiles(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            updateFiles(fullPath);
        } else if (fullPath.endsWith('.html') && file !== 'index.html') {
            let content = fs.readFileSync(fullPath, 'utf8');
            if (!content.includes('/js/i18n.js')) {
                content = content.replace('</body>', '    <script src="/js/i18n.js"></script>\n    <script src="/js/chatbot.js"></script>\n</body>');
                fs.writeFileSync(fullPath, content);
                console.log('Updated ' + fullPath);
            }
        }
    }
}
updateFiles(path.join(__dirname, 'public'));
console.log('All HTML files updated with i18n and chatbot scripts.');
