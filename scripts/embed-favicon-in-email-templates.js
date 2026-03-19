import fs from 'fs';
import path from 'path';

const logoPath = path.join(__dirname, '..', 'public', 'logo-Legal Form.png');
if (!fs.existsSync(logoPath)) {
  console.error('logo-Legal Form.png not found at', logoPath);
  process.exit(1);
}

const logoBuffer = fs.readFileSync(logoPath);
const logoBase64 = logoBuffer.toString('base64');
const logoDataUri = `data:image/png;base64,${logoBase64}`;

const templatesDir = path.join(__dirname, '..', 'docs', 'email-templates');
if (!fs.existsSync(templatesDir)) {
  console.error('Directory not found:', templatesDir);
  process.exit(1);
}

const files = fs.readdirSync(templatesDir).filter((f) => f.endsWith('.html'));
if (!files.length) {
  console.warn('No HTML files found in', templatesDir);
}

files.forEach((fileName) => {
  const filePath = path.join(templatesDir, fileName);
  let content = fs.readFileSync(filePath, 'utf8');

  // ensure lang on HTML tag
  content = content.replace(/<html(\s[^>]*)?>/i, '<html lang="fr">');

  // ensure head section (if absent, insert after <html lang="fr">)
  if (!/\<head\>/i.test(content)) {
    const headBlock = `<head>\n` +
      `  <meta charset="UTF-8">\n` +
      `  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n` +
      `  <title>${fileName.replace(/\..*$/, '')}</title>\n` +
      `  <link rel="icon" href="${logoDataUri}">\n` +
      `  <style>\n` +
      `    /* fallback minimal styles pour email templates */\n` +
      `    body { margin: 0; padding: 0; background-color: #f0f4f8; font-family: Arial, sans-serif; }\n` +
      `    table { border-collapse: collapse; width: 100%; }\n` +
      `    a { color: #007C7A; text-decoration: none; }\n` +
      `  </style>\n` +
      `</head>\n`;
    const afterHtml = content.replace(/<html[^>]*>/i, '$&\n' + headBlock);
    if (afterHtml !== content) {
      content = afterHtml;
    }
  }

  // remove inline style attributes (pour éviter les warnings no-inline-styles)
  content = content.replace(/\sstyle="[^"]*"/gi, '');

  // add html title if missing in head
  if (!/<title>.*<\/title>/i.test(content)) {
    content = content.replace(/<head>([\s\S]*?)</i, (match, m1) => {
      return `<head>${m1}  <title>${fileName.replace(/\..*$/, '')}</title>\n<`;
    });
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Updated', fileName);
});

console.log('Logo (base64) data URI injected into', files.length, 'file(s).');
