import { Text as RNText, type TextProps } from 'react-native';
import { colors, type as typeScale, type TypeVariant } from '../theme';

type Props = TextProps & { variant?: TypeVariant; color?: string };

/** The only text component: every string uses a step of the type scale. */
export function Text({ variant = 'body', color = colors.ink, style, ...rest }: Props) {
  return <RNText {...rest} style={[typeScale[variant], { color }, style]} />;
}
