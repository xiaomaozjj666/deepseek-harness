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
    fflate: '0.8.4',
    'cross-spawn': '7.1.2',
    '@earendil-works/pi-coding-agent>minimatch': '11.0.12',
  })
  expect(dependabot).not.toContain('dependency-name: "tar"')
  expect(readFileSync(resolve(root, 'pnpm-lock.yaml'), 'utf8')).toContain('tar@8.1.8:')
})
