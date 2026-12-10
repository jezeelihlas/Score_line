export type Team = {
  id: string;
  name: string;
  badge?: string;
  league: string;
  stadium?: string;
  country?: string;
  description?: string;
  banner?: string;
  fanArt: string[];
};

export type TheSportsDbTeam = {
  idTeam?: string | null;
  strTeam?: string | null;
  strBadge?: string | null;
  strLeague?: string | null;
  strStadium?: string | null;
  strCountry?: string | null;
  strDescriptionEN?: string | null;
  strDescription?: string | null;
  strBanner?: string | null;
  strFanart1?: string | null;
  strFanart2?: string | null;
  strFanart3?: string | null;
  strFanart4?: string | null;
};

export type TheSportsDbResponse = { teams?: TheSportsDbTeam[] | null };

const clean = (value: string | null | undefined): string | undefined => {
  const normalized = value?.trim();
  return normalized && normalized.toLowerCase() !== 'null' ? normalized : undefined;
};

export function mapTeam(raw: TheSportsDbTeam): Team | null {
  const id = clean(raw.idTeam);
  const name = clean(raw.strTeam);
  if (!id || !name) return null;
  return {
    id,
    name,
    badge: clean(raw.strBadge),
    league: clean(raw.strLeague) ?? 'League not listed',
    stadium: clean(raw.strStadium),
    country: clean(raw.strCountry),
    description: clean(raw.strDescriptionEN) ?? clean(raw.strDescription),
    banner: clean(raw.strBanner),
    fanArt: [raw.strFanart1, raw.strFanart2, raw.strFanart3, raw.strFanart4]
      .map(clean)
      .filter((image): image is string => image !== undefined),
  };
}

export function mapTeams(response: TheSportsDbResponse): Team[] {
  return (response.teams ?? []).flatMap((team) => {
    const normalized = mapTeam(team);
    return normalized ? [normalized] : [];
  });
}
