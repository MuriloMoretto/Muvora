import type { ColorValue } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'check' | 'plus' | 'chevron' | 'calendar' | 'bell' | 'clock' | 'flag' | 'repeat'
  | 'search' | 'gift' | 'alert' | 'shield' | 'sliders' | 'trash' | 'x' | 'list' | 'sun';

/**
 * Ícones do Muvora, desenhados em grade 24x24 com traço arredondado.
 * Substituem os emojis do app: ficam nítidos em qualquer tamanho e seguem a cor do tema.
 */
export function Icon({
  name, size = 20, color = '#0F172A', strokeWidth = 2,
}: { name: IconName; size?: number; color?: ColorValue; strokeWidth?: number }) {
  const s = { fill: 'none', stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...s} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...s} />}
      {name === 'x' && <Path d="M6 6l12 12M18 6L6 18" {...s} />}
      {name === 'chevron' && <Path d="M9 6l6 6-6 6" {...s} />}
      {name === 'calendar' && (
        <>
          <Rect x="3.5" y="5" width="17" height="15.5" rx="3" {...s} />
          <Path d="M3.5 10h17M8 3v4M16 3v4" {...s} />
        </>
      )}
      {name === 'bell' && (
        <>
          <Path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z" {...s} />
          <Path d="M10 20.5a2 2 0 0 0 4 0" {...s} />
        </>
      )}
      {name === 'clock' && (
        <>
          <Circle cx="12" cy="12" r="9" {...s} />
          <Path d="M12 7v5l3 2" {...s} />
        </>
      )}
      {name === 'flag' && <Path d="M5 21V4M5 4h11l-2 4 2 4H5" {...s} />}
      {name === 'repeat' && <Path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4" {...s} />}
      {name === 'search' && (
        <>
          <Circle cx="11" cy="11" r="7" {...s} />
          <Path d="M20 20l-4-4" {...s} />
        </>
      )}
      {name === 'gift' && (
        <>
          <Rect x="4" y="11" width="16" height="9.5" rx="2" {...s} />
          <Path d="M3 7.5h18V11H3zM12 7.5v13" {...s} />
          <Path d="M12 7.5c-1.5-3.5-5-3.5-5-1.5s3 1.5 5 1.5zM12 7.5c1.5-3.5 5-3.5 5-1.5s-3 1.5-5 1.5z" {...s} />
        </>
      )}
      {name === 'alert' && (
        <>
          <Path d="M12 4l9 16H3z" {...s} />
          <Path d="M12 10v4" {...s} />
          <Circle cx="12" cy="17" r="0.6" fill={color} stroke={color} strokeWidth={1} />
        </>
      )}
      {name === 'shield' && (
        <>
          <Path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" {...s} />
          <Path d="M8.5 12l2.5 2.5 4.5-5" {...s} />
        </>
      )}
      {name === 'sliders' && (
        <>
          <Path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" {...s} />
          <Circle cx="15" cy="6" r="2" {...s} />
          <Circle cx="9" cy="12" r="2" {...s} />
          <Circle cx="17" cy="18" r="2" {...s} />
        </>
      )}
      {name === 'trash' && <Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" {...s} />}
      {name === 'list' && <Path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" {...s} />}
      {name === 'sun' && (
        <>
          <Circle cx="12" cy="12" r="4" {...s} />
          <Path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" {...s} />
        </>
      )}
    </Svg>
  );
}

/** Marca do Muvora (M com selo de check), para cabeçalhos e telas vazias. */
export function LogoMark({ size = 36, color = '#FFFFFF' }: { size?: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="150 150 800 800">
      <Path
        d="M230 760V290L400 540 512 380 624 540 794 290V760"
        fill="none" stroke={color} strokeWidth={96} strokeLinecap="round" strokeLinejoin="round"
        transform="translate(0,-40)"
      />
      <Circle cx="765" cy="745" r="115" fill="#FBBF24" />
      <Path d="M708 745l42 42 72-84" fill="none" stroke="#4F46E5" strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
