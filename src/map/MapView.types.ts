import type { RentItem } from '../data/mock';
import type { IconName } from '../components/Icon';

/* Swappable map contract. StylizedFarmMap (Expo Go) and MapboxMap (dev-client)
   both implement this, so MapBrowseScreen never changes. */
export interface MapViewProps {
  items: RentItem[];
  selected: string | null;
  onSelect: (id: string) => void;
  kindIcon: (item: RentItem) => IconName;
}
