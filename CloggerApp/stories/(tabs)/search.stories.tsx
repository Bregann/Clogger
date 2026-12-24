import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { router } from '../../.storybook/mocks/expoRouter'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import SearchScreen from '@/app/(tabs)/search'

const meta = {
  title: 'Screens/Search',
  component: SearchScreen,
  parameters: {
    api: {
      'GET /api/Search/blue': {
        totalResults: 2,
        collections: [{ collectionId: 4, collectionName: 'Blue Note', collectionDescription: 'Jazz records', collectionItemCount: 9 }],
        items: [{ itemId: 11, itemName: 'Blue', itemDescription: 'Joni Mitchell', collectionName: 'Vinyl' }],
      },
    },
  },
} satisfies Meta<typeof SearchScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Results: Story = {
  play: async ({ canvas, userEvent }) => {
    // Nothing is searched for until the button is pressed
    await expect(canvas.getByRole('button', { name: 'Search' })).toBeDisabled()
    await userEvent.type(canvas.getByPlaceholderText('Search name or description'), 'blue')
    await expect(apiCalls).not.toHaveBeenCalled()

    await userEvent.click(canvas.getByRole('button', { name: 'Search' }))
    await expect(apiCalls).toHaveBeenCalledWith('GET', '/api/Search/blue', undefined)
    await expect(await canvas.findByText('Found 2 results')).toBeVisible()

    await userEvent.click(canvas.getByText('Joni Mitchell'))
    await expect(router.push).toHaveBeenCalledWith({ pathname: '/(tabs)/Collections/CollectionItem/[id]', params: { id: 11 } })
  },
}

export const NoResults: Story = {
  parameters: { api: { 'GET /api/Search/blue': { totalResults: 0, collections: [], items: [] } } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('Search name or description'), 'blue')
    await userEvent.click(canvas.getByRole('button', { name: 'Search' }))
    await expect(await canvas.findByText('Found 0 results')).toBeVisible()
  },
}

export const Searching: Story = {
  parameters: { api: { 'GET /api/Search/blue': apiLoading } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('Search name or description'), 'blue')
    await userEvent.click(canvas.getByRole('button', { name: 'Search' }))
    await expect(await canvas.findByText('Searching...')).toBeVisible()
  },
}

export const Error: Story = {
  parameters: { api: { 'GET /api/Search/blue': apiError(400, 'Bad request') } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('Search name or description'), 'blue')
    await userEvent.click(canvas.getByRole('button', { name: 'Search' }))
    await expect(await canvas.findByText('Error: An error occurred while fetching search results')).toBeVisible()
  },
}
