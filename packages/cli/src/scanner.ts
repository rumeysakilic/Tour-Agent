import { readdir, readFile, stat } from 'fs/promises';
import { join } from 'path';

interface MarkerFound {
  tourId: string;
  context: string | null;
  file: string;
}

export async function scanDirectory(dir: string): Promise<MarkerFound[]> {
  const elementsFound: MarkerFound[] = [];
  const files = await readdir(dir);

  for (const file of files) {
    if (file === 'node_modules' || file === 'dist' || file.startsWith('.')) continue;

    const fullPath = join(dir, file);
    const fileStat = await stat(fullPath);

    if (fileStat.isDirectory()) {
      elementsFound.push(...(await scanDirectory(fullPath)));
    } else if (fileStat.isFile() && /\.(tsx|ts|jsx|js|html|vue|svelte)$/.test(file)) {
      const content = await readFile(fullPath, 'utf8');
      
      // Primitive parsing strategy for codebase scanner
      const idRegex = /data-tour-id=["']([^"']+)["']/g;
      
      let match;
      while ((match = idRegex.exec(content)) !== null) {
        const id = match[1];
        
        // Attempt to extract neighboring context
        const vicinity = content.substring(Math.max(0, match.index - 80), match.index + 150);
        const contextMatch = vicinity.match(/data-tour-context=["']([^"']+)["']/);
        
        elementsFound.push({
          tourId: id,
          context: contextMatch ? contextMatch[1] : null,
          file: fullPath
        });
      }
    }
  }

  return elementsFound;
}
