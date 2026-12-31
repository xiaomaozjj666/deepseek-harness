import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { load } from 'js-yaml'
import { expect, it } from 'vitest'

const root = resolve(import.meta.dirname, '..')

interface WorkspaceSecurityConfig {
  overrides: Record<string, string>
  patchedDependencies?: Record<string, string>
}

/** Production dependencies named by the 2026 audit must stay on their patched lines. */
it('keeps the archive parser and production overrides on patched releases', () => {
  const workspace = load(readFileSync(resolve(root, 'pnpm-workspace.yaml'), 'utf8')) as WorkspaceSecurityConfig
  const rootManifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
    devDependencies: Record<string, string>
  }
  const generatorManifest = JSON.parse(readFileSync(resolve(root, 'apps/plugin-market-generator/package.json'), 'utf8')) as {
    dependencies: Record<string, string>
  }
  // apps/cli and apps/web pin ws exactly; the workspace override cannot move an exact pin.
  const pinnedWs = ['apps/cli', 'apps/web'].map((app) => {
    const manifest = JSON.parse(readFileSync(resolve(root, app, 'package.json'), 'utf8')) as {
      devDependencies: Record<string, string>
    }
    return manifest.devDependencies.ws
  })
  const dependabot = readFileSync(resolve(root, '.github/dependabot.yml'), 'utf8')

  expect(rootManifest.devDependencies.tar).toBe('^8.2.3')
  expect(rootManifest.devDependencies.vite).toBe('8.2.6')
  expect(rootManifest.devDependencies.papaparse).toBe('5.7.1')
  expect(generatorManifest.dependencies.tar).toBe('^8.2.3')
  expect(pinnedWs).toEqual(['8.23.4', '8.23.4'])
  expect(workspace.overrides.tar).toBeUndefined()
  expect(workspace.overrides).toMatchObject({
    'cross-spawn': '7.1.2',
    '@earendil-works/pi-coding-agent>minimatch': '11.0.25',
    '@earendil-works/pi-coding-agent>semver': '7.8.6',
    'exceljs>unzipper': '0.12.5',
    '@lexical/headless>happy-dom': '21.0.4',
    'vitepress>vite': '6.4.6',
    'app-builder-lib>semver': '7.8.6',
    'electron-updater>semver': '7.8.6',
    'es-toolkit': '1.54.0',
    'http-cache-semantics': '4.3.0',
    'tiny-async-pool>semver': '5.7.3',
    '@electron/get@3.1.0>semver': '6.3.2',
    hono: '4.13.28',
    'node-forge': '1.5.0',
    ws: '8.23.4',
    'js-yaml': '4.3.3',
    '@deepseek-ai/libreoffice-kit>fflate': '0.8.4',
  })
  expect(workspace.overrides.fflate).toBeUndefined()
  expect(workspace.patchedDependencies).toMatchObject({
    '@deepseek-ai/libreoffice-kit@0.1.5': 'patches/@deepseek-ai__libreoffice-kit@0.1.5.patch',
  })
  expect(dependabot).not.toContain('dependency-name: "tar"')
  const lockfile = readFileSync(resolve(root, 'pnpm-lock.yaml'), 'utf8')
  expect(lockfile).toContain('fflate@0.8.4:')
  expect(lockfile).not.toContain('fflate@0.8.2:')
  expect(lockfile).toContain('tar@8.2.3:')
  expect(lockfile).not.toContain('tar@8.1.8:')
  expect(lockfile).toContain('minimatch@11.0.25:')
  expect(lockfile).not.toContain('minimatch@11.0.12:')
  expect(lockfile).toContain('node-forge@1.5.0:')
  expect(lockfile).not.toContain('node-forge@1.4.4:')
  expect(lockfile).toContain('ws@8.23.4:')
  expect(lockfile).not.toContain('ws@8.23.0:')
  expect(lockfile).toContain('js-yaml@4.3.3:')
  expect(lockfile).not.toContain('js-yaml@4.3.2:')
  expect(lockfile).not.toContain('unzipper@0.10.14:')
  expect(lockfile).not.toContain('happy-dom@20.14.6:')
  expect(lockfile).toContain('vite@8.2.6:')
  expect(lockfile).toContain('vite@6.4.6:')
  expect(lockfile).not.toContain('vite@8.2.4:')
  expect(lockfile).not.toContain('vite@5.4.21:')
  expect(lockfile).toContain('papaparse@5.7.1:')
  expect(lockfile).not.toContain('papaparse@5.5.3:')
  expect(lockfile).not.toContain('papaparse@5.7.0:')
  expect(lockfile).toContain('es-toolkit@1.54.0:')
  expect(lockfile).not.toContain('es-toolkit@1.49.0:')
  expect(lockfile).toContain('http-cache-semantics@4.3.0:')
  expect(lockfile).not.toContain('http-cache-semantics@4.2.0:')
  expect(lockfile).toContain('hono@4.13.28:')
  expect(lockfile).not.toContain('hono@4.13.16:')
  expect(lockfile).toContain('semver@5.7.3:')
  expect(lockfile).toContain('semver@6.3.2:')
  expect(lockfile).toContain('semver@7.8.6:')
  expect(lockfile).not.toContain('semver@5.7.2:')
  expect(lockfile).not.toContain('semver@6.3.1:')
  expect(lockfile).not.toContain('semver@7.7.4:')
  expect(lockfile).not.toContain('semver@7.8.5:')
  for (const workflow of ['.github/workflows/ci-python.yml', '.github/workflows/build-exe-for-python-sdk.yml', '.gitlab-ci.yml']) {
    const content = readFileSync(resolve(root, workflow), 'utf8')
    expect(content).not.toContain('uv==0.11.23')
    expect(content).toContain('uv==0.13.15')
  }
})
