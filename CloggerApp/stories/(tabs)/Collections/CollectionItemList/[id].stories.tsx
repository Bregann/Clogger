import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { apiCalls } from '../../../../.storybook/mocks/apiClient'
import { router } from '../../../../.storybook/mocks/expoRouter'
import { apiError, apiLoading } from '../../../../.storybook/storyApi'
import CollectionItemListScreen from '@/app/(tabs)/Collections/CollectionItemList/[id]'

const meta = {
  title: 'Screens/Collections/Collection Item List',
  component: CollectionItemListScreen,
  parameters: {
    route: { id: '1' },
    api: {
      'GET /api/collections/GetCollectionItems/1': {
        id: 1,
        collectionName: 'Vinyl',
        collectionDescription: 'Records, mostly 70s',
        collectionItems: [
          { id: 10, itemName: 'Rumours', itemDescription: 'Fleetwood Mac, first pressing' },
          { id: 11, itemName: 'Blue', itemDescription: 'Joni Mitchell' },
          { id: 12, itemName: 'Aja', itemDescription: 'Steely Dan, a bit scratched' },
        ],
      },
    },
  },
} satisfies Meta<typeof CollectionItemListScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Loaded: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText('Vinyl')).toBeVisible()
    await expect(apiCalls).toHaveBeenCalledWith('GET', '/api/collections/GetCollectionItems/1', undefined)

    // Filters on part of the name or the description
    await userEvent.type(canvas.getByPlaceholderText('Filter items'), 'steely')
    await expect(canvas.getByText('Aja')).toBeVisible()
    await expect(canvas.queryByText('Rumours')).toBeNull()

    await userEvent.click(canvas.getByText('Aja'))
    await expect(router.navigate).toHaveBeenCalledWith({ pathname: '/Collections/CollectionItem/[id]', params: { id: 12 } })

    await userEvent.click(canvas.getByText('Add Item'))
    await expect(router.push).toHaveBeenCalledWith({ pathname: '/(tabs)/Collections/AddItem/[collectionId]', params: { collectionId: '1' } })
  },
}

export const NoItems: Story = {
  parameters: {
    api: {
      'GET /api/collections/GetCollectionItems/1': { id: 1, collectionName: 'Vinyl', collectionDescription: 'Records, mostly 70s', collectionItems: [] },
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByText('Edit Collection'))
    await expect(router.push).toHaveBeenCalledWith({ pathname: '/(tabs)/Collections/EditCollection/[id]', params: { id: '1' } })
  },
}

export const Loading: Story = {
  parameters: { api: { 'GET /api/collections/GetCollectionItems/1': apiLoading } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Loading items...')).toBeVisible()
  },
}

export const Error: Story = {
  parameters: { api: { 'GET /api/collections/GetCollectionItems/1': apiError(500, 'Server down') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('An error occurred while fetching items')).toBeVisible()
  },
}
