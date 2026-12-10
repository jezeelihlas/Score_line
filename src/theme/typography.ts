/** Text styles are kept in one place so screens share a consistent hierarchy. */
export const typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '800' as const },
  heading: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
  title: { fontSize: 18, lineHeight: 26, fontWeight: '700' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  caption: { fontSize: 13, lineHeight: 20, fontWeight: '400' as const },
};
