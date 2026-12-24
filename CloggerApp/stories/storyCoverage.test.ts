import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import storiesToDo from './storiesToDo.json'

// Every screen is in Storybook, and so is tested: each story renders in Chromium with accessibility checks.
// A screen's stories are at the same path under stories/ as the screen is under app/ (files in app/ are all routes, so
// stories can't go there). Layouts (_layout.tsx) only set up navigators and are left out.
// storiesToDo.json lists the screens that were here before Storybook and have no stories yet. A new screen needs
// stories straight away, and a screen leaves the list in the change that gives it stories.
const appFolder = path.join(import.meta.dirname, '..', 'app')
const storiesFolder = import.meta.dirname

const screenFiles = (folder: string): string[] => readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
  const fullPath = path.join(folder, entry.name)

  if (entry.isDirectory()) {
    return screenFiles(fullPath)
  }

  return entry.name.endsWith('.tsx') && entry.name !== '_layout.tsx' ? [fullPath] : []
})

const missingStories = (): string[] => screenFiles(appFolder)
  .map((file) => path.relative(appFolder, file))
  .filter((file) => !existsSync(path.join(storiesFolder, file.replace(/\.tsx$/, '.stories.tsx'))))
  .map((file) => file.split(path.sep).join('/'))
  .sort()

describe('stories', () => {
  it('cover every screen not on the to-do list', () => {
    const notListed = missingStories().filter((file) => !storiesToDo.includes(file))

    expect(notListed, `Screens in app/ with no stories at the same path in stories/ (<screen>.stories.tsx):\n${notListed.join('\n')}`).toEqual([])
  })

  it('leave no finished screen on the to-do list', () => {
    const missing = missingStories()
    const finished = storiesToDo.filter((file) => !missing.includes(file))

    expect(finished, `These have stories now, so take them off stories/storiesToDo.json:\n${finished.join('\n')}`).toEqual([])
  })
})
