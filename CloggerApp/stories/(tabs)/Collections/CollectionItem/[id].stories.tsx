import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { router } from '../../../../.storybook/mocks/expoRouter'
import { apiError, apiLoading } from '../../../../.storybook/storyApi'
import CollectionItemScreen from '@/app/(tabs)/Collections/CollectionItem/[id]'

const item = {
  id: 12,
  itemName: 'Aja',
  itemDescription: 'Steely Dan, a bit scratched',
  imageUrl: null,
  dateAdded: '12/03/2025',
  lastUpdated: '01/11/2026',
  customFields: [
    { fieldName: 'Artist', fieldValue: 'Steely Dan' },
    { fieldName: 'Year', fieldValue: '1977' },
    { fieldName: 'Condition', fieldValue: 'VG+' },
  ],
}

const meta = {
  title: 'Screens/Collections/Collection Item',
  component: CollectionItemScreen,
  parameters: { route: { id: '12' }, api: { 'GET /api/items/GetItem/12': item } },
} satisfies Meta<typeof CollectionItemScreen>

export default meta
type Story = StoryObj<typeof meta>

export const WithCustomFields: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText('Aja')).toBeVisible()
    await expect(canvas.getByText('Condition')).toBeVisible()
    await expect(canvas.getByText('VG+')).toBeVisible()

    await userEvent.click(canvas.getByText('Edit Item'))
    await expect(router.push).toHaveBeenCalledWith({ pathname: '/(tabs)/Collections/EditItem/[id]', params: { id: '12' } })
  },
}

// An item's picture, here a small inline image so nothing is fetched
export const WithPicture: Story = {
  parameters: {
    api: {
      'GET /api/items/GetItem/12': {
        ...item,
        imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="100"%3E%3Crect width="80" height="100" fill="%2301b6af"/%3E%3C/svg%3E',
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('img', { name: 'Picture of Aja' })).toBeInTheDocument()
  },
}

export const NoCustomFields: Story = {
  parameters: { api: { 'GET /api/items/GetItem/12': { ...item, customFields: [] } } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Item Details')).toBeVisible()
    await expect(canvas.queryByText('Artist')).toBeNull()
  },
}

export const Loading: Story = {
  parameters: { api: { 'GET /api/items/GetItem/12': apiLoading } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Loading item...')).toBeVisible()
  },
}

export const Error: Story = {
  parameters: { api: { 'GET /api/items/GetItem/12': apiError(500, 'Server down') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('An error occurred while fetching item')).toBeVisible()
  },
}
