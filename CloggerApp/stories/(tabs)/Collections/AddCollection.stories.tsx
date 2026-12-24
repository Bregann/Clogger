import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { apiCalls } from '../../../.storybook/mocks/apiClient'
import { router } from '../../../.storybook/mocks/expoRouter'
import { apiError, apiLoading } from '../../../.storybook/storyApi'
import AddCollectionScreen from '@/app/(tabs)/Collections/AddCollection'

const meta = {
  title: 'Screens/Collections/Add Collection',
  component: AddCollectionScreen,
  parameters: { api: { 'POST /api/collections/AddNewCollection': 7 } },
} satisfies Meta<typeof AddCollectionScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Add Collection' })).toBeDisabled()
  },
}

export const AddsACollection: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Collection Name'), 'Vinyl')
    await userEvent.type(canvas.getByLabelText('Collection Description'), 'Records, mostly 70s')

    // A new property stays blank until it's named, and the collection can't be added until then
    await userEvent.click(canvas.getByRole('button', { name: 'Add property' }))
    await expect(canvas.getByRole('button', { name: 'Add Collection' })).toBeDisabled()
    await userEvent.type(canvas.getByLabelText('Property 1'), 'Artist')

    await userEvent.click(canvas.getByRole('button', { name: 'Add Collection' }))
    await expect(apiCalls).toHaveBeenCalledWith('POST', '/api/collections/AddNewCollection', {
      collectionName: 'Vinyl',
      collectionDescription: 'Records, mostly 70s',
      customFieldNames: ['Artist'],
    })
    await expect(router.replace).toHaveBeenCalledWith({ pathname: '/(tabs)/Collections/CollectionItemList/[id]', params: { id: 7 } })
  },
}

export const NameTaken: Story = {
  parameters: { api: { 'POST /api/collections/AddNewCollection': apiError(409, 'Conflict') } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Collection Name'), 'Vinyl')
    await userEvent.type(canvas.getByLabelText('Collection Description'), 'More records')
    await userEvent.click(canvas.getByRole('button', { name: 'Add Collection' }))

    await expect(await canvas.findByText('This collection name already exists')).toBeVisible()
    await expect(router.replace).not.toHaveBeenCalled()
  },
}

export const Saving: Story = {
  parameters: { api: { 'POST /api/collections/AddNewCollection': apiLoading } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Collection Name'), 'Vinyl')
    await userEvent.type(canvas.getByLabelText('Collection Description'), 'Records, mostly 70s')
    await userEvent.click(canvas.getByRole('button', { name: 'Add Collection' }))

    // Disabled while the request is out, so it can't be sent twice
    await expect(canvas.getByRole('button', { name: 'Add Collection' })).toBeDisabled()
  },
}
