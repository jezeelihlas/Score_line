import { mapTeam, mapTeams } from '../features/teams/types';

describe('TheSportsDB team mapper', () => {
  it('normalizes API fields and uses safe fallbacks for optional data', () => {
    expect(mapTeam({ idTeam: '42', strTeam: 'Example FC', strLeague: null, strBadge: 'null' })).toEqual({
      id: '42',
      name: 'Example FC',
      badge: undefined,
      league: 'League not listed',
      stadium: undefined,
      country: undefined,
      description: undefined,
      banner: undefined,
      fanArt: [],
    });
  });

  it('drops malformed rows and maps available fan art', () => {
    expect(mapTeams({ teams: [
      { idTeam: '7', strTeam: 'City', strFanart1: 'https://example.com/city.jpg' },
      { idTeam: null, strTeam: 'Missing ID' },
    ] })).toEqual([{
      id: '7',
      name: 'City',
      badge: undefined,
      league: 'League not listed',
      stadium: undefined,
      country: undefined,
      description: undefined,
      banner: undefined,
      fanArt: ['https://example.com/city.jpg'],
    }]);
  });
});
