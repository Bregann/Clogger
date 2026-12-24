import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { router } from '../../.storybook/mocks/expoRouter'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import CollectionsScreen from '@/app/(tabs)/collections'

const meta = {
  title: 'Screens/Collections',
  component: CollectionsScreen,
  parameters: {
    api: {
      'GET /api/collections/GetCollections': {
        collections: [
          { id: 1, collectionName: 'Vinyl', collectionDescription: 'Records, mostly 70s', collectionItemCount: 38 },
          { id: 2, collectionName: 'Pin badges', collectionDescription: 'From gigs and festivals', collectionItemCount: 3 },
          { id: 3, collectionName: 'Postcards', collectionDescription: 'Sent and found', collectionItemCount: 12 },
        ],
      },
    },
  },
} satisfies Meta<typeof CollectionsScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Loaded: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText('Vinyl')).toBeVisible()

    // Part of a name, in any case, filters the list
    await userEvent.type(canvas.getByPlaceholderText('Filter Collections'), 'pIN')
    await expect(canvas.getByText('Pin badges')).toBeVisible()
    await expect(canvas.queryByText('Vinyl')).toBeNull()
    await expect(canvas.queryByText('Postcards')).toBeNull()

    await userEvent.click(canvas.getByText('Pin badges'))
    await expect(router.push).toHaveBeenCalledWith({ pathname: '/Collections/CollectionItemList/[id]', params: { id: 2 } })
  },
}

export const Empty: Story = {
  parameters: { api: { 'GET /api/collections/GetCollections': { collections: [] } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Add New Collection'))
    await expect(router.push).toHaveBeenCalledWith('/(tabs)/Collections/AddCollection')
  },
}

export const Loading: Story = {
  parameters: { api: { 'GET /api/collections/GetCollections': apiLoading } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Loading collections...')).toBeVisible()
  },
}

export const Error: Story = {
  parameters: { api: { 'GET /api/collections/GetCollections': apiError(500, 'Server down') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('An error occurred while fetching collections')).toBeVisible()
  },
}
