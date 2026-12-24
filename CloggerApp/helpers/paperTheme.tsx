import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import type { ComponentProps } from 'react'
import { DefaultTheme } from 'react-native-paper'

// The app's react-native-paper theme and settings, shared by the root layout and Storybook
export const paperTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#01b6af',
    accent: '#f1c40f',
    secondary: '#f53f2a'
  },
}

type IconProps = Pick<ComponentProps<typeof MaterialCommunityIcons>, 'name' | 'color' | 'size' | 'testID'>

// Paper's own icons are an unlabelled image to screen readers on the web. They sit in buttons that have their own label,
// so they're hidden instead
const PaperIcon = ({ name, color, size, testID }: IconProps): React.JSX.Element =>
  <MaterialCommunityIcons name={name} color={color} size={size} testID={testID} aria-hidden={true} />

export const paperSettings = { icon: PaperIcon }
