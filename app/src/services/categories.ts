// Filtres « Actualités / Divertissement / Sport / Enfants » : la Freebox n'a pas de catégorie par chaîne,
// on regroupe donc d'après la catégorie EPG du programme en cours (champ category_name).
import type { Program } from './channel.types';

export interface Category {
  id: string;
  label: string;
  epg: string[]; // valeurs de category_name rattachées
}

export const CATEGORIES: Category[] = [
  { id: 'actualites', label: 'Actualités', epg: ['Journal', 'Débat', 'Magazine'] },
  {
    id: 'divertissement',
    label: 'Divertissement',
    epg: ['Divertissement', 'Jeu', 'Variétés', 'Spectacle', 'Série/Feuilleton', 'Feuilleton', 'Film', 'Téléfilm', 'Musique', 'Théâtre', 'Opéra'],
  },
  { id: 'sport', label: 'Sport', epg: ['Sport'] },
  { id: 'enfants', label: 'Enfants', epg: ['Jeunesse', 'Dessin animé'] },
  { id: 'decouverte', label: 'Découverte', epg: ['Documentaire'] },
];

export const categoryById = (id: string | undefined) => CATEGORIES.find(c => c.id === id);

export const inCategory = (program: Program | null, categoryId: string | undefined) => {
  const cat = categoryById(categoryId);
  if (!cat) return true; // pas de filtre
  return !!program && cat.epg.includes(program.category);
};
