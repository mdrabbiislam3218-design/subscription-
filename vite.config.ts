import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import AdmZip from 'adm-zip';
import {execFileSync} from 'child_process';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function addDirToZip(zip: AdmZip, dirPath: string, zipRelBase: string): void {
  const entries = fs.readdirSync(dirPath, {withFileTypes: true});
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    const zipPath = zipRelBase ? `${zipRelBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      addDirToZip(zip, fullPath, zipPath);
    } else if (entry.isFile()) {
      zip.addLocalFile(fullPath, zipRelBase || '');
    }
  }
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds, and packages netzenbd-production.zip / .tar.gz.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = path.resolve(import.meta.dirname);
          const distDir = path.join(rootDir, 'dist');
          const srcAssets = path.join(rootDir, 'src/assets');
          const distAssets = path.join(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const htaccessSrc = path.join(rootDir, 'public/.htaccess');
          const htaccessDest = path.join(distDir, '.htaccess');
          if (fs.existsSync(htaccessSrc)) {
            fs.copyFileSync(htaccessSrc, htaccessDest);
          }
          if (fs.existsSync(distDir)) {
            const zipOut = path.join(rootDir, 'netzenbd-production.zip');
            const tarOut = path.join(rootDir, 'netzenbd-production.tar.gz');
            try {
              const zip = new AdmZip();
              addDirToZip(zip, distDir, '');
              zip.writeZip(zipOut);
              fs.chmodSync(zipOut, 0o644);
            } catch (zipErr) {
              console.warn('Could not write netzenbd-production.zip:', zipErr);
            }
            try {
              execFileSync('tar', ['-czf', tarOut, '-C', distDir, '.']);
              fs.chmodSync(tarOut, 0o644);
            } catch (tarErr) {
              console.warn('Could not write netzenbd-production.tar.gz:', tarErr);
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
