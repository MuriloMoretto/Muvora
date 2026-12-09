import type { ColorValue } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export type TabIconName = 'painel' | 'tarefas' | 'datas' | 'ajustes';

/** Ícones da barra de abas (estilo preenchido, identidade v0.5). `color` vem do tema da aba. */
export function TabIcon({ name, color, size = 24 }: { name: TabIconName; color: ColorValue; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'painel' && (
        <G fill={color}>
          <Rect x="3" y="3" width="8" height="8" rx="2.5" />
          <Rect x="13" y="3" width="8" height="8" rx="2.5" />
          <Rect x="3" y="13" width="8" height="8" rx="2.5" />
          <Rect x="13" y="13" width="8" height="8" rx="2.5" />
        </G>
      )}
      {name === 'tarefas' && (
        <G>
          <Circle cx="12" cy="12" r="10" fill={color} />
          <Path d="M7.5 12.5l3 3 6-7" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </G>
      )}
      {name === 'datas' && (
        <G>
          <Path d="M3 8.5A3.5 3.5 0 0 1 6.5 5h11A3.5 3.5 0 0 1 21 8.5V10H3z" fill={color} />
          <Rect x="3" y="10" width="18" height="10.5" rx="3.5" fill={color} opacity={0.55} />
          <Rect x="7" y="2.5" width="2" height="5" rx="1" fill={color} />
          <Rect x="15" y="2.5" width="2" height="5" rx="1" fill={color} />
        </G>
      )}
      {name === 'ajustes' && (
        <G>
          <Rect x="2.5" y="4.5" width="19" height="3" rx="1.5" fill={color} opacity={0.55} />
          <Rect x="2.5" y="10.5" width="19" height="3" rx="1.5" fill={color} opacity={0.55} />
          <Rect x="2.5" y="16.5" width="19" height="3" rx="1.5" fill={color} opacity={0.55} />
          <Circle cx="15.5" cy="6" r="3.2" fill={color} />
          <Circle cx="8.5" cy="12" r="3.2" fill={color} />
          <Circle cx="14" cy="18" r="3.2" fill={color} />
        </G>
      )}
    </Svg>
  );
}
