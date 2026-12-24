import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { attemptLogin } from '../.storybook/mocks/authContext'
import { router } from '../.storybook/mocks/expoRouter'
import LoginScreen from '@/app/index'

const meta = {
  title: 'Screens/Login',
  component: LoginScreen,
} satisfies Meta<typeof LoginScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Login' })).toBeDisabled()

    await userEvent.click(canvas.getByRole('button', { name: 'Register' }))
    await expect(router.push).toHaveBeenCalledWith('/register')
  },
}

export const LogsIn: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Username'), 'sam')
    await userEvent.type(canvas.getByLabelText('Password'), 'Hunter22')
    await userEvent.click(canvas.getByRole('button', { name: 'Login' }))

    await expect(attemptLogin).toHaveBeenCalledWith('sam', 'Hunter22')
  },
}

export const WrongPassword: Story = {
  beforeEach: () => {
    attemptLogin.mockResolvedValue(false)
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Username'), 'sam')
    await userEvent.type(canvas.getByLabelText('Password'), 'wrong')
    await userEvent.click(canvas.getByRole('button', { name: 'Login' }))

    await expect(await canvas.findByText('Invalid username or password')).toBeVisible()
    // Until the details change
    await expect(canvas.getByRole('button', { name: 'Login' })).toBeDisabled()
  },
}

export const ShowsThePassword: Story = {
  play: async ({ canvas, userEvent }) => {
    const password = canvas.getByLabelText('Password')
    await userEvent.type(password, 'Hunter22')
    await expect(password).toHaveAttribute('type', 'password')

    await userEvent.click(canvas.getByRole('button', { name: 'Show password' }))
    await expect(password).not.toHaveAttribute('type', 'password')
  },
}
