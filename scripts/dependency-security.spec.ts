import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { load } from 'js-yaml'
import { expect, it } from 'vitest'

const root = resolve(import.meta.dirname, '..')

interface WorkspaceSecurityConfig {
  overrides: Record<string, string>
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
  const dependabot = readFileSync(resolve(root, '.github/dependabot.yml'), 'utf8')

  expect(rootManifest.devDependencies.tar).toBe('^8.1.8')
  expect(generatorManifest.dependencies.tar).toBe('^8.1.8')
  expect(workspace.overrides.tar).toBeUndefined()
  expect(workspace.overrides).toMatchObject({
    'cross-spawn': '7.1.2',
    '@earendil-works/pi-coding-agent>minimatch': '11.0.12',
    'exceljs>unzipper': '0.12.5',
    '@lexical/headless>happy-dom': '21.0.4',
  })
  expect(workspace.overrides.fflate).toBeUndefined()
  expect(dependabot).not.toContain('dependency-name: "tar"')
  const lockfile = readFileSync(resolve(root, 'pnpm-lock.yaml'), 'utf8')
  expect(lockfile).toContain('tar@8.1.8:')
  expect(lockfile).not.toContain('unzipper@0.10.14:')
  expect(lockfile).not.toContain('happy-dom@20.14.6:')
  for (const workflow of ['.github/workflows/ci-python.yml', '.github/workflows/build-exe-for-python-sdk.yml', '.gitlab-ci.yml']) {
    const content = readFileSync(resolve(root, workflow), 'utf8')
    expect(content).not.toContain('uv==0.11.23')
    expect(content).toContain('uv==0.13.15')
  }
})
