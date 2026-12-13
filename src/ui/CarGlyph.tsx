import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../theme';

/** A small side view of a car; stands in for a photo of the driver's own car. */
export function CarGlyph({ color, size = 44 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size * 0.6} viewBox="0 0 60 36" accessibilityElementsHidden>
      <Path
        d="M6 24c0-3 1.5-5 4.5-5.6L18 17l6.5-6.2c1.2-1.1 2.8-1.8 4.5-1.8h9.5c1.9 0 3.6.8 4.8 2.2L48 17l4.3.9c2.2.5 3.7 2.4 3.7 4.7V26c0 1.1-.9 2-2 2H8c-1.1 0-2-.9-2-2v-2z"
        fill={color}
      />
      <Path d="M26.5 12.5 22 17h12v-5h-5.4c-.8 0-1.5.2-2.1.5zM37 12v5h8.5l-3.6-4.2c-.6-.5-1.3-.8-2.1-.8H37z" fill={colors.onNavy} opacity={0.55} />
      <Circle cx={17} cy={28} r={5.5} fill={colors.navy} />
      <Circle cx={17} cy={28} r={2.2} fill={colors.glyphHub} />
      <Circle cx={45} cy={28} r={5.5} fill={colors.navy} />
      <Circle cx={45} cy={28} r={2.2} fill={colors.glyphHub} />
    </Svg>
  );
}
