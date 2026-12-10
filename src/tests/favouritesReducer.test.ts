import reducer, {
  deleteTeamNote,
  favouritesHydrated,
  saveTeamNote,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
import type { Team } from '../features/teams/types';

const arsenal: Team = {
  id: '133604',
  name: 'Arsenal',
  league: 'English Premier League',
  stadium: 'Emirates Stadium',
  fanArt: [],
};

describe('favourites reducer', () => {
  it('adds and removes a team by ID without duplicate entries', () => {
    const hydrated = reducer(undefined, favouritesHydrated({ teams: [], notes: {}, photos: {} }));
    const added = reducer(hydrated, toggleFavourite(arsenal));
    expect(Object.keys(added.teams)).toEqual(['133604']);
    expect(reducer(added, toggleFavourite(arsenal)).teams).toEqual({});
  });

  it('keeps a note attached to its favourite and removes it when the note is deleted', () => {
    const state = reducer(
      reducer(undefined, favouritesHydrated({ teams: [arsenal], notes: {}, photos: {} })),
      saveTeamNote({ teamId: arsenal.id, note: 'North London derby day' }),
    );
    expect(state.notes[arsenal.id]).toBe('North London derby day');
    expect(reducer(state, deleteTeamNote(arsenal.id)).notes).toEqual({});
  });
});
