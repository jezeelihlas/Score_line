import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { mapTeam, mapTeams, type Team, type TheSportsDbResponse } from '../features/teams/types';

const BASE_URL = 'https://www.thesportsdb.com/api/v1/json/123/';
const PREMIER_LEAGUE = 'English_Premier_League';

export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery: fetchBaseQuery({ baseUrl: BASE_URL }),
  tagTypes: ['Team'],
  endpoints: (builder) => ({
    getPremierLeagueTeams: builder.query<Team[], void>({
      query: () => `search_all_teams.php?l=${PREMIER_LEAGUE}`,
      transformResponse: (response: TheSportsDbResponse) => mapTeams(response),
      providesTags: (teams) => [
        { type: 'Team', id: 'LIST' },
        ...(teams ?? []).map(({ id }) => ({ type: 'Team' as const, id })),
      ],
    }),
    getTeamById: builder.query<Team | null, string>({
      query: (teamId) => `lookupteam.php?id=${encodeURIComponent(teamId)}`,
      transformResponse: (response: TheSportsDbResponse) =>
        response.teams?.[0] ? mapTeam(response.teams[0]) : null,
      providesTags: (_result, _error, id) => [{ type: 'Team', id }],
    }),
  }),
});

export const { useGetPremierLeagueTeamsQuery, useGetTeamByIdQuery } = sportsApi;
