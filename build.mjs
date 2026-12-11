import fs from 'node:fs';
import path from 'node:path';

const postsDir = path.join(process.cwd(), 'content', 'posts');
const output = path.join(process.cwd(), 'blog-index.json');

function parseFrontmatter(source) {
  const match = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const found = line.match(/^([^:]+):\s*(.*)$/);
    if (found) fields[found[1].trim()] = found[2].trim().replace(/^['"]|['"]$/g, '');
  }
  return {
    title: fields.title || '',
    date: fields.date || '',
    category: fields.category || '',
    cover: (fields.cover || '').replace(/^\/+/, ''),
    excerpt: fields.excerpt || '',
    body: match[2] || ''
  };
}

let posts = [];
if (fs.existsSync(postsDir)) {
  posts = fs.readdirSync(postsDir)
    .filter(name => name.toLowerCase().endsWith('.md'))
    .map(name => parseFrontmatter(fs.readFileSync(path.join(postsDir, name), 'utf8')))
    .filter(post => post && post.title);
}
posts.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
fs.writeFileSync(output, JSON.stringify(posts, null, 2));
console.log(`Generated blog-index.json with ${posts.length} post(s).`);
