// Shared "Premium Mistik" color palette for the mobile app.
export const colors = {
  bgDeep: '#03010f',
  bgMid: '#0b0630',
  bgPurple: '#170f4a',
  bgPurpleLight: '#241765',
  bgPurpleLighter: '#3a1f8f',
  gold: '#FFD700',
  goldSoft: '#ffe9a8',
  goldDim: 'rgba(255, 215, 0, 0.35)',
  goldBorder: 'rgba(255, 215, 0, 0.4)',
  white: '#ffffff',
  whiteDim: 'rgba(255, 255, 255, 0.75)',
  danger: '#ff6b6b',
};

export const commonStyles = {
  screen: { flex: 1, backgroundColor: colors.bgDeep },
  title: { fontSize: 26, fontWeight: 'bold', color: colors.gold },
  subtitle: { fontSize: 15, color: colors.goldSoft, fontStyle: 'italic' },
  body: { fontSize: 15, color: colors.whiteDim },
  primaryButton: { backgroundColor: colors.gold, borderRadius: 10, padding: 16, alignItems: 'center' },
  primaryButtonText: { color: colors.bgDeep, fontWeight: 'bold', fontSize: 16 },
  secondaryButton: {
    backgroundColor: colors.bgPurpleLight,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  secondaryButtonText: { color: colors.goldSoft, fontWeight: 'bold', fontSize: 16 },
  input: {
    borderBottomWidth: 2,
    borderBottomColor: colors.goldBorder,
    color: colors.white,
    paddingVertical: 10,
    marginBottom: 14,
    fontSize: 15,
  },
  error: { color: colors.danger, marginBottom: 12 },
  link: { marginTop: 16, color: colors.gold, textAlign: 'center' },
};
