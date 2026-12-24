import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { router } from '../../.storybook/mocks/expoRouter'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import HomeScreen from '@/app/(tabs)/home'

const stats = { userFirstName: 'Sam', totalCollections: 2, totalItems: 41 }

const collections = {
  collections: [
    { id: 1, collectionName: 'Vinyl', collectionDescription: 'Records, mostly 70s', collectionItemCount: 38 },
    { id: 2, collectionName: 'Pin badges', collectionDescription: 'From gigs and festivals', collectionItemCount: 3 },
  ],
}

const meta = {
  title: 'Screens/Home',
  component: HomeScreen,
  parameters: {
    api: {
      'GET /api/home/GetUserHeaderStats': stats,
      'GET /api/collections/GetCollections': collections,
    },
  },
} satisfies Meta<typeof HomeScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Loaded: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText('Welcome back, Sam')).toBeVisible()
    await expect(canvas.getByText('41')).toBeVisible()
    await expect(apiCalls).toHaveBeenCalledWith('GET', '/api/collections/GetCollections', undefined)

    await userEvent.click(await canvas.findByText('Pin badges'))
    await expect(router.push).toHaveBeenCalledWith({ pathname: '/Collections/CollectionItemList/[id]', params: { id: 2 } })

    await userEvent.click(canvas.getByText('Add Collection'))
    await expect(router.push).toHaveBeenCalledWith('/(tabs)/Collections/AddCollection')
  },
}

export const NoCollections: Story = {
  parameters: {
    api: {
      'GET /api/home/GetUserHeaderStats': { ...stats, totalCollections: 0, totalItems: 0 },
      'GET /api/collections/GetCollections': { collections: [] },
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Welcome back, Sam')).toBeVisible()
    await expect(canvas.getAllByText('0')).toHaveLength(2)
  },
}

export const Loading: Story = {
  parameters: {
    api: { 'GET /api/home/GetUserHeaderStats': apiLoading, 'GET /api/collections/GetCollections': apiLoading },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Welcome back, Clogger User')).toBeVisible()
    await expect(canvas.getByText('Loading collections...')).toBeVisible()
  },
}

export const Error: Story = {
  parameters: {
    api: {
      'GET /api/home/GetUserHeaderStats': apiError(500, 'Server down'),
      'GET /api/collections/GetCollections': apiError(500, 'Server down'),
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('An error occurred while fetching user stats')).toBeVisible()
    await expect(await canvas.findByText('An error occurred while fetching collections')).toBeVisible()
  },
}
